#!/usr/bin/env node
'use strict';
/* Deneb-Kacheln ohne Browser (rund 20 s): alle 42 Kachelarten mit Feldern des Nutzers.
   Die Spezifikation aus dem Export (MK_DENEB.specOf) muss mit den umbenannten Feldern genau dasselbe Bild zeichnen wie die
   Vorlage der Bibliothek mit ihren eigenen Feldnamen. Dazu die Anpassungen (Forecast-Kennzeichen, Zeilentyp, Bestand und Fluss),
   unvollständige Kacheln, Feldnamen mit Sonderzeichen und das Weglassen aller freiwilligen Rollen.

   node tests/mockup/deneb-node.test.js [--quiet] [--part 1|2]   (ohne --part alles; die Teile laufen unabhängig voneinander) */
const path = require('path');
const Module = require('module');
const { REPO, suite } = require('./lib/env');
const S = suite('deneb-node');
const at = p => path.join(REPO, p);

const vega = require(at('assets/js/vendor/vega-6.4.0.min.js'));
const load0 = Module._load; Module._load = function (r, ...a) { return r === 'vega' ? vega : load0.call(this, r, ...a); };
const vl = require(at('assets/js/vendor/vega-lite-6.4.3.min.js'));
globalThis.vega = Object.assign({}, vega); require(at('assets/js/vendor/vega-interpreter-2.3.6.js'));
const interp = globalThis.vega.expressionInterpreter;
const CKD = require(at('deneb-bibliothek/src/alle.js'));
const DN = require(at('assets/mockup/deneb.js'));

const quiet = { level() { return this; }, error(...a) { throw new Error(a.join(' ')); }, warn() { return this; }, info() { return this; }, debug() { return this; } };
async function draw(spec, config, rows) {
  const s = Object.assign({}, spec, { data: { name: 'dataset', values: rows }, config: Object.assign({}, config, { aria: false }) });
  const view = new vega.View(vega.parse(vl.compile(s, { logger: quiet }).spec, null, { ast: true }), { expr: interp, renderer: 'none' });
  await view.signal('width', 640).signal('height', 360).runAsync(); const svg = await view.toSVG(); view.finalize();
  return svg.replace(/(clip|gradient)_?\d+/g, '$1');
}
const F = (name, kind) => ({ table: 'Fakt', name, kind: kind || 'measure' });
// Rolle der Kachel je Feld der Bibliothek, dazu Nutzername: Spalten mit Leerzeichen, Kennzahlen mit Kürzel
const NAMES = { ref: 'Umsatz Bezug', ref2: 'Umsatz Zweitbezug', ac: 'Umsatz AC', fc: 'Umsatz FC' };
const COLS = ['k', 's', 'g', 'b', 'id', 'f', 'eltern', 'op', 'einheit', 'von', 'bis', 'z'];
function tile(kind, skip) {
  const p = DN.MAP[kind], v = { kind, engine: 'deneb', title: '', sub: '', roles: {}, analysis: {} }, by = {}; const refs = [];
  p.slots.forEach(s => {
    if (s.slot === 'TYPE' || (skip && skip.includes(s.slot))) return;
    const f = F(NAMES[s.slot] || 'Feld ' + s.slot, COLS.includes(s.slot) ? 'column' : 'measure'); by[s.slot] = f;
    if (s.from === 'REF' || s.from === 'REF2') refs.push(f);
    else if (s.from === 'FC') (v.roles.fc = v.roles.fc || []).push(f);
    else if (s.from === 'rows1') v.roles.rows.push(f);
    else (v.roles[s.from] = v.roles[s.from] || []).push(f);
  });
  if (refs.length) v.roles.ref = refs;
  return { v, by, refs };
}
const vorgabe = kind => { const o = CKD.optionen(DN.MAP[kind].type, {}); return { ref: o.referenz || 'PL', ref2: o.referenz2 || (o.referenz === 'PY' ? 'PL' : 'PY') }; };
const ctxOf = (kind, t, more) => { const d = vorgabe(kind); return Object.assign({ scen: { roleKey: 'ref', refs: t.refs.length ? [d.ref, d.ref2].slice(0, t.refs.length) : [], basis: t.refs.length ? d.ref : null, fc: !!t.by.fc, refFields: t.refs.map((f, i) => ({ code: i ? d.ref2 : d.ref, field: f })) }, analysis: { polarity: 'higher', displayUnits: 'auto', decimals: null }, lang: 'de', palette: 'teal', dark: false }, more || {}); };
const std = type => { const m = {}; CKD.felder(type, {}).forEach(f => { m[f.rolle] = f.name; }); return m; };
const rowsAs = (type, by) => { const n = std(type); return CKD.beispiel(type, {}).map(z => { const q = {}; Object.keys(by).forEach(r => { q[by[r].name || by[r]] = z[n[r]]; }); return q; }); };

(async () => {
  try {
    const all = Object.keys(DN.MAP), pi = process.argv.indexOf('--part'), part = pi > 0 ? +process.argv[pi + 1] : 0;
    const kinds = all, mine = part ? all.filter((k, i) => i % 2 === part - 1) : all;
    S.section('Zuordnung');
    S.ok(kinds.length === 42, '42 Kachelarten zugeordnet', String(kinds.length));
    S.ok(new Set(kinds.map(k => DN.MAP[k].type)).size === 42 && kinds.every(k => CKD.TYPEN[DN.MAP[k].type]), 'jede Art hat ihre eigene Vorlage in der Bibliothek');
    const lost = kinds.map(k => { const have = CKD.felder(DN.MAP[k].type, {}).map(f => f.rolle), got = DN.MAP[k].slots.map(s => s.slot); return k === 'stockflow' ? [] : have.filter(r => !got.includes(r)).map(r => k + '.' + r); }).flat();
    // Diese drei freiwilligen Felder haben in den Kachelarten keine Rolle
    S.ok(lost.every(x => ['areastack.fc', 'zchart.fc', 'lineidx.b'].includes(x)), 'alle übrigen Felder der Vorlagen erreichbar', lost.join(', '));

    S.section('Felder des Nutzers: gleiches Bild wie die Vorlage');
    for (const kind of mine) {
      if (kind === 'stockflow') continue;
      try {
        const t = tile(kind), b = DN.planOf(t.v, ctxOf(kind, t)), r = DN.specOf(b, CKD);
        if (!r) { S.ok(false, kind + ': Spezifikation', 'fehlt: ' + b.missing.join(', ')); continue; }
        const felder = {}; CKD.felder(b.type, {}).forEach(f => { felder[f.rolle] = t.by[f.rolle] ? f.name : ''; });
        const o = Object.assign({}, b.options, { felder }); delete o.achsenDe; delete o.achsenEn;
        if (kind === 'bubshare') { o.achsenDe = b.options.achsenDe; o.achsenEn = b.options.achsenEn; }
        const s0 = CKD.spec(b.type, o); const c0 = s0.config; delete s0.config;
        const want = await draw(s0, c0, CKD.beispiel(b.type, {})), got = await draw(r.spec, r.config, rowsAs(b.type, t.by));
        const n = (got.match(/<text/g) || []).length; const names = Object.values(std(b.type)).filter(x => !Object.values(t.by).some(f => f.name === x)); const js = JSON.stringify(r.spec);
        S.ok(got === want, kind + ' → ' + b.type + ': Bild gleich (' + n + ' Texte)', got.length + ' statt ' + want.length + ' Zeichen');
        S.ok(n > 4 && !/NaN|undefined/.test(got) && !names.some(x => js.includes('datum["' + x + '"]') || js.includes("datum['" + x + "']")), kind + ': keine alten Feldnamen, keine leeren Werte');
      } catch (e) { S.ok(false, kind + ': zeichnet', String(e.message).slice(0, 160)); }
    }

    S.section('Nur Pflichtrollen');
    for (const kind of mine) {
      if (kind === 'stockflow') continue;
      try {
        const opt = DN.MAP[kind].slots.filter(s => !s.req).map(s => s.slot); if (!opt.length) continue;
        const t = tile(kind, opt), b = DN.planOf(t.v, ctxOf(kind, t)), r = DN.specOf(b, CKD); const svg = r ? await draw(r.spec, r.config, rowsAs(b.type, t.by)) : '';
        S.ok(r && (svg.match(/<text/g) || []).length > 2 && !/NaN|undefined/.test(svg), kind + ' ohne ' + opt.join(', '), r ? svg.length + ' Zeichen' : 'keine Spezifikation');
      } catch (e) { S.ok(false, kind + ': zeichnet', String(e.message).slice(0, 160)); }
    }

    if (part !== 2) S.section('Anpassungen');
    if (part !== 2) {
      // Forecast als Kennzeichen je Periode: Bild wie mit zwei Kennzahlen
      const t = tile('columns'), n = std('saeulen'); const flag = F('Is.Forecast', 'column'); t.v.roles.fc = [flag];
      const b = DN.planOf(t.v, ctxOf('columns', t)), r = DN.specOf(b, CKD); const src = CKD.beispiel('saeulen', {});
      const rows = src.map(z => ({ 'Feld k': z[n.k], 'Umsatz AC': z[n.ac] == null ? z[n.fc] : z[n.ac], Is_Forecast: z[n.ac] == null, 'Umsatz Bezug': z[n.ref] }));
      const s0 = CKD.spec('saeulen', b.options); const c0 = s0.config; delete s0.config;
      S.ok(b.adapters.length === 1 && b.adapters[0].type === 'forecastFlag' && b.fields.some(f => f.name === 'Is_Forecast' && f.ref === 'Fakt.Is.Forecast'), 'Forecast-Kennzeichen als Anpassung, Name wie in Deneb bereinigt', JSON.stringify(b.adapters));
      const a = await draw(r.spec, r.config, rows), w = await draw(s0, c0, src.map(z => { const q = Object.assign({}, z); if (q[n.ac] != null) q[n.fc] = null; return q; }));
      S.ok(a === w, 'Forecast-Kennzeichen: Bild wie mit eigener Forecast-Kennzahl', a.length + ' statt ' + w.length);
    }
    if (part !== 2) {
      const t = tile('waterfall'); t.v.roles.rowType = [F('Zeilenart', 'column')]; const n = std('guv-wasserfall');
      const b = DN.planOf(t.v, ctxOf('waterfall', t)), r = DN.specOf(b, CKD); const src = CKD.beispiel('guv-wasserfall', {});
      const rows = src.map(z => ({ 'Feld k': String(z[n.k]).replace(/^= ?/, ''), Zeilenart: /^=/.test(z[n.k]) ? 'Subtotal' : 'Account', 'Umsatz AC': z[n.ac] }));
      const s0 = CKD.spec('guv-wasserfall', b.options); const c0 = s0.config; delete s0.config;
      const a = await draw(r.spec, r.config, rows), w = await draw(s0, c0, src);
      S.ok(src.some(z => /^=/.test(z[n.k])) && a === w, 'Zeilentyp-Spalte macht Summenzeilen', a.length + ' statt ' + w.length);
    }
    if (part !== 2) {
      const v = { kind: 'stockflow', engine: 'deneb', roles: { category: [F('Monat', 'column')], series: [F('Art', 'column')], ac: [F('Wert')] }, analysis: {} };
      const b = DN.planOf(v, { scen: {}, analysis: {}, lang: 'de' }), r = DN.specOf(b, CKD); const n = std('bestand-fluss'); const src = CKD.beispiel('bestand-fluss', {}).filter((z, i, l) => z[n.b] === l[0][n.b]);
      const rows = []; src.forEach(z => { rows.push({ Monat: z[n.k], Art: 'Zugang', Wert: z[n.ein] }, { Monat: z[n.k], Art: 'Abgang', Wert: -z[n.aus] }, { Monat: z[n.k], Art: 'Bestand', Wert: z[n.stand] }); });
      const felder = {}; CKD.felder('bestand-fluss', {}).forEach(f => { felder[f.rolle] = ['k', 'ein', 'aus', 'stand'].includes(f.rolle) ? f.name : ''; });
      const s0 = CKD.spec('bestand-fluss', Object.assign({}, b.options, { felder })); const c0 = s0.config; delete s0.config;
      const a = await draw(r.spec, r.config, rows), w = await draw(s0, c0, src.map(z => Object.assign({}, z, { [n.aus]: Math.abs(z[n.aus]) })));
      S.ok(b.complete && !b.selection && a === w, 'Bestand und Fluss aus einer Zeile je Art', a.length + ' statt ' + w.length + ' · ' + JSON.stringify(b.missing));
    }
    if (part !== 2) {
      const t = tile('kombi', ['ref2']); delete t.v.roles.ac; const b = DN.planOf(t.v, ctxOf('kombi', t));
      S.ok(!b.complete && b.missing.join() === 'ac' && DN.specOf(b, CKD) === null, 'fehlende Pflichtrolle: keine Spezifikation, Lücke benannt', JSON.stringify(b.missing));
      const t2 = tile('bars'); t2.v.roles.ref.push(F('Budget'), F('Vorvorjahr')); const c = ctxOf('bars', t2, { roleKeys: ['category', 'ac', 'ref'] }); const b2 = DN.planOf(t2.v, c);
      S.ok(b2.unused.join() === 'Fakt.Budget,Fakt.Vorvorjahr', 'nicht gezeigte Felder benannt', b2.unused.join());
      const t3 = tile('bars'); t3.v.roles.category[0].name = 'Region [neu]. "A"'; t3.v.roles.ac[0].name = "Umsatz 'netto'"; const b3 = DN.planOf(t3.v, ctxOf('bars', t3)), r3 = DN.specOf(b3, CKD);
      const n = std('balken'); const svg = await draw(r3.spec, r3.config, CKD.beispiel('balken', {}).map(z => ({ [b3.slots.k]: z[n.k], [b3.slots.ac]: z[n.ac], [b3.slots.ref]: z[n.ref] })));
      S.ok(b3.slots.k === 'Region _neu__ _A_' && b3.slots.ac === "Umsatz 'netto'" && (svg.match(/<text/g) || []).length > 8, 'Sonderzeichen in Feldnamen', JSON.stringify(b3.slots));
      const t4 = tile('columns'); t4.v.denebProps = { titleMode: 'chart', title1: 'Gruppe', palette: 'barrierearm', legend: 'off', unitSuffix: 'off', falsch: 1 }; t4.v.title = 'Umsatz'; t4.v.sub = '2026'; t4.v.denebProps = DN.healProps(t4.v.denebProps);
      const c4 = ctxOf('columns', t4, { analysis: { polarity: 'lower', displayUnits: 'M', decimals: 1, unit: '€', message: 'Kosten steigen' } }), o = DN.planOf(t4.v, c4).options;
      S.ok(o.titelZeigen && o.titel1 === 'Gruppe' && o.titel2 === 'Umsatz in €' && o.titel3 === '2026' && o.botschaft === 'Kosten steigen' && o.palette === 'barrierearm' && !o.legende && !o.einheitZeigen && o.einheit === 1000000 && o.nachkomma === 1 && !o.hoeherIstBesser, 'Einstellungen kommen in der Vorlage an', JSON.stringify(o));
      S.ok(!('falsch' in t4.v.denebProps) && DN.healProps({ titleMode: 'tile', palette: 'bunt' }) === undefined, 'gespeicherte Einstellungen geheilt');
    }
  } catch (e) { S.crash(e); }
  S.done();
})();
