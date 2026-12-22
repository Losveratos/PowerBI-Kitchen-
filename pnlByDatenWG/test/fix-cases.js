/* eslint-disable powerbi-visuals/non-literal-fs-path, no-undef -- test tooling, paths are fixed under the repo */
/*
 * Regression cases of the review 12/2026 in the browser, each with the example of
 * the finding (the calc cases without a browser are in engine-test.js):
 *   P1  a rebooking / a renamed account with unchanged totals reaches the picture
 *   P3  FY outlook: the total column adds up the column categories
 *   P6  % of revenue keeps the sign of a loss, costs stay a positive ratio
 *   P7  an account without data in a column category or a slicer is blank, a typo an error
 *   P9  a click on a total does not select the operands of a KPI below it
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

function setup() {
    window.picked = [];
    const host = {
        hostCapabilities: { allowInteractions: true }, locale: "de-DE",
        colorPalette: { isHighContrast: false, foreground: { value: "#252423" }, background: { value: "#FFFFFF" } },
        eventService: { renderingStarted() {}, renderingFinished() {}, renderingFailed(o, e) { window.failed = String(e && e.stack || e); } },
        createSelectionManager: () => ({ select: ids => { window.picked = [].concat(ids).map(x => x.i); return Promise.resolve([].concat(ids)); },
            clear: () => Promise.resolve(), getSelectionIds: () => [], showContextMenu() {}, registerOnSelectCallback() {} }),
        createSelectionIdBuilder: () => { let i = -1; return { withCategory(c, k) { i = k; return this; }, withMeasure() { return this; },
            createSelectionId() { return { i, equals: o => o.i === i, getKey: () => String(i) }; } }; },
        tooltipService: { enabled: () => false, show() {}, move() {}, hide() {} },
        createLocalizationManager: () => ({ getDisplayName: () => "" }),
        persistProperties() {}, fetchMoreData: () => false,
    };
    window.open1 = () => {
        document.body.textContent = "";
        const el = document.createElement("div");
        el.style.cssText = "width:1200px;height:640px;position:relative;overflow:hidden";
        document.body.appendChild(el);
        return { el, v: new PnlByDatenWG.Visual({ element: el, host }) };
    };
    window.upd = (o, cats, vals, objects = {}) => {
        const col = ([r, x]) => ({ source: { displayName: r, queryName: r, roles: { [r]: true }, format: "#,0" }, values: x });
        o.v.update({ viewport: { width: 1200, height: 640 }, viewMode: 0, type: 2, operationKind: 0, dataViews: [{
            metadata: { columns: [], objects },
            categorical: { categories: Object.entries(cats).map(col), values: Object.entries(vals).map(col) },
        }] });
        return o.el;
    };
    /** the row that starts with `name`, and its printed cells */
    window.rowEl = (el, name) => {
        const lab = [...el.querySelectorAll("*")].filter(e => e.children.length === 0 && e.textContent.trim() === name)[0];
        let r = lab;
        while (r && r !== el && !/\d/.test(r.innerText.replace(name, ""))) { r = r.parentElement; }
        return r;
    };
    /** the same for the mega table (SVG): the texts on the line of the label */
    window.svgRow = (el, name) => {
        const all = [...el.querySelectorAll("svg text")];
        const mid = t => { const b = t.getBoundingClientRect(); return b.top + b.height / 2; };
        const lab = all.find(t => t.textContent.trim() === name);
        return lab ? all.filter(t => Math.abs(mid(t) - mid(lab)) < 5).map(t => t.textContent.trim().replace(/[−–]/g, "-")).join(" ") : null;
    };
    window.rowOf = (el, name) => rowEl(el, name)?.innerText.replace(/\s+/g, " ").replace(/[−–]/g, "-").trim() ?? null;
}

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1300, height: 800 } });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.setContent("<body></body>");
    await page.addScriptTag({ path: bundle });
    await page.evaluate(setup);

    const p1 = await page.evaluate(() => {
        const cats = names => ({ account: ["1", "2", "3", "4", "5"], accountName: names,
            rowType: ["account", "account", "account", "account", "formula"], formulaDef: [null, null, null, null, "[1]-[2]-[3]-[4]"] });
        const N = ["Umsatz", "Material", "Personal", "Marketing", "EBIT"];
        const py = [1000, 300, 200, 100, null];
        const run = (b, bn) => {
            const o = open1();
            upd(o, cats(N), { ac: [1000, 300, 200, 100, null], py });
            const before = o.el.innerText;
            upd(o, cats(bn), { ac: b, py });
            const after = o.el.innerText;
            const f = open1(); upd(f, cats(bn), { ac: b, py });
            return { changed: before !== after, right: after === f.el.innerText };
        };
        return { book: run([1000, 250, 250, 100, null], N), swap: run([1000, 200, 300, 100, null], N),
            name: run([1000, 300, 200, 100, null], ["Umsatz", "Materialaufwand", "Personal", "Marketing", "EBIT"]) };
    });
    check("P1 rebooking 50 from Material to Personal", p1.book.changed && p1.book.right, p1);
    check("P1 two accounts swap their values", p1.swap.changed && p1.swap.right, p1);
    check("P1 a renamed account in the middle of the list", p1.name.changed && p1.name.right, p1);

    const p3 = await page.evaluate(() => {
        // DE and AT, two months each; the FY outlook 1 200 / 300 repeats per month
        const o = open1();
        upd(o, { account: ["u", "u", "u", "u"], accountName: ["Umsatz", "Umsatz", "Umsatz", "Umsatz"], period: ["2026-01", "2026-02", "2026-01", "2026-02"],
            colCategory: ["DE", "DE", "AT", "AT"] }, { ac: [100, 100, 25, 25], py: [90, 90, 20, 20], fcFy: [1200, 1200, 300, 300] });
        const both = o.v.model.byId.get("u").computed.fcfy;
        const q = open1();
        upd(q, { account: ["u", "u"], accountName: ["Umsatz", "Umsatz"], period: ["2026-01", "2026-02"], colCategory: ["2026-01", "2026-02"] },
            { ac: [100, 100], fcFy: [1200, 1200] });
        return { both, months: q.v.model.byId.get("u").computed.fcfy };
    });
    check("P3 outlook DE 1 200 + AT 300 = 1 500", p3.both === 1500, p3);
    check("P3 months as column category: the outlook still counts once", p3.months === 1200, p3);

    const p6 = await page.evaluate(() => {
        const base = { account: ["u", "m", "e"], accountName: ["Umsatz", "Material", "EBIT"], rowType: ["account", "account", "formula"] };
        const o = open1();
        const S = { columns: { pctRevenue: true } };
        upd(o, { ...base, formulaDef: [null, null, "[u]-[m]"] }, { ac: [1000, 1200, null], py: [900, 700, null] }, S);
        const plain = { m: rowOf(o.el, "Material"), e: rowOf(o.el, "EBIT") };
        const q = open1();
        upd(q, { ...base, formulaDef: [null, null, "[u]+[m]"], signConvention: [1, -1, 1] }, { ac: [1000, 1200, null], py: [900, 700, null] }, S);
        const sign = { m: rowOf(q.el, "Material"), e: rowOf(q.el, "EBIT") };
        const w = open1();
        upd(w, { ...base, formulaDef: [null, null, "[u]+[m]"], signConvention: [1, -1, 1] }, { ac: [1000, 1200, null], py: [900, 700, null] },
            { columns: { showMinuend: true, dPyAbs: true, dPyPct: true, pctOfRevenue: true } });
        return { plain, sign, mega: { m: svgRow(w.el, "Material"), e: svgRow(w.el, "EBIT") } };
    });
    const pct = (s, v) => new RegExp("(^| )" + v + "(,0)? ?%").test(s ?? "");
    check("P6 EBIT −200 on 1 000 reads −20 %", pct(p6.plain.e, "-20") && pct(p6.sign.e, "-20"), p6);
    check("P6 costs stay a positive share (120 %), with and without a sign column", pct(p6.plain.m, "120") && pct(p6.sign.m, "120"), p6);
    check("P6 the same in the mega table", pct(p6.mega.e, "-20") && pct(p6.mega.m, "120") && p6.mega.m !== p6.sign.m, p6);

    const p7 = await page.evaluate(() => {
        const o = open1();
        // AT has no licences: its EBIT is 80 − 0
        upd(o, { account: ["u", "l", "e", "u", "e"], accountName: ["Umsatz", "Lizenzen", "EBIT", "Umsatz", "EBIT"],
            rowType: ["account", "account", "formula", "account", "formula"], formulaDef: [null, null, "[u]-[l]", null, "[u]-[l]"],
            colCategory: ["DE", "DE", "DE", "AT", "AT"] }, { ac: [500, 60, null, 80, null], py: [400, 50, null, 70, null] });
        const cat = o.v.catModels ? [...(o.v.catModels.values?.() ?? o.v.catModels)].map(x => {
            const e = (x.model ?? x[1] ?? x).byId?.get("e"); return e && { ac: e.computed.ac, err: e.error };
        }) : null;
        const s = open1();
        const all = { account: ["u", "l", "e"], accountName: ["Umsatz", "Lizenzen", "EBIT"], rowType: ["account", "account", "formula"], formulaDef: [null, null, "[u]-[l]"] };
        upd(s, all, { ac: [500, 60, null], py: [400, 50, null] });
        const cut = f => ({ account: ["u", "e"], accountName: ["Umsatz", "EBIT"], rowType: ["account", "formula"], formulaDef: [null, f] });
        upd(s, cut("[u]-[l]"), { ac: [500, null], py: [400, null] });
        const e1 = s.v.model.byId.get("e");
        const slicer = { ac: e1.computed.ac, err: e1.error };
        upd(s, cut("[u]-[Lizenzn]"), { ac: [500, null], py: [400, null] });
        const e2 = s.v.model.byId.get("e");
        return { cat, slicer, typo: e2.error };
    });
    check("P7 column category without licences: EBIT 80, no error", p7.cat?.some(c => c && c.ac === 80 && !c.err) && p7.cat.some(c => c && c.ac === 440), p7);
    check("P7 slicer without licences: EBIT 500, no error", p7.slicer.ac === 500 && !p7.slicer.err, p7);
    check("P7 a typo is still an unknown reference", /unknown reference/.test(p7.typo ?? ""), p7);

    const p9 = await page.evaluate(() => {
        const o = open1();
        upd(o, { account: ["rev", "opex", "staff", "mkt", "ratio"], accountName: ["Revenue", "Opex", "Staff", "Marketing", "Staff ratio"],
            parent: [null, null, "opex", "opex", "opex"], rowType: ["account", "subtotal", "account", "account", "kpi"],
            formulaDef: [null, null, null, null, "[staff]/[rev]"] }, { ac: [1000, null, 300, 100, null], py: [900, null, 280, 90, null] });
        const click = name => {
            window.picked = [];
            const cells = [...rowEl(o.el, name).querySelectorAll("*")].filter(e => e.children.length === 0 && /\d/.test(e.textContent));
            cells[0].dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
            return [...window.picked].sort();
        };
        const ratio = click("Staff ratio"); // the KPI itself selects its operands
        click("Staff ratio");
        return { opex: click("Opex"), ratio };
    });
    check("P9 a click on Opex leaves Revenue out", p9.opex.includes(2) && p9.opex.includes(3) && !p9.opex.includes(0), p9);
    check("P9 a click on the ratio itself selects Staff and Revenue", p9.ratio.includes(0) && p9.ratio.includes(2), p9);

    const failed = await page.evaluate(() => window.failed ?? null);
    check("no page errors", errors.length === 0 && failed == null, { errors, failed });
    await browser.close();
    if (failures.length > 0) { console.error(`\n${failures.length} of ${n} failed:\n- ` + failures.join("\n- ")); process.exit(1); }
    console.log(`\n${n} fix cases passed`);
})();
