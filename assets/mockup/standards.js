/* MockupKitchen · Bestehendes Projekt in die DatenWG-Standards bringen (ab 0.16.0)
 *
 * Einstieg „Bestehendes Projekt“: ein PBIP (pbir-import.js) oder eine Fabric App (rayfin-import.js) wird eingelesen, danach
 * zeigt dieser Dialog, was vom DatenWG-Standard abweicht, und bringt es auf Wunsch dorthin:
 *   Rahmen   Kopfband, Navigation, Filterpanel, Fußleiste, Pixelraster (12 Spalten), Zwischenraum 12 und die Farben der
 *            Oberfläche „Kitchen“. Fabric App: Navigation und Filter im Burger-Menü (wie appmode.js). Die Farben sind
 *            abwählbar: dann bleibt die Gestaltung des Berichts (Kunden-CI).
 *   Visuals  je native Kachel ein Vorschlag aus dem Katalog: Säulen und Balken werden ChartKitchen mit Szenario-Notation,
 *            Kreise und Ringe werden Balken, Karten und Tachos werden KPI-Karten, eine Matrix mit Kontenzeilen wird die GuV
 *            (P&L Statement byDatenWG). Felder bleiben gebunden, Vergleichskennzahlen (PY, PL, BU, FC) werden zur Referenz;
 *            fehlt eine, schlägt das Modell eine passende vor („Umsatz VJ“ zu „Umsatz“). Vorschläge mit verlorenen Feldern
 *            sind nicht vorgewählt.
 *   Slicer   Slicer auf der Seite wandern ins Filterpanel (Fabric App: ins Burger-Menü).
 * Jeder Punkt lässt sich einzeln abwählen. Übernehmen ist ein Rückgängig-Schritt (Strg+Z); Knopf und Meldung zählen gleich.
 *
 * Das Original im Projekt bleibt unberührt: gerahmte Seiten und Kacheln verlieren ihre Zuordnung zum Bericht (pbir) und
 * merken sich die Herkunft in framedFrom. Ein späterer Deploy legt sie deshalb als neue Seiten an, mit eindeutigem Namenszusatz
 * „(Standard)“, „(Standard 2)“ … Gerahmt werden nur Seiten, die sich ändern: Rahmen, Abstände und Farben gelten für alle
 * Seiten, umgestellte Visuals und geschlossene Lücken nur für ihre Seite.
 * Vorher und nachher: vor dem Übernehmen wird jede Seite als Bild (MK_PNG.pageSvg, ohne Editor-Markierungen) festgehalten und
 * danach neben der gerahmten Seite gezeigt, je Seite das erste Original. Nach Strg+Z verschwindet der Vergleich. Nur im Speicher.
 *
 * Rein (ohne DOM, Node-Test standards-test.js):
 *   MK_STD.suggest(visual, env)      → Vorschlag { code, from, to, engine, roles, scenario, dropped, added } oder null
 *   MK_STD.check(state, env)         → { frame:[…], pages:[{ id, name, items:[…] }], counts }
 *   MK_STD.applyFrame(state, opts)   → Rahmen setzen (ohne Raster und Farben, die macht frame() über MK)
 *   MK_STD.convert(visual, sug, env) → neues Visual (Rollen umgehängt)
 *   MK_STD.framedNames(pages, ids), framedName(name), warnHints(warnings), extMeasures(state)
 * Oberfläche (mit window.MK): MK_STD.open(opts), importDir(handle, { open, model }), errText(error), frame(), compare().
 * Der Knopf „In Standards bringen …“ steht im Reiter Zonen (auch im Einfach-Modus).
 */
(function (root) {
  'use strict';
  if (root.MK_STD) return;

  // ------------------------------------------------------------------ Regeln (rein)
  // Zeit: Wörter des Namens (camelCase und Trennzeichen getrennt), englische Wörter ganz, deutsche auch als Teil einer Zusammensetzung
  // (Monatsname, Kalenderwoche, Geschäftsjahr). „Quartier“, „Update“, „Candidate“ und „Datenquelle“ sind keine Zeit (Review W4).
  const TIME_WORDS = new Set(['date', 'dates', 'datetime', 'datekey', 'datum', 'day', 'days', 'tag', 'tage', 'week', 'weeks', 'weekday', 'weeknum', 'woche', 'kw',
    'month', 'months', 'monthname', 'monat', 'quarter', 'quartal', 'qtr', 'year', 'years', 'yearmonth', 'jahr', 'period', 'periode', 'calendar', 'kalender',
    'fy', 'ytd', 'mtd', 'qtd', 'ym', 'yyyymm']);
  const TIME_DE = /^(monat|jahr|quartal|woche|kalender|periode|datum)|(jahr|monat|quartal|woche|datum|periode|tag)$/;
  const wordsOf = s => String(s || '').replace(/([a-zäöüß0-9])([A-ZÄÖÜ])/g, '$1 $2').toLowerCase().split(/[^a-zäöüß0-9]+/).filter(Boolean);
  const timeName = s => wordsOf(s).some(w => TIME_WORDS.has(w) || TIME_DE.test(w));
  // Kontenzeilen für die GuV: nur eine echte Kontendimension. „Key Account“ (CRM), „Bestellposition“ oder eine Tabelle „Accounts“ sind keine (W4)
  const PNL_ROWS_RX = /(konto|konten|guv|g\+v|g&v|p&l|pnl|profit ?(and|&) ?loss|bilanz|kostenart|cost ?type|gl ?account|chart ?of ?accounts|dim ?account|account ?(level|ebene|group|gruppe|class|klasse|hierarchy|hierarchie))/i;
  // Abweichung: Δ, delta, diff, abw, vs, var irgendwo im Namen als eigenes Wort („Umsatz Δ VJ“, „Abw. Plan“, „Umsatz vs VJ“, W3)
  const DELTA_RX = /Δ|(^|[^a-zäöüß])(delta|diff|differenz|abw|abweichung|vs|var|varianz|variance)([^a-zäöüß]|$)/i;
  // Quote, Anteil, Rate, %: eine Kennzahl für sich („Marge %“, „Marktanteil“), wenn es dieselbe mit Szenario-Zusatz gibt („Marge % Plan“);
  // mit Szenario-Zusatz („Umsatz VJ %“) oder ohne Basisvariante eine Abweichung
  const RATIO_RX = /(%|pct|quote|rate|anteil)$/i;
  const BASES = ['PY', 'PL', 'BU', 'FC'];
  const GUTTER = 12;   // Zwischenraum im DatenWG-Standard (wie ein neues Projekt, app.js defaultState)
  const SUFFIX = ' (Standard)';   // eine Schreibweise in DE und EN, die dwg und der Skill kennen (H3)
  const FRAMED_RX = / \(standard(?: \d+)?\)$/i;
  // native Art → Code des Vorschlags (Text in i18n std.why.<code>)
  const CODES = { ncolumn: 'ck', nbar: 'ck', nline: 'ck', stackcol: 'ck', stackbar: 'ck', colline: 'ck', waterfall: 'ck', scatter: 'ck', heatmap: 'ck', tree: 'ck', area: 'ck', kpi: 'ck', table: 'ck',
    pie: 'pie', ndonut: 'pie', treemap: 'pie', card: 'kpi', multirow: 'kpi', gauge: 'gauge', matrix: 'matrix' };

  // Implizites Measure (Spalte mit Aggregation aus dem PBIR, z. B. Summe von Betrag) zählt wie ein Measure (Review W2)
  const isMeas = f => !!f && (f.kind === 'measure' || f.agg != null);
  function fieldsOf(v, kind) {
    const out = [], seen = {}, want = kind === 'measure';
    const order = want ? ['ac', 'indicator', 'y', 'values', 'ref', 'goal', 'x', 'size'] : ['category', 'rows', 'field', 'series', 'columns', 'subcategory'];
    order.concat(Object.keys(v.roles || {})).forEach(k => (v.roles && v.roles[k] || []).forEach(f => {
      if (!f || isMeas(f) !== want) return; const id = f.table + '|' + f.name; if (seen[id]) return; seen[id] = 1; out.push(f);
    }));
    return out;
  }
  function colInfo(f, model) {
    const t = model && (model.tables || []).find(x => x.name === f.table);
    return t ? (t.columns || []).find(c => c.name === f.name) || null : null;
  }
  // Datentyp aus dem Modell zuerst (Datum), sonst der Name
  const isTime = (f, model) => { const c = colInfo(f, model); if (c && /date|time/i.test(c.type || '')) return true; return timeName(f.name); };
  function scenOf(s, env) {
    if (env && typeof env.basisOf === 'function') { const b = env.basisOf(s, true); if (b) return b; }
    if (/(^|[^a-z])(py|vj|vorjahr|prior year|previous year|last year|ly)([^a-z]|$)/i.test(s)) return 'PY';
    if (/(^|[^a-z])(bu|budget)([^a-z]|$)/i.test(s)) return 'BU';
    if (/(^|[^a-z])(fc|forecast|prognose|hochrechnung)([^a-z]|$)/i.test(s)) return 'FC';
    if (/(^|[^a-z])(pl|plan|target|ziel)([^a-z]|$)/i.test(s)) return 'PL';
    return null;
  }
  // Rolle einer Kennzahl nach dem Namen: 'delta', ein Szenario (PY, PL, BU, FC) oder null (Ist). peers: die Namen der anderen Kennzahlen
  // derselben Kachel, an ihnen hängt, ob „Marge %“ eine Kennzahl oder eine Abweichung ist.
  function basisOf(name, env, peers) {
    const s = String(name || '').trim();
    if (DELTA_RX.test(s)) return 'delta';
    const sc = scenOf(s, env);
    if (RATIO_RX.test(s)) {
      if (sc) return 'delta';
      const variant = (peers || []).some(p => { p = String(p || '').trim(); return p !== s && p.indexOf(s) === 0 && BASES.indexOf(scenOf(p.slice(s.length), env)) >= 0; });
      return variant ? null : 'delta';
    }
    return sc;
  }

  // Ziel-Art für eine native Kachel, null = kein Vorschlag (Slicer, Text, Bild, Knopf, Karte, Zerlegungsbaum, schon ChartKitchen …)
  function targetOf(v, env) {
    const cat = env.catalog, def = cat && cat.byId[v.kind];
    if (!def || v.engine !== 'native') return null;
    const cols = fieldsOf(v, 'column'), meas = fieldsOf(v, 'measure');
    const k = v.kind;
    if (k === 'ncolumn') return cols[0] && isTime(cols[0], env.model) ? 'columns' : 'bars';
    if (k === 'nbar') return 'bars';
    if (k === 'nline') return 'line';
    if (k === 'pie' || k === 'ndonut' || k === 'treemap') return 'bars';
    if (k === 'card' || k === 'multirow' || k === 'gauge') return meas.length ? 'kpi' : null;
    if (k === 'matrix') {
      if (!meas.length) return null;
      const rowsPnl = cols.some(f => PNL_ROWS_RX.test(f.name) || PNL_ROWS_RX.test(f.table));
      return rowsPnl && cat.byId.pnl ? 'pnl' : 'table';
    }
    if (k === 'table') return meas.length ? 'table' : null;
    if (k === 'area') return (v.roles.series || []).length ? 'areastack' : 'line';
    // gleiche Art, ChartKitchen statt Standard-Visual
    if ((def.engines || []).indexOf('ck') >= 0) return k;
    return null;
  }

  // Vergleichskennzahl aus dem Modell, die zur Hauptkennzahl passt („Umsatz“ → „Umsatz VJ“, dann Plan, Budget, Forecast; W19)
  function refFromModel(main, env, used) {
    const ms = []; ((env.model || {}).tables || []).forEach(tb => (tb.measures || []).forEach(m => { const nm = (m && m.name) || m; if (typeof nm === 'string') ms.push({ table: tb.name, name: nm }); }));
    const base = String(main.name || '').trim(); if (!base) return null;
    let best = null, rank = Infinity;
    ms.forEach(m => {
      if (m.name === base || used[m.table + '|' + m.name] || m.name.indexOf(base) !== 0 || !/^[\s_-]/.test(m.name.slice(base.length))) return;
      const b = basisOf(m.name, env), r = BASES.indexOf(b); if (r < 0) return;
      const r2 = ['PY', 'PL', 'BU', 'FC'].indexOf(b); if (r2 < rank) { rank = r2; best = m; }
    });
    return best ? { table: best.table, name: best.name, kind: 'measure', isNew: false } : null;
  }

  function suggest(v, env) {
    if (!v || !env || !env.catalog) return null;
    const to = targetOf(v, env); if (!to) return null;
    const def = env.catalog.byId[to]; if (!def) return null;
    // Nullvorschlag (gleiche Art, gleiche Umsetzung) weglassen (W19)
    if (to === v.kind && def.engine === v.engine) return null;
    const R = v.roles || {};
    const cols = fieldsOf(v, 'column'), meas = fieldsOf(v, 'measure');
    const peers = meas.map(f => f.name);
    const bas = new Map(meas.map(f => [f, basisOf(f.name, env, peers)]));
    // Rollen aus dem PBIR zuerst (Y/Indikator gegen TargetValue/Ziel/Y2), dann die Namen (W3)
    const exMain = ['ac', 'indicator', 'y'].reduce((a, k) => a.concat((R[k] || []).filter(isMeas)), []);
    const exRef = ['ref', 'goal'].reduce((a, k) => a.concat((R[k] || []).filter(isMeas)), []);
    const main = exMain.find(f => !bas.get(f)) || meas.find(f => !bas.get(f) && exRef.indexOf(f) < 0) || exMain.find(f => bas.get(f) !== 'delta') || meas.find(f => bas.get(f) !== 'delta' && exRef.indexOf(f) < 0) || meas[0] || null;
    const refs = exRef.filter(f => f !== main && bas.get(f) !== 'delta').concat(meas.filter(f => f !== main && exRef.indexOf(f) < 0 && BASES.indexOf(bas.get(f)) >= 0));
    // Szenario einer Referenz: aus dem Namen, eine Zielgröße aus dem PBIR ohne Zusatz gilt als Plan
    const baseOf = f => { const b = bas.get(f) || basisOf(f.name, env); return BASES.indexOf(b) >= 0 ? b : exRef.indexOf(f) >= 0 ? 'PL' : null; };
    const roles = {}, used = {};
    // Ein Feld nur einmal: auch wenn es im alten Visual in zwei Rollen stand (z. B. Zeilen und Kategorie der Tabelle)
    const take = (key, list, max) => { const l = []; list.forEach(f => { const k = f && f.table + '|' + f.name; if (f && !used[k] && l.length < (max == null ? Infinity : max)) { used[k] = 1; l.push(f); } }); if (l.length) roles[key] = l; };
    const timeCol = cols.find(f => isTime(f, env.model));
    let added = [];
    (def.roles || []).forEach(r => {
      const old = R[r.key] || [];
      const colsOf = list => list.filter(f => f && !isMeas(f));
      if (r.key === 'category') take('category', r.labelKey === 'time' && timeCol ? [timeCol].concat(cols) : colsOf((R.category || []).concat(R.rows || [], R.field || [])).concat(cols), r.max);
      else if (r.key === 'series') take('series', colsOf(R.series || []), r.max);
      else if (r.key === 'subcategory') take('subcategory', colsOf((R.subcategory || []).concat(R.columns || [])), r.max);
      else if (r.key === 'rows') take('rows', colsOf((R.rows || []).concat(R.category || [])).concat(cols), r.max);
      else if (r.key === 'columns') take('columns', colsOf(R.columns || []), r.max);
      else if (r.key === 'ac' || r.key === 'indicator') take(r.key, main ? [main] : [], r.max);
      else if (r.key === 'ref' || r.key === 'goal') {
        take(r.key, refs, r.max);
        // keine Vergleichskennzahl in der Kachel: passende aus dem Modell vorschlagen (z. B. „Umsatz VJ“ zu „Umsatz“)
        if (!roles[r.key] && main && env.model) { const f = refFromModel(main, env, used); if (f) { take(r.key, [f], r.max); added.push(f.name); bas.set(f, basisOf(f.name, env)); } }
      }
      else if (r.key === 'values') take('values', meas, r.max);
      else if (old.length) take(r.key, old, r.max);
    });
    const refList = roles.ref || roles.goal || [];
    const bases = refList.map(baseOf).filter((b, i, a) => b && a.indexOf(b) === i);
    const scenario = ['AC'].concat(bases).join('/');
    const dropped = meas.concat(cols).filter(f => !used[f.table + '|' + f.name]).map(f => f.name);
    const code = to === 'pnl' ? 'pnl' : (CODES[v.kind] || 'ck');
    return { code, from: v.kind, fromEngine: v.engine, to, engine: def.engine, roles, scenario, dropped, added, same: to === v.kind };
  }

  function convert(v, sug, env) {
    const out = Object.assign({}, v, { kind: sug.to, engine: sug.engine, roles: JSON.parse(JSON.stringify(sug.roles)), scenario: sug.scenario });
    delete out.pbir; delete out.slicerType;
    out.framedFrom = Object.assign({ kind: v.kind }, v.pbir ? { page: v.pbir.page, visual: v.pbir.visual, type: v.pbir.type } : {});
    if (sug.dropped && sug.dropped.length && env && env.t) out.notes = [v.notes || '', env.t('std.dropped', { f: sug.dropped.join(', ') })].filter(Boolean).join('\n');
    return env && typeof env.normVisual === 'function' ? env.normVisual(out) : out;
  }

  const leavesOf = (node, out) => { out = out || []; if (!node) return out; if (node.type === 'leaf') out.push(node); else (node.children || []).forEach(c => leavesOf(c.node, out)); return out; };
  const slicerField = v => { if (!v || !/slicer/i.test(v.kind || '')) return null; const r = v.roles || {}; const f = (r.field || r.category || r.values || [])[0]; return f || null; };

  // Navigation und Filter je Ziel: Power BI Reiter im Kopfband und Filterpanel, Fabric App Burger-Menü für beides (wie appmode.js applyTarget)
  const navPosOf = c => c.navPos || ((c.header || {}).navOn === false ? 'off' : 'header');
  function navOk(c, app) {
    const p = navPosOf(c), h = c.header || {};
    if (c.nav && c.nav.on) return true;
    if (app) return p === 'burger';
    return (p === 'header' && !!h.on) || (p === 'footer' && !!(c.footer && c.footer.on)) || p === 'tabs' || p === 'burger';
  }
  const filterOk = (c, app) => !!(c.filter && c.filter.on && (!app || c.filter.side === 'burger'));

  // Rahmen: was fehlt gegenüber dem DatenWG-Standard. opts.target: 'app' für eine Fabric App
  function frameFindings(S, opts) {
    opts = opts || {}; const app = (opts.target || S.target) === 'app';
    const c = S.chrome || {}, h = c.header || {}, out = [];
    const multi = (S.pages || []).length > 1;
    if (!h.on) out.push({ code: 'header' });
    if (multi && !navOk(c, app)) out.push({ code: 'nav' });
    if (!filterOk(c, app)) out.push({ code: 'filter' });
    if (!(c.footer && c.footer.on)) out.push({ code: 'footer' });
    if (!(S.pixel && S.pixel.mode === 'lattice') || opts.gridIssues) out.push({ code: 'grid' });
    // Zwischenraum: ein eingelesener Bericht bringt seinen mit (oft 0 px, Kacheln aneinander), der Standard sind 12 (W7)
    if (S.spacing && typeof S.spacing.gutter === 'number' && S.spacing.gutter !== GUTTER) out.push({ code: 'gutter', g: Math.round(S.spacing.gutter * 10) / 10 });
    const gaps = (S.pages || []).reduce((a, p) => a + (p.layout && p.layout.type !== 'leaf' ? leavesOf(p.layout).filter(l => !l.visual).length : 0), 0);
    if (gaps) out.push({ code: 'gaps', n: gaps });
    const d = S.design || {};
    if (d.surface !== 'kitchen' || d.header !== 'light' || d.tile !== 'border') out.push({ code: 'colors' });
    return out;
  }

  function check(S, env) {
    env = env || {};
    const pages = (S.pages || []).map(p => {
      const items = [];
      leavesOf(p.layout).forEach(l => {
        const v = l.visual; if (!v) return;
        const sf = slicerField(v);
        if (sf) { items.push({ type: 'slicer', page: p.id, tile: l.id, title: v.title || sf.name, field: sf, slicerType: v.slicerType || 'dropdown' }); return; }
        const sug = suggest(v, env);
        if (sug) items.push({ type: 'visual', page: p.id, tile: l.id, title: v.title || '', sug });
      });
      return { id: p.id, name: p.name, items };
    });
    const frame = frameFindings(S, { gridIssues: env.gridIssues, target: env.target });
    const n = pages.reduce((a, p) => a + p.items.length, 0);
    return { frame, pages, counts: { frame: frame.length, visuals: pages.reduce((a, p) => a + p.items.filter(i => i.type === 'visual').length, 0), slicers: pages.reduce((a, p) => a + p.items.filter(i => i.type === 'slicer').length, 0), total: frame.length + n } };
  }

  // Rahmen nach DatenWG-Standard (die Maße wie ein neues Projekt in app.js defaultState). Raster und Farben setzt frame() über MK.
  // opts.only: Codes der gewählten Punkte, opts.target: 'app' (Fabric App: Burger-Menü, App-Leiste), opts.footerText
  function applyFrame(S, opts) {
    opts = opts || {}; const on = k => !opts.only || opts.only.indexOf(k) >= 0; const app = (opts.target || S.target) === 'app';
    const c = S.chrome = S.chrome || {};
    const h = c.header = Object.assign({ on: false, h: 56, logoPos: 'left', title: '', sub: '', navAuto: true, navOn: true, nav: [] }, c.header || {});
    if (on('header') && !h.on) { h.on = true; h.h = app ? Math.max(+h.h || 56, 64) : (h.h || 56); }
    // Standardtexte eines frischen Projekts („Management Report“) gelten nicht für einen eingelesenen Bericht
    if (on('header') && (!h.title || (h.dflt && h.dflt.title))) { h.title = S.name || ''; if (h.dflt) delete h.dflt.title; }
    if (on('header') && h.dflt && h.dflt.sub) { h.sub = ''; delete h.dflt.sub; }
    // Navigation: die Position zählt (navPos geht in app.js vor header.navOn, der Import setzt sie auf off; W1)
    if (on('nav') && (S.pages || []).length > 1 && !navOk(c, app)) {
      if (app) { c.navPos = 'burger'; h.navOn = false; }
      else if (h.on) { c.navPos = 'header'; h.navOn = true; h.navAuto = true; }
      else c.nav = Object.assign({}, c.nav || {}, { on: true, w: (c.nav && c.nav.w) || 64 });
    }
    c.filter = Object.assign({ on: false, side: 'right', w: 200, topH: 56, collapsible: false, fields: [] }, c.filter || {});
    if (on('filter') && !filterOk(c, app)) { c.filter.on = true; c.filter.side = app ? 'burger' : (c.filter.side || 'right'); c.filter.w = c.filter.w || 200; }
    c.footer = Object.assign({ on: false, h: 24, text: '' }, c.footer || {});
    if (on('footer') && !c.footer.on) { c.footer.on = true; c.footer.h = c.footer.h || 24; }
    if (on('footer') && opts.footerText && (!c.footer.text || (c.footer.dflt && c.footer.dflt.text))) { c.footer.text = opts.footerText; if (c.footer.dflt) delete c.footer.dflt.text; }
    if (on('gutter') && opts.only) S.spacing = Object.assign({}, S.spacing || {}, { gutter: GUTTER });
    return S;
  }

  // Seitennamen für gerahmte Seiten: Zusatz „(Standard)“, eindeutig gegen alle Seiten („Übersicht (Standard 2)“, H3). Seiten mit
  // framedFrom sind schon gerahmt und behalten ihren Namen. Eine eingelesene Seite, die schon so heißt (aus einem früheren Bau),
  // bekommt die nächste freie Nummer statt eines doppelten Zusatzes. Liefert { <Seiten-ID>: neuer Name }.
  function framedNames(pages, ids) {
    const taken = new Set((pages || []).map(p => p.name)); const out = {};
    (pages || []).forEach(p => {
      if (ids.indexOf(p.id) < 0 || p.framedFrom) return;
      const base = String(p.name == null ? '' : p.name).replace(FRAMED_RX, '');
      let nm = base + SUFFIX, i = 2;
      while (taken.has(nm)) nm = base + ' (Standard ' + (i++) + ')';
      taken.add(nm); out[p.id] = nm;
    });
    return out;
  }
  // Name der gerahmten Fabric App: „Vertrieb“ → „Vertrieb (Standard)“, „Vertrieb (Standard)“ → „Vertrieb (Standard 2)“ (das Original bleibt)
  function framedName(name) {
    const m = / \(standard(?: (\d+))?\)$/i.exec(name || '');
    return m ? name.slice(0, m.index) + ' (Standard ' + ((+m[1] || 1) + 1) + ')' : (name || 'App') + SUFFIX;
  }

  // Hinweise aus dem Einlesen (MK_PBIR-Warnungen): gruppiert, mit Seite und Titel; Deko (Formen, Linien) zählt nicht (W8)
  function warnHints(ws) {
    const out = []; ws = ws || [];
    const lbl = w => (w.pageName ? w.pageName + ': ' : '') + (w.title || w.vtype || w.visual || '?');
    const list = (l, lb) => { const names = l.map(lb || lbl).filter((x, i, a) => a.indexOf(x) === i); return names.slice(0, 6).join(', ') + (names.length > 6 ? ', …' : ''); };
    const group = (code, pred, lb) => { const l = ws.filter(pred); if (l.length) out.push({ code, key: 'std.w.' + code, vars: { n: l.length, list: list(l, lb) } }); };
    group('overlap', w => w.code === 'VISUAL_OVERLAP');
    group('hidden', w => w.code === 'VISUAL_SKIPPED' && w.hidden);
    group('skipped', w => w.code === 'VISUAL_SKIPPED' && !w.hidden && w.decor === false);
    group('unknown', w => w.code === 'VISUAL_UNKNOWN');
    group('unmapped', w => w.code === 'FIELDS_UNMAPPED');
    group('order', w => w.code === 'TILE_ORDER');                                       // Fabric App: Chart nur nach Reihenfolge zugeordnet
    group('limit', w => /^(PAGES_LIMIT|VISUALS_LIMIT|DIR_LIMIT)$/.test(w.code || ''), w => w.text || w.code);   // sehr großer Bericht
    return out;
  }
  // Bericht-Measures (nur im Bericht angelegt, B23): Namen aus allen Kacheln
  function extMeasures(S) {
    const out = [];
    (S.pages || []).forEach(p => leavesOf(p.layout).forEach(l => { const v = l.visual; if (!v) return; Object.keys(v.roles || {}).forEach(k => (v.roles[k] || []).forEach(f => { if (f && f.ext && out.indexOf(f.name) < 0) out.push(f.name); })); }));
    return out;
  }

  const API = { suggest, convert, check, applyFrame, frameFindings, basisOf, isTime, targetOf, leavesOf, framedNames, framedName, warnHints, extMeasures, SUFFIX, GUTTER };
  root.MK_STD = API;


  // ------------------------------------------------------------------ Oberfläche
  const MK = root.MK, I = root.MK_I18N;
  if (!MK || !I || typeof document === 'undefined' || !document.body) return;
  const t = (k, v) => I.t(k, v);
  const has = k => (typeof I.has === 'function' ? I.has(k) : false);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const $ = (s, r) => (r || document).querySelector(s);

  Object.assign(I.dict.de, {
    'std.h': 'In DatenWG-Standards bringen', 'std.p': '{p} Seite(n), {n} Kachel(n) aus „{r}“. Das Original im Projekt bleibt, wie es ist. Geänderte Seiten kommen als neue Seiten dazu.',
    'std.frame': 'Rahmen', 'std.visuals': 'Visuals', 'std.none': 'Alles im Standard, hier gibt es nichts zu tun.',
    'std.f.header': 'Kopfband mit Titel', 'std.f.header.s': 'Titel und Untertitel oben, auf allen Seiten gleich.',
    'std.f.header.app': 'App-Leiste mit Titel', 'std.f.header.app.s': 'Der Name der App steht oben, auf allen Seiten gleich.',
    'std.f.nav': 'Navigation zwischen den Seiten', 'std.f.nav.s': 'Reiter im Kopfband für alle Seiten.',
    'std.f.nav.app': 'Navigation im Burger-Menü', 'std.f.nav.app.s': 'Die Seiten der App stehen im Burger-Menü.',
    'std.f.filter': 'Filterpanel rechts', 'std.f.filter.s': 'Slicer gehören ins Panel, nicht auf die Fläche.',
    'std.f.filter.app': 'Filter im Burger-Menü', 'std.f.filter.app.s': 'Slicer gehören ins Menü, nicht auf die Fläche.',
    'std.f.footer': 'Fußleiste mit Quelle und Stand', 'std.f.footer.s': 'Woher die Zahlen kommen und wie aktuell sie sind.',
    'std.f.grid': 'Pixelraster mit 12 Spalten', 'std.f.grid.s': 'Gleiche Abstände, Kanten auf dem Raster.',
    'std.f.gutter': 'Zwischenraum 12 px', 'std.f.gutter.s': 'Jetzt {g} px zwischen den Kacheln. Gleiche Abstände machen die Seite ruhig.',
    'std.f.colors': 'Farben DatenWG', 'std.f.colors.s': 'Oberfläche „Kitchen“. Abwählen, um die Farben des Berichts (Kunden-CI) zu behalten.',
    'std.f.colors.app.s': 'Oberfläche „Kitchen“. Abwählen, um die Farben der App (Kunden-CI) zu behalten.',
    'std.f.gaps': 'Lücken schließen', 'std.f.gaps.s': '{n} leere Fläche(n) auf den Seiten, die Nachbarn füllen den Platz.',
    'std.why.ck': 'ChartKitchen mit Szenario-Notation {s}', 'std.why.ck0': 'ChartKitchen statt Standard-Visual. Eine Vergleichskennzahl (z. B. Vorjahr) fehlt noch',
    'std.why.kpi0': 'KPI-Karte (ChartKitchen). Eine Vergleichskennzahl (z. B. Vorjahr) fehlt noch',
    'std.why.pie': 'Balken statt Kreis: Längen lassen sich genauer vergleichen als Winkel',
    'std.why.kpi': 'KPI-Karte (ChartKitchen) mit Vergleich {s}', 'std.why.gauge': 'KPI-Karte statt Tacho: Wert und Abweichung auf einen Blick',
    'std.why.matrix': 'Tabelle mit Abweichungen (ChartKitchen)', 'std.why.pnl': 'GuV mit P&L Statement byDatenWG, Kontenzeilen erkannt',
    'std.added': 'Vergleich „{f}“ aus dem Modell ergänzt', 'std.lossy': 'Deshalb nicht vorgewählt',
    'std.from.table': 'Tabelle (nativ)', 'std.from.kpi': 'KPI (nativ)', 'std.native': 'nativ',
    'std.slicer': 'Slicer „{f}“ ins Filterpanel', 'std.slicer.app': 'Slicer „{f}“ ins Burger-Menü', 'std.noTitle': 'ohne Titel',
    'std.dropped': 'Beim Umstellen auf den Standard nicht übernommen: {f}',
    'std.all': 'Alle', 'std.noneSel': 'Keine',
    'std.go': 'Auswahl übernehmen ({n})', 'std.later': 'Nur ansehen, nichts ändern', 'std.close': 'Zum Editor',
    'std.done': 'In Standards gebracht: {n} Änderung(en). Strg+Z nimmt alles zurück.', 'std.suffix': ' (Standard)',
    'std.cmp.h': 'Vorher und nachher', 'std.cmp.p': 'Links der eingelesene Bericht, rechts die neue Seite im Standard. Bild anklicken zum Vergrößern.',
    'std.cmp.p.app': 'Links die eingelesene App, rechts die neue Seite im Standard. Bild anklicken zum Vergrößern.',
    'std.cmp.before': 'Vorher', 'std.cmp.after': 'Nachher', 'std.cmp.zoom': 'Größer oder kleiner zeigen',
    'std.undo': 'Rückgängig', 'std.cmp.btn': 'Vorher und nachher', 'std.footer': 'Quelle: {s}',
    'std.hints': 'Hinweise zum Einlesen', 'std.sec': 'Standards', 'std.secHint': 'Prüft Rahmen, Raster, Farben und Visuals gegen den DatenWG-Standard und schlägt Änderungen vor.', 'std.btn': 'In Standards bringen …',
    'std.w.overlap': '{n} Kachel(n) lagen übereinander und fehlen hier: {list}', 'std.w.hidden': '{n} ausgeblendete Kachel(n) nicht übernommen: {list}',
    'std.w.skipped': '{n} Kachel(n) nicht übernommen: {list}', 'std.w.unknown': '{n} Kachel(n) mit unbekanntem Typ, als allgemeine Kachel übernommen: {list}',
    'std.w.unmapped': '{n} Kachel(n) mit Feldern ohne passende Rolle: {list}',
    'std.w.order': '{n} Kachel(n) nur nach der Reihenfolge im Code einem Chart zugeordnet, weil Abfrage und Chart keinen gemeinsamen Namen haben. Bitte die Kachelart prüfen: {list}',
    'std.w.limit': 'Sehr großer Bericht: {n}-mal nicht alles gelesen (Grenze für Seiten, Visuals oder Ordnereinträge). Betroffen: {list}',
    'std.w.ext': 'Nur im Bericht angelegte Measures, nicht im Modell: {list}. Für den Standard gehören sie ins Modell.',
    'std.w.noModel': 'Kein Datenmodell im Ordner. Die Felder werden deshalb nicht gegen ein Modell geprüft.',
    'std.w.reportDir': 'Du hast den Berichtsordner (.Report) gewählt. Mit dem Ordner darüber liest MockupKitchen auch das Datenmodell.',
    'std.err.modelDir': '„{f}“ ist der Ordner des Datenmodells. Wähle den Projektordner darüber.',
    'std.err.noReport': 'In diesem Ordner liegt kein Power-BI-Bericht und keine Fabric App. Wähle den Projektordner, in dem die Datei .pbip liegt.',
    'std.err.oldFormat': 'Der Bericht ist noch im alten Format gespeichert. In Power BI Desktop das PBIR-Format einschalten (Optionen, Vorschaufeatures) und einmal speichern.',
    'std.err.noPages': 'Der Bericht hat keine Seiten, die MockupKitchen lesen kann.', 'std.err.other': 'Einlesen hat nicht geklappt: {msg}',
    'std.err.apply': 'Der Bericht ließ sich nicht übernehmen, der Entwurf bleibt, wie er war ({msg}).',
    'mks.c.existing': 'Bestehendes Projekt', 'mks.c.existing.sub': 'Einen vorhandenen Power-BI-Bericht oder eine Fabric App einlesen und in unser Design bringen. Das Original bleibt, wie es ist.',
    'mks.badge.existing': 'neu', 'mks.go.existing': 'Projektordner wählen …', 'mks.x.existing': 'Was passiert beim Einlesen?',
    'mks.x.existing.t': 'Du wählst den Projektordner auf deinem Rechner. MockupKitchen liest Seiten und Kacheln, die Dateien bleiben bei dir. Danach siehst du, was vom Standard abweicht, und entscheidest Punkt für Punkt. Geänderte Seiten kommen als neue Seiten dazu.',
    'mks.x.existing.more': 'Technische Details',
    'mks.x.existing.tech': 'Power BI: der Ordner mit der Datei .pbip (PBIR-Format), darin .Report und .SemanticModel. Fabric App: der Ordner mit rayfin/rayfin.yml. Seiten von dwg liest MockupKitchen direkt, eine fremde App genähert aus den DAX-Abfragen und Charts; was unsicher ist, steht als Hinweis da. Liegt der Bericht nur im Fabric-Workspace, hol ihn vorher als PBIP: in der Claude-App den Workspace binden und den Bericht öffnen, sonst mit dwg fabric pull.',
  });
  if (I.dict.en) Object.assign(I.dict.en, {
    'std.h': 'Bring up to DatenWG standards', 'std.p': '{p} page(s), {n} tile(s) from “{r}”. The original project stays as it is. Changed pages are added as new pages.',
    'std.frame': 'Frame', 'std.visuals': 'Visuals', 'std.none': 'Everything is standard, nothing to do here.',
    'std.f.header': 'Header with title', 'std.f.header.s': 'Title and subtitle on top, the same on every page.',
    'std.f.header.app': 'App bar with title', 'std.f.header.app.s': 'The app name sits on top, the same on every page.',
    'std.f.nav': 'Navigation between pages', 'std.f.nav.s': 'Tabs in the header for all pages.',
    'std.f.nav.app': 'Navigation in the burger menu', 'std.f.nav.app.s': 'The pages of the app are listed in the burger menu.',
    'std.f.filter': 'Filter panel on the right', 'std.f.filter.s': 'Slicers belong in the panel, not on the canvas.',
    'std.f.filter.app': 'Filters in the burger menu', 'std.f.filter.app.s': 'Slicers belong in the menu, not on the canvas.',
    'std.f.footer': 'Footer with source and date', 'std.f.footer.s': 'Where the numbers come from and how current they are.',
    'std.f.grid': 'Pixel grid with 12 columns', 'std.f.grid.s': 'Equal gaps, edges on the grid.',
    'std.f.gutter': 'Gap of 12 px', 'std.f.gutter.s': 'Now {g} px between the tiles. Equal gaps make the page calm.',
    'std.f.colors': 'DatenWG colours', 'std.f.colors.s': 'Surface “Kitchen”. Untick to keep the report colours (corporate design).',
    'std.f.colors.app.s': 'Surface “Kitchen”. Untick to keep the app colours (corporate design).',
    'std.f.gaps': 'Close gaps', 'std.f.gaps.s': '{n} empty area(s) on the pages, the neighbours fill the space.',
    'std.why.ck': 'ChartKitchen with scenario notation {s}', 'std.why.ck0': 'ChartKitchen instead of a standard visual. A comparison measure (e.g. prior year) is still missing',
    'std.why.kpi0': 'KPI card (ChartKitchen). A comparison measure (e.g. prior year) is still missing',
    'std.why.pie': 'Bars instead of a pie: lengths compare better than angles',
    'std.why.kpi': 'KPI card (ChartKitchen) with comparison {s}', 'std.why.gauge': 'KPI card instead of a gauge: value and variance at a glance',
    'std.why.matrix': 'Table with variances (ChartKitchen)', 'std.why.pnl': 'P&L with P&L Statement byDatenWG, account rows detected',
    'std.added': 'Comparison “{f}” added from the model', 'std.lossy': 'So it is not preselected',
    'std.from.table': 'Table (native)', 'std.from.kpi': 'KPI (native)', 'std.native': 'native',
    'std.slicer': 'Slicer “{f}” into the filter panel', 'std.slicer.app': 'Slicer “{f}” into the burger menu', 'std.noTitle': 'untitled',
    'std.dropped': 'Not carried over when switching to the standard: {f}',
    'std.all': 'All', 'std.noneSel': 'None',
    'std.go': 'Apply selection ({n})', 'std.later': 'Just look, change nothing', 'std.close': 'To the editor',
    'std.done': 'Brought up to standard: {n} change(s). Ctrl+Z undoes all of it.', 'std.suffix': ' (Standard)',
    'std.cmp.h': 'Before and after', 'std.cmp.p': 'Left the report as read, right the new page in the standard. Click an image to enlarge it.',
    'std.cmp.p.app': 'Left the app as read, right the new page in the standard. Click an image to enlarge it.',
    'std.cmp.before': 'Before', 'std.cmp.after': 'After', 'std.cmp.zoom': 'Show larger or smaller',
    'std.undo': 'Undo', 'std.cmp.btn': 'Before and after', 'std.footer': 'Source: {s}',
    'std.hints': 'Notes on reading', 'std.sec': 'Standards', 'std.secHint': 'Checks frame, grid, colours and visuals against the DatenWG standard and suggests changes.', 'std.btn': 'Bring up to standards …',
    'std.w.overlap': '{n} tile(s) overlapped and are missing here: {list}', 'std.w.hidden': '{n} hidden tile(s) not carried over: {list}',
    'std.w.skipped': '{n} tile(s) not carried over: {list}', 'std.w.unknown': '{n} tile(s) of an unknown type, carried over as a general tile: {list}',
    'std.w.unmapped': '{n} tile(s) with fields that match no role: {list}',
    'std.w.order': '{n} tile(s) matched to a chart only by their order in the code, because query and chart share no name. Please check the tile type: {list}',
    'std.w.limit': 'Very large report: {n} time(s) not everything was read (limit for pages, visuals or folder entries). Affected: {list}',
    'std.w.ext': 'Measures created only in the report, not in the model: {list}. For the standard they belong in the model.',
    'std.w.noModel': 'No data model in the folder. The fields are therefore not checked against a model.',
    'std.w.reportDir': 'You chose the report folder (.Report). With the folder above it MockupKitchen also reads the data model.',
    'std.err.modelDir': '“{f}” is the data model folder. Choose the project folder above it.',
    'std.err.noReport': 'This folder holds no Power BI report and no Fabric app. Choose the project folder that contains the .pbip file.',
    'std.err.oldFormat': 'The report is still saved in the old format. In Power BI Desktop turn on the PBIR format (Options, Preview features) and save once.',
    'std.err.noPages': 'The report has no pages MockupKitchen can read.', 'std.err.other': 'Reading did not work: {msg}',
    'std.err.apply': 'The report could not be applied, the draft stays as it was ({msg}).',
    'mks.c.existing': 'Existing project', 'mks.c.existing.sub': 'Read an existing Power BI report or Fabric app and bring it into our design. The original stays as it is.',
    'mks.badge.existing': 'new', 'mks.go.existing': 'Choose project folder …', 'mks.x.existing': 'What happens when reading?',
    'mks.x.existing.t': 'You choose the project folder on your computer. MockupKitchen reads pages and tiles, the files stay with you. Then you see what differs from the standard and decide item by item. Changed pages are added as new pages.',
    'mks.x.existing.more': 'Technical details',
    'mks.x.existing.tech': 'Power BI: the folder with the .pbip file (PBIR format), holding .Report and .SemanticModel. Fabric App: the folder with rayfin/rayfin.yml. MockupKitchen reads pages built by dwg directly and approximates a third-party app from its DAX queries and charts; anything uncertain is listed as a note. If the report only lives in the Fabric workspace, fetch it as a PBIP first: in the Claude app bind the workspace and open the report, otherwise with dwg fabric pull.',
  });

  const isApp = () => !!(MK.state && MK.state.target === 'app');
  // Texte je Ziel: eine Fabric App hat Burger-Menü und App-Leiste (W19). fk('nav', '.s') → std.f.nav.app.s, falls vorhanden
  const fk = (code, sfx) => { const k = 'std.f.' + code, a = k + '.app' + (sfx || ''); return isApp() && has(a) ? a : k + (sfx || ''); };
  const gridIssues = () => { try { return MK.state.pages.reduce((a, p) => a + MK.gridCheck(p).findings.filter(f => f.level !== 'warn').length, 0); } catch (e) { return 0; } };
  const env = () => ({ catalog: MK.catalog, model: MK.state && MK.state.model, basisOf: MK.basisOfName, normVisual: MK.normVisual, t, target: MK.state && MK.state.target, gridIssues: MK.state && MK.state.pixel && MK.state.pixel.mode === 'lattice' ? gridIssues() : 0 });
  const css = `
  dialog.mkstd{width:980px}
  dialog.mkstd.cmpv{width:min(96vw,1400px);max-width:96vw}
  dialog.mkstd .dlg-body{max-height:68vh}
  dialog.mkstd.cmpv .dlg-body{max-height:78vh}
  .mkstd h3{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-mute);margin:6px 0 8px;display:flex;align-items:center;gap:10px}
  .mkstd h3 .sp{flex:1}
  .mkstd h3 button{font:inherit;text-transform:none;letter-spacing:0;font-size:12px;background:none;border:0;color:var(--accent-strong,#9A4320);cursor:pointer;padding:0}
  .mkstd .rows{display:grid;gap:6px;margin-bottom:16px}
  .mkstd label.it{display:grid;grid-template-columns:20px 1fr;gap:8px;align-items:start;padding:8px 10px;border:1px solid var(--line);border-radius:8px;cursor:pointer;background:var(--bg-card)}
  .mkstd label.it:hover{border-color:var(--sel)}
  .mkstd label.it input{margin:2px 0 0}
  .mkstd label.it b{font-weight:600;font-size:13.5px}
  .mkstd label.it small{display:block;color:var(--ink-soft);font-size:12px;margin-top:2px;line-height:1.4}
  .mkstd .pg{font-size:12.5px;font-weight:600;margin:12px 0 6px;color:var(--ink)}
  .mkstd .arr{color:var(--ink-mute);margin:0 4px}
  .mkstd .tag{font-family:var(--ff-mono,monospace);font-size:11px;padding:1px 6px;border-radius:999px;background:var(--bg,#FAFAF7);border:1px solid var(--line);margin-left:6px;white-space:nowrap}
  .mkstd details.hints{margin:0 0 12px;padding:8px 12px;border:1px solid var(--line);border-radius:8px;background:var(--bg-soft,#F6F5F0);font-size:12.5px}
  .mkstd details.hints summary{cursor:pointer;font-weight:600}
  .mkstd details.hints ul{margin:6px 0 0;padding-left:18px;color:var(--ink-soft)}
  .mkstd .ok{padding:14px;border:1px dashed var(--line);border-radius:8px;color:var(--ink-soft)}
  .mkstd .cmp{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  .mkstd .cmp.big{grid-template-columns:1fr}
  .mkstd .cmp figure{margin:0}
  .mkstd .cmp figcaption{font-size:12px;font-weight:600;color:var(--ink-soft);margin-bottom:6px}
  .mkstd .cmp .img{display:block;width:100%;padding:0;font:inherit;border:1px solid var(--line);border-radius:8px;overflow:hidden;background:#fff;line-height:0;cursor:zoom-in}
  .mkstd .cmp.big .img{cursor:zoom-out}
  .mkstd .cmp .img:focus-visible{outline:2px solid var(--sel);outline-offset:2px}
  .mkstd .cmp .img svg{width:100%;height:auto;display:block}
  .mkstd .tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
  .mkstd .tabs button{font:inherit;font-size:12.5px;padding:4px 10px;border-radius:999px;border:1px solid var(--line);background:var(--bg-card);cursor:pointer}
  .mkstd .tabs button[aria-pressed="true"]{background:var(--ink);color:#fff;border-color:var(--ink)}
  `;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));

  const dlg = document.createElement('dialog');
  dlg.id = 'dlgStd'; dlg.className = 'mkstd'; dlg.setAttribute('aria-labelledby', 'dlgStdH');
  dlg.innerHTML = `<div class="dlg-head"><div><h2 id="dlgStdH"></h2><p id="dlgStdP"></p></div><span class="spacer" style="flex:1"></span><button class="btn ghost" data-close id="stdX">✕</button></div>
    <div class="dlg-body" id="dlgStdBody" tabindex="-1"></div>
    <div class="dlg-foot" id="dlgStdFoot"></div>`;
  document.body.appendChild(dlg);
  dlg.addEventListener('click', e => { if (e.target.closest('[data-close]')) dlg.close(); });

  // before: Bilder der Originalseiten (je Seite das erste Original), noModel: eingelesen ohne Datenmodell, doneMsg: Text nach dem Übernehmen
  let res = null, picks = null, before = null, view = 'check', cmpPage = null, cmpBig = false, reportName = '', hints = [], noModel = false, doneMsg = '';
  const keyOf = it => it.type === 'frame' ? 'f:' + it.code : 'i:' + it.page + ':' + it.tile;

  // Typ als Etikett: ein natives Visual heißt nicht „Berichtstabelle (ChartKitchen)“, sondern „Tabelle (nativ)“ (W19)
  function kindLbl(kind, engine) {
    const l = ((MK.catalog.byId[kind] || {}).label || kind);
    if (engine === 'ck' || engine === 'custom' || engine === 'deneb') return l;
    if (has('std.from.' + kind)) return t('std.from.' + kind);
    if (/\((nativ|native)\)$/i.test(l)) return l;
    return l.replace(/\s*\((ChartKitchen|P&L byDatenWG)\)$/, '') + ' (' + t('std.native') + ')';
  }
  function itemText(it) {
    if (it.type === 'slicer') return { b: t(isApp() ? 'std.slicer.app' : 'std.slicer', { f: it.field.name }), s: '' };
    const s = it.sug, cat = MK.catalog;
    const to = (cat.byId[s.to] || {}).label || s.to;
    const engine = s.engine === 'ck' ? 'ChartKitchen' : s.engine === 'custom' ? 'byDatenWG' : s.engine;
    const why = [s.code === 'ck' || s.code === 'kpi' ? t('std.why.' + s.code + (s.scenario === 'AC' ? '0' : ''), { s: s.scenario }) : t('std.why.' + s.code)];
    if ((s.added || []).length) why.push(t('std.added', { f: s.added.join(', ') }));
    if (s.dropped.length) why.push(t('std.dropped', { f: s.dropped.join(', ') }), t('std.lossy'));
    return { b: `${esc(it.title || t('std.noTitle'))}<span class="tag">${esc(kindLbl(s.from, s.fromEngine))}</span><span class="arr">→</span><span class="tag">${esc(to)}${/\)$/.test(to) ? '' : ' · ' + esc(engine)}</span>`, s: why.join('. '), html: true };
  }
  // Hinweise: Texte aus dem Einlesen (Fabric App) oder Schlüssel mit Werten (MK_PBIR-Warnungen, W8), dazu Bericht-Measures (B23)
  function hintTexts() {
    const out = hints.map(x => x.text || t(x.key || ('std.w.' + x.code), x.vars || {}));
    const ext = extMeasures(MK.state);
    if (ext.length) out.push(t('std.w.ext', { list: ext.slice(0, 6).join(', ') + (ext.length > 6 ? ', …' : '') }));
    return out;
  }
  function renderCheck() {
    view = 'check'; dlg.classList.remove('cmpv');
    const S = MK.state; const n = S.pages.reduce((a, p) => a + leavesOf(p.layout).filter(l => l.visual).length, 0);
    $('#dlgStdH', dlg).textContent = t('std.h');
    $('#dlgStdP', dlg).textContent = t('std.p', { p: S.pages.length, n, r: S.name || reportName || '' });
    let h = '';
    const hs = hintTexts();
    if (hs.length) h += `<details class="hints"${hints.some(x => /^(approx|noModel|reportDir)$/.test(x.code)) ? ' open' : ''}><summary>${esc(t('std.hints'))} (${hs.length})</summary><ul>${hs.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`;
    if (!res.counts.total) h += `<p class="ok">${esc(t('std.none'))}</p>`;
    if (res.frame.length) {
      h += `<h3>${esc(t('std.frame'))}<span class="sp"></span></h3><div class="rows">`;
      res.frame.forEach(f => { const k = 'f:' + f.code; h += `<label class="it"><input type="checkbox" data-k="${k}"${picks[k] ? ' checked' : ''}><span><b>${esc(t(fk(f.code)))}</b><small>${esc(t(fk(f.code, '.s'), f))}</small></span></label>`; });
      h += '</div>';
    }
    const pg = res.pages.filter(p => p.items.length);
    if (pg.length) {
      h += `<h3>${esc(t('std.visuals'))}<span class="sp"></span><button type="button" data-all="1">${esc(t('std.all'))}</button><button type="button" data-all="0">${esc(t('std.noneSel'))}</button></h3>`;
      pg.forEach(p => {
        h += `<div class="pg">${esc(p.name)}</div><div class="rows">`;
        p.items.forEach(it => { const k = keyOf(it), x = itemText(it); h += `<label class="it"><input type="checkbox" data-k="${esc(k)}"${picks[k] ? ' checked' : ''}><span><b>${x.html ? x.b : esc(x.b)}</b>${x.s ? `<small>${esc(x.s)}</small>` : ''}</span></label>`; });
        h += '</div>';
      });
    }
    $('#dlgStdBody', dlg).innerHTML = h;
    foot();
  }
  // Eine Zahl für Knopf und Meldung: jeder gewählte Punkt zählt einmal (W14)
  const nPicked = () => Object.keys(picks).filter(k => picks[k]).length;
  function foot() {
    const f = $('#dlgStdFoot', dlg);
    if (view === 'check') {
      f.innerHTML = `<button class="btn" data-close>${esc(t('std.later'))}</button><button class="btn primary" id="stdGo"${nPicked() ? '' : ' disabled'}>${esc(t('std.go', { n: nPicked() }))}</button>`;
      $('#stdGo', f).onclick = () => { const n = frame(); if (n) renderCompare(); };
    } else {
      f.innerHTML = `<button class="btn" id="stdUndo" style="margin-right:auto">${esc(t('std.undo'))}</button><button class="btn primary" data-close>${esc(t('std.close'))}</button>`;
      $('#stdUndo', f).onclick = () => { const u = $('#btnUndo'); if (u) u.click(); dlg.close(); };
    }
  }
  dlg.addEventListener('change', e => {
    const c = e.target.closest('[data-k]'); if (!c) return; picks[c.dataset.k] = c.checked;
    const b = $('#stdGo', dlg); if (b) { b.disabled = !nPicked(); b.textContent = t('std.go', { n: nPicked() }); }
  });
  dlg.addEventListener('click', e => {
    const a = e.target.closest('[data-all]'); if (a) { res.pages.forEach(p => p.items.forEach(it => { picks[keyOf(it)] = a.dataset.all === '1'; })); renderCheck(); return; }
    const tb = e.target.closest('[data-cmp]'); if (tb) { cmpPage = tb.dataset.cmp; renderCompare(); return; }
    const z = e.target.closest('[data-zoom]'); if (z) { cmpBig = !cmpBig; renderCompare(); const n = $('[data-zoom="' + z.dataset.zoom + '"]', dlg); if (n) n.focus({ preventScroll: true }); }
  });

  // Bild einer Seite ohne Editor-Markierungen (Platzhalter, Abzeichen, Notizen, „+" in leeren Kacheln; W13)
  function svgOf(pageId) { try { return root.MK_PNG ? root.MK_PNG.pageSvg(pageId, { chips: false, badges: false, notes: false, emptyHint: false }) : ''; } catch (e) { return ''; } }
  // Vergleich gilt nur, solange die gerahmten Seiten da sind: nach Strg+Z ist er weg, nach Wiederholen wieder da
  const cmpPages = () => (before && MK.state ? MK.state.pages.filter(p => before[p.id] && p.framedFrom) : []);
  function renderCompare() {
    const S = MK.state, list = cmpPages();
    if (!list.length) { if (dlg.open) dlg.close(); return; }
    view = 'compare'; dlg.classList.add('cmpv');
    if (!cmpPage || !list.some(p => p.id === cmpPage)) cmpPage = (list.find(p => p.id === S.cur) || list[0]).id;
    $('#dlgStdH', dlg).textContent = t('std.cmp.h');
    $('#dlgStdP', dlg).textContent = (doneMsg ? doneMsg + ' ' : '') + t(isApp() ? 'std.cmp.p.app' : 'std.cmp.p');
    const tabs = list.length > 1 ? `<div class="tabs">${list.map(p => `<button type="button" data-cmp="${esc(p.id)}" aria-pressed="${p.id === cmpPage}">${esc(p.name)}</button>`).join('')}</div>` : '';
    const fig = (cap, k, svg) => `<figure><figcaption>${esc(cap)}</figcaption><button type="button" class="img" data-zoom="${k}" title="${esc(t('std.cmp.zoom'))}" aria-label="${esc(cap + ': ' + t('std.cmp.zoom'))}">${svg}</button></figure>`;
    $('#dlgStdBody', dlg).innerHTML = `${tabs}<div class="cmp${cmpBig ? ' big' : ''}">${fig(t('std.cmp.before'), 'b', before[cmpPage] || '')}${fig(t('std.cmp.after'), 'a', svgOf(cmpPage))}</div>`;
    foot();
  }

  // Seite für Seite: Platz einer Kachel freigeben wie app.js removeLeaf (Nachbarn füllen), ohne die aktuelle Seite zu brauchen
  function findIn(node, id, parent, idx) {
    if (node.id === id) return { node, parent, idx };
    if (node.type === 'leaf') return null;
    for (let i = 0; i < node.children.length; i++) { const r = findIn(node.children[i].node, id, node, i); if (r) return r; }
    return null;
  }
  function dropLeaf(p, id) {
    const f = findIn(p.layout, id, null, -1); if (!f) return false;
    const put = (old, next) => { const pf = findIn(p.layout, old.id, null, -1); if (pf && pf.parent) pf.parent.children[pf.idx].node = next; else p.layout = next; };
    if (!f.parent) { f.node.visual = null; return false; }
    if (f.parent.type === 'grid') {
      const GC = root.MK_GRIDCHECK; const r = GC && GC.removeCell ? GC.removeCell(f.parent, f.idx, f.parent.id) : null;
      if (!r) { f.node.visual = null; return false; }
      put(f.parent, r.layout);
    } else {
      f.parent.children.splice(f.idx, 1);
      if (f.parent.children.length === 1) put(f.parent, f.parent.children[0].node);
    }
    return true;
  }

  // Übernehmen: ein Rückgängig-Schritt. Liefert die Zahl der Änderungen (jeder gewählte Punkt einmal, wie auf dem Knopf).
  // Gerahmt werden nur Seiten, die sich ändern: Rahmen, Abstände und Farben gelten für alle Seiten, Visuals und Lücken nur für ihre (W6).
  function frame() {
    const S = MK.state; const E = env(); const app = S.target === 'app';
    const only = res.frame.filter(f => picks['f:' + f.code]).map(f => f.code);
    // Vorher-Bilder vor jeder Änderung; schon gerahmte Seiten behalten ihr erstes Original (W13)
    const snap = {}; S.pages.forEach(p => { if (!p.framedFrom) snap[p.id] = svgOf(p.id); });
    const filterWas = !!(S.chrome && S.chrome.filter && S.chrome.filter.on);
    const src = (S.model && S.model.loadedAt && S.model.source) || reportName || S.name || '';
    applyFrame(S, { only, target: S.target, footerText: src ? t('std.footer', { s: src }) : '' });
    let n = only.length;
    if (only.indexOf('colors') >= 0 && MK.surface && MK.surface.apply) { MK.surface.apply(S.design, 'kitchen'); S.design.surface = 'kitchen'; }
    const touched = {};
    res.pages.forEach(p => {
      const page = S.pages.find(x => x.id === p.id); if (!page) return;
      p.items.forEach(it => {
        if (!picks[keyOf(it)]) return;
        const hit = findIn(page.layout, it.tile, null, -1); if (!hit || !hit.node.visual) return;
        if (it.type === 'slicer') {
          const list = S.chrome.filter.fields = S.chrome.filter.fields || [];
          if (!list.some(x => x.table === it.field.table && x.name === it.field.name)) list.push({ table: it.field.table, name: it.field.name, kind: it.field.kind || 'column', isNew: false, type: it.slicerType || 'dropdown' });
          if (!S.chrome.filter.on) { S.chrome.filter.on = true; if (app) S.chrome.filter.side = 'burger'; }
          dropLeaf(page, it.tile);
        } else hit.node.visual = convert(hit.node.visual, it.sug, E);
        touched[p.id] = 1; n++;
      });
    });
    if (only.indexOf('gaps') >= 0) S.pages.forEach(p => { let k = 0; const stuck = {}; for (let guard = 0; guard < 60; guard++) { if (!p.layout || p.layout.type === 'leaf') break; const e = leavesOf(p.layout).find(l => !l.visual && !stuck[l.id]); if (!e) break; if (dropLeaf(p, e.id)) k++; else stuck[e.id] = 1; } if (k) touched[p.id] = 1; });
    if (!n) return 0;
    // Gerahmte Seiten: neue Seiten im Projekt (Namenszusatz eindeutig, Herkunft statt pbir-Zuordnung; H3)
    const all = only.some(c => c !== 'gaps') || (!filterWas && S.chrome.filter.on);
    const ids = S.pages.filter(p => all || touched[p.id]).map(p => p.id);
    // Raster: gewählt oder schon an (dann ziehen Rahmen, entfernte Slicer und geschlossene Lücken die Kanten nach). Nur die gerahmten
    // Seiten: ungerahmte bleiben mit dem Original verbunden und pixelgleich (sonst rasteten Kanten bis 3 px daneben ein).
    if (MK.toLattice && (only.indexOf('grid') >= 0 || (S.pixel && S.pixel.mode === 'lattice'))) MK.toLattice(ids);
    const names = framedNames(S.pages, ids);
    S.pages.forEach(p => {
      if (ids.indexOf(p.id) < 0) return;
      if (!p.framedFrom) { p.framedFrom = Object.assign({ name: p.name }, p.pbir && p.pbir.page ? { page: p.pbir.page } : {}, p.rayfin ? { rayfin: p.rayfin } : {}); delete p.pbir; delete p.rayfin; }
      if (names[p.id]) p.name = names[p.id];
      leavesOf(p.layout).forEach(l => { const v = l.visual; if (v && (v.pbir || v.rayfin)) { v.framedFrom = Object.assign({ kind: v.kind }, v.pbir || {}, v.rayfin ? { rayfin: v.rayfin } : {}); delete v.pbir; delete v.rayfin; } });
    });
    // Fabric App: eigener App-Name, damit `dwg app page` eine neue App neben die alte legt (src/dwg/apps/<name>.ts)
    if (S.source && S.source.rayfin && !S.source.rayfin.framed) { S.name = framedName(S.name || S.source.rayfin.name || 'App'); S.source.rayfin.framed = true; }
    before = Object.assign({}, before || {}); ids.forEach(id => { if (!before[id] && snap[id]) before[id] = snap[id]; });
    doneMsg = t('std.done', { n });
    MK.commit(); MK.toast(doneMsg);
    syncCmp();
    return n;
  }

  // opts: { report, hints, noModel, keepColors }. Mit report beginnt ein neuer Bericht (Vergleich und Hinweise neu).
  function open(opts) {
    opts = opts || {};
    if (opts.report) { reportName = opts.report; before = null; doneMsg = ''; cmpBig = false; noModel = !!opts.noModel; hints = (opts.hints || []).slice(); syncCmp(); }
    else if (opts.hints) hints = opts.hints.slice();
    res = check(MK.state, env()); picks = {};
    res.frame.forEach(f => { picks['f:' + f.code] = !(f.code === 'colors' && opts.keepColors); });
    // Vorschläge, bei denen Felder verloren gingen, sind nicht vorgewählt (B22)
    res.pages.forEach(p => p.items.forEach(it => { picks[keyOf(it)] = !(it.type === 'visual' && it.sug.dropped.length); }));
    renderCheck();
    if (!dlg.open) dlg.showModal();
    const b = $('#dlgStdBody', dlg); if (b) b.scrollTop = 0;
    const go = $('#stdGo', dlg); if (go) go.focus({ preventScroll: true });
    return res;
  }
  function compare() { if (!cmpPages().length) return false; renderCompare(); if (!dlg.open) dlg.showModal(); return true; }

  // Ordner einlesen (Browser: showDirectoryPicker, Claude-App: Ordner-Ersatz über desktop.fs) und den Dialog öffnen
  async function tmdlOf(dir) {
    const out = []; let name = '';
    try {
      for await (const [n, h] of dir.entries()) {
        if (h.kind !== 'directory' || !/\.SemanticModel$/i.test(n)) continue;
        let def; try { def = await h.getDirectoryHandle('definition'); } catch (e) { continue; }
        for (const k of ['database.tmdl', 'model.tmdl']) { try { out.push(await (await def.getFileHandle(k)).getFile()); } catch (e) { /* fehlt */ } }
        try { const tb = await def.getDirectoryHandle('tables'); for await (const [fn, fh] of tb.entries()) if (fh.kind === 'file' && /\.tmdl$/i.test(fn)) out.push(await fh.getFile()); } catch (e) { /* ohne tables */ }
        name = n.replace(/\.SemanticModel$/i, ''); break;
      }
    } catch (e) { /* nicht lesbar */ }
    return { files: out, name };
  }
  const coded = (code, msg, extra) => Object.assign(new Error(msg), { code }, extra || {});
  // Erst alles lesen, dann den Stand ersetzen: ein Fehler lässt den Entwurf, wie er ist. Ohne Datenmodell im Ordner wird auch das
  // bisherige Modell entfernt, sonst meldet der Dialog Felder als fehlend, die nur zum alten Projekt gehören (W5).
  async function importDir(dir, o) {
    o = o || {};
    if (/\.SemanticModel$/i.test(dir.name || '')) throw coded('MODEL_DIR', t('std.err.modelDir', { f: dir.name }), { folder: dir.name });
    // Fabric App (Rayfin): eigener Leser (rayfin-import.js), danach derselbe Dialog
    if (root.MK_RAYFIN && await root.MK_RAYFIN.isRayfin(dir)) return root.MK_RAYFIN.importDir(dir, o);
    const r = await root.MK_PBIR.readDir(dir);
    if (!r || !r.pages || !r.pages.length) throw coded('NO_PAGES', t('std.err.noPages'));
    const tm = o.model === false ? { files: [], name: '' } : await tmdlOf(dir);
    const mdl = tm.files.some(f => !/^(model|database)\.tmdl$/i.test(f.name)) ? (await MK.ingestTmdlFiles(tm.files, { source: tm.name, parse: true })) || null : null;
    // Ersetzen als ein Block: scheitert das Übernehmen (Setter, setPages, Zeichnen), gilt wieder der Entwurf von vorher
    let prev = null; try { prev = JSON.stringify(MK.state); } catch (e) { prev = null; }
    let applied = false, why = null;
    try {
      MK.reset(mdl ? undefined : { clearModel: true });
      if (mdl) MK.state.model = mdl;
      applied = root.MK_PBIR.applyTo(MK, r, { rethrow: true, quiet: true }) !== false;
    } catch (e) { why = e; }
    if (!applied) {
      if (prev != null) { try { MK.state = JSON.parse(prev); } catch (e) { /* der Stand davor lief; die nächste Zeichnung zeigt ihn */ } }
      throw coded('APPLY', t('std.err.apply', { msg: String((why && (why.message || why.name)) || '?').slice(0, 200) }));
    }
    const S = MK.state; const nm = r.name || String(dir.name || '').replace(/\.Report$/i, '');
    if (nm) { S.name = nm; if (S.dflt) delete S.dflt.name; }
    if (MK.syncFieldFlags) { try { MK.syncFieldFlags(); } catch (e) { /* Prüfung darf das Einlesen nie verhindern */ } }
    MK.commit();
    if (MK.markClean) MK.markClean();
    const hs = warnHints(r.warnings);
    if (!mdl && o.model !== false) hs.unshift({ code: /\.Report$/i.test(dir.name || '') ? 'reportDir' : 'noModel', key: /\.Report$/i.test(dir.name || '') ? 'std.w.reportDir' : 'std.w.noModel' });
    reportName = nm; before = null; doneMsg = ''; noModel = !mdl; hints = hs; syncCmp();
    if (o.open !== false) open({ report: nm, hints: hs, noModel: !mdl });
    return { name: nm, pages: r.pages.length, tables: mdl ? mdl.tables.length : 0, warnings: r.warnings || [], hints: hs, model: !!mdl, kind: 'pbir' };
  }
  // Fehler beim Einlesen in Alltagssprache (W9): Codes aus MK_PBIR.readDir, rayfin-import.js und importDir
  function errText(e) {
    const c = e && e.code;
    if (c === 'MODEL_DIR') return t('std.err.modelDir', { f: e.folder || '' });
    if (c === 'NO_REPORT' || c === 'NO_DIR') return t('std.err.noReport');
    if (c === 'OLD_FORMAT') return t('std.err.oldFormat');
    if (c === 'NO_PAGES') return t('std.err.noPages');
    if (c === 'APPLY' && e.message) return e.message;
    if (c && /^RAY_/.test(c) && e.message) return e.message;
    return t('std.err.other', { msg: String((e && (e.message || e.name)) || e || '').replace(/^MK_PBIR\.readDir:\s*/, '') });
  }
  async function pickAndImport() {
    if (typeof root.showDirectoryPicker !== 'function') { MK.toast(t('mks.reportNo')); return null; }
    let dir;
    try { dir = await root.showDirectoryPicker({ id: 'mk-pbip', mode: 'read' }); }
    catch (e) { if (e && e.name !== 'AbortError') MK.toast(errText(e)); return null; }
    try { return await importDir(dir); } catch (e) { MK.toast(errText(e)); return null; }
  }

  Object.assign(API, { open, compare, frame, importDir, pickAndImport, tmdlOf, errText });
  // Lesende Eigenschaften als echte Getter (Object.assign würde nur den Wert beim Laden kopieren)
  Object.defineProperties(API, { before: { get: () => before, enumerable: true }, hints: { get: () => hints.slice(), enumerable: true }, noModel: { get: () => noModel, enumerable: true } });

  // Abschnitt im Reiter Zonen (auch im Einfach-Modus sichtbar, W12), gleich unter dem Hinweis „gilt für alle Seiten“
  let syncCmp = () => {};
  { const host = $('#insChrome');
    if (host) {
      const s = document.createElement('details'); s.className = 'sub'; s.id = 'secStd'; s.open = true;
      s.innerHTML = `<summary data-std="sec"></summary><p class="hint" data-std="hint" style="margin-top:0"></p><div class="row wrap" style="margin-top:6px;gap:6px"><button class="btn" id="btnStd"></button><button class="btn" id="btnStdCmp" hidden></button></div>`;
      const lead = host.querySelector(':scope > p.hint'); if (lead) lead.insertAdjacentElement('afterend', s); else host.insertBefore(s, host.firstChild);
      syncCmp = () => { const c = $('#btnStdCmp', s); if (c) c.hidden = !cmpPages().length; };
      const lbl = () => { $('[data-std="sec"]', s).textContent = t('std.sec'); $('[data-std="hint"]', s).textContent = t('std.secHint'); $('#btnStd', s).textContent = t('std.btn'); $('#btnStdCmp', s).textContent = t('std.cmp.btn'); syncCmp(); };
      lbl(); if (I.onChange) I.onChange(lbl);
      $('#btnStd', s).onclick = () => open();
      $('#btnStdCmp', s).onclick = () => compare();
      dlg.addEventListener('close', syncCmp);
      // Rückgängig und Wiederholen: Knopf „Vorher und nachher“ nur, solange es gerahmte Seiten gibt (W13)
      root.addEventListener('mk:changed', () => { syncCmp(); if (dlg.open && view === 'compare' && !cmpPages().length) dlg.close(); });
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
