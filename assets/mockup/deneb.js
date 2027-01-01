/* =====================================================================
   MockupKitchen · Deneb-Kacheln (window.MK_DENEB)
   ---------------------------------------------------------------------
   Bindeglied zur Bibliothek „ChartKitchen für Deneb" (deneb-bibliothek/src, window.CKD):
   - MAP          Kachelart des Katalogs → Typ der Bibliothek und welche Rolle in welches Feld geht
   - planOf(v)    Block einer Kachel: Typ, Felder, Anpassungen, Optionen (steht so in mockup-spec.json, visuals[].deneb)
   - specOf(b)    fertige Vega-Lite-Spezifikation mit den Feldern des Nutzers (Export, Skill)
   - svg(…)       Vorschau in der Kachel: sofort aus dem Speicher, sonst Skizze und danach das gezeichnete Chart

   Die Bibliothek und Vega (zusammen rund 1,3 MB) werden erst geladen, wenn die erste Deneb-Kachel gezeichnet wird.
   In der Einzeldatei und der Claude-App stehen sie schon in der Seite. Ohne Bibliothek bleibt die Skizze stehen.
   Vega läuft ohne eval: vega.parse mit ast und vega-interpreter, passt also zur CSP der Seite.

   Läuft auch in Node (require), dann ohne Vorschau: node assets/mockup/deneb.js mockup-spec.json [Zielordner]
   ===================================================================== */
(function (root) {
  'use strict';

  const GUID = 'deneb7E15AEF80B9E4D4F8E12924291ECE89A';
  const PROVIDER_VERSION = '6.4.3';
  // Reihenfolge wie in deneb-bibliothek.html; scripts/build_mockup_standalone.py liest diese Liste und bettet die Dateien ein
  const FILES = [
    'assets/js/vendor/vega-6.4.0.min.js',
    'assets/js/vendor/vega-lite-6.4.3.min.js',
    'assets/js/vendor/vega-interpreter-2.3.6.js',
    'deneb-bibliothek/src/kern.js',
    'deneb-bibliothek/src/typen/zeit.js',
    'deneb-bibliothek/src/typen/struktur.js',
    'deneb-bibliothek/src/typen/zeit2.js',
    'deneb-bibliothek/src/typen/serien.js',
    'deneb-bibliothek/src/typen/kpi.js',
    'deneb-bibliothek/src/typen/weitere.js',
    'deneb-bibliothek/src/typen/blatt/stapel.js',
    'deneb-bibliothek/src/typen/blatt/zeit.js',
    'deneb-bibliothek/src/typen/blatt/struktur.js',
    'deneb-bibliothek/src/typen/blatt/streu.js',
    'deneb-bibliothek/src/typen/blatt/tabellen.js',
  ];

  // ------------------------------------------------------------------ Zuordnung
  /* Kachelart → [Typ der Bibliothek, Felder]. Feld: <Feld der Bibliothek>=<Rolle der Kachel>, ! = nötig.
     REF/REF2 = Bezug nach der Δ-Basis und der zweite Bezug, FC = Forecast (eigene Kennzahl oder Kennzeichen je Periode),
     rows1 = zweites Feld der Zeilen. TYPE = Zeilentyp-Spalte, macht Summenzeilen kenntlich. */
  const MAP = {
    columns: ['saeulen', 'k=category! ac=ac! fc=FC ref=REF'],
    kombi: ['saeulen-varianz', 'k=category! ac=ac! fc=FC ref=REF ref2=REF2'],
    colline: ['saeulen-linie', 'k=category! ac=ac! fc=FC ref=REF'],
    absvar: ['delta-absolut', 'k=category! ac=ac! fc=FC ref=REF!'],
    relvar: ['delta-prozent', 'k=category! ac=ac! fc=FC ref=REF!'],
    bars: ['balken', 'k=category! ac=ac! ref=REF'],
    barskombi: ['balken-varianz', 'k=category! ac=ac! ref=REF! ref2=REF2'],
    bullet: ['bullet', 'k=category! ac=ac! ref=REF! ref2=REF2'],
    tornado: ['tornado', 'k=category! ac=ac! ref=REF!'],
    dotplot: ['punkte', 'k=category! ac=ac! ref=REF'],
    pareto: ['pareto', 'k=category! ac=ac!'],
    stackcol: ['stapel-saeulen', 'k=category! s=series! ac=ac!'],
    stackbar: ['stapel-balken', 'k=category! s=series! ac=ac!'],
    marimekko: ['marimekko', 'k=category! s=series! ac=ac!'],
    line: ['linie', 'k=category! ac=ac! fc=FC ref=REF'],
    varint: ['saeulen-integriert', 'k=category! ac=ac! fc=FC ref=REF!'],
    slope: ['slope', 'k=category! ac=ac! ref=REF!'],
    fan: ['faecher', 'k=category! ac=ac! fc=FC lo=lower hi=upper'],
    zchart: ['z-diagramm', 'k=category! ac=ac! ref=REF'],
    multiples: ['vielfache', 'k=category! s=series! ac=ac! fc=FC ref=REF'],
    stockflow: ['bestand-fluss', 'k=category! TYPE=series! ac=ac!'],
    areastack: ['stapel-flaechen', 'k=category! s=series! ac=ac!'],
    cumline: ['saeulen-kumuliert', 'k=category! ac=ac! fc=FC ref=REF ref2=REF2'],
    lineidx: ['index-linien', 'k=category! s=series! wert=ac!'],
    waterfall: ['guv-wasserfall', 'k=category! ac=ac! TYPE=rowType'],
    wfint: ['guv-integriert', 'k=category! ac=ac! ref=REF! TYPE=rowType'],
    wfkombi: ['guv-varianz', 'k=category! ac=ac! ref=REF! TYPE=rowType'],
    bridge: ['bruecke', 'k=category! ac=ac! ref=REF!'],
    tree: ['kennzahlenbaum', 'g=category! k=subcategory ac=ac! ref=REF'],
    heatmap: ['heatmap', 's=category! k=subcategory! ac=ac!'],
    scatter: ['streu', 'k=category! x=x! y=y! g=size'],
    boxplot: ['boxplot', 'k=category! id=record w=ac!'],
    scatpath: ['zeitpfad', 's=series k=category! x=x! y=y!'],
    bubshare: ['blasen-raster', 'f=panel k=category! x=x! y=y! g=size! t=share!'],
    pnltree: ['rechenbaum', 'k=rows! eltern=parent! op=operator einheit=unitName z=category ac=ac! ref=REF'],
    gantt: ['projektplan', 'g=series k=category! von=start! bis=end! f=progress'],
    kpi: ['kpi', 'ac=indicator! ref=REF ref2=REF2'],
    table: ['tabelle', 'k=rows! ac=ac! ref=REF ref2=REF2'],
    pnl: ['guv-tabelle', 'k=rows! ac=ac! ref=REF ref2=REF2 TYPE=rowType'],
    pnlmega: ['zweiblock-varianz', 'g=rows! k=rows1 ac=ac! ref=REF acb=acYtd refb=refYtd TYPE=rowType'],
    ckpnl: ['guv-tabelle-wasserfall', 'k=rows! ac=ac! ref=REF TYPE=rowType'],
    sparktable: ['sparktabelle', 's=rows! k=category! ac=ac! fc=FC ref=REF'],
  };
  const PLAN = {};
  Object.keys(MAP).forEach(kind => {
    PLAN[kind] = { type: MAP[kind][0], slots: MAP[kind][1].split(' ').map(x => { const m = /^(\w+)=(\w+)(!?)$/.exec(x); return { slot: m[1], from: m[2], req: !!m[3] }; }) };
  });
  const supports = kind => Object.prototype.hasOwnProperty.call(PLAN, kind);
  // Zeilen mit „%" (Quoten) kennen nur die GuV-Tabellen; Datumswerte in der Zeilenbeschriftung ordnet das Visual selbst
  const PCT_TYPES = ['guv-tabelle', 'guv-tabelle-wasserfall'];

  /* Einstellungen je Kachel (v.denebProps, nur bewusst gewählte Werte). Bezug, Einheit, Nachkommastellen, Polarität und
     Kernaussage stehen wie bei allen Kacheln in v.analysis; hier nur, was es dort nicht gibt. */
  const OPTS = [
    { key: 'titleMode', values: ['tile', 'chart'], def: 'tile' },
    { key: 'palette', values: ['auto', 'standard', 'klassisch', 'barrierearm'], def: 'auto' },
    { key: 'legend', values: ['on', 'off'], def: 'on', when: v => optOf(v, 'titleMode') === 'chart' },
    { key: 'unitSuffix', values: ['on', 'off'], def: 'on' },
    { key: 'background', values: ['auto', 'white', 'transparent'], def: 'auto' },
  ];
  const TEXTS = ['title1'];
  const optDef = key => OPTS.find(o => o.key === key);
  function optOf(v, key) { const o = optDef(key), x = ((v && v.denebProps) || {})[key]; return o.values.includes(x) ? x : o.def; }
  const optsFor = v => OPTS.filter(o => !o.when || o.when(v));
  // Gespeicherten Stand heilen: nur bekannte Schlüssel mit erlaubten Werten (healVisual in app.js)
  function healProps(x) {
    if (!x || typeof x !== 'object' || Array.isArray(x)) return undefined;
    const out = {};
    OPTS.forEach(o => { if (o.values.includes(x[o.key]) && x[o.key] !== o.def) out[o.key] = x[o.key]; });
    TEXTS.forEach(k => { if (typeof x[k] === 'string' && x[k].trim()) out[k] = x[k]; });
    return Object.keys(out).length ? out : undefined;
  }
  const active = v => !!(v && v.engine === 'deneb' && supports(v.kind));
  // Titel steht im Chart: dann zeigt die Kachel keinen eigenen Kopf
  const titleInChart = v => active(v) && optOf(v, 'titleMode') === 'chart';

  // ------------------------------------------------------------------ Block einer Kachel
  // Deneb ersetzt . [ ] \ " in Feldnamen durch _; der Anzeigename der Projektion bekommt denselben Namen, dann gibt es keine Abweichung
  const clean = s => String(s == null ? '' : s).replace(/[.[\]\\"]/g, '_').trim() || 'Feld';
  const refOf = f => f.table + '.' + f.name;
  // Zeile 2 des Titels nennt Kennzahl und Einheit; steht die Einheit schon im Titel, bleibt er wie er ist
  const titleWithUnit = (t, unit) => { t = t || ''; unit = String(unit || '').trim(); return !unit || !t || t.toLowerCase().includes(unit.toLowerCase()) ? t : t + ' in ' + unit; };
  /* c: { scen, analysis, lang, palette, dark, fontFactor } aus app.js (MK.denebCtx). scen.refFields = [{ code, field }].
     Rückgabe null, wenn die Kachelart keine Vorlage hat. */
  function planOf(v, c) {
    if (!v || !supports(v.kind)) return null;
    const plan = PLAN[v.kind], roles = v.roles || {}, an = c.analysis || {}, sc = c.scen || {}, lang = c.lang === 'en' ? 'en' : 'de';
    const names = {}, fields = [], used = [], missing = [], adapters = [];
    const bindField = (slot, f, role) => {
      const key = refOf(f); let hit = fields.find(x => x.ref === key);
      if (!hit) {
        let n = clean(f.name), i = 2; if (names[n]) n = clean(f.table + ' ' + f.name); const n0 = n; while (names[n]) n = n0 + ' ' + (i++);
        names[n] = 1; hit = { name: n, ref: key, kind: f.kind === 'measure' ? 'measure' : 'column', role, slots: [] }; if (f.missing) hit.missing = true; fields.push(hit);
      }
      if (slot) hit.slots.push(slot); used.push(key); return hit;
    };
    const freeName = list => { const n = list.find(x => !names[x]) || list[0] + ' *'; names[n] = 1; return n; };
    const refs = (sc.refFields || []).filter(x => x.code !== 'FC' || sc.roleKey === 'goal');
    const main = refs.find(x => x.code === sc.basis) || refs[0] || null, second = refs.find(x => x !== main) || null;
    const fcRef = sc.roleKey === 'goal' ? null : (sc.refFields || []).find(x => x.code === 'FC');
    const fcRole = (roles.fc || [])[0] || null;
    const slots = {}; let typeField = null;
    plan.slots.forEach(s => {
      let f = null;
      if (s.from === 'REF') f = main && main.field; else if (s.from === 'REF2') f = second && second.field;
      else if (s.from === 'FC') f = (fcRef && fcRef.field) || (fcRole && fcRole.kind === 'measure' ? fcRole : null);
      else if (s.from === 'rows1') f = (roles.rows || [])[1]; else f = (roles[s.from] || [])[0];
      if (s.slot === 'TYPE') { const rt = (roles.rowType || [])[0]; f = rt || f; if (f) typeField = f; else if (s.req) missing.push(s.from); return; }
      if (!f) { if (s.req) missing.push(s.from === 'REF' ? (sc.roleKey || 'ref') : s.from); return; }
      slots[s.slot] = f;
    });
    // Nur eine Ebene gebunden (Baum, Mega-Tabelle): sie ist die Zeile, nicht die Gruppe
    if (slots.g && !slots.k && plan.slots.some(s => s.slot === 'k' && !s.req)) { slots.k = slots.g; delete slots.g; }
    const felder = {};
    Object.keys(slots).forEach(slot => { felder[slot] = bindField(slot, slots[slot], (plan.slots.find(s => s.slot === slot) || {}).from).name; });
    // Forecast als Kennzeichen je Periode (Spalte IsForecast): AC und FC entstehen in der Spezifikation aus einer Kennzahl
    if (plan.slots.some(s => s.from === 'FC') && !felder.fc && fcRole && fcRole.kind !== 'measure' && felder.ac) {
      const flag = bindField(null, fcRole, 'fc'); const a = { type: 'forecastFlag', flag: flag.name, value: felder.ac, ac: freeName(['AC', lang === 'en' ? 'Actual' : 'Ist']), fc: freeName(['FC', 'Forecast']) };
      adapters.push(a); felder.ac = a.ac; felder.fc = a.fc;
    }
    if (typeField && v.kind === 'stockflow') {
      if (felder.k && felder.ac) { const t = bindField(null, typeField, 'rowType'); adapters.push({ type: 'stockFlow', key: felder.k, kind: t.name, value: felder.ac }); delete felder.ac; }
    } else if (typeField && felder.k) {
      const t = bindField(null, typeField, 'rowType'); const a = { type: 'rowType', key: felder.k, kind: t.name, out: freeName(lang === 'en' ? ['Row', 'Line item'] : ['Zeile', 'Position']) };
      if (PCT_TYPES.includes(plan.type)) a.percent = true;
      adapters.push(a); felder.k = a.out;
    }
    const inChart = optOf(v, 'titleMode') === 'chart', pal = optOf(v, 'palette'), bg = optOf(v, 'background');
    const o = {
      sprache: lang, palette: pal !== 'auto' ? pal : (c.palette === 'ibcs' ? 'klassisch' : 'standard'), hoeherIstBesser: an.polarity !== 'lower',
      einheit: { none: 1, K: 1000, M: 1000000 }[an.displayUnits] || 0, nachkomma: an.decimals == null ? -1 : an.decimals, einheitZeigen: optOf(v, 'unitSuffix') === 'on',
      titelZeigen: inChart, legende: inChart && optOf(v, 'legend') === 'on', botschaft: inChart ? String(an.message || '').trim() : '', hintergrund: bg === 'white' || (bg === 'auto' && !!c.dark),
    };
    if (inChart) { o.titel1 = String(((v.denebProps || {}).title1) || '').trim(); o.titel2 = titleWithUnit(v.title, an.unit); o.titel3 = v.sub || ''; }
    if (c.fontFactor && Math.abs(c.fontFactor - 1) > 0.02) o.schriftfaktor = Math.round(c.fontFactor * 100) / 100;
    if (main || sc.basis) o.referenz = main ? main.code : sc.basis;
    if (plan.slots.some(s => s.from === 'REF2')) o.referenz2 = second ? second.code : null;
    // Beschriftung aus den Feldern, sonst stünden die Texte des Beispiels im Chart
    if (['scatter', 'scatpath', 'bubshare'].includes(v.kind)) { if (felder.x) o.achseX = felder.x; if (felder.y) o.achseY = felder.y; }
    if (v.kind === 'tornado') { if (felder.ac) o.links = felder.ac; if (felder.ref) o.rechts = felder.ref; }
    // Sortierung der Abfrage: nur, was der Workshop festgelegt hat; sonst gilt die Sortierung des Modells
    const sort = []; const by = an.sort && an.sort.by; const dir = an.sort && an.sort.dir === 'asc' ? 'asc' : 'desc';
    const nameOfSlot = slot => { const f = fields.find(x => x.slots.includes(slot)); return f && f.name; };
    if (by === 'value' && nameOfSlot('ac')) sort.push({ field: nameOfSlot('ac'), dir }); else if (by === 'category' && nameOfSlot('k')) sort.push({ field: nameOfSlot('k'), dir });
    const unused = []; Object.keys(roles).forEach(k => { if (c.roleKeys && !c.roleKeys.includes(k)) return; (roles[k] || []).forEach(f => { const r = refOf(f); if (!used.includes(r) && !unused.includes(r)) unused.push(r); }); });
    return {
      type: plan.type, template: 'ChartKitchen für Deneb', complete: !missing.length && !fields.some(f => f.missing), missing,
      fields: fields.map(f => Object.assign({ name: f.name, ref: f.ref, kind: f.kind, role: f.role }, f.missing ? { missing: true } : {})),
      slots: felder, adapters, options: o, sort, unused, settings: healProps(v.denebProps) || {},
      selection: !adapters.some(a => a.type === 'stockFlow'),
    };
  }

  // ------------------------------------------------------------------ Spezifikation
  const lit = s => JSON.stringify(String(s));
  const D = n => 'datum[' + lit(n) + ']';
  const RX_SUM = '^(=|sum|summe|subtotal|total|zwischensumme|formula|formel|result|ergebnis)', RX_PCT = '^(%|kpi|pct|percent|prozent|ratio|quote|marge)';
  const RX_FLOW = { stand: '^(stock|bestand|endbestand|closing|balance|stichtag)', ein: '^(inflow|zufluss|zugang|zugänge|in$|new)', aus: '^(outflow|abfluss|abgang|abgänge|out$|churn)' };
  const rx = (pattern, value) => `test(regexp(${lit(pattern)}, 'i'), trim(toString(${value})))`;
  /* Vorgeschaltete Schritte: machen aus den Feldern des Berichts die Felder, die die Vorlage erwartet. Eigene Namen mit _mk */
  function adapterSteps(b, felder, CKD) {
    const tf = []; const calc = (as, e) => tf.push({ calculate: e, as });
    b.adapters.forEach((a, n) => {
      const p = '_mk' + n;
      if (a.type === 'forecastFlag') {
        const f = D(a.flag); calc(p + 'f', `isValid(${f}) && indexof(['1', 'true', 'wahr', 'ja', 'yes', 'y', 'fc', 'forecast'], lower(trim(toString(${f})))) >= 0`);
        calc(p + 'v', D(a.value)); calc(a.ac, `datum.${p}f ? null : datum.${p}v`); calc(a.fc, `datum.${p}f ? datum.${p}v : null`);
      } else if (a.type === 'rowType') {
        const k = D(a.key), t = D(a.kind);
        calc(p + 'k', `isValid(${k}) ? toString(${k}) : ''`);
        calc(a.out, `!isValid(${t}) || indexof(['=', '%', '+', '-', '−'], slice(datum.${p}k, 0, 1)) >= 0 ? datum.${p}k : ${rx(RX_SUM, t)} ? '= '+datum.${p}k : ${a.percent ? `${rx(RX_PCT, t)} ? '% '+datum.${p}k : ` : ''}datum.${p}k`);
      } else if (a.type === 'stockFlow') {
        // Eine Zeile je Periode und Art → eine Zeile je Periode mit Zugang, Abgang und Endbestand
        const std = {}; CKD.felder(b.type, { sprache: b.options.sprache }).forEach(f => { std[f.rolle] = f.name; });
        calc(p + 'k', D(a.key)); calc(p + 'v', D(a.value));
        const agg = []; ['ein', 'aus', 'stand'].forEach(s => { calc(p + s, `isValid(${D(a.kind)}) && isValid(datum.${p}v) && ${rx(RX_FLOW[s], D(a.kind))} ? ${s === 'stand' ? '' : 'abs'}(toNumber(datum.${p}v)) : null`); agg.push({ op: 'sum', field: p + s, as: p + s + 's' }, { op: 'valid', field: p + s, as: p + s + 'n' }); });
        tf.push({ joinaggregate: agg, groupby: [p + 'k'] });
        ['ein', 'aus', 'stand'].forEach(s => { calc(std[s], `datum.${p}${s}n > 0 ? datum.${p}${s}s : null`); felder[s] = std[s]; });
        tf.push({ window: [{ op: 'row_number', as: p + 'r' }], groupby: [p + 'k'] }, { filter: `datum.${p}r === 1` });
      }
    });
    return tf;
  }
  // Felder für die Bibliothek: gebundene mit ihrem Namen, alle anderen ausdrücklich leer (die Vorlage lässt sie dann weg)
  function felderOf(b, CKD) { const f = {}; CKD.felder(b.type, { sprache: b.options.sprache }).forEach(x => { f[x.rolle] = b.slots[x.rolle] || ''; }); return f; }
  const libOpts = b => { const o = Object.assign({}, b.options); if (o.referenz === undefined) delete o.referenz; return o; };
  function specOf(b, CKD) {
    CKD = CKD || root.CKD; if (!CKD || !b || !b.complete) return null;
    const felder = felderOf(b, CKD), steps = adapterSteps(b, felder, CKD);
    const s = CKD.spec(b.type, Object.assign(libOpts(b), { felder })); const config = s.config; delete s.config;
    s.transform = steps.concat(s.transform); return { spec: s, config };
  }
  // Datei deneb-visuals.json: je Kachel alles, was der Bericht braucht (Felder, Sortierung, Spezifikation, Konfiguration)
  function fileOf(spec, CKD) {
    const out = [];
    (spec.pages || []).forEach(p => (p.visuals || []).forEach(v => {
      if (v.engine !== 'deneb' || !v.deneb || !v.deneb.complete) return;
      const r = specOf(v.deneb, CKD); if (!r) return;
      out.push({ id: v.id, page: p.name, kind: v.kind, type: v.deneb.type, visualType: GUID, provider: 'vegaLite', version: PROVIDER_VERSION, selection: v.deneb.selection, fields: v.deneb.fields, sort: v.deneb.sort, spec: r.spec, config: r.config });
    }));
    return { specHash: (spec.meta || {}).specHash || null, template: 'ChartKitchen für Deneb', visuals: out };
  }
  const hasSpecs = spec => !!(spec && (spec.pages || []).some(p => (p.visuals || []).some(v => v.engine === 'deneb' && v.deneb && v.deneb.complete)));

  // ------------------------------------------------------------------ Vorschau
  const G = { state: 'idle', cache: new Map(), queue: [], forced: new Set(), last: new Map(), ids: new Map(), running: false, wait: null, listeners: [] };
  const inBrowser = typeof document !== 'undefined';
  const VER = (() => { try { const m = /\?v=[\w.]+/.exec((document.currentScript || {}).src || ''); return m ? m[0] : ''; } catch (e) { return ''; } })();
  const isReady = () => !!(root.CKD && root.vega && root.vega.expressionInterpreter && root.vegaLite && root.CKD.TYPEN['guv-tabelle'] && root.CKD.TYPEN['sparktabelle']);
  // Bibliothek und Vega laden (einmal). Ergebnis true/false, wirft nicht: ohne Bibliothek bleibt es bei der Skizze.
  function load() {
    if (G.wait) return G.wait;
    if (isReady()) { G.state = 'ready'; return G.wait = Promise.resolve(true); }
    if (!inBrowser) return G.wait = Promise.resolve(false);
    G.state = 'loading';
    const one = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src + VER; s.async = false; s.onload = () => res(); s.onerror = () => rej(new Error(src)); document.head.appendChild(s); });
    G.wait = Promise.all(FILES.map(one)).then(() => { G.state = isReady() ? 'ready' : 'failed'; }, e => { G.state = 'failed'; try { console.warn('MK_DENEB: ' + e.message + ' fehlt, Deneb-Kacheln zeigen die Skizze.'); } catch (x) { /* ohne Konsole */ } })
      .then(() => { G.listeners.forEach(f => { try { f(G.state); } catch (e) { /* weiter */ } }); return G.state === 'ready'; });
    return G.wait;
  }

  /* Beispielzeilen der Bibliothek unter den Namen des Nutzers. Gebunden = gezeigt; ist die Hauptkennzahl noch leer,
     zeigt die Vorschau die Szenarien der Kachel als Platzhalter (wie die Skizze). Pflichtfelder zeigt sie immer. */
  function previewOf(v, c) {
    const b = planOf(v, c); if (!b) return null;
    const CKD = root.CKD, plan = PLAN[v.kind], o = libOpts(b), sc = c.scen || {}; const def = CKD.TYPEN[b.type];
    const bound = !!(b.slots.ac || b.slots.wert || b.slots.w || b.slots.y || b.adapters.some(a => a.type === 'stockFlow'));
    const exo = Object.assign({}, def.demo, { sprache: o.sprache }, o.referenz ? { referenz: o.referenz } : {}, o.referenz2 ? { referenz2: o.referenz2 } : {});
    const show = {}, std = {}; CKD.felder(b.type, exo).forEach(f => { std[f.rolle] = f.name; });
    Object.keys(std).forEach(r => {
      const s = plan.slots.find(x => x.slot === r); let on;
      if (!s) on = v.kind === 'stockflow'; else if (b.slots[r]) on = true; else if (s.req) on = !b.complete; /* vollständig ohne dieses Feld: nur eine Ebene gebunden */ else if (bound) on = false;
      else if (s.from === 'REF') on = !!(sc.refs || []).length; else if (s.from === 'REF2') on = (sc.refs || []).length > 1; else if (s.from === 'FC') on = !!sc.fc; else on = true;
      show[r] = on ? (b.slots[r] || std[r]) : '';
    });
    if (v.kind === 'stockflow') { show.ein = std.ein; show.aus = std.aus; show.stand = std.stand; }
    if (o.referenz2 === null && show.ref2) o.referenz2 = (sc.refs || []).find(x => x !== o.referenz) || (o.referenz === 'PY' ? 'PL' : 'PY');
    // Gleiche Namen (zweimal dasselbe Feld) trennt die Vorschau, damit Beispielwerte nicht überschrieben werden
    const seen = {}; Object.keys(show).forEach(r => { if (!show[r]) return; let n = show[r], i = 2; while (seen[n]) n = show[r] + ' ' + (i++); seen[n] = 1; show[r] = n; });
    if (def.demo && def.demo.stichtag) o.stichtag = def.demo.stichtag;
    const rows = CKD.beispiel(b.type, exo);
    const raw = asQueried(rows.map(z => { const q = {}; Object.keys(std).forEach(r => { q[r] = z[std[r]]; }); return q; }), CKD.felder(b.type, exo), show);
    return { type: b.type, opts: Object.assign(o, { felder: show }), rows: dress(raw, v, c, show).map(z => { const q = {}; Object.keys(show).forEach(r => { if (show[r]) q[show[r]] = z[r]; }); return q; }) };
  }
  /* Zeilen so, wie die Abfrage sie liefern würde: eine nicht gebundene Spalte trennt keine Zeilen (hier: nur ihr erster Wert),
     und Zeilen, in denen alle gebundenen Kennzahlen leer sind, kommen gar nicht erst an */
  const LEVELS = ['f', 'z', 'g'];
  function asQueried(rows, fl, show) {
    if (!rows.length) return rows;
    LEVELS.forEach(r => { if (fl.some(f => f.rolle === r) && !show[r]) { const first = rows[0][r]; rows = rows.filter(z => z[r] === first); } });
    const ms = fl.filter(f => f.art === 'measure' && show[f.rolle]).map(f => f.rolle);
    return ms.length ? rows.filter(z => ms.some(m => z[m] != null)) : rows;
  }
  // Eigene Beispielwerte der Kachel, Sortierung und Top N (nur Typen mit einer Zeile je Kategorie)
  function dress(rows, v, c, show) {
    const flat = rows.length && 'ac' in rows[0] && !('s' in rows[0]) && !('g' in rows[0]) && !('z' in rows[0]); if (!flat) return rows;
    const s = c.samples; let out = rows;
    if (s) {
      const n = Math.max(s.values.length, s.categories.length); const f = rows[0].ac ? (s.values[0] || rows[0].ac) / rows[0].ac : 1;
      if (n) out = Array.from({ length: Math.min(n, 60) }, (_, i) => { const z = Object.assign({}, rows[i % rows.length]); if ('k' in z) z.k = s.categories[i] || (i < rows.length ? z.k : String(i + 1)); if (s.values.length) { z.ac = s.values[i] == null ? null : s.values[i]; if ('fc' in z) z.fc = null; ['ref', 'ref2'].forEach(r => { if (z[r] != null) z[r] = Math.round(z[r] * f * 100) / 100; }); } if (s.refValues.length && 'ref' in z) z.ref = s.refValues[i] == null ? null : s.refValues[i]; return z; });
    }
    const an = c.analysis || {}, so = an.sort;
    if (so && 'k' in out[0]) { const w = z => (so.by === 'category' ? String(z.k) : so.by === 'delta' ? (z.ac || 0) - (z.ref || 0) : (z.ac == null ? z.fc || 0 : z.ac)); const sg = so.dir === 'asc' ? 1 : -1; out = out.slice().sort((a, b) => { const x = w(a), y = w(b); return (x < y ? -1 : x > y ? 1 : 0) * sg; }); }
    if (an.topN && 'k' in out[0]) out = out.slice(0, an.topN);
    return out;
  }

  const LOG = () => { const l = { level: () => l, error: (...a) => { throw new Error(a.join(' ')); }, warn: () => l, info: () => l, debug: () => l }; return l; };
  async function draw(job) {
    const CKD = root.CKD, vega = root.vega; const p = job.make(); if (!p) return '';
    const s = CKD.spec(p.type, p.opts); s.data = { name: 'dataset', values: p.rows }; s.config = Object.assign({}, s.config, { aria: false });
    s.width = job.w; s.height = job.h; // fest statt 'container': ohne Element auf der Seite gälte sonst 300 × 300
    const vg = root.vegaLite.compile(s, { logger: LOG() }).spec;
    const view = new vega.View(vega.parse(vg, null, { ast: true }), { expr: vega.expressionInterpreter, renderer: 'none', logLevel: vega.Error });
    try { await view.runAsync(); return await view.toSVG(); } finally { view.finalize(); }
  }
  // Kennungen (clip, gradient) je Bild eindeutig, sonst greifen mehrere Kacheln auf dieselben Beschneidungen zu
  function finish(svg, job) {
    const open = /^\s*(?:<\?xml[^>]*>\s*)?<svg\b[^>]*>/.exec(svg); if (!open) return '';
    const inner = svg.slice(open[0].length).replace(/\bid="([^"]+)"/g, `id="${job.id}_$1"`).replace(/url\(#([^)]+)\)/g, `url(#${job.id}_$1)`).replace(/href="#([^"]+)"/g, `href="#${job.id}_$1"`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${job.w} ${job.h}" width="${job.w}" height="${job.h}" data-dnb="${job.id}" data-dnb-ok="1" aria-hidden="true" focusable="false" style="display:block">` + inner;
  }
  const later = f => (typeof requestAnimationFrame === 'function' && inBrowser && !document.hidden ? requestAnimationFrame(() => setTimeout(f, 0)) : setTimeout(f, 0));
  async function run() {
    if (G.running) return; G.running = true;
    try {
      if (!(await load())) { G.queue.length = 0; return; }
      while (G.queue.length) {
        const job = G.queue.shift();
        // Beim Ziehen einer Trennlinie entstehen viele Größen: gezeichnet wird nur, was noch auf dem Bildschirm steht
        if (!G.forced.has(job.id) && inBrowser && !document.querySelector(`[data-dnb="${job.id}"]`)) { G.ids.delete(job.key); continue; }
        G.forced.delete(job.id);
        let svg = ''; try { svg = finish(await draw(job), job); } catch (e) { try { console.warn('MK_DENEB ' + job.kind + ': ' + (e && e.message)); } catch (x) { /* ohne Konsole */ } }
        // Kennung nur, solange die Zeichnung offen ist: sonst würde ein später aus dem Speicher verdrängtes Bild nie neu gezeichnet
        G.cache.set(job.key, svg || 'FEHLER'); G.ids.delete(job.key); if (G.cache.size > 240) G.cache.delete(G.cache.keys().next().value);
        if (svg) { G.last.set(job.node, svg); if (inBrowser) document.querySelectorAll(`svg[data-dnb="${job.id}"]`).forEach(el => { const t = document.createElement('template'); t.innerHTML = svg; if (t.content.firstElementChild) el.replaceWith(t.content.firstElementChild); }); }
        await new Promise(later);
      }
    } finally { G.running = false; }
  }
  let seq = 0;
  /* Bild der Kachel, sofort: fertiges Chart aus dem Speicher; sonst das letzte Bild dieser Kachel bzw. die Skizze (sketch()),
     gekennzeichnet mit data-dnb, und das Chart kommt nach. force: auch zeichnen, wenn es nicht auf dem Bildschirm steht (PNG). */
  function svg(v, c, w, h, node, sketch, force) {
    if (!active(v)) return null;
    w = Math.max(8, Math.round(w)); h = Math.max(8, Math.round(h));
    const key = JSON.stringify([v.kind, w, h, v.roles, v.denebProps || 0, v.title, v.sub, c]);
    const hit = G.cache.get(key); if (hit) return hit === 'FEHLER' ? sketch() : hit;
    if (G.state === 'failed') return sketch();
    let id = G.ids.get(key);
    if (!id) {
      id = 'dnb' + (++seq); G.ids.set(key, id); const snap = JSON.parse(JSON.stringify(v));
      G.queue.push({ id, key, kind: v.kind, node: node || '', w, h, make: () => previewOf(snap, c) }); later(run);
    }
    if (force) G.forced.add(id);
    const old = !force && node && G.last.get(node); let s = old || sketch() || '';
    return s.replace(/^\s*<svg\b/, m => m + ' ').replace(/^(\s*<svg )([^>]*?)\s?data-dnb="[^"]*"( data-dnb-ok="1")?/, '$1$2').replace(/^(\s*<svg )/, `$1data-dnb="${id}" `);
  }
  // Offene Zeichnungen abwarten (PNG-Export): true, wenn danach nichts mehr offen ist
  async function flush() { if (!G.queue.length && !G.running) return true; for (let i = 0; i < 600 && (G.queue.length || G.running); i++) { if (!G.running) run(); await new Promise(r => setTimeout(r, 15)); } return !G.queue.length; }
  const pending = () => G.queue.length + (G.running ? 1 : 0);

  const API = { GUID, FILES, MAP: PLAN, supports, active, titleInChart, opts: OPTS, optsFor, optOf, healProps, planOf, specOf, fileOf, hasSpecs, load, ready: () => G.state === 'ready' || isReady(), state: () => G.state, svg, flush, pending, preview: previewOf, onState: f => G.listeners.push(f) };
  root.MK_DENEB = API;

  // ------------------------------------------------------------------ Node: Dateien nachträglich aus einer Spec erzeugen
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
    if (typeof require !== 'undefined' && require.main === module) {
      const fs = require('fs'), path = require('path'); const src = process.argv[2];
      if (!src) { console.error('Aufruf: node assets/mockup/deneb.js mockup-spec.json [Zielordner]'); process.exit(2); }
      const CKD = require('../../deneb-bibliothek/src/alle.js'); const spec = JSON.parse(fs.readFileSync(src, 'utf8').replace(/^\uFEFF/, '')); const dir = process.argv[3] || path.dirname(src);
      const f = fileOf(spec, CKD); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'deneb-visuals.json'), JSON.stringify(f)); console.log(f.visuals.length + ' Deneb-Visuals in ' + path.join(dir, 'deneb-visuals.json'));
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
