/*
 * 1.3 Start hub + template UX (headless Chromium over test/test.html), the
 * pattern of test/ease-interact.js and test/toolbar-interact.js. The host mock
 * behaves like Power BI: persistProperties merges into the stored objects and
 * the host answers with an update carrying them (the echo, driven by the test).
 *
 *   H  hub: the default of emptyState.mode, four buttons, readers / exports /
 *      tiny visuals never see it, modes demo / fields / message unchanged
 *   T  feature tour: 8 cards (1.6: + Sankey), ‹ › dots arrow keys, every card draws a real
 *      mini rendering (statement, mega table, tree, bars, waterfall, tile view,
 *      dark), nothing is persisted
 *   G  template gallery: 20 mini previews (1.7: + balance sheet, cash flow), a click writes ONE persist (like the
 *      toolbar dropdown), without fields it is saved and applies when fields are
 *      bound, a second click on the same template writes again (re-apply)
 *   N  navigation: demo + field guide as sub pages with "← Zurück", Esc, digit
 *      keys, focus follows, the demo is unchanged, nothing is persisted
 *   O  overlay: "☰ Start" in the toolbar (edit mode only), closing restores the
 *      statement byte for byte, a gallery click closes it on the result (and
 *      brings the table view along), Esc / ✕ close and the focus returns
 *   R  "↺ Zum Template zurück": only with a set template whose switches
 *      deviate, edit mode + table view only, one click writes the template again
 *   L  four languages, dark, palette safety (a dark mini never darkens the hub)
 *   SK 1.7 stock templates: T05A / T05B previews draw their own example, a pick
 *      writes statement.stockMode in the same persist (T05A: allStock without
 *      tokens, auto with tokens), the model is rebuilt at once, the echo guard
 *      holds the mode through a stale update, a P&L template takes allStock
 *      back, "↺" appears when the mode left the template
 *
 * Run: node test/hub-interact.js  (npm run test:hub, after node test/build.js)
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

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1500, height: 1000 } });
    let errors = 0;
    page.on("pageerror", e => { errors++; console.log("[pageerror]", e.message); });
    page.on("console", m => { if (m.type() === "error") { errors++; console.log("[console]", m.text()); } });
    await page.goto("file://" + __dirname + "/test.html");
    await page.waitForTimeout(300);
    const ev = (fn, ...args) => page.evaluate(fn, args);

    await ev(() => {
        document.querySelectorAll(".case").forEach(c => { c.style.display = "none"; });
        const T = {};
        window.__T = T;
        T.mk = (id, dataFn, objects, opts) => {
            const o = opts || {};
            const box = document.createElement("div");
            box.id = id; box.style.cssText = `width:${o.w || 1300}px;height:${o.h || 760}px;position:relative;`;
            document.body.prepend(box);
            const host = makeHost(o.locale || "en-US", o.host);
            const st = { objects: JSON.parse(JSON.stringify(objects || {})), persists: [], echoes: [] };
            const v = new Visual({ element: box, host });
            st.v = v;
            st.update = (objs) => v.update({ dataViews: dataFn ? [dataFn(objs || st.objects)] : [],
                viewport: { width: o.w || 1300, height: o.h || 760 }, type: 2,
                ...(o.viewMode != null ? { viewMode: o.viewMode } : {}) });
            host.persistProperties = (p) => {
                st.persists.push(JSON.parse(JSON.stringify(p)));
                for (const m of p.merge || []) { st.objects[m.objectName] = { ...(st.objects[m.objectName] || {}), ...m.properties }; }
                st.echoes.push(JSON.parse(JSON.stringify(st.objects)));
            };
            st.flush = () => { while (st.echoes.length) { st.update(st.echoes.shift()); } };
            st.update(); st.flush();
            T[id] = st;
            return st;
        };
        T.box = (id) => document.getElementById(id);
        T.q = (id, sel) => T.box(id).querySelector(sel);
        T.qa = (id, sel) => [...T.box(id).querySelectorAll(sel)];
        // no field bound: the host still sends the objects (supportsEmptyDataView)
        T.empty = (objs) => ({ metadata: { objects: objs || {}, columns: [] }, categorical: { categories: [], values: [] } });
        // wait until the mini renderings of the hub page are drawn (the gallery draws in batches)
        T.ready = async (id) => {
            for (let i = 0; i < 400; i++) {
                const h = T.q(id, '[data-pnl="hub"]');
                if (h && h.getAttribute("data-hub-ready") === "1") { return true; }
                await new Promise(r => setTimeout(r, 25));
            }
            return false;
        };
        T.click = (id, name) => { const b = T.q(id, `[data-pnl="${name}"]`); if (b) { b.click(); } return !!b; };
        T.key = (id, name, key) => {
            const b = T.q(id, `[data-pnl="${name}"]`) || T.box(id).querySelector('[data-pnl="hub"]');
            (b || T.box(id)).dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
        };
        T.hash = (s) => { s = s.replace(/\s*outline[^;"]*;?/g, ""); return T.hash0(s); };
        T.hash0 = (s) => { let h = 0; for (let i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) | 0; } return h; };
        T.rootHash = (id) => T.hash(T.box(id).querySelector(".pnl-root").innerHTML);
        T.page = (id) => { const h = T.q(id, '[data-pnl="hub"]'); return h ? h.getAttribute("data-hub-page") : null; };
        T.raw = (id) => /UI_[A-Za-z0-9]+|Enum_|Role_/.test(T.box(id).textContent);
        T.statement = (o) => dv(o);
        // UX review 12/2026 (task F): the demo rows with only these roles bound (bound required roles
        // without rows now show "no data", so pages that read bound roles are reached over real rows)
        T.only = (roles) => (o) => { const d = dv(o); const keep = (c) => roles.some(r => c.source.roles[r]);
            return { ...d, categorical: { categories: d.categorical.categories.filter(keep), values: d.categorical.values.filter(keep) } }; };
    });

    // ================================================================== H · the hub
    const H = await ev(() => {
        const T = window.__T; const out = {};
        // edit mode (viewMode 1) and the harness (no view mode = edit, as in 1.1/1.2): the hub is the default
        T.mk("h1", T.empty, {}, { viewMode: 1 });
        out.tiles = ["tour", "templates", "demo", "fields"].map(n => !!T.q("h1", `[data-pnl="hub-tile-${n}"]`));
        out.noDemo = !T.q("h1", '[data-pnl="demo-banner"]') && !T.q("h1", '[data-pnl="field-guide"]');
        out.title = T.q("h1", '[data-pnl="hub-title"]').textContent;
        out.persists = T.h1.persists.length;
        out.buttons = T.qa("h1", '[data-pnl="hub"] button').every(b => b.tagName === "BUTTON" && b.tabIndex >= 0);
        T.mk("h2", null, {});
        out.harness = !!T.q("h2", '[data-pnl="hub-tile-tour"]');
        // readers, exports, tiny visuals: never the hub — the landing text as before
        T.mk("h3", T.empty, {}, { viewMode: 0 });
        out.readerNoHub = !T.q("h3", '[data-pnl="hub"]') && !!T.q("h3", '[data-pnl="read-landing"]') && T.qa("h3", "button").length === 0;
        T.mk("h4", T.empty, {}, { host: { allowInteractions: false }, viewMode: 1 });
        out.exportNoHub = !T.q("h4", '[data-pnl="hub"]') && !!T.q("h4", '[data-pnl="read-landing"]');
        T.mk("h5", T.empty, {}, { w: 280, h: 200, viewMode: 1 });
        out.tinyNoHub = !T.q("h5", '[data-pnl="hub"]');
        // in-focus edit (2) is edit
        T.mk("h6", T.empty, {}, { viewMode: 2 });
        out.focusHub = !!T.q("h6", '[data-pnl="hub-tile-tour"]');
        // the other modes keep their 1.2 behaviour, the hub is only the new default
        T.mk("h7", T.empty, { emptyState: { mode: "demo" } }, { viewMode: 1 });
        out.demoMode = !!T.q("h7", '[data-pnl="demo-banner"]') && !T.q("h7", '[data-pnl="hub"]') && !T.q("h7", '[data-pnl="hub-back"]')
            && !!T.q("h7", '[data-pnl="es-fields"]');
        T.mk("h8", T.empty, { emptyState: { mode: "fields" } }, { viewMode: 1 });
        out.fieldsMode = !!T.q("h8", '[data-pnl="field-guide"]') && !T.q("h8", '[data-pnl="hub"]') && !!T.q("h8", '[data-pnl="es-demo"]');
        T.mk("h9", T.empty, { emptyState: { mode: "message", title: "Bitte Felder binden" } }, { viewMode: 1 });
        out.messageMode = /Bitte Felder binden/.test(T.box("h9").textContent) && !T.q("h9", '[data-pnl="hub"]');
        // half bound: the hub names what is missing
        T.mk("h10", (o) => ({ metadata: { objects: o, columns: [{ roles: { levels: true }, displayName: "L1" }] }, categorical: { categories: [], values: [] } }), {}, { viewMode: 1 });
        out.missing = (T.q("h10", '[data-pnl="hub-missing"]') || {}).textContent;
        // real data: the statement, no hub
        T.mk("h11", T.statement, { hierarchy: { defaultLevel: 1 } }, { viewMode: 1 });
        out.dataNoHub = !T.q("h11", '[data-pnl="hub"]') && T.qa("h11", "[data-pnl-row]").length > 5;
        return out;
    });
    check("H default emptyState.mode = hub: four big buttons in edit mode, no demo banner, nothing persisted",
        H.tiles.every(Boolean) && H.noDemo && H.persists === 0, JSON.stringify(H.tiles));
    check("H the hub title is the product name", H.title === "P&L Statement byDatenWG", H.title);
    check("H every control of the hub is a native button (Tab · Enter · Space)", H.buttons);
    check("H the harness without a view mode shows the hub too (edit, like the 1.1 demo)", H.harness);
    check("H readers get the calm landing card (no button), never the hub", H.readerNoHub);
    check("H exports (allowInteractions = false) never see the hub", H.exportNoHub);
    check("H a tiny visual gets the text landing", H.tinyNoHub);
    check("H in-focus edit counts as edit", H.focusHub);
    check("H mode demo: the 1.2 demo with its switch, no hub, no back button", H.demoMode);
    check("H mode fields: the 1.2 field guide with its switch, no hub", H.fieldsMode);
    check("H mode message: the own message, no hub", H.messageMode);
    check("H half bound: the hub names the missing role", /Still missing: AC \(actual\)/.test(H.missing || ""), H.missing);
    check("H real data replaces the hub by the statement", H.dataNoHub);

    // ================================================================== T · the tour
    const T1 = await ev(async () => {
        const T = window.__T; const out = {};
        T.mk("t1", T.empty, {}, { viewMode: 1 });
        T.click("t1", "hub-tile-tour");
        out.page = T.page("t1");
        out.card1 = T.q("t1", '[data-pnl="hub-tour"]').getAttribute("data-tour-card");
        out.count = T.q("t1", '[data-pnl="tour-count"]').textContent.trim();
        out.dots = T.qa("t1", '[data-pnl^="tour-dot-"]').length;
        out.prevLocked = T.q("t1", '[data-pnl="tour-prev"]').getAttribute("aria-disabled") === "true";
        out.nextLocked = T.q("t1", '[data-pnl="tour-next"]').getAttribute("aria-disabled") === "true";
        out.focusBack = document.activeElement && document.activeElement.getAttribute("data-pnl");
        const cards = [];
        for (let i = 1; i <= 8; i++) {
            const t0 = performance.now();
            if (i > 1) { T.click("t1", i === 2 ? "tour-next" : "tour-dot-" + i); }
            await T.ready("t1");
            const mini = T.q("t1", '[data-pnl="hub-mini"]');
            const inner = mini.firstElementChild;
            cards.push({
                n: T.q("t1", '[data-pnl="hub-tour"]').getAttribute("data-tour-card"),
                title: T.q("t1", '[data-pnl="tour-title"]').textContent,
                text: T.q("t1", '[data-pnl="tour-text"]').textContent,
                rows: mini.querySelectorAll("[data-pnl-row]").length,
                hdr: mini.querySelectorAll('[data-pnl="hdr-row"]').length, svgs: mini.querySelectorAll("svg").length,
                megaHead: !!mini.querySelector('svg[data-pnl="mega-head"]'),
                treeCards: mini.querySelectorAll("svg g rect[rx='4']").length,
                zoomBack: !!mini.querySelector('[data-pnl="zoom-back"]'),
                // 1.6 the flow view: nodes and ribbons of the Sankey svg
                sankeyNodes: mini.querySelectorAll('svg[data-pnl="sankey"] [data-pnl="sk-node"]').length,
                sankeyBands: mini.querySelectorAll('svg[data-pnl="sankey"] [data-sk-band]').length,
                bars: mini.querySelectorAll('polygon[data-pnl^="bar-tri-"]').length,
                bg: getComputedStyle(mini.querySelector(".pnl-root")).backgroundColor,
                toolbar: mini.querySelectorAll("button").length,
                banner: !!mini.querySelector('[data-pnl="demo-banner"]'),
                size: [mini.getBoundingClientRect().width, mini.getBoundingClientRect().height],
                scaled: inner.style.transform,
                pointer: getComputedStyle(mini).pointerEvents,
                ms: Math.round(performance.now() - t0),
            });
        }
        out.cards = cards;
        out.persists = T.t1.persists.length;
        // ‹ ›: step back, the arrow keys, ends locked
        T.click("t1", "tour-prev"); await T.ready("t1");
        out.afterPrev = T.q("t1", '[data-pnl="hub-tour"]').getAttribute("data-tour-card");
        T.key("t1", "tour-prev", "ArrowLeft"); await T.ready("t1");
        out.afterLeft = T.q("t1", '[data-pnl="hub-tour"]').getAttribute("data-tour-card");
        T.key("t1", "tour-prev", "ArrowRight"); T.key("t1", "tour-prev", "ArrowRight"); await T.ready("t1");
        out.afterRight = T.q("t1", '[data-pnl="hub-tour"]').getAttribute("data-tour-card");
        T.click("t1", "tour-dot-8"); await T.ready("t1");
        out.last = { n: T.q("t1", '[data-pnl="hub-tour"]').getAttribute("data-tour-card"),
            nextLocked: T.q("t1", '[data-pnl="tour-next"]').getAttribute("aria-disabled") === "true" };
        T.click("t1", "tour-next"); await T.ready("t1");
        out.stays8 = T.q("t1", '[data-pnl="hub-tour"]').getAttribute("data-tour-card");
        out.activeDot = T.q("t1", '[data-pnl="tour-dot-8"]').getAttribute("aria-current");
        out.raw = T.raw("t1");
        T.click("t1", "hub-back");
        out.backHome = T.page("t1");
        out.focusTile = document.activeElement && document.activeElement.getAttribute("data-pnl");
        out.persistsEnd = T.t1.persists.length;
        return out;
    });
    check("T the tour tile opens the tour at card 1 of 8 with eight dots", T1.page === "tour" && T1.card1 === "1" && T1.count === "1 / 8" && T1.dots === 8,
        `${T1.page} ${T1.card1} ${T1.count} ${T1.dots}`);
    check("T the first card has no ‹, the next button is live", T1.prevLocked && !T1.nextLocked);
    check("T after opening a page the focus sits on ← Zurück (keyboard flow)", T1.focusBack === "hub-back", T1.focusBack);
    const c = T1.cards;
    check("T eight cards, titled and described, in order", c.length === 8 && c.every((x, i) => x.n === String(i + 1) && x.title.length > 3 && x.text.length > 40),
        c.map(x => x.n + ":" + x.title).join(" | "));
    check("T card 1 mini = a real statement table (rows, no toolbar, no demo banner)", c[0].hdr > 0 && c[0].svgs > 10 && c[0].toolbar === 0 && !c[0].banner, JSON.stringify(c[0]));
    check("T card 2 mini = the mega table of a template (T04B)", c[1].megaHead);
    check("T card 3 mini = the value driver tree (cards)", c[2].treeCards > 3, String(c[2].treeCards));
    check("T card 4 mini = bars with overlap + triangle marks", c[3].bars > 5, String(c[3].bars));
    check("T card 5 mini = the row waterfall (rows, no mega table)", c[4].hdr > 0 && c[4].svgs > 10 && !c[4].megaHead);
    check("T card 6 mini = the tile view (back-to-tree button of the real tile page)", c[5].zoomBack);
    check("T card 7 mini = dark", c[6].bg === "rgb(30, 30, 30)", c[6].bg);
    check("T card 8 mini = the Sankey flow (1.6: nodes and ribbons, no toolbar)",
        c[7].sankeyNodes > 15 && c[7].sankeyBands > 15 && c[7].toolbar === 0 && /Sankey/.test(c[7].title),
        JSON.stringify([c[7].sankeyNodes, c[7].sankeyBands, c[7].toolbar, c[7].title]));
    check("T every mini is scaled down, non-interactive and the size of its frame", c.every(x => /scale\(/.test(x.scaled) && x.pointer === "none"
        && x.size[0] > 200 && x.size[1] > 120), JSON.stringify(c.map(x => x.size)));
    check("T ‹ steps back, ← → leaf through the cards, the last card locks ›", T1.afterPrev === "7" && T1.afterLeft === "6" && T1.afterRight === "8"
        && T1.last.n === "8" && T1.last.nextLocked && T1.stays8 === "8", JSON.stringify([T1.afterPrev, T1.afterLeft, T1.afterRight, T1.last, T1.stays8]));
    check("T the current dot is announced (aria-current)", T1.activeDot === "true");
    check("T no raw resource key on the tour pages", !T1.raw);
    check("T ← Zurück returns to the home page and the focus goes back to the tile", T1.backHome === "hub" && T1.focusTile === "hub-tile-tour", T1.focusTile);
    check("T the whole tour persists nothing", T1.persists === 0 && T1.persistsEnd === 0);

    // ================================================================== G · the template gallery
    const G = await ev(async () => {
        const T = window.__T; const out = {};
        const st = T.mk("g1", T.empty, {}, { viewMode: 1 });
        T.click("g1", "hub-tile-templates");
        out.ready = await T.ready("g1");
        out.page = T.page("g1");
        out.tiles = T.qa("g1", '[data-pnl^="tpl-"][data-active]').map(b => b.getAttribute("data-pnl").slice(4));
        // 1.8 a tree mini (ROI tree 11A) draws its cards as rects in one svg
        out.minis = T.qa("g1", '[data-pnl="hub-mini"]').map(m => m.querySelectorAll("svg").length + m.querySelectorAll("[data-pnl-row]").length
            + (m.querySelectorAll("svg").length === 1 ? m.querySelectorAll("svg rect").length : 0));
        out.mega = T.qa("g1", '[data-pnl="hub-mini"]').filter(m => m.querySelector('svg[data-pnl="mega-head"]')).length;
        // 1.8.1 the ROI tree tile previews a DuPont tree on the sheet's numbers
        const roiTile = T.q("g1", '[data-pnl="tpl-11A"]');
        out.roiMini = roiTile ? [...roiTile.querySelectorAll('[data-pnl="hub-mini"] svg text')].map(t => t.textContent) : [];
        out.noteNoFields = (T.q("g1", '[data-pnl="hub-tpl-note"]') || {}).textContent;
        out.activeDefault = T.qa("g1", '[data-pnl^="tpl-"][data-active="1"]').map(b => b.getAttribute("data-pnl"));
        out.persists0 = st.persists.length;
        out.raw = T.raw("g1");
        // pick T03A: ONE persist, the same write as the toolbar dropdown
        T.click("g1", "tpl-T03A");
        out.persistN = st.persists.length;
        const m = st.persists[0] && st.persists[0].merge;
        out.objs = m ? m.map(x => x.objectName) : [];
        const cols = m && m[0].properties;
        out.cols = cols ? { template: cols.template, applied: cols.templateApplied, showPY: cols.showPY, showPL: cols.showPL, showMinuend: cols.showMinuend,
            dPyAbs: cols.dPyAbs, dPlPct: cols.dPlPct, blockKind: cols.blockKind, reportMonth: cols.reportMonth } : null;
        out.nums = m && m[1] ? m[1].properties : null;
        out.savedNote = (T.q("g1", '[data-pnl="hub-tpl-note"]') || {}).textContent;
        out.activeNow = T.qa("g1", '[data-pnl^="tpl-"][data-active="1"]').map(b => b.getAttribute("data-pnl"));
        out.focus = document.activeElement && document.activeElement.getAttribute("data-pnl");
        // a stale update before the echo keeps the pick (echo guard), the echo confirms it
        st.update({});
        out.afterStale = T.qa("g1", '[data-pnl^="tpl-"][data-active="1"]').map(b => b.getAttribute("data-pnl"));
        await T.ready("g1");
        st.flush();
        await T.ready("g1");
        out.afterEcho = T.qa("g1", '[data-pnl^="tpl-"][data-active="1"]').map(b => b.getAttribute("data-pnl"));
        out.persistAfterEcho = st.persists.length;
        // the same template again writes again (re-apply) — also after a switch was changed by hand
        st.objects.columns = { ...st.objects.columns, dPyAbs: false };
        st.update(); st.flush(); await T.ready("g1");
        T.click("g1", "tpl-T03A");
        out.reapply = st.persists.length;
        out.reapplyDPy = st.persists[st.persists.length - 1].merge[0].properties.dPyAbs;
        // the pane keeps the pick: bind the fields and the statement is the mega table
        st.flush();
        const keep = JSON.parse(JSON.stringify(st.objects));
        T.mk("g2", T.statement, { ...keep, hierarchy: { defaultLevel: 1 } }, { viewMode: 1 });
        out.boundMega = !!T.q("g2", 'svg[data-pnl="mega-head"]') && !T.q("g2", '[data-pnl="hub"]');
        out.boundPersist = T.g2.persists.length;
        // "off": the classic table tile
        T.click("g1", "tpl-off");
        const off = st.persists[st.persists.length - 1].merge;
        out.off = { tpl: off[0].properties.template, applied: off[0].properties.templateApplied, nums: off.length,
            rm: "reportMonth" in off[0].properties };
        // 1.8 (B07) the ROI tree tile: card settings in columns, the view in the ui state, no template written
        const n0 = st.persists.length;
        T.click("g1", "tpl-11A");
        const roiW = st.persists.slice(n0).map(x => x.merge.map(o => [o.objectName, o.properties]));
        const colsW = roiW.flat().find(([o, p]) => o === "columns" && p.treeCard != null);
        const uiW = roiW.flat().find(([o, p]) => o === "state" && p.uiState != null);
        out.roi = { cols: colsW ? colsW[1] : null, view: uiW ? JSON.parse(uiW[1].uiState).view : null,
            tpl: roiW.flat().some(([o, p]) => o === "columns" && p.template != null) };
        return out;
    });
    check("G the template tile opens the gallery: 24 tiles (22 templates, the ROI tree 11A and the classic table), grouped by purpose, all minis drawn",
        G.ready && G.page === "templates" && G.tiles.length === 24
        && G.tiles.join() === "T01A,T01B,T01C,T02A,T02B,T02C,T02D,T01D,T02E,T02F,T03B,T04D,T04E,T03A,T04A,T04B,T04C,T05A,T05B,12A,12G,12H,11A,off", G.tiles.join(","));
    check("G every tile carries a mini rendering", G.minis.length === 24 && G.minis.every(n => n > 3), JSON.stringify(G.minis));
    check("G 22 of the minis are mega tables (the classic table is the 23rd)", G.mega === 22, String(G.mega));
    check("G 1.8.1 the ROI tree tile previews the DuPont tree (return on investment, one card net sales, capital turnover 1.3)",
        G.roiMini.some(t => t.startsWith("Return on investment")) && G.roiMini.filter(t => /^Net sales(Net sales)?$/.test(t)).length === 1
        && G.roiMini.includes("1.3"),
        G.roiMini.filter(t => /[A-Za-z]/.test(t)).slice(0, 12).join(" | "));
    {
        const el = await page.$('#g1 [data-pnl="tpl-11A"]');
        if (el) { await el.screenshot({ path: `${__dirname}/hub-tpl-11A.png` }); }
    }
    // 1.9 a forecast tile writes the report month of its minuend (the last AC&FC month);
    // picked after the screenshot above, so the gallery image stays as before
    G.fcRm = await ev(async () => {
        const T = window.__T;
        T.click("g1", "tpl-T01D");
        const p = T.g1.persists[T.g1.persists.length - 1].merge[0].properties;
        return { tpl: p.template, rm: p.reportMonth, min: p.minuend };
    });
    check("G 1.8 the ROI tree tile writes the card settings and the tree view, no template (1.10: plus treeFill)",
        G.roi && JSON.stringify(G.roi.cols) === JSON.stringify({ treeCard: "months", treeStatus: false, treeLevel: 0, treeAllLabels: true, treeFill: true }) && G.roi.view === "tree" && !G.roi.tpl,
        JSON.stringify(G.roi));
    check("G without fields: the note says the choice is saved and applies on binding", /^No fields bound yet/.test(G.noteNoFields || ""), G.noteNoFields);
    check("G the classic table is the active tile before any pick, nothing persisted by browsing",
        G.activeDefault.join() === "tpl-off" && G.persists0 === 0);
    check("G no raw resource key in the gallery", !G.raw);
    check("G a click = ONE persist: columns (template + templateApplied + every switch) and numbers", G.persistN === 1 && G.objs.join() === "columns,numbers"
        && G.cols && G.cols.template === "T03A" && G.cols.applied === "T03A" && G.cols.showPY === true && G.cols.showPL === true && G.cols.showMinuend === true
        && G.cols.dPyAbs === true && G.cols.dPlPct === true && G.cols.blockKind === "ytd", JSON.stringify(G.cols) + JSON.stringify(G.objs));
    check("G the number format travels with the template (T03A: 1 / 1 decimals, 1.5)", G.nums && G.nums.decimals === 1 && G.nums.pctDecimals === 1, JSON.stringify(G.nums));
    check("G without fields the pick is shown as saved, the tile active, the focus stays on the tile",
        /^Saved: T03A/.test(G.savedNote || "") && G.activeNow.join() === "tpl-T03A" && G.focus === "tpl-T03A", `${G.savedNote} | ${G.activeNow} | ${G.focus}`);
    check("G echo guard: a stale update keeps the pick, the echo confirms it, no second write",
        G.afterStale.join() === "tpl-T03A" && G.afterEcho.join() === "tpl-T03A" && G.persistAfterEcho === 1, `${G.afterStale} ${G.afterEcho} ${G.persistAfterEcho}`);
    check("G re-apply: the same template again writes again and restores a switch changed by hand", G.reapply === 2 && G.reapplyDPy === true, `${G.reapply} ${G.reapplyDPy}`);
    check("G the stored pick applies when fields are bound (mega table, no write)", G.boundMega && G.boundPersist === 0);
    check("G the classic-table tile writes template off", G.off.tpl === "off" && G.off.applied === "off" && G.off.nums === 1, JSON.stringify(G.off));
    check("G 1.9 report month: T03A writes ac, the forecast tile T01D minuend, the classic table leaves it alone",
        G.cols && G.cols.reportMonth === "ac" && G.fcRm.tpl === "T01D" && G.fcRm.rm === "minuend" && G.fcRm.min === "fc" && G.off.rm === false,
        JSON.stringify([G.cols && G.cols.reportMonth, G.fcRm, G.off.rm]));

    // ================================================================== N · navigation, keyboard
    const N = await ev(async () => {
        const T = window.__T; const out = {};
        const st = T.mk("n1", T.empty, {}, { viewMode: 1 });
        // demo as a sub page
        T.click("n1", "hub-tile-demo");
        out.demoBanner = !!T.q("n1", '[data-pnl="demo-banner"]');
        out.demoBack = !!T.q("n1", '[data-pnl="hub-back"]');
        out.demoNoSwitch = !T.q("n1", '[data-pnl="es-switches"]');
        out.demoRows = T.qa("n1", '[data-pnl="hdr-row"]').length > 0 && /Net income[\s\S]{0,40}339\.5/.test(T.box("n1").innerText);
        out.demoFocus = document.activeElement && document.activeElement.getAttribute("data-pnl");
        T.click("n1", "hub-back");
        out.backHub = T.page("n1");
        // field guide as a sub page
        T.click("n1", "hub-tile-fields");
        out.guide = !!T.q("n1", '[data-pnl="field-guide"]') && !!T.q("n1", '[data-pnl="hub-back"]') && !T.q("n1", '[data-pnl="es-switches"]');
        out.guideTitle = T.q("n1", '[data-pnl="hub-title"]').textContent;
        // Esc steps back
        T.key("n1", "hub", "Escape");
        out.escBack = T.page("n1");
        // digit keys on the home page
        T.key("n1", "hub", "2"); out.key2 = T.page("n1");
        T.key("n1", "hub", "Escape");
        T.key("n1", "hub", "3"); out.key3 = !!T.q("n1", '[data-pnl="demo-banner"]');
        T.click("n1", "hub-back");
        T.key("n1", "hub", "1"); out.key1 = T.page("n1");
        T.click("n1", "hub-back");
        T.key("n1", "hub", "4"); out.key4 = !!T.q("n1", '[data-pnl="field-guide"]');
        // the mode switch of the 1.2 demo never appears and nothing was persisted
        out.persists = st.persists.length;
        out.stillHub = String(st.objects.emptyState && st.objects.emptyState.mode || "hub");
        // a resize / unrelated update keeps the page and does not redraw it
        T.click("n1", "hub-back");
        const el = T.q("n1", '[data-pnl="hub"]');
        st.update(); st.update();
        out.sameNode = T.q("n1", '[data-pnl="hub"]') === el;
        // the demo explored inside the hub persists nothing either
        T.click("n1", "hub-tile-demo");
        [...T.box("n1").querySelectorAll("button")].find(b => b.textContent === "Tree").click();
        out.demoTree = T.box("n1").querySelectorAll("svg g rect[rx='4']").length > 3;
        out.persistsDemo = st.persists.length;
        T.click("n1", "hub-back");
        out.homeAgain = T.page("n1");
        // data arrives while a sub page shows: the statement takes over, the hub starts at home next time
        T.click("n1", "hub-tile-tour");
        st.v.update({ dataViews: [dv({ hierarchy: { defaultLevel: 1 } })], viewport: { width: 1300, height: 760 }, type: 2, viewMode: 1 });
        out.dataWins = !T.q("n1", '[data-pnl="hub"]') && T.qa("n1", "[data-pnl-row]").length > 5;
        st.v.update({ dataViews: [T.empty({})], viewport: { width: 1300, height: 760 }, type: 2, viewMode: 1 });
        out.homeAfterData = T.page("n1");
        return out;
    });
    check("N demo = a sub page: the 1.0 demo unchanged, ← Zurück instead of the 1.2 switch, focus on the back button",
        N.demoBanner && N.demoBack && N.demoNoSwitch && N.demoRows && N.demoFocus === "hub-back", JSON.stringify([N.demoBanner, N.demoBack, N.demoNoSwitch, N.demoRows, N.demoFocus]));
    check("N ← Zurück from the demo returns to the hub home", N.backHub === "hub");
    check("N field guide = a sub page with ← Zurück, no 1.2 switch", N.guide && N.guideTitle === "Explain fields", N.guideTitle);
    check("N Esc steps back from a sub page", N.escBack === "hub");
    check("N digit keys 1–4 open the four pages", N.key2 === "templates" && N.key3 && N.key1 === "tour" && N.key4, JSON.stringify([N.key2, N.key3, N.key1, N.key4]));
    check("N navigating the whole hub persists nothing (mode stays the default)", N.persists === 0 && N.stillHub === "hub");
    check("N an update that changes nothing does not redraw the page", N.sameNode);
    check("N exploring the demo inside the hub persists nothing", N.demoTree && N.persistsDemo === 0 && N.homeAgain === "hub");
    check("N real data replaces a hub sub page; without data the hub starts at home again", N.dataWins && N.homeAfterData === "hub");

    // ================================================================== O · overlay with a bound statement
    const O = await ev(async () => {
        const T = window.__T; const out = {};
        const objs = { hierarchy: { defaultLevel: 1 }, state: { uiState: JSON.stringify({ view: "bars" }) } };
        const st = T.mk("o1", T.statement, objs, { viewMode: 1 });
        out.open = !!T.q("o1", '[data-pnl="hub-open"]');
        out.label = T.q("o1", '[data-pnl="hub-open"]').textContent;
        out.inToolbar = !!T.q("o1", '[data-pnl="head"] [data-pnl="hub-open"]');
        // 1.4 the first control of the toolbar (before the template picker), framed in the accent
        const ctl = T.qa("o1", '[data-pnl="head"] button, [data-pnl="head"] select');
        out.first = ctl[0] && ctl[0].getAttribute("data-pnl");
        T.mk("o5", T.statement, { hierarchy: { defaultLevel: 1 } }, { viewMode: 1 });
        const ctl5 = T.qa("o5", '[data-pnl="head"] button, [data-pnl="head"] select');
        out.firstTable = [ctl5[0] && ctl5[0].getAttribute("data-pnl"), ctl5[1] && ctl5[1].getAttribute("data-pnl")];
        const hb = T.q("o5", '[data-pnl="hub-open"]');
        out.framed = getComputedStyle(hb).borderTopColor === getComputedStyle(hb).color && getComputedStyle(hb).fontWeight === "600";
        // readers, exports, hosts without a view mode: no button
        T.mk("o2", T.statement, objs, { viewMode: 0 });
        T.mk("o3", T.statement, objs, { host: { allowInteractions: false }, viewMode: 1 });
        T.mk("o4", T.statement, objs);
        out.noOpen = [!T.q("o2", '[data-pnl="hub-open"]'), !T.q("o3", '[data-pnl="hub-open"]'), !T.q("o4", '[data-pnl="hub-open"]')];
        // open → the layer; the statement below is untouched
        const root = T.q("o1", ".pnl-root");
        root.scrollTop = 40;
        const before = T.rootHash("o1");
        const scrollBefore = root.scrollTop;
        T.click("o1", "hub-open");
        out.overlay = !!T.q("o1", '[data-pnl="hub-overlay"]');
        out.role = T.q("o1", '[data-pnl="hub-overlay"]').getAttribute("role");
        out.tiles = T.qa("o1", '[data-pnl="hub-overlay"] [data-pnl^="hub-tile-"]').length;
        out.closeFocus = document.activeElement && document.activeElement.getAttribute("data-pnl");
        out.covers = (() => { const a = T.q("o1", '[data-pnl="hub-overlay"]').getBoundingClientRect(); const b = T.box("o1").getBoundingClientRect();
            return Math.abs(a.width - b.width) < 2 && Math.abs(a.height - b.height) < 2; })();
        out.underHash = T.rootHash("o1") === before;
        // close with the button: exactly the statement it was
        T.click("o1", "hub-close");
        out.closed = !T.q("o1", '[data-pnl="hub-overlay"]');
        out.sameHash = T.rootHash("o1") === before && root.scrollTop === scrollBefore;
        out.focusBack = document.activeElement && document.activeElement.getAttribute("data-pnl");
        out.persistsOpenClose = st.persists.length;
        // Esc on the home page closes, Esc on a sub page steps back first
        T.click("o1", "hub-open"); T.click("o1", "hub-tile-tour");
        out.tourInOverlay = !!T.q("o1", '[data-pnl="hub-overlay"] [data-pnl="hub-tour"]');
        T.key("o1", "hub", "Escape"); out.escStep = !!T.q("o1", '[data-pnl="hub-overlay"]') && T.page("o1") === "hub";
        T.key("o1", "hub", "Escape"); out.escClose = !T.q("o1", '[data-pnl="hub-overlay"]');
        out.sameHash2 = T.rootHash("o1") === before;
        // field guide and the demo inside the overlay
        T.click("o1", "hub-open"); T.click("o1", "hub-tile-fields");
        out.guide = !!T.q("o1", '[data-pnl="hub-overlay"] [data-pnl="field-guide"]');
        T.click("o1", "hub-back"); T.click("o1", "hub-tile-demo");
        out.demoInOverlay = !!T.q("o1", '[data-pnl="hub-overlay"] [data-pnl="hub-demo"] [data-pnl="hdr-row"]');
        out.demoBanner = !!T.q("o1", '[data-pnl="hub-overlay"] [data-pnl="demo-banner"]');
        T.click("o1", "hub-close");
        // the gallery: a click closes the overlay on the result and brings the table view along
        T.click("o1", "hub-open"); T.click("o1", "hub-tile-templates");
        await T.ready("o1");
        out.noNoteWithData = !T.q("o1", '[data-pnl="hub-tpl-note"]');
        st.persists.length = 0;
        T.click("o1", "tpl-T04B");
        const p = st.persists.map(x => x.merge.map(m => m.objectName).join("+"));
        out.pickPersists = p;
        const ui = st.persists.find(x => x.merge[0].objectName === "state");
        out.uiView = ui ? JSON.parse(ui.merge[0].properties.uiState).view : null;
        out.closedByPick = !T.q("o1", '[data-pnl="hub-overlay"]');
        st.flush();
        out.megaNow = !!T.q("o1", 'svg[data-pnl="mega-head"]');
        out.toolbarTemplate = T.q("o1", '[data-pnl="tb-template"]').value;
        out.focusAfterPick = document.activeElement && document.activeElement.getAttribute("data-pnl");
        // reader flip while the overlay is open: the layer goes away
        T.click("o1", "hub-open");
        st.v.update({ dataViews: [dv(st.objects)], viewport: { width: 1300, height: 760 }, type: 2, viewMode: 0 });
        out.readerFlip = !T.q("o1", '[data-pnl="hub-overlay"]') && !T.q("o1", '[data-pnl="hub-open"]');
        return out;
    });
    check("O the toolbar carries \"☰ Start\" in edit mode", O.open && O.label === "☰ Start" && O.inToolbar, O.label);
    check("O 1.4: \"☰ Start\" is the first control of the toolbar (before the template picker), accent frame + bold",
        O.first === "hub-open" && O.firstTable[0] === "hub-open" && O.firstTable[1] === "tb-template" && O.framed, JSON.stringify([O.first, O.firstTable, O.framed]));
    check("O readers, exports and hosts without a view mode get no Start button", O.noOpen.every(Boolean), JSON.stringify(O.noOpen));
    check("O the hub opens as a dialog layer over the whole visual, the statement below untouched, the close button focused",
        O.overlay && O.role === "dialog" && O.tiles === 4 && O.covers && O.underHash && O.closeFocus === "hub-close", JSON.stringify([O.overlay, O.role, O.tiles, O.covers, O.underHash, O.closeFocus]));
    check("O closing restores the statement byte for byte (DOM + scroll position) and the focus returns to \"☰ Start\"",
        O.closed && O.sameHash && O.focusBack === "hub-open", JSON.stringify([O.closed, O.sameHash, O.focusBack]));
    check("O opening and closing persists nothing", O.persistsOpenClose === 0);
    check("O Esc: sub page → home → closed, the statement unchanged", O.tourInOverlay && O.escStep && O.escClose && O.sameHash2);
    check("O the field guide and the demo work inside the overlay", O.guide && O.demoInOverlay && O.demoBanner);
    check("O the gallery with fields: no \"no fields\" note", O.noNoteWithData);
    check("O a gallery click closes the overlay and writes the template + the table view (the click came from Bars)",
        O.closedByPick && O.pickPersists.includes("columns+numbers") && O.uiView === "table", JSON.stringify(O.pickPersists) + " " + O.uiView);
    check("O … and the result is on screen: mega table, toolbar dropdown on T04B", O.megaNow && O.toolbarTemplate === "T04B", String(O.toolbarTemplate));
    check("O a host that flips to reading view takes the layer and the button away", O.readerFlip);

    // ================================================================== R · ↺ back to the template
    const R = await ev(async () => {
        const T = window.__T; const out = {};
        const full = { hierarchy: { defaultLevel: 0 }, columns: { template: "T03A", templateApplied: "T03A", showPY: true, showPL: true, showMinuend: true,
            dPyAbs: true, dPyPct: true, dPlAbs: true, dPlPct: true } };
        const mk = (id, objs, opts) => T.mk(id, (o) => dvRows(MEGA_DEMO.statement("T03"), o), objs, { viewMode: 1, ...(opts || {}) });
        // the switches match the template: no button
        mk("r1", full);
        out.matchNoBtn = !T.q("r1", '[data-pnl="tb-template-reset"]');
        // 1.8.4 the preset now carries roundedZero = plain: a report applied before 1.8.4 (nothing stored,
        // default "signed") or with "signed" set by hand is no deviation, no ↺
        mk("r1b", { ...full, numbers: { roundedZero: "signed" } });
        out.rzNoBtn = !T.q("r1b", '[data-pnl="tb-template-reset"]');
        out.pickerThere = !!T.q("r1", '[data-pnl="tb-template"]');
        // one switch off: the button
        const dev = JSON.parse(JSON.stringify(full)); dev.columns.dPlAbs = false;
        const st = mk("r2", dev);
        out.btn = !!T.q("r2", '[data-pnl="tb-template-reset"]');
        out.label = T.q("r2", '[data-pnl="tb-template-reset"]').textContent;
        out.tip = T.q("r2", '[data-pnl="tb-template-reset"]').title;
        out.inGroup = !!T.q("r2", '[data-pnl="tb-template-group"] [data-pnl="tb-template-reset"]');
        out.before = T.qa("r2", 'svg[data-pnl="mega-head"] text').map(t => t.textContent).join("|");
        st.persists.length = 0;
        T.click("r2", "tb-template-reset");
        out.persistN = st.persists.length;
        const m = st.persists[0] && st.persists[0].merge;
        out.write = m ? { objs: m.map(x => x.objectName), tpl: m[0].properties.template, applied: m[0].properties.templateApplied, dPlAbs: m[0].properties.dPlAbs,
            rz: (m.find(x => x.objectName === "numbers") || { properties: {} }).properties.roundedZero } : null;
        out.afterClick = !T.q("r2", '[data-pnl="tb-template-reset"]');
        st.update(JSON.parse(JSON.stringify(dev)));     // a stale update keeps the restored switches (echo guard)
        out.afterStale = !T.q("r2", '[data-pnl="tb-template-reset"]');
        st.flush();
        out.afterEcho = !T.q("r2", '[data-pnl="tb-template-reset"]') && st.persists.length === 1;
        out.after = T.qa("r2", 'svg[data-pnl="mega-head"] text').map(t => t.textContent).join("|");
        // the dropdown re-picking the same value (a change event) applies it again as well
        const st3 = mk("r3", dev);
        st3.persists.length = 0;
        const sel = T.q("r3", '[data-pnl="tb-template"]');
        sel.value = "T03A"; sel.dispatchEvent(new Event("change", { bubbles: true }));
        out.dropdownReapply = st3.persists.length === 1 && st3.persists[0].merge[0].properties.dPlAbs === true;
        // reader / export / other views / template off / no template: no button
        mk("r4", dev, { viewMode: 0 });
        mk("r5", dev, { host: { allowInteractions: false }, viewMode: 1 });
        mk("r6", { ...dev, state: { uiState: JSON.stringify({ view: "bars" }) } });
        const off = JSON.parse(JSON.stringify(dev)); off.columns.template = "off"; off.columns.templateApplied = "off";
        mk("r7", off);
        mk("r8", { hierarchy: { defaultLevel: 0 }, columns: { showPY: true, showMinuend: true } });
        out.noBtn = ["r4", "r5", "r6", "r7", "r8"].map(id => !T.q(id, '[data-pnl="tb-template-reset"]'));
        // a toolbar switch of the picker group: "Template" off → no picker, no button
        mk("r9", { ...dev, toolbar: { showTemplate: false } });
        out.pickerOff = !T.q("r9", '[data-pnl="tb-template-reset"]') && !T.q("r9", '[data-pnl="tb-template"]');
        // 1.8: a switch that only 1.8 templates write counts only when the report stores it
        const t01b = { hierarchy: { defaultLevel: 0 }, columns: { template: "T01B", templateApplied: "T01B", showPY: true, showPL: true,
            showMinuend: true, dPyAbs: true, dPyPct: true, dPlAbs: true, dPlPct: true, secondBlock: true, thresholds: true } };
        const mkR = (id, objs) => T.mk(id, (o) => dvRows(MEGA_DEMO.regions({ multiRoot: true }), o), objs, { viewMode: 1 });
        mkR("r10", t01b);
        out.old17 = !T.q("r10", '[data-pnl="tb-template-reset"]') && !T.qa("r10", 'rect[data-pnl-row="__TOTAL__"]').length;
        const sR11 = mkR("r11", { ...t01b, columns: { ...t01b.columns, structureTotal: false } });
        out.storedOff = !!T.q("r11", '[data-pnl="tb-template-reset"]');
        sR11.persists.length = 0;
        T.click("r11", "tb-template-reset");
        const m11 = sR11.persists[0] && sR11.persists[0].merge[0].properties;
        out.resetWrites = !!m11 && m11.structureTotal === true && m11.keepBlockOrder === false;
        out.resetTotal = T.qa("r11", 'rect[data-pnl-row="__TOTAL__"]').length > 0;
        // 12G: the headline switch is part of the template state
        const g = { hierarchy: { defaultLevel: 0 }, columns: { template: "12G", templateApplied: "12G" } };
        mk("r10", g);
        out.headlineDev = !!T.q("r10", '[data-pnl="tb-template-reset"]');
        // the overlay's gallery re-applies the active template (restores the deviating switch)
        const st11 = mk("r11", dev);
        T.click("r11", "hub-open"); T.click("r11", "hub-tile-templates"); await T.ready("r11");
        st11.persists.length = 0;
        T.click("r11", "tpl-T03A");
        out.galleryReapply = st11.persists.length === 1 && st11.persists[0].merge[0].properties.dPlAbs === true && !T.q("r11", '[data-pnl="hub-overlay"]');
        return out;
    });
    check("R switches equal to the template: no ↺ button (the picker is there)", R.matchNoBtn && R.pickerThere);
    check("R 1.8.4 roundedZero in the preset is no deviation: applied before 1.8.4 (not stored) or \"signed\" by hand, no ↺",
        R.matchNoBtn && R.rzNoBtn);
    check("R 1.8.4 ↺ writes numbers.roundedZero = plain with the decimals", R.write && R.write.rz === "plain", JSON.stringify(R.write));
    check("R a deviating switch shows \"↺ Zum Template zurück\" with a tooltip naming the template, next to the dropdown",
        R.btn && /Back to template/.test(R.label) && /T03A/.test(R.tip) && R.inGroup, R.label + " | " + R.tip);
    check("R one click = ONE persist: template + templateApplied + every switch (dPlAbs back on) + numbers",
        R.persistN === 1 && R.write && R.write.objs.join() === "columns,numbers" && R.write.tpl === "T03A" && R.write.applied === "T03A" && R.write.dPlAbs === true, JSON.stringify(R.write));
    check("R the table follows at once; a stale update keeps it; no second write after the echo; the button is gone",
        R.afterClick && R.afterStale && R.afterEcho && R.before !== R.after);
    check("R re-picking the same value in the dropdown (change event) applies the template again", R.dropdownReapply);
    check("R no ↺ for readers, exports, the bars view, template off, no template", R.noBtn.every(Boolean), JSON.stringify(R.noBtn));
    check("R the toolbar switch \"template picker\" off removes the picker and the button", R.pickerOff);
    check("R 12G: the title headline is part of the template state (off by default → deviation)", R.headlineDev);
    check("R the gallery click on the ACTIVE template restores its state (re-apply) and closes the overlay", R.galleryReapply);
    check("R 1.8 a T01B applied with 1.7 (structureTotal not stored): no ↺, no total row", R.old17);
    check("R 1.8 structureTotal stored as false: ↺ is offered", R.storedOff);
    check("R 1.8 ↺ writes the 1.8 template (structureTotal on, keepBlockOrder off for T01B) and the total row appears", R.resetWrites && R.resetTotal, JSON.stringify([R.resetWrites, R.resetTotal]));

    // ================================================================== L · languages, dark, palette
    const L = await ev(async () => {
        const T = window.__T; const out = {};
        for (const loc of ["en-US", "de-DE", "es-ES", "ja-JP"]) {
            const id = "l" + loc.slice(0, 2);
            T.mk(id, T.empty, {}, { viewMode: 1, locale: loc });
            const home = T.box(id).textContent;
            T.click(id, "hub-tile-tour"); await T.ready(id);
            const tour = T.q(id, '[data-pnl="tour-text"]').textContent;
            const dots = T.q(id, '[data-pnl="tour-dot-2"]').getAttribute("aria-label");
            T.click(id, "hub-back"); T.click(id, "hub-tile-templates"); await T.ready(id);
            const gal = T.box(id).textContent;
            out[loc] = { home, tour, dots, gal, raw: T.raw(id), tiles: T.qa(id, '[data-pnl^="tpl-"][data-active]').length };
        }
        // dark hub: dark paper + dark minis
        T.mk("ld", T.empty, { style: { appearance: "dark" } }, { viewMode: 1 });
        T.click("ld", "hub-tile-templates"); await T.ready("ld");
        out.darkBg = getComputedStyle(T.q("ld", ".pnl-root")).backgroundColor;
        out.darkMini = getComputedStyle(T.q("ld", '[data-pnl="hub-mini"] .pnl-root')).backgroundColor;
        // light hub with a dark mini (tour card 7): the hub chrome stays light, hover handlers use the light palette
        T.mk("ll", T.empty, {}, { viewMode: 1 });
        T.click("ll", "hub-tile-tour"); T.click("ll", "tour-dot-7"); await T.ready("ll");
        out.lightBg = getComputedStyle(T.q("ll", ".pnl-root")).backgroundColor;
        out.darkCardMini = getComputedStyle(T.q("ll", '[data-pnl="hub-mini"] .pnl-root')).backgroundColor;
        const prev = T.q("ll", '[data-pnl="tour-prev"]');
        prev.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
        out.hover = prev.style.background;
        prev.dispatchEvent(new MouseEvent("mouseleave", { bubbles: true }));
        out.rest = prev.style.background;
        // a host in high contrast keeps the hub readable (no throw, tiles there)
        T.mk("lh", T.empty, {}, { viewMode: 1, host: { palette: { isHighContrast: true, foreground: { value: "#FFFF00" }, background: { value: "#000000" }, foregroundSelected: { value: "#00FFFF" } } } });
        out.hcTiles = T.qa("lh", '[data-pnl^="hub-tile-"]').length;
        // a narrow visual: one column of tiles, no horizontal scroll
        T.mk("ln", T.empty, {}, { viewMode: 1, w: 420, h: 700 });
        out.narrowTiles = T.qa("ln", '[data-pnl^="hub-tile-"]').length;
        const nr = T.q("ln", ".pnl-root");
        out.narrowScroll = nr.scrollWidth > nr.clientWidth;
        T.click("ln", "hub-tile-templates"); await T.ready("ln");
        out.narrowGalleryScroll = nr.scrollWidth > nr.clientWidth;
        out.narrowGalleryCols = new Set(T.qa("ln", '[data-pnl^="tpl-"][data-active]').map(b => Math.round(b.getBoundingClientRect().left))).size;
        T.click("ln", "hub-back"); T.click("ln", "hub-tile-tour"); await T.ready("ln");
        out.narrowTourScroll = nr.scrollWidth > nr.clientWidth;
        return out;
    });
    check("L four languages: home, tour card and gallery are localized, no raw key, 24 tiles",
        ["en-US", "de-DE", "es-ES", "ja-JP"].every(l => !L[l].raw && L[l].tiles === 24 && L[l].home.length > 80 && L[l].tour.length > 40));
    check("L German and Japanese differ from English", L["de-DE"].tour !== L["en-US"].tour && L["ja-JP"].tour !== L["en-US"].tour
        && L["es-ES"].tour !== L["en-US"].tour && L["de-DE"].home !== L["en-US"].home);
    check("L Japanese texts are Japanese, Spanish ones Spanish", /[぀-ヿ一-鿿]/.test(L["ja-JP"].tour) && /[ñáéíóú]/i.test(L["es-ES"].tour + L["es-ES"].home));
    check("L the dot labels are localized", L["de-DE"].dots === "Karte 2" && L["en-US"].dots === "Card 2" && L["es-ES"].dots === "Tarjeta 2" && L["ja-JP"].dots === "カード2",
        [L["de-DE"].dots, L["en-US"].dots, L["es-ES"].dots, L["ja-JP"].dots].join(","));
    check("L dark hub: dark paper, dark mini previews", L.darkBg === "rgb(30, 30, 30)" && L.darkMini === "rgb(30, 30, 30)", L.darkBg + " " + L.darkMini);
    check("L a light hub with a dark mini stays light; hover uses the light palette (the mini re-armed the shared palette)",
        L.lightBg === "rgb(255, 255, 255)" && L.darkCardMini === "rgb(30, 30, 30)" && L.hover === "rgb(244, 243, 240)" && L.rest === "rgb(255, 255, 255)",
        [L.lightBg, L.darkCardMini, L.hover, L.rest].join(" | "));
    check("L high contrast host: the hub renders", L.hcTiles === 4);
    check("L narrow visual (420 px): four tiles, no horizontal scroll on home, gallery or tour, a single column of gallery tiles",
        L.narrowTiles === 4 && !L.narrowScroll && !L.narrowGalleryScroll && !L.narrowTourScroll && L.narrowGalleryCols === 1,
        JSON.stringify([L.narrowScroll, L.narrowGalleryScroll, L.narrowTourScroll, L.narrowGalleryCols]));

    // ================================================================== 1.4 · Q gallery tiles by purpose
    const Q = await ev(async () => {
        const T = window.__T; const out = {};
        T.mk("q1", T.empty, { columns: { template: "T04B", templateApplied: "T04B" } }, { viewMode: 1, locale: "de-DE" });
        T.click("q1", "hub-tile-templates"); await T.ready("q1");
        out.groups = T.qa("q1", '[data-pnl^="tpl-group-"]').filter(s => s.tagName === "SECTION").map(s => [s.getAttribute("data-pnl").slice(10),
            s.querySelector('[data-pnl="tpl-group-title"]').textContent, s.querySelectorAll("[data-active]").length]);
        const tile = (tpl) => T.q("q1", `[data-pnl="tpl-${tpl}"]`);
        const info = (tpl) => { const b = tile(tpl); return { title: b.querySelector('[data-pnl="tpl-title"]').textContent,
            badge: b.querySelector('[data-pnl="tplcode"]').textContent, use: b.querySelector('[data-pnl="tpl-use"]').textContent,
            active: !!b.querySelector('[data-pnl="tpl-active"]'), border: b.style.borderWidth || getComputedStyle(b).borderTopWidth,
            mini: b.querySelector('[data-pnl="hub-mini"]').getBoundingClientRect().width }; };
        out.t01a = info("T01A"); out.t04b = info("T04B"); out.off = info("off");
        // hover: the tile lifts and takes the accent frame; leaving restores it
        const b = tile("T02A");
        b.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
        out.hover = [b.style.transform, b.style.borderColor];
        b.dispatchEvent(new MouseEvent("mouseleave", { bubbles: true }));
        out.leave = b.style.transform;
        // back on the gallery: the header's ← Zurück, Esc too
        out.back = !!T.q("q1", '[data-pnl="hub-back"]');
        return out;
    });
    check("Q five purpose groups with German heads: structure 7 · forecast 6 · P&L 4 · balance sheet & cash flow 2 (1.7) · report views 5 (1.8: ROI tree)",
        JSON.stringify(Q.groups) === JSON.stringify([["structure", "Struktur-Vergleich", 7], ["forecast", "Forecast", 6], ["statement", "GuV-Statement", 4],
            ["balance", "Bilanz & Cashflow", 2], ["report", "Report-Ansichten", 5]]),
        JSON.stringify(Q.groups));
    check("Q finance title on the tile, the T number as a small badge, a use line",
        Q.t01a.title === "Regionen mit Plan-Abweichung" && Q.t01a.badge === "T01A" && Q.t01a.use.length > 30
        && Q.t04b.title === "GuV mit Δ-Wasserfall" && Q.t04b.badge === "T04B" && Q.off.title === "Klassische GuV-Tabelle" && Q.off.badge === "Klassisch",
        JSON.stringify([Q.t01a, Q.t04b.title, Q.off.title, Q.off.badge]));
    check("Q the active tile is marked (pill + 2 px accent frame), the others are not; previews ≥ 220 px wide",
        Q.t04b.active && !Q.t01a.active && Q.t04b.border === "2px" && Q.t01a.mini >= 220, JSON.stringify([Q.t04b.border, Q.t01a.mini]));
    check("Q hover lifts the tile with the accent frame, leaving restores it", /translateY\(-2px\)/.test(Q.hover[0]) && Q.leave === "", JSON.stringify(Q.hover));

    // ================================================================== 1.4 · P the bottom bar (font size presets + docs)
    const P = await ev(async () => {
        const T = window.__T; const out = {};
        window.__launched = [];
        const st = T.mk("pf", T.empty, {}, { viewMode: 1, locale: "de-DE" });
        const bar = () => T.q("pf", '[data-pnl="hub-footer"]');
        const presets = () => [...bar().querySelectorAll('[data-pnl^="hub-font-"]')].map(b => [b.textContent, b.getAttribute("aria-pressed")]);
        // on every page of the hub, the presets first
        out.pages = {};
        for (const [tile, page] of [[null, "hub"], ["hub-tile-tour", "tour"], ["hub-tile-templates", "templates"], ["hub-tile-fields", "fields"], ["hub-start", "start"]]) {
            if (tile) { T.click("pf", "hub-back"); T.click("pf", tile); await T.ready("pf"); }
            const f = bar();
            const b = f && f.querySelector('[data-pnl="hub-bar"]');
            out.pages[page] = !!b && b.children[0].getAttribute("data-pnl") === "hub-aa" && b.children[1].getAttribute("data-pnl") === "hub-font"
                && getComputedStyle(f).position === "sticky" && !!f.querySelector('[data-pnl="hub-made"]');
        }
        T.click("pf", "hub-back");
        out.order = presets();
        // the bar sits at the lower edge of the visual
        const r = bar().getBoundingClientRect(); const h = T.box("pf").getBoundingClientRect();
        out.atBottom = Math.abs(r.bottom - h.bottom) < 2;
        // a click: ONE persist of style.fontPreset, the hub redraws at the new scale
        const fs0 = parseFloat(getComputedStyle(T.q("pf", '[data-pnl="hub-title"]')).fontSize);
        T.click("pf", "hub-font-fullhd");
        out.persists = st.persists.map(p => p.merge.map(m => m.objectName + ":" + JSON.stringify(m.properties)).join("+"));
        out.afterClick = presets();
        out.fs1 = parseFloat(getComputedStyle(T.q("pf", '[data-pnl="hub-title"]')).fontSize) / fs0;
        out.focus = document.activeElement && document.activeElement.getAttribute("data-pnl");
        // echo guard: a stale update keeps Full HD, the echo confirms, no second write
        st.update({});
        out.stale = presets();
        st.flush();
        out.echo = presets();
        out.persistN = st.persists.length;
        // the active preset again: nothing written
        T.click("pf", "hub-font-fullhd");
        out.again = st.persists.length;
        T.click("pf", "hub-font-uhd");
        out.uhd = presets(); st.flush();
        // docs: edit mode only, IVisualHost.launchUrl with the locale's page
        T.click("pf", "hub-docs");
        out.launched = window.__launched.slice();
        T.mk("pe", T.empty, {}, { viewMode: 1, locale: "en-US" }); T.click("pe", "hub-docs");
        T.mk("pj", T.empty, {}, { viewMode: 1, locale: "ja-JP" }); T.click("pj", "hub-docs");
        out.launchedAll = window.__launched.slice();
        out.docsPersist = st.persists.length;
        T.mk("ph", T.empty, {});      // harness without a view mode: the hub, but no docs button
        out.harness = !!T.q("ph", '[data-pnl="hub-footer"]') && !T.q("ph", '[data-pnl="hub-docs"]');
        // the hub's demo page (no fields) carries the bar under the demo statement
        T.click("pe", "hub-tile-demo");
        out.demoBar = !!T.q("pe", '[data-pnl="hub-footer"] [data-pnl="hub-font-hd"]') && !!T.q("pe", '[data-pnl="demo-banner"]');
        T.click("pe", "hub-font-fullhd");
        out.demoPersist = T.pe.persists.length === 1 && !!T.q("pe", '[data-pnl="demo-banner"]')
            && T.q("pe", '[data-pnl="hub-font-fullhd"]').getAttribute("aria-pressed") === "true";
        // the 1.2 demo of emptyState.mode = demo stays without it
        T.mk("pd", T.empty, { emptyState: { mode: "demo" } }, { viewMode: 1 });
        out.demoModeNoBar = !T.q("pd", '[data-pnl="hub-footer"]');
        // the overlay over a statement: the bar on its pages, a click scales the statement under it as well
        const so = T.mk("po", T.statement, { hierarchy: { defaultLevel: 1 } }, { viewMode: 1 });
        const rowFs = () => parseFloat(getComputedStyle(T.q("po", '[data-pnl="hub-open"]')).fontSize);
        const before = rowFs();
        T.click("po", "hub-open");
        out.ovBar = !!T.q("po", '[data-pnl="hub-overlay"] [data-pnl="hub-footer"]');
        T.click("po", "hub-font-uhd");
        out.ovOpen = !!T.q("po", '[data-pnl="hub-overlay"]');
        so.flush();
        out.ovScaled = rowFs() / before;
        out.ovPersist = so.persists.length;
        return out;
    });
    check("P the bottom bar is on every hub page (home, tour, gallery, fields, get started), sticky, the presets first",
        Object.values(P.pages).every(Boolean) && Object.keys(P.pages).length === 5, JSON.stringify(P.pages));
    check("P order HD · Full HD · UHD, the active one marked (HD by default), at the lower edge",
        JSON.stringify(P.order) === JSON.stringify([["HD", "true"], ["Full HD", "false"], ["UHD", "false"]]) && P.atBottom, JSON.stringify(P.order) + " " + P.atBottom);
    check("P a click = ONE persist of style.fontPreset, the hub redraws ×1.25, the focus stays on the button",
        P.persists.length === 1 && P.persists[0] === 'style:{"fontPreset":"fullhd"}' && Math.abs(P.fs1 - 1.25) < 0.02 && P.focus === "hub-font-fullhd"
        && P.afterClick[1][1] === "true", JSON.stringify([P.persists, P.fs1, P.focus]));
    check("P echo guard: a stale update keeps Full HD, the echo confirms, no second write; the active preset writes nothing",
        P.stale[1][1] === "true" && P.echo[1][1] === "true" && P.persistN === 1 && P.again === 1 && P.uhd[2][1] === "true",
        JSON.stringify([P.stale, P.echo, P.persistN, P.again]));
    check("P \"📖 Doku öffnen\" calls host.launchUrl: German page for de-DE, English for en-US and ja-JP, nothing persisted",
        JSON.stringify(P.launchedAll) === JSON.stringify(["https://datenwgknowledgekitchen.com/pnl-doku.html",
            "https://datenwgknowledgekitchen.com/pnl-doku_en.html", "https://datenwgknowledgekitchen.com/pnl-doku_en.html"]) && P.docsPersist === 2,
        JSON.stringify(P.launchedAll) + " " + P.docsPersist);
    check("P no docs button without a reported edit mode (the bar itself stays)", P.harness);
    check("P the hub's demo page carries the bar; a click persists and keeps the demo; the 1.2 demo mode has no bar",
        P.demoBar && P.demoPersist && P.demoModeNoBar, JSON.stringify([P.demoBar, P.demoPersist, P.demoModeNoBar]));
    check("P overlay: the bar is there, a click keeps the layer open and scales the statement under it (×1.6)",
        P.ovBar && P.ovOpen && Math.abs(P.ovScaled - 1.6) < 0.05 && P.ovPersist === 1, JSON.stringify([P.ovBar, P.ovOpen, P.ovScaled, P.ovPersist]));

    // ================================================================== 1.4.1 · Y the family look (ChartKitchen = P&L)
    const Y = await ev(async () => {
        const T = window.__T; const out = {};
        const cs = (el) => getComputedStyle(el);
        T.mk("y1", T.empty, {}, { viewMode: 1, locale: "de-DE" });
        const bar = T.q("y1", '[data-pnl="hub-bar"]');
        const b = cs(bar);
        out.bar = [b.paddingTop, b.paddingLeft, b.borderTopWidth, b.borderTopColor, Math.round(bar.getBoundingClientRect().height)];
        const pill = (k) => T.q("y1", `[data-pnl="${k}"]`);
        const hd = cs(pill("hub-font-hd")), fh = cs(pill("hub-font-fullhd"));
        out.on = [hd.backgroundColor, hd.color, hd.borderTopLeftRadius, hd.height];
        out.off = [fh.backgroundColor, fh.color, fh.borderTopColor];
        out.gap = Math.round(pill("hub-font-fullhd").getBoundingClientRect().left - pill("hub-font-hd").getBoundingClientRect().right);
        const d = cs(pill("hub-docs"));
        out.docs = [d.backgroundColor, d.borderTopColor, d.borderTopLeftRadius, pill("hub-docs").textContent];
        out.note = T.q("y1", '[data-pnl="hub-hint"]').textContent;
        out.noteShown = T.q("y1", '[data-pnl="hub-hint"]').getAttribute("data-hidden") !== "1";
        const made = T.q("y1", '[data-pnl="hub-made"]');
        out.made = [made.textContent, cs(made).opacity, cs(made).textAlign,
            made.getBoundingClientRect().top >= bar.getBoundingClientRect().bottom - 0.5];
        out.title = [cs(T.q("y1", '[data-pnl="hub-title"]')).fontWeight, !!T.q("y1", '[data-pnl="hub-sub"]')];
        out.tileR = cs(T.q("y1", '[data-pnl="hub-tile-tour"]')).borderTopLeftRadius;
        const t = T.q("y1", '[data-pnl="hub-tile-tour"]');
        t.dispatchEvent(new MouseEvent("mouseenter")); out.lift = t.style.transform; t.dispatchEvent(new MouseEvent("mouseleave"));
        out.hero = [cs(T.q("y1", '[data-pnl="hub-start"]')).backgroundColor, cs(T.q("y1", '[data-pnl="hub-start"]')).borderTopLeftRadius];
        T.click("y1", "hub-tile-templates"); await T.ready("y1");
        const back = cs(T.q("y1", '[data-pnl="hub-back"]'));
        out.back = [back.backgroundColor, back.borderTopColor, back.borderTopLeftRadius];
        const g = cs(T.q("y1", '[data-pnl="tpl-group-title"]'));
        out.eyebrow = [g.textTransform, g.fontSize, g.color];
        // dark: dark teal with dark text
        T.mk("y2", T.empty, { style: { appearance: "dark" } }, { viewMode: 1 });
        const dk = cs(T.q("y2", '[data-pnl="hub-font-hd"]'));
        out.dark = [dk.backgroundColor, dk.color];
        // high contrast: the active pill framed in foregroundSelected
        T.mk("y3", T.empty, {}, { viewMode: 1, host: { palette: { isHighContrast: true, foreground: { value: "#FFFF00" }, background: { value: "#000000" }, foregroundSelected: { value: "#00FFFF" } } } });
        const hc = cs(T.q("y3", '[data-pnl="hub-font-hd"]'));
        out.hc = [hc.borderTopColor, hc.backgroundColor];
        // narrow: only the hint goes, the pills and the docs stay
        T.mk("y4", T.empty, {}, { viewMode: 1, w: 420, h: 700 });
        out.narrow = [T.q("y4", '[data-pnl="hub-hint"]').getAttribute("data-hidden"),
            T.qa("y4", '[data-pnl^="hub-font-"][aria-pressed]').filter(x => x.getBoundingClientRect().width > 20).length, !!T.q("y4", '[data-pnl="hub-docs"]')];
        // the reader landing: the calm card — no button, the author's text wins
        T.mk("y5", T.empty, {}, { viewMode: 0, locale: "de-DE" });
        out.read = [T.q("y5", '[data-pnl="read-title"]').textContent, T.q("y5", '[data-pnl="read-text"]').textContent,
            T.qa("y5", "button").length, !!T.q("y5", '[data-pnl="read-schemata"]'), T.qa("y5", '[data-pnl="read-schemata"] svg').length];
        T.mk("y6", T.empty, { emptyState: { title: "GuV folgt", body: "Daten kommen am 5. Werktag." } }, { viewMode: 0 });
        out.readOwn = [T.q("y6", '[data-pnl="read-title"]').textContent, T.q("y6", '[data-pnl="read-text"]').textContent, T.qa("y6", "button").length];
        T.mk("y7", T.empty, {}, { viewMode: 0, w: 260, h: 150 });
        out.readTiny = [!!T.q("y7", '[data-pnl="read-landing"]'), !T.q("y7", '[data-pnl="read-schemata"]')];
        return out;
    });
    check("Y bar: 8 px · 12 px padding, 1 px rule of 10 % ink, 38 px high (HD)",
        JSON.stringify(Y.bar) === JSON.stringify(["8px", "12px", "1px", "rgba(26, 26, 26, 0.1)", 38]), JSON.stringify(Y.bar));
    check("Y pills: active teal #0E8585 with white text, radius = height / 2; inactive white with ink-soft frame; 6 px apart",
        JSON.stringify(Y.on) === JSON.stringify(["rgb(14, 133, 133)", "rgb(255, 255, 255)", "10.5px", "21px"])
        && JSON.stringify(Y.off) === JSON.stringify(["rgb(255, 255, 255)", "rgb(26, 26, 26)", "rgb(138, 136, 134)"]) && Y.gap === 6,
        JSON.stringify([Y.on, Y.off, Y.gap]));
    check("Y docs: the same pill, outlined in ink, \"📖 Doku öffnen\"",
        JSON.stringify(Y.docs) === JSON.stringify(["rgb(255, 255, 255)", "rgb(26, 26, 26)", "10.5px", "📖 Doku öffnen"]), JSON.stringify(Y.docs));
    check("Y hint localized on one line; \"made by Daten-WG\" centred under the bar at 60 %",
        Y.note === "Schriftgröße — HD für Laptops · Full HD für Monitore · UHD für Beamer & 4K" && Y.noteShown
        && JSON.stringify(Y.made) === JSON.stringify(["made by Daten-WG", "0.6", "center", true]), JSON.stringify([Y.note, Y.made]));
    check("Y title bold + subtitle, tiles 10 px with the -2 px lift, 🚀 teal 10 px, ← Zurück outlined pill, caps eyebrow 11 px ink-soft",
        Y.title[0] === "700" && Y.title[1] && Y.tileR === "10px" && Y.lift === "translateY(-2px)"
        && JSON.stringify(Y.hero) === JSON.stringify(["rgb(14, 133, 133)", "10px"])
        && JSON.stringify(Y.back) === JSON.stringify(["rgb(255, 255, 255)", "rgb(26, 26, 26)", "10.5px"])
        && JSON.stringify(Y.eyebrow) === JSON.stringify(["uppercase", "11px", "rgb(138, 136, 134)"]),
        JSON.stringify([Y.title, Y.tileR, Y.lift, Y.hero, Y.back, Y.eyebrow]));
    check("Y dark: dark teal #3FB3C2 with dark text; high contrast: foregroundSelected frame",
        JSON.stringify(Y.dark) === JSON.stringify(["rgb(63, 179, 194)", "rgb(26, 26, 26)"])
        && JSON.stringify(Y.hc) === JSON.stringify(["rgb(0, 255, 255)", "rgb(0, 0, 0)"]), JSON.stringify([Y.dark, Y.hc]));
    check("Y narrow (420 px): only the hint is hidden — three pills and the docs stay", Y.narrow[0] === "1" && Y.narrow[1] === 3 && Y.narrow[2],
        JSON.stringify(Y.narrow));
    check("Y reader landing: product name, \"noch keine Daten\" line, three static schemata, no button; the author's text wins; tiny without schemata",
        Y.read[0] === "P&L Statement byDatenWG" && /noch keine Daten/.test(Y.read[1]) && Y.read[2] === 0 && Y.read[3] && Y.read[4] === 3
        && JSON.stringify(Y.readOwn) === JSON.stringify(["GuV folgt", "Daten kommen am 5. Werktag.", 0]) && Y.readTiny.every(Boolean),
        JSON.stringify([Y.read, Y.readOwn, Y.readTiny]));

    // ================================================================== 1.4 · S "🚀 Loslegen" — the first three minutes
    const S = await ev(async () => {
        const T = window.__T; const out = {};
        const cols = (roles) => (o) => ({ metadata: { objects: o, columns: roles.map(r => ({ roles: { [r]: true }, displayName: r })) }, categorical: { categories: [], values: [] } });
        const st = T.mk("s1", T.empty, {}, { viewMode: 1, locale: "de-DE" });
        out.hero = !!T.q("s1", '[data-pnl="hub-start"]');
        out.heroFirst = (() => { const all = T.qa("s1", '[data-pnl="hub"] button'); return all[0] && all[0].getAttribute("data-pnl") === "hub-start"; })();
        out.heroLabel = T.q("s1", '[data-pnl="hub-start"]').textContent;
        T.click("s1", "hub-start");
        out.page = T.page("s1");
        out.title = T.q("s1", '[data-pnl="hub-title"]').textContent;
        out.focus = document.activeElement && document.activeElement.getAttribute("data-pnl");
        out.steps = [1, 2, 3].map(n => T.q("s1", `[data-pnl="go-step-${n}"]`).getAttribute("data-done"));
        const ticks = (id) => ["levels", "ac", "refs", "period", "logic"].map(x => T.q(id, `[data-pnl="go-f-${x}"]`).getAttribute("data-on")).join("");
        out.ticks0 = ticks("s1");
        // Esc steps back to the home page, the focus returns to the hero
        T.key("s1", "hub", "Escape");
        out.escHome = T.page("s1");
        out.escFocus = document.activeElement && document.activeElement.getAttribute("data-pnl");
        // live ticks: levels + AC + PL bound. Since task F (UX review 12/2026) bound required roles
        // without rows show "no data", so the checklist is read through ☰ Start over rows with these roles
        T.mk("s2", T.only(["levels", "ac", "pl"]), {}, { viewMode: 1, locale: "de-DE" });
        T.click("s2", "hub-open"); T.click("s2", "hub-start");
        out.ticks1 = ticks("s2");
        out.step1Done = T.q("s2", '[data-pnl="go-step-1"]').getAttribute("data-done");
        // ② jump into the gallery, pick: the step is done (the pick is saved), nothing else persisted;
        // half bound (levels + PL, AC still missing): the start page as before
        const st2 = T.mk("s2b", cols(["levels", "pl"]), {}, { viewMode: 1, locale: "de-DE" });
        T.click("s2b", "hub-start");
        T.click("s2b", "go-templates"); await T.ready("s2b");
        out.toGallery = T.page("s2b");
        T.click("s2b", "tpl-T03A");
        T.click("s2b", "hub-back"); T.click("s2b", "hub-start");
        out.step2 = T.q("s2b", '[data-pnl="go-step-2"]').getAttribute("data-done");
        out.tplState = T.q("s2b", '[data-pnl="go-tpl-state"]').textContent;
        out.persists2 = st2.persists.length;
        // "all fields explained" opens the field guide
        T.click("s2b", "go-fields");
        out.toFields = T.page("s2b");
        // ③ fine tuning ticks from the pane: house terms, thresholds, decimals
        T.mk("s3", T.empty, { labels: { labelAc: "Ist" }, columns: { thresholds: true }, numbers: { decimals: 0 } }, { viewMode: 1 });
        T.click("s3", "hub-start");
        out.fine = ["terms", "thresholds", "decimals"].map(x => T.q("s3", `[data-pnl="go-fine-${x}"]`).getAttribute("data-on")).join("");
        out.step3 = T.q("s3", '[data-pnl="go-step-3"]').getAttribute("data-done");
        // the overlay over a bound statement: step ① is done
        T.mk("s4", T.statement, { hierarchy: { defaultLevel: 1 } }, { viewMode: 1 });
        T.click("s4", "hub-open"); T.click("s4", "hub-start");
        out.ovTicks = ticks("s4");
        out.ovBack = !!T.q("s4", '[data-pnl="hub-overlay"] [data-pnl="hub-back"]');
        out.persists = st.persists.length;
        out.raw = T.raw("s1") || T.raw("s2") || T.raw("s3");
        return out;
    });
    check("S the home page leads with the wide \"🚀 Loslegen\" button (first control after the title)",
        S.hero && S.heroFirst && /Loslegen/.test(S.heroLabel), S.heroLabel);
    check("S it opens the checklist page with ← Zurück focused, three steps, nothing ticked without fields",
        S.page === "start" && S.title === "🚀 Loslegen" && S.focus === "hub-back" && S.steps.join("") === "000" && S.ticks0 === "00000",
        JSON.stringify([S.page, S.title, S.focus, S.steps, S.ticks0]));
    check("S Esc steps back to the home page and the focus returns to the hero", S.escHome === "hub" && S.escFocus === "hub-start", S.escFocus);
    check("S step ① ticks live per role (levels · AC · PY/PL · period · logic) and is done with the required two",
        S.ticks1 === "11100" && S.step1Done === "1", S.ticks1);
    check("S step ② jumps into the gallery; a pick (saved without data) ticks it and names the template",
        S.toGallery === "templates" && S.step2 === "1" && /T03A/.test(S.tplState) && S.persists2 === 1, JSON.stringify([S.step2, S.tplState, S.persists2]));
    check("S \"Alle Felder erklärt\" opens the field guide", S.toFields === "fields");
    check("S step ③ ticks from the pane: house terms, thresholds, decimals", S.fine === "111" && S.step3 === "1", S.fine);
    check("S in the overlay over a statement step ① is ticked, ← Zurück is there", S.ovTicks.startsWith("11") && S.ovBack, S.ovTicks);
    check("S the checklist persists nothing and shows no raw key", S.persists === 0 && !S.raw);

    // ================================================================== 1.4 · F the field guide: every role + two premises
    const F = await ev(async () => {
        const T = window.__T; const out = {};
        const cols = (roles) => (o) => ({ metadata: { objects: o, columns: roles.map(r => ({ roles: { [r]: true }, displayName: r })) }, categorical: { categories: [], values: [] } });
        // task F: bound required roles without rows show "no data": the field guide over rows with these roles
        T.mk("f1", T.only(["levels", "ac", "py", "comment"]), {}, { viewMode: 1, locale: "de-DE" });
        T.click("f1", "hub-open"); T.click("f1", "hub-tile-fields");
        out.v14 = T.q("f1", '[data-pnl="field-guide"]').getAttribute("data-fg");
        out.roles = T.qa("f1", '[data-pnl^="fr-"]').map(m => m.getAttribute("data-pnl").slice(3));
        out.on = T.qa("f1", '[data-pnl^="fr-"][data-on="1"]').map(m => m.getAttribute("data-pnl").slice(3)).sort();
        out.groups = ["required", "scenarios", "logic", "extras"].map(g => (T.q("f1", `[data-pnl="fg-${g}"]`) || {}).textContent);
        out.notation = ["ac", "py", "pl", "fc", "rule"].map(x => (T.q("f1", `[data-pnl="fi-note-${x}"]`) || {}).textContent);
        out.axes = (T.q("f1", '[data-pnl="fi-axes"]') || {}).textContent;
        // 1.7 the premise names stock vs flow too, and the row-type sentence names the token
        out.stock = (T.q("f1", '[data-pnl="fi-axes"] [data-pnl="fi-stock"]') || {}).textContent || "";
        out.rowTypeLine = (T.q("f1", '[data-pnl="fg-grid"]') || {}).textContent || "";
        out.pic = (T.q("f1", '[data-pnl="fi-axes-pic"]') || { textContent: "" }).textContent;
        // the 1.2 field guide of emptyState.mode = fields is unchanged (minimal / extended, its switch)
        T.mk("f2", T.empty, { emptyState: { mode: "fields" } }, { viewMode: 1 });
        out.old = !T.q("f2", '[data-fg]') && !!T.q("f2", '[data-pnl="es-demo"]') && !T.q("f2", '[data-pnl="hub-footer"]');
        // narrow: no horizontal scroll
        T.mk("f3", T.empty, {}, { viewMode: 1, w: 420, h: 700 });
        T.click("f3", "hub-tile-fields");
        const r = T.q("f3", ".pnl-root");
        out.narrow = r.scrollWidth <= r.clientWidth;
        T.click("f3", "hub-back"); T.click("f3", "hub-start");
        out.narrowGo = r.scrollWidth <= r.clientWidth;
        out.raw = T.raw("f1");
        return out;
    });
    const capsRoles = require("../capabilities.json").dataRoles.map(r => r.name);
    check("F the hub's field guide lists every data role of capabilities.json once (20), in four groups",
        F.v14 === "1.4" && F.roles.length === capsRoles.length && F.roles.slice().sort().join() === capsRoles.slice().sort().join()
        && F.groups.every(g => g && g.length > 3), JSON.stringify([F.roles.length, F.groups]));
    check("F bound roles carry ✓ live", F.on.join() === "ac,comment,levels,py", F.on.join());
    check("F premise (a): IBCS notation in four lines + the rule minuend → fill, reference → axis",
        /voll/.test(F.notation[0]) && /grau/.test(F.notation[1]) && /Doppellinie/.test(F.notation[2]) && /schraffiert/.test(F.notation[3])
        && /Minuend → Füllung, Referenz → Achse/.test(F.notation[4]), JSON.stringify(F.notation));
    check("F premise (b): structure vs time with a pictogram (Monat | _YTD | FY)",
        /vertikal in Zeilen/.test(F.axes) && /horizontal in Blöcken/.test(F.axes) && /Monat/.test(F.pic) && /_YTD/.test(F.pic) && /FY/.test(F.pic), F.axes);
    check("F 1.7 premise (b) explains stock vs flow (stand in YTD, FC end stand in FY, token stock / opening)",
        /Bestand vs\. Fluss/.test(F.stock) && /FC-Endstand/.test(F.stock) && /stock \/ opening/.test(F.stock) && /Token stock \/ opening macht/.test(F.rowTypeLine.replace(/das Token/, "Token")),
        F.stock);
    check("F the 1.2 field guide (mode fields) stays as it was", F.old);
    check("F narrow visual: field guide and checklist without a horizontal scroll, no raw key", F.narrow && F.narrowGo && !F.raw);

    // ================================================================== 1.4 · B ← Zurück on every sub page and level
    const B = await ev(async () => {
        const T = window.__T; const out = {};
        T.mk("b1", T.empty, {}, { viewMode: 1 });
        for (const tile of ["hub-tile-tour", "hub-tile-templates", "hub-tile-demo", "hub-tile-fields", "hub-start"]) {
            T.click("b1", tile);
            const back = T.q("b1", '[data-pnl="hub-back"]');
            out[tile] = !!back;
            if (back) { back.click(); }
            out[tile + ":home"] = T.page("b1") === "hub";
        }
        // deeper levels: checklist → gallery / field guide, and back to home
        T.click("b1", "hub-start"); T.click("b1", "go-templates"); await T.ready("b1");
        out.deep1 = !!T.q("b1", '[data-pnl="hub-back"]');
        T.click("b1", "hub-back"); out.deep1Home = T.page("b1");
        T.mk("b2", T.statement, { hierarchy: { defaultLevel: 1 } }, { viewMode: 1 });
        T.click("b2", "hub-open");
        for (const tile of ["hub-tile-tour", "hub-tile-templates", "hub-tile-demo", "hub-tile-fields", "hub-start"]) {
            T.click("b2", tile);
            out["ov:" + tile] = !!T.q("b2", '[data-pnl="hub-overlay"] [data-pnl="hub-back"]');
            T.click("b2", "hub-back");
        }
        return out;
    });
    check("B ← Zurück on every sub page (tour, gallery, demo, fields, get started), in place and in the overlay, and from deeper levels",
        Object.values(B).every(v => v === true || v === "hub"), JSON.stringify(B));

    // ================================================================== 1.7 · S stock templates (balance sheet, cash flow)
    const SK = await ev(async () => {
        const T = window.__T; const out = {};
        const bil = (opt) => (o) => dvRows(STOCK_DEMO.rows("bilanz", opt), o);
        const cash = (o) => dvRows(STOCK_DEMO.rows("cashflow"), o);
        const lastMerge = (st) => st.persists[st.persists.length - 1].merge;
        const objOf = (m, name) => (m.find(x => x.objectName === name) || {}).properties;
        // the gallery previews draw their own examples (localized names, mega tables)
        T.mk("s1", T.empty, {}, { viewMode: 1 });
        T.click("s1", "hub-tile-templates"); await T.ready("s1");
        const tile = (tpl) => T.q("s1", `[data-pnl="tpl-${tpl}"]`);
        out.bsMini = tile("T05A").textContent;
        out.cfMini = tile("T05B").textContent;
        out.bsMega = !!tile("T05A").querySelector('svg[data-pnl="mega-body"]');
        out.cfCasc = tile("T05B").querySelectorAll('[data-pnl="mega-conn"] line').length;
        out.notes = [tile("T05A"), tile("T05B")].map(b => (b.querySelector('[data-pnl="tpl-stock-note"]') || {}).textContent || "");
        // a pick without fields: ONE persist with the switches AND statement.stockMode
        const n0 = T.s1.persists.length;
        T.click("s1", "tpl-T05A");
        out.pickPersists = T.s1.persists.length - n0;
        out.pickStmt = objOf(lastMerge(T.s1), "statement");
        out.pickTpl = objOf(lastMerge(T.s1), "columns").templateApplied;
        // bound balance sheet without a token: the toolbar pick rebuilds the model at once
        const st = T.mk("s2", bil(), { hierarchy: { defaultLevel: 0 } }, { viewMode: 1, locale: "de-DE" });
        const body = () => (T.q("s2", 'svg[data-pnl="mega-body"]') || { textContent: "" }).textContent;
        const sel = T.q("s2", '[data-pnl="tb-template"]');
        sel.value = "T05A"; sel.dispatchEvent(new Event("change"));
        out.beforeEcho = body();
        out.s2Stmt = objOf(lastMerge(st), "statement");
        out.s2Persists = st.persists.length;
        // a stale update (the host has not echoed yet): the mode is held, the stands stay
        st.update(JSON.parse(JSON.stringify({ ...st.echoes[0], statement: undefined })));
        out.stale = body();
        st.flush();
        out.afterEcho = body();
        out.reset = !!T.q("s2", '[data-pnl="tb-template-reset"]');
        // the author switches the mode back by hand: "↺" offers the template again, one click restores it
        st.objects.statement = { stockMode: "auto" };
        st.update(); st.flush();
        out.flowBody = body();
        out.resetAfter = !!T.q("s2", '[data-pnl="tb-template-reset"]');
        T.click("s2", "tb-template-reset");
        out.reapplyStmt = objOf(lastMerge(st), "statement");
        st.flush();
        out.reapplied = body();
        // a P&L template takes "every row a stock" back
        const sel2 = T.q("s2", '[data-pnl="tb-template"]');
        sel2.value = "T03A"; sel2.dispatchEvent(new Event("change"));
        out.t03Stmt = objOf(lastMerge(st), "statement");
        st.flush();
        // with tokens in the data T05A leaves the decision to them
        const st3 = T.mk("s3", bil({ rowType: () => "Account stock" }), {}, { viewMode: 1 });
        const sel3 = T.q("s3", '[data-pnl="tb-template"]');
        sel3.value = "T05A"; sel3.dispatchEvent(new Event("change"));
        out.tokStmt = objOf(lastMerge(st3), "statement");
        // T05B on the cash flow: auto, the bridge closes (opening 600 → closing 498 in _September)
        const st4 = T.mk("s4", cash, { statement: { stockMode: "allStock" } }, { viewMode: 1, locale: "de-DE" });
        const sel4 = T.q("s4", '[data-pnl="tb-template"]');
        sel4.value = "T05B"; sel4.dispatchEvent(new Event("change"));
        out.cfStmt = objOf(lastMerge(st4), "statement");
        st4.flush();
        out.cfBody = (T.q("s4", 'svg[data-pnl="mega-body"]') || { textContent: "" }).textContent;
        out.cfHead = (T.q("s4", 'svg[data-pnl="mega-head"]') || { textContent: "" }).textContent;
        // the edit-mode note: a mixed formula without a token (closing balance "Formula" only) — never for readers
        const mixed = (o) => dvRows(STOCK_DEMO.rows("cashflow", { rowType: r => (r.account === "CF_END" ? "Formula" : r.rowType) }), o);
        T.mk("s5", mixed, { hierarchy: { defaultLevel: 1 } }, { viewMode: 1, locale: "de-DE" });
        out.note = (T.q("s5", '[data-pnl="stock-note"]') || {}).textContent || "";
        T.mk("s6", mixed, { hierarchy: { defaultLevel: 1 } }, { viewMode: 0, locale: "de-DE" });
        out.readerNote = !!T.q("s6", '[data-pnl="stock-note"]');
        out.tokenNote = !!T.q("s4", '[data-pnl="stock-note"]');
        // the Sankey: stocks are neutral anchors — the opening balance and every band touching it are gray
        T.mk("s7", cash, { columns: { treeRoot: "Endbestand Zahlungsmittel" }, state: { uiState: JSON.stringify({ view: "sankey" }) } },
            { viewMode: 1, locale: "de-DE" });
        const nodes = T.qa("s7", '[data-pnl="sk-node"]').map(g => ({ id: g.getAttribute("data-pnl-id"), fam: g.getAttribute("data-sk-fam"), i: g.getAttribute("data-sk-i") }));
        const anf = nodes.find(n => n.id === "CF_ANF"); const end = nodes.find(n => n.id === "CF_END");
        const bandsOf = (n) => T.qa("s7", '[data-pnl="sk-bands"] path').filter(p => p.getAttribute("data-sk-src") === n.i || p.getAttribute("data-sk-tgt") === n.i)
            .map(p => [p.getAttribute("data-sk-src"), p.getAttribute("data-sk-tgt"), p.getAttribute("data-sk-fam")]);
        out.sk = { anf: anf && anf.fam, end: end && end.fam, anfBands: anf ? bandsOf(anf) : [], endIdx: end && end.i,
            outFam: T.qa("s7", '[data-pnl="sk-node"][data-sk-role="out"]').map(g => g.getAttribute("data-sk-fam")) };
        return out;
    });
    check("S T05A / T05B previews draw the balance sheet and the cash flow (own examples, mega tables, a cascade)",
        /Assets/.test(SK.bsMini) && /Equity and liabilities/.test(SK.bsMini) && SK.bsMega
        && /Cash at beginning of period/.test(SK.cfMini) && /Cash at end of period/.test(SK.cfMini) && SK.cfCasc > 3,
        JSON.stringify([SK.bsMini.slice(0, 120), SK.cfMini.slice(0, 120), SK.cfCasc]));
    check("S the stock tiles name their premise (no token: every row a stock · opening / stock tokens)",
        /every row a stock/.test(SK.notes[0]) && /opening/.test(SK.notes[1]), JSON.stringify(SK.notes));
    check("S a T05A pick without fields: one persist, statement.stockMode = allStock with the switches",
        SK.pickPersists === 1 && SK.pickStmt && SK.pickStmt.stockMode === "allStock" && SK.pickTpl === "T05A", JSON.stringify([SK.pickPersists, SK.pickStmt]));
    check("S bound balance sheet: the pick shows the stand at the reporting date at once (Kasse 498, Aktiva 8 316), before the echo",
        /Kasse und Bank/.test(SK.beforeEcho) && /498/.test(SK.beforeEcho) && /8\u202f316|8 316/.test(SK.beforeEcho)
        && SK.s2Stmt && SK.s2Stmt.stockMode === "allStock", SK.beforeEcho.slice(0, 200));
    check("S echo guard: a stale update keeps the stock mode, the echo confirms it; no ↺ while it matches",
        SK.stale === SK.beforeEcho && SK.afterEcho === SK.beforeEcho && !SK.reset);
    check("S the mode changed by hand: the months are summed again and ↺ appears; ↺ writes allStock again",
        SK.flowBody !== SK.afterEcho && SK.resetAfter && SK.reapplyStmt && SK.reapplyStmt.stockMode === "allStock" && SK.reapplied === SK.afterEcho,
        JSON.stringify([SK.resetAfter, SK.reapplyStmt]));
    check("S a P&L template takes 'every row a stock' back (auto)", SK.t03Stmt && SK.t03Stmt.stockMode === "auto", JSON.stringify(SK.t03Stmt));
    check("S with stock tokens in the data T05A writes auto (the tokens decide)", SK.tokStmt && SK.tokStmt.stockMode === "auto", JSON.stringify(SK.tokStmt));
    check("S T05B on the cash flow: auto, month | _September blocks, opening 600 → closing 498 in the YTD block",
        SK.cfStmt && SK.cfStmt.stockMode === "auto" && /_September/.test(SK.cfHead) && /600/.test(SK.cfBody) && /498/.test(SK.cfBody),
        JSON.stringify([SK.cfStmt, SK.cfHead.slice(0, 80)]));

    check("SK edit mode names a mixed formula without a token (Endbestand → Bestand), readers and token rows never",
        /Endbestand Zahlungsmittel → Bestand/.test(SK.note) && /stock/.test(SK.note) && !SK.readerNote && !SK.tokenNote, SK.note);
    check("SK Sankey: opening and closing balance are neutral anchors; the opening's band into the closing balance is gray, outflows stay red",
        SK.sk.anf === "gray" && SK.sk.end === "gray" && SK.sk.anfBands.some(b => b[1] === SK.sk.endIdx && b[2] === "gray")
        && SK.sk.outFam.length > 0 && SK.sk.outFam.every(f => f === "bad"), JSON.stringify(SK.sk));

    await browser.close();
    for (const n of notes) { console.log(n); }
    if (errors > 0) { failures.push(errors + " page errors"); }
    if (failures.length) {
        console.error("\n" + failures.length + " check(s) failed:\n  ✗ " + failures.join("\n  ✗ "));
        process.exit(1);
    }
    console.log(`\n${notes.length} start-hub checks passed`);
})();
