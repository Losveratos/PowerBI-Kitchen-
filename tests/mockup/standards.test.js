#!/usr/bin/env node
'use strict';
/* Einstieg „Bestehendes Projekt“ im Browser (standards.js, 0.16.0).
   Der Ordner kommt als Ersatz für FileSystemDirectoryHandle aus tests/mockup/fixtures/altbericht (Vertrieb, Standard-Visuals,
   ohne Kopfband und Raster), so läuft derselbe Weg wie nach showDirectoryPicker.
   Geprüft: vierte Karte im Einstieg, Einlesen mit Modell (PBIP und Fabric App, fremd und von dwg), Dialog mit Rahmen- und Visual-Vorschlägen, Übernehmen als ein
   Rückgängig-Schritt, Seiten mit Namenszusatz und ohne pbir-Zuordnung (neue Seiten im Projekt), ChartKitchen statt
   Standard-Visual, Slicer im Filterpanel, Pixelraster an, Vorher und nachher, Strg+Z holt den eingelesenen Stand zurück,
   Abwählen der Farben behält die Gestaltung des Berichts, keine Konsolenfehler.
   Review 12/2026: Karte 1 „Projektdatei öffnen“ (W10), Fehler im Kasten der Karte (W9), ohne Ordnerzugriff Knopf aus (W18),
   Navigation im Kopfband auch in der Spec (W1), ohne Datenmodell kein altes Modell und keine fehlenden Felder (W5), Hinweis beim
   Ordner .Report, Knopf und Meldung zählen gleich (W14), verlustbehaftete Vorschläge nicht vorgewählt (B22), nur geänderte Seiten
   gerahmt und eindeutig benannt (W6, H3), Vergleich groß, ohne Editor-Abzeichen und weg nach Strg+Z (W13), Abschnitt im Reiter
   Zonen auch im Modus Einfach (W12), Texte der Fabric App (W19).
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
    // Über evaluate statt addScriptTag: die CSP der Seite (script-src 'self') sperrt Inline-Skripte
    await page.evaluate(FAKE_DIR);

    S.section('Einstieg');
    await B.waitOpen(page, 'dlgStart', 6000);
    const ways = await page.$$eval('#dlgStart [data-way]', els => els.map(e => e.dataset.way));
    S.ok(ways.join() === 'resume,wizard,kitchen,existing', 'vier Wege, „Bestehendes Projekt“ zuletzt', ways.join());
    const c1 = await page.textContent('#dlgStart [data-way="resume"] b');
    S.ok(c1 === 'Projektdatei öffnen', 'W10: Karte 1 heißt „Projektdatei öffnen“ (nur .mockup.json)', c1);
    await page.click('#dlgStart [data-way="resume"]');
    const x1 = await page.textContent('#dlgStart .mks-x');
    S.ok(!/PBIP|Power-BI-Bericht einlesen …/.test(await page.textContent('#dlgStart [data-way="resume"]')) && /Fabric App/.test(x1) && !!(await page.$('#dlgStart [data-goway="existing"]')), 'W10: Berichte und Apps gehen über „Bestehendes Projekt“ (Verweis)', x1);
    await page.click('#dlgStart [data-way="existing"]');
    const go = await page.textContent('#mksGo');
    S.ok(/Projektordner/.test(go), 'Knopf „Projektordner wählen …“', go);
    S.ok(/Fabric App.*rayfin\.yml/.test(await page.textContent('#dlgStart .mks-x')), 'Hinweis nennt Fabric Apps (rayfin.yml)');
    const det = await page.$eval('#dlgStart .mks-x details', d => ({ open: d.open, raw: !!d.querySelector('[data-act="report"]') }));
    S.ok(!det.open && det.raw, 'W11: Technik aufklappbar und zu, darin „Ohne Standards einlesen …“');
    await page.screenshot({ path: path.join(SHOTS, 'einstieg.png') });
    // W9: Fehler in Alltagssprache im Kasten, der Einstieg bleibt offen
    await page.evaluate(t => { window.__sdp = window.showDirectoryPicker; window.showDirectoryPicker = async () => window.__fakeDir(t.dirs['Vertrieb.SemanticModel']); }, T);
    await page.click('#mksGo');
    await page.waitForSelector('#dlgStart .mks-x [role="alert"]', { timeout: 4000 });
    const e1 = await page.textContent('#dlgStart .mks-x [role="alert"]');
    S.ok(/Datenmodells/.test(e1) && await page.$eval('#dlgStart', d => d.open), 'W9: Modellordner gewählt, Hinweis im Kasten, Einstieg bleibt offen', e1);
    await page.evaluate(() => { window.showDirectoryPicker = async () => window.__fakeDir({ name: 'Downloads', dirs: { Fotos: { name: 'Fotos', dirs: {}, files: {} } }, files: { 'a.txt': 'x' } }); });
    await page.click('#mksGo');
    await page.waitForFunction(() => /kein Power-BI-Bericht/.test((document.querySelector('#dlgStart .mks-x [role="alert"]') || {}).textContent || ''), null, { timeout: 4000 });
    S.ok(true, 'W9: falscher Ordner: „kein Power-BI-Bericht und keine Fabric App“');
    await page.screenshot({ path: path.join(SHOTS, 'einstieg-fehler.png') });
    await page.click('#dlgStart [data-way="wizard"]');
    S.ok(!(await page.$('#dlgStart [role="alert"]')), 'W9: Fehler verschwindet beim Wechsel der Karte');
    // W18: ohne Ordnerzugriff (Firefox, Safari) ist der Knopf aus und sagt warum
    await page.evaluate(() => { window.showDirectoryPicker = undefined; });
    await page.click('#dlgStart [data-way="existing"]');
    const w18 = await page.evaluate(() => ({ dis: document.getElementById('mksGo').disabled, txt: document.querySelector('#dlgStart .mks-x').textContent }));
    S.ok(w18.dis && /Projektordner einlesen braucht Chrome oder Edge/.test(w18.txt), 'W18: ohne Ordnerzugriff Knopf aus, Hinweis auf Chrome oder Edge', JSON.stringify(w18).slice(0, 160));
    await page.evaluate(() => { window.showDirectoryPicker = window.__sdp; });
    await page.click('#mksClose');

    S.section('Übernehmen scheitert: Entwurf bleibt');
    const fail = await page.evaluate(async t => {
      const MK = window.MK; const before = JSON.stringify({ n: MK.state.name, p: MK.state.pages.map(x => x.name), m: (MK.state.model.tables || []).length });
      const sp = MK.setPages; MK.setPages = () => false;
      let code = null, msg = '';
      try { await window.MK_STD.importDir(window.__fakeDir(t)); } catch (e) { code = e.code; msg = window.MK_STD.errText(e); }
      MK.setPages = sp;
      const after = JSON.stringify({ n: MK.state.name, p: MK.state.pages.map(x => x.name), m: (MK.state.model.tables || []).length });
      return { code, msg, same: before === after, open: !!(document.getElementById('dlgStd') || {}).open };
    }, T);
    S.ok(fail.code === 'APPLY' && fail.same && !fail.open, 'Übernehmen scheitert: Fehler APPLY, Entwurf samt Modell unverändert, kein Dialog', JSON.stringify(fail));
    S.ok(/Entwurf bleibt/.test(fail.msg), 'Übernehmen scheitert: Meldung in Alltagssprache', fail.msg);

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
    S.ok(!/56 px/.test(txt) && !/Berichtstabelle \(ChartKitchen\)<\/span><span class="arr"/.test(await page.innerHTML('#dlgStdBody')), 'W19: keine falsche Pixelangabe, natives Visual nicht als ChartKitchen benannt');
    const picks = await page.$$eval('#dlgStd label.it', els => els.map(l => ({ on: l.querySelector('input').checked, lossy: /Deshalb nicht vorgewählt/.test(l.textContent) })));
    S.ok(picks.every(x => x.on === !x.lossy), 'B22: Vorschläge mit verlorenen Feldern nicht vorgewählt, alle anderen schon', picks.filter(x => x.lossy).length + ' verlustbehaftet');
    const nBtn = +((await page.textContent('#stdGo')).match(/\((\d+)\)/) || [])[1];
    S.ok(nBtn === picks.filter(x => x.on).length, 'W14: Knopf zählt die gewählten Punkte', nBtn + ' / ' + picks.filter(x => x.on).length);
    S.ok(await page.$eval('#btnStd', b => !!b.closest('#insChrome')), 'W12: Knopf „In Standards bringen …“ im Reiter Zonen');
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
    const toastN = +((await page.textContent('#toast')).match(/: (\d+) Änderung/) || [])[1];
    S.ok(toastN === nBtn, 'W14: Meldung nennt dieselbe Zahl wie der Knopf', toastN + ' / ' + nBtn);
    const zh = await page.evaluate(() => { const h = (window.MK_EXPORT.buildSpec().zones || {}).header || {}; return { navOn: h.navOn, pos: h.navPosition, nav: (h.nav || []).length }; });
    S.ok(zh.navOn === true && zh.pos === 'header' && zh.nav === 3, 'W1: Navigation auch in der Spec im Kopfband', JSON.stringify(zh));
    S.ok(st.fields.includes('Jahr') && st.fields.includes('Region'), 'Slicer im Filterpanel', st.fields.join());
    S.ok(st.pixel === 'lattice' && st.surface === 'kitchen', 'Pixelraster an, Farben DatenWG', st.pixel + ' ' + st.surface);
    // Hinweise (warn, z. B. fast gleich breite Spalten) sind Gestaltungsfragen, keine Rasterfehler
    const gcf = await page.evaluate(() => window.MK.state.pages.map(p => window.MK.gridCheck(p).findings.filter(f => f.level !== 'warn')));
    S.ok(gcf.every(f => !f.length), 'Pixelraster ohne Fehler auf allen Seiten', JSON.stringify(gcf).slice(0, 400));
    const imgs = await page.$$eval('#dlgStd .cmp .img', els => els.map(e => !!e.querySelector('svg')));
    S.ok(imgs.length === 2 && imgs.every(Boolean), 'Vorher und nachher als Bild');
    const cv = await page.evaluate(() => ({ w: document.getElementById('dlgStd').getBoundingClientRect().width, svg: Array.from(document.querySelectorAll('#dlgStd .cmp .img')).map(e => e.innerHTML).join('') }));
    S.ok(cv.w > 1200, 'W13: Vergleich nutzt die Breite', Math.round(cv.w) + ' px');
    S.ok(!/>(PBI|CK|CV)<\/text>/.test(cv.svg), 'W13: Bilder ohne Editor-Abzeichen');
    // Vorher-Bilder mit Lücken: leere Kacheln nur als gestrichelte Fläche, ohne „+" und Bedienhinweis (render-png emptyHint: false)
    const eh = await page.evaluate(() => { const all = Object.values(window.MK_STD.before || {}).join(''); return { empty: (all.match(/empty\)"/g) || []).length, plus: />\+<\/text>/.test(all), hint: /Visual wählen oder Feld ablegen/.test(all) }; });
    S.ok(eh.empty > 0 && !eh.plus && !eh.hint, 'Vorher-Bilder: leere Kacheln ohne „+“ und „Visual wählen oder Feld ablegen“', JSON.stringify(eh));
    await page.click('#dlgStd [data-zoom="b"]');
    S.ok(!!(await page.$('#dlgStd .cmp.big')), 'W13: Klick aufs Bild vergrößert');
    await page.click('#dlgStd [data-zoom="b"]');
    S.ok(!(await page.$('#dlgStd .cmp.big')), 'W13: zweiter Klick verkleinert');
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
    const cmpGone = await page.evaluate(() => ({ hidden: document.getElementById('btnStdCmp').hidden, cmp: window.MK_STD.compare() }));
    S.ok(cmpGone.hidden && cmpGone.cmp === false, 'W13: nach Strg+Z kein veralteter Vergleich (Knopf weg, compare() false)', JSON.stringify(cmpGone));
    await page.click('#btnRedo');
    S.ok(await page.$eval('#btnStdCmp', b => !b.hidden), 'W13: nach Wiederholen ist der Vergleich wieder da');
    await page.click('#btnUndo');
    // W12: auch im Modus Einfach erreichbar (Reiter Bericht ist dort ausgeblendet)
    await page.evaluate(() => { if (window.MK_APPMODE && window.MK_APPMODE.setSimple) window.MK_APPMODE.setSimple(true, true); window.MK.showTab('chrome'); });
    const vis = await page.$eval('#btnStd', b => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 && document.body.classList.contains('simple'); });
    S.ok(vis, 'W12: Abschnitt Standards im Modus Einfach sichtbar (Reiter Zonen)');
    await page.screenshot({ path: path.join(SHOTS, 'zonen-standards.png') });

    S.section('Kunden-CI behalten');
    await page.evaluate(() => { window.MK.state.design.surface = 'custom'; window.MK.state.design.header = 'custom'; window.MK.state.design.headerBg = '#123456'; window.MK.commit(); window.MK_STD.open({ keepColors: true }); });
    const colorsOff = await page.$eval('#dlgStd [data-k="f:colors"]', e => !e.checked);
    S.ok(colorsOff, 'Farben abgewählt, wenn die CI bleiben soll');
    await page.click('#stdGo');
    await page.waitForFunction(() => !!document.querySelector('#dlgStd .cmp'));
    const d = await page.evaluate(() => window.MK.state.design.headerBg);
    S.ok(d === '#123456', 'Farbe des Berichts bleibt', d);
    await page.click('#dlgStd .dlg-foot [data-close]');

    S.section('Nur geänderte Seiten (W6, H3)');
    await page.evaluate(async t => window.MK_STD.importDir(window.__fakeDir(t)), T);
    await B.waitOpen(page, 'dlgStd');
    await page.click('#dlgStd [data-all="0"]');
    await page.evaluate(() => { document.querySelectorAll('#dlgStd [data-k^="f:"]').forEach(c => { if (c.checked) c.click(); }); document.querySelector('#dlgStd [data-k^="i:"]').click(); });
    S.ok(/\(1\)/.test(await page.textContent('#stdGo')), 'eine Kachel gewählt');
    await page.click('#stdGo');
    await page.waitForFunction(() => !!document.querySelector('#dlgStd .cmp'));
    const w6 = await page.evaluate(() => window.MK.state.pages.map(p => ({ id: p.id, name: p.name, ff: !!p.framedFrom, pbir: !!p.pbir })));
    S.ok(w6.filter(p => p.ff).length === 1 && w6.filter(p => !p.ff).every(p => p.pbir && !/Standard/.test(p.name)), 'W6: nur die geänderte Seite ist gerahmt, die anderen bleiben mit dem Original verbunden', JSON.stringify(w6));
    S.ok(!(await page.$('#dlgStd [data-cmp]')), 'W13: Vergleich nur für gerahmte Seiten (keine Reiter bei einer Seite)');
    const first = await page.evaluate(id => window.MK_STD.before[id], w6.find(p => p.ff).id);
    await page.click('#dlgStd .dlg-foot [data-close]');
    await page.evaluate(() => window.MK_STD.open());
    await page.click('#stdGo');
    await page.waitForFunction(() => !!document.querySelector('#dlgStd .cmp'));
    const w6b = await page.evaluate(() => window.MK.state.pages.map(p => ({ id: p.id, name: p.name, ff: !!p.framedFrom })));
    S.ok(w6b.every(p => p.ff) && w6b.every(p => !/\(Standard\) \(Standard/.test(p.name)) && new Set(w6b.map(p => p.name)).size === w6b.length, 'H3: zweiter Lauf rahmt den Rest, kein doppelter Zusatz, Namen eindeutig', w6b.map(p => p.name).join());
    S.ok(await page.evaluate(([id, b]) => window.MK_STD.before[id] === b, [w6.find(p => p.ff).id, first]), 'W13: Vorher bleibt das erste Original');
    await page.click('#dlgStd .dlg-foot [data-close]');

    S.section('Ungerahmte Seiten bleiben pixelgleich (Raster schon an)');
    // Raster an, jede Seite pixelgenau, dann auf allen Seiten außer der ersten eine Kante 2 px neben das Raster legen (wie von Hand
    // mit Shift gezogen). Gerahmt wird nur eine Kachel der ersten Seite: die anderen Seiten dürfen sich um kein Pixel bewegen.
    await page.evaluate(async t => window.MK_STD.importDir(window.__fakeDir(t)), T);
    await B.waitOpen(page, 'dlgStd');
    const lat0 = await page.evaluate(() => {
      const M = window.MK, S = M.state;
      M.toLattice();
      const s = window.MK_GRIDCHECK.axisOf(M.lattice(), 'x').s; let bent = 0;
      S.pages.slice(1).forEach(p => {
        let host = null; (function walk(n) { if (host || n.type === 'leaf') return; if (n.type === 'grid' ? n.cols.length > 1 : n.dir === 'row') { host = n; return; } n.children.forEach(c => walk(c.node)); })(p.layout);
        if (!host) return;
        if (host.type === 'grid') { host.cols[0] += 2 * s; host.cols[1] -= 2 * s; } else { host.children[0].size += 2 * s; host.children[1].size -= 2 * s; }
        bent++;
      });
      M.commit();
      const rects = {}; S.pages.forEach(p => { rects[p.id] = JSON.stringify(M.computeAll(p).leaves.map(l => [l.node.id, l.rect])); });
      return { on: !!(S.pixel && S.pixel.mode === 'lattice'), bent, first: S.pages[0].id, rects };
    });
    await page.evaluate(() => window.MK_STD.open());
    await page.click('#dlgStd [data-all="0"]');
    await page.evaluate(first => { document.querySelectorAll('#dlgStd [data-k^="f:"]').forEach(c => { if (c.checked) c.click(); }); const it = document.querySelector('#dlgStd [data-k^="i:' + first + ':"]'); if (it) it.click(); }, lat0.first);
    await page.click('#stdGo');
    await page.waitForFunction(() => !!document.querySelector('#dlgStd .cmp'));
    const lat1 = await page.evaluate(() => { const M = window.MK, S = M.state, rects = {}; S.pages.forEach(p => { rects[p.id] = { ff: !!p.framedFrom, r: JSON.stringify(M.computeAll(p).leaves.map(l => [l.node.id, l.rect])) }; }); return rects; });
    const others = Object.keys(lat1).filter(id => !lat1[id].ff);
    S.ok(lat0.on && lat0.bent >= 1 && lat1[lat0.first].ff && others.length >= 1, 'Raster an, nur die erste Seite gerahmt', JSON.stringify({ on: lat0.on, bent: lat0.bent, others: others.length }));
    S.ok(others.every(id => lat1[id].r === lat0.rects[id]), 'ungerahmte Seiten pixelgleich (MK.toLattice nur für gerahmte Seiten)', others.filter(id => lat1[id].r !== lat0.rects[id]).join());
    await page.click('#dlgStd .dlg-foot [data-close]');

    S.section('Ohne Datenmodell (W5)');
    const T0 = JSON.parse(JSON.stringify(T)); delete T0.dirs['Vertrieb.SemanticModel'];
    const nm0 = await page.evaluate(async t => window.MK_STD.importDir(window.__fakeDir(t)), T0);
    await B.waitOpen(page, 'dlgStd');
    const w5 = await page.evaluate(() => ({ tables: (window.MK.state.model.tables || []).length, src: window.MK.state.model.source || '', miss: window.MK.syncFieldFlags(), hint: (document.querySelector('#dlgStd details.hints') || {}).textContent || '', open: !!(document.querySelector('#dlgStd details.hints') || {}).open }));
    S.ok(!nm0.model && w5.tables === 0 && w5.src === '', 'W5: Modell des vorigen Projekts entfernt', JSON.stringify({ m: nm0.model, t: w5.tables, s: w5.src }));
    S.ok(w5.miss === 0, 'W5: keine Felder als fehlend gemeldet', w5.miss);
    S.ok(w5.open && /Kein Datenmodell/.test(w5.hint), 'W5: Hinweis „Kein Datenmodell“ offen', w5.hint.slice(0, 120));
    await page.click('#dlgStd .dlg-foot [data-close]');
    await page.evaluate(async t => window.MK_STD.importDir(window.__fakeDir(t)), T.dirs['Vertrieb.Report']);
    await B.waitOpen(page, 'dlgStd');
    const w5r = await page.evaluate(() => ({ name: window.MK.state.name, hint: (document.querySelector('#dlgStd details.hints') || {}).textContent || '' }));
    S.ok(/Berichtsordner \(\.Report\)/.test(w5r.hint) && !/\.Report$/.test(w5r.name), 'W5: Ordner .Report gewählt, Hinweis auf den Ordner darüber', JSON.stringify(w5r).slice(0, 160));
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
    const appTxt = await page.textContent('#dlgStdBody');
    S.ok(!/Filterpanel rechts|Reiter im Kopfband|Slicer „[^“]*“ ins Filterpanel/.test(appTxt), 'W19: Texte der Fabric App (Burger-Menü statt Filterpanel und Reiter)', appTxt.slice(0, 160));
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
    S.ok(/Read an existing Power BI report or Fabric app/.test(en), 'Kartentext auf Englisch', en);
    await page.click('#mksClose');

    const errs = log.errors.filter(e => !/favicon/.test(e));
    S.ok(!errs.length, 'keine Konsolenfehler', errs.join(' | '));
    S.ok(!log.foreign.length, 'keine fremden Server', log.foreign.join(' | '));
    await ctx.close();
  } catch (e) { S.crash(e); }
  finally { await browser.close(); await srv.close(); }
  S.done();
})();
