/* MockupKitchen · IBCS-inspired Templates (ab 0.11.0)
 * Template-Modus der Vorlagenauswahl: zeigt die Templates von ChartKitchen byDatenWG und P&L Statement byDatenWG
 * (Daten: templates-visuals-data.js, erzeugt mit scripts/build_mockup_templates.mjs aus dem dwg-Template-Katalog)
 * und legt sie als Kachel an. Standard an (ab 1.0, S13); der Schalter sitzt im Dialog „Vorlagen“ (gemerkt unter mockupkitchen.vtpl.v1).
 *
 * Je Template steht unten in MAP, welcher Kachel-Typ es trägt und welche Felder des Demo-Modells es bindet. Typ, Szenario
 * und Rollen folgen den Pflicht- und Empfehlungsrollen des Templates, die Schalter (Modus, Vergleich, Presets) kommen
 * unverändert aus den Visuals: Export `visuals[].visualTemplate { id, visual, objects }`, bei P&L zusätzlich flach in
 * `customVisualProps`. Der Konverter (mockup-to-powerbi) schreibt die Objekte in visual.json, wie dwg sie schreibt.
 *
 * Lädt nach app.js (braucht window.MK mit normVisual), appmode.js und den Demo-Modellen.
 * API: window.MK_VTPL = { on, setOn(b), list, byId, tileOf(id), activeOf(v), exportOf(v), open() }
 * IBCS dient nur als Bezug: keine Zertifizierung, Beschriftung „ChartKitchen · …“ bzw. „P&L · …“.
 */
(function () {
  'use strict';
  if (window.MK_VTPL) return;
  const DATA = window.MK_VTPL_DATA, I = window.MK_I18N, MK = window.MK, CAT = window.MK_CATALOG;
  if (!DATA || !I || !MK || !CAT) return;
  const $ = (s, r) => (r || document).querySelector(s);
  const t = (k, v) => I.t(k, v);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = 'mockupkitchen.vtpl.v1';

  // ------------------------------------------------------------------ Texte
  Object.assign(I.dict.de, {
    'vt.switch': 'IBCS-inspired Templates',
    'vt.switchTip': 'Zeigt die Templates der Visuals ChartKitchen und P&L Statement byDatenWG. Aus: die gewohnten Seitenvorlagen.',
    'vt.intro': '{n} Templates aus ChartKitchen {ck} und P&L Statement {pnl}. {act} Die Schalter des Templates gehen unverändert in den Export.',
    'vt.actPage': 'Ein Klick legt die Seite an: Kontextkarten oben, darunter die Kachel mit dem Template.', 'vt.actTile': 'Ein Klick setzt das Template auf die gewählte Kachel.',
    'vt.ref': 'An IBCS angelehnt, ohne Zertifizierung.',
    'vt.all': 'Alle', 'vt.ck': 'ChartKitchen', 'vt.pnl': 'P&L Statement',
    'vt.scopePage': 'Neue Seite', 'vt.scopeTile': 'Nur gewählte Kachel', 'vt.scopeTip': 'Wohin das Template kommt: ganze Seite (mit Kontextkarten) oder nur die gewählte Kachel.',
    'vt.demo': 'Beispieldaten: {m}', 'vt.needs': 'Braucht: {r}', 'vt.later': 'Im Bericht ergänzen: {r}',
    'vt.ask.model': 'Das Template ist für das Demo-Modell „{m}“ gebaut, geladen ist „{c}“.',
    'vt.ask.loss': 'Beim Wechsel verlieren diese Stellen Felder (im Export als fehlend gemeldet):',
    'vt.ask.noLoss': 'Andere Seiten verlieren beim Wechsel keine Felder.',
    'vt.ask.lossPage': 'Seite „{p}“: {n} Feld(er)', 'vt.ask.lossFilter': 'Filterbereich: {n} Feld(er)',
    'vt.ask.switch': 'Modell „{m}“ laden und Template setzen',
    'vt.ask.keep': 'Template setzen, „{c}“ behalten', 'vt.ask.keepSub': 'Rollen ohne passendes Feld bleiben offen',
    'vt.demoLoaded': 'Demo-Modell „{m}“ geladen',
    'vt.tileSet': 'Template {id} auf die Kachel gesetzt', 'vt.open': '{n} Rolle(n) noch offen: im Einrichten „Felder vorschlagen“',
    'vt.label': '{v} · {id} {t}', 'vt.badge.pbi': 'Power BI', 'vt.badge.app': 'Fabric App',
    'vt.ctx': 'Kontext', 'vt.days': 'Tage',
    'vt.note.fcFy': 'FC Gesamtjahr (Rolle fcFy) und PL Gesamtjahr (plFy) kennt MockupKitchen nicht als Rolle: im Bericht bzw. in der App-Spec binden.',
    'vt.note.sortPct': 'Sortiert im Visual nach ΔPL %; die Skizze sortiert nach Δ.',
    'vt.note.rest': 'MockupKitchen bindet Ebenen, Szenarien und Zeilentyp. Die Konto-Rollen (Konto, Formel, Vorzeichen, Sortierung) im Bericht binden; dwg tile add --template schlägt sie aus dem Modell vor.',
    'vt.note.share': 'Teil der Blase: im Demo die Marge als Teil des Umsatzes.',
    'vt.note.formula': 'Der ROI-Baum braucht die Formel-Spalte (im Demo DimAccount.Formula); MockupKitchen bindet sie nicht: im Bericht bzw. über dwg tile add --template binden.',
    'exp.brief.vTpl': 'Template {id} ({v}): Visual-Objekte aus dem Template-Katalog ({objs}); Quelle `visualTemplate.objects`.',
  });
  if (I.dict.en) Object.assign(I.dict.en, {
    'vt.switch': 'IBCS-inspired Templates',
    'vt.switchTip': 'Shows the templates of the visuals ChartKitchen and P&L Statement byDatenWG. Off: the usual page templates.',
    'vt.intro': '{n} templates from ChartKitchen {ck} and P&L Statement {pnl}. {act} The template switches go into the export unchanged.',
    'vt.actPage': 'One click sets up the page: context cards on top, below the tile with the template.', 'vt.actTile': 'One click puts the template on the selected tile.',
    'vt.ref': 'Inspired by IBCS, not certified.',
    'vt.all': 'All', 'vt.ck': 'ChartKitchen', 'vt.pnl': 'P&L Statement',
    'vt.scopePage': 'New page', 'vt.scopeTile': 'Selected tile only', 'vt.scopeTip': 'Where the template goes: the whole page (with context cards) or only the selected tile.',
    'vt.demo': 'Sample data: {m}', 'vt.needs': 'Needs: {r}', 'vt.later': 'Add in the report: {r}',
    'vt.ask.model': 'The template is built for the demo model “{m}”; “{c}” is loaded.',
    'vt.ask.loss': 'Switching removes fields here (the export reports them as missing):',
    'vt.ask.noLoss': 'Other pages keep all their fields when you switch.',
    'vt.ask.lossPage': 'Page “{p}”: {n} field(s)', 'vt.ask.lossFilter': 'Filter area: {n} field(s)',
    'vt.ask.switch': 'Load model “{m}” and set the template',
    'vt.ask.keep': 'Set the template, keep “{c}”', 'vt.ask.keepSub': 'Roles without a matching field stay open',
    'vt.demoLoaded': 'Demo model “{m}” loaded',
    'vt.tileSet': 'Template {id} set on the tile', 'vt.open': '{n} role(s) still open: use “Suggest fields” in set-up',
    'vt.label': '{v} · {id} {t}', 'vt.badge.pbi': 'Power BI', 'vt.badge.app': 'Fabric App',
    'vt.ctx': 'Context', 'vt.days': 'days',
    'vt.note.fcFy': 'MockupKitchen has no role for full-year FC (fcFy) and full-year PL (plFy): bind them in the report or the app spec.',
    'vt.note.sortPct': 'The visual sorts by ΔPL %; the sketch sorts by Δ.',
    'vt.note.rest': 'MockupKitchen binds levels, scenarios and row type. Bind the account roles (account, formula, sign, sort order) in the report; dwg tile add --template suggests them from the model.',
    'vt.note.share': 'Part of the bubble: in the demo the margin as part of revenue.',
    'vt.note.formula': 'The ROI tree needs the formula column (in the demo DimAccount.Formula); MockupKitchen does not bind it: bind it in the report or via dwg tile add --template.',
    'exp.brief.vTpl': 'Template {id} ({v}): visual objects from the template catalog ({objs}); source `visualTemplate.objects`.',
  });
  // Beschriftungen der P&L-Templates im Optionsfeld der Kachel: nur fehlende ergänzen (die vorhandenen bleiben)
  DATA.templates.filter(x => x.visual === 'pnl').forEach(x => ['de', 'en'].forEach(l => {
    const k = 'ck.opt.template.' + x.id; const d = I.dict[l]; if (d && d[k] == null) d[k] = x.id + ' · ' + x.title[l];
  }));

  // ------------------------------------------------------------------ Zuordnung Template → Kachel
  // Felder: 'Tabelle.Feld'. Measures der Demo-Modelle über den Schlüssel demo.mn.* (Name in der UI-Sprache, die App löst die
  // andere Sprache über fieldAliases auf). demo: Modell, auf das die Bindungen passen.
  const M = f => '_Measures.' + f;
  const N = k => M(t('demo.mn.' + k));
  const MON = 'DimDate.Month', FCF = 'DimDate.IsForecast';
  const GUV_ROWS = ['DimAccount.L1', 'DimAccount.L2', 'DimAccount.Account'];
  // P&L-Kachel: Ebenen, optional Periode, AC, Bezüge, FC, Zeilentyp
  const pnl = (rows, ac, refs, o) => Object.assign({ rows, ac: [ac], ref: refs }, o || {});
  const MAP = {
    // ---- ChartKitchen · Zeitverlauf
    C01: { kind: 'stackcol', demo: 'controlling', scen: 'AC', roles: { category: [MON], series: ['DimProduct.Category'], ac: [M('AC')] } },
    C07: { kind: 'areastack', demo: 'controlling', scen: 'AC', roles: { category: [MON], series: ['DimProduct.Category'], ac: [M('AC')] } },
    C03: { kind: 'kombi', demo: 'controlling', scen: 'AC/PY', roles: { category: [MON], ac: [M('AC')], ref: [M('PY')], fc: [FCF] } },
    C19: { kind: 'kombi', demo: 'controlling', scen: 'AC/PL/FC', roles: { category: [MON], ac: [M('AC')], ref: [M('PL')], fc: [FCF] } },
    C05: { kind: 'varint', demo: 'controlling', scen: 'AC/PY', roles: { category: [MON], ac: [M('AC')], ref: [M('PY')], fc: [FCF] } },
    C08: { kind: 'line', demo: 'controlling', scen: 'AC/PY', roles: { category: [MON], ac: [M('AC')], ref: [M('PY')], fc: [FCF] } },
    C21: { kind: 'cumline', demo: 'controlling', scen: 'AC/PL/FC', ck: { cumulativeKind: 'ytd' }, roles: { category: [MON], ac: [M('AC')], ref: [M('PL')], fc: [FCF] } },
    C22: { kind: 'lineidx', demo: 'controlling', scen: 'AC', roles: { category: [MON], series: ['DimProduct.Brand'], ac: [M('AC')] } },
    C20: { kind: 'stockflow', demo: 'stock', scen: 'AC/PL', ck: { sfNet: 'on' }, roles: { category: [MON], series: ['DimMovement.MovementType'], ac: [N('moveAc')], ref: [N('movePl')], rowType: ['DimMovement.RowType'] } },
    C23: { kind: 'scatpath', demo: 'controlling', scen: 'AC', roles: { category: ['DimDate.Year'], series: ['DimProduct.Category'], x: [N('qty')], y: [M('AC')] } },
    // ---- ChartKitchen · Struktur und Rangfolge
    C02: { kind: 'stackbar', demo: 'controlling', scen: 'AC', roles: { category: ['DimRegion.Region'], series: ['DimCustomer.Segment'], ac: [M('AC')] } },
    C25: { kind: 'marimekko', demo: 'controlling', scen: 'AC', roles: { category: ['DimRegion.Country'], series: ['DimProduct.Category'], ac: [M('AC')] } },
    C04: { kind: 'barskombi', demo: 'controlling', scen: 'AC/PL', roles: { category: ['DimProduct.Category'], ac: [M('AC')], ref: [M('PL')] } },
    C06: { kind: 'bridge', demo: 'controlling', scen: 'AC/PY', ck: { bridgeOrientation: 'columns' }, roles: { category: ['DimRegion.Region'], ac: [M('AC')], ref: [M('PY')] } },
    C17: { kind: 'bridge', demo: 'controlling', scen: 'AC/PY', ck: { bridgeOrientation: 'bars' }, roles: { category: ['DimRegion.SalesOffice'], ac: [M('AC')], ref: [M('PY')] } },
    C14: { kind: 'table', demo: 'controlling', scen: 'AC/PL', an: { sort: { by: 'delta', dir: 'desc' } }, roles: { rows: ['DimProduct.Product'], ac: [M('AC')], ref: [M('PL')] } },
    C15: { kind: 'table', demo: 'controlling', scen: 'AC/PL', an: { sort: { by: 'delta', dir: 'desc' } }, note: 'sortPct', roles: { rows: ['DimProduct.Product'], ac: [M('AC')], ref: [M('PL')] } },
    C16: { kind: 'table', demo: 'controlling', scen: 'AC/PL', an: { sort: { by: 'value', dir: 'desc' } }, roles: { rows: ['DimProduct.Product'], ac: [M('AC')], ref: [M('PL')] } },
    // ---- ChartKitchen · Korrelation
    C09: { kind: 'scatter', demo: 'controlling', scen: 'AC', ck: { scatterQuadrant: 'mean' }, roles: { category: ['DimCustomer.Customer'], x: [N('qty')], y: [N('marginPct')] } },
    C10: { kind: 'scatter', demo: 'controlling', scen: 'AC', ck: { scatterQuadrant: 'mean' }, roles: { category: ['DimProduct.Product'], x: [N('qty')], y: [N('marginPct')], size: [N('revenue')] } },
    C24: { kind: 'bubshare', demo: 'controlling', scen: 'AC', ck: { scatterTotalBubble: 'on' }, note: 'share', roles: { category: ['DimProduct.Category'], x: [N('qty')], y: [N('marginPct')], size: [N('revenue')], share: [N('margin')] } },
    C18: { kind: 'scatter', demo: 'controlling', scen: 'AC', ck: { scatterQuadrant: 'off' }, roles: { category: ['DimProduct.Product'], x: [M('ΔPY%')], y: [M('ΔPL%')], size: [N('revenue')] } },
    // ---- ChartKitchen · Brücken
    C12: { kind: 'wfkombi', demo: 'guv', scen: 'AC/PY', roles: { category: ['DimAccount.L2'], ac: [N('guvAc')], ref: [N('guvPy')] } },
    C13: { kind: 'multiples', demo: 'controlling', scen: 'AC/PY', roles: { category: [MON], series: ['DimRegion.Region'], ac: [M('AC')], ref: [M('PY')] } },
    // ---- P&L · Struktur (Monat | YTD über die Periode)
    T01A: { kind: 'pnlmega', demo: 'controlling', scen: 'AC/PL/PY', roles: pnl(['DimRegion.Region'], M('AC'), [M('PY'), M('PL')], { category: [MON] }) },
    T01B: { kind: 'pnlmega', demo: 'controlling', scen: 'AC/PL/PY', roles: pnl(['DimRegion.Country', 'DimRegion.Region'], M('AC'), [M('PY'), M('PL')], { category: [MON] }) },
    T01C: { kind: 'pnlmega', demo: 'controlling', scen: 'AC/PL/PY', roles: pnl(['DimRegion.Country', 'DimRegion.Region'], M('AC'), [M('PY'), M('PL')], { category: [MON] }) },
    T02A: { kind: 'pnlmega', demo: 'controlling', scen: 'AC/PL', roles: pnl(['DimRegion.Country', 'DimRegion.Region'], M('AC'), [M('PL')], { category: [MON] }) },
    T02B: { kind: 'pnlmega', demo: 'controlling', scen: 'AC/PL', roles: pnl(['DimCustomer.Customer'], M('AC'), [M('PL')], { category: [MON] }) },
    T02C: { kind: 'pnlmega', demo: 'controlling', scen: 'AC/PL', roles: pnl(['DimProduct.Product'], M('AC'), [M('PL')], { category: [MON] }) },
    T02D: { kind: 'pnlmega', demo: 'controlling', scen: 'AC/PL', roles: pnl(['DimProduct.Category', 'DimProduct.Product'], M('AC'), [M('PL')], { category: [MON] }) },
    // ---- P&L · Forecast (FC als Minuend: ohne Periode ein Block über das Gesamtjahr, außer T01D mit Monatsblock)
    T01D: { kind: 'pnlmega', demo: 'controlling', scen: 'AC/PL/PY', roles: pnl(['DimRegion.Country', 'DimRegion.Region'], M('AC'), [M('PY'), M('PL')], { category: [MON], fc: [M('FC')] }) },
    T02E: { kind: 'pnlmega', demo: 'controlling', scen: 'AC/PY', roles: pnl(['DimRegion.Country', 'DimRegion.Region'], M('AC'), [M('PY')], { fc: [M('FC')] }) },
    T02F: { kind: 'pnlmega', demo: 'controlling', scen: 'AC/PL', roles: pnl(['DimCustomer.Segment', 'DimCustomer.Customer'], M('AC'), [M('PL')], { fc: [M('FC')] }) },
    T03B: { kind: 'pnlmega', demo: 'guv', scen: 'AC/PL/PY', note: 'rest', roles: pnl(GUV_ROWS, N('guvAc'), [N('guvPy'), N('guvPl')], { fc: [N('guvFc')], rowType: ['DimAccount.RowType'] }) },
    T04D: { kind: 'pnlmega', demo: 'guv', scen: 'AC/PL', note: 'rest', roles: pnl(GUV_ROWS, N('guvAc'), [N('guvPl')], { fc: [N('guvFc')], rowType: ['DimAccount.RowType'] }) },
    T04E: { kind: 'pnlmega', demo: 'guv', scen: 'AC/PY', note: 'rest', roles: pnl(GUV_ROWS, N('guvAc'), [N('guvPy')], { fc: [N('guvFc')], rowType: ['DimAccount.RowType'] }) },
    // ---- P&L · GuV (ohne Periode, Bezüge bis zum Ist-Monat wie im Showcase)
    T03A: { kind: 'pnlmega', demo: 'guv', scen: 'AC/PL/PY', note: 'rest', roles: pnl(GUV_ROWS, N('guvAc'), [N('guvPyYtd'), N('guvPlYtd')], { rowType: ['DimAccount.RowType'] }) },
    T04A: { kind: 'pnlmega', demo: 'guv', scen: 'AC/PL', note: 'rest', roles: pnl(GUV_ROWS, N('guvAc'), [N('guvPlYtd')], { rowType: ['DimAccount.RowType'] }) },
    T04B: { kind: 'pnlmega', demo: 'guv', scen: 'AC/PL', note: 'rest', roles: pnl(GUV_ROWS, N('guvAc'), [N('guvPlYtd')], { rowType: ['DimAccount.RowType'] }) },
    T04C: { kind: 'pnlmega', demo: 'guv', scen: 'AC/PY', note: 'rest', roles: pnl(GUV_ROWS, N('guvAc'), [N('guvPyYtd')], { rowType: ['DimAccount.RowType'] }) },
    // ---- P&L · Bestände (mit Periode: das Visual wählt den Stand am Stichtag)
    T05A: { kind: 'pnlbs', demo: 'cash', scen: 'AC/PY', note: 'rest', roles: pnl(['DimBalanceAccount.L1', 'DimBalanceAccount.L2', 'DimBalanceAccount.Account'], N('balAc'), [N('balPy')], { category: [MON], rowType: ['DimBalanceAccount.RowType'] }) },
    T05B: { kind: 'pnlbs', demo: 'cash', scen: 'AC/PY', note: 'rest', roles: pnl(['DimCashflowAccount.L1', 'DimCashflowAccount.Account'], N('cfAc'), [N('cfPy')], { category: [MON], rowType: ['DimCashflowAccount.RowType'] }) },
    // ---- P&L · Berichte
    '12A': { kind: 'pnlmega', demo: 'guv', scen: 'AC/PY', note: 'rest', roles: pnl(GUV_ROWS, N('guvAc'), [N('guvPyYtd')], { rowType: ['DimAccount.RowType'] }) },
    '12G': { kind: 'pnlmega', demo: 'guv', scen: 'AC/PY', note: 'fcFy', later: ['fcFy', 'plFy'], roles: pnl(GUV_ROWS, N('guvAc'), [N('guvPy')], { fc: [N('guvFc')], rowType: ['DimAccount.RowType'] }) },
    '12H': { kind: 'pnlmega', demo: 'guv', scen: 'AC/PL/PY', note: 'rest', roles: pnl(GUV_ROWS, N('guvAc'), [N('guvPy'), N('guvPl')], { rowType: ['DimAccount.RowType'] }) },
    '11A': { kind: 'pnltree', demo: 'guv', scen: 'AC/PL', note: 'formula', later: ['formulaDef'], roles: pnl(GUV_ROWS, N('guvAc'), [N('guvPl')], { category: ['DimDate.Year'], rowType: ['DimAccount.RowType'] }) },
  };
  // Kontextkarten oben auf der Seite je Demo-Modell (wie im Showcase: Kennzahlen des Bereichs gegen Plan bzw. Vorjahr)
  // [Kennzahl, Bezug, Titel, Einheit]; die Einheit steht in analysis.unit (Karte zeigt sonst Mio.)
  const unitOf = k => (/Ratio|Margin|service/.test(k) ? '%' : /cover/.test(k) ? t('vt.days') : '');
  const CTX_DEF = () => ({
    controlling: [['revenue', M('PL')], ['margin', M('PL')], ['cost', M('PL')]].map(([k, r]) => [N(k), r, t('demo.mn.' + k), '']),
    guv: [['salesAc', 'salesPl'], ['ebitAc', 'ebitPl'], ['ebitMarginAc', 'ebitMarginPl']].map(([a, r]) => [N(a), N(r), t('demo.mn.' + a).replace(/ AC$/, ''), unitOf(a)]),
    stock: [['stockAc', 'stockPl'], ['coverAc', 'coverPl'], ['serviceAc', 'servicePl']].map(([a, r]) => [N(a), N(r), t('demo.mn.' + a).replace(/ AC$/, ''), unitOf(a)]),
    cash: [['liqAc', 'liqPl'], ['fcfAc', 'fcfPl'], ['eqRatioAc', 'eqRatioPy']].map(([a, r]) => [N(a), N(r), t('demo.mn.' + a).replace(/ AC$/, ''), unitOf(a)]),
  });

  const LIST = DATA.templates.filter(x => MAP[x.id]);
  const BY = {}; LIST.forEach(x => { BY[x.id] = x; });
  const vName = x => (x.visual === 'pnl' ? 'P&L' : 'ChartKitchen');
  const L = () => (I.lang === 'en' ? 'en' : 'de');
  const tplLabel = x => t('vt.label', { v: vName(x), id: x.id, t: x.title[L()] });
  // Schalter, die die Kachel selbst trägt: P&L-Template bzw. Karten-Art (pnlmega, pnlbs) und die ChartKitchen-Optionen aus MAP
  function ckPropsFor(x) {
    const m = MAP[x.id]; const o = Object.assign({}, m.ck || {});
    if (m.kind === 'pnlmega' || m.kind === 'pnlbs') o.template = x.id;
    if (m.kind === 'pnltree' && x.objects.columns && x.objects.columns.treeCard) o.treeCard = x.objects.columns.treeCard;
    return o;
  }
  // Visual einer Kachel (wie leaf() in catalog.js: roleRefs werden beim Anwenden gegen das Modell aufgelöst)
  function tileOf(id) {
    const x = BY[id], m = MAP[id]; if (!x) return null;
    return { kind: m.kind, title: x.title[L()], sub: x.use[L()].length <= 60 ? x.use[L()] : '', roleRefs: JSON.parse(JSON.stringify(m.roles)),
      scenario: m.scen, analysis: JSON.parse(JSON.stringify(m.an || {})), ckProps: ckPropsFor(x), vtpl: { id, kind: m.kind, visual: x.visual } };
  }
  const leaf = v => ({ type: 'leaf', visual: v });
  const split = (dir, ch) => ({ type: 'split', dir, children: ch.map(([size, node]) => ({ size, node })) });
  function pageTree(id) {
    const m = MAP[id]; const ctx = CTX_DEF(); const cards = (ctx[m.demo] || ctx.controlling).map(([ac, rf, lbl, unit]) => leaf(Object.assign({ kind: 'kpi', title: lbl, roleRefs: { indicator: [ac], goal: [rf], category: [MON] } }, unit ? { analysis: { unit } } : {})));
    return split('col', [[1, split('row', cards.map(c => [1, c]))], [4, leaf(tileOf(id))]]);
  }
  // Als versteckte Vorlagen registrieren: applyTemplate() in app.js legt sie wie jede Seitenvorlage an (ein Rückgängig-Schritt)
  LIST.forEach(x => {
    const tp = { id: 'vt-' + x.id, hidden: true, vtpl: x.id, targets: ['pbi', 'app'], tree: () => pageTree(x.id) };
    Object.defineProperty(tp, 'label', { get: () => tplLabel(x), enumerable: true, configurable: true });
    Object.defineProperty(tp, 'desc', { get: () => x.use[L()], enumerable: true, configurable: true });
    CAT.templates.push(tp);
  });

  // ------------------------------------------------------------------ Export
  // Template einer Kachel: gesetzt über die Auswahl (v.vtpl, solange Typ und P&L-Template passen) oder bei P&L-Tabellen über die Option
  function activeOf(v) {
    if (!v) return null;
    const pnlTpl = (v.kind === 'pnlmega' || v.kind === 'pnlbs') && v.engine === 'custom' ? CAT.ckValue(v, 'template') : null;
    if (v.vtpl && v.vtpl.kind === v.kind && BY[v.vtpl.id] && (!pnlTpl || pnlTpl === v.vtpl.id)) {
      if (BY[v.vtpl.id].visual === 'chartkitchen' && v.engine !== 'ck') return null;
      if (BY[v.vtpl.id].visual === 'pnl' && v.engine !== 'custom') return null;
      return BY[v.vtpl.id];
    }
    return pnlTpl && BY[pnlTpl] ? BY[pnlTpl] : null;
  }
  // { visualTemplate, flat } oder null; flat = Objekte als "objekt.eigenschaft" für customVisualProps (P&L)
  function exportOf(v) {
    const x = activeOf(v); if (!x) return null;
    const objects = JSON.parse(JSON.stringify(x.objects)); const flat = {};
    Object.keys(objects).forEach(o => Object.keys(objects[o]).forEach(k => { flat[o + '.' + k] = objects[o][k]; }));
    return { visualTemplate: { id: x.id, visual: x.visual, version: DATA.versions[x.visual], objects }, flat: x.visual === 'pnl' ? flat : null };
  }

  // ------------------------------------------------------------------ Modus und Dialog
  let on = true; try { on = localStorage.getItem(LS) !== '0'; } catch (e) { on = true; }   // Vorgabe an (S13): nur ein bewusstes Aus wird gemerkt
  let filter = 'all', scope = 'page';
  function setOn(b) { on = !!b; try { localStorage.setItem(LS, on ? '1' : '0'); } catch (e) { /* privat */ } render(); }
  const selLeaf = () => { const id = MK.sel; const f = id ? MK.findNode(id) : null; return f && f.node && f.node.type === 'leaf' ? f.node : null; };

  // Skizze eines Templates mit den Optionen, die die Kachel später auch bekommt
  function preview(x, w, h) {
    if (!window.MK_SKETCH) return '';
    const m = MAP[x.id], ck = ckPropsFor(x); const def = CAT.byId[m.kind] || {};
    const o = { scenario: m.scen, seed: 7, lang: I.lang, fontScale: 0.92 };
    if (m.roles.fc && m.roles.fc.length) o.scenario += m.scen.includes('FC') ? '' : '/FC';
    if (ck.template) o.template = ck.template;
    if (ck.treeCard) o.treeCard = ck.treeCard;
    if (ck.bridgeOrientation) o.orient = ck.bridgeOrientation === 'columns' ? 'columns' : 'bars';
    if (ck.scatterQuadrant) o.quadrant = ck.scatterQuadrant;
    if (ck.cumulativeKind) o.cumKind = ck.cumulativeKind;
    if (ck.sfNet) o.net = ck.sfNet === 'on';
    if (ck.scatterTotalBubble) o.total = ck.scatterTotalBubble === 'on';
    if (m.roles.size) o.bubble = true;
    if (m.an && m.an.sort) o.sort = m.an.sort;
    try { return window.MK_SKETCH(def.sketch || m.kind, w, h, o); } catch (e) { return ''; }
  }
  const roleName = (x, r) => ((DATA.roleLabels[x.visual] || {})[r] || {})[L()] || r;
  function card(x) {
    const m = MAP[x.id]; const need = x.roles.filter(r => r[1] === 'required').map(r => r[0]);
    const later = (m.later || []).map(r => roleName(x, r));
    const def = CAT.byId[m.kind] || {}; const tg = def.targets || ['pbi'];
    const demo = CAT.demoModels.find(d => d.id === m.demo);
    const notes = [m.note ? t('vt.note.' + m.note) : ''].filter(Boolean);
    return `<div class="tpl vt" data-tpl="vt-${esc(x.id)}" data-vtpl="${esc(x.id)}" role="button" tabindex="0" aria-label="${esc(tplLabel(x))}" title="${esc(notes.join(' '))}">`
      + `<div class="pv vt-pv">${preview(x, 236, 118)}</div>`
      + `<b><span class="vt-id">${esc(x.id)}</span> ${esc(x.title[L()])}</b>`
      + `<span class="tplb"><i class="vt-v vt-${x.visual}">${esc(vName(x))}</i>${tg.includes('pbi') ? `<i class="tb-pbi">${esc(t('vt.badge.pbi'))}</i>` : ''}${tg.includes('app') ? `<i class="tb-app">${esc(t('vt.badge.app'))}</i>` : ''}</span>`
      + `<small>${esc(x.use[L()])}</small>`
      + `<small class="vt-need">${esc(t('vt.needs', { r: need.map(r => roleName(x, r)).join(', ') }))}</small>`
      + (later.length ? `<small class="vt-later">⚠ ${esc(t('vt.later', { r: later.join(', ') }))}</small>` : '')
      + (demo ? `<small class="vt-demo">${esc(t('vt.demo', { m: demo.label }))}</small>` : '')
      + `</div>`;
  }
  function bar() {
    const dlg = $('#dlgTemplates'); if (!dlg) return null;
    let b = $('#vtBar', dlg);
    if (!b) { b = document.createElement('div'); b.id = 'vtBar'; b.className = 'vt-bar'; const body = $('.dlg-body', dlg); body.insertBefore(b, body.firstChild); }
    return b;
  }
  function render() {
    const b = bar(); if (!b) return;
    const sel = selLeaf();
    if (!sel) scope = 'page';
    b.innerHTML = `<label class="vt-switch" title="${esc(t('vt.switchTip'))}"><input type="checkbox" id="vtOn"${on ? ' checked' : ''}><span class="vt-knob" aria-hidden="true"></span><span>${esc(t('vt.switch'))}</span></label>`
      + (on ? `<span class="vt-chips" role="group">${['all', 'chartkitchen', 'pnl'].map(f => `<button type="button" class="vt-chip${filter === f ? ' cur' : ''}" data-vtf="${f}" aria-pressed="${filter === f}">${esc(t(f === 'all' ? 'vt.all' : f === 'pnl' ? 'vt.pnl' : 'vt.ck'))}</button>`).join('')}</span>`
        + (sel ? `<span class="vt-chips" role="group" title="${esc(t('vt.scopeTip'))}">${['page', 'tile'].map(s => `<button type="button" class="vt-chip${scope === s ? ' cur' : ''}" data-vts="${s}" aria-pressed="${scope === s}">${esc(t(s === 'page' ? 'vt.scopePage' : 'vt.scopeTile'))}</button>`).join('')}</span>` : '')
        + `<p class="vt-intro">${esc(t('vt.intro', { n: LIST.length, ck: DATA.versions.chartkitchen.replace(/\.0\.0$/, ''), pnl: DATA.versions.pnl.replace(/\.0\.0$/, ''), act: t(scope === 'tile' ? 'vt.actTile' : 'vt.actPage') }))} <em>${esc(t('vt.ref'))}</em></p>` : '');
    if (!on) return;
    const grid = $('#tplGrid'); if (!grid) return;
    const groups = [];
    LIST.filter(x => filter === 'all' || x.visual === filter).forEach(x => {
      const key = x.visual + ':' + ((x.group && x.group.id) || '');
      let g = groups.find(y => y.key === key);
      if (!g) { g = { key, title: vName(x) + ' · ' + ((x.group && x.group.title[L()]) || ''), items: [] }; groups.push(g); }
      g.items.push(x);
    });
    grid.innerHTML = groups.map(g => `<h3 class="vt-h">${esc(g.title)}</h3>` + g.items.map(card).join('')).join('');
    grid.classList.add('vt-grid');
  }
  // Modell bereitstellen: leer → Demo des Templates laden; anderes, unverändertes Demo-Modell → im Dialog wählen lassen (M8).
  // Verglichen ohne source: darin steht der Anzeigename, und der hat sich mit 1.0 geändert.
  const modelSig = m => JSON.stringify(Object.assign({}, m, { source: '' }));
  function pristineDemo() {
    const S = MK.state; if (!S.model || !(S.model.tables || []).length) return null;
    const cur = modelSig(S.model);
    return CAT.demoModels.find(d => ['de', 'en'].some(l => modelSig(d.build(l)) === cur)) || null;
  }
  // Was ein Template mit dem Modell vorhat: 'load' (kein Modell da), 'ask' (anderes Demo-Modell, unverändert), null (passt oder eigenes Modell)
  function modelPlan(id) {
    const S = MK.state, m = MAP[id]; const want = CAT.demoModels.find(d => d.id === m.demo); if (!want) return { want: null, mode: null };
    if (!S.model || !(S.model.tables || []).length) return { want, mode: 'load' };
    const cur = pristineDemo();
    return { want, cur, mode: cur && cur.id !== want.id ? 'ask' : null };
  }
  function loadModel(want) {
    const S = MK.state; S.model = want.build(); S.demoId = want.id; MK.syncFieldFlags(); MK.toast(t('vt.demoLoaded', { m: want.label }));
    const dsel = $('#demoModelSel'); if (dsel && [].some.call(dsel.options, o => o.value === want.id)) dsel.value = want.id;
  }
  // Felder, die beim Wechsel auf model verloren gingen, je Seite (die Seite bzw. Kachel, die das Template ersetzt, zählt nicht mit).
  // Gezählt wird nur, was heute im Modell steht und dort fehlen würde; neu angelegte Felder bleiben.
  function lossIn(model, skipPage, skipLeaf) {
    const S = MK.state;
    const has = f => {
      if ((S.newFields || []).some(x => x.table === f.table && x.name === f.name)) return true;
      const tb = (model.tables || []).find(x => x.name === f.table); if (!tb) return false;
      const names = [f.name].concat(CAT.fieldAliases ? CAT.fieldAliases(f.name) : []);
      return names.some(nm => tb.measures.some(x => x.name === nm) || tb.columns.some(x => x.name === nm));
    };
    const lost = f => (MK.fieldStatus ? MK.fieldStatus(f) !== 'missing' : true) && !has(f);
    const out = [];
    S.pages.forEach(p => {
      if (p.id === skipPage) return; let n = 0;
      MK.leaves(p.layout).forEach(l => { if (!l.visual || l.id === skipLeaf) return; Object.values(l.visual.roles || {}).forEach(list => (list || []).forEach(f => { if (lost(f)) n++; })); });
      if (n) out.push(t('vt.ask.lossPage', { p: p.name, n }));
    });
    const fl = ((S.chrome.filter || {}).fields || []).filter(lost).length;
    if (fl) out.push(t('vt.ask.lossFilter', { n: fl }));
    return out;
  }
  function openRoles(v) {
    const def = CAT.byId[v.kind]; if (!def) return 0;
    return CAT.rolesFor(def, v).filter(r => r.req && !((v.roles || {})[r.key] || []).length).length;
  }
  function applyTile(id) {
    const node = selLeaf(); if (!node || !MK.normVisual) return false;
    const v = MK.normVisual(tileOf(id)); node.visual = v; MK.commit();
    const n = openRoles(v); MK.toast(t('vt.tileSet', { id }) + (n ? ' · ' + t('vt.open', { n }) : ''));
    return true;
  }
  // Klick auf eine Template-Karte (Capture, vor app.js): eine Rückfrage für alles, was das Template auslöst (M8). Sie nennt, ob
  // Kacheln ersetzt werden, welches Demo-Modell das Template erwartet und welche Seiten beim Wechsel Felder verlieren, und bietet:
  // Modell wechseln, Template ohne Modellwechsel (offene Felder) oder Abbrechen. Ohne Folgen keine Rückfrage.
  function onPick(e) {
    const el = e.target.closest && e.target.closest('[data-vtpl]'); if (!el) return;
    e.stopPropagation(); e.preventDefault();
    const id = el.dataset.vtpl, x = BY[id]; const toTile = scope === 'tile' && !!selLeaf();
    const leafId = toTile ? MK.sel : null, pageId = toTile ? null : MK.page().id;
    const n = toTile ? 0 : MK.leaves(MK.page().layout).filter(l => l.visual).length;
    const mp = modelPlan(id);
    const run = useModel => {
      if (useModel && mp.want && mp.mode) loadModel(mp.want);
      if (toTile) applyTile(id); else if (MK.applyTemplate) MK.applyTemplate('vt-' + id, { confirmed: true });
    };
    $('#dlgTemplates').close();
    if (mp.mode !== 'ask' && !n) { run(true); return; }
    const text = [], list = [], actions = [];
    if (n) text.push(t('ask.tplReplaceN', { n }));
    if (mp.mode === 'ask') {
      const loss = lossIn(mp.want.build(), pageId, leafId);
      text.push(t('vt.ask.model', { m: mp.want.label, c: mp.cur.label }));
      text.push(loss.length ? t('vt.ask.loss') : t('vt.ask.noLoss'));
      list.push(...loss);
      actions.push({ id: 'switch', label: t('vt.ask.switch', { m: mp.want.label }) }, { id: 'keep', label: t('vt.ask.keep', { c: mp.cur.label }), sub: t('vt.ask.keepSub') });
    } else actions.push({ id: 'switch', label: t('ask.tplSet') });
    MK.ask({ title: t('ask.tplTitle', { t: tplLabel(x) }), text, list, actions }).then(r => { if (r) run(r === 'switch'); });
  }

  function wire() {
    const btn = $('#btnTemplates'), grid = $('#tplGrid'), dlg = $('#dlgTemplates'); if (!btn || !grid || !dlg) return;
    const orig = btn.onclick;
    btn.onclick = function (ev) { grid.classList.remove('vt-grid'); if (orig) { try { orig.call(this, ev); } catch (err) { /* schon offen */ } } render(); };
    grid.addEventListener('click', onPick, true);
    dlg.addEventListener('change', e => { if (e.target && e.target.id === 'vtOn') { setOn(e.target.checked); if (!on && orig) { grid.classList.remove('vt-grid'); try { orig.call(btn); } catch (err) { /* Dialog ist schon offen */ } render(); } } });
    dlg.addEventListener('click', e => {
      const f = e.target.closest && e.target.closest('[data-vtf]'); if (f) { filter = f.dataset.vtf; render(); return; }
      const s = e.target.closest && e.target.closest('[data-vts]'); if (s) { scope = s.dataset.vts; render(); }
    });
    const st = document.createElement('style');
    st.textContent = `
.vt-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:0 0 12px}
.vt-switch{display:inline-flex;align-items:center;gap:8px;font-weight:600;font-size:13px;cursor:pointer}
.vt-switch input{position:absolute;opacity:0;width:1px;height:1px}
.vt-knob{width:34px;height:19px;border-radius:10px;background:var(--line,#d6d3c8);position:relative;transition:background .15s}
.vt-knob::after{content:'';position:absolute;left:2px;top:2px;width:15px;height:15px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:left .15s}
.vt-switch input:checked+.vt-knob{background:var(--accent,#C25A2D)}
.vt-switch input:checked+.vt-knob::after{left:17px}
.vt-switch input:focus-visible+.vt-knob{outline:2px solid var(--accent,#C25A2D);outline-offset:2px}
.vt-chips{display:inline-flex;gap:4px}
.vt-chip{border:1px solid var(--line,#d6d3c8);background:var(--bg-card,#fff);border-radius:12px;padding:2px 10px;font:inherit;font-size:12px;cursor:pointer}
.vt-chip.cur{background:var(--ink,#0F1E2E);color:#fff;border-color:var(--ink,#0F1E2E)}
.vt-intro{flex-basis:100%;margin:0;font-size:12px;color:var(--ink-soft,#475569)}
.vt-intro em{font-style:normal;color:var(--ink-mute,#64748b)}
.tpl-grid.vt-grid{grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}
.tpl-grid .vt-h{grid-column:1/-1;margin:10px 0 0;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:var(--ink-soft,#475569)}
.tpl.vt .pv{height:122px}
.tpl.vt b .vt-id{font-family:'JetBrains Mono',ui-monospace,monospace;font-size:11px;color:var(--accent,#C25A2D);margin-right:2px}
.tpl.vt small{display:block;margin-top:2px}
.tpl.vt .vt-need,.tpl.vt .vt-demo{font-size:10.5px}
.tpl.vt .vt-later{color:#9a3412;font-size:10.5px}
.tplb .vt-v{font-style:normal}`;
    document.head.appendChild(st);
  }
  wire();

  window.MK_VTPL = { get on() { return on; }, setOn, list: LIST, byId: BY, map: MAP, tileOf, pageTree, activeOf, exportOf, data: DATA,
    open() { const b = $('#btnTemplates'); if (b) b.onclick(); const d = $('#dlgTemplates'); if (d && !d.open) d.showModal(); } };
})();
