#!/usr/bin/env node
'use strict';
/* Fremde Stände und Robustheit im Kern von MockupKitchen (Review C: K1, W15, W16, W20, C10, C11, C14, Vertrag MK.reset).
   Playwright, Chromium headless, rund 60 s.

   A  Arbeitsdatei mit Schadcode in IDs, Aufzählungen, Farben, Zahlen und Texten: nichts läuft, Texte stehen als Text da,
      die App bleibt bedienbar
   B  Gültige Stände kommen unverändert durch (die Prüfung ändert nur Ungültiges)
   C  Kaputte Dateien: Heilbares wird geheilt, Unbrauchbares meldet „kein Mockup" und lässt Stand und Autosave in Ruhe
   D  Kaputter Autosave beim Start: unter ….broken gesichert, frischer Start mit Hinweis
   E  Autosave voll (QuotaExceededError): Hinweis, Markierung, Warnung beim Schließen; zweiter Tab: Hinweis mit „Neu laden"
   F  Verlauf und Tasten: Kacheldialog ohne Änderung legt keinen Schritt an, Entf nur auf der Zeichenfläche, Strg+S/E aus
      Feldern, Teilen mit Mindestgröße
   G  Ansichten beim Löschen und Kopieren, eindeutige Seitennamen beim Duplizieren, Schreibmarke im Studio, offene Frage
      übersetzt, MK.reset({ clearModel })
   H  Sprache beim ersten Start: Browsersprache, gemerkte Wahl, ?lang=
   I  MK.setPages: heilbare Seiten durch dieselbe Heilung wie beim Öffnen (IDs, Typen, Zahlen, Verweise), unbrauchbare lehnen
      die ganze Übernahme ab (false, Hinweis, Stand unverändert)

   node tests/mockup/load-safety.test.js [--quiet] [--headed] */

const fs = require('fs');
const path = require('path');
const { suite, loadPlaywright, startServer, tmpDir } = require('./lib/env');
const B = require('./lib/browser');

const S = suite('load-safety');
const LS = 'mockupkitchen.state.v1';
const DIR = tmpDir('mk-load-');
const clone = o => JSON.parse(JSON.stringify(o));
const leavesOf = n => (n.type === 'leaf' ? [n] : n.children.flatMap(c => leavesOf(c.node)));
const P = tag => `"'><img src=x onerror="console.log('XSS:${tag}')">`;

async function fresh(browser, base, opts) { const t = await B.openTool(browser, base, opts); await settle(t.page); return t; }
async function settle(page) { await page.waitForTimeout(600); await closeDialogs(page); }
const closeDialogs = page => page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
const toastOf = page => page.evaluate(() => document.getElementById('toast').textContent);
let fileN = 0;
async function openFile(page, obj) {
  const f = path.join(DIR, 'f' + (++fileN) + '.mockup.json');
  fs.writeFileSync(f, typeof obj === 'string' ? obj : JSON.stringify(obj));
  await page.setInputFiles('#fileOpen', f); await page.waitForTimeout(500);
  return toastOf(page);
}
const pageErrors = log => log.errors.filter(e => /^pageerror/.test(e));
const firstTile = page => page.evaluate(() => { const l = MK.leaves(MK.page().layout).find(x => x.visual); return l ? l.id : null; });

// Schadcode in allen Feldern, die die Oberfläche je roh ins HTML schrieb (Review C, K1)
function poison(s) {
  const p1 = s.pages[0];
  p1.id = 'p' + P('pageId'); s.cur = p1.id; p1.name = 'Seite' + P('pageName'); p1.role = 'nav' + P('pageRole');
  p1.dflt = { name: ['state.pageN', { n: '1' + P('dfltVar') }] };
  const p2 = clone(p1); p2.id = 'q' + P('pageId2'); p2.name = 'Zweite' + P('pageName2'); p2.viewOf = p1.id; p2.viewLabel = 'V' + P('viewLabel'); p2.role = 'detail' + P('pageRole2'); delete p2.dflt;
  s.pages.push(p2);
  const L = leavesOf(p1.layout).filter(l => l.visual), leaf = L[0], v = leaf.visual;
  leaf.id = 'l' + P('leafId');
  if (L[1]) L[1].visual.kind = 'kpi' + P('kind');
  if (L[2]) L[2].visual.engine = 'ck' + P('engine');
  v.title = 'T' + P('title'); v.notes = 'n' + P('notes'); v.openQuestion = true;
  v.priority = 'must' + P('priority'); v.status = 'done' + P('status'); v.scenario = 'AC/PL' + P('scenario'); v.link = p2.id;
  v.analysis = { topN: '5' + P('topN'), sort: { by: 'x' + P('sortBy'), dir: 'asc' + P('sortDir') }, displayUnits: 'k' + P('du'), decimals: '1' + P('dec'),
    deltaBasis: 'PY' + P('db'), message: 'm' + P('msg'), deltaKind: ['abs'], polarity: 'up' + P('pol'), timeGrain: 'x' + P('grain') };
  v.samples = { cats: 'a' + P('samples') }; v.typo = { scale: '1' + P('typo') }; v.ckProps = { cardTrendChart: 'x' + P('ckProps') }; v.ck = { x: 'x' + P('ck') };
  const rk = Object.keys(v.roles || {}).find(k => (v.roles[k] || []).length);
  if (rk) { v.roles[rk][0].table = 'T' + P('roleTable'); v.roles[rk][0].kind = 'm' + P('roleKind'); }
  const c = s.chrome;
  c.filter.side = 'right' + P('filterSide'); c.filter.fields = [{ table: 'T' + P('slT'), name: 'F' + P('slN'), kind: 'x' + P('slK'), type: 'dropdown' + P('slType'), default: 'd' + P('slDef') }];
  c.filter.saved = [{ id: 'c' + P('chipId'), label: 'L', kind: 'k' + P('chipKind') }];
  c.header.logoPos = 'left' + P('logoPos'); c.header.title = 'H' + P('hTitle'); c.navPos = 'header' + P('navPos'); c.footer.text = 'F' + P('footer');
  const d = s.design;
  d.header = 'light' + P('designHeader'); d.tile = 'border' + P('designTile'); d.accent = '#C25A2D' + P('accent');
  d.pageBg = 'custom'; d.pageBgHex = '#FFFFFF' + P('pageBgHex'); d.tileBg = '#FFFFFF' + P('tileBg'); d.ink = '#000000' + P('ink');
  d.headerBg = '#000000' + P('headerBg'); d.headerInk = '#FFFFFF' + P('headerInk');
  Object.keys(d.zones || {}).forEach(k => { d.zones[k] = d.zones[k] + P('zone_' + k); });
  d.radius = '8' + P('radius'); d.palette = 'teal' + P('palette'); d.nativePalette = 'n' + P('nativePalette'); d.surface = 'x' + P('surface');
  d.scheme = 'brand'; d.brand = { name: 'B' + P('brandName'), colors: ['#112233' + P('brand'), '#445566'], source: 'list' };
  d.typo = { mode: 'manual', scale: '1' + P('dtypo'), title: '12' + P('dtitle') };
  s.target = 'pbi' + P('target'); s.canvas.preset = 'x' + P('preset'); s.canvas.w = '1920' + P('canvasW'); s.spacing.pad = '8' + P('pad');
  s.pixel = { mode: 'lattice', n: '12' + P('pixel') }; s.defScenario = 'AC/PL' + P('defScen');
  s.views = [{ id: 'v' + P('viewsId'), name: 'n' + P('viewsName'), filters: 'f' + P('viewsF') }];
  s.name = 'N' + P('name'); Object.keys(s.report || {}).forEach(k => { s.report[k] = 'r' + P('report_' + k); });
  const mt = s.model.tables.find(t => t.measures && t.measures.length);
  if (mt) { mt.measures[0].name = 'M' + P('modelMeasure'); mt.measures[0].format = '0' + P('modelFmt'); mt.measures[0].formatString = '0' + P('modelFmtStr'); }
  s.model.tables[s.model.tables.length - 1].name = 'T' + P('modelTable');
  s.newFields = [{ table: 'T' + P('nfT'), name: 'N' + P('nfN'), kind: 'measure' + P('nfK'), type: 't', open: 'o' + P('nfOpen') }];
  s.fieldMeta = { 'X.Y': { format: 'x' + P('fmFormat'), owner: 'o' + P('fmOwner'), alias: 'a' + P('fmAlias') } };
  return s;
}

(async () => {
  let pw;
  try { pw = loadPlaywright(); } catch (e) { S.ok(false, 'Playwright verfügbar', e.message); S.done(); return; }
  const srv = await startServer();
  const browser = await pw.chromium.launch({ headless: !process.argv.includes('--headed') });
  try {
    // ------------------------------------------------------------ A · Schadcode
    S.section('A · Arbeitsdatei mit Schadcode (K1)');
    {
      const { ctx, page, log } = await fresh(browser, srv.url);
      const hits = [];
      page.on('request', r => { if (/\/x(\?|$)/.test(r.url())) hits.push('Anfrage ' + r.url()); });
      page.on('console', m => { if (/XSS:/.test(m.text())) hits.push(m.text()); });
      const base = await page.evaluate(() => JSON.parse(JSON.stringify(MK.state)));
      const t = await openFile(page, poison(clone(base)));
      S.ok(/geladen/.test(t), 'A: Datei mit Schadcode wird geöffnet (geheilt, nicht abgelehnt)', t);
      const st = await page.evaluate(() => {
        const s = MK.state, rx = /^[\p{L}\p{N}_.-]{1,128}$/u, ids = [];
        s.pages.forEach(p => { ids.push(p.id); MK.leaves(p.layout).forEach(l => ids.push(l.id)); });
        const vs = s.pages.flatMap(p => MK.leaves(p.layout).filter(l => l.visual).map(l => l.visual));
        return { badIds: ids.filter(x => !rx.test(x)), pages: s.pages.length, view: s.pages[1].viewOf === s.pages[0].id, link: vs.some(v => v.link === s.pages[1].id),
          kinds: vs.filter(v => !MK.catalog.byId[v.kind]).map(v => v.kind), header: s.design.header, side: s.chrome.filter.side, w: s.canvas.w, pad: s.spacing.pad,
          accent: s.design.accent, brand: s.design.brand && s.design.brand.colors, pri: vs[0].priority, tiles: document.querySelectorAll('#page .tile:not(.empty)').length };
      });
      S.ok(!st.badIds.length && st.pages === 2 && st.view && st.link, 'A: IDs neu vergeben, Ansicht und Sprungziel ziehen mit', JSON.stringify(st));
      S.ok(!st.kinds.length && st.header === 'light' && st.side === 'right' && st.w === 1920 && st.pad === 8 && st.accent === '#C25A2D' && st.pri === '',
        'A: Aufzählungen, Farben und Zahlen auf gültige Werte', JSON.stringify(st));
      S.ok(JSON.stringify(st.brand) === '["#445566"]', 'A: Markenfarben nur als #RRGGBB', JSON.stringify(st.brand));
      S.ok(st.tiles > 0 && await page.evaluate(() => document.getElementById('pagebar').textContent.includes('<img src=x')), 'A: Seitenname steht als Text in der Reiterleiste');
      // Alles anfassen, was Zustand ins HTML schreibt: Kachel wählen, alle Reiter, Kacheldialog, Studio, zweite Seite, Sprache hin und zurück
      const id = await firstTile(page);
      await page.evaluate(id => MK.selectTile(id), id);
      for (const tb of ['el', 'page', 'report', 'chrome', 'design']) { await page.evaluate(tb => { MK.showTab(tb); document.querySelectorAll('details').forEach(d => { d.open = true; }); }, tb); await page.waitForTimeout(60); }
      await page.evaluate(id => MK.selectTile(id), id); await page.evaluate(() => document.activeElement && document.activeElement.blur());
      await page.keyboard.press('n'); await page.waitForTimeout(250); await closeDialogs(page);
      if (await page.evaluate(() => !!window.MK_STUDIO)) { await page.evaluate(id => MK_STUDIO.open(id), id); await page.waitForTimeout(250); await closeDialogs(page); }
      await page.evaluate(() => { const b = document.querySelectorAll('#pagebar [data-go]')[1]; if (b) b.click(); }); await page.waitForTimeout(150);
      await page.click('#btnLang'); await page.waitForTimeout(200); await page.click('#btnLang'); await page.waitForTimeout(200);
      S.ok(!hits.length && await page.evaluate(() => !document.querySelector('img[src="x"]')), 'A: kein eingeschleuster Code ausgeführt, kein <img> eingefügt', hits.join(' | '));
      const n0 = await page.evaluate(() => MK.state.pages.length);
      await page.click('#btnAddPage'); const n1 = await page.evaluate(() => MK.state.pages.length);
      await page.click('#btnUndo'); const n2 = await page.evaluate(() => MK.state.pages.length);
      S.ok(n1 === n0 + 1 && n2 === n0, 'A: App bleibt bedienbar (Seite anlegen, Rückgängig)', [n0, n1, n2].join('/'));
      S.ok(!log.errors.length, 'A: keine Konsolen- oder Seitenfehler', log.errors.join(' | '));
      await ctx.close();
    }

    // ------------------------------------------------------------ B · gültige Stände unverändert
    S.section('B · gültige Stände kommen unverändert durch');
    {
      const { ctx, page, log } = await fresh(browser, srv.url);
      await page.evaluate(() => {
        const st = MK.state; st.pages[0].id = 'seite.übersicht'; st.cur = st.pages[0].id; MK.leaves(st.pages[0].layout)[0].id = 'p1_kpi.umsatz';   // IDs wie aus der dwg cli
        MK.addView(); const L = MK.leaves(st.pages[0].layout).filter(l => l.visual), v = L[0].visual;
        v.analysis = { topN: 5, decimals: 1, sort: { by: 'value', dir: 'asc' }, displayUnits: 'K', polarity: 'lower', deltaKind: ['abs'], message: 'Kernaussage' };
        v.priority = 'must'; v.status = 'agreed'; v.link = st.pages[1].id; v.notes = 'Notiz <b>fett</b> & "zitiert"'; v.typo = { scale: 1.2 };
        st.design.brand = { name: 'Marke', colors: ['#112233', '#445566'], source: 'list' };
        const tc = st.model.tables.find(t => t.columns.length); st.chrome.filter.fields = [{ table: tc.name, name: tc.columns[0].name, kind: 'column', type: 'dropdown', isNew: false }];
        st.views = [{ id: 'v1', name: 'Nord', filters: 'Region = Nord' }];
        MK.commit();
      });
      const rich = await page.evaluate(() => JSON.stringify(MK.state));
      const t = await openFile(page, JSON.parse(rich));
      const after = await page.evaluate(() => JSON.stringify(MK.state));
      S.ok(/geladen/.test(t) && after === rich, 'B: gültiger Stand mit dwg-IDs, Ansicht, Analyse, Marke, Slicer und Filter bleibt Byte für Byte gleich',
        after === rich ? '' : (() => { let i = 0; while (after[i] === rich[i]) i++; return rich.slice(Math.max(0, i - 80), i + 80) + '  ≠  ' + after.slice(Math.max(0, i - 80), i + 80); })());
      for (const tpl of ['app', 'wire']) {
        const one = await page.evaluate(tg => { MK.reset(s => { s.target = tg; }); return JSON.stringify(MK.state); }, tpl);
        await openFile(page, JSON.parse(one));
        S.ok(await page.evaluate(() => JSON.stringify(MK.state)) === one, 'B: frisches Projekt (Ziel ' + tpl + ') bleibt gleich');
      }
      S.ok(!log.errors.length, 'B: keine Konsolen- oder Seitenfehler', log.errors.join(' | '));
      await ctx.close();
    }

    // ------------------------------------------------------------ C · kaputte Dateien
    S.section('C · kaputte Dateien (W15)');
    {
      const { ctx, page, log } = await fresh(browser, srv.url);
      const base = await page.evaluate(() => JSON.parse(JSON.stringify(MK.state)));
      const first = s => leavesOf(s.pages[0].layout).find(l => l.visual);
      const heal = {
        canvasStr: [s => { s.canvas.w = '1920'; }, st => st.canvas.w === 1920],
        canvasNaN: [s => { s.canvas = { w: 'abc' }; }, st => st.canvas.w === 1920 && st.canvas.h === 1080],
        hugeCanvas: [s => { s.canvas.w = 1e7; s.canvas.h = 1e7; }, st => st.canvas.w === 8000 && st.canvas.h === 8000],
        negCanvas: [s => { s.canvas.w = -5; s.canvas.h = 0; }, st => st.canvas.w === 100 && st.canvas.h === 100],
        noChrome: [s => { delete s.chrome; }, st => st.chrome.header.on === true && Array.isArray(st.chrome.filter.fields)],
        headerNull: [s => { s.chrome.header = null; }, st => typeof st.chrome.header.h === 'number'],
        noSpacing: [s => { delete s.spacing; }, st => st.spacing.pad === 8 && st.spacing.gutter === 12],
        emptySplit: [s => { s.pages[0].layout = { type: 'split', dir: 'row', children: [] }; }, st => st.pages[0].layout.type === 'leaf'],
        badGrid: [s => { s.pages[0].layout = { id: 'g', type: 'grid', cols: [1, 'x'], rows: null, children: [{ r: 5, c: 0, node: null }] }; }, st => st.pages[0].layout.type === 'leaf'],
        noModel: [s => { delete s.model; }, st => Array.isArray(st.model.tables)],
        modelNoTables: [s => { s.model = {}; }, st => Array.isArray(st.model.tables)],
        newFieldsMissing: [s => { delete s.newFields; }, st => Array.isArray(st.newFields)],
        rolesNull: [s => { const v = first(s).visual; v.roles = { x: null, y: [null, 5, { table: 'T' }] }; }, st => { const r = MK.leaves(st.pages[0].layout).find(l => l.visual).visual.roles; return !('x' in r) && r.y.length === 0; }],
        filterFieldsNull: [s => { s.chrome.filter.fields = null; }, st => Array.isArray(st.chrome.filter.fields) && !st.chrome.filter.fields.length],
        kindCtor: [s => { first(s).visual.kind = 'constructor'; }, st => MK.leaves(st.pages[0].layout).some(l => l.visual && l.visual.kind === 'text')],
        proto: [s => { s.design = JSON.parse('{"__proto__":{"polluted":1},"radius":8}'); s.report = JSON.parse('{"__proto__":{"polluted2":1}}'); }, st => ({}).polluted === undefined && ({}).polluted2 === undefined && st.design.radius === 8],
        leafNoId: [s => { delete first(s).id; }, st => MK.leaves(st.pages[0].layout).every(l => /^[A-Za-z0-9_-]+$/.test(l.id))],
        curMissing: [s => { s.cur = 'gibt-es-nicht'; }, st => st.cur === st.pages[0].id],
      };
      const reject = {
        pagesNotArray: s => { s.pages = { 0: s.pages[0], length: 1 }; },
        pagesEmpty: s => { s.pages = []; },
        pagesJunk: s => { s.pages = [1, 'x', null]; },
      };
      for (const [k, [mut, check]] of Object.entries(heal)) {
        const s = clone(base); s.name = 'Datei ' + k; mut(s);
        await page.evaluate(() => { MK.reset(); MK.state.name = 'Vorher'; MK.commit(); });
        const t = await openFile(page, s);
        const ok = await page.evaluate(([n, src]) => { const st = MK.state; return st.name === n && (0, eval)('(' + src + ')')(st); }, ['Datei ' + k, check.toString()]);
        S.ok(/geladen/.test(t) && ok, 'C: ' + k + ' wird geheilt', t);
      }
      for (const [k, mut] of Object.entries(reject)) {
        const s = clone(base); s.name = 'Datei ' + k; mut(s);
        await page.evaluate(() => { MK.reset(); MK.state.name = 'Vorher'; MK.commit(); });
        const t = await openFile(page, s);
        const r = await page.evaluate(k => ({ name: MK.state.name, saved: JSON.parse(localStorage.getItem(k)).name, tiles: document.querySelectorAll('#page .tile').length }), LS);
        S.ok(/kein MockupKitchen-Mockup/.test(t) && r.name === 'Vorher' && r.saved === 'Vorher' && r.tiles > 0, 'C: ' + k + ' abgelehnt, Stand und Autosave unverändert', t + ' ' + JSON.stringify(r));
      }
      // geheilter Stand übersteht das Neuladen
      { const s = clone(base); delete s.chrome; s.canvas.w = '1280'; s.name = 'Nach Neuladen'; await openFile(page, s); }
      await page.reload({ waitUntil: 'load' }); await settle(page);
      const rl = await page.evaluate(() => ({ name: MK.state.name, tiles: document.querySelectorAll('#page .tile').length, w: MK.state.canvas.w }));
      S.ok(rl.name === 'Nach Neuladen' && rl.tiles > 0 && rl.w === 1280, 'C: geheilter Stand übersteht das Neuladen', JSON.stringify(rl));
      S.ok(!pageErrors(log).length, 'C: keine Seitenfehler', pageErrors(log).join(' | '));
      await ctx.close();
    }

    // ------------------------------------------------------------ D · kaputter Autosave
    S.section('D · kaputter Autosave beim Start (W15)');
    {
      const { ctx, page, log } = await fresh(browser, srv.url);
      const base = await page.evaluate(() => JSON.parse(JSON.stringify(MK.state)));
      for (const [k, raw] of [['kein JSON', '{oops'], ['keine Seiten', JSON.stringify({ version: 2, name: 'Kaputt', canvas: { w: 10 }, pages: 7 })]]) {
        await page.evaluate(([key, r]) => { localStorage.setItem(key, r); localStorage.removeItem(key + '.broken'); }, [LS, raw]);
        await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(900);
        const r = await page.evaluate(key => ({ bak: localStorage.getItem(key + '.broken'), tiles: document.querySelectorAll('#page .tile').length, toast: document.getElementById('toast').textContent }), LS);
        S.ok(r.bak === raw && r.tiles > 0, 'D: ' + k + ': unter ' + LS + '.broken gesichert, frisches Projekt', JSON.stringify(r).slice(0, 300));
        S.ok(/ließ sich nicht öffnen/.test(r.toast) && r.toast.includes(LS + '.broken'), 'D: ' + k + ': Hinweis nennt den Schlüssel', r.toast);
        await closeDialogs(page);
      }
      const s = clone(base); s.name = 'Heilbar'; s.chrome.header = null; s.canvas.w = '1920';
      await page.evaluate(([key, r]) => { localStorage.setItem(key, r); localStorage.removeItem(key + '.broken'); }, [LS, JSON.stringify(s)]);
      await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(900);
      const h = await page.evaluate(key => ({ name: MK.state.name, bak: localStorage.getItem(key + '.broken'), w: MK.state.canvas.w }), LS);
      S.ok(h.name === 'Heilbar' && h.bak === null && h.w === 1920, 'D: heilbarer Autosave öffnet ohne Umweg', JSON.stringify(h));
      S.ok(!pageErrors(log).length, 'D: keine Seitenfehler', pageErrors(log).join(' | '));
      await ctx.close();
    }

    // ------------------------------------------------------------ E · Speicher voll, zweiter Tab
    S.section('E · Autosave voll und zweiter Tab (W16)');
    {
      const { ctx, page, log } = await fresh(browser, srv.url);
      await page.evaluate(key => { const orig = Storage.prototype.setItem; window.__origSet = orig; Storage.prototype.setItem = function (k, v) { if (k === key) throw new DOMException('voll', 'QuotaExceededError'); return orig.call(this, k, v); }; }, LS);
      await page.click('#btnAddPage'); await page.waitForTimeout(150);
      const unload = () => page.evaluate(() => { const e = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; });
      const f = await page.evaluate(() => ({ toast: document.getElementById('toast').textContent, btn: document.getElementById('btnSave').classList.contains('unsaved') }));
      S.ok(/Nicht gesichert/.test(f.toast) && /Speichern/.test(f.toast) && f.btn, 'E: Speicher voll wird gemeldet, Knopf „Speichern“ markiert', JSON.stringify(f));
      S.ok(await unload(), 'E: Schließen warnt, solange nicht gesichert');
      await page.evaluate(() => { Storage.prototype.setItem = window.__origSet; });
      await page.click('#btnAddPage'); await page.waitForTimeout(150);
      const g = await page.evaluate(() => ({ toast: document.getElementById('toast').textContent, btn: document.getElementById('btnSave').classList.contains('unsaved') }));
      S.ok(/wieder Platz/.test(g.toast) && !g.btn && !(await unload()), 'E: wieder gesichert: Hinweis, Markierung und Warnung weg', JSON.stringify(g));
      // zweiter Tab im selben Browser
      const p2 = await ctx.newPage(); await p2.goto(srv.url + 'mockup-kitchen.html', { waitUntil: 'load' }); await settle(p2);
      await p2.evaluate(() => { MK.state.name = 'Aus Tab 2'; MK.commit(); });
      await page.waitForFunction(() => /anderen Tab/.test(document.getElementById('toast').textContent), null, { timeout: 3000 }).catch(() => {});
      const o = await toastOf(page);
      S.ok(/anderen Tab/.test(o) && /Neu laden/.test(o), 'E: anderer Tab schreibt: Hinweis mit „Neu laden“', o);
      await Promise.all([page.waitForNavigation({ waitUntil: 'load' }), page.click('#toast button')]);
      await settle(page);
      S.ok(await page.evaluate(() => MK.state.name) === 'Aus Tab 2', 'E: „Neu laden“ holt den Stand des anderen Tabs');
      S.ok(!log.errors.length, 'E: keine Konsolen- oder Seitenfehler', log.errors.join(' | '));
      await ctx.close();
    }

    // ------------------------------------------------------------ F · Verlauf, Tasten, Teilen
    S.section('F · Verlauf, Tasten und Teilen (W20)');
    {
      const { ctx, page, log } = await fresh(browser, srv.url);
      const redoOn = () => page.evaluate(() => !document.getElementById('btnRedo').disabled);
      const id = await firstTile(page);
      await page.click('#btnAddPage'); await page.click('#btnUndo');
      const r0 = await redoOn();
      await page.evaluate(id => MK.selectTile(id), id); await page.evaluate(() => document.activeElement && document.activeElement.blur());
      await page.keyboard.press('n'); await B.waitOpen(page, 'dlgTile'); await page.click('#dlgTileClose'); await B.waitClosed(page, 'dlgTile');
      S.ok(r0 && await redoOn(), 'F: Kacheldialog ohne Änderung legt keinen Schritt an, „Wiederholen“ bleibt');
      const t0 = await page.evaluate(id => MK.findNode(id).node.visual.title, id);
      await page.evaluate(id => MK.selectTile(id), id); await page.evaluate(() => document.activeElement && document.activeElement.blur());
      await page.keyboard.press('n'); await B.waitOpen(page, 'dlgTile');
      await page.fill('#dlgTile [data-tk="title"]', 'Im Dialog'); await page.click('#dlgTileClose'); await B.waitClosed(page, 'dlgTile');
      await page.click('#btnUndo');
      S.ok(await page.evaluate(id => MK.findNode(id).node.visual.title, id) === t0, 'F: Änderung im Kacheldialog ist ein Schritt, Rückgängig nimmt sie zurück');
      await page.click('#btnRedo');

      // Entf mit Fokus auf einem Knopf im Panel: Kachel bleibt; mit Fokus auf der Kachel: geleert
      await page.evaluate(id => MK.selectTile(id), id);
      await page.evaluate(() => MK_SHELL.openRight('props'));   // Format ist seit 0.18 eingeklappt
      await page.focus('#tabEl'); await page.keyboard.press('Delete');
      S.ok(await page.evaluate(id => !!MK.findNode(id).node.visual, id), 'F: Entf mit Fokus im Panel leert die Kachel nicht');
      await page.focus(`#page .tile[data-leaf="${id}"]`); await page.keyboard.press('Delete');
      S.ok(await page.evaluate(id => !MK.findNode(id).node.visual, id), 'F: Entf auf der Kachel leert sie');
      await page.click('#btnUndo');

      // Strg+S und Strg+E aus einem Eingabefeld
      await page.evaluate(id => MK.selectTile(id), id);
      const inp = '#insEl [data-vk="title"]';
      await page.click(inp); await page.keyboard.press('End'); await page.keyboard.type(' neu');
      const dl = page.waitForEvent('download', { timeout: 4000 }).then(d => d.suggestedFilename(), () => null);
      await page.keyboard.press('Control+s');
      const fn = await dl;
      const ti = await page.evaluate(id => MK.findNode(id).node.visual.title, id);
      S.ok(/\.mockup\.json$/.test(fn || '') && / neu$/.test(ti), 'F: Strg+S im Feld übernimmt den Text und speichert die Arbeitsdatei', fn + ' · ' + ti);
      await page.evaluate(id => MK.selectTile(id), id);
      await page.click(inp);
      await page.keyboard.press('Control+e');
      const exOpen = await page.waitForFunction(() => { const d = document.getElementById('dlgExport'); return !!(d && d.open); }, null, { timeout: 4000 }).then(() => true, () => false);
      S.ok(exOpen, 'F: Strg+E im Feld öffnet den Export');
      await closeDialogs(page);
      await page.click(inp); await page.keyboard.press('End'); await page.keyboard.type('Z'); await page.keyboard.press('Control+z');
      S.ok(await page.evaluate(sel => document.querySelector(sel).value, inp) === ti, 'F: Strg+Z im Feld bleibt das Rückgängig des Feldes');
      await page.evaluate(() => document.activeElement.blur());

      // Teilen bis zur Mindestgröße: nie schmaler als 100 px (mal UI-Faktor), abgelehnter Schritt ändert nichts
      let refused = 0, unchanged = true, toastSeen = '';
      for (let i = 0; i < 12; i++) {
        const r = await page.evaluate(() => {
          const L = MK.computeAll().leaves.slice().sort((a, b) => a.rect.w - b.rect.w), l = L[0];
          const before = JSON.stringify(MK.page().layout), n = MK.leaves(MK.page().layout).length;
          const b = document.querySelector(`#page .tile[data-leaf="${CSS.escape(l.node.id)}"] [data-act="row"]`); b.click();
          return { before, after: JSON.stringify(MK.page().layout), grew: MK.leaves(MK.page().layout).length > n, toast: document.getElementById('toast').textContent };
        });
        if (!r.grew) { refused++; toastSeen = r.toast; if (r.after !== r.before) unchanged = false; }
      }
      const mins = await page.evaluate(() => ({ w: Math.min(...MK.computeAll().leaves.map(l => l.rect.w)), min: 100 * MK.ui() }));
      S.ok(refused > 0 && /Nicht geteilt/.test(toastSeen) && unchanged, 'F: Teilen unter der Mindestbreite abgelehnt, mit Hinweis, Baum unverändert', toastSeen);
      S.ok(mins.w >= mins.min - 0.5, 'F: keine Kachel schmaler als ' + Math.round(mins.min) + ' px', JSON.stringify(mins));
      // dasselbe waagrecht (Review t27: 8-px-Kacheln nach siebenmal Teilen)
      let refusedH = 0, toastH = '';
      for (let i = 0; i < 10; i++) {
        const r = await page.evaluate(() => {
          const l = MK.computeAll().leaves.slice().sort((a, b) => a.rect.h - b.rect.h)[0], n = MK.leaves(MK.page().layout).length;
          document.querySelector(`#page .tile[data-leaf="${CSS.escape(l.node.id)}"] [data-act="col"]`).click();
          return { grew: MK.leaves(MK.page().layout).length > n, toast: document.getElementById('toast').textContent };
        });
        if (!r.grew) { refusedH++; toastH = r.toast; }
      }
      const minsH = await page.evaluate(() => ({ h: Math.min(...MK.computeAll().leaves.map(l => l.rect.h)), min: 60 * MK.ui() }));
      S.ok(refusedH > 0 && /px hoch/.test(toastH) && minsH.h >= minsH.min - 0.5, 'F: waagrecht teilen hält ' + Math.round(minsH.min) + ' px Mindesthöhe', toastH + ' ' + JSON.stringify(minsH));
      S.ok(!pageErrors(log).length, 'F: keine Seitenfehler', pageErrors(log).join(' | '));
      await ctx.close();
    }

    // ------------------------------------------------------------ G · Ansichten, Studio, Texte, reset
    S.section('G · Ansichten, Studio, offene Frage, MK.reset');
    {
      const { ctx, page, log } = await fresh(browser, srv.url);
      const fam = () => page.evaluate(() => MK.state.pages.map(p => ({ id: p.id, viewOf: p.viewOf || null, label: p.viewLabel || null, role: p.role || null })));
      const confirm = async () => { await page.waitForSelector('dialog[open] [data-a="1"]', { timeout: 3000 }); await page.click('dialog[open] [data-a="1"]'); await page.waitForTimeout(150); };
      await page.evaluate(() => { MK.addView(); MK.addView(); MK.gotoPage(MK.state.pages[0].id); });
      const f0 = await fam();
      await page.evaluate(() => document.getElementById('btnPageDel').click()); await confirm();
      const f1 = await fam();
      S.ok(f0.length === 3 && f1.length === 2 && f1[0].id === f0[1].id && !f1[0].viewOf && !f1[0].role && f1[1].viewOf === f1[0].id && !!f1[0].label,
        'G: Hauptseite gelöscht: erste Ansicht wird Hauptseite, die zweite hängt an ihr', JSON.stringify({ f0, f1 }));
      await page.evaluate(id => MK.gotoPage(id), f1[1].id);
      await page.evaluate(() => document.getElementById('btnPageDel').click()); await confirm();
      const f2 = await fam();
      S.ok(f2.length === 1 && !f2[0].viewOf && !f2[0].label, 'G: letzte Ansicht gelöscht: kein Ansichten-Name mehr', JSON.stringify(f2));
      await page.evaluate(() => { MK.addView(); document.getElementById('btnPageDup').click(); });
      const f3 = await fam();
      S.ok(f3.length === 3 && f3[2].viewOf === f3[0].id && f3[2].label === 'Ansicht 3' && f3[1].label === 'Ansicht 2', 'G: Kopie einer Ansicht bekommt eine neue Nummer', JSON.stringify(f3));
      await page.evaluate(id => { MK.gotoPage(id); document.getElementById('btnPageDup').click(); }, f3[0].id);
      const f4 = await fam();
      S.ok(f4.length === 4 && !f4[1].viewOf && !f4[1].label && f4[0].label === 'Ansicht 1', 'G: Kopie einer Hauptseite ist eine eigene Seite ohne Ansichten-Namen', JSON.stringify(f4));

      // Seite zweimal duplizieren: eindeutige Namen „(Kopie)", „(Kopie 2)", Kopie der Kopie zählt weiter, ohne Groß/klein (Kern 2, P4)
      const dn = await page.evaluate(() => {
        MK.reset(); const st = MK.state, src = st.pages[0].id, dup = () => document.getElementById('btnPageDup').click();
        dup(); MK.gotoPage(src); dup(); const after2 = st.pages.map(p => p.name);
        MK.gotoPage(st.pages.find(p => / \(Kopie\)$/.test(p.name)).id); dup();
        st.pages.find(p => p.id === src).name = 'Bericht'; MK.commit(); MK.gotoPage(src); dup();
        const p5 = st.pages.find(p => p.name === 'Bericht (Kopie)'); p5.name = 'bericht (KOPIE)'; MK.commit(); MK.gotoPage(src); dup();
        return { after2, names: st.pages.map(p => p.name), dups: MK_EXPORT.buildSpec().issues.filter(i => i.code === 'PAGE_NAME_DUP').length };
      });
      S.ok(dn.after2.join('|') === 'Übersicht|Übersicht (Kopie 2)|Übersicht (Kopie)', 'G: zweimal duplizieren: „(Kopie)“ und „(Kopie 2)“', dn.after2.join('|'));
      S.ok(dn.names.includes('Übersicht (Kopie 3)') && dn.names.includes('Bericht (Kopie 2)') && new Set(dn.names.map(n => n.toLowerCase())).size === dn.names.length && !dn.dups,
        'G: Kopie der Kopie zählt am Grundnamen weiter, Vergleich ohne Groß/klein, Export ohne PAGE_NAME_DUP', dn.names.join('|'));
      await page.evaluate(() => { MK.reset(); document.getElementById('btnAddPage').click(); MK.gotoPage(MK.state.pages[0].id); });
      await page.evaluate(() => document.querySelector('#pagebar [data-renpage]').click());
      await page.waitForSelector('dialog.mk-ask[open] input', { timeout: 3000 });
      await page.fill('dialog.mk-ask[open] input', 'SEITE 2'); await page.click('dialog.mk-ask[open] [data-a="1"]'); await page.waitForTimeout(150);
      const rn = await page.evaluate(() => ({ name: MK.page().name, toast: document.getElementById('toast').textContent }));
      S.ok(rn.name === 'SEITE 2' && /heißt schon „SEITE 2“/.test(rn.toast), 'G: Umbenennen auf einen vorhandenen Namen: Hinweis', JSON.stringify(rn));
      await page.evaluate(() => { MK.showTab('page'); });
      await page.fill('#pageName', 'Seite 2'); await page.press('#pageName', 'Tab'); await page.waitForTimeout(100);
      S.ok(/heißt schon „Seite 2“/.test(await toastOf(page)), 'G: auch im Feld Seitenname (Reiter Seite)', await toastOf(page));
      const ap = await page.evaluate(() => { MK.reset(); document.getElementById('btnAddPage').click(); document.getElementById('btnAddPage').click(); MK.gotoPage(MK.state.pages[1].id); document.getElementById('btnPageDel').click(); return MK.state.pages.length; });
      await page.waitForSelector('dialog[open] [data-a="1"]', { timeout: 3000 }); await page.click('dialog[open] [data-a="1"]'); await page.waitForTimeout(150);
      const an = await page.evaluate(() => { document.getElementById('btnAddPage').click(); return MK.state.pages.map(p => p.name); });
      S.ok(ap === 3 && an.join('|') === 'Übersicht|Seite 3|Seite 4', 'G: neue Seite nimmt die nächste freie Nummer', an.join('|'));
      await page.evaluate(() => MK.reset());

      // Schreibmarke im Studio bleibt, wo getippt wird (C11)
      const id = await firstTile(page);
      if (await page.evaluate(() => !!window.MK_STUDIO)) {
        await page.evaluate(id => MK_STUDIO.open(id), id); await B.waitOpen(page, 'dlgStudio');
        const fld = '#dlgStudio [data-stf="title"]';
        await page.fill(fld, 'Umsatz'); await page.waitForTimeout(400);
        await page.evaluate(f => { const e = document.querySelector(f); e.focus(); e.setSelectionRange(2, 2); }, fld);
        await page.keyboard.type('X'); await page.waitForTimeout(400); await page.keyboard.type('Y'); await page.waitForTimeout(400);
        const v = await page.evaluate(f => { const e = document.querySelector(f); return { v: e.value, c: e.selectionStart, focus: document.activeElement === e }; }, fld);
        S.ok(v.v === 'UmXYsatz' && v.c === 4 && v.focus, 'G: Studio: Schreibmarke springt beim Neuzeichnen nicht ans Ende', JSON.stringify(v));
        await closeDialogs(page);
      } else S.skipped('G: Studio nicht geladen');

      // offene Frage am Feld in der Projektsprache (C14)
      await page.evaluate(() => { MK.state.newFields.push({ table: 'Neu', name: 'Feld mit Frage', kind: 'measure', type: '', isNew: true, open: 'Quelle klären' }); MK.commit(); });
      const tip = () => page.evaluate(() => { const c = [...document.querySelectorAll('#modelList .fchip')].find(x => /Quelle klären/.test(x.title)); return c ? c.title : ''; });
      const de = await tip(); await page.click('#btnLang'); await page.waitForTimeout(200); const en = await tip(); await page.click('#btnLang');
      S.ok(/offen: Quelle klären/.test(de) && /open: Quelle klären/.test(en) && !/offen/.test(en), 'G: offene Frage im Feld-Tooltip übersetzt', de + ' | ' + en);

      // Vertrag MK.reset: ohne Option bleibt das Modell, mit clearModel ist es leer, build läuft in beiden Formen
      const rs = await page.evaluate(() => {
        const n = () => MK.state.model.tables.length, out = {};
        MK.reset(); out.keep = n();
        MK.reset(s => { s.name = 'Gebaut'; }); out.build = MK.state.name; out.keep2 = n();
        MK.reset({ clearModel: true }); out.clear = n(); out.demo = MK.state.demoId || null; out.nf = MK.state.newFields.length; out.chips = document.querySelectorAll('#modelList .fchip').length;
        out.tiles = document.querySelectorAll('#page .tile').length;
        MK.reset({ clearModel: true, build: s => { s.name = 'Leer gebaut'; } }); out.build2 = MK.state.name;
        return out;
      });
      S.ok(rs.keep > 0 && rs.keep2 === rs.keep && rs.build === 'Gebaut', 'G: MK.reset() und MK.reset(build) behalten das Modell', JSON.stringify(rs));
      S.ok(rs.clear === 0 && !rs.demo && rs.nf === 0 && rs.chips === 0 && rs.tiles > 0 && rs.build2 === 'Leer gebaut', 'G: MK.reset({ clearModel: true }) startet ohne Modell und Felder', JSON.stringify(rs));
      S.ok(!log.errors.length, 'G: keine Konsolen- oder Seitenfehler', log.errors.join(' | '));
      await ctx.close();
    }

    // ------------------------------------------------------------ H · Sprache beim ersten Start
    S.section('H · Sprache beim ersten Start (W20)');
    {
      const start = async (locale, o) => {
        o = o || {};
        const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale });
        if (o.stored) await ctx.addInitScript(v => { try { localStorage.setItem('mockupkitchen.lang', v); } catch (e) { /* kein Speicher */ } }, o.stored);
        const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
        await page.goto(srv.url + 'mockup-kitchen.html' + (o.query || ''), { waitUntil: 'load' }); await page.waitForTimeout(500);
        const r = await page.evaluate(() => ({ html: document.documentElement.lang, ui: MK.lang, proj: MK.state.lang, stored: localStorage.getItem('mockupkitchen.lang'), title: document.title }));
        r.errs = errs.length; await ctx.close(); return r;
      };
      const en = await start('en-US');
      S.ok(en.html === 'en' && en.ui === 'en' && en.proj === 'en' && !/skizzieren/.test(en.title) && en.stored === null, 'H: englischer Browser startet auf Englisch (nichts gemerkt)', JSON.stringify(en));
      const at = await start('de-AT');
      S.ok(at.ui === 'de' && at.proj === 'de', 'H: de-AT startet auf Deutsch', JSON.stringify(at));
      const fr = await start('fr-FR');
      S.ok(fr.ui === 'en', 'H: andere Sprache (fr-FR) startet auf Englisch', JSON.stringify(fr));
      const keep = await start('en-US', { stored: 'de' });
      S.ok(keep.ui === 'de' && keep.proj === 'de', 'H: gemerkte Wahl (de) gewinnt über den englischen Browser', JSON.stringify(keep));
      const q1 = await start('de-DE', { query: '?lang=en' });
      const q2 = await start('en-US', { query: '?lang=de', stored: 'en' });
      S.ok(q1.ui === 'en' && q2.ui === 'de', 'H: ?lang= im Link gewinnt über Browser und gemerkte Wahl', JSON.stringify({ q1: q1.ui, q2: q2.ui }));
      S.ok(![en, at, fr, keep, q1, q2].some(r => r.errs), 'H: keine Seitenfehler');
    }

    // ------------------------------------------------------------ I · MK.setPages heilt oder lehnt ganz ab
    S.section('I · MK.setPages durch die Heilung');
    {
      const { ctx, page, log } = await fresh(browser, srv.url);
      const hits = []; page.on('console', m => { if (/XSS:/.test(m.text())) hits.push(m.text()); });
      const r = await page.evaluate(P => {
        MK.reset(); MK.state.name = 'Vorher'; MK.commit();
        const sig = () => JSON.stringify({ pages: MK.state.pages, cur: MK.state.cur, name: MK.state.name });
        const before = sig();
        const leaf = (id, v) => ({ id, type: 'leaf', visual: v === undefined ? null : v });
        const out = {};
        // unbrauchbar: ganze Übernahme abgelehnt, nichts teilweise übernommen
        const bad = {
          leer: [],
          keineListe: { pages: [] },
          ohneLayout: [{ id: 'p1', name: 'Gut', layout: leaf('a1') }, { id: 'p2', name: 'Ohne Layout' }],
          layoutText: [{ id: 'p1', name: 'Gut', layout: leaf('a1') }, { id: 'p2', name: 'Text', layout: 'kaputt' }],
          keinObjekt: [{ id: 'p1', name: 'Gut', layout: leaf('a1') }, null],
          zuTief: (() => { let n = leaf('z'); for (let i = 0; i < 450; i++) n = { type: 'split', dir: 'row', children: [{ size: 1, node: n }] }; return [{ id: 'p1', name: 'Tief', layout: n }]; })(),
        };
        out.bad = {}; Object.entries(bad).forEach(([k, v]) => { document.getElementById('toast').textContent = ''; let res; try { res = MK.setPages(v); } catch (e) { res = 'wirft: ' + e.message; } out.bad[k] = { res, same: sig() === before, toast: document.getElementById('toast').textContent }; });
        // heilbar: IDs, Typen, Zahlen, Verweise
        const ok = MK.setPages([
          { id: 'p a' + P, name: 42, layout: { type: 'split', dir: 'quer', children: [{ size: '2', node: leaf('k1', { kind: 'card', title: 'Kachel' + P, link: 'p a' + P }) }, { size: -5, node: { type: 'grid', cols: ['1', 'x'], rows: [1], children: [{ r: 0, c: 0, node: leaf('k2') }, { r: 7, c: 0, node: leaf('k3') }] } }, { size: 1, node: 'kaputt' }] } },
          { id: 'p2', name: 'Zwei', viewOf: 'p a' + P, layout: { type: 'unbekannt', id: 'k4' } },
          { id: 'p2', name: 'Doppelt', layout: leaf('k5') },
          { name: 'Ohne ID', layout: leaf('k6') },
        ], { canvas: { w: 1280, h: 720 } });
        const S = MK.state, ps = S.pages, idRx = /^[A-Za-z0-9_-]+$/;
        const root = ps[0].layout, kids = root.children || [];
        out.ok = ok; out.n = ps.length;
        out.ids = ps.every(p => typeof p.id === 'string' && idRx.test(p.id)) && new Set(ps.map(p => p.id)).size === ps.length;
        out.names = ps.map(p => p.name);
        out.root = { type: root.type, dir: root.dir, sizes: kids.map(c => c.size), third: kids[2] && kids[2].node.type };
        const grid = kids[1] && kids[1].node; out.grid = grid ? { cols: grid.cols, rows: grid.rows, cells: grid.children.length } : null;
        out.link = MK.leaves(root).find(l => l.visual) && MK.leaves(root).find(l => l.visual).visual.link === ps[0].id;
        out.viewOf = ps[1].viewOf === ps[0].id; out.p2 = ps[1].layout.type; out.cur = S.cur === ps[0].id;
        out.canvas = S.canvas.w + 'x' + S.canvas.h;
        out.tiles = document.querySelectorAll('#page .tile').length;
        document.getElementById('btnUndo').click(); out.undo = sig() === before;
        return out;
      }, P('setPages'));
      const bads = Object.entries(r.bad).filter(([, v]) => !(v.res === false && v.same));
      S.ok(!bads.length, 'I: unbrauchbare Seiten: false, Stand bleibt ganz wie er war', JSON.stringify(bads));
      S.ok(Object.values(r.bad).every(v => /nicht übernommen/.test(v.toast)), 'I: Hinweis bei Ablehnung', JSON.stringify(Object.values(r.bad).map(v => v.toast)));
      S.ok(r.ok === true && r.n === 4 && r.ids && r.cur, 'I: heilbare Seiten übernommen, IDs gültig und eindeutig', JSON.stringify(r));
      S.ok(typeof r.names[0] === 'string' && r.names[3] && r.names[3].length > 0, 'I: Namen als Text, fehlender Name ergänzt', JSON.stringify(r.names));
      S.ok(r.root.type === 'split' && r.root.dir === 'row' && r.root.sizes.every(x => typeof x === 'number' && x > 0) && r.root.third === 'leaf', 'I: Teilung geheilt (Richtung, Größen als Zahl, kaputter Knoten wird leere Kachel)', JSON.stringify(r.root));
      S.ok(r.grid && r.grid.cols.every(x => typeof x === 'number') && r.grid.cells === 1, 'I: Raster geheilt (Spuren als Zahl, Zelle außerhalb fällt weg)', JSON.stringify(r.grid));
      S.ok(r.link && r.viewOf && r.p2 === 'leaf', 'I: Verweise ziehen mit der neuen Seiten-ID mit, unbekannter Knotentyp wird Kachel', JSON.stringify(r));
      S.ok(r.canvas === '1280x720' && r.tiles > 0, 'I: Leinwand übernommen, Seite gezeichnet', JSON.stringify(r));
      S.ok(r.undo, 'I: ein Rückgängig-Schritt holt den Stand davor');
      S.ok(!pageErrors(log).length && !hits.length, 'I: keine Seitenfehler, kein Schadcode', log.errors.concat(hits).join(' | '));
      await ctx.close();
    }
  } catch (e) { S.crash(e); }
  finally { await browser.close(); await srv.close(); }
  S.done();
})();
