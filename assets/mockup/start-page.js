/* MockupKitchen · Einstieg (ab 0.13.2)
 *
 * Ganzseitige Auswahl vor dem Start-Assistenten, beim Öffnen und über „Neu": vier gleichwertige Wege (ab 0.16.0).
 *   1. Weiterarbeiten: der zuletzt bearbeitete Stand (localStorage) bleibt; dazu eine andere Projektdatei öffnen.
 *      Ohne gespeicherten Stand heißt die Karte „Projektdatei öffnen“ (nur .mockup.json).
 *   2. Neu mit dem Assistenten (setup-wizard.js). Abbrechen im Assistenten führt hierher zurück.
 *   3. Direkt ins ganze Kitchen: leere Seite oder Beispielseite, Einfach-Modus aus, keine Fragen.
 *   4. Bestehendes Projekt (0.16.0): Projektordner (PBIP oder Fabric App) einlesen, danach der Dialog „In DatenWG-Standards
 *      bringen“ (standards.js). Unter „Technische Details“ liest „Ohne Standards einlesen …“ den Ordner 1:1 ein (mit Live-Helfer:
 *      verbinden). Fehler stehen in Alltagssprache im Kasten der Karte (MK_STD.errText), nicht als Meldung hinter dem Dialog.
 *      Ohne Ordnerzugriff im Browser (nur Chrome und Edge) ist der Knopf aus. Die Claude-App setzt MK_START.openExisting und liest
 *      den Ordner über desktop.fs.
 * Ist ein gespeicherter Stand da, ist „Weiterarbeiten" vorgewählt, sonst der Assistent. Die Reihenfolge der Karten bleibt.
 * „Beim Start nicht mehr zeigen" merkt sich der Browser (mockupkitchen.start.v1); über „Neu" bleibt der Einstieg erreichbar.
 *
 * Lädt nach setup-wizard.js und nutzt dessen Stil (Klassen mkw-*). Spec und Export bleiben unverändert.
 * API: window.MK_START = { open(mode), choices(ctx), LS }. Ohne DOM (Node-Test) gibt es nur choices().
 */
(function () {
  'use strict';
  if (window.MK_START) return;
  const MK = window.MK, I = window.MK_I18N, WZ = window.MK_WIZARD;
  if (!MK || !I || !WZ) return;
  const t = (k, v) => I.t(k, v);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = 'mockupkitchen.start.v1';
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* privat */ } };

  // ------------------------------------------------------------------ Texte
  Object.assign(I.dict.de, {
    'tip.new': 'Einstieg: weiterarbeiten oder eine Projektdatei öffnen, neu mit dem Assistenten, direkt ins ganze Kitchen oder ein bestehendes Projekt einlesen. Ein geänderter Entwurf wird erst nach Rückfrage ersetzt.',
    'mks.brand': 'MockupKitchen', 'mks.brandSub': 'Power-BI- und Fabric-App-Mockups',
    'mks.q': 'Wie möchtest du starten?', 'mks.lead': 'Vier Wege, alle führen in denselben Editor. Über „Neu“ kommst du jederzeit hierher zurück.',
    'mks.close': 'Schließen, zum Editor',
    'mks.c.resume': 'Weiterarbeiten', 'mks.c.resume.sub': 'Am zuletzt bearbeiteten Stand weitermachen. Er liegt in diesem Browser.',
    'mks.c.resumeNew': 'Den aktuellen Entwurf weiterbearbeiten. Er bleibt, wie er ist.',
    'mks.c.open': 'Projektdatei öffnen', 'mks.c.open.sub': 'Einen gespeicherten Arbeitsstand öffnen (Datei .mockup.json).',
    'mks.c.wizard': 'Neu mit dem Assistenten', 'mks.c.wizard.sub': 'Sieben kurze Fragen: Ziel, Auflösung, Daten, Use Case, 1 bis 6 Seiten, Filter, Oberfläche. Danach steht das Grundgerüst.',
    'mks.c.kitchen': 'Direkt ins ganze Kitchen', 'mks.c.kitchen.sub': 'Ohne Fragen, alle Optionen sichtbar. Du baust die Seiten selbst.',
    'mks.meta': '{p} Seite(n) · {n} Kachel(n) · {t}', 'mks.metaModel': 'Modell „{m}“',
    'mks.badge.first': 'gut für den Anfang', 'mks.badge.all': 'Einfach-Modus aus',
    'mks.x.resume': 'Oder etwas anderes öffnen', 'mks.x.open.t': 'Einen Power-BI-Bericht oder eine Fabric App einlesen?', 'mks.x.open.go': 'Zu „Bestehendes Projekt“',
    'mks.x.kitchen': 'Womit beginnt die erste Seite?',
    'mks.file': 'Projektdatei öffnen …', 'mks.fileOther': 'Andere Projektdatei öffnen …',
    'mks.report': 'Ohne Standards einlesen …', 'mks.reportTip': 'Liest Seiten und Kacheln 1:1 ein, ohne Vorschläge. Das Modell kommt mit, wenn der Ordner ein *.SemanticModel enthält. Die Dateien bleiben im Browser.',
    'mks.reportLive': 'Mit Live-Verbindung: der Ordner bleibt verbunden.', 'mks.reportNo': 'Projektordner einlesen braucht Chrome oder Edge.',
    'mks.k.empty': 'Leere Seite', 'mks.k.empty.sub': '2 × 2 leere Kacheln', 'mks.k.sample': 'Beispielseite', 'mks.k.sample.sub': 'Kennzahlen, Hauptgrafik, Details',
    'mks.go.resume': '„{n}“ weiterbearbeiten', 'mks.go.open': 'Projektdatei öffnen …', 'mks.go.wizard': 'Assistent starten',
    'mks.go.kitchen': 'Ins Kitchen', 'mks.go.kitchenReplace': 'Entwurf ersetzen und ins Kitchen',
    'mks.hide': 'Beim Start nicht mehr zeigen', 'mks.hideTip': 'Über „Neu“ bleibt der Einstieg erreichbar.',
    'mks.done.kitchen': 'Alle Optionen sichtbar. Der Schalter „Einfach“ im Menü „Mehr“ blendet sie wieder aus.',
    'mks.done.report': 'Bericht „{n}“ eingelesen: {p} Seite(n)', 'mks.done.reportModel': 'Bericht „{n}“ eingelesen: {p} Seite(n), Modell mit {m} Tabellen',
    'mks.report.noModel': 'Kein Modell im Ordner: für die Felder den Projektordner mit *.SemanticModel wählen.',
    'mks.report.fail': 'Bericht nicht lesbar: {msg}',
  });
  if (I.dict.en) Object.assign(I.dict.en, {
    'tip.new': 'Start: continue or open a project file, new with the assistant, straight into the full kitchen, or read an existing project. A changed draft is only replaced after you confirm.',
    'mks.brand': 'MockupKitchen', 'mks.brandSub': 'Power BI and Fabric app mock-ups',
    'mks.q': 'How do you want to start?', 'mks.lead': 'Four ways, all lead into the same editor. “New” brings you back here at any time.',
    'mks.close': 'Close, go to the editor',
    'mks.c.resume': 'Continue', 'mks.c.resume.sub': 'Pick up the last edited draft. It is stored in this browser.',
    'mks.c.resumeNew': 'Keep working on the current draft. It stays as it is.',
    'mks.c.open': 'Open project file', 'mks.c.open.sub': 'Open a saved draft (.mockup.json file).',
    'mks.c.wizard': 'New with the assistant', 'mks.c.wizard.sub': 'Seven short questions: target, resolution, data, use case, 1 to 6 pages, filters, surface. Then the frame is ready.',
    'mks.c.kitchen': 'Straight into the full kitchen', 'mks.c.kitchen.sub': 'No questions, all options visible. You build the pages yourself.',
    'mks.meta': '{p} page(s) · {n} tile(s) · {t}', 'mks.metaModel': 'Model “{m}”',
    'mks.badge.first': 'good for a start', 'mks.badge.all': 'Simple mode off',
    'mks.x.resume': 'Or open something else', 'mks.x.open.t': 'Read a Power BI report or a Fabric app?', 'mks.x.open.go': 'Go to “Existing project”',
    'mks.x.kitchen': 'What does the first page start with?',
    'mks.file': 'Open project file …', 'mks.fileOther': 'Open another project file …',
    'mks.report': 'Read without standards …', 'mks.reportTip': 'Reads pages and tiles 1:1, without suggestions. The model comes along if the folder holds a *.SemanticModel. The files stay in the browser.',
    'mks.reportLive': 'With live connection: the folder stays connected.', 'mks.reportNo': 'Reading a project folder needs Chrome or Edge.',
    'mks.k.empty': 'Empty page', 'mks.k.empty.sub': '2 × 2 empty tiles', 'mks.k.sample': 'Sample page', 'mks.k.sample.sub': 'KPIs, main chart, details',
    'mks.go.resume': 'Continue “{n}”', 'mks.go.open': 'Open project file …', 'mks.go.wizard': 'Start the assistant',
    'mks.go.kitchen': 'Into the kitchen', 'mks.go.kitchenReplace': 'Replace draft, into the kitchen',
    'mks.hide': 'Do not show at start', 'mks.hideTip': '“New” still brings you here.',
    'mks.done.kitchen': 'All options visible. The “Simple” switch in the “More” menu hides them again.',
    'mks.done.report': 'Report “{n}” read: {p} page(s)', 'mks.done.reportModel': 'Report “{n}” read: {p} page(s), model with {m} tables',
    'mks.report.noModel': 'No model in the folder: choose the project folder with *.SemanticModel to get the fields.',
    'mks.report.fail': 'Report not readable: {msg}',
  });

  // ------------------------------------------------------------------ Planung (ohne DOM prüfbar)
  // ctx: { work: { name, p, n, t, m } | null, mode: 'start'|'new', report: 'live'|'read'|'none', kitchen: 'empty'|'sample', dirty }
  const WAYS = ['resume', 'wizard', 'kitchen', 'existing'];
  function choices(ctx) {
    const work = ctx && ctx.work, mode = (ctx && ctx.mode) || 'start';
    const cards = WAYS.map(id => {
      if (id === 'resume') return { id, title: t(work ? 'mks.c.resume' : 'mks.c.open'), sub: t(work ? (mode === 'new' ? 'mks.c.resumeNew' : 'mks.c.resume.sub') : 'mks.c.open.sub'), work: !!work };
      if (id === 'wizard') return { id, title: t('mks.c.wizard'), sub: t('mks.c.wizard.sub'), badge: work ? '' : t('mks.badge.first') };
      if (id === 'existing') return { id, title: t('mks.c.existing'), sub: t('mks.c.existing.sub'), badge: t('mks.badge.existing') };
      return { id, title: t('mks.c.kitchen'), sub: t('mks.c.kitchen.sub'), badge: t('mks.badge.all') };
    });
    // Vorgewählt: gespeicherter Stand beim Öffnen, sonst der Assistent. Über „Neu" will man meist etwas Neues: dann der Assistent.
    const pick = work && mode !== 'new' ? 'resume' : 'wizard';
    return { cards, pick };
  }
  function goLabel(id, ctx) {
    const work = ctx && ctx.work;
    if (id === 'resume') return work ? t('mks.go.resume', { n: work.name }) : t('mks.go.open');
    if (id === 'wizard') return t('mks.go.wizard');
    if (id === 'existing') return t('mks.go.existing');
    return t(ctx && ctx.dirty ? 'mks.go.kitchenReplace' : 'mks.go.kitchen');
  }

  const API = { WAYS, LS, choices, goLabel, open: () => {} };
  window.MK_START = API;

  // ------------------------------------------------------------------ Oberfläche
  if (typeof document === 'undefined' || !document.body || !document.getElementById) return;
  const $ = (s, r) => (r || document).querySelector(s);
  const css = `
  dialog.mks .mkw-wrap{grid-template-columns:1fr;grid-template-rows:auto 1fr auto}
  dialog.mks .mkw-body{padding:34px 34px 18px}
  dialog.mks .mkw-inner{max-width:1040px}
  dialog.mks h2{font-size:26px}
  .mks-cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-top:6px}
  @media (max-width:1100px){.mks-cards{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media (max-width:700px){.mks-cards{grid-template-columns:1fr}}
  .mks-cards .mkw-card .art svg{max-width:100%;height:auto}
  .mks-cards .mkw-card{padding:16px 16px 18px;gap:8px;min-height:250px}
  .mks-cards .mkw-card b{font-size:17px}
  .mks-cards .mkw-card p{font-size:13px}
  .mks-cards .mkw-card .art{height:120px}
  .mks-meta{display:flex;flex-direction:column;gap:2px;font-size:12px;color:var(--ink-soft);border-top:1px solid var(--line);padding-top:8px;margin-top:auto}
  .mks-meta b{font-size:13px;color:var(--ink)}
  .mks-x{margin-top:18px;padding:14px 16px;border:1px solid var(--line);border-radius:12px;background:var(--bg-card)}
  .mks-x .mkw-sec{margin:0 0 10px}
  .mks-x .mkw-row{margin-top:0}
  .mks-x .btn[aria-disabled="true"]{opacity:.5;cursor:not-allowed}
  .mks-x .hint{margin:10px 0 0;font-size:12px;color:var(--ink-mute);line-height:1.45}
  .mks-x .mkw-chip small{font-weight:400;color:var(--ink-mute);margin-left:6px}
  .mks-x .lnk{background:none;border:0;padding:0;font:inherit;color:var(--accent-strong);text-decoration:underline;cursor:pointer}
  .mks-x details{margin-top:10px;font-size:12.5px}
  .mks-x details summary{cursor:pointer;color:var(--ink-soft);font-weight:600}
  .mks-x details .mkw-row{margin-top:10px}
  #mksGo:disabled{opacity:.5;cursor:not-allowed}
  dialog.mks .mkw-foot .sec label{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;color:var(--ink-soft);cursor:pointer}
  dialog.mks .mkw-foot .sec small{font-size:11px;color:var(--ink-mute)}
  `;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));

  const dlg = document.createElement('dialog');
  dlg.id = 'dlgStart'; dlg.className = 'mkw mks'; dlg.setAttribute('aria-labelledby', 'mksQ');
  dlg.innerHTML = `<div class="mkw-wrap">
    <div class="mkw-head"><div class="mkw-brand"><b id="mksBrand"></b><small id="mksBrandSub"></small></div><span class="sp"></span>
      <button type="button" class="mkw-link" id="mksLang"></button>
      <button type="button" class="mkw-x" id="mksClose">✕</button></div>
    <div class="mkw-main"><div class="mkw-body" id="mksBody"></div>
      <div class="mkw-foot"><div class="in"><button type="button" class="btn accent full" id="mksGo"></button>
        <div class="sec"><label><input type="checkbox" id="mksHide"><span id="mksHideL"></span></label><small id="mksHideS"></small><span class="sp"></span><small id="mksVer"></small></div></div></div></div>
  </div>`;
  document.body.appendChild(dlg);

  // err: Fehler beim Einlesen, steht im Kasten der Karte „Bestehendes Projekt“ (W9), bis eine andere Karte gewählt wird
  let ctx = null, pick = 'wizard', opener = null, mode = 'start', done = false, err = '';
  const live = () => { const L = window.MK_LIVE; try { const i = L && L.info && L.info(); return !!(i && i.enabled && i.supported); } catch (e) { return false; } };
  const canRead = () => typeof window.showDirectoryPicker === 'function' && !!(window.MK_PBIR && window.MK_PBIR.readDir) && !!(window.MK_STD && window.MK_STD.importDir);
  const canExisting = () => !!API.openExisting || canRead();
  const errOf = e => (window.MK_STD && window.MK_STD.errText ? window.MK_STD.errText(e) : t('mks.report.fail', { msg: (e && e.message) || e }));
  function workOf() {
    const s = MK.state; if (!s) return null;
    const pristine = typeof MK.isPristine === 'function' ? MK.isPristine() : MK.isUnchanged();
    if (pristine) return null;
    const n = s.pages.reduce((a, p) => a + MK.leaves(p.layout).filter(l => l.visual).length, 0);
    return { name: s.name || t('state.newReport'), p: s.pages.length, n, t: t('target.' + (s.target || 'pbi')), m: s.model && s.model.loadedAt ? s.model.source : '' };
  }
  function dirtyInfo() {
    const s = MK.state; if (!s || MK.isUnchanged()) return null;
    const n = s.pages.reduce((a, p) => a + MK.leaves(p.layout).filter(l => l.visual).length, 0);
    return (n || s.pages.length > 1) ? { n, p: s.pages.length } : null;
  }
  function makeCtx() { return { work: workOf(), mode, report: live() ? 'live' : canRead() ? 'read' : 'none', kitchen: (ctx && ctx.kitchen) || 'empty', dirty: !!dirtyInfo() }; }

  // Bilder der Karten: Stapel mit Pfeil, Fragen mit Häkchen, Editor mit beiden Seitenleisten
  const ART = {
    resume: '<svg viewBox="0 0 220 120" width="220" height="120"><rect x="46" y="20" width="120" height="78" rx="5" fill="#F3F1EA" stroke="#C9C6BB"/><rect x="38" y="14" width="120" height="78" rx="5" fill="#fff" stroke="#8A8F98"/><rect x="38" y="14" width="120" height="12" rx="5" fill="#0F1E2E"/><g fill="#EEF4F2"><rect x="45" y="32" width="33" height="18" rx="2"/><rect x="82" y="32" width="33" height="18" rx="2"/><rect x="119" y="32" width="33" height="18" rx="2"/><rect x="45" y="55" width="107" height="30" rx="2"/></g><circle cx="168" cy="86" r="17" fill="var(--accent-strong)"/><path d="M160 86a8 8 0 1 0 3-6.2" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M161 75v6h6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    wizard: '<svg viewBox="0 0 220 120" width="220" height="120"><rect x="40" y="10" width="140" height="100" rx="6" fill="#fff" stroke="#8A8F98"/><g font-family="Geist,system-ui" font-size="9" fill="#475569">' + [0, 1, 2, 3, 4, 5].map(i => `<circle cx="56" cy="${24 + i * 15}" r="5.5" fill="${i < 3 ? '#0F1E2E' : '#fff'}" stroke="#0F1E2E"/>${i < 3 ? `<path d="M53.5 ${24 + i * 15}l2 2 3.5-4" stroke="#fff" stroke-width="1.4" fill="none"/>` : ''}<rect x="68" y="${21 + i * 15}" width="${[64, 52, 70, 58, 46, 60][i]}" height="6" rx="3" fill="${i === 3 ? 'var(--accent-strong)' : '#D8D6CE'}"/>`).join('') + '</g></svg>',
    kitchen: '<svg viewBox="0 0 220 120" width="220" height="120"><rect x="14" y="10" width="192" height="100" rx="6" fill="#fff" stroke="#8A8F98"/><rect x="14" y="10" width="192" height="12" rx="6" fill="#0F1E2E"/><rect x="20" y="27" width="34" height="78" rx="3" fill="#ECEBE5"/><rect x="166" y="27" width="34" height="78" rx="3" fill="#ECEBE5"/><g fill="#C9C6BA"><rect x="24" y="33" width="26" height="4" rx="2"/><rect x="24" y="41" width="20" height="4" rx="2"/><rect x="24" y="49" width="24" height="4" rx="2"/><rect x="170" y="33" width="26" height="4" rx="2"/><rect x="170" y="41" width="22" height="4" rx="2"/><rect x="170" y="49" width="18" height="4" rx="2"/></g><rect x="60" y="27" width="100" height="78" rx="3" fill="#F4F4F1" stroke="#DAD8CF"/><g fill="#fff" stroke="#DAD8CF" stroke-dasharray="3 2"><rect x="66" y="33" width="42" height="32" rx="2"/><rect x="112" y="33" width="42" height="32" rx="2"/><rect x="66" y="69" width="88" height="30" rx="2"/></g></svg>',
  };

  ART.existing = '<svg viewBox="0 0 220 120" width="220" height="120"><path d="M22 34h40l8 8h58a4 4 0 0 1 4 4v54a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V38a4 4 0 0 1 4-4z" fill="#F3F1EA" stroke="#8A8F98"/><g fill="#fff" stroke="#C9C6BB"><rect x="30" y="52" width="40" height="22" rx="2"/><rect x="76" y="52" width="46" height="22" rx="2"/><rect x="30" y="78" width="92" height="18" rx="2"/></g><path d="M138 70h22" stroke="var(--accent-strong)" stroke-width="2.4" stroke-linecap="round"/><path d="M154 63l7 7-7 7" fill="none" stroke="var(--accent-strong)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="166" y="34" width="44" height="70" rx="4" fill="#fff" stroke="#8A8F98"/><rect x="166" y="34" width="44" height="9" rx="4" fill="#0F1E2E"/><g fill="#EEF4F2"><rect x="170" y="48" width="17" height="14" rx="1.5"/><rect x="189" y="48" width="17" height="14" rx="1.5"/><rect x="170" y="65" width="36" height="24" rx="1.5"/></g><rect x="170" y="93" width="36" height="5" rx="2" fill="#ECEBE5"/></svg>';
  function card(c) {
    const on = c.id === pick; const w = c.id === 'resume' && ctx.work;
    const meta = w ? `<span class="mks-meta"><b>${esc(w.name)}</b><span>${esc(t('mks.meta', w))}</span>${w.m ? `<span>${esc(t('mks.metaModel', { m: w.m }))}</span>` : ''}</span>` : '';
    return `<button type="button" class="mkw-card" role="radio" data-way="${c.id}" aria-checked="${on}"><span class="tick">✓</span><span class="art">${ART[c.id]}</span><b>${esc(c.title)}</b><p>${esc(c.sub)}</p>${c.badge ? `<span class="badge${c.id === 'wizard' ? ' fit' : ''}">${esc(c.badge)}</span>` : ''}${meta}</button>`;
  }
  function extra() {
    // Projektdatei: nur .mockup.json; Berichte und Apps gehen über „Bestehendes Projekt“ (W10)
    const toExisting = `<p class="hint">${esc(t('mks.x.open.t'))} <button type="button" class="lnk" data-goway="existing">${esc(t('mks.x.open.go'))}</button></p>`;
    if (pick === 'resume') {
      if (!ctx.work) return `<div class="mks-x">${toExisting.replace('<p class="hint">', '<p class="hint" style="margin-top:0">')}</div>`;
      return `<div class="mks-x"><div class="mkw-sec">${esc(t('mks.x.resume'))}</div><div class="mkw-row"><button type="button" class="btn" data-act="file">${esc(t('mks.fileOther'))}</button></div>${toExisting}</div>`;
    }
    // Bestehendes Projekt: Alltagssprache vorn, Technik aufklappbar, dort auch das Einlesen ohne Standards (W11)
    if (pick === 'existing') {
      const rep = ctx.report, raw = rep === 'live' || canRead();
      let h = `<div class="mkw-sec">${esc(t('mks.x.existing'))}</div><p class="hint" style="margin-top:0">${esc(t('mks.x.existing.t'))}</p>`;
      if (!canExisting()) h += `<p class="mkw-note warn">${esc(t('mks.reportNo'))}</p>`;
      if (err) h += `<p class="mkw-note warn" role="alert">${esc(err)}</p>`;
      h += `<details><summary>${esc(t('mks.x.existing.more'))}</summary><p class="hint">${esc(t('mks.x.existing.tech'))}</p>`;
      h += `<div class="mkw-row"><button type="button" class="btn" data-act="report" title="${esc(t('mks.reportTip'))}"${raw ? '' : ' aria-disabled="true"'}>${esc(t('mks.report'))}</button></div>`;
      h += `<p class="hint">${esc(t('mks.reportTip') + (rep === 'live' ? ' ' + t('mks.reportLive') : ''))}</p></details>`;
      return `<div class="mks-x">${h}</div>`;
    }
    if (pick === 'kitchen') {
      const h = `<div class="mkw-sec">${esc(t('mks.x.kitchen'))}</div><div class="mkw-row" role="radiogroup" aria-label="${esc(t('mks.x.kitchen'))}">${['empty', 'sample'].map(k => `<button type="button" class="mkw-chip" role="radio" data-kpage="${k}" aria-checked="${ctx.kitchen === k}">${esc(t('mks.k.' + k))}<small>${esc(t('mks.k.' + k + '.sub'))}</small></button>`).join('')}</div>`;
      const d = dirtyInfo();
      return `<div class="mks-x">${h}${d ? `<p class="mkw-note warn">${esc(t('mkw.replace', d))}</p>` : ''}</div>`;
    }
    return '';
  }
  function render() {
    if (!ctx) return;
    const ch = choices(ctx);
    $('#mksBrand', dlg).textContent = t('mks.brand'); $('#mksBrandSub', dlg).textContent = t('mks.brandSub');
    $('#mksLang', dlg).textContent = t('mkw.lang');
    const cl = $('#mksClose', dlg); cl.title = t('mks.close'); cl.setAttribute('aria-label', t('mks.close'));
    $('#mksBody', dlg).innerHTML = `<div class="mkw-inner"><h2 id="mksQ">${esc(t('mks.q'))}</h2><p class="lead">${esc(t('mks.lead'))}</p>
      <div class="mks-cards" role="radiogroup" aria-labelledby="mksQ">${ch.cards.map(card).join('')}</div>${extra()}</div>`;
    const goB = $('#mksGo', dlg); goB.textContent = goLabel(pick, ctx); goB.disabled = pick === 'existing' && !canExisting();
    $('#mksHide', dlg).checked = lsGet(LS) === 'off'; $('#mksHideL', dlg).textContent = t('mks.hide'); $('#mksHideS', dlg).textContent = t('mks.hideTip');
    $('#mksVer', dlg).textContent = 'v' + (window.MK_VERSION || '');
    rove();
  }
  // Radiogruppen wie im Assistenten: ein Tabstopp je Gruppe, Pfeiltasten wandern und wählen
  const radiosOf = g => Array.from(g.querySelectorAll('[role="radio"]')).filter(r => r.closest('[role="radiogroup"]') === g);
  function rove() { dlg.querySelectorAll('[role="radiogroup"]').forEach(g => { const rs = radiosOf(g); const cur = rs.find(r => r.getAttribute('aria-checked') === 'true') || rs[0]; rs.forEach(r => { r.tabIndex = r === cur ? 0 : -1; }); }); }
  function select(way) { if (way !== pick) err = ''; pick = way; ctx.dirty = !!dirtyInfo(); render(); const c = $(`[data-way="${way}"]`, dlg); if (c) c.focus({ preventScroll: true }); }
  // Fehler im Kasten zeigen (der Einstieg bleibt offen, die Meldung liegt nicht verdeckt hinter dem Dialog)
  function showErr(msg) { err = String(msg || ''); if (!dlg.open || !ctx) { MK.toast(err); return; } pick = 'existing'; render(); const a = $('.mks-x [role="alert"]', dlg); if (a && a.scrollIntoView) a.scrollIntoView({ block: 'nearest' }); }

  dlg.addEventListener('click', e => {
    const w = e.target.closest('[data-way]'); if (w) { select(w.dataset.way); return; }
    const gw = e.target.closest('[data-goway]'); if (gw) { select(gw.dataset.goway); return; }
    const kp = e.target.closest('[data-kpage]'); if (kp) { ctx.kitchen = kp.dataset.kpage; render(); const a = $(`[data-kpage="${kp.dataset.kpage}"]`, dlg); if (a) a.focus({ preventScroll: true }); return; }
    const a = e.target.closest('[data-act]'); if (a) { if (a.getAttribute('aria-disabled') === 'true') return; if (a.dataset.act === 'file') openFile(); else readReport(); }
  });
  dlg.addEventListener('dblclick', e => { if (e.target.closest('[data-way]')) go(); });
  dlg.addEventListener('keydown', e => {
    const r = e.target.closest && e.target.closest('[role="radio"]');
    if (r) {
      const g = r.closest('[role="radiogroup"]');
      const d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0;
      if (d && g) { e.preventDefault(); const rs = radiosOf(g); const nx = rs[(rs.indexOf(r) + d + rs.length) % rs.length]; if (nx) nx.click(); return; }
      // Enter auf einer Karte: wählen und los (wie im Assistenten)
      if (e.key === 'Enter' && r.dataset.way) { e.preventDefault(); select(r.dataset.way); go(); }
    }
  });
  $('#mksGo', dlg).onclick = () => go();
  $('#mksClose', dlg).onclick = () => close();
  $('#mksLang', dlg).onclick = () => MK.setLang(I.lang === 'de' ? 'en' : 'de');
  $('#mksHide', dlg).addEventListener('change', e => lsSet(LS, e.target.checked ? 'off' : null));
  // Sprachwechsel: Texte neu, die Frage „gibt es einen Stand?" bleibt wie beim Öffnen (der Stand folgt der Sprache erst beim Zeichnen)
  if (I.onChange) I.onChange(() => { if (!dlg.open || !ctx) return; if (ctx.work) ctx.work = workOf() || ctx.work; render(); });

  // ------------------------------------------------------------------ Wege
  function close(focusPage) { done = !!focusPage; if (dlg.open) dlg.close(); }
  async function go() {
    if (pick === 'resume') { if (ctx.work) close(true); else openFile(); return; }
    if (pick === 'existing') { if (canExisting()) openExisting(); return; }
    if (pick === 'wizard') {
      const back = mode; close();
      // Abbrechen im Assistenten führt zurück auf den Einstieg
      WZ.open(back === 'start' && !ctx.work ? 'first' : 'new', { onCancel: () => open(back) });
      return;
    }
    const d = dirtyInfo(); if (d && !(await MK.askYes(t('ask.newReplace', d)))) return;
    const page = ctx.kitchen; close(true);
    try {
      if (page === 'sample') MK.reset(); else WZ.blank();
      if (window.MK_APPMODE && window.MK_APPMODE.setSimple) window.MK_APPMODE.setSimple(false, true);
      MK.toast(t('mks.done.kitchen'));
    } catch (err) { MK.toast(String(err && err.message || err)); }
  }
  // Projektdatei: ohne Änderungen direkt die Dateiauswahl (der Einstieg bleibt offen, bis eine Datei gewählt ist),
  // sonst über „Öffnen" mit der Frage Speichern oder Verwerfen
  function openFile() {
    const inp = $('#fileOpen'), btn = $('#btnOpen');
    if (!MK.isUnchanged() && btn) { close(); btn.click(); return; }
    if (inp) inp.click(); else if (btn) { close(); btn.click(); }
  }
  { const inp = $('#fileOpen'); if (inp) inp.addEventListener('change', () => { if (dlg.open && inp.files && inp.files.length) close(true); }); }

  // Ohne Standards einlesen: mit Live-Oberfläche über „PBIP verbinden“ (Modell und Layout, Ordner bleibt verbunden), sonst nur
  // lesen über MK_STD.importDir (PBIP oder Fabric App, erst lesen, dann ersetzen) ohne den Dialog. Fehler stehen im Kasten.
  async function pickDir() {
    try { return await window.showDirectoryPicker({ id: 'mk-pbip', mode: 'read' }); }
    catch (e) { if (e && e.name !== 'AbortError') showErr(errOf(e)); return null; }
  }
  async function readReport() {
    if (ctx.report === 'live') { close(); try { window.MK_LIVE.connect(); } catch (e) { MK.toast(t('mks.report.fail', { msg: e.message || e })); } return; }
    if (!canRead()) { showErr(t('mks.reportNo')); return; }
    const dir = await pickDir(); if (!dir) return;
    const d = dirtyInfo(); if (d && !(await MK.askYes(t('ask.newReplace', d)))) return;
    let r;
    try { r = await window.MK_STD.importDir(dir, { open: false }); } catch (e) { showErr(errOf(e)); return; }
    close(true);
    MK.toast(r.tables ? t('mks.done.reportModel', { n: r.name, p: r.pages, m: r.tables }) : t('mks.done.report', { n: r.name, p: r.pages }) + (r.model ? '' : '. ' + t('mks.report.noModel')));
    if (r.warnings && r.warnings.length && window.console) console.info('[MockupKitchen] Bericht eingelesen, Hinweise', r.warnings);
  }

  // Bestehendes Projekt: Ordner wählen (Nutzergeste des Klicks), nach Rückfrage einlesen, erst danach schließen und den Dialog
  // „In DatenWG-Standards bringen“ öffnen. Die Claude-App ersetzt das Wählen über MK_START.openExisting.
  async function openExisting() {
    if (API.openExisting) { close(); API.openExisting(); return; }
    if (!canRead()) { showErr(t('mks.reportNo')); return; }
    const dir = await pickDir(); if (!dir) return;
    const d = dirtyInfo(); if (d && !(await MK.askYes(t('ask.newReplace', d)))) return;
    let r;
    try { r = await window.MK_STD.importDir(dir, { open: false }); } catch (e) { showErr(errOf(e)); return; }
    close(true);
    window.MK_STD.open({ report: r.name, hints: r.hints, noModel: !r.model });
  }

  dlg.addEventListener('close', () => {
    document.body.classList.remove('mkw-open');
    const back = done ? document.getElementById('page') : opener; done = false; opener = null; ctx = null;
    if (back && back.isConnected && back !== document.body && back.focus) setTimeout(() => { try { back.focus({ preventScroll: true }); } catch (e) { /* weg */ } }, 0);
  });

  function open(m) {
    if (dlg.open || (WZ.isOpen && WZ.isOpen())) return;
    mode = m === 'new' ? 'new' : 'start'; done = false; err = ''; ctx = null; ctx = makeCtx();
    pick = choices(ctx).pick;
    opener = document.activeElement && document.activeElement !== document.body && !document.activeElement.closest('dialog') ? document.activeElement : document.getElementById('btnNew');
    document.body.classList.add('mkw-open');
    render(); dlg.showModal();
    const c = $(`[data-way="${pick}"]`, dlg); if (c) c.focus({ preventScroll: true });
  }
  API.open = open;
  // „Neu" in der Kopfleiste öffnet den Einstieg (bisher direkt den Assistenten)
  { const bn = $('#btnNew'); if (bn) { bn.onclick = () => open('new'); if (I.apply) I.apply(bn.parentElement); } }
  // Beim Öffnen: immer, außer „nicht mehr zeigen", Präsentation oder schmaler Bildschirm (Hinweis liegt vorn, wie in tour.js)
  const small = () => { const m = $('#mobileNote'); if (!m) return false; const r = m.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  // Rundlauf mit dwg (dwg-bridge.js): der Stand kommt von dwg, der Einstieg bliebe nur im Weg
  if (lsGet(LS) !== 'off' && !(window.MK_DWG && window.MK_DWG.active)) setTimeout(() => { try { if (!dlg.open && !small() && !document.body.classList.contains('present')) open('start'); } catch (e) { console.warn('MockupKitchen: Einstieg', e); } }, 300);
})();
