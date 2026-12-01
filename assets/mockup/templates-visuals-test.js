/* MockupKitchen · Selbsttest Template-Modus und Demo-Modelle (Node): node assets/mockup/templates-visuals-test.js
   Prüft gegen den Template-Katalog (templates-visuals-data.js), den Visual-Katalog (catalog.js) und die Demo-Modelle:
   jedes Template hat eine Kachel, Typ und Modus passen zum Visual, alle Felder binden in DE und EN, jede Pflichtrolle
   des Templates ist gebunden oder als „im Bericht ergänzen“ gekennzeichnet, der Export trägt template = templateApplied. */
'use strict';
const path = require('path');
const fs = require('fs');
const vm = require('vm');

const HERE = __dirname;
const store = {};
const ctx = {
  console,
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
  document: { documentElement: { setAttribute() {} }, querySelector: () => null, createElement: () => ({ style: {} }), head: { appendChild() {} } },
};
ctx.window = ctx;
vm.createContext(ctx);
['i18n.js', 'i18n-app.js', 'catalog.js', 'demo-models-extra.js', 'templates-visuals-data.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(HERE, f), 'utf8'), ctx, { filename: f }));
// templates-visuals.js braucht window.MK (normVisual, Dialog); für den Test reicht ein Platzhalter ohne DOM
ctx.MK = { state: {}, findNode: () => null };
vm.runInContext(fs.readFileSync(path.join(HERE, 'templates-visuals.js'), 'utf8'), ctx, { filename: 'templates-visuals.js' });

let passed = 0, failures = 0;
function ok(cond, msg) { if (cond) passed++; else { failures++; console.error('FAIL: ' + msg); } }

const CAT = ctx.MK_CATALOG, VT = ctx.MK_VTPL, DATA = ctx.MK_VTPL_DATA, I = ctx.MK_I18N;
ok(!!VT, 'MK_VTPL geladen');
ok(DATA.templates.length === 47, '47 Templates im Katalog (ist ' + DATA.templates.length + ')');
ok(VT.list.length === DATA.templates.length, 'jedes Template hat eine Kachel (' + VT.list.length + ')');
ok(/^1\.\d+\.\d+\.\d+$/.test(DATA.versions.chartkitchen) && /^1\.\d+\.\d+\.\d+$/.test(DATA.versions.pnl), 'Versionen der Visuals im Katalog');

// Demo-Modelle: drei neue, je mit Measures und DAX
['guv', 'stock', 'cash'].forEach(id => {
  const m = CAT.demoModels.find(x => x.id === id);
  ok(!!m, 'Demo-Modell ' + id + ' registriert');
  if (!m) return;
  ['de', 'en'].forEach(l => {
    const mod = m.build(l); const ms = mod.tables.reduce((a, t) => a.concat(t.measures), []);
    ok(ms.length >= 15, id + '/' + l + ': mindestens 15 Measures (' + ms.length + ')');
    ok(ms.every(x => x.expr && x.expr.trim().length > 0), id + '/' + l + ': jedes Measure mit DAX');
    ok(!/\{m\}/.test(mod.source), id + '/' + l + ': Quellname eingesetzt');
    const names = ms.map(x => x.name); ok(new Set(names).size === names.length, id + '/' + l + ': Measure-Namen eindeutig');
    // Bezüge im DAX zeigen auf Measures desselben Modells
    const refs = ms.reduce((a, x) => a.concat((x.expr.match(/(?<![\w'\]])\[[^\]]+\]/g) || []).map(r => r.slice(1, -1))), []);
    const cols = mod.tables.reduce((a, t) => a.concat(t.columns.map(c => c.name)), []);
    const bad = refs.filter(r => !names.includes(r) && !cols.includes(r));
    ok(!bad.length, id + '/' + l + ': DAX-Bezüge bekannt' + (bad.length ? ' (fehlt: ' + bad.join(', ') + ')' : ''));
  });
  ok(!!I.tl('en', 'demo.models.' + id) && I.tl('en', 'demo.models.' + id) !== I.tl('de', 'demo.models.' + id), id + ': Name DE und EN');
});

// Feld 'Tabelle.Feld' in einem Modell finden (mit Entsprechungen der anderen Sprache wie findField in app.js)
function has(model, ref) {
  const i = ref.indexOf('.'); const tb = ref.slice(0, i); const nm = ref.slice(i + 1);
  const t = model.tables.find(x => x.name === tb); if (!t) return false;
  return [nm].concat(CAT.fieldAliases(nm)).some(n => t.measures.some(x => x.name === n) || t.columns.some(x => x.name === n));
}
// Rolle des Templates → Rollen-Schlüssel der Kachel (Bezüge über das Szenario-Kürzel im Measure-Namen)
const ROLE = { category: ['category', 'rows'], actual: ['ac', 'y'], series: ['series'], xValue: ['x'], bubbleSize: ['size'], bubbleShare: ['share'],
  multiples: ['series'], rowType: ['rowType'], levels: ['rows'], ac: ['ac'], period: ['category'], fc: ['fc'], forecast: ['fc'] };
const TOKEN = { previousYear: /\bPY\b/, plan: /\bPL\b/, py: /\bPY\b/, pl: /\bPL\b/ };

VT.list.forEach(x => {
  const m = VT.map[x.id]; const def = CAT.byId[m.kind];
  ok(!!def, x.id + ': Typ ' + m.kind + ' im Katalog');
  if (!def) return;
  if (x.visual === 'chartkitchen') {
    ok(!!def.ckMode, x.id + ': ' + m.kind + ' hat einen ChartKitchen-Modus');
    const o = x.objects.chart.orientation;
    if (o) ok(o === def.ckMode, x.id + ': Modus ' + o + ' = Kachel-Modus ' + def.ckMode);
  } else {
    ok(def.customVisual && def.customVisual.name === 'pnlByDatenWG', x.id + ': Kachel ist P&L Statement');
    if (m.kind === 'pnlmega' || m.kind === 'pnlbs') ok(CAT.ckOptsFor(m.kind)[0].values.includes(x.id), x.id + ': in den Template-Werten von ' + m.kind);
  }
  ok(def.targets.includes('app'), x.id + ': Kachel-Typ ist in der Fabric App erzeugbar');
  ok(['controlling', 'guv', 'stock', 'cash'].includes(m.demo), x.id + ': Demo-Modell gesetzt');
  // Rollen der Kachel gibt es am Typ, Felder gibt es im Demo-Modell (DE und EN)
  Object.keys(m.roles).forEach(k => ok(def.roles.some(r => r.key === k) || k === 'multiples', x.id + ': Rolle ' + k + ' am Typ ' + m.kind));
  ['de', 'en'].forEach(l => {
    const mod = CAT.demoModels.find(d => d.id === m.demo).build(l);
    Object.keys(m.roles).forEach(k => m.roles[k].forEach(ref => ok(has(mod, ref), x.id + '/' + l + ': ' + ref + ' im Modell ' + m.demo)));
  });
  // Pflichtrollen des Templates
  const later = m.later || [];
  x.roles.filter(r => r[1] === 'required').forEach(([role]) => {
    if (later.includes(role)) return;
    let bound;
    if (TOKEN[role]) bound = (m.roles.ref || []).some(r => TOKEN[role].test(r));
    else bound = (ROLE[role] || []).some(k => (m.roles[k] || []).length);
    ok(bound, x.id + ': Pflichtrolle ' + role + ' gebunden oder gekennzeichnet');
  });
  // Szenario passt zu den gebundenen Bezügen
  (m.roles.ref || []).forEach(r => { const s = /\bPY\b/.test(r) ? 'PY' : /\bPL\b/.test(r) ? 'PL' : null; if (s) ok(m.scen.includes(s), x.id + ': Szenario ' + m.scen + ' nennt ' + s); });
  // Export: template = templateApplied, P&L zusätzlich flach
  const v = { kind: m.kind, engine: def.engine, vtpl: { id: x.id, kind: m.kind }, ckProps: Object.assign({}, m.ck || {}, (m.kind === 'pnlmega' || m.kind === 'pnlbs') ? { template: x.id } : {}), roles: {} };
  const ex = VT.exportOf(v);
  ok(!!ex && ex.visualTemplate.id === x.id, x.id + ': Export mit visualTemplate');
  if (ex) {
    const main = x.visual === 'pnl' ? ex.visualTemplate.objects.columns : ex.visualTemplate.objects.chart;
    if (!x.view) ok(main.template === x.id && main.templateApplied === x.id, x.id + ': template = templateApplied = ' + x.id);
    if (x.visual === 'pnl') ok(ex.flat && Object.keys(ex.flat).length >= 2, x.id + ': flache Werte für customVisualProps');
    else ok(ex.flat === null, x.id + ': ChartKitchen ohne flache Werte');
  }
});

// Template gilt nur, solange Typ und P&L-Template passen
{
  const v = { kind: 'table', engine: 'ck', vtpl: { id: 'C14', kind: 'table' }, roles: {} };
  ok(VT.activeOf(v) && VT.activeOf(v).id === 'C14', 'C14 an der Tabelle aktiv');
  ok(VT.activeOf(Object.assign({}, v, { kind: 'bars' })) === null, 'Typwechsel löst das Template');
  ok(VT.activeOf(Object.assign({}, v, { engine: 'native' })) === null, 'native Engine löst das ChartKitchen-Template');
  const p = { kind: 'pnlmega', engine: 'custom', vtpl: { id: 'T04A', kind: 'pnlmega' }, ckProps: { template: 'T02A' }, roles: {} };
  ok(VT.activeOf(p).id === 'T02A', 'P&L: die gewählte Template-Option gewinnt über die Auswahl');
  ok(VT.activeOf({ kind: 'pnlmega', engine: 'custom', roles: {} }).id === 'T01A', 'P&L ohne Auswahl: Vorgabe T01A');
}
// Seitenvorlagen registriert und versteckt
ok(CAT.templates.filter(t => t.vtpl).length === VT.list.length && CAT.templates.filter(t => t.vtpl).every(t => t.hidden), 'Templates als versteckte Seitenvorlagen registriert');
// S13 (ab 1.0): IBCS-inspired Templates sind Vorgabe; nur ein bewusstes Aus wird gemerkt
ok(VT.on === true, 'Template-Modus standardmäßig an');
VT.setOn(false); ok(store['mockupkitchen.vtpl.v1'] === '0' && VT.on === false, 'Aus wird gemerkt');
VT.setOn(true); ok(store['mockupkitchen.vtpl.v1'] === '1', 'An wird gemerkt');
// M8: keine Browser-Rückfrage mehr im Template-Modus
ok(!/\bconfirm\(/.test(fs.readFileSync(path.join(HERE, 'templates-visuals.js'), 'utf8')), 'templates-visuals.js ohne confirm()');

console.log((failures ? 'FEHLER: ' : 'OK: ') + passed + ' bestanden, ' + failures + ' fehlgeschlagen');
process.exit(failures ? 1 : 0);
