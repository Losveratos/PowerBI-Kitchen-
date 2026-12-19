/* MockupKitchen · Bestehendes Projekt in die DatenWG-Standards bringen (ab 0.16.0)
 *
 * Einstieg „Bestehendes Projekt“: ein PBIP wird eingelesen (pbir-import.js), danach zeigt dieser Dialog, was vom
 * DatenWG-Standard abweicht, und bringt es auf Wunsch dorthin:
 *   Rahmen   Kopfband, Navigation, Filterpanel, Fußleiste, Pixelraster (12 Spalten) und die Farben der Oberfläche „Kitchen“.
 *            Die Farben sind abwählbar: dann bleibt die Gestaltung des Berichts (Kunden-CI).
 *   Visuals  je native Kachel ein Vorschlag aus dem Katalog: Säulen und Balken werden ChartKitchen mit Szenario-Notation,
 *            Kreise und Ringe werden Balken, Karten und Tachos werden KPI-Karten, eine Matrix mit Kontenzeilen wird die GuV
 *            (P&L Statement byDatenWG). Felder bleiben gebunden, Vergleichskennzahlen (PY, PL, BU, FC) werden zur Referenz.
 *   Slicer   Slicer auf der Seite wandern ins Filterpanel.
 * Jeder Punkt lässt sich einzeln abwählen. Übernehmen ist ein Rückgängig-Schritt (Strg+Z).
 *
 * Das Original im Projekt bleibt unberührt: gerahmte Seiten und Kacheln verlieren ihre Zuordnung zum Bericht (pbir) und
 * merken sich die Herkunft in framedFrom. Ein späterer Deploy legt sie deshalb als neue Seiten an, mit Namenszusatz.
 * Vorher und nachher: vor dem Übernehmen wird jede Seite als Bild (MK_PNG.pageSvg) festgehalten und danach neben der
 * gerahmten Seite gezeigt. Die Bilder liegen nur im Speicher.
 *
 * Rein (ohne DOM, Node-Test standards-test.js):
 *   MK_STD.suggest(visual, env)      → Vorschlag { code, to, engine, roles, scenario, dropped } oder null
 *   MK_STD.check(state, env)         → { frame:[…], pages:[{ id, name, items:[…] }], counts }
 *   MK_STD.applyFrame(state, opts)   → Rahmen setzen (ohne Raster und Farben, die macht frame() über MK)
 *   MK_STD.convert(visual, sug, env) → neues Visual (Rollen umgehängt)
 * Oberfläche: MK_STD.open(opts), MK_STD.importDir(handle), MK_STD.frame(sel) (mit window.MK).
 */
(function (root) {
  'use strict';
  if (root.MK_STD) return;

  // ------------------------------------------------------------------ Regeln (rein)
  const TIME_RX = /(date(?!n)|datum|monat|month|quart|jahr|year|period|woche|week|kalender|calendar)|(^|[^a-zäöü])(day|tag|kw|fy|ytd)([^a-zäöü]|$)/i;
  const PNL_ROWS_RX = /(konto|konten|account|guv|g\+v|p&l|pnl|position|zeile|line ?item|ergebnis|bilanz|kostenart|cost ?type)/i;
  const DELTA_RX = /^(Δ|delta|diff|abw)|(%|pct|quote|rate|anteil)$/i;
  const BASES = ['PY', 'PL', 'BU', 'FC'];
  // native Art → Code des Vorschlags (Text in i18n std.why.<code>)
  const CODES = { ncolumn: 'ck', nbar: 'ck', nline: 'ck', stackcol: 'ck', stackbar: 'ck', colline: 'ck', waterfall: 'ck', scatter: 'ck', heatmap: 'ck', tree: 'ck', area: 'ck', kpi: 'ck', table: 'ck',
    pie: 'pie', ndonut: 'pie', treemap: 'pie', card: 'kpi', multirow: 'kpi', gauge: 'gauge', matrix: 'matrix' };

  function fieldsOf(v, kind) {
    const out = [], seen = {};
    const order = kind === 'measure' ? ['ac', 'values', 'indicator', 'y', 'ref', 'goal', 'x', 'size'] : ['category', 'rows', 'field', 'series', 'columns', 'subcategory'];
    order.concat(Object.keys(v.roles || {})).forEach(k => (v.roles && v.roles[k] || []).forEach(f => {
      if (!f || f.kind !== kind) return; const id = f.table + '|' + f.name; if (seen[id]) return; seen[id] = 1; out.push(f);
    }));
    return out;
  }
  function colInfo(f, model) {
    const t = model && (model.tables || []).find(x => x.name === f.table);
    return t ? (t.columns || []).find(c => c.name === f.name) || null : null;
  }
  const isTime = (f, model) => { const c = colInfo(f, model); return !!(c && /date/i.test(c.type || '')) || TIME_RX.test(f.name); };
  function basisOf(name, env) {
    const s = String(name || '');
    if (DELTA_RX.test(s.trim())) return 'delta';
    if (env && typeof env.basisOf === 'function') { const b = env.basisOf(s, true); if (b) return b; }
    if (/(^|[^a-z])(py|vj|vorjahr|prior year|last year|ly)([^a-z]|$)/i.test(s)) return 'PY';
    if (/(^|[^a-z])(bu|budget)([^a-z]|$)/i.test(s)) return 'BU';
    if (/(^|[^a-z])(fc|forecast|prognose)([^a-z]|$)/i.test(s)) return 'FC';
    if (/(^|[^a-z])(pl|plan|target|ziel)([^a-z]|$)/i.test(s)) return 'PL';
    return null;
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

  function suggest(v, env) {
    if (!v || !env || !env.catalog) return null;
    const to = targetOf(v, env); if (!to) return null;
    const def = env.catalog.byId[to]; if (!def) return null;
    const cols = fieldsOf(v, 'column'), meas = fieldsOf(v, 'measure');
    const pri = meas.filter(f => !basisOf(f.name, env)), refs = meas.filter(f => BASES.indexOf(basisOf(f.name, env)) >= 0);
    const main = pri[0] || meas.find(f => basisOf(f.name, env) !== 'delta') || meas[0] || null;
    const roles = {}, used = {};
    // Ein Feld nur einmal: auch wenn es im alten Visual in zwei Rollen stand (z. B. Zeilen und Kategorie der Tabelle)
    const take = (key, list, max) => { const l = []; list.forEach(f => { const k = f && f.table + '|' + f.name; if (f && !used[k] && l.length < (max == null ? Infinity : max)) { used[k] = 1; l.push(f); } }); if (l.length) roles[key] = l; };
    const timeCol = cols.find(f => isTime(f, env.model));
    (def.roles || []).forEach(r => {
      const old = (v.roles || {})[r.key] || [];
      if (r.key === 'category') take('category', r.labelKey === 'time' && timeCol ? [timeCol].concat(cols) : (v.roles.category || []).concat(v.roles.rows || [], v.roles.field || [], cols), r.max);
      else if (r.key === 'series') take('series', v.roles.series || [], r.max);
      else if (r.key === 'subcategory') take('subcategory', (v.roles.subcategory || []).concat(v.roles.columns || []), r.max);
      else if (r.key === 'rows') take('rows', (v.roles.rows || []).concat(v.roles.category || [], cols), r.max);
      else if (r.key === 'columns') take('columns', v.roles.columns || [], r.max);
      else if (r.key === 'ac' || r.key === 'indicator') take(r.key, main ? [main] : [], r.max);
      else if (r.key === 'ref' || r.key === 'goal') take(r.key, refs.concat(r.key === 'goal' ? (v.roles.goal || []) : []), r.max);
      else if (r.key === 'values') take('values', meas, r.max);
      else if (old.length) take(r.key, old, r.max);
    });
    const refList = roles.ref || roles.goal || [];
    const bases = refList.map(f => basisOf(f.name, env)).filter((b, i, a) => BASES.indexOf(b) >= 0 && a.indexOf(b) === i);
    const scenario = ['AC'].concat(bases).join('/');
    const dropped = meas.concat(cols).filter(f => !used[f.table + '|' + f.name]).map(f => f.name);
    const code = to === 'pnl' ? 'pnl' : (CODES[v.kind] || 'ck');
    return { code, from: v.kind, to, engine: def.engine, roles, scenario, dropped, same: to === v.kind };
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

  // Rahmen: was fehlt gegenüber dem DatenWG-Standard
  function frameFindings(S, opts) {
    const c = S.chrome || {}, h = c.header || {}, out = [];
    const multi = (S.pages || []).length > 1;
    if (!h.on) out.push({ code: 'header' });
    if (multi && !(h.on && h.navOn) && !(c.nav && c.nav.on)) out.push({ code: 'nav' });
    if (!(c.filter && c.filter.on)) out.push({ code: 'filter' });
    if (!(c.footer && c.footer.on)) out.push({ code: 'footer' });
    if (!(S.pixel && S.pixel.mode === 'lattice') || (opts && opts.gridIssues)) out.push({ code: 'grid' });
    const gaps = (S.pages || []).reduce((a, p) => a + (p.layout && p.layout.type !== 'leaf' ? leavesOf(p.layout).filter(l => !l.visual).length : 0), 0);
    if (gaps) out.push({ code: 'gaps', n: gaps });
    const d = S.design || {};
    if (d.surface !== 'kitchen' || d.header !== 'light' || d.tile !== 'border') out.push({ code: 'colors' });
    return out;
  }

  function check(S, env) {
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
    const frame = frameFindings(S, { gridIssues: env && env.gridIssues });
    const n = pages.reduce((a, p) => a + p.items.length, 0);
    return { frame, pages, counts: { frame: frame.length, visuals: pages.reduce((a, p) => a + p.items.filter(i => i.type === 'visual').length, 0), slicers: pages.reduce((a, p) => a + p.items.filter(i => i.type === 'slicer').length, 0), total: frame.length + n } };
  }

  // Rahmen nach DatenWG-Standard (die Maße wie ein neues Projekt in app.js defaultState). Raster und Farben setzt frame() über MK.
  function applyFrame(S, opts) {
    opts = opts || {}; const on = k => !opts.only || opts.only.indexOf(k) >= 0;
    const c = S.chrome = S.chrome || {};
    const h = c.header = Object.assign({ on: false, h: 56, logoPos: 'left', title: '', sub: '', navAuto: true, navOn: true, nav: [] }, c.header || {});
    if (on('header') && !h.on) { h.on = true; h.h = h.h || 56; }
    // Standardtexte eines frischen Projekts („Management Report“) gelten nicht für einen eingelesenen Bericht
    if (on('header') && (!h.title || (h.dflt && h.dflt.title))) { h.title = S.name || ''; if (h.dflt) delete h.dflt.title; }
    if (on('header') && h.dflt && h.dflt.sub) { h.sub = ''; delete h.dflt.sub; }
    if (on('nav') && (S.pages || []).length > 1 && !(h.on && h.navOn) && !(c.nav && c.nav.on)) { if (h.on) { h.navOn = true; h.navAuto = true; } else c.nav = Object.assign({}, c.nav || {}, { on: true, w: (c.nav && c.nav.w) || 64 }); }
    c.filter = Object.assign({ on: false, side: 'right', w: 200, topH: 56, collapsible: false, fields: [] }, c.filter || {});
    if (on('filter') && !c.filter.on) { c.filter.on = true; c.filter.side = c.filter.side || 'right'; c.filter.w = c.filter.w || 200; }
    c.footer = Object.assign({ on: false, h: 24, text: '' }, c.footer || {});
    if (on('footer') && !c.footer.on) { c.footer.on = true; c.footer.h = c.footer.h || 24; }
    if (on('footer') && opts.footerText && (!c.footer.text || (c.footer.dflt && c.footer.dflt.text))) { c.footer.text = opts.footerText; if (c.footer.dflt) delete c.footer.dflt.text; }
    return S;
  }

  const API = { suggest, convert, check, applyFrame, frameFindings, basisOf, isTime, targetOf, leavesOf };
  root.MK_STD = API;

  // ------------------------------------------------------------------ Oberfläche
  const MK = root.MK, I = root.MK_I18N;
  if (!MK || !I || typeof document === 'undefined' || !document.body) return;
  const t = (k, v) => I.t(k, v);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const $ = (s, r) => (r || document).querySelector(s);

  Object.assign(I.dict.de, {
    'std.h': 'In DatenWG-Standards bringen', 'std.p': '{p} Seite(n), {n} Kachel(n) aus „{r}“. Das Original im Projekt bleibt unverändert, die gerahmten Seiten kommen als neue Seiten dazu.',
    'std.frame': 'Rahmen', 'std.visuals': 'Visuals', 'std.none': 'Alles im Standard, hier gibt es nichts zu tun.',
    'std.f.header': 'Kopfband mit Titel', 'std.f.header.s': 'Titel und Untertitel oben, 56 px bei Full HD.',
    'std.f.nav': 'Navigation zwischen den Seiten', 'std.f.nav.s': 'Reiter im Kopfband für alle Seiten.',
    'std.f.filter': 'Filterpanel rechts', 'std.f.filter.s': 'Slicer gehören ins Panel, nicht auf die Fläche.',
    'std.f.footer': 'Fußleiste mit Quelle und Stand', 'std.f.footer.s': 'Woher die Zahlen kommen und wie aktuell sie sind.',
    'std.f.grid': 'Pixelraster mit 12 Spalten', 'std.f.grid.s': 'Gleiche Abstände, Kanten auf dem Raster.',
    'std.f.colors': 'Farben DatenWG', 'std.f.colors.s': 'Oberfläche „Kitchen“. Abwählen, um die Farben des Berichts (Kunden-CI) zu behalten.',
    'std.why.ck': 'ChartKitchen mit Szenario-Notation {s}', 'std.why.ck0': 'ChartKitchen statt Standard-Visual, Vergleichskennzahl im Bericht ergänzen', 'std.why.kpi0': 'KPI-Karte (ChartKitchen), Vergleichskennzahl im Bericht ergänzen',
    'std.f.gaps': 'Lücken schließen', 'std.f.gaps.s': '{n} leere Fläche(n) auf den Seiten, die Nachbarn füllen den Platz.', 'std.why.pie': 'Balken statt Kreis: Längen lassen sich genauer vergleichen als Winkel',
    'std.why.kpi': 'KPI-Karte (ChartKitchen) mit Vergleich {s}', 'std.why.gauge': 'KPI-Karte statt Tacho: Wert und Abweichung auf einen Blick',
    'std.why.matrix': 'Tabelle mit Abweichungen (ChartKitchen)', 'std.why.pnl': 'GuV mit P&L Statement byDatenWG, Kontenzeilen erkannt',
    'std.slicer': 'Slicer „{f}“ ins Filterpanel', 'std.noTitle': 'ohne Titel',
    'std.dropped': 'Beim Umstellen auf den Standard nicht übernommen: {f}',
    'std.all': 'Alle', 'std.noneSel': 'Keine',
    'std.go': 'Auswahl übernehmen ({n})', 'std.later': 'Nur ansehen, nichts ändern', 'std.close': 'Zum Editor',
    'std.done': 'In Standards gebracht: {n} Änderung(en). Strg+Z nimmt alles zurück.', 'std.suffix': ' (Standard)',
    'std.cmp.h': 'Vorher und nachher', 'std.cmp.p': 'Links der eingelesene Bericht, rechts die gerahmte Seite.', 'std.cmp.before': 'Vorher', 'std.cmp.after': 'Nachher',
    'std.undo': 'Rückgängig', 'std.cmp.btn': 'Vorher und nachher', 'std.footer': 'Quelle: {s}',
    'std.hints': 'Hinweise zum Einlesen', 'std.sec': 'Standards', 'std.secHint': 'Prüft Rahmen, Raster, Farben und Visuals gegen den DatenWG-Standard und schlägt Änderungen vor.', 'std.btn': 'In Standards bringen …',
    'mks.c.existing': 'Bestehendes Projekt', 'mks.c.existing.sub': 'Power-BI-Projekt (PBIP) oder Fabric App (Rayfin) einlesen und in unsere Standards bringen: Rahmen, Raster, IBCS-Visuals. Das Original bleibt unberührt.',
    'mks.badge.existing': 'neu', 'mks.go.existing': 'Projektordner wählen …', 'mks.x.existing': 'Was passiert beim Einlesen?',
    'mks.x.existing.t': 'Seiten, Kacheln und Modell kommen aus dem Ordner, die Dateien bleiben auf deinem Rechner. Danach zeigt MockupKitchen, was vom Standard abweicht, und du entscheidest Punkt für Punkt. Bei einer Fabric App (Ordner mit rayfin/rayfin.yml) liest MockupKitchen die Seiten von dwg direkt, eine fremde App genähert aus den DAX-Abfragen und Charts; was unsicher ist, steht als Hinweis da. Liegt der Bericht nur im Fabric-Workspace, hol ihn vorher als PBIP: in der Claude-App mit „Aus Fabric holen“, sonst mit dwg fabric pull.',
  });
  if (I.dict.en) Object.assign(I.dict.en, {
    'std.h': 'Bring up to DatenWG standards', 'std.p': '{p} page(s), {n} tile(s) from “{r}”. The original project stays as it is, the framed pages are added as new pages.',
    'std.frame': 'Frame', 'std.visuals': 'Visuals', 'std.none': 'Everything is standard, nothing to do here.',
    'std.f.header': 'Header with title', 'std.f.header.s': 'Title and subtitle on top, 56 px at Full HD.',
    'std.f.nav': 'Navigation between pages', 'std.f.nav.s': 'Tabs in the header for all pages.',
    'std.f.filter': 'Filter panel on the right', 'std.f.filter.s': 'Slicers belong in the panel, not on the canvas.',
    'std.f.footer': 'Footer with source and date', 'std.f.footer.s': 'Where the numbers come from and how current they are.',
    'std.f.grid': 'Pixel grid with 12 columns', 'std.f.grid.s': 'Equal gaps, edges on the grid.',
    'std.f.colors': 'DatenWG colours', 'std.f.colors.s': 'Surface “Kitchen”. Untick to keep the report colours (corporate design).',
    'std.why.ck': 'ChartKitchen with scenario notation {s}', 'std.why.ck0': 'ChartKitchen instead of a standard visual, add a comparison measure later', 'std.why.kpi0': 'KPI card (ChartKitchen), add a comparison measure later',
    'std.f.gaps': 'Close gaps', 'std.f.gaps.s': '{n} empty area(s) on the pages, the neighbours fill the space.', 'std.why.pie': 'Bars instead of a pie: lengths compare better than angles',
    'std.why.kpi': 'KPI card (ChartKitchen) with comparison {s}', 'std.why.gauge': 'KPI card instead of a gauge: value and variance at a glance',
    'std.why.matrix': 'Table with variances (ChartKitchen)', 'std.why.pnl': 'P&L with P&L Statement byDatenWG, account rows detected',
    'std.slicer': 'Slicer “{f}” into the filter panel', 'std.noTitle': 'untitled',
    'std.dropped': 'Not carried over when switching to the standard: {f}',
    'std.all': 'All', 'std.noneSel': 'None',
    'std.go': 'Apply selection ({n})', 'std.later': 'Just look, change nothing', 'std.close': 'To the editor',
    'std.done': 'Brought up to standard: {n} change(s). Ctrl+Z undoes all of it.', 'std.suffix': ' (standard)',
    'std.cmp.h': 'Before and after', 'std.cmp.p': 'Left the report as read, right the framed page.', 'std.cmp.before': 'Before', 'std.cmp.after': 'After',
    'std.undo': 'Undo', 'std.cmp.btn': 'Before and after', 'std.footer': 'Source: {s}',
    'std.hints': 'Notes on reading', 'std.sec': 'Standards', 'std.secHint': 'Checks frame, grid, colours and visuals against the DatenWG standard and suggests changes.', 'std.btn': 'Bring up to standards …',
    'mks.c.existing': 'Existing project', 'mks.c.existing.sub': 'Read a Power BI project (PBIP) or a Fabric app (Rayfin) and bring it up to our standards: frame, grid, IBCS visuals. The original stays untouched.',
    'mks.badge.existing': 'new', 'mks.go.existing': 'Choose project folder …', 'mks.x.existing': 'What happens when reading?',
    'mks.x.existing.t': 'Pages, tiles and model come from the folder, the files stay on your computer. MockupKitchen then shows what differs from the standard and you decide item by item. For a Fabric app (folder with rayfin/rayfin.yml) MockupKitchen reads pages built by dwg directly and approximates a third-party app from its DAX queries and charts; anything uncertain is listed as a note. If the report only lives in the Fabric workspace, fetch it as a PBIP first: in the Claude app with “Get from Fabric”, otherwise with dwg fabric pull.',
  });

  const gridIssues = () => { try { return MK.state.pages.reduce((a, p) => a + MK.gridCheck(p).findings.filter(f => f.level !== 'warn').length, 0); } catch (e) { return 0; } };
  const env = () => ({ catalog: MK.catalog, model: MK.state && MK.state.model, basisOf: MK.basisOfName, normVisual: MK.normVisual, t, gridIssues: MK.state && MK.state.pixel && MK.state.pixel.mode === 'lattice' ? gridIssues() : 0 });
  const css = `
  dialog.mkstd{width:980px}
  dialog.mkstd .dlg-body{max-height:68vh}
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
  .mkstd .cmp figure{margin:0}
  .mkstd .cmp figcaption{font-size:12px;font-weight:600;color:var(--ink-soft);margin-bottom:6px}
  .mkstd .cmp .img{border:1px solid var(--line);border-radius:8px;overflow:hidden;background:#fff;line-height:0}
  .mkstd .cmp .img svg{width:100%;height:auto}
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

  let res = null, picks = null, before = null, view = 'check', cmpPage = null, reportName = '', hints = [];
  const keyOf = it => it.type === 'frame' ? 'f:' + it.code : 'i:' + it.page + ':' + it.tile;

  function itemText(it) {
    if (it.type === 'slicer') return { b: t('std.slicer', { f: it.field.name }), s: '' };
    const s = it.sug, cat = MK.catalog;
    const lbl = k => ((cat.byId[k] || {}).label || k);
    const why = s.code === 'ck' || s.code === 'kpi' ? t('std.why.' + s.code + (s.scenario === 'AC' ? '0' : ''), { s: s.scenario }) : t('std.why.' + s.code);
    const engine = s.engine === 'ck' ? 'ChartKitchen' : s.engine === 'custom' ? 'byDatenWG' : s.engine;
    return { b: `${esc(it.title || t('std.noTitle'))}<span class="tag">${esc(lbl(s.from))}</span><span class="arr">→</span><span class="tag">${esc(lbl(s.to))} · ${esc(engine)}</span>`, s: why + (s.dropped.length ? '. ' + t('std.dropped', { f: s.dropped.join(', ') }) : ''), html: true };
  }
  function renderCheck() {
    view = 'check';
    const S = MK.state; const n = S.pages.reduce((a, p) => a + leavesOf(p.layout).filter(l => l.visual).length, 0);
    $('#dlgStdH', dlg).textContent = t('std.h');
    $('#dlgStdP', dlg).textContent = t('std.p', { p: S.pages.length, n, r: reportName || S.name || '' });
    let h = '';
    if (hints.length) h += `<details class="hints"${hints.some(x => x.code === 'approx') ? ' open' : ''}><summary>${esc(t('std.hints'))} (${hints.length})</summary><ul>${hints.map(x => `<li>${esc(x.text)}</li>`).join('')}</ul></details>`;
    if (!res.counts.total) h = `<p class="ok">${esc(t('std.none'))}</p>`;
    if (res.frame.length) {
      h += `<h3>${esc(t('std.frame'))}<span class="sp"></span></h3><div class="rows">`;
      res.frame.forEach(f => { const k = 'f:' + f.code; h += `<label class="it"><input type="checkbox" data-k="${k}"${picks[k] ? ' checked' : ''}><span><b>${esc(t('std.f.' + f.code))}</b><small>${esc(t('std.f.' + f.code + '.s', f))}</small></span></label>`; });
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
    const tb = e.target.closest('[data-cmp]'); if (tb) { cmpPage = tb.dataset.cmp; renderCompare(); }
  });

  function svgOf(pageId) { try { return root.MK_PNG ? root.MK_PNG.pageSvg(pageId, { chips: false, badges: true, notes: false }) : ''; } catch (e) { return ''; } }
  function renderCompare() {
    view = 'compare';
    const S = MK.state; if (!cmpPage || !S.pages.find(p => p.id === cmpPage)) cmpPage = S.cur;
    $('#dlgStdH', dlg).textContent = t('std.cmp.h'); $('#dlgStdP', dlg).textContent = t('std.cmp.p');
    const tabs = S.pages.map(p => `<button type="button" data-cmp="${esc(p.id)}" aria-pressed="${p.id === cmpPage}">${esc(p.name)}</button>`).join('');
    const b = before && before[cmpPage] || '';
    $('#dlgStdBody', dlg).innerHTML = `<div class="tabs">${tabs}</div><div class="cmp"><figure><figcaption>${esc(t('std.cmp.before'))}</figcaption><div class="img">${b}</div></figure><figure><figcaption>${esc(t('std.cmp.after'))}</figcaption><div class="img">${svgOf(cmpPage)}</div></figure></div>`;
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

  // Übernehmen: ein Rückgängig-Schritt. Liefert die Zahl der Änderungen.
  function frame() {
    const S = MK.state; const E = env(); let n = 0;
    before = {}; S.pages.forEach(p => { before[p.id] = svgOf(p.id); });
    const only = res.frame.filter(f => picks['f:' + f.code]).map(f => f.code);
    const src = (S.model && S.model.loadedAt && S.model.source) || reportName || S.name || '';
    applyFrame(S, { only, footerText: src ? t('std.footer', { s: src }) : '' });
    n += only.filter(c => c !== 'grid' && c !== 'colors').length;
    if (only.indexOf('colors') >= 0 && MK.surface && MK.surface.apply) { MK.surface.apply(S.design, 'kitchen'); S.design.surface = 'kitchen'; n++; }
    const touched = {};
    res.pages.forEach(p => {
      const page = S.pages.find(x => x.id === p.id); if (!page) return;
      p.items.forEach(it => {
        if (!picks[keyOf(it)]) return;
        const hit = findIn(page.layout, it.tile, null, -1); if (!hit || !hit.node.visual) return;
        if (it.type === 'slicer') {
          const list = S.chrome.filter.fields = S.chrome.filter.fields || [];
          if (!list.some(x => x.table === it.field.table && x.name === it.field.name)) list.push({ table: it.field.table, name: it.field.name, kind: it.field.kind || 'column', isNew: false, type: it.slicerType || 'dropdown' });
          if (!S.chrome.filter.on) S.chrome.filter.on = true;
          dropLeaf(page, it.tile);
        } else hit.node.visual = convert(hit.node.visual, it.sug, E);
        touched[p.id] = 1; n++;
      });
    });
    // Gerahmte Seiten: neue Seiten im Projekt (Namenszusatz, Herkunft statt pbir-Zuordnung)
    if (n) S.pages.forEach(p => {
      if (p.framedFrom) return;
      p.framedFrom = Object.assign({ name: p.name }, p.pbir && p.pbir.page ? { page: p.pbir.page } : {}, p.rayfin ? { rayfin: p.rayfin } : {});
      delete p.pbir; delete p.rayfin; p.name = p.name + t('std.suffix');
      leavesOf(p.layout).forEach(l => { const v = l.visual; if (v && (v.pbir || v.rayfin)) { v.framedFrom = Object.assign({ kind: v.kind }, v.pbir || {}, v.rayfin ? { rayfin: v.rayfin } : {}); delete v.pbir; delete v.rayfin; } });
    });
    // Fabric App: eigener App-Name, damit `dwg app page` eine neue App neben die alte legt (src/dwg/apps/<name>.ts)
    if (n && S.source && S.source.rayfin && !S.source.rayfin.framed) { S.name = (S.name || S.source.rayfin.name || 'App') + t('std.suffix'); S.source.rayfin.framed = true; }
    if (only.indexOf('gaps') >= 0) S.pages.forEach(p => { let k = 0; const stuck = {}; for (let guard = 0; guard < 60; guard++) { if (!p.layout || p.layout.type === 'leaf') break; const e = leavesOf(p.layout).find(l => !l.visual && !stuck[l.id]); if (!e) break; if (dropLeaf(p, e.id)) k++; else stuck[e.id] = 1; } if (k) n++; });
    // Raster: gewählt oder schon an (dann ziehen Rahmen, entfernte Slicer und geschlossene Lücken die Kanten nach)
    if (MK.toLattice && (only.indexOf('grid') >= 0 || (S.pixel && S.pixel.mode === 'lattice' && n))) { MK.toLattice(); if (only.indexOf('grid') >= 0) n++; }
    if (!n) return 0;
    MK.commit(); MK.toast(t('std.done', { n }));
    return n;
  }

  function open(opts) {
    opts = opts || {}; reportName = opts.report || reportName || '';
    if (opts.hints) hints = opts.hints.slice(); else if (opts.report) hints = [];
    res = check(MK.state, env()); picks = {};
    res.frame.forEach(f => { picks['f:' + f.code] = !(f.code === 'colors' && opts.keepColors); });
    res.pages.forEach(p => p.items.forEach(it => { picks[keyOf(it)] = true; }));
    renderCheck();
    if (!dlg.open) dlg.showModal();
    const b = $('#dlgStdBody', dlg); if (b) b.scrollTop = 0;
    const go = $('#stdGo', dlg); if (go) go.focus({ preventScroll: true });
    return res;
  }
  function compare() { if (!before) return false; renderCompare(); if (!dlg.open) dlg.showModal(); return true; }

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
  async function importDir(dir, o) {
    o = o || {};
    if (/\.SemanticModel$/i.test(dir.name)) throw new Error(t('mks.report.pickParent', { f: dir.name }));
    // Fabric App (Rayfin): eigener Leser (rayfin-import.js), danach derselbe Dialog
    if (root.MK_RAYFIN && await root.MK_RAYFIN.isRayfin(dir)) return root.MK_RAYFIN.importDir(dir, o);
    const r = await root.MK_PBIR.readDir(dir);
    if (!r || !r.pages || !r.pages.length) throw new Error('0 pages');
    const tm = o.model === false ? { files: [] } : await tmdlOf(dir);
    MK.reset();
    if (tm.files.length) await MK.ingestTmdlFiles(tm.files, { source: tm.name });
    root.MK_PBIR.applyTo(MK, r);
    const S = MK.state; const nm = r.name || dir.name;
    if (nm) { S.name = nm; if (S.dflt) delete S.dflt.name; MK.commit(); }
    if (MK.markClean) MK.markClean();
    if (o.open !== false) open({ report: nm });
    return { name: nm, pages: r.pages.length, tables: ((S.model || {}).tables || []).length, warnings: r.warnings || [] };
  }
  async function pickAndImport() {
    if (typeof root.showDirectoryPicker !== 'function') { MK.toast(t('mks.reportNo')); return null; }
    let dir;
    try { dir = await root.showDirectoryPicker({ id: 'mk-pbip', mode: 'read' }); }
    catch (e) { if (e && e.name !== 'AbortError') MK.toast(t('mks.report.fail', { msg: e.message || e.name })); return null; }
    try { return await importDir(dir); } catch (e) { MK.toast(t('mks.report.fail', { msg: e.message || e })); return null; }
  }

  Object.assign(API, { open, compare, frame, importDir, pickAndImport, tmdlOf, get before() { return before; }, get hints() { return hints.slice(); } });

  // Knopf im Reiter Bericht, vor „Stände vergleichen“
  { const anchor = $('#btnDiff'); const sec = anchor && anchor.closest('.section');
    if (sec) {
      const s = document.createElement('div'); s.className = 'section';
      s.innerHTML = `<h3 data-std="sec"></h3><p class="hint" data-std="hint"></p><div class="row wrap" style="margin-top:6px;gap:6px"><button class="btn" id="btnStd"></button><button class="btn" id="btnStdCmp" hidden></button></div>`;
      sec.parentNode.insertBefore(s, sec);
      const lbl = () => { $('[data-std="sec"]', s).textContent = t('std.sec'); $('[data-std="hint"]', s).textContent = t('std.secHint'); $('#btnStd', s).textContent = t('std.btn'); const c = $('#btnStdCmp', s); c.textContent = t('std.cmp.btn'); c.hidden = !before; };
      lbl(); if (I.onChange) I.onChange(lbl);
      $('#btnStd', s).onclick = () => open();
      $('#btnStdCmp', s).onclick = () => compare();
      dlg.addEventListener('close', lbl);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
