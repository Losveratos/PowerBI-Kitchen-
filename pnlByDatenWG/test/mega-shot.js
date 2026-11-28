/*
 * Mega-table render test (headless Chromium over test/test.html, cases m1..m10).
 *
 * Writes one screenshot per case (test/mega-<id>.png) for the visual
 * comparison with prototype/refs/, and asserts what can be asserted from the
 * DOM: no render errors, no clipped labels, the column set of every template,
 * the scenario marks, the %p margin row, the red threshold numbers + footer,
 * the subtotal spacer rows, one shared zero axis per chart column, the hatch
 * fill of the FC minuend, the axis notation (PY gray / PL double) and the
 * "(↓)" sort indicator with the sorted order; phase 3 (m11..m16): the
 * integrated Δ waterfall T04B–E (cascade, connectors, notation per minuend ×
 * subtrahend) and the value cascades of 12A. 1.7 (m39..m42, p28, p29): stocks —
 * the balance sheet (T05A: the stand at the reporting date, "=" blocks with the
 * double rule, statement.stockMode persisted), the cash-flow bridge (T05B:
 * opening and closing balance anchor at the zero line, the flows float), the
 * FY outlook of stocks (FC end stand, hatched), the row waterfall and the
 * classic table over stocks. 1.7 ⚡ "only exceptions" (m43..m46): the rest
 * greys in T01A while the red thresholds stay, mode "hide" in T04A takes out
 * exactly the counted detail rows, over the T04B cascade it greys instead,
 * high contrast draws the rest dashed. 1.10 (q1..q22): the ROI tree 11A with columns.treeFill
 * (width, height, 10 px labels, tags inside the card, the number over the plan outline), the ellipse
 * targets and addresses in tree and mega table, high contrast, the K3 scale marks against the drawn
 * bars and cascades, K2 numbers.fixedMin and the K1 roles scaleMax / scaleVarMax.
 *
 * Run: node test/mega-shot.js  (after node test/build.js; npm run test:mega)
 */
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/opt/node22/lib/node_modules/playwright")); }

const failures = [];
const notes = [];
function check(label, cond, detail) {
    if (cond) { notes.push("  ok · " + label); return; }
    failures.push(label + (detail ? " — " + detail : ""));
}

/** runs in the page: everything the assertions need about one mega table */
function readMega(id) {
    const stage = document.getElementById(id);
    const head = stage.querySelector('svg[data-pnl="mega-head"]');
    const body = stage.querySelector('svg[data-pnl="mega-body"]');
    if (!head || !body) { return null; }
    const txt = t => t.textContent;
    const texts = (svg) => [...svg.querySelectorAll("text")].map(t => ({
        t: txt(t), x: +t.getAttribute("x"), y: +t.getAttribute("y"),
        anchor: t.getAttribute("text-anchor"), fill: t.getAttribute("fill"),
        bold: t.getAttribute("font-weight") === "bold", italic: t.getAttribute("font-style") === "italic",
    }));
    const clipped = [];
    for (const svg of [head, body]) {
        const w = parseFloat(svg.getAttribute("width"));
        svg.querySelectorAll("text").forEach(t => {
            const b = t.getBBox();
            if (b.x < -0.5 || b.x + b.width > w + 0.5) { clipped.push(t.textContent); }
        });
    }
    const charts = [...body.querySelectorAll('g[data-pnl="mega-chart"]')].map(g => {
        const lines = [...g.querySelectorAll(":scope > g[shape-rendering]:not([data-pnl]) > line")];
        return {
            conn: g.querySelectorAll('g[data-pnl="mega-conn"] line').length,
            labels: [...g.querySelectorAll("text")].map(t => ({ t: t.textContent, x: +t.getAttribute("x"),
                anchor: t.getAttribute("text-anchor"), bold: t.getAttribute("font-weight") === "bold",
                x0: t.getBBox().x, x1: t.getBBox().x + t.getBBox().width })),
            halos: [...g.querySelectorAll('rect[data-pnl="mega-halo"]')].map(r => ({ x0: +r.getAttribute("x"),
                x1: +r.getAttribute("x") + +r.getAttribute("width") })),
            bars: [...g.querySelectorAll(":scope > rect:not([data-pnl=mega-halo]), :scope > g:not([shape-rendering]) > rect")].map(r => ({ x: +r.getAttribute("x"), w: +r.getAttribute("width"),
                y: +r.getAttribute("y"), fill: r.getAttribute("fill"), stroke: r.getAttribute("stroke") })),
            axes: lines.map(l => ({ x: +l.getAttribute("x1"), stroke: l.getAttribute("stroke"), sw: +l.getAttribute("stroke-width") })),
            rects: [...g.querySelectorAll("rect")].map(r => ({ fill: r.getAttribute("fill"), stroke: r.getAttribute("stroke"),
                w: +r.getAttribute("width"), h: +r.getAttribute("height") })),
            stems: [...g.querySelectorAll("g:not([shape-rendering]) > line")].length,
            arrows: g.querySelectorAll('path:not([data-pnl="mega-break"])').length,
            // 1.5: break marks of capped elements (outlier zone, UN 5.3)
            breaks: g.querySelectorAll('path[data-pnl="mega-break"]').length,
            // 1.8.4 the head a capped pin keeps (its scenario mark) before the triangle
            pinHeads: [...g.querySelectorAll('rect[data-pnl="mega-pin-head"]')].map(r => ({ fill: r.getAttribute("fill"), stroke: r.getAttribute("stroke"),
                x: +r.getAttribute("x"), w: +r.getAttribute("width") })),
            // 1.8.2 ellipse emphasis (12G / 12H): ellipse box and the label it encloses
            ellipses: [...g.querySelectorAll('ellipse[data-pnl="mega-ellipse"]')].map(e => {
                const cx = +e.getAttribute("cx"), cy = +e.getAttribute("cy"), rx = +e.getAttribute("rx"), ry = +e.getAttribute("ry");
                const inside = [...g.querySelectorAll("text")].map(t => ({ t: t.textContent, b: t.getBBox() }))
                    .filter(x => x.b.x >= cx - rx && x.b.x + x.b.width <= cx + rx && x.b.y + x.b.height / 2 >= cy - ry && x.b.y + x.b.height / 2 <= cy + ry);
                // the ring stays off the bars of its row (no rect overlaps its horizontal extent at its height)
                const clear = [...g.querySelectorAll("rect")].filter(r => !r.getAttribute("data-pnl") && +r.getAttribute("height") > 2)
                    .every(r => { const x = +r.getAttribute("x"), w = +r.getAttribute("width"), y = +r.getAttribute("y"), h = +r.getAttribute("height");
                        return y > cy + 1 || y + h < cy - 1 || x + w <= cx - rx + 0.5 || x >= cx + rx - 0.5; });
                return { stroke: e.getAttribute("stroke"), fill: e.getAttribute("fill"), inside: inside.map(x => x.t), clear };
            }),
            pp: [...g.querySelectorAll('text[data-pnl="mega-pp"]')].map(t => t.textContent),
        };
    });
    const rowIds = [...body.querySelectorAll('rect[data-pnl-part="cells"]')].map(r => r.getAttribute("data-pnl-row"));
    const rowY = [...body.querySelectorAll('rect[data-pnl-part="cells"]')].map(r => +r.getAttribute("y"));
    const ruleColors = [...body.querySelectorAll("g[shape-rendering] > line")].map(l => l.getAttribute("stroke"));
    const headLines = head.querySelectorAll("line").length;
    const headRects = [...head.querySelectorAll("rect")].map(r => ({ fill: r.getAttribute("fill"), h: +r.getAttribute("height") }));
    const patterns = head.querySelectorAll("pattern").length + body.querySelectorAll("pattern").length;
    const toolbar = stage.querySelectorAll("button").length;
    // 1.1: legend text, colours of every mega element, the high-contrast patterns
    const headEl = stage.querySelector('[data-pnl="head"]');
    const legend = headEl ? headEl.innerText : "";
    const megaEls = [...stage.querySelectorAll('svg[data-pnl^="mega"] *')];
    const paints = [...new Set(megaEls.flatMap(e => [e.getAttribute("fill"), e.getAttribute("stroke")]).filter(Boolean))];
    const underlined = [...body.querySelectorAll('text[text-decoration="underline"]')].map(t => t.textContent);
    const pyMarkDashed = head.querySelectorAll('line[data-pnl="mega-mark-py"]').length;
    const hlBands = body.querySelectorAll('rect[data-pnl="mega-hl"]').length;
    const dashedRects = body.querySelectorAll("rect[stroke-dasharray]").length;
    const headFs = [...head.querySelectorAll("text")].map(t => +(t.getAttribute("font-size") || 0));
    const bg = getComputedStyle(stage.firstElementChild).backgroundColor;
    return { head: texts(head), body: texts(body), clipped, charts, rowIds, rowY, headRects, patterns, toolbar, ruleColors, headLines,
        bodyH: +body.getAttribute("height"), width: +body.getAttribute("width"),
        legend, paints, underlined, pyMarkDashed, dashedRects, headFs, bg, hlBands };
}

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1600, height: 1200 } });
    let errors = 0;
    page.on("console", m => { if (m.type() === "error") { errors++; console.log("[console]", m.text()); } });
    page.on("pageerror", e => { errors++; console.log("[pageerror]", e.message); });
    await page.goto("file://" + __dirname + "/test.html");
    await page.waitForTimeout(600);

    const ids = ["m1", "m2", "m3", "m4", "m5", "m6", "m7", "m8", "m9", "m10", "m11", "m12", "m13", "m14", "m15", "m16",
        "m17", "m18", "m19", "m20", "m21", "m22", "m23", "m24", "m25", "m26", "m27", "m28", "m29", "m30", "m31", "m32", "m33",
        "m34", "m35", "m36", "m37", "m38", "m39", "m40", "m41", "m42", "m43", "m44", "m45", "m46", "m47", "m48", "m49", "m50", "m51", "m52", "m53", "m54", "m55", "m56", "m57", "m58", "m59", "m60", "m61", "m62", "m63", "m64", "m65", "m66", "m67", "m68", "m69", "m70", "m71",
        "m72", "m73", "m74", "m75", "m76", "m77", "m78", "m79", "m80", "m81", "m82", "m83", "m84", "m85", "m86",
        // 1.9 report month
        "m87", "m88", "m89", "m90", "m91", "m92", "m93", "m94", "m95", "m96", "m97", "m98", "m100"];
    const S = {};
    for (const id of ids) {
        S[id] = await page.evaluate(readMega, id);
        const el = await page.$("#" + id);
        await el.screenshot({ path: `${__dirname}/mega-${id}.png` });
    }
    for (const id of ids) {
        check(`${id}: mega table rendered`, S[id] != null);
        if (S[id]) { check(`${id}: no clipped labels`, S[id].clipped.length === 0, S[id].clipped.slice(0, 5).join(", ")); }
    }
    const heads = id => S[id] ? S[id].head.map(t => t.t) : [];
    // 1.8 (B07) the ROI tree (driver tree, no mega table): texts of every card
    const T11 = {};
    for (const id of ["t11a", "t11b", "t11c"]) {
        // svg texts plus the lines of the HTML title block
        T11[id] = await page.evaluate(i => [...document.querySelectorAll(`#${i} svg text`)].map(t => t.textContent)
            .concat(document.getElementById(i).innerText.split("\n")), id);
        const el = await page.$("#" + id);
        await el.screenshot({ path: `${__dirname}/mega-${id}.png` });
    }
    // numbers group with a narrow no-break space (U+202F) — tests write a blank
    // 1.5.1: numbers carry the typographic minus (U+2212) — tests write "-85"
    const nb = t => t.replace(/(\d) (\d)/g, "$1\u202F$2").replace(/(^|[<(\s])-(?=\d)/g, "$1\u2212");
    const has = (id, t) => S[id] && S[id].body.some(x => x.t === nb(t));
    const cell = (id, t) => S[id] && S[id].body.find(x => x.t === nb(t));

    // ---- T03A: column set, values, %p row, marks, sign column ---------------
    check("m1 T03A heads PY PL AC ΔPY ΔPL (paired Δ%)", JSON.stringify(heads("m1")) === JSON.stringify(["PY", "PL", "AC", "ΔPY", "ΔPL"]), heads("m1").join("|"));
    check("m1 Sales revenue AC 1 031.2", has("m1", "1 031.2"));
    check("m1 Operating expenses ΔPY +37.4 (display orientation, costs up)", has("m1", "+37.4"));
    check("m1 Operating expenses ΔPY% +6.6% (1.5: one Δ% decimal in every template)", has("m1", "+6.6%"));
    check("m1 Gross margin AC 45.3% italic", cell("m1", "45.3%") && cell("m1", "45.3%").italic);
    check("m1 Gross margin ΔPY +8.6 pp (1.5.1: pp, Δ% decimals)", has("m1", "+8.6\u202Fpp"));
    check("m1 Gross margin: no relative Δ% any more (1.5.1)", !has("m1", "+23%") && !has("m1", "+23"));
    check("m1 Group result AC 422.2 bold", cell("m1", "422.2") && cell("m1", "422.2").bold);
    check("m1 sign column: = / + / − (U+2212)", has("m1", "=") && has("m1", "+") && has("m1", "\u2212"));
    check("1.5.1 no hyphen-minus in front of a number anywhere (m1, m3, m5, m15)", ["m1", "m3", "m5", "m15"].every(id => S[id]
        && !S[id].body.some(x => /(^|[^A-Za-z])-\d/.test(x.t)) && !S[id].charts.some(c => c.labels.some(l => /(^|[^A-Za-z])-\d/.test(l.t)))));
    check("m1 head marks: AC solid ink + PY gray", S.m1 && S.m1.headRects.some(r => r.fill === "#404040" && r.h === 4)
        && S.m1.headRects.some(r => r.fill === "#B3B3B3" && r.h === 4));
    check("m1 no chart columns", S.m1 && S.m1.charts.length === 0);
    check("m1 no thresholds footer", !has("m1", "Δ in red if:"));
    // ---- T03B: FC hatched mark --------------------------------------------
    check("m2 T03B heads PY PL FC", JSON.stringify(heads("m2").slice(0, 3)) === JSON.stringify(["PY", "PL", "FC"]), heads("m2").join("|"));
    check("m2 FC mark hatched (pattern)", S.m2 && S.m2.patterns > 0 && S.m2.headRects.some(r => /^url\(/.test(r.fill || "")));
    check("m2 FC Sales revenue 1 031.4", has("m2", "1 031.4"));

    // ---- T01A: two blocks, thresholds, flattened leaves ---------------------
    check("m3 block titles November / _November", heads("m3").includes("November") && heads("m3").includes("_November"));
    check("m3 heads per block PY PL AC ΔPY ΔPY% ΔPL ΔPL%",
        JSON.stringify(heads("m3").slice(2, 9)) === JSON.stringify(["PY", "PL", "AC", "ΔPY", "ΔPY%", "ΔPL", "ΔPL%"]), heads("m3").join("|"));
    check("m3 World AC month 3 254 + YTD 32 489", has("m3", "3 254") && has("m3", "32 489"));
    check("m3 duplicate leaves named after their region", has("m3", "Other Europe") && has("m3", "Other Americas"));
    check("m3 no subtotal rows (Europe hidden)", !has("m3", "Europe"));
    const red = (id, t) => S[id] && S[id].body.some(x => x.t === nb(t) && x.fill === "#E02B1D");
    check("m3 Germany ΔPY -85 red (< -20)", red("m3", "-85"));
    check("m3 Germany ΔPY% -24.6% red (< -10%)", red("m3", "-24.6%"));
    check("m3 Austria ΔPY +59 not red", has("m3", "+59") && !red("m3", "+59"));
    check("m3 YTD Germany ΔPY -274 red (< -220)", red("m3", "-274"));
    check("m3 footer Δ in red if: <-20 <-10% <-220", has("m3", "Δ in red if:") && has("m3", "<-20") && has("m3", "<-10%") && has("m3", "<-220"));
    // ---- T01B: subtotal blocks + spacer rows --------------------------------
    check("m4 subtotals Europe / Americas / Rest of World / World", ["Europe", "Americas", "Rest of World", "World"].every(t => has("m4", t)));
    check("m4 Europe ΔPL YTD -653 bold red", red("m4", "-653") && cell("m4", "-653").bold);
    if (S.m4) {
        const ids4 = S.m4.rowIds; const ys = S.m4.rowY;
        const iEu = ids4.indexOf("L:World¦Europe");
        const iWorld = ids4.indexOf("L:World");
        check("m4 spacer row after Europe (gap > row height)", iEu >= 0 && ys[iEu + 1] - ys[iEu] > 22 + 5, `${ys[iEu]} → ${ys[iEu + 1]}`);
        check("m4 spacer row before World", iWorld > 0 && ys[iWorld] - ys[iWorld - 1] > 22 + 5);
    }

    // ---- T02A: AC vs PL bars + pins, shared axis, two scales ----------------
    if (S.m5) {
        check("m5 four chart columns (ΔPL bar + pin per block)", S.m5.charts.length === 4);
        check("m5 PL axis = double line", S.m5.charts.every(c => c.axes.length === 2 && c.axes.every(a => a.stroke === "#404040" && a.sw === 1)));
        check("m5 AC bars solid teal/red", S.m5.charts[0].rects.some(r => r.fill === "#0E8585") && S.m5.charts[0].rects.some(r => r.fill === "#E02B1D"));
        check("m5 pins: ink heads + stems", S.m5.charts[1].rects.some(r => r.fill === "#404040" && r.w === 8) && S.m5.charts[1].stems > 10);
        check("m5 bar labels with explicit +", has("m5", "+47") && has("m5", "-31"));
        check("m5 pin labels without %", has("m5", "+16.5") && has("m5", "-19.4"));
        check("m5 heads ΔPL / ΔPL% centred", heads("m5").includes("ΔPL") && heads("m5").includes("ΔPL%"));
    }
    // ---- T02E: FC vs PY: hatched bars, gray axis, sorted Δ↓ (_YTD) -----------
    if (S.m6) {
        check("m6 PY axis = gray 3 px", S.m6.charts.every(c => c.axes.length === 1 && c.axes[0].stroke === "#B3B3B3" && c.axes[0].sw === 3));
        check("m6 FC bars hatched with outline", S.m6.charts[0].rects.some(r => /^url\(/.test(r.fill) && r.stroke));
        check("m6 FC pin heads hatched", S.m6.charts[1].rects.some(r => /^url\(/.test(r.fill) && r.stroke === "#404040"));
        check("m6 sort indicator ΔPY(↓) on the YTD block", heads("m6").filter(t => t === "ΔPY(↓)").length === 1);
        const ids6 = S.m6.rowIds;
        const eu = ids6.filter(x => x.startsWith("Europe:") || x.startsWith("L:") ? false : x.includes("Europe:"));
        void eu;
        const euRows = S.m6.rowIds.filter(x => x.startsWith("Europe:"));
        check("m6 Europe sorted by YTD ΔFC-PY desc, Other last", euRows[euRows.length - 1] === "Europe:Other" && euRows[0] === "Europe:Austria", euRows.join(","));
    }
    // ---- 1.8 T01C: T01B sorted by ΔPY _November, "Other" last, blocks as in the sheet ----
    if (S.m47) {
        const ids47 = S.m47.rowIds;
        const leaves = (g) => ids47.filter(x => x.startsWith(g + ":")).map(x => x.slice(g.length + 1));
        check("m47 T01C Europe by ΔPY _November desc, Other last (sheet order)",
            leaves("Europe").join() === "Austria,Switzerland,France,Poland,Sweden,Belgium,Germany,Other", leaves("Europe").join());
        check("m47 T01C Americas Brazil, Canada, USA, Other", leaves("Americas").join() === "Brazil,Canada,USA,Other", leaves("Americas").join());
        check("m47 T01C Rest of World China, Japan, Australia, Other", leaves("Rest of World").join() === "China,Japan,Australia,Other", leaves("Rest of World").join());
        const blocks = ["L:World¦Europe", "L:World¦Americas", "L:World¦Rest of World", "L:World"].map(x => ids47.indexOf(x));
        check("m47 T01C blocks Europe, Americas, Rest of World, then World", blocks.every((v, i) => v >= 0 && (i === 0 || v > blocks[i - 1])), blocks.join());
        check("m47 T01C sort indicator ΔPY(↓) once (the _November block)", heads("m47").filter(t => t === "ΔPY(↓)").length === 1, heads("m47").join("|"));
        check("m47 T01C integers like the 18.11. sheets (+431, not +431.0)", has("m47", "+431") && !has("m47", "+431.0"));
    }
    // ---- 1.8 (B03) synthetic total row over several structure roots (m48..m52) ----
    if (S.m48 && S.m50) {
        const ids48 = S.m48.rowIds; const y48 = S.m48.rowY;
        const last = ids48.length - 1;
        check("m48 the last row is the synthetic total", ids48[last] === "__TOTAL__", ids48.slice(-3).join(","));
        check("m48 the total is labelled in the report language (Gesamt) and bold", cell("m48", "Gesamt") && cell("m48", "Gesamt").bold);
        check("m48 spacer row before the total", y48[last] - y48[last - 1] > 22 + 5, `${y48[last - 1]} → ${y48[last]}`);
        check("m48 total values = the sheet's World row (AC 3 254 | 32 489, ΔPL −88 bold red, −71)",
            has("m48", "3 254") && has("m48", "32 489") && red("m48", "-88") && cell("m48", "-88").bold && has("m48", "-71"));
        check("m48 regions without World: Europe, Americas, Rest of World are blocks of their own",
            ["Europe", "Americas", "Rest of World"].every(t => has("m48", t)) && !has("m48", "World"));
        check("m50 structureTotal off (a report from before 1.8): no total row, otherwise the same rows",
            !S.m50.rowIds.includes("__TOTAL__") && JSON.stringify(S.m50.rowIds) === JSON.stringify(ids48.slice(0, last)),
            S.m50.rowIds.length + " vs " + last);
    }
    if (S.m49) {
        const i49 = S.m49.rowIds.indexOf("__TOTAL__"); const y = S.m49.rowY[i49];
        check("m49 the total row carries the author's name (World)", has("m49", "World") && cell("m49", "World").bold);
        check("m49 ΔPL of the total on the shared scale: −88 | −71 as bar labels", has("m49", "-88") && has("m49", "-71"));
        const inRow = c => c.bars.some(b => b.y >= y - 1 && b.y < y + 22);
        check("m49 every chart column draws an element in the total row (bars and pin heads)", i49 >= 0 && S.m49.charts.every(inRow),
            S.m49.charts.map(inRow).join(","));
    }
    if (S.m51) { check("m51 statement data: structureTotal draws no total row", !S.m51.rowIds.includes("__TOTAL__")); }
    if (S.m56) {
        const ids56 = S.m56.rowIds;
        check("m56 T01A over several roots: no region rows, leaves + the total (as the sheet)",
            !ids56.some(x => /^L:/.test(x)) && ids56[ids56.length - 1] === "__TOTAL__" && ids56.length === 17, ids56.join(","));
        check("m56 T01A repeated leaf names take the region (Other Europe)", has("m56", "Other Europe") && has("m56", "Other Americas"));
        check("m56 % of revenue: the total row is the base (100%)", has("m56", "100.0%"));
    }
    if (S.m52) {
        const ids52 = S.m52.rowIds;
        check("m52 T01C without a common root: blocks in category order (Europe, Americas, Rest of World), total last",
            ids52[ids52.length - 1] === "__TOTAL__" && ids52.indexOf("L:Europe") < ids52.indexOf("L:Americas")
            && ids52.indexOf("L:Americas") < ids52.indexOf("L:Rest of World"), ids52.filter(x => x.startsWith("L:") || x === "__TOTAL__").join(","));
    }
    // ---- 1.9 report month (m87..m99): T01D / T02E / T02F over the year 2026, AC Jan..Aug,
    // the FC measure AC&FC, PY / PL the whole year, every December value 4 321 (never printed
    // while November is the report month). Austria: FC Nov 690 (T01D) / 590 (T02E/F); FC
    // _November = AC Jan..Aug 3 960 + FC Sep..Oct + Nov = 5 597 / 5 517; PY 5 078 · PL 5 611.
    const RM = await page.evaluate(() => {
        const box = (id) => document.getElementById(id);
        const notes = (id) => [...box(id).querySelectorAll('[data-pnl="footnotes"] div')].map(d => d.textContent).join(" | ");
        // the classic table (m99): the texts of its head
        const classicHead = box("m99").innerText;
        return { n97: notes("m97"), n98: notes("m98"), n87: notes("m87"), n89: notes("m89"), classicHead,
            o98: (window.__rmObjects || {}).m98 || null, o89: (window.__rmObjects || {}).m89 || null,
            dec: window.MEGA_DEMO.RM_DEC };
    });
    {
        const el = await page.$("#m99");
        await el.screenshot({ path: `${__dirname}/mega-m99.png` });
    }
    const anyText = (id, t) => S[id] && (S[id].body.some(x => x.t === nb(t)) || S[id].charts.some(c => c.labels.some(l => l.t === nb(t))));
    const allTexts = (id) => S[id] ? S[id].body.map(x => x.t).concat(S[id].charts.flatMap(c => c.labels.map(l => l.t))) : [];
    const blocksAre = (id, m) => heads(id)[0] === m && heads(id)[1] === "_" + m;
    const noDec = (id) => !allTexts(id).some(t => t.replace(/ /g, " ").includes("4 321"));
    for (const [id, how] of [["m87", "minuend, AC&FC to Nov"], ["m88", "role “November”, AC&FC to Dec"], ["m89", "no AC data, fixed “Nov”"]]) {
        check(`${id} 1.9 T01D (${how}): blocks November | _November`, blocksAre(id, "November"), heads(id).slice(0, 2).join("|"));
        check(`${id} 1.9 T01D: FC of November (Austria 690, World 3 921), _November = Jan..Nov (Austria FC 5 597, PY 5 078, PL 5 611)`,
            anyText(id, "690") && anyText(id, "3 921") && anyText(id, "5 597") && anyText(id, "5 078") && anyText(id, "5 611"));
        check(`${id} 1.9 T01D: December (4 321) never printed`, noDec(id));
    }
    for (const [id, how] of [["m90", "minuend, AC&FC to Nov"], ["m91", "fixed “2026-11”, AC&FC to Dec"], ["m92", "no AC data, role 202611"]]) {
        check(`${id} 1.9 T02E (${how}): blocks November | _November`, blocksAre(id, "November"), heads(id).slice(0, 2).join("|"));
        check(`${id} 1.9 T02E: FC Austria 590 in the month, 5 517 _November, PY 5 078; no December`,
            anyText(id, "590") && anyText(id, "5 517") && anyText(id, "5 078") && noDec(id));
    }
    for (const [id, how] of [["m93", "minuend, AC&FC to Nov"], ["m94", "role as a date 30.11.2026"], ["m95", "no AC data, minuend"]]) {
        check(`${id} 1.9 T02F (${how}): blocks November | _November`, blocksAre(id, "November"), heads(id).slice(0, 2).join("|"));
        check(`${id} 1.9 T02F: FC Austria 590 / 5 517, PL 5 611 _November; no December`,
            anyText(id, "590") && anyText(id, "5 517") && anyText(id, "5 611") && noDec(id));
    }
    check("m89 1.9 the author's fixed month over an applied T01D is kept (no template re-apply)",
        RM.o89 && RM.o89.reportMonth === "fixed" && RM.o89.reportMonthFixed === "Nov" && !/Report month/.test(RM.n89), JSON.stringify(RM.o89 && RM.o89.reportMonth) + " " + RM.n89);
    check("m87 1.9 a hit leaves no report-month note", !/Report month/.test(RM.n87), RM.n87);
    check("m96 1.9 T01D without AC data, minuend, AC&FC to Dec: the last FC month December", blocksAre("m96", "December"), heads("m96").slice(0, 2).join("|"));
    check("m97 1.9 fixed “Foo” names no month: back to the last AC month (August | _August)", blocksAre("m97", "August"), heads("m97").slice(0, 2).join("|"));
    check("m97 1.9 … and the warnings say so", /Report month "Foo" is not on the period axis: the table shows the default report month\./.test(RM.n97), RM.n97);
    check("m98 1.9 T01D applied before 1.9 (no reportMonth stored): stays at the last AC month (August), no note",
        blocksAre("m98", "August") && RM.o98 && !("reportMonth" in RM.o98) && !/Report month/.test(RM.n98), heads("m98").slice(0, 2).join("|"));
    check("m99 1.9 classic table, reportMonth period (empty role value = unbound): month block December, YTD _Dec",
        /MTD Dec/.test(RM.classicHead) && /\(_Dec\)/.test(RM.classicHead), RM.classicHead.slice(0, 300));

    // ---- 1.9 report month BEFORE the last actuals month (fixed Jun, AC Jan..Aug, MEGA_DEMO.statementRm):
    // every view reads Jan..Jun — revenue AC 750 (all AC months would be 1 080), PL 780, ΔPL −30;
    // margin AC 52.0 %, PL 50.0 %, +2.0 pp (over all months 55.6 % / 59.4 %)
    const RB = await page.evaluate(() => {
        const out = {};
        for (const id of ["p31", "p32", "p33", "p34", "p35"]) {
            const st = document.getElementById(id);
            out[id] = [...st.querySelectorAll("svg text")].map(t => t.textContent)
                .concat(st.innerText.split(/[\n\t]+/)).map(t => t.trim()).filter(Boolean);
        }
        return out;
    });
    for (const id of ["p31", "p32", "p33", "p34", "p35"]) {
        const el = await page.$("#" + id);
        await el.screenshot({ path: `${__dirname}/rm-${id}.png` });
    }
    const rbHas = (id, t) => RB[id].includes(nb(t));
    const rbNone = (id, ts) => ts.every(t => !RB[id].some(x => x.includes(nb(t))));
    check("p31 1.9 classic table, fixed Jun: YTD revenue AC 750 · PL 780 · ΔPL −30, cost 360 / 390, margin 52.0% vs PL 50.0% (+2.0pp)",
        ["750", "780", "-30", "360", "390", "52.0%", "50.0%", "+2.0pp"].every(t => rbHas("p31", t)) && rbNone("p31", ["1 080", "55.6%", "59.4%"]),
        RB.p31.slice(0, 80).join("|"));
    check("p31 1.9 the month block is June (revenue AC 150, margin 60.0%)", rbHas("p31", "150") && rbHas("p31", "60.0%"));
    check("p32 1.9 bars, fixed Jun: AC 750 (not 1 080), ΔPL −30, margin 52.0% +2.0pp",
        ["750", "-30", "52.0%", "+2.0pp"].every(t => rbHas("p32", t)) && rbNone("p32", ["1 080", "55.6%"]), RB.p32.slice(0, 60).join("|"));
    check("p33 1.9 waterfall YTD, fixed Jun: PL 780 → AC 750, ΔPL −30, margin 50.0% / 52.0%",
        ["780", "750", "-30", "50.0%", "52.0%"].every(t => rbHas("p33", t)) && rbNone("p33", ["1 080", "1 920"]), RB.p33.slice(0, 60).join("|"));
    check("p34 1.9 tree mini bridges, fixed Jun: Revenue PL 780 · Δ −30.0 · AC 750, margin PL 50.0% · AC 52.0% · +2.0pp",
        ["780", "-30.0", "750", "50.0%", "52.0%", "+2.0pp"].every(t => rbHas("p34", t)) && rbNone("p34", ["1 080", "55.6%"]), RB.p34.slice(0, 60).join("|"));
    // p35: the margin row of a column category reads its window in the category's own model
    const p35 = RB.p35.join("|");
    check("p35 1.9 column category, fixed Jun: margin A 52.0% / 50.0% +2.0pp, B 10.0% / 9.8% +0.2pp, total 26.2% / 25.4% +0.8pp",
        /52\.0%\|50\.0%\|\+2\.0pp\|10\.0%\|9\.8%\|\+0\.2pp\|26\.2%\|25\.4%\|\+0\.8pp/.test(p35), p35.slice(p35.indexOf("Margin"), p35.indexOf("Margin") + 160));
    check("m100 1.9 T03A, fixed Jun: revenue PY 720 · PL 780 · AC 750, margin 54.2% / 50.0% / 52.0%, ΔPL +2.0 pp",
        ["720.0", "780.0", "750.0", "54.2%", "50.0%", "52.0%", "+2.0 pp"].every(t => anyText("m100", t)) && !anyText("m100", "1 080.0"),
        allTexts("m100").slice(0, 40).join("|"));

    // ---- 1.9 interaction: role changes between updates (cache, no rebuild), the reader's scenario
    // under minuend, "back to template" after a changed report month, a role without a match
    const RI = await page.evaluate(() => {
        const out = {};
        const mk = (id, w, h) => { const d = document.createElement("div"); d.id = id; d.className = "stage"; d.style.cssText = `width:${w}px;height:${h}px`; document.body.appendChild(d); return d; };
        const rows = MEGA_DEMO.statementRm();
        const base = { titleBlock: { periodLine: "2026" }, hierarchy: { defaultLevel: 0 }, toolbar: { show: false },
            numbers: { scaling: "none", decimals: 0 }, state: { uiState: JSON.stringify({ blocks: { mtd: true, ytd: true, fy: false } }) } };
        const head = (id) => (document.getElementById(id).innerText.match(/MTD \w+|\(_\w+\)/g) || []).join(" ");
        const notes = (id) => [...document.getElementById(id).querySelectorAll('[data-pnl="footnotes"] div')].map(d => d.textContent).join(" | ");
        // I1: one visual, the role changes from update to update
        mk("ri1", 1500, 400);
        const { v } = runRm("ri1", rows, base, "2026-05");
        const up = (role, objects) => v.update({ dataViews: [rmDv(rows, objects || base, role)], viewport: { width: 1500, height: 400 }, type: 2 });
        const ver0 = v.modelVer;
        out.i1 = [["2026-05", head("ri1")]];
        up("2026-06"); out.i1.push(["2026-06", head("ri1")]);
        up(202605); out.i1.push(["202605", head("ri1")]);
        up(202606); out.i1.push(["202606", head("ri1")]);
        out.i1ver = v.modelVer - ver0;
        // I4: a role without a match, then the role gone again
        up("Quatsch"); out.i4miss = [head("ri1"), notes("ri1")];
        up(undefined); out.i4none = [head("ri1"), notes("ri1")];
        // I2: the reader's scenario view under minuend (T01D: AC to Aug, AC&FC to Nov)
        const reg = MEGA_DEMO.regionsRm({ fc: "T01D" });
        const R0 = { titleBlock: { periodLine: "2026" }, hierarchy: { defaultLevel: 0 }, toolbar: { show: false }, numbers: { scaling: "none" } };
        mk("ri2", 1320, 800);
        const r2 = runRm("ri2", reg, { ...R0, columns: { template: "T01D" } });
        const megaHead = () => [...document.querySelectorAll('#ri2 svg[data-pnl="mega-head"] text')].slice(0, 2).map(t => t.textContent).join("|");
        const written = (window.__persist || []).filter(x => x.id === "ri2").map(x => x.p)[0];
        const cols = {}; const nums = {};
        for (const m of written.merge) { if (m.objectName === "columns") { Object.assign(cols, m.properties); } if (m.objectName === "numbers") { Object.assign(nums, m.properties); } }
        const stored = { ...R0, columns: { ...cols, template: "T01D", templateApplied: "T01D" }, numbers: { ...nums, scaling: "none" } };
        const up2 = (extra, uiState) => r2.v.update({ dataViews: [rmDv(reg, { ...stored, ...(extra || {}), ...(uiState ? { state: { uiState: JSON.stringify(uiState) } } : {}) })],
            viewport: { width: 1320, height: 800 }, type: 2 });
        up2(); out.i2 = [["pane FC", megaHead()]];
        up2(null, { megaMin: "ac" }); out.i2.push(["reader AC", megaHead()]);
        up2(null, { megaMin: "fc" }); out.i2.push(["reader FC", megaHead()]);
        // I3: "back to template" (edit mode, toolbar on) after a changed report month
        mk("ri3", 1320, 800);
        const h3 = makeHost("en-US"); h3.persistProperties = () => {};
        const v3 = new Visual({ element: document.getElementById("ri3"), host: h3 });
        const ed = (c) => { v3.update({ dataViews: [rmDv(reg, { ...stored, toolbar: { show: true }, columns: c })], viewport: { width: 1320, height: 800 }, type: 2, viewMode: 1 });
            return !!document.querySelector('#ri3 [data-pnl="tb-template-reset"]'); };
        out.i3 = {
            asApplied: ed({ ...stored.columns }),
            changed: ed({ ...stored.columns, reportMonth: "fixed", reportMonthFixed: "Oct" }),
            pre19: ed(Object.fromEntries(Object.entries(stored.columns).filter(([k]) => k !== "reportMonth"))),
            picker: !!document.querySelector('#ri3 [data-pnl="tb-template"]'),
        };
        return out;
    });
    check("I1 1.9 role between updates: May → Jun (text), 202605 → 202606 (number) switch the month block and the YTD marker",
        JSON.stringify(RI.i1.map(x => x[1])) === JSON.stringify(["MTD May (_May)", "MTD Jun (_Jun)", "MTD May (_May)", "MTD Jun (_Jun)"]), JSON.stringify(RI.i1));
    check("I1 1.9 … without rebuilding the model (the role is not in the fingerprint)", RI.i1ver === 0, String(RI.i1ver));
    check("I4 1.9 a role without a match: the default month (Aug) and the note naming the value; the role gone: no note",
        RI.i4miss[0] === "MTD Aug (_Aug)" && /Report month "Quatsch" is not on the period axis/.test(RI.i4miss[1])
        && RI.i4none[0] === "MTD Aug (_Aug)" && !/Report month/.test(RI.i4none[1]), JSON.stringify([RI.i4miss, RI.i4none]));
    check("I2 1.9 minuend follows the reader's scenario view: FC → November, AC → August, FC again → November",
        JSON.stringify(RI.i2.map(x => x[1])) === JSON.stringify(["November|_November", "August|_August", "November|_November"]), JSON.stringify(RI.i2));
    check("I3 1.9 back to template: none as applied, offered after reportMonth was changed, none for a report applied before 1.9",
        RI.i3.picker && RI.i3.asApplied === false && RI.i3.changed === true && RI.i3.pre19 === false, JSON.stringify(RI.i3));

    // ---- 1.8 (B04) sort by Δ%, block order of the sheets (m53..m55) ----------------
    const leavesOf = (id, g) => S[id].rowIds.filter(x => x.startsWith(g + ":")).map(x => x.slice(g.length + 1)).join();
    const blockOrder = (id) => S[id].rowIds.filter(x => /^L:World¦/.test(x)).map(x => x.slice(8)).join();
    if (S.m53) {
        check("m53 T01D Europe by ΔPY% of the month (sheet: Austria, Sweden, Poland, Switzerland, Belgium, France, Germany, Other)",
            leavesOf("m53", "Europe") === "Austria,Sweden,Poland,Switzerland,Belgium,France,Germany,Other", leavesOf("m53", "Europe"));
        check("m53 T01D Americas Brazil, Canada, USA, Other · Rest of World Japan, Australia, China, Other",
            leavesOf("m53", "Americas") === "Brazil,Canada,USA,Other" && leavesOf("m53", "Rest of World") === "Japan,Australia,China,Other",
            leavesOf("m53", "Americas") + " | " + leavesOf("m53", "Rest of World"));
        check("m53 T01D arrow on ΔPY% of the month, once", heads("m53").filter(t => t === "ΔPY%(↓)").length === 1 && !heads("m53").some(t => /ΔPY\(↓\)/.test(t)), heads("m53").join("|"));
        check("m53 T01D FC values of the sheet (Austria 690, Europe 2 195, World 3 921; ΔPY% +38.0%)",
            has("m53", "690") && has("m53", "2 195") && has("m53", "3 921") && has("m53", "+38.0%"));
        check("m53 T01D blocks in category order", blockOrder("m53") === "Europe,Americas,Rest of World", blockOrder("m53"));
    }
    if (S.m54) {
        check("m54 T02D Europe by ΔPL% _November (sheet: Switzerland, Sweden, Poland, Germany, Austria, Belgium, France, Other)",
            leavesOf("m54", "Europe") === "Switzerland,Sweden,Poland,Germany,Austria,Belgium,France,Other", leavesOf("m54", "Europe"));
        check("m54 T02D Americas Canada, Brazil, USA, Other (sheet)", leavesOf("m54", "Americas") === "Canada,Brazil,USA,Other", leavesOf("m54", "Americas"));
        check("m54 T02D arrow ΔPL%(↓) on the pin head of the _November block, once", heads("m54").filter(t => t === "ΔPL%(↓)").length === 1, heads("m54").join("|"));
        check("m54 T02D blocks in category order (Europe −3.5 % before Americas +0.3 %, as the sheet)",
            blockOrder("m54") === "Europe,Americas,Rest of World", blockOrder("m54"));
    }
    if (S.m57) {
        check("m57 T02C applied fresh: blocks in category order (sheet), Europe rows by ΔPL of the month",
            blockOrder("m57") === "Europe,Americas,Rest of World" && leavesOf("m57", "Europe").split(",")[0] === "Other" === false
            && leavesOf("m57", "Europe").endsWith("Other"), blockOrder("m57") + " | " + leavesOf("m57", "Europe"));
    }
    if (S.m60) {
        check("m60 T02D with the sheet's _November numbers: Rest of World China, Japan, Australia, Other (sheet)",
            leavesOf("m60", "Rest of World") === "China,Japan,Australia,Other", leavesOf("m60", "Rest of World"));
        check("m60 T02D Europe and Americas as in the sheet", leavesOf("m60", "Europe") === "Switzerland,Sweden,Poland,Germany,Austria,Belgium,France,Other"
            && leavesOf("m60", "Americas") === "Canada,Brazil,USA,Other", leavesOf("m60", "Europe") + " | " + leavesOf("m60", "Americas"));
        check("m60 T02D totals of the sheet: Europe ΔPL −195, Rest of World +118, World −51 and −0.2%",
            has("m60", "-195") && has("m60", "+118") && has("m60", "-51") && has("m60", "-0.2"), "");
    }
    if (S.m55) {
        check("m55 T02C as stored before 1.8 (keepBlockOrder absent): blocks sorted by their Δ as in 1.5.2 (Americas −17 before Europe −36)",
            blockOrder("m55") === "Americas,Europe,Rest of World", blockOrder("m55"));
    }
    // ---- 1.8.3 (sheet 12G) margin values in the value cascades ---------------------------------
    if (S.m27) {
        const kpi = await page.evaluate(() => [...document.querySelectorAll('#m27 text[data-pnl="mega-kpi"]')]
            .map(t => ({ t: t.textContent, it: t.getAttribute("font-style") === "italic" })));
        check("m27 12G Gross margin in the value cascades: 36.0% (PY) and 30.8% (AC&FC), italic, as the sheet",
            kpi.length === 2 && kpi.every(k => k.it) && kpi.map(k => k.t).join(",") === "36.0%,30.8%", JSON.stringify(kpi));
    }
    if (S.m67) {
        // the PY margin sits right in front of a low level: it would cross the zero line, so it gets a paper box
        const k = await page.evaluate(() => {
            const t = [...document.querySelectorAll('#m67 text[data-pnl="mega-kpi"]')];
            return t.map(x => { const b = x.getBBox(); const halo = [...x.parentNode.querySelectorAll('rect[data-pnl="mega-halo"]')]
                .some(r => +r.getAttribute("x") <= b.x + 0.5 && +r.getAttribute("x") + +r.getAttribute("width") >= b.x + b.width - 0.5
                    && Math.abs(+r.getAttribute("y") + +r.getAttribute("height") / 2 - (b.y + b.height / 2)) < 4);
                return { t: x.textContent, halo }; });
        });
        check("m67 a margin value on the zero line gets a paper box (no axis through the digits)", k.length >= 1 && k[0].halo, JSON.stringify(k));
    }
    // ---- 1.8.3 sheet notation ------------------------------------------------------------------
    if (S.m68 && S.m27) {
        const H = heads("m68");
        check("m68 12G sheet notation: heads PY · YTD … Year, no FY block title, no AC&FC (m27 keeps FY 2025 / AC&FC)",
            H.includes("YTD") && H.includes("Year") && !H.includes("AC&FC") && !H.some(h => /^FY/.test(h))
            && heads("m27").includes("AC&FC") && heads("m27").some(h => /^FY/.test(h)), H.join("|"));
        const kpi = await page.evaluate(() => [...document.querySelectorAll('#m68 text[data-pnl="mega-kpi"]')].map(t => t.textContent));
        check("m68 12G sheet notation: margins whole as the sheet (36%, 31%)", kpi.join(",") === "36%,31%", kpi.join(","));
    }
    if (S.m69 && S.m70 && S.m71) {
        const H = heads("m69");
        check("m69 12H with an FY block in sheet notation: no block title, the plan column heads \"PL 2025\" (the year of the block)",
            H.includes("PL 2025") && !H.includes("PL") && !H.some(h => /^FY/.test(h)), H.join("|"));
        const H70 = heads("m70");
        check("m70 T03A over a YTD block in sheet notation: no year in any head (the block is no full year)",
            !H70.some(h => /20\d\d/.test(h)) && H70.includes("AC") && H70.includes("PL"), H70.join("|"));
        const k71 = await page.evaluate(() => [...document.querySelectorAll('#m71 text[data-pnl="mega-kpi"]')].map(t => t.textContent));
        check("m71 12G sheet notation with Δ% decimals set by hand: the margins keep a decimal again (36.00%)",
            k71.length === 2 && k71.every(t => /\.\d+%$/.test(t)), k71.join(","));
        const pp68 = await page.evaluate(() => [...document.querySelectorAll('#m68 text[data-pnl="mega-pp"]')].map(t => t.textContent));
        check("m68 whole-number sheet margins keep one decimal on their pp (−5.2 pp, never −5 pp)",
            pp68.length === 1 && /5\.2/.test(pp68[0]), pp68.join(","));
    }
    // ---- 1.8.2 sheet options ------------------------------------------------------------------
    if (S.m61 && S.m27) {
        const E = S.m61.charts.flatMap(c => c.ellipses);
        check("m61 12G ellipse style: exactly two ellipses (Sales revenue, Group result), no band",
            E.length === 2 && S.m61.hlBands === 0 && S.m27.charts.every(c => c.ellipses.length === 0), JSON.stringify(E) + " bands " + S.m61.hlBands);
        check("m61 every ellipse encloses exactly one Δ number with a sign, unfilled",
            E.every(e => e.inside.length === 1 && /^[+\u2212]/.test(e.inside[0]) && e.fill === "none"), JSON.stringify(E));
        // the ellipses sit in the ΔPY bars (the chart column with +885 and +144), as on the sheet
        const withE = S.m61.charts.filter(c => c.ellipses.length > 0);
        check("m61 the ellipses ring +885 and +144 in the ΔPY bar column, and stay off the bars",
            withE.length === 1 && JSON.stringify(E.map(e => e.inside[0]).sort()) === JSON.stringify([nb("+144"), nb("+885")])
            && withE[0].labels.some(l => l.t === nb("+721")) && E.every(e => e.clear),
            JSON.stringify(E));
    }
    if (S.m64) {
        const E = S.m64.charts.flatMap(c => c.ellipses);
        check("m64 style both: band and one ellipse for Group result", S.m64.hlBands === 1 && E.length === 1, S.m64.hlBands + " / " + E.length);
    }
    if (S.m62 && S.m58) {
        // the texts of the margin row (same baseline as its +8.6%p)
        const mRow = id => { const c = cell(id, "+8.6%p"); return c ? S[id].body.filter(x => Math.abs(x.y - c.y) < 0.5).map(x => x.t) : []; };
        check("m62 T03A margin relative change: +8.6%p in Δ and +23% in Δ% (sheet T03A), m58 without it",
            mRow("m62").includes("+23%") && mRow("m58").length > 0 && !mRow("m58").includes("+23%"),
            mRow("m62").join(" ") + " | " + mRow("m58").join(" "));
    }
    if (S.m63 && S.m12) {
        const pp12 = S.m12.charts.flatMap(c => c.pp), pp63 = S.m63.charts.flatMap(c => c.pp);
        check("m63 T04C without margin Δ at the axis (as in the sheet), m12 keeps it; charts and margin values unchanged",
            pp12.length > 0 && pp63.length === 0 && S.m63.charts.length === S.m12.charts.length && S.m12.charts.length > 0
            && has("m63", "9.7%") && has("m63", "11.0%"),
            pp12.join(",") + " / " + pp63.join(","));
    }
    if (S.m65 && S.m66) {
        const E = S.m65.charts.flatMap(c => c.ellipses);
        check("m65 T04C ellipse on the ΔPY waterfall: one ring (Operating result +12.78), the margin row keeps the band",
            E.length === 1 && E[0].inside.length === 1 && E[0].inside[0] === nb("+12.78") && S.m65.hlBands === 1, JSON.stringify(E) + " bands " + S.m65.hlBands);
        check("m66 T03A has no chart column: style ellipse falls back to the band", S.m66.charts.length === 0 && S.m66.hlBands === 1,
            S.m66.charts.length + " charts, bands " + S.m66.hlBands);
    }
    // ---- 1.8 (B14) notation details of the sheets ------------------------------------------
    if (S.m58) {
        check("m58 T03A with the sheet's Δ% decimals: whole numbers (+7% instead of +6.6%)", has("m58", "+7%") && !has("m58", "+6.6%"));
        check("m58 margin and its Δ keep one decimal as in the sheet (45.3%, +8.6%p)", has("m58", "+8.6%p") && has("m58", "45.3%"),
            S.m58.body.filter(x => /p$|%$/.test(x.t)).map(x => x.t).join(" "));
    }
    if (S.m47 && S.m59 && S.m34 && S.m10 && S.m11 && S.m8) {
        // 1.8.4 T01C applied fresh writes numbers.roundedZero = plain (until 1.8.3: "+0.0%"); a report that
        // applied it before keeps its stored setting, the property default stays "signed" (m34, templateApplied)
        check("m47 1.8.4 T01C applied fresh: the World ΔPY% that rounds to zero prints 0.0% as the sheet", has("m47", "0.0%") && !has("m47", "+0.0%"));
        check("m34 T01A applied before 1.8.4 (templateApplied, nothing written): the rounded zero keeps its sign (+0.0%)", has("m34", "+0.0%"));
        // 1.8.4 every template writes plain (T04A m10, T04B m11); without a template the default "signed" stays (m8)
        const lbl = (id, t) => S[id].charts.some(c => c.labels.some(l => l.t === t));
        check("m10 T04A / m11 T04B applied fresh print their rounded-zero Δ plain (0.0, 0.00), m8 without a template keeps +0.0",
            lbl("m10", "0.0") && !lbl("m10", "+0.0") && !has("m11", "+0.0") && !lbl("m11", "+0.0") && has("m8", "+0.0"));
        check("m59 roundedZero plain: World ΔPY% 0.0% as in the sheet", has("m59", "0.0%") && !has("m59", "+0.0%"));
    }
    // ---- 1.8.4 wave 1 (notation) --------------------------------------------------------------
    if (S.m72 && S.m73) {
        // the row of a label: every body text on the same baseline
        const rowOf = (id, label) => { const l = S[id].body.find(x => x.t === label); return l ? S[id].body.filter(x => Math.abs(x.y - l.y) < 0.5).map(x => x.t) : []; };
        const fin = rowOf("m72", "Financial income, net");
        check("m72 T03A Δ% n.a. on a sign change: Financial income −15.0 → 69.6 keeps ΔPY +84.6, ΔPY% reads \"n.a.\" (was +564.0%); ΔPL% +5.5% stays",
            fin.includes(nb("-15.0")) && fin.includes("+84.6") && !fin.some(t => /564/.test(t)) && fin.filter(t => /%$/.test(t)).join() === "+5.5%"
            && fin.includes("n.a."), fin.join("|"));
        const naCell = S.m72.body.find(x => x.t === "n.a.");
        check("m72 \"n.a.\" is soft and italic, not bold", naCell && naCell.italic && !naCell.bold && naCell.fill !== "#1A1A1A", JSON.stringify(naCell));
        const opex = rowOf("m72", "Operating expenses");
        check("m72 cost rows (both negative in the calculation) keep their Δ% (+6.6%, +3.0%)", opex.includes("+6.6%") && opex.includes("+3.0%"), opex.join("|"));
        const inv = rowOf("m72", "Investment income");
        check("m72 T03A writes roundedZero = plain: Investment income 43.0 → 43.02 prints ΔPY 0.0 / 0.0% (was +0.0 / +0.0%)",
            inv.includes("0.0") && inv.includes("0.0%") && !inv.some(t => /^[+\u2212]0\.0/.test(t)), inv.join("|"));
        const red = (id, label, t) => { const l = S[id].body.find(x => x.t === label); const c = l && S[id].body.find(x => Math.abs(x.y - l.y) < 0.5 && x.t === nb(t) && x.x < l.x);
            return c ? c.fill : null; };
        const us = red("m73", "USA", "-35"); const cn = red("m73", "China", "-35");
        check("m73 T01A threshold −35 reads the printed Δ: USA (−34.6) and China (−35.4) both print −35 in the same ink, not red",
            us != null && us === cn && us !== "#E02B1D", `${us} / ${cn}`);
        const se = red("m73", "Sweden", "-10.0%");
        check("m73 Sweden ΔPL% −10.02 % prints −10.0 %: not below −10 %, not red (was red)", se != null && se !== "#E02B1D", String(se));
        const ge = red("m73", "Germany", "-85");
        check("m73 Germany ΔPY −85 stays red", ge === "#E02B1D", String(ge));
    }
    if (S.m77) {
        const na77 = await page.evaluate(() => [...document.querySelectorAll('#m77 text[data-pnl="mega-na"]')].map(t => ({ t: t.textContent,
            y: +t.getAttribute("y"), italic: t.getAttribute("font-style") === "italic" })));
        const fin77 = S.m77.body.find(x => x.t === "Financial income, net");
        const pinCol = S.m77.charts.find(c => c.labels.some(l => l.t === "n.a."));
        check("m77 T04A: the ΔPL% pin column prints \"n.a.\" for Financial income (PL −15 → AC 66.0) and the result rows that cross zero with it, no pin there",
            // the result rows below cross zero too (PL turns negative through the −15): n.a. there as well
            na77.length === 3 && na77.every(x => x.t === "n.a." && x.italic) && fin77 && Math.abs(na77[0].y - fin77.y) < 0.5 && pinCol != null,
            JSON.stringify({ na77, y: fin77 && fin77.y }));
    }
    if (S.m78 && S.m79 && S.m80) {
        const inv = S.m78.body.find(x => x.t === "Investment income");
        const row78 = inv ? S.m78.body.filter(x => Math.abs(x.y - inv.y) < 0.5).map(x => x.t) : [];
        check("m78 float noise is no sign change: Investment income AC 0.3−0.1−0.2 prints 0.0, ΔPY% −100.0% (not n.a.)",
            row78.includes("0.0") && row78.includes(nb("-100.0%")) && !row78.includes("n.a."), row78.join("|"));
        const p79 = S.m79.charts.find(c => c.pinHeads.length > 0);
        const ax79 = p79 && p79.axes.length ? Math.min(...p79.axes.map(a => a.x)) : null;
        check("m79 a negative capped pin keeps its filled AC head left of the axis, before its triangle (Germany −98.2)",
            p79 != null && p79.pinHeads.length === 1 && ax79 != null && p79.pinHeads[0].x + p79.pinHeads[0].w < ax79
            && p79.pinHeads[0].fill === "#404040" && p79.breaks === 1 && p79.labels.some(l => l.t === nb("-98.2")),
            JSON.stringify(p79 && { h: p79.pinHeads, ax79, l: p79.labels.map(l => l.t) }));
        const p80 = S.m80.charts.find(c => c.pinHeads.length > 0);
        // the same three rows as in the light palette (m74), each head in front of its triangle, the stem ends in it
        const p74 = S.m74.charts.find(c => c.pinHeads.length > 0);
        check("m80 high contrast: the three capped FC pins keep their head (hatch pattern or hollow outline in the foreground), at the same place as m74",
            p80 != null && p80.pinHeads.length === 3 && p80.pinHeads.every(h => h.fill && (/^url\(/.test(h.fill) || (h.stroke && h.fill !== h.stroke)))
            && p74 != null && p80.pinHeads.every((h, i) => Math.abs(h.x - p74.pinHeads[i].x) < 0.5) && p80.breaks === 3,
            JSON.stringify(p80 && p80.pinHeads));
    }
    if (S.m81 && S.m38) {
        // 1.8.4 a flat list: one row pitch between the customers, the spacer only before the total
        const ys = S.m81.rowY; const steps = ys.slice(1).map((y, i) => Math.round(y - ys[i]));
        const pitch = steps[0];
        check("m81 T02B on a flat list: no spacer rows between the 8 customers (one pitch), one gap before the total",
            ys.length === 9 && steps.slice(0, 7).every(d => d === pitch) && steps[7] > pitch, steps.join(","));
        // a hierarchy keeps its blocks (1.5.1 rule): m38 regions still separate their elements
        const ys38 = S.m38.rowY; const st38 = ys38.slice(1).map((y, i) => Math.round(y - ys38[i]));
        check("m38 hierarchy unchanged: region blocks keep their spacer rows", new Set(st38).size > 1, st38.join(","));
    }
    if (S.m84 && S.m85 && S.m86 && S.m81) {
        const steps = id => { const ys = S[id].rowY; return ys.slice(1).map((y, i) => Math.round(y - ys[i])); };
        // a one-child group folds into one row; as a block of its own it keeps its spacer (step > the flat pitch of m81)
        const flatPitch = steps("m81")[0];
        check("m84 a list of one-child groups (region → one customer) keeps its blocks (flatTop from the model)",
            steps("m84").length > 0 && steps("m84").every(d => d > flatPitch), steps("m84").join(",") + " vs " + flatPitch);
        check("m85 a mixed list (leaves and one group of two) keeps its blocks", new Set(steps("m85")).size > 1, steps("m85").join(","));
        const s86 = steps("m86");
        check("m86 a flat list under ⚡ hide stays dense: one pitch between the customers left, one gap before the total",
            S.m86.rowY.length >= 3 && S.m86.rowY.length < 9 && new Set(s86.slice(0, -1)).size === 1 && s86[s86.length - 1] > s86[0], s86.join(","));
    }
    {
        // 1.8.4 layout.maximize over a size series: never past the tile (height, width), k never falls with
        // more width or more height (the search is checked step by step on a 0.02 grid; before: m15
        // 1320 × 700 ended 34 px below the tile, k swung with every pixel of width)
        const series = await page.evaluate(() => {
            const W = [900, 1100, 1300, 1396, 1500, 1700, 1900]; const H = [250, 500, 742, 1100];
            const out = {};
            for (const id of ["m15", "m40", "m82", "m5"]) {
                const src = window.__visuals[id].lastDv;
                const data = { ...src, metadata: { objects: { ...src.metadata.objects, layout: { maximize: true } } } };
                const res = [];
                for (const h of H) {
                    for (const w of W) {
                        const d = document.createElement("div"); d.style.cssText = `position:relative;width:${w}px;height:${h}px`;
                        document.body.appendChild(d);
                        const v = new PnlByDatenWG.Visual({ element: d, host: makeHost("en-US") });
                        const t0 = performance.now();
                        v.update({ dataViews: [data], viewport: { width: w, height: h }, type: 4 });
                        const ms = performance.now() - t0;
                        const root = d.querySelector(".pnl-root"); const rr = root.getBoundingClientRect();
                        let tx = 0;
                        for (const svg of root.querySelectorAll("svg")) { const R = svg.getBoundingClientRect();
                            for (const t of svg.querySelectorAll("text")) { tx = Math.max(tx, t.getBoundingClientRect().right - Math.min(R.right, rr.right)); } }
                        res.push({ w, h, k: v.bodyK, oh: root.scrollHeight - root.clientHeight, ow: Math.max(root.scrollWidth - root.clientWidth, tx), ms });
                        d.remove();
                    }
                }
                out[id] = res;
            }
            return out;
        });
        for (const [id, res] of Object.entries(series)) {
            const over = res.filter(x => (x.k > 1 + 1e-6 && x.ow > 1.5) || (x.oh > 1 && x.k > 0.75));
            check(`${id} maximize size series (900–1900 × 250–1100): no horizontal or vertical overflow (rows scroll only at the 9 px floor)`,
                over.length === 0, over.slice(0, 4).map(x => `${x.w}x${x.h} k${x.k.toFixed(3)} oh${x.oh} ow${x.ow.toFixed(1)}`).join(" | "));
            const byH = {}; const byW = {};
            for (const x of res) { (byH[x.h] = byH[x.h] || []).push(x); (byW[x.w] = byW[x.w] || []).push(x); }
            const fallW = Object.values(byH).flatMap(xs => xs.filter((x, i) => i > 0 && x.k < xs[i - 1].k - 0.012).map(x => `${x.w}x${x.h} ${xs[xs.indexOf(x) - 1].k.toFixed(2)}→${x.k.toFixed(2)}`));
            const fallH = Object.values(byW).flatMap(xs => xs.filter((x, i) => i > 0 && x.k < xs[i - 1].k - 0.012).map(x => `${x.w}x${x.h}`));
            check(`${id} maximize: k never falls with more width or more height`, fallW.length === 0 && fallH.length === 0, fallW.concat(fallH).join(" | "));
            const avg = res.reduce((a, x) => a + x.ms, 0) / res.length;
            notes.push(`  · ${id} maximize series: ${res.length} sizes, ${Math.round(avg)} ms per update on average (incl. a fresh visual)`);
        }
    }
    if (S.m82) {
        // 1.8.4 layout.maximize grows a short table (flat list without spacer rows) only as far as the
        // tile width allows: T02C at 1566 × 742 (the showcase tile) and, rendered again, at 1400 × 742
        // (before the fix: 119 px past the edge at 1400, ΔPL% of the right block cut off)
        const fit = async (w, h) => page.evaluate(([w, h]) => {
            const st = document.getElementById("m82");
            if (w) { st.style.width = w + "px"; st.style.height = h + "px";
                const v = window.__visuals.m82; v.update({ dataViews: [v.lastDv], viewport: { width: w, height: h }, type: 4 }); }
            const sb = st.getBoundingClientRect(); const root = st.firstElementChild;
            const cut = [];
            for (const svg of st.querySelectorAll("svg")) { const R = svg.getBoundingClientRect();
                for (const t of svg.querySelectorAll("text")) { if (t.getBoundingClientRect().right > Math.min(R.right, sb.right) + 0.5) { cut.push(t.textContent); } } }
            const body = st.querySelector('svg[data-pnl="mega-body"]');
            const charts = [...body.querySelectorAll('g[data-pnl="mega-chart"]')];
            const last = charts[charts.length - 1];
            const heads = [...last.querySelectorAll("rect")].map(r => r.getBoundingClientRect().right);
            return { cut, scroll: root.scrollWidth - root.clientWidth, headsOut: heads.filter(x => x > sb.right + 0.5).length,
                heads: heads.length, fs: parseFloat(getComputedStyle(body.querySelector("text")).fontSize) };
        }, [w, h]);
        const a = await fit(0, 0);
        check("m82 T02C flat list, maximize, 1566 × 742: the right ΔPL% column with every pin head and label inside the tile",
            a.cut.length === 0 && a.headsOut === 0 && a.heads >= 11 && a.scroll <= 1 && a.fs > 13, JSON.stringify(a));
        const b = await fit(1400, 742);
        check("m82 the same tile at 1400 × 742: the type grows only as far as the width allows (min of height and width)",
            b.cut.length === 0 && b.headsOut === 0 && b.scroll <= 1 && b.fs <= a.fs, JSON.stringify(b));
    }
    if (S.m83) {
        // 1.8.4 ⚡ reads the printed Δ%: −9.96 % prints −10.0 % = an exception at 10 % (ink), Poland −5.5 % is none (grey)
        const fillOf = (label, t) => { const l = S.m83.body.find(x => x.t === label); const c = l && S.m83.body.find(x => Math.abs(x.y - l.y) < 0.5 && x.t === nb(t) && x.x < l.x);
            return c ? c.fill : null; };
        const se = fillOf("Sweden", "-10.0%"); const po = fillOf("Poland", "-5.5%");
        check("m83 ⚡ on the printed Δ%: Sweden ΔPL% −9.96 % prints −10.0 % and is an exception at 10 % (not grey), Poland −5.5 % greys",
            se != null && se !== "#8A8886" && po === "#8A8886", `${se} / ${po}`);
    }
    if (S.m74 && S.m75 && S.m76) {
        const p74 = S.m74.charts.find(c => c.pinHeads.length > 0);
        check("m74 T04D: the capped FC pins keep a hatched head before their triangle (+141.2, +145.4, +452.8)",
            p74 != null && p74.pinHeads.length === 3 && p74.pinHeads.every(h => /^url\(/.test(h.fill || "")) && p74.breaks === 3,
            JSON.stringify(p74 && p74.pinHeads));
        const p75 = S.m75.charts.find(c => c.pinHeads.length > 0);
        check("m75 12H: the capped PL pin keeps its hollow head (+900.0)",
            p75 != null && p75.pinHeads.length === 1 && p75.pinHeads[0].fill === "#FFFFFF" && p75.pinHeads[0].stroke != null && p75.breaks === 1,
            JSON.stringify(p75 && p75.pinHeads));
        const p76 = S.m76.charts.filter(c => c.labels.some(l => l.t === "+452.8"));
        check("m76 columns.capPins = false: no break mark, no triangle, no outlier head in the pin column; +452.8 at full length",
            p76.length === 1 && p76[0].breaks === 0 && p76[0].arrows === 0 && p76[0].pinHeads.length === 0, JSON.stringify(p76.map(c => [c.breaks, c.arrows])));
    }
    // ---- 1.8 (B07) ROI tree over years (sheet 11A) -------------------------------------
    {
        const a = T11.t11a || []; const b = T11.t11b || [];
        check("t11a capital turnover as a factor (1.3 in 2021, 1.0 in 2025), no 130 %", a.includes("1.3") && a.includes("1.0") && !a.some(t => /^13\d(\.\d)?%$/.test(t)),
            a.filter(t => /^\d/.test(t)).join(" "));
        check("t11a ROI and return on sales stay percent (24.9%, 19.2%)", a.includes("24.9%") && a.includes("19.2%"));
        check("t11a years as the period: first card tag 2021, last 2027", a.some(t => /^2021/.test(t)) && a.some(t => /^2027/.test(t)));
        const c = T11.t11c || [];
        check("t11c default root is the ROI (the last KPI row), every period labelled: 2026 / PL tag, plan values 19.8 / 19.2 (unit in the head)",
            c.includes("Return on investment") && c.includes("2026") && c.includes("PL") && c.includes("19.8") && c.includes("19.2") && c.includes("2023"),
            c.filter(t => /^20\d\d/.test(t)).join(" "));
        const net = (T11.t11c || []).filter(t => t === "Net sales").length;
        check("t11c 1.8.1 Net sales once (shared operand of return on sales and capital turnover, as the sheet)", net === 1, String(net));
        check("t11c 1.8.1 ratios drawn as \":\" (no \"÷\" on the cards)", c.includes(":") && !c.includes("÷"));
        check("t11c a year axis gets no year prefix in the period line (no \"2021 2021\")", !c.some(t => /2021 2021/.test(t)), c.slice(0, 6).join(" | "));
        // 1.8.3 (sheet 11A) a line between the actual and the plan periods on every card,
        // and the last year tag stays clear of the card's chevron
        const geo = await page.evaluate(() => {
            const st = document.getElementById("t11c");
            const seps = st.querySelectorAll('[data-pnl="tree-scen-sep"]').length;
            const tags = [...st.querySelectorAll("svg text")].filter(t => t.textContent === "2027").map(t => t.getBBox());
            const chev = [...st.querySelectorAll('rect[data-pnl="tree-chev"]')].map(e => e.getBBox());
            const hit = tags.some(b => chev.some(c => b.x < c.x + c.width && c.x < b.x + b.width && b.y < c.y + c.height && c.y < b.y + b.height));
            return { seps, tags: tags.length, chev: chev.length, hit };
        });
        const fills = await page.evaluate(() => {
            const st = document.getElementById("t11c");
            const r = [...st.querySelectorAll("svg rect")].map(x => (x.getAttribute("fill") || "").toUpperCase());
            return { neg: r.filter(f => f === "#808080").length, plan: r.filter(f => f === "#F2F2F2").length };
        });
        check("t11c 1.8.3 one decimal on every card (5.0, 4.1, 26.1; no 5.00), negative actuals middle gray, plan columns light (sheet 11A)",
            c.includes("5.0") && c.includes("4.1") && !c.includes("5.00") && !c.includes("−1.80") && c.includes("−1.8")
            && fills.neg >= 6 && fills.plan >= 12, JSON.stringify(fills) + " " + c.filter(t => /^−?\d+\.\d+$/.test(t)).slice(0, 12).join(" "));
        check("t11c 1.8.3 AC | PL separator on all six cards, every 2027 tag in full and clear of the chevron (sheet 11A)",
            geo.seps === 6 && geo.tags === 6 && geo.chev === 3 && !geo.hit, JSON.stringify(geo));
        check("t11b without the token the turnover reads as before 1.8 (130.0%)", b.includes("130.0%") || b.includes("129.9%"), b.filter(t => /%/.test(t)).join(" "));
    }
    // ---- T02F: FC vs PL --------------------------------------------------------
    if (S.m7) {
        check("m7 PL axis double + hatched FC bars", S.m7.charts.every(c => c.axes.length === 2)
            && S.m7.charts[0].rects.some(r => /^url\(/.test(r.fill)));
    }
    // ---- AC vs PY from single switches, AC↓ on the month block, IBCS green --
    if (S.m8) {
        check("m8 gray PY axes + solid AC bars in IBCS green", S.m8.charts.every(c => c.axes[0].stroke === "#B3B3B3")
            && S.m8.charts[0].rects.some(r => r.fill === "#8CB400"));
        check("m8 AC(↓) on the month block only", heads("m8").filter(t => t === "AC(↓)").length === 1);
        const euRows = S.m8.rowIds.filter(x => x.startsWith("Europe:"));
        check("m8 Europe sorted by month AC desc (Austria 559, Other 545 stays last)",
            euRows[0] === "Europe:Austria" && euRows[euRows.length - 1] === "Europe:Other", euRows.join(","));
    }
    // ---- pharma demo with month | _YTD -----------------------------------------
    if (S.m9) {
        check("m9 block titles June / _June", heads("m9").includes("June") && heads("m9").includes("_June"), heads("m9").slice(0, 4).join("|"));
        check("m9 Net revenue chain start '=' + EBITDA formula", has("m9", "Net revenue") && has("m9", "EBITDA"));
        check("m9 comment markers in the label column", S.m9.body.some(x => /①/.test(x.t)));
    }
    // ---- T04A ------------------------------------------------------------------
    if (S.m10) {
        check("m10 ΔPL bars + pins on a statement", S.m10.charts.length === 2);
        check("m10 margin row has no bar", !S.m10.body.some(x => /%p$/.test(x.t)));
    }

    // ---- T04B–E: integrated Δ waterfall (phase 3) ---------------------------------
    const wfCase = (id, ref, hatched, axis) => {
        const D = S[id];
        if (!D) { return; }
        check(`${id} heads ${ref === "PL" ? "PL AC|FC" : "PY AC|FC"} Δ${ref} Δ${ref}%`, heads(id).includes("Δ" + ref) && heads(id).includes("Δ" + ref + "%"), heads(id).join("|"));
        check(`${id} two chart columns: waterfall + pins`, D.charts.length === 2);
        const wf = D.charts[0];
        // 20 statement rows carry a segment (the margin row is skipped)
        check(`${id} one cascade segment per row (20)`, wf.bars.length === 20, String(wf.bars.length));
        check(`${id} thin connectors between the segments`, wf.conn >= 15, String(wf.conn));
        check(`${id} waterfall fill by minuend (${hatched ? "hatched + outline" : "solid"})`,
            wf.bars.every(r => hatched ? /^url\(/.test(r.fill) && r.stroke : /^#/.test(r.fill) && !r.stroke));
        check(`${id} axis by subtrahend (${axis})`, axis === "double"
            ? D.charts.every(c => c.axes.length === 2 && c.axes.every(a => a.stroke === "#404040"))
            : D.charts.every(c => c.axes.length === 1 && c.axes[0].stroke === "#B3B3B3" && c.axes[0].sw === 3));
        // = rows restart at the zero line: every anchor segment touches the axis
        const ax = wf.axes.length === 2 ? (wf.axes[0].x + wf.axes[1].x) / 2 : wf.axes[0].x;
        const rowsY = D.rowY; const ids2 = D.rowIds;
        const anchorIds = ["L:Sales revenue", "opres", "rbt", "rat", "grp"];
        const anchors = anchorIds.map(a => ids2.indexOf(a)).filter(i => i >= 0)
            .map(i => wf.bars.find(b => b.y > rowsY[i] && b.y < rowsY[i] + 22));
        // a number beside the zero line sits ON the axis band (T04B "+5.79"): it
        // gets the paper halo, the axis pauses behind it — and nothing else does
        const band = wf.axes.length === 2 ? [Math.min(wf.axes[0].x, wf.axes[1].x) - 0.5, Math.max(wf.axes[0].x, wf.axes[1].x) + 0.5]
            : [wf.axes[0].x - wf.axes[0].sw / 2, wf.axes[0].x + wf.axes[0].sw / 2];
        // (half a pixel of tolerance, like the painter: a digit touching the line counts)
        const onAxis = wf.labels.filter(l => l.x0 < band[1] + 0.5 && l.x1 > band[0] - 0.5);
        check(`${id} every label on the axis band carries a halo, no other label does (${onAxis.length})`,
            wf.halos.length === onAxis.length && onAxis.every(l => wf.halos.some(h => h.x0 <= l.x0 + 0.5 && h.x1 >= l.x1 - 0.5)),
            JSON.stringify({ onAxis: onAxis.map(l => l.t), halos: wf.halos.length }));
        check(`${id} = rows anchored on the zero line (5)`, anchors.length === 5 && anchors.every(b => b
            && (Math.abs(b.x - ax) < 1.5 || Math.abs(b.x + b.w - ax) < 1.5)), JSON.stringify(anchors.map(b => b && [b.x, b.w, ax])));
    };
    wfCase("m11", "PL", false, "double");
    wfCase("m12", "PY", false, "gray");
    wfCase("m13", "PL", true, "double");
    wfCase("m14", "PY", true, "gray");
    if (S.m11) {
        const wf = S.m11.charts[0];
        const pur = wf.labels.find(l => l.t === "+11.12");
        check("m11 Purchases +11.12 (raw Δ, cost) left of its bar, bar red", pur && pur.anchor === "end"
            && wf.bars.some(b => b.fill === "#E02B1D" && Math.abs(b.x - 3 - pur.x) < 0.6));
        check("m11 Group result +6.04 bold", wf.labels.some(l => l.t === "+6.04" && l.bold));
        check("m11 pins with one decimal (+25.3, 1.5)", S.m11.charts[1].labels.some(l => l.t === "+25.3"));
        // 1.5.1: the margin carries the Δ% decimals (11.0 %, not 10.99 %), its Δ prints as pp at the waterfall axis
        check("m11 margin row with pctDecimals (11.0%, not 10.99%)", has("m11", "11.0%") && !has("m11", "10.99%"));
        check("m11 margin row: +0.8 pp at the ΔPL waterfall axis, no bar", wf.labels.some(l => l.t === "+0.8\u202Fpp"));
        // the cascade really runs on: Other op. income starts where Sales revenue ended
        const ids11 = S.m11.rowIds; const y11 = S.m11.rowY;
        const seg = id => { const i = ids11.indexOf(id); return wf.bars.find(b => b.y > y11[i] && b.y < y11[i] + 22); };
        const sales = seg("L:Sales revenue"); const ooi = seg("ooi");
        check("m11 Other op. income starts at the end of Sales revenue", sales && ooi && Math.abs(ooi.x - (sales.x + sales.w)) < 0.6,
            sales && ooi ? `${sales.x + sales.w} vs ${ooi.x}` : "");
    }
    // ---- 12A: value cascades -------------------------------------------------------
    if (S.m15) {
        const D = S.m15;
        check("m15 12A heads PY AC ΔPY ΔPY%", JSON.stringify(heads("m15")) === JSON.stringify(["PY", "AC", "ΔPY", "ΔPY%"]), heads("m15").join("|"));
        check("m15 four chart columns (2 value cascades + bars + pins)", D.charts.length === 4);
        const [py, ac] = D.charts;
        check("m15 PY cascade gray, cost rows light", py.bars.some(b => b.fill === "#B3B3B3") && py.bars.some(b => b.fill === "#D9D9D9"));
        check("m15 AC cascade ink, cost rows light", ac.bars.some(b => b.fill === "#404040") && ac.bars.some(b => b.fill === "#8A8886"));
        check("m15 value cascade axis: 1 px ink line", py.axes.length === 1 && py.axes[0].stroke === "#404040" && py.axes[0].sw === 1);
        check("m15 value labels (Sales revenue AC 1 061 bold, Operating expenses 752)",
            ac.labels.some(l => l.t === nb("1 061") && l.bold) && ac.labels.some(l => l.t === "752"));
        check("m15 cascade connectors", py.conn >= 15 && ac.conn >= 15, `${py.conn}/${ac.conn}`);
        check("m15 ΔPY% outliers +983.3 / +390.9 capped: triangle + break mark each", D.charts[3].arrows === 2 && D.charts[3].breaks === 2);
        check("m15 no gray row rules, no head rules (12A)", !D.ruleColors.includes("#D9D9D9") && D.headLines === 0);
        check("m15 no margin row", !D.body.some(x => /%$/.test(x.t)));
        check("m15 one value-cascade scale for PY and AC (same Licences px per kEUR)", (() => {
            const i = D.rowIds.indexOf("lic"); const y = D.rowY[i];
            const a = py.bars.find(b => b.y > y && b.y < y + 22); const c = ac.bars.find(b => b.y > y && b.y < y + 22);
            return a && c && Math.abs(a.w / 713 - c.w / 896) < 0.01;
        })());
    }
    // ---- single switches on structure data: waterfall next to bars + pins ----------
    if (S.m16) {
        const D = S.m16;
        check("m16 six chart columns (bar, waterfall, pins per block)", D.charts.length === 6);
        const wf0 = D.charts[1];
        check("m16 subtotal blocks span their regions (Europe -36 left of its bar)", wf0.labels.some(l => l.t === "\u221236" && l.bold && l.anchor === "end"));
        check("m16 World anchored on the zero line", (() => {
            const i = D.rowIds.indexOf("L:World"); const y = D.rowY[i];
            const b = wf0.bars.find(r => r.y > y && r.y < y + 22);
            const ax = (wf0.axes[0].x + wf0.axes[1].x) / 2;
            return b && Math.abs(b.x + b.w - ax) < 1.5;
        })());
        check("m16 waterfall and bars share the Δ scale of the block (Europe -36 equally long)", (() => {
            const i = D.rowIds.indexOf("L:World¦Europe"); const y = D.rowY[i];
            const a = D.charts[0].bars.find(r => r.y > y && r.y < y + 22); const b = wf0.bars.find(r => r.y > y && r.y < y + 22);
            return a && b && Math.abs(a.w - b.w) < 1;
        })());
        check("m16 IBCS green", wf0.bars.some(b => b.fill === "#8CB400"));
    }

    // ==== 1.1 package A ==========================================================
    // fix 1 — margin rows: relative Δ% with %, %p only for the point difference
    // 1.5.1: margin rows: the point difference in pp, no relative Δ% (a percentage of a percentage)
    check("m2 T03B margin row +7.7 pp, no relative +21% / +20%", has("m2", "+7.7\u202Fpp") && !has("m2", "+21%") && !has("m2", "+20%"));
    // fix 3 — legend = the scenarios the mega columns show; axis note only for real Δ axes
    const lg = id => S[id] ? S[id].legend : "";
    check("m7 T02F legend PL + FC only (no AC, no PY)", /PL plan/.test(lg("m7")) && /FC forecast/.test(lg("m7"))
        && !/AC actual/.test(lg("m7")) && !/PY previous/.test(lg("m7")), lg("m7"));
    check("m7 axis note names the PL axis only (no 'dashed = FC')", /double line = PL\./.test(lg("m7")) && !/dashed = FC/.test(lg("m7")) && !/gray = PY/.test(lg("m7")));
    check("m1 T03A (no chart column) has no axis note", !/axes encode/.test(lg("m1")) && /AC actual/.test(lg("m1")) && !/FC forecast/.test(lg("m1")));
    check("m15 12A legend AC + PY, axis note gray = PY", /AC actual/.test(lg("m15")) && /PY previous/.test(lg("m15")) && !/PL plan/.test(lg("m15"))
        && /gray = PY\./.test(lg("m15")));
    // fix 8 — export: no toolbar, every row expanded (exportExpandAll), switch off keeps the fold
    if (S.m17 && S.m18 && S.m4) {
        check("m17 export prints no toolbar buttons (toolbar.show on)", S.m17.toolbar === 0);
        check("m17 export keeps the legend (notation)", /AC actual/.test(S.m17.legend));
        check("m17 export renders level-1-folded T01B fully expanded (= m4 rows)", JSON.stringify(S.m17.rowIds) === JSON.stringify(S.m4.rowIds),
            S.m17.rowIds.length + " vs " + S.m4.rowIds.length);
        check("m18 exportExpandAll off keeps the fold (World only)", S.m18.rowIds.length === 1 && S.m18.toolbar === 0, String(S.m18.rowIds.length));
    }
    // fix 7 — high contrast: host foreground / background only, patterns instead of colour
    if (S.m19) {
        const D = S.m19;
        check("m19 HC: mega paints only foreground #FFFF00 / background #000000", D.paints.every(c => ["#FFFF00", "#000000", "none"].includes(c)), D.paints.join(","));
        check("m19 HC: page background = host background", D.bg === "rgb(0, 0, 0)", D.bg);
        const bars = D.charts.filter((c, i) => i % 2 === 0);
        check("m19 HC: unfavourable Δ bars hollow (bg fill + fg outline), favourable solid fg",
            bars.every(c => c.bars.some(b => b.fill === "#000000" && b.stroke === "#FFFF00") && c.bars.some(b => b.fill === "#FFFF00" && !b.stroke)));
        check("m19 HC: unfavourable pin heads hollow", D.charts[1].rects.some(r => r.fill === "#000000" && r.stroke === "#FFFF00" && r.w === 8));
        check("m19 HC: PY head mark dashed", D.pyMarkDashed === 2, String(D.pyMarkDashed));
        check("m19 HC: red threshold numbers underlined (−85, −274)", D.underlined.includes("\u221285") && D.underlined.includes("\u2212274")
            && !D.underlined.includes("+59"), D.underlined.join(","));
        check("m19 HC: no teal note in the legend", !/teal/.test(D.legend));
    }
    if (S.m20) {
        check("m20 HC 12A: PY value cascade dashed, AC cascade solid fg", S.m20.dashedRects >= 15
            && S.m20.charts[1].bars.some(b => b.fill === "#FFFF00"), String(S.m20.dashedRects));
        check("m20 HC: only fg / bg", S.m20.paints.every(c => ["#FFFF00", "#000000", "none"].includes(c)), S.m20.paints.join(","));
    }
    // fix 2 — header font size reaches the mega heads (18 px → 13 × 18 / 9 = 26)
    if (S.m21 && S.m1) {
        check("m21 heads at 26 px", S.m21.headFs.length === 5 && S.m21.headFs.every(f => f === 26), S.m21.headFs.join(","));
        check("m21 body unchanged vs m1 (same rows, same numbers)", JSON.stringify(S.m21.body.map(t => t.t)) === JSON.stringify(S.m1.body.map(t => t.t)));
        check("m1 heads keep the body size (no font-size attribute)", S.m1.headFs.every(f => f === 0));
    }
    // fix 9 — period blocks: _YTD | FY outlook, month only
    check("m22 blocks _June | FY 2026, FY minuend head AC&FC", heads("m22").includes("_June") && heads("m22").includes("FY 2026")
        && heads("m22").includes("AC&FC"), heads("m22").join("|"));
    check("m22 FY block carries values (Net revenue FY AC&FC 3 254.1 vs PL 3 316.0)", has("m22", "3 254.1") && has("m22", "3 316.0") && has("m22", "-61.9"));
    check("m23 month-only block titled June, no _YTD block", heads("m23")[0] === "June" && !heads("m23").some(h => /^_/.test(h)), heads("m23").join("|"));
    // fix 10 — % of revenue in the mega table
    if (S.m24) {
        check("m24 % Rev right after AC", JSON.stringify(heads("m24").slice(0, 4)) === JSON.stringify(["PY", "PL", "AC", "% Rev"]), heads("m24").join("|"));
        const lic = cell("m24", "86.9%");
        check("m24 Licences 86.9% italic, right-aligned", lic && lic.italic && lic.anchor === "end");
        check("m24 off by default (m1 has no % Rev)", !heads("m1").includes("% Rev"));
    }
    // fix 4 — sort indicator moves to the category head when the sorting column is off
    check("m25 (↓) ΔPL November on the category head, nowhere else", heads("m25").filter(h => /↓/.test(h)).join("|") === "(↓) ΔPL November",
        heads("m25").join("|"));
    // fix 6 — threshold footer with the decimals the thresholds carry
    check("m26 footer <-20.5 / <-10.5% (YTD <-220 / <-10% unchanged)", has("m26", "<-20.5") && has("m26", "<-10.5%")
        && has("m26", "<-220") && !has("m26", "<-21"));

    // ---- 1.1 Paket C ------------------------------------------------------------
    const pageInfo = await page.evaluate(() => {
        const o = {};
        for (const id of ["m27", "m28", "m29", "m30", "m1", "m15", "m5", "m11", "m33", "m36", "m37", "m38"]) {
            const st = document.getElementById(id);
            const hl = st.querySelector('[data-pnl="headline"]');
            const note = st.querySelector('[data-pnl="scale-fixed"]');
            const sn = st.querySelector('[data-pnl="scale-note"]');
            o[id] = { headline: hl ? hl.textContent : null, headlineFs: hl ? parseFloat(hl.style.fontSize) : 0,
                note: note ? note.textContent : null, scaleNote: sn ? sn.textContent : null, text: st.innerText,
                ytd: [...st.querySelectorAll('text[data-pnl="mega-ytd"]')].map(t => {
                    // 1.8.2 geometry of the label and the bar segments of its row: the
                    // in / out decision depends on the font's widths (Windows vs Linux),
                    // so the test checks the rule, not fixed numbers
                    const b = t.getBBox(); const cy = b.y + b.height / 2;
                    const rects = [...t.parentNode.querySelectorAll("rect")].map(r => ({ x: +r.getAttribute("x"), w: +r.getAttribute("width"),
                        y: +r.getAttribute("y"), h: +r.getAttribute("height"), fill: r.getAttribute("fill") }))
                        .filter(r => r.h > 2 && cy >= r.y - 1 && cy <= r.y + r.h + 1 && r.w > 0);
                    return { t: t.textContent, fill: t.getAttribute("fill"), out: t.getAttribute("data-pos") === "out",
                        x0: b.x, x1: b.x + b.width, w: b.width, rects };
                }) };
        }
        return o;
    });
    if (S.m27) {
        check("m27 12G heads: FY 2025 · PY · YTD + AC&FC · ΔPY · ΔPY%", ["FY 2025", "PY", "YTD", "AC&FC", "ΔPY", "ΔPY%"].every(h => heads("m27").includes(h)),
            heads("m27").join("|"));
        // the stacked bar: YTD inside, the year outside (Licences 538 ▓ 1 434, Sales revenue 637 ▓ 1 698)
        const ytd = pageInfo.m27.ytd.map(x => x.t);
        const fillOf = t => (pageInfo.m27.ytd.find(x => x.t === t) || {}).fill;
        // 1.5.2: a YTD number that no longer fits the solid part moves before the bar in ink
        const posOf = t => (pageInfo.m27.ytd.find(x => x.t === t) || {}).out;
        check("m27 YTD numbers inside the solid part (538, 637, 267) on the paper tone",
            ["538", "637", "267"].every(x => ytd.includes(x) && fillOf(x) === "#FFFFFF" && !posOf(x)), ytd.join(","));
        // 1.5.2 rule, font-independent since 1.8.2: a YTD number stands inside the
        // solid part only where it fits (width + 6 px); every other one stands
        // outside beside the bar start in dark ink (on Linux 196 and 200, on
        // Windows the narrower font lets them fit)
        const Y = pageInfo.m27.ytd;
        // inside: on a solid segment (never on the hatched rest) that is wide enough
        const solid = r => !/^url\(/.test(r.fill || "");
        const inFits = Y.filter(x => !x.out).every(x => x.rects.some(r => solid(r) && x.x0 >= r.x - 1 && x.x1 <= r.x + r.w + 1 && r.w >= x.w + 6 - 2));
        // and the reverse: a number outside would not have fitted on its row's solid
        // segment of a fill that carries inside labels elsewhere (a light cost fill
        // below 4.5:1 sends the number outside whatever its width)
        const inkFills = new Set(Y.filter(x => !x.out).flatMap(x => x.rects.filter(r => solid(r) && x.x0 >= r.x - 1 && x.x1 <= r.x + r.w + 1).map(r => r.fill)));
        const outNeeded = Y.filter(x => x.out).every(x => !x.rects.some(r => solid(r) && inkFills.has(r.fill) && r.w >= x.w + 6 + 2));
        // outside: dark ink, beside the bar (before its start; right of it on a negative bar), never on it
        const outBefore = Y.filter(x => x.out).every(x => x.fill === "#1A1A1A" && x.rects.length > 0
            && x.rects.every(r => x.x1 <= r.x + 1 || x.x0 >= r.x + r.w - 1));
        check("m27 YTD numbers: inside only where they fit, the others before the bar start in dark ink (1.5.2)",
            Y.length >= 15 && Y.some(x => !x.out) && inFits && outBefore && outNeeded,
            JSON.stringify(Y.map(x => ({ t: x.t, out: x.out, w: Math.round(x.w), r: x.rects.map(r => Math.round(r.w)) }))));
        // 1.5.1: on the light cost tone (#8A8886) the number is dark ink (≥ 4.5:1), not white (~3.5:1)
        check("m27 YTD numbers of cost rows (227, 451) in dark ink on the light tone (1.5.1)",
            ["227", "451"].every(x => fillOf(x) === "#1A1A1A"), JSON.stringify(pageInfo.m27.ytd));
        check("m27 year numbers outside (1 434, 1 698, 1 202)", has("m27", "1 434") && has("m27", "1 698") && has("m27", "1 202"));
        const vwf = S.m27.charts[1];
        // 1.5.2: every stacked row shows its YTD number — inside when it fits, else before the bar start
        const stacked = vwf.bars.filter(b => /^url\(/.test(b.fill)).length;
        check("m27 every stacked row carries its YTD number (inside or before the bar)",
            pageInfo.m27.ytd.length >= stacked && pageInfo.m27.ytd.some(x => x.out), `${pageInfo.m27.ytd.length} / ${stacked} ` + JSON.stringify(pageInfo.m27.ytd));
        check("m27 AC&FC cascade: solid YTD + hatched rest of year per row", vwf.bars.filter(b => /^url\(/.test(b.fill)).length >= 15
            && vwf.bars.filter(b => b.fill === "#404040").length >= 8, JSON.stringify(vwf.bars.slice(0, 4)));
        // Δ on the year: Licences +721 (1 434 − 713), Sales revenue +885, bars hatched (AC&FC mostly forecast)
        check("m27 ΔPY on the year (+721, +885, +637 costs)", has("m27", "+721") && has("m27", "+885") && has("m27", "+637"));
        check("m27 ΔPY bars hatched", S.m27.charts[2].bars.length > 10 && S.m27.charts[2].bars.every(b => /^url\(/.test(b.fill)));
        check("m27 legend explains the hatch (FC) next to PY + AC", /FC/.test(S.m27.legend) && /PY/.test(S.m27.legend) && /AC/.test(S.m27.legend));
        // 1.5: one sentence, drivers with their effect on the result, the unit of the title line
        // 1.5.1: drivers with the Δ the table shows (+262 for the cost overrun), unit and effect in words, "%" after a narrow space
        // 1.5.2: FY outlook with minuend AC = AC&FC, the subject says "forecast"
        check("m27 headline slot: generated sentence, large", pageInfo.m27.headline === "Group result (forecast) is 144\u00A0kEUR (+76.6\u202F%) above previous year; "
            + "strongest driver is Licences with +721\u00A0kEUR higher income, largest drag is Purchases with +262\u00A0kEUR higher costs."
            && pageInfo.m27.headlineFs >= 16, JSON.stringify(pageInfo.m27.headline));
    }
    if (S.m28) {
        check("m28 12H heads PY | PL | ΔPY | ΔPY%", JSON.stringify(heads("m28")) === JSON.stringify(["PY", "PL", "ΔPY", "ΔPY%"]), heads("m28").join("|"));
        const bars = S.m28.charts[2].bars;
        // 1.5.1: PL minuend = outlined Δ bars (good / bad outline on paper), no pale tint any more
        check("m28 ΔPY bars outlined teal / red on paper", bars.length > 10
            && bars.every(b => b.fill === "#FFFFFF" && (b.stroke === "#0E8585" || b.stroke === "#E02B1D"))
            && bars.some(b => b.stroke === "#E02B1D"), JSON.stringify(bars.slice(0, 3)));
        check("m28 PL cascade outlined, cost rows on the pale ground", S.m28.charts[1].bars.some(b => b.fill === "#FFFFFF" && b.stroke === "#404040")
            && S.m28.charts[1].bars.some(b => b.fill === "#F2F2F2"));
        check("m28 PL pins: outlined heads", S.m28.charts[3].rects.some(r => r.fill === "#FFFFFF" && r.stroke === "#404040"));
        check("m28 values PL vs PY: Group result +111, Licences +183", has("m28", "+111") && has("m28", "+183"));
        check("m28 headline = the own message", pageInfo.m28.headline === "Compared to 2025 we plan a better group result for 2026 (+111 kEUR)");
        check("m28 legend PY + PL, no AC", /PY/.test(S.m28.legend) && /PL/.test(S.m28.legend) && !/AC actual/.test(S.m28.legend), S.m28.legend);
        check("headline off by default (m1, m15 have none)", pageInfo.m1.headline === null && pageInfo.m15.headline === null);
    }
    if (S.m29) {
        const bars = S.m29.charts[2].bars;
        check("m29 dark + blue/orange: Δ bars outlined #5BA3DC / #F0821E on the dark paper", bars.length > 10
            && bars.every(b => b.fill === "#1E1E1E" && (b.stroke === "#5BA3DC" || b.stroke === "#F0821E")), [...new Set(bars.map(b => b.fill + b.stroke))].join(","));
        // 1.5.1: the minuend PL is named in the subject of the generated headline
        check("m29 headline names the plan in the subject: “Group result (plan) is …”", /^Group result \(plan\) is 111\u00A0kEUR \(\+59\.0\u202F%\) above previous year; /.test(pageInfo.m29.headline || ""),
            JSON.stringify(pageInfo.m29.headline));
        check("m29 pins in #5BA3DC / #F0821E, no teal", S.m29.paints.includes("#5BA3DC") && S.m29.paints.includes("#F0821E")
            && !S.m29.paints.includes("#3FB3C2"));
        check("m29 deviation notes name blue / orange", /blue \/ orange/.test(pageInfo.m29.text) && !/teal replaces/.test(pageInfo.m29.text));
    }
    if (S.m30 && S.m11) {
        // same template + data as m11, the Δ scale held at ±60: every waterfall step is shorter
        const w = id => S[id].charts[0].bars.map(b => b.w);
        const a = w("m11"); const b = w("m30");
        check("m30 fixedVarMax 60: the T04B waterfall is drawn on the fixed (smaller) scale", a.length === b.length
            && b.every((x, i) => x <= a[i] + 0.01) && b.some((x, i) => x < a[i] - 1), JSON.stringify([a.slice(0, 4), b.slice(0, 4)]));
        check("m30 edit-mode note “Scale fixed” with both amounts", /^Scale fixed/.test(pageInfo.m30.note || "")
            && /2\u202F?000/.test(pageInfo.m30.note) && /±60/.test(pageInfo.m30.note), pageInfo.m30.note);
        check("no scale note without fixed scales (m11)", !/Scale fixed/.test(S.m11.legend));
    }
    // scale sync in the classic views: the uniform Δ scale note and the value bars follow the fixed maxima
    const classic = await page.evaluate(() => {
        const mk = (objects, view) => {
            const box = document.createElement("div");
            box.style.cssText = "width:1200px;height:700px;position:relative;";
            document.body.appendChild(box);
            const v = new Visual({ element: box, host: makeHost("en-US") });
            const o = { ...objects, state: { uiState: JSON.stringify({ view }) } };
            v.update({ dataViews: [dv(o)], viewport: { width: 1200, height: 700 }, type: 2 });
            const note = box.querySelector('[data-pnl="scale-note"]');
            const fixed = box.querySelector('[data-pnl="scale-fixed"]');
            const out = { note: note ? note.textContent : null, fixed: fixed ? fixed.textContent : null, html: box.innerHTML.length,
                rects: [...box.querySelectorAll("svg rect")].map(r => +r.getAttribute("width") || 0).reduce((a, b) => a + b, 0) };
            box.remove();
            return out;
        };
        return {
            t0: mk({ hierarchy: { defaultLevel: 1 } }, "table"),
            t1: mk({ hierarchy: { defaultLevel: 1 }, numbers: { fixedVarMax: "5b" } }, "table"),
            b0: mk({ hierarchy: { defaultLevel: 1 } }, "bars"),
            b1: mk({ hierarchy: { defaultLevel: 1 }, numbers: { fixedMax: "50b" } }, "bars"),
        };
    });
    check("classic table: fixedVarMax widens the uniform Δ scale (note) and shrinks the Δ bars, edit-mode note",
        classic.t0.note !== classic.t1.note && classic.t1.rects < classic.t0.rects && /^Scale fixed/.test(classic.t1.fixed || "")
        && classic.t0.fixed === null, JSON.stringify([classic.t0.note, classic.t1.note, classic.t0.rects, classic.t1.rects]));
    check("classic bars view: fixedMax holds the value scale (shorter value bars)", classic.b1.rects < classic.b0.rects,
        JSON.stringify([classic.b0.rects, classic.b1.rects]));
    if (S.m31) {
        check("m31 virtualization: 441 rows, only the rows around the viewport painted", S.m31.rowIds.length > 20 && S.m31.rowIds.length < 120
            && S.m31.bodyH > 400 * 22, `${S.m31.rowIds.length} rows, body ${S.m31.bodyH}`);
        check("below the threshold every row is painted (m15: 20 rows)", S.m15.rowIds.length === 20, String(S.m15.rowIds.length));
    }

    // ==== 1.5 · IBCS 2.0 / ISO 24896 scaling ======================================
    const rowBar = (id, ci, rowId) => {
        const i = S[id].rowIds.indexOf(rowId); const y = S[id].rowY[i];
        return S[id].charts[ci].bars.find(b => b.y > y && b.y < y + 22);
    };
    if (S.m5) {
        // 1.5.1: one Δ scale over month and YTD, no factor between blocks (1.5 drew the month "ΔPL ×5")
        check("m5 no scaling indicator between blocks (two plain ΔPL heads)",
            !heads("m5").some(h => /×/.test(h)) && heads("m5").filter(h => h === "ΔPL").length === 2, heads("m5").join("|"));
        check("m5 no scale note (nothing magnified, nothing fixed)", pageInfo.m5.scaleNote === null, pageInfo.m5.scaleNote);
        const m = rowBar("m5", 0, "L:World¦Europe"); const y = rowBar("m5", 2, "L:World¦Europe");
        const ratio = m && y ? (m.w / 36) / (y.w / 653) : 0;
        check("m5 px per kEUR: month = YTD (Europe −36 vs −653, ratio 1)", Math.abs(ratio - 1) < 0.05, String(ratio));
        // pins: one scale over both blocks; Japan +65.5 % capped into the outlier zone
        const pinY = S.m5.charts[3];
        const jp = pinY.labels.find(l => l.t === "+65.5"); const cn = pinY.labels.find(l => l.t === "+24.6");
        check("m5 Japan +65.5 runs past China +24.6 (outlier zone), break mark + triangle, number outside",
            pinY.breaks === 1 && pinY.arrows === 1 && jp && cn && jp.anchor === "start" && jp.x0 > cn.x0 + 10,
            JSON.stringify({ jp, cn, b: pinY.breaks }));
        check("m5 no paper halo on capped numbers any more", S.m5.charts.every(c => c.halos.length === 0));
    }
    if (S.m15) {
        const i = S.m15.rowIds.indexOf(S.m15.rowIds.find(r => /lic$/.test(r)));
        const yy = S.m15.rowY[i];
        const ac = S.m15.charts[1].bars.find(b => b.y > yy && b.y < yy + 22);
        const dpy = S.m15.charts[2].bars.find(b => b.y > yy && b.y < yy + 22);
        const r = ac && dpy ? (dpy.w / 183) / (ac.w / 896) : 0;
        check("m15 ΔPY bars on the scale of the value cascades (Licences +183 vs AC 896: same px per kEUR)",
            Math.abs(r - 1) < 0.03 && !heads("m15").some(h => /×/.test(h)), String(r));
        check("m15 no scale note (nothing magnified, nothing fixed)", pageInfo.m15.scaleNote === null, pageInfo.m15.scaleNote);
    }
    if (S.m32) {
        const ids = S.m32.rowIds; const ys = S.m32.rowY;
        const iSk = ids.findIndex(r => /Slovakia$/.test(r)); const iCz = ids.findIndex(r => /Czechia$/.test(r));
        check("m32 single-node regions Czechia / Slovakia shown as rows", iCz >= 0 && iSk === iCz + 1, ids.join(","));
        check("m32 spacer between Slovakia and the next row (1.5.1: Hungary · Budapest)", iSk >= 0 && ys[iSk + 1] - ys[iSk] > 22 + 5
            && /Budapest$/.test(ids[iSk + 1]), `${ys[iSk]} → ${ys[iSk + 1]} ${ids[iSk + 1]}`);
        check("m32 spacer after Europe stays (sum → row)", iCz > 0 && ys[iCz] - ys[iCz - 1] > 22 + 5);
        // 1.5.1: a gap after EVERY element of the top level, also between two single rows
        check("m32 gap between Czechia and Slovakia (1.5.1: every top-level element)", ys[iSk] - ys[iCz] > 22 + 5, `${ys[iCz]} → ${ys[iSk]}`);
        // 1.5.1: Hungary has one child — no subtotal that repeats Budapest, one row "Hungary · Budapest" between gaps
        const iHu = ids.findIndex(r => /Budapest$/.test(r));
        const labels32 = S.m32.body.map(x => x.t);
        check("m32 one-child group: one row “Hungary · Budapest”, no Hungary subtotal", iHu === iSk + 1
            && labels32.includes("Hungary · Budapest") && !labels32.includes("Hungary") && !ids.some(r => /Hungary$/.test(r)), ids.join(","));
        check("m32 one-child group stands between gaps like the others", ys[iHu] - ys[iSk] > 22 + 5 && ys[iHu + 1] - ys[iHu] > 22 + 5);
    }
    // ==== 1.5.1 ====================================================================
    if (S.m34) {
        // numbers.scaling m: the built-in thresholds −20 / −220 (thousands) are −0.02 / −0.22
        check("m34 thresholds converted at m: footer <−0.02 / <−0.22", has("m34", "<-0.02") && has("m34", "<-0.22") && !has("m34", "<-20"));
        const redM = t => { const c = cell("m34", t); return c && c.fill === "#E02B1D"; };
        check("m34 Germany ΔPY −0.085 red (< −0.02), YTD −0.274 red (< −0.22), Austria +0.059 not", redM("-0.085") && redM("-0.274")
            && !redM("+0.059"));
    }
    if (S.m38) {
        // T02B: one Δ scale over month and YTD, no factor between blocks
        check("m38 T02B: no ×n in any head", !heads("m38").some(h => /×/.test(h)), heads("m38").join("|"));
        const m = rowBar("m38", 0, "L:World¦Europe"); const y = rowBar("m38", 2, "L:World¦Europe");
        const ratio = m && y ? (m.w / 36) / (y.w / 653) : 0;
        check("m38 px per kEUR: month = YTD (ratio 1)", Math.abs(ratio - 1) < 0.05, String(ratio));
        check("m38 no scale note", pageInfo.m38.scaleNote === null, pageInfo.m38.scaleNote);
    }
    if (pageInfo.m36) {
        check("m36 de-DE headline: unit before the comma (Mio. EUR), Δ and effect in words, −/narrow space",
            pageInfo.m36.headline === "Group result liegt im Forecast 144\u00A0Mio.\u00A0EUR (+76,6\u202F%) über Vorjahr; stärkster Treiber ist Licences mit "
            + "+721\u00A0Mio.\u00A0EUR Mehrertrag, größte Belastung ist Purchases mit +262\u00A0Mio.\u00A0EUR Mehrkosten.", JSON.stringify(pageInfo.m36.headline));
        check("m37 de-DE headline without a measure line: unit from scaling + unitText (Mio. EUR, never mEUR)",
            /^Group result liegt im Forecast 144\u00A0Mio\.\u00A0EUR /.test(pageInfo.m37.headline || "") && !/mEUR/.test(pageInfo.m37.headline || ""),
            JSON.stringify(pageInfo.m37.headline));
    }
    if (S.m35) {
        // every comment marked in the table (①②③) is visible in the tile without scrolling
        const fit = await page.evaluate(() => {
            const st = document.getElementById("m35");
            const root = st.firstElementChild;
            const rb = root.getBoundingClientRect();
            const notes = [...st.querySelectorAll('[data-pnl="footnote"]')];
            const foot = st.querySelector('[data-pnl="footer"]');
            const fb = foot ? foot.getBoundingClientRect() : null;
            return { n: notes.length, scroll: root.scrollTop,
                inside: notes.map(li => { const b = li.getBoundingClientRect(); return b.top >= rb.top - 0.5 && b.bottom <= rb.bottom + 0.5; }),
                footer: !!fb && fb.top >= rb.top - 0.5 && fb.bottom <= rb.bottom + 0.5,
                marks: (st.querySelector('svg[data-pnl="mega-body"]').textContent.match(/[①②③]/g) || []).length };
        });
        check("m35 three comments marked in the table and all three footnotes inside the visible tile",
            fit.n === 3 && fit.marks === 3 && fit.inside.every(Boolean) && fit.scroll === 0, JSON.stringify(fit));
        // 1.5.2: the IBCS notation line under the footnotes is inside the tile too
        check("m35 the footer (IBCS notation line) is inside the visible tile", fit.footer, JSON.stringify(fit));
    }
    if (S.m33) {
        const bar = S.m33.charts[0];
        const ws = bar.bars.map(b => b.w).sort((a, b) => b - a);
        check("m33 capped Δ bars: break mark + triangle each (Consulting, Purchases, Sales revenue, Operating expenses)",
            bar.breaks >= 2 && bar.breaks === bar.arrows, `${bar.breaks} / ${bar.arrows}`);
        check("m33 a capped bar runs ≥ 15 px past the longest regular bar", ws[bar.breaks - 1] - ws[bar.breaks] >= 15, ws.slice(0, 6).join(","));
    }
    check("footer names IBCS 2.0 (ISO 24896), not certified", /IBCS® Standards 2\.0 \(ISO 24896\)/.test(pageInfo.m1.text)
        && !/Standards 1\.2/.test(pageInfo.m1.text) && /not certified/.test(pageInfo.m1.text)
        && /trademark of the IBCS Institute/.test(pageInfo.m1.text) && !/HICHERT/.test(pageInfo.m1.text));

    // ---- preset dropdown wrote the switches (persistProperties payload) ----------
    const persist = await page.evaluate(() => (window.__persist || []).map(x => ({ id: x.id, p: x.p })));
    const m1p = persist.find(x => x.id === "m1");
    const colObj = m1p && m1p.p.merge.find(o => o.objectName === "columns");
    const numObj = m1p && m1p.p.merge.find(o => o.objectName === "numbers");
    check("preset T03A persisted the switches + templateApplied", colObj && colObj.properties.templateApplied === "T03A"
        && colObj.properties.dPyAbs === true && colObj.properties.dPlPct === true && colObj.properties.secondBlock === false);
    check("preset T03A persisted decimals 1 / Δ% 1", numObj && numObj.properties.decimals === 1 && numObj.properties.pctDecimals === 1);
    check("single switches (m8) persist nothing", !persist.some(x => x.id === "m8"));
    const tplP = (id) => { const x = persist.find(q => q.id === id); return x ? x.p.merge : []; };
    const colsOf = id => (tplP(id).find(o => o.objectName === "columns") || {}).properties || {};
    const numsOf = id => (tplP(id).find(o => o.objectName === "numbers") || {}).properties || {};
    check("preset T04B persisted dPlWaterfall + pins, decimals 2 / Δ% 1", colsOf("m11").templateApplied === "T04B"
        && colsOf("m11").dPlWaterfall === true && colsOf("m11").dPlBar === false && colsOf("m11").dPlPin === true
        && numsOf("m11").decimals === 2 && numsOf("m11").pctDecimals === 1);
    check("preset T04C persisted dPyWaterfall, PY column, no PL", colsOf("m12").dPyWaterfall === true && colsOf("m12").showPY === true
        && colsOf("m12").showPL === false && colsOf("m12").dPlWaterfall === false);
    check("presets T04D / T04E persisted minuend FC", colsOf("m13").minuend === "fc" && colsOf("m14").minuend === "fc"
        && colsOf("m13").dPlWaterfall === true && colsOf("m14").dPyWaterfall === true);
    check("preset 12A persisted valueCascade + ΔPY bars/pins, no margins, decimals 0 / Δ% 1", colsOf("m15").valueCascade === true
        && colsOf("m15").dPyBar === true && colsOf("m15").dPyPin === true && colsOf("m15").showPctRows === false
        && numsOf("m15").decimals === 0 && numsOf("m15").pctDecimals === 1);
    check("single switches (m16) persist nothing", !persist.some(x => x.id === "m16"));
    check("synced template (m9) persists nothing", !persist.some(x => x.id === "m9"));

    // ==== 1.7 stock vs flow (Bestand vs. Fluss) ==================================
    if (S.m39 && S.m40 && S.m41 && S.m42) {
        // m39 T05A: one titled block (the reporting date), PY · AC · ΔPY (ΔPY% paired), the stands of September
        check("m39 T05A heads: September · PY AC ΔPY", JSON.stringify(heads("m39")) === JSON.stringify(["September", "PY", "AC", "ΔPY"]), heads("m39").join("|"));
        check("m39 Kasse und Bank: AC 498 (the September stand, not the sum of nine months), PY 440, ΔPY +58 / +13,2%",
            has("m39", "498") && has("m39", "440") && has("m39", "+58") && has("m39", "+13,2%") && !has("m39", "4 590"));
        check("m39 Aktiva = Passiva = 8 316 (bold), both \"=\" rows", cell("m39", "8 316") && cell("m39", "8 316").bold
            && S.m39.body.filter(x => x.t === nb("8 316")).length === 2 && S.m39.body.filter(x => x.t === "=").length === 2,
            JSON.stringify(S.m39.body.filter(x => x.t === "=").length));
        check("m39 liabilities: −690 less bank debt (favourable — VarianceInvert), Eigenkapital +920",
            has("m39", "-690") && has("m39", "+920"));
        // the double rule: two ink lines 3 px apart under each balance-sheet total
        const dbl = await page.evaluate(() => {
            const body = document.querySelector('#m39 svg[data-pnl="mega-body"]');
            const rows = [...body.querySelectorAll('rect[data-pnl-part="cells"]')].map(r => ({ id: r.getAttribute("data-pnl-row"),
                y: +r.getAttribute("y"), h: +r.getAttribute("height") }));
            const lines = [...body.querySelectorAll("g[shape-rendering] > line")].filter(l => l.getAttribute("stroke") === "#404040"
                && l.getAttribute("y1") === l.getAttribute("y2")).map(l => +l.getAttribute("y1"));
            const at = (id) => { const r = rows.find(x => x.id === id); if (!r) { return null; }
                const b = r.y + r.h; return [lines.filter(y => Math.abs(y - (b - 0.5)) < 0.01).length, lines.filter(y => Math.abs(y - (b - 3.5)) < 0.01).length]; };
            return { aktiva: at("L:Aktiva"), passiva: at("L:Passiva"), kasse: at("A_KASSE") };
        });
        check("m39 double rule under Aktiva and Passiva (two ink lines, 3 px apart), none under a position",
            dbl.aktiva && dbl.aktiva[0] >= 3 && dbl.aktiva[1] >= 3 && dbl.passiva && dbl.passiva[1] >= 3 && dbl.kasse && dbl.kasse[1] === 0,
            JSON.stringify(dbl));
        const p39 = (persist.find(x => x.id === "m39") || { p: { merge: [] } }).p.merge;
        const st39 = (p39.find(o => o.objectName === "statement") || {}).properties || {};
        const co39 = (p39.find(o => o.objectName === "columns") || {}).properties || {};
        check("m39 T05A persisted statement.stockMode = allStock in the same merge as the switches (no token in the data)",
            st39.stockMode === "allStock" && co39.templateApplied === "T05A" && co39.dPyPct === true && co39.showPL === false, JSON.stringify(st39));
        // m41: the tokens decide (auto), PL by hand: PY PL AC ΔPY ΔPL
        check("m41 tokens + PL: heads September · PY PL AC ΔPY ΔPL, the same stands (498, 8 316)",
            JSON.stringify(heads("m41")) === JSON.stringify(["September", "PY", "PL", "AC", "ΔPY", "ΔPL"]) && has("m41", "498") && has("m41", "8 316"),
            heads("m41").join("|"));
        check("m41 Kasse ΔPL −37 against the plan stand of September (535)", has("m41", "535") && has("m41", "-37"));
        // m40 T05B: month | _September, PY + AC cascades, ΔPY · ΔPY%
        check("m40 T05B heads: September | _September, PY AC ΔPY twice",
            JSON.stringify(heads("m40")) === JSON.stringify(["September", "_September", "PY", "AC", "ΔPY", "PY", "AC", "ΔPY"]), heads("m40").join("|"));
        check("m40 YTD bridge: opening 600 → … → closing 498, the month: opening 433 → closing 498", has("m40", "+249") && has("m40", "+58")
            && S.m40.charts.some(c => c.labels.some(l => l.t === "600")) && S.m40.charts.some(c => c.labels.some(l => l.t === "433"))
            && S.m40.charts.filter(c => c.labels.some(l => l.t === "498")).length === 2);
        // the anchors: opening and closing stand start at the axis of the cascade, the first flow starts at the opening's end
        const anchor = (id, ci) => {
            const ax = S[id].charts[ci].axes.length ? S[id].charts[ci].axes[0].x : null;
            const o = rowBar(id, ci, "CF_ANF"); const e = rowBar(id, ci, "CF_END"); const j = rowBar(id, ci, "CF_JUE");
            return { ax, o, e, j };
        };
        const a40 = anchor("m40", 3); // the AC cascade of the _September block
        check("m40 opening and closing balance anchor at the zero line, net income floats from the opening's end",
            a40.o && a40.e && a40.j && Math.abs(a40.o.x - a40.ax) < 1 && Math.abs(a40.e.x - a40.ax) < 1 && Math.abs(a40.j.x - (a40.o.x + a40.o.w)) < 1,
            JSON.stringify(a40));
        check("m40 \"=\" on the opening and the closing balance, double rule only under the closing balance",
            S.m40.body.filter(x => x.t === "=").length === 2);
        // m42: YTD | FY outlook without FY measures — stocks at their FC end stand (hatched), flows AC + FC rest
        check("m42 blocks _September | FY 2026", heads("m42").includes("_September") && heads("m42").includes("FY 2026"), heads("m42").join("|"));
        const fyCasc = S.m42.charts[S.m42.charts.length - 1 - 0];
        check("m42 FY: closing 645 (FC December), opening 600, PY closing 600 (December of the previous year)",
            S.m42.charts.some(c => c.labels.some(l => l.t === "645")) && S.m42.charts.some(c => c.labels.some(l => l.t === "600")) && has("m42", "+45"));
        const hatchedEnd = (() => { for (const c of S.m42.charts) { const b = rowBar("m42", S.m42.charts.indexOf(c), "CF_END");
            if (b && /^url\(/.test(b.fill || "")) { return true; } } return false; })();
        check("m42 the closing balance in the AC&FC column is one hatched bar (no YTD share in a stock)", hatchedEnd);
        void fyCasc;
    }
    // p28 / p29: the row waterfall and the classic table over stocks
    const cls = await page.evaluate(() => {
        const out = {};
        const st = document.getElementById("p28");
        const rows = (id) => [...document.getElementById(id).querySelectorAll("[data-pnl-row]")];
        const geo = (row) => [...row.querySelectorAll("svg")].map(svg => {
            const r = svg.querySelector("rect"); const lines = [...svg.querySelectorAll("line")];
            const axis = lines[lines.length - 1];
            return r && axis ? { x: +r.getAttribute("x"), w: +r.getAttribute("width"), ax: +axis.getAttribute("x1") } : null;
        }).filter(Boolean).slice(0, 2); // the PL and AC cascade cells (the Δ bar and pin follow)
        const by = (id, rid) => rows(id).find(r => r.getAttribute("data-pnl-row") === rid);
        out.anf = geo(by("p28", "CF_ANF")); out.end = geo(by("p28", "CF_END")); out.op = geo(by("p28", "L:Operativer Cashflow"));
        out.p28text = st.innerText;
        const kasse = by("p29", "A_KASSE"); const akt = by("p29", "L:Aktiva");
        out.kasse = kasse ? kasse.innerText : "";
        out.aktDbl = akt ? [...akt.children].some(c => /double/.test(c.style.borderBottom)) : false;
        out.kasseDbl = kasse ? [...kasse.children].some(c => /double/.test(c.style.borderBottom)) : true;
        out.p29tip = [...document.querySelectorAll("#p29 button")].map(b => b.title).filter(t => /stand|balance/i.test(t));
        return out;
    });
    check("p28 row waterfall: opening and closing balance anchor at the axis (PL and AC), operating cash flow floats",
        cls.anf.length >= 2 && cls.end.length >= 2 && cls.anf.every(g => Math.abs(g.x - g.ax) < 0.6) && cls.end.every(g => Math.abs(g.x - g.ax) < 0.6)
        && cls.op.length >= 2 && cls.op.every(g => Math.abs(g.x - g.ax) > 2), JSON.stringify([cls.anf, cls.end, cls.op]));
    check("p28 the PL bridge closes in the YTD window: 600 → 1 331 → −636 → −760 → 535",
        /600,0/.test(cls.p28text) && /1\u202f331,0|1 331,0/.test(cls.p28text) && /535,0/.test(cls.p28text), cls.p28text.slice(0, 200));
    check("p29 classic table over a balance sheet: Kasse AC 498.0 / PY 440.0 (the September stands)",
        /498\.0/.test(cls.kasse) && /440\.0/.test(cls.kasse), cls.kasse);
    check("p29 double rule under the top-level stock total only", cls.aktDbl && !cls.kasseDbl);
    check("p29 the period buttons explain the stock rule (tooltips)", cls.p29tip.length >= 2, JSON.stringify(cls.p29tip));

    // ---- 1.7 ⚡ "only exceptions" (m43..m46) ----------------------------------------
    const exc = await page.evaluate(() => {
        const note = (id) => (document.querySelector(`#${id} [data-pnl="exc-note"]`) || {}).textContent || "";
        const texts = (id) => [...document.querySelectorAll(`#${id} svg[data-pnl="mega-body"] text`)].map(t => ({
            t: t.textContent, x: +t.getAttribute("x"), y: +t.getAttribute("y"), fill: t.getAttribute("fill") }));
        const ids = (id) => [...document.querySelectorAll(`#${id} svg[data-pnl="mega-body"] rect[data-pnl-part="cells"]`)].map(r => r.getAttribute("data-pnl-row"));
        const rectFills = (id) => [...document.querySelectorAll(`#${id} svg[data-pnl="mega-body"] g[data-pnl="mega-chart"] rect`)].map(r => r.getAttribute("fill"));
        const dashed = (id) => [...document.querySelectorAll(`#${id} svg[data-pnl="mega-body"] g[data-pnl="mega-chart"] rect[stroke-dasharray="2,2"]`)].length;
        // closure of a cascade column: a total ("span") reaches exactly as far as its own value
        const close = (id) => {
            const L = window.__visuals[id].megaLast; let n = 0; let bad = 0;
            for (const c of L.cols.filter(c => c.type === "wf" && c.casc)) {
                // the value the cascade steps with: the row's Δ in its effect on the result
                const val = new Map();
                for (const r of L.rows) {
                    const D = r.id ? L.input.blocks[c.block].delta(r, L.input.t.min, c.ref) : null;
                    if (D && !D.pp) { val.set(r.id, D.d * (r.eff ?? 1)); }
                }
                for (const [rid, seg] of c.casc) {
                    if (seg.type !== "span" || !val.has(rid)) { continue; }
                    n++;
                    if (Math.abs((seg.e - seg.s) - val.get(rid)) > 1e-6 * (1 + Math.abs(val.get(rid)))) { bad++; }
                }
                // every "=" row lands where the run before it ended
                let prev = null;
                for (const r of L.rows) {
                    const seg = r.id ? c.casc.get(r.id) : null;
                    if (!seg) { continue; }
                    if (seg.type === "anchor" && prev) { n++; if (Math.abs(prev.e - seg.e) > 1e-6 * (1 + Math.abs(seg.e))) { bad++; } }
                    prev = seg;
                }
            }
            return { n, bad };
        };
        return { n43: note("m43"), n44: note("m44"), n45: note("m45"), n46: note("m46"),
            t3: texts("m3"), t43: texts("m43"), ids10: ids("m10"), ids44: ids("m44"), ids11: ids("m11"), ids45: ids("m45"),
            f11: rectFills("m11"), f45: rectFills("m45"), d46: dashed("m46"), d5: dashed("m5"),
            lbl45: [...document.querySelectorAll('#m45 svg[data-pnl="mega-body"] text')].map(t => t.textContent).filter(t => /^other \(/.test(t)),
            close11: close("m11"), close45: close("m45") };
    });
    {
        const SOFT = "#8A8886";
        const same = exc.t3.length === exc.t43.length && exc.t3.every((t, i) => t.t === exc.t43[i].t && t.x === exc.t43[i].x);
        const changed = exc.t3.map((t, i) => [t, exc.t43[i]]).filter(([a, b]) => same && a.fill !== b.fill);
        const isDelta = (s) => /^[+\u2212-]|%$/.test(s.trim());
        const red = (arr) => arr.filter(t => t.fill && /^#(E02B1D|FF2600)$/i.test(t.fill)).length;
        const rowOf = (label) => { const l = exc.t43.find(t => t.t === label); return l ? exc.t43.filter(t => Math.abs(t.y - l.y) < 0.5) : []; };
        const softIn = (label) => rowOf(label).filter(t => t.fill === SOFT && isDelta(t.t)).length;
        check("m43 ⚡ T01A: the same table as m3 — only Δ numbers of non-exceptions change, to the soft ink",
            same && changed.length > 10 && changed.every(([a, b]) => b.fill === SOFT && isDelta(a.t)), String(changed.length));
        check("m43 ⚡ the explicit “Δ in red if” rule still wins (red numbers unchanged)", red(exc.t3) > 0 && red(exc.t3) === red(exc.t43),
            `${red(exc.t3)} / ${red(exc.t43)}`);
        check("m43 ⚡ row rule: Other Europe (no block ≥ 10 %) grey; Austria (ΔPY +11.8 % in the month) keeps its ink",
            softIn("Other Europe") >= 4 && softIn("Austria") === 0, `${softIn("Other Europe")} / ${softIn("Austria")}`);
        check("m43 ⚡ footer note names the rule and the references of the view",
            /Colour only for exceptions: \|Δ%\| ≥ 10 % vs PY · PL$/.test(exc.n43), exc.n43);
        const gone = exc.ids10.filter(i => !exc.ids44.includes(i));
        const hidN = Number((exc.n44.match(/(\d+) rows below the threshold hidden/) || [])[1] || 0);
        check("m44 ⚡ hide in T04A: detail rows leave the table, the note counts exactly them",
            gone.length > 0 && exc.ids44.every(i => exc.ids10.includes(i)) && hidN === gone.length, `${gone.join(",")} · ${exc.n44}`);
        check("m44 ⚡ hide: totals (L:…) and the result row (last row) always stay",
            exc.ids10.filter(i => i.startsWith("L:")).every(i => exc.ids44.includes(i))
            && exc.ids44[exc.ids44.length - 1] === exc.ids10[exc.ids10.length - 1], JSON.stringify(exc.ids44));
        // polish: hide over a cascade folds the quiet steps of a section into one "other (n)" step;
        // a total without an exception below it keeps no children — the cascade stays closed
        const rest45 = exc.ids45.filter(i => i.startsWith("__exc_rest__"));
        const nSum = Number((exc.n45.match(/(\d+) steps below the threshold combined/) || [])[1] || 0);
        check("m45 ⚡ hide over the integrated Δ waterfall (T04B): quiet steps leave, “other (n)” rows take their sum, the note counts them",
            rest45.length > 0 && exc.ids45.length < exc.ids11.length && nSum > 0 && exc.lbl45.every(l => /^other \(\d+\)$/.test(l))
            && exc.lbl45.length === rest45.length && exc.f45.includes(SOFT) && !exc.f11.includes(SOFT), `${rest45.length} · ${exc.n45}`);
        check("m45 ⚡ every kept row of m11 stays, in the same order",
            JSON.stringify(exc.ids45.filter(i => !i.startsWith("__exc_rest__"))) === JSON.stringify(exc.ids11.filter(i => exc.ids45.includes(i))));
        check("m45 ⚡ the Δ waterfall stays closed: every total spans exactly its own Δ (m11 and m45)",
            exc.close11.n >= 3 && exc.close11.bad === 0 && exc.close45.n >= 3 && exc.close45.bad === 0, JSON.stringify([exc.close11, exc.close45]));
        check("m46 ⚡ high contrast: non-exceptions are dashed outlines (no grey, no pattern); without ⚡ nothing is dashed",
            exc.d46 > 4 && exc.d5 === 0 && /Colour only/.test(exc.n46), `${exc.d46} / ${exc.d5}`);
    }

    // ---- 1.10 ROI tree 11A (treeFill, tags, plan outline), ellipse targets, K3 scale marks, K1 / K2 ----
    {
        for (const id of ["q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8", "q9", "q10", "q11", "q12", "q13", "q14", "q15", "q16",
            "q17", "q18", "q19", "q20", "q21", "q22", "q23", "q24", "q25", "q26", "q27", "q28"]) {
            const el = await page.$("#" + id);
            await el.screenshot({ path: `${__dirname}/mega-${id}.png` });
        }
        const Q = await page.evaluate(() => {
            const treeSvg = (id) => [...document.querySelectorAll(`#${id} svg`)].find(s => s.querySelector(":scope > g[transform='translate(6,6)']"));
            const box = (e) => e.getBoundingClientRect();
            const isNum = (t) => /^[−-]?\d+([.,]\d+)?%?$/.test(t);
            const tree = (id) => {
                const st = document.getElementById(id);
                const svg = treeSvg(id);
                if (!svg) { return null; }
                const cards = [...svg.querySelectorAll("rect[rx='4'][stroke-width='1']")].filter(r => +r.getAttribute("height") > 40).map(box);
                const texts = [...svg.querySelectorAll("text")];
                const tags = texts.filter(t => /^(20\d\d|AC|PL|FC|AC&FC|AC&…)$/.test(t.textContent));
                const nums = texts.filter(t => isNum(t.textContent) && t.getAttribute("text-anchor") === "middle");
                const inCard = (t) => { const b = box(t); return cards.some(c => b.left >= c.left - 0.5 && b.right <= c.right + 0.5 && b.top >= c.top - 0.5 && b.bottom <= c.bottom + 0.5); };
                // a value label over its column: positive numbers stand above every column rect under their x
                const rects = [...svg.querySelectorAll("rect")].filter(r => !r.getAttribute("rx") && !r.getAttribute("fill-opacity") && +r.getAttribute("height") > 1.5);
                const over = nums.filter(t => !/^[−-]/.test(t.textContent)).map(t => {
                    const b = box(t); const cx = (b.left + b.right) / 2;
                    const under = rects.map(box).filter(r => r.left <= cx + 1 && r.right >= cx - 1 && r.top < b.bottom + 30 && r.bottom > b.bottom);
                    return { t: t.textContent, ok: under.every(r => b.bottom <= r.top + 1.5) };
                });
                const ell = [...svg.querySelectorAll("[data-pnl='tree-ellipse']")].map(e => {
                    const eb = box(e);
                    const inner = texts.filter(t => { const b = box(t); const cx = (b.left + b.right) / 2; const cy = (b.top + b.bottom) / 2;
                        return cx > eb.left && cx < eb.right && cy > eb.top && cy < eb.bottom; }).map(t => t.textContent);
                    return { kind: e.getAttribute("data-kind"), i: e.getAttribute("data-i"), stroke: e.getAttribute("stroke"), inner };
                });
                const lbl = texts.filter(t => isNum(t.textContent) || /^(20\d\d|AC|PL|FC)$/.test(t.textContent));
                return {
                    w: +svg.getAttribute("width"), h: +svg.getAttribute("height"), stW: st.clientWidth, stH: st.clientHeight,
                    scroll: st.scrollHeight > st.clientHeight + 1 || st.scrollWidth > st.clientWidth + 1,
                    minLbl: Math.min(...lbl.map(t => +t.getAttribute("font-size"))),
                    tags: tags.map(t => t.textContent), tagsIn: tags.filter(inCard).length, nTags: tags.length,
                    over, ell,
                };
            };
            const megaEll = (id) => {
                const st = document.getElementById(id);
                const texts = [...st.querySelectorAll("svg[data-pnl='mega-body'] text")];
                return [...st.querySelectorAll("[data-pnl='mega-ellipse']")].map(e => {
                    const eb = box(e);
                    return texts.filter(t => { const b = box(t); const cx = (b.left + b.right) / 2; const cy = (b.top + b.bottom) / 2;
                        return cx > eb.left && cx < eb.right && cy > eb.top && cy < eb.bottom; }).map(t => t.textContent).join("|");
                });
            };
            const marks = (id) => [...document.querySelectorAll(`#${id} g[data-icd='scale']`)].map(g => Object.fromEntries(
                [...g.attributes].map(a => [a.name, a.value])));
            const stripUid = (id) => {
                const v = (window.__visuals || {})[id];
                let h = document.getElementById(id).innerHTML;
                if (v && v.uid) { h = h.split(v.uid).join("UID"); }
                return h;
            };
            // K3 against the drawn bars of a mega table: every uncapped Δ bar is |Δ| · px wide, every
            // bar starts at the zero position of its mark; every mark is a trailing child of the body svg
            const k3 = (id) => {
                const v = window.__visuals[id]; const L = v.megaLast;
                const st = document.getElementById(id);
                const body = st.querySelector("svg[data-pnl='mega-body']");
                const groups = [...body.querySelectorAll("g[data-pnl='mega-chart']")];
                const ms = [...body.querySelectorAll("g[data-icd='scale']")];
                const kids = [...body.children];
                const trailing = ms.every((m, i) => kids[kids.length - ms.length + i] === m);
                let mi = 0; const bad = []; let n = 0;
                const div = 1;
                L.charts.forEach((c, gi) => {
                    if (c.type === "pin") { return; }
                    const m = ms[mi++];
                    if (!m) { bad.push("no mark " + gi); return; }
                    const px = +m.getAttribute("data-px"); const len = +m.getAttribute("data-len"); const zero = +m.getAttribute("data-zero");
                    const min = +m.getAttribute("data-min"); const max = +m.getAttribute("data-max");
                    if (Math.abs(px - len / (max - min)) > 1e-6 * Math.max(1, px) + 1e-9) { bad.push("px≠len/(max−min) " + gi); }
                    if (Math.abs(zero - Math.abs(min) * px) > 0.01) { bad.push("zero≠|min|·px " + gi); }
                    const ax = c.x + L.G.pad + zero;
                    if (c.type === "bar") {
                        const rects = [...groups[gi].querySelectorAll("rect")].filter(r => !r.getAttribute("data-pnl"));
                        for (const o of c.vals) {
                            if (Math.abs(o.v) > c.cap || o.v === 0) { continue; }
                            const row = L.R.find(x => x.r === o.r); if (!row) { continue; }
                            const r = rects.find(x => +x.getAttribute("y") > row.y - 1 && +x.getAttribute("y") < row.y + row.h);
                            if (!r) { continue; }
                            const w = +r.getAttribute("width"); const x = +r.getAttribute("x");
                            n++;
                            if (Math.abs(w - Math.abs(o.v) * div * px) > 1) { bad.push(`bar ${gi} w ${w} vs ${Math.abs(o.v) * px}`); }
                            if (Math.abs((o.v >= 0 ? x : x + w) - ax) > 1) { bad.push(`bar ${gi} start ${x} vs axis ${ax}`); }
                        }
                    } else if (c.casc) {
                        const rects = [...groups[gi].querySelectorAll("rect")].filter(r => !r.getAttribute("data-pnl") && +r.getAttribute("height") > 2);
                        for (const row of L.R) {
                            const seg = c.casc.get(row.r.id); if (!seg || seg.s === seg.e) { continue; }
                            const r = rects.find(x => +x.getAttribute("y") > row.y - 1 && +x.getAttribute("y") < row.y + row.h);
                            if (!r || c.stack) { continue; }
                            n++;
                            const w = +r.getAttribute("width");
                            if (Math.abs(w - Math.abs(seg.e - seg.s) * px) > 1) { bad.push(`casc ${gi} w ${w} vs ${Math.abs(seg.e - seg.s) * px}`); }
                        }
                    }
                });
                return { marks: ms.length, pins: L.charts.filter(c => c.type === "pin").length, charts: L.charts.length, trailing, bad, n,
                    list: marks(id) };
            };
            // K3 in the bars view: the axis of every value-bar cell sits at data-zero, the cell svg is data-len wide,
            // and the AC bar of EBITDA (YTD AC 571.2) is 571.2 · px long
            const k3bars = (id) => {
                const st = document.getElementById(id);
                const ms = marks(id);
                const base = ms.find(m => m["data-axis"] === "base");
                const row = [...st.querySelectorAll("div")].filter(r => r.style.display === "table-row")
                    .find(r => /EBITDA/.test((r.firstElementChild || {}).textContent || "") && !/margin/i.test((r.firstElementChild || {}).textContent || ""));
                let acW = null;
                if (row) {
                    const svgs = [...row.querySelectorAll("svg")];
                    const sv = svgs.find(s => +s.getAttribute("width") === Math.round(+base["data-len"]) || Math.abs(+s.getAttribute("width") - +base["data-len"]) < 0.01);
                    const r = sv ? [...sv.querySelectorAll("rect")].find(x => x.getAttribute("fill") && !x.getAttribute("stroke")) : null;
                    if (r) { acW = +r.getAttribute("width"); }
                }
                return { ms, acW, axisX: [...st.querySelectorAll("svg line")].filter(l => Math.abs(+l.getAttribute("x1") - +base["data-zero"]) < 0.01).length };
            };
            // K1: a new role value (another slicer state) redraws without rebuilding the model
            const v16 = window.__visuals.q16; const ver0 = v16.modelVer;
            const px0 = +document.querySelector("#q16 g[data-icd='scale'][data-axis='base']").getAttribute("data-px");
            const d = dv({ titleBlock: { measureLine: "Income statement (P&L) in mEUR" }, state: { uiState: JSON.stringify({ view: "bars" }) } });
            d.categorical.values.push({ source: { roles: { scaleMax: true }, displayName: "scaleMax", index: 0 }, values: d.categorical.categories[0].values.map(() => 8000) });
            const el16 = document.getElementById("q16");
            v16.update({ dataViews: [d], viewport: { width: el16.clientWidth, height: el16.clientHeight }, type: 2 });
            const px1 = +document.querySelector("#q16 g[data-icd='scale'][data-axis='base']").getAttribute("data-px");
            const ver1 = v16.modelVer;
            // back to 5000 for the screenshot comparison below
            d.categorical.values[d.categorical.values.length - 1].values = d.categorical.categories[0].values.map((_, i) => i === 3 ? 5000 : i % 2 ? 1200 : null);
            v16.update({ dataViews: [d], viewport: { width: el16.clientWidth, height: el16.clientHeight }, type: 2 });
            return {
                t: Object.fromEntries(["q1", "q2", "q3", "q4", "q5", "q6", "q11", "t11c", "p8"].map(id => [id, tree(id)])),
                me: Object.fromEntries(["q7", "q8", "q9", "q10", "m61", "m65"].map(id => [id, megaEll(id)])),
                k3: Object.fromEntries(["m15", "m27", "m28", "m11", "m5", "q12", "q13", "q14", "q19", "q20"].map(id => [id, k3(id)])),
                bars: Object.fromEntries(["p7", "q15", "q16", "q17", "q18"].map(id => [id, k3bars(id)])),
                wf: marks("p2"), q21: marks("q21"), m1: marks("m1"),
                hc22: [...document.querySelectorAll("#q22 [data-pnl='mega-ellipse']")].map(e => e.getAttribute("stroke")),
                same: { q16q17: JSON.stringify(marks("q16")) === JSON.stringify(marks("q17")),
                    q18p7: stripUid("q18") === stripUid("p7"), q19q20: stripUid("q19") === stripUid("q20"),
                    // the table itself (the author note "Scale fixed" under it names fixedMin, that is wanted)
                    q12q13: document.querySelector("#q12 [data-pnl='mega']").innerHTML.split(window.__visuals.q12.uid).join("UID")
                        === document.querySelector("#q13 [data-pnl='mega']").innerHTML.split(window.__visuals.q13.uid).join("UID") },
                k1: { ver0, ver1, px0, px1 },
            };
        });
        const T = Q.t;
        // treeFill: the tree takes the tile width (stage minus 2 × 14 px gutter, 4 px reserve) without scrolling
        const room = (x) => x.stW - 2 * 14 - 4;
        check("q2 1.10 treeFill: the tree fills the tile width (≥ 97 % of 1 538 px), no scrolling",
            T.q2 && T.q2.w >= 0.97 * room(T.q2) && T.q2.w <= room(T.q2) + 1 && !T.q2.scroll, JSON.stringify(T.q2 && [T.q2.w, room(T.q2), T.q2.scroll]));
        check("q1 1.10 without treeFill the cards stay compact (tree well under half the tile, as in 1.9)",
            T.q1 && T.q1.w < 0.5 * T.q1.stW, String(T.q1 && T.q1.w));
        check("q2 1.10 treeFill: the tree grows in height as well (taller than without)", T.q2.h > T.q1.h * 1.05, `${T.q1.h} → ${T.q2.h}`);
        check("q2/q3/q11 1.10 treeFill: values and periods on the cards at least 10 px",
            [T.q2, T.q3, T.q11].every(x => x.minLbl >= 10 - 1e-9), JSON.stringify([T.q2.minLbl, T.q3.minLbl, T.q11.minLbl]));
        check("q1 / t11c without treeFill the labels keep their size (7 / 7.5 px)", T.q1.minLbl < 8 && T.t11c.minLbl < 8, String(T.q1.minLbl));
        // tags: AC under the first year, PL (q2) or FC (q3) under the first non-actual year, all inside their cards
        const cnt = (arr, x) => arr.filter(t => t === x).length;
        check("q2 1.10 tags as the sheet: AC under 2021, PL under 2026 on all six cards, no AC&FC",
            cnt(T.q2.tags, "AC") === 6 && cnt(T.q2.tags, "PL") === 6 && !T.q2.tags.some(t => /&/.test(t)), JSON.stringify(T.q2.tags));
        check("q3 1.10 tags with a forecast: AC under 2021, FC under 2026 (until 1.9: AC&FC under the first year)",
            cnt(T.q3.tags, "AC") === 6 && cnt(T.q3.tags, "FC") === 6 && !T.q3.tags.some(t => /&/.test(t)), JSON.stringify(T.q3.tags));
        check("q1/q2/q3/t11c 1.10 every period tag stays inside its card (also the scenario code on the second line)",
            ["q1", "q2", "q3", "t11c"].every(id => T[id].tagsIn === T[id].nTags && T[id].nTags >= 42), JSON.stringify(["q1", "q2", "q3", "t11c"].map(id => [T[id].tagsIn, T[id].nTags])));
        // the number over the higher of column and plan outline
        for (const id of ["q3", "p8", "t11c", "q2"]) {
            const badOver = T[id].over.filter(o => !o.ok);
            check(`${id} 1.10 every positive value label stands over the higher of its column and the plan outline`,
                T[id].over.length > 5 && badOver.length === 0, JSON.stringify(badOver.slice(0, 6)));
        }
        // ellipses in the tree
        const e2 = T.q2.ell;
        check("q2 1.10 11A recipe: one ellipse, around 19.2 at 2026 (ROI@2026)",
            e2.length === 1 && e2[0].i === "5" && e2[0].inner.includes("19.2") && e2[0].kind === "value", JSON.stringify(e2));
        // the tree keeps its palette in high contrast (Falle 17): the ring in the ink of the cards
        check("q11 1.10 high contrast in the tree: the same ellipse, in the card ink like the tree itself", T.q11.ell.length === 1
            && T.q11.ell[0].stroke === T.q2.ell[0].stroke && T.q11.ell[0].inner.includes("19.2"), JSON.stringify(T.q11.ell));
        check("q22 1.10 high contrast in the mega table: every ring in the foreground colour (#FFFF00), target all",
            Q.hc22.length >= 4 && Q.hc22.every(c => /^#ffff00$/i.test(c)), JSON.stringify(Q.hc22));
        check("q3 1.10 without highlight no ellipse", T.q3.ell.length === 0);
        check("q4 1.10 tree target value: the AC number of the Gross profit bridge",
            T.q4.ell.length === 1 && T.q4.ell[0].kind === "value" && /\d/.test(T.q4.ell[0].inner.join("")), JSON.stringify(T.q4.ell));
        check("q5 1.10 tree target delta: the Δ number of the bridge (signed)",
            T.q5.ell.length === 1 && T.q5.ell[0].kind === "delta" && /^[+−-]/.test(T.q5.ell[0].inner[0] || ""), JSON.stringify(T.q5.ell));
        check("q6 1.10 tree target deltaPct: the Δ % in the card head of Net income",
            T.q6.ell.length === 1 && T.q6.ell[0].kind === "deltaPct" && /%$/.test(T.q6.ell[0].inner[0] || ""), JSON.stringify(T.q6.ell));
        // ellipses in the mega table
        const M = Q.me;
        check("q7 1.10 mega target value: one ring around the AC value of Operating result (no Δ sign)",
            M.q7.length === 1 && /^\d/.test(M.q7[0]) && !/%/.test(M.q7[0]), JSON.stringify(M.q7));
        check("q8 1.10 mega target deltaPct: one ring around a Δ % number", M.q8.length === 1 && /%$/.test(M.q8[0]), JSON.stringify(M.q8));
        check("q9 1.10 mega target all: every number of the row is ringed (values, Δ, Δ %, waterfall)", M.q9.length >= 4, JSON.stringify(M.q9));
        check("q10 1.10 mega target value in 12G: the value cascade numbers of both rows", M.q10.length === 2 && M.q10.every(t => /^\d/.test(t)), JSON.stringify(M.q10));
        check("m61/m65 1.10 target auto unchanged: the Δ numbers as in 1.8.2", M.m61.length === 2 && M.m61.every(t => /^[+−-]/.test(t)) && M.m65.length === 1, JSON.stringify([M.m61, M.m65]));
        // K3 scale marks
        const K = Q.k3;
        for (const id of ["m15", "m27", "m28", "m11", "m5", "q14"]) {
            const k = K[id];
            check(`${id} 1.10 K3: one mark per amount column (no pins), trailing children of the body svg, data-px = len/(max−min), zero = |min|·px, drawn bars and cascade steps ±1 px`,
                k.marks === k.charts - k.pins && k.marks > 0 && k.trailing && k.bad.length === 0 && k.n > 5,
                JSON.stringify([k.marks, k.charts, k.pins, k.trailing, k.n, k.bad.slice(0, 4)]));
        }
        const all = (id, f) => K[id].list.every(f);
        check("m15/m27/m28 1.10 K3: one scale over all columns (combined), value cascades main / ref, Δ bars delta with their zoom",
            ["m15", "m27", "m28"].every(id => all(id, m => m["data-path"] === "combined" || m["data-path"] === "reduced")
                && K[id].list.some(m => m["data-axis"] === "base" && m["data-panel"] === "main" && m["data-kind"] === "cascade")
                && K[id].list.filter(m => m["data-axis"] === "var").every(m => m["data-panel"] === "delta" && /^\d+$/.test(m["data-zoom"]))),
            JSON.stringify(K.m15.list));
        check("m15/m28 1.10 K3: PY / PL cascades are ref panels", K.m15.list.some(m => m["data-panel"] === "ref") && K.m28.list.some(m => m["data-panel"] === "ref"));
        check("m11 1.10 K3: the Δ waterfall is a bridge panel (kind waterfall, axis var), no zoom without a value cascade",
            K.m11.list.some(m => m["data-kind"] === "waterfall" && m["data-panel"] === "bridge" && m["data-axis"] === "var" && m["data-zoom"] === ""), JSON.stringify(K.m11.list));
        check("m5 1.10 K3: T02A Δ bars carry marks, the pins none", K.m5.list.length > 0 && K.m5.list.every(m => m["data-kind"] === "bar"), JSON.stringify(K.m5.list));
        check("m1 1.10 K3: a table without chart columns carries no mark", Q.m1.length === 0);
        check("m15 1.10 K3: no fixed amount, no cap → data-fixed 0; capped Δ bars say data-cap",
            all("m15", m => m["data-fixed"] === (m["data-cap"] === "1" ? "1" : "0")), JSON.stringify(K.m15.list));
        // K2 fixedMin
        const baseOf = (id) => K[id].list.filter(m => m["data-axis"] === "base");
        check("q12 1.10 K2 data: the tripled costs drive the value cascade below zero", baseOf("q12").some(m => +m["data-min"] < 0), JSON.stringify(baseOf("q12")));
        check("q13 1.10 K2: fixedMin above the data minimum changes nothing (same table as q12, data-fixed 0)",
            Q.same.q12q13 && baseOf("q13").every(m => m["data-fixed"] === "0"));
        check("q14 1.10 K2: fixedMin -5k holds the value cascades down to -5 000 (data-min ≤ -5 000, data-fixed 1)",
            baseOf("q14").length >= 2 && baseOf("q14").every(m => +m["data-min"] <= -5000 && m["data-fixed"] === "1"), JSON.stringify(baseOf("q14")));
        const B = Q.bars;
        const bb = (id) => B[id].ms.find(m => m["data-axis"] === "base");
        check("p7 1.10 K3 bars view: value marks (main, bar) and Δ marks (delta, zoom = magnification), cell width = data-len, axis line at data-zero, EBITDA 571.2 · px ±1",
            bb("p7") && bb("p7")["data-panel"] === "main" && B.p7.ms.some(m => m["data-axis"] === "var" && m["data-panel"] === "delta")
            && B.p7.axisX > 10 && B.p7.acW != null && Math.abs(B.p7.acW - 571.2 * +bb("p7")["data-px"]) <= 1,
            JSON.stringify([B.p7.ms, B.p7.acW, B.p7.axisX]));
        check("q15 1.10 K2 bars view: fixedMin -2000 → data-min ≤ -2000, fixed", bb("q15") && +bb("q15")["data-min"] <= -2000 && bb("q15")["data-fixed"] === "1", JSON.stringify(bb("q15")));
        check("p2 1.10 K3 waterfall view: bridge marks (kind waterfall) for the waterfall columns, delta marks for the Δ bars",
            Q.wf.some(m => m["data-panel"] === "bridge" && m["data-kind"] === "waterfall" && m["data-axis"] === "base") && Q.wf.some(m => m["data-panel"] === "delta"), JSON.stringify(Q.wf));
        check("q21 1.10 K3 waterfall view with fixedMax 4000 above the data: data-fixed 1, data-max ≥ 4000",
            Q.q21.filter(m => m["data-axis"] === "base").every(m => m["data-fixed"] === "1" && +m["data-max"] >= 4000) && Q.q21.length > 0, JSON.stringify(Q.q21));
        // K1 roles
        check("q16 = q17 1.10 K1: the role scaleMax (largest value of the query, 5000) draws exactly like fixedMax 5000", Q.same.q16q17);
        check("q16 1.10 K1: the role holds the scale (data-fixed 1, data-max ≥ 5000)", bb("q16")["data-fixed"] === "1" && +bb("q16")["data-max"] >= 5000);
        check("q18 = p7 1.10 K1: a bound but empty role has no effect (identical DOM)", Q.same.q18p7);
        check("q19 = q20 1.10 K1: roles scaleMax / scaleVarMax win over the text and draw like fixedMax / fixedVarMax (identical DOM)", Q.same.q19q20);
        check("q16 1.10 K1: a slicer that changes the role value redraws without rebuilding the model (5000 → 8000: px × 5/8)",
            Q.k1.ver1 === Q.k1.ver0 && Math.abs(Q.k1.px1 / Q.k1.px0 - 5000 / 8000) < 0.02, JSON.stringify(Q.k1));
        check("q20 1.10 review: fixedMax decides the one scale of the unit, so the Δ marks are fixed as well (data-fixed 1 on every mark)",
            K.q20.list.length > 0 && K.q20.list.every(m => m["data-fixed"] === "1"), JSON.stringify(K.q20.list));
    }

    // ---- 1.10 review (Fable): ring size and place, the floor only where it fits, tile view, K3 Δ bars, K1 with report month
    {
        const R = await page.evaluate(() => {
            const box = (e) => e.getBoundingClientRect();
            const treeSvg = (id) => [...document.querySelectorAll(`#${id} svg`)].find(s => s.querySelector(":scope > g[transform='translate(6,6)']"));
            // width of the printed text of a <text>: a clone without <title>, in the same svg
            const ownW = (t) => {
                const c = t.cloneNode(true);
                c.querySelectorAll("title").forEach(x => x.remove());
                t.ownerSVGElement.appendChild(c);
                const w = c.getComputedTextLength();
                c.remove();
                return w;
            };
            const rings = (id) => {
                const svg = treeSvg(id);
                if (!svg) { return null; }
                const cards = [...svg.querySelectorAll("rect[rx='4'][stroke-width='1']")].map(box);
                const texts = [...svg.querySelectorAll("text")];
                return [...svg.querySelectorAll("[data-pnl='tree-ellipse']")].map(e => {
                    const eb = box(e);
                    const inside = texts.filter(t => { const b = box(t); const cx = (b.left + b.right) / 2; const cy = (b.top + b.bottom) / 2;
                        return cx > eb.left && cx < eb.right && cy > eb.top && cy < eb.bottom; });
                    const tw = inside.length ? ownW(inside[0]) : 0;
                    const inCard = cards.some(c => eb.left >= c.left - 0.5 && eb.right <= c.right + 0.5 && eb.top >= c.top - 0.5 && eb.bottom <= c.bottom + 0.5);
                    return { kind: e.getAttribute("data-kind"), n: inside.length, t: inside.map(t => t.firstChild ? t.firstChild.textContent : "").join("|"),
                        margin: +((eb.width - tw) / 2).toFixed(2), inCard };
                });
            };
            // labels of a tree: tags (years, months, scenario codes) and the numbers on the charts
            const labels = (id) => {
                const svg = treeSvg(id);
                const cards = [...svg.querySelectorAll("rect[rx='4'][stroke-width='1']")].filter(r => +r.getAttribute("height") > 30).map(box);
                const texts = [...svg.querySelectorAll("text")].filter(t => !t.closest("[data-pnl='tree-rest']"));
                const isTag = (s) => /^(20\d\d|[A-Z][a-z]{2}|AC|PL|FC|PY)…?$/.test(s) || /^_?[A-Z][a-z]{2} [AΔ]/.test(s);
                const isNum = (s) => /^[+−-]?\d/.test(s);
                const lab = texts.filter(t => isTag(t.firstChild ? t.firstChild.textContent : "") || isNum(t.firstChild ? t.firstChild.textContent : ""));
                const short = lab.map(t => t.firstChild.textContent).filter(s => /…$/.test(s));
                const nums = lab.filter(t => isNum(t.firstChild.textContent)).map(t => ({ t: t.firstChild.textContent, b: box(t) }));
                let overlaps = 0; const ex = [];
                for (let i = 0; i < nums.length; i++) {
                    for (let j = i + 1; j < nums.length; j++) {
                        const a = nums[i].b; const b = nums[j].b;
                        const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
                        const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
                        if (ox > 0.5 && oy > 0.5) { overlaps++; if (ex.length < 4) { ex.push(nums[i].t + "/" + nums[j].t); } }
                    }
                }
                const out = lab.filter(t => { const b = box(t); return !cards.some(c => b.left >= c.left - 0.5 && b.right <= c.right + 0.5 && b.top >= c.top - 0.5 && b.bottom <= c.bottom + 0.5); })
                    .map(t => t.firstChild.textContent);
                return { n: lab.length, short, overlaps, ex, out: out.slice(0, 6), nOut: out.length,
                    minFs: Math.min(...lab.map(t => +t.getAttribute("font-size"))), w: +svg.getAttribute("width") };
            };
            // tile view after a filled tree = tile view opened directly (the floor is gone)
            const zoomSame = (() => {
                const mk = (id) => { const d = document.createElement("div"); d.id = id; d.className = "stage"; d.style.cssText = "width:1566px;height:742px;"; document.body.appendChild(d); return d; };
                const base = { titleBlock: { unitLine: "Alpha Software Corporation, Germany", measureLine: "ROI tree" }, toolbar: { show: false },
                    hierarchy: { defaultLevel: 0 }, numbers: { pctDecimals: 1 },
                    columns: { treeCard: "months", treeStatus: false, treeLevel: 0, treeAllLabels: true, treeFill: true } };
                const upd = (v, d, ui) => v.update({ dataViews: [dvRows(MEGA_DEMO.roi(), { ...base, state: { uiState: JSON.stringify(ui) } })],
                    viewport: { width: 1566, height: 742 }, type: 2 });
                const da = mk("zs-a"); const va = new Visual({ element: da, host: makeHost("en-US") });
                upd(va, da, { view: "tree", treeV: 2 });
                const treeMin = Math.min(...[...da.querySelectorAll("svg text")].filter(t => /^\d/.test(t.textContent)).map(t => +t.getAttribute("font-size")));
                upd(va, da, { view: "tree", treeV: 2, treeZoom: "roi" });
                const db = mk("zs-b"); const vb = new Visual({ element: db, host: makeHost("en-US") });
                upd(vb, db, { view: "tree", treeV: 2, treeZoom: "roi" });
                const a = da.innerHTML.split(va.uid).join("UID"); const b = db.innerHTML.split(vb.uid).join("UID");
                const res = { same: a === b, treeMin, floorAfter: va.treeLblMin, len: [a.length, b.length] };
                da.remove(); db.remove();
                return res;
            })();
            // K3 bars view: the Δ bar of EBITDA (ΔPL = 571.2 − 532.0 = 39.2) is 39.2 · px of its mark long
            const dbar = (() => {
                const st = document.getElementById("p7");
                const vm = [...st.querySelectorAll("g[data-icd='scale'][data-axis='var']")][0];
                const row = [...st.querySelectorAll("div")].filter(r => r.style.display === "table-row")
                    .find(r => /EBITDA/.test((r.firstElementChild || {}).textContent || "") && !/margin/i.test((r.firstElementChild || {}).textContent || ""));
                const sv = row ? [...row.querySelectorAll("svg")].find(s => Math.abs(+s.getAttribute("width") - +vm.getAttribute("data-len")) < 0.01) : null;
                const r = sv ? [...sv.querySelectorAll("rect")].find(x => +x.getAttribute("height") > 2) : null;
                return { w: r ? +r.getAttribute("width") : null, px: +vm.getAttribute("data-px"), zoom: vm.getAttribute("data-zoom"), path: vm.getAttribute("data-path") };
            })();
            // K1 with the report month: head Jun, Δ scale fixed by the role; Mar + 8000 in one update, no rebuild
            const k1rm = (() => {
                const st = document.getElementById("q28"); const v = window.__visuals.q28;
                const head = () => [...st.querySelectorAll("svg[data-pnl='mega-head'] text")].map(t => t.textContent).join(" ");
                const vm = () => [...st.querySelectorAll("g[data-icd='scale'][data-axis='var']")].map(g => [g.getAttribute("data-fixed"), +g.getAttribute("data-max")]);
                const h0 = head(); const m0 = vm(); const ver0 = v.modelVer;
                const d = rmDv(MEGA_DEMO.regionsRm(), { titleBlock: { ...MT, periodLine: "Juni 2026" }, ...REG, numbers: { scaling: "none" },
                    columns: { template: "T02A" } }, "Mar");
                d.categorical.values.push({ source: { roles: { scaleVarMax: true }, displayName: "v", index: 0 }, values: d.categorical.categories[0].values.map(() => 8000) });
                v.update({ dataViews: [d], viewport: { width: st.clientWidth, height: st.clientHeight }, type: 2 });
                return { h0: /Jun/.test(h0), h1: /Mar/.test(head()), m0, m1: vm(), same: v.modelVer === ver0 };
            })();
            return { r: Object.fromEntries(["q2", "q4", "q5", "q6", "q11", "q23", "q24", "q26"].map(id => [id, rings(id)])),
                l: Object.fromEntries(["q24", "q25", "q26", "q27", "q2"].map(id => [id, labels(id)])), zoomSame, dbar, k1rm };
        });
        const allRings = Object.entries(R.r).flatMap(([id, rs]) => (rs || []).map(x => ({ id, ...x })));
        check("1.10 review: every ring in the tree holds exactly its own number, 0 to 8 px margin per side (no tooltip text, no unit), inside its card",
            allRings.length >= 10 && allRings.every(x => x.n === 1 && x.margin >= -0.5 && x.margin <= 8 && x.inCard), JSON.stringify(allRings.filter(x => !(x.n === 1 && x.margin >= -0.5 && x.margin <= 8 && x.inCard)).slice(0, 6)));
        check("q6 1.10 review: the Δ % ring in the card head is as wide as the number (until the fix 67 px with the unit)",
            R.r.q6.length === 1 && R.r.q6[0].margin <= 8, JSON.stringify(R.r.q6));
        check("q23 1.10 review: compact cards carry their rings (value and Δ % of three cards), none runs out of its card",
            R.r.q23.length >= 4 && R.r.q23.some(x => x.kind === "value") && R.r.q23.some(x => x.kind === "deltaPct") && R.r.q23.every(x => x.inCard), JSON.stringify(R.r.q23));
        for (const id of ["q24", "q25", "q26", "q27"]) {
            const L = R.l[id];
            check(`${id} 1.10 review: with treeFill no shortened period tag, no number over another, every label inside its card`,
                L.n > 10 && L.short.length === 0 && L.overlaps === 0 && L.nOut === 0, JSON.stringify(L));
        }
        check("q24/q25 1.10 review: in a small tile the floor stays off (labels below 10 px, as the cards without it)",
            R.l.q24.minFs < 10 && R.l.q25.minFs < 10, JSON.stringify([R.l.q24.minFs, R.l.q25.minFs]));
        check("q2 1.10 review: where it fits the floor stays (1 566 px: 10 px)", R.l.q2.minFs >= 10, String(R.l.q2.minFs));
        check("1.10 review: the tile view after a filled tree draws exactly like the tile view opened directly; the floor is gone after the tree",
            R.zoomSame.same && R.zoomSame.treeMin >= 10 && R.zoomSame.floorAfter === 0, JSON.stringify(R.zoomSame));
        check("p7 1.10 review K3: the Δ bar of EBITDA is 39.2 · px of its Δ mark long (±1 px), magnified like the head says",
            R.dbar.w != null && Math.abs(R.dbar.w - 39.2 * R.dbar.px) <= 1 && R.dbar.path === "reduced" && +R.dbar.zoom > 1, JSON.stringify(R.dbar));
        check("q28 1.10 review K1 + report month: head Jun, Δ marks fixed at ±5000; Mar + 8000 in one update: head Mar, ±8000, no rebuild",
            R.k1rm.h0 && R.k1rm.h1 && R.k1rm.same && R.k1rm.m0.length > 0 && R.k1rm.m0.every(([f, m]) => f === "1" && m >= 5000)
            && R.k1rm.m1.every(([f, m]) => f === "1" && m >= 8000), JSON.stringify(R.k1rm));
    }

    await browser.close();
    for (const n of notes) { console.log(n); }
    if (errors > 0) { failures.push(errors + " render errors"); }
    if (failures.length) {
        console.error("\n" + failures.length + " mega check(s) failed:\n  ✗ " + failures.join("\n  ✗ "));
        process.exit(1);
    }
    console.log(`\n${notes.length} mega checks passed — see test/mega-m*.png`);
})();
