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
  // Grenzen beim Lesen: Dateien, Bytes je Datei und gesamt, besuchte Ordnereinträge (ein Ordner voller Bilder hängt nicht), Seiten
  const MAX_FILES = 1500, MAX_BYTES = 1.5e6, MAX_TOTAL = 24e6, MAX_ENTRIES = 40000, MAX_PAGES = 200;

  // ------------------------------------------------------------------ Dateien (Ordner-Handle wie showDirectoryPicker)
  async function childDir(h, n) { try { return await h.getDirectoryHandle(n); } catch (e) { return null; } }
  async function readText(h, n) { try { const f = await (await h.getFileHandle(n)).getFile(); return f.size > MAX_BYTES ? null : await f.text(); } catch (e) { return null; } }
  async function isRayfin(dir) {
    if (!dir || dir.kind !== 'directory') return false;
    const r = await childDir(dir, 'rayfin'); if (r && await readText(r, 'rayfin.yml') != null) return true;
    const p = await childDir(dir, 'packages'); const f = p && await childDir(p, 'frontend'); return !!(f && await childDir(f, 'src'));
  }
  async function collect(dir) {
    const files = {}; let n = 0, bytes = 0, entries = 0, full = '';
    const r = await childDir(dir, 'rayfin'); const yml = r ? await readText(r, 'rayfin.yml') : null;
    const p = await childDir(dir, 'packages'); const f = p && await childDir(p, 'frontend'); const src = f && await childDir(f, 'src');
    if (!src) throw Object.assign(new Error(t('ray.noSrc')), { code: 'RAY_NO_SRC' });
    const walk = async (h, pre, depth) => {
      if (depth > 12 || full) return;
      for await (const [name, e] of h.entries()) {
        if (n >= MAX_FILES) { full = 'files'; return; }
        if (++entries > MAX_ENTRIES) { full = 'entries'; return; }
        if (e.kind === 'directory') { if (!SKIP_DIR.test(name)) await walk(e, pre + name + '/', depth + 1); if (full) return; continue; }
        if (!SRC_EXT.test(name) || /\.d\.ts$/i.test(name)) continue;
        const txt = await readText(h, name); if (txt == null) continue;
        if (bytes + txt.length > MAX_TOTAL) { full = 'bytes'; return; }
        files[FRONT + pre + name] = txt; n++; bytes += txt.length;
      }
    };
    await walk(src, '', 0);
    return { name: appNameOf(yml) || dir.name, yml: yml || '', files, truncated: !!full, limit: full, read: n, bytes };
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
  const MEASURE_ROLES = Object.assign(Object.create(null), { actual: 1, previousYear: 1, plan: 1, forecast: 1, benchmark: 1, prevForecast: 1, lineMeasure: 1, xValue: 1, xPrevious: 1, bubbleSize: 1, bubbleSizePrevious: 1, bubbleShare: 1, ac: 1, py: 1, pl: 1, fc: 1, plFy: 1, fcFy: 1, values: 1, trend: 0 });
  function dwgDef(files, hints) {
    const apps = Object.keys(files).filter(p => p.startsWith(FRONT + 'dwg/apps/') && /\.ts$/.test(p)).sort();
    if (!apps.length) return null;
    if (apps.length > 1) hints.push({ code: 'apps', text: t('ray.h.apps', { a: apps.map(a => a.split('/').pop().replace(/\.ts$/, '')).join(', ') }) });
    const appText = String(files[apps[0]] || '');
    // Pfad höchstens 300 Zeichen, ohne Zeilenumbruch: sonst läuft jeder Treffer ohne schließendes Anführungszeichen bis zum Dateiende
    const mods = Object.create(null); const IMP = /import\s*\{\s*page\s+as\s+(\w+)\s*\}\s*from\s*['"]\.\.\/pages\/([^'"\n]{1,300})['"]/g; let x;
    while ((x = IMP.exec(appText))) mods[x[1]] = x[2];
    let body = literalOf(appText, 'app'); if (!body) return null;
    // "pages": [p0, p1] steht am Ende des Literals (JSON.stringify mit Bezeichnern statt Objekten): ab dem letzten "pages" lesen
    const order = []; const at = body.lastIndexOf('"pages"');
    if (at >= 0) { const m = /^"pages"\s*:\s*\[([^\]]*)\]\s*(?=\}\s*$)/.exec(body.slice(at)); if (m) { m[1].split(',').map(s => s.trim()).filter(Boolean).forEach(id => order.push(id)); body = body.slice(0, at) + '"pages": []' + body.slice(at + m[0].length); } }
    let app; try { app = JSON.parse(body); } catch (e) { hints.push({ code: 'parse', text: t('ray.h.parse', { f: apps[0] }) }); return null; }
    if (!app || typeof app !== 'object') return null;
    const pages = []; const meta = Object.create(null);
    order.slice(0, MAX_PAGES).forEach((id, pi) => {
      const file = FRONT + 'dwg/pages/' + mods[id] + '.ts'; const pb = literalOf(files[file], 'page');
      let p = null; try { p = pb && JSON.parse(pb); } catch (e) { p = null; }
      if (!p || typeof p !== 'object') { hints.push({ code: 'parse', text: t('ray.h.parse', { f: file }) }); return; }
      const folder = 'p' + pi;
      const visuals = (Array.isArray(p.tiles) ? p.tiles : []).slice(0, 500).map((tile, i) => {
        tile = tile && typeof tile === 'object' ? tile : {};
        const vf = folder + '_' + (tile.id || i); const r = Array.isArray(tile.rect) ? tile.rect : [0, 0, 100, 100];
        meta[vf] = { file, tile: tile.id || null, approx: false };
        return { folder: vf, visual: { name: vf, position: { x: r[0], y: r[1], z: i, width: r[2], height: r[3] }, visual: dwgVisual(tile) } };
      });
      // Rahmen der App (Kopf, Filterleiste, Fuß) wie die dwg-Shell: als chrome_*-Visuals, so liest MK_PBIR sie als Kitchen-Zonen und
      // rechnet Rand und Abstand gegen denselben Inhaltsbereich wie die App (Review E5: vorher Rahmen aus, Filter rechts)
      frameVisuals(p, app, folder).forEach(v => visuals.push(v));
      meta[folder] = { file, page: p.id || p.name };
      pages.push({ folder, page: { displayName: p.name, width: p.width || 1920, height: p.height || 1080 }, visuals });
    });
    if (order.length > MAX_PAGES) hints.push({ code: 'manyP', text: t('ray.h.manyP', { n: MAX_PAGES }) });
    hints.unshift({ code: 'dwg', text: t('ray.h.dwg') });
    const slicers = (Array.isArray(app.slicers) ? app.slicers : []).map(s => {
      s = s && typeof s === 'object' ? s : {}; const f = Object.assign(refOf(s.column) || {}, { type: s.type || 'dropdown' });
      if (Array.isArray(s.default) && s.default.length) f.default = s.default.map(String).join(', ');
      if (typeof s.label === 'string' && s.label && s.label !== f.name) f.label = s.label;
      return f;
    }).filter(s => s.name);
    return { def: { name: app.name || '', pagesOrder: pages.map(p => p.folder), pages }, meta, slicers, kind: 'dwg', patch: res => dwgChrome(res, app) };
  }
  // Zonen einer dwg-Seite (px): aus page.zones (dwg app page), sonst aus app.chrome (Kitchen-Einheiten, Basis 1280)
  function zonesOf(p, app) {
    const W = +p.width || 1920, H = +p.height || 1080; const ok = r => r && [r.x, r.y, r.w, r.h].every(v => typeof v === 'number' && isFinite(v)) && r.w > 0 && r.h > 0 && r.x >= 0 && r.y >= 0 && r.x + r.w <= W + 2 && r.y + r.h <= H + 2;
    const z = p.zones && typeof p.zones === 'object' ? p.zones : null;
    if (z) { const out = {}; ['header', 'chips', 'nav', 'filter', 'footer'].forEach(k => { if (ok(z[k])) out[k] = z[k]; }); return out; }
    const c = app.chrome && typeof app.chrome === 'object' ? app.chrome : {}; const k = Math.max(0.6, Math.min(3.2, W / 1280)); const out = {};
    const on = (o, key) => o && o.on && typeof o[key] === 'number' && o[key] > 0 ? Math.round(o[key] * k) : 0;
    const hh = on(c.header, 'h'), fh = on(c.footer, 'h'), nw = on(c.nav, 'w'); const f = c.filter || {};
    if (hh) out.header = { x: 0, y: 0, w: W, h: hh };
    if (fh) out.footer = { x: 0, y: H - fh, w: W, h: fh };
    if (nw) out.nav = { x: 0, y: hh, w: nw, h: H - hh - fh };
    const fw = on(f, 'w'); const side = f.side || 'left';
    if (fw && side === 'left') out.filter = { x: nw, y: hh, w: fw, h: H - hh - fh };
    else if (fw && side === 'right') out.filter = { x: W - fw, y: hh, w: fw, h: H - hh - fh };
    return out;
  }
  function frameVisuals(p, app, folder) {
    const z = zonesOf(p, app); const out = [];
    const add = (name, type, r) => { if (!r) return; out.push({ folder: folder + '_' + name, visual: { name, position: { x: r.x, y: r.y, z: -1, width: r.w, height: r.h }, visual: { visualType: type, objects: {} } } }); };
    // Chip-Zeile der gespeicherten Filter gehört im Kitchen zum Kopfband
    let head = z.header || null; if (z.chips) head = head ? { x: head.x, y: head.y, w: head.w, h: Math.max(head.y + head.h, z.chips.y + z.chips.h) - head.y } : z.chips;
    add('chrome_header_bg', 'shape', head); add('chrome_nav_bg', 'shape', z.nav); add('chrome_filter_bg', 'shape', z.filter); add('chrome_footer_text', 'textbox', z.footer);
    return out;
  }
  // Kopf und Navigation wie dwg mockup export: Titel = App-Name, Navigation oben (Menü), unten (Tabs) bzw. im Burger (Handy)
  function dwgChrome(res, app) {
    const c = res && res.chrome; if (!c || !c.header) return;
    const phone = app.resolution === 'phone'; const nav = app.navigation || (phone ? 'tabs' : 'menu');
    if (c.header.on) Object.assign(c.header, { title: String(app.name || ''), sub: '', logoPos: 'none', navAuto: true });
    c.navPos = nav === 'tabs' ? 'tabs' : phone ? 'burger' : c.header.on ? 'header' : 'off';
    c.header.navOn = c.navPos === 'header';
    if (c.footer && c.footer.on && typeof app.footer === 'string') c.footer.text = app.footer;
  }
  function dwgVisual(tile) {
    const b = tile.bindings && typeof tile.bindings === 'object' ? tile.bindings : {}; const vco = titleObj(typeof tile.title === 'string' ? tile.title : '');
    const buckets = Object.create(null); const add = (bucket, role, refs) => { [].concat(refs || []).slice(0, 50).forEach(x => { const f = refOf(x); if (!f || !f.table) return; f.kind = MEASURE_ROLES[role] ? 'measure' : 'column'; (buckets[bucket] = buckets[bucket] || []).push(f); }); };
    let visualType, objects = {};
    if (tile.visual === 'chartkitchen') { visualType = 'chartKitchenByDatenWG'; Object.keys(b).forEach(k => add(k, k, b[k])); objects.chart = [{ properties: { orientation: lit(((tile.objects || {}).chart || {}).orientation || 'columns') } }]; }
    else if (tile.visual === 'pnl') { visualType = 'pnlByDatenWG'; Object.keys(b).forEach(k => add(k, k, b[k])); }
    else if (tile.visual === 'table') { visualType = 'tableEx'; add('Values', 'rows', b.rows); add('Values', 'values', b.values); }
    else if (tile.visual === 'image') visualType = 'image';
    else { visualType = 'textbox'; const txt = tile.text || tile.title || ''; objects.general = [{ properties: { paragraphs: [{ textRuns: [{ value: txt }] }] } }]; }
    const qs = Object.create(null); Object.keys(buckets).forEach(k => { qs[k] = proj(buckets[k]); });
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
  // Abfragen einer Datei: .dax ganz, sonst Zeichenketten mit EVALUATE (Template-Literal, '…', "…"). ident bzw. prop: Konstante bzw.
  // Eigenschaft, unter der die Abfrage steht; pos: Stelle im Code (beides für die Zuordnung zum Chart, Review E5). max: höchstens so
  // viele Abfragen, der Rest zählt in out.over (Robustheit: eine Datei mit tausenden Abfragen hängt nicht)
  function queriesOf(path, text, max) {
    max = max == null ? Infinity : max; const out = []; out.over = 0;
    if (/\.dax$/i.test(path)) { if (max < 1) { out.over = 1; return out; } out.push({ id: path, file: path, name: pretty(path.split('/').pop()), text, line: 1, pos: 0, ident: null, prop: null, named: true }); return out; }
    text = String(text || ''); const rx = new RegExp(TOKEN_RX.source, 'g'); const ids = Object.create(null);
    let x, lineAt = 0, line = 1;
    while ((x = rx.exec(text))) {
      if (!x[0]) { rx.lastIndex++; continue; }
      const q = x[2] ? x[1] : x[4] ? x[3] : x[6] ? x[5] : null;
      if (q == null || !/\bEVALUATE\b/.test(q)) continue;
      if (out.length >= max) { out.over++; continue; }
      for (; lineAt < x.index; lineAt++) if (text.charCodeAt(lineAt) === 10) line++;
      const before = text.slice(Math.max(0, x.index - 120), x.index); const nm = /(?:const|let|var)\s+(\w+)\s*=\s*$|(\w+)\s*:\s*$/.exec(before.replace(/\s+$/, ' ').trimEnd() + ' ');
      const name = nm ? (nm[1] || nm[2]) : pretty(path.split('/').pop()) + ' ' + (out.length + 1);
      // eindeutige ID auch bei zwei Abfragen in einer Zeile (vorher fiel die zweite weg)
      let id = path + '#' + line; if (ids[id]) id += '.' + ids[id]++; else ids[id] = 1;
      out.push({ id, file: path, name: pretty(name), text: q, line, pos: x.index, ident: nm ? nm[1] || null : null, prop: nm ? nm[2] || null : null, named: !!nm });
    }
    return out;
  }
  // Chart-Komponenten (Recharts, Nivo, eigene) → PBIR-Typ der Näherung
  const TAGS = [
    [/^(Bar|Column)Chart$|^ResponsiveBar$|^VictoryBar$/, 'col'], [/^LineChart$|^ResponsiveLine$|^VictoryLine$/, 'lineChart'], [/^AreaChart$/, 'areaChart'],
    [/^(Pie|Donut)Chart$|^ResponsivePie$/, 'pieChart'], [/^Treemap$|^ResponsiveTreeMap$/, 'treemap'], [/^ComposedChart$/, 'lineClusteredColumnComboChart'],
    [/^(Table|DataTable|DataGrid|AgGridReact|Grid)$/, 'tableEx'], [/^(Kpi\w*|Card|Metric\w*|Stat\w*|Kennzahl\w*)$/, 'card']];
  // JSX-Tags mit großem Anfangsbuchstaben. Attribute enden am nächsten < oder > (höchstens 2000 Zeichen, Review B17); „=>“ in
  // Attributen (onClick={() => …}) beendet das Tag nicht. a0/a1: Bereich der Attribute
  function tagsOf(text) {
    const out = []; const rx = /<([A-Z][\w.]{0,200})\b((?:=>|[^<>]){0,2000})>/g; let x; text = String(text || '');
    while ((x = rx.exec(text)) && out.length < 5000) out.push({ full: x[1], head: x[1].split('.')[0], tag: x[1].split('.').pop(), attrs: x[2], pos: x.index, a0: x.index + 1 + x[1].length, a1: x.index + x[0].length - 1 });
    return out;
  }
  function chartOfTag(tg) {
    const hit = TAGS.find(([r]) => r.test(tg.tag)); if (!hit) return null;
    let type = hit[1]; if (type === 'col') type = /layout\s*=\s*["{']*vertical/.test(tg.attrs) ? 'clusteredBarChart' : 'clusteredColumnChart';
    return Object.assign({ type }, tg);
  }
  function chartsOf(text) { return tagsOf(text).map(chartOfTag).filter(Boolean); }
  const ARITH = /\+=|-=|\*=|\/=|\.reduce\s{0,40}\(|\bsum[A-Z]?\w{0,60}\s{0,40}\(|d3\.sum\s{0,40}\(|[\w\)\]]\s{0,40}[/*]\s{0,40}[\w\(\[]/;
  // Code ohne Zeichenketten und Kommentare (Pfade in Importen, Text in JSX-Attributen zählen nicht als Rechnen); linear wie queriesOf
  const codeOnly = s => String(s || '').replace(TOKEN_RX, '""');
  const PAGE_RX = /(^|\/)(pages|routes|views|screens)\//i;
  const isPageFile = p => PAGE_RX.test(p) && /\.(tsx|jsx)$/i.test(p);
  // Importliste höchstens 600 Zeichen: vorher [\w*{}\s,]+\s+ quadratisch bei langen Leerzeichenfolgen (Review B17)
  const IMPORT_RX = /import\s{1,20}(?:[\w*{}\s,]{1,600}?\sfrom\s{1,20})?['"]([^'"\n]{1,300})['"]/g;
  function resolve(from, spec) {
    if (!/^\./.test(spec)) return null;
    const parts = from.split('/').slice(0, -1); spec.split('?')[0].split('/').forEach(s => { if (s === '..') parts.pop(); else if (s !== '.') parts.push(s); });
    return parts.join('/');
  }
  // Importe einer Datei: aufgelöste Quelle (.dax oder eigene Datei), Default-Name, benannte Namen [exportiert, lokal], Namensraum
  function importsOf(p, text, findFile) {
    const out = []; const rx = new RegExp(IMPORT_RX.source, 'g'); let x; text = String(text || '');
    while ((x = rx.exec(text)) && out.length < 2000) {
      const r = resolve(p, x[1]); if (!r) continue;
      const cl = /^import\s+([\s\S]*?)\s+from\s/.exec(x[0]); const clause = cl ? cl[1].trim() : '';
      const im = { pos: x.index, def: null, named: [], ns: null, dax: null, file: null };
      const d = /^([A-Za-z_$][\w$]*)\s*(?:,|$)/.exec(clause); if (d && d[1] !== 'type') im.def = d[1];
      const b = /\{([^}]*)\}/.exec(clause); if (b) b[1].split(',').forEach(s => { const m = /^\s*(?:type\s+)?([A-Za-z_$][\w$]*)(?:\s+as\s+([A-Za-z_$][\w$]*))?\s*$/.exec(s); if (m) im.named.push([m[1], m[2] || m[1]]); });
      const ns = /\*\s*as\s+([A-Za-z_$][\w$]*)/.exec(clause); if (ns) im.ns = ns[1];
      if (/\.dax$/i.test(r)) im.dax = r; else im.file = findFile(r) || null;
      out.push(im);
    }
    return out;
  }
  // Query-Keys: kurze Zeichenketten im Code (useDax('umsatz-monat'), queryKey: ['umsatzMonat']) → [Schlüssel, Stelle]
  const keyOf = s => String(s || '').toLowerCase().replace(/[^a-z0-9äöüß]/g, '');
  function keysIn(text) {
    const out = []; const rx = new RegExp(TOKEN_RX.source, 'g'); let x; text = String(text || '');
    while ((x = rx.exec(text)) && out.length < 5000) {
      if (!x[0]) { rx.lastIndex++; continue; }
      const s = x[2] ? x[1] : x[4] ? x[3] : x[6] ? x[5] : null;
      if (s != null && s.length >= 3 && s.length <= 80) out.push([keyOf(s), x.index]);
    }
    return out;
  }

  // ------------------------------------------------------------------ Bezeichner: welche Abfrage speist welches Chart (Review E5)
  // Der Weg einer Abfrage durch den Code: Import oder Konstante, Hook, Eigenschaft, Query-Key, bis in die Attribute des Charts.
  // Grundlage ist der Code ohne Zeichenketten und Kommentare (gleiche Länge, die Stellen bleiben), die Klammerpaare und die
  // Deklarationen mit ihrem Gültigkeitsbereich. Alles läuft linear und mit festen Obergrenzen: eine lange oder bösartige Datei fällt auf
  // die Reihenfolge zurück (mit Warnung), sie hängt nie.
  const SCAN_MAX = 3e6, DECL_MAX = 6000, RHS_MAX = 20000;
  const ID_AT = /[A-Za-z_$][\w$]*/y;
  const STMT_AT = /(?:const|let|var|return|export|if|for|while|switch|throw)(?![\w$])/y;
  const isIdChar = c => (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95 || c === 36;
  const isWs = c => c === 32 || c === 9 || c === 10 || c === 13;
  const CONT = '.?:+-*/%&|^=<>,!~';
  function lower(a, v) { let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] < v) lo = m + 1; else hi = m; } return lo; }
  function scanJs(text) {
    const code = String(text || '').replace(TOKEN_RX, s => s.replace(/[^\n]/g, ' '));
    const n = code.length; let x;
    const kws = [], kind = []; const KW = /\b(const|let|var|function)\b/g;
    while ((x = KW.exec(code)) && kws.length < DECL_MAX) { if (x.index && code.charCodeAt(x.index - 1) === 46) continue; kws.push(x.index); kind.push(x[1]); }
    // Klammerpaare und je Schlüsselwort die innerste offene Klammer (Gültigkeitsbereich)
    const pair = new Int32Array(n).fill(-1); const st = []; const open = new Int32Array(kws.length); let ki = 0;
    for (let i = 0; i < n; i++) {
      while (ki < kws.length && kws[ki] === i) open[ki++] = st.length ? st[st.length - 1] : -1;
      const c = code.charCodeAt(i);
      if (c === 40 || c === 91 || c === 123) st.push(i);
      else if ((c === 41 || c === 93 || c === 125) && st.length) { const o = st.pop(); pair[o] = i; pair[i] = o; }
    }
    // Bezeichner, Eigenschaften (nach einem Punkt, nicht nach „...“) getrennt
    const ids = [], idPos = [], props = [], propPos = []; const IDS = /[A-Za-z_$][\w$]*/g;
    while ((x = IDS.exec(code))) {
      const i = x.index; if (i && isIdChar(code.charCodeAt(i - 1))) continue;
      if (i && code.charCodeAt(i - 1) === 46 && code.charCodeAt(i - 2) !== 46) { props.push(x[0]); propPos.push(i); } else { ids.push(x[0]); idPos.push(i); }
    }
    const ws = i => { while (i < n && isWs(code.charCodeAt(i))) i++; return i; };
    // rechte Seite ab a: bis ; , oder eine schließende Klammer auf derselben Ebene, ein neues Statement oder einen Zeilenumbruch,
    // nach dem es nicht weitergeht (ASI). Klammern werden übersprungen, so zählt jedes Zeichen nur für eine Deklaration.
    const rhsEnd = a => {
      let j = a, last = -1; const lim = Math.min(n, a + RHS_MAX);
      while (j < lim) {
        const c = code.charCodeAt(j);
        if (c === 40 || c === 91 || c === 123) { const p = pair[j]; if (p < 0) return j; last = p; j = p + 1; continue; }
        if (c === 41 || c === 93 || c === 125 || c === 59 || c === 44) return j;
        if (isWs(c)) {
          if (c === 10) { const q = ws(j + 1); if (q >= lim) return j; const prev = last < 0 ? '=' : code[last]; if (CONT.indexOf(prev) < 0 && CONT.indexOf(code[q]) < 0) return j; j = q; continue; }
          j++; continue;
        }
        if (!isIdChar(code.charCodeAt(j - 1))) { STMT_AT.lastIndex = j; if (STMT_AT.test(code)) return j; }
        last = j; j++;
      }
      return j;
    };
    const patternNames = (a, b) => {
      const s = code.slice(a, b), out = []; const rx = /[A-Za-z_$][\w$]*/g; let m;
      while ((m = rx.exec(s))) { const i = m.index; if (i && (isIdChar(s.charCodeAt(i - 1)) || (s[i - 1] === '.' && s[i - 2] !== '.'))) continue; let q = i + m[0].length; while (q < s.length && isWs(s.charCodeAt(q))) q++; if (s[q] !== ':') out.push(m[0]); }
      return out;
    };
    const decls = [];
    kws.forEach((k0, j) => {
      const s0 = open[j], s1 = s0 < 0 ? n + 1 : (pair[s0] < 0 ? n + 1 : pair[s0]); const top = s0 < 0;
      let k = ws(k0 + kind[j].length);
      if (kind[j] === 'function') {
        if (code[k] === '*') k = ws(k + 1);
        ID_AT.lastIndex = k; const m = ID_AT.exec(code); if (!m) return;
        k = ws(k + m[0].length); if (code[k] !== '(' || pair[k] < 0) return;
        let b = pair[k] + 1; const lim = Math.min(n, b + 300); while (b < lim && code[b] !== '{') b++;
        if (code[b] !== '{' || pair[b] < 0) return;
        decls.push({ names: [m[0]], a: b, b: pair[b], s0, s1, top, fn: true });
        return;
      }
      for (let guard = 0; guard < 64; guard++) {
        let names; const c = code[k];
        if (c === '{' || c === '[') { const e = pair[k]; if (e < 0 || e - k > 2000) return; names = patternNames(k + 1, e); k = e + 1; }
        else { ID_AT.lastIndex = k; const m = ID_AT.exec(code); if (!m) return; names = [m[0]]; k += m[0].length; }
        k = ws(k);
        if (code[k] === ':') { let i = k + 1; const lim = Math.min(n, i + 300); while (i < lim && !(code[i] === '=' && code[i + 1] !== '>' && code[i + 1] !== '=')) { const p = pair[i]; i = p > i ? p + 1 : i + 1; } k = i; }
        if (code[k] !== '=' || code[k + 1] === '=' || code[k + 1] === '>') return;
        const a = k + 1, e = rhsEnd(a);
        // Funktion (Pfeil oder function): eine Komponente mit großem Anfangsbuchstaben gibt ihre Abfragen nicht weiter (exportsOf)
        const fnLike = /^\s*(?:async\s*)?(?:function\b|\([^)]{0,300}\)\s*(?::[^=]{0,200})?=>|[A-Za-z_$][\w$]*\s*=>)/.test(code.slice(a, a + 600));
        decls.push({ names, a, b: e, s0, s1, top, fn: fnLike });
        if (code[e] !== ',') return;
        k = ws(e + 1);
      }
    });
    return { code, n, ids, idPos, props, propPos, decls };
  }
  // Namen einer Datei → Abfragen. uses: [{ q, ident, props, at }] (ident: Name im ganzen Modul, props: Eigenschaftsnamen,
  // at: Stelle der Abfrage bzw. des Query-Keys im Code). Liefert hitsIn(a, b) und atTag(name, pos) als Mengen von Indizes in uses,
  // je Deklaration die Treffer (für Exporte) und je Abfrage die erste Stelle, an der sie genutzt wird (für die Reihenfolge).
  function namesIn(S, uses) {
    const alias = new Map(); const propOf = new Map(); let budget = SCAN_MAX;
    // multi: der Name steht für mehrere Abfragen (Objekt mit Abfragen, Namensraum-Import); er zählt nur vor einer Eigenschaft (Q.monat)
    const add = (name, i, s0, s1, multi) => { let l = alias.get(name); if (!l) alias.set(name, l = []); if (l.length < 64 && !l.some(x => x.i === i && x.s0 === s0)) l.push({ i, s0, s1, multi: !!multi }); };
    uses.forEach((u, i) => { if (u.ident) add(u.ident, i, -1, S.n + 1, (u.props || []).length > 0); (u.props || []).forEach(p => { let s = propOf.get(p); if (!s) propOf.set(p, s = new Set()); s.add(i); }); });
    const ats = uses.map((u, i) => [u.at, i]).filter(x => x[0] != null).sort((a, b) => a[0] - b[0]); const atPos = ats.map(x => x[0]);
    const byName = (name, pos, into, multi) => { const l = alias.get(name); if (l) for (const x of l) if (pos > x.s0 && pos < x.s1 && (multi || !x.multi)) into.add(x.i); };
    // Eigenschaft hinter einem Namen, der für die Abfrage steht: Q.monat, Q?.monat, hooks.useMonat
    const viaProp = (k, into) => {
      const s = propOf.get(S.props[k]); if (!s) return; const pp = S.propPos[k];
      const j = lower(S.idPos, pp) - 1; if (j < 0) return; const end = S.idPos[j] + S.ids[j].length;
      if (end !== pp - 1 && !(end === pp - 2 && S.code[pp - 2] === '?')) return;
      const o = new Set(); byName(S.ids[j], S.idPos[j], o, true); o.forEach(i => { if (s.has(i)) into.add(i); });
    };
    // Stellen von Abfragen und Eigenschaften zuerst (useDax('monat'), Q.monat), sonst die Namen
    const hitsIn = (a, b, skip) => {
      const hp = new Set(), hn = new Set();
      for (let k = lower(atPos, a); k < atPos.length && atPos[k] < b; k++) hp.add(ats[k][1]);
      if (propOf.size) for (let k = lower(S.propPos, a); k < S.propPos.length && S.propPos[k] < b && budget-- > 0; k++) viaProp(k, hp);
      if (hp.size) return hp;
      for (let k = lower(S.idPos, a); k < S.idPos.length && S.idPos[k] < b && budget-- > 0; k++) { if (skip && skip.indexOf(S.ids[k]) >= 0) continue; byName(S.ids[k], S.idPos[k], hn, false); }
      return hn;
    };
    const first = uses.map(u => (u.at != null ? u.at : Infinity)); const declHits = [];
    S.decls.forEach(d => {
      const h = budget > 0 ? hitsIn(d.a, d.b, d.names) : new Set(); declHits.push(h);
      h.forEach(i => { if (d.a < first[i]) first[i] = d.a; });
      if (h.size > 1) { h.forEach(i => d.names.forEach(nm => add(nm, i, d.s0, d.s1, true))); return; }
      if (h.size !== 1) return;
      const i = h.values().next().value; d.names.forEach(nm => add(nm, i, d.s0, d.s1, false));
      // Abfrage ohne eigenen Namen in einem Hook: der Hook gibt den Namen (useUmsatzMonat → „Umsatz Monat“)
      const u = uses[i]; const hook = d.names.length === 1 && /^use[A-Z]/.test(d.names[0]) ? d.names[0] : null;
      if (hook && u.at != null && u.at >= d.a && u.at < d.b && !u.q.named) u.q.name = pretty(hook.replace(/^use/, ''));
    });
    const atTag = (name, pos) => { const s = new Set(); byName(name, pos, s, false); return s; };
    return { hitsIn, atTag, declHits, first: first.map((v, i) => (v === Infinity ? uses[i].pos || 0 : v)) };
  }
  // Exporte eines Moduls → Abfragen darin: Name der Deklaration auf oberster Ebene (export const/function, export default, export { a as b }).
  // Komponenten (Funktion mit großem Anfangsbuchstaben) bleiben, wo sie sind: ihre Charts stehen in ihrer eigenen Datei
  function exportsOf(S, A) {
    const ex = new Map();
    S.decls.forEach((d, j) => { const h = A.declHits[j]; if (!d.top || !h || !h.size) return; d.names.forEach(nm => { if (d.fn && /^[A-Z]/.test(nm)) return; const s = ex.get(nm) || new Set(); h.forEach(i => s.add(i)); ex.set(nm, s); }); });
    const dm = /\bexport\s+default\s+(?:async\s+)?(?:function\s*\*?\s*)?([A-Za-z_$][\w$]*)/.exec(S.code); if (dm && ex.has(dm[1])) ex.set('default', ex.get(dm[1]));
    const rx = /\bexport\s*\{([^}]{0,400})\}/g; let m;
    while ((m = rx.exec(S.code))) m[1].split(',').forEach(part => { const mm = /^\s*([A-Za-z_$][\w$]*)(?:\s+as\s+([A-Za-z_$][\w$]*))?\s*$/.exec(part); if (mm && ex.has(mm[1])) ex.set(mm[2] || mm[1], ex.get(mm[1])); });
    return ex;
  }
  // Abfragen → Charts einer Datei. Zuerst über Namen (Attribute des Charts, Tag einer eigenen Komponente mit Abfrage darin); was
  // übrig bleibt: ein Chart und eine Abfrage zusammen, sonst die Reihenfolge im Code (how 'order', dafür gibt es eine Warnung)
  function assign(list, charts, A) {
    const res = list.map(() => ({ type: null, how: null, tag: null })); const free = [];
    charts.forEach((c, ci) => {
      const h = A.hitsIn(c.a0, c.a1); A.atTag(c.head, c.pos).forEach(i => h.add(i));
      if (!h.size) { free.push(ci); return; }
      h.forEach(i => { if (!res[i].how) res[i] = { type: c.type, how: 'name', tag: c.tag }; });
    });
    const rest = list.map((u, i) => i).filter(i => !res[i].how).sort((a, b) => A.first[a] - A.first[b] || a - b);
    if (rest.length && free.length) {
      const c0 = charts[free[0]];
      if (rest.length === 1 && free.length === 1) res[rest[0]] = { type: c0.type, how: 'single', tag: c0.tag };
      else if (rest.length === free.length) rest.forEach((i, k) => { const c = charts[free[k]]; res[i] = { type: c.type, how: 'order', tag: c.tag }; });
      else if (new Set(free.map(ci => charts[ci].type)).size === 1) rest.forEach(i => { res[i] = { type: c0.type, how: 'order', tag: c0.tag }; });
    }
    return res;
  }

  const MAX_QUERIES = 600, MAX_TILES_PAGE = 40;
  function foreignDef(files, hints, model) {
    const paths = Object.keys(files).sort(); const code = paths.filter(p => !/\.dax$/i.test(p));
    const queries = []; let over = 0;
    paths.forEach(p => { const l = queriesOf(p, files[p], MAX_QUERIES - queries.length); l.forEach(q => queries.push(q)); over += l.over; });
    if (over) hints.push({ code: 'manyQ', text: t('ray.h.manyQ', { n: MAX_QUERIES, m: over }) });
    const daxById = Object.create(null); queries.forEach(q => { daxById[q.id] = q; Object.assign(q, parseQuery(q.text)); });
    const findFile = base => [base, base + '.ts', base + '.tsx', base + '.js', base + '.jsx', base + '/index.ts', base + '/index.tsx'].find(x => files[x] != null);
    // Importe je Datei; wer importiert wen, und an welcher Stelle (Reihenfolge der Seiten)
    const imps = Object.create(null), importers = Object.create(null), importPos = new Map();
    code.forEach(p => {
      imps[p] = importsOf(p, files[p], findFile);
      imps[p].forEach(im => { if (!im.file) return; const l = importers[im.file] || (importers[im.file] = []); if (l.indexOf(p) < 0) l.push(p); const k = p + '\n' + im.file; if (!importPos.has(k)) importPos.set(k, im.pos); });
    });
    // Wer nutzt welche Abfrage: Import einer .dax-Datei, Abfrage im eigenen Code, Query-Key
    const uses = Object.create(null);
    const addUse = (p, u) => { const l = uses[p] || (uses[p] = []); if (l.some(x => x.q === u.q && x.ident === u.ident && x.at === u.at)) return false; l.push(u); return true; };
    const byFile = Object.create(null); queries.forEach(q => { (byFile[q.file] = byFile[q.file] || []).push(q); });
    code.forEach(p => {
      imps[p].forEach(im => { if (im.dax && daxById[im.dax]) addUse(p, { q: daxById[im.dax], pos: im.pos, ident: im.def, props: [] }); });
      (byFile[p] || []).forEach(q => addUse(p, { q, pos: q.pos, at: q.pos, ident: null, props: q.prop ? [q.prop] : [] }));
    });
    const used0 = new Set(); Object.keys(uses).forEach(p => uses[p].forEach(u => used0.add(u.q)));
    const keyMap = new Map(); queries.forEach(q => { if (/\.dax$/i.test(q.file) && !used0.has(q)) { const k = keyOf(q.file.split('/').pop().replace(/\.dax$/i, '')); if (k.length >= 3 && !keyMap.has(k)) keyMap.set(k, q); } });
    if (keyMap.size) code.forEach(p => keysIn(files[p]).forEach(([k, pos]) => { const q = keyMap.get(k); if (q) addUse(p, { q, pos, at: pos, ident: null, props: [] }); }));
    // Abfragen, die ein Modul exportiert (queries.ts, Hooks): dorthin, wo das Modul sie importiert, unter dem Namen dort (bis 3 Stufen)
    const scans = new Map(); const scanOf = p => { let s = scans.get(p); if (!s) { s = scanJs(files[p]); scans.set(p, s); } return s; };
    const chartCache = new Map(); const chartsIn = p => { let c = chartCache.get(p); if (!c) { c = chartsOf(files[p]); chartCache.set(p, c); } return c; };
    for (let round = 0; round < 3; round++) {
      let added = false;
      Object.keys(uses).forEach(M => {
        if (!importers[M] || isPageFile(M)) return;
        const ex = exportsOf(scanOf(M), namesIn(scanOf(M), uses[M])); if (!ex.size) return;
        importers[M].forEach(P => imps[P].forEach(im => {
          if (im.file !== M) return;
          const take = (e, local, prop) => { const s = ex.get(e); if (!s) return; s.forEach(i => { const u = uses[M][i]; u.out = true; if (addUse(P, { q: u.q, pos: im.pos, ident: local, props: (prop ? [prop] : []).concat(u.props || []) })) added = true; }); };
          im.named.forEach(([e, l]) => take(e, l));
          if (im.def) take('default', im.def);
          if (im.ns) ex.forEach((s, e) => { if (e !== 'default') take(e, im.ns, e); });
        }));
      });
      if (!added) break;
    }
    // weitergegeben: im Modul selbst nur noch, wenn es eine Seite ist oder eigene Charts hat
    Object.keys(uses).forEach(M => { if (isPageFile(M) || chartsIn(M).length) return; const keep = uses[M].filter(u => !u.out); if (keep.length) uses[M] = keep; else delete uses[M]; });
    // Seite einer Datei: sie selbst unter pages/…, sonst die erste Seite, die sie (bis 4 Ebenen) importiert
    const pageOf = (p, depth, seen) => { if (isPageFile(p)) return p; if (depth > 4) return null; seen = seen || {}; if (seen[p]) return null; seen[p] = 1;
      for (const imp of importers[p] || []) { const r = pageOf(imp, depth + 1, seen); if (r) return r; } return null; };
    const hasPages = paths.some(p => PAGE_RX.test(p));
    const byPage = Object.create(null); const order = [];
    const put = (page, item) => { if (!byPage[page]) { byPage[page] = []; order.push(page); } const l = byPage[page]; const j = l.findIndex(x => x.q === item.q); if (j < 0) l.push(item); else if (!l[j].type && item.type) l[j] = item; };
    const usedQ = new Set();
    Object.keys(uses).sort().forEach(p => {
      const list = uses[p]; list.forEach(u => usedQ.add(u.q));
      const S = scanOf(p); const A = namesIn(S, list);
      // Charts der Datei, dazu eigene Komponenten: importiert (deren Charts eine Art) oder in der Datei (deren Charts zählen dann über die Komponente)
      const own = chartsIn(p).map(c => Object.assign({}, c)); const extra = [];
      tagsOf(files[p]).forEach(tg => {
        if (TAGS.some(([r]) => r.test(tg.tag))) return;
        const im = imps[p].find(m => m.file && m.file !== p && (m.def === tg.head || m.named.some(nm => nm[1] === tg.head)));
        let inner = im ? chartsIn(im.file) : null; let d = null;
        if (!im) { d = S.decls.find(x => x.top && x.names.indexOf(tg.head) >= 0); if (d) inner = own.filter(c => c.pos >= d.a && c.pos < d.b); }
        if (!inner || !inner.length || new Set(inner.map(c => c.type)).size !== 1) return;
        extra.push(Object.assign({}, tg, { type: inner[0].type, tag: tg.tag + ' (' + inner[0].tag + ')' }));
        if (d) inner.forEach(c => { c.inner = true; });
      });
      const charts = own.filter(c => !c.inner).concat(extra).sort((a, b) => a.pos - b.pos);
      const pick = assign(list, charts, A);
      const page = (hasPages && pageOf(p, 0)) || '';
      const calc = ARITH.test(codeOnly(files[p]));
      list.forEach((u, i) => put(page, { q: u.q, type: pick[i].type, how: pick[i].how, tag: pick[i].tag, file: p, calc }));
    });
    queries.forEach(q => { if (!usedQ.has(q) && /\.dax$/i.test(q.file)) put('#unused', { q, type: null, file: q.file }); });
    if (!order.length) return null;
    // Ordnung: „ohne Seite“ und „nicht genutzt“ zuletzt, sonst wie im Code, der die Seiten importiert (App.tsx, Router), sonst nach Pfad
    const rankOf = new Map(); const rank = pg => { if (rankOf.has(pg)) return rankOf.get(pg); let best = Infinity; (importers[pg] || []).forEach(f => { const v = importPos.get(f + '\n' + pg); if (v != null && v < best) best = v; }); rankOf.set(pg, best); return best; };
    order.sort((a, b) => (a === '#unused') - (b === '#unused') || (a === '') - (b === '') || rank(a) - rank(b) || a.localeCompare(b));
    // Grenze wie bei dwg-Apps: mehr Seiten liest niemand, jede kostet Platz und Rechenzeit (die nicht genutzten Abfragen bleiben dabei)
    if (order.length > MAX_PAGES) { hints.push({ code: 'manyP', text: t('ray.h.manyP', { n: MAX_PAGES }) }); const un = order[order.length - 1] === '#unused'; order.splice(MAX_PAGES - (un ? 1 : 0), order.length - MAX_PAGES); }
    const W = 1280, H = 720, M = 16, G = 16; const meta = {}; const pages = []; const warnings = [];
    const mTable = name => { const tb = ((model || {}).tables || []).find(tb => (tb.measures || []).some(f => (f.name || f) === name)); return tb ? tb.name : ''; };
    order.forEach((pg, pi) => {
      const folder = 'r' + pi; const name = pg === '#unused' ? t('ray.unused') : pg ? pretty(pg.split('/').pop().replace(/^index\.\w+$/, pg.split('/').slice(-2, -1)[0] || 'Start')) : t('ray.page');
      meta[folder] = { file: pg === '#unused' ? null : pg || null, page: name };
      let items = byPage[pg].filter(it => it.q.found && (it.q.groups.length || it.q.measures.length));
      byPage[pg].filter(it => !it.q.found || (!it.q.groups.length && !it.q.measures.length)).forEach(it => hints.push({ code: 'query', text: t('ray.h.query', { f: it.q.file + (it.q.line > 1 ? ':' + it.q.line : '') }) }));
      if (items.length > MAX_TILES_PAGE) { hints.push({ code: 'manyT', text: t('ray.h.manyT', { p: name, n: MAX_TILES_PAGE, m: items.length - MAX_TILES_PAGE }) }); items = items.slice(0, MAX_TILES_PAGE); }
      // Karten oben (bis 6 je Reihe, höchstens 120 hoch), der Rest in zwei Spalten; reicht die Höhe dafür nicht, mehr Spalten.
      // Jede Kachel bleibt in der Seite und überdeckt keine andere (vorher bei mehr als 8 Charts: überdeckt, außerhalb, weggelassen)
      const cards = [], rest = [];
      items.forEach(it => { const typ = typeOf(it); it.vt = typ; (typ === 'card' || typ === 'multiRowCard' ? cards : rest).push(it); });
      const vis = [];
      const per = Math.min(cards.length, 6), cr = per ? Math.ceil(cards.length / per) : 0;
      let cols = Math.min(2, rest.length), rr = cols ? Math.ceil(rest.length / cols) : 0;
      const need = () => cr * 60 + rr * 120 + (cr + rr - 1) * G;
      while (rr && need() > H - 2 * M && cols < rest.length) { cols++; rr = Math.ceil(rest.length / cols); }
      const free = H - 2 * M - Math.max(0, cr + rr - 1) * G;
      const hc = cr ? Math.min(120, free / (cr + 2 * rr)) : 0, hr = rr ? (free - cr * hc) / rr : 0;
      const row = (list, n, h, y0) => list.forEach((it, i) => { const r = Math.floor(i / n), c = i % n; const k = Math.min(n, list.length - r * n); const w = (W - 2 * M - (k - 1) * G) / k;
        vis.push([it, M + c * (w + G), y0 + r * (h + G), w, h]); });
      row(cards, per, hc, M); row(rest, cols, hr, M + cr * (hc + G));
      const visuals = vis.map(([it, x, yy, w, hh], i) => {
        const vf = folder + '_v' + i; const q = it.q;
        q.measures.forEach(m => { if (!m.table) m.table = mTable(m.name) || (m.computed ? exprTable(m.expr) : '') || '_Measures'; });
        meta[vf] = { file: q.file, line: q.line > 1 ? q.line : null, approx: true, used: it.file, guessed: !it.type, order: it.how === 'order' };
        if (q.measures.some(m => m.computed)) hints.push({ code: 'calc', text: t('ray.h.calc', { f: q.file, m: q.measures.filter(m => m.computed).map(m => m.label).join(', ') }) });
        if (it.calc && it.file) hints.push({ code: 'calcTs', text: t('ray.h.calcTs', { f: it.file }) });
        // Kachelart nach der Reihenfolge im Code geraten: Warnung im Format der MK_PBIR-Warnungen (MK_STD.warnHints gruppiert sie)
        if (it.how === 'order') warnings.push({ code: 'TILE_ORDER', text: `Seite „${name}": „${q.name}" nach der Reihenfolge im Code einem Chart zugeordnet (${it.tag}), Abfrage und Chart haben keinen gemeinsamen Namen; Kachelart prüfen`, page: folder, visual: vf, pageName: name, title: q.name, vtype: it.tag, file: it.file });
        return { folder: vf, visual: { name: vf, position: { x: Math.round(x), y: Math.round(yy), z: i, width: Math.round(w), height: Math.round(hh) }, visual: foreignVisual(it.vt, q) } };
      });
      pages.push({ folder, page: { displayName: name, width: W, height: H }, visuals });
    });
    hints.unshift({ code: 'approx', text: t('ray.h.approx', { q: queries.length, p: pages.length }) });
    const seen = Object.create(null); for (let i = hints.length - 1; i >= 0; i--) { const k = hints[i].code + hints[i].text; if (seen[k]) hints.splice(i, 1); else seen[k] = 1; }
    return { def: { name: '', pagesOrder: pages.map(p => p.folder), pages }, meta, slicers: [], kind: 'foreign', warnings };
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
  /** Dateien einer Rayfin-App → { kind: 'dwg'|'foreign', res (MK_PBIR.fromDefinition), meta, slicers, hints, name }.
   *  hints enthält auch die Warnungen von MK_PBIR, gruppiert wie beim PBIP (MK_STD.warnHints), dazu geratene Zuordnungen (TILE_ORDER). */
  function fromFiles(input, opts) {
    opts = opts || {}; const files = input.files || {}; const hints = [];
    const PB = opts.pbir || root.MK_PBIR; if (!PB) throw new Error('MK_PBIR fehlt');
    const d = dwgDef(files, hints) || foreignDef(files, hints, opts.model);
    if (!d) throw Object.assign(new Error(t('ray.none')), { code: 'RAY_NONE' });
    if (input.truncated) hints.push(input.limit && input.limit !== 'files' ? { code: 'many', text: t('ray.h.big', { n: input.read || 0, mb: Math.round((input.bytes || 0) / 1e5) / 10 }) } : { code: 'many', text: t('ray.h.many', { n: MAX_FILES }) });
    // Name: bei dwg-Apps der App-Name der Spec, sonst die id aus rayfin.yml bzw. der Ordner
    const name = (d.kind === 'dwg' && d.def.name) || input.name || d.def.name;
    d.def.name = name;
    const res = PB.fromDefinition(d.def);
    if (d.patch) d.patch(res);
    (d.warnings || []).forEach(w => res.warnings.push(w));
    // Warnungen für den Dialog wie beim PBIP (überdeckte, unbekannte Kacheln …); eine Kachel, die nur nach der Reihenfolge im Code
    // zugeordnet ist, steht immer da: gruppiert MK_STD sie (noch) nicht, mit eigenem Text
    const STD = opts.std || root.MK_STD; const group = ws => (STD && typeof STD.warnHints === 'function' ? STD.warnHints(ws) || [] : []);
    group(res.warnings).forEach(h => hints.push(h));
    const ord = res.warnings.filter(w => w.code === 'TILE_ORDER');
    if (ord.length && !group(ord).length) {
      const names = ord.map(w => (w.pageName ? w.pageName + ': ' : '') + (w.title || w.vtype || w.visual)).filter((x, i, a) => a.indexOf(x) === i);
      hints.push({ code: 'order', text: t('ray.h.order', { n: ord.length, list: names.slice(0, 6).join(', ') + (names.length > 6 ? ', …' : '') }) });
    }
    return { kind: d.kind, res, meta: d.meta, slicers: d.slicers, hints, name };
  }
  /** Ergebnis in den Kitchen-Stand: Seiten über MK_PBIR.applyTo, dann Herkunft rayfin statt pbir, Notizen, Slicer.
   *  Wirft dabei etwas (Setter MK.state, setPages, Zeichnen), gilt wieder der Stand davor: Hinweis, Rückgabe false (o.rethrow: werfen). */
  function applyTo(MK, r, o) {
    const PB = root.MK_PBIR; o = o || {};
    const run = () => {
      if (!PB.applyTo(MK, r.res, { rethrow: true, quiet: !!o.quiet })) return false;
      const S = MK.state; const leaves = (n, out) => { out = out || []; if (!n) return out; if (n.type === 'leaf') out.push(n); else (n.children || []).forEach(c => leaves(c.node, out)); return out; };
      S.pages.forEach(p => {
        if (p.pbir) { const m = r.meta[p.pbir.page] || {}; p.rayfin = { kind: r.kind, file: m.file || null, page: m.page || p.name }; delete p.pbir; }
        leaves(p.layout).forEach(l => { const v = l.visual; if (!v || !v.pbir) return; const m = r.meta[v.pbir.visual] || {};
          v.rayfin = { kind: r.kind, file: m.file || null, line: m.line || null, tile: m.tile || null, approx: !!m.approx };
          if (m.approx) v.notes = [v.notes || '', t('ray.note', { f: m.file + (m.line ? ':' + m.line : '') + (m.used && m.used !== m.file ? ' · ' + m.used : '') })].filter(Boolean).join('\n');
          delete v.pbir; });
      });
      if (r.slicers && r.slicers.length) {
        S.chrome.filter = Object.assign({}, S.chrome.filter, { on: true, fields: r.slicers.map(s => Object.assign({ table: s.table, name: s.name, kind: 'column', isNew: false, type: s.type }, s.default ? { default: s.default } : {})) });
        // Beschriftung des Slicers in der App wie dwg mockup export: als Alias im Kennzahlen-Steckbrief
        r.slicers.forEach(s => { if (!s.label || !S.fieldMeta || typeof S.fieldMeta !== 'object') return; const k = s.table + '.' + s.name; S.fieldMeta[k] = Object.assign({}, S.fieldMeta[k], { alias: s.label }); });
      }
      S.source = Object.assign({}, S.source || {}, { rayfin: { name: r.name, kind: r.kind } });
      // Ziel Fabric App (dwg baut daraus wieder eine App); den Rahmen setzt erst der Standards-Dialog
      if (root.MK_APPMODE && root.MK_APPMODE.applyTarget) root.MK_APPMODE.applyTarget('app'); else S.target = 'app';
      return true;
    };
    return PB.guarded ? PB.guarded(MK, run, o) : run();
  }
  /** Ordner lesen und einlesen. Liefert { name, kind, pages, hints, tables, model }.
   *  Erst alles lesen (App, Modell), dann den Stand ersetzen: scheitert das Lesen, bleibt der Entwurf, wie er ist (Review B19).
   *  Scheitert das Übernehmen (Setter MK.state wirft bei einem unbrauchbaren Stand, setPages, Zeichnen), gilt wieder der Entwurf von
   *  vorher und es kommt ein Fehler mit Code RAY_APPLY (Einstieg und Standards-Dialog zeigen ihn wie andere Lesefehler).
   *  Das Modell wird nur gelesen (parse) und nach dem Zurücksetzen gesetzt, so prüft das Tool die Felder gegen die App-Seiten statt
   *  gegen die Beispielseite (keine falsche Meldung „Felder fehlen“). Ohne Modell im Ordner wird auch das vorige geleert (W5). */
  async function importDir(dir, o) {
    o = o || {}; const MK = root.MK; const STD = root.MK_STD; const PB = root.MK_PBIR;
    const input = await collect(dir);
    const tm = STD && STD.tmdlOf ? await STD.tmdlOf(dir) : { files: [] };
    const mdl = tm.files.some(f => !/^(model|database)\.tmdl$/i.test(f.name)) && MK.ingestTmdlFiles ? (await MK.ingestTmdlFiles(tm.files, { source: tm.name, parse: true })) || null : null;
    const r = fromFiles(input, { model: mdl || null });
    if (!mdl) r.hints.push({ code: 'noModel', text: t('ray.h.noModel') });
    const run = () => {
      MK.reset(mdl ? undefined : { clearModel: true });
      if (mdl) MK.state.model = mdl;
      if (!applyTo(MK, r, { rethrow: true })) return false;
      const S = MK.state; S.name = r.name || dir.name; if (S.dflt) delete S.dflt.name; MK.commit();
      return true;
    };
    let ok = false, err = null;
    try { ok = PB && PB.guarded ? PB.guarded(MK, run, { rethrow: true }) : run(); } catch (e) { err = e; }
    if (!ok) throw Object.assign(new Error(t('ray.apply', { msg: String((err && (err.message || err.name)) || err || t('ray.applyEmpty')).slice(0, 200) })), { code: 'RAY_APPLY', cause: err || undefined });
    if (MK.markClean) MK.markClean();
    const S = MK.state;
    if (o.open !== false && STD) STD.open({ report: S.name, hints: r.hints, rayfin: r.kind, noModel: !mdl });
    return { name: S.name, kind: r.kind, pages: S.pages.length, hints: r.hints, tables: mdl ? (mdl.tables || []).length : 0, model: !!mdl, warnings: r.res.warnings || [] };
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
    'ray.h.big': 'Sehr große App: {n} Quelldateien ({mb} MB) gelesen, der Rest nicht.',
    'ray.h.manyQ': 'Mehr als {n} DAX-Abfragen, {m} weitere nicht gelesen.',
    'ray.h.manyT': 'Seite „{p}“: mehr als {n} Kacheln, {m} weitere nicht übernommen.',
    'ray.h.manyP': 'Mehr als {n} Seiten, der Rest nicht gelesen.',
    'ray.h.order': '{n} Kachel(n) nur nach der Reihenfolge im Code einem Chart zugeordnet, weil Abfrage und Chart keinen gemeinsamen Namen haben. Bitte die Kachelart prüfen: {list}.',
    'ray.apply': 'Die App ließ sich nicht übernehmen, der Entwurf bleibt, wie er war ({msg}).',
    'ray.applyEmpty': 'keine Seite übernommen',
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
    'ray.h.big': 'Very large app: {n} source files ({mb} MB) read, the rest was not.',
    'ray.h.manyQ': 'More than {n} DAX queries, {m} more were not read.',
    'ray.h.manyT': 'Page “{p}”: more than {n} tiles, {m} more were not taken over.',
    'ray.h.manyP': 'More than {n} pages, the rest was not read.',
    'ray.h.order': '{n} tile(s) matched to a chart only by their order in the code, because query and chart share no name. Please check the tile type: {list}.',
    'ray.apply': 'The app could not be taken over, the draft stays as it was ({msg}).',
    'ray.applyEmpty': 'no page taken over',
  });

  const api = { isRayfin, collect, fromFiles, applyTo, importDir, parseQuery, queriesOf, chartsOf, I18N };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.MK_RAYFIN = api;
})(typeof window !== 'undefined' ? window : globalThis);
