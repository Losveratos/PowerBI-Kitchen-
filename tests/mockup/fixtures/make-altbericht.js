#!/usr/bin/env node
'use strict';
/* Baut das Testprojekt „Vertrieb Altbericht“ (PBIP mit Standard-Visuals, ohne Kopfband und Raster) für den Einstieg
   „Bestehendes Projekt“ in MockupKitchen (standards.js). Erfundene Kennzahlen, keine Kundendaten.
   Aufruf: node tests/mockup/fixtures/make-altbericht.js   → tests/mockup/fixtures/altbericht/ */
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, 'altbericht');
const R = 'Vertrieb.Report', M = 'Vertrieb.SemanticModel';
fs.rmSync(OUT, { recursive: true, force: true });
const w = (rel, data) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof data === 'string' ? data : JSON.stringify(data, null, 2) + '\n'); };
const lit = v => ({ expr: { Literal: { Value: v } } });
const col = (t, p) => ({ field: { Column: { Expression: { SourceRef: { Entity: t } }, Property: p } }, queryRef: t + '.' + p, nativeQueryRef: p });
const mea = (t, p) => ({ field: { Measure: { Expression: { SourceRef: { Entity: t } }, Property: p } }, queryRef: t + '.' + p, nativeQueryRef: p });
const K = 'Kennzahlen';

function visual(name, type, x, y, wd, h, state, title) {
  const qs = {}; Object.keys(state).forEach(k => { qs[k] = { projections: state[k] }; });
  const v = { visualType: type, query: { queryState: qs } };
  if (title) v.visualContainerObjects = { title: [{ properties: { show: lit('true'), text: lit("'" + title.replace(/'/g, "''") + "'") } }] };
  return { $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/visualContainer/2.9.0/schema.json', name, position: { x, y, z: 1000, width: wd, height: h, tabOrder: 1000 }, visual: v };
}
const PAGES = [
  { name: 'p1_uebersicht', display: 'Übersicht', visuals: [
    visual('card_umsatz', 'card', 16, 16, 220, 110, { Values: [mea(K, 'Umsatz')] }, 'Umsatz'),
    visual('card_db', 'card', 248, 16, 220, 110, { Values: [mea(K, 'Deckungsbeitrag')] }, 'Deckungsbeitrag'),
    visual('card_auftr', 'card', 480, 16, 220, 110, { Values: [mea(K, 'Auftragseingang')] }, 'Auftragseingang'),
    visual('gauge_marge', 'gauge', 712, 16, 220, 110, { Y: [mea(K, 'Marge %')], TargetValue: [mea(K, 'Marge % Plan')] }, 'Marge'),
    visual('slicer_jahr', 'slicer', 1044, 16, 220, 80, { Values: [col('Datum', 'Jahr')] }, 'Jahr'),
    visual('slicer_region', 'slicer', 1044, 108, 220, 80, { Values: [col('Region', 'Region')] }, 'Region'),
    visual('col_umsatz', 'clusteredColumnChart', 16, 138, 700, 566, { Category: [col('Datum', 'Monat')], Y: [mea(K, 'Umsatz'), mea(K, 'Umsatz VJ')] }, 'Umsatz nach Monat'),
    visual('pie_region', 'pieChart', 728, 138, 300, 566, { Category: [col('Region', 'Region')], Y: [mea(K, 'Umsatz')] }, 'Umsatz nach Region'),
  ] },
  { name: 'p2_ergebnis', display: 'Ergebnis', visuals: [
    visual('mx_guv', 'pivotTable', 16, 16, 620, 688, { Rows: [col('Konto', 'Kontoebene 1'), col('Konto', 'Kontoebene 2')], Values: [mea(K, 'Ist'), mea(K, 'Vorjahr'), mea(K, 'Plan')] }, 'GuV'),
    visual('line_db', 'lineChart', 648, 16, 616, 330, { Category: [col('Datum', 'Monat')], Y: [mea(K, 'Deckungsbeitrag'), mea(K, 'Deckungsbeitrag Plan')] }, 'Deckungsbeitrag nach Monat'),
    visual('donut_kosten', 'donutChart', 648, 358, 300, 346, { Category: [col('Konto', 'Kostenart')], Y: [mea(K, 'Kosten')] }, 'Kosten nach Art'),
    visual('card_ebit', 'multiRowCard', 960, 358, 304, 346, { Values: [mea(K, 'EBIT'), mea(K, 'EBIT Plan')] }, 'EBIT'),
  ] },
  { name: 'p3_regionen', display: 'Regionen', visuals: [
    visual('bar_region', 'clusteredBarChart', 16, 16, 620, 688, { Category: [col('Region', 'Region')], Y: [mea(K, 'Umsatz'), mea(K, 'Umsatz Plan')] }, 'Umsatz je Region'),
    visual('tbl_kunden', 'tableEx', 648, 16, 616, 400, { Values: [col('Kunde', 'Kunde'), mea(K, 'Umsatz'), mea(K, 'Umsatz VJ')] }, 'Top-Kunden'),
    visual('tree_produkt', 'treemap', 648, 428, 616, 276, { Group: [col('Produkt', 'Produktlinie')], Values: [mea(K, 'Umsatz')] }, 'Umsatz nach Produktlinie'),
  ] },
];

w('Vertrieb.pbip', { $schema: 'https://developer.microsoft.com/json-schemas/fabric/pbip/pbipProperties/1.0.0/schema.json', version: '1.0', artifacts: [{ report: { path: R } }], settings: { enableAutoRecovery: true } });
w(R + '/definition.pbir', { version: '4.0', datasetReference: { byPath: { path: '../' + M } } });
w(R + '/definition/version.json', { $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/versionMetadata/1.0.0/schema.json', version: '2.0.0' });
w(R + '/definition/report.json', { $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/report/3.3.0/schema.json', themeCollection: { baseTheme: { name: 'CY24SU10', reportVersionAtImport: { visual: '2.9.0', report: '3.3.0', page: '2.3.1' }, type: 'SharedResources' } } });
w(R + '/definition/pages/pages.json', { $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/pagesMetadata/1.1.0/schema.json', pageOrder: PAGES.map(p => p.name), activePageName: PAGES[0].name });
PAGES.forEach(p => {
  w(`${R}/definition/pages/${p.name}/page.json`, { $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/page/2.1.0/schema.json', name: p.name, displayName: p.display, displayOption: 'FitToPage', height: 720, width: 1280 });
  p.visuals.forEach(v => w(`${R}/definition/pages/${p.name}/visuals/${v.name}/visual.json`, v));
});

// Semantikmodell (TMDL), nur Struktur
const table = (name, cols, meas) => `table ${/\s|ä|ö|ü/.test(name) ? "'" + name + "'" : name}\n\n` + cols.map(([c, t]) => `\tcolumn ${/\s/.test(c) ? "'" + c + "'" : c}\n\t\tdataType: ${t}\n\t\tsummarizeBy: none\n\t\tsourceColumn: ${c}\n`).join('\n') + (meas.length ? '\n' : '') + meas.map(([m, f]) => `\tmeasure ${/[\s%]/.test(m) ? "'" + m + "'" : m} = 0\n\t\tformatString: ${f}\n`).join('\n');
const TABLES = {
  Datum: [[['Datum', 'dateTime'], ['Jahr', 'int64'], ['Monat', 'string']], []],
  Region: [[['Region', 'string'], ['Land', 'string']], []],
  Kunde: [[['Kunde', 'string']], []],
  Produkt: [[['Produktlinie', 'string']], []],
  Konto: [[['Kontoebene 1', 'string'], ['Kontoebene 2', 'string'], ['Kostenart', 'string']], []],
  [K]: [[['Platzhalter', 'string']], ['Umsatz', 'Umsatz VJ', 'Umsatz Plan', 'Deckungsbeitrag', 'Deckungsbeitrag Plan', 'Auftragseingang', 'Ist', 'Vorjahr', 'Plan', 'Kosten', 'EBIT', 'EBIT Plan'].map(m => [m, '#,##0']).concat([['Marge %', '0.0%'], ['Marge % Plan', '0.0%']])],
};
w(M + '/definition.pbism', { version: '4.2', settings: {} });
w(M + '/definition/database.tmdl', 'database\n\tcompatibilityLevel: 1600\n');
w(M + '/definition/model.tmdl', 'model Model\n\tculture: de-DE\n\n' + Object.keys(TABLES).map(n => `ref table ${/\s/.test(n) ? "'" + n + "'" : n}`).join('\n') + '\n');
Object.keys(TABLES).forEach(n => w(`${M}/definition/tables/${n}.tmdl`, table(n, TABLES[n][0], TABLES[n][1])));
console.log('-> ' + path.relative(process.cwd(), OUT));
