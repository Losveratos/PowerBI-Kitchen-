/* MockupKitchen · Rayfin-App einlesen (Einstieg „Bestehendes Projekt“, Schritt 6, 0.16.0)
 *
 * Eine Fabric App (Rayfin: rayfin/rayfin.yml, packages/frontend/src) wird zu Kitchen-Seiten, danach folgt derselbe Dialog
 * „In DatenWG-Standards bringen“ wie beim PBIP. Zwei Wege:
 *   dwg-App   von `dwg app page` gebaut (src/dwg/apps/*.ts, src/dwg/pages/*.ts mit JSON-Literal): Seiten, Lage, Titel,
 *             Bindungen und Slicer kommen direkt. Exakt (mit Formatbereich und Kachelarten wie dwg) geht es in der
 *             Claude-App über `dwg mockup export --app`.
 *   fremd     genähert: die DAX-Abfragen (.dax-Dateien und Abfragen im Code) geben Kategorien und Kennzahlen, die
 *             Chart-Komponenten der Datei, die die Abfrage nutzt (BarChart, LineChart, Table …), die Kachelart. Ohne
 *             Komponente entscheidet die Form: keine Gruppe → Karte, Datum → Säulen, eine Gruppe → Balken, sonst Tabelle.
 *             Seiten sind die Dateien unter pages/, routes/, views/ oder screens/. Jede Kachel trägt in der Notiz ihre
 *             Quelle; was die App selbst rechnet (Ausdrücke in der Abfrage, Rechnen mit den Werten im Code), steht als
 *             Hinweis im Dialog.
 * Beide Wege bauen eine PBIR-artige Definition und lassen MK_PBIR.fromDefinition Raster und Arten bestimmen. Danach
 * zeigt `rayfin` an Seite und Kachel die Herkunft (statt pbir): das Original bleibt unberührt, `dwg app page` legt
 * die gerahmten Seiten unter src/dwg an.
 * Reine Funktionen (fromFiles, parseQuery, queriesOf) laufen auch in Node (assets/mockup/rayfin-test.js). */
(function (root) {
  'use strict';
  const FRONT = 'packages/frontend/src/';
  const SKIP_DIR = /^(node_modules|dist|build|vendor|\.git|\.vite|coverage|fonts)$/i;
  const SRC_EXT = /\.(tsx?|jsx?|dax)$/i;
  const MAX_FILES = 1500, MAX_BYTES = 1.5e6;

  // ------------------------------------------------------------------ Dateien (Ordner-Handle wie showDirectoryPicker)
  async function childDir(h, n) { try { return await h.getDirectoryHandle(n); } catch (e) { return null; } }
  async function readText(h, n) { try { const f = await (await h.getFileHandle(n)).getFile(); return f.size > MAX_BYTES ? null : await f.text(); } catch (e) { return null; } }
  async function isRayfin(dir) {
    if (!dir || dir.kind !== 'directory') return false;
    const r = await childDir(dir, 'rayfin'); if (r && await readText(r, 'rayfin.yml') != null) return true;
    const p = await childDir(dir, 'packages'); const f = p && await childDir(p, 'frontend'); return !!(f && await childDir(f, 'src'));
  }
  async function collect(dir) {
    const files = {}; let n = 0;
    const r = await childDir(dir, 'rayfin'); const yml = r ? await readText(r, 'rayfin.yml') : null;
    const p = await childDir(dir, 'packages'); const f = p && await childDir(p, 'frontend'); const src = f && await childDir(f, 'src');
    if (!src) throw Object.assign(new Error(t('ray.noSrc')), { code: 'RAY_NO_SRC' });
    const walk = async (h, pre, depth) => {
      if (depth > 12) return;
      for await (const [name, e] of h.entries()) {
        if (n >= MAX_FILES) return;
        if (e.kind === 'directory') { if (!SKIP_DIR.test(name)) await walk(e, pre + name + '/', depth + 1); continue; }
        if (!SRC_EXT.test(name) || /\.d\.ts$/i.test(name)) continue;
        const txt = await readText(h, name); if (txt != null) { files[FRONT + pre + name] = txt; n++; }
      }
    };
    await walk(src, '', 0);
    return { name: appNameOf(yml) || dir.name, yml: yml || '', files, truncated: n >= MAX_FILES };
  }
  const appNameOf = yml => { const m = /^id:\s*["']?([^"'\n#]+)/m.exec(yml || ''); return m ? m[1].trim() : ''; };

  // ------------------------------------------------------------------ Helfer
  const I18N = { de: {}, en: {} };
  const t = (k, p) => { const L = root.MK && root.MK.lang === 'en' ? 'en' : 'de'; let s = (I18N[L][k] || I18N.de[k] || k); Object.keys(p || {}).forEach(x => { s = s.split('{' + x + '}').join(p[x]); }); return s; };
  const lit = v => ({ expr: { Literal: { Value: typeof v === 'number' ? v + 'D' : "'" + String(v).replace(/'/g, "''") + "'" } } });
  const titleObj = s => (s ? { title: [{ properties: { show: lit(true), text: lit(s) } }] } : {});
  const field = (f) => (f.kind === 'measure'
    ? { Measure: { Expression: { SourceRef: { Entity: f.table } }, Property: f.name } }
    : { Column: { Expression: { SourceRef: { Entity: f.table } }, Property: f.name } });
  const proj = list => ({ projections: list.map(f => ({ field: field(f), queryRef: f.table + '.' + f.name })) });
  // 'Tabelle'[Spalte] · Tabelle[Spalte] · [Measure]. Tabellenname ohne Anführung: Wörter mit einzelnen Leerzeichen, so gibt es keine
  // zwei Wege für dieselben Leerzeichen (vorher [\w .-]*? vor \s*: quadratisch bei langen Leerzeichenfolgen, Review B17)
  const REF_RX = /^\s*(?:'((?:[^']|'')+)'|([A-Za-z_][\w.-]*(?: +[\w.-]+)*))?\s*\[((?:[^\]]|\]\])+)\]\s*$/;
  const REF_MAX = 400;
  function refOf(s) { s = String(s || ''); if (s.length > REF_MAX) return null; const m = REF_RX.exec(s); if (!m) return null; return { table: m[1] != null ? m[1].replace(/''/g, "'") : (m[2] || '').trim(), name: m[3].replace(/\]\]/g, ']').trim() }; }
  const TIME_RX = /(^|[\s_])(jahr|year|monat|month|datum|date|quartal|quarter|periode|period|woche|week|tag|day|kw|ym|yyyymm)s?($|[\s_])/i;
  const isTime = f => TIME_RX.test(' ' + f.name.replace(/([a-z])([A-Z])/g, '$1 $2') + ' ');
  const pretty = s => String(s || '').replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\s+/g, ' ').trim().replace(/^./, c => c.toUpperCase());

  // ------------------------------------------------------------------ dwg-App: JSON-Literale aus src/dwg
  function literalOf(text, name) {
    const m = new RegExp('export const ' + name + '\\s*:\\s*\\w+\\s*=\\s*').exec(text || ''); if (!m) return null;
    return text.slice(m.index + m[0].length).trim().replace(/;\s*$/, '');
  }
  const MEASURE_ROLES = { actual: 1, previousYear: 1, plan: 1, forecast: 1, benchmark: 1, prevForecast: 1, lineMeasure: 1, xValue: 1, xPrevious: 1, bubbleSize: 1, bubbleSizePrevious: 1, bubbleShare: 1, ac: 1, py: 1, pl: 1, fc: 1, plFy: 1, fcFy: 1, values: 1, trend: 0 };
  function dwgDef(files, hints) {
    const apps = Object.keys(files).filter(p => p.startsWith(FRONT + 'dwg/apps/') && /\.ts$/.test(p)).sort();
    if (!apps.length) return null;
    if (apps.length > 1) hints.push({ code: 'apps', text: t('ray.h.apps', { a: apps.map(a => a.split('/').pop().replace(/\.ts$/, '')).join(', ') }) });
    const appText = files[apps[0]];
    const mods = {}; appText.replace(/import\s*\{\s*page\s+as\s+(\w+)\s*\}\s*from\s*['"]\.\.\/pages\/([^'"]+)['"]/g, (_, id, m) => { mods[id] = m; return _; });
    let body = literalOf(appText, 'app'); if (!body) return null;
    const order = [];
    body = body.replace(/"pages"\s*:\s*\[([^\]]*)\]\s*(?=\}\s*$)/, (_, ids) => { ids.split(',').map(s => s.trim()).filter(Boolean).forEach(x => order.push(x)); return '"pages": []'; });
    let app; try { app = JSON.parse(body); } catch (e) { hints.push({ code: 'parse', text: t('ray.h.parse', { f: apps[0] }) }); return null; }
    const pages = []; const meta = {};
    order.forEach((id, pi) => {
      const file = FRONT + 'dwg/pages/' + mods[id] + '.ts'; const pb = literalOf(files[file], 'page');
      let p = null; try { p = pb && JSON.parse(pb); } catch (e) { p = null; }
      if (!p) { hints.push({ code: 'parse', text: t('ray.h.parse', { f: file }) }); return; }
      const folder = 'p' + pi;
      const visuals = (p.tiles || []).map((tile, i) => {
        const vf = folder + '_' + (tile.id || i); const r = tile.rect || [0, 0, 100, 100];
        meta[vf] = { file, tile: tile.id || null, approx: false };
        return { folder: vf, visual: { name: vf, position: { x: r[0], y: r[1], z: i, width: r[2], height: r[3] }, visual: dwgVisual(tile) } };
      });
      meta[folder] = { file, page: p.id || p.name };
      pages.push({ folder, page: { displayName: p.name, width: p.width || 1920, height: p.height || 1080 }, visuals });
    });
    hints.unshift({ code: 'dwg', text: t('ray.h.dwg') });
    return { def: { name: app.name || '', pagesOrder: pages.map(p => p.folder), pages }, meta, slicers: (app.slicers || []).map(s => Object.assign(refOf(s.column) || {}, { type: s.type || 'dropdown' })).filter(s => s.name), kind: 'dwg' };
  }
  function dwgVisual(tile) {
    const b = tile.bindings || {}; const vco = titleObj(tile.title || '');
    const buckets = {}; const add = (bucket, role, refs) => { [].concat(refs || []).forEach(x => { const f = refOf(x); if (!f || !f.table) return; f.kind = MEASURE_ROLES[role] ? 'measure' : 'column'; (buckets[bucket] = buckets[bucket] || []).push(f); }); };
    let visualType, objects = {};
    if (tile.visual === 'chartkitchen') { visualType = 'chartKitchenByDatenWG'; Object.keys(b).forEach(k => add(k, k, b[k])); objects.chart = [{ properties: { orientation: lit(((tile.objects || {}).chart || {}).orientation || 'columns') } }]; }
    else if (tile.visual === 'pnl') { visualType = 'pnlByDatenWG'; Object.keys(b).forEach(k => add(k, k, b[k])); }
    else if (tile.visual === 'table') { visualType = 'tableEx'; add('Values', 'rows', b.rows); add('Values', 'values', b.values); }
    else if (tile.visual === 'image') visualType = 'image';
    else { visualType = 'textbox'; const txt = tile.text || tile.title || ''; objects.general = [{ properties: { paragraphs: [{ textRuns: [{ value: txt }] }] } }]; }
    const qs = {}; Object.keys(buckets).forEach(k => { qs[k] = proj(buckets[k]); });
    return { visualType, query: { queryState: qs }, objects, visualContainerObjects: vco };
  }

  // ------------------------------------------------------------------ fremde App: DAX lesen (wie fabscan dax.py, nur was die Näherung braucht)
  // Kommentare und Zeichenketten ausblenden (gleiche Länge), damit Klammern und Kommas zählen
  function mask(s) {
    let out = ''; let i = 0;
    while (i < s.length) {
      const c = s[i], d = s[i + 1];
      if (c === '/' && d === '/' || c === '-' && d === '-') { const j = s.indexOf('\n', i); const e = j < 0 ? s.length : j; out += ' '.repeat(e - i); i = e; continue; }
      if (c === '/' && d === '*') { const j = s.indexOf('*/', i + 2); const e = j < 0 ? s.length : j + 2; out += s.slice(i, e).replace(/[^\n]/g, ' '); i = e; continue; }
      if (c === '"') { let j = i + 1; while (j < s.length && !(s[j] === '"' && s[j + 1] !== '"')) j += s[j] === '"' ? 2 : 1; out += '"' + ' '.repeat(Math.max(0, j - i - 1)) + (j < s.length ? '"' : ''); i = j + 1; continue; }
      if (c === "'") { let j = i + 1; while (j < s.length && !(s[j] === "'" && s[j + 1] !== "'")) j += s[j] === "'" ? 2 : 1; out += s.slice(i, j + 1); i = j + 1; continue; }
      out += c; i++;
    }
    return out;
  }
  function closeOf(m, open) { let d = 0; for (let i = open; i < m.length; i++) { if (m[i] === '(') d++; else if (m[i] === ')') { d--; if (!d) return i; } } return -1; }
  function args(m, s, a, b) { const out = []; let d = 0, st = a; for (let i = a; i < b; i++) { const c = m[i]; if (c === '(' || c === '{') d++; else if (c === ')' || c === '}') d--; else if (c === ',' && !d) { out.push(s.slice(st, i).trim()); st = i + 1; } } out.push(s.slice(st, b).trim()); return out.filter(x => x !== ''); }
  const FILTER_FN = /^(TREATAS|FILTER|KEEPFILTERS|VALUES|DATESBETWEEN|DATESYTD|ROLLUPADDISSUBTOTAL|ROLLUPGROUP|NONVISUAL|IGNORE)\s*\(/i;
  // Eine Abfrage → { groups, measures } (erste SUMMARIZECOLUMNS, sonst ROW / SELECTCOLUMNS / ADDCOLUMNS)
  function parseQuery(text) {
    const s = String(text || ''); const m = mask(s);
    const groups = [], measures = []; let found = false;
    const pair = (list, i) => {
      for (; i < list.length - 1; i += 2) {
        const label = /^"((?:[^"]|"")*)"$/.exec(list[i]); if (!label) { i--; continue; }
        const ex = list[i + 1]; const r = refOf(ex);
        measures.push(r ? { table: r.table, name: r.name, label: label[1], expr: ex, computed: false } : { table: '', name: label[1].replace(/""/g, '"'), label: label[1], expr: ex, computed: true });
      }
    };
    const fn = (name) => { const rx = new RegExp('\\b' + name + '\\s*\\(', 'i'); const x = rx.exec(m); if (!x) return null; const o = x.index + x[0].length - 1; const c = closeOf(m, o); return c < 0 ? null : args(m, s, o + 1, c); };
    let a = fn('SUMMARIZECOLUMNS');
    if (a) {
      found = true; let i = 0;
      for (; i < a.length; i++) {
        if (/^"/.test(a[i])) break;
        if (FILTER_FN.test(a[i])) continue;
        const r = refOf(a[i]); if (r && r.table) groups.push({ table: r.table, name: r.name });
      }
      pair(a, i);
    } else if ((a = fn('ROW'))) { found = true; pair(a, 0); }
    else if ((a = fn('SELECTCOLUMNS') || fn('ADDCOLUMNS'))) {
      found = true; const first = String(a[0]).trim().replace(/^'(.*)'$/, '$1').replace(/''/g, "'"); pair(a, 1);
      measures.forEach(x => { if (!x.computed && x.table && first === x.table && !/^\s*\[/.test(x.expr)) { groups.push({ table: x.table, name: x.name }); x.drop = true; } });
      for (let k = measures.length - 1; k >= 0; k--) if (measures[k].drop) measures.splice(k, 1);
    }
    // ORDER BY / TOPN: nur Lesehilfe, keine Rollen
    return { found, groups, measures };
  }
  // Zeichenketten und Kommentare als Token, jede Alternative passt immer (offenes Ende bis Zeilen- bzw. Dateiende): so läuft der
  // Ausdruck linear, auch bei langen Zeilen ohne schließendes Zeichen (Review B17)
  const TOKEN_RX = /\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\n]*|`((?:[^`\\]|\\[\s\S])*)(`|$)|"((?:[^"\\\n]|\\[\s\S])*)("|(?=\n)|$)|'((?:[^'\\\n]|\\[\s\S])*)('|(?=\n)|$)/g;
  // Abfragen einer Datei: .dax ganz, sonst Zeichenketten mit EVALUATE (Template-Literal, '…', "…")
  function queriesOf(path, text) {
    if (/\.dax$/i.test(path)) return [{ id: path, file: path, name: pretty(path.split('/').pop()), text, line: 1 }];
    text = String(text || ''); const out = []; const rx = new RegExp(TOKEN_RX.source, 'g');
    let x, lineAt = 0, line = 1;
    while ((x = rx.exec(text))) {
      if (!x[0]) { rx.lastIndex++; continue; }
      const q = x[2] ? x[1] : x[4] ? x[3] : x[6] ? x[5] : null;
      if (q == null || !/\bEVALUATE\b/.test(q)) continue;
      for (; lineAt < x.index; lineAt++) if (text.charCodeAt(lineAt) === 10) line++;
      const before = text.slice(Math.max(0, x.index - 120), x.index); const nm = /(?:const|let|var)\s+(\w+)\s*=\s*$|(\w+)\s*:\s*$/.exec(before.replace(/\s+$/, ' ').trimEnd() + ' ');
      const name = nm ? (nm[1] || nm[2]) : pretty(path.split('/').pop()) + ' ' + (out.length + 1);
      out.push({ id: path + '#' + line, file: path, name: pretty(name), text: q, line });
    }
    return out;
  }
  // Chart-Komponenten (Recharts, Nivo, eigene) → PBIR-Typ der Näherung
  const TAGS = [
    [/^(Bar|Column)Chart$|^ResponsiveBar$|^VictoryBar$/, 'col'], [/^LineChart$|^ResponsiveLine$|^VictoryLine$/, 'lineChart'], [/^AreaChart$/, 'areaChart'],
    [/^(Pie|Donut)Chart$|^ResponsivePie$/, 'pieChart'], [/^Treemap$|^ResponsiveTreeMap$/, 'treemap'], [/^ComposedChart$/, 'lineClusteredColumnComboChart'],
    [/^(Table|DataTable|DataGrid|AgGridReact|Grid)$/, 'tableEx'], [/^(Kpi\w*|Card|Metric\w*|Stat\w*|Kennzahl\w*)$/, 'card']];
  function chartsOf(text) {
    // Attribute enden am nächsten < oder > (höchstens 2000 Zeichen): vorher [^>]* bis Dateiende je „<A“ ohne „>“ (Review B17)
    const out = []; const rx = /<([A-Z][\w.]{0,200})\b([^<>]{0,2000})>/g; let x;
    while ((x = rx.exec(text))) { const tag = x[1].split('.').pop(); const hit = TAGS.find(([r]) => r.test(tag)); if (!hit) continue;
      let type = hit[1]; if (type === 'col') type = /layout\s*=\s*["{']*vertical/.test(x[2]) ? 'clusteredBarChart' : 'clusteredColumnChart';
      out.push({ tag, type, pos: x.index }); }
    return out;
  }
  const ARITH = /\+=|-=|\*=|\/=|\.reduce\s{0,40}\(|\bsum[A-Z]?\w{0,60}\s{0,40}\(|d3\.sum\s{0,40}\(|[\w\)\]]\s{0,40}[/*]\s{0,40}[\w\(\[]/;
  // Code ohne Zeichenketten und Kommentare (Pfade in Importen, Text in JSX-Attributen zählen nicht als Rechnen); linear wie queriesOf
  const codeOnly = s => String(s || '').replace(TOKEN_RX, '""');
  const PAGE_RX = /(^|\/)(pages|routes|views|screens)\//i;
  // Importliste höchstens 600 Zeichen: vorher [\w*{}\s,]+\s+ quadratisch bei langen Leerzeichenfolgen (Review B17)
  const IMPORT_RX = /import\s{1,20}(?:[\w*{}\s,]{1,600}?\sfrom\s{1,20})?['"]([^'"\n]{1,300})['"]/g;
  function resolve(from, spec) {
    if (!/^\./.test(spec)) return null;
    const parts = from.split('/').slice(0, -1); spec.split('?')[0].split('/').forEach(s => { if (s === '..') parts.pop(); else if (s !== '.') parts.push(s); });
    return parts.join('/');
  }
  function foreignDef(files, hints, model) {
    const paths = Object.keys(files).sort();
    const queries = []; paths.forEach(p => queriesOf(p, files[p]).forEach(q => queries.push(q)));
    const daxById = {}; queries.forEach(q => { daxById[q.id] = q; Object.assign(q, parseQuery(q.text)); });
    // Wer nutzt welche Abfrage: Import einer .dax-Datei oder Abfrage im eigenen Code
    const uses = {}; const importers = {};
    const findFile = base => [base, base + '.ts', base + '.tsx', base + '.js', base + '.jsx', base + '/index.ts', base + '/index.tsx'].find(x => files[x] != null);
    paths.filter(p => !/\.dax$/i.test(p)).forEach(p => {
      const txt = files[p]; let x; IMPORT_RX.lastIndex = 0;
      while ((x = IMPORT_RX.exec(txt))) {
        const r = resolve(p, x[1]); if (!r) continue;
        if (/\.dax$/i.test(r) && daxById[r]) (uses[p] = uses[p] || []).push({ q: daxById[r], pos: x.index, ident: (/import\s+(\w+)/.exec(x[0]) || [])[1] });
        else { const f = findFile(r); if (f) (importers[f] = importers[f] || []).push(p); }
      }
      queries.filter(q => q.file === p).forEach(q => (uses[p] = uses[p] || []).push({ q, pos: 0, inline: true }));
    });
    // Abfrage, die nur ein Modul exportiert (queries.ts): dort, wo das Modul genutzt wird
    const used = new Set(); Object.keys(uses).forEach(p => uses[p].forEach(u => used.add(u.q.id)));
    // Seite einer Datei: sie selbst unter pages/…, sonst die erste Seite, die sie (bis 4 Ebenen) importiert
    const pageOf = (p, depth, seen) => { if (PAGE_RX.test(p) && /\.(tsx|jsx)$/i.test(p)) return p; if (depth > 4) return null; seen = seen || {}; if (seen[p]) return null; seen[p] = 1;
      for (const imp of importers[p] || []) { const r = pageOf(imp, depth + 1, seen); if (r) return r; } return null; };
    const hasPages = paths.some(p => PAGE_RX.test(p));
    const byPage = {}; const order = [];
    const put = (page, item) => { if (!byPage[page]) { byPage[page] = []; order.push(page); } if (!byPage[page].some(x => x.q.id === item.q.id)) byPage[page].push(item); };
    Object.keys(uses).sort().forEach(p => {
      const charts = chartsOf(files[p]); const list = uses[p];
      const page = (hasPages && pageOf(p, 0)) || (hasPages ? '' : '') || '';
      list.forEach((u, i) => {
        let type = null;
        if (charts.length === list.length) type = charts[i].type;
        else if (charts.length && new Set(charts.map(c => c.type)).size === 1) type = charts[0].type;
        put(page, { q: u.q, type, file: p, calc: ARITH.test(codeOnly(files[p])) });
      });
    });
    queries.filter(q => !used.has(q.id)).forEach(q => { if (/\.dax$/i.test(q.file)) { put('#unused', { q, type: null, file: q.file }); } });
    if (!order.length) return null;
    // Ordnung: Seiten nach Pfad, „ohne Seite“ und „nicht genutzt“ zuletzt
    // Reihenfolge der Seiten wie im Code, der sie importiert (App.tsx, Router), sonst nach Pfad
    const rank = pg => { let best = Infinity; (importers[pg] || []).forEach(f => { const txt = files[f]; let x; IMPORT_RX.lastIndex = 0; while ((x = IMPORT_RX.exec(txt))) { if (findFile(resolve(f, x[1]) || '') === pg) best = Math.min(best, x.index); } }); return best; };
    order.sort((a, b) => (a === '#unused') - (b === '#unused') || (a === '') - (b === '') || rank(a) - rank(b) || a.localeCompare(b));
    const W = 1280, H = 720, M = 16, G = 16; const meta = {}; const pages = [];
    const mTable = name => { const tb = ((model || {}).tables || []).find(tb => (tb.measures || []).some(f => (f.name || f) === name)); return tb ? tb.name : ''; };
    order.forEach((pg, pi) => {
      const folder = 'r' + pi; const name = pg === '#unused' ? t('ray.unused') : pg ? pretty(pg.split('/').pop().replace(/^index\.\w+$/, pg.split('/').slice(-2, -1)[0] || 'Start')) : t('ray.page');
      meta[folder] = { file: pg === '#unused' ? null : pg || null, page: name };
      const items = byPage[pg].filter(it => it.q.found && (it.q.groups.length || it.q.measures.length));
      byPage[pg].filter(it => !it.q.found || (!it.q.groups.length && !it.q.measures.length)).forEach(it => hints.push({ code: 'query', text: t('ray.h.query', { f: it.q.file + (it.q.line > 1 ? ':' + it.q.line : '') }) }));
      // Karten oben in einer Reihe, der Rest in zwei Spalten
      const cards = [], rest = [];
      items.forEach(it => { const typ = typeOf(it); it.vt = typ; (typ === 'card' || typ === 'multiRowCard' ? cards : rest).push(it); });
      const vis = []; let y = M;
      if (cards.length) { const n = cards.length, w = (W - 2 * M - (n - 1) * G) / n; cards.forEach((it, i) => vis.push([it, M + i * (w + G), y, w, 120])); y += 120 + G; }
      const rows = Math.ceil(rest.length / 2); const h = rows ? (H - y - M - (rows - 1) * G) / rows : 0;
      rest.forEach((it, i) => { const solo = rest.length % 2 === 1 && i === rest.length - 1; const w = solo ? W - 2 * M : (W - 2 * M - G) / 2;
        vis.push([it, M + (solo ? 0 : (i % 2) * (w + G)), y + Math.floor(i / 2) * (h + G), w, Math.max(120, h)]); });
      const visuals = vis.map(([it, x, yy, w, hh], i) => {
        const vf = folder + '_v' + i; const q = it.q;
        q.measures.forEach(m => { if (!m.table) m.table = mTable(m.name) || (m.computed ? exprTable(m.expr) : '') || '_Measures'; });
        meta[vf] = { file: q.file, line: q.line > 1 ? q.line : null, approx: true, used: it.file, guessed: !it.type };
        if (q.measures.some(m => m.computed)) hints.push({ code: 'calc', text: t('ray.h.calc', { f: q.file, m: q.measures.filter(m => m.computed).map(m => m.label).join(', ') }) });
        if (it.calc && it.file) hints.push({ code: 'calcTs', text: t('ray.h.calcTs', { f: it.file }) });
        return { folder: vf, visual: { name: vf, position: { x: Math.round(x), y: Math.round(yy), z: i, width: Math.round(w), height: Math.round(hh) }, visual: foreignVisual(it.vt, q) } };
      });
      pages.push({ folder, page: { displayName: name, width: W, height: H }, visuals });
    });
    hints.unshift({ code: 'approx', text: t('ray.h.approx', { q: queries.length, p: pages.length }) });
    const seen = {}; for (let i = hints.length - 1; i >= 0; i--) { const k = hints[i].code + hints[i].text; if (seen[k]) hints.splice(i, 1); else seen[k] = 1; }
    return { def: { name: '', pagesOrder: pages.map(p => p.folder), pages }, meta, slicers: [], kind: 'foreign' };
  }
  const exprTable = ex => { const m = /'((?:[^']|''){1,200})'\s{0,20}\[|\b([A-Za-z_]\w{0,200})\s{0,20}\[/.exec(String(ex || '').slice(0, 2000)); return m ? (m[1] || m[2]).replace(/''/g, "'") : ''; };
  function typeOf(it) {
    const q = it.q, g = q.groups, m = q.measures;
    if (it.type) { if ((it.type === 'card') && m.length > 1) return 'multiRowCard'; if (it.type !== 'tableEx' && it.type !== 'card' && !g.length) return m.length > 1 ? 'multiRowCard' : 'card'; return it.type; }
    if (!g.length) return m.length > 1 ? 'multiRowCard' : 'card';
    if (g.length > 2 || m.length > 3) return 'tableEx';
    if (g.length === 2) return isTime(g[0]) || isTime(g[1]) ? 'lineChart' : 'tableEx';
    return isTime(g[0]) ? 'clusteredColumnChart' : 'clusteredBarChart';
  }
  function foreignVisual(vt, q) {
    const g = q.groups.map(f => Object.assign({ kind: 'column' }, f)), m = q.measures.map(f => ({ table: f.table, name: f.name, kind: 'measure' }));
    const timeFirst = g.slice().sort((a, b) => isTime(b) - isTime(a));
    const qs = {};
    if (vt === 'tableEx') qs.Values = proj(g.concat(m));
    else if (vt === 'card') qs.Values = proj(m.slice(0, 1));
    else if (vt === 'multiRowCard') qs.Values = proj(m);
    else if (vt === 'pieChart' || vt === 'treemap') { qs[vt === 'treemap' ? 'Group' : 'Category'] = proj(g.slice(0, 1)); qs[vt === 'treemap' ? 'Values' : 'Y'] = proj(m.slice(0, 1)); }
    else { qs.Category = proj(timeFirst.slice(0, 1)); if (timeFirst.length > 1) qs.Series = proj(timeFirst.slice(1, 2)); qs.Y = proj(m); }
    return { visualType: vt, query: { queryState: qs }, objects: {}, visualContainerObjects: titleObj(q.name) };
  }

  // ------------------------------------------------------------------ öffentlich
  /** Dateien einer Rayfin-App → { kind: 'dwg'|'foreign', res (MK_PBIR.fromDefinition), meta, slicers, hints, name } */
  function fromFiles(input, opts) {
    opts = opts || {}; const files = input.files || {}; const hints = [];
    const PB = opts.pbir || root.MK_PBIR; if (!PB) throw new Error('MK_PBIR fehlt');
    const d = dwgDef(files, hints) || foreignDef(files, hints, opts.model);
    if (!d) throw Object.assign(new Error(t('ray.none')), { code: 'RAY_NONE' });
    if (input.truncated) hints.push({ code: 'many', text: t('ray.h.many', { n: MAX_FILES }) });
    // Name: bei dwg-Apps der App-Name der Spec, sonst die id aus rayfin.yml bzw. der Ordner
    const name = (d.kind === 'dwg' && d.def.name) || input.name || d.def.name;
    d.def.name = name;
    const res = PB.fromDefinition(d.def);
    return { kind: d.kind, res, meta: d.meta, slicers: d.slicers, hints, name };
  }
  /** Ergebnis in den Kitchen-Stand: Seiten über MK_PBIR.applyTo, dann Herkunft rayfin statt pbir, Notizen, Slicer */
  function applyTo(MK, r) {
    const PB = root.MK_PBIR; if (!PB.applyTo(MK, r.res)) return false;
    const S = MK.state; const leaves = (n, o) => { o = o || []; if (!n) return o; if (n.type === 'leaf') o.push(n); else (n.children || []).forEach(c => leaves(c.node, o)); return o; };
    S.pages.forEach(p => {
      if (p.pbir) { const m = r.meta[p.pbir.page] || {}; p.rayfin = { kind: r.kind, file: m.file || null, page: m.page || p.name }; delete p.pbir; }
      leaves(p.layout).forEach(l => { const v = l.visual; if (!v || !v.pbir) return; const m = r.meta[v.pbir.visual] || {};
        v.rayfin = { kind: r.kind, file: m.file || null, line: m.line || null, tile: m.tile || null, approx: !!m.approx };
        if (m.approx) v.notes = [v.notes || '', t('ray.note', { f: m.file + (m.line ? ':' + m.line : '') + (m.used && m.used !== m.file ? ' · ' + m.used : '') })].filter(Boolean).join('\n');
        delete v.pbir; });
    });
    if (r.slicers && r.slicers.length) {
      S.chrome.filter = Object.assign({}, S.chrome.filter, { on: true, fields: r.slicers.map(s => ({ table: s.table, name: s.name, kind: 'column', isNew: false, type: s.type })) });
    }
    S.source = Object.assign({}, S.source || {}, { rayfin: { name: r.name, kind: r.kind } });
    // Ziel Fabric App (dwg baut daraus wieder eine App); den Rahmen setzt erst der Standards-Dialog
    if (root.MK_APPMODE && root.MK_APPMODE.applyTarget) root.MK_APPMODE.applyTarget('app'); else S.target = 'app';
    return true;
  }
  /** Ordner lesen und einlesen. Liefert { name, kind, pages, hints, tables, model }.
   *  Erst alles lesen (App, Modell), dann den Stand ersetzen: scheitert das Lesen, bleibt der Entwurf, wie er ist (Review B19).
   *  Das Modell wird nur gelesen (parse) und nach dem Zurücksetzen gesetzt, so prüft das Tool die Felder gegen die App-Seiten statt
   *  gegen die Beispielseite (keine falsche Meldung „Felder fehlen“). Ohne Modell im Ordner wird auch das vorige geleert (W5). */
  async function importDir(dir, o) {
    o = o || {}; const MK = root.MK; const STD = root.MK_STD;
    const input = await collect(dir);
    const tm = STD && STD.tmdlOf ? await STD.tmdlOf(dir) : { files: [] };
    const mdl = tm.files.some(f => !/^(model|database)\.tmdl$/i.test(f.name)) && MK.ingestTmdlFiles ? (await MK.ingestTmdlFiles(tm.files, { source: tm.name, parse: true })) || null : null;
    const r = fromFiles(input, { model: mdl || null });
    if (!mdl) r.hints.push({ code: 'noModel', text: t('ray.h.noModel') });
    MK.reset(mdl ? undefined : { clearModel: true });
    if (mdl) MK.state.model = mdl;
    applyTo(MK, r);
    const S = MK.state; S.name = r.name || dir.name; if (S.dflt) delete S.dflt.name; MK.commit();
    if (MK.markClean) MK.markClean();
    if (o.open !== false && STD) STD.open({ report: S.name, hints: r.hints, rayfin: r.kind, noModel: !mdl });
    return { name: S.name, kind: r.kind, pages: S.pages.length, hints: r.hints, tables: mdl ? (mdl.tables || []).length : 0, model: !!mdl };
  }

  Object.assign(I18N.de, {
    'ray.noSrc': 'In diesem Ordner liegt keine Fabric App mit Seiten (packages/frontend/src fehlt).',
    'ray.none': 'In der App wurden keine Seiten gefunden, die sich einlesen lassen (keine Seiten von dwg, keine DAX-Abfragen).',
    'ray.h.noModel': 'Kein Datenmodell im Ordner gefunden. Die Felder bleiben, wie sie in der App stehen, und werden nicht gegen ein Modell geprüft.',
    'ray.page': 'App', 'ray.unused': 'Nicht genutzte Abfragen',
    'ray.note': 'Genähert aus {f}',
    'ray.h.dwg': 'Von dwg gebaute App: Seiten, Lage und Bindungen direkt gelesen. Exakt mit Formatbereich in der Claude-App (dwg mockup export --app).',
    'ray.h.approx': 'Fremde Rayfin-App: {p} Seite(n) aus {q} DAX-Abfrage(n) genähert. Kachelart aus den Chart-Komponenten bzw. der Form der Abfrage; bitte prüfen.',
    'ray.h.apps': 'Mehrere dwg-Apps ({a}), gelesen wird die erste.',
    'ray.h.parse': '{f} ließ sich nicht lesen.',
    'ray.h.query': '{f}: Abfrage ohne SUMMARIZECOLUMNS, ROW oder SELECTCOLUMNS, nicht übernommen.',
    'ray.h.calc': '{f}: „{m}“ rechnet in der Abfrage statt über ein Measure (neue Kennzahl, im Modell anlegen).',
    'ray.h.calcTs': '{f} rechnet mit den Werten selbst weiter (fabscan: besser ein Measure im Modell).',
    'ray.h.many': 'Mehr als {n} Quelldateien, der Rest nicht gelesen.',
  });
  Object.assign(I18N.en, {
    'ray.noSrc': 'This folder holds no Fabric app with pages (packages/frontend/src is missing).',
    'ray.none': 'No pages found in the app that can be read (no dwg pages, no DAX queries).',
    'ray.h.noModel': 'No data model found in the folder. The fields stay as they are in the app and are not checked against a model.',
    'ray.page': 'App', 'ray.unused': 'Unused queries',
    'ray.note': 'Approximated from {f}',
    'ray.h.dwg': 'App built by dwg: pages, layout and bindings read directly. Exact with the format pane in the Claude app (dwg mockup export --app).',
    'ray.h.approx': 'Third-party Rayfin app: {p} page(s) approximated from {q} DAX quer(ies). Tile type from the chart components or the shape of the query; please check.',
    'ray.h.apps': 'Several dwg apps ({a}), reading the first.',
    'ray.h.parse': 'Could not read {f}.',
    'ray.h.query': '{f}: query without SUMMARIZECOLUMNS, ROW or SELECTCOLUMNS, not used.',
    'ray.h.calc': '{f}: “{m}” is calculated in the query instead of a measure (new measure, add it to the model).',
    'ray.h.calcTs': '{f} keeps calculating with the values itself (fabscan: better a measure in the model).',
    'ray.h.many': 'More than {n} source files, the rest was not read.',
  });

  const api = { isRayfin, collect, fromFiles, applyTo, importDir, parseQuery, queriesOf, chartsOf, I18N };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.MK_RAYFIN = api;
})(typeof window !== 'undefined' ? window : globalThis);
