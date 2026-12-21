/* MockupKitchen · Selbsttest Fabric App einlesen (Node): node assets/mockup/rayfin-test.js
   Prüft die reinen Teile aus rayfin-import.js: DAX lesen (SUMMARIZECOLUMNS mit Filtern, ROW, SELECTCOLUMNS, Ausdrücke,
   Kommentare), Abfragen im Code, Chart-Komponenten, die fremde Test-App (Seiten, Reihenfolge, Kachelarten, Rollen,
   Hinweise, Kennzahlen mit Tabelle aus dem Modell) und die von dwg gebaute Test-App (Seiten, Lage, Arten, Slicer), dazu
   die Vorschläge des Standards-Dialogs für die fremde App. Review 12/2026: lineare Laufzeit bei bösartigen Eingaben (B17),
   Fehlercodes (W9). */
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

console.log(`rayfin-test: ${passed} ok, ${failures} Fehler`);
process.exit(failures ? 1 : 0);
