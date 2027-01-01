#!/usr/bin/env node
/* Vertrag MockupKitchen 1.0 (specVersion 4): erzeugt die Golden-Specs unter tests/mockup/contract.fixtures/
   aus dem echten Tool (Playwright, Chromium headless, eigener kleiner Server auf einem freien Port).

   Aufruf (aus dem Repo-Wurzelordner):
     node tests/mockup/contract.generate.js            # schreibt die Fixtures neu
     node tests/mockup/contract.generate.js --check    # vergleicht nur (Exit 1 bei Abweichung)

   Je Szenario entstehen <name>.mockup-spec.json (genau wie „Export“ im Tool) und <name>.pbir-visuals.json
   (pbir-Visuals des Tools je Seite, für den Paritätstest der Slicer-Geometrie im Skill).
   Felder, die sich je Lauf ändern (meta.exportedAt, meta.version), werden auf feste Werte gesetzt; der specHash
   hängt nicht davon ab. Die Fixtures nutzen der Skill (tests/run_tests.py, Vertragstest) und die dwg cli
   (Welle 3a, mockup/test) gleichermaßen. Playwright kommt aus der globalen npm-Installation oder aus PLAYWRIGHT_DIR. */
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(__dirname, 'contract.fixtures');
const CHECK = process.argv.includes('--check');

function loadPlaywright() {
  const tries = [process.env.PLAYWRIGHT_DIR, 'playwright', process.env.APPDATA && path.join(process.env.APPDATA, 'npm', 'node_modules', 'playwright')].filter(Boolean);
  for (const t of tries) { try { return require(t); } catch (e) { /* nächster Versuch */ } }
  console.error('Playwright nicht gefunden (npm i -g playwright oder PLAYWRIGHT_DIR setzen).');
  process.exit(2);
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
function serve() {
  const srv = http.createServer((req, res) => {
    const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'mockup-kitchen.html';
    const file = path.resolve(ROOT, rel);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}

/* Szenarien: laufen im Browser, bauen den Stand über die öffentlichen Funktionen des Tools (MK, MK_APPMODE).
   Jede Funktion bekommt einen frischen Stand (MK.reset) in der Projektsprache de. */
const SCENARIOS = {
  // Power BI quer: Ansichten einer Seite, Visual-Wechsel (Tabelle nativ, Balken ChartKitchen), Slicer, zwei gespeicherte Filter mit Chip-Zeile.
  // Bewusst ohne Pixelraster (freie Verteilung), seit 3b ist das Raster auch für Power BI die Vorgabe (PIXEL_DEFAULT in app.js)
  'pbi-quer-ansichten-wechsel': () => {
    const S = MK.state;
    S.name = 'Vertrag · Power BI quer';
    S.pixel = null;
    S.chrome.filter.fields = [{ table: 'DimRegion', name: 'Region', kind: 'column', type: 'dropdown' }, { table: 'DimDate', name: 'Year', kind: 'column', type: 'list' }];
    S.views = [{ id: 'sf1', name: 'Nord 2026', filters: 'DimRegion.Region = Nord; DimDate.Year = 2026' }, { id: 'sf2', name: 'Alle Regionen', filters: 'DimDate.Year = 2026' }];
    const leaf = MK.leaves(MK.page().layout).find(l => l.visual && l.visual.kind !== 'kpi' && (l.visual.roles.category || []).length && (l.visual.roles.ac || []).length);
    const v = leaf.visual;
    v.alts = [
      { kind: 'table', engine: 'native', title: '', roles: { rows: v.roles.category.slice(0, 1), ac: v.roles.ac.slice(0, 1) }, altLabel: 'Tabelle' },
      { kind: 'bars', engine: 'ck', title: '', roles: { category: v.roles.category.slice(0, 1), ac: v.roles.ac.slice(0, 1), ref: (v.roles.ref || []).slice(0, 1) }, altLabel: 'Balken' },
    ];
    v.altIx = 0; v.altLabel = 'Säulen';
    MK.commit();
    MK.addView();                         // zweite Ansicht der ersten Seite
    S.cur = S.pages[0].id; MK.commit();
  },
  // Power BI im Handy-Format: Handy-Vorlage, dann Ziel Power BI (Tab-Leiste bleibt)
  'pbi-handy': () => {
    MK.applyTemplate('app-phone', { confirmed: true });
    window.MK_APPMODE.applyTarget('pbi', { defaults: true });
    MK.state.name = 'Vertrag · Power BI Handy';
    MK.commit();
  },
  // Fabric App quer: Seiten und Filter im Burger, Raster (Vorgabe App), ein gespeicherter Filter mit Chip-Zeile
  'app-quer-burger': () => {
    const S = MK.state;
    S.name = 'Vertrag · App quer';
    window.MK_APPMODE.applyTarget('app', { defaults: true });
    S.chrome.filter.fields = [{ table: 'DimRegion', name: 'Region', kind: 'column', type: 'dropdown' }];
    S.pages.push({ id: MK.uid(), name: 'Detail', notes: '', layout: MK.layoutOf(MK.catalog.templates.find(t => t.id === 'app-detail').tree()) });
    S.views = [{ id: 'sf1', name: 'Plan 2026', filters: 'DimDate.Year = 2026' }];
    MK.commit();
  },
  // Fabric App Handy: Vorlage mit Tabs und Burger-Filter, zwei gespeicherte Filter, Chip-Zeile aus
  'app-handy-chips-aus': () => {
    MK.applyTemplate('app-phone', { confirmed: true });
    const S = MK.state;
    S.name = 'Vertrag · App Handy';
    S.views = [{ id: 'sf1', name: 'Nord', filters: 'DimRegion.Region = Nord' }, { id: 'sf2', name: 'Süd', filters: 'DimRegion.Region = Süd' }];
    S.chrome.chips = Object.assign({}, S.chrome.chips || {}, { on: false });
    MK.commit();
  },
  // Deneb-Kacheln aus „ChartKitchen für Deneb“: Säulen mit Referenz, Top N, Einstellungen; eine Kachel ohne Pflichtfeld
  'pbi-deneb': () => {
    const S = MK.state;
    S.name = 'Vertrag · Deneb';
    const leaves = MK.leaves(MK.page().layout).filter(l => l.visual && window.MK_DENEB.supports(l.visual.kind));
    leaves.forEach((l, i) => { l.visual.engine = 'deneb'; if (i === 1) { MK.setDeneb(l.visual, 'titleMode', 'chart'); MK.setDeneb(l.visual, 'palette', 'barrierearm'); } });
    const bar = leaves.find(l => l.visual.kind === 'bars'); if (bar) bar.visual.analysis = Object.assign({}, bar.visual.analysis || {}, { topN: 5, sort: { by: 'value', dir: 'desc' } });
    leaves[0].visual.roles = {};
    MK.commit();
  },
  // Power BI quer mit Pixelraster, Seite 2 frei, eine Kachel frei, Chip-Zeile aus, Sprache EN
  'pbi-raster-frei-en': () => {
    const S = MK.state;
    S.name = 'Contract · Power BI grid';
    S.pixel = { mode: 'lattice', n: 12 };
    S.pages.push({ id: MK.uid(), name: 'Detail', notes: '', layout: MK.layoutOf(MK.catalog.templates.find(t => t.id === 'app-detail').tree()) });
    S.pages[1].pixelFree = true;
    const leaf = MK.leaves(S.pages[0].layout).find(l => l.visual);
    leaf.pixelFree = true;
    S.views = [{ id: 'sf1', name: 'North', filters: 'DimRegion.Region = Nord' }];
    S.chrome.chips = Object.assign({}, S.chrome.chips || {}, { on: false });
    MK.commit();
    MK.setLang('en');
    MK.commit();
  },
};

function stable(spec) {
  spec.meta.exportedAt = '2026-12-01T00:00:00.000Z';
  spec.meta.version = '1.0-contract';
  return spec;
}

(async () => {
  const { chromium } = loadPlaywright();
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port + '/mockup-kitchen.html';
  const browser = await chromium.launch();
  const errors = []; let diff = 0;
  if (!CHECK) fs.mkdirSync(OUT, { recursive: true });
  try {
    for (const [name, fn] of Object.entries(SCENARIOS)) {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'de-DE' });
      // Feste Zufallsfolge (mulberry32): IDs (uid in app.js) und Skizzenwerte sind sonst je Lauf anders
      await ctx.addInitScript(() => {
        let a = 1;
        window.__mkSeed = n => { a = n >>> 0; };
        Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      });
      const page = await ctx.newPage();
      page.on('pageerror', e => errors.push(name + ': ' + e.message));
      page.on('dialog', d => d.accept());
      await page.goto(base, { waitUntil: 'load' });
      await page.waitForFunction(() => window.MK && window.MK_EXPORT && window.MK_APPMODE);
      await page.evaluate(() => { try { localStorage.clear(); } catch (e) { /* egal */ } const d = document.getElementById('dlgStart'); if (d && d.open) d.close(); if (MK.lang !== 'de') MK.setLang('de'); window.__mkSeed(20261201); MK.reset(); });
      await page.evaluate('(' + fn.toString() + ')()');
      await page.waitForTimeout(150);
      const res = await page.evaluate(() => {
        const spec = window.MK_EXPORT.buildSpec();
        const pbir = spec.meta.target !== 'app' ? spec.pages.map(p => ({ page: p.name, visuals: window.MK_EXPORT.buildPbir(spec, p.id) })) : [];
        return { spec, pbir };
      });
      const files = [[name + '.mockup-spec.json', JSON.stringify(stable(res.spec), null, 2) + '\n']];
      if (res.pbir.length) files.push([name + '.pbir-visuals.json', JSON.stringify(res.pbir, null, 2) + '\n']);
      for (const [f, text] of files) {
        const target = path.join(OUT, f);
        if (CHECK) {
          const old = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null;
          if (old !== text) { diff++; console.log('ABWEICHUNG ' + f); }
        } else fs.writeFileSync(target, text);
      }
      console.log(name + ': specVersion ' + res.spec.meta.specVersion + ', Hash ' + res.spec.meta.specHash + ', ' + res.spec.pages.length + ' Seite(n), Ziel ' + res.spec.meta.target);
      await ctx.close();
    }
  } finally {
    await browser.close(); srv.close();
  }
  if (errors.length) { console.error('Fehler im Browser:\n  ' + errors.join('\n  ')); process.exit(1); }
  if (CHECK && diff) { console.error(diff + ' Datei(en) weichen ab: node tests/mockup/contract.generate.js neu ausführen und den Unterschied prüfen.'); process.exit(1); }
})().catch(e => { console.error(e); process.exit(1); });
