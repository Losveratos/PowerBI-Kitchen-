/* MockupKitchen · Selbsttest „In DatenWG-Standards bringen“ (Node): node assets/mockup/standards-test.js
   Prüft die reinen Regeln aus standards.js: Vorschlag je nativer Kachel (Ziel-Art, Engine, Rollen, Szenario-Notation,
   nicht übernommene Felder), keine Vorschläge für ChartKitchen, Slicer, Text und Bild, Befunde zum Rahmen, Rahmen setzen
   ohne Vorhandenes zu überschreiben, und einen echten Bericht (Zweite Erde, PBIR) durch pbir-import.js und die Prüfung.
   Review 12/2026: implizite Measures (W2), Delta und Verhältnis (W3), Zeit- und Kontenwörter (W4), Rahmen je Ziel und navPos (W1,
   W19), Zwischenraum (W7), eindeutige Namen gerahmter Seiten (H3), gruppierte Hinweise (W8), Bericht-Measures (B23). */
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

// --- Review 12/2026 ---------------------------------------------------------------------------------------------
const imp = (name, table) => ({ table: table || 'Sales', name, kind: 'column', agg: 0 });   // implizites Measure: Spalte mit Aggregation
// W2: implizite Measures (Spalte mit Aggregation) zählen als Kennzahl
s = STD.suggest(nat('ncolumn', { category: [c('MonthName')], values: [imp('Amount')] }), env);
ok(s && s.roles.ac && s.roles.ac[0].name === 'Amount' && !s.dropped.length, 'W2: Summe einer Spalte wird AC (ist ' + JSON.stringify(s && s.roles) + ')');
s = STD.suggest(nat('card', { indicator: [imp('Amount')] }), env);
ok(s && s.to === 'kpi' && s.roles.indicator[0].name === 'Amount', 'W2: Karte mit Summe einer Spalte → KPI');
s = STD.suggest(nat('pie', { category: [c('Region', 'DimRegion')], ac: [imp('Amount')] }), env);
ok(s && s.to === 'bars' && s.roles.ac && s.roles.ac[0].name === 'Amount' && !(s.roles.category || []).some(f => f.name === 'Amount'), 'W2: implizites Measure landet nicht in der Kategorie');

// W3: Delta und Verhältnis sind keine Referenz, Prozentkennzahlen behalten ihren Ist-Wert
ok(['Umsatz Δ VJ', 'Abweichung Plan', 'Variance PY', 'Diff VJ', 'Umsatz vs PY'].every(n => STD.basisOf(n, env) === 'delta'), 'W3: Δ, Abweichung, Variance, Diff und vs sind Delta');
ok(STD.basisOf('Marktanteil VJ', env) === 'PY' && STD.basisOf('Marge % Plan', env) === 'PL' && STD.basisOf('Diffusor Umsatz', env) === null, 'W3: Marktanteil VJ ist PY, Marge % Plan ist PL, „Diffusor“ ist kein Delta');
s = STD.suggest(nat('ncolumn', { category: [c('MonthName')], values: [m('Marktanteil'), m('Marktanteil VJ')] }), env);
ok(s && s.roles.ac[0].name === 'Marktanteil' && s.roles.ref && s.roles.ref[0].name === 'Marktanteil VJ' && s.scenario === 'AC/PY', 'W3: Marktanteil gegen Marktanteil VJ (ist ' + (s && s.scenario) + ')');
s = STD.suggest(nat('gauge', { indicator: [m('Marge %')], goal: [m('Marge % Plan')] }), env);
ok(s && s.roles.indicator[0].name === 'Marge %' && s.roles.goal && s.roles.goal[0].name === 'Marge % Plan' && s.scenario === 'AC/PL', 'W3: Tacho Marge % gegen Plan, nicht umgekehrt (ist ' + JSON.stringify(s && s.roles) + ')');
s = STD.suggest(nat('ncolumn', { category: [c('MonthName')], values: [m('Umsatz'), m('Umsatz Δ VJ')] }), env);
ok(s && s.roles.ac[0].name === 'Umsatz' && !(s.roles.ref || []).length && s.dropped.indexOf('Umsatz Δ VJ') >= 0, 'W3: „Umsatz Δ VJ“ ist keine Vorjahresreferenz');

// W4: Zeit und Konten nur bei echten Wörtern
const nt = n => ({ table: 'X', name: n, kind: 'column' });
ok(['Quartier', 'Update Status', 'Candidate', 'Datenquelle', 'Ticket Owner'].every(n => !STD.isTime(nt(n), model)), 'W4: Quartier, Update, Candidate sind keine Zeit');
ok(['Kalenderwoche', 'Monatsname', 'Quarter', 'fiscalYear', 'Geschäftsjahr'].every(n => STD.isTime(nt(n), model)), 'W4: Kalenderwoche, Monatsname, Quarter, fiscalYear, Geschäftsjahr sind Zeit');
s = STD.suggest(nat('matrix', { rows: [c('Key Account', 'Kunde')], values: [m('Umsatz')] }), env);
ok(s && s.to === 'table', 'W4: Matrix nach Key Account → Tabelle, nicht GuV (ist ' + (s && s.to) + ')');
s = STD.suggest(nat('matrix', { rows: [c('Name', 'Accounts')], values: [m('Umsatz')] }), env);
ok(s && s.to === 'table', 'W4: CRM-Tabelle Accounts → Tabelle (ist ' + (s && s.to) + ')');
s = STD.suggest(nat('matrix', { rows: [c('GuV Position', 'DimGuV')], values: [m('Ist')] }), env);
ok(s && s.to === 'pnl', 'W4: GuV-Position bleibt GuV');

// W19: kein Nullvorschlag, Vergleich aus dem Modell, explizite Rollen zuerst
ok(!STD.suggest({ kind: 'kpi', engine: 'ck', roles: { indicator: [m('Umsatz')] } }, env), 'W19: ChartKitchen-KPI ohne Vorschlag');
const modelM = { tables: model.tables.concat([{ name: '_Measures', columns: [], measures: [{ name: 'Umsatz' }, { name: 'Umsatz Plan' }, { name: 'Umsatz VJ' }, { name: 'Umsatzrendite VJ' }] }]) };
s = STD.suggest(nat('card', { indicator: [m('Umsatz')] }), { catalog: CAT, model: modelM });
ok(s && s.to === 'kpi' && s.roles.goal && s.roles.goal[0].name === 'Umsatz VJ' && s.added.join() === 'Umsatz VJ' && s.scenario === 'AC/PY', 'W19: fehlende Referenz aus dem Modell, Vorjahr zuerst (ist ' + JSON.stringify(s && { goal: s.roles.goal, added: s.added, scen: s.scenario }) + ')');
s = STD.suggest(nat('ncolumn', { category: [c('MonthName')], values: [m('Umsatzrendite')] }), { catalog: CAT, model: modelM });
ok(s && (s.roles.ref || [])[0] && s.roles.ref[0].name === 'Umsatzrendite VJ', 'W19: Vergleich passt zum Namen (Umsatzrendite VJ)');
s = STD.suggest(nat('ncolumn', { category: [c('MonthName')], values: [m('Kosten')] }), { catalog: CAT, model: modelM });
ok(s && !(s.roles.ref || []).length && !s.added.length && s.scenario === 'AC', 'W19: ohne passende Kennzahl im Modell kein Vergleich');

// W1, W7, W19: Rahmen je Ziel, Navigation über navPos, Zwischenraum
const S3 = { name: 'R', pages: [{ id: 'a', name: 'A', layout: leaf('x1', null) }, { id: 'b', name: 'B', layout: leaf('x2', null) }],
  chrome: { header: { on: true, navOn: true, title: 'R' }, navPos: 'off', filter: { on: true, side: 'right', fields: [] }, footer: { on: true } },
  spacing: { margin: 18, gutter: 0, pad: 8 }, pixel: { mode: 'lattice' }, design: { surface: 'kitchen', header: 'light', tile: 'border' } };
let fc = STD.frameFindings(S3).map(f => f.code).join();
ok(fc === 'nav,gutter', 'W1/W7: navPos off zählt als fehlende Navigation, Zwischenraum 0 ist ein Befund (ist ' + fc + ')');
ok(STD.frameFindings(S3).find(f => f.code === 'gutter').g === 0, 'W7: Befund nennt den Zwischenraum');
const S4 = JSON.parse(JSON.stringify(S3)); STD.applyFrame(S4, { only: ['nav', 'gutter'] });
ok(S4.chrome.navPos === 'header' && S4.chrome.header.navOn === true && S4.spacing.gutter === STD.GUTTER, 'W1/W7: Navigation ins Kopfband (navPos header), Zwischenraum 12 (ist ' + S4.chrome.navPos + ', ' + S4.spacing.gutter + ')');
ok(STD.frameFindings(S4).length === 0, 'W1/W7: danach keine Befunde mehr');
const S5 = JSON.parse(JSON.stringify(S3)); S5.target = 'app'; S5.spacing.gutter = 12;
fc = STD.frameFindings(S5).map(f => f.code).join();
ok(fc === 'nav,filter', 'W19: Fabric App will Burger-Menü für Navigation und Filter (ist ' + fc + ')');
STD.applyFrame(S5, { only: ['nav', 'filter'] });
ok(S5.chrome.navPos === 'burger' && S5.chrome.header.navOn === false && S5.chrome.filter.side === 'burger' && !STD.frameFindings(S5).length, 'W19: App-Rahmen setzt Burger-Menü (ist ' + S5.chrome.navPos + ', ' + S5.chrome.filter.side + ')');
const S6 = JSON.parse(JSON.stringify(S3)); S6.spacing.gutter = 12; S6.chrome.navPos = 'header';
ok(!STD.frameFindings(S6).length, 'W7: Zwischenraum 12 und Navigation im Kopfband sind Standard');

// W6/H3: Namen gerahmter Seiten eindeutig, schon gerahmte bleiben
const PG = [{ id: 'a', name: 'Übersicht' }, { id: 'b', name: 'Übersicht (Standard)' }, { id: 'c', name: 'Details' }, { id: 'd', name: 'Alt (Standard)', framedFrom: { name: 'Alt' } }];
let nm = STD.framedNames(PG, ['a', 'c', 'd']);
ok(nm.a === 'Übersicht (Standard 2)' && nm.c === 'Details (Standard)' && !('d' in nm) && !('b' in nm), 'H3: Zusatz eindeutig, gerahmte Seite bleibt (ist ' + JSON.stringify(nm) + ')');
nm = STD.framedNames(PG, ['a', 'b']);
ok(nm.a === 'Übersicht (Standard 2)' && nm.b === 'Übersicht (Standard 3)', 'H3: eingelesene „(Standard)“-Seite bekommt die nächste Nummer statt doppeltem Zusatz (ist ' + JSON.stringify(nm) + ')');
ok(new Set(Object.values(STD.framedNames(PG, ['a', 'b', 'c'])).concat(PG.filter(p => p.id === 'd').map(p => p.name))).size === 4, 'H3: keine doppelten Namen');
ok(STD.SUFFIX === ' (Standard)', 'H3: ein Zusatz „ (Standard)“, gleich in DE und EN (dwg und der Skill kennen nur diese Schreibweise)');
ok(STD.framedName('Vertrieb') === 'Vertrieb (Standard)' && STD.framedName('Vertrieb (Standard)') === 'Vertrieb (Standard 2)' && STD.framedName('X (Standard 2)') === 'X (Standard 3)', 'H3: App-Name wird hochgezählt, das Original bleibt');

// W8: Warnungen des Einlesens als gruppierte Hinweise, Deko zählt nicht
const wh = STD.warnHints([
  { code: 'VISUAL_OVERLAP', pageName: 'Übersicht', title: 'Umsatz' }, { code: 'VISUAL_OVERLAP', pageName: 'Übersicht', vtype: 'Karte' },
  { code: 'VISUAL_SKIPPED', pageName: 'Details', title: 'Logo', decor: true }, { code: 'VISUAL_SKIPPED', pageName: 'Details', title: 'Alt', hidden: true },
  { code: 'VISUAL_UNKNOWN', pageName: 'Details', vtype: 'Sankey' }, { code: 'PAGE_SIZE', text: 'x' }]);
ok(wh.map(h => h.code).join() === 'overlap,hidden,unknown' && wh[0].vars.n === 2 && /Übersicht: Umsatz/.test(wh[0].vars.list), 'W8: Hinweise gruppiert mit Seite und Titel (ist ' + JSON.stringify(wh) + ')');
ok(wh.every(h => ctx.MK_I18N.dict.de[h.key] === undefined || /\{n\}/.test(ctx.MK_I18N.dict.de[h.key])), 'W8: Schlüssel der Hinweise');

// E5/Import 2: Zuordnung nur nach Reihenfolge (TILE_ORDER) und Lese-Grenzen gruppiert, mit eigenem Text in beiden Sprachen
const wh2 = STD.warnHints([
  { code: 'TILE_ORDER', pageName: 'Start', title: 'Umsatz', vtype: 'BarChart' }, { code: 'TILE_ORDER', pageName: 'Start', title: 'Absatz' },
  { code: 'VISUALS_LIMIT', text: 'Seite „X": 1200 Visuals, übernommen werden die 1000 größten' }, { code: 'DIR_LIMIT', text: 'Ordner: mehr als 5000 Einträge' }]);
ok(wh2.map(h => h.code).join() === 'order,limit' && wh2[0].vars.n === 2 && /Start: Umsatz/.test(wh2[0].vars.list) && /1200 Visuals/.test(wh2[1].vars.list), 'E5: TILE_ORDER und Grenzen gruppiert (ist ' + JSON.stringify(wh2) + ')');

// B23: Measures, die nur im Bericht stehen (Schema extension), werden erkannt
const ext = ctx.MK_PBIR.fromDefinition({ name: 'E', pagesOrder: ['p'], pages: [{ folder: 'p', page: { name: 'p', displayName: 'P', width: 1280, height: 720 }, visuals: [{ folder: 'v', visual: { name: 'v', position: { x: 0, y: 0, width: 600, height: 400 }, visual: { visualType: 'card', query: { queryState: { Values: { projections: [{ field: { Measure: { Expression: { SourceRef: { Schema: 'extension', Entity: 'Sales' } }, Property: 'Marge Bericht' } }, queryRef: 'Sales.Marge Bericht' }] } } } } } }] }] });
const extS = { pages: ext.pages };
ok(STD.extMeasures(extS).join() === 'Marge Bericht', 'B23: Bericht-Measure erkannt (ist ' + STD.extMeasures(extS).join() + ')');

console.log(`standards-test: ${passed} ok, ${failures} Fehler`);
process.exit(failures ? 1 : 0);
