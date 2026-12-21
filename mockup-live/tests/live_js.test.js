'use strict';
/* MockupKitchen live (assets/mockup/live.js) im Browser, ohne Runner und ohne Power BI: der Projektordner ist ein
   File-System-Access-Ersatz im Speicher (addInitScript). Prüft die Review-Fixes vom 21.12.2026:
     L4   Verbinden schreibt nie ungefragt über eine fremde mockup/mockup-spec.json (Laden / Überschreiben / Abbrechen)
     L3   Seitengröße und Kachel-Rechtecke aus kitchen/<seq>/tiles.json landen nur als Zahl im Stil (kein HTML-Einschleusen)
     L10b Countdown vor dem Neustart nur bei awaiting.countdown === true
     L5   Zustand interrupted: rote Bandzeile mit der Meldung des Runners, Deploy-Knopf als Fehler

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
  } catch (e) { S.crash(e); }
  finally { await browser.close(); await server.close(); }
  S.done();
})();
