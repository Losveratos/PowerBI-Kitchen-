/*
 * UX review 03.12.2026, task F (headless Chromium over test/test.html, the
 * pattern of test/hub-interact.js):
 *
 *   S  sign hint: without a bound signConvention field the edit mode shows a
 *      slim strip ("no sign bound: every row counts as revenue"), with a jump to
 *      the 🚀 Get started page of the hub and a close button. With the field
 *      bound, for readers, exports, the harness without a view mode and the demo
 *      it never shows. Closing it keeps it closed across updates; nothing is
 *      persisted. Texts in all four languages.
 *   E  empty state for readers: roles bound, zero rows → "No data for the
 *      current selection" in edit and read mode, no hub, no landing card, for
 *      every shape a host may send (empty columns, columns without measures,
 *      no category columns at all). Nothing bound → hub / landing as before;
 *      the author's emptyState title and text still win.
 *
 * Run: node test/signhint-interact.js  (npm run test:signhint, after node test/build.js)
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
        window.__S = T;
        T.mk = (id, dataFn, objects, opts) => {
            const o = opts || {};
            const box = document.createElement("div");
            box.id = id; box.style.cssText = `width:${o.w || 1300}px;height:${o.h || 760}px;position:relative;`;
            document.body.prepend(box);
            const host = makeHost(o.locale || "en-US", o.host);
            const st = { objects: JSON.parse(JSON.stringify(objects || {})), persists: [] };
            const v = new Visual({ element: box, host });
            st.v = v;
            st.data = dataFn;
            st.update = (objs) => v.update({ dataViews: st.data ? [st.data(objs || st.objects)] : [],
                viewport: { width: o.w || 1300, height: o.h || 760 }, type: 2,
                ...(o.viewMode != null ? { viewMode: o.viewMode } : {}) });
            host.persistProperties = (p) => { st.persists.push(JSON.parse(JSON.stringify(p))); };
            st.update();
            T[id] = st;
            return st;
        };
        T.box = (id) => document.getElementById(id);
        T.q = (id, sel) => T.box(id).querySelector(sel);
        T.raw = (id) => /UI_[A-Za-z0-9]+|Enum_|Role_/.test(T.box(id).textContent);
        const strip = (d, role) => ({ ...d, categorical: { categories: d.categorical.categories.filter(c => !c.source.roles[role]), values: d.categorical.values } });
        // the demo P&L with every role, and the same without the sign field
        T.withSign = (o) => dv(o);
        T.noSign = (o) => strip(dv(o), "signConvention");
        // zero rows with bound roles, in the shapes a host may send
        const col = (role, name) => ({ source: { roles: { [role]: true }, displayName: name, index: 0 }, values: [] });
        const meta = (o) => ({ objects: o || {}, columns: [{ roles: { levels: true }, displayName: "L1" },
            { roles: { account: true }, displayName: "AccountID" }, { roles: { ac: true }, displayName: "AC" },
            { roles: { pl: true }, displayName: "PL" }] });
        T.zeroCols = (o) => ({ metadata: meta(o), categorical: { categories: [col("levels", "L1"), col("account", "AccountID")],
            values: [col("ac", "AC"), col("pl", "PL")] } });
        T.zeroNoMeasures = (o) => ({ metadata: meta(o), categorical: { categories: [col("levels", "L1"), col("account", "AccountID")] } });
        T.zeroNoCats = (o) => ({ metadata: meta(o), categorical: { categories: [], values: [] } });
        T.zeroNoCategorical = (o) => ({ metadata: meta(o) });
        T.empty = (o) => ({ metadata: { objects: o || {}, columns: [] }, categorical: { categories: [], values: [] } });
        T.halfBound = (o) => ({ metadata: { objects: o || {}, columns: [{ roles: { levels: true }, displayName: "L1" }] }, categorical: { categories: [], values: [] } });
        T.noData = (id) => {
            const el = T.q(id, '[data-pnl="no-data"]');
            return el ? el.textContent.trim() : null;
        };
        T.hubOrLanding = (id) => !!(T.q(id, '[data-pnl="hub"]') || T.q(id, '[data-pnl="read-landing"]') || T.q(id, '[data-pnl="demo-banner"]'));
    });

    // ================================================================== S · the sign hint
    const S = await ev(() => {
        const T = window.__S; const out = {};
        // edit mode without the sign field: the strip
        T.mk("s1", T.noSign, { hierarchy: { defaultLevel: 1 } }, { viewMode: 1 });
        const s = T.q("s1", '[data-pnl="sign-hint"]');
        out.edit = !!s;
        out.text = s ? s.textContent : "";
        out.inHead = !!(s && s.closest('[data-pnl="head"]'));
        out.go = !!T.q("s1", '[data-pnl="sign-hint-go"]');
        out.close = !!T.q("s1", '[data-pnl="sign-hint-close"]');
        out.goBtn = s ? [...s.querySelectorAll("button")].every(b => b.tabIndex >= 0) : false;
        out.closeLabel = (T.q("s1", '[data-pnl="sign-hint-close"]') || { getAttribute: () => "" }).getAttribute("aria-label");
        out.rows = T.box("s1").querySelectorAll("[data-pnl-row]").length;
        // the jump: the hub as overlay on the 🚀 Get started page
        T.q("s1", '[data-pnl="sign-hint-go"]') && T.q("s1", '[data-pnl="sign-hint-go"]').click();
        const ov = T.q("s1", '[data-pnl="hub-overlay"]');
        out.overlay = !!ov;
        const hub = ov ? ov.querySelector('[data-pnl="hub"]') : null;
        out.hubPage = hub ? hub.getAttribute("data-hub-page") : null;
        const x = T.q("s1", '[data-pnl="hub-close"]'); if (x) { x.click(); }
        out.overlayGone = !T.q("s1", '[data-pnl="hub-overlay"]');
        out.stripBack = !!T.q("s1", '[data-pnl="sign-hint"]');
        // closing: gone, and stays gone through further updates; nothing persisted
        const c = T.q("s1", '[data-pnl="sign-hint-close"]'); if (c) { c.click(); }
        out.closed = !T.q("s1", '[data-pnl="sign-hint"]');
        out.rowsAfter = T.box("s1").querySelectorAll("[data-pnl-row]").length;
        T.s1.update();
        out.closedAfterUpdate = !T.q("s1", '[data-pnl="sign-hint"]');
        out.persists = T.s1.persists.length;
        // in-focus edit (viewMode 2) is edit mode too
        T.mk("s2", T.noSign, {}, { viewMode: 2 });
        out.focusEdit = !!T.q("s2", '[data-pnl="sign-hint"]');
        // the field bound: no strip
        T.mk("s3", T.withSign, {}, { viewMode: 1 });
        out.bound = !!T.q("s3", '[data-pnl="sign-hint"]');
        // readers: never
        T.mk("s4", T.noSign, {}, { viewMode: 0 });
        out.reader = !!T.q("s4", '[data-pnl="sign-hint"]');
        out.readerRows = T.box("s4").querySelectorAll("[data-pnl-row]").length;
        // exports / subscriptions: never
        T.mk("s5", T.noSign, {}, { viewMode: 1, host: { allowInteractions: false } });
        out.exportHint = !!T.q("s5", '[data-pnl="sign-hint"]');
        // the harness without a view mode (all reference images): never
        T.mk("s6", T.noSign, {});
        out.harness = !!T.q("s6", '[data-pnl="sign-hint"]');
        // the demo (no fields bound) is not the author's data: never
        T.mk("s7", T.empty, { emptyState: { mode: "demo" } }, { viewMode: 1 });
        out.demo = !!T.q("s7", '[data-pnl="demo-banner"]') && !T.q("s7", '[data-pnl="sign-hint"]');
        // the field bound later: the strip goes away by itself
        T.mk("s8", T.noSign, {}, { viewMode: 1 });
        const before = !!T.q("s8", '[data-pnl="sign-hint"]');
        T.s8.data = T.withSign; T.s8.update();
        out.boundLater = before && !T.q("s8", '[data-pnl="sign-hint"]');
        // every view keeps it (bars, waterfall, tree, Sankey)
        out.views = {};
        for (const view of ["bars", "waterfall", "tree", "sankey"]) {
            const id = "sv-" + view;
            T.mk(id, T.noSign, { state: { uiState: JSON.stringify({ view }) } }, { viewMode: 1 });
            out.views[view] = !!T.q(id, '[data-pnl="sign-hint"]');
        }
        // four languages, no raw keys
        out.lang = {};
        for (const loc of ["de-DE", "en-US", "es-ES", "ja-JP"]) {
            const id = "sl-" + loc;
            T.mk(id, T.noSign, {}, { viewMode: 1, locale: loc });
            const el = T.q(id, '[data-pnl="sign-hint"]');
            out.lang[loc] = { text: el ? el.textContent : "", raw: T.raw(id) };
        }
        return out;
    });
    check("S edit mode without the sign field shows the strip in the head", S.edit && S.inHead, S.text);
    check("S the strip says that every row counts as revenue and names the sign field",
        /revenue/i.test(S.text) && /Sign/.test(S.text), S.text);
    check("S the strip has a jump and a close button, both native buttons", S.go && S.close && S.goBtn);
    check("S the close button has an aria-label", !!S.closeLabel, S.closeLabel);
    check("S the statement is drawn below the strip", S.rows > 5, String(S.rows));
    check("S the jump opens the hub as overlay on the 🚀 Get started page", S.overlay && S.hubPage === "start", String(S.hubPage));
    check("S closing the hub brings the statement and the strip back", S.overlayGone && S.stripBack);
    check("S ✕ closes the strip, the statement stays", S.closed && S.rowsAfter === S.rows, `${S.rowsAfter} vs ${S.rows}`);
    check("S a closed strip stays closed through the next update", S.closedAfterUpdate);
    check("S nothing is persisted by the strip", S.persists === 0, String(S.persists));
    check("S in-focus edit (viewMode 2) shows the strip", S.focusEdit);
    check("S with the sign field bound there is no strip", !S.bound);
    check("S readers never see the strip", !S.reader && S.readerRows > 5);
    check("S exports never show the strip", !S.exportHint);
    check("S the harness without a view mode never shows it (reference images unchanged)", !S.harness);
    check("S the demo never shows it", S.demo);
    check("S binding the field later removes the strip", S.boundLater);
    check("S every view carries the strip", Object.values(S.views).every(Boolean), JSON.stringify(S.views));
    for (const [loc, r] of Object.entries(S.lang)) {
        check(`S ${loc}: strip text present, no raw key`, r.text.length > 20 && !r.raw, r.text);
    }
    check("S de-DE wording", /Kein Rechenvorzeichen gebunden/.test(S.lang["de-DE"].text) && /Kostenzeilen brauchen das Feld Rechenvorzeichen \(±1\)/.test(S.lang["de-DE"].text), S.lang["de-DE"].text);
    check("S the four texts differ", new Set(Object.values(S.lang).map(r => r.text)).size === 4);
    check("S no dash punctuation in de-DE and en-US", !/[–—]/.test(S.lang["de-DE"].text + S.lang["en-US"].text));

    // ================================================================== E · empty state
    const E = await ev(() => {
        const T = window.__S; const out = {};
        const shapes = { cols: T.zeroCols, noMeasures: T.zeroNoMeasures, noCats: T.zeroNoCats, noCategorical: T.zeroNoCategorical };
        out.shapes = {};
        for (const [k, fn] of Object.entries(shapes)) {
            for (const vm of [1, 0]) {
                const id = `e-${k}-${vm}`;
                T.mk(id, fn, {}, { viewMode: vm });
                out.shapes[id] = { text: T.noData(id), other: T.hubOrLanding(id), buttons: T.box(id).querySelectorAll("button").length };
            }
        }
        // German wording
        T.mk("e-de", T.zeroCols, {}, { viewMode: 0, locale: "de-DE" });
        out.de = T.noData("e-de");
        // the confirmed wording (03.12.2026) carries no full stop, in every language (as ChartKitchen and the dwg app)
        out.lang = {};
        for (const loc of ["es-ES", "ja-JP"]) { T.mk("e-" + loc, T.zeroCols, {}, { viewMode: 0, locale: loc }); out.lang[loc] = T.noData("e-" + loc); }
        T.mk("e-de-edit", T.zeroNoCats, {}, { viewMode: 1, locale: "de-DE" });
        out.deEdit = T.noData("e-de-edit");
        // nothing bound: hub in edit mode, landing card for readers (unchanged)
        T.mk("e-none-1", T.empty, {}, { viewMode: 1 });
        out.noneEdit = !!T.q("e-none-1", '[data-pnl="hub"]') && !T.noData("e-none-1");
        T.mk("e-none-0", T.empty, {}, { viewMode: 0 });
        out.noneRead = !!T.q("e-none-0", '[data-pnl="read-landing"]') && !T.noData("e-none-0");
        // half bound (AC missing): the hub names what is missing, as before
        T.mk("e-half", T.halfBound, {}, { viewMode: 1 });
        out.half = !!T.q("e-half", '[data-pnl="hub"]') && !T.noData("e-half");
        // the author's own empty-state text still wins
        T.mk("e-own", T.zeroNoCats, { emptyState: { title: "Keine Buchungen", body: "Filter prüfen" } }, { viewMode: 0 });
        out.own = T.box("e-own").textContent;
        // data, then a filter without rows while the hub overlay is open: the overlay goes, the note comes
        T.mk("e-ov", T.withSign, {}, { viewMode: 1 });
        const open = T.q("e-ov", '[data-pnl="hub-open"]'); if (open) { open.click(); }
        out.ovOpen = !!T.q("e-ov", '[data-pnl="hub-overlay"]');
        T["e-ov"].data = T.zeroNoCats; T["e-ov"].update();
        out.ovGone = !T.q("e-ov", '[data-pnl="hub-overlay"]');
        out.ovText = T.noData("e-ov");
        // and back to data: the statement again
        T["e-ov"].data = T.withSign; T["e-ov"].update();
        out.back = T.box("e-ov").querySelectorAll("[data-pnl-row]").length > 5 && !T.noData("e-ov");
        return out;
    });
    for (const [id, r] of Object.entries(E.shapes)) {
        check(`E ${id}: roles bound, zero rows → "No data for the current selection", no hub, no landing, no buttons`,
            r.text === "No data for the current selection" && !r.other && r.buttons === 0, JSON.stringify(r));
    }
    check("E de-DE: Keine Daten für die aktuelle Auswahl (read and edit)",
        E.de === "Keine Daten für die aktuelle Auswahl" && E.deEdit === E.de, `${E.de} | ${E.deEdit}`);
    check("E es-ES and ja-JP without a closing full stop", E.lang["es-ES"] === "No hay datos para la selección actual" && E.lang["ja-JP"] === "現在の選択にはデータがありません", JSON.stringify(E.lang));
    check("E nothing bound: the hub in edit mode as before", E.noneEdit);
    check("E nothing bound: the landing card for readers as before", E.noneRead);
    check("E half bound: the hub with the missing role as before", E.half);
    check("E the author's emptyState title and text win", /Keine Buchungen/.test(E.own) && /Filter prüfen/.test(E.own), E.own);
    check("E zero rows close an open hub overlay and show the note", E.ovOpen && E.ovGone && E.ovText === "No data for the current selection", JSON.stringify([E.ovOpen, E.ovGone, E.ovText]));
    check("E data again: the statement replaces the note", E.back);

    check("no page errors", errors === 0, String(errors));
    await browser.close();
    console.log(notes.join("\n"));
    if (failures.length) {
        console.log("\nFAIL (" + failures.length + "):\n  " + failures.join("\n  "));
        process.exit(1);
    }
    console.log(`\nsignhint-interact: ${notes.length} checks ok`);
})().catch(e => { console.error(e); process.exit(1); });
