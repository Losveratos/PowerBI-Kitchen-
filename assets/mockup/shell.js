/* MockupKitchen · Rahmen der Oberfläche (ab 0.18.0): schmale Leisten links und rechts, Bereiche ein- und ausklappen, „Mehr“.
 * Die Berichtsseite bekommt den Platz, Bereiche kommen auf Klick dazu:
 *   links  Datenmodell (Vorlagen öffnet den Vorlagen-Dialog)
 *   rechts immer höchstens ein Bereich: Format (Kachel, Seite, Zonen, Design …) oder was andere Skripte mit MK_SHELL.add
 *          anmelden (Claude-App: Claude, Projekt, Deploy)
 * Nach dem Einlesen eines Projekts (Ereignis mk:imported aus MK.setPages) ist alles eingeklappt. Ein Klick auf eine Kachel öffnet
 * Format, solange rechts nichts offen ist und der Mensch Format nicht selbst geschlossen hat.
 * Gemerkt je Browser unter mockupkitchen.shell.v1. Muss nach allen Skripten laden, die Knöpfe in die Kopfleiste setzen.
 */
(function () {
  'use strict';
  const MK = window.MK, I = window.MK_I18N, app = document.querySelector('.app'); if (!MK || !I || !app) return;
  const $ = (s, r) => (r || document).querySelector(s);
  const t = (k, v) => I.t(k, v);
  Object.assign(I.dict.de, {
    'shell.left': 'Leiste links', 'shell.right': 'Leiste rechts',
    'shell.model': 'Modell', 'shell.modelTip': 'Datenmodell ein- oder ausklappen', 'shell.tpl': 'Vorlagen',
    'shell.props': 'Format', 'shell.propsTip': 'Format ein- oder ausklappen: Kachel, Seite, Zonen, Design',
    'shell.close': 'Einklappen', 'shell.more': 'Mehr', 'shell.moreTip': 'Neu, Öffnen, TMDL laden, Tour, Einfach oder alle Optionen',
    'shell.only': 'Nur Seite', 'shell.onlyTip': 'Alle Bereiche einklappen, nochmal klicken holt sie zurück',
  });
  Object.assign(I.dict.en, {
    'shell.left': 'Left bar', 'shell.right': 'Right bar',
    'shell.model': 'Model', 'shell.modelTip': 'Expand or collapse the data model', 'shell.tpl': 'Templates',
    'shell.props': 'Format', 'shell.propsTip': 'Expand or collapse Format: tile, page, zones, design',
    'shell.close': 'Collapse', 'shell.more': 'More', 'shell.moreTip': 'New, open, load TMDL, tour, simple or all options',
    'shell.only': 'Page only', 'shell.onlyTip': 'Collapse all areas, click again to bring them back',
  });

  const st = document.createElement('style');
  st.textContent = `
  .app{--mk-l:280px;--mk-r:340px;grid-template-columns:56px var(--mk-l) minmax(0,1fr) var(--mk-r) 56px!important}
  .app>.topbar,.app>.lv-bands{grid-column:1/-1}
  .app>.panel.left{grid-column:2}.app>.stagewrap{grid-column:3}.app>.panel.right,.app>.mk-side{grid-column:4;grid-row:3}
  body.mk-l-off .app{--mk-l:0px}body.mk-l-off .panel.left{display:none}
  body.mk-r-off .app{--mk-r:0px}body.mk-noprops .panel.right{display:none}
  .mk-rail{grid-row:3;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 0;background:var(--bg);min-height:0;overflow:auto;scrollbar-width:none}
  .mk-rail.l{grid-column:1;border-right:1px solid var(--line)}.mk-rail.r{grid-column:5;border-left:1px solid var(--line)}
  .mk-rail button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:52px;min-height:48px;flex:none;padding:4px 0;margin:0;border:0;border-radius:8px;background:transparent;color:var(--ink-soft);font:600 10px/1.1 var(--ff-sans);white-space:nowrap}
  .mk-rail button:hover{background:var(--bg-soft);color:var(--ink)}
  .mk-rail button[aria-expanded="true"]{background:var(--ink);color:#fff}
  .mk-rail svg{width:19px;height:19px;flex:none}
  .mk-rail button.hot svg{color:var(--accent)}.mk-rail button.hot[aria-expanded="true"] svg{color:#fff}
  .mk-fold{position:absolute;top:8px;right:6px;z-index:3;border:0;background:none;border-radius:6px;padding:3px 8px;font-size:16px;line-height:1.2;color:var(--ink-mute)}
  .mk-fold:hover{background:var(--bg-soft);color:var(--ink)}
  .panel.left .panel-head{padding-right:38px}
  .panel.right>.mk-fold{position:sticky;top:6px;align-self:flex-end;margin:6px 6px -34px 0;flex:none}
  .panel.right>.tabs{padding-right:36px}
  .mk-morewrap{position:relative;display:inline-flex}
  .mk-more{position:absolute;right:0;top:calc(100% + 6px);z-index:60;display:flex;flex-direction:column;align-items:stretch;gap:2px;min-width:210px;padding:6px;background:var(--bg-card);border:1px solid var(--line-strong);border-radius:10px;box-shadow:0 14px 36px rgba(15,30,46,.18)}
  .topbar .mk-more .btn{border-color:transparent;background:transparent;color:var(--ink);justify-content:flex-start;padding:8px 10px;font-size:13px}
  .topbar .mk-more .btn:hover{background:var(--bg-soft)}
  .mk-more .simple-sw{margin:4px 6px;align-self:flex-start}
  .stage-foot{min-width:0;overflow:hidden}#stageInfo{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
  @media (max-width:1180px){#btnOnly .lb{display:none}}
  body.present .app{grid-template-columns:0 0 minmax(0,1fr) 0 0!important}
  body.present .mk-rail,body.present .mk-side{display:none!important}
  /* Schmale Fenster: Bereiche liegen über der Seite statt sie zu verkleinern */
  @media (max-width:900px){
    .app{--mk-l:0px!important;--mk-r:0px!important;position:relative}
    .app>.panel.left,.app>.panel.right,.app>.mk-side{position:relative;z-index:30;width:min(340px,calc(100vw - 112px));box-shadow:0 10px 36px rgba(15,30,46,.22)}
    .app>.panel.right,.app>.mk-side{justify-self:end}
    body.mobile-ok .app{width:auto!important;min-width:0!important}
    .topbar{overflow:visible}
  }`;
  document.head.appendChild(st);

  const IC = {
    model: '<path d="M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    tpl: '<path d="M4 4h16v16H4zM4 10h16M11 10v10"/>',
    props: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  };
  const svg = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  const mkEl = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
  const LS = 'mockupkitchen.shell.v1';
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch (e) { saved = {}; }
  const wide = () => window.innerWidth >= 1600, narrow = () => window.innerWidth <= 900;

  // ------------------------------------------------------------------ Leisten
  const left = $('.panel.left'), right = $('.panel.right'); left.id = left.id || 'mkPanelModel'; right.id = right.id || 'mkPanelProps';
  const railL = mkEl('nav', 'mk-rail l'), railR = mkEl('nav', 'mk-rail r');
  app.insertBefore(railL, left); right.insertAdjacentElement('afterend', railR);
  const railBtn = (id, icon, el) => { const b = mkEl('button', '', (/^<svg/.test(icon) ? icon : svg(icon)) + '<span class="lb"></span>'); b.type = 'button'; b.id = id; if (el) { b.setAttribute('aria-controls', el.id); b.setAttribute('aria-expanded', 'false'); } return b; };
  const label = (b, txt, tip) => { b.querySelector('.lb').textContent = txt; b.title = tip || txt; };

  const bModel = railBtn('btnRailModel', IC.model, left); railL.appendChild(bModel);
  // „Vorlagen“ ist der bisherige Knopf der Kopfleiste (Tour, Assistent und Tests finden ihn unter derselben ID)
  const bTpl = $('#btnTemplates');
  if (bTpl) { bTpl.className = 'hide-present'; bTpl.removeAttribute('data-i18n'); bTpl.innerHTML = svg(IC.tpl) + '<span class="lb"></span>'; }

  // Rechte Bereiche: { id, el, btn, label(), tip(), width, onOpen, onClose }
  const areas = {};
  function add(o) {
    const b = railBtn(o.btnId || 'btnRail_' + o.id, o.icon, o.el); if (o.hot) b.classList.add('hot');
    areas[o.id] = Object.assign({ width: 340 }, o, { btn: b }); railR.appendChild(b);
    label(b, o.label(), o.tip && o.tip()); b.addEventListener('click', () => toggleRight(o.id));
    return b;
  }
  add({ id: 'props', el: right, btnId: 'btnRailProps', icon: IC.props, label: () => t('shell.props'), tip: () => t('shell.propsTip') });

  const cur = { l: typeof saved.l === 'boolean' ? saved.l : wide(), r: null };
  let autoProps = true;      // Klick auf eine Kachel darf Format öffnen; aus, sobald der Mensch Format selbst geschlossen hat
  let before = null;         // Stand vor „Nur Seite“
  function apply() {
    const a = cur.r ? areas[cur.r] : null, B = document.body.classList;
    B.toggle('mk-l-off', !cur.l); B.toggle('mk-r-off', !a); B.toggle('mk-noprops', cur.r !== 'props');
    if (a) app.style.setProperty('--mk-r', a.width + 'px'); else app.style.removeProperty('--mk-r');
    bModel.setAttribute('aria-expanded', String(cur.l));
    Object.keys(areas).forEach(k => areas[k].btn.setAttribute('aria-expanded', String(cur.r === k)));
    if (bOnly) bOnly.setAttribute('aria-pressed', String(!cur.l && !cur.r));
    try { window.dispatchEvent(new CustomEvent('mk:shell', { detail: { left: cur.l, right: cur.r } })); } catch (e) { /* Listener */ }
    window.dispatchEvent(new Event('resize'));   // Kern: Seite neu einpassen und zeichnen
  }
  function set(n, opt) {
    const was = { l: cur.l, r: cur.r }; opt = opt || {};
    if ('l' in n) cur.l = !!n.l;
    if ('r' in n) cur.r = n.r && areas[n.r] ? n.r : null;
    // Kein Platz für beide Seiten: die zuletzt geöffnete gewinnt
    if (cur.l && cur.r && (narrow() || window.innerWidth - 112 - 280 - areas[cur.r].width < 400)) { if (cur.l && !was.l) cur.r = null; else cur.l = false; }
    if (was.l === cur.l && was.r === cur.r) return;
    const f = document.activeElement;
    if (was.r !== cur.r && was.r) { const a = areas[was.r]; if (!cur.r && a.el.contains(f)) a.btn.focus({ preventScroll: true }); if (a.onClose) a.onClose(cur.r); }
    if (was.l && !cur.l && left.contains(f)) bModel.focus({ preventScroll: true });
    if (was.r !== cur.r && cur.r && areas[cur.r].onOpen) areas[cur.r].onOpen(was.r);
    if (!opt.keep) { saved = { l: cur.l, r: cur.r }; try { localStorage.setItem(LS, JSON.stringify(saved)); } catch (e) { /* privater Modus */ } }
    apply();
  }
  const openRight = (id, opt) => set({ r: id }, opt);
  function toggleRight(id) {
    const close = cur.r === id; if (id === 'props') autoProps = !close;
    before = null; set({ r: close ? null : id });
  }
  bModel.addEventListener('click', () => { before = null; set({ l: !cur.l }); });

  const fold = (host, fn) => { const b = mkEl('button', 'mk-fold'); b.type = 'button'; b.addEventListener('click', fn); host.insertBefore(b, host.firstChild); return b; };
  const fL = fold($('.panel-head', left), () => { before = null; set({ l: false }); }); fL.textContent = '«';
  const fR = fold(right, () => { autoProps = false; before = null; set({ r: null }); }); fR.textContent = '»';

  // ------------------------------------------------------------------ Kopfleiste: „Nur Seite“ und „Mehr“
  const save = $('#btnSave');
  const bOnly = mkEl('button', 'btn hide-present', '<span aria-hidden="true">⛶</span><span class="lb"></span>'); bOnly.type = 'button'; bOnly.id = 'btnOnly';
  bOnly.addEventListener('click', () => {
    if (cur.l || cur.r) { before = { l: cur.l, r: cur.r }; set({ l: false, r: null }); }
    else { const b = before || { l: true, r: 'props' }; before = null; set(b); }
  });
  const wrap = mkEl('span', 'mk-morewrap hide-present'), bMore = mkEl('button', 'btn', '<span class="lb"></span><span aria-hidden="true">▾</span>'), menu = mkEl('div', 'mk-more');
  bMore.type = 'button'; bMore.id = 'btnMenu'; bMore.setAttribute('aria-expanded', 'false'); bMore.setAttribute('aria-controls', 'mkMore'); menu.id = 'mkMore'; menu.hidden = true;
  wrap.append(bMore, menu);
  if (save) { save.insertAdjacentElement('beforebegin', bOnly); save.insertAdjacentElement('afterend', wrap); }
  const toMenu = b => { if (b) menu.appendChild(b); };
  ['#btnNew', '#btnOpen', '#btnImportTmdl', '#btnTour', '#btnSimple'].forEach(s => toMenu($(s)));
  if (bTpl) railL.appendChild(bTpl);
  const openMenu = on => { menu.hidden = !on; bMore.setAttribute('aria-expanded', String(!!on)); };
  bMore.addEventListener('click', () => { openMenu(menu.hidden); if (!menu.hidden) { const b = $('button:not([hidden])', menu); if (b) b.focus(); } });
  document.addEventListener('click', e => {
    if (menu.hidden || !e.target.closest || e.target.closest('.mkt-card') || e.target.closest('#btnMenu')) return;
    if (e.target.closest('#btnSimple')) return;   // Schalter: Menü bleibt, der Wechsel ist sichtbar
    openMenu(false);
  });
  menu.addEventListener('keydown', e => {
    const bs = Array.from(menu.querySelectorAll('button')).filter(b => b.getClientRects().length), i = bs.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); openMenu(false); bMore.focus(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); const n = bs[(i + (e.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length]; if (n) n.focus(); }
  });

  // ------------------------------------------------------------------ Bereiche passend zum Tun öffnen
  // Kachel gewählt: erst nach kurzer Pause, sonst verschiebt sich die Seite zwischen den Klicks eines Doppelklicks
  let timer = 0; const page = $('#page');
  ['pointerdown', 'dblclick', 'dragstart'].forEach(ev => page.addEventListener(ev, () => clearTimeout(timer)));
  page.addEventListener('click', e => {
    clearTimeout(timer); if (!e.target.closest('[data-leaf]') || e.target.closest('button,[data-act]')) return;
    timer = setTimeout(() => { if (MK.sel && autoProps && !cur.r && !narrow() && !MK.focusId && !document.body.classList.contains('present') && !$('dialog[open]')) openRight('props', { keep: true }); }, 380);
  });
  // Ein anderer Reiter wird angesteuert (Zahnrad an der Zone, Befund im Export, Live): Format zeigen
  $('.tabs', right).addEventListener('click', e => { const b = e.target.closest('.tab'); if (b && b.dataset.tab !== 'el') openRight('props', { keep: true }); });
  const showTab0 = MK.showTab; MK.showTab = k => { showTab0(k); openRight('props', { keep: true }); };
  window.addEventListener('mk:imported', () => { autoProps = true; before = null; set({ l: false, r: null }); });
  // Ziel sichtbar machen, auch in einem eingeklappten Bereich oder im Menü „Mehr“ (Tour)
  function reveal(el) {
    openMenu(!!(el && menu.contains(el))); if (!el) return;
    if (left.contains(el)) set({ l: true }, { keep: true });
    Object.keys(areas).forEach(k => { if (areas[k].el.contains(el)) set({ r: k }, { keep: true }); });
  }

  function texts() {
    railL.setAttribute('aria-label', t('shell.left')); railR.setAttribute('aria-label', t('shell.right'));
    label(bModel, t('shell.model'), t('shell.modelTip'));
    if (bTpl) label(bTpl, t('shell.tpl'), t('tip.templates'));
    Object.keys(areas).forEach(k => label(areas[k].btn, areas[k].label(), areas[k].tip && areas[k].tip()));
    label(bMore, t('shell.more'), t('shell.moreTip')); label(bOnly, t('shell.only'), t('shell.onlyTip')); bOnly.setAttribute('aria-label', t('shell.only'));
    [fL, fR].forEach(b => { b.title = t('shell.close'); b.setAttribute('aria-label', t('shell.close')); });
  }
  I.onChange(texts); texts();
  if (saved.r && areas[saved.r]) cur.r = saved.r;
  apply();

  window.MK_SHELL = {
    add, reveal, toMenu, openRight, toggleRight, closeRight: () => set({ r: null }), get left() { return cur.l; }, get right() { return cur.r; },
    /** zuletzt vom Menschen gewählter Bereich (für Bereiche, die sich erst später anmelden); undefined ohne Wahl */
    get savedRight() { return saved.r; }, openLeft: on => set({ l: on !== false }, { keep: true }),
  };
})();
