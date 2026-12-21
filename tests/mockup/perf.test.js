#!/usr/bin/env node
'use strict';
/* Leistung mit großen Modellen und langen Eingaben (Review C: E9, ReDoS in isTmdlScript).
   Node für A, sonst Playwright, Chromium headless, rund 30 s.

   A  isTmdlScript: 200 000 Zeilenumbrüche in unter 100 ms (vorher quadratisch: 20 000 brauchten 0,6 s), gleiche Erkennung;
      TMDL-Import mit so einer Datei läuft durch
   B  Verlauf mit großem Modell (1,2 MB JSON): 200 Schritte halten das Modell nicht 200-mal; Rückgängig nimmt Modellwechsel
      und eine Änderung am Modell an Ort und Stelle zurück, Wiederholen bringt sie wieder; alte Fassungen fallen weg
   C  Ziehen: je Mausschritt nur die Seite (kein Autosave, keine Panels), Loslassen speichert einmal und legt einen Schritt an
   D  Tippen: Autosave gedrosselt, aber sicher geschrieben nach kurzer Pause, beim Verlassen der Seite (pagehide, Neuladen)
      und beim Seitenwechsel; Speicher voll (W16) wird weiter gemeldet; „Neu laden" nach fremdem Tab überschreibt nichts

   Zeitgrenzen haben viel Luft (gemessen 2026-12: Ziehen 2,5 ms statt 44 ms je Schritt, Tippen 9 ms statt 61 ms);
   sie fangen den Rückfall auf „alles neu zeichnen und speichern", nicht Schwankungen der Maschine.

   node tests/mockup/perf.test.js [--quiet] [--headed] */

const fs = require('fs');
const path = require('path');
const { REPO, suite, loadPlaywright, startServer } = require('./lib/env');
const B = require('./lib/browser');

const S = suite('perf');
const LS = 'mockupkitchen.state.v1';
const settle = async page => { await page.waitForTimeout(600); await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); };
const med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];

// Großes Modell wie aus einem echten TMDL-Ordner: 40 Tabellen mit je 60 Spalten und 60 Measures, rund 1,2 MB JSON
const BIG_MODEL = `(() => {
  const tables = [];
  for (let i = 0; i < 40; i++) {
    const cols = [], ms = [];
    for (let j = 0; j < 60; j++) {
      cols.push({ name: 'Spalte ' + i + '_' + j, kind: 'column', type: 'string', desc: 'Beschreibung der Spalte ' + 'x'.repeat(60), hidden: false, format: '' });
      ms.push({ name: 'Kennzahl ' + i + '_' + j, kind: 'measure', type: 'measure', desc: 'Beschreibung', expr: 'CALCULATE ( SUM ( Fakt[Betrag] ), ALL ( Datum ) ) ' + 'y'.repeat(150), format: '#,0', hidden: false });
    }
    tables.push({ name: 'Tabelle ' + i, columns: cols, measures: ms, hidden: false, desc: '' });
  }
  return { tables, source: 'Gross', loadedAt: '2026-12-01T00:00:00.000Z', parser: 2 };
})()`;

(async () => {
  // ------------------------------------------------------------ A · ReDoS
  S.section('A · isTmdlScript ohne quadratische Laufzeit');
  {
    const src = fs.readFileSync(path.join(REPO, 'assets', 'mockup', 'app.js'), 'utf8');
    const m = src.match(/const isTmdlScript = (text => [^\n]*);[ \t]*$/m);
    S.ok(!!m, 'A: isTmdlScript in app.js gefunden');
    if (m) {
      const isScript = (0, eval)('(' + m[1] + ')');
      const big = 'table X\n' + '\n'.repeat(200000) + 'x';
      const t0 = process.hrtime.bigint(); const r = isScript(big); const ms = Number(process.hrtime.bigint() - t0) / 1e6;
      S.ok(ms < 100 && r === false, 'A: 200 000 Zeilenumbrüche in unter 100 ms (' + ms.toFixed(1) + ' ms)');
      const ws = ' \t'.repeat(50000) + '\n' + ' \t'.repeat(50000);
      const t1 = process.hrtime.bigint(); isScript(ws); const ms2 = Number(process.hrtime.bigint() - t1) / 1e6;
      S.ok(ms2 < 100, 'A: lange Leerzeichen-Zeilen in unter 100 ms (' + ms2.toFixed(1) + ' ms)');
      const cases = {
        script: ['createOrReplace\n\n\tdatabase Sales\n\t\tcompatibilityLevel: 1600\n', true],
        crlf: ['createOrReplace\r\n\r\n\tmodel Model\r\n', true],
        bom: ['\uFEFFcreateOrReplace\n\tdatabase X\n', true],
        indentedModel: ['\tmodel Model\n\t\tculture: de-DE\n\ttable A\n', true],
        tableFile: ['table Umsatz\n\tmeasure Summe = 1\n\tcolumn Datum\n', false],
        modelInTable: ['table A\n\tmodel x\n', false],
        empty: ['', false],
      };
      const bad = Object.entries(cases).filter(([, [txt, want]]) => isScript(txt) !== want).map(([k]) => k);
      S.ok(!bad.length, 'A: Erkennung unverändert (Skript, CRLF, BOM, Tabellendatei)', bad.join(', '));
    }
  }

  let pw; try { pw = loadPlaywright(); } catch (e) { S.skipped('Playwright fehlt: ' + e.message.split('\n')[0]); return S.done(); }
  const headed = process.argv.includes('--headed');
  const browser = await pw.chromium.launch({ headless: !headed, args: ['--enable-precise-memory-info', '--js-flags=--expose-gc'] });
  const srv = await startServer();
  try {
    {
      const { ctx, page, log } = await B.openTool(browser, srv.url);
      await settle(page);
      // A im Browser: TMDL-Datei mit 200 000 Leerzeilen über den echten Import. Chromium weicht bei übermäßigem Zurückspringen
      // auf eine lineare RegExp-Maschine aus, hier wäre auch die alte Fassung schnell; die Grenze sichert A in Node (wie Firefox, Safari).
      // Dieser Teil prüft, dass der Import mit so einer Datei durchläuft.
      {
        const r = await page.evaluate(async () => {
          const txt = 'table Umsatz\n\tmeasure Summe = SUM(Umsatz[Betrag])\n\tcolumn Betrag\n\t\tdataType: double\n' + '\n'.repeat(200000);
          const f = { name: 'Umsatz.tmdl', text: () => Promise.resolve(txt) };
          const t0 = performance.now(); const ok = await MK.ingestTmdlFiles([f], { source: 'Lang' }); const ms = performance.now() - t0;
          return { ok, ms, tables: MK.state.model.tables.length };
        });
        S.ok(r.ok !== false && r.tables === 1 && r.ms < 3000, 'A: TMDL-Import mit 200 000 Leerzeilen läuft durch (' + Math.round(r.ms) + ' ms)', JSON.stringify(r));
      }

      // ------------------------------------------------------------ B · Verlauf
      S.section('B · Verlauf mit großem Modell (E9)');
      const b = await page.evaluate(async src => {
        const gc = async () => { if (window.gc) { window.gc(); window.gc(); } await new Promise(r => setTimeout(r, 150)); };
        MK.reset(); MK.state.model = eval(src); MK.commit();
        const modelBytes = JSON.stringify(MK.state.model).length;
        await gc(); const m0 = performance.memory ? performance.memory.usedJSHeapSize : 0;
        const leaf = MK.leaves(MK.page().layout).find(l => l.visual);
        const t0 = performance.now();
        for (let i = 0; i < 200; i++) { MK.findNode(leaf.id).node.visual.title = 'Titel ' + i; MK.commit(); }
        const commitMs = (performance.now() - t0) / 200;
        await gc(); const m1 = performance.memory ? performance.memory.usedJSHeapSize : 0;
        return { modelBytes, commitMs, heapMB: m0 && window.gc ? (m1 - m0) / 1e6 : null, h: MK.historyStats() };
      }, BIG_MODEL);
      const total = b.h.stepChars + b.h.modelChars;
      S.ok(b.modelBytes > 1e6, 'B: Modell über 1 MB JSON (' + b.modelBytes + ')');
      S.ok(b.h.undo === 200 && b.h.models <= 2, 'B: 200 Schritte, höchstens zwei Modellfassungen gemerkt', JSON.stringify(b.h));
      // vorher: jeder Schritt mit Modell, 200 × 1,2 MB = 240 MB Zeichen
      S.ok(total < 10 * b.modelBytes, 'B: Verlauf unter dem Zehnfachen des Modells (' + (total / 1e6).toFixed(1) + ' MB Zeichen, vorher rund ' + Math.round(200 * b.modelBytes / 1e6) + ' MB)');
      if (b.heapMB == null) S.skipped('B: Speichermessung (performance.memory/gc fehlt)');
      else S.ok(b.heapMB < 100, 'B: Speicherzuwachs nach 200 Schritten unter 100 MB (' + b.heapMB.toFixed(1) + ' MB, vorher rund 500 MB)');
      S.ok(b.commitMs < 120, 'B: ein Schritt mit großem Modell unter 120 ms (' + b.commitMs.toFixed(1) + ' ms)');

      // Rückgängig über Modellwechsel und Modelländerung an Ort und Stelle
      const u = await page.evaluate(() => {
        const click = id => document.getElementById(id).click();
        const leaf = MK.leaves(MK.page().layout).find(l => l.visual), title = () => MK.findNode(leaf.id).node.visual.title;
        const sig = () => MK.state.model.source + ':' + MK.state.model.tables.length;
        const out = {};
        MK.findNode(leaf.id).node.visual.title = 'Vor dem Wechsel'; MK.commit();
        MK.state.model = { tables: [{ name: 'Klein', columns: [{ name: 'A', kind: 'column', type: 'string' }], measures: [] }], source: 'Klein', loadedAt: '2026-12-02T00:00:00.000Z', parser: 2 }; MK.commit();
        MK.findNode(leaf.id).node.visual.title = 'Nach dem Wechsel'; MK.commit();
        out.after = sig() + '|' + title();
        click('btnUndo'); out.u1 = sig() + '|' + title();
        click('btnUndo'); out.u2 = sig() + '|' + title();
        click('btnRedo'); out.r1 = sig() + '|' + title();
        click('btnRedo'); out.r2 = sig() + '|' + title();
        // an Ort und Stelle: Spalte umbenennen und Quelle ändern, dann Rückgängig
        MK.state.model.tables[0].columns[0].name = 'B'; MK.state.model.source = 'Umbenannt'; MK.commit();
        out.inplace = MK.state.model.source + ':' + MK.state.model.tables[0].columns[0].name;
        click('btnUndo'); out.inplaceUndo = MK.state.model.source + ':' + MK.state.model.tables[0].columns[0].name;
        click('btnRedo'); out.inplaceRedo = MK.state.model.source + ':' + MK.state.model.tables[0].columns[0].name;
        out.h = MK.historyStats();
        // Modellliste folgt dem Rückgängig (Liste wird nur bei Änderung neu gebaut)
        click('btnUndo'); click('btnUndo'); click('btnUndo');
        out.list = document.querySelectorAll('#modelList .fchip').length; out.listSig = sig();
        click('btnRedo'); click('btnRedo'); click('btnRedo');
        out.list2 = document.querySelectorAll('#modelList .fchip').length;
        return out;
      });
      S.ok(u.after === 'Klein:1|Nach dem Wechsel' && u.u1 === 'Klein:1|Vor dem Wechsel' && u.u2 === 'Gross:40|Vor dem Wechsel', 'B: Rückgängig holt das große Modell zurück', JSON.stringify(u));
      S.ok(u.r1 === 'Klein:1|Vor dem Wechsel' && u.r2 === 'Klein:1|Nach dem Wechsel', 'B: Wiederholen bringt den Modellwechsel wieder', JSON.stringify([u.r1, u.r2]));
      S.ok(u.inplace === 'Umbenannt:B' && u.inplaceUndo === 'Klein:A' && u.inplaceRedo === 'Umbenannt:B', 'B: Änderung am Modell an Ort und Stelle: Rückgängig und Wiederholen', JSON.stringify([u.inplace, u.inplaceUndo, u.inplaceRedo]));
      S.ok(u.h.models <= 3, 'B: nur erreichbare Modellfassungen gemerkt', JSON.stringify(u.h));
      S.ok(u.listSig === 'Gross:40' && u.list > 100 && u.list2 < u.list, 'B: Modellliste folgt Rückgängig und Wiederholen', JSON.stringify([u.listSig, u.list, u.list2]));
      const pr = await page.evaluate(src => {
        for (let i = 0; i < 6; i++) { const m = eval(src); m.source = 'Fassung ' + i; MK.state.model = m; MK.commit(); }
        const a = MK.historyStats(); MK.reset(); const b = MK.historyStats();
        return { a, b };
      }, BIG_MODEL);
      S.ok(pr.b.models <= 2 && pr.b.undo === 1, 'B: nach „Neu" fallen die alten Fassungen weg', JSON.stringify(pr));

      // ------------------------------------------------------------ C · Ziehen
      S.section('C · Ziehen zeichnet nur die Seite');
      const c = await page.evaluate(async src => {
        MK.reset(); MK.state.model = eval(src); MK.commit();
        let writes = 0; const orig = Storage.prototype.setItem;
        Storage.prototype.setItem = function (k, v) { if (k === 'mockupkitchen.state.v1') writes++; return orig.call(this, k, v); };
        let panelMut = 0; const mo = new MutationObserver(recs => { panelMut += recs.length; });
        ['#insEl', '#modelList', '#pageList', '.pagebar'].forEach(q => { const el = document.querySelector(q); if (el) mo.observe(el, { childList: true, subtree: true }); });
        let changed = 0; const onCh = () => changed++; window.addEventListener('mk:changed', onCh);
        const g = document.querySelector('#page [data-gutter]'); if (!g) return { err: 'kein Zwischenraum' };
        const rc = g.getBoundingClientRect(), horiz = g.classList.contains('v');
        const ev = (type, x, y, tgt) => (tgt || window).dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }));
        const x0 = rc.left + rc.width / 2, y0 = rc.top + rc.height / 2;
        const undo0 = MK.historyStats().undo, before = JSON.stringify(MK.page().layout);
        ev('mousedown', x0, y0, g); const steps = [];
        for (let i = 1; i <= 25; i++) { const t = performance.now(); ev('mousemove', horiz ? x0 + i * 3 : x0, horiz ? y0 : y0 + i * 3); steps.push(performance.now() - t); }
        await new Promise(r => setTimeout(r, 0)); mo.takeRecords();
        const during = { writes, panelMut, changed };
        ev('mouseup', x0, y0);
        await new Promise(r => setTimeout(r, 50));
        const after = { writes, changed, undo: MK.historyStats().undo - undo0, moved: JSON.stringify(MK.page().layout) !== before };
        mo.disconnect(); window.removeEventListener('mk:changed', onCh); Storage.prototype.setItem = orig;
        document.getElementById('btnUndo').click();
        const back = JSON.stringify(MK.page().layout) === before;
        return { during, after, back, steps };
      }, BIG_MODEL);
      if (c.err) S.ok(false, 'C: ' + c.err);
      else {
        S.ok(c.during.writes === 0 && c.during.panelMut === 0, 'C: beim Ziehen kein Autosave und keine Panels neu', JSON.stringify(c.during));
        S.ok(c.after.moved && c.after.writes === 1 && c.after.undo === 1 && c.after.changed >= 1, 'C: Loslassen speichert einmal, meldet die Änderung und legt einen Schritt an', JSON.stringify(c.after));
        S.ok(c.back, 'C: Rückgängig nimmt das Ziehen zurück');
        S.ok(med(c.steps) < 25, 'C: Mausschritt mit großem Modell im Mittel unter 25 ms (' + med(c.steps).toFixed(1) + ' ms, vorher rund 44 ms)', c.steps.map(x => x.toFixed(1)).join(' '));
      }

      // ------------------------------------------------------------ D · Tippen
      S.section('D · Tippen: Autosave gedrosselt, aber sicher');
      const leafId = await page.evaluate(() => { const l = MK.leaves(MK.page().layout).find(x => x.visual); MK.selectTile(l.id); return l.id; });
      const d = await page.evaluate(async () => {
        let writes = 0; const orig = Storage.prototype.setItem;
        Storage.prototype.setItem = function (k, v) { if (k === 'mockupkitchen.state.v1') writes++; return orig.call(this, k, v); };
        const inp = document.querySelector('#insEl [data-vk="title"]'); inp.value = ''; const typ = [];
        for (let i = 0; i < 20; i++) { inp.value += 'a'; const t = performance.now(); inp.dispatchEvent(new Event('input', { bubbles: true })); typ.push(performance.now() - t); }
        const writesNow = writes;
        const saved = () => { const l = MK.leaves(JSON.parse(localStorage.getItem('mockupkitchen.state.v1')).pages.find(p => p.id === MK.state.cur).layout); return l.map(x => x.visual && x.visual.title).join('|'); };
        const savedNow = saved().includes('a'.repeat(20));
        await new Promise(r => setTimeout(r, 700));
        const savedLater = saved().includes('a'.repeat(20)), writesLater = writes;
        // Seite verlassen: pagehide schreibt sofort
        inp.value += 'b'; inp.dispatchEvent(new Event('input', { bubbles: true }));
        const beforeHide = saved().includes('a'.repeat(20) + 'b'); window.dispatchEvent(new Event('pagehide')); const afterHide = saved().includes('a'.repeat(20) + 'b');
        Storage.prototype.setItem = orig;
        return { typ, writesNow, savedNow, savedLater, writesLater, beforeHide, afterHide };
      });
      S.ok(d.writesNow <= 1 && !d.savedNow, 'D: 20 Anschläge schreiben höchstens einmal sofort', JSON.stringify({ w: d.writesNow, s: d.savedNow }));
      S.ok(d.savedLater && d.writesLater <= 2, 'D: nach kurzer Pause ist der Text gesichert', JSON.stringify({ s: d.savedLater, w: d.writesLater }));
      S.ok(!d.beforeHide && d.afterHide, 'D: pagehide schreibt den letzten Anschlag sofort', JSON.stringify([d.beforeHide, d.afterHide]));
      S.ok(med(d.typ) < 30, 'D: Anschlag mit großem Modell im Mittel unter 30 ms (' + med(d.typ).toFixed(1) + ' ms, vorher rund 61 ms)', d.typ.map(x => x.toFixed(1)).join(' '));
      // Seitenwechsel: ausstehendes Speichern wird vor dem Wechsel geschrieben
      const sw = await page.evaluate(() => {
        const cur = MK.state.cur; if (MK.state.pages.length < 2) document.getElementById('btnAddPage').click();
        MK.gotoPage(cur); MK.selectTile(MK.leaves(MK.page().layout).find(x => x.visual).id);
        const inp = document.querySelector('#insEl [data-vk="title"]'); inp.value = 'Seitenwechsel'; inp.dispatchEvent(new Event('input', { bubbles: true }));
        const other = MK.state.pages.find(p => p.id !== cur).id; MK.gotoPage(other);
        const st = JSON.parse(localStorage.getItem('mockupkitchen.state.v1'));
        return { cur: st.cur === other, title: MK.leaves(st.pages.find(p => p.id === cur).layout).some(l => l.visual && l.visual.title === 'Seitenwechsel') };
      });
      S.ok(sw.cur && sw.title, 'D: Seitenwechsel schreibt sofort, mit dem eben getippten Text', JSON.stringify(sw));
      // Neuladen direkt nach dem Tippen: nichts geht verloren
      await page.evaluate(id => { MK.gotoPage(MK.state.pages[0].id); MK.selectTile(id); }, leafId);
      await page.evaluate(() => { const inp = document.querySelector('#insEl [data-vk="title"]'); inp.value = 'Kurz vor dem Neuladen'; inp.dispatchEvent(new Event('input', { bubbles: true })); });
      await page.reload({ waitUntil: 'load' }); await settle(page);
      const rl = await page.evaluate(id => { const n = MK.findNode(id); return n && n.node.visual && n.node.visual.title; }, leafId);
      S.ok(rl === 'Kurz vor dem Neuladen', 'D: Neuladen direkt nach dem Tippen behält den Text', rl);
      // Speicher voll (W16) auch beim gedrosselten Schreiben
      await page.evaluate(key => { const orig = Storage.prototype.setItem; window.__origSet = orig; Storage.prototype.setItem = function (k, v) { if (k === key) throw new DOMException('voll', 'QuotaExceededError'); return orig.call(this, k, v); }; }, LS);
      await page.evaluate(id => { MK.selectTile(id); const inp = document.querySelector('#insEl [data-vk="title"]'); inp.value += ' voll'; inp.dispatchEvent(new Event('input', { bubbles: true })); }, leafId);
      await page.waitForTimeout(700);
      const q = await page.evaluate(() => { const e = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(e); return { btn: document.getElementById('btnSave').classList.contains('unsaved'), toast: document.getElementById('toast').textContent, warn: e.defaultPrevented }; });
      S.ok(q.btn && /Nicht gesichert/.test(q.toast) && q.warn, 'D: Speicher voll beim Tippen: Hinweis, Markierung, Warnung beim Schließen (W16)', JSON.stringify(q));
      await page.evaluate(() => { Storage.prototype.setItem = window.__origSet; const inp = document.querySelector('#insEl [data-vk="title"]'); inp.value += '!'; inp.dispatchEvent(new Event('input', { bubbles: true })); });
      await page.waitForTimeout(700);
      S.ok(!(await page.evaluate(() => document.getElementById('btnSave').classList.contains('unsaved'))), 'D: wieder Platz: Markierung weg');
      // zweiter Tab schreibt, hier steht noch ein Speichern aus: „Neu laden" holt den fremden Stand, statt ihn zu überschreiben
      await page.evaluate(id => { MK.selectTile(id); const inp = document.querySelector('#insEl [data-vk="title"]'); inp.value = 'Tab 1 tippt'; inp.dispatchEvent(new Event('input', { bubbles: true })); }, leafId);
      const p2 = await ctx.newPage(); await p2.goto(srv.url + 'mockup-kitchen.html', { waitUntil: 'load' }); await settle(p2);
      await p2.evaluate(() => { MK.state.name = 'Aus Tab 2'; MK.commit(); });
      await page.waitForFunction(() => /anderen Tab|other tab/.test(document.getElementById('toast').textContent), null, { timeout: 3000 }).catch(() => {});
      const hasBtn = await page.evaluate(() => !!document.querySelector('#toast button'));
      if (hasBtn) {
        await Promise.all([page.waitForNavigation({ waitUntil: 'load' }), page.click('#toast button')]);
        await settle(page);
        S.ok(await page.evaluate(() => MK.state.name) === 'Aus Tab 2', 'D: „Neu laden" mit ausstehendem Speichern holt den Stand des anderen Tabs');
      } else S.ok(false, 'D: Hinweis „anderer Tab" erscheint');
      await p2.close();
      S.ok(!log.errors.filter(e => /^pageerror/.test(e)).length, 'keine Seitenfehler', log.errors.join(' | '));
      await ctx.close();
    }
  } catch (e) { S.crash(e); }
  finally { await browser.close(); await srv.close(); }
  S.done();
})();
