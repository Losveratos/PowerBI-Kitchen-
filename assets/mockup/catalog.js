/* MockupKitchen · Visual-Katalog
 * Jeder Eintrag beschreibt einen Kachel-Typ: Datenrollen (Mockup-Vokabular), mögliche Engines
 * (ck = ChartKitchen byDatenWG Custom Visual, native = Power-BI-Standardvisual, deneb = Deneb/Vega),
 * die ChartKitchen-Typ-ID und das Mapping der Mockup-Rollen auf pbir-Datenrollen des nativen Visuals.
 * Rollen-Vokabular: category, subcategory, series, ac, ref, fc, values, rows, columns, x, y, size,
 * indicator, goal, target, start, end, text, url, field.
 *
 * Zweisprachigkeit: IDs, Rollen-Schlüssel und Gruppen-IDs sind stabil und wandern unverändert in den
 * Export. Nur die Anzeige (label, group, note, Vorlagen-Texte, Demo-Beschreibungen) kommt über
 * MK_I18N und wird als Getter aufgelöst, damit bestehender Code weiterhin Strings bekommt.
 */
(function () {
  const T = (key, vars) => (window.MK_I18N ? window.MK_I18N.t(key, vars) : key);
  const HAS = key => !!(window.MK_I18N && window.MK_I18N.has(key));
  // Eigenschaft als sprachabhängigen Getter anlegen (Spread kopiert Getter nicht – dafür gibt es RX)
  const lazy = (obj, prop, fn) => { Object.defineProperty(obj, prop, { get: fn, enumerable: true, configurable: true }); return obj; };

  // Rollendefinition mit übersetztem Label. labelKey zeigt in den i18n-Zweig role.*
  function role(key, labelKey, kind, req, max) {
    return lazy({ key, kind, req, max, labelKey }, 'label', function () { return T('role.' + this.labelKey); });
  }
  // Rolle abwandeln, ohne den Label-Getter zu verlieren (ersetzt das frühere { ...R.x, … })
  function RX(base, over) {
    const o = {};
    Object.defineProperties(o, Object.getOwnPropertyDescriptors(base));
    Object.keys(over || {}).forEach(k => {
      if (k === 'labelKey') { o.labelKey = over.labelKey; }
      else o[k] = over[k];
    });
    return o;
  }

  const R = {
    category:    role('category',    'category',   'column',  true,  1),
    category2:   role('subcategory', 'category2',  'column',  false, 1),
    time:        role('category',    'time',       'column',  true,  1),
    series:      role('series',      'series',     'column',  false, 1),
    ac:          role('ac',          'ac',         'measure', true,  1),
    ref:         role('ref',         'ref',        'measure', false, 2),
    refReq:      role('ref',         'ref',        'measure', true,  2),
    fc:          role('fc',          'fc',         'column',  false, 1),
    values:      role('values',      'values',     'measure', true,  12),
    valuesAny:   role('values',      'valuesAny',  'any',     true,  20),
    rows:        role('rows',        'rows',       'column',  true,  4),
    cols:        role('columns',     'cols',       'column',  false, 3),
    x:           role('x',           'x',          'measure', true,  1),
    y:           role('y',           'y',          'measure', true,  1),
    size:        role('size',        'size',       'measure', false, 1),
    indicator:   role('indicator',   'indicator',  'measure', true,  1),
    goal:        role('goal',        'goal',       'measure', false, 1),
    start:       role('start',       'start',      'column',  true,  1),
    end:         role('end',         'end',        'column',  true,  1),
    field:       role('field',       'field',      'column',  true,  1),
    text:        role('text',        'text',       'any',     false, 1),
    geo:         role('category',    'geo',        'column',  true,  1),
    rowType:     role('rowType',     'rowType',    'column',  false, 1),
    // ab ChartKitchen 1.57: Teil der Blase (Rolle bubbleShare)
    share:       role('share',       'share',      'measure', false, 1),
  };
  // Rollen, die nur die Umsetzung mit Deneb kennt (Felder der Bibliothek „ChartKitchen für Deneb"); rolesFor() hängt sie bei engine deneb an
  const DENEB_ROLES = {
    fan: [role('lower', 'dnLower', 'measure', false, 1), role('upper', 'dnUpper', 'measure', false, 1)],
    zchart: [RX(R.ref, { max: 1 })],
    boxplot: [role('record', 'dnRecord', 'column', false, 1)],
    bubshare: [role('panel', 'dnPanel', 'column', false, 1)],
    pnltree: [role('parent', 'dnParent', 'column', true, 1), role('operator', 'dnOperator', 'column', false, 1), role('unitName', 'dnUnit', 'column', false, 1)],
    pnlmega: [role('acYtd', 'dnAcYtd', 'measure', false, 1), role('refYtd', 'dnRefYtd', 'measure', false, 1)],
    gantt: [role('progress', 'dnProgress', 'any', false, 1)],
    waterfall: [R.rowType], wfint: [R.rowType], wfkombi: [R.rowType],
  };

  // Rollen einer konkreten Kachel: Katalogrollen plus Darstellungsvarianten.
  // Small Multiples → Zusatzrolle „Small Multiples nach"; Feldparameter → die Achsenrolle nimmt mehrere Felder (die Optionen des Parameters).
  const R_MULT = role('multiples', 'multiples', 'column', false, 1);
  const NO_VARIANTS = ['multiples', 'map', 'treemap', 'decomp', 'pie', 'gauge', 'ndonut', 'scatpath', 'pnlmega', 'pnlbs', 'pnltree'];
  const hasCategory = def => !!(def && def.roles && def.roles.some(r => r.key === 'category' && r.kind === 'column'));
  const variantsFor = def => !!(def && hasCategory(def) && !NO_VARIANTS.includes(def.id));
  function rolesFor(def, v) {
    let base = (def && def.roles) || []; const a = (v && v.analysis) || {};
    if (def && v && v.engine === 'deneb' && DENEB_ROLES[def.id]) base = base.concat(DENEB_ROLES[def.id]);
    if (!variantsFor(def) || (!a.smallMultiples && !a.fieldParam)) return base;
    const out = base.map(r => (a.fieldParam && r.key === 'category' && r.kind === 'column') ? RX(r, { max: Math.max(r.max, 8) }) : r);
    if (a.smallMultiples && !out.some(r => r.key === 'multiples')) out.push(R_MULT);
    return out;
  }

  const BY_ID = {};
  // Kurzform: K(id, groupId, {engines, ck, native:{type, map}, roles, warnNote, sketch})
  // label kommt aus i18n (viz.<id>.label), note aus viz.<id>.note (falls vorhanden).
  function K(id, groupId, o) {
    const k = Object.assign({ id, groupId, engines: ['ck', 'native'], engine: 'ck', ck: id, sketch: id, roles: [], warnNote: false, noModeAs: null }, o);
    lazy(k, 'label', () => T('viz.' + id + '.label'));
    lazy(k, 'group', () => T('group.' + groupId));
    lazy(k, 'note', function () {
      if (HAS('viz.' + id + '.note')) return T('viz.' + id + '.note');
      return this.noModeAs ? T('viz.noMode.' + this.noModeAs) : '';
    });
    return k;
  }
  const STD = [R.category, R.ac, R.ref, R.fc];               // Standard-IBCS-Vergleich
  const TIME = [R.time, R.ac, R.ref, R.fc];
  // P&L Statement byDatenWG: dieselbe GUID und Rollen-Map für alle GuV-Varianten; das Zeitfeld (Rollen-Schlüssel category) ist die Rolle period
  const PNL_REF = { py: /(?<![a-z])(py|vj|vorjahr|prior|previous|ly)(?![a-z])/i, pl: /(?<![a-z])(pl|bu|budget|plan|target)(?![a-z])/i, fc: /(?<![a-z])(fc|forecast|prognose)(?![a-z])/i };
  const PNL_CV = { name: 'pnlByDatenWG', guid: 'pnlByDatenWG3F9A7D2C51E64B08A1C4E7F0B92D6358', map: { rows: 'levels', ac: 'ac', ref: PNL_REF, fc: 'fc', rowType: 'rowType' } };
  const PNL_CV_T = { name: PNL_CV.name, guid: PNL_CV.guid, map: Object.assign({}, PNL_CV.map, { category: 'period' }) };
  const PNL = { engines: ['custom'], engine: 'custom', ck: null, native: null };
  const PERIOD = RX(R.time, { labelKey: 'period' });

  const CATALOG = [
    // ---------- IBCS · Vergleich (Struktur) ----------
    K('columns', 'cols', { roles: TIME, native: { type: 'clusteredColumnChart', map: { category: 'Category', ac: 'Y', ref: 'Y' } } }),
    K('kombi', 'cols', { roles: TIME, engines: ['ck', 'deneb'], native: { type: 'clusteredColumnChart', map: { category: 'Category', ac: 'Y', ref: 'Y' } } }),
    K('colline', 'cols', { roles: TIME, native: { type: 'lineClusteredColumnComboChart', map: { category: 'Category', ac: 'Y', ref: 'Y2' } } }),
    K('absvar', 'cols', { roles: [R.category, R.ac, R.refReq], native: { type: 'clusteredColumnChart', map: { category: 'Category', ac: 'Y' } } }),
    K('relvar', 'cols', { roles: [R.category, R.ac, R.refReq], engines: ['ck', 'deneb'], native: { type: 'clusteredColumnChart', map: { category: 'Category', ac: 'Y' } } }),
    K('bars', 'cols', { roles: STD, native: { type: 'clusteredBarChart', map: { category: 'Category', ac: 'Y', ref: 'Y' } } }),
    K('barskombi', 'cols', { roles: [R.category, R.ac, R.refReq], engines: ['ck', 'deneb'], native: { type: 'clusteredBarChart', map: { category: 'Category', ac: 'Y', ref: 'Y' } } }),
    K('bullet', 'cols', { roles: [R.category, R.ac, R.refReq], native: { type: 'clusteredBarChart', map: { category: 'Category', ac: 'Y', ref: 'Y' } } }),
    K('tornado', 'cols', { roles: [R.category, R.ac, R.refReq], native: { type: 'clusteredBarChart', map: { category: 'Category', ac: 'Y', ref: 'Y' } } }),
    K('dotplot', 'cols', { roles: [R.category, R.ac, R.ref], native: { type: 'clusteredBarChart', map: { category: 'Category', ac: 'Y', ref: 'Y' } } }),
    K('pareto', 'cols', { roles: [R.category, R.ac], native: { type: 'lineClusteredColumnComboChart', map: { category: 'Category', ac: 'Y' } } }),
    K('stackcol', 'cols', { roles: [R.time, R.series, R.ac], native: { type: 'columnChart', map: { category: 'Category', series: 'Series', ac: 'Y' } } }),
    K('stackbar', 'cols', { roles: [R.category, R.series, R.ac], native: { type: 'barChart', map: { category: 'Category', series: 'Series', ac: 'Y' } } }),
    // Marimekko: ab ChartKitchen 1.57 gestapelte 100-%-Balken mit Zeilendicke nach Summe (B20, Blatt 02F)
    K('marimekko', 'cols', { roles: [R.category, R.series, R.ac], engines: ['ck', 'deneb'], native: null, ckFixed: { stackNormalize: 'pct100', stackThickness: 'total' } }),

    // ---------- IBCS · Zeit & Verlauf ----------
    K('line', 'time', { roles: TIME, native: { type: 'lineChart', map: { category: 'Category', ac: 'Y', ref: 'Y' } } }),
    K('varint', 'time', { roles: [R.time, R.ac, R.refReq, R.fc], engines: ['ck', 'deneb'], native: null }),
    K('slope', 'time', { roles: [R.category, R.ac, R.refReq], engines: ['ck', 'deneb'], native: { type: 'lineChart', map: { category: 'Category', ac: 'Y', ref: 'Y' } } }),
    K('fan', 'time', { roles: [R.time, R.ac, R.ref, R.fc], engines: ['ck', 'deneb'], native: { type: 'lineChart', map: { category: 'Category', ac: 'Y', ref: 'Y' } } }),
    K('zchart', 'time', { roles: [R.time, R.ac], engines: ['ck', 'deneb'], native: { type: 'lineChart', map: { category: 'Category', ac: 'Y' } } }),
    K('multiples', 'time', { roles: [R.time, RX(R.category2, { key: 'series', labelKey: 'facet', req: true }), R.ac, R.ref], native: { type: 'clusteredColumnChart', map: { category: 'Category', series: 'Rows', ac: 'Y', ref: 'Y' } } }),
    K('area', 'time', { roles: [R.time, R.ac, R.series], engines: ['native'], engine: 'native', ck: null, warnNote: true, native: { type: 'areaChart', map: { category: 'Category', ac: 'Y', series: 'Series' } } }),
    // ab ChartKitchen 1.55: eigener Modus stockflow (B11); Bestand, Zu- und Abfluss über die Token stock/inflow/outflow der Rolle rowType
    K('stockflow', 'time', { roles: [R.time, RX(R.series, { req: true, labelKey: 'flowKind' }), R.ac, R.ref, RX(R.rowType, { labelKey: 'rowTypeSf' })], engines: ['ck', 'deneb'], native: null }),
    // ab ChartKitchen 1.56: Säulen-Stapel als Fläche (B16, Blatt 08A)
    K('areastack', 'time', { roles: [R.time, RX(R.series, { req: true }), R.ac], engines: ['ck', 'native'], ckFixed: { stackShape: 'area' }, native: { type: 'areaChart', map: { category: 'Category', series: 'Series', ac: 'Y' } } }),
    // Linie kumuliert (chart.cumulative + cumulativeKind); R12 läuft ohne Jahresneustart
    K('cumline', 'time', { roles: TIME, engines: ['ck', 'native'], ckFixed: { cumulative: true }, native: { type: 'lineChart', map: { category: 'Category', ac: 'Y', ref: 'Y' } } }),
    // ab ChartKitchen 1.56: eine Linie je Serie, Index Basis 100 (B17, Blatt 07A)
    K('lineidx', 'time', { roles: [R.time, RX(R.series, { req: true }), R.ac], engines: ['ck', 'native'], ckFixed: { lineSeries: true, lineIndex: 'base100' }, native: { type: 'lineChart', map: { category: 'Category', series: 'Series', ac: 'Y' } } }),

    // ---------- IBCS · Wasserfall & Brücke ----------
    K('waterfall', 'struct', { roles: [R.category, R.ac], native: { type: 'waterfallChart', map: { category: 'Category', ac: 'Y' } } }),
    K('wfint', 'struct', { roles: [R.category, R.ac, R.refReq], engines: ['ck', 'deneb'], native: null }),
    K('wfkombi', 'struct', { roles: [R.category, R.ac, R.refReq], engines: ['ck', 'deneb'], native: null }),
    K('bridge', 'struct', { roles: [R.category, R.ac, R.refReq], engines: ['ck', 'deneb'], native: { type: 'waterfallChart', map: { category: 'Category', ac: 'Y' } } }),
    K('tree', 'struct', { roles: [R.category, R.category2, R.ac, R.ref], engines: ['ck', 'native'], native: { type: 'decompositionTreeVisual', map: { ac: 'Analyze', category: 'ExplainBy', subcategory: 'ExplainBy' } } }),
    K('heatmap', 'struct', { roles: [R.category, RX(R.category2, { req: true }), R.ac, R.ref], engines: ['ck', 'deneb', 'native'], native: { type: 'pivotTable', map: { category: 'Rows', subcategory: 'Columns', ac: 'Values' } } }),
    // Scatter/Bubble: ab ChartKitchen 1.47 eigener Modus „scatter" (Y = AC, X = xValue, Größe = bubbleSize). Rollen-Schlüssel x/y/size bleiben (gespeicherte Mockups).
    K('scatter', 'struct', { roles: [R.category, RX(R.x, { labelKey: 'xValue' }), RX(R.y, { labelKey: 'yAc' }), RX(R.size, { labelKey: 'bubble' })], native: { type: 'scatterChart', map: { category: 'Category', x: 'X', y: 'Y', size: 'Size' } } }),
    K('boxplot', 'struct', { roles: [R.category, RX(R.ac, { labelKey: 'valueCol', kind: 'any' })], engines: ['ck', 'deneb'], native: null }),
    // ab ChartKitchen 1.57: Zeitpfad im Scatter (B18, Blätter 07D/07E). Datenvertrag des Play-Modus: Kategorie = Periode, Serie = Einheit, AC = Y, X-Achse = xValue
    K('scatpath', 'struct', { roles: [PERIOD, RX(R.series, { labelKey: 'unit' }), RX(R.x, { labelKey: 'xValue' }), RX(R.y, { labelKey: 'yAc' }), RX(R.size, { labelKey: 'bubble' })], engines: ['ck', 'deneb'], native: null, ckFixed: { scatterPath: 'line', scatterColorBy: 'group', scatterQuadrant: 'off', scatterArrows: false } }),
    // ab ChartKitchen 1.57: Kreissegment je Blase (B19, Blätter 10E/10G); bubbleShare braucht bubbleSize
    K('bubshare', 'struct', { roles: [R.category, RX(R.x, { labelKey: 'xValue' }), RX(R.y, { labelKey: 'yAc' }), RX(R.size, { labelKey: 'bubble', req: true }), RX(R.share, { req: true })], engines: ['ck', 'native'], ckFixed: { scatterQuadrant: 'off', scatterValueLabels: true }, native: { type: 'scatterChart', map: { category: 'Category', x: 'X', y: 'Y', size: 'Size' } } }),
    // P&L Statement byDatenWG als Werttreiberbaum (Ansicht tree) und als Sankey (Ansicht sankey, ab 1.6)
    K('pnltree', 'struct', Object.assign({ roles: [R.rows, RX(PERIOD, { req: false }), R.ac, RX(R.ref, { max: 3 }), R.rowType], customVisual: PNL_CV_T, cvFixed: { 'state.uiState': '{"view":"tree"}' } }, PNL)),
    K('pnlsankey', 'struct', Object.assign({ roles: [R.rows, R.ac, R.rowType], customVisual: PNL_CV, cvFixed: { 'state.uiState': '{"view":"sankey"}' } }, PNL)),
    K('gantt', 'struct', { roles: [R.category, R.start, R.end, R.series], engines: ['custom', 'deneb'], engine: 'custom', ck: null, native: null, customVisual: { name: 'dataKitchenGantt', guid: 'dataKitchenGanttD7C41F0A93E24B6BA1F3C5E8A20D9B44', map: { category: 'task', start: 'start', end: 'end', series: 'phase' } } }),

    // ---------- Tabellen & KPI ----------
    // Zeitfeld (Rollen-Schlüssel category, wie bisher) = ChartKitchen-Rolle „trend" (ab 1.47): Karte wird zur Zeitreihe mit Sparkline oder Säulen
    K('kpi', 'table', { roles: [R.indicator, R.goal, RX(R.time, { req: false, labelKey: 'timeSpark' })], native: { type: 'card', map: { indicator: 'Values' } } }),
    K('card', 'table', { roles: [R.indicator], engines: ['native'], engine: 'native', ck: null, native: { type: 'card', map: { indicator: 'Values' } } }),
    K('multirow', 'table', { roles: [R.values], engines: ['native'], engine: 'native', ck: null, native: { type: 'multiRowCard', map: { values: 'Values' } } }),
    K('table', 'table', { roles: [R.rows, R.ac, R.ref], native: { type: 'tableEx', map: { rows: 'Values', ac: 'Values', ref: 'Values' } } }),
    K('pnl', 'table', { roles: [R.rows, R.ac, RX(R.ref, { max: 3 }), RX(R.fc, { kind: 'measure', labelKey: 'fcM' }), R.rowType], engines: ['custom'], engine: 'custom', ck: null, native: null, customVisual: PNL_CV }),
    // P&L Statement byDatenWG: Mega-Table (columns.template, ab 1.2) sowie Bilanz und Cashflow (T05A/T05B, ab 1.7)
    // ab 0.11: Periode freiwillig. Ohne sie zeigt das Visual einen Block (GuV-Templates T03 bis 12H wie im Showcase), mit ihr Monat | YTD
    K('pnlmega', 'table', Object.assign({ roles: [R.rows, RX(PERIOD, { req: false }), R.ac, RX(R.ref, { max: 3 }), RX(R.fc, { kind: 'measure', labelKey: 'fcM' }), R.rowType], customVisual: PNL_CV_T }, PNL)),
    K('pnlbs', 'table', Object.assign({ roles: [R.rows, RX(PERIOD, { req: true }), R.ac, RX(R.ref, { max: 3 }), RX(R.rowType, { labelKey: 'rowTypeBs' })], customVisual: PNL_CV_T }, PNL)),
    // ChartKitchen selbst: Modus pnl (GuV mit Kaskade) und table mit Spaltengruppen (Rolle colgroup = Matrix)
    K('ckpnl', 'table', { roles: [R.rows, R.ac, R.ref, R.fc, R.rowType], engines: ['ck', 'deneb'], native: null }),
    K('ckmatrix', 'table', { roles: [R.rows, RX(R.cols, { req: true, max: 2 }), R.ac, R.ref], engines: ['ck', 'native'], native: { type: 'pivotTable', map: { rows: 'Rows', columns: 'Columns', ac: 'Values', ref: 'Values' } } }),
    K('sparktable', 'table', { roles: [R.rows, R.time, R.ac, R.ref], engines: ['ck', 'deneb'], native: { type: 'tableEx', map: { rows: 'Values', ac: 'Values' } } }),
    K('matrix', 'table', { roles: [R.rows, R.cols, R.values], engines: ['native'], engine: 'native', ck: null, native: { type: 'pivotTable', map: { rows: 'Rows', columns: 'Columns', values: 'Values' } } }),
    K('gauge', 'table', { roles: [R.indicator, R.goal], engines: ['native'], engine: 'native', ck: null, warnNote: true, native: { type: 'gauge', map: { indicator: 'Y', goal: 'TargetValue' } } }),

    // ---------- Native Sonstige ----------
    // Klassiker für Berichte, die nur mit nativen Visuals arbeiten: ohne Szenario-Notation, Legende optional
    K('ncolumn', 'native', { roles: [R.category, R.series, RX(R.values, { max: 5 })], engines: ['native'], engine: 'native', ck: null, plain: true, sketch: 'ncolumn', native: { type: 'clusteredColumnChart', map: { category: 'Category', series: 'Series', values: 'Y' } } }),
    K('nbar', 'native', { roles: [R.category, R.series, RX(R.values, { max: 5 })], engines: ['native'], engine: 'native', ck: null, plain: true, sketch: 'nbar', native: { type: 'clusteredBarChart', map: { category: 'Category', series: 'Series', values: 'Y' } } }),
    K('nline', 'native', { roles: [R.time, R.series, RX(R.values, { max: 5 })], engines: ['native'], engine: 'native', ck: null, plain: true, sketch: 'nline', native: { type: 'lineChart', map: { category: 'Category', series: 'Series', values: 'Y' } } }),
    K('ndonut', 'native', { roles: [R.category, R.ac], engines: ['native'], engine: 'native', ck: null, plain: true, sketch: 'donut', native: { type: 'donutChart', map: { category: 'Category', ac: 'Y' } } }),
    K('pie', 'native', { roles: [R.category, R.ac], engines: ['native'], engine: 'native', ck: null, warnNote: true, native: { type: 'pieChart', map: { category: 'Category', ac: 'Y' } } }),
    K('treemap', 'native', { roles: [R.category, R.ac], engines: ['native'], engine: 'native', ck: null, native: { type: 'treemap', map: { category: 'Group', ac: 'Values' } } }),
    K('decomp', 'native', { roles: [R.ac, RX(R.category, { key: 'category', labelKey: 'explainBy', max: 6 })], engines: ['native'], engine: 'native', ck: null, native: { type: 'decompositionTreeVisual', map: { ac: 'Analyze', category: 'ExplainBy' } } }),
    K('map', 'native', { roles: [R.geo, R.size], engines: ['native'], engine: 'native', ck: null, native: { type: 'map', map: { category: 'Category', size: 'Size' } } }),
    K('deneb', 'native', { roles: [R.valuesAny], engines: ['deneb'], engine: 'deneb', ck: null, native: null }),

    // ---------- Steuerung & Text ----------
    K('slicer', 'ctrl', { roles: [R.field], engines: ['native'], engine: 'native', ck: null, native: { type: 'slicer', map: { field: 'Values' } } }),
    K('text', 'ctrl', { roles: [R.text], engines: ['native'], engine: 'native', ck: null, native: { type: 'textbox', map: {} } }),
    K('image', 'ctrl', { roles: [], engines: ['native'], engine: 'native', ck: null, native: { type: 'image', map: {} } }),
    K('button', 'ctrl', { roles: [], engines: ['native'], engine: 'native', ck: null, native: { type: 'actionButton', map: {} } }),
  ];
  CATALOG.forEach(k => { BY_ID[k.id] = k; });

  // ChartKitchen-Modi (chart.orientation laut Feldvertrag). Typen ohne Modus bekommen keine ck-Engine (Review: Engine-Whitelist).
  const CK_MODE = {
    columns: 'columns', kombi: 'columns', colline: 'columns', absvar: 'columns', relvar: 'columns', stackcol: 'columns', multiples: 'columns',
    bars: 'bars', barskombi: 'bars', bullet: 'bars', tornado: 'bars', stackbar: 'bars',
    dotplot: 'dumbbell', pareto: 'pareto', line: 'line', fan: 'line', zchart: 'line', slope: 'slope',
    varint: 'intwaterfall', wfint: 'intwaterfall', waterfall: 'waterfall', wfkombi: 'waterfall', bridge: 'catbridge',
    kpi: 'cards', table: 'table', sparktable: 'table', heatmap: 'table',
    scatter: 'scatter',                                            // ab ChartKitchen 1.47
    // ab ChartKitchen 1.55 bis 1.57 (Quelle: ibcsInspiredChartDeck/capabilities.json, chart.orientation)
    stockflow: 'stockflow', areastack: 'columns', cumline: 'line', lineidx: 'line',
    scatpath: 'scatter', bubshare: 'scatter', ckpnl: 'pnl', ckmatrix: 'table', marimekko: 'bars',
  };
  // ChartKitchen-Optionen je Kachel (Property-Namen aus capabilities.json, Objekt chart; ab ChartKitchen 1.47).
  // def = Vorgabe des Visuals. role = Option wirkt nur, wenn diese Rolle gebunden ist (KPI: Zeitfeld = Rolle trend).
  // Zustand: v.ckProps hält nur bewusst gewählte Werte; Export: visuals[].chartKitchenProps mit aufgelösten Werten (nur engine ck).
  const CK_OPTS = {
    kpi: [{ key: 'cardTrendChart', values: ['off', 'sparkline', 'columns'], def: 'sparkline', role: 'category' },
          { key: 'cardTrendValue', values: ['last', 'sum'], def: 'last', role: 'category' }],
    bridge: [{ key: 'bridgeOrientation', values: ['auto', 'bars', 'columns'], def: 'auto' }],
    scatter: [{ key: 'scatterQuadrant', values: ['off', 'mean', 'median'], def: 'mean' }],
    // ab ChartKitchen 1.55 bis 1.57. bool: true = Schalter im Visual; der Zustand hält 'off'/'on', der Export true/false
    stockflow: [{ key: 'sfNet', values: ['on', 'off'], def: 'on', bool: true }],
    cumline: [{ key: 'cumulativeKind', values: ['ytd', 'qtd', 'r12'], def: 'ytd' }],
    scatpath: [{ key: 'scatterPlay', values: ['off', 'on'], def: 'off', bool: true },
               { key: 'scatterPathArrow', values: ['off', 'on'], def: 'off', bool: true }],
    bubshare: [{ key: 'scatterTotalBubble', values: ['off', 'on'], def: 'off', bool: true }],
    // P&L Statement byDatenWG (engine custom). obj = Objekt der capabilities.json; Export über cvPropsOf, nicht chartKitchenProps
    // ab 0.11 alle Mega-Templates von P&L 1.10 (MEGA_PRESETS ohne off; Bilanz und Cashflow stehen bei pnlbs)
    pnlmega: [{ key: 'template', obj: 'columns', values: ['T01A', 'T01B', 'T01C', 'T01D', 'T02A', 'T02B', 'T02C', 'T02D', 'T02E', 'T02F', 'T03A', 'T03B', 'T04A', 'T04B', 'T04C', 'T04D', 'T04E', '12A', '12G', '12H'], def: 'T01A' }],
    pnlbs: [{ key: 'template', obj: 'columns', values: ['T05A', 'T05B'], def: 'T05A' }],
    pnltree: [{ key: 'treeCard', obj: 'columns', values: ['months', 'delta', 'bridge'], def: 'months' }],
  };
  const ckOptsFor = kind => CK_OPTS[kind] || [];
  // Wert einer Option: bewusst gewählt (v.ckProps) oder Vorgabe des Visuals
  function ckValue(v, key) {
    const opt = ckOptsFor(v && v.kind).find(o => o.key === key); if (!opt) return null;
    const x = ((v && v.ckProps) || {})[key];
    return opt.values.includes(x) ? x : opt.def;
  }
  const exportValue = (o, x) => (o.bool ? x === 'on' : x);
  // Aufgelöste Optionen für den Export: nur bei engine ck und nur Optionen, deren Rolle gebunden ist; sonst null (Schlüssel fällt weg).
  // Feste Werte des Typs (ckFixed) stehen immer vorn; Typen ohne ckFixed und ohne bool-Option liefern dasselbe wie vor 0.7.
  function ckPropsOf(v) {
    if (!v || v.engine !== 'ck') return null;
    const def = BY_ID[v.kind];
    const out = Object.assign({}, (def && def.ckFixed) || {});
    ckOptsFor(v.kind).forEach(o => { if (o.obj) return; if (o.role && !(((v.roles || {})[o.role]) || []).length) return; out[o.key] = exportValue(o, ckValue(v, o.key)); });
    return Object.keys(out).length ? out : null;
  }
  // Format-Einstellungen eines Custom Visuals byDatenWG (heute P&L Statement): { 'objekt.eigenschaft': Wert } oder null.
  // Template: templateApplied = template, sonst wendet das Visual das Template beim ersten Rendern erneut an (AGENT-GUIDE, Echo-Guard).
  // T05A ohne Zeilentyp-Spalte: statement.stockMode = allStock (Bilanz, jede Zeile ein Bestand).
  function cvPropsOf(v) {
    if (!v || v.engine !== 'custom') return null;
    const def = BY_ID[v.kind]; if (!def || !def.customVisual) return null;
    const out = Object.assign({}, def.cvFixed || {});
    ckOptsFor(v.kind).forEach(o => {
      if (!o.obj) return;
      const x = ckValue(v, o.key);
      out[o.obj + '.' + o.key] = exportValue(o, x);
      if (o.key === 'template') {
        out['columns.templateApplied'] = x;
        if (x === 'T05A' && !(((v.roles || {}).rowType) || []).length) out['statement.stockMode'] = 'allStock';
      }
    });
    return Object.keys(out).length ? out : null;
  }
  // Schlagworte für den Filter der Typauswahl (feste Menge, Reihenfolge = Anzeige)
  const TAG_IDS = ['zeit', 'struktur', 'abweichung', 'kpi', 'tabelle', 'anteil', 'verteilung', 'geo', 'ibcs', 'nativ', 'filter', 'text'];
  const TAGS = {
    columns: ['zeit', 'ibcs'], kombi: ['zeit', 'abweichung', 'ibcs'], colline: ['zeit', 'ibcs'],
    absvar: ['abweichung', 'zeit', 'ibcs'], relvar: ['abweichung', 'zeit', 'ibcs'],
    bars: ['struktur', 'abweichung', 'ibcs'], barskombi: ['struktur', 'abweichung', 'ibcs'], dotplot: ['struktur', 'abweichung', 'ibcs'], tornado: ['struktur', 'abweichung', 'ibcs'],
    bullet: ['struktur', 'kpi', 'ibcs'], pareto: ['struktur', 'anteil', 'ibcs'],
    stackcol: ['zeit', 'anteil', 'ibcs'], stackbar: ['struktur', 'anteil', 'ibcs'], marimekko: ['struktur', 'anteil', 'ibcs'],
    line: ['zeit', 'ibcs'], fan: ['zeit', 'ibcs'], zchart: ['zeit', 'ibcs'], varint: ['zeit', 'abweichung', 'ibcs'],
    slope: ['struktur', 'abweichung', 'ibcs'], multiples: ['zeit', 'struktur', 'ibcs'], area: ['zeit', 'anteil', 'nativ'],
    stockflow: ['zeit', 'ibcs'], areastack: ['zeit', 'anteil', 'ibcs'], cumline: ['zeit', 'abweichung', 'ibcs'], lineidx: ['zeit', 'ibcs'],
    waterfall: ['abweichung', 'ibcs'], wfint: ['abweichung', 'ibcs'], wfkombi: ['abweichung', 'ibcs'], bridge: ['abweichung', 'ibcs'],
    tree: ['struktur', 'abweichung'], decomp: ['struktur', 'abweichung', 'nativ'], heatmap: ['struktur', 'tabelle', 'ibcs'],
    scatter: ['verteilung', 'ibcs'], scatpath: ['verteilung', 'zeit', 'ibcs'], bubshare: ['verteilung', 'anteil', 'ibcs'],
    boxplot: ['verteilung'], gantt: ['zeit'],
    pnltree: ['struktur', 'abweichung', 'ibcs'], pnlsankey: ['struktur', 'anteil'],
    kpi: ['kpi', 'zeit', 'ibcs'], card: ['kpi', 'nativ'], multirow: ['kpi', 'nativ'], gauge: ['kpi', 'nativ'],
    table: ['tabelle', 'ibcs'], sparktable: ['tabelle', 'zeit', 'ibcs'], pnl: ['tabelle', 'ibcs'], matrix: ['tabelle', 'nativ'],
    pnlmega: ['tabelle', 'abweichung', 'ibcs'], pnlbs: ['tabelle', 'ibcs'], ckpnl: ['tabelle', 'abweichung', 'ibcs'], ckmatrix: ['tabelle', 'ibcs'],
    ncolumn: ['nativ', 'zeit'], nbar: ['nativ', 'struktur'], nline: ['nativ', 'zeit'],
    ndonut: ['anteil', 'nativ'], pie: ['anteil', 'nativ'], treemap: ['anteil', 'nativ'], map: ['geo', 'nativ'], deneb: ['nativ'],
    slicer: ['filter', 'nativ'], button: ['filter', 'nativ'], text: ['text', 'nativ'], image: ['text', 'nativ'],
  };
  const tagsOf = kind => ((BY_ID[kind] && BY_ID[kind].tags) || []).slice();
  CATALOG.forEach(k => {
    k.tags = (TAGS[k.id] || []).filter(t => TAG_IDS.includes(t));
    k.ckMode = CK_MODE[k.id] || null;
    if (!k.ckMode) {
      k.ck = null; k.engines = k.engines.filter(e => e !== 'ck');
      if (!k.engines.length) k.engines = k.native ? ['native'] : ['deneb'];
      if (!k.engines.includes(k.engine)) k.engine = k.engines[0];
      // note ist ein Getter: statt zuzuweisen nur merken, worauf der Hinweis hinausläuft
      if (!HAS('viz.' + k.id + '.note')) k.noModeAs = k.engines[0] === 'deneb' ? 'deneb' : 'native';
    }
    // Deneb: für jede Kachelart, die eine Vorlage in der Bibliothek hat (Zuordnung in deneb.js)
    if (window.MK_DENEB && window.MK_DENEB.supports(k.id) && !k.engines.includes('deneb')) k.engines = k.engines.concat('deneb');
    // Ziele: Power-BI-Bericht (pbi) und Skizze (wire) immer; Fabric App (app) nur, was die dwg cli aus einer Spec erzeugt:
    // ChartKitchen-Modus oder P&L Statement byDatenWG
    const app = !!k.ckMode || !!(k.customVisual && k.customVisual.name === 'pnlByDatenWG');
    k.targets = app ? ['pbi', 'app', 'wire'] : ['pbi', 'wire'];
  });
  // Polarität raten: Kennzahlen, bei denen „kleiner = besser" gilt (Review Data-Viz: Kostenüberschreitung darf nicht grün sein)
  const LOWER_RX = /kosten|cost|aufwand|expense|ausgaben|churn|fehler|defect|reklamation|retour|return|verlust|loss|dso|durchlauf|lead ?time|risiko|risk|ausfall|downtime|abgang|attrition|schulden|debt/i;
  const polarityFor = name => LOWER_RX.test(String(name || '')) ? 'lower' : 'higher';

  const GROUP_IDS = [];
  CATALOG.forEach(k => { if (!GROUP_IDS.includes(k.groupId)) GROUP_IDS.push(k.groupId); });

  // Engine-Beschriftungen sprachabhängig (die Schlüssel ck/native/deneb bleiben)
  const ENGINE_LABEL = {};
  ['ck', 'native', 'deneb', 'custom'].forEach(e => lazy(ENGINE_LABEL, e, () => T('engine.' + e)));

  // Demo-Modell: kleines Beispielmodell für Workshops ohne TMDL. Gleiche Struktur wie der TMDL-Parser liefert.
  const col_ = (name, type, desc) => ({ name, kind: 'column', type, desc: desc || '', hidden: false, format: '' });
  const mea_ = (name, format, desc) => ({ name, kind: 'measure', type: 'measure', desc: desc || '', hidden: false, format: format || '#,##0' });
  // Als Funktion, damit Beschreibungen und Measure-Namen in der gewählten Sprache entstehen (ohne lang: UI-Sprache).
  // Die deutschen Namen sind unverändert; im EN-Modus heißen die Demo-Measures englisch (Revenue, Cost, …).
  // Ein einmal geladenes Modell steht mit seinen Namen im Projektzustand; bestehende deutsche Projekte bleiben also deutsch.
  const DEMO_IDS = ['controlling', 'sales', 'hr', 'marketing', 'pnl'];
  function demoModel(id, lang) {
    id = DEMO_IDS.includes(id) ? id : 'controlling';
    const L = (key, vars) => (lang && window.MK_I18N ? window.MK_I18N.tl(lang, key, vars) : T(key, vars));
    const MN = k => L('demo.mn.' + k);
    const dimDate = () => ({ name: 'DimDate', desc: L('demo.date'), columns: [col_('Date', 'dateTime'), col_('Year', 'int64'), col_('Quarter', 'string'), col_('Month', 'string', L('demo.month')), col_('MonthKey', 'int64'), col_('IsForecast', 'int64', L('demo.isForecast'))], measures: [] });
    const scen = () => [mea_('AC', '#,##0', L('demo.ac')), mea_('PY', '#,##0', L('demo.py')), mea_('PL', '#,##0', L('demo.pl')), mea_('FC', '#,##0', L('demo.fc')), mea_('BU', '#,##0', L('demo.bu')), mea_('ΔPL', '#,##0', 'AC − PL'), mea_('ΔPL%', '0.0%', '(AC − PL) / PL'), mea_('ΔPY', '#,##0', 'AC − PY'), mea_('ΔPY%', '0.0%', '(AC − PY) / PY')];
    const src = L('demo.sourceOf', { m: L('demo.models.' + id) });
    if (id === 'sales') return { source: src, tables: [
      dimDate(),
      { name: 'DimProduct', desc: L('demo.products'), columns: [col_('Product', 'string'), col_('Category', 'string', L('demo.productLine')), col_('Brand', 'string')], measures: [] },
      { name: 'DimRegion', desc: L('demo.regions'), columns: [col_('Region', 'string'), col_('Country', 'string'), col_('SalesOffice', 'string')], measures: [] },
      { name: 'DimCustomer', desc: L('demo.customers'), columns: [col_('Customer', 'string'), col_('Segment', 'string'), col_('KeyAccount', 'string'), col_('Industry', 'string')], measures: [] },
      { name: 'DimSalesRep', desc: L('demo.salesReps'), columns: [col_('SalesRep', 'string'), col_('Team', 'string')], measures: [] },
      { name: '_Measures', desc: L('demo.measures'), columns: [], measures: scen().concat([mea_(MN('revenue'), '#,##0'), mea_(MN('orderIntake'), '#,##0'), mea_(MN('orders'), '#,##0'), mea_(MN('avgOrder'), '#,##0', L('demo.avgOrder')), mea_(MN('margin'), '#,##0', L('demo.margin')), mea_(MN('marginPct'), '0.0%'), mea_(MN('qty'), '#,##0'), mea_(MN('customers'), '#,##0'), mea_(MN('newCustomers'), '#,##0'), mea_('Pipeline', '#,##0'), mea_(MN('winRate'), '0.0%'), mea_(MN('returnsPct'), '0.0%'), mea_(MN('discountPct'), '0.0%')]) },
    ] };
    if (id === 'hr') return { source: src, tables: [
      dimDate(),
      { name: 'DimEmployee', desc: L('demo.employees'), columns: [col_('Employee', 'string'), col_('Department', 'string'), col_('Location', 'string'), col_('ContractType', 'string'), col_('Gender', 'string'), col_('AgeGroup', 'string'), col_('Tenure', 'string')], measures: [] },
      { name: 'DimOrgUnit', desc: L('demo.orgUnits'), columns: [col_('OrgUnit', 'string'), col_('Division', 'string'), col_('CostCenter', 'string')], measures: [] },
      { name: '_Measures', desc: L('demo.measures'), columns: [], measures: [mea_('Headcount', '#,##0'), mea_('FTE', '#,##0.0'), mea_(MN('hires'), '#,##0'), mea_(MN('leavers'), '#,##0'), mea_(MN('turnoverPct'), '0.0%'), mea_(MN('sickPct'), '0.0%'), mea_(MN('overtime'), '#,##0'), mea_(MN('persCostAc'), '#,##0'), mea_(MN('persCostPl'), '#,##0'), mea_(MN('persCostPy'), '#,##0'), mea_(MN('vacancies'), '#,##0'), mea_('Time-to-Hire', '#,##0'), mea_(MN('trainingDays'), '#,##0.0'), mea_(MN('womenPct'), '0.0%'), mea_(MN('avgAge'), '#,##0.0')] },
    ] };
    if (id === 'marketing') return { source: src, tables: [
      dimDate(),
      { name: 'DimChannel', desc: L('demo.channels'), columns: [col_('Channel', 'string'), col_('Campaign', 'string'), col_('Source', 'string'), col_('Medium', 'string'), col_('Device', 'string')], measures: [] },
      { name: 'DimLanding', desc: L('demo.landing'), columns: [col_('LandingPage', 'string'), col_('Funnel', 'string'), col_('Country', 'string')], measures: [] },
      { name: '_Measures', desc: L('demo.measures'), columns: [], measures: [mea_('Sessions', '#,##0'), mea_('Visitors', '#,##0'), mea_('Impressions', '#,##0'), mea_('Clicks', '#,##0'), mea_('CTR%', '0.00%'), mea_('Conversions', '#,##0'), mea_('Conversion-Rate%', '0.00%'), mea_('Bounce-Rate%', '0.0%'), mea_('Ad Spend', '#,##0'), mea_('Ad Spend PL', '#,##0'), mea_('CPC', '#,##0.00'), mea_('CPA', '#,##0.00'), mea_('ROAS', '#,##0.0'), mea_(MN('revenue'), '#,##0'), mea_(MN('revenuePy'), '#,##0'), mea_(MN('newsletter'), '#,##0'), mea_(MN('avgSession'), '#,##0')] },
    ] };
    if (id === 'pnl') return { source: src, tables: [
      dimDate(),
      { name: 'DimAccount', desc: L('demo.pnlAccounts'), columns: [col_('L1', 'string'), col_('L2', 'string'), col_('L3', 'string'), col_('Account', 'string', L('demo.accountItem')), col_('RowType', 'string', L('demo.rowType')), col_('Sign', 'int64', L('demo.sign')), col_('SortKey', 'int64')], measures: [] },
      { name: 'DimCostCenter', desc: L('demo.costCenters'), columns: [col_('CostCenter', 'string'), col_('Area', 'string')], measures: [] },
      { name: 'DimCompany', desc: L('demo.companies'), columns: [col_('Company', 'string'), col_('Country', 'string'), col_('Currency', 'string')], measures: [] },
      { name: '_Measures', desc: L('demo.measures'), columns: [], measures: scen().concat([mea_(MN('netSales'), '#,##0'), mea_(MN('material'), '#,##0'), mea_(MN('grossProfit'), '#,##0'), mea_(MN('personnel'), '#,##0'), mea_(MN('otherExp'), '#,##0'), mea_('EBITDA', '#,##0'), mea_(MN('depreciation'), '#,##0'), mea_('EBIT', '#,##0'), mea_(MN('finResult'), '#,##0'), mea_(MN('taxes'), '#,##0'), mea_(MN('netIncome'), '#,##0'), mea_(MN('ebitdaMarginPct'), '0.0%')]) },
    ] };
    return { source: src, tables: [
      dimDate(),
      { name: 'DimProduct', desc: L('demo.products'), columns: [col_('Product', 'string'), col_('Category', 'string', L('demo.productLine')), col_('Brand', 'string')], measures: [] },
      { name: 'DimRegion', desc: L('demo.regions'), columns: [col_('Region', 'string'), col_('Country', 'string'), col_('SalesOffice', 'string')], measures: [] },
      { name: 'DimCustomer', desc: L('demo.customers'), columns: [col_('Customer', 'string'), col_('Segment', 'string'), col_('KeyAccount', 'string')], measures: [] },
      { name: 'DimAccount', desc: L('demo.accounts'), columns: [col_('Account', 'string', L('demo.accountItem')), col_('AccountGroup', 'string'), col_('SortKey', 'int64')], measures: [] },
      { name: '_Measures', desc: L('demo.measures'), columns: [], measures: scen().concat([mea_(MN('revenue'), '#,##0'), mea_(MN('cost'), '#,##0'), mea_(MN('margin'), '#,##0', L('demo.margin')), mea_(MN('marginPct'), '0.0%'), mea_(MN('qty'), '#,##0'), mea_(MN('orders'), '#,##0'), mea_(MN('customers'), '#,##0'), mea_(MN('avgOrder'), '#,##0', L('demo.avgOrder'))]) },
    ] };
  }
  // Gleichwertige Namen eines Demo-Measures in den anderen Sprachen (Umsatz ↔ Revenue). Damit binden Vorlagen
  // auch dann, wenn das geladene Demo-Modell in der anderen Sprache angelegt wurde (z. B. deutsches Projekt, EN-Oberfläche).
  let ALIAS = null;
  function fieldAliases(name) {
    const I = window.MK_I18N; if (!I) return [];
    if (!ALIAS) {
      ALIAS = {};
      Object.keys(I.dict.de).filter(k => k.indexOf('demo.mn.') === 0).forEach(k => {
        const names = I.langs.map(l => I.tl(l, k));
        names.forEach(nm => { ALIAS[nm] = (ALIAS[nm] || []).concat(names.filter(x => x !== nm && !(ALIAS[nm] || []).includes(x))); });
      });
    }
    return ALIAS[name] || [];
  }

  // Seitenvorlagen: Layout-Bäume für den Inhaltsbereich. leaf(kind, title, roles, opts) / row([...]) / col([...]) mit Gewichten.
  // roles: { roleKey: ['Tabelle.Feld', ...] } – wird beim Anwenden gegen das geladene Modell aufgelöst (fehlende Felder bleiben leer).
  // Titel, Notizen und die Namen der Demo-Measures kommen in der UI-Sprache; die App löst Measure-Namen der anderen Sprache über fieldAliases auf.
  const M = f => '_Measures.' + f;
  const MM = k => M(T('demo.mn.' + k));            // Demo-Measure in der UI-Sprache (Umsatz / Revenue)
  const TT = k => T('tpl.t.' + k);
  const KPI = (title, acRef, refRef) => leaf('kpi', title, { indicator: [acRef], goal: refRef ? [refRef] : [], category: ['DimDate.Month'] });
  const TPL = [
    { id: 'kpi4-main-detail', tree: () => col([
        [1, row([[1, KPI(TT('kpiRevenue'), MM('revenue'), M('PL'))], [1, KPI(TT('kpiMargin'), MM('margin'), M('PL'))], [1, KPI(TT('kpiCost'), MM('cost'), M('PL'))], [1, KPI(TT('kpiOrders'), MM('orders'), M('PY'))]])],
        [4, row([[2, leaf('varint', TT('revMonthAcFcPl'), { category: ['DimDate.Month'], ac: [M('AC')], ref: [M('PL')], fc: ['DimDate.IsForecast'] }, { scenario: 'AC/PL/FC', sub: TT('inKEUR') })], [1, leaf('bars', TT('dPlByLine'), { category: ['DimProduct.Category'], ac: [M('AC')], ref: [M('PL')] }, { analysis: { sort: { by: 'delta', dir: 'desc' } } })]])]
      ]) },
    { id: 'exec', tree: () => col([
        [1, row([[1, KPI(TT('kpiRevenue'), MM('revenue'), M('PY'))], [1, KPI(TT('kpiMarginPct'), MM('marginPct'), M('PL'))], [1, KPI(TT('kpiCustomers'), MM('customers'), M('PY'))], [1, KPI(TT('kpiAvgOrder'), MM('avgOrder'), M('PY'))]])],
        [3, row([[2, leaf('bridge', TT('bridgePyAcRegion'), { category: ['DimRegion.Region'], ac: [M('AC')], ref: [M('PY')] }, { scenario: 'AC/PY' })], [1, leaf('text', TT('keyMessage'), {}, { notes: TT('keyMessageNote') })]])],
        [2, row([[1, leaf('kombi', TT('revMonthAcPl'), { category: ['DimDate.Month'], ac: [M('AC')], ref: [M('PL')] })], [1, leaf('table', TT('topProducts'), { rows: ['DimProduct.Product'], ac: [M('AC')], ref: [M('PL')] })]])]
      ]) },
    { id: 'kpi4-2x2', tree: () => col([
        [1, row([[1, KPI(TT('kpiRevenue'), MM('revenue'), M('PL'))], [1, KPI(TT('kpiMargin'), MM('margin'), M('PL'))], [1, KPI(TT('kpiCost'), MM('cost'), M('PL'))], [1, KPI(TT('kpiOrders'), MM('orders'), M('PY'))]])],
        [4, col([[1, row([[1, leaf('kombi', TT('revByMonth'), { category: ['DimDate.Month'], ac: [M('AC')], ref: [M('PL')] })], [1, leaf('bars', TT('revByRegion'), { category: ['DimRegion.Region'], ac: [M('AC')], ref: [M('PL')] })]])], [1, row([[1, leaf('line', TT('trend12'), { category: ['DimDate.Month'], ac: [M('AC')], ref: [M('PY')] }, { scenario: 'AC/PY' })], [1, leaf('table', TT('topProducts'), { rows: ['DimProduct.Product'], ac: [M('AC')], ref: [M('PL')] })]])]])]
      ]) },
    { id: 'pnl', tree: () => col([
        [4, row([[1, leaf('waterfall', TT('pnlWaterfall'), { category: ['DimAccount.Account'], ac: [M('AC')] })], [1, leaf('table', TT('pnlItems'), { rows: ['DimAccount.Account'], ac: [M('AC')], ref: [M('PL')] })]])],
        [1, leaf('text', TT('comment'), {}, { notes: TT('commentNote') })]
      ]) },
    { id: 'sales', tree: () => col([
        [1, leaf('bridge', TT('bridgePyAcLine'), { category: ['DimProduct.Category'], ac: [M('AC')], ref: [M('PY')] }, { scenario: 'AC/PY' })],
        [1, row([[1, leaf('bars', TT('revTop10Customers'), { category: ['DimCustomer.Customer'], ac: [M('AC')], ref: [M('PY')] }, { scenario: 'AC/PY', analysis: { topN: 10, sort: { by: 'value', dir: 'desc' } } })], [1, leaf('scatter', TT('qtyVsMargin'), { category: ['DimProduct.Product'], x: [MM('qty')], y: [MM('marginPct')], size: [MM('revenue')] })], [1, leaf('heatmap', TT('regionByLine'), { category: ['DimRegion.Region'], subcategory: ['DimProduct.Category'], ac: [M('AC')], ref: [M('PL')] })]])]
      ]) },
    { id: 'drill', tree: () => col([
        [1, row([[2, leaf('text', TT('detailLine'), {}, { notes: TT('detailLineNote') })], [1, KPI(TT('kpiRevenue'), MM('revenue'), M('PL'))], [1, KPI(TT('kpiMarginPct'), MM('marginPct'), M('PL'))]])],
        [3, row([[3, leaf('table', TT('lineItems'), { rows: ['DimProduct.Product', 'DimCustomer.Customer'], ac: [M('AC')], ref: [M('PL')] })], [2, leaf('line', TT('trend24'), { category: ['DimDate.Month'], ac: [M('AC')], ref: [M('PY')] }, { scenario: 'AC/PY' })]])]
      ]) },
    { id: 'cost', tree: () => col([
        [1, row([[1, KPI(TT('kpiCost'), MM('cost'), M('PL'))], [1, KPI('Δ PL', M('ΔPL'), null)], [1, KPI('Δ PL %', M('ΔPL%'), null)]])],
        [3, row([[2, leaf('multiples', TT('costByAccountMonth'), { category: ['DimDate.Month'], series: ['DimAccount.AccountGroup'], ac: [M('AC')], ref: [M('PL')] })], [1, leaf('tornado', TT('dPlByAccount'), { category: ['DimAccount.Account'], ac: [M('AC')], ref: [M('PL')] })]])]
      ]) },
    { id: 'monitoring', tree: () => col([
        [1, row([[1, KPI(TT('kpiRevenue'), MM('revenue'), M('PL'))], [1, KPI(TT('kpiOrders'), MM('orders'), M('PY'))], [1, KPI(TT('kpiCustomers'), MM('customers'), M('PY'))]])],
        [1, row([[1, leaf('line', TT('revTrend'), { category: ['DimDate.Month'], ac: [MM('revenue')], ref: [M('PY')] }, { scenario: 'AC/PY' })], [1, leaf('line', TT('orderTrend'), { category: ['DimDate.Month'], ac: [MM('orders')], ref: [M('PY')] }, { scenario: 'AC/PY' })], [1, leaf('line', TT('customerTrend'), { category: ['DimDate.Month'], ac: [MM('customers')], ref: [M('PY')] }, { scenario: 'AC/PY' })]])]
      ]) },
    // ---------- Vorlagen für das Ziel Fabric App (ab 0.7.1) ----------
    // targets: wofür die Vorlage gedacht ist (Kennzeichen in der Auswahl). form 'phone' = Hochformat.
    // setup: Vorgaben, die app.js beim Anwenden setzt (Canvas mit Basisbreite, Ziel, Rahmen, Zusatzseiten, Kacheln verknüpfen).
    // hidden: Baustein für Zusatzseiten, erscheint nicht in der Auswahl.
    // Handy im Hochformat: nur untereinander, nebeneinander stehen allein die vier Karten. Burger für Filter und Seiten, Tab-Leiste unten.
    { id: 'app-phone', form: 'phone', targets: ['app'],
      setup: { canvas: { w: 1080, h: 1920, preset: '1080x1920@400', base: 400 }, target: 'app',
        chrome: { navPos: 'tabs', header: { on: true, h: 56, logoPos: 'none' }, footer: { on: true, h: 56 }, filter: { on: true, side: 'burger' } },
        pages: [{ name: () => TT('phonePageTrend'), tpl: 'app-phone-trend' }, { name: () => TT('phonePageList'), tpl: 'app-phone-list' }] },
      tree: () => col([
        // Gewichte so, dass jede Karte bei Faktor 2,7 über der Warnschwelle aus a11y.js liegt (160 × 90 Basis-px = 432 × 243 px),
        // auch wenn eine Chip-Zeile für gespeicherte Filter dazukommt
        [7, row([[1, KPI(TT('kpiRevenue'), MM('revenue'), M('PL'))], [1, KPI(TT('kpiMargin'), MM('margin'), M('PL'))]])],
        [7, row([[1, KPI(TT('kpiCost'), MM('cost'), M('PL'))], [1, KPI(TT('kpiOrders'), MM('orders'), M('PY'))]])],
        [12, leaf('varint', TT('revMonthAcFcPl'), { category: ['DimDate.Month'], ac: [M('AC')], ref: [M('PL')], fc: ['DimDate.IsForecast'] }, { scenario: 'AC/PL/FC', sub: TT('inKEUR') })],
        [11, leaf('bars', TT('top5Delta'), { category: ['DimProduct.Product'], ac: [M('AC')], ref: [M('PL')] }, { analysis: { topN: 5, sort: { by: 'delta', dir: 'desc' } } })]
      ]) },
    { id: 'app-phone-trend', form: 'phone', targets: ['app'], hidden: true, tree: () => col([
        [1, leaf('line', TT('trend12'), { category: ['DimDate.Month'], ac: [M('AC')], ref: [M('PY')] }, { scenario: 'AC/PY' })],
        [1, leaf('bridge', TT('bridgePyAcRegion'), { category: ['DimRegion.Region'], ac: [M('AC')], ref: [M('PY')] }, { scenario: 'AC/PY' })]
      ]) },
    { id: 'app-phone-list', form: 'phone', targets: ['app'], hidden: true, tree: () => col([
        [3, leaf('table', TT('topProducts'), { rows: ['DimProduct.Product'], ac: [M('AC')], ref: [M('PL')] })],
        [2, leaf('bars', TT('revByRegion'), { category: ['DimRegion.Region'], ac: [M('AC')], ref: [M('PL')] })]
      ]) },
    // Start-Hub: Kachelmenü, je Seite eine Kennzahl. app.js verknüpft die Kacheln der Reihe nach mit den vorhandenen Seiten.
    { id: 'app-hub', targets: ['app', 'pbi'], setup: { linkTiles: true }, tree: () => col([
        [1, row([[1, KPI(TT('kpiRevenue'), MM('revenue'), M('PL'))], [1, KPI(TT('kpiMargin'), MM('margin'), M('PL'))], [1, KPI(TT('kpiCost'), MM('cost'), M('PL'))]])],
        [1, row([[1, KPI(TT('kpiOrders'), MM('orders'), M('PY'))], [1, KPI(TT('kpiCustomers'), MM('customers'), M('PY'))], [1, KPI(TT('kpiAvgOrder'), MM('avgOrder'), M('PY'))]])]
      ]) },
    // Übersicht mit Detail-Panel: Ranking links, rechts Tabelle und Kommentar zur gewählten Zeile
    { id: 'app-detail', targets: ['app', 'pbi'], tree: () => row([
        [2, leaf('bars', TT('revTop10Customers'), { category: ['DimCustomer.Customer'], ac: [M('AC')], ref: [M('PY')] }, { scenario: 'AC/PY', analysis: { topN: 10, sort: { by: 'value', dir: 'desc' } } })],
        [3, col([
          [3, leaf('table', TT('detailTable'), { rows: ['DimProduct.Product'], ac: [M('AC')], ref: [M('PL')] }, { notes: TT('detailTableNote') })],
          [1, leaf('text', TT('detailComment'), {}, { notes: TT('detailCommentNote') })]
        ])]
      ]) },
    // GuV-Cockpit: nur ChartKitchen und P&L Statement, also in der dwg cli erzeugbar
    { id: 'app-pnl', targets: ['app', 'pbi'], tree: () => row([
        [2, leaf('pnl', TT('pnlStatement'), { rows: ['DimAccount.AccountGroup', 'DimAccount.Account'], ac: [M('AC')], ref: [M('PL'), M('PY')] })],
        [1, col([
          [3, leaf('bridge', TT('resultBridge'), { category: ['DimAccount.AccountGroup'], ac: [M('AC')], ref: [M('PL')] }, { scenario: 'AC/PL' })],
          // Karten untereinander: der Baum bleibt zweistufig und lässt sich ohne Rest ins Raster überführen (gridcheck)
          [1, KPI(TT('kpiMargin'), MM('margin'), M('PL'))],
          [1, KPI(TT('kpiCost'), MM('cost'), M('PL'))]
        ])]
      ]) },
    // Monatsgespräch: Karten AC gegen PL und FC, integrierte Brücke, Abweichung je Region, Kommentarzeile
    { id: 'app-monthly', targets: ['app', 'pbi'], tree: () => col([
        [1, row([[1, KPI(TT('revVsPl'), MM('revenue'), M('PL'))], [1, KPI(TT('revVsFc'), MM('revenue'), M('FC'))], [1, KPI(TT('marginVsPl'), MM('margin'), M('PL'))], [1, KPI(TT('marginVsFc'), MM('margin'), M('FC'))]])],
        [3, row([[3, leaf('varint', TT('revMonthAcFcPl'), { category: ['DimDate.Month'], ac: [M('AC')], ref: [M('PL')], fc: ['DimDate.IsForecast'] }, { scenario: 'AC/PL/FC', sub: TT('inKEUR') })], [2, leaf('bars', TT('dPlByRegion'), { category: ['DimRegion.Region'], ac: [M('AC')], ref: [M('PL')] })]])],
        [1, leaf('text', TT('monthlyComment'), {}, { notes: TT('monthlyCommentNote') })]
      ]) },
    { id: 'empty', tree: () => col([[1, row([[1, leaf()], [1, leaf()]])], [1, row([[1, leaf()], [1, leaf()]])]]) },
    { id: 'single', tree: () => leaf() },
  ];
  // label/desc sprachabhängig nachrüsten (tpl.<id>.label / .desc)
  const TEMPLATES = TPL.map(t => {
    lazy(t, 'label', () => T('tpl.' + t.id + '.label'));
    lazy(t, 'desc', () => T('tpl.' + t.id + '.desc'));
    return t;
  });
  function leaf(kind, title, roles, opts) { return { type: 'leaf', visual: kind ? Object.assign({ kind, title: title || '', roleRefs: roles || {} }, opts || {}) : null }; }
  function row(children) { return { type: 'split', dir: 'row', children: children.map(([size, node]) => ({ size, node })) }; }
  function col(children) { return { type: 'split', dir: 'col', children: children.map(([size, node]) => ({ size, node })) }; }

  const API = { list: CATALOG, byId: BY_ID, engineLabel: ENGINE_LABEL, templates: TEMPLATES, roleDefs: R, ckMode: CK_MODE, polarityFor, groupIds: GROUP_IDS, rolesFor, variantsFor, fieldAliases, demoIds: DEMO_IDS, ckOpts: CK_OPTS, ckOptsFor, ckValue, ckPropsOf, cvPropsOf, tagIds: TAG_IDS, tagsOf };
  // groups = Anzeige-Namen in der aktuellen Sprache; k.group liefert denselben String, damit der Filter weiter greift
  lazy(API, 'groups', () => GROUP_IDS.map(id => T('group.' + id)));
  lazy(API, 'demoModel', () => demoModel('controlling'));
  // build(lang): Modell in einer bestimmten Sprache (ohne lang: UI-Sprache), z. B. für den Sprachwechsel eines unveränderten Demo-Modells
  API.demoModels = DEMO_IDS.map(id => { const m = { id, build: lang => demoModel(id, lang) }; lazy(m, 'label', () => T('demo.models.' + id)); return m; });
  window.MK_CATALOG = API;
})();
