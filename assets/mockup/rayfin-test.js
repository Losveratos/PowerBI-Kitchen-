/* MockupKitchen · Selbsttest Fabric App einlesen (Node): node assets/mockup/rayfin-test.js
   Prüft die reinen Teile aus rayfin-import.js: DAX lesen (SUMMARIZECOLUMNS mit Filtern, ROW, SELECTCOLUMNS, Ausdrücke,
   Kommentare), Abfragen im Code, Chart-Komponenten, die fremde Test-App (Seiten, Reihenfolge, Kachelarten, Rollen,
   Hinweise, Kennzahlen mit Tabelle aus dem Modell) und die von dwg gebaute Test-App (Seiten, Lage, Arten, Slicer), dazu
   die Vorschläge des Standards-Dialogs für die fremde App. Review 12/2026: lineare Laufzeit bei bösartigen Eingaben (B17),
   Fehlercodes (W9); Import 2: Abfrage und Chart über Bezeichner (E5), Rahmen der dwg-App (E5), Grenzen für Dateien, Einträge,
   Abfragen, Kacheln und Seiten, genäherte Seiten ohne Überdeckung, Übernehmen abgesichert (applyTo, importDir mit RAY_APPLY). */
'use strict';
const path = require('path');
const fs = require('fs');
const vm = require('vm');

const HERE = __dirname, REPO = path.join(HERE, '..', '..');
const FIX = path.join(REPO, 'tests', 'mockup', 'fixtures');
const ctx = {
  console,
  localStorage: { getItem: () => null, setItem() {} },
  document: { documentElement: { setAttribute() {} }, querySelector: () => null, createElement: () => ({ style: {} }), head: { appendChild() {} } },
};
ctx.window = ctx;
vm.createContext(ctx);
['i18n.js', 'i18n-app.js', 'catalog.js', 'pbir-import.js', 'standards.js', 'rayfin-import.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(HERE, f), 'utf8'), ctx, { filename: f }));

let passed = 0, failures = 0;
function ok(cond, msg) { if (cond) passed++; else { failures++; console.error('FAIL: ' + msg); } }
const R = ctx.MK_RAYFIN;
ok(!!R && !!ctx.MK_PBIR, 'MK_RAYFIN geladen');

// --- DAX
let q = R.parseQuery(`// Kommentar mit ( Klammer
EVALUATE
SUMMARIZECOLUMNS ( 'Datum'[Monat], Region[Region], TREATAS ( { "2026" }, 'Datum'[Jahr] ),
  "Umsatz", [Umsatz], "Umsatz VJ", 'Kennzahlen'[Umsatz VJ], "Quote", DIVIDE ( [A], [B] ) )`);
ok(q.found && q.groups.map(g => g.table + '.' + g.name).join() === 'Datum.Monat,Region.Region', 'SUMMARIZECOLUMNS: Gruppen ohne TREATAS (' + JSON.stringify(q.groups) + ')');
ok(q.measures.length === 3 && q.measures[0].name === 'Umsatz' && !q.measures[0].table && q.measures[1].table === 'Kennzahlen', 'Kennzahlen mit und ohne Tabelle');
ok(q.measures[2].computed && q.measures[2].name === 'Quote', 'Ausdruck in der Abfrage erkannt');
q = R.parseQuery('EVALUATE ROW ( "Umsatz", [Umsatz] )');
ok(q.found && !q.groups.length && q.measures.length === 1, 'ROW: nur Kennzahl');
q = R.parseQuery("EVALUATE SELECTCOLUMNS ( Kunde, \"Kunde\", Kunde[Kunde], \"Umsatz\", [Umsatz] )");
ok(q.found && q.groups.length === 1 && q.groups[0].name === 'Kunde' && q.measures.length === 1, 'SELECTCOLUMNS: Spalte der Tabelle als Gruppe');
ok(!R.parseQuery('EVALUATE Kunde').found, 'ganze Tabelle: nicht erkannt');
const iq = R.queriesOf('src/x.ts', 'const topKunden = `\nEVALUATE ROW("a",[a])`;\nconst b = "EVALUATE ROW(\\"b\\",[b])";');
ok(iq.length === 2 && iq[0].name === 'Top Kunden', 'Abfragen im Code mit Namen (' + iq.map(x => x.name).join() + ')');
const ch = R.chartsOf('<BarChart data={a}/><BarChart layout="vertical"/><LineChart/><Table rows={r}/><div/>');
ok(ch.map(c => c.type).join() === 'clusteredColumnChart,clusteredBarChart,lineChart,tableEx', 'Chart-Komponenten (' + ch.map(c => c.type).join() + ')');

// --- Test-Apps
function read(dir, pre, out) { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); if (e.isDirectory()) read(p, pre + e.name + '/', out); else if (/\.(tsx?|jsx?|dax)$/.test(e.name)) out[pre + e.name] = fs.readFileSync(p, 'utf8'); } return out; }
const filesOf = d => read(path.join(d, 'packages/frontend/src'), 'packages/frontend/src/', {});
const leaves = (n, o) => { o = o || []; if (!n) return o; if (n.type === 'leaf') { if (n.visual) o.push(n.visual); } else n.children.forEach(c => leaves(c.node, o)); return o; };
const roleStr = v => Object.keys(v.roles).sort().map(k => k + '=' + v.roles[k].map(f => f.table + '.' + f.name).join('|')).join(' ');

if (!fs.existsSync(path.join(FIX, 'rayfin-fremd'))) require('child_process').execFileSync(process.execPath, [path.join(FIX, 'make-rayfin.js')]);
let r = ctx.MK_RAYFIN.fromFiles({ name: 'vertrieb-fremd', files: filesOf(path.join(FIX, 'rayfin-fremd')) });
ok(r.kind === 'foreign', 'fremde App erkannt');
ok(r.res.pages.map(p => p.name).join() === 'Uebersicht,Kunden', 'Seiten in der Reihenfolge von App.tsx (' + r.res.pages.map(p => p.name).join() + ')');
let vs = r.res.pages.map(p => leaves(p.layout));
ok(vs[0].map(v => v.kind).join() === 'multirow,ncolumn,nbar', 'Übersicht: Karte, Säulen (BarChart), Balken (layout vertical) (' + vs[0].map(v => v.kind).join() + ')');
ok(roleStr(vs[0][1]) === 'category=Datum.Monat values=_Measures.Umsatz|_Measures.Umsatz VJ', 'Säulen: Monat und zwei Kennzahlen (' + roleStr(vs[0][1]) + ')');
ok(vs[1].length === 1 && vs[1][0].kind === 'table' && (vs[1][0].roles.rows || []).length === 2, 'Kunden: Tabelle mit zwei Zeilenfeldern aus der Abfrage im Code');
ok(r.hints[0].code === 'approx' && /2 Seite/.test(r.hints[0].text), 'Hinweis „genähert“ zuerst');
ok(r.hints.some(h => h.code === 'calc' && /Marge/.test(h.text)), 'Hinweis: Ausdruck in der Abfrage');
const calcTs = r.hints.filter(h => h.code === 'calcTs');
ok(calcTs.length === 1 && /Kunden\.tsx/.test(calcTs[0].text), 'Hinweis: rechnet im Code, nur Kunden (Pfade in Importen zählen nicht)');
ok(Object.values(r.meta).some(m => m.approx && /umsatz-monat\.dax$/.test(m.file)), 'Herkunft je Kachel (Quelldatei)');
// mit Modell: Tabelle der Kennzahl aus dem Modell
const model = { tables: [{ name: 'Kennzahlen', columns: [], measures: [{ name: 'Umsatz' }, { name: 'Umsatz VJ' }] }] };
r = ctx.MK_RAYFIN.fromFiles({ name: 'vertrieb-fremd', files: filesOf(path.join(FIX, 'rayfin-fremd')) }, { model });
vs = r.res.pages.map(p => leaves(p.layout));
ok(roleStr(vs[0][1]) === 'category=Datum.Monat values=Kennzahlen.Umsatz|Kennzahlen.Umsatz VJ', 'mit Modell: Kennzahlen in ihrer Tabelle (' + roleStr(vs[0][1]) + ')');
// Standards-Dialog: Vorschläge für die genäherten Kacheln
const S = { name: 'x', pages: r.res.pages, chrome: r.res.chrome || {}, design: {}, model: { tables: [] } };
const chk = ctx.MK_STD.check(S, { catalog: ctx.MK_CATALOG, model: S.model });
const sug = {}; chk.pages.forEach(p => p.items.forEach(i => { if (i.sug) sug[i.sug.from + '>' + i.sug.to] = 1; }));
ok(sug['multirow>kpi'] && sug['ncolumn>columns'] && sug['nbar>bars'] && sug['table>table'], 'Vorschläge: KPI, Säulen, Balken, Tabelle (' + Object.keys(sug).join() + ')');

r = ctx.MK_RAYFIN.fromFiles({ name: 'vertrieb-dwg', files: filesOf(path.join(FIX, 'rayfin-dwg')) });
ok(r.kind === 'dwg' && r.hints[0].code === 'dwg', 'dwg-App erkannt');
ok(r.name === 'Vertrieb dwg', 'dwg-App: Name aus der App-Spec (' + r.name + ')');
ok(r.res.pages.map(p => p.name).join() === 'Übersicht,Regionen', 'dwg-App: Seiten (' + r.res.pages.map(p => p.name).join() + ')');
vs = r.res.pages.map(p => leaves(p.layout));
ok(vs[0].map(v => v.kind + ':' + v.engine).join() === 'kpi:ck,columns:ck,table:native' && vs[1][0].kind === 'bars', 'dwg-App: KPI, Säulen, Tabelle, Balken (' + vs[0].map(v => v.kind + ':' + v.engine).join() + ')');
ok(roleStr(vs[0][0]) === 'category=Datum.Jahr goal=Kennzahlen.Umsatz VJ indicator=Kennzahlen.Umsatz', 'ChartKitchen-Karten: Indikator und Ziel (' + roleStr(vs[0][0]) + ')');
ok(roleStr(vs[0][1]) === 'ac=Kennzahlen.Umsatz category=Datum.Monat ref=Kennzahlen.Umsatz VJ', 'Säulen: Ist, Bezug, Kategorie');
ok(!r.res.warnings.some(w => w.code === 'FIELDS_UNMAPPED'), 'dwg-App: keine Bindung verloren');
ok(r.slicers.length === 1 && r.slicers[0].table === 'Region' && r.slicers[0].name === 'Region', 'dwg-App: Slicer Region');
ok(vs[0].every(v => v.title), 'dwg-App: Titel übernommen');

// --- B17: keine katastrophale Rückverfolgung bei langen, bösartigen Eingaben (je unter 1 s bei 200 000 Zeichen)
{
  const F = 'packages/frontend/src/', N = 2e5;
  const fast = (label, fn) => { const t0 = Date.now(); let err = null; try { fn(); } catch (e) { err = e; } const ms = Date.now() - t0; ok(!err && ms < 1000, 'B17: ' + label + ' in ' + ms + ' ms' + (err ? ' (' + err.message + ')' : '')); };
  const app = body => ({ name: 'T', files: { [F + 'q/k.dax']: 'EVALUATE ROW("a",[a])', [F + 'pages/A.tsx']: "import k from '../q/k.dax?raw';\n" + body } });
  fast('Import mit vielen Leerzeichen', () => R.fromFiles(app('import a' + ' '.repeat(N) + 'b\n')));
  fast('viele „import“', () => R.fromFiles(app('import '.repeat(N / 7))));
  fast('offene Blockkommentare', () => R.fromFiles(app('/* '.repeat(N / 3))));
  fast('viele offene Tags', () => R.chartsOf('<A '.repeat(N / 3)));
  fast('offenes Template-Literal', () => R.queriesOf('x.ts', '`' + 'EVALUATE '.repeat(N / 9)));
  fast('Anführungszeichen mit Escapes', () => R.queriesOf('x.ts', '"' + 'EVALUATE \\"'.repeat(N / 11)));
  fast('maskierte Backticks', () => R.queriesOf('x.ts', '\\`'.repeat(N / 2)));
  fast('Spaltenbezug mit Leerzeichen', () => R.parseQuery('EVALUATE SUMMARIZECOLUMNS(a' + ' '.repeat(N) + 'b, "x", [x])'));
  ok(R.queriesOf('x.ts', 'const q = `\nEVALUATE ROW("a",[a])`;').length === 1, 'B17: Abfrage im Template-Literal wird weiter gefunden');
}
// --- W9: Fehler mit Code (Alltagssprache im Einstieg über MK_STD.errText)
{
  let e1 = null; try { R.fromFiles({ name: 'leer', files: {} }); } catch (e) { e1 = e; }
  ok(e1 && /^RAY_/.test(e1.code || ''), 'W9: leerer Ordner liefert einen Fehlercode (' + (e1 && e1.code) + ')');
}

// --- E5: Abfrage und Chart über Bezeichner verbinden (Variablen, Hooks, Query-Keys, Props), Reihenfolge nur zuletzt und mit Warnung
{
  const F = 'packages/frontend/src/';
  const MONAT = "EVALUATE SUMMARIZECOLUMNS ( 'Datum'[Monat], \"Umsatz\", [Umsatz] )", REGION = "EVALUATE SUMMARIZECOLUMNS ( 'Region'[Region], \"Umsatz\", [Umsatz] )";
  const run = files => R.fromFiles({ name: 'T', files: Object.fromEntries(Object.entries(files).map(([k, v]) => [F + k, v])) });
  const tiles = r => { const o = {}; r.res.pages.forEach(p => leaves(p.layout).forEach(v => { o[v.title] = p.name + ':' + v.kind; })); return o; };
  const orderW = r => r.res.warnings.filter(w => w.code === 'TILE_ORDER');
  const show = r => JSON.stringify(tiles(r)) + ' W' + orderW(r).length;
  // Repro B/rayorder.js: Importe kpis, monat, region; Charts Linie, Balken, Karte (andere Reihenfolge)
  let r = run({
    'queries/kpis.dax': 'EVALUATE ROW ( "Umsatz", [Umsatz] )', 'queries/monat.dax': MONAT, 'queries/region.dax': REGION,
    'pages/Uebersicht.tsx': `import kpis from '../queries/kpis.dax?raw';
import monat from '../queries/monat.dax?raw';
import region from '../queries/region.dax?raw';
export default function U() { const k = q(kpis), m = q(monat), r = q(region);
  return (<main>
    <LineChart data={m}><Line dataKey="Umsatz" /></LineChart>
    <BarChart data={r} layout="vertical"><Bar dataKey="Umsatz" /></BarChart>
    <KpiCard value={k[0].Umsatz} />
  </main>); }` });
  let tl = tiles(r);
  ok(tl.Kpis === 'Uebersicht:card' && tl.Monat === 'Uebersicht:nline' && tl.Region === 'Uebersicht:nbar' && !orderW(r).length, 'E5: Variablen aus mehreren Deklarationen in einer Zeile (' + show(r) + ')');
  // Hooks in eigener Datei, umbenannt importiert, Aufruf in anderer Reihenfolge als die Charts
  r = run({
    'hooks/use-semantic-model-query.ts': 'export function useSemanticModelQuery(_c: string, _q: string) { return { data: [] as any[] }; }\n',
    'hooks/useVertrieb.ts': `import { useSemanticModelQuery } from './use-semantic-model-query';
export function useUmsatzMonat() {
  return useSemanticModelQuery('vertrieb', \`${MONAT}\`).data;
}
export const useUmsatzRegion = () => useSemanticModelQuery('vertrieb', \`${REGION}\`).data;
`,
    'pages/Trend.tsx': `import { useUmsatzMonat, useUmsatzRegion as useRegion } from '../hooks/useVertrieb';
export default function Trend() {
  const regionen = useRegion();
  const verlauf = useUmsatzMonat();
  return (<div>
    <LineChart data={verlauf}><Line dataKey="Umsatz" /></LineChart>
    <BarChart data={regionen} layout="vertical" />
  </div>);
}` });
  tl = tiles(r); const tv = Object.values(tl).sort().join();
  ok(tv === 'Trend:nbar,Trend:nline' && !orderW(r).length, 'E5: Hook-Namen über Dateigrenzen (' + show(r) + ')');
  // Query-Keys: .dax-Dateien über ihren Namen geladen (nicht importiert)
  r = run({
    'queries/umsatz-monat.dax': MONAT, 'queries/umsatz-region.dax': REGION,
    'lib/dax.ts': 'export function useDax(name: string) { return { data: [] as any[] }; }\n',
    'pages/Keys.tsx': `import { useDax } from '../lib/dax';
export default function Keys() {
  const { data: region } = useDax('umsatz-region');
  const { data: monat } = useDax('umsatzMonat');
  return <><AreaChart data={monat} /><Treemap data={region} /></>;
}` });
  tl = tiles(r);
  ok(tl['Umsatz monat'] === 'Keys:area' && tl['Umsatz region'] === 'Keys:treemap' && !orderW(r).length, 'E5: Query-Keys (' + show(r) + ')');
  // Props: Abfrage über eigene Komponenten (in der Datei und importiert) an das Chart
  r = run({
    'queries/monat.dax': MONAT, 'queries/region.dax': REGION,
    'components/MonatChart.tsx': 'export function MonatChart(p: { rows: any[] }) { return <LineChart data={p.rows}><Line dataKey="Umsatz" /></LineChart>; }\n',
    'pages/Comp.tsx': `import monat from '../queries/monat.dax?raw';
import region from '../queries/region.dax?raw';
import { MonatChart } from '../components/MonatChart';
function RegionChart({ rows }: { rows: any[] }) { return <BarChart data={rows} layout="vertical" />; }
export default function Comp() {
  const r = useSemanticModelQuery('v', region).data;
  const m = useSemanticModelQuery('v', monat).data;
  return <main><MonatChart rows={m} /><RegionChart rows={r} /></main>;
}` });
  tl = tiles(r);
  ok(tl.Monat === 'Comp:nline' && tl.Region === 'Comp:nbar' && !orderW(r).length, 'E5: Props an eigene Chart-Komponenten (' + show(r) + ')');
  // Abfragen als Objekt in queries/index.ts, Zugriff über Eigenschaften
  r = run({
    'queries/index.ts': `export const Q = {\n  monat: \`${MONAT}\`,\n  region: \`${REGION}\`,\n};\n`,
    'pages/Obj.tsx': `import { Q } from '../queries';
export default function Obj() {
  const a = run(Q.region); const b = run(Q.monat);
  return <><LineChart data={b} /><PieChart data={a} /></>;
}` });
  tl = tiles(r);
  ok(tl.Monat === 'Obj:nline' && tl.Region === 'Obj:pie' && !orderW(r).length, 'E5: Abfragen als Objekt, Zugriff über Eigenschaften (' + show(r) + ')');
  // Kein gemeinsamer Name: Reihenfolge als letzter Ausweg, mit Warnung (Format wie MK_PBIR-Warnungen) und Hinweis im Dialog
  r = run({
    'queries/monat.dax': MONAT, 'queries/region.dax': REGION,
    'pages/Blind.tsx': `import a from '../queries/monat.dax?raw';
import b from '../queries/region.dax?raw';
export default function Blind() {
  const all = useQueries([a, b]);
  return <><LineChart data={all[0]} /><BarChart data={all[1]} layout="vertical" /></>;
}` });
  const ow = orderW(r); tl = tiles(r);
  ok(tl.Monat === 'Blind:nline' && tl.Region === 'Blind:nbar', 'E5: ohne Namen nach der Reihenfolge (' + show(r) + ')');
  ok(ow.length === 2 && ow.every(w => w.pageName === 'Blind' && w.title && w.vtype && w.page && w.visual && /Reihenfolge/.test(w.text)), 'E5: Warnung TILE_ORDER je geratener Kachel (' + JSON.stringify(ow[0] || null) + ')');
  ok(r.hints.some(h => h.code === 'order' && (h.text || h.key) && /Monat|Region/.test(h.text || JSON.stringify(h.vars || {}))), 'E5: Hinweis im Dialog (' + JSON.stringify(r.hints.filter(h => h.code === 'order')) + ')');
  // Test-App „Vertrieb fremd“: alles über Namen, keine Warnung
  r = ctx.MK_RAYFIN.fromFiles({ name: 'vertrieb-fremd', files: filesOf(path.join(FIX, 'rayfin-fremd')) });
  ok(!orderW(r).length, 'E5: Test-App ohne geratene Kachel (' + orderW(r).map(w => w.title).join() + ')');
}

// --- E5: dwg-App mit dem Rahmen der App (Kopf, Filterleiste links, Fuß) wie dwg mockup export --app, Rechtecke exakt
{
  const r = ctx.MK_RAYFIN.fromFiles({ name: 'vertrieb-dwg', files: filesOf(path.join(FIX, 'rayfin-dwg')) });
  const c = r.res.chrome;
  ok(c.header.on && c.header.h === 64 && c.header.title === 'Vertrieb dwg' && c.navPos === 'header', 'E5 dwg: Kopfband 64 mit App-Name, Navigation im Kopf (' + JSON.stringify(c.header) + ' ' + c.navPos + ')');
  ok(c.filter.on && c.filter.side === 'left' && c.filter.w === 200, 'E5 dwg: Filterleiste links 200 (' + JSON.stringify(c.filter) + ')');
  ok(c.footer.on && c.footer.h === 24, 'E5 dwg: Fußleiste 24 (' + JSON.stringify(c.footer) + ')');
  const want = {}; ['ubersicht', 'regionen'].forEach(f => { const t = fs.readFileSync(path.join(FIX, 'rayfin-dwg/packages/frontend/src/dwg/pages', f + '.ts'), 'utf8'); const p = JSON.parse(t.slice(t.indexOf('=') + 1).trim().replace(/;\s*$/, '')); p.tiles.forEach(x => { want[x.title] = x.rect.join(','); }); });
  const got = {}; r.res.pages.forEach(p => ctx.MK_PBIR._gridRects(p.layout, r.res.stats.content, r.res.stats.gutter, []).forEach(l => { if (l.node.visual) got[l.node.visual.title] = [l.rect.x, l.rect.y, l.rect.w, l.rect.h].join(','); }));
  ok(Object.keys(want).length === 4 && Object.keys(want).every(k => got[k] === want[k]), 'E5 dwg: Kacheln exakt wie in der App (' + JSON.stringify(got) + ')');
  ok(JSON.stringify(r.res.stats.content) === JSON.stringify({ x: 336, y: 132, w: 1548, h: 876 }), 'E5 dwg: Inhaltsbereich innerhalb des Rahmens (' + JSON.stringify(r.res.stats.content) + ')');
  // Übernehmen: Filterleiste bleibt links, Slicer darin
  const S = { spacing: {}, chrome: { header: {}, nav: {}, filter: { fields: [] }, footer: {} }, pages: [], design: null };
  const MK = { state: S, setPages(pages) { S.pages = pages; return true; } };
  ok(R.applyTo(MK, r) && S.chrome.filter.on && S.chrome.filter.side === 'left' && S.chrome.filter.fields.map(f => f.name).join() === 'Region' && S.chrome.header.on, 'E5 dwg: Übernehmen mit Filterleiste links und Slicer (' + JSON.stringify(S.chrome.filter) + ')');
}

// --- Grenzen statt hängen (Review 12/2026, Import 2 Punkt 4) und lückenlose genäherte Seiten
{
  const F = 'packages/frontend/src/';
  const run = files => R.fromFiles({ name: 'T', files: Object.fromEntries(Object.entries(files).map(([k, v]) => [F + k, v])) });
  const APP = "import P from './pages/P';\nexport default function App() { return <P />; }";
  const Q = i => `EVALUATE SUMMARIZECOLUMNS ( 'T'[C${i}], "M", [M${i}] )`;
  const pageWith = (cards, charts) => { let s = 'export default function P() {\n';
    for (let i = 0; i < cards; i++) s += `  const k${i} = useSemanticModelQuery('m', \`EVALUATE ROW ( "M${i}", [M${i}] )\`).data;\n`;
    for (let i = 0; i < charts; i++) s += `  const q${i} = useSemanticModelQuery('m', \`${Q(i)}\`).data;\n`;
    s += '  return <main>'; for (let i = 0; i < cards; i++) s += `<KpiCard value={k${i}} />`; for (let i = 0; i < charts; i++) s += `<BarChart data={q${i}} />`; return s + '</main>;\n}\n'; };
  const count = r => r.res.pages.map(p => leaves(p.layout).length);
  const bad = r => r.res.warnings.filter(w => /^VISUAL_(OVERLAP|OUTSIDE|SKIPPED)$/.test(w.code)).length;
  // viele Charts auf einer Seite: keine überdeckt, keine außerhalb, keine weggelassen
  let r = run({ 'App.tsx': APP, 'pages/P.tsx': pageWith(7, 20) });
  ok(count(r)[0] === 27 && !bad(r), 'genähert: 7 Karten und 20 Charts, alle in der Seite ohne Überdeckung (' + count(r) + ', ' + bad(r) + ' Warnungen)');
  r = run({ 'App.tsx': APP, 'pages/P.tsx': pageWith(1, 2) });
  const rects = []; ctx.MK_PBIR._gridRects(r.res.pages[0].layout, r.res.stats.content, r.res.stats.gutter, []).forEach(l => { if (l.node.visual) rects.push([l.rect.x, l.rect.y, l.rect.w, l.rect.h].join(',')); });
  ok(rects.sort().join(' ') === '16,152,616,552 16,16,1248,120 648,152,616,552', 'genähert: Karte oben, zwei Charts darunter wie bisher (' + rects.join(' ') + ')');
  // 2000 Abfragen im Code einer Seite: Grenzen mit Hinweis, schnell
  let t0 = Date.now(); r = run({ 'App.tsx': APP, 'pages/P.tsx': pageWith(0, 2000) }); let ms = Date.now() - t0;
  ok(r.hints.some(h => h.code === 'manyQ') && r.hints.some(h => h.code === 'manyT') && count(r).every(n => n <= 40) && !bad(r) && ms < 5000, '2000 Abfragen: Grenzen 600/40 mit Hinweis (' + r.hints.map(h => h.code) + ', ' + count(r) + ', ' + ms + ' ms)');
  // 1000 Seiten, importiert von einer großen App.tsx: Grenze 200 mit Hinweis, Reihenfolge wie im Code, schnell
  const files = {}; let app = '';
  for (let i = 0; i < 1000; i++) { files[`pages/P${i}.tsx`] = `const q = \`${Q(i)}\`;\nexport default function P${i}() { return <BarChart data={q} />; }`; app += `import P${i} from './pages/P${i}';\n`; }
  files['App.tsx'] = app + '// ' + 'x'.repeat(5e5) + '\nexport default function App() { return <>' + Array.from({ length: 1000 }, (_, i) => `<P${i} />`).join('') + '</>; }';
  t0 = Date.now(); r = run(files); ms = Date.now() - t0;
  ok(r.res.pages.length === 200 && r.res.pages[1].name === 'P1' && r.hints.some(h => h.code === 'manyP') && ms < 5000, 'fremde App mit 1000 Seiten: 200 mit Hinweis, schnell (' + r.res.pages.length + ', ' + ms + ' ms)');
  // dwg-App mit 2000 Seiten: Grenze 200 mit Hinweis
  const PAGE = (n, b) => 'export const page: DwgPageSpec = ' + JSON.stringify({ name: n, width: 1280, height: 720, tiles: [{ id: 'k', visual: 'chartkitchen', rect: [16, 16, 400, 200], title: 'K', bindings: b || { category: "'Datum'[Jahr]", actual: "'Kennzahlen'[Umsatz]" } }] }) + ';';
  const dw = {}; let imp = ''; const refs = [];
  for (let i = 0; i < 2000; i++) { dw[`dwg/pages/a${i}.ts`] = PAGE('A' + i); imp += `import { page as p${i} } from '../pages/a${i}';\n`; refs.push('p' + i); }
  dw['dwg/apps/x.ts'] = imp + 'export const app: DwgAppSpec = {"name": "X", "chrome": {}, "pages": [' + refs.join(', ') + ']};';
  t0 = Date.now(); r = run(dw); ms = Date.now() - t0;
  ok(r.kind === 'dwg' && r.res.pages.length === 200 && r.hints.some(h => h.code === 'manyP') && ms < 5000, 'dwg-App mit 2000 Seiten: 200 mit Hinweis (' + r.res.pages.length + ', ' + ms + ' ms)');
  // dwg-Bindungen mit Schlüsseln wie __proto__ oder constructor: kein Absturz, nichts verschmutzt
  let e2 = null; r = null;
  try { r = run({ 'dwg/apps/x.ts': "import { page as p0 } from '../pages/a';\nexport const app: DwgAppSpec = {\"name\": \"X\", \"chrome\": {}, \"pages\": [p0]};", 'dwg/pages/a.ts': PAGE('A', { constructor: "'K'[A]", toString: "'K'[B]", hasOwnProperty: 5, actual: "'Kennzahlen'[Umsatz]" }).replace('"bindings":{', '"bindings":{"__proto__":{"x":1},') }); } catch (e) { e2 = e; }
  ok(!e2 && r && r.res.pages.length === 1 && ({}).x === undefined && Object.prototype.x === undefined, 'dwg-Bindungen __proto__/constructor: kein Absturz (' + (e2 ? e2.message : 'ok') + ')');
}

// --- Übernehmen abgesichert (Review 12/2026, Import 2 Punkt 3): Setter MK.state, setPages, reset, commit
const clone = x => JSON.parse(JSON.stringify(x));
const draft = () => ({ name: 'Entwurf', spacing: { margin: 3, gutter: 2, pad: 1 }, canvas: { w: 1280, h: 720 }, model: { tables: [{ name: 'Alt', measures: [], columns: [] }] },
  chrome: { header: { on: false, h: 56 }, nav: { on: false }, filter: { on: false, fields: [] }, footer: { on: false } }, fieldMeta: {},
  pages: [{ id: 'alt', name: 'Alt', layout: { type: 'leaf', visual: null } }], cur: 'alt', design: null });
function appMK(o) {
  o = o || {}; let S = draft();
  const mk = { lang: 'de', toasts: [], toast(m) { this.toasts.push(m); }, markClean() {},
    reset(x) { if (o.reset) o.reset(); S = Object.assign(draft(), { name: '', pages: [{ id: 'neu', name: 'Neu', layout: { type: 'leaf', visual: null } }], cur: 'neu', model: x && x.clearModel ? { tables: [] } : S.model }); },
    commit() { if (o.commit) o.commit(); },
    setPages(pages) { if (o.setPages) o.setPages(); S.pages = clone(pages); S.cur = S.pages[0].id; return true; },
    async ingestTmdlFiles() { return { tables: [{ name: 'Neu', measures: [], columns: [] }] }; } };
  Object.defineProperty(mk, 'state', { get: () => S, set: v => { if (o.reject && o.reject(v)) throw new Error('Zustand unbrauchbar'); S = v; } });
  return mk;
}
{
  const rd = R.fromFiles({ name: 'vertrieb-dwg', files: filesOf(path.join(FIX, 'rayfin-dwg')) });
  const mk = appMK({ setPages: () => { throw new Error('setPages kaputt'); } }); const before = JSON.stringify(mk.state);
  let v, e3 = null; try { v = R.applyTo(mk, rd); } catch (e) { e3 = e; }
  ok(!e3 && v === false && JSON.stringify(mk.state) === before && mk.toasts.length === 1 && /^Lesen fehlgeschlagen: setPages kaputt/.test(mk.toasts[0]), 'applyTo: setPages wirft, Stand davor, Hinweis, false (' + (e3 ? e3.message : v) + ' ' + JSON.stringify(mk.toasts) + ')');
}
// Ordner-Handles über das echte Dateisystem bzw. nachgebaut (sehr große Ordner)
const notFound = n => Object.assign(new Error(n + ' nicht gefunden'), { name: 'NotFoundError' });
function fsHandle(p) {
  const name = path.basename(p);
  if (fs.statSync(p).isDirectory()) {
    const kid = (n, dirWanted) => { const q = path.join(p, n); if (!fs.existsSync(q) || fs.statSync(q).isDirectory() !== dirWanted) throw notFound(n); return fsHandle(q); };
    return { kind: 'directory', name, async getDirectoryHandle(n) { return kid(n, true); }, async getFileHandle(n) { return kid(n, false); },
      async *entries() { for (const n of fs.readdirSync(p).sort()) yield [n, fsHandle(path.join(p, n))]; } };
  }
  return { kind: 'file', name, async getFile() { const b = fs.readFileSync(p); return { name, size: b.length, async text() { return b.toString('utf8'); } }; } };
}
const vstat = { entries: 0, text: 0 };
function vfile(name, txt, size) { return { kind: 'file', name, async getFile() { return { name, size: size != null ? size : txt.length, async text() { vstat.text++; return txt; } }; } }; }
function vdir(name, kids) {
  const list = () => (typeof kids === 'function' ? kids() : kids);
  const find = (n, k) => { for (const h of list()) if (h.name === n) { if (h.kind !== k) break; return h; } throw notFound(n); };
  return { kind: 'directory', name, async getDirectoryHandle(n) { return find(n, 'directory'); }, async getFileHandle(n) { return find(n, 'file'); },
    async *entries() { for (const h of list()) { vstat.entries++; yield [h.name, h]; } } };
}
const appDir = src => vdir('app', [vdir('packages', [vdir('frontend', [vdir('src', src)])])]);

(async () => {
  // collect: Ordner mit sehr vielen Einträgen und sehr viele große Dateien: aufhören mit Hinweis statt alles zu lesen
  vstat.entries = 0;
  let c = await R.collect(appDir([vfile('App.tsx', 'export default function App() { return null; }'), vdir('assets', () => { const out = []; for (let i = 0; i < 100000; i++) out.push(vfile('bild' + i + '.png', '')); return out; })]));
  ok(c.truncated && c.limit === 'entries' && vstat.entries < 60000, 'collect: 100 000 Einträge, Grenze mit Kennung entries (' + c.limit + ', ' + vstat.entries + ' angesehen)');
  vstat.text = 0; const big = 'x'.repeat(1.4e6);
  c = await R.collect(appDir(() => { const out = []; for (let i = 0; i < 40; i++) out.push(vfile('teil' + i + '.ts', big)); return out; }));
  ok(c.truncated && c.limit === 'bytes' && c.read < 40 && c.bytes <= 24e6, 'collect: 40 Dateien je 1,4 MB, Grenze nach Größe (' + c.limit + ', ' + c.read + ' Dateien, ' + Math.round(c.bytes / 1e6) + ' MB)');
  const hb = R.fromFiles(Object.assign(c, { files: { 'packages/frontend/src/pages/P.tsx': 'const q = `EVALUATE ROW ( "Umsatz", [Umsatz] )`;\nexport default function P() { return <KpiCard data={q} />; }' } }));
  ok(hb.hints.some(h => h.code === 'many' && /MB/.test(h.text)), 'Hinweis „sehr große App“ mit Größe (' + JSON.stringify(hb.hints.filter(h => h.code === 'many')) + ')');

  // importDir: scheitert das Übernehmen, bleibt der Entwurf, wie er war, und es kommt RAY_APPLY
  const dirH = fsHandle(path.join(FIX, 'rayfin-dwg'));
  // Im Node-Test fehlt der Teil von standards.js mit Oberfläche (tmdlOf): Modell im Ordner hier nachgestellt
  const tryImport = async o => { const mk = appMK(o); ctx.MK = mk; const before = JSON.stringify(mk.state); let res = null, err = null;
    const had = ctx.MK_STD.tmdlOf; ctx.MK_STD.tmdlOf = async () => ({ files: [{ name: 'Kennzahlen.tmdl' }], name: 'Vertrieb' });
    try { res = await R.importDir(dirH, { open: false }); } catch (e) { err = e; } finally { delete ctx.MK; if (had) ctx.MK_STD.tmdlOf = had; else delete ctx.MK_STD.tmdlOf; }
    return { mk, before, res, err, same: JSON.stringify(mk.state) === before }; };
  let x = await tryImport({ setPages: () => { throw new Error('setPages kaputt'); } });
  ok(x.err && x.err.code === 'RAY_APPLY' && /Entwurf bleibt/.test(x.err.message) && /setPages kaputt/.test(x.err.message) && x.same, 'importDir: setPages wirft, RAY_APPLY und Entwurf wie vorher (' + (x.err ? x.err.code + ' ' + x.err.message : 'kein Fehler') + ', gleich ' + x.same + ')');
  x = await tryImport({ commit: () => { throw new Error('commit kaputt'); } });
  ok(x.err && x.err.code === 'RAY_APPLY' && x.same && (x.mk.state.model.tables[0] || {}).name === 'Alt', 'importDir: commit wirft, Entwurf samt Modell wie vorher (' + (x.err ? x.err.code : 'kein Fehler') + ', gleich ' + x.same + ')');
  x = await tryImport({ reject: v => v.name === 'Kaputt' || (v.pages || []).length > 1, reset: () => {} });
  ok(!x.err && x.res && x.res.pages === 2, 'importDir: Erfolg ohne Umweg über den Setter (' + (x.err ? x.err.message : JSON.stringify(x.res && x.res.pages)) + ')');
  x = await tryImport({ reset: () => { throw new Error('reset kaputt'); } });
  ok(x.err && x.err.code === 'RAY_APPLY' && x.same, 'importDir: reset wirft, RAY_APPLY, Entwurf wie vorher (' + (x.err ? x.err.code : 'kein Fehler') + ')');
  x = await tryImport({});
  ok(!x.err && x.res.pages === 2 && x.res.kind === 'dwg' && x.mk.state.name === 'Vertrieb dwg' && x.res.model && (x.mk.state.model.tables[0] || {}).name === 'Neu' && Array.isArray(x.res.warnings), 'importDir: Erfolg mit Modell, Name und Warnungen (' + (x.err ? x.err.message : JSON.stringify(x.res)) + ')');

  console.log(`rayfin-test: ${passed} ok, ${failures} Fehler`);
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error('FAIL: Ausnahme ' + (e && e.stack || e)); process.exit(1); });
