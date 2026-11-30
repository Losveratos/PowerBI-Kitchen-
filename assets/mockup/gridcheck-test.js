/* MockupKitchen · gridcheck.js Selbsttest (Node): node assets/mockup/gridcheck-test.js
   Rasterprüfung (checkLattice) mit pixelgrid.js und die bisherige Kantenprüfung check() auf freien Rechtecken. */
'use strict';
const PG = require('./pixelgrid.js');
const GC = require('./gridcheck.js');

let passed = 0, failures = 0;
function eq(actual, expected, msg) {
  const a = JSON.stringify(actual), e = JSON.stringify(expected);
  if (a === e) passed++; else { failures++; console.error('FAIL: ' + msg + '\n  ist  ' + a + '\n  soll ' + e); }
}
const codes = r => r.findings.map(f => f.code);

const chrome = { nav: { on: false }, header: { on: true, h: 56 }, footer: { on: true, h: 24 }, filter: { on: true, side: 'right', w: 200 } };
const lat = PG.zones({ w: 1920, h: 1080 }, chrome);
const span = (a, b, c, d) => { const r = PG.place(lat, a, b, c, d); return { x: r[0], y: r[1], w: r[2], h: r[3] }; };
const kpis = [0, 3, 6, 9].map((a, i) => Object.assign({ id: 'k' + i }, span(a, a + 3, 0, 3)));
const main = [Object.assign({ id: 'main' }, span(0, 8, 3, 12)), Object.assign({ id: 'detail' }, span(8, 12, 3, 12))];
const ok = kpis.concat(main);

eq(GC.checkLattice(ok, lat), { ok: true, findings: [] }, 'Raster: alles auf Linien und bündig');
eq(codes(GC.check(null, { leaves: ok.map(r => ({ rect: r })) }, lat.g)), [], 'check(): keine Kanten- und Spaltbefunde');

// Eine Kachel um 2 px verschoben: Kante knapp neben der Linie, Zwischenraum ≠ g
const shifted = ok.map(r => (r.id === 'k1' ? Object.assign({}, r, { x: r.x + 2 }) : r));
const res = GC.checkLattice(shifted, lat);
eq(codes(res), ['OFF_LATTICE'], 'Raster: 2 px daneben');
eq(res.findings[0].edges.map(e => [e.id, e.edge, e.delta]), [['k1', 'left', 2], ['k1', 'right', 2]], 'Raster: betroffene Kanten');
eq(codes(GC.check(null, { leaves: shifted.map(r => ({ rect: r })) }, lat.g)), ['GUTTER_MISMATCH'], 'check(): Zwischenraum ≠ g');

// Freie Linie (1/5 der Breite) ist kein Befund
const fifth = [Object.assign({ id: 'a' }, PG.placeFrac(lat, [0, 1], [1, 5], [0, 1], [1, 1])), Object.assign({ id: 'b' }, PG.placeFrac(lat, [1, 5], [1, 1], [0, 1], [1, 1]))];
eq(GC.checkLattice(fifth, lat).ok, true, 'Raster: 1/5 ist eine freie Linie');

// Knapp nicht bündig (rechts 10 px Luft) und außerhalb des Inhalts
const loose = ok.map(r => (r.id === 'detail' || r.id === 'k3' ? Object.assign({}, r, { w: r.w - 10 }) : r));
eq(GC.checkLattice(loose, lat).findings.map(f => f.code + (f.sides ? ':' + f.sides.map(s => s.side + s.delta).join() : '')), ['NOT_FLUSH:right10'], 'Raster: rechts nicht bündig');
const out = ok.concat([{ id: 'x', x: lat.content.x - 5, y: lat.content.y, w: 100, h: 100 }]);
eq(codes(GC.checkLattice(out, lat)).includes('OUTSIDE_CONTENT'), true, 'Raster: außerhalb des Inhalts');

// ---- Stufe 2 (v0.10.0): Pixelgenau machen und Einrasten beim Ziehen ------------------------------------------
// Freie Verteilung wie app.js layoutRects() (Splits): Gewichte = Kachelanteile, Pixelrest halb an den Anfang
function legacyRects(node, rect, g, out) {
  out = out || {};
  if (node.type === 'leaf') { out[node.id] = { x: Math.round(rect.x), y: Math.round(rect.y), w: Math.round(rect.w), h: Math.round(rect.h) }; return out; }
  const row = node.dir === 'row', n = node.children.length, total = node.children.reduce((a, c) => a + c.size, 0);
  const span = (row ? rect.w : rect.h) - g * (n - 1);
  const sizes = node.children.map(ch => Math.max(8, Math.floor(span * ch.size / total)));
  let pos = (row ? rect.x : rect.y) + Math.floor((span - sizes.reduce((a, b) => a + b, 0)) / 2);
  node.children.forEach((ch, i) => { legacyRects(ch.node, row ? { x: pos, y: rect.y, w: sizes[i], h: rect.h } : { x: rect.x, y: pos, w: rect.w, h: sizes[i] }, g, out); pos += sizes[i] + g; });
  return out;
}
const L = id => ({ id, type: 'leaf' });
const split = (dir, kids) => ({ id: 's' + Math.random().toString(36).slice(2, 7), type: 'split', dir, children: kids.map(([size, node]) => ({ size, node })) });
// Standardvorlage kpi4-main-detail
const std = () => split('col', [[1, split('row', [[1, L('k0')], [1, L('k1')], [1, L('k2')], [1, L('k3')]])], [4, split('row', [[2, L('main')], [1, L('detail')]])]]);
const rectList = (tree, z) => PG.layout(tree, z).leaves.map(l => Object.assign({ id: l.node.id }, l.rect));
const byId = list => { const m = {}; list.forEach(r => { m[r.id] = r; }); return m; };

[[1920, 1080], [1280, 720], [3840, 2160], [1366, 768], [1080, 1920]].forEach(([w, h]) => {
  const k = PG.kOf(w), g = Math.round(12 * k);
  const leg = PG.zones({ w, h }, chrome, { legacy: true, margin: 16 });
  const z = PG.zones({ w, h }, chrome);
  const tree = std(); const before = JSON.stringify(tree);
  const old = legacyRects(tree, leg.content, g);
  const res = GC.toLattice(tree, old, { content: leg.content, g }, z);
  eq(JSON.stringify(tree), before, w + '×' + h + ': toLattice ändert das Original nicht');
  const after = byId(rectList(res.layout, z));
  eq(GC.checkLattice(Object.values(after), z).findings.map(f => f.code), [], w + '×' + h + ': nach „Pixelgenau machen“ ohne Rasterbefund');
  eq(codes(GC.check(null, { leaves: Object.values(after).map(r => ({ rect: r })) }, z.g)), [], w + '×' + h + ': Kanten fluchten, Zwischenräume = g');
  // KPIs waren gleich breit und bleiben es; sie liegen auf den Linien 3/12
  eq(new Set(['k0', 'k1', 'k2', 'k3'].map(id => after[id].w)).size, 1, w + '×' + h + ': KPIs gleich breit');
  eq(['k1', 'k2', 'k3'].every(id => PG.lines(z, 'x').includes(after[id].x)), true, w + '×' + h + ': KPI-Kanten auf Rasterlinien j/12');
  // höchstens wenige Pixel Versatz gegenüber dem sichtbaren Stand
  const maxShift = Math.max(...Object.keys(old).map(id => Math.max(Math.abs(old[id].x - after[id].x), Math.abs(old[id].y - after[id].y), Math.abs(old[id].x + old[id].w - after[id].x - after[id].w), Math.abs(old[id].y + old[id].h - after[id].y - after[id].h))));
  eq(maxShift <= Math.max(6, Math.round(z.g / 2) + 3), true, w + '×' + h + ': Versatz ' + maxShift + ' px');
  // Gewichte sind ganze Zahlen (Kachel plus Zwischenraum in Einheiten)
  const ints = []; (function walk(n) { if (n.children) n.children.forEach(c => { ints.push(c.size); walk(c.node); }); })(res.layout);
  eq(ints.every(Number.isInteger), true, w + '×' + h + ': ganzzahlige Gewichte');
  // zweites Mal: nichts ändert sich mehr (idempotent)
  const again = GC.toLattice(res.layout, after, { content: z.content, g: z.g }, z);
  eq(rectList(again.layout, z), rectList(res.layout, z), w + '×' + h + ': zweiter Lauf ändert nichts');
});

// Handy-Vorlage (canvas.base 400): Faktor 2,7, Rahmen wie MockupKitchen uiComp(); vier Karten 2 × 2, dann zwei volle Zeilen
{
  const w = 1080, h = 1920, f = (w / 400) / PG.kOf(w);
  const ph = { nav: { on: false }, header: { on: true, h: 56 * f }, footer: { on: true, h: 56 * f }, filter: { on: true, side: 'burger', w: 200 * f } };
  const leg = PG.zones({ w, h }, ph, { legacy: true, margin: 16 * f });
  const z = PG.zones({ w, h }, ph, { margin: 18 * f, gutter: 12 * f });
  const tree = split('col', [[7, split('row', [[1, L('a')], [1, L('b')]])], [7, split('row', [[1, L('c')], [1, L('d')]])], [12, L('brücke')], [11, L('balken')]]);
  const g = Math.round(12 * (w / 400)); const old = legacyRects(tree, leg.content, g);
  const res = GC.toLattice(tree, old, { content: leg.content, g }, z);
  const after = byId(rectList(res.layout, z));
  eq(z.g, 32, 'Handy: Zwischenraum 32');
  eq(GC.checkLattice(Object.values(after), z).ok, true, 'Handy: ohne Rasterbefund');
  eq([after.a.w === after.b.w, after.a.h === after.c.h, after.a.x === after.c.x, after['brücke'].w === z.content.w], [true, true, true, true], 'Handy: Karten gleich, bündig, Brücke volle Breite');
}

// Seite schon im Raster (Handy-Vorlage 7 : 7 : 12 : 11): mit dem Prüfradius 3 px bewegt sich nichts, freie Linien bleiben stehen
{
  const w = 1080, h = 1920, f = (w / 400) / PG.kOf(w);
  const ph = { nav: { on: false }, header: { on: true, h: 56 * f }, footer: { on: true, h: 56 * f }, filter: { on: true, side: 'burger', w: 200 * f } };
  const z = PG.zones({ w, h }, ph, { margin: 18 * f, gutter: 12 * f });
  const tree = split('col', [[7, split('row', [[1, L('a')], [1, L('b')]])], [7, split('row', [[1, L('c')], [1, L('d')]])], [12, L('brücke')], [11, L('balken')]]);
  const cur = byId(rectList(tree, z));
  const res = GC.toLattice(tree, cur, { content: z.content, g: z.g }, z, { tol: GC.TOL });
  eq(byId(rectList(res.layout, z)), cur, 'Handy im Raster: „Pixelgenau machen“ verschiebt nichts');
  eq([cur.a.w, cur.a.h], [472, 261], 'Handy: Karten 472 × 261');
  // eine Kante 2 px neben dem Raster rastet ein, die freien Linien bleiben
  const off = Object.assign({}, cur, { a: Object.assign({}, cur.a, { w: cur.a.w - 2 }), b: Object.assign({}, cur.b, { x: cur.b.x - 2, w: cur.b.w + 2 }) });
  const fixed = byId(rectList(GC.toLattice(tree, off, { content: z.content, g: z.g }, z, { tol: GC.TOL }).layout, z));
  eq([fixed.a.w, fixed.b.x, fixed['brücke'].y], [cur.a.w, cur.b.x, cur['brücke'].y], 'Handy: 2 px daneben rastet ein, freie Linien bleiben');
}

// Fünf gleiche Spalten: kein Einrasten auf j/24, Breiten ±1 px, Kanten und Zwischenräume exakt
{
  const z = lat, tree = split('row', [1, 2, 3, 4, 5].map(i => [1, L('c' + i)]));
  const leg = PG.zones({ w: 1920, h: 1080 }, chrome, { legacy: true, margin: 16 });
  const old = legacyRects(tree, leg.content, z.g);
  const after = rectList(GC.toLattice(tree, old, { content: leg.content, g: z.g }, z).layout, z);
  const ws = after.map(r => r.w);
  eq(Math.max(...ws) - Math.min(...ws) <= 1, true, '5 Spalten: Breiten ' + ws.join('/'));
  eq(codes(GC.check(null, { leaves: after.map(r => ({ rect: r })) }, z.g)), [], '5 Spalten: Zwischenräume = g');
}

// Raster (grid) aus „Ausrichten“: Spurgewichte waren Pixel; das neue Raster legt die Kacheln wieder auf gleiche Breiten
{
  const z = lat;
  const grid = { id: 'g', type: 'grid', cols: [386, 386, 366, 386], rows: [1, 4], children: [0, 1, 2, 3].map(c => ({ r: 0, c, rs: 1, cs: 1, node: L('k' + c) })).concat([{ r: 1, c: 0, rs: 1, cs: 4, node: L('main') }]) };
  const leg = PG.zones({ w: 1920, h: 1080 }, chrome, { legacy: true, margin: 16 });
  // sichtbarer Stand: vier gleich breite KPIs (so hatte sie die freie Verteilung gezeigt)
  const cw = (leg.content.w - 3 * z.g) / 4, old = {};
  [0, 1, 2, 3].forEach(c => { old['k' + c] = { x: Math.round(leg.content.x + c * (cw + z.g)), y: leg.content.y, w: Math.round(cw), h: 170 }; });
  old.main = { x: leg.content.x, y: leg.content.y + 170 + z.g, w: leg.content.w, h: leg.content.h - 170 - z.g };
  const after = byId(rectList(GC.toLattice(grid, old, { content: leg.content, g: z.g }, z).layout, z));
  eq([0, 1, 2, 3].map(c => after['k' + c].w), [378, 378, 378, 378], 'Raster: KPIs aus sichtbaren Pixeln (nicht 386/386/366/386)');
}

// tol 0: nur in Einheiten umschreiben, kein Pixel bewegt sich (vor dem Ziehen im Rastermodus)
{
  const z = lat, tree = std();
  const cur = byId(rectList(tree, z));
  const res = GC.toLattice(tree, cur, { content: z.content, g: z.g }, z, { tol: 0 });
  eq(byId(rectList(res.layout, z)), cur, 'tol 0: Geometrie unverändert');
}

// Einrasten beim Ziehen
{
  const ax = GC.axisOf(lat, 'x'), P = ax.P, lo = 0, hi = P * ax.s;
  eq(ax.s, 1, 'FHD: P mod 24 = 0, Einheit = 1 px');
  const t1 = GC.dragTarget(ax, 1050, { lo, hi });
  eq([t1.kind, t1.j, t1.px], ['grid', 8, 1056], 'Ziehen: rastet auf 8/12');
  const t2 = GC.dragTarget(ax, 1050, { lo, hi, magnets: [{ u: 1047, px: 1047 }], radius: 9 });
  eq([t2.kind, t2.px], ['line', 1047], 'Ziehen: Magnet auf Linie einer anderen Zeile');
  const t3 = GC.dragTarget(ax, 1050.4, { lo, hi, free: true });
  eq([t3.kind, t3.px], ['free', 1050], 'Ziehen mit Shift: frei, ganzes Pixel');
  const t4 = GC.dragTarget(ax, 1050, { lo, hi: 900 });
  eq(t4.px <= 900, true, 'Ziehen: Mindestgröße begrenzt');
  const ay = GC.axisOf(lat, 'y');
  eq([ay.P % 24 === 0 ? 1 : 2, ay.s], [ay.s, ay.s], 'Einheit y passt zum Schritt');
  eq(GC.snapUnits(ay, 193, 3).j, 5, 'y: Linie 5/24 mit halbem Pixel');
}

console.log((failures ? 'FEHLER ' : 'OK ') + passed + ' bestanden, ' + failures + ' fehlgeschlagen');
process.exit(failures ? 1 : 0);
