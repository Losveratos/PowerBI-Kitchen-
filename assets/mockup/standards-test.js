/* MockupKitchen · Selbsttest „In DatenWG-Standards bringen“ (Node): node assets/mockup/standards-test.js
   Prüft die reinen Regeln aus standards.js: Vorschlag je nativer Kachel (Ziel-Art, Engine, Rollen, Szenario-Notation,
   nicht übernommene Felder), keine Vorschläge für ChartKitchen, Slicer, Text und Bild, Befunde zum Rahmen, Rahmen setzen
   ohne Vorhandenes zu überschreiben, und einen echten Bericht (Zweite Erde, PBIR) durch pbir-import.js und die Prüfung. */
'use strict';
const path = require('path');
const fs = require('fs');
const vm = require('vm');

const HERE = __dirname, REPO = path.join(HERE, '..', '..');
const store = {};
const ctx = {
  console,
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
  document: { documentElement: { setAttribute() {} }, querySelector: () => null, createElement: () => ({ style: {} }), head: { appendChild() {} } },
};
ctx.window = ctx;
vm.createContext(ctx);
['i18n.js', 'i18n-app.js', 'catalog.js', 'pbir-import.js', 'standards.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(HERE, f), 'utf8'), ctx, { filename: f }));

let passed = 0, failures = 0;
function ok(cond, msg) { if (cond) passed++; else { failures++; console.error('FAIL: ' + msg); } }

const STD = ctx.MK_STD, CAT = ctx.MK_CATALOG;
ok(!!STD && !!CAT, 'MK_STD und Katalog geladen');
const m = (name, table) => ({ table: table || '_Measures', name, kind: 'measure' });
const c = (name, table) => ({ table: table || 'DimDate', name, kind: 'column' });
const model = { tables: [
  { name: 'DimDate', columns: [{ name: 'Date', type: 'dateTime' }, { name: 'MonthName', type: 'string' }], measures: [] },
  { name: 'DimRegion', columns: [{ name: 'Region', type: 'string' }], measures: [] },
  { name: 'DimKonto', columns: [{ name: 'Kontoebene 1', type: 'string' }], measures: [] },
] };
const env = { catalog: CAT, model };
const nat = (kind, roles, extra) => Object.assign({ kind, engine: 'native', title: 'T', roles, pbir: { page: 'p1', visual: 'v1', type: 'x' } }, extra || {});

// --- Säulen über Zeit mit Vorjahr: ChartKitchen Säulen, AC/PY
let s = STD.suggest(nat('ncolumn', { category: [c('MonthName')], values: [m('Umsatz'), m('Umsatz VJ')] }), env);
ok(s && s.to === 'columns' && s.engine === 'ck', 'Säulen über Zeit → columns (ChartKitchen)');
ok(s && s.roles.ac && s.roles.ac[0].name === 'Umsatz' && s.roles.ref && s.roles.ref[0].name === 'Umsatz VJ', 'AC = Umsatz, Referenz = Umsatz VJ');
ok(s && s.scenario === 'AC/PY', 'Szenario AC/PY (ist ' + (s && s.scenario) + ')');
ok(s && !s.dropped.length, 'nichts verloren');

// --- Säulen nach Region (keine Zeit): Balken
s = STD.suggest(nat('ncolumn', { category: [c('Region', 'DimRegion')], values: [m('Umsatz'), m('Plan')] }), env);
ok(s && s.to === 'bars' && s.scenario === 'AC/PL', 'Säulen nach Region → Balken AC/PL (ist ' + (s && s.to + ' ' + s.scenario) + ')');

// --- Kreis: Balken, Begründung pie
s = STD.suggest(nat('pie', { category: [c('Region', 'DimRegion')], ac: [m('Umsatz')] }), env);
ok(s && s.to === 'bars' && s.code === 'pie' && s.scenario === 'AC', 'Kreis → Balken mit Begründung (ist ' + (s && s.to + ' ' + s.code) + ')');

// --- Karte und Tacho: KPI
s = STD.suggest(nat('card', { indicator: [m('Umsatz')] }), env);
ok(s && s.to === 'kpi' && s.engine === 'ck' && s.roles.indicator[0].name === 'Umsatz', 'Karte → KPI-Karte (ChartKitchen)');
s = STD.suggest(nat('gauge', { indicator: [m('Umsatz')], goal: [m('Umsatz Budget')] }), env);
ok(s && s.to === 'kpi' && s.code === 'gauge' && s.scenario === 'AC/BU', 'Tacho → KPI mit Budget (ist ' + (s && s.scenario) + ')');

// --- Matrix mit Kontenzeilen: GuV, sonst Tabelle
s = STD.suggest(nat('matrix', { rows: [c('Kontoebene 1', 'DimKonto')], values: [m('Ist'), m('Vorjahr')] }), env);
ok(s && s.to === 'pnl' && s.engine === 'custom' && s.code === 'pnl', 'Matrix mit Konten → P&L (ist ' + (s && s.to) + ')');
s = STD.suggest(nat('matrix', { rows: [c('Region', 'DimRegion')], values: [m('Umsatz')] }), env);
ok(s && s.to === 'table', 'Matrix nach Region → Tabelle');
// Tabelle mit nur einer Spalte: das Feld steht in Zeilen und Spalten der Liste, die Rolle nimmt es nur einmal (dwg lehnt doppelte Felder ab)
s = STD.suggest(nat('table', { rows: [c('Kunde', 'Kunde')], ac: [m('Umsatz')], ref: [m('Umsatz VJ')] }), env);
ok(s && s.to === 'table' && Object.values(s.roles).every(l => new Set(l.map(f => f.table + '|' + f.name)).size === l.length) && (s.roles.rows || []).length === 1, 'Tabelle: jedes Feld nur einmal je Rolle (' + JSON.stringify(s && s.roles.rows) + ')');

// --- Mehr Kennzahlen als Rollen: übrig bleibt eine Notiz
const v3 = nat('ncolumn', { category: [c('MonthName')], values: [m('Umsatz'), m('Kosten'), m('Umsatz VJ')] });
s = STD.suggest(v3, env);
ok(s && s.dropped.join() === 'Kosten', 'nicht übernommene Kennzahl gemeldet (ist ' + (s && s.dropped.join()) + ')');
const conv = STD.convert(v3, s, { t: (k, o) => k + ':' + JSON.stringify(o) });
ok(conv.kind === 'columns' && conv.engine === 'ck' && !conv.pbir && conv.framedFrom && conv.framedFrom.visual === 'v1', 'convert: neue Art, Herkunft statt pbir');
ok(/Kosten/.test(conv.notes || ''), 'convert: Notiz nennt das nicht übernommene Feld');

// --- keine Vorschläge
ok(!STD.suggest({ kind: 'columns', engine: 'ck', roles: {} }, env), 'ChartKitchen-Kachel: kein Vorschlag');
ok(!STD.suggest(nat('slicer', { field: [c('Region', 'DimRegion')] }), env), 'Slicer: kein Visual-Vorschlag');
ok(!STD.suggest(nat('text', {}), env), 'Text: kein Vorschlag');
ok(!STD.suggest(nat('card', {}), env), 'Karte ohne Kennzahl: kein Vorschlag');
ok(!STD.suggest(nat('map', { category: [c('Region', 'DimRegion')] }), env), 'Landkarte: kein Vorschlag');

// --- Delta und Prozent sind keine Referenz
ok(STD.basisOf('ΔPY%', env) === 'delta' && STD.basisOf('Umsatz Vorjahr', env) === 'PY' && STD.basisOf('Forecast', env) === 'FC' && STD.basisOf('Umsatz', env) === null, 'basisOf erkennt PY, FC, Delta und AC');
ok(STD.isTime(c('MonthName'), model) && STD.isTime(c('Date'), model) && !STD.isTime(c('Region', 'DimRegion'), model) && !STD.isTime(c('Datenquelle', 'X'), model), 'isTime: Monat und Datum ja, Region und Datenquelle nein');

// --- Rahmen
const leaf = (id, visual) => ({ type: 'leaf', id, visual: visual || null });
const S0 = {
  name: 'Bericht', pages: [{ id: 'a', name: 'Seite A', layout: { type: 'row', id: 'r', children: [{ w: 1, node: leaf('t1', nat('ncolumn', { category: [c('MonthName')], values: [m('Umsatz')] })) }, { w: 1, node: leaf('t2', nat('slicer', { field: [c('Region', 'DimRegion')] })) }] } }, { id: 'b', name: 'Seite B', layout: leaf('t3', null) }],
  chrome: { header: { on: false, title: '' }, nav: { on: false }, filter: { on: false, fields: [] }, footer: { on: true, h: 24, text: 'Quelle: SAP' } },
  design: { surface: 'custom', header: 'custom', tile: 'shadow' },
};
const r = STD.check(S0, env);
const codes = r.frame.map(f => f.code).sort().join();
ok(codes === 'colors,filter,grid,header,nav', 'Rahmen-Befunde ohne Fußleiste (ist ' + codes + ')');
ok(r.pages[0].items.length === 2 && r.pages[0].items.some(i => i.type === 'slicer') && r.pages[0].items.some(i => i.type === 'visual'), 'Seite A: ein Visual-Vorschlag und ein Slicer');
ok(r.counts.visuals === 1 && r.counts.slicers === 1 && r.counts.total === 7, 'Zähler (ist ' + JSON.stringify(r.counts) + ')');
const S1 = JSON.parse(JSON.stringify(S0));
STD.applyFrame(S1, { only: ['header', 'nav', 'filter', 'footer'], footerText: 'Quelle: Modell' });
ok(S1.chrome.header.on && S1.chrome.header.title === 'Bericht' && S1.chrome.header.navOn, 'Kopfband an, Titel aus dem Berichtsnamen, Navigation im Kopfband');
ok(S1.chrome.filter.on && S1.chrome.filter.side === 'right', 'Filterpanel rechts');
ok(S1.chrome.footer.text === 'Quelle: SAP', 'vorhandene Fußleiste bleibt, wie sie ist');
const S2 = JSON.parse(JSON.stringify(S0));
STD.applyFrame(S2, { only: ['filter'] });
ok(!S2.chrome.header.on && S2.chrome.filter.on, 'nur ausgewählte Punkte werden gesetzt');

// --- echter Bericht: Zweite Erde (PBIR) durch pbir-import.js und die Prüfung
const REP = path.join(REPO, 'zweite-erde', 'powerbi', 'ZweiteErde', 'ZweiteErde.Report', 'definition');
if (fs.existsSync(REP)) {
  const pj = JSON.parse(fs.readFileSync(path.join(REP, 'pages', 'pages.json'), 'utf8'));
  const pages = (pj.pageOrder || []).map(folder => {
    const dir = path.join(REP, 'pages', folder);
    const vdir = path.join(dir, 'visuals');
    const visuals = fs.existsSync(vdir) ? fs.readdirSync(vdir).filter(v => fs.existsSync(path.join(vdir, v, 'visual.json'))).map(v => ({ folder: v, visual: JSON.parse(fs.readFileSync(path.join(vdir, v, 'visual.json'), 'utf8')) })) : [];
    return { folder, page: JSON.parse(fs.readFileSync(path.join(dir, 'page.json'), 'utf8')), visuals };
  });
  const res = ctx.MK_PBIR.fromDefinition({ name: 'ZweiteErde', pagesOrder: pj.pageOrder, pages });
  ok(res.pages.length === pj.pageOrder.length, 'Zweite Erde: alle Seiten eingelesen (' + res.pages.length + ')');
  const S = { name: 'ZweiteErde', pages: res.pages, chrome: res.chrome || {}, design: {}, model: { tables: [] } };
  const rr = STD.check(S, { catalog: CAT, model: S.model });
  const kinds = {};
  rr.pages.forEach(p => p.items.forEach(i => { const k = i.type === 'slicer' ? 'slicer' : i.sug.from + '>' + i.sug.to; kinds[k] = (kinds[k] || 0) + 1; }));
  if (process.argv.includes('-v')) console.log(kinds, rr.frame);
  ok(rr.counts.visuals > 0, 'Zweite Erde: Vorschläge für native Visuals (' + JSON.stringify(kinds) + ')');
  ok(Object.keys(kinds).every(k => k === 'slicer' || /^(card|multirow)>kpi$|^(stackbar|stackcol|scatter|table|nbar|ncolumn)>/.test(k)), 'Zweite Erde: nur erwartete Umstellungen');
  ok(rr.pages.every(p => p.items.every(i => i.type !== 'visual' || ctx.MK_CATALOG.byId[i.sug.to])), 'Zweite Erde: jedes Ziel steht im Katalog');
} else ok(true, 'Zweite Erde fehlt, übersprungen');

console.log(`standards-test: ${passed} ok, ${failures} Fehler`);
process.exit(failures ? 1 : 0);
