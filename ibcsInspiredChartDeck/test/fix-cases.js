/*
 * Regression cases of the review 12/2026, each with the example of the finding
 * (headless Chromium, no test page needed):
 *   C1  low column panels: a positive Δ% points up at every tile height
 *   C5  variance bridge: one-sided points move the bridge, the steps end at the closing column
 *   C7  AC+FC split with negative values (costs)
 *   L1  matrix with Σ row: right totals, and the update does not grow with rows²
 *
 * Run: node test/fix-cases.js [bundle.js]   (after node test/build.js)
 */
const path = require("path");
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/opt/node22/lib/node_modules/playwright")); }

const bundle = path.resolve(process.argv[2] || path.join(__dirname, "visual.bundle.js"));
const failures = [];
let n = 0;
const check = (label, cond, detail) => {
    n++;
    if (cond) { console.log("  ok · " + label); } else { failures.push(label + " — " + JSON.stringify(detail)); }
};

/** in the page: window.draw(categories, values, chart, size) → the container */
function setup() {
    const host = {
        hostCapabilities: { allowInteractions: true }, locale: "de-DE",
        colorPalette: { isHighContrast: false, foreground: { value: "#252423" }, background: { value: "#FFFFFF" } },
        eventService: { renderingStarted() {}, renderingFinished() {}, renderingFailed(o, e) { window.failed = String(e); } },
        createSelectionManager: () => ({ select: () => Promise.resolve([]), clear: () => Promise.resolve(), getSelectionIds: () => [],
            showContextMenu() {}, registerOnSelectCallback() {} }),
        createSelectionIdBuilder: () => ({ withCategory() { return this; }, createSelectionId() { return { equals: () => false }; } }),
        tooltipService: { enabled: () => false, show() {}, move() {}, hide() {} },
        createLocalizationManager: () => ({ getDisplayName: () => "" }),
        persistProperties() {}, fetchMoreData: () => false,
    };
    window.draw = (cats, vals, chart, w, h) => {
        document.body.textContent = "";
        const el = document.createElement("div");
        el.style.cssText = `width:${w}px;height:${h}px;position:relative;overflow:hidden`;
        document.body.appendChild(el);
        const v = new ChartKitchen.Visual({ element: el, host });
        const opts = { viewport: { width: w, height: h }, viewMode: 0, type: 2, dataViews: [{
            metadata: { columns: [], objects: { chart } },
            categorical: {
                categories: Object.entries(cats).map(([r, x]) => ({ source: { displayName: r, queryName: r, roles: { [r]: true } }, values: x })),
                values: Object.entries(vals).map(([r, x]) => ({ source: { displayName: r, queryName: r, roles: { [r]: true }, format: "#,0" }, values: x })),
            },
        }] };
        const t0 = performance.now();
        v.update(opts);
        el.ms = performance.now() - t0;
        return el;
    };
    window.texts = el => [...el.querySelectorAll("text")].map(t => t.textContent.trim()).filter(Boolean);
}

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1300, height: 1000 } });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.setContent("<body></body>");
    await page.addScriptTag({ path: bundle });
    await page.evaluate(setup);

    // C1: every second month +8.7 % over plan, the others −7.4 %. The pin stems of one
    // colour all point the same way, the two colours against each other: teal up, red down
    const c1 = await page.evaluate(() => {
        const mon = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
        const out = [];
        for (const tiles of [1, 4, 6, 9]) {
            for (const h of [220, 260, 300, 400, 520, 600, 800]) {
                const cat = [], mult = [];
                for (let t = 0; t < tiles; t++) { for (const m of mon) { cat.push(m); mult.push("R" + t); } }
                const el = draw(tiles > 1 ? { category: cat, multiples: mult } : { category: cat },
                    { actual: cat.map((_, i) => i % 2 ? 1087 : 926), plan: cat.map(() => 1000) },
                    { orientation: "columns", showAbsoluteVariance: true, showRelativeVariance: true }, 900, h);
                const by = {};
                for (const l of el.querySelectorAll("line")) {
                    if (l.getAttribute("x1") !== l.getAttribute("x2")) { continue; }
                    const s = (l.getAttribute("stroke") || "").toLowerCase();
                    const m = /^#(..)(..)(..)$/.exec(s);
                    if (!m) { continue; }
                    const [r, g, b] = m.slice(1).map(x => parseInt(x, 16));
                    const key = g > r + 40 && b > r + 40 ? "good" : r > g + 60 && r > b + 60 ? "bad" : null;
                    const d = +l.getAttribute("y2") - +l.getAttribute("y1");
                    // the legend keys are stems too, 5 px down in both colours
                    if (key && d !== 5) { (by[key] ??= []).push(d); }
                }
                out.push({ tiles, h, good: by.good ?? [], bad: by.bad ?? [] });
            }
        }
        return out;
    });
    const wrong = c1.filter(r => r.good.some(d => d > 0) || r.bad.some(d => d < 0)).map(r => `${r.tiles}×${r.h}`);
    check("C1 pins point the right way at every tile height", wrong.length === 0, wrong);
    check("C1 the pins were found at all", c1.filter(r => r.good.length > 0 && r.bad.length > 0).length >= 14,
        c1.map(r => `${r.tiles}×${r.h}:${r.good.length}/${r.bad.length}`));

    // C5: A, B paired, C dropped (PY 60), D new (AC 50): 250 +10 +20 −60 +50 = 270
    const c5 = await page.evaluate(() => texts(draw({ category: ["A", "B", "C", "D"] },
        { actual: [100, 120, null, 50], previousYear: [90, 100, 60, null] },
        { orientation: "waterfall", showAbsoluteVariance: true }, 900, 420)));
    const has = t => c5.some(x => x.replace(/[−–]/g, "-") === t);
    check("C5 the bridge shows 250 +10 +20 −60 +50 = 270",
        ["250", "+10", "+20", "-60", "+50", "270"].every(has) && has("C") && has("D"), c5);

    // C7: AC −60, rest of the month −40 → −100 (Δ to −95 = −5); full month forecast −100 → −100
    const c7 = await page.evaluate(() => {
        const one = (ac, fc, split, pl = -95) => {
            const el = draw({ category: ["Jan"] }, { actual: [ac], forecast: [fc], plan: [pl] },
                { orientation: "columns", acFcSplit: split, showAbsoluteVariance: true }, 500, 420);
            return { t: texts(el).map(x => x.replace(/[−–]/g, "-")), hatched: [...el.querySelectorAll("rect,path")]
                .filter(r => /^url\(#/.test(r.getAttribute("fill") || "") && r.getBoundingClientRect().height > 3).length };
        };
        return { rest: one(-60, -40, "rest"), full: one(-60, -100, "full"), under: one(-60, -50, "full"),
            pos: one(60, 40, "rest", 95), posFull: one(60, 100, "full", 95), turn: one(60, -80, "full", -95) };
    });
    check("C7 rest: −60 and −40 make −100, Δ −5", c7.rest.t.includes("-100") && c7.rest.t.includes("-5"), c7.rest);
    check("C7 full: the forecast −100 tops up −60", c7.full.t.includes("-100") && c7.full.t.includes("-5"), c7.full);
    check("C7 both negative columns carry a hatched forecast part", c7.rest.hatched > 0 && c7.full.hatched > 0, c7);
    check("C7 full: a forecast below the actual leaves the actual", c7.under.t.includes("-60"), c7.under);
    check("C7 positive values as before", c7.pos.t.includes("100") && c7.posFull.t.includes("100")
        && c7.pos.t.includes("+5") && c7.posFull.t.includes("+5"), c7);
    check("C7 full: the forecast turns the sign", c7.turn.t.includes("-80") && c7.turn.hatched > 0, c7.turn);

    // L1: Σ of every block right, and 8 × the rows cost far less than 64 × the time
    const l1 = await page.evaluate(() => {
        const mx = rows => {
            const category = [], block = [], actual = [], previousYear = [];
            for (let r = 0; r < rows; r++) {
                for (let b = 0; b < 12; b++) { category.push("Zeile " + r); block.push("B" + (b + 1)); actual.push(b + 1); previousYear.push(1); }
            }
            let best = Infinity, t = [];
            for (let i = 0; i < 3; i++) {
                const el = draw({ category, colgroup: block }, { actual, previousYear }, { orientation: "table", showAbsoluteVariance: true }, 1250, 600);
                best = Math.min(best, el.ms); t = texts(el);
            }
            return { best, t };
        };
        const a = mx(100), b = mx(800);
        return { a: a.best, b: b.best, t: b.t.slice(-60) };
    });
    const totals = [800, 1600, 2400].map(v => v.toLocaleString("de-DE"));
    check("L1 the Σ row adds up every block", totals.every(v => l1.t.includes(v)), l1.t);
    check(`L1 update time grows with the rows, not with rows² (100: ${l1.a.toFixed(0)} ms, 800: ${l1.b.toFixed(0)} ms)`,
        l1.b < l1.a * 24, { a: l1.a, b: l1.b });

    const failed = await page.evaluate(() => window.failed ?? null);
    check("no page errors", errors.length === 0 && failed == null, { errors, failed });
    await browser.close();
    if (failures.length > 0) { console.error(`\n${failures.length} of ${n} failed:\n- ` + failures.join("\n- ")); process.exit(1); }
    console.log(`\n${n} fix cases passed`);
})();
