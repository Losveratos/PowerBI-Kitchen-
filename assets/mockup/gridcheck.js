/* MockupKitchen · Raster prüfen & ausrichten (v0.5.0)
   Pixelgenau heißt: alle Kanten fluchten exakt, jeder Zwischenraum ist genau g px, kein Pixelrest am Rand.
   check(): Befunde aus Layout + berechneten Rechtecken. snap(): Baum → Raster (wenn regelmäßig), fast gleiche Spuren angleichen.
   marginFix(): Rand so verschieben, dass Spalten und Zeilen ohne Rest aufgehen. regressions(): was eine Änderung an Rand oder
   Zwischenraum auf einer Seite kaputt macht (der Rand gilt für alle Seiten). Reine Funktionen, Node-testbar. */
(function (root) {
  'use strict';
  var TOL = 3;          // Kantenabstand bis 3 px gilt als „fast fluchtend" (größere Abstände sind Absicht)
  var NEAR = 0.05;      // Spuren, die sich um weniger als 5 % unterscheiden, sollen gleich sein
  var SNAPF = 0.012;    // Kanten verschiedener Zeilen, die weniger als 1,2 % der Breite auseinanderliegen, gelten als gemeint fluchtend

  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function uniqSorted(a) { return a.slice().sort(function (x, y) { return x - y; }).filter(function (v, i, arr) { return i === 0 || v !== arr[i - 1]; }); }
  function nearGroups(vals) {
    // Werte, die sich um 1..TOL px unterscheiden, gehören zusammen -> Befund
    var v = uniqSorted(vals), groups = [], cur = [v[0]];
    for (var i = 1; i < v.length; i++) { if (v[i] - v[i - 1] <= TOL) cur.push(v[i]); else { if (cur.length > 1) groups.push(cur); cur = [v[i]]; } }
    if (cur.length > 1) groups.push(cur);
    return groups;
  }

  // ---- Baum-Analyse: ist der Baum ein regelmäßiges Raster? -----------------
  function treeShape(layout) {
    // col-Split aus row-Splits (Zeilen mit Spalten) oder row-Split aus col-Splits; Zeilen mit einer einzigen Kachel gelten als voll überspannt
    if (!layout || layout.type !== 'split') return null;
    var outer = layout.dir, inner = outer === 'col' ? 'row' : 'col';
    var counts = layout.children.map(function (ch) { var n = ch.node; if (n.type === 'leaf') return 1; if (n.type === 'split' && n.dir === inner && n.children.every(function (c) { return c.node.type === 'leaf'; })) return n.children.length; return -1; });
    if (counts.some(function (c) { return c < 0; })) return null;
    var n = Math.max.apply(null, counts); if (n < 2 && layout.children.length < 2) return null;
    return { outer: outer, inner: inner, n: n, counts: counts };
  }
  function treeToGrid(layout, uid, dims) {
    // Pixelgenaue Überführung (v0.5.1): Jede Linie wird wie im Baum in Pixeln ausgelegt (Spanne S, Zwischenraum g).
    // Spalten entstehen zwischen den Zwischenräumen aller Linien; Zwischenräume, die weniger als tol px auseinanderliegen,
    // werden zu einem zusammengelegt. Spurgewichte = Spurbreiten in px -> das Raster legt jede Kachel wieder auf dieselben Pixel.
    // Ohne dims (Tests): S = 1, g = 0, also reine Anteile.
    var sh = treeShape(layout); if (!sh) return null;
    var S = dims ? (sh.outer === 'col' ? dims.w : dims.h) : 1, g = dims ? dims.g : 0;
    var tol = dims ? Math.max(3, SNAPF * S) : SNAPF;
    var lines = layout.children.map(function (ch) { return ch.size; });
    var totalL = sum(lines) || 1; var lineW = lines.map(function (v) { return v / totalL; });
    var ends = layout.children.map(function (ch) {
      if (ch.node.type === 'leaf') return [];
      var sz = ch.node.children.map(function (c) { return c.size; }); var t = sum(sz) || 1, inner = S - g * (sz.length - 1), x = 0, out = [];
      sz.forEach(function (v, i) { x += inner * v / t; if (i < sz.length - 1) { out.push(x); x += g; } });
      return out;
    });
    var all = []; ends.forEach(function (e) { all = all.concat(e); }); all.sort(function (x, y) { return x - y; });
    var clusters = [];
    all.forEach(function (v) { var last = clusters[clusters.length - 1]; if (last && v - last.max <= tol) { last.max = v; last.vals.push(v); } else clusters.push({ min: v, max: v, vals: [v] }); });
    var reps = clusters.map(function (c) { return sum(c.vals) / c.vals.length; });
    var idx = function (v) { for (var i = 0; i < clusters.length; i++) if (v >= clusters[i].min - 1e-9 && v <= clusters[i].max + 1e-9) return i; return -1; };
    var m = reps.length, cross = [];
    for (var j = 0; j <= m; j++) cross.push((j === m ? S : reps[j]) - (j === 0 ? 0 : reps[j - 1] + g));
    if (cross.some(function (w) { return !(w > 0); })) return null;
    var cells = [], ok = true;
    layout.children.forEach(function (ch, i) {
      var e = ends[i], nodes = ch.node.type === 'leaf' ? [ch.node] : ch.node.children.map(function (c) { return c.node; });
      nodes.forEach(function (nd, k) {
        var c0 = k === 0 ? 0 : idx(e[k - 1]) + 1, c1 = k === nodes.length - 1 ? m : idx(e[k]);
        if (c0 < 0 || c1 < c0) { ok = false; return; }
        cells.push(sh.outer === 'col' ? { r: i, c: c0, rs: 1, cs: c1 - c0 + 1, node: nd } : { r: c0, c: i, rs: c1 - c0 + 1, cs: 1, node: nd });
      });
    });
    if (!ok) return null;
    var grid = { id: uid ? uid() : layout.id, type: 'grid', children: cells };
    if (sh.outer === 'col') { grid.rows = lineW; grid.cols = cross; } else { grid.cols = lineW; grid.rows = cross; }
    return grid;
  }
  function equalize(weights) {
    // fast gleiche Gewichte -> exakt gleich; sonst auf 3 Nachkommastellen glätten
    if (!weights.length) return weights;
    var mn = Math.min.apply(null, weights), mx = Math.max.apply(null, weights);
    if (mn > 0 && (mx - mn) / mx <= NEAR) return weights.map(function () { return 1; });
    return weights.map(function (w) { return Math.round(w * 1000) / 1000; });
  }
  function equalizeNearGroups(weights) {
    // Gruppen fast gleicher Gewichte angleichen (z. B. 1, 1.02, 2, 2.01 -> 1, 1, 2, 2)
    var out = weights.slice();
    var order = weights.map(function (w, i) { return { w: w, i: i }; }).sort(function (a, b) { return a.w - b.w; });
    var g = [order[0]];
    var flush = function () { if (g.length > 1) { var m = sum(g.map(function (x) { return x.w; })) / g.length; g.forEach(function (x) { out[x.i] = Math.round(m * 1000) / 1000; }); } };
    for (var k = 1; k < order.length; k++) { if (g[0].w > 0 && (order[k].w - g[0].w) / order[k].w <= NEAR) g.push(order[k]); else { flush(); g = [order[k]]; } }
    flush();
    return equalize(out);
  }
  function r3(v) { return Math.round(v * 1000) / 1000; }
  function shares(a) { var s = sum(a) || 1; return a.map(function (v) { return v / s; }); }
  // Befund „fast gleich": nur, wenn Angleichen die Anteile wirklich ändert. Verglichen wird auf 3 Nachkommastellen wie in equalize(),
  // sonst gilt jedes von Hand gezogene Gewicht (1.4949 · 0.5051) wegen Rundungsrauschen als „fast gleich" (B23).
  // Anteile statt Rohwerte: exakt gleiche Spuren in px (400 · 400 · 400) sind kein Befund, auch wenn equalize() sie zu 1 · 1 · 1 macht.
  function tracksNear(w) {
    if (!w || w.length < 2) return false;
    var a = shares(w.map(r3)), b = shares(equalizeNearGroups(w));
    return a.some(function (v, i) { return Math.abs(v - b[i]) > 1e-6; });
  }

  // ---- Prüfung ---------------------------------------------------------------
  // geo: { leaves: [{node, rect}], zones: { content } }, gutter: px, layout: Seitenlayout
  function check(layout, geo, gutter) {
    var f = []; var leaves = geo.leaves || []; var rects = leaves.map(function (l) { return l.rect; });
    if (rects.length < 2) return { ok: true, findings: [], layoutType: layout && layout.type };
    var xs = [], ys = [];
    rects.forEach(function (r) { xs.push(r.x, r.x + r.w); ys.push(r.y, r.y + r.h); });
    var gx = nearGroups(xs), gy = nearGroups(ys);
    if (gx.length) f.push({ code: 'EDGE_NEAR_X', level: 'warn', n: gx.length, values: gx.map(function (g) { return g.join('/'); }).join(', ') });
    if (gy.length) f.push({ code: 'EDGE_NEAR_Y', level: 'warn', n: gy.length, values: gy.map(function (g) { return g.join('/'); }).join(', ') });
    // Zwischenräume zwischen direkten Nachbarn
    var gaps = [];
    for (var i = 0; i < rects.length; i++) for (var j = 0; j < rects.length; j++) {
      if (i === j) continue; var a = rects[i], b = rects[j];
      var ov = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); var gap = b.x - (a.x + a.w);
      if (ov > 0 && gap > 0 && gap < gutter * 3) gaps.push(gap);
      var ovx = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x); var gapy = b.y - (a.y + a.h);
      if (ovx > 0 && gapy > 0 && gapy < gutter * 3) gaps.push(gapy);
    }
    var badGaps = uniqSorted(gaps.filter(function (g) { return g !== gutter; }));
    if (badGaps.length) f.push({ code: 'GUTTER_MISMATCH', level: 'warn', n: badGaps.length, values: badGaps.join(', '), gutter: gutter });
    // Spuren
    var ct = geo.zones && geo.zones.content;
    if (layout && layout.type === 'grid') {
      ['cols', 'rows'].forEach(function (k) {
        var w = layout[k];
        if (tracksNear(w)) f.push({ code: 'TRACK_NEAR', level: 'warn', axis: k, values: w.map(function (v) { return Math.round(v * 100) / 100; }).join(' · ') });
      });
      if (ct) {
        var restC = (ct.w - gutter * (layout.cols.length - 1)) % layout.cols.length, restR = (ct.h - gutter * (layout.rows.length - 1)) % layout.rows.length;
        var eqC = equalize(layout.cols).every(function (v) { return v === 1; }), eqR = equalize(layout.rows).every(function (v) { return v === 1; });
        if ((eqC && restC) || (eqR && restR)) f.push({ code: 'REST_PX', level: 'info', cols: eqC ? restC : 0, rows: eqR ? restR : 0 });
      }
    } else if (layout && layout.type === 'split') {
      f.push({ code: treeShape(layout) ? 'TREE_CONVERTIBLE' : 'TREE_IRREGULAR', level: treeShape(layout) ? 'info' : 'warn' });
    }
    return { ok: !f.some(function (x) { return x.level === 'warn'; }), findings: f, layoutType: layout && layout.type };
  }

  // ---- Ausrichten -------------------------------------------------------------
  // Liefert { layout, changed:[codes] }: Baum -> Raster, Spuren angleichen. Mutiert das Raster in place.
  function snap(layout, uid, dims) {
    var changed = [];
    if (layout && layout.type === 'split') { var g = treeToGrid(layout, uid, dims); if (g) { layout = g; changed.push('TREE_TO_GRID'); } }
    if (layout && layout.type === 'grid') {
      ['cols', 'rows'].forEach(function (k) { var eq = equalizeNearGroups(layout[k]); if (layout[k].some(function (v, i) { return Math.abs(v - eq[i]) > 1e-9; })) { layout[k] = eq; changed.push('TRACKS_' + k.toUpperCase()); } });
    }
    return { layout: layout, changed: changed };
  }
  // Rand (px, Canvas) so verschieben, dass gleiche Spalten und Zeilen ohne Rest aufgehen. Liefert delta in px oder null.
  function marginFix(layout, content, gutter, maxDelta) {
    if (!layout || layout.type !== 'grid') return null;
    var nc = layout.cols.length, nr = layout.rows.length;
    var eqC = equalize(layout.cols).every(function (v) { return v === 1; }), eqR = equalize(layout.rows).every(function (v) { return v === 1; });
    if (!eqC && !eqR) return null;
    var fits = function (d, dg) { var W = content.w - 2 * d, H = content.h - 2 * d, g = gutter + dg; return (!eqC || (W - g * (nc - 1)) % nc === 0) && (!eqR || (H - g * (nr - 1)) % nr === 0); };
    if (fits(0, 0)) return { margin: 0, gutter: 0 };
    // erst nur der Rand, dann zusätzlich der Zwischenraum um 1..2 px (bei gerader Spaltenzahl reicht der Rand allein oft nicht)
    var dgs = [0, 1, -1, 2, -2];
    for (var q = 0; q < dgs.length; q++) for (var d = 0; d <= (maxDelta || 8); d++) { if (fits(d, dgs[q])) return { margin: d, gutter: dgs[q] }; if (d && fits(-d, dgs[q])) return { margin: -d, gutter: dgs[q] }; }
    return null;
  }

  // ---- Vorher/nachher (B21) ------------------------------------------------------
  // Rand und Zwischenraum gelten für alle Seiten. regressions() vergleicht die Geometrie derselben Seite vor und nach einer Änderung
  // ({ leaves: [{ node: { id }, rect }] }) und zählt Kacheln, die vorher gleich breit (in derselben Zeile) bzw. gleich hoch
  // (in derselben Spalte) waren oder bündige Kanten hatten und es danach nicht mehr sind. Liefert { n, values, edges }.
  function regressions(before, after) {
    var A = {}, B = {}, ids = [];
    ((before && before.leaves) || []).forEach(function (l) { A[l.node.id] = l.rect; });
    ((after && after.leaves) || []).forEach(function (l) { if (A[l.node.id]) { B[l.node.id] = l.rect; ids.push(l.node.id); } });
    var tiles = {}, sizes = [], edges = 0;
    var ovY = function (a, b) { return Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 0; };
    var ovX = function (a, b) { return Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 0; };
    var EDGE = [function (r) { return r.x; }, function (r) { return r.x + r.w; }, function (r) { return r.y; }, function (r) { return r.y + r.h; }];
    for (var i = 0; i < ids.length; i++) for (var j = i + 1; j < ids.length; j++) {
      var a0 = A[ids[i]], b0 = A[ids[j]], a1 = B[ids[i]], b1 = B[ids[j]], hit = false;
      if (ovY(a0, b0) && a0.w === b0.w && a1.w !== b1.w) { hit = true; sizes.push(a1.w, b1.w); }
      if (ovX(a0, b0) && a0.h === b0.h && a1.h !== b1.h) { hit = true; sizes.push(a1.h, b1.h); }
      EDGE.forEach(function (e) { if (e(a0) === e(b0) && e(a1) !== e(b1)) { hit = true; edges++; } });
      if (hit) { tiles[ids[i]] = 1; tiles[ids[j]] = 1; }
    }
    return { n: Object.keys(tiles).length, values: sizes.length ? uniqSorted(sizes).join('/') : '', edges: edges };
  }

  // ---- Rastermodus (pixelgrid.js) ------------------------------------------------
  // Prüft fertige Rechtecke gegen ein Raster lat = MK_PIXELGRID.zones(...) (Rastermodus): liegt jede Kante auf einer Linie j/n bzw.
  // j/2n (linke/obere Kante auf L, rechte/untere auf L - g)? Gemeldet werden nur knappe Fehltreffer (1..TOL px), weit
  // entfernte Kanten sind freie Linien (1/5 ist erlaubt). Dazu: Kachel außerhalb des Inhaltsbereichs, Außenkante knapp
  // nicht bündig mit dem Inhaltsrand. rects: [{x, y, w, h, id?}]. Liefert { ok, findings } wie check().
  function checkLattice(rects, lat) {
    var f = []; if (!rects || !rects.length || !lat) return { ok: true, findings: f };
    var PGm = root.MK_PIXELGRID || (typeof require === 'function' ? require('./pixelgrid.js') : null);
    var c = lat.content, g = lat.g;
    var Lx = PGm.lines(lat, 'x'), Ly = PGm.lines(lat, 'y');
    function miss(v, list, off) { var best = null; list.forEach(function (L) { var d = v - (L - off); if (best === null || Math.abs(d) < Math.abs(best)) best = d; }); return best; }
    var off = [];
    rects.forEach(function (r, i) {
      var id = r.id != null ? r.id : i;
      if (r.x < c.x || r.y < c.y || r.x + r.w > c.x + c.w || r.y + r.h > c.y + c.h) f.push({ code: 'OUTSIDE_CONTENT', level: 'warn', id: id, rect: [r.x, r.y, r.w, r.h], content: [c.x, c.y, c.w, c.h] });
      [['x', r.x, Lx, 0], ['x', r.x + r.w, Lx, g], ['y', r.y, Ly, 0], ['y', r.y + r.h, Ly, g]].forEach(function (e, j) {
        var d = miss(e[1], e[2], e[3]);
        if (d !== 0 && Math.abs(d) <= TOL) off.push({ id: id, axis: e[0], edge: ['left', 'right', 'top', 'bottom'][j], value: e[1], delta: d });
      });
    });
    if (off.length) f.push({ code: 'OFF_LATTICE', level: 'warn', n: off.length, edges: off });
    // Bündigkeit: die äußersten Kanten sollen auf dem Inhaltsrand liegen, wenn sie ihm schon nahe sind (bis 2·g)
    var minX = Math.min.apply(null, rects.map(function (r) { return r.x; })), maxX = Math.max.apply(null, rects.map(function (r) { return r.x + r.w; }));
    var minY = Math.min.apply(null, rects.map(function (r) { return r.y; })), maxY = Math.max.apply(null, rects.map(function (r) { return r.y + r.h; }));
    var sides = [];
    [['left', minX - c.x], ['right', c.x + c.w - maxX], ['top', minY - c.y], ['bottom', c.y + c.h - maxY]].forEach(function (s) { if (s[1] !== 0 && Math.abs(s[1]) <= 2 * g) sides.push({ side: s[0], delta: s[1] }); });
    if (sides.length) f.push({ code: 'NOT_FLUSH', level: 'warn', sides: sides });
    return { ok: !f.some(function (x) { return x.level === 'warn'; }), findings: f };
  }

  // ---- Stufe 2: Gewichte in Rastereinheiten (v0.10.0) ------------------------------
  // Eine Achse rechnet in Einheiten von 1/s px. s ist so gewählt, dass jede Linie j/2n eine ganze Zahl von Einheiten ist
  // (Linie j/2n = j·P·s/2n), ein ganzes Pixel p ist p·s. Gewichte in diesen Einheiten heißen „Kachel plus ein Zwischenraum"
  // (KONZEPT-PIXELRASTER.md 2b) und legen jede Linie exakt dorthin, wo sie gemeint ist. Bei P mod 2n = 0 ist s = 1, die
  // Gewichte sind dann Pixel.
  function gcdN(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function axisOf(lat, axis) {
    var P = lat.pitch[axis], n = lat.n, s = (2 * n) / gcdN(2 * n, P);
    return { axis: axis, P: P, n: n, s: s, g: lat.g, c0: lat.content[axis] };
  }
  // Pixel einer Linie (relativ zum Inhaltsanfang) aus Einheiten: L = floor(u/s + 1/2), wie MK_PIXELGRID.line(u, P·s, P)
  function unitPx(ax, u) { return Math.floor((2 * u + ax.s) / (2 * ax.s)); }
  function latticeUnits(ax, j, den) { return j * ax.P * ax.s / den; }            // ganzzahlig für den | 2n
  function latticePx(ax, j, den) { return Math.floor((2 * j * ax.P + den) / (2 * den)); }
  // Wert v (px, relativ zum Inhaltsanfang) einrasten: auf die nächste Linie j/2n, wenn sie höchstens tol px entfernt ist,
  // sonst auf das ganze Pixel. Liefert { u, px, j } (j = null für eine freie Linie).
  function snapUnits(ax, v, tol) {
    var den = 2 * ax.n, best = null;
    for (var j = 0; j <= den; j++) { var L = latticePx(ax, j, den), d = Math.abs(v - L); if (d <= tol && (!best || d < best.d)) best = { j: j, L: L, d: d }; }
    if (best) return { u: latticeUnits(ax, best.j, den), px: best.L, j: best.j };
    var p = Math.floor(v + 0.5); return { u: p * ax.s, px: p, j: null };
  }

  /**
   * „Pixelgenau machen": Layoutbaum aufs Raster bringen, ohne seine Gewichte umzudeuten. Die Gewichte entstehen aus den
   * sichtbaren Pixeln (Kachel plus Zwischenraum), nicht aus den alten Zahlen. Linien, die höchstens tol px auseinander
   * liegen, werden eine Linie (über Zeilen und Ebenen hinweg); liegt sie höchstens tol px neben einer Rasterlinie j/2n,
   * rastet sie dort ein, sonst auf das nächste ganze Pixel. Außenkanten landen damit bündig auf dem Inhaltsrand.
   * layout: Seitenlayout (wird nicht verändert), rects: { id: {x, y, w, h} } der heutigen Geometrie,
   * old: { content, g } der heutigen Geometrie (frei verteilt oder Raster), lat: Ziel-Raster aus MK_PIXELGRID.zones().
   * opts.tol: Fangradius in px (Vorgabe max(3, g/2)); 0 heißt: nur in Einheiten umschreiben, kein Pixel bewegt sich.
   * Liefert { layout, tol } oder { layout: null, reason } (z. B. eine Kachel würde zu schmal).
   */
  function toLattice(layout, rects, old, lat, opts) {
    var o = opts || {}, tol = o.tol != null ? o.tol : Math.max(3, Math.round(lat.g / 2));
    // even: gleich breite Nachbarn angleichen, auch bei tol 0 (v0.12.1: nach Zonen- oder Canvas-Wechsel, ohne Linien einzurasten)
    var even = tol > 0 || !!o.even;
    var AX = { x: axisOf(lat, 'x'), y: axisOf(lat, 'y') };
    var tree = JSON.parse(JSON.stringify(layout));
    var dim = { x: 'w', y: 'h' };
    // alte Position → Pixel im neuen Pitch-Raum (proportional über Inhalt + ein Zwischenraum = Schritt)
    function raw(axis, pos) { var span = old.content[dim[axis]] + old.g; return span > 0 ? (pos - old.content[axis]) / span * AX[axis].P : 0; }
    var leafList = []; (function walk(n) { if (!n) return; if (n.type === 'leaf' || !n.children) { leafList.push(n); return; } n.children.forEach(function (c) { walk(c.node); }); })(tree);
    if (leafList.some(function (l) { return !rects[l.id]; })) return { layout: null, reason: 'NO_RECT' };
    // Linien je Achse sammeln und zu Gruppen zusammenfassen
    var edge = {};
    leafList.forEach(function (l) {
      var r = rects[l.id];
      edge[l.id] = { x0: raw('x', r.x), x1: raw('x', r.x + r.w + old.g), y0: raw('y', r.y), y1: raw('y', r.y + r.h + old.g) };
    });
    // opts.free: ids von Kacheln, die nicht am Raster ausgerichtet werden (v0.12.1). Ihre Kanten rasten nicht ein und ziehen
    // keine anderen Kanten an, sie bleiben auf ihrem Pixel.
    var freeSet = {}; (o.free || []).forEach(function (id) { freeSet[id] = true; });
    var groups = { x: [], y: [] };
    ['x', 'y'].forEach(function (axis) {
      // freie Kanten zuerst: je Wert eine eigene Gruppe; eine Linie, die eine freie Kachel berührt, ist frei (auch für den Nachbarn)
      var fixed = [], same = function (a, b) { return Math.abs(a - b) <= 1e-9; };
      leafList.forEach(function (l) { [edge[l.id][axis + '0'], edge[l.id][axis + '1']].forEach(function (v) {
        if (!freeSet[l.id]) { fixed.push(v); return; }
        if (!groups[axis].some(function (g) { return same(g.min, v); })) groups[axis].push({ min: v, max: v, vals: [v], free: true });
      }); });
      fixed = fixed.filter(function (v) { return !groups[axis].some(function (g) { return same(g.min, v); }); }).sort(function (a, b) { return a - b; });
      var cur = null;
      fixed.forEach(function (v) { if (cur && v - cur.max <= tol) { cur.max = v; cur.vals.push(v); } else { cur = { min: v, max: v, vals: [v] }; groups[axis].push(cur); } });
      groups[axis].forEach(function (g) { var m = sum(g.vals) / g.vals.length; g.snap = snapUnits(AX[axis], Math.min(AX[axis].P, Math.max(0, m)), g.free ? 0 : tol); });
    });
    function unitsOf(axis, v) { var gs = groups[axis]; for (var i = 0; i < gs.length; i++) if (v >= gs[i].min - 1e-9 && v <= gs[i].max + 1e-9) return gs[i].snap.u; return snapUnits(AX[axis], v, 0).u; }
    function ext(node) {
      var e = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
      (function walk(n) { if (n.type === 'leaf' || !n.children) { var q = edge[n.id]; e.x0 = Math.min(e.x0, q.x0); e.x1 = Math.max(e.x1, q.x1); e.y0 = Math.min(e.y0, q.y0); e.y1 = Math.max(e.y1, q.y1); return; } n.children.forEach(function (c) { walk(c.node); }); })(node);
      return e;
    }
    // kleinstes Gewicht: Kachel von 1 px plus Zwischenraum
    var bad = null;
    function weightsOf(B, ax) { var w = []; for (var i = 0; i < B.length - 1; i++) { var d = B[i + 1] - B[i]; if (!(d >= (ax.g + 1) * ax.s)) bad = bad || 'TOO_SMALL'; w.push(d); } return w; }
    function fill(B, oldW) {
      // Grenzen ohne eigene Kante (Spur ohne beginnende oder endende Zelle) anteilig nach den alten Gewichten
      for (var i = 1; i < B.length - 1; i++) {
        if (B[i] != null) continue;
        var a = i - 1, b = i; while (B[b] == null) b++;
        var tot = 0, part = 0; for (var k = a; k < b; k++) tot += oldW[k] || 0; for (var k2 = a; k2 < i; k2++) part += oldW[k2] || 0;
        B[i] = B[a] + Math.round((B[b] - B[a]) * (tot ? part / tot : (i - a) / (b - a)));
      }
      return B;
    }
    // Gleich breite Nachbarn bleiben gleich breit (Konzept 8, Migration): Läufe von Kindern, deren sichtbare Breite sich um
    // höchstens 1,5 px unterscheidet, werden gleichmäßig über ihre Spanne verteilt. Geht die Teilung nicht in ganzen Einheiten
    // auf (5 Spalten), liegt die Linie auf dem nächsten Pixel: Breiten ±1 px, Kanten und Zwischenräume bleiben exakt.
    // Ist ein Ende des Laufs eine freie innere Linie (keine Rasterlinie, nicht der Rand), rückt es um höchstens k/2 px, damit
    // die Spanne aufgeht (Handy: zwei Kartenzeilen 7 : 7 sind danach auf das Pixel gleich hoch).
    function evenRuns(B, rawW, ax) {
      var a = 0, step = ax.P * ax.s / (2 * ax.n), last = B.length - 1, locked = -1;
      var free = function (i) { return i > 0 && i < last && i !== locked && B[i] % step !== 0; };
      while (a < rawW.length) {
        var b = a; while (b + 1 < rawW.length && isFinite(rawW[a]) && isFinite(rawW[b + 1]) && Math.abs(rawW[b + 1] - rawW[a]) <= 1.5) b++;
        var k = b - a + 1, q = k * ax.s;
        if (k >= 2 && (B[b + 1] - B[a]) % q !== 0) {
          var r = ((B[b + 1] - B[a]) % q + q) % q, end = free(b + 1) ? b + 1 : free(a) ? a : -1;
          if (end === b + 1) B[end] += r * 2 <= q ? -r : q - r;
          else if (end === a) B[end] += r * 2 <= q ? r : r - q;
        }
        if (k >= 2) { for (var i = 1; i < k; i++) { var e = B[a] + (B[b + 1] - B[a]) * i / k; B[a + i] = Number.isInteger(e) ? e : Math.floor(e / ax.s + 0.5) * ax.s; } locked = b + 1; }
        a = b + 1;
      }
    }
    function rebuild(node, X0, X1, Y0, Y1) {
      if (!node || node.type === 'leaf' || !node.children) return;
      if (node.type === 'grid') {
        var nc = node.cols.length, nr = node.rows.length, BX = [X0], BY = [Y0], RX = [X0 / AX.x.s], RY = [Y0 / AX.y.s], k;
        for (k = 1; k < nc; k++) { BX.push(null); RX.push(NaN); } BX.push(X1); RX.push(X1 / AX.x.s);
        for (k = 1; k < nr; k++) { BY.push(null); RY.push(NaN); } BY.push(Y1); RY.push(Y1 / AX.y.s);
        node.children.forEach(function (cl) {
          var e = ext(cl.node);
          if (cl.c > 0 && cl.c < nc && BX[cl.c] == null) { BX[cl.c] = unitsOf('x', e.x0); RX[cl.c] = e.x0; }
          if (cl.c + cl.cs < nc && BX[cl.c + cl.cs] == null) { BX[cl.c + cl.cs] = unitsOf('x', e.x1); RX[cl.c + cl.cs] = e.x1; }
          if (cl.r > 0 && cl.r < nr && BY[cl.r] == null) { BY[cl.r] = unitsOf('y', e.y0); RY[cl.r] = e.y0; }
          if (cl.r + cl.rs < nr && BY[cl.r + cl.rs] == null) { BY[cl.r + cl.rs] = unitsOf('y', e.y1); RY[cl.r + cl.rs] = e.y1; }
        });
        fill(BX, node.cols); fill(BY, node.rows);
        var dw = function (R) { var w = []; for (var i = 0; i < R.length - 1; i++) w.push(R[i + 1] - R[i]); return w; };
        if (even) { evenRuns(BX, dw(RX), AX.x); evenRuns(BY, dw(RY), AX.y); }
        node.cols = weightsOf(BX, AX.x); node.rows = weightsOf(BY, AX.y);
        node.children.forEach(function (cl) { rebuild(cl.node, BX[Math.min(nc, cl.c)], BX[Math.min(nc, cl.c + cl.cs)], BY[Math.min(nr, cl.r)], BY[Math.min(nr, cl.r + cl.rs)]); });
        return;
      }
      var row = node.dir === 'row', axis = row ? 'x' : 'y', B = [row ? X0 : Y0];
      for (var i = 1; i < node.children.length; i++) B.push(unitsOf(axis, ext(node.children[i].node)[axis + '0']));
      B.push(row ? X1 : Y1);
      if (even) evenRuns(B, node.children.map(function (ch) { var e = ext(ch.node); return e[axis + '1'] - e[axis + '0']; }), AX[axis]);
      var w = weightsOf(B, AX[axis]);
      node.children.forEach(function (ch, i2) { ch.size = w[i2]; if (row) rebuild(ch.node, B[i2], B[i2 + 1], Y0, Y1); else rebuild(ch.node, X0, X1, B[i2], B[i2 + 1]); });
    }
    rebuild(tree, 0, AX.x.P * AX.x.s, 0, AX.y.P * AX.y.s);
    return bad ? { layout: null, reason: bad } : { layout: tree, tol: tol };
  }

  /**
   * Einrasten beim Ziehen eines Zwischenraums (Rastermodus). v = gewünschte Linie in px relativ zum Inhaltsanfang.
   * Ziele: Rasterlinien j/n und, als Magnet, Linien anderer Kacheln (magnets: [{u, px}], nur innerhalb von radius px).
   * Das nächste Ziel gewinnt. free (Shift): ganzes Pixel, kein Einrasten. lo/hi begrenzen in Einheiten.
   * Liefert { u, px, kind: 'grid' | 'line' | 'free', j }.
   */
  function dragTarget(ax, v, o) {
    o = o || {}; var cand = null;
    function take(c) { if (c.u < o.lo || c.u > o.hi) return; var d = Math.abs(v - c.px); if (!cand || d < cand.d) cand = Object.assign({ d: d }, c); }
    if (!o.free) {
      for (var j = 0; j <= ax.n; j++) take({ u: latticeUnits(ax, j, ax.n), px: latticePx(ax, j, ax.n), kind: 'grid', j: j });
      (o.magnets || []).forEach(function (m) { if (Math.abs(v - m.px) <= (o.radius || 0)) take({ u: m.u, px: m.px, kind: 'line', j: null }); });
    }
    if (!cand) {
      var p = Math.floor(v + 0.5), u = Math.min(o.hi, Math.max(o.lo, p * ax.s));
      return { u: u, px: unitPx(ax, u), kind: 'free', j: null };
    }
    return { u: cand.u, px: cand.px, kind: cand.kind, j: cand.j };
  }

  // ---- Grid als Rechtecke, Löschen mit Auffüllen (v0.12.1) ------------------------------
  // Ein Layout lässt sich als lückenlose Liste von Rechtecken im Gewichtsraum lesen (Grenzen = Teilsummen der Gewichte).
  // Aus solchen Rechtecken entsteht wieder ein Grid: Spuren sind die Abstände aller vorkommenden Kanten, ungenutzte Grenzen
  // fallen weg. Rechnet das Layout in Rastereinheiten (toLattice), sind alle Kanten ganze Zahlen und das Grid legt jede Kachel
  // auf dieselben Pixel wie vorher.
  function cumOf(arr) { var out = [0]; arr.forEach(function (v, i) { out.push(out[i] + v); }); return out; }
  function epsOf(boxes) { var m = 1; boxes.forEach(function (b) { m = Math.max(m, Math.abs(b.x1), Math.abs(b.y1)); }); return m * 1e-9; }
  /** Rechtecke {x0, x1, y0, y1, node} aller Kacheln eines Layouts über [x0; x1] × [y0; y1] (Blätter; Grids und Splits werden aufgelöst) */
  function layoutBoxes(node, x0, x1, y0, y1, out) {
    out = out || [];
    if (!node) return out;
    if (node.type === 'leaf' || !node.children) { out.push({ x0: x0, x1: x1, y0: y0, y1: y1, node: node }); return out; }
    var part = function (w, a, b) { var S = sum(w) || 1, C = cumOf(w); return C.map(function (c) { return a + (b - a) * c / S; }); };
    if (node.type === 'grid') {
      var X = part(node.cols, x0, x1), Y = part(node.rows, y0, y1), nc = node.cols.length, nr = node.rows.length;
      node.children.forEach(function (cl) { layoutBoxes(cl.node, X[Math.min(nc, cl.c)], X[Math.min(nc, cl.c + cl.cs)], Y[Math.min(nr, cl.r)], Y[Math.min(nr, cl.r + cl.rs)], out); });
      return out;
    }
    var row = node.dir === 'row', B = part(node.children.map(function (c) { return c.size; }), row ? x0 : y0, row ? x1 : y1);
    node.children.forEach(function (ch, i) { if (row) layoutBoxes(ch.node, B[i], B[i + 1], y0, y1, out); else layoutBoxes(ch.node, x0, x1, B[i], B[i + 1], out); });
    return out;
  }
  /** Direkte Zellen eines Grids als Rechtecke (Knoten bleiben, wie sie sind) */
  function gridBoxes(grid) {
    var X = cumOf(grid.cols), Y = cumOf(grid.rows), nc = grid.cols.length, nr = grid.rows.length;
    return grid.children.map(function (cl) { return { x0: X[Math.min(nc, cl.c)], x1: X[Math.min(nc, cl.c + cl.cs)], y0: Y[Math.min(nr, cl.r)], y1: Y[Math.min(nr, cl.r + cl.rs)], node: cl.node }; });
  }
  /** Lückenlose Rechtecke → Grid { id, type: 'grid', cols, rows, children }; ein einziges Rechteck → sein Knoten */
  function boxesToGrid(boxes, id) {
    if (boxes.length === 1) return boxes[0].node;
    var e = epsOf(boxes);
    var edges = function (key0, key1) { var v = []; boxes.forEach(function (b) { v.push(b[key0], b[key1]); }); v.sort(function (a, b) { return a - b; }); var out = []; v.forEach(function (x) { if (!out.length || x - out[out.length - 1] > e) out.push(x); }); return out; };
    var xs = edges('x0', 'x1'), ys = edges('y0', 'y1');
    var at = function (list, v) { for (var i = 0; i < list.length; i++) if (Math.abs(list[i] - v) <= e) return i; return -1; };
    var diffs = function (list) { var d = []; for (var i = 0; i < list.length - 1; i++) d.push(list[i + 1] - list[i]); return d; };
    var children = boxes.map(function (b) { var c = at(xs, b.x0), r = at(ys, b.y0); return { r: r, c: c, rs: at(ys, b.y1) - r, cs: at(xs, b.x1) - c, node: b.node }; });
    return { id: id, type: 'grid', cols: diffs(xs), rows: diffs(ys), children: children };
  }
  /**
   * Zelle idx eines Grids entfernen, die Nachbarn füllen den Platz (ein Grid mit Löchern gibt es nicht).
   * 1. Kette: Zellen mit genau derselben Höhe (bzw. Breite), die lückenlos an die Zelle anschließen, teilen sich die ganze Kette
   *    im alten Verhältnis (aus 4 gleichen KPIs werden 3 gleiche, wie im Teilungsbaum). Waagerecht zuerst.
   * 2. Seite: Zellen, die an einer Seite bündig anliegen und diese Seite genau abdecken, wachsen hinüber.
   * Andere Zellen und Linien bleiben stehen. Ganzzahlige Gewichte (Rastereinheiten) bleiben ganzzahlig.
   * Liefert { layout, how: 'row' | 'col' | 'left' | 'right' | 'top' | 'bottom' } oder null (Zelle lässt sich nicht lückenlos füllen).
   */
  function removeCell(grid, idx, id) {
    var boxes = gridBoxes(grid), D = boxes[idx]; if (!D || boxes.length < 2) return null;
    var e = epsOf(boxes), eq = function (a, b) { return Math.abs(a - b) <= e; };
    var ints = grid.cols.concat(grid.rows).every(function (v) { return Number.isInteger(v); });
    var rest = boxes.filter(function (b) { return b !== D; });
    function chain(horiz) {
      var a0 = horiz ? 'x0' : 'y0', a1 = horiz ? 'x1' : 'y1', b0 = horiz ? 'y0' : 'x0', b1 = horiz ? 'y1' : 'x1';
      var band = boxes.filter(function (b) { return eq(b[b0], D[b0]) && eq(b[b1], D[b1]); });
      var run = [D], cur;
      cur = D; for (;;) { var l = band.filter(function (b) { return run.indexOf(b) < 0 && eq(b[a1], cur[a0]); })[0]; if (!l) break; run.unshift(l); cur = l; }
      cur = D; for (;;) { var r = band.filter(function (b) { return run.indexOf(b) < 0 && eq(b[a0], cur[a1]); })[0]; if (!r) break; run.push(r); cur = r; }
      var keep = run.filter(function (b) { return b !== D; }); if (!keep.length) return false;
      var start = run[0][a0], end = run[run.length - 1][a1], had = sum(keep.map(function (b) { return b[a1] - b[a0]; }));
      var acc = 0, pos = start;
      keep.forEach(function (b, i) {
        acc += b[a1] - b[a0];
        var to = i === keep.length - 1 ? end : start + (end - start) * acc / had;
        if (ints) to = Math.round(to);
        b[a0] = pos; b[a1] = to; pos = to;
      });
      return true;
    }
    function side(name) {
      var horiz = name === 'left' || name === 'right', a0 = horiz ? 'x0' : 'y0', a1 = horiz ? 'x1' : 'y1', b0 = horiz ? 'y0' : 'x0', b1 = horiz ? 'y1' : 'x1';
      var before = name === 'left' || name === 'top';
      var grp = rest.filter(function (b) { return (before ? eq(b[a1], D[a0]) : eq(b[a0], D[a1])) && b[b0] >= D[b0] - e && b[b1] <= D[b1] + e; });
      if (!grp.length) return false;
      grp.sort(function (p, q) { return p[b0] - q[b0]; });
      var at = D[b0]; for (var i = 0; i < grp.length; i++) { if (!eq(grp[i][b0], at)) return false; at = grp[i][b1]; }
      if (!eq(at, D[b1])) return false;
      grp.forEach(function (b) { if (before) b[a1] = D[a1]; else b[a0] = D[a0]; });
      return true;
    }
    var how = chain(true) ? 'row' : chain(false) ? 'col' : null;
    if (!how) { var sides = ['left', 'right', 'top', 'bottom']; for (var s = 0; s < sides.length && !how; s++) if (side(sides[s])) how = sides[s]; }
    if (!how) return null;
    return { layout: boxesToGrid(rest, id || grid.id), how: how };
  }

  var api = { check: check, snap: snap, marginFix: marginFix, regressions: regressions, treeToGrid: treeToGrid, treeShape: treeShape, equalizeNearGroups: equalizeNearGroups, tracksNear: tracksNear, checkLattice: checkLattice, TOL: TOL,
    axisOf: axisOf, unitPx: unitPx, snapUnits: snapUnits, toLattice: toLattice, dragTarget: dragTarget,
    layoutBoxes: layoutBoxes, gridBoxes: gridBoxes, boxesToGrid: boxesToGrid, removeCell: removeCell };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.MK_GRIDCHECK = api;
})(typeof window !== 'undefined' ? window : globalThis);
