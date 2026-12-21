'use strict';
/* MockupKitchen live (assets/mockup/live.js) im Browser, ohne Runner und ohne Power BI: der Projektordner ist ein
   File-System-Access-Ersatz im Speicher (addInitScript). Prüft die Review-Fixes vom 21.12.2026:
     L4   Verbinden schreibt nie ungefragt über eine fremde mockup/mockup-spec.json (Laden / Überschreiben / Abbrechen)
     L3   Seitengröße und Kachel-Rechtecke aus kitchen/<seq>/tiles.json landen nur als Zahl im Stil (kein HTML-Einschleusen)
     L10b Countdown vor dem Neustart nur bei awaiting.countdown === true
     L5   Zustand interrupted: rote Bandzeile mit der Meldung des Runners, Deploy-Knopf als Fehler
   Runde 2 (21.12.2026): MK.state wirft bzw. setPages liefert false: Toast, kein halber Stand im Kitchen und im Live-Band;
     L9 Freigabe-Hash Form 2 (before, Bindungsschlüssel), Gegenprobe gegen model_ops in Python;
     L10 nur ein verbundener Tab je Projekt (navigator.locks, ohne locks über localStorage)

   Aufruf:  node mockup-live/tests/live_js.test.js      (Port 8746, mit MK_LIVE_TEST_PORT änderbar)
   Braucht Playwright mit Chromium (wie tests/mockup). Dauer rund 30 s. */

const path = require('path');
const fs = require('fs');
const http = require('http');
const { suite, loadPlaywright, REPO } = require(path.join(__dirname, '..', '..', 'tests', 'mockup', 'lib', 'env.js'));

const S = suite('mockup-live live.js');
const PORT = +process.env.MK_LIVE_TEST_PORT || 8746;

// Projektordner im Speicher: Verzeichnisse als Map, Dateien als Blob; window.__fs liest und schreibt für den Test
const INIT = `(() => {
  const dirNode = name => ({ kind: 'directory', name, children: new Map() });
  const root = dirNode('Proj');
  const nf = n => new DOMException('not found: ' + n, 'NotFoundError');
  function dirHandle(node) {
    return {
      kind: 'directory', name: node.name, __node: node,
      async *entries() { for (const [n, c] of Array.from(node.children)) yield [n, c.kind === 'directory' ? dirHandle(c) : fileHandle(c)]; },
      async getDirectoryHandle(n, o) { let c = node.children.get(n); if (!c) { if (!(o && o.create)) throw nf(n); c = dirNode(n); node.children.set(n, c); }
        if (c.kind !== 'directory') throw new DOMException('kind', 'TypeMismatchError'); return dirHandle(c); },
      async getFileHandle(n, o) { let c = node.children.get(n); if (!c) { if (!(o && o.create)) throw nf(n); c = { kind: 'file', name: n, data: new Blob([]), mtime: Date.now(), writes: 0 }; node.children.set(n, c); }
        if (c.kind !== 'file') throw new DOMException('kind', 'TypeMismatchError'); return fileHandle(c); },
      async removeEntry(n) { node.children.delete(n); },
      async queryPermission() { return 'granted'; }, async requestPermission() { return 'granted'; },
      async isSameEntry(o) { return !!o && o.__node === node; },
    };
  }
  function fileHandle(node) {
    return { kind: 'file', name: node.name, __node: node,
      async getFile() { return new File([node.data], node.name, { lastModified: node.mtime }); },
      async createWritable() { const parts = []; return { async write(d) { parts.push(d); }, async truncate() {}, async seek() {}, async close() { node.data = new Blob(parts); node.mtime = Date.now(); node.writes++; } }; },
      async queryPermission() { return 'granted'; }, async requestPermission() { return 'granted'; } };
  }
  function walk(p, create) {
    const parts = String(p).split('/').filter(Boolean); let n = root;
    for (const seg of parts.slice(0, -1)) { let c = n.children.get(seg); if (!c) { if (!create) return null; c = dirNode(seg); n.children.set(seg, c); } n = c; }
    return { dir: n, name: parts[parts.length - 1] };
  }
  window.__fs = {
    write(p, text) { const w = walk(p, true); w.dir.children.set(w.name, { kind: 'file', name: w.name, data: new Blob([text]), mtime: Date.now(), writes: 0 }); },
    async read(p) { const w = walk(p, false); const f = w && w.dir.children.get(w.name); return f && f.kind === 'file' ? f.data.text() : null; },
    writes(p) { const w = walk(p, false); const f = w && w.dir.children.get(w.name); return f ? f.writes : -1; },
  };
  window.showDirectoryPicker = async () => dirHandle(root);
  try {
    localStorage.setItem('mockupkitchen.start.v1', 'off'); localStorage.setItem('mockupkitchen.tour.v1', 'later'); localStorage.setItem('mockupkitchen.live', '1');
  } catch (e) { /* ohne Speicher */ }
})();`;

const PBIP = JSON.stringify({ version: '1.0', artifacts: [{ report: { path: 'Demo.Report' } }] });
const sleep = ms => new Promise(r => setTimeout(r, ms));

function startServer() {
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
  const srv = http.createServer((req, res) => {
    const rel = decodeURIComponent(req.url.split('?')[0]); const file = path.join(REPO, rel);
    if (!file.startsWith(REPO) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end('404'); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve, reject) => { srv.once('error', reject); srv.listen(PORT, '127.0.0.1', () => resolve({ url: 'http://127.0.0.1:' + PORT + '/', close: () => new Promise(r => srv.close(r)) })); });
}

async function fresh(browser, base, setup) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'de-DE' });
  await ctx.addInitScript(INIT);
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(base + 'mockup-kitchen.html?live=1', { waitUntil: 'load' });
  await page.waitForFunction(() => window.MK && window.MK_LIVE && window.MK_EXPORT && window.MK_LIVE.supported);
  await page.evaluate(p => window.__fs.write('Demo.pbip', p), PBIP);
  if (setup) await page.evaluate(setup.fn, setup.arg);
  return { ctx, page, errors };
}
const askOpen = page => page.evaluate(() => { const d = document.getElementById('dlgAsk'); return !!(d && d.open); });
async function waitFor(page, fn, arg, ms) { try { await page.waitForFunction(fn, arg, { timeout: ms || 4000 }); return true; } catch (e) { return false; } }
const readSpec = async page => { const t = await page.evaluate(() => window.__fs.read('mockup/mockup-spec.json')); try { return t ? JSON.parse(t) : null; } catch (e) { return t; } };
// Fremde Skizze: andere Namen, specHash aus buildSpec; danach steht der Ausgangsstand wieder (gleicher Hash wie vorher)
const FOREIGN = () => {
  const orig = JSON.parse(JSON.stringify(MK.state)); const before = MK_EXPORT.buildSpec().meta.specHash;
  const st = JSON.parse(JSON.stringify(orig)); st.name = 'Fremdprojekt'; st.pages[0].name = 'Fremdseite';
  MK.state = st; const spec = MK_EXPORT.buildSpec(); MK.state = orig;
  return { spec, before, after: MK_EXPORT.buildSpec().meta.specHash, st };
};

(async () => {
  let pw; try { pw = loadPlaywright(); } catch (e) { S.skipped('Playwright fehlt: ' + e.message.split('\n')[0]); S.done(); return; }
  let server; try { server = await startServer(); } catch (e) { S.ok(false, 'Server auf Port ' + PORT, e.message); S.done(); return; }
  const browser = await pw.chromium.launch();
  try {
    // ------------------------------------------------------------------ L4: keine Spec im Ordner
    S.section('L4 · Verbinden ohne Spec im Ordner');
    {
      const { ctx, page, errors } = await fresh(browser, server.url);
      await page.evaluate(() => window.MK_LIVE.connect());
      S.ok(!(await askOpen(page)), 'keine Rückfrage, wenn mockup/ noch keine Spec hat');
      const ok = await waitFor(page, () => window.__fs.writes('mockup/mockup-spec.json') > 0);
      const spec = await readSpec(page); const hash = await page.evaluate(() => MK_EXPORT.buildSpec().meta.specHash);
      S.ok(ok && spec && spec.meta && spec.meta.specHash === hash, 'Spec sofort geschrieben, Hash = aktueller Stand', JSON.stringify(spec && spec.meta));
      S.ok(!errors.length, 'keine Seitenfehler', errors.join(' | '));
      await ctx.close();
    }
    // ------------------------------------------------------------------ L4: gleiche Spec
    S.section('L4 · gleiche Spec im Ordner');
    {
      const { ctx, page } = await fresh(browser, server.url, { fn: () => window.__fs.write('mockup/mockup-spec.json', JSON.stringify(MK_EXPORT.buildSpec(), null, 2)) });
      await page.evaluate(() => window.MK_LIVE.connect());
      S.ok(!(await askOpen(page)) && (await page.evaluate(() => window.MK_LIVE.info().connected)), 'gleicher specHash: verbunden ohne Rückfrage');
      await ctx.close();
    }
    // ------------------------------------------------------------------ L4: fremde Spec, Abbrechen
    S.section('L4 · fremde Spec, Abbrechen');
    {
      const { ctx, page } = await fresh(browser, server.url);
      const f = await page.evaluate(FOREIGN);
      S.ok(f.before === f.after && f.spec.meta.specHash !== f.before, 'Testaufbau: fremder Hash weicht ab, Ausgangsstand unverändert');
      const raw = JSON.stringify(f.spec, null, 2);
      await page.evaluate(r => window.__fs.write('mockup/mockup-spec.json', r), raw);
      await page.evaluate(() => { window.__conn = window.MK_LIVE.connect(); });
      S.ok(await waitFor(page, () => { const d = document.getElementById('dlgAsk'); return !!(d && d.open); }), 'Rückfrage erscheint vor dem ersten Schreiben');
      const txt = await page.evaluate(() => document.getElementById('dlgAsk').textContent);
      S.ok(/Fremdprojekt/.test(txt) && txt.includes(f.spec.meta.specHash), 'Rückfrage nennt Namen und Stand der Skizze im Ordner', txt.slice(0, 300));
      const nBtn = await page.evaluate(() => document.querySelectorAll('#dlgAskFoot [data-ask]').length);
      S.ok(nBtn === 3, 'drei Wege: Laden, Überschreiben, Abbrechen', nBtn);
      await page.evaluate(() => window.dispatchEvent(new Event('mk:changed')));
      const dep = await page.evaluate(() => window.MK_LIVE.deploy());
      await sleep(1600);
      S.ok((await page.evaluate(() => window.__fs.read('mockup/mockup-spec.json'))) === raw, 'solange die Frage offen ist: Spec im Ordner unverändert (auch nach mk:changed)');
      S.ok(dep === null && (await page.evaluate(() => window.__fs.read('mockup/deploy-request.json'))) === null, 'Deploy während der Frage: nichts angefordert');
      S.ok((await page.evaluate(() => window.__fs.read('mockup/AGENT-BRIEF.md'))) === null, 'auch kein AGENT-BRIEF.md');
      await page.click('#dlgAskFoot [data-ask="2"]');
      await page.evaluate(() => window.__conn);
      S.ok(!(await page.evaluate(() => window.MK_LIVE.info().connected)), 'Abbrechen: nicht verbunden');
      await sleep(1200);
      S.ok((await page.evaluate(() => window.__fs.read('mockup/mockup-spec.json'))) === raw, 'Abbrechen: Spec im Ordner bleibt, wie sie ist');
      await ctx.close();
    }
    // ------------------------------------------------------------------ L4: fremde Spec, Überschreiben
    S.section('L4 · fremde Spec, Überschreiben');
    {
      const { ctx, page } = await fresh(browser, server.url);
      const f = await page.evaluate(FOREIGN);
      await page.evaluate(r => window.__fs.write('mockup/mockup-spec.json', r), JSON.stringify(f.spec));
      await page.evaluate(() => { window.__conn = window.MK_LIVE.connect(); });
      await waitFor(page, () => { const d = document.getElementById('dlgAsk'); return !!(d && d.open); });
      await page.click('#dlgAskFoot [data-ask="1"]');
      await page.evaluate(() => window.__conn);
      const ok = await waitFor(page, h => { return window.__fs.read('mockup/mockup-spec.json').then(t => { try { return JSON.parse(t).meta.specHash === h; } catch (e) { return false; } }); }, f.before);
      S.ok(ok, 'Überschreiben: Spec im Ordner hat danach den geöffneten Stand');
      S.ok(await page.evaluate(() => window.MK_LIVE.info().connected), 'Überschreiben: verbunden');
      await ctx.close();
    }
    // ------------------------------------------------------------------ L4: fremde Spec, Laden (über kitchen/<n>/state.json)
    S.section('L4 · fremde Spec, Laden');
    {
      const { ctx, page } = await fresh(browser, server.url);
      const f = await page.evaluate(FOREIGN);
      const st = Object.assign({}, f.st); st.pages = st.pages.map((p, i) => i ? p : Object.assign({}, p, { name: 'AusStateJson' }));
      await page.evaluate(a => {
        window.__fs.write('mockup/mockup-spec.json', JSON.stringify(a.spec));
        window.__fs.write('mockup/kitchen/3/tiles.json', JSON.stringify({ contract: 1, seq: 3, specHash: a.spec.meta.specHash, pages: [], tiles: {} }));
        window.__fs.write('mockup/kitchen/3/state.json', JSON.stringify(a.st));
        window.__fs.write('mockup/kitchen/4/tiles.json', JSON.stringify({ contract: 1, seq: 4, specHash: 'anderer', pages: [], tiles: {} }));
      }, { spec: f.spec, st });
      await page.evaluate(() => { window.__conn = window.MK_LIVE.connect(); });
      await waitFor(page, () => { const d = document.getElementById('dlgAsk'); return !!(d && d.open); });
      await page.click('#dlgAskFoot [data-ask="0"]');
      await page.evaluate(() => window.__conn);
      const now = await page.evaluate(() => ({ name: MK.state.name, page: MK.state.pages[0].name, connected: window.MK_LIVE.info().connected }));
      S.ok(now.connected && now.name === 'Fremdprojekt' && now.page === 'AusStateJson', 'Laden: Skizze verlustfrei aus kitchen/3/state.json (passender specHash)', JSON.stringify(now));
      // ohne passenden Kitchen-Stand: über die Spec
      const { ctx: ctx2, page: p2 } = await fresh(browser, server.url);
      const f2 = await p2.evaluate(FOREIGN);
      await p2.evaluate(r => window.__fs.write('mockup/mockup-spec.json', r), JSON.stringify(f2.spec));
      await p2.evaluate(() => { window.__conn = window.MK_LIVE.connect(); });
      await waitFor(p2, () => { const d = document.getElementById('dlgAsk'); return !!(d && d.open); });
      await p2.click('#dlgAskFoot [data-ask="0"]');
      await p2.evaluate(() => window.__conn);
      const n2 = await p2.evaluate(() => ({ name: MK.state.name, page: MK.state.pages[0].name }));
      S.ok(n2.name === 'Fremdprojekt' && n2.page === 'Fremdseite', 'Laden ohne Kitchen-Stand: Skizze aus der Spec', JSON.stringify(n2));
      const ok = await waitFor(p2, () => window.__fs.read('mockup/mockup-spec.json').then(t => { try { return JSON.parse(t).meta.specHash === MK_EXPORT.buildSpec().meta.specHash; } catch (e) { return false; } }));
      S.ok(ok, 'Laden: danach schreibt das Kitchen den geladenen Stand weiter');
      await p2.evaluate(() => { if (document.activeElement) document.activeElement.blur(); });
      await p2.keyboard.press('Control+z');
      S.ok(await waitFor(p2, () => MK.state.name !== 'Fremdprojekt' && MK.state.pages[0].name !== 'Fremdseite'), 'Strg+Z holt die vorige Skizze zurück');
      await ctx.close(); await ctx2.close();
    }
    // ------------------------------------------------------------------ L4: Spec im Ordner nicht lesbar
    S.section('L4 · Spec im Ordner nicht lesbar');
    {
      const { ctx, page } = await fresh(browser, server.url, { fn: () => window.__fs.write('mockup/mockup-spec.json', '{ halb geschrieben') });
      await page.evaluate(() => { window.__conn = window.MK_LIVE.connect(); });
      S.ok(await waitFor(page, () => { const d = document.getElementById('dlgAsk'); return !!(d && d.open); }), 'nicht lesbare Spec: trotzdem Rückfrage');
      S.ok((await page.evaluate(() => document.querySelectorAll('#dlgAskFoot [data-ask]').length)) === 2, 'nur Überschreiben und Abbrechen (nichts zu laden)');
      await page.keyboard.press('Escape');
      await page.evaluate(() => window.__conn);
      S.ok(!(await page.evaluate(() => window.MK_LIVE.info().connected)) && (await page.evaluate(() => window.__fs.read('mockup/mockup-spec.json'))) === '{ halb geschrieben', 'Esc wie Abbrechen: nicht verbunden, Datei unverändert');
      await ctx.close();
    }
    // ------------------------------------------------------------------ L3: tiles.json mit HTML in width/height und rect
    S.section('L3 · tiles.json aus dem Projektordner');
    {
      const { ctx, page, errors } = await fresh(browser, server.url);
      await page.evaluate(() => window.MK_LIVE.connect());
      await page.evaluate(() => {
        const name = MK.page().name; const bad = '1"><img src=x id=pwn onerror="window.__pwned=1">';
        window.__fs.write('mockup/kitchen/1/tiles.json', JSON.stringify({ contract: 1, seq: 1, specHash: 'x', pages: [{ name, file: 'a.png', png: 'kitchen/1/a.png', width: bad, height: '9;background:url(//evil)' }],
          tiles: { t1: { page: name, id: 'mk_t1', kind: 'kpi', displayName: '<img src=x id=pwn2 onerror="window.__pwned=2">', rect: { x: bad, y: 'a', w: bad, h: null } } } }));
      });
      await page.evaluate(() => window.MK_LIVE.openResult(1));
      await waitFor(page, () => !!document.querySelector('#liveResult .lv-fit') && !!document.querySelector('#liveResult .lv-trow'));
      const side = await page.evaluate(() => ({ styles: Array.from(document.querySelectorAll('#liveResult .lv-fit')).map(e => e.getAttribute('style') || ''), pwn: document.querySelectorAll('#liveResult #pwn, #liveResult #pwn2, #liveResult img[src="x"]').length, flag: window.__pwned || 0 }));
      S.ok(side.styles.length && side.styles.every(s => /^--ar:\d+(\.\d+)?\/\d+(\.\d+)?$/.test(s) || s === ''), 'Seitenverhältnis nur als Zahl', side.styles.join(' | '));
      S.ok(!side.pwn && !side.flag, 'kein eingeschleustes Element aus width/height oder displayName', JSON.stringify(side));
      await page.click('#liveResult [data-lv="resMode"][data-mode="slider"]');
      const stack = await page.evaluate(() => { const s = document.getElementById('liveStack'); return s ? s.getAttribute('style') : null; });
      S.ok(stack != null && /^--arw:\d+(\.\d+)?;--arh:\d+(\.\d+)?$/.test(stack), 'Stapel (--arw/--arh) nur als Zahl', stack);
      S.ok(!(await page.evaluate(() => window.__pwned || document.querySelector('#pwn, #pwn2'))), 'auch nach Moduswechsel nichts eingeschleust');
      S.ok(!errors.length, 'keine Seitenfehler (auch mit kaputtem rect)', errors.join(' | '));
      await ctx.close();
    }
    // ------------------------------------------------------------------ L10b: Countdown nur bei countdown: true
    S.section('L10b · Countdown vor dem Neustart');
    {
      const { ctx, page } = await fresh(browser, server.url);
      await page.evaluate(() => window.MK_LIVE.connect());
      const status = (since, extra) => JSON.stringify({ contract: 1, seq: 1, state: 'running', runner: { heartbeatAt: new Date().toISOString(), state: 'awaiting', pid: 1, version: 'test', projectPath: '/x/Proj' },
        awaiting: Object.assign({ kind: 'restart', since, options: ['restart', 'skipRestart', 'cancel'], restartReason: 'Test' }, extra || {}) });
      await page.evaluate(s => window.__fs.write('mockup/agent-status.json', s), status('a'));
      await page.evaluate(() => window.MK_LIVE.poll());
      S.ok(await waitFor(page, () => { const d = document.getElementById('dlgLiveRestart'); return !!(d && d.open); }), 'Rückfrage Neustart offen');
      const a = await page.evaluate(() => ({ btn: (document.getElementById('liveCdBtn') || {}).textContent, note: (document.getElementById('liveCdNote') || {}).textContent, want: MK_I18N.t('live.confirm.restart'), noCd: MK_I18N.t('live.restart.noCd') }));
      S.ok(a.btn === a.want && a.note === a.noCd, 'ohne countdown-Feld: kein Countdown', JSON.stringify(a));
      await page.evaluate(s => window.__fs.write('mockup/agent-status.json', s), status('b', { countdown: true }));
      await page.evaluate(() => window.MK_LIVE.poll());
      const b = await page.evaluate(() => ({ note: (document.getElementById('liveCdNote') || {}).textContent, cd: MK_I18N.t('live.restart.cdNote') }));
      S.ok(b.note === b.cd, 'countdown: true: Countdown läuft', JSON.stringify(b));
      await page.evaluate(s => window.__fs.write('mockup/agent-status.json', s), status('c', { countdown: 'ja' }));
      await page.evaluate(() => window.MK_LIVE.poll());
      const c = await page.evaluate(() => ({ note: (document.getElementById('liveCdNote') || {}).textContent, noCd: MK_I18N.t('live.restart.noCd') }));
      S.ok(c.note === c.noCd, 'countdown: "ja" (kein true): kein Countdown', JSON.stringify(c));
      await ctx.close();
    }
    // ------------------------------------------------------------------ L5: interrupted
    S.section('L5 · Zustand interrupted');
    {
      const { ctx, page, errors } = await fresh(browser, server.url, { fn: () => localStorage.setItem('mockupkitchen.live.v1', JSON.stringify({ Demo: { seq: 2, real: 2 } })) });
      await page.evaluate(() => window.__fs.write('mockup/agent-status.json', JSON.stringify({ contract: 1, seq: 2, state: 'interrupted', finishedAt: new Date().toISOString(),
        message: 'Sicherung backup/2 unvollständig <img src=x id=pwn4 onerror="window.__pwned=4">', runner: { heartbeatAt: new Date().toISOString(), state: 'idle', pid: 1, version: 'test', projectPath: '/x/Proj' } })));
      await page.evaluate(() => window.MK_LIVE.connect());
      await page.evaluate(() => window.MK_LIVE.poll());
      const ok = await waitFor(page, () => { const r = document.getElementById('liveBandRow'); return !!(r && !r.hidden && /unterbrochen/.test(r.textContent)); });
      const row = await page.evaluate(() => { const r = document.getElementById('liveBandRow'); return { cls: r.className, txt: r.textContent, retry: !!r.querySelector('[data-lv="retry"]'), proto: !!r.querySelector('[data-lv="protocol"]'), pwn: !!document.getElementById('pwn4') || !!window.__pwned, chip: window.MK_LIVE.info().dep.s }; });
      S.ok(ok && /\bbad\b/.test(row.cls) && /backup\/2 unvollständig/.test(row.txt), 'rote Bandzeile mit der Meldung des Runners', JSON.stringify(row));
      S.ok(row.proto && !row.retry, 'Details statt „Erneut versuchen" (erst den Bericht prüfen)', JSON.stringify(row));
      S.ok(!row.pwn, 'Meldung escaped', JSON.stringify(row));
      S.ok(row.chip === 'error', 'Deploy-Knopf zeigt Fehler', row.chip);
      S.ok(!errors.length, 'keine Seitenfehler', errors.join(' | '));
      await ctx.close();
    }
    // ------------------------------------------------------------------ Runde 2: MK.state wirft, setPages liefert false
    const BREAK_STATE = () => {
      window.__toasts = []; const t0 = MK.toast; MK.toast = (m, ms) => { window.__toasts.push(String(m)); return t0(m, ms); };
      const d = Object.getOwnPropertyDescriptor(MK, 'state');
      Object.defineProperty(MK, 'state', { configurable: true, enumerable: true, get: d.get, set() { throw new Error('Stand kaputt'); } });
    };
    S.section('R2 · MK.state wirft beim Laden der Skizze aus dem Ordner');
    {
      const { ctx, page, errors } = await fresh(browser, server.url);
      const f = await page.evaluate(FOREIGN);
      const raw = JSON.stringify(f.spec);
      await page.evaluate(r => window.__fs.write('mockup/mockup-spec.json', r), raw);
      await page.evaluate(BREAK_STATE);
      await page.evaluate(() => { window.__conn = window.MK_LIVE.connect(); });
      await waitFor(page, () => { const d = document.getElementById('dlgAsk'); return !!(d && d.open); });
      await page.click('#dlgAskFoot [data-ask="0"]');
      await page.evaluate(() => window.__conn);
      const r = await page.evaluate(() => ({ connected: window.MK_LIVE.info().connected, name: MK.state.name, page: MK.state.pages[0].name, toasts: window.__toasts }));
      S.ok(!r.connected && r.name !== 'Fremdprojekt' && r.page !== 'Fremdseite', 'Laden scheitert: nicht verbunden, geöffnete Skizze bleibt', JSON.stringify(r));
      S.ok(r.toasts.some(x => /Stand kaputt/.test(x)), 'Toast nennt den Fehler', r.toasts.join(' | '));
      await sleep(1200);
      S.ok((await page.evaluate(() => window.__fs.read('mockup/mockup-spec.json'))) === raw, 'Spec im Ordner unverändert');
      S.ok(!errors.length, 'keine Seitenfehler', errors.join(' | '));
      await ctx.close();
    }
    S.section('R2 · MK.state wirft bei „Zurück zu Deploy n"');
    {
      const { ctx, page, errors } = await fresh(browser, server.url, { fn: () => localStorage.setItem('mockupkitchen.live.v1', JSON.stringify({ Demo: { seq: 3, real: 2 } })) });
      await page.evaluate(() => {
        const st = JSON.parse(JSON.stringify(MK.state)); st.name = 'StandVon1';
        window.__fs.write('mockup/kitchen/1/state.json', JSON.stringify(st));
        window.__fs.write('mockup/agent-status.json', JSON.stringify({ contract: 1, seq: 3, state: 'applied', finishedAt: new Date().toISOString(), message: 'zurück',
          restored: { fromBackup: 1, source: 2, spec: '.state/specs/1.json' }, runner: { heartbeatAt: new Date().toISOString(), state: 'idle', pid: 1, version: 'test', projectPath: '/x/Proj' } }));
      });
      const before = await page.evaluate(() => MK.state.name);
      await page.evaluate(BREAK_STATE);
      await page.evaluate(() => window.MK_LIVE.connect());
      await page.evaluate(() => window.MK_LIVE.poll());
      const ok = await waitFor(page, () => { const r = document.getElementById('liveBandRow'); return !!(r && !r.hidden && /nicht übernehmen/.test(r.textContent)); });
      const r = await page.evaluate(() => ({ name: MK.state.name, real: window.MK_LIVE.info().real, restored: window.MK_LIVE.info().restored, toasts: window.__toasts, row: (document.getElementById('liveBandRow') || {}).textContent }));
      S.ok(ok && r.restored && r.restored.ok === false, 'Bandzeile: Skizze ließ sich nicht übernehmen', JSON.stringify(r));
      S.ok(r.name === before && r.real === 2, 'Skizze und letzter Deploy unverändert (kein halber Stand)', JSON.stringify(r));
      S.ok(r.toasts.some(x => /Stand kaputt/.test(x)), 'Toast nennt den Fehler', r.toasts.join(' | '));
      S.ok(!errors.length, 'keine Seitenfehler', errors.join(' | '));
      await ctx.close();
    }
    for (const mode of ['false', 'throw']) {
      S.section('R2 · Layout aus dem Bericht: setPages ' + (mode === 'false' ? 'liefert false' : 'wirft'));
      const { ctx, page, errors } = await fresh(browser, server.url);
      const before = await page.evaluate(m => {
        window.__fs.write('Demo.Report/definition.pbir', '{}');
        window.__toasts = []; const t0 = MK.toast; MK.toast = (x, ms) => { window.__toasts.push(String(x)); return t0(x, ms); };
        MK.askYes = async () => true;
        window.MK_PBIR = { readDir: async () => ({ pages: [{ name: 'Kaputt' }], warnings: [] }),
          applyTo: (mk, r) => { mk.state.spacing.margin = 77; mk.state.design.tile = 'xx'; mk.state.chrome.header.title = 'Fremd'; if (m === 'throw') throw new Error('setPages kaputt'); return mk.setPages(r.pages, {}); } };
        const S0 = MK.state; return JSON.stringify({ sp: S0.spacing, de: S0.design, ch: S0.chrome, pg: S0.pages.length, cur: S0.cur });
      }, mode);
      await page.evaluate(() => window.MK_LIVE.connect());
      const r = await page.evaluate(() => { const S0 = MK.state; return { now: JSON.stringify({ sp: S0.spacing, de: S0.design, ch: S0.chrome, pg: S0.pages.length, cur: S0.cur }), toasts: window.__toasts, connected: window.MK_LIVE.info().connected }; });
      S.ok(r.now === before, 'Abstände, Gestaltung, Rahmen und Seiten wie vorher', r.now.slice(0, 200));
      const want = mode === 'false' ? /keine brauchbare Seite/ : /setPages kaputt/;
      S.ok(r.toasts.some(x => want.test(x)) && !r.toasts.some(x => /Layout übernommen/.test(x)), 'Toast nennt den Grund, kein „Layout übernommen"', r.toasts.join(' | '));
      S.ok(r.connected && (await page.evaluate(() => window.__fs.read('mockup/baseline-spec.json'))) === null, 'verbunden, keine Grundlinie geschrieben');
      S.ok(!errors.length, 'keine Seitenfehler', errors.join(' | '));
      await ctx.close();
    }
    // ------------------------------------------------------------------ Runde 2: add-only, Namenskonflikt als eigene Bandzeile
    S.section('R2 · add-only: Seitenname schon im Bericht');
    {
      const { ctx, page, errors } = await fresh(browser, server.url, { fn: () => localStorage.setItem('mockupkitchen.live.v1', JSON.stringify({ Demo: { seq: 3, real: 2 } })) });
      await page.evaluate(() => window.__fs.write('mockup/agent-status.json', JSON.stringify({ contract: 1, seq: 3, state: 'blocked', finishedAt: new Date().toISOString(),
        message: 'Nur neue Seiten (meta.addOnly): „Übersicht" gibt es im Bericht schon',
        addOnlyConflict: { pages: [{ page: 'Übersicht <img src=x id=pwn5 onerror="window.__pwned=5">', reportName: 'Übersicht', folder: 'f00' }] },
        steps: [{ id: 'build', state: 'error', msg: 'Nur neue Seiten (meta.addOnly)' }], todos: [],
        runner: { heartbeatAt: new Date().toISOString(), state: 'idle', pid: 1, version: 'test', projectPath: '/x/Proj' } })));
      await page.evaluate(() => window.MK_LIVE.connect());
      await page.evaluate(() => window.MK_LIVE.poll());
      const ok = await waitFor(page, () => { const r = document.getElementById('liveBandRow'); return !!(r && !r.hidden && /schon im Bericht/.test(r.textContent)); });
      const row = await page.evaluate(() => { const r = document.getElementById('liveBandRow'); return { txt: r.textContent, proto: !!r.querySelector('[data-lv="protocol"]'), retry: !!r.querySelector('[data-lv="retry"]'), pwn: !!document.getElementById('pwn5') || !!window.__pwned }; });
      S.ok(ok && /Übersicht/.test(row.txt) && /umbenennen/.test(row.txt), 'eigene Bandzeile nennt die Seite und den Ausweg', row.txt && row.txt.slice(0, 200));
      S.ok(row.proto && !row.retry, 'nur Details, kein „Erneut versuchen"', JSON.stringify(row));
      S.ok(!row.pwn, 'Seitenname escaped', JSON.stringify(row));
      S.ok(!errors.length, 'keine Seitenfehler', errors.join(' | '));
      await ctx.close();
    }
    // ------------------------------------------------------------------ Runde 2, L9: Freigabe-Hash mit before und Bindung
    S.section('R2 · L9 Freigabe gebunden an Sitzung, Hash mit Stand davor');
    {
      const crypto = require('crypto'); const sha = x => crypto.createHash('sha256').update(x, 'utf8').digest('hex');
      const K = '0123456789abcdef0123456789abcdef'; const id = 'changeDax:_Measures.AC';
      const after = { expression: 'SUM(F[Amount]) * 1.19' }; const before = { expression: 'SUM(F[Amount])' };
      const hRunner = sha(['mk-approval-2', 'changeDax', '_Measures/AC', JSON.stringify(after), JSON.stringify(before), K].join('\n'));
      const todo = { kind: 'model', id, ref: '_Measures.AC', needsApproval: true, hash: hRunner, opKind: 'changeDax', target: '_Measures/AC', opRef: '_Measures.AC',
        after, before, approvalKey: K, hashForm: 'mk-approval-2', summary: 'DAX von „AC" ändern', text: 'x' };
      const stat = (key, t) => JSON.stringify({ contract: 1, seq: 2, state: 'applied', finishedAt: new Date(Date.now() - 60000).toISOString(), todos: [t],
        runner: Object.assign({ heartbeatAt: new Date().toISOString(), state: 'idle', pid: 1, version: 'test', projectPath: '/x/Proj' }, key ? { approvalKey: key } : {}) });
      const { ctx, page, errors } = await fresh(browser, server.url, { fn: () => localStorage.setItem('mockupkitchen.live.v1', JSON.stringify({ Demo: { seq: 2, real: 2 } })) });
      await page.evaluate(a => { window.__fs.write('mockup/agent-status.json', a.st); window.__fs.write('mockup/model-approvals.json', JSON.stringify({ approvals: [{ id: a.id, hash: a.h, by: 'Repo', at: '2026-12-01T10:00:00+01:00' }] })); },
        { st: stat(K, todo), id, h: hRunner });
      await page.evaluate(() => window.MK_LIVE.connect());
      await page.evaluate(() => window.MK_LIVE.poll());
      const st0 = await page.evaluate(i => window.MK_LIVE.approvalState(i), id);
      S.ok(st0 && st0.k === 'stale' && st0.unbound, 'Freigabe ohne key (etwa aus dem Repo): veraltet, „nicht diese Sitzung"', JSON.stringify(st0));
      // bearbeitetes DAX: das Kitchen rechnet Form 2 selbst; der Runner (model_ops.approval_hashes) muss denselben Hash kennen
      const dax2 = 'SUM(F[Amount]) * 1.2';
      const hk = await page.evaluate(a => window.MK_LIVE.hashFor(a.t, a.d), { t: todo, d: dax2 });
      const want = sha(['mk-approval-2', 'changeDax', '_Measures.AC', JSON.stringify({ expression: dax2 }), JSON.stringify(before), K].join('\n'));
      S.ok(hk.src === 'kitchen' && hk.hash === want, 'Kitchen-Hash Form 2: Ziel aus der ID, after mit DAX, before, Schlüssel', JSON.stringify(hk));
      let py = null;
      try {
        const code = 'import json,sys; sys.path.insert(0, sys.argv[1]); import model_ops as MO; a = json.loads(sys.argv[2]); ' +
          'print(json.dumps(sorted(MO.approval_hashes(a["op"], {"dax": a["dax"]}, a["key"]))))';
        const op = { kind: 'changeDax', ref: '_Measures.AC', target: '_Measures/AC', table: '_Measures', after, before };
        py = JSON.parse(require('child_process').execFileSync('python3', ['-I', '-c', code, path.join(__dirname, '..', 'agent'), JSON.stringify({ op, dax: dax2, key: K })], { encoding: 'utf8' }));
      } catch (e) { py = null; }
      if (py) S.ok(py.includes(hk.hash), 'Runner (model_ops.approval_hashes) nimmt den Kitchen-Hash an', JSON.stringify(py));
      else S.skipped('python3 nicht aufrufbar, Gegenprobe mit model_ops übersprungen');
      const hSame = await page.evaluate(a => window.MK_LIVE.hashFor(a.t, a.t.after.expression), { t: todo });
      S.ok(hSame.src === 'runner' && hSame.hash === hRunner, 'unbearbeitet: Hash des Runners aus dem To-do', JSON.stringify(hSame));
      // Freigeben im Kitchen schreibt key mit, danach gilt sie
      await page.evaluate(i => window.MK_LIVE.approve(i), id);
      const file = JSON.parse(await page.evaluate(() => window.__fs.read('mockup/model-approvals.json')));
      const e = (file.approvals || []).find(x => x.id === id) || {};
      S.ok(e.key === K && e.hash === hRunner, 'Freigabe trägt key und Hash des Runners', JSON.stringify(e));
      const st1 = await page.evaluate(i => window.MK_LIVE.approvalState(i), id);
      S.ok(st1 && st1.k === 'approved', 'mit passendem key: freigegeben', JSON.stringify(st1));
      // fremder key (anderer Rechner): wieder veraltet
      await page.evaluate(a => { window.__fs.write('mockup/model-approvals.json', JSON.stringify({ approvals: [{ id: a.id, hash: a.h, key: 'f'.repeat(32), by: 'x', at: new Date().toISOString() }] })); }, { id, h: hRunner });
      await page.evaluate(async () => { window.MK_LIVE.disconnect(); await window.MK_LIVE.connect(); await window.MK_LIVE.poll(); });
      const st2 = await page.evaluate(i => window.MK_LIVE.approvalState(i), id);
      S.ok(st2 && st2.k === 'stale' && st2.unbound, 'fremder key: veraltet', JSON.stringify(st2));
      // älterer Runner ohne Schlüssel: Form 1, Freigabe ohne key
      const old = Object.assign({}, todo); delete old.approvalKey; delete old.hashForm; delete old.before;
      const h1 = await page.evaluate(a => { window.__fs.write('mockup/agent-status.json', a.st); return window.MK_LIVE.poll().then(() => window.MK_LIVE.hashFor(a.t, a.d)); }, { st: stat(null, old), t: old, d: dax2 });
      S.ok(h1.hash === sha(['changeDax', '_Measures.AC', JSON.stringify({ expression: dax2 })].join('\n')), 'Runner ohne Schlüssel: Hash-Form 1 wie bisher', JSON.stringify(h1));
      S.ok(!errors.length, 'keine Seitenfehler', errors.join(' | '));
      await ctx.close();
    }
    // ------------------------------------------------------------------ Runde 2, L10: ein Tab je Projekt
    for (const mode of ['locks', 'ohne locks']) {
      S.section('R2 · L10 ein verbundener Tab je Projekt (' + mode + ')');
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'de-DE' });
      if (mode !== 'locks') await ctx.addInitScript(() => { try { Object.defineProperty(Navigator.prototype, 'locks', { configurable: true, get() { return undefined; } }); } catch (e) { /* egal */ } });
      await ctx.addInitScript(INIT);
      const errors = [];
      const tab = async () => {
        const pg = await ctx.newPage(); pg.on('pageerror', e => errors.push(e.message));
        await pg.goto(server.url + 'mockup-kitchen.html?live=1', { waitUntil: 'load' });
        await pg.waitForFunction(() => window.MK && window.MK_LIVE && window.MK_EXPORT && window.MK_LIVE.supported);
        await pg.evaluate(p => { window.__fs.write('Demo.pbip', p); window.__toasts = []; const t0 = MK.toast; MK.toast = (m, ms) => { window.__toasts.push(String(m)); return t0(m, ms); }; }, PBIP);
        return pg;
      };
      const a = await tab(); const b = await tab();
      S.ok(mode === 'locks' ? await a.evaluate(() => !!navigator.locks) : await a.evaluate(() => !navigator.locks), 'Testaufbau: navigator.locks ' + (mode === 'locks' ? 'da' : 'fehlt'));
      await a.evaluate(() => window.MK_LIVE.connect());
      S.ok(await a.evaluate(() => window.MK_LIVE.info().connected), 'Tab A verbunden');
      await b.evaluate(() => { window.__conn = window.MK_LIVE.connect(); });
      const asked = await waitFor(b, () => { const d = document.getElementById('dlgAsk'); return !!(d && d.open && /anderen Tab/.test(d.textContent)); });
      S.ok(asked, 'Tab B: Rückfrage „schon in einem anderen Tab verbunden"');
      if (asked) await b.click('#dlgAskFoot [data-ask="1"]');
      await b.evaluate(() => window.__conn);
      const rb = await b.evaluate(() => ({ c: window.MK_LIVE.info().connected, t: window.__toasts }));
      S.ok(!rb.c && rb.t.some(x => /bleibt im anderen Tab/.test(x)), 'Abbrechen: B nicht verbunden, A bleibt', JSON.stringify(rb));
      S.ok(await a.evaluate(() => window.MK_LIVE.info().connected), 'A weiter verbunden');
      await b.evaluate(() => { window.__conn = window.MK_LIVE.connect(); });
      if (await waitFor(b, () => { const d = document.getElementById('dlgAsk'); return !!(d && d.open); })) await b.click('#dlgAskFoot [data-ask="0"]');
      await b.evaluate(() => window.__conn);
      S.ok(await b.evaluate(() => window.MK_LIVE.info().connected), 'Hier übernehmen: B verbunden');
      const gone = await waitFor(a, () => !window.MK_LIVE.info().connected, null, 9000);
      const ta = await a.evaluate(() => window.__toasts);
      S.ok(gone && ta.some(x => /in einem anderen Tab verbunden/.test(x)), 'A trennt sich und sagt es', JSON.stringify(ta));
      await b.evaluate(() => window.MK_LIVE.disconnect());
      await a.evaluate(() => { window.__conn = window.MK_LIVE.connect(); });
      await a.evaluate(() => window.__conn);
      S.ok(await a.evaluate(() => window.MK_LIVE.info().connected) && !(await a.evaluate(() => { const d = document.getElementById('dlgAsk'); return !!(d && d.open); })), 'nach Trennen in B: A verbindet ohne Rückfrage');
      await a.evaluate(() => window.MK_LIVE.disconnect());
      await a.evaluate(() => { window.__conn = window.MK_LIVE.connect(); });
      await a.evaluate(() => window.__conn);
      S.ok(await a.evaluate(() => window.MK_LIVE.info().connected), 'derselbe Tab verbindet erneut ohne Rückfrage (eigene Sperre frei)');
      S.ok(!errors.length, 'keine Seitenfehler', errors.join(' | '));
      await ctx.close();
    }
  } catch (e) { S.crash(e); }
  finally { await browser.close(); await server.close(); }
  S.done();
})();
