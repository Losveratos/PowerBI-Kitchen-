/* MockupKitchen · Selbsttest PBIP einlesen (Node): node assets/mockup/pbir-import-test.js
   Prüft aus pbir-import.js (Review 12/2026, Paket Import 2):
   - Übernehmen abgesichert: wirft der Setter MK.state oder setPages, gilt wieder der Stand davor, ein Hinweis erscheint, Rückgabe false
     (o.rethrow: werfen, o.quiet: ohne Hinweis); MK_PBIR.guarded für andere Einstiege.
   - Grenzen statt hängen: unendliche oder riesige Positionen, tiefe Verschachtelung, Eigenschaften im falschen Typ, riesiges Kopfband,
     sehr viele Seiten und Visuals, riesige Dateien und Ordner mit sehr vielen Einträgen (readDir über nachgebaute Ordner-Handles).
   Fälle, die vor der Grenze hängen konnten, laufen in einem eigenen Prozess mit Zeitlimit, damit der Test selbst nie hängt. */
'use strict';
const path = require('path');
const fs = require('fs');
const vm = require('vm');
const { spawnSync } = require('child_process');

const HERE = __dirname;
const ctx = {
  console,
  localStorage: { getItem: () => null, setItem() {} },
  document: { documentElement: { setAttribute() {} }, querySelector: () => null, querySelectorAll: () => [], createElement: () => ({ style: {} }), head: { appendChild() {} } },
};
ctx.window = ctx;
vm.createContext(ctx);
['i18n.js', 'pbir-import.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(HERE, f), 'utf8'), ctx, { filename: f }));
const PB = ctx.MK_PBIR;

let passed = 0, failures = 0;
function ok(cond, msg) { if (cond) passed++; else { failures++; console.error('FAIL: ' + msg); } }
const J = x => JSON.stringify(x);
const clone = x => JSON.parse(JSON.stringify(x));
const tryRun = fn => { try { return { v: fn() }; } catch (e) { return { err: e }; } };
// Fall in eigenem Prozess (Zeitlimit): pbir-import.js aus diesem Ordner, der Code liefert ein JSON-fähiges Ergebnis
function inChild(body, ms) {
  const src = `const PB = require(${J(path.join(HERE, 'pbir-import.js'))});
    const vis = (i, x, y, w, h) => ({ folder: 'v' + i, visual: { name: 'v' + i, position: { x, y, width: w, height: h, z: i }, visual: { visualType: 'card', query: { queryState: { Values: { projections: [{ field: { Measure: { Expression: { SourceRef: { Entity: 'T' } }, Property: 'M' + i } } }] } } } } } });
    const t0 = Date.now(); let out; try { out = (() => { ${body} })(); } catch (e) { out = { err: String(e && e.message || e) }; }
    process.stdout.write(JSON.stringify({ ms: Date.now() - t0, out }));`;
  const r = spawnSync(process.execPath, ['-e', src], { timeout: ms || 15000, encoding: 'utf8', maxBuffer: 1 << 26 });
  if (r.error || r.status !== 0) return { hung: !!(r.error && /ETIMEDOUT/.test(r.error.code || r.error.message)), err: String((r.error && r.error.message) || r.stderr || r.status).slice(0, 200) };
  try { return JSON.parse(r.stdout); } catch (e) { return { err: 'keine Ausgabe: ' + String(r.stdout).slice(0, 200) }; }
}
const vis = (i, x, y, w, h, type) => ({ folder: 'v' + i, visual: { name: 'v' + i, position: { x, y, width: w, height: h, z: i }, visual: { visualType: type || 'card', query: { queryState: { Values: { projections: [{ field: { Measure: { Expression: { SourceRef: { Entity: 'T' } }, Property: 'M' + i } } }] } } } } } });

ok(!!PB && typeof PB.guarded === 'function', 'MK_PBIR.guarded vorhanden');

// ------------------------------------------------------------------ Übernehmen abgesichert (Punkt 3)
// Bericht mit zwei Seiten und Kopfband (Werkzeug-Rahmen): ändert Abstände, Rahmen und Seiten
const def = {
  name: 'Zwei',
  pages: ['a', 'b'].map((f, pi) => ({ folder: f, page: { displayName: 'Seite ' + f, width: 1280, height: 720 }, visuals: [
    { folder: 'h', visual: { name: 'chrome_header_bg', position: { x: 0, y: 0, width: 1280, height: 60, z: 0 }, visual: { visualType: 'shape' } } },
    vis(1 + pi * 2, 16, 76, 616, 628), vis(2 + pi * 2, 648, 76, 616, 628, 'barChart'),
  ] })),
};
const res = PB.fromDefinition(def);
ok(res.pages.length === 2 && res.chrome && res.chrome.header && res.chrome.header.on, 'Testbericht: zwei Seiten mit Kopfband (' + res.pages.length + ' ' + J(res.chrome && res.chrome.header) + ')');
const draft = () => ({ name: 'Entwurf', spacing: { margin: 3, gutter: 2, pad: 1 }, canvas: { w: 1280, h: 720, preset: '1280x720' },
  chrome: { header: { on: false, h: 56, title: 'Alt' }, nav: { on: false }, filter: { on: false, fields: [] }, footer: { on: false } },
  pages: [{ id: 'alt', name: 'Alt', layout: { type: 'leaf', visual: null } }], cur: 'alt', design: null });
// Nachbau von MK: Setter wie app.js (wirft bei einem unbrauchbaren Stand), setPages optional
function fakeMK(o) {
  o = o || {}; let S = draft();
  const mk = { toasts: [], sets: 0, toast(m) { this.toasts.push(m); } };
  Object.defineProperty(mk, 'state', { get: () => S, set: v => { mk.sets++; if (o.reject && o.reject(v)) throw new Error('Zustand unbrauchbar'); S = v; } });
  if (o.setPages) mk.setPages = (pages, opt) => o.setPages(S, pages, opt);
  return mk;
}
const before = J(draft());
{ // setPages wirft
  const mk = fakeMK({ setPages: () => { throw new Error('setPages kaputt'); } });
  const r = tryRun(() => PB.applyTo(mk, res));
  ok(!r.err && r.v === false, 'setPages wirft: Rückgabe false statt Ausnahme (' + (r.err ? r.err.message : r.v) + ')');
  ok(J(mk.state) === before, 'setPages wirft: Stand davor wieder da (' + J(mk.state.spacing) + ' ' + J(mk.state.chrome.header) + ')');
  ok(mk.toasts.length === 1 && mk.toasts[0] === 'Lesen fehlgeschlagen: setPages kaputt', 'setPages wirft: verständlicher Hinweis (' + J(mk.toasts) + ')');
}
{ // ohne setPages: Setter MK.state wirft beim neuen Stand
  const mk = fakeMK({ reject: v => v.pages.length === 2 });
  const r = tryRun(() => PB.applyTo(mk, res));
  ok(!r.err && r.v === false, 'Setter wirft: Rückgabe false (' + (r.err ? r.err.message : r.v) + ')');
  ok(J(mk.state) === before, 'Setter wirft: Abstände und Rahmen wie vorher (' + J(mk.state.spacing) + ')');
  ok(mk.toasts.length === 1 && /^Lesen fehlgeschlagen: Zustand unbrauchbar$/.test(mk.toasts[0]), 'Setter wirft: Hinweis (' + J(mk.toasts) + ')');
}
{ // o.rethrow: Ausnahme weiter, Stand trotzdem zurück, kein Hinweis
  const mk = fakeMK({ setPages: () => { throw new Error('weg'); } });
  const r = tryRun(() => PB.applyTo(mk, res, { rethrow: true }));
  ok(r.err && r.err.message === 'weg' && J(mk.state) === before && !mk.toasts.length, 'rethrow: Fehler weitergereicht, Stand davor, kein Hinweis (' + (r.err ? r.err.message : r.v) + ' ' + J(mk.toasts) + ')');
}
{ // o.quiet: kein Hinweis
  const mk = fakeMK({ setPages: () => { throw new Error('leise'); } });
  const r = tryRun(() => PB.applyTo(mk, res, { quiet: true }));
  ok(r.v === false && !mk.toasts.length && J(mk.state) === before, 'quiet: false ohne Hinweis (' + J(mk.toasts) + ')');
}
{ // setPages liefert false: Stand davor, ohne Hinweis (setPages meldet selbst)
  const mk = fakeMK({ setPages: () => false });
  ok(PB.applyTo(mk, res) === false && J(mk.state) === before && !mk.toasts.length, 'setPages false: Stand davor (' + J(mk.state.spacing) + ')');
}
{ // Erfolg: unverändert wie bisher
  const mk = fakeMK({ setPages: (S, pages) => { S.pages = clone(pages); S.cur = S.pages[0].id; return true; } });
  ok(PB.applyTo(mk, res) === true && mk.state.pages.length === 2 && mk.state.chrome.header.on && !mk.toasts.length, 'Erfolg mit setPages: zwei Seiten, Kopfband an');
  const mk2 = fakeMK();
  ok(PB.applyTo(mk2, res) === true && mk2.state.pages.length === 2 && mk2.sets === 1, 'Erfolg ohne setPages: ein Setzen des Stands');
}
if (typeof PB.guarded === 'function') { // guarded direkt: Änderung zurück, wenn fn false liefert oder wirft
  const mk = fakeMK();
  ok(PB.guarded(mk, () => { mk.state.name = 'kaputt'; return false; }) === false && mk.state.name === 'Entwurf' && !mk.toasts.length, 'guarded: false setzt den Stand zurück, ohne Hinweis');
  ok(PB.guarded(mk, () => { mk.state.name = 'kaputt'; throw new Error('x'); }) === false && mk.state.name === 'Entwurf' && mk.toasts[0] === 'Lesen fehlgeschlagen: x', 'guarded: Ausnahme setzt zurück und meldet');
  ok(PB.guarded(mk, () => { mk.state.name = 'neu'; }) === true && mk.state.name === 'neu', 'guarded: Erfolg bleibt');
}
{ // Hinweis in der Sprache der Oberfläche
  const I = ctx.MK_I18N; const was = I.lang; let en = null;
  try { I.set('en'); const mk = fakeMK({ setPages: () => { throw new Error('boom'); } }); PB.applyTo(mk, res); en = mk.toasts[0]; } catch (e) { en = 'Fehler ' + e.message; } finally { try { I.set(was || 'de'); } catch (e) { /* egal */ } }
  ok(en === 'Reading failed: boom', 'Hinweis englisch (' + en + ')');
}

// ------------------------------------------------------------------ Grenzen statt hängen (Punkt 4): fromDefinition
{
  const r = inChild(`const v = [vis(0, 10, 10, 1e20, 200), vis(1, 1e20, 10, 300, 200), vis(2, 10, 300, 300, Infinity), vis(3, 400, 300, 300, 200), vis(4, NaN, -Infinity, 10, 10)];
    const r = PB.fromDefinition({ pages: [{ folder: 'p', page: {}, visuals: v }] }); return { pages: r.pages.length };`, 15000);
  ok(r.out && r.out.pages === 1 && r.ms < 5000, 'Positionen Infinity/1e20/NaN: endet schnell (' + J(r) + ')');
}
{
  const r = inChild(`let f = { Measure: { Expression: { SourceRef: { Entity: 'T' } }, Property: 'M' } }; for (let i = 0; i < 2e5; i++) f = { Aggregation: { Expression: f, Function: 0 } };
    const v = vis(0, 10, 10, 300, 200); v.visual.visual.query.queryState.Values.projections[0].field = f;
    const r = PB.fromDefinition({ pages: [{ folder: 'p', page: {}, visuals: [v] }] }); return { pages: r.pages.length };`, 15000);
  ok(r.out && r.out.pages === 1, 'tiefe Verschachtelung (200 000 Ebenen): kein Stapelüberlauf (' + J(r) + ')');
}
{
  const v = vis(0, 10, 10, 300, 200); v.visual.visual.objects = { general: [{ properties: 'x' }], chart: 5, title: [null, 7] };
  v.visual.visual.visualContainerObjects = { title: [{ properties: 7 }], background: 'x' };
  const w = vis(1, 400, 10, 300, 200, 'textbox'); w.visual.visual.objects = { general: [{ properties: { paragraphs: 5 } }] };
  const x = vis(2, 800, 10, 300, 200); x.visual.visual.query.queryState = { Values: { projections: 'x' }, Category: 5 };
  const r = tryRun(() => PB.fromDefinition({ pages: [{ folder: 'p', page: { objects: { background: 'x', outspace: [5] } }, visuals: [v, w, x, null, 5, 'x', { folder: 'q', visual: null }, { folder: 'z', visual: { position: 'x' } }] }] }));
  ok(!r.err && r.v.pages.length === 1, 'Eigenschaften im falschen Typ, leere Visuals: kein Absturz (' + (r.err ? r.err.message : r.v.pages.length) + ')');
}
{
  const v = [vis(0, 10, 200, 300, 200), { folder: 'h', visual: { name: 'chrome_header_bg', position: { x: 0, y: 0, width: 1280, height: 1e300 }, visual: { visualType: 'shape' } } },
    { folder: 'f', visual: { name: 'chrome_footer_text', position: { x: 0, y: -1e300, width: 1280, height: 10 }, visual: { visualType: 'textbox' } } }];
  const r = tryRun(() => PB.fromDefinition({ pages: [{ folder: 'p', page: {}, visuals: v }] }));
  const c = r.v && r.v.chrome; const cont = r.v && r.v.stats && r.v.stats.content;
  const sane = c && ['header', 'footer'].every(z => !c[z] || !c[z].on || (c[z].h > 0 && c[z].h <= 360)) && cont && cont.w > 0 && cont.h > 0 && cont.y + cont.h <= 720 && cont.x + cont.w <= 1280;
  ok(!r.err && sane, 'Kopfband 1e300 hoch: Rahmen bleibt in der Seite (' + (r.err ? r.err.message : J(c && c.header) + J(cont)) + ')');
}
{
  const r = inChild(`const v = []; for (let i = 0; i < 3000; i++) v.push(vis(i, (i % 60) * 21, Math.floor(i / 60) * 14, 20, 13));
    const r = PB.fromDefinition({ pages: [{ folder: 'p', page: { width: 1280, height: 720 }, visuals: v }] });
    const n = x => (!x ? 0 : (x.visual ? 1 : 0) + (x.children || []).reduce((s, c) => s + n(c.node || c), 0));
    return { tiles: n(r.pages[0].layout), lim: r.warnings.filter(w => w.code === 'VISUALS_LIMIT').length };`, 30000);
  ok(r.out && r.out.lim === 1 && r.out.tiles <= 1000 && r.ms < 10000, '3000 Visuals: Grenze 1000 mit Warnung VISUALS_LIMIT (' + J(r) + ')');
}
{
  const p = []; for (let i = 0; i < 2000; i++) p.push({ folder: 'p' + String(i).padStart(4, '0'), page: { width: 1280, height: 720 }, visuals: [vis(0, 10, 10, 300, 200)] });
  const t0 = Date.now(); const r = PB.fromDefinition({ pages: p, pagesOrder: p.map(x => x.folder).concat(p.map(x => x.folder)) });
  ok(r.pages.length === 300 && r.warnings.some(w => w.code === 'PAGES_LIMIT') && r.pages[0].name === 'p0000' && Date.now() - t0 < 5000, '2000 Seiten: die ersten 300 mit Warnung PAGES_LIMIT (' + r.pages.length + ', ' + (Date.now() - t0) + ' ms)');
}

// ------------------------------------------------------------------ Grenzen beim Lesen des Ordners (readDir über nachgebaute Handles)
const stats = { text: 0, entries: 0, pageJson: 0, visualJson: 0 };
const notFound = n => Object.assign(new Error(n + ' nicht gefunden'), { name: 'NotFoundError' });
function file(name, txt, size) {
  return { kind: 'file', name, async getFile() { return { name, size: size != null ? size : Buffer.byteLength(txt), async text() { stats.text++; if (name === 'page.json') stats.pageJson++; if (name === 'visual.json') stats.visualJson++; return txt; } }; } };
}
// kids: Array der Kinder oder Funktion, die sie erst beim Durchgehen erzeugt (sehr große Ordner)
function dir(name, kids) {
  const list = () => (typeof kids === 'function' ? kids() : kids);
  const find = n => { const it = list(); for (const h of it) if (h.name === n) return h; return null; };
  return {
    kind: 'directory', name,
    async getDirectoryHandle(n) { const h = find(n); if (!h || h.kind !== 'directory') throw notFound(n); return h; },
    async getFileHandle(n) { const h = find(n); if (!h || h.kind !== 'file') throw notFound(n); return h; },
    async *entries() { for (const h of list()) { stats.entries++; yield [h.name, h]; } },
  };
}
const pageJson = (n) => JSON.stringify({ name: n, displayName: n, width: 1280, height: 720 });
const visJson = (i) => JSON.stringify(vis(i, 16 + (i % 4) * 300, 16 + Math.floor(i / 4) * 10, 280, 8).visual);
const report = (pages) => dir('Groß.Report', [dir('definition', [dir('pages', [file('pages.json', JSON.stringify({ pageOrder: pages.map(p => p.name) }))].concat(pages))])]);
(async () => {
  { // riesige visual.json: nicht lesen
    Object.keys(stats).forEach(k => { stats[k] = 0; });
    const big = dir('riesig', [file('visual.json', '{}', 9e8)]);
    const r = await PB.readDir(report([dir('s1', [file('page.json', pageJson('s1')), dir('visuals', [dir('v1', [file('visual.json', visJson(1))]), big])])]));
    const w = r.warnings.find(x => x.code === 'FILE_UNREADABLE');
    ok(w && /zu groß/.test(w.text) && stats.visualJson === 1, 'riesige Datei: nicht gelesen, Warnung FILE_UNREADABLE (' + J(w) + ', gelesen ' + stats.visualJson + ')');
  }
  { // Seitenordner mit sehr vielen Einträgen: nach der Grenze aufhören
    Object.keys(stats).forEach(k => { stats[k] = 0; });
    const many = () => { const out = [file('page.json', pageJson('voll'))]; for (let i = 0; i < 60000; i++) out.push(file('x' + i + '.png', '')); return out; };
    const r = await PB.readDir(report([dir('voll', many)]));
    ok(r.warnings.some(x => x.code === 'DIR_LIMIT') && stats.entries < 20000 && r.pages.length === 1, 'Ordner mit 60 000 Einträgen: Grenze mit Warnung DIR_LIMIT (' + stats.entries + ' Einträge angesehen)');
  }
  { // 400 Seitenordner: höchstens 300 lesen
    Object.keys(stats).forEach(k => { stats[k] = 0; });
    const pages = []; for (let i = 0; i < 400; i++) { const n = 's' + String(i).padStart(3, '0'); pages.push(dir(n, [file('page.json', pageJson(n))])); }
    const r = await PB.readDir(report(pages));
    ok(stats.pageJson <= 300 && r.pages.length === 300 && r.warnings.some(x => x.code === 'PAGES_LIMIT'), '400 Seitenordner: 300 gelesen mit Warnung PAGES_LIMIT (' + stats.pageJson + ' gelesen, ' + r.pages.length + ' Seiten)');
  }
  { // 1200 Visual-Ordner auf einer Seite: höchstens 1000 lesen
    Object.keys(stats).forEach(k => { stats[k] = 0; });
    const vs = []; for (let i = 0; i < 1200; i++) vs.push(dir('v' + String(i).padStart(4, '0'), [file('visual.json', visJson(i))]));
    const t0 = Date.now(); const r = await PB.readDir(report([dir('s1', [file('page.json', pageJson('s1')), dir('visuals', vs)])]));
    ok(stats.visualJson <= 1000 && r.warnings.some(x => x.code === 'VISUALS_LIMIT') && Date.now() - t0 < 15000, '1200 Visual-Ordner: 1000 gelesen mit Warnung VISUALS_LIMIT (' + stats.visualJson + ' gelesen, ' + (Date.now() - t0) + ' ms)');
  }
  console.log(`pbir-import-test: ${passed} ok, ${failures} Fehler`);
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error('FAIL: Ausnahme ' + (e && e.stack || e)); process.exit(1); });
