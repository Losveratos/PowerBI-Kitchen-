#!/usr/bin/env node
'use strict';
/* TMDL-Import im Browser (Playwright, Chromium headless, rund 5 s).

   A  Ordner *.SemanticModel/definition (database.tmdl, model.tmdl, tables/*.tmdl): Tabellen, Beschreibungen,
      mehrzeilige DAX, ```-Block, formatStringDefinition, Name aus database.tmdl
   B  TMDL-Skript als Einzeldatei über die Dateiauswahl (#fileTmdlSingle): createOrReplace, database und model
      eingerückt, Tabellen drei Ebenen tief. Muss dasselbe Modell liefern wie A, Toast mit den Zahlen
   C  Skript mit „model Model" und Tabellen zwei Ebenen tief, abgelegt auf der Ablagefläche (#modelDrop):
      kein Name im Skript, Nachfrage schlägt den Dateinamen vor
   Überall: keine Konsolenfehler, keine Seitenfehler.

   Fixtures: tests/mockup/tmdl.fixtures/ (synthetisch, kein Kundenmodell).

   node tests/mockup/tmdl-import.test.js [--quiet] [--headed] */

const fs = require('fs');
const path = require('path');
const { suite, loadPlaywright, startServer } = require('./lib/env');
const B = require('./lib/browser');

const S = suite('tmdl-import');
const FIX = path.join(__dirname, 'tmdl.fixtures');
const DEF = path.join(FIX, 'ordner', 'KitchenDemo.SemanticModel', 'definition');
const SCRIPT = path.join(FIX, 'skript', 'KitchenDemo.tmdl');
const SCRIPT2 = path.join(FIX, 'skript', 'Controlling.tmdl');

// Ordner wie beim Ziehen: Pfad relativ zum gezogenen Ordner, Inhalt als Text
function folderFiles() {
  const out = [];
  const walk = (dir, rel) => fs.readdirSync(dir, { withFileTypes: true }).forEach(d => {
    const p = path.join(dir, d.name), r = rel ? rel + '/' + d.name : d.name;
    if (d.isDirectory()) walk(p, r); else out.push({ name: d.name, path: 'KitchenDemo.SemanticModel/definition/' + r, text: fs.readFileSync(p, 'utf8') });
  });
  walk(DEF, '');
  return out;
}

const tablesOf = m => (m && m.tables || []).map(tb => ({ name: tb.name, desc: tb.desc, hidden: tb.hidden, columns: tb.columns, measures: tb.measures }));
const find = (m, tb, kind, name) => { const t = (m.tables || []).find(x => x.name === tb); return t && (t[kind] || []).find(x => x.name === name); };

(async () => {
  let pw;
  try { pw = loadPlaywright(); } catch (e) { S.ok(false, 'Playwright verfügbar', e.message); S.done(); return; }
  const srv = await startServer();
  const browser = await pw.chromium.launch({ headless: !process.argv.includes('--headed') });
  try {
    const { ctx, page, log } = await B.openTool(browser, srv.url);
    await page.waitForFunction(() => window.MK && typeof MK.ingestTmdlFiles === 'function');
    // Nachfrage zum Modellnamen mitschreiben und mit dem Vorschlag beantworten
    // Rückfrage als Dialog in der Seite (die Claude-App lässt window.prompt nicht zu): Vorschlag merken, mit OK bestätigen
    await page.evaluate(() => {
      window.__prompts = []; window.__native = 0; window.prompt = () => { window.__native++; return null; };
      new MutationObserver(() => document.querySelectorAll('dialog.mk-ask[open]:not([data-seen])').forEach(d => {
        d.dataset.seen = '1'; const inp = d.querySelector('input'); window.__prompts.push(inp ? inp.value : null);
        setTimeout(() => d.querySelector('[data-a="1"]').click(), 0);
      })).observe(document.body, { childList: true, subtree: true });
    });

    // ------------------------------------------------------------ A · Ordner
    S.section('A · Ordner *.SemanticModel/definition');
    const folder = await page.evaluate(async files => {
      const fl = files.map(f => { const x = new File([f.text], f.name); x.__mkPath = f.path; return x; });
      return MK.ingestTmdlFiles(fl, { parse: true });
    }, folderFiles());
    S.ok(folder && folder.tables && folder.tables.length === 2, 'A: zwei Tabellen', folder && JSON.stringify(folder).slice(0, 300));
    S.ok(folder.source === 'Kitchen Demo', 'A: Modellname aus database.tmdl', folder.source);
    const dat = (folder.tables || []).find(t => t.name === 'Datum') || {}, ums = (folder.tables || []).find(t => t.name === 'Umsatz') || {};
    S.ok(dat.columns && dat.columns.length === 3 && ums.columns && ums.columns.length === 3 && ums.measures && ums.measures.length === 3, 'A: 6 Spalten, 3 Measures',
      [dat.columns, ums.columns, ums.measures].map(x => (x || []).length).join('/'));
    S.ok(dat.desc === 'Kalender 2025 bis 2027, ein Tag je Zeile.' && ums.desc === 'Fakten aus der Fakturierung, eine Zeile je Rechnungsposition.', 'A: ///-Beschreibung vor der Tabelle', dat.desc + ' | ' + ums.desc);
    const ac = find(folder, 'Umsatz', 'measures', 'Umsatz AC') || {}, py = find(folder, 'Umsatz', 'measures', 'Umsatz PY') || {}, dpy = find(folder, 'Umsatz', 'measures', 'Δ PY %') || {};
    S.ok(ac.expr === 'SUM ( Umsatz[Betrag] )' && ac.desc === 'Nettoumsatz im Ist.' && ac.format === '#,0' && ac.folder === 'Umsatz', 'A: einzeiliges Measure mit Beschreibung, Format, Ordner', JSON.stringify(ac));
    S.ok(py.expr === 'CALCULATE (\n\t[Umsatz AC],\n\tSAMEPERIODLASTYEAR ( Datum[Datum] )\n)', 'A: mehrzeilige DAX', JSON.stringify(py.expr));
    S.ok(/^DIVIDE \(\n\t\[Umsatz AC\] - \[Umsatz PY\],\n\t\[Umsatz PY\]\n\)$/.test(dpy.expr || ''), 'A: ```-Block', JSON.stringify(dpy.expr));
    S.ok(dpy.formatDynamic === true && /^IF \(\n\tABS/.test(dpy.formatExpr || '') && /"0 %"\n\)$/.test(dpy.formatExpr || ''), 'A: formatStringDefinition mehrzeilig', JSON.stringify(dpy.formatExpr));
    const mnr = find(folder, 'Datum', 'columns', 'Monat Nr') || {}, jahr = find(folder, 'Datum', 'columns', 'Jahr') || {}, kanal = find(folder, 'Umsatz', 'columns', 'Kanal') || {}, brutto = find(folder, 'Umsatz', 'columns', 'Betrag brutto') || {};
    S.ok(mnr.hidden === true && mnr.type === 'int64' && jahr.desc === 'Kalenderjahr als Zahl.', 'A: ausgeblendete Spalte, Datentyp, Spaltenbeschreibung', JSON.stringify([mnr, jahr]));
    S.ok(kanal.desc === 'Vertriebsweg, z. B. "Online"' && brutto.expr === 'Umsatz[Betrag] * 1.19' && brutto.hidden === true, 'A: description-Eigenschaft und berechnete Spalte', JSON.stringify([kanal.desc, brutto]));
    S.ok(!(folder.tables || []).some(t => t.columns.some(c => /^(partition|annotation|source)/.test(c.name))), 'A: Partition und M-Ausdruck bleiben draußen');

    // ------------------------------------------------------------ B · Skript per Dateiauswahl
    S.section('B · TMDL-Skript als Einzeldatei (Dateiauswahl)');
    await page.evaluate(() => { window.__prompts = []; MK.toast(''); });
    await page.setInputFiles('#fileTmdlSingle', SCRIPT);
    await page.waitForFunction(() => MK.state.model && /KitchenDemo|Kitchen Demo/.test(MK.state.model.source || '') && (MK.state.model.tables || []).length > 0, null, { timeout: 5000 }).catch(() => {});
    const scr = await page.evaluate(() => ({ model: MK.state.model, toast: document.getElementById('toast').textContent, prompts: window.__prompts }));
    S.ok(scr.model && scr.model.tables && scr.model.tables.length === 2, 'B: zwei Tabellen', scr.toast);
    S.ok(JSON.stringify(tablesOf(scr.model)) === JSON.stringify(tablesOf(folder)), 'B: Skript liefert dasselbe Modell wie der Ordner',
      JSON.stringify(tablesOf(scr.model)).slice(0, 300));
    S.ok(scr.model.source === 'Kitchen Demo' && !scr.prompts.length, 'B: Modellname aus „database" im Skript, keine Nachfrage', scr.model.source + ' / ' + scr.prompts.join());
    S.ok(/^2 Tabellen, 3 Measures, 6 Spalten geladen/.test(scr.toast), 'B: Toast nennt Tabellen, Measures, Spalten', scr.toast);
    S.ok(!(scr.model.tables || []).some(t => /^(1a2b3c|Parameter)$/.test(t.name)), 'B: Beziehung und Ausdruck nach den Tabellen zählen nicht');

    // ------------------------------------------------------------ C · Skript mit model Model, abgelegt
    S.section('C · Skript mit „model Model" auf der Ablagefläche');
    await page.evaluate(() => { window.__prompts = []; });
    await page.evaluate(async ({ name, text }) => {
      const dt = new DataTransfer(); dt.items.add(new File([text], name));
      const el = document.getElementById('modelDrop'); el.scrollIntoView();
      el.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true }));
    }, { name: path.basename(SCRIPT2), text: fs.readFileSync(SCRIPT2, 'utf8') });
    await page.waitForFunction(() => MK.state.model && MK.state.model.source === 'Controlling', null, { timeout: 5000 }).catch(() => {});
    const drop = await page.evaluate(() => ({ model: MK.state.model, toast: document.getElementById('toast').textContent, prompts: window.__prompts }));
    S.ok(drop.prompts.length === 1 && drop.prompts[0] === 'Controlling', 'C: Nachfrage schlägt den Dateinamen vor', JSON.stringify(drop.prompts));
    S.ok(await page.evaluate(() => window.__native) === 0, 'C: kein window.prompt (Claude-App)');
    S.ok(drop.model && drop.model.source === 'Controlling', 'C: Modellname übernommen', drop.model && drop.model.source);
    S.ok(JSON.stringify(tablesOf(drop.model)) === JSON.stringify(tablesOf({ tables: [dat] })), 'C: Tabelle zwei Ebenen tief erkannt, gleich wie im Ordner', drop.toast);
    S.ok(/^1 Tabellen, 0 Measures, 3 Spalten geladen/.test(drop.toast), 'C: Toast', drop.toast);

    S.ok(!log.errors.length, 'keine Konsolen- oder Seitenfehler', log.errors.join(' | '));
    await ctx.close();
  } catch (e) { S.crash(e); }
  finally { await browser.close(); srv.close(); }
  S.done();
})();
