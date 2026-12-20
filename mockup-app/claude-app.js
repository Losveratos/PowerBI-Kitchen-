/* MockupKitchen als Claude-App (Prototyp): Claude-Panel mit Werkzeugen, Deploy-Spec, Speichern über Claude, Desktop-App.
 * Läuft nach app.js und export.js. Nutzt nur window.MK, window.MK_EXPORT, window.MK_APPMODE und window.claude.use(). */
(function () {
  'use strict';
  const MK = window.MK, EX = window.MK_EXPORT;
  if (!MK || !EX) return;
  const $ = s => document.querySelector(s);
  const el = (tag, attrs, kids) => { const e = document.createElement(tag); Object.entries(attrs || {}).forEach(([k, v]) => { if (k === 'text') e.textContent = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v); }); (kids || []).forEach(c => c && e.append(c)); return e; };
  const LS = { get(k, d) { try { const v = localStorage.getItem('mkapp.' + k); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('mkapp.' + k, v); } catch (e) { /* ohne Speicher */ } } };

  // ------------------------------------------------------------------ Texte
  const T = {
    de: {
      fab: 'Claude', title: 'Claude', chat: 'Chat', project: 'Projekt', deploy: 'Spec & Deploy', close: 'Ausblenden',
      start_t: 'Mit Claude bauen', start_s: 'Beschreibe, was entstehen soll. Claude baut die Seiten aus deinem Modell, du korrigierst im Editor.', start_b: 'Claude',
      p_h: 'Projekt öffnen', p_lead: 'Wähle den Ordner deines Power-BI-Projekts (PBIP). MockupKitchen liest das Semantikmodell und die vorhandenen Berichtsseiten. Der bisherige Stand bleibt mit Strg+Z erreichbar.',
      p_open: 'Projekt öffnen (Modell und Seiten)', p_model: 'Nur das Modell laden', p_browse: 'Ordner durchsuchen', p_up: 'Eine Ebene höher', p_pick: 'Diesen Ordner nehmen',
      p_done: '„{n}“ geöffnet: {p} Seiten{m}', p_doneM: ', Modell mit {t} Tabellen', p_noRep: 'Kein *.Report im Ordner, nur das Modell geladen.', p_nothing: 'Weder *.Report noch *.SemanticModel noch eine Fabric App in diesem Ordner.', p_rayDone: 'Fabric App „{n}“ geöffnet: {p} Seiten ({k})', p_rayApprox: 'genähert', p_rayExact: 'Von dwg gebaute App, exakt über dwg mockup export --app gelesen.', p_rayDwg: 'dwg mockup export ging nicht ({e}), lese die App direkt.',
      p_cur: 'Projektordner: {p}', p_none: 'Noch kein Projektordner gewählt.', p_change: 'Ändern', f_h: 'Aus Fabric holen', f_lead: 'Liegt der Bericht nur im Fabric-Workspace, holt dwg ihn mit deiner fab-Anmeldung als PBIP in einen Ordner (nur lesend, im Workspace ändert sich nichts). Danach geht es weiter wie oben.', f_ws: 'Workspace', f_rep: 'Bericht', f_out: 'Zielordner (leer: ~/Projekte/Fabric-<Bericht>)', f_go: 'Holen und öffnen', f_busy: 'Hole „{r}“ aus „{w}“ …', f_done: 'Aus Fabric geholt: {o}', f_err: 'dwg fabric pull ging nicht: {e}', p_browser: 'Im Browser geht das nicht: Installiere die App, dann liest sie deinen Projektordner direkt. Hier kannst du TMDL-Dateien links in das Datenmodell ziehen.',
      tb_open: 'Projekt öffnen',
      c_ws: 'Workshop-Interview', c_var: 'Layout-Varianten', c_img: 'Seite aus Bild', c_dax: 'DAX vorschlagen', c_ibcs: 'IBCS-Check', c_fix: 'Export prüfen',
      p_ws: 'Führe mit mir ein kurzes Workshop-Interview für diesen Bericht. Frag nacheinander, immer höchstens zwei Fragen auf einmal: Wer liest den Bericht, welche Entscheidung soll er stützen, welche Kennzahlen und Vergleiche (AC, PL, PY, FC) zählen, welche Gliederungen und Zeitebenen, welche Filter. Halte jede Antwort sofort fest (set_frame audience, purpose, decision; Seiten-Notizen; fehlende Kennzahlen mit add_field). Wenn alles klar ist, fasse zusammen und frag, ob du die Seiten bauen sollst.',
      p_var: 'Baue zur aktuellen Seite drei Layout-Varianten als neue Seiten mit dem Namen der Seite und „· Variante A“, „B“, „C“. Gleiche Aussage und gleiche Felder, aber deutlich andere Anordnung oder Visual-Arten (z. B. KPI-Leiste oben gegen Spalte links, Zeitreihe groß gegen Tabelle groß). Die Originalseite bleibt unverändert. Schreib danach zu jeder Variante einen Satz, wofür sie sich eignet.',
      p_img: 'Baue aus dem beigefügten Bild (Skizze, Whiteboard-Foto oder Screenshot eines Berichts) eine neue Seite: Aufteilung, Visual-Arten und Titel möglichst nah am Bild, Felder aus meinem Modell. Was im Bild nicht eindeutig ist, nimm sinnvoll an und nenne es am Ende.',
      p_dax: 'Schlage für die Kennzahlen dieses Entwurfs, die es im Modell noch nicht gibt oder die keine Formel haben, DAX vor. Lege jeden Vorschlag mit suggest_dax als Kommentar an die Kennzahl, nicht ins Modell. Nutze die Tabellen und Spalten aus get_model; fehlt eine Kennzahl ganz, merke sie vorher mit add_field vor.',
      p_ibcs: 'Prüfe den Entwurf nach IBCS (SUCCESS: Say, Unify, Condense, Check, Express, Simplify, Structure). Achte auf Szenario-Notation AC/PL/PY/FC, einheitliche Skalen, Abweichungen absolut und in Prozent, sortierte Strukturvergleiche, Zeit waagerecht, Titel mit Aussage, keine 3D-, Torten- oder Tachoelemente. Liste die Befunde knapp je Kachel mit Vorschlag. Ändere noch nichts, frag erst, welche ich umsetzen soll.',
      img_add: 'Bild anhängen', img_on: 'Bild angehängt: {f}', img_rm: 'Bild entfernen', img_need: 'Erst ein Bild anhängen (Knopf oder Strg+V im Eingabefeld).',
      ph: 'Was soll entstehen? Z. B. „Baue eine Vertriebsseite: 4 KPIs, Umsatz je Monat AC gegen PL, Top 10 Kunden“',
      send: 'Senden', stop: 'Stopp', thinking: 'Claude denkt nach …', clear: 'Neu beginnen',
      q1: 'Baue aus meinem Modell eine Management-Übersicht', q2: 'Prüfe den Entwurf und behebe, was den Export blockiert', q3: 'Mach die aktuelle Seite IBCS-konformer',
      hello: 'Ich baue mit dir am Entwurf: Seiten anlegen, Kacheln setzen, Felder binden, neue Kennzahlen vormerken und den Export prüfen. Jeder Schritt lässt sich mit Strg+Z zurücknehmen.',
      off: 'Claude ist in dieser Ansicht nicht verfügbar. Öffne MockupKitchen in Claude (claude.ai oder Claude Desktop).',
      consent: 'Claude fragt zuerst, ob der Assistent antworten darf. Die installierte App kann diese Frage gerade nicht anzeigen. Öffne MockupKitchen einmal im Browser, sende dort eine Nachricht und bestätige die Frage. Danach die App ganz schließen und neu öffnen.', consentLink: 'MockupKitchen im Browser öffnen',
      denied: 'Claude wurde für diese Seite nicht erlaubt.', rate: 'Gerade zu viele Anfragen oder dein Kontingent ist erreicht. Bitte später erneut.',
      err: 'Das hat nicht geklappt', tool: 'Werkzeug',
      install: 'Als App installieren', open: 'App öffnen', installed: 'App ist installiert',
      d_h: 'Spec für den Deploy', d_lead: 'Der Export ist die Übergabe: mockup-spec.json (specVersion {sv}) mit Agent-Brief, Workshop-Doku und PBIR-Vorlagen. Daraus baut dwg die Fabric App und den PBIP-Bericht.',
      d_ready: 'Bereit: {p} Seiten, {v} Kacheln, Hash {h}', d_err: '{n} Fehler blockieren den Export', d_warn: '{n} Hinweise',
      d_zip: 'Export-Paket speichern (ZIP)', d_json: 'Nur mockup-spec.json', d_prompt: 'Auftrag für Claude Code kopieren', d_fix: 'Claude die Befunde beheben lassen',
      d_desk: 'Auf diesem Rechner (Desktop-App)', d_proj: 'Projektordner (PBIP oder dwg-Projekt)', d_dwg: 'dwg-Befehl', d_model: 'Modell aus dem Projekt laden',
      d_write: 'Spec ins Projekt schreiben', d_build: 'dwg: App-Spec bauen und prüfen', d_show: 'Im Ordner zeigen',
      d_nodesk: 'In der installierten App schreibt MockupKitchen die Spec direkt in deinen Projektordner und ruft dwg auf. Hier im Browser gibt es das Export-Paket als Download.',
      d_perm: 'Vollzugriff erlauben', d_noperm: 'Ohne Vollzugriff kann die App keine Dateien lesen oder dwg starten.',
      d_cmd: 'Nächster Schritt im Terminal:', copied: 'Kopiert', saved: 'Gespeichert: {f}', savedTo: 'Gespeichert unter {f}', saveNo: 'Speichern geht in dieser Ansicht nicht.',
      noModel: 'Kein *.SemanticModel im Projektordner gefunden.', modelOk: 'Modell geladen: {n}',
      wrote: '{n} Dateien geschrieben nach {d}', running: 'Läuft: {c}',
      img: 'Seitenbild mitschicken', dep_h: 'Deploy nach Fabric', dep_ws: 'Workspace', dep_model: 'Semantikmodell im Workspace (optional)', dep_app: 'Rayfin-App-Ordner (leer = nur Power-BI-Bericht)',
      dep_plan: 'Deploy-Plan anzeigen', dep_go: 'Jetzt deployen nach {w}', dep_hint: 'Erst der Plan, er ändert nichts. Deployen geht erst nach einem Plan ohne Probleme und nutzt deine Anmeldung bei fab und rayfin.', dep_need: 'Erst die App-Spec bauen (dwg-Knopf oben).',
      d_miss: '{n} gebundene Felder fehlen im Modell ({l}); dwg check lehnt das ab.',
      d_fixdwg: 'Claude die dwg-Befunde beheben lassen', d_fixq: 'dwg mockup import und dwg check melden Folgendes zur Spec aus diesem Entwurf. Behebe es im Entwurf (Felder auf das geladene Modell umbinden, fehlende Kennzahlen mit add_field vormerken) und prüfe danach mit check_export:',
    },
    en: {
      fab: 'Claude', title: 'Claude', chat: 'Chat', project: 'Project', deploy: 'Spec & deploy', close: 'Hide',
      start_t: 'Build with Claude', start_s: 'Describe what you need. Claude builds the pages from your model, you refine them in the editor.', start_b: 'Claude',
      p_h: 'Open project', p_lead: 'Choose the folder of your Power BI project (PBIP). MockupKitchen reads the semantic model and the existing report pages. Your previous state stays reachable with Ctrl+Z.',
      p_open: 'Open project (model and pages)', p_model: 'Load the model only', p_browse: 'Browse folders', p_up: 'One level up', p_pick: 'Use this folder',
      p_done: 'Opened “{n}”: {p} pages{m}', p_doneM: ', model with {t} tables', p_noRep: 'No *.Report in the folder, loaded the model only.', p_nothing: 'Neither *.Report nor *.SemanticModel nor a Fabric app in this folder.', p_rayDone: 'Opened Fabric app “{n}”: {p} pages ({k})', p_rayApprox: 'approximated', p_rayExact: 'App built by dwg, read exactly with dwg mockup export --app.', p_rayDwg: 'dwg mockup export failed ({e}), reading the app directly.',
      p_cur: 'Project folder: {p}', p_none: 'No project folder chosen yet.', p_change: 'Change', f_h: 'Get from Fabric', f_lead: 'If the report only lives in the Fabric workspace, dwg fetches it with your fab sign-in as a PBIP into a folder (read only, nothing changes in the workspace). Then continue as above.', f_ws: 'Workspace', f_rep: 'Report', f_out: 'Target folder (empty: ~/Projekte/Fabric-<report>)', f_go: 'Fetch and open', f_busy: 'Fetching “{r}” from “{w}” …', f_done: 'Fetched from Fabric: {o}', f_err: 'dwg fabric pull failed: {e}', p_browser: 'Not possible in the browser: install the app, then it reads your project folder directly. Here you can drag TMDL files into the data model on the left.',
      tb_open: 'Open project',
      c_ws: 'Workshop interview', c_var: 'Layout variants', c_img: 'Page from image', c_dax: 'Suggest DAX', c_ibcs: 'IBCS check', c_fix: 'Check export',
      p_ws: 'Run a short workshop interview with me for this report. Ask one step at a time, at most two questions at once: who reads the report, which decision it supports, which measures and comparisons (AC, PL, PY, FC) matter, which breakdowns and time levels, which filters. Record every answer right away (set_frame audience, purpose, decision; page notes; missing measures with add_field). When everything is clear, summarise and ask whether you should build the pages.',
      p_var: 'Build three layout variants of the current page as new pages named after the page plus “· Variant A”, “B”, “C”. Same message and same fields, but clearly different arrangement or visual kinds (e.g. KPI strip on top vs column on the left, large time series vs large table). Leave the original page unchanged. Then write one sentence per variant on what it suits best.',
      p_img: 'Build a new page from the attached image (sketch, whiteboard photo or screenshot of a report): layout, visual kinds and titles as close to the image as possible, fields from my model. Where the image is ambiguous, make a sensible assumption and name it at the end.',
      p_dax: 'Suggest DAX for the measures in this draft that do not exist in the model yet or have no formula. Attach each suggestion as a comment to the measure with suggest_dax, not to the model. Use tables and columns from get_model; if a measure is missing entirely, stage it with add_field first.',
      p_ibcs: 'Review the draft against IBCS (SUCCESS: Say, Unify, Condense, Check, Express, Simplify, Structure). Check scenario notation AC/PL/PY/FC, unified scales, variances absolute and in percent, sorted structure comparisons, time on the horizontal axis, titles with a message, no 3D, pie or gauge elements. List findings briefly per tile with a suggestion. Do not change anything yet, ask me which ones to apply.',
      img_add: 'Attach image', img_on: 'Image attached: {f}', img_rm: 'Remove image', img_need: 'Attach an image first (button or Ctrl+V in the input).',
      ph: 'What should we build? E.g. “Build a sales page: 4 KPIs, revenue by month AC vs PL, top 10 customers”',
      send: 'Send', stop: 'Stop', thinking: 'Claude is thinking …', clear: 'Start over',
      q1: 'Build a management overview from my model', q2: 'Check the draft and fix what blocks the export', q3: 'Make the current page more IBCS compliant',
      hello: 'I build the draft with you: add pages, place tiles, bind fields, stage new measures and check the export. Every step can be undone with Ctrl+Z.',
      off: 'Claude is not available in this view. Open MockupKitchen in Claude (claude.ai or Claude Desktop).',
      consent: 'Claude first asks whether the assistant may answer. The installed app cannot show that question right now. Open MockupKitchen once in the browser, send a message there and confirm the question. Then close the app completely and open it again.', consentLink: 'Open MockupKitchen in the browser',
      denied: 'Claude was not allowed for this page.', rate: 'Too many requests right now or your usage limit is reached. Please try later.',
      err: 'That did not work', tool: 'Tool',
      install: 'Install as app', open: 'Open app', installed: 'App is installed',
      d_h: 'Spec for deployment', d_lead: 'The export is the handover: mockup-spec.json (specVersion {sv}) with agent brief, workshop doc and PBIR templates. dwg builds the Fabric App and the PBIP report from it.',
      d_ready: 'Ready: {p} pages, {v} tiles, hash {h}', d_err: '{n} errors block the export', d_warn: '{n} notes',
      d_zip: 'Save export package (ZIP)', d_json: 'mockup-spec.json only', d_prompt: 'Copy task for Claude Code', d_fix: 'Let Claude fix the findings',
      d_desk: 'On this computer (desktop app)', d_proj: 'Project folder (PBIP or dwg project)', d_dwg: 'dwg command', d_model: 'Load model from project',
      d_write: 'Write spec to project', d_build: 'dwg: build and check app spec', d_show: 'Show in folder',
      d_nodesk: 'In the installed app MockupKitchen writes the spec straight into your project folder and runs dwg. Here in the browser you get the export package as a download.',
      d_perm: 'Allow full access', d_noperm: 'Without full access the app cannot read files or run dwg.',
      d_cmd: 'Next step in a terminal:', copied: 'Copied', saved: 'Saved: {f}', savedTo: 'Saved to {f}', saveNo: 'Saving is not possible in this view.',
      noModel: 'No *.SemanticModel found in the project folder.', modelOk: 'Model loaded: {n}',
      wrote: '{n} files written to {d}', running: 'Running: {c}',
      img: 'Send page image', dep_h: 'Deploy to Fabric', dep_ws: 'Workspace', dep_model: 'Semantic model in the workspace (optional)', dep_app: 'Rayfin app folder (empty = Power BI report only)',
      dep_plan: 'Show deploy plan', dep_go: 'Deploy now to {w}', dep_hint: 'Plan first, it changes nothing. Deploying is possible only after a plan without problems and uses your sign-in to fab and rayfin.', dep_need: 'Build the app spec first (dwg button above).',
      d_miss: '{n} bound fields are missing in the model ({l}); dwg check rejects that.',
      d_fixdwg: 'Let Claude fix the dwg findings', d_fixq: 'dwg mockup import and dwg check report the following about the spec from this draft. Fix it in the draft (rebind fields to the loaded model, stage missing measures with add_field) and then check with check_export:',
    },
  };
  const L = () => (MK.lang === 'en' ? 'en' : 'de');
  const t = (k, v) => String((T[L()] || T.de)[k] || T.de[k] || k).replace(/\{(\w+)\}/g, (_, x) => (v && v[x] != null ? v[x] : ''));

  // ------------------------------------------------------------------ Fähigkeiten
  let desktop = null, sample = null, downloads = null, fsOk = false, canImg = false;
  const use = n => (window.claude && window.claude.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null));

  // ------------------------------------------------------------------ Speichern: <a download> geht im Artifact-Rahmen nicht
  // Alle Downloads des Kitchens (Speichern, Export, ZIP, PNG) laufen über saveBlob → a.click(). Hier abfangen und
  // in der Desktop-App in den Projektordner schreiben, sonst über die downloads-Fähigkeit anbieten.
  const outDir = () => LS.get('proj', '') ? LS.get('proj', '').replace(/[\\/]+$/, '') + '/mockup' : '~/Documents/MockupKitchen';
  async function saveFile(name, data) {
    name = String(name || 'download.txt').replace(/[\\/:*?"<>|]+/g, '_');
    if (fsOk) {
      const dir = outDir(); const path = dir + '/' + name;
      const bytes = data instanceof Blob ? new Uint8Array(await data.arrayBuffer()) : data;
      await desktop.fs.mkdir(dir, { recursive: true }); await desktop.fs.writeFile(path, bytes);
      MK.toast(t('savedTo', { f: path })); return path;
    }
    if (downloads) {
      try { await downloads.save({ filename: name, data }); MK.toast(t('saved', { f: name })); return name; }
      catch (e) { if (e && e.code !== 'declined') MK.toast(t('err') + ': ' + (e.message || e.code)); return null; }
    }
    MK.toast(t('saveNo')); return null;
  }
  document.addEventListener('click', e => {
    const a = e.target && e.target.closest ? e.target.closest('a[download]') : null;
    if (!a || !/^(blob:|data:)/.test(a.href) || (!fsOk && !downloads)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const name = a.getAttribute('download');
    fetch(a.href).then(r => r.blob()).then(b => saveFile(name, b)).catch(err => MK.toast(t('err') + ': ' + err.message));
  }, true);

  // ------------------------------------------------------------------ Lesen: Entwurf kompakt für Claude
  const S = () => MK.state;
  const ref = f => f.table + '[' + f.name + ']';
  function compactNode(n) {
    if (!n) return null;
    if (n.type === 'leaf') {
      const v = n.visual; if (!v) return { tile: n.id, empty: true };
      const o = { tile: n.id, kind: v.kind, title: v.title || '' };
      if (v.sub) o.sub = v.sub;
      if (v.engine !== 'native' || v.scenario) o.scenario = v.scenario;
      const roles = {}; Object.keys(v.roles || {}).forEach(k => { if ((v.roles[k] || []).length) roles[k] = v.roles[k].map(f => ref(f) + (f.isNew ? ' (neu)' : '')); });
      if (Object.keys(roles).length) o.roles = roles;
      const an = v.analysis || {}; const a = {}; ['polarity', 'sort', 'topN', 'unit', 'displayUnits', 'timeGrain', 'cumulative', 'message', 'deltaKind', 'smallMultiples', 'fieldParam', 'fieldParamName'].forEach(k => { if (an[k] != null && an[k] !== '' && !(Array.isArray(an[k]) && !an[k].length)) a[k] = an[k]; });
      if (Object.keys(a).length) o.analysis = a;
      if (v.notes) o.notes = String(v.notes).slice(0, 200);
      if (v.content) o.content = String(v.content).slice(0, 200);
      if (v.link) o.link = v.link;
      const vt = window.MK_VTPL && window.MK_VTPL.activeOf(v); if (vt) o.template = vt.id;
      if (an.columnFormats && an.columnFormats.length) o.columnFormats = an.columnFormats;
      return o;
    }
    if (n.type === 'grid') return { grid: true, cells: n.children.map(c => Object.assign({ r: c.r, c: c.c, rs: c.rs, cs: c.cs }, compactNode(c.node))) };
    return { dir: n.dir, items: n.children.map(c => Object.assign({ size: c.size }, compactNode(c.node))) };
  }
  function reportView() {
    const s = S(), c = s.chrome || {};
    return {
      name: s.name, target: s.target, lang: s.lang, canvas: { w: s.canvas.w, h: s.canvas.h }, defScenario: s.defScenario,
      report: s.report,
      frame: { header: c.header && { on: c.header.on, title: c.header.title, sub: c.header.sub }, filter: c.filter && { on: c.filter.on, side: c.filter.side, fields: (c.filter.fields || []).map(ref) }, footer: c.footer && { on: c.footer.on, text: c.footer.text }, nav: c.nav && { on: c.nav.on } },
      design: { surface: s.design.surface, accent: s.design.accent, palette: s.design.palette },
      currentPage: s.cur,
      pages: s.pages.map(p => ({ id: p.id, name: p.name, notes: p.notes || undefined, layout: compactNode(p.layout) })),
    };
  }
  function modelView(max) {
    const s = S(), m = s.model || { tables: [] }; let n = 0; const out = { source: m.source || '', tables: [] };
    for (const tb of m.tables) {
      const cols = tb.columns.filter(c => !c.hidden).map(c => c.name + (c.type ? ':' + c.type : ''));
      const ms = tb.measures.map(x => x.name);
      out.tables.push({ table: tb.name, desc: tb.desc || undefined, columns: cols, measures: ms }); n += cols.length + ms.length;
      if (max && n > max) { out.truncated = true; break; }
    }
    out.newFields = (s.newFields || []).map(f => ({ ref: ref(f), kind: f.kind, desc: f.desc || undefined }));
    return out;
  }
  function catalogView() {
    const C = MK.catalog;
    return {
      kinds: C.list.map(k => ({ kind: k.id, engine: k.engine, label: k.label, roles: (k.roles || []).map(r => r.key + (r.req ? '*' : '') + ':' + r.kind + (r.max > 1 ? '≤' + r.max : '')).join(' ') })),
      templates: C.templates.filter(x => !/^vt-/.test(x.id)).map(x => ({ id: x.id, name: x.label || x.name, desc: x.desc })),
      scenarios: ['AC/PL', 'AC/PY', 'AC/PL/FC', 'AC/PL/PY', 'AC/BU', 'PL/FC', 'AC'],
      surfaces: (MK.surface && MK.surface.IDS) || [],
    };
  }
  function checkView() {
    const spec = EX.buildSpec();
    const issues = spec.issues.map(i => ({ level: i.level, code: i.code, page: i.page || undefined, tile: i.visual ? String(i.visual).replace(/^mk_/, '') : (i.node || undefined), text: i.text }));
    let grid = []; try { S().pages.forEach(p => { const g = MK.gridCheck(p); (g.findings || []).slice(0, 5).forEach(f => grid.push({ page: p.name, text: f.text || f.msg || f.code || String(f) })); }); } catch (e) { /* Prüfung optional */ }
    let a11y = []; try { a11y = MK.a11yFindings().slice(0, 12).map(f => ({ level: f.level, text: f.text || f.msg })); } catch (e) { /* optional */ }
    const missing = new Set(); try { S().pages.forEach(p => MK.leaves(p.layout).forEach(l => { const v = l.visual; if (v) Object.values(v.roles || {}).forEach(list => (list || []).forEach(f => { if (MK.fieldStatus(f) === 'missing') missing.add(ref(f)); })); })); } catch (e) { /* optional */ }
    return { missingInModel: Array.from(missing), specVersion: spec.specVersion || EX.specVersion, hash: spec.meta.specHash, pages: spec.pages.length, tiles: spec.pages.reduce((a, p) => a + p.visuals.length, 0), errors: issues.filter(i => i.level === 'error').length, issues: issues.slice(0, 40), grid, a11y };
  }

  // ------------------------------------------------------------------ Schreiben
  const normRef = r => { r = String(r || '').trim(); let m = /^'?([^'\[]+?)'?\[(.+)\]$/.exec(r); if (m) return m[1].trim() + '.' + m[2].trim(); return r.replace(/\s*\(neu\)$/, ''); };
  const findLeaf = id => { for (const p of S().pages) { const l = MK.leaves(p.layout).find(x => x.id === id); if (l) return { page: p, leaf: l }; } return null; };
  const findPage = r => S().pages.find(p => p.id === r) || S().pages.find(p => p.name === r) || S().pages.find(p => String(p.name).toLowerCase() === String(r || '').toLowerCase());
  function rolesToRefs(kind, roles, notes) {
    const def = MK.catalog.byId[kind]; const out = {}; if (!roles || typeof roles !== 'object') return out;
    Object.keys(roles).forEach(k => {
      const list = (Array.isArray(roles[k]) ? roles[k] : [roles[k]]).map(normRef).filter(Boolean);
      const sm = k === 'multiples' && MK.catalog.variantsFor(def);
      if (def && !sm && !def.roles.some(r => r.key === k)) { notes.push(`${kind}: Rolle „${k}“ gibt es nicht (erlaubt: ${def.roles.map(r => r.key).join(', ')}${MK.catalog.variantsFor(def) ? ', multiples' : ''})`); return; }
      out[k] = list;
    });
    return out;
  }
  function checkResolved(v, refs, notes) {
    Object.keys(refs).forEach(k => {
      const got = new Set((v.roles[k] || []).map(f => f.table + '.' + f.name));
      refs[k].forEach(r => { if (!got.has(r)) notes.push(`„${v.title || v.kind}“: Feld ${r} nicht im Modell (Rolle ${k}). Mit add_field vormerken oder ein vorhandenes Feld nehmen.`); });
    });
  }
  function toTree(n, notes, pending) {
    if (!n || typeof n !== 'object') return { type: 'leaf', visual: null };
    const items = n.items || n.children;
    if (Array.isArray(items) && items.length) {
      const dir = n.dir === 'col' || n.dir === 'column' || n.dir === 'vertical' ? 'col' : 'row';
      return { type: 'split', dir, children: items.map(c => ({ size: Math.max(0.1, +c.size || 1), node: toTree(c, notes, pending) })) };
    }
    if (!n.kind || n.empty) return { type: 'leaf', visual: null };
    if (!MK.catalog.byId[n.kind]) { notes.push(`Art „${n.kind}“ unbekannt, Kachel bleibt leer`); return { type: 'leaf', visual: null }; }
    const refs = rolesToRefs(n.kind, n.roles, notes);
    const v = { kind: n.kind, title: String(n.title || ''), roleRefs: refs };
    ['sub', 'scenario', 'notes', 'content', 'link'].forEach(k => { if (n[k] != null) v[k] = String(n[k]); });
    if (n.analysis && typeof n.analysis === 'object') v.analysis = n.analysis;
    if (refs.multiples && refs.multiples.length) v.analysis = Object.assign({}, v.analysis || {}, { smallMultiples: true });
    const leaf = { type: 'leaf', visual: v }; pending.push({ leaf, refs: JSON.parse(JSON.stringify(refs)) });
    return leaf;
  }
  function afterWrite(p, pending, notes) {
    try { MK.syncFieldFlags(); } catch (e) { /* nur Markierung */ }
    if (MK.settle) { try { MK.settle(p); } catch (e) { /* Raster optional */ } }
    pending.forEach(x => { const l = MK.leaves(p.layout).find(y => y.visual && (y === x.leaf || (y.visual.title === x.leaf.visual.title && y.visual.kind === x.leaf.visual.kind))); if (l) checkResolved(l.visual, x.refs, notes); });
    MK.commit();
  }

  const TOOLS = [
    { name: 'get_report', description: 'Liefert den ganzen Entwurf kompakt: Seiten mit Layout-Baum (dir row/col, items mit size), Kacheln mit tile-ID, kind, title, roles als Tabelle[Feld], scenario, analysis; dazu Rahmen, Gestaltung, Berichtsangaben. Vor Änderungen an bestehenden Seiten lesen.',
      execute: () => reportView() },
    { name: 'get_model', description: 'Tabellen des geladenen Semantikmodells mit Spalten (name:typ) und Measures, dazu vorgemerkte neue Felder. Nur diese Felder lassen sich binden.',
      execute: () => modelView(600) },
    { name: 'get_catalog', description: 'Alle Visual-Arten (kind, engine ck=ChartKitchen/custom/native/deneb, Rollen: key, * = Pflicht, column/measure, ≤ max) sowie Seitenvorlagen, Szenarien und Oberflächen.',
      execute: () => catalogView() },
    { name: 'build_page', description: 'Legt eine Seite an oder ersetzt ihr Layout. layout ist ein Baum: {dir:"row"|"col", items:[{size, ...Unterbaum oder Kachel}]}; Kachel = {kind, title, sub?, scenario?, roles:{rolle:["Tabelle[Feld]"]}, analysis?, notes?, content?}. Alternativ template (Vorlagen-ID). Gibt Hinweise zu fehlenden Feldern und Rollen zurück.',
      inputSchema: { type: 'object', properties: { page: { type: 'string', description: 'Name oder ID einer vorhandenen Seite; leer = neue Seite' }, name: { type: 'string', description: 'Seitenname (neu oder umbenennen)' }, notes: { type: 'string' }, template: { type: 'string' }, layout: { type: 'object' } } },
      execute(input) {
        const notes = [], pending = []; const s = S();
        let tree;
        if (input.layout) tree = toTree(input.layout, notes, pending);
        else if (input.template) { const tp = MK.catalog.templates.find(x => x.id === String(input.template)); if (!tp) throw new Error('Vorlage unbekannt: ' + input.template); tree = tp.tree(); }
        else throw new Error('layout oder template angeben');
        let p = input.page ? findPage(input.page) : null;
        if (input.page && !p) throw new Error('Seite nicht gefunden: ' + input.page);
        const lay = MK.layoutOf(tree);
        if (!p) { p = { id: MK.uid(), name: String(input.name || ('Seite ' + (s.pages.length + 1))), notes: String(input.notes || ''), layout: lay }; s.pages.push(p); }
        else { p.layout = lay; if (input.name) { p.name = String(input.name); if (p.dflt) delete p.dflt.name; } if (input.notes != null) p.notes = String(input.notes); }
        s.cur = p.id;
        afterWrite(p, pending, notes);
        return { ok: true, page: { id: p.id, name: p.name }, tiles: MK.leaves(p.layout).map(l => compactNode(l)), notes };
      } },
    { name: 'update_tile', description: 'Ändert eine Kachel per tile-ID: kind (Art wechseln), engine (Umsetzung: ck, native, custom, deneb; laut get_catalog), title, sub, scenario, roles (ersetzt nur die genannten Rollen; multiples schaltet Small Multiples ein, leere Liste aus), analysis (wird zusammengeführt), notes, content, link (Seiten-ID für Navigation/Drill).',
      inputSchema: { type: 'object', properties: { tile: { type: 'string' }, kind: { type: 'string' }, engine: { type: 'string', enum: ['ck', 'native', 'custom', 'deneb'] }, title: { type: 'string' }, sub: { type: 'string' }, scenario: { type: 'string' }, roles: { type: 'object' }, analysis: { type: 'object' }, notes: { type: 'string' }, content: { type: 'string' }, link: { type: 'string' } }, required: ['tile'] },
      execute(input) {
        const hit = findLeaf(String(input.tile)); if (!hit) throw new Error('Kachel nicht gefunden: ' + input.tile);
        const notes = []; const old = hit.leaf.visual || {}; const kind = input.kind || old.kind;
        if (!kind) throw new Error('Leere Kachel: kind angeben');
        if (!MK.catalog.byId[kind]) throw new Error('Art unbekannt: ' + kind);
        const v = Object.assign({}, old, { kind });
        if (input.kind && input.kind !== old.kind) { const def = MK.catalog.byId[kind]; v.engine = def.engine; const keep = {}; const sm = old.analysis && old.analysis.smallMultiples && MK.catalog.variantsFor(def); if (old.analysis && old.analysis.smallMultiples && !sm) { v.analysis = Object.assign({}, old.analysis); delete v.analysis.smallMultiples; notes.push(kind + ' kann keine Small Multiples, Option entfernt'); } Object.keys(old.roles || {}).forEach(k => { const r = def.roles.find(x => x.key === k) || (sm && k === 'multiples' ? { kind: 'column', max: 1 } : null); if (r) keep[k] = old.roles[k].filter(f => r.kind === 'any' || f.kind === r.kind).slice(0, r.max); }); v.roles = keep; }
        if (input.engine) { const def = MK.catalog.byId[kind]; if (!def.engines.includes(input.engine)) throw new Error(kind + ' gibt es nicht mit Umsetzung ' + input.engine + ' (möglich: ' + def.engines.join(', ') + ')'); v.engine = input.engine; }
        ['title', 'sub', 'scenario', 'notes', 'content', 'link'].forEach(k => { if (input[k] != null) { v[k] = String(input[k]); if (v.dflt) delete v.dflt[k]; } });
        if (input.analysis && typeof input.analysis === 'object') v.analysis = Object.assign({}, old.analysis || {}, input.analysis);
        let refs = null;
        if (input.roles) { refs = rolesToRefs(kind, input.roles, notes); if (refs.multiples) { const a = Object.assign({}, v.analysis || {}); if (refs.multiples.length) a.smallMultiples = true; else delete a.smallMultiples; v.analysis = a; } const cur = {}; Object.keys(v.roles || {}).forEach(k => { cur[k] = v.roles[k].map(f => f.table + '.' + f.name); }); v.roleRefs = Object.assign(cur, refs); }
        hit.leaf.visual = MK.normVisual(v);
        if (refs) checkResolved(hit.leaf.visual, refs, notes);
        S().cur = hit.page.id; afterWrite(hit.page, [], notes);
        return { ok: true, tile: compactNode(hit.leaf), notes };
      } },
    { name: 'split_tile', description: 'Teilt eine Kachel: dir "row" = nebeneinander, "col" = untereinander. Die neue Hälfte ist leer; Rückgabe ist die Seite mit den neuen tile-IDs.',
      inputSchema: { type: 'object', properties: { tile: { type: 'string' }, dir: { type: 'string', enum: ['row', 'col'] } }, required: ['tile', 'dir'] },
      execute(input) { const hit = findLeaf(String(input.tile)); if (!hit) throw new Error('Kachel nicht gefunden'); MK.gotoPage(hit.page.id); MK.splitLeaf(hit.leaf.id, input.dir === 'col' ? 'col' : 'row'); return { ok: true, layout: compactNode(findPage(hit.page.id).layout) }; } },
    { name: 'remove_tile', description: 'Entfernt eine Kachel; die Nachbarn füllen den Platz.',
      inputSchema: { type: 'object', properties: { tile: { type: 'string' } }, required: ['tile'] },
      execute(input) { const hit = findLeaf(String(input.tile)); if (!hit) throw new Error('Kachel nicht gefunden'); MK.gotoPage(hit.page.id); const r = MK.removeLeaf(hit.leaf.id); return { ok: true, result: r || 'removed' }; } },
    { name: 'delete_page', description: 'Löscht eine Seite (Name oder ID). Nur auf ausdrücklichen Wunsch.',
      inputSchema: { type: 'object', properties: { page: { type: 'string' } }, required: ['page'] },
      execute(input) { const s = S(); const p = findPage(input.page); if (!p) throw new Error('Seite nicht gefunden'); if (s.pages.length < 2) throw new Error('Die letzte Seite bleibt'); s.pages.splice(s.pages.indexOf(p), 1); if (s.cur === p.id) s.cur = s.pages[0].id; MK.commit(); return { ok: true }; } },
    { name: 'add_field', description: 'Merkt ein neues Feld vor, das es im Modell noch nicht gibt (z. B. eine Kennzahl). Danach lässt es sich als Tabelle[Feld] binden; der Export führt es als neu, dwg/te legen es an.',
      inputSchema: { type: 'object', properties: { table: { type: 'string' }, name: { type: 'string' }, kind: { type: 'string', enum: ['measure', 'column'] }, desc: { type: 'string', description: 'Fachliche Definition oder DAX-Idee' }, unit: { type: 'string' } }, required: ['table', 'name'] },
      execute(input) {
        const s = S(); const table = String(input.table).trim(), name = String(input.name).trim(); if (!table || !name) throw new Error('table und name nötig');
        if ((s.newFields || []).some(f => f.table === table && f.name === name)) return { ok: true, note: 'schon vorgemerkt' };
        const kind = input.kind === 'column' ? 'column' : 'measure'; const known = s.model.tables.some(tb => tb.name === table);
        s.newFields.push({ id: MK.uid(), name, table, kind, desc: String(input.desc || ''), open: '', unit: String(input.unit || ''), target: '', owner: '', source: 'Claude', isNew: true, type: kind === 'measure' ? 'measure' : '', newTable: !known || undefined });
        MK.syncFieldFlags(); MK.commit(); return { ok: true, ref: table + '[' + name + ']', newTable: !known };
      } },
    { name: 'set_frame', description: 'Rahmen und Bericht: name, target (pbi|app|wire), headerTitle, headerSub, headerOn, footerText, footerOn, filterOn, filterSide (left|right|top|burger), filterFields (["Tabelle[Spalte]"], ersetzt die Slicer), surface (Oberfläche), accent (#RRGGBB), defScenario, audience, purpose, decision.',
      inputSchema: { type: 'object', properties: { name: { type: 'string' }, target: { type: 'string' }, headerTitle: { type: 'string' }, headerSub: { type: 'string' }, headerOn: { type: 'boolean' }, footerText: { type: 'string' }, footerOn: { type: 'boolean' }, filterOn: { type: 'boolean' }, filterSide: { type: 'string' }, filterFields: { type: 'array', items: { type: 'string' } }, surface: { type: 'string' }, accent: { type: 'string' }, defScenario: { type: 'string' }, audience: { type: 'string' }, purpose: { type: 'string' }, decision: { type: 'string' } } },
      execute(i) {
        const s = S(), c = s.chrome, notes = [];
        if (i.target && i.target !== s.target && window.MK_APPMODE) window.MK_APPMODE.applyTarget(i.target, { defaults: true });
        if (i.name != null) { s.name = String(i.name); if (s.dflt) delete s.dflt.name; }
        const H = c.header, F = c.footer, FI = c.filter;
        if (i.headerTitle != null) { H.title = String(i.headerTitle); if (H.dflt) delete H.dflt.title; }
        if (i.headerSub != null) { H.sub = String(i.headerSub); if (H.dflt) delete H.dflt.sub; }
        if (i.headerOn != null) H.on = !!i.headerOn;
        if (i.footerText != null) { F.text = String(i.footerText); if (F.dflt) delete F.dflt.text; }
        if (i.footerOn != null) F.on = !!i.footerOn;
        if (i.filterOn != null) FI.on = !!i.filterOn;
        if (i.filterSide) FI.side = String(i.filterSide);
        if (Array.isArray(i.filterFields)) {
          FI.fields = [];
          i.filterFields.map(normRef).forEach(r => { const k = r.indexOf('.'); const tb = r.slice(0, k), nm = r.slice(k + 1); const T0 = s.model.tables.find(x => x.name === tb); const f = T0 && (T0.columns.find(x => x.name === nm) || T0.measures.find(x => x.name === nm)); const nf = (s.newFields || []).find(x => x.table === tb && x.name === nm); if (f || nf) FI.fields.push({ table: tb, name: nm, kind: (f || nf).kind, isNew: !f }); else notes.push('Slicer-Feld nicht im Modell: ' + r); });
        }
        if (i.surface && MK.surface && MK.surface.IDS.includes(i.surface)) { MK.surface.apply(s.design, i.surface); s.design.surface = i.surface; }
        if (i.accent && /^#[0-9a-f]{6}$/i.test(i.accent)) s.design.accent = i.accent.toUpperCase();
        if (i.defScenario) s.defScenario = String(i.defScenario);
        ['audience', 'purpose', 'decision'].forEach(k => { if (i[k] != null) s.report[k] = String(i[k]); });
        MK.commit(); return { ok: true, notes };
      } },
    { name: 'check_export', description: 'Baut die Export-Spec wie „Exportieren“ und liefert Fehler, Warnungen und Hinweise (mit tile-ID), Raster- und Barrierefreiheits-Befunde. Fehler und missingInModel (gebundene Felder, die das Modell nicht hat und nicht vorgemerkt sind) blockieren den Deploy.',
      execute: () => checkView() },
  ];

  const RULES = () => [
    'Du bist der Bau-Assistent in MockupKitchen byDatenWG, einem Werkzeug, in dem Power-BI-Berichte und Fabric Apps als Mockup skizziert werden. Aus dem Mockup entsteht eine Export-Spec (mockup-spec.json), die dwg und der Skill mockup-to-powerbi direkt in eine Fabric App und einen PBIP-Bericht übersetzen. Dein Ziel: ein Entwurf, der ohne Fehler exportiert und fachlich trägt.',
    'Arbeite mit den Werkzeugen direkt am Entwurf: get_report, get_model, get_catalog, get_templates lesen; build_page, update_tile, split_tile, remove_tile, add_field, set_frame, set_template, set_column_formats, suggest_dax schreiben; check_export prüft. Templates (P&L Statement und ChartKitchen) legst du mit set_template auf eine Kachel, danach die Felder auf das Modell umbinden. Bei Tabellen fragt der Mensch oft nach bedingter Formatierung je Spalte: dafür set_column_formats. Regeln: dataBars (Balken nach Betrag), colorScale (Grund nach Wert), icons (Ampel nach Vorzeichen), signColor (Schrift gut/schlecht), threshold (Schwelle steht in note, z. B. „unter -5 %“ oder „> 1.000“), background, bold (Summen). Die Fabric App (dwg) zeichnet alle Regeln nur in der nativen Tabelle (kind table mit engine native) und nur für gebundene Felder, nicht für Δ-Spalten; bei ChartKitchen- und P&L-Tabellen werden sie ein To-do. Im Power-BI-Bericht setzt dwg pbip pages in der nativen Tabelle Datenbalken, Farbskala, Vorzeichen, Schwellwert und Hintergrund; Symbole und Fett bleiben ein To-do. Wenn der Mensch die Formate in der App sehen will, stelle die Tabelle auf engine native um und binde die Abweichung als eigene Kennzahl. Small Multiples sind eine Option jeder Kachel mit Kategorieachse (Säulen, Balken, Linie, Wasserfall u. a., nicht Kreis, Karte, Treemap, Tacho, P&L): Rolle multiples mit einer Spalte binden (setzt analysis.smallMultiples), z. B. roles {multiples:["DimRegion[Region]"]}. Die feste Art multiples gibt es nur noch für alte Entwürfe; nimm lieber columns mit der Option. Feldparameter: analysis {fieldParam:true, fieldParamName}; die Achsenrolle nimmt dann mehrere Felder. Jede Änderung ist für den Menschen mit Strg+Z umkehrbar. Lösche nur, was er ausdrücklich nennt.',
    'Regeln: Binde nur Felder aus dem Modell (Tabelle[Feld]); fehlt eine Kennzahl, merke sie mit add_field vor und binde sie dann. Nutze bevorzugt ChartKitchen-Arten (engine ck) und IBCS-Notation: Szenarien AC (Ist), PL (Plan), PY (Vorjahr), FC (Forecast); Zeitverläufe als Säulen oder Linie über die Zeit, Strukturvergleiche als sortierte Balken, Abweichungen als Δ absolut und Δ %; ein KPI-Band oben, Detail unten. Höchstens etwa 6 bis 8 Kacheln je Seite. Titel kurz und fachlich, Einheit in sub (z. B. „in T€“). Pflichtrollen (*) immer belegen.',
    'Nach dem Bauen check_export aufrufen und Fehler beheben, bevor du fertig meldest. Antworte am Ende kurz in der Sprache des Menschen (' + (L() === 'en' ? 'Englisch' : 'Deutsch') + '), ohne Gedankenstriche: was du gebaut oder geändert hast, was offen ist (z. B. vorgemerkte Kennzahlen) und ob der Export bereit ist.',
    '',
    'Aktueller Entwurf:', JSON.stringify(reportView()).slice(0, 24000),
    '', 'Modell:', JSON.stringify(modelView(400)).slice(0, 16000),
    '', 'Visual-Arten (kind · engine · Rollen):', catalogView().kinds.map(k => `${k.kind} · ${k.engine} · ${k.roles}`).join('\n'),
  ].join('\n');

  // ------------------------------------------------------------------ Oberfläche
  const css = `
#mkc-fab{position:fixed;right:18px;bottom:18px;z-index:9000;display:flex;align-items:center;gap:8px;padding:10px 16px 10px 12px;border:0;border-radius:999px;background:#C25A2D;color:#fff;font:600 14px/1 Geist,system-ui,sans-serif;box-shadow:0 6px 22px rgba(15,30,46,.28);cursor:pointer}
#mkc-fab:focus-visible,#mkc button:focus-visible,#mkc textarea:focus-visible,#mkc input:focus-visible{outline:3px solid #0F1E2E;outline-offset:2px}
#mkc-fab svg{width:20px;height:20px}
#mkc{position:fixed;top:0;right:0;bottom:0;width:var(--mkc-w);z-index:900;display:none;flex-direction:column;background:#FAFAF7;color:#0F1E2E;border-left:1px solid #E1DFD6;font:14px/1.5 Geist,system-ui,sans-serif}
:root{--mkc-w:min(400px,100vw)}
html.mkc-dock .app{margin-right:var(--mkc-w)}
html.mkc-dock #stageInfo{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.mkc-att{display:inline-flex;align-items:center;gap:4px;font-size:12px}
@media (max-width:900px){html.mkc-dock .app{margin-right:0}#mkc{z-index:9001;box-shadow:-10px 0 40px rgba(15,30,46,.18)}}
#btnClaude{display:inline-flex;align-items:center;gap:6px;background:#0F1E2E;color:#fff;border-color:#0F1E2E}#btnClaude svg{width:15px;height:15px}#btnClaude[aria-pressed=true]{background:#C25A2D;border-color:#C25A2D}
dialog.mks .mkw-inner:has(.mkc4){max-width:1240px}.mks-cards.mkc4{grid-template-columns:repeat(5,minmax(0,1fr))}@media (max-width:1300px){.mks-cards.mkc4{grid-template-columns:repeat(3,minmax(0,1fr))}}@media (max-width:800px){.mks-cards.mkc4{grid-template-columns:1fr}}
.mkw-card.mkc-card .art svg{width:120px;height:120px}
#mkc .dirs{display:flex;flex-direction:column;gap:2px;margin:8px 0;max-height:260px;overflow:auto;border:1px solid #E1DFD6;border-radius:8px;background:#fff;padding:4px}
#mkc .dirs button{text-align:left;padding:8px 10px;border:0;border-radius:6px;background:transparent;color:#0F1E2E;font:14px/1.3 inherit;cursor:pointer;min-height:36px}
#mkc .dirs button:hover{background:#F4F4F1}#mkc .dirs button.pb{font-weight:600}#mkc .dirs button.pb::after{content:' · PBIP';color:#C25A2D;font-weight:500}
#mkc .cur{font-size:13px;color:#475569;overflow-wrap:anywhere;margin:0 0 10px}
#mkc .cur button{margin-left:6px;border:0;background:none;color:#C25A2D;font:600 13px inherit;cursor:pointer;text-decoration:underline}
#mkc.on{display:flex}
#mkc header{display:flex;align-items:center;gap:8px;padding:12px 14px;background:#0F1E2E;color:#fff;app-region:drag}
#mkc header b{font:600 16px/1 Geist,system-ui,sans-serif;flex:1}
#mkc header button{app-region:no-drag}
#mkc .tabs{display:flex;gap:2px;padding:8px 10px 0;border-bottom:1px solid #E1DFD6;background:#F4F4F1}
#mkc .tabs button{flex:1;padding:9px 8px;border:0;border-radius:8px 8px 0 0;background:transparent;color:#475569;font:600 13px/1.2 inherit;cursor:pointer}
#mkc .tabs button.on{background:#FAFAF7;color:#0F1E2E;box-shadow:inset 0 3px 0 #C25A2D}
#mkc .pane{flex:1;min-height:0;overflow:auto;padding:14px}
#mkc .msg{margin:0 0 10px;padding:10px 12px;border-radius:10px;white-space:pre-wrap;overflow-wrap:anywhere}
#mkc .msg.u{background:#0F1E2E;color:#fff;margin-left:36px}
#mkc .msg.a{background:#fff;border:1px solid #E1DFD6;margin-right:20px}
#mkc .msg.s{background:transparent;color:#475569;font-size:12.5px;padding:2px 4px;margin:0 0 6px}
#mkc .msg.e{background:#FBEAE4;border:1px solid #E8B9A6}
#mkc .chips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 12px}
#mkc .chips button{padding:7px 10px;border:1px solid #D9D6CB;border-radius:999px;background:#fff;color:#0F1E2E;font:13px/1.3 inherit;cursor:pointer;text-align:left}
#mkc .chips button:hover{border-color:#C25A2D}
#mkc form{display:flex;flex-direction:column;gap:8px;padding:10px 14px 14px;border-top:1px solid #E1DFD6;background:#F4F4F1}
#mkc textarea{width:100%;min-height:68px;max-height:200px;resize:vertical;padding:9px 10px;border:1px solid #CFCBBE;border-radius:8px;font:16px/1.4 inherit;background:#fff;color:#0F1E2E;box-sizing:border-box}
#mkc .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#mkc .btn{min-height:40px;padding:8px 14px;border-radius:8px;border:1px solid #CFCBBE;background:#fff;color:#0F1E2E;font:600 13.5px/1.2 inherit;cursor:pointer}
#mkc .btn.p{background:#C25A2D;border-color:#C25A2D;color:#fff}
#mkc .btn.d{background:#0F1E2E;border-color:#0F1E2E;color:#fff}
#mkc .btn:disabled{opacity:.5;cursor:default}
#mkc .ghost{min-height:36px;padding:6px 10px;border:1px solid rgba(255,255,255,.35);border-radius:8px;background:transparent;color:#fff;font:600 12.5px/1 inherit;cursor:pointer}
#mkc h3{font:600 15px/1.3 inherit;margin:0 0 6px}
#mkc p{margin:0 0 10px;color:#475569}
#mkc .box{padding:10px 12px;border-radius:10px;margin:0 0 12px;border:1px solid #E1DFD6;background:#fff}
#mkc .box.ok{border-color:#9FD3B3;background:#EEF8F1}
#mkc .box.bad{border-color:#E8B9A6;background:#FBEAE4}
#mkc .box ul{margin:6px 0 0;padding-left:18px}
#mkc label{display:block;font-size:12.5px;color:#475569;margin:8px 0 3px}
#mkc input[type=text]{width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #CFCBBE;border-radius:8px;font:16px/1.3 inherit;background:#fff;color:#0F1E2E}
#mkc pre{white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.45 'JetBrains Mono',ui-monospace,monospace;background:#0F1E2E;color:#E9EAEC;padding:10px;border-radius:8px;max-height:260px;overflow:auto}
#mkc label.chk{display:inline-flex;align-items:center;gap:6px;margin:0 0 0 auto;font-size:13px;color:#0F1E2E}#mkc label.chk input{width:18px;height:18px}
#mkc .stack{display:flex;flex-direction:column;gap:8px;margin:0 0 12px}
@media (prefers-reduced-motion:no-preference){#mkc.on{animation:mkcIn .18s ease-out}@keyframes mkcIn{from{transform:translateX(24px);opacity:.6}}}
@media print{#mkc,#mkc-fab{display:none!important}}`;
  document.head.append(el('style', { text: css }));

  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/></svg>';
  // Knopf in der Kopfleiste (vor „Export für Claude Code“); die Ecke bleibt nur als Rückfall ohne Kopfleiste
  const fab = el('button', { id: 'btnClaude', class: 'btn', type: 'button', 'aria-controls': 'mkc', 'aria-pressed': 'false', title: 'Claude' });
  fab.innerHTML = ICON; fab.append(el('span', { text: t('fab') }));
  const exp = $('#btnExport');
  if (exp && exp.parentNode) exp.parentNode.insertBefore(fab, exp); else { fab.id = 'mkc-fab'; document.body.append(fab); }
  const panel = el('aside', { id: 'mkc', 'aria-label': 'Claude' });
  document.body.append(panel);

  let tab = 'chat', turns = [], busy = null, log = [];
  const toggle = (on, keep) => {
    panel.classList.toggle('on', on); document.documentElement.classList.toggle('mkc-dock', on);
    fab.setAttribute('aria-pressed', on ? 'true' : 'false'); if (!keep) LS.set('dock', on ? '1' : '0');
    if (on) render();
    // Bühne an die neue Breite anpassen
    setTimeout(() => { try { window.dispatchEvent(new Event('resize')); if (MK.fitZoom) MK.fitZoom(); } catch (e) { /* nur Zoom */ } }, 30);
  };
  fab.onclick = () => toggle(!panel.classList.contains('on'));

  function render() {
    panel.textContent = '';
    const head = el('header', {}, [el('b', { text: t('title') })]);
    const inst = el('span', { id: 'mkc-inst' }); head.append(inst, el('button', { class: 'ghost', type: 'button', text: t('close'), onclick: () => toggle(false) }));
    panel.append(head);
    paintInstall(inst);
    const tabs = el('div', { class: 'tabs', role: 'tablist' }, [['chat', t('chat')], ['project', t('project')], ['deploy', t('deploy')]].map(([k, lbl]) => el('button', { type: 'button', role: 'tab', 'aria-selected': tab === k ? 'true' : 'false', class: tab === k ? 'on' : '', text: lbl, onclick: () => { tab = k; render(); } })));
    panel.append(tabs);
    if (tab === 'chat') renderChat(); else if (tab === 'project') renderProject(); else renderDeploy();
  }

  async function paintInstall(slot, cls) {
    if (!desktop || fsOk || !desktop.install) return;
    const st = await desktop.install.state().catch(() => 'unavailable');
    if (st !== 'available' && !(st === 'installed' && desktop.install.open)) return;
    const b = el('button', { class: cls || 'ghost', type: 'button', text: st === 'installed' ? t('open') : t('install') });
    b.onclick = () => desktop.install[st === 'installed' ? 'open' : 'request']().then(r => { if (r === 'installed') MK.toast(t('installed')); }).catch(e => MK.toast(t('err') + ': ' + e.message));
    slot.append(b);
  }

  // ---- Chat
  let logEl = null;
  let liveEl = null;   // Antwort, die gerade entsteht: Werkzeugzeilen kommen davor
  function addLog(kind, text) {
    const m = el('div', { class: 'msg ' + kind, text });
    const at = liveEl && kind === 's' ? log.findIndex(x => x.live) : -1;
    if (at >= 0) log.splice(at, 0, { kind, text }); else log.push({ kind, text });
    if (logEl) { if (at >= 0 && liveEl.parentNode === logEl) logEl.insertBefore(m, liveEl); else logEl.append(m); logEl.scrollTop = logEl.scrollHeight; }
    return m;
  }
  function renderChat() {
    const pane = el('div', { class: 'pane', 'aria-live': 'polite' }); logEl = pane;
    if (!log.length) pane.append(el('div', { class: 'msg a', text: sample ? t('hello') : t('off') }));
    log.forEach(x => { const m = el('div', { class: 'msg ' + x.kind, text: x.text }); if (x.link) { m.append(el('br'), el('a', { href: APP_URL, target: '_blank', rel: 'noopener', text: t('consentLink') })); } if (x.live && liveEl) { liveEl = m; } pane.append(m); });
    if (sample && !busy) {
      const chips = [['q1', () => ask(t('q1'))], ['c_ws', () => ask(t('p_ws'))], ['c_var', () => ask(t('p_var'))], ['c_img', () => (attach ? ask(t('p_img')) : pickImage(() => ask(t('p_img'))))], ['c_dax', () => ask(t('p_dax'))], ['c_ibcs', () => ask(t('p_ibcs'))], ['c_fix', () => ask(t('q2'))]];
      pane.append(el('div', { class: 'chips' }, chips.map(([k, fn]) => el('button', { type: 'button', text: t(k), onclick: fn }))));
    }
    panel.append(pane);
    const ta = el('textarea', { id: 'mkc-in', placeholder: t('ph'), 'aria-label': t('ph'), disabled: !sample });
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); form.requestSubmit(); } });
    const send = el('button', { class: 'btn p', type: 'submit', text: busy ? t('stop') : t('send'), disabled: !sample });
    const clear = el('button', { class: 'btn', type: 'button', text: t('clear'), onclick: () => { if (busy) busy.abort(); turns = []; log = []; render(); } });
    const img = canImg ? el('label', { class: 'chk' }, [el('input', { type: 'checkbox', checked: LS.get('img', '1') === '1', onchange: e => LS.set('img', e.target.checked ? '1' : '0') }), document.createTextNode(' ' + t('img'))]) : null;
    ta.addEventListener('paste', e => { const f = Array.from((e.clipboardData && e.clipboardData.files) || []).find(x => /^image\//.test(x.type)); if (f) { e.preventDefault(); setAttach(f); } });
    const att = canImg ? (attach ? el('span', { class: 'mkc-att' }, [document.createTextNode(t('img_on', { f: attach.name || 'Bild' }) + ' '), el('button', { type: 'button', class: 'btn sm', 'aria-label': t('img_rm'), title: t('img_rm'), text: '×', onclick: () => { attach = null; render(); } })])
      : el('button', { class: 'btn', type: 'button', text: t('img_add'), disabled: !sample, onclick: () => pickImage() })) : null;
    const form = el('form', {}, [ta, el('div', { class: 'row' }, [send, clear, att, img])]);
    form.addEventListener('submit', e => { e.preventDefault(); if (busy) { busy.abort(); return; } const q = ta.value.trim(); if (q) { ta.value = ''; ask(q); } });
    panel.append(form);
    pane.scrollTop = pane.scrollHeight;
  }
  // ---- Bild anhängen (Seite aus Bild): verkleinert auf höchstens 1600 px, damit es als Bild an Claude geht
  let attach = null;
  function setAttach(file) {
    if (!file || !/^image\//.test(file.type)) return Promise.resolve();
    return createImageBitmap(file).then(bm => {
      const k = Math.min(1, 1600 / Math.max(bm.width, bm.height)); const c = document.createElement('canvas'); c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k);
      c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
      return new Promise(res => c.toBlob(b => { attach = b; attach.name = file.name || 'Bild'; res(); }, 'image/png'));
    }).catch(() => { attach = file; }).then(() => render());
  }
  function pickImage(then) {
    const inp = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif' });
    inp.addEventListener('change', () => { const f = inp.files && inp.files[0]; if (f) setAttach(f).then(() => { if (then) then(); }); });
    inp.click();
  }
  const errText = e => ({ not_granted: t('denied'), sampling_disabled: t('off'), rate_limited: t('rate'), tools_unavailable: t('off') }[e && e.code] || (t('err') + (e && e.message ? ': ' + e.message : '')));
  // In der installierten App kann das Claude-Fenster die Freigabe-Frage für den Assistenten nicht immer zeigen
  // („This artifact asked you a question that can't be shown here“). Dann den Weg über den Browser auf der Seite zeigen.
  const APP_URL = 'https://claude.ai/artifact/CCuAaa4qXMfXgxruQn3ZY7';
  const installed = () => !!(desktop && desktop.fs);
  // Die erste Anfrage einer Sitzung fragt nach der Freigabe. Das Fenster zeigt die Frage nur, solange der Klick noch
  // frisch ist: deshalb geht die erste Anfrage ohne vorher gerendertes Seitenbild sofort raus.
  let warm = false;
  async function ask(q) {
    if (!sample || busy) return;
    if (!panel.classList.contains('on')) toggle(true);
    tab = 'chat'; turns.push({ role: 'user', content: q }); addLog('u', q);
    busy = new AbortController(); render();
    log.push({ kind: 'a', text: t('thinking'), live: true }); const live = el('div', { class: 'msg a', text: t('thinking') }); if (logEl) { logEl.append(live); logEl.scrollTop = logEl.scrollHeight; } liveEl = live; let answer = '';
    const tools = TOOLS.map(tl => ({ name: tl.name, description: tl.description, inputSchema: tl.inputSchema, execute: async (input, ctx) => {
      addLog('s', '› ' + tl.name + (input && (input.name || input.page || input.tile) ? ' · ' + (input.name || input.page || input.tile) : ''));
      if (ctx && ctx.signal && ctx.signal.aborted) throw new Error('abgebrochen');
      const r = await tl.execute(input || {}); return JSON.stringify(r).length > 30000 ? JSON.stringify(r).slice(0, 30000) : r;
    } }));
    try {
      const hist = turns.slice(-12); if (hist[0] && hist[0].role !== 'user') hist.shift();
      let images; const own = attach; attach = null;
      if (own) images = [own];
      else if (warm && canImg && LS.get('img', '1') === '1' && window.MK_PNG && window.MK_PNG.pagePng) { try { const b = await window.MK_PNG.pagePng(S().cur, { scale: 0.5 }); if (b) images = [b]; } catch (e) { /* ohne Bild */ } }
      let gotText = false; const hint = { kind: 'e', text: t('consent'), link: true }; const waitHint = installed() ? setTimeout(() => { if (!gotText && busy) { log.push(hint); render(); } }, 12000) : null;
      const r = await sample([{ role: 'user', content: RULES() + (own ? '\n\nBeigefügt: Bild, das der Mensch angehängt hat (Vorlage für die Seite).' : images ? '\n\nBeigefügt: Bild der aktuellen Seite, so wie sie im Mockup aussieht.' : '') }].concat(hist), { tools, cache: false, images, signal: busy.signal, onText: ({ text }) => { answer = text; if (!gotText && log.includes(hint)) { log.splice(log.indexOf(hint), 1); gotText = true; render(); } gotText = true; if (liveEl) liveEl.textContent = text; } }).finally(() => clearTimeout(waitHint));
      warm = true; answer = r.text; turns.push({ role: 'assistant', content: answer });
      log[log.findIndex(x => x.live)] = { kind: 'a', text: answer };
    } catch (e) {
      const idx = log.findIndex(x => x.live);
      if (e && e.code === 'cancelled') { if (idx >= 0) log[idx] = { kind: 's', text: e.text || '…' }; }
      else if (e && e.code === 'not_granted' && installed()) { const msg = t('consent'); if (idx >= 0) log[idx] = { kind: 'e', text: msg, link: true }; else log.push({ kind: 'e', text: msg, link: true }); }
      else { const msg = (e && e.text ? e.text + '\n\n' : '') + errText(e); if (idx >= 0) log[idx] = { kind: 'e', text: msg }; else log.push({ kind: 'e', text: msg }); }
      turns.pop();
    } finally { busy = null; liveEl = null; render(); }
  }

  // ---- Deploy
  function renderDeploy() {
    const pane = el('div', { class: 'pane' }); panel.append(pane); logEl = null;
    const c = checkView();
    pane.append(el('h3', { text: t('d_h') }), el('p', { text: t('d_lead', { sv: c.specVersion }) }));
    const errs = c.issues.filter(i => i.level === 'error'), warns = c.issues.filter(i => i.level === 'warn');
    const bad = errs.length || c.missingInModel.length;
    const box = el('div', { class: 'box ' + (bad ? 'bad' : 'ok') }, [el('b', { text: errs.length ? t('d_err', { n: errs.length }) : t('d_ready', { p: c.pages, v: c.tiles, h: c.hash }) })]);
    if (c.missingInModel.length) box.append(el('div', { text: t('d_miss', { n: c.missingInModel.length, l: c.missingInModel.slice(0, 6).join(', ') }) }));
    const list = errs.concat(warns).slice(0, 12); if (list.length) box.append(el('ul', {}, list.map(i => el('li', { text: (i.page ? i.page + ': ' : '') + i.text }))));
    if (warns.length && !errs.length) box.append(el('div', { text: t('d_warn', { n: warns.length }) }));
    pane.append(box);
    const st = el('div', { class: 'stack' });
    if ((bad || warns.length) && sample) st.append(el('button', { class: 'btn', type: 'button', text: t('d_fix'), onclick: () => ask(t('q2')) }));
    st.append(el('button', { class: 'btn p', type: 'button', text: t('d_zip'), onclick: () => { const b = $('#btnExpAll'); if (b) { if (!$('#dlgExport').open) $('#btnExport').click(); b.click(); } } }));
    st.append(el('button', { class: 'btn', type: 'button', text: t('d_json'), onclick: () => saveFile('mockup-spec.json', JSON.stringify(EX.buildSpec(), null, 2)) }));
    st.append(el('button', { class: 'btn', type: 'button', text: t('d_prompt'), onclick: e => MK.copyText(EX.buildPrompt(EX.buildSpec())).then(() => MK.toast(t('copied')), () => MK.toast(t('err'))) }));
    pane.append(st);
    pane.append(el('h3', { text: t('d_desk') }));
    if (!fsOk) {
      pane.append(el('p', { text: t('d_nodesk') }));
      if (desktop && desktop.permissions) { const b = el('button', { class: 'btn d', type: 'button', text: t('d_perm') }); b.onclick = () => desktop.permissions.request(['full-access']).then(r => { fsOk = r['full-access'] === 'granted' && !!desktop.fs; if (!fsOk) MK.toast(t('d_noperm')); render(); }).catch(e => MK.toast(e.message)); if (desktop.fs) pane.append(b); }
      const inst = el('div', { class: 'row' }); paintInstall(inst, 'btn d'); pane.append(inst);
      return;
    }
    const proj = { get value() { return LS.get('proj', ''); } };
    pane.append(el('p', { class: 'cur' }, [document.createTextNode(LS.get('proj', '') ? t('p_cur', { p: LS.get('proj', '') }) : t('p_none')), el('button', { type: 'button', text: t('p_change'), onclick: () => { tab = 'project'; render(); } })]));
    const dwg = el('input', { type: 'text', value: LS.get('dwg', 'dwg'), placeholder: 'dwg', 'aria-label': t('d_dwg') });
    dwg.onchange = () => LS.set('dwg', dwg.value.trim() || 'dwg');
    const out = el('pre', { hidden: true });
    const say = s => { out.hidden = false; out.textContent += s + '\n'; out.scrollTop = out.scrollHeight; };
    pane.append(el('label', { text: t('d_dwg') }), dwg);
    const row = el('div', { class: 'stack', style: 'margin-top:12px' });
    row.append(el('button', { class: 'btn d', type: 'button', text: t('d_write'), onclick: () => writeSpec(proj.value.trim()).then(r => say(t('wrote', { n: r.n, d: r.dir }))).catch(e => say(e.message)) }));
    const fix = el('button', { class: 'btn', type: 'button', hidden: true, text: t('d_fixdwg') });
    fix.onclick = () => ask(t('d_fixq') + '\n\n' + out.textContent.slice(-6000));
    row.append(el('button', { class: 'btn p', type: 'button', text: t('d_build'), onclick: () => { out.textContent = ''; fix.hidden = true; runDwg(proj.value.trim(), dwg.value.trim() || 'dwg', say).then(bad => { fix.hidden = !bad || !sample; }).catch(e => say(e.message)); } }));
    row.append(fix);
    row.append(el('button', { class: 'btn', type: 'button', text: t('d_show'), onclick: () => desktop.shell.showItemInFolder(outDir()).catch(e => say(e.message)) }));
    pane.append(row, out);

    // Deploy: erst --plan (ändert nichts), dann --yes nur nach Klick und nur mit genau den Angaben des Plans
    pane.append(el('h3', { text: t('dep_h'), style: 'margin-top:18px' }), el('p', { text: t('dep_hint') }));
    const ws = el('input', { type: 'text', value: LS.get('ws', ''), 'aria-label': t('dep_ws') });
    const wm = el('input', { type: 'text', value: LS.get('wsModel', ''), 'aria-label': t('dep_model') });
    const ra = el('input', { type: 'text', value: LS.get('rayfin', ''), 'aria-label': t('dep_app') });
    [[ws, 'ws'], [wm, 'wsModel'], [ra, 'rayfin']].forEach(([i, k]) => { i.onchange = () => { LS.set(k, i.value.trim()); go.disabled = true; planned = null; }; });
    pane.append(el('label', { text: t('dep_ws') }), ws, el('label', { text: t('dep_model') }), wm, el('label', { text: t('dep_app') }), ra);
    const dout = el('pre', { hidden: true }); const dsay = s => { dout.hidden = false; dout.textContent += s; dout.scrollTop = dout.scrollHeight; };
    let planned = null;
    const go = el('button', { class: 'btn d', type: 'button', disabled: true, text: t('dep_go', { w: '…' }) });
    const plan = el('button', { class: 'btn p', type: 'button', text: t('dep_plan') });
    plan.onclick = async () => {
      dout.textContent = ''; go.disabled = true; planned = null;
      const cmd = await deployCmd(proj.value.trim(), dwg.value.trim() || 'dwg', ws.value.trim(), wm.value.trim(), ra.value.trim()).catch(e => { dsay(e.message + '\n'); return null; });
      if (!cmd) return;
      plan.disabled = true; const code = await stream(cmd + ' --plan', proj.value.trim(), dsay); plan.disabled = false;
      if (code === 0) { planned = cmd; go.disabled = false; go.textContent = t('dep_go', { w: ws.value.trim() }); }
    };
    go.onclick = async () => { if (!planned) return; go.disabled = plan.disabled = true; dout.textContent = ''; await stream(planned + ' --yes', proj.value.trim(), dsay); planned = null; plan.disabled = false; go.textContent = t('dep_go', { w: '…' }); };
    pane.append(el('div', { class: 'stack', style: 'margin-top:12px' }, [plan, go]), dout);
  }
  async function deployCmd(proj, dwg, ws, wsModel, rayfin) {
    if (!proj) throw new Error(t('d_proj') + '?'); if (!ws) throw new Error(t('dep_ws') + '?');
    const spec = joinP(joinP(proj, 'mockup'), 'app-spec.json');
    if (!(await desktop.fs.exists(spec).catch(() => false))) throw new Error(t('dep_need'));
    const model = await findModelDir(proj).catch(() => null);
    const parts = [dwg, 'deploy', '--spec', q(spec), '--workspace', q(ws)];
    if (wsModel) parts.push('--model', q(wsModel));
    if (rayfin) parts.push('--app', q(rayfin)); else parts.push('--no-app');
    parts.push('--pbip', q(proj)); if (model) parts.push('--local-model', q(model));
    if (framed()) parts.push('--add-only');
    return parts.join(' ');
  }
  function stream(cmd, cwd, say) {
    return new Promise(res => {
      say('$ ' + cmd + '\n');
      let ch; try { ch = desktop.childProcess.spawn(cmd, [], { cwd, shell: true }); } catch (e) { say(e.message + '\n'); res(-1); return; }
      ch.stdout.on('data', say); ch.stderr.on('data', say);
      ch.on('error', e => { say(e.message + '\n'); res(-1); });
      ch.on('exit', code => { say('\nExit ' + code + '\n'); res(code); });
    });
  }

  const joinP = (a, b) => a.replace(/[\\/]+$/, '') + '/' + b;
  const parentP = a => { const x = a.replace(/[\\/]+$/, ''); const i = Math.max(x.lastIndexOf('/'), x.lastIndexOf('\\')); return i > 0 ? x.slice(0, i) : (i === 0 ? '/' : x); };
  const baseP = a => a.replace(/[\\/]+$/, '').split(/[\\/]/).pop();

  // ---- Projekt
  let browse = null;   // { path, entries }
  function renderProject() {
    const pane = el('div', { class: 'pane' }); panel.append(pane); logEl = null;
    pane.append(el('h3', { text: t('p_h') }));
    if (!desktop || !desktop.fs) { pane.append(el('p', { text: t('p_browser') })); const inst = el('div', { class: 'row' }); paintInstall(inst, 'btn d'); pane.append(inst); return; }
    pane.append(el('p', { text: t('p_lead') }));
    const proj = el('input', { type: 'text', value: LS.get('proj', ''), placeholder: '~/Projekte/Vertrieb', 'aria-label': t('d_proj') });
    proj.onchange = () => LS.set('proj', proj.value.trim());
    const out = el('p', { class: 'cur', role: 'status' });
    const st = el('div', { class: 'stack', style: 'margin-top:12px' });
    const busyDo = (b, fn) => async () => { b.disabled = true; out.textContent = ''; try { LS.set('proj', proj.value.trim()); out.textContent = await fn(proj.value.trim()); } catch (e) { out.textContent = t('err') + ': ' + (e.message || e); } finally { b.disabled = false; } };
    const bo = el('button', { class: 'btn p', type: 'button', text: t('p_open') }); bo.onclick = busyDo(bo, openProject);
    const bm = el('button', { class: 'btn', type: 'button', text: t('p_model') }); bm.onclick = busyDo(bm, async pth => { const n = await loadModel(pth); return n ? t('modelOk', { n }) : t('noModel'); });
    const bb = el('button', { class: 'btn', type: 'button', text: t('p_browse') });
    const box = el('div');
    const showDir = async pth => {
      box.textContent = '';
      let ents; try { ents = await desktop.fs.readdir(pth || '~'); } catch (e) { box.append(el('p', { class: 'cur', text: t('err') + ': ' + (e.message || e) })); return; }
      const dirs = ents.filter(e => e.isDirectory && !/^\./.test(e.name)).sort((a, b) => a.name.localeCompare(b.name));
      const isPb = dirs.some(e => /\.(Report|SemanticModel)$/i.test(e.name));
      const list = el('div', { class: 'dirs' }, [el('button', { type: 'button', text: '↑ ' + t('p_up'), onclick: () => showDir(parentP(pth || '~')) })].concat(dirs.filter(e => !/\.(Report|SemanticModel)$/i.test(e.name)).map(e => el('button', { type: 'button', text: '▸ ' + e.name, onclick: () => showDir(joinP(pth || '~', e.name)) }))));
      box.append(el('p', { class: 'cur', text: pth || '~' }), list);
      const pick = el('button', { class: 'btn ' + (isPb ? 'p' : ''), type: 'button', text: t('p_pick') + (isPb ? ' · PBIP' : ''), onclick: () => { proj.value = pth || '~'; LS.set('proj', proj.value); box.textContent = ''; } });
      box.append(pick);
    };
    bb.onclick = () => showDir(proj.value.trim() || '~');
    pane.append(el('label', { text: t('d_proj') }), proj, el('div', { class: 'row', style: 'margin-top:8px' }, [bb]), box);
    st.append(bo, bm); pane.append(st, out);
    renderFabricPull(pane, proj, out, busyDo);
  }
  // „Aus Fabric holen“: `dwg fabric pull` legt Bericht und Modell als PBIP ab, danach wie „Projekt öffnen“
  function renderFabricPull(pane, proj, out, busyDo) {
    if (!desktop.childProcess) return;
    pane.append(el('h3', { text: t('f_h'), style: 'margin-top:18px' }), el('p', { text: t('f_lead') }));
    const ws = el('input', { type: 'text', value: LS.get('fabWs', LS.get('ws', '')), 'aria-label': t('f_ws') });
    const rep = el('input', { type: 'text', value: LS.get('fabRep', ''), 'aria-label': t('f_rep') });
    const dst = el('input', { type: 'text', value: '', placeholder: '~/Projekte/Fabric-…', 'aria-label': t('f_out') });
    const b = el('button', { class: 'btn p', type: 'button', text: t('f_go') });
    b.onclick = busyDo(b, () => fabricPull(ws.value.trim(), rep.value.trim(), dst.value.trim(), o => { proj.value = o; }));
    pane.append(el('label', { text: t('f_ws') }), ws, el('label', { text: t('f_rep') }), rep, el('label', { text: t('f_out') }), dst, el('div', { class: 'stack', style: 'margin-top:12px' }, [b]));
  }
  const slugP = s => String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w.-]+/g, '-').replace(/^-+|-+$/g, '') || 'Bericht';
  async function fabricPull(ws, rep, dst, setProj) {
    if (!ws) throw new Error(t('f_ws') + '?'); if (!rep) throw new Error(t('f_rep') + '?');
    LS.set('fabWs', ws); LS.set('fabRep', rep);
    const outDir = dst || '~/Projekte/Fabric-' + slugP(rep);
    MK.toast(t('f_busy', { r: rep, w: ws }));
    const cmd = `${LS.get('dwg', 'dwg')} fabric pull --workspace ${q(ws)} --report ${q(rep)} --out ${q(outDir)} --json`;
    const x = await desktop.childProcess.exec(cmd, { timeout: 600000 }).catch(e => ({ code: -1, stderr: e.message }));
    let r = null; try { if (x.code === 0) r = JSON.parse(x.stdout); } catch (e) { r = null; }
    if (!r || !r.out) throw new Error(t('f_err', { e: String(x.stderr || '').trim().split('\n').pop() || x.code }));
    LS.set('proj', r.out); LS.set('ws', ws); setProj(r.out);
    if (r.model) LS.set('wsModel', baseP(r.model).replace(/\.SemanticModel$/i, ''));
    stdNext = true;
    const msg = await openProject(r.out);
    if (MK.state) { MK.state.source = Object.assign({}, MK.state.source || {}, { fabric: { workspace: ws, report: rep, notes: r.notes || [] } }); MK.commit(); if (MK.markClean) MK.markClean(); }
    return [t('f_done', { o: r.out }), msg].concat(r.notes || []).join(' · ');
  }
  // Ordner als FileSystemDirectoryHandle-Ersatz über desktop.fs, damit MK_PBIR.readDir ihn lesen kann
  function fsDir(path, name) {
    return {
      kind: 'directory', name: name || baseP(path),
      async getDirectoryHandle(n) { const p = joinP(path, n); const s = await desktop.fs.stat(p); if (!s.isDirectory) throw new Error('ENOTDIR: ' + n); return fsDir(p, n); },
      async getFileHandle(n) { const p = joinP(path, n); const s = await desktop.fs.stat(p); if (!s.isFile) throw new Error('EISDIR: ' + n); return { kind: 'file', name: n, getFile: async () => new File([await desktop.fs.readFile(p, 'utf8')], n) }; },
      async *entries() { for (const e of await desktop.fs.readdir(path)) yield [e.name, e.isDirectory ? fsDir(joinP(path, e.name), e.name) : { kind: 'file', name: e.name }]; },
    };
  }
  async function openProject(pth) {
    if (!pth) throw new Error(t('d_proj') + '?');
    const ents = await desktop.fs.readdir(pth);
    // Fabric App (Rayfin): rayfin/rayfin.yml bzw. packages/frontend
    if (ents.some(e => e.isDirectory && (e.name === 'rayfin' || e.name === 'packages')) && window.MK_RAYFIN) return openRayfin(pth);
    const hasRep = ents.some(e => e.isDirectory && /\.Report$/i.test(e.name)) || ents.some(e => e.isDirectory && e.name === 'definition');
    const hasSm = ents.some(e => e.isDirectory && /\.SemanticModel$/i.test(e.name));
    if (!hasRep && !hasSm) return t('p_nothing');
    if (!hasRep) { const n = await loadModel(pth); return n ? t('p_noRep') : t('noModel'); }
    const res = await window.MK_PBIR.readDir(fsDir(pth));
    if (!res || !res.pages || !res.pages.length) throw new Error('0 Seiten');
    MK.reset();
    const mn = hasSm ? await loadModel(pth) : null;
    window.MK_PBIR.applyTo(MK, res);
    const S0 = MK.state; const nm = res.name || baseP(pth);
    if (nm) { S0.name = nm; if (S0.dflt) delete S0.dflt.name; }
    MK.commit(); if (MK.markClean) MK.markClean();
    const pn = $('#projName'); if (pn) pn.value = S0.name;
    const msg = t('p_done', { n: nm, p: res.pages.length, m: mn ? t('p_doneM', { t: (S0.model.tables || []).length }) : '' });
    MK.toast(msg);
    // Einstieg „Bestehendes Projekt“ (0.16.0): nach dem Einlesen gleich der Dialog „In DatenWG-Standards bringen“
    if (stdNext && window.MK_STD) { stdNext = false; window.MK_STD.open({ report: nm }); }
    return msg;
  }
  // Fabric App: von dwg gebaut → exakt über `dwg mockup export --app … --out -` (Formatbereich und Kachelarten wie dwg),
  // sonst (fremde App oder dwg fehlt) MK_RAYFIN liest den Ordner, genähert. Danach der Dialog „In DatenWG-Standards bringen“.
  async function openRayfin(pth) {
    const dwgApp = await desktop.fs.exists(joinP(pth, 'packages/frontend/src/dwg/apps')).catch(() => false);
    let r = null;
    if (dwgApp && desktop.childProcess) {
      const model = await findModelDir(pth).catch(() => null);
      const cmd = `${LS.get('dwg', 'dwg')} mockup export --app ${q(pth)} --out - --json` + (model ? ` --model ${q(model)}` : '');
      const x = await desktop.childProcess.exec(cmd, { cwd: pth, timeout: 120000 }).catch(e => ({ code: -1, stderr: e.message }));
      try { if (x.code === 0) { const j = JSON.parse(x.stdout); if (j && j.state && Array.isArray(j.state.pages)) r = j; } } catch (e) { r = null; }
      if (!r) MK.toast(t('p_rayDwg', { e: String(x.stderr || '').trim().split('\n').pop() || x.code }));
    }
    let nm, hints, kind;
    if (r) {
      MK.state = r.state; const S0 = MK.state;
      S0.source = Object.assign({}, S0.source || {}, { rayfin: { name: S0.name, kind: 'dwg' } });
      S0.pages.forEach(p => { p.rayfin = { kind: 'dwg', file: null, page: p.name }; });
      MK.commit(); if (MK.markClean) MK.markClean();
      nm = S0.name; kind = 'dwg'; hints = (r.hints || []).map(text => ({ code: 'dwg', text }));
      hints.unshift({ code: 'dwg', text: t('p_rayExact') });
    } else {
      const res = await window.MK_RAYFIN.importDir(fsDir(pth), { open: false });
      nm = res.name; kind = res.kind; hints = res.hints;
    }
    const pn = $('#projName'); if (pn) pn.value = MK.state.name;
    const msg = t('p_rayDone', { n: nm, p: MK.state.pages.length, k: kind === 'dwg' ? 'dwg' : t('p_rayApprox') });
    MK.toast(msg);
    if (window.MK_STD) { stdNext = false; window.MK_STD.open({ report: nm, hints }); }
    return msg;
  }
  // Einstieg „Bestehendes Projekt“: in der Desktop-App über den Projektordner (desktop.fs), sonst wie im Browser
  let stdNext = false;
  if (window.MK_START) window.MK_START.openExisting = () => {
    if (desktop && desktop.fs) { stdNext = true; tab = 'project'; toggle(true); return; }
    if (window.MK_STD && window.MK_STD.pickAndImport) window.MK_STD.pickAndImport();
  };

  // ---- Startdialog: vierter Weg „Mit Claude bauen“
  const START_ART = '<svg viewBox="0 0 220 120" width="220" height="120"><rect x="30" y="12" width="120" height="96" rx="6" fill="#fff" stroke="#8A8F98"/><g fill="#EEF4F2"><rect x="38" y="22" width="32" height="18" rx="2"/><rect x="74" y="22" width="32" height="18" rx="2"/><rect x="110" y="22" width="32" height="18" rx="2"/><rect x="38" y="46" width="104" height="54" rx="2"/></g><rect x="120" y="30" width="76" height="80" rx="6" fill="#0F1E2E"/><rect x="128" y="40" width="54" height="8" rx="4" fill="#C25A2D"/><rect x="134" y="54" width="54" height="8" rx="4" fill="#FAFAF7"/><rect x="128" y="68" width="44" height="8" rx="4" fill="#C25A2D"/><rect x="128" y="94" width="60" height="9" rx="4" fill="#FAFAF7" opacity=".6"/></svg>';
  function addStartCard() {
    const cards = document.querySelector('dialog .mks-cards');
    if (!cards || !sample || cards.querySelector('.mkc-card')) return;
    const c = el('button', { type: 'button', class: 'mkw-card mkc-card', 'data-mkc': '1' });
    c.innerHTML = '<span class="tick">✓</span><span class="art">' + START_ART + '</span>';
    c.append(el('b', { text: t('start_t') }), el('p', { text: t('start_s') }), el('span', { class: 'badge fit', text: t('start_b') }));
    cards.classList.add('mkc4'); cards.append(c);
    const lead = cards.parentNode && cards.parentNode.querySelector('.lead'); if (lead) lead.textContent = lead.textContent.replace(/^(Drei|Vier) Wege/, m => m.startsWith('Drei') ? 'Vier Wege' : 'Fünf Wege').replace(/^(Three|Four) ways/, m => m.startsWith('Three') ? 'Four ways' : 'Five ways');
  }
  new MutationObserver(() => addStartCard()).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('click', e => {
    const c = e.target && e.target.closest ? e.target.closest('[data-mkc]') : null; if (!c) return;
    e.preventDefault(); e.stopPropagation();
    const dlg = c.closest('dialog'); const x = dlg && dlg.querySelector('#mksClose'); if (x) x.click(); else if (dlg) dlg.close();
    tab = 'chat'; toggle(true); setTimeout(() => { const ta = $('#mkc-in'); if (ta) ta.focus(); }, 60);
  }, true);
  async function findModelDir(proj) {
    if (!proj) return null;
    const ents = await desktop.fs.readdir(proj);
    const sm = ents.find(e => e.isDirectory && /\.SemanticModel$/i.test(e.name)); return sm ? joinP(proj, sm.name) : null;
  }
  async function loadModel(proj) {
    LS.set('proj', proj); const dir = await findModelDir(proj); if (!dir) return null;
    const files = []; const walk = async (d, rel) => { for (const e of await desktop.fs.readdir(d)) { const p = joinP(d, e.name); if (e.isDirectory) await walk(p, rel + e.name + '/'); else if (/\.tmdl$/i.test(e.name)) { const txt = await desktop.fs.readFile(p, 'utf8'); const f = new File([txt], e.name); try { Object.defineProperty(f, 'webkitRelativePath', { value: rel + e.name }); } catch (x) { /* nur Name */ } files.push(f); } } };
    await walk(joinP(dir, 'definition'), dir.split(/[\\/]/).pop() + '/definition/').catch(() => walk(dir, ''));
    const ok = await MK.ingestTmdlFiles(files, { source: dir.split(/[\\/]/).pop() });
    return ok ? dir.split(/[\\/]/).pop() : null;
  }
  async function writeSpec(proj) {
    if (!proj) throw new Error(t('d_proj') + '?');
    LS.set('proj', proj); const dir = joinP(proj, 'mockup'); await desktop.fs.mkdir(dir, { recursive: true });
    const spec = EX.buildSpec();
    const files = [['mockup-spec.json', JSON.stringify(spec, null, 2)], ['AGENT-BRIEF.md', EX.buildBrief(spec)], ['WORKSHOP-DOKU.md', EX.buildDocs(spec)], ['claude-prompt.txt', EX.buildPrompt(spec)]];
    if (spec.meta.target !== 'app') S().pages.forEach(p => files.push([EX.pbirName(p), JSON.stringify(EX.buildPbir(spec, p.id), null, 2)]));
    files.push([String(S().name || 'entwurf').replace(/[\\/:*?"<>|]+/g, '_') + '.mockup.json', JSON.stringify(S(), null, 2)]);
    for (const [n, d] of files) await desktop.fs.writeFile(joinP(dir, n), d, 'utf8');
    return { n: files.length, dir };
  }
  // Gerahmte Seiten (aus „In DatenWG-Standards bringen“) kommen neben die alten: dwg schreibt nur neue Seiten.
  const framed = () => ((S() || {}).pages || []).some(p => p && p.framedFrom);
  const q = s => /^[\w./~:\\-]+$/.test(s) ? s : '"' + String(s).replace(/(["\\$`])/g, '\\$1') + '"';
  async function runDwg(proj, dwg, say) {
    const w = await writeSpec(proj); say(t('wrote', { n: w.n, d: w.dir }));
    const model = await findModelDir(proj).catch(() => null);
    const steps = [
      `${dwg} mockup import --in ${q(joinP(w.dir, 'mockup-spec.json'))} --out ${q(joinP(w.dir, 'app-spec.json'))}` + (model ? ` --model ${q(model)}` : ''),
      `${dwg} check --spec ${q(joinP(w.dir, 'app-spec.json'))}` + (model ? ` --model ${q(model)}` : ''),
    ];
    let bad = false;
    for (const cmd of steps) {
      say('$ ' + cmd);
      const r = await desktop.childProcess.exec(cmd, { cwd: proj, timeout: 120000 });
      if (r.stdout) say(r.stdout.trim()); if (r.stderr) say(r.stderr.trim());
      if (r.code !== 0) { say('Exit ' + r.code); bad = true; if (cmd.includes('mockup import')) return bad; }
    }
    say(t('d_cmd')); say(`${dwg} deploy --spec ${q(joinP(w.dir, 'app-spec.json'))} --workspace <Workspace>` + (framed() ? ' --add-only' : '') + ' --plan');
    return bad;
  }

  // ------------------------------------------------------------------ Start
  (async () => {
    [desktop, sample, downloads] = await Promise.all([use('desktop'), use('sample'), use('downloads')]);
    if (desktop && desktop.fs && desktop.permissions) {
      const st = await desktop.permissions.state('full-access').catch(() => 'unavailable');
      fsOk = st === 'granted' || st === 'prompt';
      try { await desktop.window.setOptions({ width: 1440, height: 900, minWidth: 1024, minHeight: 640 }); } catch (e) { /* Fenster wie es ist */ }
      try { desktop.app.dock.setIcon(drawIcon()).catch(() => {}); } catch (e) { /* Standardsymbol */ }
    }
    if (sample && sample.limits) { const lim = await sample.limits().catch(() => null); if (lim && !lim.tools) sample = null; canImg = !!(lim && lim.images); }
    if (desktop && desktop.fs) {
      const ob = el('button', { class: 'btn hide-present', type: 'button', id: 'btnOpenProject', text: '⇄ ' + t('tb_open'), onclick: () => { tab = 'project'; toggle(true); } });
      const anchor = $('#btnOpen'); if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(ob, anchor);
    }
    addStartCard();
    if (sample && LS.get('dock', '1') === '1') toggle(true, true);
    else if (panel.classList.contains('on')) render();
  })();

  function drawIcon() {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#0F1E2E'; g.beginPath(); g.roundRect(8, 8, 240, 240, 52); g.fill();
    const tiles = [[40, 44, 52, 36, '#C25A2D'], [102, 44, 52, 36, '#FAFAF7'], [164, 44, 52, 36, '#FAFAF7'], [40, 92, 114, 120, '#FAFAF7'], [164, 92, 52, 120, '#FAFAF7']];
    tiles.forEach(([x, y, w, h, col]) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, 8); g.fill(); });
    g.fillStyle = '#C25A2D'; [[56, 170, 16, 30], [80, 150, 16, 50], [104, 130, 16, 70], [128, 160, 16, 40]].forEach(([x, y, w, h]) => g.fillRect(x, y, w, h));
    g.fillStyle = '#0F1E2E'; [[176, 110, 28, 8], [176, 128, 22, 8], [176, 146, 26, 8], [176, 164, 18, 8]].forEach(([x, y, w, h]) => g.fillRect(x, y, w, h));
    return c.toDataURL('image/png');
  }

  // ---- Kachel-Optionen kommen aus dem Kern (assets/mockup/tile-options.js)
  const TO = window.MK_TILEOPT || null;
  const TABLE_KINDS = TO ? TO.TABLE_KINDS : [], CF_RULES = TO ? TO.CF_RULES : [];
  const switchTemplate = (n, id) => TO.switchTemplate(n, id), tableColumns = v => TO.tableColumns(v), setColumnFormats = (v, l) => TO.setColumnFormats(v, l), templatesView = () => TO.templates();

  TOOLS.push({ name: 'suggest_dax', description: 'Hängt einen DAX-Vorschlag als Kommentar an eine Kennzahl (Feld-Metadaten, im Export als daxComment). Ändert das Modell nicht. field als "Tabelle[Feld]", dax = Formel, comment = kurze Erklärung oder Annahme.',
    inputSchema: { type: 'object', properties: { field: { type: 'string' }, dax: { type: 'string' }, comment: { type: 'string' } }, required: ['field', 'dax'] },
    execute(input) {
      const r = normRef(input.field); const k = r.indexOf('.'); if (k < 1) throw new Error('field als Tabelle[Feld] angeben');
      const tb = r.slice(0, k), nm = r.slice(k + 1); const s = S();
      const known = s.model.tables.some(x => x.name === tb && (x.measures.some(m => m.name === nm) || x.columns.some(c => c.name === nm))) || (s.newFields || []).some(f => f.table === tb && f.name === nm);
      if (!known) throw new Error('Feld unbekannt: ' + input.field + '. Erst mit add_field vormerken.');
      const m = Object.assign({}, s.fieldMeta[r] || {}); m.daxNote = (input.comment ? String(input.comment).trim() + '\n' : '') + String(input.dax).trim(); s.fieldMeta[r] = m;
      MK.commit(); return { ok: true, field: tb + '[' + nm + ']' };
    } });

  if (TO) TOOLS.push(
    { name: 'get_templates', description: 'Alle Visual-Templates von P&L Statement byDatenWG und ChartKitchen byDatenWG: id, visual, kind (Kachel-Art), title, use (wofür). Mit set_template auf eine Kachel legen.',
      execute: () => templatesView() },
    { name: 'set_template', description: 'Legt ein Template (id aus get_templates) auf eine Kachel oder nimmt es mit template "" weg. Die Kachel wechselt auf die Art des Templates; gebundene Felder bleiben, soweit die Rolle dort existiert, der eigene Titel bleibt.',
      inputSchema: { type: 'object', properties: { tile: { type: 'string' }, template: { type: 'string' } }, required: ['tile', 'template'] },
      execute(input) {
        const hit = findLeaf(String(input.tile)); if (!hit) throw new Error('Kachel nicht gefunden: ' + input.tile);
        const r = switchTemplate(hit.leaf, String(input.template || '').trim()); const notes = [];
        if (r.visual) { const miss = []; Object.values(r.visual.roles || {}).forEach(l => (l || []).forEach(f => { if (MK.fieldStatus(f) === 'missing') miss.push(ref(f)); })); if (miss.length) notes.push('Template-Felder fehlen im Modell, bitte umbinden: ' + miss.join(', ')); }
        S().cur = hit.page.id; afterWrite(hit.page, [], notes);
        return { ok: true, kept: r.kept, tile: compactNode(hit.leaf), notes };
      } },
    { name: 'set_column_formats', description: 'Bedingte Formatierung je Spalte einer Tabellenkachel (' + TABLE_KINDS.join(', ') + '). formats ersetzt die Liste: [{field: "Tabelle[Feld]" oder "Δ abs" / "Δ %", rule: ' + CF_RULES.join('|') + ', note: Detail wie Schwellwerte oder Farben}]. Leere Liste entfernt alles.',
      inputSchema: { type: 'object', properties: { tile: { type: 'string' }, formats: { type: 'array', items: { type: 'object', properties: { field: { type: 'string' }, rule: { type: 'string', enum: CF_RULES }, note: { type: 'string' } }, required: ['field', 'rule'] } } }, required: ['tile', 'formats'] },
      execute(input) {
        const hit = findLeaf(String(input.tile)); if (!hit || !hit.leaf.visual) throw new Error('Kachel nicht gefunden oder leer: ' + input.tile);
        const v = hit.leaf.visual; if (!TABLE_KINDS.includes(v.kind)) throw new Error('Spaltenformate nur für Tabellen: ' + TABLE_KINDS.join(', '));
        const known = tableColumns(v).map(c => c.field); const notes = [];
        const list = (input.formats || []).map(c => Object.assign({}, c, { field: /^Δ/.test(String(c.field)) ? String(c.field) : (n => { const k = n.indexOf('.'); return k > 0 ? n.slice(0, k) + '[' + n.slice(k + 1) + ']' : n; })(normRef(c.field)) }));
        list.forEach(c => { if (!known.includes(c.field)) notes.push('Spalte ' + c.field + ' ist nicht gebunden und wurde übergangen (vorhanden: ' + known.join(', ') + ')'); });
        const saved = setColumnFormats(v, list.filter(c => known.includes(c.field))); S().cur = hit.page.id; MK.commit();
        return { ok: true, columnFormats: saved, notes };
      } },
  );

  window.MK_CLAUDE = { tools: TOOLS, ask, saveFile, reportView, checkView };
})();
