#!/usr/bin/env node
'use strict';
/* Einstieg „Bestehendes Projekt“ im Browser (standards.js, 0.16.0).
   Der Ordner kommt als Ersatz für FileSystemDirectoryHandle aus tests/mockup/fixtures/altbericht (Vertrieb, Standard-Visuals,
   ohne Kopfband und Raster), so läuft derselbe Weg wie nach showDirectoryPicker.
   Geprüft: vierte Karte im Einstieg, Einlesen mit Modell (PBIP und Fabric App, fremd und von dwg), Dialog mit Rahmen- und Visual-Vorschlägen, Übernehmen als ein
   Rückgängig-Schritt, Seiten mit Namenszusatz und ohne pbir-Zuordnung (neue Seiten im Projekt), ChartKitchen statt
   Standard-Visual, Slicer im Filterpanel, Pixelraster an, Vorher und nachher, Strg+Z holt den eingelesenen Stand zurück,
   Abwählen der Farben behält die Gestaltung des Berichts, keine Konsolenfehler.
   node tests/mockup/standards.test.js [--quiet] [--shots <ordner>] */
const fs = require('fs');
const path = require('path');
const { REPO, suite, loadPlaywright, startServer, artifactDir } = require('./lib/env');
const B = require('./lib/browser');

const S = suite('standards');
const FIX = path.join(REPO, 'tests', 'mockup', 'fixtures', 'altbericht');
const shotsArg = process.argv.indexOf('--shots');
const SHOTS = shotsArg > 0 ? process.argv[shotsArg + 1] : artifactDir('standards');

function tree(dir) {
  const out = { name: path.basename(dir), dirs: {}, files: {} };
  fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.dirs[e.name] = tree(p); else out.files[e.name] = fs.readFileSync(p, 'utf8');
  });
  return out;
}

// Im Browser: Ordner-Ersatz wie in mockup-app/claude-app.js (fsDir), aus dem JSON-Baum
const FAKE_DIR = `window.__fakeDir = function mk(t) {
  return { kind: 'directory', name: t.name,
    async getDirectoryHandle(n) { if (!t.dirs[n]) { const e = new Error('NotFound: ' + n); e.name = 'NotFoundError'; throw e; } return mk(t.dirs[n]); },
    async getFileHandle(n) { if (!(n in t.files)) { const e = new Error('NotFound: ' + n); e.name = 'NotFoundError'; throw e; } return { kind: 'file', name: n, getFile: async () => new File([t.files[n]], n) }; },
    async *entries() { for (const n of Object.keys(t.dirs)) yield [n, mk(t.dirs[n])]; for (const n of Object.keys(t.files)) yield [n, { kind: 'file', name: n, getFile: async () => new File([t.files[n]], n) }]; } };
};`;

(async () => {
  if (!fs.existsSync(FIX)) { require('child_process').execFileSync(process.execPath, [path.join(FIX, '..', 'make-altbericht.js')]); }
  let pw;
  try { pw = loadPlaywright(); } catch (e) { S.ok(false, 'Playwright verfügbar', e.message); S.done(); return; }
  const srv = await startServer();
  const browser = await pw.chromium.launch();
  const T = tree(FIX);
  try {
    const { ctx, page, log } = await B.openTool(browser, srv.url, { viewport: { width: 1440, height: 900 }, scale: shotsArg > 0 ? 2 : 1 });
    await page.addScriptTag({ content: FAKE_DIR });

    S.section('Einstieg');
    await B.waitOpen(page, 'dlgStart', 6000);
    const ways = await page.$$eval('#dlgStart [data-way]', els => els.map(e => e.dataset.way));
    S.ok(ways.join() === 'resume,wizard,kitchen,existing', 'vier Wege, „Bestehendes Projekt“ zuletzt', ways.join());
    await page.click('#dlgStart [data-way="existing"]');
    const go = await page.textContent('#mksGo');
    S.ok(/Projektordner/.test(go), 'Knopf „Projektordner wählen …“', go);
    S.ok(/Fabric App .*rayfin\.yml/.test(await page.textContent('#dlgStart .mks-x')), 'Hinweis nennt Fabric Apps (rayfin.yml)');
    await page.screenshot({ path: path.join(SHOTS, 'einstieg.png') });
    await page.click('#mksClose');

    S.section('Einlesen');
    const info = await page.evaluate(async t => { const r = await window.MK_STD.importDir(window.__fakeDir(t)); return r; }, T);
    S.ok(info.pages === 3 && info.tables >= 6, 'drei Seiten und das Modell eingelesen', JSON.stringify(info));
    await B.waitOpen(page, 'dlgStd');
    const frame = await page.$$eval('#dlgStd [data-k^="f:"]', els => els.map(e => e.dataset.k.slice(2)));
    const latOn = await page.evaluate(() => !!(window.MK.state.pixel && window.MK.state.pixel.mode === 'lattice'));
    S.ok(['header', 'nav', 'filter', 'footer'].every(c => frame.includes(c)) && (latOn || frame.includes('grid')), 'Rahmen-Befunde: Kopfband, Navigation, Filter, Fußleiste, Raster (falls aus)', frame.join() + ' raster ' + latOn);
    S.ok(frame.includes('gaps'), 'Lücken der Seiten als Befund', frame.join());
    const items = await page.$$eval('#dlgStd [data-k^="i:"]', els => els.length);
    S.ok(items >= 12, 'Vorschläge für Visuals und Slicer', items);
    const txt = await page.textContent('#dlgStdBody');
    S.ok(/AC\/PY/.test(txt) && /Kontenzeilen/.test(txt) && /Längen/.test(txt), 'Begründungen: Szenario AC/PY, GuV erkannt, Balken statt Kreis');
    await page.screenshot({ path: path.join(SHOTS, 'vorschlaege.png') });

    S.section('Übernehmen');
    const pre = await page.evaluate(() => JSON.stringify(window.MK.state.pages));
    await page.click('#stdGo');
    await page.waitForFunction(() => !!document.querySelector('#dlgStd .cmp'));
    const st = await page.evaluate(() => {
      const s = window.MK.state; const vs = []; s.pages.forEach(p => window.MK.leaves(p.layout).forEach(l => { if (l.visual) vs.push(l.visual); }));
      return { names: s.pages.map(p => p.name), pbir: s.pages.some(p => p.pbir) || vs.some(v => v.pbir), framed: s.pages.every(p => p.framedFrom && p.framedFrom.page),
        kinds: vs.map(v => v.kind + ':' + v.engine), header: s.chrome.header.on, nav: s.chrome.header.navOn, filter: s.chrome.filter.on, fields: s.chrome.filter.fields.map(f => f.name),
        footer: s.chrome.footer.on, pixel: s.pixel && s.pixel.mode, surface: s.design.surface, scen: vs.filter(v => v.kind === 'columns').map(v => v.scenario) };
    });
    S.ok(st.names.every(n => / \(Standard\)$/.test(n)), 'Seiten mit Namenszusatz (Standard)', st.names.join());
    S.ok(!st.pbir && st.framed, 'keine pbir-Zuordnung mehr, Herkunft in framedFrom (neue Seiten im Projekt)');
    S.ok(!st.kinds.some(k => /^(ncolumn|nbar|nline|pie|ndonut|treemap|card|gauge|multirow|matrix|slicer):native$/.test(k)), 'keine Standard-Visuals mehr', st.kinds.join());
    S.ok(st.kinds.includes('pnl:custom') && st.kinds.includes('columns:ck') && st.kinds.includes('kpi:ck'), 'GuV, ChartKitchen-Säulen und KPI-Karten', st.kinds.join());
    S.ok(st.scen.includes('AC/PY'), 'Säulen mit Szenario AC/PY', st.scen.join());
    S.ok(st.header && st.nav && st.filter && st.footer, 'Kopfband mit Navigation, Filterpanel, Fußleiste');
    S.ok(st.fields.includes('Jahr') && st.fields.includes('Region'), 'Slicer im Filterpanel', st.fields.join());
    S.ok(st.pixel === 'lattice' && st.surface === 'kitchen', 'Pixelraster an, Farben DatenWG', st.pixel + ' ' + st.surface);
    // Hinweise (warn, z. B. fast gleich breite Spalten) sind Gestaltungsfragen, keine Rasterfehler
    const gcf = await page.evaluate(() => window.MK.state.pages.map(p => window.MK.gridCheck(p).findings.filter(f => f.level !== 'warn')));
    S.ok(gcf.every(f => !f.length), 'Pixelraster ohne Fehler auf allen Seiten', JSON.stringify(gcf).slice(0, 400));
    const imgs = await page.$$eval('#dlgStd .cmp .img', els => els.map(e => !!e.querySelector('svg')));
    S.ok(imgs.length === 2 && imgs.every(Boolean), 'Vorher und nachher als Bild');
    await page.screenshot({ path: path.join(SHOTS, 'vorher-nachher.png') });
    await page.click('#dlgStd [data-cmp]:nth-child(2)');
    await page.screenshot({ path: path.join(SHOTS, 'vorher-nachher-ergebnis.png') });
    await page.click('#dlgStd .dlg-foot [data-close]');
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(SHOTS, 'editor.png') });

    S.section('Rückgängig');
    await page.click('#btnUndo');
    const back = await page.evaluate(() => JSON.stringify(window.MK.state.pages));
    S.ok(back === pre, 'Strg+Z holt den eingelesenen Stand in einem Schritt zurück');
    const cmpBtn = await page.$eval('#btnStdCmp', b => !b.hidden);
    S.ok(cmpBtn, 'Knopf „Vorher und nachher“ im Reiter Bericht');

    S.section('Kunden-CI behalten');
    await page.evaluate(() => { window.MK.state.design.surface = 'custom'; window.MK.state.design.header = 'custom'; window.MK.state.design.headerBg = '#123456'; window.MK.commit(); window.MK_STD.open({ keepColors: true }); });
    const colorsOff = await page.$eval('#dlgStd [data-k="f:colors"]', e => !e.checked);
    S.ok(colorsOff, 'Farben abgewählt, wenn die CI bleiben soll');
    await page.click('#stdGo');
    await page.waitForFunction(() => !!document.querySelector('#dlgStd .cmp'));
    const d = await page.evaluate(() => window.MK.state.design.headerBg);
    S.ok(d === '#123456', 'Farbe des Berichts bleibt', d);
    await page.click('#dlgStd .dlg-foot [data-close]');

    S.section('Fabric App, fremd (genähert)');
    const RF = path.join(FIX, '..', 'rayfin-fremd');
    if (!fs.existsSync(RF)) require('child_process').execFileSync(process.execPath, [path.join(FIX, '..', 'make-rayfin.js')]);
    const ri = await page.evaluate(async t => window.MK_STD.importDir(window.__fakeDir(t)), tree(RF));
    S.ok(ri.kind === 'foreign' && ri.pages === 2 && ri.tables >= 6, 'App mit Modell eingelesen: zwei Seiten', JSON.stringify({ k: ri.kind, p: ri.pages, t: ri.tables }));
    await B.waitOpen(page, 'dlgStd', 4000);
    const hint = await page.$eval('#dlgStd details.hints', e => ({ open: e.open, n: e.querySelectorAll('li').length, txt: e.textContent }));
    S.ok(hint.open && hint.n >= 3 && /genähert/.test(hint.txt) && /Marge/.test(hint.txt), 'Hinweise zum Einlesen offen: genähert, Ausdruck in der Abfrage', hint.txt.slice(0, 200));
    const rv = await page.evaluate(() => { const s = window.MK.state; const vs = []; s.pages.forEach(p => window.MK.leaves(p.layout).forEach(l => { if (l.visual) vs.push(l.visual); }));
      return { rayfin: s.pages.every(p => p.rayfin && !p.pbir), notes: vs.every(v => /Genähert aus .*\.(dax|tsx)/.test(v.notes || '')), meas: vs.flatMap(v => Object.values(v.roles).flat()).filter(f => f.kind === 'measure').map(f => f.table) }; });
    S.ok(rv.rayfin, 'Seiten mit Herkunft rayfin, ohne pbir');
    S.ok(rv.notes, 'jede Kachel mit Quelle in der Notiz');
    S.ok(rv.meas.length && rv.meas.filter(x => x === 'Kennzahlen').length >= rv.meas.length - 1, 'Kennzahlen aus dem Modell zugeordnet', rv.meas.join());
    await page.screenshot({ path: path.join(SHOTS, 'rayfin-hinweise.png') });
    await page.click('#stdGo');
    await page.waitForFunction(() => !!document.querySelector('#dlgStd .cmp'));
    const rf = await page.evaluate(() => { const s = window.MK.state; const vs = []; s.pages.forEach(p => window.MK.leaves(p.layout).forEach(l => { if (l.visual) vs.push(l.visual); }));
      return { name: s.name, pages: s.pages.map(p => p.name), framed: s.pages.every(p => p.framedFrom && p.framedFrom.rayfin && !p.rayfin), kinds: vs.map(v => v.kind + ':' + v.engine) }; });
    S.ok(/ \(Standard\)$/.test(rf.name), 'App-Name mit Zusatz (neue App neben der alten)', rf.name);
    S.ok(rf.pages.every(n => / \(Standard\)$/.test(n)) && rf.framed, 'Seiten mit Zusatz, Herkunft in framedFrom.rayfin', rf.pages.join());
    S.ok(!rf.kinds.some(k => /:native$/.test(k) && !/^table:/.test(k)), 'keine Standard-Visuals mehr (außer Tabelle)', rf.kinds.join());
    await page.screenshot({ path: path.join(SHOTS, 'rayfin-nachher.png') });
    await page.click('#dlgStd .dlg-foot [data-close]');

    S.section('Fabric App von dwg');
    const rd = await page.evaluate(async t => window.MK_STD.importDir(window.__fakeDir(t)), tree(path.join(FIX, '..', 'rayfin-dwg')));
    S.ok(rd.kind === 'dwg' && rd.pages === 2, 'dwg-App eingelesen', JSON.stringify(rd));
    await B.waitOpen(page, 'dlgStd', 4000);
    const dd = await page.evaluate(() => ({ f: window.MK.state.chrome.filter, h: (document.querySelector('#dlgStd details.hints') || {}).textContent || '' }));
    S.ok(dd.f.on && dd.f.fields.some(x => x.name === 'Region'), 'Slicer der App im Filterpanel');
    S.ok(/dwg mockup export --app/.test(dd.h), 'Hinweis auf den exakten Weg über dwg', dd.h.slice(0, 160));
    await page.click('#dlgStd .dlg-foot [data-close]');

    S.section('Englisch');
    await page.evaluate(() => window.MK.setLang('en'));
    await page.evaluate(() => window.MK_START.open('new'));
    await B.waitOpen(page, 'dlgStart');
    const en = await page.textContent('#dlgStart [data-way="existing"]');
    S.ok(/Existing project/.test(en), 'Karte auf Englisch', en);
    await page.click('#mksClose');

    const errs = log.errors.filter(e => !/favicon/.test(e));
    S.ok(!errs.length, 'keine Konsolenfehler', errs.join(' | '));
    S.ok(!log.foreign.length, 'keine fremden Server', log.foreign.join(' | '));
    await ctx.close();
  } catch (e) { S.crash(e); }
  finally { await browser.close(); await srv.close(); }
  S.done();
})();
