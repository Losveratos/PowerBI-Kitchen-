/*
 * 1.11 (Welle 5) render checks over test/test.html, stages r1..r10 (headless Chromium):
 *   r1/r2  "davon" rows: smaller and soft, below their parent, never summed, no cascade step
 *   r3/r4  Top N with rest: rest rows per detail list, totals unchanged
 *   r5/r6  neutral variances and the black-and-white print preset (cross-hatch, ring heads, legend)
 *   r7     column category in the mega table (columns.megaCategory)
 *   r8     comment mode: hint, stored comments in the footnotes, editor writes commentsPanel.userComments
 *   r9     source line, data status, adjustment asterisk, placeholders {month} {year} {ytd} {mon}
 *   r10    high contrast: no cross-hatch, neutral in the foreground
 *
 * Run: node test/w5-shot.js  (npm run test:w5); screenshots test/w5-*.png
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
    const page = await browser.newPage({ viewport: { width: 1600, height: 1200 } });
    let errors = 0;
    page.on("pageerror", e => { errors++; console.log("[pageerror]", e.message); });
    page.on("console", m => { if (m.type() === "error") { errors++; console.log("[console]", m.text()); } });
    await page.goto("file://" + __dirname + "/test.html");
    await page.waitForTimeout(600);

    const R = await page.evaluate(() => {
        const st = (id) => document.getElementById(id);
        const megaTexts = (id) => [...st(id).querySelectorAll('svg[data-pnl="mega-body"] text')];
        // the texts of one mega row: every text at the y of the label
        const rowOf = (id, label) => {
            const all = megaTexts(id);
            const lab = all.find(t => t.textContent.trim() === label);
            if (!lab) { return null; }
            const y = lab.getAttribute("y");
            return { y: Number(y), texts: all.filter(t => t.getAttribute("y") === y).map(t => t.textContent.trim()), el: lab };
        };
        const out = {};
        // r1 mega T03A with davon rows
        const sr = rowOf("r1", "Sales revenue");
        const rec = rowOf("r1", "of which recurring");
        const soc = rowOf("r1", "of which Social security");
        const per = rowOf("r1", "Personnel expenses");
        out.r1 = {
            sr: sr && sr.texts, rec: rec && rec.texts, soc: soc && soc.texts, per: per && per.texts,
            recBelow: !!(sr && rec && rec.y > sr.y),
            recMark: rec ? rec.el.getAttribute("data-pnl") : null, recFill: rec ? rec.el.getAttribute("fill") : null,
            recFs: rec ? Number(rec.el.getAttribute("font-size")) : null, srFs: sr ? Number(sr.el.getAttribute("font-size") || 0) : null,
            perBold: per ? per.el.getAttribute("font-weight") : null,
            opres: (rowOf("r1", "Operating result") || {}).texts,
        };
        // r2 classic table
        const r2rows = [...st("r2").querySelectorAll('[data-pnl-thereof="1"]')];
        out.r2 = { n: r2rows.length, names: r2rows.map(r => r.firstChild.textContent.trim()), text: st("r2").textContent };
        // r3 mega T02A with Top 2 and m5 (the same without Top N) for the totals
        const restLabels = megaTexts("r3").map(t => t.textContent.trim()).filter(t => /^Other \(\d+\)$/.test(t));
        out.r3 = { rest: restLabels, world: (rowOf("r3", "World") || {}).texts, worldM5: (rowOf("m5", "World") || {}).texts,
            europe: (rowOf("r3", "Europe") || {}).texts, europeM5: (rowOf("m5", "Europe") || {}).texts,
            plainOther: !!rowOf("r3", "Other") };
        // r4 classic with Top 3 and own label
        out.r4 = { rests: [...st("r4").querySelectorAll("[data-pnl-topn]")].map(r => r.getAttribute("data-pnl-topn")),
            text: st("r4").textContent };
        // r5 T04B bw + neutral
        out.r5 = { cross: st("r5").querySelectorAll('pattern[data-pnl="cross"]').length,
            neutralFill: [...st("r5").querySelectorAll("rect")].filter(r => (r.getAttribute("fill") || "").toUpperCase() === "#8C8C8C").length,
            lgCross: !!st("r5").querySelector('[data-pnl="lg-bad-cross"]'), lgNeutral: !!st("r5").querySelector('[data-pnl="lg-neutral"]'),
            note: st("r5").textContent.includes("Black-and-white print") };
        // r6 classic bw
        out.r6 = { cross: st("r6").querySelectorAll('pattern[data-pnl="cross"]').length, ring: st("r6").querySelectorAll("circle[data-pnl-bw]").length,
            lgNeutral: !!st("r6").querySelector('[data-pnl="lg-neutral"]'),
            neutralBars: [...st("r6").querySelectorAll("rect")].filter(r => (r.getAttribute("fill") || "").toUpperCase() === "#8C8C8C").length };
        // r7 mega with categories
        const heads = [...st("r7").querySelectorAll('svg[data-pnl="mega-head"] text')].map(t => t.textContent.trim());
        out.r7 = { heads, catNote: !!st("r7").querySelector('[data-pnl="cat-note"]') };
        // r8 comment mode
        out.r8 = { hint: (st("r8").querySelector('[data-pnl="cmt-mode"]') || {}).textContent || null,
            notes: [...st("r8").querySelectorAll('[data-pnl="footnote"]')].map(li => li.textContent.trim()),
            labels: st("r8").querySelectorAll("[data-pnl-cmt]").length };
        // r9 title + footer
        out.r9 = { text: st("r9").textContent, footer: (st("r9").querySelector('[data-pnl="title-footer"]') || {}).textContent || "" };
        // r10 high contrast
        out.r10 = { cross: st("r10").querySelectorAll('pattern[data-pnl="cross"]').length + st("r10b").querySelectorAll('pattern[data-pnl="cross"]').length,
            rec: (rowOf("r10", "of which recurring") || {}).texts };
        return out;
    });

    // ---- r1
    const sp = (a) => (a || []).map(x => x.replace(/[  ]/g, " "));
    check("r1 Sales revenue sums without the davon row (1 031.2)", sp(R.r1.sr).includes("1 031.2"), JSON.stringify(R.r1.sr));
    check("r1 of which recurring stands below Sales revenue", R.r1.recBelow);
    check("r1 davon row marked, soft and smaller", R.r1.recMark === "mega-thereof" && R.r1.recFs > 0 && R.r1.recFs < (R.r1.srFs || 99),
        JSON.stringify([R.r1.recMark, R.r1.recFs, R.r1.srFs]));
    check("r1 the list makes Social security a davon row with prefix", R.r1.soc != null, JSON.stringify(R.r1.soc));
    check("r1 Personnel expenses keeps its own value and stays a detail row", R.r1.per && R.r1.per.includes("87.6") && R.r1.perBold !== "bold",
        JSON.stringify([R.r1.per, R.r1.perBold]));
    check("r1 Operating result unchanged (davon rows add nothing)", sp(R.r1.opres).includes("467.4"), JSON.stringify(R.r1.opres));
    // ---- r2
    check("r2 classic table: two davon rows", R.r2.n === 2, String(R.r2.n));
    check("r2 classic table: prefixed name", /of which Social security/.test(R.r2.text));
    // ---- r3
    check("r3 one rest row per region (Europe 6, Americas 2, Rest of World 2)", JSON.stringify(R.r3.rest.slice().sort()) === JSON.stringify(["Other (2)", "Other (2)", "Other (6)"]),
        JSON.stringify(R.r3.rest));
    check("r3 World total equals the table without Top N", JSON.stringify(R.r3.world) === JSON.stringify(R.r3.worldM5), JSON.stringify([R.r3.world, R.r3.worldM5]));
    check("r3 Europe total equals the table without Top N", JSON.stringify(R.r3.europe) === JSON.stringify(R.r3.europeM5));
    check("r3 an Other row of the data joins the rest (no plain Other left)", !R.r3.plainOther, JSON.stringify(R.r3.rest));
    // ---- r4
    check("r4 classic table: one rest row in Europe (the other regions have just one row beyond the top 3)", R.r4.rests.length === 1 && R.r4.rests[0] === "5", JSON.stringify(R.r4.rests));
    check("r4 own name of the rest row", /Rest \(5\)/.test(R.r4.text), R.r4.rests.join(","));
    // ---- r5 / r6
    check("r5 bw: cross-hatch pattern for unfavourable steps", R.r5.cross > 0);
    check("r5 neutral step in the bw neutral gray", R.r5.neutralFill > 0);
    check("r5 legend: cross chip, neutral chip, bw note", R.r5.lgCross && R.r5.lgNeutral && R.r5.note, JSON.stringify(R.r5));
    check("r6 classic bw: cross-hatched bars, ring heads, neutral legend", R.r6.cross > 0 && R.r6.ring > 0 && R.r6.lgNeutral, JSON.stringify(R.r6));
    // ---- r7
    check("r7 category blocks North, South, then the total", R.r7.heads.includes("North") && R.r7.heads.includes("South")
        && R.r7.heads.some(h => /^Total · /.test(h)), JSON.stringify(R.r7.heads));
    check("r7 no 'ignored' note with megaCategory on", !R.r7.catNote);
    // ---- r8
    check("r8 comment mode hint", R.r8.hint && /Comment mode/.test(R.r8.hint), R.r8.hint);
    check("r8 field comment and entered comment joined", R.r8.notes.some(t => /Two large licence deals in June · ✎ confirmed by sales/.test(t)), JSON.stringify(R.r8.notes));
    check("r8 entered comment without field comment", R.r8.notes.some(t => /^\D*✎ price increase from March/.test(t.replace(/^[①-⑳]\s*/, ""))), JSON.stringify(R.r8.notes));
    check("r8 labels clickable in comment mode", R.r8.labels > 5, String(R.r8.labels));
    // editor round trip: click the Licences label, type, save
    const ed = await page.evaluate(async () => {
        const st = document.getElementById("r8");
        window.__persist = [];
        const hit = [...st.querySelectorAll("[data-pnl-cmt]")].find(h => {
            const b = h.getBoundingClientRect();
            const lab = [...st.querySelectorAll('svg[data-pnl="mega-body"] text')].find(t => t.textContent.trim() === "Consulting");
            if (!lab) { return false; }
            const lb = lab.getBoundingClientRect();
            return lb.top >= b.top - 1 && lb.bottom <= b.bottom + 1;
        });
        if (!hit) { return { open: false }; }
        const b = hit.getBoundingClientRect();
        hit.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: b.left + 10, clientY: b.top + 5 }));
        const box = st.querySelector('[data-pnl="cmt-editor"]');
        if (!box) { return { open: false }; }
        const ta = box.querySelector("textarea");
        ta.value = "new contract model";
        box.querySelector('[data-pnl="cmt-save"]').click();
        await new Promise(r => setTimeout(r, 50));
        const p = window.__persist.find(x => x.id === "r8");
        return { open: true, closed: !st.querySelector('[data-pnl="cmt-editor"]'),
            persisted: p ? p.p.merge[0] : null,
            notes: [...st.querySelectorAll('[data-pnl="footnote"]')].map(li => li.textContent.trim()) };
    });
    check("r8 a label click opens the editor", ed.open);
    check("r8 save closes it and writes commentsPanel.userComments", ed.closed && ed.persisted && ed.persisted.objectName === "commentsPanel"
        && /"con":"new contract model"/.test(ed.persisted.properties.userComments), JSON.stringify(ed.persisted));
    check("r8 the new comment appears at once", (ed.notes || []).some(t => /new contract model/.test(t)), JSON.stringify(ed.notes));
    // ---- r9
    check("r9 placeholders resolved", !/\{(month|year|ytd|mon)\}/.test(R.r9.text) && /June 2026 · Jan\.\.Jun · AC vs PL/.test(R.r9.text), R.r9.text.slice(0, 300));
    check("r9 measure line with asterisk", /Income statement \(P&L\) in mEUR\*/.test(R.r9.text));
    check("r9 source line and footnote", /Source: SAP FI, consolidation · As of: 30 Nov 2026/.test(R.r9.footer) && /\* adjusted for exchange rates/.test(R.r9.footer)
        && /Report month Jun/.test(R.r9.footer), R.r9.footer);
    // ---- r10
    check("r10 high contrast: no cross-hatch", R.r10.cross === 0, String(R.r10.cross));
    check("r10 high contrast: davon row present", R.r10.rec != null);

    // ---- 1.11 focus survives the rebuild: Enter on a fold control (classic table r2)
    const fold = await page.evaluate(() => {
        const st = document.getElementById("r2");
        const el = st.querySelector('[data-pnl-kb="fold"]');
        if (!el) { return null; }
        const label = el.getAttribute("aria-label");
        el.focus();
        el.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        const a = document.activeElement;
        return { label, focused: !!a && st.contains(a) && a.getAttribute("data-pnl-kb") === "fold" && a.getAttribute("aria-label") === label,
            expanded: a ? a.getAttribute("aria-expanded") : null, wasConnected: el.isConnected };
    });
    check("focus stays on the fold control after the rebuild", fold && fold.focused && !fold.wasConnected, JSON.stringify(fold));
    // ---- 1.11 review (Fable) regressions
    const RV = await page.evaluate(() => {
        const st = (id) => document.getElementById(id);
        const segs = (id) => { const m = window.__visuals[id].wfSegs; const o = {}; m.forEach((v, k) => { o[k] = {}; v.forEach((s, id2) => { o[k][id2] = [s.s, s.e]; }); }); return o; };
        const r11 = st("r11").textContent;
        const r13rest = [...st("r13").querySelectorAll("[data-pnl-topn]")].map(r => [...r.children].map(c => c.textContent.trim()));
        return { r11other: (r11.match(/other \((\d)\)/) || [])[1] || null, r12: segs("r12"), r13rest };
    });
    check("review 1: a davon row never joins the ⚡ rest (other (2), not (3))", RV.r11other === "2", String(RV.r11other));
    const s12 = RV.r12["ytd:ac"] || {};
    check("review 2: a top-level davon row is no waterfall step (COGS 100 → 40)", !("exp" in s12) && s12.cogs && s12.cogs[0] === 100 && s12.cogs[1] === 40, JSON.stringify(RV.r12));
    check("review 4: the Top N rest row fills the category columns", RV.r13rest.length > 0 && RV.r13rest[0].filter(t => /\d/.test(t)).length >= 3, JSON.stringify(RV.r13rest));
    for (const id of ["r1", "r3", "r5", "r6", "r7", "r8", "r9", "r10"]) {
        const el = await page.$("#" + id);
        if (el) { await el.screenshot({ path: __dirname + "/w5-" + id + ".png" }); }
    }
    check("no page errors", errors === 0, String(errors));
    await browser.close();
    console.log(notes.join("\n"));
    if (failures.length) {
        console.error("\nFAILED:\n  " + failures.join("\n  "));
        process.exit(1);
    }
    console.log(`\n${notes.length} welle-5 checks passed — see test/w5-*.png`);
})();
