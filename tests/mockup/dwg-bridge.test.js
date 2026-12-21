#!/usr/bin/env node
'use strict';
/* Rundlauf mit der dwg cli (assets/mockup/dwg-bridge.js) im Browser (Playwright, Chromium headless, rund 10 s).
   Der dwg-Server wird mit page.route gespielt (gleiche Herkunft wie der Testserver, Pfad /__dwg/).

   A  ohne ?dwg=: kein Knopf, MK_DWG inaktiv, Export behält den Akzent, keine Anfrage an /__dwg/
   B  mit ?dwg=<localhost>&token=…: Stand geladen (Token als Kopfzeile X-DWG-Token), kein Einstieg, Adresszeile ohne
      Token, Knopf „Zurück an dwg“ / „Back to dwg“ (Sprachwechsel), Klick schickt Export-Spec und Arbeitsdatei,
      Toast mit Datei, Seiten, Kacheln; Neuladen holt den Stand nicht noch einmal, Knopf bleibt
   C  fremde Adressen (https://evil.example, 127.0.0.1.evil.example, Nutzer im Host) und zu kurzes Token: nichts geladen,
      kein Knopf, keine Anfrage, Hinweis
   E  live: Änderung der Nutzerin geht gedrosselt als Entwurf (spec, state, rev) an dwg; ein neuer Stand des Agenten
      (rev höher, origin agent) wird binnen 2 s übernommen, Toast, Rückgängig holt den alten Stand
   D  dwg beendet: Klick meldet „dwg läuft nicht mehr“
   Überall: keine Konsolen- oder Seitenfehler, nichts von fremden Servern.

   node tests/mockup/dwg-bridge.test.js [--quiet] [--headed] */

const { suite, loadPlaywright, startServer } = require('./lib/env');
const B = require('./lib/browser');

const S = suite('dwg-bridge');
const TOKEN = 'Tk_' + 'a1B2c3D4e5F6g7H8i9J0kLmN';

(async () => {
  let pw;
  try { pw = loadPlaywright(); } catch (e) { S.ok(false, 'Playwright verfügbar', e.message); S.done(); return; }
  const srv = await startServer();
  const base = srv.url;
  const origin = new URL(base).origin;
  const api = origin + '/__dwg/';
  const browser = await pw.chromium.launch({ headless: !process.argv.includes('--headed') });
  try {
    // ------------------------------------------------------------ A · ohne Parameter
    S.section('A · ohne ?dwg=: alles wie bisher');
    let fixture;
    {
      const { ctx, page, log } = await B.openTool(browser, base);
      const hits = []; await page.route('**/__dwg/**', r => { hits.push(r.request().url()); r.abort(); });
      await page.waitForFunction(() => window.MK && window.MK_EXPORT && window.MK_DWG);
      await page.waitForTimeout(500);
      const a = await page.evaluate(() => ({ active: window.MK_DWG.active, btn: !!document.getElementById('btnDwgBack'), accent: document.getElementById('btnExport').classList.contains('accent'), cls: document.documentElement.classList.contains('mk-dwg') }));
      S.ok(!a.active && !a.btn && a.accent && !a.cls && !hits.length, 'A: kein Knopf, inaktiv, Export mit Akzent, keine Anfrage', JSON.stringify({ a, hits }));
      // Stand für B: Beispiel des Tools mit eigenem Namen und Sprache Deutsch
      fixture = await page.evaluate(() => { const s = JSON.parse(JSON.stringify(MK.state)); s.name = 'Stand aus dwg'; s.lang = 'de'; s.tool = 'dwg mockup export'; return s; });
      S.ok(fixture.pages.length > 0 && fixture.canvas, 'A: Beispielstand als Vorlage');
      S.ok(!log.errors.length, 'A: keine Konsolen- oder Seitenfehler', log.errors.join(' | '));
      await ctx.close();
    }

    // ------------------------------------------------------------ B · mit Parameter
    S.section('B · mit ?dwg=<localhost>&token=…');
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'de-DE' });
    const page = await ctx.newPage();
    const errors = [], foreign = [], gets = [], posts = [], drafts = [];
    let alive = true, rev = 1, pushed = null;
    page.on('console', m => { if (m.type() === 'error' && !/__dwg\/return/.test(m.text()) && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
    page.on('pageerror', e => errors.push('pageerror: ' + e.message));
    page.on('request', r => { const u = r.url(); if (!/^(data|blob|about):/.test(u) && !u.startsWith(origin)) foreign.push(u); });
    await page.route('**/__dwg/**', async route => {
      const rq = route.request();
      if (!alive) { await route.abort('connectionrefused'); return; }
      const tok = rq.headers()['x-dwg-token'];
      if (tok !== TOKEN) { await route.fulfill({ status: 401, contentType: 'application/json', body: '{"error":"Token"}' }); return; }
      const u = new URL(rq.url());
      if (u.pathname === '/__dwg/state' && rq.method() === 'GET') {
        const since = u.searchParams.get('since');
        if (since == null) { gets.push(rq.url()); await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ rev, origin: 'dwg', file: 'showcase.json', state: fixture, spec: null }) }); return; }
        if (!pushed || rev <= +since) { await route.fulfill({ status: 204, body: '' }); return; }
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ rev, origin: 'agent', file: 'showcase.json', state: pushed, spec: null }) }); return;
      }
      if (u.pathname === '/__dwg/draft' && rq.method() === 'POST') { const b = rq.postDataJSON(); drafts.push(b); if (b.rev < rev && pushed) { await route.fulfill({ status: 409, contentType: 'application/json', body: '{"error":"neuerer Stand von dwg liegt vor"}' }); return; } rev++; await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ rev }) }); return; }
      if (rq.url().endsWith('/__dwg/return') && rq.method() === 'POST') {
        posts.push({ type: rq.headers()['content-type'], body: rq.postDataJSON() });
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, file: 'showcase.json', pages: 3, tiles: 7, unchanged: false }) });
        return;
      }
      await route.fulfill({ status: 405, body: '' });
    });
    await page.goto(`${base}mockup-kitchen.html?dwg=${encodeURIComponent(api)}&token=${TOKEN}`, { waitUntil: 'load' });
    const ready = await page.waitForFunction(() => window.MK_DWG && window.MK_DWG.ready, null, { timeout: 10000 }).then(() => page.evaluate(() => window.MK_DWG.ready), () => false);
    S.ok(ready === true, 'B: Stand von dwg geladen');
    await page.waitForTimeout(800);   // Einstieg käme nach 300 ms, Tour-Angebot nach 1200 ms
    const b = await page.evaluate(() => ({ name: MK.state.name, href: location.href, btn: (document.getElementById('btnDwgBack') || {}).textContent, accent: document.getElementById('btnExport').classList.contains('accent'),
      open: [...document.querySelectorAll('dialog[open]')].map(d => d.id), toast: document.getElementById('toast').textContent, info: window.MK_DWG.info() }));
    S.ok(gets.length === 1 && b.name === 'Stand aus dwg', 'B: ein Abruf mit Token, Name aus dem Stand', JSON.stringify({ gets, name: b.name }));
    S.ok(!b.href.includes('token=') && !b.href.includes('dwg='), 'B: Token und dwg-Adresse aus der Adresszeile entfernt', b.href);
    S.ok(!b.open.length, 'B: kein Einstiegsdialog', b.open.join());
    S.ok(b.btn === '⇠ Zurück an dwg' && !b.accent, 'B: Knopf „Zurück an dwg“ mit Akzent statt Export', JSON.stringify(b));
    S.ok(/Stand von dwg geladen: showcase\.json/.test(b.toast), 'B: Toast nennt die Datei', b.toast);
    await page.waitForTimeout(1400);
    S.ok(!(await page.evaluate(() => !!document.querySelector('.mkt-offer:not(.hidden)'))), 'B: kein Tour-Angebot');

    await page.click('#btnLang');
    S.ok(await page.evaluate(() => document.getElementById('btnDwgBack').textContent) === '⇠ Back to dwg', 'B: englisch „Back to dwg“');
    await page.click('#btnLang');

    // Neuladen: Verbindung aus dem Tab, kein zweiter Abruf
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => window.MK_DWG && window.MK_DWG.active && document.getElementById('btnDwgBack'), null, { timeout: 10000 }).catch(() => {});
    S.ok(gets.length === 1 && await page.evaluate(() => !!document.getElementById('btnDwgBack') && MK.state.name === 'Stand aus dwg'), 'B: Neuladen behält Stand und Knopf, ohne neuen Abruf', String(gets.length));

    // ------------------------------------------------------------ E · live
    S.section('E · live: Entwurf an dwg, Stand vom Agenten');
    await page.fill('#projName', 'Von Hand geändert'); await page.press('#projName', 'Enter'); await page.locator('#projName').blur();
    await page.waitForFunction(n => window.MK.state.name === n, 'Von Hand geändert', { timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const d = drafts[drafts.length - 1] || {};
    S.ok(drafts.length >= 1 && d.state && d.state.name === 'Von Hand geändert' && d.spec && d.spec.meta && typeof d.rev === 'number', 'E: Änderung geht als Entwurf mit Spec, Stand und rev an dwg', JSON.stringify({ n: drafts.length, name: d.state && d.state.name, rev: d.rev }));
    pushed = JSON.parse(JSON.stringify(fixture)); pushed.name = 'Vom Agenten'; pushed.pages[0].name = 'Agent-Seite'; rev++;
    const took = await page.waitForFunction(() => window.MK.state.name === 'Vom Agenten', null, { timeout: 4000 }).then(() => true, () => false);
    const e = await page.evaluate(() => ({ name: MK.state.name, page: MK.state.pages[0].name, toast: document.getElementById('toast').textContent, info: window.MK_DWG.info() }));
    S.ok(took && e.page === 'Agent-Seite' && e.info.rev === rev && e.info.pulled === 1, 'E: Stand des Agenten binnen 4 s übernommen', JSON.stringify(e));
    S.ok(/Neuer Stand von dwg übernommen \(rev \d+, \d+ Seite\(n\)\)/.test(e.toast), 'E: Toast sagt es', e.toast);
    const nDrafts = drafts.length; await page.waitForTimeout(1200);
    S.ok(drafts.length === nDrafts, 'E: übernommener Stand geht nicht als Entwurf zurück', String(drafts.length - nDrafts));
    await page.click('#btnUndo');
    S.ok(await page.evaluate(() => MK.state.name) === 'Von Hand geändert', 'E: Rückgängig holt den Stand vor dem Agenten', await page.evaluate(() => MK.state.name));
    await page.click('#btnRedo');

    await page.click('#btnDwgBack');
    await page.waitForFunction(() => /An dwg übergeben/.test(document.getElementById('toast').textContent), null, { timeout: 5000 }).catch(() => {});
    const sent = posts[0] || {};
    const spec = (sent.body || {}).spec || {}, state = (sent.body || {}).state || {};
    S.ok(posts.length === 1 && /application\/json/.test(sent.type || ''), 'B: ein POST als JSON mit Token', JSON.stringify(posts.map(p => p.type)));
    S.ok(spec.meta && spec.meta.specVersion >= 4 && Array.isArray(spec.pages) && spec.pages.length === fixture.pages.length, 'B: Export-Spec wie „Export für Claude Code“', JSON.stringify(spec.meta));
    S.ok(state.name === 'Vom Agenten' && Array.isArray(state.pages) && typeof (sent.body || {}).rev === 'number', 'B: Arbeitsdatei und rev dabei', state.name);
    const t2 = await page.evaluate(() => document.getElementById('toast').textContent);
    S.ok(/An dwg übergeben: showcase\.json mit 3 Seite\(n\) und 7 Kachel\(n\) geschrieben/.test(t2), 'B: Toast nennt Datei, Seiten und Kacheln', t2);

    // ------------------------------------------------------------ E2 · Tippen geht vor, kaputter Stand (Review C: C9, W15)
    S.section('E2 · Stand vom Agenten während des Tippens, kaputter Stand');
    await page.focus('#projName');
    pushed = JSON.parse(JSON.stringify(fixture)); pushed.name = 'Agent wartet'; rev++;
    await page.waitForTimeout(3500);
    const w = await page.evaluate(() => ({ name: MK.state.name, focus: document.activeElement && document.activeElement.id, toast: document.getElementById('toast').textContent }));
    S.ok(w.name !== 'Agent wartet' && w.focus === 'projName', 'E2: neuer Stand wartet, solange ein Eingabefeld den Fokus hat', JSON.stringify(w));
    S.ok(/wartet, bis du das Eingabefeld verlässt/.test(w.toast), 'E2: Toast sagt, dass der Stand wartet', w.toast);
    await page.locator('#projName').blur();
    S.ok(await page.waitForFunction(() => window.MK.state.name === 'Agent wartet', null, { timeout: 3000 }).then(() => true, () => false), 'E2: nach Verlassen des Feldes sofort übernommen');
    pushed = { version: 2, name: 'Kaputt', canvas: { w: 1920, h: 1080 }, pages: { 0: 1 } }; rev++;
    await page.waitForFunction(() => /kein gültiges Mockup/.test(document.getElementById('toast').textContent), null, { timeout: 4000 }).catch(() => {});
    const k = await page.evaluate(() => ({ name: MK.state.name, toast: document.getElementById('toast').textContent, rev: window.MK_DWG.info().rev, tiles: document.querySelectorAll('#page .tile').length }));
    S.ok(k.name === 'Agent wartet' && /kein gültiges Mockup/.test(k.toast) && k.rev === rev && k.tiles > 0, 'E2: kaputter Stand vom Agenten abgelehnt, bisheriger bleibt, rev nicht erneut geholt', JSON.stringify(k));

    // ------------------------------------------------------------ D · dwg beendet
    S.section('D · dwg läuft nicht mehr');
    alive = false;
    await page.click('#btnDwgBack');
    await page.waitForFunction(() => /dwg läuft nicht mehr/.test(document.getElementById('toast').textContent), null, { timeout: 5000 }).catch(() => {});
    S.ok(/dwg läuft nicht mehr/.test(await page.evaluate(() => document.getElementById('toast').textContent)) && await page.evaluate(() => window.MK_DWG.info().error === 'gone'), 'D: Hinweis statt stillem Fehler');
    S.ok(!errors.length, 'B/D: keine Konsolen- oder Seitenfehler', errors.join(' | '));
    S.ok(!foreign.length, 'B/D: nichts von fremden Servern', foreign.join(' '));
    await ctx.close();

    // ------------------------------------------------------------ C · fremde Adressen
    S.section('C · fremde Adressen und Token');
    const bad = [['https://evil.example/__dwg/', TOKEN, 'nur 127.0.0.1'], ['http://127.0.0.1.evil.example/__dwg/', TOKEN, 'nur 127.0.0.1'],
      ['http://user@127.0.0.1:9/__dwg/', TOKEN, 'nur 127.0.0.1'], ['ftp://localhost/__dwg/', TOKEN, 'nur 127.0.0.1'], [api, 'kurz', 'ohne gültiges Token']];
    for (const [url, tok, msg] of bad) {
      const c = await browser.newContext({ locale: 'de-DE' });
      const p = await c.newPage(); const out = [], errs = [];
      p.on('request', r => { const u = r.url(); if (/^(data|blob|about):/.test(u)) return; const x = new URL(u); if (x.origin !== origin || x.pathname.startsWith('/__dwg')) out.push(u); });
      p.on('pageerror', e => errs.push(e.message));
      await p.goto(`${base}mockup-kitchen.html?dwg=${encodeURIComponent(url)}&token=${encodeURIComponent(tok)}`, { waitUntil: 'load' });
      await p.waitForTimeout(900);
      const r = await p.evaluate(() => ({ info: window.MK_DWG.info(), btn: !!document.getElementById('btnDwgBack'), toast: document.getElementById('toast').textContent, href: location.href }));
      S.ok(!r.info.active && !r.btn && !out.length && r.toast.includes(msg) && !r.href.includes('token=') && !errs.length, `C: ${url} (${tok.length} Zeichen Token) abgelehnt`, JSON.stringify({ r, out, errs }));
      await c.close();
    }
  } catch (e) { S.crash(e); }
  finally { await browser.close(); srv.close(); }
  S.done();
})();
