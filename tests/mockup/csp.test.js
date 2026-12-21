#!/usr/bin/env node
'use strict';
/* Content Security Policy von MockupKitchen (Review K1, Verteidigung in der Tiefe), Playwright + Chromium, rund 40 s.

   A  Meta-CSP im Kopf: genau eine, vor allen Skripten, im eigenen seo-ld-Block (dwg mcp wirft ihn für die Chat-Ansicht weg,
      build_seo.js lässt ihn stehen); script-src nur 'self' (kein unsafe-inline,
      unsafe-eval, keine Hashes), object-src, base-uri, form-action, connect-src mit 127.0.0.1 und localhost (dwg-Brücke),
      nichts, was Chrome im meta ignoriert und als Konsolenfehler meldet (frame-ancestors, report-uri, sandbox), kein
      upgrade-insecure-requests (würde die Brücke auf https umbiegen). Dazu ein Blick in die Quellen: keine Inline-Skripte,
      keine on…=-Handler (HTML und Vorlagen in assets/mockup/*.js), kein eval, kein new Function, kein setTimeout mit Text,
      keine javascript:-Links.
   B  Wege durch die Oberfläche ohne einen Verstoß: Einstieg, Assistent, Exportdialog mit allen Reitern, ZIP mit Seitenbildern
      (Canvas), Speichern, Vergleich mit Datei, Vorlagen, Raster, Präsentieren, Studio, Typwahl, Hilfe, Über, Tour, Sprache.
   C  Bestehendes Projekt: einlesen (Ordner-Ersatz), In Standards bringen, Vorher und nachher als Bild, Strg+Z.
   D  dwg-Brücke an 127.0.0.1 mit anderem Port und an localhost (wie dwg mockup open mit wechselndem Port): Stand geladen,
      Rückgabe geschickt, kein Verstoß. Der dwg-Server wird mit page.route gespielt.
   E  Live-Modus (?live=1, File System Access im Speicher): verbinden, Spec schreiben, Deploy mit Seitenbildern, kein Verstoß
      und keine Anfrage ins Netz.
   F  Gegentest: eingeschleuste Inline-Skripte, on…=-Handler, javascript:-Link, eval, new Function, setTimeout mit Text,
      fremder Server, <object>, <base> laufen nicht und melden je einen Verstoß.

   node tests/mockup/csp.test.js [--quiet] [--headed] */

const fs = require('fs');
const path = require('path');
const { REPO, suite, loadPlaywright, startServer, tmpDir } = require('./lib/env');
const B = require('./lib/browser');
const { watchCsp, fmt, parseMetaCsp } = require('./lib/csp');

const S = suite('csp');
const HTML = fs.readFileSync(path.join(REPO, 'mockup-kitchen.html'), 'utf8');
const TOKEN = 'Tk_' + 'cSp0123456789abcdefXYZ';
const DWG_PORT = 8755;   // gespielter dwg-Server (page.route), dort lauscht nichts

// Ordner-Ersatz wie in standards.test.js (Bestehendes Projekt) und mockup-live/tests/live_js.test.js (Live)
function tree(dir) {
  const out = { name: path.basename(dir), dirs: {}, files: {} };
  fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.dirs[e.name] = tree(p); else out.files[e.name] = fs.readFileSync(p, 'utf8');
  });
  return out;
}
const FAKE_DIR = `window.__fakeDir = function mk(t) {
  return { kind: 'directory', name: t.name,
    async getDirectoryHandle(n) { if (!t.dirs[n]) { const e = new Error('NotFound: ' + n); e.name = 'NotFoundError'; throw e; } return mk(t.dirs[n]); },
    async getFileHandle(n) { if (!(n in t.files)) { const e = new Error('NotFound: ' + n); e.name = 'NotFoundError'; throw e; } return { kind: 'file', name: n, getFile: async () => new File([t.files[n]], n) }; },
    async *entries() { for (const n of Object.keys(t.dirs)) yield [n, mk(t.dirs[n])]; for (const n of Object.keys(t.files)) yield [n, { kind: 'file', name: n, getFile: async () => new File([t.files[n]], n) }]; } };
};`;
const LIVE_FS = () => {
  const dirNode = name => ({ kind: 'directory', name, children: new Map() });
  const root = dirNode('Proj');
  const nf = n => new DOMException('not found: ' + n, 'NotFoundError');
  function fileHandle(node) {
    return { kind: 'file', name: node.name, __node: node,
      async getFile() { return new File([node.data], node.name, { lastModified: node.mtime }); },
      async createWritable() { const parts = []; return { async write(d) { parts.push(d); }, async truncate() {}, async seek() {}, async close() { node.data = new Blob(parts); node.mtime = Date.now(); } }; },
      async queryPermission() { return 'granted'; }, async requestPermission() { return 'granted'; } };
  }
  function dirHandle(node) {
    return { kind: 'directory', name: node.name, __node: node,
      async *entries() { for (const [n, c] of Array.from(node.children)) yield [n, c.kind === 'directory' ? dirHandle(c) : fileHandle(c)]; },
      async getDirectoryHandle(n, o) { let c = node.children.get(n); if (!c) { if (!(o && o.create)) throw nf(n); c = dirNode(n); node.children.set(n, c); } return dirHandle(c); },
      async getFileHandle(n, o) { let c = node.children.get(n); if (!c) { if (!(o && o.create)) throw nf(n); c = { kind: 'file', name: n, data: new Blob([]), mtime: Date.now() }; node.children.set(n, c); } return fileHandle(c); },
      async removeEntry(n) { node.children.delete(n); },
      async queryPermission() { return 'granted'; }, async requestPermission() { return 'granted'; },
      async isSameEntry(o) { return !!o && o.__node === node; } };
  }
  const walk = (p, create) => { const parts = String(p).split('/').filter(Boolean); let n = root; for (const s of parts.slice(0, -1)) { let c = n.children.get(s); if (!c) { if (!create) return null; c = dirNode(s); n.children.set(s, c); } n = c; } return { dir: n, name: parts[parts.length - 1] }; };
  window.__fs = {
    write(p, text) { const w = walk(p, true); w.dir.children.set(w.name, { kind: 'file', name: w.name, data: new Blob([text]), mtime: Date.now() }); },
    has(p) { const w = walk(p, false); return !!(w && w.dir.children.get(w.name)); },
    list(p) { const w = walk(p + '/x', false); return w ? Array.from(w.dir.children.keys()) : []; },
  };
  window.showDirectoryPicker = async () => dirHandle(root);
  try { localStorage.setItem('mockupkitchen.start.v1', 'off'); localStorage.setItem('mockupkitchen.tour.v1', 'later'); localStorage.setItem('mockupkitchen.live', '1'); } catch (e) { /* ohne Speicher */ }
};

/** Neue Seite mit CSP-Horcher; Rest wie B.openTool (Konsolenfehler, fremde Anfragen, Dialoge). */
async function open(browser, url, opts) {
  opts = opts || {};
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: opts.locale || 'de-DE', acceptDownloads: true });
  const csp = await watchCsp(ctx);
  if (opts.init) await ctx.addInitScript(opts.init);
  const page = await ctx.newPage();
  const log = { errors: [], foreign: [] };
  const own = opts.own || [];
  page.on('console', m => { if (m.type() === 'error') log.errors.push(m.text().slice(0, 300)); });
  page.on('pageerror', e => log.errors.push('pageerror: ' + e.message));
  page.on('request', r => { const u = r.url(); if (!/^(data|blob|about):/.test(u) && !own.some(o => u.startsWith(o))) log.foreign.push(u); });
  page.on('dialog', d => d.accept());
  if (opts.route) await opts.route(page);
  await page.goto(url, { waitUntil: 'load' });
  return { ctx, page, log, csp };
}
function clean(tag, o, ignore) {
  const errs = o.log.errors.filter(e => !(ignore && ignore.test(e)));
  S.ok(!o.csp.length, tag + ': kein CSP-Verstoß', fmt(o.csp));
  S.ok(!errs.length, tag + ': keine Konsolen- oder Seitenfehler', errs.join(' | '));
  S.ok(!o.log.foreign.length, tag + ': nichts von fremden Servern', o.log.foreign.join(' | '));
}
const tick = (page, ms) => page.waitForTimeout(ms || 150);

(async () => {
  // ------------------------------------------------------------ A · Policy im Kopf und Quellen
  S.section('A · Meta-CSP und Quellen');
  const csp = parseMetaCsp(HTML);
  S.ok(csp && csp.count === 1, 'genau eine Meta-CSP', csp && csp.count);
  if (csp && csp.dirs) {
    const d = csp.dirs, src = n => (d.get(n) || []).join(' ');
    const exec = [...HTML.matchAll(/<script\b([^>]*)>/gi)].filter(m => !/type="application\/(ld\+)?json"/.test(m[1]));
    S.ok(csp.at < HTML.indexOf('</head>') && exec.length && csp.at < exec[0].index, 'Meta-CSP im Kopf und vor jedem ausführbaren Skript');
    // Eigener seo-ld-Block nach dem JSON-LD: build_seo.js ersetzt nur den ersten Block, dwg mcp (Chat-Ansicht mit eingebetteten
    // Skripten) wirft alle Blöcke weg, so sperrt die CSP dort nichts
    const blocks = [...HTML.matchAll(/<!--seo-ld:start-->([\s\S]*?)<!--seo-ld:end-->/g)].map(m => m[1]);
    S.ok(blocks.length === 2 && /application\/ld\+json/.test(blocks[0]) && /^<meta http-equiv="Content-Security-Policy"[^>]*>$/.test(blocks[1]),
      'CSP im zweiten seo-ld-Block, JSON-LD im ersten (build_seo.js ersetzt nur den ersten)', blocks.map(b => b.slice(0, 40)).join(' | '));
    const bundled = HTML.replace(/<!--seo-ld:start-->[\s\S]*?<!--seo-ld:end-->/g, '');
    S.ok(!/http-equiv="Content-Security-Policy"/i.test(bundled), 'Einzeldatei wie dwg mcp sie baut (seo-ld-Blöcke weg): ohne Meta-CSP');
    S.ok(src('default-src') === "'self'", "default-src 'self'", src('default-src'));
    S.ok(src('script-src') === "'self'", "script-src nur 'self' (kein unsafe-inline, unsafe-eval, keine Hashes oder fremden Server)", src('script-src'));
    S.ok(src('object-src') === "'none'" && src('base-uri') === "'self'" && src('form-action') === "'none'", "object-src 'none', base-uri 'self', form-action 'none'");
    S.ok(/'self'/.test(src('connect-src')) && /http:\/\/127\.0\.0\.1:\*/.test(src('connect-src')) && /http:\/\/localhost:\*/.test(src('connect-src')), 'connect-src: eigene Herkunft und dwg auf 127.0.0.1/localhost mit jedem Port', src('connect-src'));
    S.ok(!/https?:\/\/(?!127\.0\.0\.1|localhost)/.test(csp.raw) && !/\*\s|\*$|https?:(\s|$)/.test(src('connect-src').replace(/:\*/g, '')), 'keine fremden Server, keine Platzhalter-Hosts', csp.raw);
    S.ok(!['frame-ancestors', 'report-uri', 'report-to', 'sandbox', 'upgrade-insecure-requests', 'block-all-mixed-content'].some(n => d.has(n)), 'keine im meta wirkungslosen oder schädlichen Direktiven (frame-ancestors, sandbox, upgrade-insecure-requests …)', [...d.keys()].join(', '));
    S.ok(/'self'/.test(src('img-src')) && /data:/.test(src('img-src')) && /blob:/.test(src('img-src')), 'img-src erlaubt data: und blob: (Seitenbilder, Live-Vergleich)', src('img-src'));
  }
  const inline = [...HTML.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m => !/\bsrc=/.test(m[1]) && !/type="application\/(ld\+)?json"/.test(m[1]));
  S.ok(!inline.length, 'mockup-kitchen.html ohne ausführbares Inline-Skript (nur ld+json)', inline.map(m => m[0].slice(0, 80)).join(' | '));
  const handlerRx = /<[a-z][^>]*\son[a-z]+\s*=/i;
  S.ok(!handlerRx.test(HTML) && !/javascript:/i.test(HTML), 'HTML ohne on…=-Handler und javascript:-Links');
  const jsFiles = fs.readdirSync(path.join(REPO, 'assets', 'mockup')).filter(f => f.endsWith('.js') && !/-test\.js$/.test(f));
  const bad = [];
  for (const f of jsFiles) {
    const js = fs.readFileSync(path.join(REPO, 'assets', 'mockup', f), 'utf8');
    if (/\beval\s*\(|new\s+Function\s*\(|\bFunction\s*\(\s*['"`]|set(?:Timeout|Interval)\s*\(\s*['"`]/.test(js)) bad.push(f + ': eval/Function/setTimeout(Text)');
    if (/javascript:/i.test(js)) bad.push(f + ': javascript:');
    if (/<[a-z][^<>`'"]*\son[a-z]+=/i.test(js) || /setAttribute\(\s*['"]on[a-z]+['"]/.test(js)) bad.push(f + ': on…= in Vorlage');
    if (/['"`][^'"`\n]{0,200}<script\b/i.test(js)) bad.push(f + ': <script> in Vorlage');
  }
  S.ok(!bad.length, 'assets/mockup/*.js (' + jsFiles.length + ' Dateien): kein eval, kein Function, kein setTimeout mit Text, keine Handler-Attribute', bad.join(' | '));

  let pw;
  try { pw = loadPlaywright(); } catch (e) { S.ok(false, 'Playwright verfügbar', e.message); S.done(); return; }
  const srv = await startServer();
  const origin = new URL(srv.url).origin;
  const browser = await pw.chromium.launch({ headless: !process.argv.includes('--headed') });
  const dl = tmpDir('mk-csp-');
  try {
    // ------------------------------------------------------------ B · Wege durch die Oberfläche
    S.section('B · Assistent, Export, Speichern, Vergleich, Vorlagen, Raster, Studio, Hilfe, Tour');
    {
      const o = await open(browser, srv.url + 'mockup-kitchen.html', { own: [origin] });
      const { page } = o;
      await B.startToWizard(page);
      const left = await B.runWizard(page, {});
      S.ok(!left.length, 'B: Assistent bis Anlegen');
      const ex = await B.openExport(page);
      for (const tab of ex.tabs) { await page.click(`#expTabs [data-exp="${tab}"]`); await tick(page, 80); }
      S.ok(ex.tabs.length >= 4, 'B: Exportdialog, alle Reiter angesehen (' + ex.tabs.join(', ') + ')');
      await page.check('#expPngChips').catch(() => {});
      const zip = await B.downloadZip(page, dl);
      S.ok(fs.statSync(zip).size > 2000, 'B: ZIP mit Seitenbildern (Canvas) heruntergeladen');
      await B.closeExport(page);
      const [save] = await Promise.all([page.waitForEvent('download', { timeout: 10000 }), page.click('#btnSave')]);
      const savedFile = path.join(dl, save.suggestedFilename()); await save.saveAs(savedFile);
      S.ok(/\.mockup\.json$/.test(savedFile), 'B: Speichern lädt die Arbeitsdatei herunter (blob:)');
      const older = JSON.parse(fs.readFileSync(savedFile, 'utf8')); older.pages[0].name += ' alt';
      await page.setInputFiles('#fileDiff', { name: 'alt.mockup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(older)) });
      await B.waitOpen(page, 'dlgDiff'); await page.click('#dlgDiff [data-close]'); await B.waitClosed(page, 'dlgDiff');
      S.ok(true, 'B: Vergleich mit Datei geöffnet und geschlossen');
      await page.click('#btnTemplates'); await B.waitOpen(page, 'dlgTemplates'); await tick(page);
      await page.click('#dlgTemplates [data-close]'); await B.waitClosed(page, 'dlgTemplates');
      await page.$eval('#btnGridCheck', b => b.click()); await B.waitOpen(page, 'dlgGrid'); await tick(page);   // im Modus Einfach ausgeblendet
      await page.click('#dlgGrid [data-close]'); await B.waitClosed(page, 'dlgGrid');
      await page.click('#btnPresent'); await tick(page, 250); const pres = await page.evaluate(() => document.body.classList.contains('present'));
      await page.keyboard.press('Escape'); await tick(page, 200);
      S.ok(pres, 'B: Vorlagen, Rasterprüfung, Präsentieren');
      // Studio über die Kachel-Leiste „Einrichten“, Typwahl über „Visual wählen“
      const leaf = await page.evaluate(() => { const p = MK.state.pages[0]; const l = MK.leaves(p.layout).find(x => x.visual); return l && l.id; });
      await page.click(`.tile[data-leaf="${leaf}"]`); await tick(page);
      await page.click('#tileBar [data-tb="setup"]'); await B.waitOpen(page, 'dlgStudio');
      const stuBtn = await page.$('#dlgStudio button:not([data-close])'); if (stuBtn) { await tick(page, 300); }
      await page.keyboard.press('Escape'); await B.waitClosed(page, 'dlgStudio');
      await page.click(`.tile[data-leaf="${leaf}"]`); await page.click('#tileBar [data-tb="pick"]'); await B.waitOpen(page, 'dlgCatalog'); await tick(page);
      await page.keyboard.press('Escape'); await B.waitClosed(page, 'dlgCatalog');
      S.ok(true, 'B: Studio und Typwahl geöffnet und geschlossen');
      await page.click('#btnHelp'); await B.waitOpen(page, 'dlgHelp'); await tick(page);
      await page.click('#helpAbout'); await B.waitOpen(page, 'dlgAbout'); await tick(page);
      await page.click('#dlgAbout [data-close]').catch(() => page.keyboard.press('Escape'));
      await B.waitClosed(page, 'dlgAbout');
      if (!(await B.isOpen(page, 'dlgHelp'))) await page.click('#btnHelp');
      await B.waitOpen(page, 'dlgHelp');
      await page.click('#helpTour');   // öffnet das Menü der Touren
      await page.waitForSelector('[data-tour]', { state: 'visible', timeout: 4000 });
      await page.click('[data-tour]');
      await page.waitForSelector('[data-mkt]', { state: 'visible', timeout: 4000 });
      for (let i = 0; i < 6; i++) { await page.keyboard.press('ArrowRight'); await tick(page, 220); }
      await page.keyboard.press('Escape'); await tick(page);
      S.ok(!(await page.$('[data-mkt]')) || !(await page.isVisible('[data-mkt]')), 'B: Hilfe, Über und Tour (sechs Schritte) durchlaufen');
      await page.click('#btnLang'); await page.waitForFunction(() => document.documentElement.lang === 'en');
      await page.click('#btnLang'); await page.waitForFunction(() => document.documentElement.lang === 'de');
      clean('B', o);
      await o.ctx.close();
    }

    // ------------------------------------------------------------ C · Bestehendes Projekt, Vorher und nachher
    S.section('C · Bestehendes Projekt, In Standards bringen, Vorher und nachher');
    {
      const FIX = path.join(REPO, 'tests', 'mockup', 'fixtures', 'altbericht');
      if (!fs.existsSync(FIX)) require('child_process').execFileSync(process.execPath, [path.join(FIX, '..', 'make-altbericht.js')]);
      const o = await open(browser, srv.url + 'mockup-kitchen.html', { own: [origin] });
      const { page } = o;
      await page.evaluate(FAKE_DIR);   // nicht addScriptTag: das wäre ein Inline-Skript und die CSP sperrt es
      await B.waitOpen(page, 'dlgStart', 6000);
      await page.click('#mksClose');
      const info = await page.evaluate(t => window.MK_STD.importDir(window.__fakeDir(t)), tree(FIX));
      S.ok(info && info.pages === 3, 'C: Bericht mit drei Seiten eingelesen', JSON.stringify(info));
      await B.waitOpen(page, 'dlgStd');
      await page.click('#stdGo');
      await page.waitForFunction(() => !!document.querySelector('#dlgStd .cmp'), null, { timeout: 8000 });
      const imgs = await page.$$eval('#dlgStd .cmp .img', els => els.map(e => !!e.querySelector('svg')));
      S.ok(imgs.length === 2 && imgs.every(Boolean), 'C: Vorher und nachher als Bild', JSON.stringify(imgs));
      const z = await page.$('#dlgStd .cmp .img'); if (z) { await z.click(); await tick(page, 250); }
      await page.keyboard.press('Escape'); await tick(page, 200);
      await page.keyboard.press('Control+z'); await tick(page, 300);
      clean('C', o);
      await o.ctx.close();
    }

    // ------------------------------------------------------------ D · dwg-Brücke mit anderem Port
    for (const host of ['127.0.0.1', 'localhost']) {
      S.section('D · dwg-Brücke an ' + host + ':' + DWG_PORT + ' (Seite auf ' + origin + ')');
      const dwgOrigin = 'http://' + host + ':' + DWG_PORT;
      const api = dwgOrigin + '/__dwg/';
      const seen = { state: 0, ret: 0, token: true };
      const cors = { 'access-control-allow-origin': origin, 'access-control-allow-headers': 'content-type, x-dwg-token', 'access-control-allow-methods': 'GET, POST' };
      let fixture = null;
      const route = async page => {
        await page.route(dwgOrigin + '/**', async r => {
          const rq = r.request(), u = new URL(rq.url());
          if (rq.method() === 'OPTIONS') { await r.fulfill({ status: 204, headers: cors }); return; }
          if (rq.headers()['x-dwg-token'] !== TOKEN) seen.token = false;
          if (u.pathname === '/__dwg/state' && !u.searchParams.has('since')) { seen.state++; await r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ rev: 1, origin: 'dwg', file: 'app-spec.json', state: fixture, spec: null }) }); return; }
          if (u.pathname === '/__dwg/state') { await r.fulfill({ status: 204, headers: cors }); return; }
          if (u.pathname === '/__dwg/draft') { await r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: '{"rev":2}' }); return; }
          if (u.pathname === '/__dwg/return') { seen.ret++; await r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ ok: true, file: 'app-spec.json', pages: 1, tiles: 1, stay: false }) }); return; }
          await r.fulfill({ status: 404, headers: cors, body: '' });
        });
      };
      // Stand für dwg: Beispiel des Tools aus einer frischen Seite
      {
        const ctx = await browser.newContext(); const p = await ctx.newPage();
        await p.goto(srv.url + 'mockup-kitchen.html'); await p.waitForFunction(() => window.MK && window.MK.state);
        fixture = await p.evaluate(() => { const s = JSON.parse(JSON.stringify(MK.state)); s.name = 'Stand aus dwg'; s.lang = 'de'; return s; });
        await ctx.close();
      }
      const o = await open(browser, `${srv.url}mockup-kitchen.html?dwg=${encodeURIComponent(api)}&token=${TOKEN}`, { own: [origin, dwgOrigin], route });
      const { page } = o;
      const ready = await page.evaluate(() => window.MK_DWG && window.MK_DWG.ready);
      const name = await page.evaluate(() => MK.state.name);
      S.ok(ready === true && seen.state === 1 && name === 'Stand aus dwg', 'D ' + host + ': Stand von dwg geladen (anderer Port)', JSON.stringify({ ready, state: seen.state, name }));
      const r = await page.evaluate(() => window.MK_DWG.send().then(x => x, e => ({ err: e.message })));
      S.ok(r && r.ok && seen.ret === 1 && seen.token, 'D ' + host + ': Rückgabe an dwg geschickt, Token als Kopfzeile', JSON.stringify(r));
      clean('D ' + host, o, /__dwg\//);
      await o.ctx.close();
    }

    // ------------------------------------------------------------ E · Live-Modus
    S.section('E · Live-Modus mit File System Access');
    {
      const o = await open(browser, srv.url + 'mockup-kitchen.html?live=1', { own: [origin], init: LIVE_FS });
      const { page } = o;
      await page.waitForFunction(() => window.MK && window.MK_LIVE && window.MK_LIVE.supported, null, { timeout: 6000 });
      await page.evaluate(() => window.__fs.write('Demo.pbip', JSON.stringify({ version: '1.0', artifacts: [{ report: { path: 'Demo.Report' } }] })));
      await page.evaluate(() => window.MK_LIVE.connect());
      const spec = await page.waitForFunction(() => window.__fs.has('mockup/mockup-spec.json'), null, { timeout: 6000 }).then(() => true, () => false);
      S.ok(spec, 'E: verbunden, Spec in mockup/ geschrieben');
      const seq = await page.evaluate(() => window.MK_LIVE.deploy());
      const shots = await page.waitForFunction(s => window.__fs.has('mockup/kitchen/' + s + '/tiles.json'), seq, { timeout: 10000 }).then(() => true, () => false);
      const files = await page.evaluate(s => window.__fs.list('mockup/kitchen/' + s), seq);
      S.ok(seq && shots && files.some(f => /\.png$/.test(f)), 'E: Deploy angefordert, Seitenbilder gerendert (Canvas, blob:)', JSON.stringify({ seq, files }));
      await page.click('#tabLive').catch(() => {}); await tick(page, 300);
      clean('E', o);
      await o.ctx.close();
    }

    // ------------------------------------------------------------ F · Gegentest
    S.section('F · Gegentest: Eingeschleustes läuft nicht');
    {
      const o = await open(browser, srv.url + 'mockup-kitchen.html', { own: [origin] });
      const { page, csp: v } = o;
      await page.waitForFunction(() => window.MK && window.MK.state);
      const res = await page.evaluate(async () => {
        const out = {};
        window.__pwn = [];
        const host = document.createElement('div'); document.body.appendChild(host);
        host.innerHTML = '<img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" onload="window.__pwn.push(\'img\')"><b onclick="window.__pwn.push(\'click\')">x</b>';
        host.querySelector('b').click();
        const s = document.createElement('script'); s.textContent = 'window.__pwn.push("script")'; document.body.appendChild(s);
        const a = document.createElement('a'); a.href = 'javascript:window.__pwn.push("js-link")'; host.appendChild(a); a.click();
        // eval und new Function erst in einer späteren Aufgabe: während page.evaluate erlaubt DevTools Code aus Text
        await new Promise(r => setTimeout(() => {
          try { (0, eval)('window.__pwn.push("eval")'); out.eval = 'lief'; } catch (e) { out.eval = e.name; }
          try { new Function('window.__pwn.push("fn")')(); out.fn = 'lief'; } catch (e) { out.fn = e.name; }
          r();
        }, 0));
        try { setTimeout('window.__pwn.push("timeout")', 0); } catch (e) { /* gesperrt */ }
        try { await fetch('https://example.invalid/x'); out.fetch = 'lief'; } catch (e) { out.fetch = e.name; }
        const ob = document.createElement('object'); ob.data = 'data:text/html,<p>x</p>'; host.appendChild(ob);
        const base = document.createElement('base'); base.href = 'https://example.invalid/'; document.head.appendChild(base);
        out.base = document.baseURI;
        await new Promise(r => setTimeout(r, 400));
        out.pwn = window.__pwn.slice();
        base.remove(); host.remove();
        return out;
      });
      await tick(page, 300);
      const dirs = new Set(v.map(x => x.dir));
      S.ok(!res.pwn.length, 'F: kein eingeschleuster Code lief', res.pwn.join(', '));
      S.ok(res.eval === 'EvalError' && res.fn === 'EvalError', 'F: eval und new Function gesperrt (EvalError)', res.eval + ' ' + res.fn);
      S.ok(res.fetch === 'TypeError' && !o.log.foreign.length, 'F: Anfrage an fremden Server gar nicht erst gestellt', res.fetch + ' ' + o.log.foreign.join(' '));
      S.ok(!/example\.invalid/.test(res.base), 'F: <base> auf fremde Adresse wirkt nicht', res.base);
      S.ok(dirs.has('script-src-elem') && dirs.has('script-src-attr') && dirs.has('script-src') && dirs.has('connect-src') && dirs.has('object-src') && dirs.has('base-uri'),
        'F: Verstöße gemeldet (script-src-elem, script-src-attr, script-src, connect-src, object-src, base-uri)', [...dirs].join(', '));
      await o.ctx.close();
    }
  } catch (e) { S.errors++; console.log('ABBRUCH: ' + (e && e.stack || e)); }
  await browser.close();
  await srv.close();
  fs.rmSync(dl, { recursive: true, force: true });
  S.done();
})().catch(e => S.crash(e));
