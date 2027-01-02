/* MockupKitchen · App-Kern v0.2: Zustand (mehrere Seiten), Container-Layout, Rendering, Interaktion, Datenmodell (TMDL/Demo) */
// Einzige Quelle der Tool-Version: Kopfzeile, meta.version der Spec, AGENT-BRIEF und WORKSHOP-DOKU lesen diesen Wert.
window.MK_VERSION = '0.18.0';
(function () {
  'use strict';
  const CAT = window.MK_CATALOG;
  const I18N = window.MK_I18N;
  const t = (key, vars) => I18N.t(key, vars);          // Kurzform für Übersetzungen in der UI-Sprache
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const uid = () => Math.random().toString(36).slice(2, 9);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS_KEY = 'mockupkitchen.state.v1';
  // Klappgruppen im rechten Panel (v0.4.8): Zustand je Gruppe im Browser merken (reine Bedienhilfe, kein Projektzustand)
  const PANEL_LS = 'mockupkitchen.panels.v1'; let panelOpen = {};
  try { panelOpen = JSON.parse(localStorage.getItem(PANEL_LS) || '{}') || {}; } catch (e) { panelOpen = {}; }
  function grpState(key, def) { return key in panelOpen ? !!panelOpen[key] : def; }
  function grpRemember(key, open) { panelOpen[key] = open; try { localStorage.setItem(PANEL_LS, JSON.stringify(panelOpen)); } catch (e) { /* blockiert */ } }
  function grp(key, title, inner, def, badge) { return `<details class="sub" data-grp="${key}"${grpState(key, def) ? ' open' : ''}><summary>${esc(title)}${badge ? `<span class="cnt">${esc(badge)}</span>` : ''}</summary>${inner}</details>`; }
  const PAGE_BG = { light: '#F4F4F1', soft: '#EEF1F5', white: '#FFFFFF' };
  const pageBgOf = d => d.pageBg === 'custom' ? (d.pageBgHex || '#F4F4F1') : (PAGE_BG[d.pageBg] || PAGE_BG.light);
  const isDark = hex => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return false; const n = parseInt(m[1], 16); const r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) < 128; };
  // WCAG-Kontrast wie in a11y.js (relative Leuchtdichte), für die Schrift auf dem Kachelgrund
  const relLum = hex => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return 1; const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255].map(c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0); };
  const contrastOf = (a, b) => { const x = relLum(a), y = relLum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  // Schrift, die auf der Kachel tatsächlich gezeichnet wird (Kacheltitel, Skizze, PNG): die gewählte, solange sie 4,5:1 erreicht,
  // sonst das helle #E6E6E6, wenn das besser lesbar ist. Nach Kontrast statt nach isDark(), sonst bekämen mittlere Töne
  // (Power-BI-Blau #118DFF, Grün #1AAB40) helle Schrift mit 2,7:1 statt der gewählten dunklen mit 5:1 (B5).
  // dark: die Schrift ist heller als der Grund, die Skizze nimmt dann ihre Farben für dunkles Papier.
  const LIGHT_INK = '#E6E6E6';
  function tileInk(d) {
    const bg = (d && d.tileBg) || '#FFFFFF', ink = (d && d.ink) || '#0F1E2E'; const r = contrastOf(ink, bg), rl = contrastOf(LIGHT_INK, bg);
    const light = r < 4.5 && rl > r; const col = light ? LIGHT_INK : ink;
    return { ink: col, chosen: !light, ratio: r, rendered: light ? rl : r, dark: relLum(col) > relLum(bg) };
  }
  // Filterzone folgt dem Seitengrund (R14): auf dunkler Seite leicht aufgehellt mit heller Überschrift, sonst das gewohnte Beige.
  // Gilt für Bühne und PNG (render-png.js), damit Mockup und Seitenbild gleich aussehen.
  const mixHex = (a, b, w) => { const p = h => { const n = parseInt(String(h).replace('#', ''), 16) || 0; return [n >> 16, (n >> 8) & 255, n & 255]; }; const x = p(a), y = p(b); return '#' + x.map((c, i) => Math.round(c + (y[i] - c) * w).toString(16).padStart(2, '0')).join('').toUpperCase(); };
  function filterFill(d) {
    const z = d && d.zones && typeof d.zones === 'object' ? d.zones : null;
    if (z && z.filterBg) { const s = surfaceOf(d); return { bg: s.filter.bg, line: s.filter.line, head: s.filter.ink }; }
    const bg = pageBgOf(d || {});
    return isDark(bg) ? { bg: mixHex(bg, '#FFFFFF', 0.1), line: mixHex(bg, '#FFFFFF', 0.22), head: '#C9CED6' } : { bg: '#ECEBE5', line: '#E3E1D8', head: '#6B7280' };
  }

  // ------------------------------------------------------------------ Oberflächen-Stile (ab 0.15.0)
  // Ein Stil legt die Töne aller Zonen fest: Seite, Kachel, Kopfband, Filterbereich, Navigation, Fußleiste, dazu Trennlinie,
  // Kachelrahmen, Radius, Kachel-Stil (Rahmen, Schatten, flach) und die Kante unter dem Kopfband (Linie, Schatten, keine).
  // Gespeichert wird in den bisherigen Feldern (pageBg, tileBg, ink, header, radius, tile) plus design.zones für das Neue.
  // design.surface merkt den gewählten Stil; ob er noch gilt, entscheidet surfaceId() durch Vergleich (danach von Hand geändert = Eigene).
  // Alle Schriftfarben der Vorlagen erreichen 4,5:1 auf ihrer Zone (WCAG AA, geprüft in surfaceContrast).
  const SURFACE_IDS = ['kitchen', 'fine', 'calm', 'contrast', 'framed', 'dark'];
  const deepen = (hex, ink, min) => { let c = hex; for (let i = 0; i < 12 && contrastOf(ink, c) < min; i++) c = mixHex(c, '#000000', 0.08); return c; };
  const SURFACES = {
    kitchen: d => ({ pageBg: '#F4F4F1', tileBg: '#FFFFFF', ink: '#0F1E2E', tile: 'border', radius: 8, header: 'light', headerBg: '#FFFFFF', headerInk: '#0F1E2E',
      zones: { filterBg: '#ECEBE5', filterInk: '#555C66', navBg: '#0F1E2E', navInk: '#FFFFFF', footerBg: '#F4F4F1', footerInk: '#555C66', line: '#E3E1D8', tileLine: '#E1DFD6', headerRule: 'line' } }),
    fine: d => ({ pageBg: '#FFFFFF', tileBg: '#FFFFFF', ink: '#111827', tile: 'border', radius: 4, header: 'custom', headerBg: '#FFFFFF', headerInk: '#111827',
      zones: { filterBg: '#F7F8FA', filterInk: '#4B5563', navBg: '#F7F8FA', navInk: '#374151', footerBg: '#FFFFFF', footerInk: '#4B5563', line: '#E6E8EB', tileLine: '#E6E8EB', headerRule: 'line' } }),
    calm: d => ({ pageBg: '#F2F3F5', tileBg: '#FFFFFF', ink: '#1F2937', tile: 'shadow', radius: 8, header: 'custom', headerBg: '#FFFFFF', headerInk: '#1F2937',
      zones: { filterBg: '#E6E8EC', filterInk: '#3F4753', navBg: '#E6E8EC', navInk: '#1F2937', footerBg: '#F2F3F5', footerInk: '#4B5563', line: '#DADDE2', tileLine: '#E4E6EA', headerRule: 'shadow' } }),
    contrast: d => { const h = deepen((d && d.accent) || '#C25A2D', '#FFFFFF', 4.6); return { pageBg: '#F5F5F3', tileBg: '#FFFFFF', ink: '#0F1E2E', tile: 'border', radius: 6, header: 'custom', headerBg: h, headerInk: '#FFFFFF',
      zones: { filterBg: '#FFFFFF', filterInk: '#4B5563', navBg: h, navInk: '#FFFFFF', footerBg: '#F5F5F3', footerInk: '#4B5563', line: '#E3E1DA', tileLine: '#E3E1DA', headerRule: 'none' } }; },
    framed: d => ({ pageBg: '#EDF0F4', tileBg: '#FFFFFF', ink: '#0F1E2E', tile: 'shadow', radius: 12, header: 'custom', headerBg: '#FFFFFF', headerInk: '#0F1E2E',
      zones: { filterBg: '#F8FAFC', filterInk: '#475569', navBg: '#FFFFFF', navInk: '#334155', footerBg: '#EDF0F4', footerInk: '#475569', line: '#DCE1E8', tileLine: '#E1E5EB', headerRule: 'shadow' } }),
    dark: d => ({ pageBg: '#F3F4F6', tileBg: '#FFFFFF', ink: '#0F1E2E', tile: 'border', radius: 6, header: 'dark', headerBg: '#0F1E2E', headerInk: '#FFFFFF',
      zones: { filterBg: '#E8EBEF', filterInk: '#3E4652', navBg: '#0F1E2E', navInk: '#FFFFFF', footerBg: '#F3F4F6', footerInk: '#4B5563', line: '#DDE1E6', tileLine: '#E2E5E9', headerRule: 'none' } }),
  };
  const ZONE_KEYS = ['filterBg', 'filterInk', 'navBg', 'navInk', 'footerBg', 'footerInk', 'line', 'tileLine', 'headerRule'];
  const HEXRX = /^#[0-9a-fA-F]{6}$/;
  const up = h => String(h || '').toUpperCase();
  // Schrift, die auf einem Grund am besten lesbar ist (dunkles Ink oder helles Grau)
  const autoInk = bg => contrastOf('#1F2937', bg) >= contrastOf('#F3F4F6', bg) ? '#1F2937' : '#F3F4F6';
  function headerColors(d) {
    const st = d.header || 'light';
    if (st === 'custom') return { bg: d.headerBg || '#0F1E2E', ink: d.headerInk || '#FFFFFF' };
    if (st === 'dark') return { bg: '#0F1E2E', ink: '#FFFFFF' };
    if (st === 'accent') return { bg: d.accent || '#C25A2D', ink: '#FFFFFF' };
    return { bg: '#FFFFFF', ink: '#0F1E2E' };
  }
  // Alle Zonen aufgelöst: eine Quelle für Bühne, Seitenbild (render-png.js), Export und Assistent.
  // Ohne design.zones gelten die Töne von vor 0.15.0 (Filter beige bzw. auf dunkler Seite getönt, Navigation Ink, Fußleiste transparent).
  function surfaceOf(d) {
    d = d || {}; const z = (d.zones && typeof d.zones === 'object') ? d.zones : {};
    const page = pageBgOf(d), hc = headerColors(d), ti = tileInk(d);
    const legacyF = (() => { if (isDark(page)) return { bg: mixHex(page, '#FFFFFF', 0.1), line: mixHex(page, '#FFFFFF', 0.22), head: '#C9CED6' }; return { bg: '#ECEBE5', line: '#E3E1D8', head: '#6B7280' }; })();
    const line = HEXRX.test(z.line) ? z.line : legacyF.line;
    const fBg = HEXRX.test(z.filterBg) ? z.filterBg : legacyF.bg;
    const fInk = HEXRX.test(z.filterInk) ? z.filterInk : (z.filterBg ? autoInk(fBg) : legacyF.head);
    const fDark = isDark(fBg);
    const nBg = HEXRX.test(z.navBg) ? z.navBg : '#0F1E2E';
    const ftBg = HEXRX.test(z.footerBg) ? z.footerBg : page;
    const ftInk = HEXRX.test(z.footerInk) ? z.footerInk : (z.footerBg ? autoInk(ftBg) : '#6B7280');
    const hLight = !isDark(hc.bg);
    const rule = ['line', 'shadow', 'none'].includes(z.headerRule) ? z.headerRule : (hLight ? 'line' : 'none');
    const acc = d.accent || '#C25A2D';
    // aktive Seite im Kopfband: Akzent, solange er sich vom Kopfband abhebt (3:1), sonst umgekehrt (Grund in Schriftfarbe)
    const act = (d.header || 'light') === 'accent' ? { bg: '#0F1E2E', ink: '#FFFFFF' } : (contrastOf(acc, hc.bg) >= 3 ? { bg: acc, ink: '#FFFFFF' } : { bg: hc.ink, ink: hc.bg });
    return {
      style: surfaceId(d), page,
      tile: { bg: d.tileBg || '#FFFFFF', ink: ti.ink, line: HEXRX.test(z.tileLine) ? z.tileLine : '#E1DFD6', style: d.tile || 'border', radius: d.radius == null ? 8 : +d.radius },
      header: { bg: hc.bg, ink: hc.ink, muted: mixHex(hc.ink, hc.bg, 0.3), rule, light: hLight, actBg: act.bg, actInk: act.ink },
      filter: { bg: fBg, ink: fInk, line, slicerBg: fDark ? mixHex(fBg, '#FFFFFF', 0.12) : '#FFFFFF', slicerLine: fDark ? mixHex(fBg, '#FFFFFF', 0.3) : (z.filterBg ? mixHex(fBg, '#5B6472', 0.22) : '#D9D6CC'), slicerInk: fDark ? '#E6E6E6' : '#374151' },
      nav: { bg: nBg, ink: HEXRX.test(z.navInk) ? z.navInk : autoInk(nBg) === '#F3F4F6' ? '#FFFFFF' : '#1F2937' },
      footer: { bg: ftBg, ink: ftInk, line, navInk: isDark(ftBg) ? '#E6E6E6' : '#475569' },
      line,
    };
  }
  // Stil anwenden (Vorlage), bzw. „Eigene": die übergebenen Zonentöne zusätzlich setzen
  function applySurface(d, id, custom) {
    const f = SURFACES[id]; if (!f && id !== 'custom') return false;
    if (f) {
      const p = f(d); d.pageBg = 'custom'; d.pageBgHex = p.pageBg; ['tileBg', 'ink', 'tile', 'radius', 'header', 'headerBg', 'headerInk'].forEach(k => { d[k] = p[k]; });
      // Kitchen-Seitengrund bleibt der benannte Ton, damit Auswahl und alte Specs gleich lesen
      if (id === 'kitchen') d.pageBg = 'light';
      d.zones = Object.assign({}, p.zones);
    }
    if (custom && typeof custom === 'object') {
      if (HEXRX.test(custom.pageBg)) { d.pageBg = 'custom'; d.pageBgHex = up(custom.pageBg); }
      if (HEXRX.test(custom.tileBg)) { d.tileBg = up(custom.tileBg); if (contrastOf(d.ink || '#0F1E2E', d.tileBg) < 4.5) d.ink = autoInk(d.tileBg); }
      if (HEXRX.test(custom.headerBg)) { d.header = 'custom'; d.headerBg = up(custom.headerBg); d.headerInk = HEXRX.test(custom.headerInk) ? up(custom.headerInk) : (autoInk(d.headerBg) === '#F3F4F6' ? '#FFFFFF' : '#0F1E2E'); }
      d.zones = Object.assign({}, d.zones || {});
      ['filter', 'nav', 'footer'].forEach(zn => { const bg = custom[zn + 'Bg']; if (HEXRX.test(bg)) { d.zones[zn + 'Bg'] = up(bg); d.zones[zn + 'Ink'] = HEXRX.test(custom[zn + 'Ink']) ? up(custom[zn + 'Ink']) : (zn === 'nav' && isDark(bg) ? '#FFFFFF' : autoInk(bg)); } });
      if (HEXRX.test(custom.line)) d.zones.line = up(custom.line);
      if (['line', 'shadow', 'none'].includes(custom.headerRule)) d.zones.headerRule = custom.headerRule;
    }
    d.surface = id;
    return true;
  }
  // Gilt der gewählte Stil noch? Vergleich der Werte, die er setzt; sonst passt vielleicht ein anderer, sonst „Eigene".
  // Stände ohne Zonen (vor 0.15.0) mit den Kitchen-Grundtönen heißen „Kitchen" (alte Schriftgrau-Werte, siehe surfaceOf)
  function surfaceMatches(d, id) {
    const f = SURFACES[id]; if (!f) return false; const p = f(d);
    if (up(pageBgOf(d)) !== up(p.pageBg) || up(d.tileBg || '#FFFFFF') !== up(p.tileBg) || (d.tile || 'border') !== p.tile || +(d.radius == null ? 8 : d.radius) !== p.radius) return false;
    const hc = headerColors(d); if (up(hc.bg) !== up(p.headerBg) || up(hc.ink) !== up(p.headerInk)) return false;
    const z = d.zones || {}; if (!d.zones) return id === 'kitchen';
    return ZONE_KEYS.every(k => k === 'headerRule' ? (z[k] || '') === p.zones[k] : up(z[k]) === up(p.zones[k]));
  }
  function surfaceId(d) {
    d = d || {}; if (d.surface && d.surface !== 'custom' && surfaceMatches(d, d.surface)) return d.surface;
    const hit = SURFACE_IDS.find(id => surfaceMatches(d, id)); return hit || 'custom';
  }
  // Kontrast der Schrift je Zone (WCAG): Text 4,5:1; Navigation trägt in Power BI Text (Seitennamen) und zählt mit
  function surfaceContrast(d, chrome) {
    const s = surfaceOf(d); chrome = chrome || (S && S.chrome) || {}; const r = x => Math.round(x * 10) / 10;
    const list = [{ zone: 'tile', ink: s.tile.ink, bg: s.tile.bg }, { zone: 'header', ink: s.header.ink, bg: s.header.bg }];
    if (!chrome.filter || chrome.filter.on !== false) list.push({ zone: 'filter', ink: s.filter.ink, bg: s.filter.bg }, { zone: 'slicer', ink: s.filter.slicerInk, bg: s.filter.slicerBg });
    if (!chrome.nav || chrome.nav.on) list.push({ zone: 'nav', ink: s.nav.ink, bg: s.nav.bg });
    if (!chrome.footer || chrome.footer.on !== false) list.push({ zone: 'footer', ink: s.footer.ink, bg: s.footer.bg });
    return list.map(x => Object.assign(x, { ratio: r(contrastOf(x.ink, x.bg)), ok: contrastOf(x.ink, x.bg) >= 4.5 }));
  }

  // ------------------------------------------------------------------ Zustand
  const TARGETS = ['pbi', 'app', 'wire'];
  // Pixelraster als Vorgabe je Ziel: die einzige Stelle dafür (neues Projekt, Start-Assistent, Ziel wechseln mit Vorgaben).
  // Entschieden am 01.12.2026 (Fahrplan 1.0, M7): Raster auch für Power BI als Vorgabe.
  const PIXEL_DEFAULT = { pbi: true, app: true, wire: false };
  const pixelDefault = target => (PIXEL_DEFAULT[target] ? { mode: 'lattice', n: 12 } : null);
  function defaultState() {
    // Achtung: S ist hier noch null; die Feldreferenzen der Vorlage löst load() nach dem Zuweisen auf.
    const tpl = CAT.templates.find(t => t.id === 'kpi4-main-detail');
    // dflt: Merker für unveränderte Standardtexte (B27, siehe relabelTexts); die Vorlagen-Visuals markiert markTemplate()
    const p1 = { id: uid(), name: t('state.firstPage'), notes: '', layout: tpl.tree(), dflt: { name: 'state.firstPage' } };
    return Object.assign({
      version: 2, dfltV: DFLT_V, name: t('state.newReport'), dflt: { name: 'state.newReport' },
      canvas: { w: 1920, h: 1080, preset: '1920x1080' },   // Full HD als Vorgabe; HD/UHD/… über die Auswahl
      spacing: { margin: 16, gutter: 12, pad: 8 },
      defScenario: 'AC/PL',
      // Ziel des Entwurfs (pbi = Power BI, app = Fabric App, wire = Wireframe allgemein) und gespeicherte Filter (Chips über den Kacheln)
      target: 'pbi', views: [],
      chrome: {
        header: { on: true, h: 56, logoPos: 'left', title: t('state.headerTitle'), sub: t('state.headerSub'), navAuto: true, navOn: true, nav: [], dflt: { title: 'state.headerTitle', sub: 'state.headerSub' } },
        nav: { on: false, w: 64 },
        filter: { on: true, side: 'right', w: 200, topH: 56, collapsible: false, fields: [] },
        footer: { on: true, h: 24, text: t('state.footerText'), dflt: { text: 'state.footerText' } },
      },
      // Oberfläche „Kitchen" (0.15.0) mit Zonentönen, Schrift automatisch aus Canvas- und Kachelgröße
      design: { radius: 8, tile: 'border', pageBg: 'light', header: 'light', accent: '#C25A2D', palette: 'teal', nativePalette: 'neutral', pageBgHex: '#F4F4F1', tileBg: '#FFFFFF', ink: '#0F1E2E', headerBg: '#0F1E2E', headerInk: '#FFFFFF', surface: 'kitchen', zones: Object.assign({}, SURFACES.kitchen().zones), typo: { mode: 'auto' } },
      report: { audience: '', purpose: '', decision: '', participants: '', version: '0.1', dataDate: '' },
      lang: I18N.lang,
      fieldMeta: {},
      pages: [p1], cur: p1.id,
      model: CAT.demoModel,
      newFields: [],
    }, pixelDefault('pbi') ? { pixel: pixelDefault('pbi') } : {});
  }
  // ---- Fremde Stände prüfen (K1, W15) -------------------------------------------------------------------------
  // Arbeitsdatei, Stand von dwg und Autosave gehen nie roh in die Oberfläche. heal*() füllt fehlende Pflichtstruktur auf und prüft
  // IDs, Aufzählungen, Farben und Zahlen gegen erlaubte Werte. Gültige Werte bleiben unverändert, Ungültiges wird ersetzt oder
  // entfernt. Unbrauchbar (kein Objekt, keine Seiten) wirft einen Fehler; der Aufrufer meldet „kein Mockup".
  // IDs: Buchstaben, Ziffern, _ . - (wie nodeIds() der dwg cli, dazu Umlaute), keine reinen Punkte (live.js baut daraus Ordnernamen)
  const ID_RX = /^[\p{L}\p{N}_.-]{1,128}$/u;
  const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
  const okId = x => typeof x === 'string' && ID_RX.test(x) && !/^\.+$/.test(x);
  const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const BAD_KEYS = ['__proto__', 'constructor', 'prototype'];
  // Tiefe Kopie aus reinen JSON-Daten, ohne Prototyp-Schlüssel; zu tiefe Schachtelung gilt als kaputt
  function plainCopy(v, depth) {
    depth = depth || 0; if (depth > 400) throw new Error('state too deep');
    if (Array.isArray(v)) return v.map(x => plainCopy(x, depth + 1));
    if (v && typeof v === 'object') { const o = {}; Object.keys(v).forEach(k => { const x = v[k]; if (BAD_KEYS.includes(k) || x === undefined || typeof x === 'function') return; o[k] = plainCopy(x, depth + 1); }); return o; }
    if (typeof v === 'number') return Number.isFinite(v) ? v : null;
    return (typeof v === 'string' || typeof v === 'boolean' || v === null) ? v : null;
  }
  const numIn = (v, lo, hi, def) => { const n = typeof v === 'number' ? v : (typeof v === 'string' && /^\s*-?\d+(\.\d+)?\s*$/.test(v) ? +v : NaN); return Number.isFinite(n) ? clamp(n, lo, hi) : def; };
  const oneOf = (v, list, def) => (list.includes(v) ? v : def);
  const strOf = v => (typeof v === 'string' ? v : ((typeof v === 'number' && Number.isFinite(v)) || typeof v === 'boolean' ? String(v) : ''));
  const hexOf = v => { if (typeof v !== 'string') return undefined; const s = v.trim(); if (/^#[0-9a-fA-F]{6}$/.test(s)) return s; if (/^#[0-9a-fA-F]{3}$/.test(s)) return '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3]; if (/^#[0-9a-fA-F]{8}$/.test(s)) return s.slice(0, 7); return undefined; };
  const setOrDrop = (o, k, val) => { if (val === undefined) delete o[k]; else o[k] = val; };
  const fixKey = (o, k, fn) => { if (hasOwn(o, k)) setOrDrop(o, k, fn(o[k])); };
  const FIELD_KINDS = ['measure', 'column'];
  const SLICER_TYPES = ['dropdown', 'list', 'tile', 'button', 'between', 'date', 'relative', 'search'];
  const SCEN_RX = /^[A-Za-z]{2}(\/[A-Za-z]{2}){0,5}$/;
  const AN_ENUM = { polarity: ['higher', 'lower'], deltaBasis: ['PL', 'PY', 'BU', 'FC'], displayUnits: ['auto', 'none', 'K', 'M'], timeGrain: ['day', 'week', 'month', 'quarter', 'year'] };
  const knownKind = k => typeof k === 'string' && hasOwn(CAT.byId, k);
  // Gebundenes Feld (Rolle, Slicer, neues Feld): Tabelle und Name sind Pflicht, die Art ist Kennzahl oder Spalte
  function healBinding(f) {
    if (!isObj(f)) return null;
    ['table', 'name'].forEach(k => { if (typeof f[k] === 'number') f[k] = String(f[k]); });
    if (typeof f.table !== 'string' || typeof f.name !== 'string') return null;
    fixKey(f, 'kind', x => oneOf(x, FIELD_KINDS, 'column'));
    fixKey(f, 'type', strOf); fixKey(f, 'isNew', x => !!x);
    return f;
  }
  // Standardtext-Merker (B27): { prop: 'schlüssel' } oder { prop: ['schlüssel', { n: 2 }] }
  function healDflt(o) {
    if (!hasOwn(o, 'dflt')) return;
    if (!isObj(o.dflt)) { delete o.dflt; return; }
    Object.keys(o.dflt).forEach(k => { const m = o.dflt[k]; if (!(typeof m === 'string' || (Array.isArray(m) && typeof m[0] === 'string' && (m[1] == null || isObj(m[1]))))) delete o.dflt[k]; });
    if (!Object.keys(o.dflt).length) delete o.dflt;
  }
  function healAnalysis(a) {
    if (!isObj(a)) return {};
    Object.keys(AN_ENUM).forEach(k => fixKey(a, k, x => oneOf(x, AN_ENUM[k], undefined)));
    fixKey(a, 'deltaKind', x => (Array.isArray(x) ? x.filter(y => y === 'abs' || y === 'rel') : undefined));
    fixKey(a, 'decimals', x => { const n = numIn(x, 0, 20, undefined); return n === undefined ? n : Math.round(n); });
    fixKey(a, 'topN', x => { const n = numIn(x, 1, 10000, undefined); return n === undefined ? n : Math.round(n); });
    fixKey(a, 'sort', x => (isObj(x) && ['value', 'delta', 'category'].includes(x.by) ? Object.assign(x, { dir: oneOf(x.dir, ['asc', 'desc'], 'desc') }) : undefined));
    ['unit', 'scaleGroup', 'message', 'fieldParamName'].forEach(k => fixKey(a, k, strOf));
    ['cumulative', 'smallMultiples', 'fieldParam'].forEach(k => fixKey(a, k, x => !!x));
    fixKey(a, 'columnFormats', x => (Array.isArray(x) ? x : undefined));
    return a;
  }
  // Kachel: nur bekannte Typen (sonst Textkachel, Titel und Notiz bleiben), Aufzählungen und Zahlen geprüft.
  // Die Engine richtet normVisual() am Katalog aus; link prüft healPages(), wenn alle Seiten-IDs feststehen.
  function healVisual(v, depth) {
    if (!isObj(v)) return null;
    if (!knownKind(v.kind)) { v.kind = 'text'; delete v.engine; }
    fixKey(v, 'engine', x => (typeof x === 'string' && hasOwn(CAT.engineLabel, x) ? x : undefined));
    ['title', 'sub', 'notes', 'content', 'altLabel'].forEach(k => fixKey(v, k, strOf));
    fixKey(v, 'scenario', x => (x === '' || (typeof x === 'string' && SCEN_RX.test(x)) ? x : undefined));
    fixKey(v, 'priority', x => oneOf(x, ['', 'must', 'should', 'could'], ''));
    fixKey(v, 'status', x => oneOf(x, ['open', 'agreed', 'approved'], 'open'));
    fixKey(v, 'openQuestion', x => !!x);
    fixKey(v, 'link', x => (typeof x === 'string' ? x : ''));
    v.roles = isObj(v.roles) ? v.roles : {};
    Object.keys(v.roles).forEach(k => { const l = v.roles[k]; if (Array.isArray(l)) v.roles[k] = l.map(healBinding).filter(Boolean); else delete v.roles[k]; });
    fixKey(v, 'analysis', healAnalysis);
    fixKey(v, 'typo', x => { if (!isObj(x)) return undefined; fixKey(x, 'scale', y => numIn(y, 0.5, 3, undefined)); return Object.keys(x).length ? x : undefined; });
    fixKey(v, 'samples', x => { if (!isObj(x)) return undefined; ['cats', 'values', 'ref'].forEach(k => fixKey(x, k, strOf)); return x; });
    ['interaction', 'pbir', 'visualTemplate'].forEach(k => fixKey(v, k, x => (isObj(x) ? x : undefined)));
    fixKey(v, 'ckProps', x => { if (!isObj(x)) return undefined; Object.keys(x).forEach(k => { if (typeof x[k] !== 'string') delete x[k]; }); return x; });
    fixKey(v, 'denebProps', x => (window.MK_DENEB ? window.MK_DENEB.healProps(x) : (isObj(x) ? x : undefined)));
    healDflt(v);
    if (depth) { delete v.alts; delete v.altIx; }
    else if (hasOwn(v, 'alts')) {
      v.alts = Array.isArray(v.alts) ? v.alts.map(a => healVisual(a, 1)).filter(Boolean) : [];
      if (v.alts.length) v.altIx = Math.round(numIn(v.altIx, 0, v.alts.length, 0)); else { delete v.alts; delete v.altIx; }
    }
    return v;
  }
  // Layoutbaum: Blatt, Teilung (dir, children mit size) oder Raster (cols, rows, Zellen mit r, c, rs, cs)
  function healNode(n, depth) {
    const leaf = id => ({ id: okId(id) ? id : uid(), type: 'leaf', visual: null });
    if (!isObj(n) || depth > 60) return leaf();
    if (!okId(n.id)) n.id = uid();
    if (n.type === 'split' || (n.type == null && Array.isArray(n.children) && !Array.isArray(n.cols))) {
      n.type = 'split'; n.dir = oneOf(n.dir, ['row', 'col'], 'row');
      n.children = (Array.isArray(n.children) ? n.children : []).filter(isObj).map(c => { c.size = numIn(c.size, 1e-6, 1e9, 1); c.node = healNode(c.node, depth + 1); return c; });
      return n.children.length ? n : leaf(n.id);
    }
    if (n.type === 'grid') {
      const tracks = a => (Array.isArray(a) ? a.map(x => numIn(x, 1e-6, 1e9, 1)) : []);
      n.cols = tracks(n.cols); n.rows = tracks(n.rows);
      const R = n.rows.length, C = n.cols.length, int = (x, d) => (Number.isInteger(x) ? x : d);
      n.children = (Array.isArray(n.children) ? n.children : []).filter(isObj).filter(cl => {
        cl.r = int(cl.r, -1); cl.c = int(cl.c, -1); if (cl.r < 0 || cl.c < 0 || cl.r >= R || cl.c >= C) return false;
        cl.rs = clamp(int(cl.rs, 1), 1, R - cl.r); cl.cs = clamp(int(cl.cs, 1), 1, C - cl.c); cl.node = healNode(cl.node, depth + 1); return true;
      });
      return n.children.length ? n : leaf(n.id);
    }
    if (n.type !== 'leaf') { n.type = 'leaf'; delete n.children; delete n.cols; delete n.rows; delete n.dir; }
    n.visual = n.visual == null ? null : healVisual(n.visual, 0);
    fixKey(n, 'pixelFree', x => !!x);
    return n;
  }
  function healModel(m) {
    if (!isObj(m)) return { tables: [] };
    m.tables = (Array.isArray(m.tables) ? m.tables : []).filter(tb => isObj(tb) && typeof tb.name === 'string');
    m.tables.forEach(tb => {
      ['columns', 'measures'].forEach(key => {
        tb[key] = (Array.isArray(tb[key]) ? tb[key] : []).filter(f => isObj(f) && typeof f.name === 'string');
        tb[key].forEach(f => { fixKey(f, 'kind', x => oneOf(x, FIELD_KINDS, key === 'measures' ? 'measure' : 'column')); ['type', 'desc', 'format', 'expr', 'formatExpr', 'folder'].forEach(k => fixKey(f, k, strOf)); fixKey(f, 'hidden', x => !!x); });
      });
      fixKey(tb, 'desc', strOf); fixKey(tb, 'hidden', x => !!x);
    });
    fixKey(m, 'source', strOf);
    return m;
  }
  // Rahmen: fehlende Zonen mit den Vorgaben anlegen, Maße als Zahlen in groben Grenzen (Vorlagen setzen z. B. 56 px Tab-Leiste)
  function healChrome(s) {
    const c = s.chrome = isObj(s.chrome) ? s.chrome : {};
    const zone = (k, def) => { c[k] = isObj(c[k]) ? c[k] : def; return c[k]; };
    const bool = (o, k, def) => { o[k] = typeof o[k] === 'boolean' ? o[k] : (o[k] == null ? def : !!o[k]); };
    const h = zone('header', { on: true, h: 56, logoPos: 'left', title: '', sub: '', navAuto: true, navOn: true, nav: [] });
    bool(h, 'on', true); h.h = numIn(h.h, 0, 2000, 56); fixKey(h, 'logoPos', x => oneOf(x, ['left', 'right', 'none'], 'left'));
    ['title', 'sub'].forEach(k => { h[k] = strOf(h[k]); }); fixKey(h, 'navAuto', x => !!x); fixKey(h, 'navOn', x => !!x);
    h.nav = Array.isArray(h.nav) ? h.nav.map(strOf).filter(Boolean) : []; healDflt(h);
    const nv = zone('nav', { on: false, w: 64 }); bool(nv, 'on', false); nv.w = numIn(nv.w, 0, 2000, 64);
    const f = zone('filter', { on: true, side: 'right', w: 200, topH: 56, collapsible: false, fields: [] });
    bool(f, 'on', true); f.side = oneOf(f.side, ['right', 'left', 'top', 'burger'], 'right'); f.w = numIn(f.w, 0, 2000, 200); fixKey(f, 'topH', x => numIn(x, 0, 2000, 56)); fixKey(f, 'collapsible', x => !!x);
    f.fields = (Array.isArray(f.fields) ? f.fields : []).map(healBinding).filter(Boolean);
    f.fields.forEach(x => { fixKey(x, 'type', y => oneOf(y, SLICER_TYPES, 'dropdown')); fixKey(x, 'default', strOf); });
    fixKey(f, 'heading', x => { if (!isObj(x)) return undefined; fixKey(x, 'show', y => oneOf(y, ['auto', 'on', 'off'], undefined)); fixKey(x, 'text', strOf); return x; });
    fixKey(f, 'text', strOf);
    const ft = zone('footer', { on: true, h: 24, text: '' }); bool(ft, 'on', true); ft.h = numIn(ft.h, 0, 2000, 24); ft.text = strOf(ft.text); healDflt(ft);
    fixKey(c, 'navPos', x => oneOf(x, ['header', 'footer', 'off', 'burger', 'tabs'], undefined));
    fixKey(c, 'chips', x => (isObj(x) ? x : undefined));
  }
  function healDesign(d) {
    ['accent', 'pageBgHex', 'tileBg', 'ink', 'headerBg', 'headerInk'].forEach(k => fixKey(d, k, hexOf));
    fixKey(d, 'pageBg', x => oneOf(x, ['light', 'soft', 'white', 'custom'], undefined));
    fixKey(d, 'header', x => oneOf(x, ['light', 'dark', 'accent', 'custom'], undefined));
    fixKey(d, 'tile', x => oneOf(x, ['border', 'shadow', 'flat'], undefined));
    fixKey(d, 'radius', x => numIn(x, 0, 64, undefined));
    fixKey(d, 'palette', x => oneOf(x, ['teal', 'ibcs'], undefined));
    fixKey(d, 'nativePalette', x => oneOf(x, ['neutral', 'pbi', 'kitchen', 'brand'], undefined));
    fixKey(d, 'surface', x => oneOf(x, SURFACE_IDS.concat(['custom']), undefined));
    fixKey(d, 'scheme', x => oneOf(x, ['kitchen', 'clean', 'brand'], undefined));
    fixKey(d, 'logoBefore', x => oneOf(x, ['left', 'right', 'none'], undefined));
    fixKey(d, 'zones', z => { if (!isObj(z)) return undefined; Object.keys(z).forEach(k => { if (!ZONE_KEYS.includes(k)) delete z[k]; else if (k === 'headerRule') fixKey(z, k, x => oneOf(x, ['line', 'shadow', 'none'], undefined)); else fixKey(z, k, hexOf); }); return z; });
    fixKey(d, 'typo', ty => { if (!isObj(ty)) return undefined; fixKey(ty, 'mode', x => oneOf(x, ['auto', 'manual'], undefined)); fixKey(ty, 'scale', x => numIn(x, 0.3, 5, undefined)); ['title', 'sub', 'chart'].forEach(k => fixKey(ty, k, x => numIn(x, 2, 200, undefined))); return ty; });
    fixKey(d, 'brand', b => {
      if (!isObj(b)) return undefined;
      b.colors = (Array.isArray(b.colors) ? b.colors.map(hexOf).filter(Boolean) : []); if (!b.colors.length) return undefined;
      ['name', 'source'].forEach(k => fixKey(b, k, strOf)); ['head', 'accent', 'background', 'foreground'].forEach(k => fixKey(b, k, hexOf));
      return b;
    });
  }
  // Oberste Ebene vor der Umstellung alter Stände (die braucht chrome); Seiten und Verweise danach (healPages)
  function healTop(s) {
    if (!isObj(s)) throw new Error('state');
    s.name = strOf(s.name); fixKey(s, 'demoId', x => (typeof x === 'string' ? x : undefined));
    s.report = isObj(s.report) ? s.report : {}; Object.keys(s.report).forEach(k => { s.report[k] = strOf(s.report[k]); });
    s.fieldMeta = isObj(s.fieldMeta) ? s.fieldMeta : {}; Object.keys(s.fieldMeta).forEach(k => { if (!isObj(s.fieldMeta[k])) delete s.fieldMeta[k]; });
    const cv = s.canvas = isObj(s.canvas) ? s.canvas : {};
    cv.w = Math.round(numIn(cv.w, 100, 8000, 1920)); cv.h = Math.round(numIn(cv.h, 100, 8000, 1080));
    fixKey(cv, 'preset', x => (typeof x === 'string' && /^(\d{2,5}x\d{2,5}(@\d{2,5})?|custom)$/.test(x) ? x : 'custom'));
    fixKey(cv, 'base', x => numIn(x, 100, 8000, undefined));
    const sp = s.spacing = isObj(s.spacing) ? s.spacing : {};
    sp.margin = numIn(sp.margin, 0, 200, 16); sp.gutter = numIn(sp.gutter, 0, 200, 12); sp.pad = numIn(sp.pad, 0, 200, 8);
    fixKey(s, 'pixel', px => { if (!isObj(px) || px.mode !== 'lattice') return undefined; fixKey(px, 'n', x => Math.round(numIn(x, 1, 48, 12))); fixKey(px, 'margin', x => numIn(x, 0, 200, undefined)); return px; });
    s.defScenario = typeof s.defScenario === 'string' && SCEN_RX.test(s.defScenario) ? s.defScenario : 'AC/PL';
    healChrome(s);
    s.model = healModel(s.model);
    s.newFields = (Array.isArray(s.newFields) ? s.newFields : []).map(healBinding).filter(Boolean);
    s.newFields.forEach(f => ['desc', 'open', 'unit', 'target', 'owner', 'source'].forEach(k => fixKey(f, k, strOf)));
    if (isObj(s.design)) healDesign(s.design); else delete s.design;
    healDflt(s);
  }
  // Seiten: ohne Seiten ist es kein Mockup. Ungültige Seiten-IDs bekommen eine neue, Verweise (aktuelle Seite, Sprungziele,
  // Ansichten) ziehen mit. Eine doppelte Seiten-ID bekommt beim zweiten Mal eine neue (Verweise bleiben bei der ersten).
  // Knoten-IDs bleiben, wenn gültig (live.js nennt PBIR-Visuals danach).
  function healPages(s) {
    if (!Array.isArray(s.pages)) throw new Error('pages');
    s.pages = s.pages.filter(isObj); if (!s.pages.length) throw new Error('pages');
    const map = {}, seen = new Set();
    s.pages.forEach((p, i) => {
      if (!okId(p.id)) { const nid = uid(); if (typeof p.id === 'string') map[p.id] = nid; p.id = nid; }
      else if (seen.has(p.id)) p.id = uid();
      seen.add(p.id);
      p.name = typeof p.name === 'string' ? p.name : (p.name == null ? t('state.pageN', { n: i + 1 }) : strOf(p.name));
      p.notes = strOf(p.notes); ['question', 'viewLabel'].forEach(k => fixKey(p, k, strOf));
      fixKey(p, 'role', x => oneOf(x, PAGE_ROLES, undefined)); fixKey(p, 'pixelFree', x => !!x); fixKey(p, 'pbir', x => (isObj(x) ? x : undefined));
      healDflt(p);
      p.layout = healNode(p.layout, 0);
    });
    const ref = x => (typeof x === 'string' && hasOwn(map, x) ? map[x] : x);
    s.pages.forEach(p => {
      fixKey(p, 'viewOf', x => { const y = ref(x); return okId(y) && y !== p.id ? y : undefined; });
      leaves(p.layout).forEach(l => { const v = l.visual; if (!v) return; [v].concat(v.alts || []).forEach(x => { if (hasOwn(x, 'link')) { const y = ref(x.link); x.link = okId(y) ? y : ''; } }); });
    });
    s.cur = ref(s.cur);
    s.views.forEach(v => { if (!okId(v.id)) v.id = uid(); });
  }
  function migrate(s) {
    healTop(s);
    s.report = Object.assign({ audience: '', purpose: '', decision: '', participants: '', version: '0.1', dataDate: '' }, s.report || {});
    s.lang = (s.lang === 'en' || s.lang === 'de') ? s.lang : I18N.lang; s.fieldMeta = s.fieldMeta || {};
    s.target = TARGETS.includes(s.target) ? s.target : 'pbi'; s.views = Array.isArray(s.views) ? s.views.filter(v => v && typeof v === 'object') : [];
    s.views.forEach(v => { if (!v.id) v.id = uid(); v.name = String(v.name || ''); v.filters = String(v.filters || ''); });
    if (!s.version || s.version < 2) {
      const p = { id: uid(), name: s.pageName || t('state.firstPage'), notes: s.notes || '', layout: s.layout || ensureIds(CAT.templates[0].tree()) };
      s.pages = [p]; s.cur = p.id; delete s.layout; delete s.pageName; delete s.notes;
      const h = s.chrome.header; h.logoPos = h.logo === false ? 'none' : 'left'; h.navAuto = true; delete h.logo;
      s.design = { radius: 8, tile: 'border', pageBg: 'light', header: 'light', accent: '#C25A2D' };
      s.chrome.filter.topH = 56;
      s.version = 2;
    }
    healPages(s);
    s.design = Object.assign({ radius: 8, tile: 'border', pageBg: 'light', header: 'light', accent: '#C25A2D', palette: 'teal', nativePalette: 'neutral', pageBgHex: '#F4F4F1', tileBg: '#FFFFFF', ink: '#0F1E2E', headerBg: '#0F1E2E', headerInk: '#FFFFFF' }, s.design || {});
    s.pages.forEach(p => ensureIds(p.layout));
    if (!s.pages.find(p => p.id === s.cur)) s.cur = s.pages[0].id;
    // Stände ohne Merker (vor 0.5.2): einmal markieren und, wo eindeutig, in die Projektsprache heilen (B27)
    if (!s.dfltV) { try { markLegacy(s); relabelTexts(s.lang, s); relabelDemo(s.lang, s); } catch (e) { /* Stand bleibt wie gespeichert */ } s.dfltV = DFLT_V; }
    return s;
  }
  function ensureIds(node) {
    if (!node.id) node.id = uid();
    if (node.type === 'leaf') { if (node.visual) node.visual = normVisual(node.visual); }
    else node.children.forEach(c => ensureIds(c.node));
    return node;
  }
  function normVisual(v) {
    const def = CAT.byId[v.kind];
    const out = Object.assign({ kind: v.kind, engine: def ? def.engine : 'native', title: '', sub: '', scenario: S ? S.defScenario : 'AC/PL', roles: {}, notes: '', link: '', content: '', priority: '', status: 'open', openQuestion: false, analysis: {} }, v);
    if (def && !def.engines.includes(out.engine)) out.engine = def.engine;
    out.roles = out.roles || {}; out.analysis = out.analysis || {};
    if (out.roleRefs) { out.roles = resolveRoleRefs(out.roleRefs, def, out); delete out.roleRefs; }
    return out;
  }
  // 'Tabelle.Feld'-Referenzen einer Vorlage gegen das geladene Modell auflösen; unbekannte Felder bleiben weg
  // Mit v zählen die Darstellungsvarianten mit (Small Multiples bringt die Rolle multiples, Feldparameter mehr Achsenfelder)
  function resolveRoleRefs(refs, def, v) {
    const roles = {}; if (!S || !def) return roles; const rdefs = v ? CAT.rolesFor(def, v) : def.roles;
    Object.keys(refs).forEach(key => {
      const r = rdefs.find(x => x.key === key); if (!r) return;
      const list = refs[key].map(ref => findField(ref)).filter(Boolean).slice(0, r.max);
      if (list.length) roles[key] = list;
    });
    return roles;
  }
  function findField(ref) {
    const i = ref.indexOf('.'); if (i < 0) return null;
    const table = ref.slice(0, i);
    // Demo-Measures gibt es je Sprache unter anderem Namen (Umsatz / Revenue): erst den Namen selbst, dann seine Entsprechungen probieren
    const names = [ref.slice(i + 1)].concat(CAT.fieldAliases ? CAT.fieldAliases(ref.slice(i + 1)) : []);
    for (const name of names) { const f = lookupField(table, name); if (f) return f; }
    return null;
  }
  // Feld live im geladenen Modell bzw. unter den neu angelegten Feldern suchen (Tabelle und Name getrennt, Punkte im Namen sind erlaubt)
  function lookupField(table, name) {
    const t = S.model.tables.find(x => x.name === table);
    if (t) { const f = t.measures.find(x => x.name === name) || t.columns.find(x => x.name === name); if (f) return { table, name, kind: f.kind, type: f.type || '', isNew: false }; }
    const nf = S.newFields.find(x => x.table === table && x.name === name);
    if (nf) return { table, name, kind: nf.kind, type: nf.type || '', isNew: true };
    return null;
  }
  // Status einer Bindung, immer gegen den aktuellen Stand (Review B3): 'model' | 'new' | 'missing'.
  // Ohne geladenes Modell gibt es nichts zu prüfen; dann gilt das gespeicherte isNew.
  function fieldStatus(f) {
    if (!f || !S) return 'model';
    const hit = lookupField(f.table, f.name); if (hit) return hit.isNew ? 'new' : 'model';
    return S.model.tables.length ? 'missing' : (f.isNew ? 'new' : 'model');
  }
  function eachBinding(fn) {
    S.pages.forEach(p => visuals(p).forEach(l => Object.keys(l.visual.roles || {}).forEach(key => (l.visual.roles[key] || []).forEach(f => fn(f, l.visual, key, p)))));
    ((S.chrome.filter || {}).fields || []).forEach(f => fn(f, null, 'filter', null));
  }
  // Nach jedem Modellwechsel: isNew wahrheitsgemäß nachziehen und fehlende Felder markieren. Liefert die Zahl fehlender Felder.
  function syncFieldFlags() {
    const miss = new Set();
    eachBinding(f => { const st = fieldStatus(f); f.isNew = st === 'new'; if (st === 'missing') { f.missing = true; miss.add(f.table + '|' + f.name); } else delete f.missing; });
    return miss.size;
  }
  // Szenario-Kürzel aus einem Feldnamen (Review B2/B13). Erkannt werden Kürzel (PL, Umsatz_PY, PYTD) und Wörter (Vorjahr, Budget, Forecast, Plan).
  // strict: null, wenn nichts eindeutig ist (für Widerspruchsprüfungen); sonst die bisherige lose Erkennung mit PL als Rückfall.
  const BASIS_RX = [
    ['PY', /(^|[^A-Z])(PY|VJ)(TD|YTD)?(?![A-Z])|Vorjahr|[Pp]rior ?[Yy]ear|[Pp]revious ?[Yy]ear|[Ll]ast ?[Yy]ear/],
    ['BU', /(^|[^A-Z])BU(?![A-Z])|Budget/],
    ['FC', /(^|[^A-Z])FC(?![A-Z])|Forecast|Prognose|Hochrechnung/],
    ['PL', /(^|[^A-Z])PL(?![A-Z])|Plan/],
  ];
  function basisOfName(name, strict) {
    const s = String(name || ''); const hit = BASIS_RX.find(x => x[1].test(s)); if (hit) return hit[0];
    if (strict) return null;
    return /PY|VJ|Vorjahr/i.test(s) ? 'PY' : /BU|Budget/i.test(s) ? 'BU' : /FC|Forecast/i.test(s) ? 'FC' : 'PL';
  }
  // Vergleichsszenarien eines Szenario-Strings (alles außer AC): 'AC/PL/FC' → ['PL', 'FC']
  const SCEN_OPTIONS = ['AC/PL', 'AC/PY', 'AC/PL/FC', 'AC/PL/PY', 'AC/BU', 'PL/FC', 'AC'];
  function scenRefs(scen) { return String(scen || '').toUpperCase().split(/[^A-Z]+/).filter(x => ['PY', 'PL', 'BU', 'FC'].includes(x)); }
  // Die Rolle, die bei diesem Typ die Referenz trägt: 'ref' (mit Szenario-Wahl) oder 'goal' (KPI, Tacho; Szenario folgt dem Feld)
  function refRoleOf(def, v) { const rd = def ? CAT.rolesFor(def, v || { roles: {} }) : []; return rd.some(r => r.key === 'ref') ? 'ref' : (rd.some(r => r.key === 'goal') ? 'goal' : null); }
  // Widerspruch zwischen Szenario bzw. Δ-Basis und gebundener Referenz (Review B2). null, wenn alles passt oder nichts eindeutig ist.
  function refMismatch(v) {
    const def = v && CAT.byId[v.kind]; if (!def || def.plain) return null;
    const key = refRoleOf(def, v); if (!key) return null;
    const bound = ((v.roles || {})[key] || []).map((f, idx) => ({ f, idx, b: basisOfName(f.name, true) })).filter(x => x.b);
    if (!bound.length) return null;
    // note: „ (PL)" hinter dem Feldnamen, außer der Name ist schon das Kürzel selbst
    const hit = (x, want, kind) => ({ kind, roleKey: key, idx: x.idx, field: x.f, fieldBasis: x.b, want, scenario: v.scenario, note: String(x.f.name).trim().toUpperCase() === x.b ? '' : ' (' + x.b + ')' });
    if (key === 'ref') {
      const want = scenRefs(v.scenario);
      const off = want.length ? bound.find(x => !want.includes(x.b)) : null;
      if (off) {
        // extra: alle Kürzel des Szenarios sind schon gebunden, das Feld ist zusätzlich (z. B. AC/PL mit PL und PY). Dann kein Tausch, nur Szenario erweitern.
        const free = want.filter(w => !bound.some(x => x.b === w)); const m = hit(off, free[0] || want[0], 'scenario'); if (!free.length) m.extra = true; return m;
      }
    }
    const a = v.analysis || {};
    if (a.deltaBasis && !bound.some(x => x.b === a.deltaBasis)) return hit(bound[0], a.deltaBasis, 'basis');
    return null;
  }
  // Tauschvorschlag: dasselbe Feld mit getauschtem Kürzel (PL → PY, Umsatz_PL → Umsatz_PY), zuerst in derselben Tabelle. Kein Raten über andere Namen.
  function swapCandidate(f, want) {
    const from = basisOfName(f.name, true); if (!from || !want || from === want) return null;
    const rx = new RegExp('(^|[^A-Z])' + from + '(?![A-Z])'); if (!rx.test(f.name)) return null;
    const name = f.name.replace(rx, '$1' + want); if (name === f.name) return null;
    const same = lookupField(f.table, name); if (same && same.kind === f.kind) return same;
    for (const tb of S.model.tables) { const hit = lookupField(tb.name, name); if (hit && hit.kind === f.kind) return hit; }
    const nf = S.newFields.find(x => x.name === name && x.kind === f.kind); return nf ? lookupField(nf.table, nf.name) : null;
  }
  // Tausch nur anbieten, wenn danach nichts mehr widerspricht. Fordert das getauschte Feld ein anderes Szenario (Δ-Basis BU, Szenario AC/PL,
  // gebunden PL → BU), zieht das Szenario mit (AC/BU). Sonst endete der Tausch im Gegenhinweis, dessen Tausch wieder zurückführt (B2).
  function swapPlan(v, mm) {
    const cand = mm.extra ? null : swapCandidate(mm.field, mm.want); if (!cand) return null;
    const probe = JSON.parse(JSON.stringify(v)); probe.roles[mm.roleKey][mm.idx] = { table: cand.table, name: cand.name, kind: cand.kind, type: cand.type || '', isNew: !!cand.isNew };
    let after = refMismatch(probe), scen = null;
    if (after && after.kind === 'scenario' && !after.extra) { scen = scenarioFor(probe, after); if (scen) { probe.scenario = scen; after = refMismatch(probe); } }
    return after ? { cand, blocked: true } : { cand, scen };
  }
  // Passendes Szenario zur gebundenen Referenz: das aktuelle mit getauschtem Kürzel, sonst die erste Auswahl, die alle gebundenen Kürzel enthält
  function scenarioFor(v, mm) {
    const bases = (((v.roles || {})[mm.roleKey]) || []).map(f => basisOfName(f.name, true)).filter(Boolean);
    const swapped = String(v.scenario || 'AC/PL').split('/').map(x => x === mm.want ? mm.fieldBasis : x).join('/');
    if (SCEN_OPTIONS.includes(swapped) && bases.every(b => scenRefs(swapped).includes(b))) return swapped;
    return SCEN_OPTIONS.find(s => s !== 'AC' && bases.every(b => scenRefs(s).includes(b))) || null;
  }
  /* Szenario, wie es die Kachel zeigt: Bindung vor Auswahl (AUDIT-DEPLOY4, Ursache 6). EINE Regel für Skizze, Analyse und Export
     (mockup-live/CONTRACT.md, Abschnitt „Kachel-Anzeige"):
     1. Referenz gebunden: gezeigt werden genau die gebundenen Szenarien. Das Kürzel kommt aus dem Feldnamen, ohne Kürzel im Namen
        das nächste noch freie Kürzel der Szenario-Auswahl, sonst PL. Ein FC-Feld in der Referenzrolle ist der Forecast-Anteil,
        kein Bezug (bei der Ziel-Rolle von KPI und Tacho bleibt FC ein Bezug, Review B13).
     2. Keine Referenz gebunden, aber die Hauptkennzahl: kein Bezug, keine Δ-Ebene (source 'none'), wie in Desktop.
        Ist die Referenz eine Pflichtrolle (absvar, bridge …), gilt 3: die Kachel ist ohnehin als unvollständig markiert.
     3. Sonst Platzhalter (source 'placeholder'): die Szenario-Auswahl, auf der Kachel als gestrichelter Chip „PL ?" markiert.
     Forecast-Anteil: wenn die Forecast-Rolle gebunden ist, ein FC-Feld in der Referenz liegt, oder im Platzhalter laut Auswahl.
     Δ-Basis: die gewählte, wenn sie gezeigt wird, sonst automatisch PL > BU > PY (wie ChartKitchen „auto": plan vor py).
     Eine gewählte, aber nicht gezeigte Basis bleibt als basisRequested stehen; den Widerspruch meldet refMismatch.
     Typen ohne Referenz- und Zielrolle (Pareto, Wasserfall …) und die nativen Klassiker zeigen nur die Hauptreihe. */
  const AUTO_BASIS = ['PL', 'BU', 'PY'];
  function effScen(v) {
    const def = (v && CAT.byId[v.kind]) || null;
    const out = { roleKey: null, source: null, main: 'AC', refs: [], fc: false, scenarios: ['AC'], basis: null, basisSource: null, basisRequested: null, declared: [], placeholders: [], refFields: [] };
    if (!v || !def || def.plain) return out;
    const roles = v.roles || {}; const a = v.analysis || {}; const key = refRoleOf(def, v); out.roleKey = key;
    const declList = String(v.scenario || 'AC/PL').toUpperCase().split(/[^A-Z]+/).filter(x => ['AC', 'PY', 'PL', 'BU', 'FC'].includes(x));
    out.main = declList.includes('AC') || !declList.includes('FC') ? 'AC' : 'FC';
    const declRefs = declList.filter(x => x !== out.main && x !== 'FC'); const declFC = declList.includes('FC') && out.main !== 'FC';
    out.declared = declRefs.slice();
    const fcBound = !!((roles.fc || []).length);
    if (key) {
      const bound = roles[key] || []; const want = a.deltaBasis || null;
      if (bound.length) {
        out.source = 'bound';
        const codes = bound.map(f => basisOfName(f.name, true)); const free = declRefs.filter(x => !codes.includes(x)); let fcRef = false;
        bound.forEach((f, i) => {
          let c = codes[i];
          if (!c) c = key === 'goal' ? (want || (/PY/i.test(f.name) ? 'PY' : 'PL')) : (free.shift() || 'PL');
          out.refFields.push({ code: c, field: f });
          if (c === 'FC' && key === 'ref') { fcRef = true; return; }
          if (!out.refs.includes(c)) out.refs.push(c);
        });
        out.fc = fcBound || fcRef;
      } else if (primaryMeasure(v) && !CAT.rolesFor(def, v).some(r => r.key === key && r.req)) {
        out.source = 'none'; out.fc = fcBound; out.placeholders = key === 'goal' ? (want ? [want] : []) : declRefs.slice();
      } else {
        out.source = 'placeholder'; out.refs = key === 'goal' ? [want || declRefs[0] || 'PL'] : declRefs.slice(); out.fc = fcBound || declFC;
        out.placeholders = out.refs.slice();
      }
      if (out.refs.length) {
        if (want && out.refs.includes(want)) { out.basis = want; out.basisSource = 'explicit'; }
        else { out.basis = AUTO_BASIS.find(x => out.refs.includes(x)) || out.refs[0]; out.basisSource = 'auto'; if (want) out.basisRequested = want; }
      } else if (want) out.basisRequested = want;
    } else out.fc = fcBound && declFC;
    // Reihenfolge: Hauptreihe, Bezug (Δ-Basis), weitere Bezüge (Dreieck-Marke), Forecast
    const list = [out.main].concat(out.basis ? [out.basis] : [], out.refs.filter(r => r !== out.basis), out.fc ? ['FC'] : []);
    out.scenarios = list.filter((x, i) => list.indexOf(x) === i);
    return out;
  }
  // Szenario-String, mit dem die Skizze gezeichnet wird (Kurzform von effScen; render-png und Altaufrufer)
  function sketchScenario(v) { return effScen(v).scenarios.join('/'); }
  // Numerischer Schlüssel als Kategorie/Facette (RegionKey 1, 2, 3 …): die Skizze beschriftet dann mit Zahlen statt Beispielnamen
  const NUM_TYPE = /^(int64|double|decimal|integer|number|currency|int)$/i;
  function numericField(f) { if (!f) return false; const hit = lookupField(f.table, f.name); return !!(hit && NUM_TYPE.test(hit.type || '')); }
  // Alle Optionen für MK_SKETCH an einer Stelle: Bildschirm, PNG-Export (render-png.js) und Export-Analyse zeichnen damit dasselbe
  function sketchOpts(v, nodeId, extra) {
    const an = analysisOf(v); const e = effScen(v); const ti = tileInk(S.design); const ty = typo();
    const o = {
      scenarios: e.scenarios, scenario: e.scenarios.join('/'), deltaBasis: e.basis || undefined, noRef: e.source === 'none',
      seed: (seedOf(nodeId || '') + (window.MK_STAGE && window.MK_STAGE.on ? window.MK_STAGE.shift(v, nodeId) : 0)) % 1000, label: v.sub || '', scale: ui(), polarity: an.polarity,
      variance: { abs: an.deltaKind.includes('abs'), rel: an.deltaKind.includes('rel') }, unit: an.unit, lang: S.lang, content: v.content || '',
      antiPattern: !!ANTI[v.kind], palette: S.design.palette || 'teal', ink: ti.ink, dark: ti.dark, paper: S.design.tileBg || '#FFFFFF',
      fontScale: ty.scale * tileScale(v), fonts: { label: ty.chart }, nativePalette: S.design.nativePalette || 'neutral', nativeColors: S.design.brand ? S.design.brand.colors : undefined,
      sort: an.sort, topN: an.topN,
    };
    const r = v.roles || {};
    // Verlaufslinie (kpi, B3): nur mit gebundenem Zeitfeld; Hauptkennzahl gebunden, Zeitfeld nicht → keine Linie (so wie Desktop);
    // nichts gebunden → Platzhalter-Skizze (undefined, die Linie bleibt als Beispiel)
    const def = CAT.byId[v.kind];
    // Leere Pflichtrolle Kennzahl (KPI, Karte, Tacho): „?" statt einer erfundenen Zahl (Review R16)
    o.noMeasure = !!def && CAT.rolesFor(def, v).some(x => x.key === 'indicator' && x.req) && !(r.indicator || []).length;
    // KPI-Kachel: die Kachel ist schon die Karte und trägt den Titel, die Skizze zeichnet deshalb ohne eigenen Rahmen (mehr Inhalt)
    if (v.kind === 'kpi') o.bare = true;
    const tRole = def ? CAT.rolesFor(def, v).find(x => x.labelKey === 'timeSpark' || (x.labelKey === 'time' && !x.req)) : null;
    if (tRole) o.spark = (r[tRole.key] || []).length ? true : (primaryMeasure(v) ? false : undefined);
    if (v.kind === 'multiples' && numericField((r.series || [])[0])) o.catNames = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
    if (an.smallMultiples && numericField((r.multiples || [])[0])) o.multiplesLabels = ['1', '2', '3', '4', '5', '6'];
    return Object.assign(o, ckSketchOpt(v), samplesOpt(v), extra || {});
  }
  /* Deneb-Kacheln (deneb.js): Angaben für Block und Vorschau an einer Stelle. chartPx = Schriftgröße, die die Skizze an dieser Stelle hätte;
     die Bibliothek rechnet ihre Schrift aus der Fläche (Wurzel aus b × h / 44, 9 bis 17 px), der Faktor hebt sie bei Bedarf darauf an. */
  function denebCtx(v, w, h, scale) {
    const def = CAT.byId[v.kind]; const an = analysisOf(v), e = effScen(v), ty = typo();
    const px = ty.chart * ty.scale * tileScale(v) * (scale || ui()), base = clamp(Math.sqrt(Math.max(1, w * h)) / 44, 9, 17);
    return {
      scen: { roleKey: e.roleKey, refs: e.refs, fc: e.fc, basis: e.basis, refFields: e.refFields },
      analysis: { polarity: an.polarity, displayUnits: an.displayUnits, decimals: an.decimals, unit: an.unit, sort: an.sort, topN: an.topN, message: an.message },
      samples: samplesOf(v), lang: S.lang, palette: S.design.palette || 'teal', dark: tileInk(S.design).dark, fontFactor: clamp(px / base, 1, 1.5),
      roleKeys: def ? CAT.rolesFor(def, v).map(r => r.key) : [],
    };
  }
  // Bild einer Kachel: bei Deneb das Chart der Bibliothek (kommt nach, bis dahin die Skizze), sonst die Skizze. o: { scale, force, opts }
  function tileSvg(v, nodeId, w, h, o) {
    if (!window.MK_SKETCH) return ''; o = o || {};
    const def = CAT.byId[v.kind] || {}; const an = analysisOf(v); const fn = an.smallMultiples && window.MK_SKETCH.small ? window.MK_SKETCH.small : window.MK_SKETCH;
    const sketch = () => fn(def.sketch || v.kind, w, h, sketchOpts(v, nodeId, o.opts)) || '';
    if (window.MK_DENEB && window.MK_DENEB.active(v)) return window.MK_DENEB.svg(v, denebCtx(v, w, h, o.scale), w, h, (o.slot || 't') + ':' + nodeId, sketch, o.force) || '';
    return sketch();
  }
  // Titel im Chart (Deneb-Einstellung): die Kachel zeigt dann keinen eigenen Kopf und keine Botschaftszeile
  const headInChart = v => !!(v && window.MK_DENEB && window.MK_DENEB.titleInChart(v));
  // Gestrichelte Chips „PL ?" für Bezüge, die das Szenario vorsieht, aber nicht gebunden sind (Platzhalter bzw. nur AC gezeigt)
  function placeholderChips(v) {
    const e = effScen(v); if (!e.placeholders.length) return [];
    return e.placeholders.map(b => ({ t: b + ' ?', tip: t(e.source === 'none' ? 'canvas.refNone' : 'canvas.refPlaceholder', { b }) }));
  }
  // Kachelgeometrie wie auf dem Bildschirm (tileHtml, render-png.js, Export): Kopf, Fuß, Fläche der Skizze
  function tileGeom(v, rect, hasChips) {
    const k = ui(); const pad = Math.round(S.spacing.pad * k); const tiny = rect.h < 70 * k || rect.w < 110 * k;
    const inChart = headInChart(v); const headH = v && !inChart && (v.title || v.sub) ? (tiny ? 18 : 24) * k : 0; const footH = hasChips && !tiny ? 18 * k : 0;
    const msg = inChart ? '' : String(((v && v.analysis) || {}).message || '').trim();
    const msgFs = typo().sub * typo().scale * (v ? tileScale(v) : 1) * k, msgH = msg && !tiny ? Math.round(msgFs * 1.4 + 2 * k) : 0;
    return { k, pad, tiny, headH, footH, msg, msgH, bw: Math.max(20, rect.w - 2 * pad - 4), bh: Math.max(12, rect.h - headH - msgH - footH - pad - 6) };
  }
  const hasChipsOf = v => !!(v && (chipList(v).length || (v.link && S.pages.some(p => p.id === v.link))));
  // Was die Skizze einer Kachel tatsächlich zeichnet (sketches.js, o.report): Bezüge, Marke, Δ-Ebenen, Beschriftung, Σ, FC, Einheit, Schrift
  function sketchInfo(node, rect) {
    const v = node && node.visual; if (!v || !window.MK_SKETCH) return null;
    const def = CAT.byId[v.kind] || {}; const g = tileGeom(v, rect, hasChipsOf(v)); const an = analysisOf(v);
    const fn = an.smallMultiples && window.MK_SKETCH.small ? window.MK_SKETCH.small : window.MK_SKETCH;
    let svg = ''; try { svg = fn(def.sketch || v.kind, g.bw, g.bh, sketchOpts(v, node.id, { report: true })); } catch (e) { svg = ''; }
    const m = /\sdata-mk-drawn="([^"]*)"/.exec(String(svg).slice(0, 2000));
    let drawn = null; if (m) try { drawn = JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')); } catch (e) { drawn = null; }
    return { geom: g, drawn };
  }

  let S = null, sel = null, zoom = 1, undoStack = [], redoStack = [], lastRects = { leaves: [], gutters: [] };
  // Einrichten-Modus: eine Kachel groß im Blick (Zoom), der Rest der Seite tritt zurück. focusId = Kachel, zoomBefore = Zoom davor.
  let focusId = null, zoomBefore = null;
  const page = () => S.pages.find(p => p.id === S.cur) || S.pages[0];
  // Skalierungsfaktor für Schriften/Abstände. canvas.base = logische Breite, auf die sich alle Basismaße beziehen:
  // 1280 (Vorgabe) für Berichtsseiten, 400 für das Handy-Format (1080 px breit entsprechen rund 400 CSS-Pixeln, Faktor 2,7).
  const ui = () => clamp(S.canvas.w / (S.canvas.base || 1280), 0.6, 3.2);
  // pixelgrid.js rechnet intern immer mit Breite/1280. Der Ausgleichsfaktor bringt Rahmenmaße und Ränder auf ui().
  const uiComp = () => ui() / clamp(S.canvas.w / 1280, 0.6, 3.2);
  const ANTI = { pie: true, gauge: true };                         // nicht IBCS-konforme Typen: Skizze wird markiert
  // Analyse-Angaben einer Kachel mit Defaults auflösen (Vertrag v3): alles Entschiedene steht in v.analysis, Rest wird sichtbar abgeleitet
  function primaryMeasure(v) { const r = v.roles || {}; const list = r.ac || r.indicator || r.values || r.y || []; return list[0] || null; }
  // Seitennavigation: 'header' | 'footer' | 'off' (aeltere Staende kennen nur header.navOn)
  // Typografie: zentrale Basisgroessen (px bei 1280 px Breite) und Skalierung, je Kachel ueberschreibbar
  const TYPO_DEF = { scale: 1, title: 12, sub: 9.5, chart: 9 };
  // Schrift „Automatisch" (ab 0.15.0, Vorgabe): Basisgrößen wie bisher, die Seite skaliert sie mit k (Canvas-Breite / Basis).
  // Darunter gilt eine Mindestgröße in Canvas-Pixeln, damit im Bericht nichts unter 10,5 pt (Titel), 9 pt (Untertitel) und
  // 8 pt (Diagramm) fällt; das greift bei HD und kleiner. Je Kachel kommt ein Faktor aus ihrer Fläche dazu (0,9 bis 1,2):
  // kleine Karten etwas kleiner, große Hauptgrafiken etwas größer. Werte von Hand (design.typo.mode 'manual' bzw. ältere
  // Stände mit eigenen Werten) und der Faktor einer Kachel im Kachel-Fenster überschreiben die Automatik.
  const TYPO_MIN_PX = { title: 14, sub: 12, chart: 10.7 };
  const ceilHalf = x => Math.ceil(x * 2 - 1e-9) / 2;
  function typoMode(d) { d = d || (S && S.design) || {}; const t0 = d.typo; if (!t0 || typeof t0 !== 'object') return 'auto'; if (t0.mode) return t0.mode === 'manual' ? 'manual' : 'auto'; return ['title', 'sub', 'chart', 'scale'].some(k => t0[k] != null) ? 'manual' : 'auto'; }
  function typo() {
    const t0 = (S.design && S.design.typo) || {};
    if (typoMode() === 'manual') { const o = Object.assign({}, TYPO_DEF); ['scale', 'title', 'sub', 'chart'].forEach(k => { if (t0[k] != null && isFinite(+t0[k])) o[k] = +t0[k]; }); o.mode = 'manual'; return o; }
    const k = ui(); const sub = ceilHalf(Math.max(TYPO_DEF.sub, TYPO_MIN_PX.sub / k));
    return { scale: 1, title: ceilHalf(Math.max(TYPO_DEF.title, TYPO_MIN_PX.title / k, sub * 1.2)), sub, chart: ceilHalf(Math.max(TYPO_DEF.chart, TYPO_MIN_PX.chart / k)), mode: 'auto' };
  }
  // Faktor je Kachel aus ihrer Fläche in logischen Pixeln (Basis 1280): vierte Wurzel des Verhältnisses zu 380 × 240, auf 0,05 gerundet
  const autoScale = new WeakMap();
  function autoTileScale(rect) {
    const k = ui(); const w = rect.w / k, h = rect.h / k;
    const f = Math.pow(Math.max(1, w * h) / (380 * 240), 0.25);
    // Untergrenze: auch verkleinert bleiben Titel, Untertitel und Diagramm über den Mindestgrößen am Bildschirm
    const t = typo(); const floor = Math.ceil(Math.max(0.9, ...Object.keys(TYPO_MIN_PX).map(key => TYPO_MIN_PX[key] / ((t[key] || 1) * k))) * 20 - 1e-9) / 20;
    return Math.max(floor, Math.round(clamp(Math.min(f, 0.16 * h / 12), 0.9, 1.2) * 20) / 20);
  }
  function tileScale(v) { if (v && v.typo && v.typo.scale) return v.typo.scale; if (v && typoMode() === 'auto' && autoScale.has(v)) return autoScale.get(v); return 1; }
  function navPosOf(c) { c = c || S.chrome; return c.navPos || (c.header.navOn === false ? 'off' : 'header'); }
  // Seitenrolle: nav = steht in der Navigation, detail = ausgeblendet (Sprung per Schaltfläche), drill = Drillthrough-Ziel (ausgeblendet)
  const PAGE_ROLES = ['nav', 'detail', 'drill'];
  function roleOf(p) { return p && PAGE_ROLES.includes(p.role) ? p.role : 'nav'; }
  function navNames(c) { c = c || S.chrome; return c.header.navAuto ? S.pages.filter(p => roleOf(p) === 'nav').map(p => p.name) : (c.header.nav || []); }
  // Beispielwerte je Kachel (v0.4.7): v.samples = { cats, values, ref } als Rohtext; hier geparst.
  // Zahlen: eine je Zeile, Semikolon oder Tab; bei einer Zeile auch Leerzeichen. Tausenderpunkte/-kommas nach Sprache.
  function parseNums(txt) {
    if (!txt) return [];
    let toks = String(txt).split(/[\n;\t]+/).map(x => x.trim()).filter(Boolean);
    if (toks.length === 1) toks = toks[0].split(/\s+/).filter(Boolean);
    return toks.map(x => { let s = x.replace(/[^0-9,.\-]/g, ''); if (S.lang === 'en') s = s.replace(/,/g, ''); else s = s.replace(/\./g, '').replace(',', '.'); const n = parseFloat(s); return isFinite(n) ? n : null; }).filter(n => n !== null);
  }
  function parseCats(txt) { return String(txt || '').split(/[\n;\t,]+/).map(x => x.trim()).filter(Boolean); }
  function samplesOf(v) {
    const s = v && v.samples; if (!s) return null;
    const o = { categories: parseCats(s.cats), values: parseNums(s.values), refValues: parseNums(s.ref) };
    return (o.categories.length || o.values.length || o.refValues.length) ? o : null;
  }
  function samplesOpt(v) {
    const s = samplesOf(v); const o = {}; if (!s) return o;
    if (s.categories.length) o.cats = s.categories; if (s.values.length) o.values = s.values; if (s.refValues.length) o.refValues = s.refValues;
    return o;
  }
  // deltaBasis ist die WIRKSAME Basis (effScen): die, gegen die die Skizze rechnet, null ohne gezeigten Bezug.
  // Gewählt, aber nicht gezeigt: deltaBasisRequested. deltaBasisSource: 'explicit' | 'auto' | null.
  function analysisOf(v) {
    const a = v.analysis || {}; const pm = primaryMeasure(v); const e = effScen(v);
    return {
      polarity: a.polarity || CAT.polarityFor(pm ? pm.name : v.title), polarityAuto: !a.polarity,
      deltaBasis: e.basis, deltaBasisAuto: e.basisSource !== 'explicit', deltaBasisSource: e.basisSource, deltaBasisRequested: e.basisRequested,
      deltaKind: a.deltaKind || ['abs', 'rel'],
      unit: a.unit || '', displayUnits: a.displayUnits || 'auto', decimals: a.decimals == null ? null : a.decimals,
      sort: a.sort || null, topN: a.topN || null, timeGrain: a.timeGrain || null, cumulative: !!a.cumulative, scaleGroup: a.scaleGroup || '', message: a.message || '',
      smallMultiples: !!a.smallMultiples, fieldParam: !!a.fieldParam, fieldParamName: a.fieldParamName || '',
      // Bedingte Formatierung je Spalte (Tabellen, ab MockupKitchen-App 0.4): [{ field: 'Tabelle.Feld', rule, note? }]
      columnFormats: Array.isArray(a.columnFormats) && a.columnFormats.length ? a.columnFormats.filter(c => c && c.field && c.rule).map(c => Object.assign({ field: String(c.field), rule: String(c.rule) }, c.note ? { note: String(c.note) } : {})) : null,
    };
  }

  // ChartKitchen-Optionen (ab 1.47) als Skizzen-Optionen: nur bei engine ck, damit native Kacheln wie bisher aussehen.
  // KPI ohne Zeitfeld zeichnet keinen Verlauf (wie das Visual), die Brücke folgt der Ausrichtung (auto = Balken).
  function ckSketchOpt(v) {
    const o = {}; if (!v) return o;
    const bound = key => !!(((v.roles || {})[key]) || []).length;
    if (v.kind === 'scatter' || v.kind === 'scatpath' || v.kind === 'bubshare') o.bubble = bound('size');
    // P&L Statement byDatenWG (engine custom): Vorlage und Karten-Art des Werttreiberbaums (ab 0.7.0)
    if (v.engine === 'custom') {
      if (v.kind === 'pnlmega' || v.kind === 'pnlbs') o.template = CAT.ckValue(v, 'template');
      if (v.kind === 'pnltree') o.treeCard = CAT.ckValue(v, 'treeCard');
      return o;
    }
    if (v.engine !== 'ck') return o;
    // Typen aus ChartKitchen 1.55 bis 1.57 (ab 0.7.0)
    if (v.kind === 'stockflow') o.net = CAT.ckValue(v, 'sfNet') !== 'off';
    if (v.kind === 'cumline') o.cumKind = CAT.ckValue(v, 'cumulativeKind');
    if (v.kind === 'scatpath') { o.play = CAT.ckValue(v, 'scatterPlay') === 'on'; o.arrow = CAT.ckValue(v, 'scatterPathArrow') === 'on'; }
    if (v.kind === 'bubshare') o.total = CAT.ckValue(v, 'scatterTotalBubble') === 'on';
    if (v.kind === 'kpi') o.trend = bound('category') ? CAT.ckValue(v, 'cardTrendChart') : 'off';
    if (v.kind === 'bridge') o.orient = CAT.ckValue(v, 'bridgeOrientation') === 'columns' ? 'columns' : 'bars';
    if (v.kind === 'scatter') o.quadrant = CAT.ckValue(v, 'scatterQuadrant');
    return o;
  }

  // Kaputter Autosave (W15): nicht still verwerfen, sondern unter LS_BROKEN sichern, frisch starten und es sagen (loadNote)
  const LS_BROKEN = LS_KEY + '.broken';
  let loadRaw = null, loadNote = '';
  function keepBroken(raw) { let ok = false; try { localStorage.setItem(LS_BROKEN, raw); ok = true; } catch (e) { /* voll oder blockiert */ } loadNote = ok ? t('toast.autosaveBroken', { k: LS_BROKEN }) : t('toast.autosaveBrokenLost'); }
  function freshState() { S = defaultState(); S.pages.forEach(p => markTemplate(ensureIds(p.layout))); }   // erst mit gesetztem S werden die Vorlagenfelder gebunden
  function load() {
    // Die Sprache des Projekts gewinnt über die zuletzt gemerkte UI-Sprache; ein neues Projekt erbt die UI-Sprache.
    // Beim Laden wird nichts umbenannt: Stände ohne Merker heilt migrate() einmal (dfltV), danach folgen nur markierte Standardtexte einem Sprachwechsel.
    try { loadRaw = localStorage.getItem(LS_KEY); } catch (e) { loadRaw = null; }
    if (loadRaw) {
      try { S = migrate(plainCopy(JSON.parse(loadRaw))); I18N.set(S.lang); try { syncFieldFlags(); } catch (e) { /* Prüfung darf das Laden nie verhindern */ } return; }
      catch (e) { keepBroken(loadRaw); }
    }
    freshState();
  }
  // mk:changed meldet jede Änderung am Stand (live.js schreibt daraufhin die Spec in den Projektordner), ohne den Zustand abzufragen
  // Speicher voll (W16): nicht mehr still, sondern Hinweis mit „Speichern", Markierung am Knopf und Warnung beim Schließen.
  // Gesperrter Speicher (z. B. Sandbox ohne localStorage) bleibt still: dort gibt es keinen Autosave, den man verlieren könnte.
  let saveFailed = false, saveWarnAt = 0, ownWrite = '';
  const isQuota = e => !!e && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22 || e.code === 1014);
  function markUnsaved(on) {
    saveFailed = on; const b = $('#btnSave'); if (b) { b.classList.toggle('unsaved', on); b.title = t(on ? 'toast.autosaveFull' : 'tip.save'); }
    if (!on) return; const now = Date.now(); if (now - saveWarnAt < 30000) return; saveWarnAt = now;
    setTimeout(() => toastBtn(t('toast.autosaveFull'), t('toast.saveNow'), () => { const sb = $('#btnSave'); if (sb) sb.click(); }, 10000), 0);
  }
  // Autosave gedrosselt (E9): Beim Tippen und Ziehen schrieb jeder Anschlag den ganzen Stand (mit großem Modell über 1 MB) in den Speicher.
  // persist() merkt sich die Änderung und schreibt spätestens nach SAVE_MS. Sofort geschrieben wird bei persist(true) (jeder Rückgängig-Schritt,
  // Rückgängig selbst, Sprache, Datei öffnen), beim Seitenwechsel und bevor die Seite geht (pagehide, beforeunload, Tab verdeckt).
  // mk:changed geht weiter bei jeder Änderung sofort raus (live.js, dwg-Brücke).
  const SAVE_MS = 400; let saveT = 0, saveDirty = false, savedCur = null;
  function writeSave() {
    let ok = false, quota = false; const raw = JSON.stringify(S);
    try { localStorage.setItem(LS_KEY, raw); ok = true; ownWrite = raw; } catch (e) { quota = isQuota(e); }
    savedCur = S.cur;
    if (quota) markUnsaved(true); else if (ok && saveFailed) { markUnsaved(false); toast(t('toast.autosaveBack')); }
  }
  function flushSave() { if (saveT) { clearTimeout(saveT); saveT = 0; } if (!saveDirty) return; saveDirty = false; writeSave(); }
  function dropPendingSave() { if (saveT) { clearTimeout(saveT); saveT = 0; } saveDirty = false; }
  function persist(now) {
    saveDirty = true;
    if (now === true || S.cur !== savedCur) flushSave(); else if (!saveT) saveT = setTimeout(flushSave, SAVE_MS);
    try { window.dispatchEvent(new Event('mk:changed')); } catch (e) { /* Listener-Fehler nicht weitertragen */ }
  }
  window.addEventListener('pagehide', flushSave);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushSave(); });
  window.addEventListener('beforeunload', e => { flushSave(); if (!saveFailed) return; try { if (cleanPrint !== null && cleanPrint === fingerprint(S)) return; } catch (x) { /* warnen */ } e.preventDefault(); e.returnValue = ''; });
  // Zweiter Tab (W16): schreibt ein anderer Tab den Autosave, überschreiben sich beide gegenseitig. Hinweis mit „Neu laden".
  let otherTabAt = 0;
  window.addEventListener('storage', e => {
    if (e.key !== LS_KEY || e.newValue == null || e.newValue === ownWrite) return;
    const now = Date.now(); if (now - otherTabAt < 20000) return; otherTabAt = now;
    // Neu laden holt den Stand des anderen Tabs: ein noch ausstehendes eigenes Speichern darf ihn beim Verlassen nicht überschreiben
    toastBtn(t('toast.otherTab'), t('toast.reload'), () => { dropPendingSave(); location.reload(); }, 12000);
  });
  // Verlauf: höchstens UNDO_MAX Schritte (Tooltip tip.undo nennt dieselbe Zahl). Fällt ein alter Schritt heraus, merkt sich
  // undoDropped das, damit Strg+Z am Ende ehrlich „Verlauf voll, ältere verworfen" meldet statt „nichts rückgängig zu machen".
  // undoDropped: false | 'limit' (Verlauf voll) | 'new' („Neu" hat den älteren Verlauf verworfen)
  const UNDO_MAX = 200; let undoDropped = false;
  // undoLabels/redoLabels laufen parallel zu den Stapeln: Name der Aktion (aus toastUndo), damit Strg+Z sagt, was es zurücknimmt (Review 09.10.)
  let undoLabels = [], redoLabels = [];
  function pushUndo(s) { undoStack.push(s); undoLabels.push(null); if (undoStack.length > UNDO_MAX) { undoStack.shift(); undoLabels.shift(); if (undoDropped !== 'new') undoDropped = 'limit'; } redoStack = []; redoLabels = []; pruneModels(); syncUndoButtons(); }
  function syncUndoButtons() { const u = $('#btnUndo'), r = $('#btnRedo'); if (u) u.disabled = !undoStack.length && !undoDropped; if (r) r.disabled = !redoStack.length; }
  // ---- Verlauf ohne Modellkopien (E9) ----
  // Ein Schritt im Verlauf ist { s, m }: s ist der Stand als JSON, das Modell steht darin nur als Marke { $mkModel: m }. Jede Fassung des Modells
  // liegt einmal als JSON in modelStore. Vorher trug jeder der bis zu 200 Schritte eine volle Kopie (1,3 MB Modell: über 500 MB Speicher).
  // Fassungen werden am Inhalt erkannt (ein JSON.stringify des Modells, rund 1 ms bei 1,3 MB): auch ein an Ort und Stelle geändertes Modell
  // ergibt eine neue Fassung, Rückgängig nimmt Modelländerungen also weiter zurück. Nicht mehr erreichbare Fassungen fallen in pruneModels() weg.
  const modelStore = new Map(); let modelSeq = 0, modelCur = 0, modelJson = null;
  function curModelVer() {
    const j = JSON.stringify(S.model === undefined ? null : S.model);
    if (modelJson !== null && j === modelJson) return modelCur;
    for (const [v, mj] of modelStore) if (mj === j) { modelCur = v; modelJson = mj; return v; }
    modelCur = ++modelSeq; modelJson = j; modelStore.set(modelCur, j); pruneModels(); return modelCur;
  }
  function pruneModels() {
    if (modelStore.size <= 2) return;
    const keep = new Set([modelCur]), add = e => { if (e && e.m != null) keep.add(e.m); };
    undoStack.forEach(add); redoStack.forEach(add); add(snap);
    Array.from(modelStore.keys()).forEach(v => { if (!keep.has(v)) modelStore.delete(v); });
  }
  function snapNow() {
    const v = curModelVer(), m = S.model;
    S.model = { $mkModel: v };   // Platzhalter an derselben Stelle, die Reihenfolge der Schlüssel bleibt
    try { return { s: JSON.stringify(S), m: v }; } finally { S.model = m; }
  }
  // Stand aus dem Verlauf: das Modell aus modelStore, bei unveränderter Fassung das lebende Objekt (spart das Parsen)
  function restoreSnap(e) {
    const st = JSON.parse(e.s), v = st && st.model && st.model.$mkModel;
    if (v != null) {
      const j = v === modelCur ? null : modelStore.get(v);
      st.model = j == null ? S.model : JSON.parse(j);
      if (j != null) { modelCur = v; modelJson = j; }
    }
    S = migrate(st);
  }
  // Verlauf und Fassungen für Prüfungen (tests/mockup/perf.test.js): Zeichen in den Schritten und in den gemerkten Modellen
  function historyStats() {
    const len = a => a.reduce((n, e) => n + e.s.length, 0); let mc = 0; modelStore.forEach(j => { mc += j.length; });
    return { undo: undoStack.length, redo: redoStack.length, stepChars: len(undoStack) + len(redoStack) + (snap ? snap.s.length : 0), models: modelStore.size, modelChars: mc };
  }
  let snap = null;
  const snapChanged = () => snap !== null && snap.s !== snapNow().s;
  function commit(opts) {
    const step = !(opts && opts.noUndo);
    if (step) { if (snap !== null) pushUndo(snap); snap = null; settleZones(); }
    persist(step); if (opts && opts.keep) renderFocusSoon(); else if (opts && opts.soon) renderSoon(); else render();
    if (snap === null) snap = snapNow();
  }
  // Nur ein Schritt, wenn sich seit dem letzten Stand etwas geändert hat (W20): ein leerer Schritt leerte sonst „Wiederholen"
  function mark() { const cur = snapNow(); if (snap !== null && snap.s !== cur.s) pushUndo(snap); const moved = settleZones(); if (moved) renderSoon(); snap = moved ? snapNow() : cur; persist(true); }
  // Wiederhergestellte Stände in die aktuelle UI-Sprache bringen (die Sprache ist eine Ansichtseinstellung, kein Bearbeitungsschritt)
  function syncLang() { if (S.lang !== I18N.lang) { relabelDefaults(I18N.lang); S.lang = I18N.lang; } }
  function undo() {
    if (!undoStack.length) return toast(undoDropped === 'new' ? t('toast.undoAfterNew') : undoDropped ? t('toast.undoLimit', { n: UNDO_MAX }) : t('toast.nothingUndo'));
    redoStack.push(snapNow()); const lbl = undoLabels.pop() || null; redoLabels.push(lbl);
    restoreSnap(undoStack.pop()); syncLang(); syncLatKey(); sel = null; snap = null; persist(true); render(); snap = snapNow(); syncUndoButtons();
    toast(lbl ? t('toast.undoneX', { a: lbl }) : t('toast.undone'));
  }
  function redo() {
    if (!redoStack.length) return toast(t('toast.nothingRedo'));
    undoStack.push(snapNow()); const lbl = redoLabels.pop() || null; undoLabels.push(lbl);
    restoreSnap(redoStack.pop()); syncLang(); syncLatKey(); sel = null; snap = null; persist(true); render(); snap = snapNow(); syncUndoButtons();
    toast(lbl ? t('toast.redoneX', { a: lbl }) : t('toast.redone'));
  }
  // ---- Standardtexte und Sprachwechsel (B27) -----------------------------------------------------------------
  // Ein Standardtext trägt seinen i18n-Schlüssel als Merker: obj.dflt[prop] = 'state.newReport' (Seitenzahlen: ['state.pageN', { n: 2 }]).
  // Nur markierte Texte folgen einem Sprachwechsel; wer den Text bearbeitet, löscht den Merker (dropDefault). Früher wurde am Wortlaut
  // geraten, dann wurde ein eigener Text wie „Overview" in einem deutschen Bericht beim Neuladen still zu „Übersicht".
  const DFLT_V = 1;
  function setDefault(obj, prop, key, vars) { if (obj) (obj.dflt = obj.dflt || {})[prop] = vars ? [key, vars] : key; }
  function dropDefault(obj, prop) { if (obj && obj.dflt && prop in obj.dflt) { delete obj.dflt[prop]; if (!Object.keys(obj.dflt).length) delete obj.dflt; } }
  const tplKeys = () => Object.keys(I18N.dict.de).filter(k => k.indexOf('tpl.t.') === 0);
  // Vorlagen-Visuals: Titel, Untertitel, Notiz und Text (Platzhalter des Start-Assistenten, ab 1.0) kommen aus tpl.t.* in der UI-Sprache; gleich nach dem Anlegen markieren
  function markTemplate(node) {
    const keys = tplKeys();
    leaves(node).forEach(l => { const v = l.visual; if (!v) return; ['title', 'sub', 'notes', 'content'].forEach(prop => { const k = v[prop] ? keys.find(x => I18N.t(x) === v[prop]) : null; if (k) setDefault(v, prop, k); }); });
    return node;
  }
  const boundNames = v => { const s = new Set(); Object.values(v.roles || {}).forEach(list => (list || []).forEach(f => s.add(f.name))); return s; };
  const allVisuals = st => { const out = []; st.pages.forEach(p => leaves(p.layout).forEach(l => { if (l.visual) out.push(l.visual); })); return out; };
  // Markierte Texte in die Zielsprache. Ein Merker gilt nur, solange der Text noch einem Wortlaut seines Schlüssels entspricht
  // (sonst wurde er auf einem Weg ohne dropDefault bearbeitet): dann fällt der Merker weg und der Text bleibt.
  function relabelTexts(to, st) {
    st = st || S; let n = 0;
    const swap = (obj, prop) => {
      const m = obj && obj.dflt && obj.dflt[prop]; if (!m) return;
      const key = Array.isArray(m) ? m[0] : m, vars = Array.isArray(m) ? m[1] : undefined, val = obj[prop];
      if (!I18N.langs.some(l => I18N.tl(l, key, vars) === val)) { dropDefault(obj, prop); return; }
      const nv = I18N.tl(to, key, vars); if (nv !== val) { obj[prop] = nv; n++; }
    };
    swap(st, 'name'); st.pages.forEach(p => swap(p, 'name'));
    const ch = st.chrome || {}; if (ch.header) { swap(ch.header, 'title'); swap(ch.header, 'sub'); } if (ch.footer) swap(ch.footer, 'text');
    // Ein Titel, der genau einem gebundenen Feld entspricht (Umsatz auf Umsatz), folgt dem Feld und nicht dem Wörterbuch:
    // bei einem eigenen Modell bleibt er stehen, beim Demo-Modell benennt ihn relabelDemo zusammen mit dem Feld um.
    allVisuals(st).forEach(v => { if (!boundNames(v).has(v.title)) swap(v, 'title'); swap(v, 'sub'); swap(v, 'notes'); swap(v, 'content'); });
    return n;
  }
  // Demo-Modell: nur wenn es exakt dem Demo-Modell einer anderen Sprache entspricht (nichts geladen, nichts ergänzt)
  function relabelDemo(to, st) {
    st = st || S; const others = I18N.langs.filter(l => l !== to);
    // Ohne source verglichen: der Anzeigename des Demo-Modells steckt darin und hat sich mit 1.0 geändert (GuV kompakt / mit Kontenplan)
    const sig = m => JSON.stringify(Object.assign({}, m, { source: '' }));
    const cur = sig(st.model); let demo = null;
    if (st.model && (st.model.tables || []).length) CAT.demoModels.some(m => others.some(l => { if (sig(m.build(l)) === cur) { demo = m; return true; } return false; }));
    if (!demo) return 0;
    const fresh = demo.build(to); const ren = {}; const ch = st.chrome || {};
    st.model.tables.forEach((tb, ti) => { const nt = fresh.tables[ti]; ['measures', 'columns'].forEach(kind => tb[kind].forEach((f, i) => { const nf = nt && nt[kind][i]; if (nf && nf.name !== f.name) ren[tb.name + '|' + f.name] = nf.name; })); });
    st.model = fresh;
    const re = f => { const nn = !f.isNew && ren[f.table + '|' + f.name]; if (nn) f.name = nn; return nn; };
    allVisuals(st).forEach(v => Object.values(v.roles || {}).forEach(list => list.forEach(f => { const old = f.name, nn = re(f); if (nn && v.title === old) v.title = nn; })));
    ((ch.filter && ch.filter.fields) || []).forEach(re);
    Object.keys(st.fieldMeta || {}).forEach(k => { const i = k.indexOf('.'); const nn = ren[k.slice(0, i) + '|' + k.slice(i + 1)]; if (nn) { st.fieldMeta[k.slice(0, i) + '.' + nn] = st.fieldMeta[k]; delete st.fieldMeta[k]; } });
    return 1;
  }
  // Sprachwechsel, Rückgängig über einen Sprachwechsel hinweg, Öffnen einer Datei in der anderen Sprache. Liefert die Anzahl der Änderungen.
  function relabelDefaults(to) { return relabelTexts(to) + relabelDemo(to); }
  // Einmal für Stände ohne Merker: Texte, die wörtlich ein Standardtext der Projektsprache sind, bekommen den Merker. Texte in der
  // anderen Sprache nur, wenn der Stand erkennbar dort angelegt wurde (Berichtsname, Kopfband-Untertitel oder Fußzeile lauten wie ihr
  // Standard, keiner wie der der Projektsprache). Dann heilt relabelTexts sie; ein eigener Text in einem sonst deutschen Stand bleibt.
  function markLegacy(st) {
    const L = st.lang === 'en' ? 'en' : 'de', O = L === 'en' ? 'de' : 'en'; const ch = st.chrome || {};
    const ev = [[st, 'name', 'state.newReport'], [ch.header, 'sub', 'state.headerSub'], [ch.footer, 'text', 'state.footerText']].filter(x => x[0]);
    const own = ev.filter(([o, p, k]) => o[p] === I18N.tl(L, k)).length, oth = ev.filter(([o, p, k]) => o[p] === I18N.tl(O, k) && o[p] !== I18N.tl(L, k)).length;
    const heal = oth > 0 && own === 0;
    const mark = (o, p, k, vars) => { if (!o || typeof o[p] !== 'string' || !o[p]) return false; if (o[p] === I18N.tl(L, k, vars) || (heal && o[p] === I18N.tl(O, k, vars))) { setDefault(o, p, k, vars); return true; } return false; };
    mark(st, 'name', 'state.newReport');
    st.pages.forEach(p => { if (!mark(p, 'name', 'state.firstPage')) for (let n = 1; n <= Math.max(99, st.pages.length); n++) if (mark(p, 'name', 'state.pageN', { n })) break; });
    if (ch.header) { mark(ch.header, 'title', 'state.headerTitle'); mark(ch.header, 'sub', 'state.headerSub'); }
    if (ch.footer) mark(ch.footer, 'text', 'state.footerText');
    const keys = tplKeys();
    allVisuals(st).forEach(v => ['title', 'sub', 'notes', 'content'].forEach(prop => keys.some(k => mark(v, prop, k))));
    return heal;
  }

  // ------------------------------------------------------------------ Baum-Helfer (aktuelle Seite)
  function findNode(id, node, parent, idx) {
    node = node || page().layout;
    if (node.id === id) return { node, parent, idx };
    if (node.type !== 'leaf') for (let i = 0; i < node.children.length; i++) { const r = findNode(id, node.children[i].node, node, i); if (r) return r; }
    return null;
  }
  function leaves(node, out) { node = node || page().layout; out = out || []; if (node.type === 'leaf') out.push(node); else node.children.forEach(c => leaves(c.node, out)); return out; }
  function visuals(p) { return leaves(p ? p.layout : null).filter(l => l.visual); }

  // Teilen mit Mindestgröße (W20) wie insertEdge: erst teilen, dann messen; würde eine Kachel schmaler als 100 px bzw. niedriger
  // als 60 px (mal UI-Faktor) und kleiner als vorher, kommt der alte Baum zurück und ein Hinweis. Liefert true, wenn geteilt.
  function splitLeaf(id, dir) {
    const pg = page(); if (!findNode(id)) return false;
    const k = ui(), dim = dir === 'row' ? 'w' : 'h', min = Math.round((dir === 'row' ? 100 : 60) * k * 10) / 10;
    const bak = JSON.stringify(pg.layout), selBak = sel, before = {}; computeAll(pg).leaves.forEach(l => { before[l.node.id] = l.rect[dim]; });
    splitTree(id, dir);
    const small = computeAll(pg).leaves.filter(l => l.rect[dim] < min && (before[l.node.id] == null || l.rect[dim] < before[l.node.id])).map(l => l.rect[dim]);
    if (small.length) { pg.layout = JSON.parse(bak); sel = selBak; computeAll(pg); toast(t(dir === 'row' ? 'toast.splitTooNarrow' : 'toast.splitTooLow', { v: Math.min(...small), min: Math.round(min) })); return false; }
    commit(); return true;
  }
  function splitTree(id, dir) {
    const f = findNode(id); if (!f) return;
    const leaf = f.node; const fresh = { id: uid(), type: 'leaf', visual: null }; const keep = { id: leaf.id, type: 'leaf', visual: leaf.visual };
    if (f.parent && f.parent.type === 'grid') {
      // Rasterzelle: ueber mehrere Spuren verbunden -> wieder in einzelne Zellen zerlegen (erste behaelt das Visual); sonst innerhalb der Zelle teilen
      const cell = f.parent.children[f.idx]; const span = dir === 'row' ? cell.cs : cell.rs;
      if (span > 1) {
        const cells = [];
        for (let k = 0; k < span; k++) { const nd = k === 0 ? cell.node : { id: uid(), type: 'leaf', visual: null }; cells.push(dir === 'row' ? { r: cell.r, c: cell.c + k, rs: cell.rs, cs: 1, node: nd } : { r: cell.r + k, c: cell.c, rs: 1, cs: cell.cs, node: nd }); }
        f.parent.children.splice(f.idx, 1, ...cells); settlePage(page(), window.MK_GRIDCHECK.TOL); return;
      }
    }
    if (f.parent && f.parent.dir === dir) { const ch = f.parent.children[f.idx]; const half = ch.size / 2; ch.size = half; f.parent.children.splice(f.idx + 1, 0, { size: half, node: fresh }); }
    else {
      const split = { id: uid(), type: 'split', dir, children: [{ size: 1, node: keep }, { size: 1, node: fresh }] };
      keep.id = uid();
      if (f.parent) f.parent.children[f.idx].node = split; else page().layout = split;
      if (sel === leaf.id) sel = keep.id;
    }
    settlePage(page(), window.MK_GRIDCHECK.TOL);
  }
  // Zwei Nachbarn im selben Split verbinden: leere Kachel geht im Nachbarn auf, zwei Leaves werden eines (linke/obere Kachel behaelt ihr Visual)
  function mergeGridGutter(gi) {
    const grid = gi.grid, A = gi.cells[0], B = gi.cells[1];
    const ok = gi.axis === 'col' ? (A.r === B.r && A.rs === B.rs) : (A.c === B.c && A.cs === B.cs);
    if (!ok) return toast(t('toast.mergeNotRect'));
    const has = c => c.node.type !== 'leaf' || !!c.node.visual;
    const lbl = c => c.node.type === 'leaf' && c.node.visual ? (c.node.visual.title || CAT.byId[c.node.visual.kind].label) : t('tab.el');
    if (has(A) && has(B) && !gi.asked) { askYes(t('ask.mergeReplace', { t: lbl(B) })).then(ok => { if (ok) mergeGridGutter(Object.assign({}, gi, { asked: true })); }); return true; }
    const keepNode = (has(A) || !has(B)) ? A.node : B.node;
    const merged = { r: A.r, c: A.c, rs: gi.axis === 'col' ? A.rs : A.rs + B.rs, cs: gi.axis === 'col' ? A.cs + B.cs : A.cs, node: keepNode };
    grid.children.splice(grid.children.indexOf(A), 1, merged); grid.children.splice(grid.children.indexOf(B), 1);
    sel = keepNode.type === 'leaf' ? keepNode.id : sel; commit(); toast(t('toast.merged'));
    return true;
  }
  // Teilungsbaum → Grid im Rastermodus, exakt: erst in Rastereinheiten umschreiben (kein Pixel bewegt sich), dann jede Kachel als
  // Rechteck mit ganzzahligen Kanten lesen; die Spuren sind die Abstände aller Kanten. Liefert das Grid oder null.
  function latticeTreeToGrid(pg) {
    const GC = window.MK_GRIDCHECK, lat = lattice(); if (!lat || !GC || !GC.layoutBoxes) return null;
    const rects = {}; computeAll(pg).leaves.forEach(l => { rects[l.node.id] = l.rect; });
    const norm = GC.toLattice(pg.layout, rects, { content: lat.content, g: lat.g }, lat, { tol: 0 }); if (!norm.layout) return null;
    const ax = GC.axisOf(lat, 'x'), ay = GC.axisOf(lat, 'y');
    const grid = GC.boxesToGrid(GC.layoutBoxes(norm.layout, 0, ax.P * ax.s, 0, ay.P * ay.s), uid());
    return grid && grid.type === 'grid' ? grid : null;
  }
  // Baum → echtes Raster, pixelgenau (v0.5.4): alle Kacheln der Seite auf gemeinsame Spuren legen (Spurgewicht = Spurbreite in px).
  // Gibt null zurück, wenn das Raster eine Kachel um mehr als 2 px verschieben würde oder sich Kacheln überdecken.
  function pageToGrid(pg) {
    if (!window.MK_PBIR || !window.MK_PBIR.solveRects) return null;
    const geo = computeAll(pg); const g = Math.round(S.spacing.gutter * ui()); const leaves = geo.leaves; if (leaves.length < 2) return null;
    const res = window.MK_PBIR.solveRects(leaves.map(l => ({ r: l.rect, node: l.node })), geo.zones.content, g);
    if (!res || res.dev > 2) return null;   // Bäume legen ihren Pixelrest anders ab als das Raster: höchstens 2 px Versatz beim Umstellen
    const children = res.cells.map(c => ({ r: c.r, c: c.c, rs: c.rs, cs: c.cs, node: c.tile.node }));
    const occ = new Set(); let clash = false;
    children.forEach(c => { for (let r = c.r; r < c.r + c.rs; r++) for (let k = c.c; k < c.c + c.cs; k++) { const key = r + ':' + k; if (occ.has(key)) clash = true; occ.add(key); } });
    if (clash) return null;
    for (let r = 0; r < res.rows.length; r++) for (let k = 0; k < res.cols.length; k++) if (!occ.has(r + ':' + k)) children.push({ r, c: k, rs: 1, cs: 1, node: { id: uid(), type: 'leaf', visual: null } });
    const grid = { id: uid(), type: 'grid', cols: res.cols, rows: res.rows, children };
    // Gegenprobe: jede Kachel liegt im Raster auf denselben Pixeln wie vorher
    const out = { leaves: [], gutters: [] }; layoutRects(grid, geo.zones.content, out, g);
    const was = new Map(leaves.map(l => [l.node.id, l.rect]));
    const moved = out.leaves.some(l => { const a = was.get(l.node.id); return a && (Math.abs(a.x - l.rect.x) > 2 || Math.abs(a.y - l.rect.y) > 2 || Math.abs(a.w - l.rect.w) > 2 || Math.abs(a.h - l.rect.h) > 2); });
    return moved ? null : { grid, gutters: out.gutters };
  }
  function mergeGutter(gi) {
    if (gi.grid) return mergeGridGutter(gi);
    // Achsen halten (Tester-Feedback 01.10.2026): im verschachtelten Baum verschiebt Verbinden die Nachbarlinien, und über Gruppen
    // hinweg ging es gar nicht. Deshalb die Seite erst pixelgenau ins Raster überführen und dort die beiden Zellen am „+" verbinden.
    const pg = page();
    // Rastermodus (v0.12.1): Baum exakt in Rastereinheiten ins Grid (gridcheck.layoutBoxes/boxesToGrid), jede Kachel bleibt auf ihren
    // Pixeln. Bis 0.11.0 lief das über die freie Verteilung mit bis zu 2 px Spiel und scheiterte bei unregelmäßigen Bäumen.
    // Wird das Verbinden abgebrochen (Rückfrage), bleibt die Seite, wie sie war.
    const exact = latticeOn() && pg.layout.type !== 'grid' ? latticeTreeToGrid(pg) : null;
    if (exact) {
      const old = pg.layout; pg.layout = exact;
      const cx = gi.rect.x + gi.rect.w / 2, cy = gi.rect.y + gi.rect.h / 2;
      const hit = PG.layout(exact, lattice()).gutters.find(x => x.dir === gi.dir && cx >= x.rect.x - 1 && cx <= x.rect.x + x.rect.w + 1 && cy >= x.rect.y - 1 && cy <= x.rect.y + x.rect.h + 1);
      if (hit && mergeGridGutter(hit)) return;
      pg.layout = old; computeAll(pg); return;
    }
    const conv = pg.layout.type !== 'grid' ? pageToGrid(pg) : null;
    if (conv) {
      const cx = gi.rect.x + gi.rect.w / 2, cy = gi.rect.y + gi.rect.h / 2;
      const hit = conv.gutters.find(x => x.grid && x.dir === gi.dir && cx >= x.rect.x - 1 && cx <= x.rect.x + x.rect.w + 1 && cy >= x.rect.y - 1 && cy <= x.rect.y + x.rect.h + 1);
      const lat = lattice();
      if (lat && window.MK_GRIDCHECK && window.MK_GRIDCHECK.toLattice) {
        // Rastermodus: pageToGrid liefert Spuren der freien Verteilung; Spurgewichte aus den sichtbaren Pixeln neu bauen (tol 0)
        const rects = {}; computeAll(pg).leaves.forEach(l => { rects[l.node.id] = l.rect; });
        const fill = conv.grid.children.filter(c => !rects[c.node.id]);
        if (!fill.length) { const fixed = window.MK_GRIDCHECK.toLattice(conv.grid, rects, { content: lat.content, g: lat.g }, lat, { tol: 0 }); if (fixed.layout) { conv.grid.cols = fixed.layout.cols; conv.grid.rows = fixed.layout.rows; } }
      }
      pg.layout = conv.grid;
      if (hit) return mergeGridGutter(hit);
      sel = null; commit(); return toast(t('toast.gridified'));
    }
    const p = gi.parent, i = gi.index; const A = p.children[i], B = p.children[i + 1]; if (!A || !B) return;
    const isLeaf = c => c.node.type === 'leaf', empty = c => isLeaf(c) && !c.node.visual;
    let keep, drop;
    if (isLeaf(A) && isLeaf(B)) {
      if (A.node.visual && B.node.visual && !gi.asked) { askYes(t('ask.mergeReplace', { t: B.node.visual.title || CAT.byId[B.node.visual.kind].label })).then(ok => { if (ok) mergeGutter(Object.assign({}, gi, { asked: true })); }); return; }
      keep = A; drop = B; if (!A.node.visual && B.node.visual) { keep = B; drop = A; }
    } else if (empty(A)) { keep = B; drop = A; }
    else if (empty(B)) { keep = A; drop = B; }
    else return toast(t('toast.mergeNotPossible'));
    keep.size += drop.size; p.children.splice(p.children.indexOf(drop), 1);
    if (p.children.length === 1) { const only = p.children[0].node; const pf = findNode(p.id); if (pf.parent) pf.parent.children[pf.idx].node = only; else page().layout = only; }
    sel = keep.node.type === 'leaf' ? keep.node.id : sel; commit(); toast(t('toast.merged'));
  }
  // „+" am Seitenrand: neue Kachel auf der obersten Ebene einfügen. Sie bekommt einen gleichen Anteil, die übrigen behalten ihr
  // Verhältnis (aus 2 gleichen werden 3 gleiche, aus 2 : 1 wird 2 : 1 : 1,5). Bis 0.11.0 wurden alle Spuren gleich gesetzt; im Grid
  // zerfiel damit die Aufteilung, und ein Baum anderer Richtung bekam die neue Kachel als halbe Seite.
  // Grid und eingewickelter Baum: Anteil 1/(m+1), m = größte Zahl Kacheln nebeneinander auf dieser Achse (vier KPIs: ein Fünftel).
  // Erst an einer Kopie einfügen und nachrechnen: wird dabei eine Kachel schmaler (bzw. niedriger) als die Mindestgröße, bleibt die
  // Seite unverändert und ein Hinweis sagt warum (B49). Mindestgröße wie die Fehlergrenze in a11y.js (100 × 60 px bei 1280 px Breite).
  function acrossMax(node, dir) {
    const bx = window.MK_GRIDCHECK.layoutBoxes(node, 0, 1, 0, 1), a0 = dir === 'row' ? 'y0' : 'x0', a1 = dir === 'row' ? 'y1' : 'x1';
    return Math.max(1, ...bx.map(b => { const mid = (b[a0] + b[a1]) / 2; return bx.filter(o => o[a0] <= mid && o[a1] > mid).length; }));
  }
  function insertEdge(side) {
    const dir = (side === 'left' || side === 'right') ? 'row' : 'col'; const atStart = side === 'left' || side === 'top';
    const pg = page(); const root = JSON.parse(JSON.stringify(pg.layout)); const fresh = { id: uid(), type: 'leaf', visual: null };
    let next = root;
    const total = arr => arr.reduce((s, v) => s + v, 0) || 1;
    if (root.type === 'grid') {
      const tracks = dir === 'row' ? root.cols : root.rows; const key = dir === 'row' ? 'c' : 'r'; const at = atStart ? 0 : tracks.length;
      if (atStart) root.children.forEach(c => { c[key] += 1; });
      tracks.splice(at, 0, total(tracks) / acrossMax(pg.layout, dir));
      // eine Kachel über die ganze Kante (wie im Baum), nicht eine je Spur: sonst entstünden Splitter wie 114 px
      const other = dir === 'row' ? root.rows.length : root.cols.length;
      root.children.push(dir === 'row' ? { r: 0, c: at, rs: other, cs: 1, node: fresh } : { r: at, c: 0, rs: 1, cs: other, node: fresh });
    } else if (root.type === 'split' && root.dir === dir) {
      const w = total(root.children.map(c => c.size)) / root.children.length;
      root.children.splice(atStart ? 0 : root.children.length, 0, { size: w, node: fresh });
    } else {
      const ch = [{ size: acrossMax(root, dir), node: root }, { size: 1, node: fresh }]; if (atStart) ch.reverse();
      next = { id: uid(), type: 'split', dir, children: ch };
    }
    const k = ui(), dim = dir === 'row' ? 'w' : 'h', min = Math.round((dir === 'row' ? 100 : 60) * k * 10) / 10;
    const before = {}; computeAll(pg).leaves.forEach(l => { before[l.node.id] = l.rect[dim]; });
    const out = rectsOf(next, zones().content, { leaves: [], gutters: [] });
    const shrunk = out.leaves.map(l => l.rect[dim]).filter((v, i) => { const b = before[out.leaves[i].node.id]; return v < min && (b == null || v < b); });
    if (shrunk.length) return toast(t(dir === 'row' ? 'toast.edgeTooNarrow' : 'toast.edgeTooLow', { v: Math.min(...shrunk), min: Math.round(min) }));
    pg.layout = next; sel = fresh.id; settlePage(pg, window.MK_GRIDCHECK.TOL); commit(); toast(t('toast.inserted'));
  }
  // Kachel entfernen (v0.12.1): geht in jeder Layoutform. Teilungsbaum: die Geschwister teilen sich den Platz im alten Verhältnis.
  // Grid (nach Verbinden, „Inhalt neu aufteilen"): die Nachbarn füllen den Platz (gridcheck.removeCell), bis 0.11.0 wurde dort nur
  // geleert. Im Rastermodus rasten danach Linien bis 3 px neben dem Raster ein, gleich große Kacheln bleiben gleich (settlePage).
  // Ein Rückgängig-Schritt. Liefert 'removed', 'cleared' (letzte Kachel geleert), 'last' (letzte, schon leer) oder 'stuck'
  // (Grid-Zelle ohne lückenlose Füllung: nur geleert).
  function replaceNode(node, next) { const pf = findNode(node.id); if (!pf) return; if (pf.parent) pf.parent.children[pf.idx].node = next; else page().layout = next; }
  function removeLeaf(id) {
    const f = findNode(id); if (!f) return null;
    const clearOnly = code => { const had = !!f.node.visual; f.node.visual = null; if (had) commit(); return had || code === 'stuck' ? code : 'last'; };
    if (!f.parent) return clearOnly('cleared');
    if (f.parent.type === 'grid') {
      const res = window.MK_GRIDCHECK && window.MK_GRIDCHECK.removeCell ? window.MK_GRIDCHECK.removeCell(f.parent, f.idx, f.parent.id) : null;
      if (!res) return clearOnly('stuck');
      replaceNode(f.parent, res.layout);
    } else {
      f.parent.children.splice(f.idx, 1);
      if (f.parent.children.length === 1) replaceNode(f.parent, f.parent.children[0].node);
    }
    if (sel === id) sel = null;
    settlePage(page(), window.MK_GRIDCHECK.TOL);
    commit(); return 'removed';
  }
  // Entfernen aus der Oberfläche (✕ auf der Kachel, Kachel-Panel, Entf-Taste): Ergebnis ehrlich melden
  function removeTileUi(id) {
    const nm = tileName(id), r = removeLeaf(id);
    if (r === 'removed') toastUndo(nm ? t('toast.act.removed', { t: nm }) : t('toast.act.removedEmpty'));
    else if (r === 'cleared') toastUndo(t('rm.last'));
    else if (r === 'last') toast(t('rm.lastEmpty'));
    else if (r === 'stuck') toast(t('rm.stuck'));
    return r;
  }
  // Rastermodus: Seite in Rastereinheiten umschreiben und dabei Linien bis tol px neben dem Raster einrasten, gleich große
  // Nachbarn angleichen (gridcheck.toLattice mit even). tol 0: keine Linie rastet ein, nur gleich große bleiben auf das Pixel gleich.
  // Ohne Raster: nichts. Liefert true, wenn sich das Layout geändert hat.
  // Raster je Seite und je Kachel (v0.12.1): p.pixelFree bzw. leaf.pixelFree heißt „nicht am Raster ausrichten". Die Seite
  // behält Zonen, Ränder und exakte Zwischenräume, nur Linien rasten nicht ein (Ziehen wie mit Shift, kein Einrasten beim
  // Teilen oder Löschen, keine Befunde). Spec und Export bleiben gleich.
  const pageFree = p => !!(p && p.pixelFree);
  const freeIdsOf = p => leaves(p.layout).filter(l => l.pixelFree).map(l => l.id);
  function settlePage(p, tol) {
    const GC = window.MK_GRIDCHECK, lat = lattice(); if (!lat || !GC || !GC.toLattice || !p) return false;
    const rects = {}; computeAll(p).leaves.forEach(l => { rects[l.node.id] = l.rect; });
    const res = GC.toLattice(p.layout, rects, { content: lat.content, g: lat.g }, lat, { tol: pageFree(p) ? 0 : tol, even: true, free: freeIdsOf(p) });
    if (!res.layout) return false;
    const was = JSON.stringify(p.layout); p.layout = res.layout; computeAll(p);
    return JSON.stringify(p.layout) !== was;
  }
  // Zonen oder Canvas geändert (Kopfband, Filter, Nav, Fußleiste, Chip-Zeile, Größe): Die Gewichte sind Anteile, die Kacheln nutzen
  // den frei werdenden Platz von selbst und Rasterlinien bleiben Rasterlinien. Freie Linien runden aber neu, dann wären gleich hohe
  // Kacheln um 1 px ungleich (Handy 314/313). Deshalb nach jedem Zonenwechsel alle Seiten mit tol 0 nachziehen. Der Schlüssel merkt
  // sich die letzte Geometrie; Rückgängig, Laden und Öffnen setzen ihn nur (der Stand ist schon nachgezogen).
  // Ohne Drift: nachgezogen wird immer vom letzten selbst bearbeiteten Stand der Seite aus (zoneBase, nicht gespeichert). Solange
  // nach einem Zonenwechsel niemand die Seite anfasst, gilt er weiter; Kopfband aus und wieder an landet so auf denselben Pixeln.
  let latKey = '';
  const zoneBase = new Map();                                   // Seiten-id → { base, out } (JSON der Layouts)
  const latKeyNow = () => { const z = latticeOn() ? lattice() : null; return z ? JSON.stringify([z.content, z.pitch, z.g]) : ''; };
  function syncLatKey() { latKey = latKeyNow(); zoneBase.clear(); }
  function settleZones() {
    const k = latKeyNow(), was = latKey; latKey = k;
    if (!k || !was || k === was) return false;
    let ch = false;
    S.pages.forEach(p => {
      const cur = JSON.stringify(p.layout), e = zoneBase.get(p.id), base = e && e.out === cur ? e.base : cur;
      p.layout = JSON.parse(base); settlePage(p, 0);
      const out = JSON.stringify(p.layout); if (out !== cur) ch = true;
      zoneBase.set(p.id, { base, out });
    });
    return ch;
  }
  function rebuildGrid(rows, cols) {
    const olds = visuals().map(l => l.visual);
    const cells = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push({ r, c, rs: 1, cs: 1, node: { id: uid(), type: 'leaf', visual: olds.shift() || null } });
    page().layout = { id: uid(), type: 'grid', cols: Array.from({ length: cols }, () => 1), rows: Array.from({ length: rows }, () => 1), children: cells };
    sel = null; settlePage(page(), window.MK_GRIDCHECK.TOL); commit();
  }
  // o.confirmed: Rückfrage schon gestellt (templates-visuals.js fragt Ersetzen und Modellwechsel in einem Dialog)
  function applyTemplate(tplId, o) {
    const tpl = CAT.templates.find(t => t.id === tplId); if (!tpl) return;
    if (visuals().length && !(o && o.confirmed)) {
      ask({ title: t('ask.tplTitle', { t: tpl.label }), text: [t('ask.tplReplaceN', { n: visuals().length })], actions: [{ id: 'ok', label: t('ask.tplSet') }] })
        .then(r => { if (r === 'ok') applyTemplate(tplId, { confirmed: true }); });
      return;
    }
    if (!S.model.tables.length) { S.model = JSON.parse(JSON.stringify(CAT.demoModel)); syncFieldFlags(); openMeasureTable(); toast(t('toast.demoLoadedTpl')); }
    const note = tpl.setup ? applyTplSetup(tpl.setup) : (S.canvas.base && S.canvas.base < 1280 && tpl.form !== 'phone' ? t('tplb.landscapeHint') : '');
    page().layout = markTemplate(ensureIds(tpl.tree())); sel = null;
    const known = new Set(S.pages.map(p => p.id));
    const more = tpl.setup ? applyTplAfter(tpl.setup) : '';
    S.pages.forEach(p => { if (p === page() || !known.has(p.id)) settlePage(p, window.MK_GRIDCHECK.TOL); });
    fitZoom(); commit(); toast(t('toast.tplSet', { t: tpl.label }) + [note, more].filter(Boolean).map(x => ' · ' + x).join(''));
  }
  // Vorgaben einer Vorlage vor dem Layout: Canvas (mit Basisbreite), Ziel, Rahmen. Gibt einen Hinweistext für den Toast zurück.
  function applyTplSetup(su) {
    const out = [];
    if (su.canvas) { const c = su.canvas; const changed = S.canvas.w !== c.w || S.canvas.h !== c.h || (S.canvas.base || 1280) !== (c.base || 1280);
      S.canvas = Object.assign({}, S.canvas, c); if (!c.base) delete S.canvas.base;
      if (changed) out.push(t('tplb.canvasSet', { w: c.w, h: c.h })); }
    if (su.target && window.MK_APPMODE) { if (S.target !== su.target) out.push(t('target.changed', { t: t('target.' + su.target) })); window.MK_APPMODE.applyTarget(su.target, { defaults: true }); }
    if (su.chrome) { const c = S.chrome, x = su.chrome;
      if (x.navPos) { c.navPos = x.navPos; c.header.navOn = x.navPos === 'header'; }
      ['header', 'footer', 'filter', 'nav'].forEach(k => { if (x[k]) Object.assign(c[k], x[k]); }); }
    return out.join(' · ');
  }
  // Nach dem Layout: Zusatzseiten (nur wenn das Projekt erst eine Seite hat) und Kacheln mit vorhandenen Seiten verknüpfen
  function applyTplAfter(su) {
    const out = []; const cur = page();
    if (su.pages && S.pages.length === 1) {
      su.pages.forEach(sp => { const tp = CAT.templates.find(x => x.id === sp.tpl); if (!tp) return; S.pages.push({ id: uid(), name: sp.name(), notes: '', layout: markTemplate(ensureIds(tp.tree())) }); });
      out.push(t('tplb.pagesAdded', { n: su.pages.length }));
    }
    if (su.linkTiles) {
      const others = S.pages.filter(p => p.id !== cur.id && roleOf(p) === 'nav'); let n = 0;
      leaves(cur.layout).filter(l => l.visual && l.visual.kind !== 'text').forEach((l, i) => { if (others[i]) { l.visual.link = others[i].id; n++; } });
      out.push(n ? t('tplb.linked', { n }) : t('tplb.linkHint'));
    }
    return out.join(' · ');
  }

  // ------------------------------------------------------------------ Seiten
  // Seitennamen sind eindeutig, ohne Groß- und Kleinschreibung (der Export meldet doppelte als PAGE_NAME_DUP)
  const nameKey = s => String(s == null ? '' : s).trim().toLocaleLowerCase();
  const nameTaken = (name, exceptId) => S.pages.some(p => p.id !== exceptId && nameKey(p.name) === nameKey(name));
  function addPage(name, tplId) {
    const tpl = CAT.templates.find(t => t.id === (tplId || 'empty'));
    // „Seite n": die nächste freie Nummer (nach dem Löschen einer Seite gäbe es n sonst schon)
    let n = S.pages.length + 1; if (!name) while (n < 9999 && nameTaken(t('state.pageN', { n }))) n++;
    const p = { id: uid(), name: name || t('state.pageN', { n }), notes: '', layout: markTemplate(ensureIds(tpl.tree())) };
    if (!name) setDefault(p, 'name', 'state.pageN', { n });
    S.pages.push(p); S.cur = p.id; sel = null; settlePage(p, window.MK_GRIDCHECK.TOL); commit(); return p;
  }
  // Name der Kopie: „(Kopie)", dann „(Kopie 2)", „(Kopie 3)" … (EN „(copy)", „(copy 2)"). Die Kopie einer Kopie zählt am Grundnamen weiter.
  function copyName(name) {
    const base = String(name == null ? '' : name).replace(/ \((?:Kopie|copy)(?: \d+)?\)$/i, '');
    for (let n = 1; n < 10000; n++) { const c = base + (n === 1 ? t('state.copySuffix') : t('state.copySuffixN', { n })); if (!nameTaken(c)) return c; }
    return base + t('state.copySuffix') + ' ' + uid();
  }
  // Kopie einer Ansicht bleibt Ansicht derselben Seite mit neuer Nummer; Kopie einer Hauptseite ist eine eigene Seite ohne Ansichten-Namen (C10)
  function dupPage() { const src = page(); const p = JSON.parse(JSON.stringify(src)); p.id = uid(); p.name = copyName(src.name); dropDefault(p, 'name'); delete p.pbir; reId(p.layout); if (p.viewOf) p.viewLabel = t('app.viewN', { n: viewFamily(src).members.length + 1 }); else delete p.viewLabel; S.pages.splice(S.pages.indexOf(src) + 1, 0, p); S.cur = p.id; sel = null; commit(); }
  // Umbenennen (Reiter ✎, Doppelklick, Feld im Reiter Seite): ein schon vergebener Name bleibt erlaubt, aber mit Hinweis
  function renamePage(p, n) { if (!p || !n || !n.trim()) return; p.name = n.trim(); dropDefault(p, 'name'); commit(); warnNameTaken(p); }
  function warnNameTaken(p) { if (p && nameTaken(p.name, p.id)) toast(t('toast.pageNameTaken', { n: p.name }), 6000); }
  // Kopien zeigen nie auf dasselbe PBIR-Objekt wie das Original (live, CONTRACT.md)
  function reId(n) { n.id = uid(); if (n.type === 'leaf') { if (n.visual) delete n.visual.pbir; } else n.children.forEach(c => reId(c.node)); }
  async function delPage(pid) {
    const p = S.pages.find(x => x.id === pid) || page();
    if (S.pages.length === 1) return toast(t('toast.lastPage'));
    if (!(await askYes(t('ask.delPage', { n: p.name })))) return;
    const fam = viewFamily(p);
    const i = S.pages.indexOf(p); const id = p.id; S.pages.splice(i, 1); S.cur = S.pages[Math.max(0, i - 1)].id; sel = null;
    S.pages.forEach(p => visuals(p).forEach(l => { if (l.visual.link === id) l.visual.link = ''; }));
    // Ansichten (C10): fällt die Hauptseite weg, wird die erste Ansicht Hauptseite (mit deren Rolle), sonst blieben verwaiste Ansichten
    // ohne Schalter und ohne Platz in der Navigation. Bleibt keine Ansicht übrig, fällt auch der Ansichten-Name weg.
    const rest = fam.members.filter(m => m !== p), root = fam.root === p ? rest[0] : fam.root;
    if (root && fam.members.length > 1) {
      if (fam.root === p) { delete root.viewOf; if (p.role) root.role = p.role; else delete root.role; rest.slice(1).forEach(m => { m.viewOf = root.id; }); }
      if (rest.length < 2) delete root.viewLabel;
    }
    commit();
  }
  function movePage(d) { const i = S.pages.indexOf(page()); movePageTo(page().id, i + d); }
  // Seite an Position j (0-basiert, Index nach dem Herausnehmen) setzen; Sprungziele hängen an der id und bleiben gültig
  function movePageTo(pid, j, say) {
    const i = S.pages.findIndex(p => p.id === pid); if (i < 0) return;
    j = Math.max(0, Math.min(S.pages.length - 1, j)); if (i === j) return;
    const [p] = S.pages.splice(i, 1); S.pages.splice(j, 0, p); commit();
    if (say) toast(t('pgl.moved', { n: p.name, i: j + 1 }));
  }
  function setPageRole(pid, r) { const p = S.pages.find(x => x.id === pid); if (!p || !PAGE_ROLES.includes(r) || roleOf(p) === r) return; if (r === 'nav') delete p.role; else p.role = r; commit(); }
  const roleBadge = p => { const r = roleOf(p); return r === 'nav' ? '' : `<span class="prole ${r}" title="${esc(t('pgl.' + r + 'Tip'))}">${esc(t('pgl.' + r + 'S'))}</span>`; };
  // Seitenreiter sind Knöpfe (Tastatur: Tab, Enter/Leertaste), ✎ und × ebenso, mit Namen im aria-label.
  // Nach dem Neuzeichnen steht der Fokus wieder auf demselben Knopf, sonst fiele er nach jedem Seitenwechsel auf <body>.
  function renderPages() {
    const bar = $('#pagebar'); const fa = document.activeElement;
    const keep = fa && fa !== bar && bar.contains(fa) ? (fa.id ? '#' + fa.id : ['go', 'renpage', 'delpage'].filter(k => fa.dataset[k]).map(k => `[data-${k}="${CSS.escape(fa.dataset[k])}"]`)[0]) : null;
    bar.innerHTML = S.pages.map((p, i) => { const act = p.id === S.cur; return `<span class="ptab${act ? ' act' : ''}" data-page="${esc(p.id)}" draggable="true" title="${esc(t('pgl.drag'))}"><button type="button" class="pt-go" data-go="${esc(p.id)}" title="${esc(t('tip.pageGo', { n: p.name }))}"${act ? ' aria-current="page"' : ''}><span class="n">${i + 1}</span>${esc(p.name)}${roleBadge(p)}</button>${act ? `<button type="button" class="x" data-renpage="${esc(p.id)}" title="${esc(t('tip.pageRename'))}" aria-label="${esc(t('tip.pageRenameN', { n: p.name }))}">✎</button>` : ''}<button type="button" class="x" data-delpage="${esc(p.id)}" title="${esc(t('tip.pageDelete'))}" aria-label="${esc(t('tip.pageDeleteN', { n: p.name }))}">×</button></span>`; }).join('')
      + `<button class="padd" id="btnAddPage" title="${esc(t('tip.addPage'))}">${esc(t('btn.addPage'))}</button><span class="ptools"><button class="btn sm ghost" id="btnPageLeft" title="${esc(t('tip.pageLeft'))}" aria-label="${esc(t('tip.pageLeft'))}">‹</button><button class="btn sm ghost" id="btnPageRight" title="${esc(t('tip.pageRight'))}" aria-label="${esc(t('tip.pageRight'))}">›</button></span>`;
    if (keep) { const el = $(keep, bar) || $(`[data-go="${CSS.escape(S.cur)}"]`, bar); if (el) el.focus({ preventScroll: true }); }
  }
  $('#pagebar').addEventListener('click', e => {
    const del = e.target.closest('[data-delpage]'); if (del) { delPage(del.dataset.delpage); return; }
    const ren = e.target.closest('[data-renpage]'); if (ren) { const p = S.pages.find(x => x.id === ren.dataset.renpage); askText(t('ask.pageName'), p.name).then(n => renamePage(p, n)); return; }
    const tab = e.target.closest('[data-page]'); if (tab) { if (tab.dataset.page !== S.cur) { S.cur = tab.dataset.page; sel = null; commit({ noUndo: true }); } return; }
    if (e.target.id === 'btnAddPage') addPage();
    if (e.target.id === 'btnPageLeft') movePage(-1);
    if (e.target.id === 'btnPageRight') movePage(1);
  });
  // Seiten ziehen: Reiterleiste (waagerecht) und Seitenliste im Seiten-Tab (senkrecht). Eigener Datentyp, damit
  // Leinwand und Feldliste den Zug ignorieren. Markierung vor oder nach dem Ziel, je nach Hälfte.
  const PG_DT = 'application/x-mk-page';
  function pageDnd(box, itemSel, horiz) {
    if (!box) return; let src = null;
    const clear = () => $$('.dz-before,.dz-after', box).forEach(n => n.classList.remove('dz-before', 'dz-after'));
    const after = (el, e) => { const r = el.getBoundingClientRect(); return horiz ? e.clientX > r.left + r.width / 2 : e.clientY > r.top + r.height / 2; };
    box.addEventListener('dragstart', e => {
      const it = e.target.closest && e.target.closest(itemSel); if (!it || !box.contains(it)) return;
      if (e.target.closest('select')) { e.preventDefault(); return; }
      src = it.dataset.page; e.dataTransfer.effectAllowed = 'move';
      try { e.dataTransfer.setData(PG_DT, src); } catch (er) { /* ältere Browser */ }
      it.classList.add('dragging');
    });
    box.addEventListener('dragover', e => {
      if (!src) return; const it = e.target.closest(itemSel); if (!it || !box.contains(it)) return;
      e.preventDefault(); e.dataTransfer.dropEffect = 'move'; clear();
      if (it.dataset.page !== src) it.classList.add(after(it, e) ? 'dz-after' : 'dz-before');
    });
    box.addEventListener('dragleave', e => { if (!box.contains(e.relatedTarget)) clear(); });
    box.addEventListener('drop', e => {
      if (!src) return; const it = e.target.closest(itemSel); e.preventDefault(); clear();
      const id = src; src = null;
      if (!it || it.dataset.page === id) return;
      const from = S.pages.findIndex(p => p.id === id); let to = S.pages.findIndex(p => p.id === it.dataset.page);
      if (after(it, e)) to++; if (from < to) to--;
      movePageTo(id, to, true);
    });
    box.addEventListener('dragend', () => { src = null; clear(); $$('.dragging', box).forEach(n => n.classList.remove('dragging')); });
  }
  pageDnd($('#pagebar'), '.ptab', true);
  pageDnd($('#pageList'), '.pgrow', false);
  function renderPageList() {
    const box = $('#pageList'); if (!box) return;
    const fa = document.activeElement; const keep = fa && box.contains(fa) ? fa.dataset.pgfocus : null;
    box.innerHTML = S.pages.map((p, i) => {
      const r = roleOf(p); const act = p.id === S.cur;
      return `<li class="pgrow${act ? ' act' : ''}" data-page="${esc(p.id)}" draggable="true">`
        + `<span class="grip" title="${esc(t('pgl.drag'))}" aria-hidden="true">⋮⋮</span><span class="n">${i + 1}</span>`
        + `<button type="button" class="pg-go" data-pgfocus="go-${esc(p.id)}" data-go="${esc(p.id)}" title="${esc(t('pgl.open'))}"${act ? ' aria-current="page"' : ''}>${esc(p.name)}</button>`
        + `<select class="ctl pg-role r-${esc(r)}" data-pgfocus="role-${esc(p.id)}" data-pgrole="${esc(p.id)}" aria-label="${esc(t('pgl.roleOf', { n: p.name }))}" title="${esc(t('pgl.' + r + 'Tip'))}">${PAGE_ROLES.map(k => `<option value="${k}"${k === r ? ' selected' : ''}>${esc(t('pgl.' + k))}</option>`).join('')}</select>`
        + `<span class="pg-mv"><button type="button" class="btn sm ghost" data-pgfocus="up-${esc(p.id)}" data-pgup="${esc(p.id)}"${i === 0 ? ' disabled' : ''} title="${esc(t('pgl.up'))}" aria-label="${esc(t('pgl.up') + ': ' + p.name)}">↑</button>`
        + `<button type="button" class="btn sm ghost" data-pgfocus="dn-${esc(p.id)}" data-pgdn="${esc(p.id)}"${i === S.pages.length - 1 ? ' disabled' : ''} title="${esc(t('pgl.down'))}" aria-label="${esc(t('pgl.down') + ': ' + p.name)}">↓</button></span></li>`;
    }).join('');
    const none = !S.pages.some(p => roleOf(p) === 'nav'); const w = $('#pageListWarn'); if (w) { w.hidden = !none; w.textContent = none ? t('pgl.navEmpty') : ''; }
    if (keep) { const el = $(`[data-pgfocus="${CSS.escape(keep)}"]`, box); if (el) el.focus({ preventScroll: true }); }
  }
  if ($('#pageList')) {
    $('#pageList').addEventListener('click', e => {
      const go = e.target.closest('[data-go]'); if (go) { if (go.dataset.go !== S.cur) { S.cur = go.dataset.go; sel = null; commit({ noUndo: true }); } return; }
      const up = e.target.closest('[data-pgup]'); if (up) { movePageTo(up.dataset.pgup, S.pages.findIndex(p => p.id === up.dataset.pgup) - 1); return; }
      const dn = e.target.closest('[data-pgdn]'); if (dn) movePageTo(dn.dataset.pgdn, S.pages.findIndex(p => p.id === dn.dataset.pgdn) + 1);
    });
    $('#pageList').addEventListener('change', e => { const x = e.target.closest('[data-pgrole]'); if (x) setPageRole(x.dataset.pgrole, x.value); });
  }
  $('#pagebar').addEventListener('dblclick', e => { const el = e.target.closest('[data-page]'); if (!el || e.target.closest('[data-delpage]')) return; const p = S.pages.find(x => x.id === el.dataset.page); askText(t('ask.pageName'), p.name).then(n => renamePage(p, n)); });

  // ------------------------------------------------------------------ Geometrie
  // Zonen und Raster aus pixelgrid.js (eine Quelle mit der dwg cli). Ohne S.pixel byte-gleich wie bis 0.6.2;
  // mit S.pixel = { mode: 'lattice', n: 12 } lösen sich die Ränder automatisch (KONZEPT-PIXELRASTER.md).
  const PG = window.MK_PIXELGRID;
  const latticeOn = () => !!(S.pixel && S.pixel.mode === 'lattice');
  // Chip-Zeile (gespeicherte Filter): eigener Streifen unter dem Kopfband. pixelgrid.js bleibt unberührt, die Zeile wird dem
  // Kopfband zugeschlagen und danach wieder abgetrennt (z.chips). Ohne gespeicherte Filter ist alles wie bisher.
  const CHIP_H = 30;                                             // Basis-px bei 1280
  // Schalter (v0.12.1): S.chrome.chips.on === false blendet die Zeile aus, die gespeicherten Filter bleiben (Export, Präsentation)
  const chipsOn = () => !!(S.views && S.views.length) && !(S.chrome.chips && S.chrome.chips.on === false);
  function chromeEff() {
    const f = uiComp(); if (!chipsOn() && f === 1) return S.chrome;
    const c = S.chrome, h = c.header;
    const hd = chipsOn() ? Object.assign({}, h, { on: true, h: (h.on ? h.h : 0) + CHIP_H }) : h;
    if (f === 1) return Object.assign({}, c, { header: hd });
    return Object.assign({}, c, { header: Object.assign({}, hd, { h: hd.h * f }), nav: Object.assign({}, c.nav, { w: c.nav.w * f }),
      filter: Object.assign({}, c.filter, { w: c.filter.w * f, topH: (c.filter.topH || 56) * f }), footer: Object.assign({}, c.footer, { h: c.footer.h * f }) });
  }
  function zonesFull() {
    const f = uiComp();
    const z = PG.zones(S.canvas, chromeEff(), latticeOn() ? { n: S.pixel.n || 12, margin: (S.pixel.margin == null ? 18 : S.pixel.margin) * f, gutter: S.spacing.gutter * f } : { legacy: true, margin: S.spacing.margin * f });
    if (chipsOn() && z.header) {
      const full = z.header, hh = S.chrome.header.on ? Math.round(S.chrome.header.h * ui()) : 0;
      z.chips = { x: full.x, y: full.y + hh, w: full.w, h: full.h - hh };
      if (hh) z.header = { x: full.x, y: full.y, w: full.w, h: hh }; else delete z.header;
    }
    return z;
  }
  // Nur die Zonen, in der Reihenfolge wie bis 0.6.2 (Export und specHash bleiben gleich); Rasterwerte über lattice()
  function zones() { const z = zonesFull(), out = {}; ['nav', 'header', 'chips', 'footer', 'filter', 'content'].forEach(k => { if (z[k]) out[k] = z[k]; }); return out; }
  function lattice() { return latticeOn() ? zonesFull() : null; }
  // Rechtecke eines Layouts: im Rastermodus Brüche im Pitch-Raum (pixelgrid.layout), sonst wie bisher layoutRects()
  function rectsOf(layout, content, out) {
    const lat = lattice();
    if (lat) { const r = PG.layout(layout, lat); out.leaves.push(...r.leaves); out.gutters.push(...r.gutters); return out; }
    layoutRects(layout, content, out, Math.round(S.spacing.gutter * ui())); return out;
  }
  function layoutRects(node, rect, out, gutter) {
    if (node.type === 'leaf') { out.leaves.push({ node, rect: roundRect(rect) }); return; }
    if (node.type === 'grid') {
      // Spuren einmal berechnen -> alle Zellen einer Spalte/Zeile liegen exakt auf einer Linie; Pixelrest an den Rand
      const gg = gutter;
      const tracks = (arr, start, span) => { const total = arr.reduce((a, b) => a + b, 0) || 1; const inner = span - gg * (arr.length - 1); const sizes = arr.map(s => Math.max(8, Math.floor(inner * s / total))); const rest = Math.max(0, inner - sizes.reduce((a, b) => a + b, 0)); let pos = start + Math.floor(rest / 2); return sizes.map(sz => { const tr = { pos, sz }; pos += sz + gg; return tr; }); };
      const X = tracks(node.cols, rect.x, rect.w), Y = tracks(node.rows, rect.y, rect.h);
      const x0 = c => X[c.c].pos, x1 = c => X[Math.min(X.length - 1, c.c + c.cs - 1)].pos + X[Math.min(X.length - 1, c.c + c.cs - 1)].sz;
      const y0 = c => Y[c.r].pos, y1 = c => Y[Math.min(Y.length - 1, c.r + c.rs - 1)].pos + Y[Math.min(Y.length - 1, c.r + c.rs - 1)].sz;
      node.children.forEach(cell => layoutRects(cell.node, { x: x0(cell), y: y0(cell), w: x1(cell) - x0(cell), h: y1(cell) - y0(cell) }, out, gutter));
      node.children.forEach(A => node.children.forEach(B => {
        if (A.c + A.cs === B.c) { const t0 = Math.max(y0(A), y0(B)), t1 = Math.min(y1(A), y1(B)); if (t1 > t0) out.gutters.push({ grid: node, axis: 'col', boundary: B.c, cells: [A, B], dir: 'row', rect: { x: x0(B) - gg, y: t0, w: gg, h: t1 - t0 } }); }
        if (A.r + A.rs === B.r) { const t0 = Math.max(x0(A), x0(B)), t1 = Math.min(x1(A), x1(B)); if (t1 > t0) out.gutters.push({ grid: node, axis: 'row', boundary: B.r, cells: [A, B], dir: 'col', rect: { x: t0, y: y0(B) - gg, w: t1 - t0, h: gg } }); }
      }));
      return;
    }
    const g = gutter, n = node.children.length; const total = node.children.reduce((a, c) => a + c.size, 0) || 1;
    const span = (node.dir === 'row' ? rect.w : rect.h) - g * (n - 1);
    // Groessen abrunden; der Pixelrest wandert an den Rand (halb links/oben, halb rechts/unten) statt in die letzte Kachel
    const sizes = node.children.map(ch => Math.max(8, Math.floor(span * ch.size / total)));
    const rest = Math.max(0, span - sizes.reduce((a, b) => a + b, 0));
    let pos = (node.dir === 'row' ? rect.x : rect.y) + Math.floor(rest / 2);
    node.children.forEach((ch, i) => {
      const sz = sizes[i];
      const r = node.dir === 'row' ? { x: pos, y: rect.y, w: sz, h: rect.h } : { x: rect.x, y: pos, w: rect.w, h: sz };
      layoutRects(ch.node, r, out, gutter);
      pos += sz + g;
      if (i < n - 1) out.gutters.push({ parent: node, index: i, dir: node.dir, rect: node.dir === 'row' ? { x: pos - g, y: rect.y, w: g, h: rect.h } : { x: rect.x, y: pos - g, w: rect.w, h: g } });
    });
  }
  function roundRect(r) { return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h) }; }
  function computeAll(p) { p = p || page(); const z = zones(); const out = { leaves: [], gutters: [], zones: z }; rectsOf(p.layout, z.content, out); out.leaves.forEach(l => { if (l.node.visual) autoScale.set(l.node.visual, autoTileScale(l.rect)); }); if (p === page()) lastRects = out; return out; }
  window.MK_GEOM = { zones, computeAll, lattice };

  // ------------------------------------------------------------------ Rendering: Seite
  const pageEl = $('#page'), stage = $('#stage');
  // Fokus in der Zeichenfläche halten (B42): Kachel mit dieser id, sonst die Seite selbst (tabindex=-1)
  // fallback: gibt es die Kachel nicht mehr (geteilt, eingefügt über „+"), die gewählte Kachel
  function focusCanvas(leafId, fallback) { const q = id => id ? pageEl.querySelector(`[data-leaf="${CSS.escape(id)}"]`) : null; (q(leafId) || q(fallback) || pageEl).focus({ preventScroll: true }); }
  // opts.inspector === false: das Kachel-Panel stehen lassen (Tippen im Panel, renderPageOnly)
  function render(opts) {
    const { w, h } = S.canvas; const c = S.chrome; const d = S.design; const k = ui();
    // Einrichten-Modus endet von selbst, wenn die Kachel nicht mehr auf der aktuellen Seite liegt (Seitenwechsel, gelöscht)
    if (focusId && !leaves(page().layout).some(l => l.id === focusId)) { focusId = null; if (zoomBefore != null) { zoom = zoomBefore; zoomBefore = null; } }
    const fam = viewFamily(page()), curNavName = fam.root.name;
    // innerHTML ersetzt unten alle Kacheln; lag der Fokus darin, fiele er sonst auf <body> und der nächste Tab begänne oben
    const fa = document.activeElement, faIn = !!fa && fa !== pageEl && pageEl.contains(fa), faTile = faIn && fa.closest('[data-leaf]');
    pageEl.style.width = w + 'px'; pageEl.style.height = h + 'px'; pageEl.style.transform = 'scale(' + zoom + ')';
    // Kacheltitel und Eyebrow folgen derselben Kontrast-Regel wie die Skizze (tileInk: tileHtml, render-png), sonst 1:1 auf dunklem Kachelgrund (B5)
    pageEl.style.setProperty('--ui', k); pageEl.style.setProperty('--zoom', zoom); pageEl.style.setProperty('--tile-r', Math.round(d.radius * k) + 'px'); pageEl.style.setProperty('--page-bg', pageBgOf(d)); pageEl.style.setProperty('--accent', d.accent || '#C25A2D'); pageEl.style.setProperty('--tile-bg', d.tileBg || '#FFFFFF'); pageEl.style.setProperty('--ink-page', tileInk(d).ink); { const sf = surfaceOf(d), V = (n, x) => pageEl.style.setProperty(n, x);
      // Zonentöne (0.15.0): Filterbereich, Slicer-Kästen, Navigation, Fußleiste, Linien; Kopfband aus headerColors()
      V('--flt-bg', sf.filter.bg); V('--flt-line', sf.filter.line); V('--flt-head', sf.filter.ink); V('--flt-sl-bg', sf.filter.slicerBg); V('--flt-sl-line', sf.filter.slicerLine); V('--flt-sl-ink', sf.filter.slicerInk);
      V('--nav-bg', sf.nav.bg); V('--nav-ink', sf.nav.ink); V('--nav-edge', isDark(sf.nav.bg) ? 'transparent' : sf.line); V('--ft-bg', d.zones ? sf.footer.bg : 'transparent'); V('--ft-ink', sf.footer.ink); V('--ft-line', sf.footer.line); V('--ft-nav-ink', sf.footer.navInk);
      V('--hdr-bg', sf.header.bg); V('--hdr-ink', sf.header.ink); V('--hdr-line', sf.line); V('--hdr-act-bg', sf.header.actBg); V('--hdr-act-ink', sf.header.actInk); V('--tile-line', sf.tile.line); pageEl.dataset.hdrRule = sf.header.rule; } const ty = typo(); pageEl.style.setProperty('--fs-title', (ty.title * ty.scale) + 'px'); pageEl.style.setProperty('--fs-sub', (ty.sub * ty.scale) + 'px');
    pageEl.className = 'page tile-' + (d.tile || 'border') + ' target-' + (S.target || 'pbi') + (focusId ? ' focus' : ''); document.body.dataset.target = S.target || 'pbi'; document.body.classList.toggle('tile-focus', !!focusId);
    $('#stageInner').style.minWidth = `max(100%, ${Math.round(w * zoom + 56)}px)`; $('#stageInner').style.minHeight = `max(100%, ${Math.round(h * zoom + 56)}px)`;
    pageEl.style.marginRight = (w * zoom - w) + 'px'; pageEl.style.marginBottom = (h * zoom - h) + 'px';
    const all = computeAll(); const z = all.zones;
    let html = '';
    if (z.nav) html += `<div class="zone nav" style="${css(z.nav)}"><i class="logo"></i>${S.pages.filter(p => roleOf(p) === 'nav').map(p => `<i class="${p.id === S.cur ? 'act' : ''}" title="${esc(p.name)}"></i>`).join('')}</div>`;
    if (z.header) {
      const names = navPosOf(c) === 'header' ? navNames(c) : [];
      const cur = c.header.navAuto ? curNavName : names[0];
      // Ansichten-Schalter: Seiten, die Ansichten derselben Seite sind (viewOf), als Schalter im Kopfband
      const vsw = fam.members.length > 1 ? `<div class="vsw" role="group">${fam.members.map(m => `<span class="${m.id === S.cur ? 'act' : ''}" data-goto="${esc(m.id)}">${esc(m.viewLabel || m.name)}</span>`).join('')}</div>` : '';
      const nav = names.map(n => `<span class="${n === cur ? 'act' : ''}" data-goto="${esc(n)}">${esc(n)}</span>`).join('');
      const logo = pos => c.header.logoPos === pos ? `<div class="logo${pos === 'right' ? ' right' : ''}">LOGO</div>` : '';
      const burger = burgerOn(c) ? `<div class="burger" data-burger="1" title="${esc(t('tip.filterMenu'))}"><i></i><i></i><i></i>${c.filter.on && c.filter.side === 'burger' && c.filter.fields.length ? `<b>${c.filter.fields.length}</b>` : ''}</div>` : '';
      html += `<div class="zone header ${esc(d.header || 'light')}" style="${css(z.header)}">${burger}${logo('left')}<div style="min-width:0"><div class="ttl">${esc(c.header.title || t('canvas.pageTitle'))}</div>${c.header.sub ? `<div class="sub">${esc(c.header.sub)}</div>` : ''}</div>${vsw}${nav ? `<div class="nav${c.header.logoPos === 'right' ? ' noauto' : ''}" style="${c.header.logoPos === 'right' ? 'margin-left:auto' : ''}">${nav}</div>` : ''}${logo('right')}</div>`;
    }
    if (z.footer && navPosOf(c) === 'tabs') {
      // Tab-Leiste unten (Handy-Format, Ziel App): bis zu fünf Seiten, gleich breit, aktive Seite in Akzentfarbe
      const tabs = navNames(c).slice(0, 5);
      html += `<div class="zone footer tabs" style="${css(z.footer)}">${tabs.map(n => `<span class="tab${n === curNavName ? ' act' : ''}" data-goto="${esc(n)}"><i></i><b>${esc(n)}</b></span>`).join('')}</div>`;
    } else if (z.footer) { const fnames = navPosOf(c) === 'footer' ? navNames(c) : []; const fnav = fnames.length ? `<div class="nav">${fnames.map(n => `<span class="${n === curNavName ? 'act' : ''}" data-goto="${esc(n)}">${esc(n)}</span>`).join('')}</div>` : ''; html += `<div class="zone footer" style="${css(z.footer)}"><span class="ft">${esc(c.footer.text || '')}</span>${fnav}</div>`; }
    if (z.chips) html += `<div class="zone chips" data-chipzone="1" style="${css(z.chips)}">${chipsHtml()}</div>`;
    // Zahnrad je Zone: oeffnet den passenden Abschnitt im Reiter Rahmen (Doppelklick auf die Zone tut dasselbe)
    ['header', 'nav', 'filter', 'footer'].forEach(key => { const r = z[key]; if (!r) return; const gx = r.x + r.w - 26 * k, gy = key === 'footer' ? r.y + (r.h - 22 * k) / 2 : r.y + 4 * k; html += `<div class="zcfg" data-zcfg="${key}" title="${esc(t('tip.zoneCfg'))}" style="left:${gx}px;top:${gy}px">⚙</div>`; });
    if (z.filter) {
      const SLG = { dropdown: '▾', list: '☰', tile: '▦', between: '⟷', date: '▤', search: '⌕', relative: '◷', button: '▣' };
      const sl = (c.filter.fields || []).map((f, i) => { const miss = fieldStatus(f) === 'missing'; return `<div class="sl${miss ? ' missing' : ''}"${miss ? ` title="${esc(f.name + ' · ' + t('model.missingTip', { r: f.table + '.' + f.name }))}"` : ''}><span class="ty" title="${esc(t('opt.slicer.' + (f.type || 'dropdown')))}">${SLG[f.type || 'dropdown'] || '▾'}</span><span class="nm">${esc(f.name)}</span><span class="x" data-rmfilter="${i}" title="${esc(t('tip.slicerRemove'))}">✕</span></div>`; }).join('');
      const fh = c.filter.heading || {}; const showHead = fh.show === 'on' || (fh.show !== 'off' && !(c.filter.fields || []).length) || (fh.show == null && !!fh.text);
      const headTxt = fh.text || t('canvas.filter'); const ftxt = c.filter.text ? `<p class="txt">${esc(c.filter.text)}</p>` : '';
      html += `<div class="zone filter ${esc(c.filter.side)}" style="${css(z.filter)}" data-dropfilter="1">${showHead ? `<h4>${esc(headTxt)}${c.filter.collapsible && c.filter.side !== 'top' ? ' ⧉' : ''}</h4>` : ''}${ftxt}${sl}<div class="sl ph">${esc(t('canvas.dropField'))}</div></div>`;
    }
    all.leaves.forEach(({ node, rect }) => { html += tileHtml(node, rect); });
    html += pxGridHtml(z);
    all.gutters.forEach((g, i) => { html += `<div class="gutter ${g.dir === 'row' ? 'v' : 'h'}" data-gutter="${i}" style="${css(g.rect)}"><button type="button" class="gmerge" data-merge="${i}" title="${esc(t('tip.merge'))}" aria-label="${esc(t(g.dir === 'row' ? 'a11y.mergeRow' : 'a11y.mergeCol'))}">+</button></div>`; });
    { const c0 = z.content, eb = (side, st) => `<button type="button" class="gedge ${side}" data-edge="${side}" style="${st}" title="${esc(t('tip.edge'))}" aria-label="${esc(t('a11y.edge.' + side))}">+</button>`;
      html += eb('left', `left:${c0.x}px;top:${c0.y + c0.h / 2}px`) + eb('right', `left:${c0.x + c0.w}px;top:${c0.y + c0.h / 2}px`) + eb('top', `left:${c0.x + c0.w / 2}px;top:${c0.y}px`) + eb('bottom', `left:${c0.x + c0.w / 2}px;top:${c0.y + c0.h}px`); }
    pageEl.innerHTML = html;
    if (focusId) { const fe = pageEl.querySelector(`[data-leaf="${CSS.escape(focusId)}"]`); if (fe) fe.classList.add('foc'); }
    if (faIn) focusCanvas(faTile ? faTile.dataset.leaf : null, sel);
    $('#stageInfo').textContent = t('canvas.info', { w, h, cw: z.content.w, ch: z.content.h, k: k.toFixed(2), z: Math.round(zoom * 100) }) + pxStatus(all);
    // canvasOnly (Ziehen, E9): nur die Seite; Seitenleiste, Panels und Prüfungen zeichnet das render() beim Loslassen
    if (!(opts && opts.canvasOnly)) { renderPages(); if (!(opts && opts.inspector === false)) renderInspector(); renderModel(); syncPageInputs(); }
    // Nach dem Zeichnen: live.js setzt Kachelmarken und das Desktop-Bild wieder ein (innerHTML hat sie ersetzt)
    try { window.dispatchEvent(new Event('mk:rendered')); } catch (e) { /* Listener-Fehler nicht weitertragen */ }
  }
  function css(r) { return `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`; }
  // Rasterstand in der Fußleiste der Bühne: „Pixelgenau · Raster 12“ oder Zahl der Kanten neben dem Raster
  function pxStatus(all) {
    const lat = lattice(); if (!lat || !window.MK_GRIDCHECK) return '';
    if (pageFree(page())) return ' · ' + t('px.status.pageFree');
    const r = window.MK_GRIDCHECK.checkLattice(all.leaves.filter(l => !l.node.pixelFree).map(l => Object.assign({ id: l.node.id }, l.rect)), lat);
    const n = r.findings.reduce((a, f) => a + (f.n || (f.sides ? f.sides.length : 1)), 0);
    return ' · ' + (r.ok ? t('px.status.ok', { n: lat.n }) : t('px.status.warn', { g: lat.n, n }));
  }
  // Burger-Menü im Kopfband: für das Filter-Panel (wie bisher) und für die Seitennavigation (navPos 'burger', Vorgabe im Ziel Fabric App)
  function burgerOn(c) { c = c || S.chrome; return (c.filter.on && c.filter.side === 'burger') || navPosOf(c) === 'burger'; }
  // Chips der gespeicherten Filter. In der Präsentation liefert die Bühne (stage.js) den laufenden Zustand: aktive Ansichten, Slicer- und Kachel-Auswahl.
  function chipsHtml() {
    const st = window.MK_STAGE && window.MK_STAGE.on ? window.MK_STAGE : null;
    const list = st ? st.chips() : S.views.map(v => ({ id: v.id, kind: 'view', label: v.name || t('app.viewUnnamed'), tip: v.filters || '', on: true }));
    return `<span class="chip-cap">${esc(t('app.chipCap'))}</span>` + list.map(ch => `<span class="chip ${esc(ch.kind)}${ch.on ? ' on' : ''}" data-chip="${esc(ch.id)}" data-chipkind="${esc(ch.kind)}"${ch.tip ? ` title="${esc(ch.tip)}"` : ''}><i class="dot"></i><span class="tx">${esc(ch.label)}</span><b class="x" data-chipx="${esc(ch.id)}" aria-hidden="true">✕</b></span>`).join('')
      + (st && st.hasFilter() ? `<span class="chip reset" data-chipreset="1">${esc(t('app.chipReset'))}</span>` : '');
  }
  // Ansichten einer Seite (ab 0.8.0): p.viewOf = ID der Hauptseite. Familie = Hauptseite plus ihre Ansichten, in Seitenreihenfolge.
  // Ansichten haben die Rolle detail (stehen nicht in der Navigation) und werden über den Schalter im Kopfband erreicht.
  function viewFamily(p) {
    p = p || page(); const root = (p.viewOf && S.pages.find(x => x.id === p.viewOf && !x.viewOf)) || p;
    return { root, members: [root].concat(S.pages.filter(x => x.viewOf === root.id && x.id !== root.id)) };
  }
  function addView() {
    const fm = viewFamily(page()), root = fm.root, n = fm.members.length + 1;
    const p = JSON.parse(JSON.stringify(root)); p.id = uid(); p.viewOf = root.id; p.role = 'detail'; p.viewLabel = t('app.viewN', { n });
    p.name = root.name + ' · ' + p.viewLabel; dropDefault(p, 'name'); delete p.pbir; delete p.views; reId(p.layout);
    if (!root.viewLabel) root.viewLabel = t('app.viewN', { n: 1 });
    const last = fm.members[fm.members.length - 1]; S.pages.splice(S.pages.indexOf(last) + 1, 0, p); S.cur = p.id; sel = null; commit(); return p;
  }
  function dropView(pid) { const p = S.pages.find(x => x.id === pid) || page(); if (!p.viewOf) return; delete p.viewOf; delete p.viewLabel; delete p.role; commit(); }
  // Einrichten-Modus: Kachel wählen, so weit hineinzoomen, dass sie die Fläche füllt, und in die Mitte rollen
  function focusTile(id) {
    const lr = computeAll().leaves.find(l => l.node.id === id); if (!lr) return false;
    if (focusId == null) zoomBefore = zoom;
    focusId = id; sel = id;
    const r = stage.getBoundingClientRect();
    zoom = clamp(Math.min((r.width - 140) / lr.rect.w, (r.height - 190) / lr.rect.h), 0.1, 4);
    showTab('el'); render();
    const fe = pageEl.querySelector(`[data-leaf="${CSS.escape(id)}"]`); if (fe && fe.scrollIntoView) fe.scrollIntoView({ block: 'center', inline: 'center' });
    return true;
  }
  function unfocusTile() {
    if (focusId == null) return; focusId = null;
    if (zoomBefore != null) zoom = zoomBefore; else fitZoom(); zoomBefore = null;
    render(); stage.scrollTo && stage.scrollTo(0, 0);
  }
  // Seite wechseln (Bühne, Burger-Menü): Name oder ID; kein Rückgängig-Schritt
  function gotoPage(ref) { const p = S.pages.find(x => x.id === ref) || S.pages.find(x => x.name === ref); if (!p || p.id === S.cur) return !!p; S.cur = p.id; sel = null; commit({ noUndo: true }); return true; }
  // Klick nicht verschlucken (B12): Verlässt man ein Feld per Mausklick auf eine andere Kachel, feuert dessen change-Ereignis
  // mitten in diesem Klick. Ein sofortiges render() ersetzt das Klickziel zwischen mousedown und mouseup, der Klick ginge verloren
  // (und N öffnete die alte Kachel). Solange eine Maustaste gedrückt ist, wird deshalb erst nach dem Loslassen neu gezeichnet.
  let pointerDown = false, renderPending = false;
  window.addEventListener('pointerdown', () => { pointerDown = true; }, true);
  // Der Zeitgeber läuft erst nach dem nächsten Ereignis. Ist bis dahin schon der zweite Druck eines Doppelklicks da, wartet das
  // Neuzeichnen bis zu dessen Loslassen, sonst ersetzt render() die Kachel zwischen pointerdown und pointerup und click/dblclick fehlen.
  const pointerDone = () => { pointerDown = false; if (renderPending) { renderPending = false; setTimeout(() => { if (pointerDown) { renderPending = true; return; } renderKeepFocus(); }, 0); } };
  window.addEventListener('pointerup', pointerDone, true); window.addEventListener('pointercancel', pointerDone, true);
  function renderSoon() { if (pointerDown) renderPending = true; else render(); }
  // Wie renderSoon, hält aber den Fokus auf dem Bedienelement im Kachel-Panel (Auswahllisten, Häkchen per Tastatur)
  function renderFocusSoon() { if (pointerDown) renderPending = true; else renderKeepFocus(); }
  // Wurde mit dem Klick ein anderes Feld im Kachel-Panel fokussiert, steht der Cursor nach dem Neuzeichnen wieder dort.
  // Dasselbe für Auswahllisten und Häkchen, die per Tastatur geändert wurden: sonst fiele der Fokus nach jeder Änderung auf <body>.
  const KEEP_ATTR = ['vk', 'an', 'vkb', 'ank', 'engine', 'ckp', 'dnp'];
  function renderKeepFocus() {
    const a = document.activeElement; const inIns = a && a.closest && a.closest('#insEl') && a.dataset;
    const attr = inIns ? KEEP_ATTR.find(x => a.dataset[x] != null) : null;
    const key = attr ? `[data-${attr}="${CSS.escape(a.dataset[attr])}"]` : null;
    const s0 = key && a.selectionStart != null ? [a.selectionStart, a.selectionEnd] : null;
    render();
    const b = key ? $(key, insEl) : null;
    if (b) { b.focus({ preventScroll: true }); if (s0 && b.setSelectionRange) try { b.setSelectionRange(s0[0], s0[1]); } catch (e) { /* select/number */ } }
  }

  function tileHtml(node, rect) {
    const v = node.visual; const selc = sel === node.id ? ' sel' : ''; const k = ui();
    const tiny = rect.h < 70 * k || rect.w < 110 * k;
    // Icon-Knöpfe: aria-label wie title, sonst lesen Screenreader nur die Glyphe vor (B30)
    const ib = (act, key, glyph) => `<button data-act="${act}" title="${esc(t(key))}" aria-label="${esc(t(key))}">${glyph}</button>`;
    const acts = `<div class="t-actions">${ib('row', 'tip.splitRow', '⇔')}${ib('col', 'tip.splitCol', '⇕')}${ib('rm', 'tip.tileRemove', '✕')}</div>`;
    if (!v) return `<div class="tile empty${selc}" data-leaf="${esc(node.id)}" draggable="true" tabindex="0" aria-label="${esc(t('canvas.emptyTile'))}" style="${css(rect)}"><span class="plus">+</span><span class="lbl">${tiny ? '' : esc(t('canvas.emptyHint'))}</span>${acts}</div>`;
    const def = CAT.byId[v.kind] || {}; const pad = Math.round(S.spacing.pad * k);
    const link = v.link ? S.pages.find(p => p.id === v.link) : null;
    const chips = roleChips(v) + (link ? `<span class="rchip link" title="${esc(t('tip.linkTo'))}">↗ ${esc(link.name)}</span>` : '');
    // Geometrie und Skizzen-Optionen zentral (tileGeom, sketchOpts): PNG-Export und Export-Analyse rechnen genauso.
    // Kernaussage (analysis.message) steht als Botschaftszeile unter dem Kopf (Review R7), tileGeom zieht sie von der Skizze ab.
    const gm = tileGeom(v, rect, !!chips); const headH = gm.headH, footH = gm.footH, bw = gm.bw, bh = gm.bh, msg = gm.msg, msgH = gm.msgH;
    const svg = tileSvg(v, node.id, bw, bh);
    // Notiz: Symbol in der Badge-Zeile, das Popup als eigenes Element der Seite rechtsbündig unter dem Kachelkopf (B47).
    // In .badges schrumpfte es auf deren Breite (ca. 33 px) und wurde vom overflow:hidden der Kachel abgeschnitten.
    const noteTxt = v.notes ? v.notes : (v.openQuestion ? t('canvas.openQuestionEmpty') : '');
    const note = noteTxt ? `<span class="note-ico" data-note="${esc(node.id)}" title="${esc(v.notes ? (v.openQuestion ? t('canvas.noteOpen') : t('canvas.note')) : t('canvas.openQuestion'))}">${v.openQuestion ? '?' : '✎'}</span>` : '';
    // Rechtsbündig öffnet es nach links. Reicht der Platz bis zum linken Seitenrand nicht für die volle Breite (schmale Kachel
    // links außen), öffnet es linksbündig nach rechts, statt zu einer schmalen Spalte zu schrumpfen. Abstände in Bildschirm-px.
    const gapP = 6 / zoom, edgeP = 8 / zoom, roomL = Math.floor(rect.x + rect.w - gapP - edgeP), roomR = Math.floor(S.canvas.w - rect.x - gapP - edgeP);
    const popRight = roomL < 320 / zoom && roomR > roomL;
    const popPos = popRight ? `left:calc(${rect.x}px + 6px / var(--zoom))` : `right:calc(${S.canvas.w - rect.x - rect.w}px + 6px / var(--zoom))`;
    const notePop = noteTxt ? `<div class="note-pop" data-note-for="${esc(node.id)}" style="top:calc(${rect.y}px + 28px / var(--zoom));${popPos};max-width:min(calc(320px / var(--zoom)), ${Math.max(40, popRight ? roomR : roomL)}px)">${esc(noteTxt)}</div>` : '';
    const missing = CAT.rolesFor(def, v).filter(r => r.req && !(v.roles[r.key] || []).length).map(r => r.label);
    // Gebundene Felder, die das geladene Modell nicht kennt (Review B3): roter Punkt auch dann, wenn die Kachel zu klein für Chips ist
    const gone = []; Object.keys(v.roles || {}).forEach(key => (v.roles[key] || []).forEach(f => { if (fieldStatus(f) === 'missing' && !gone.includes(f.name)) gone.push(f.name); }));
    const reqTip = [missing.length ? t('canvas.reqEmpty', { roles: missing.join(', ') }) : '', gone.length ? t('canvas.fieldMissing', { f: gone.join(', ') }) : ''].filter(Boolean).join(' · ');
    const req = reqTip ? `<span class="reqdot" title="${esc(reqTip)}"></span>` : '';
    const pri = v.priority ? `<span class="pri ${esc(v.priority)}" title="${esc(t('tip.badge.' + v.priority))}">${{ must: 'M', should: 'S', could: 'C' }[v.priority] || ''}</span>` : '';
    const st = v.status && v.status !== 'open' ? `<span class="st ${esc(v.status)}" title="${esc(t('canvas.status', { s: t('opt.status.' + v.status) }))}"></span>` : '';
    return `<div class="tile${selc}${tiny ? ' tiny' : ''} k-${esc(v.kind)}" data-leaf="${esc(node.id)}" draggable="true" tabindex="0" aria-label="${esc(v.title || def.label)}" title="${esc(t('smp.tileDrag'))}" style="${css(rect)};padding:${Math.max(0, pad - 6)}px">
      ${headH ? `<div class="t-head" style="--tf:${+tileScale(v) || 1}"><span class="t-title">${esc(v.title || def.label)}</span>${v.sub ? `<span class="t-sub">${esc(v.sub)}</span>` : ''}</div>` : ''}
      ${msgH ? `<div class="t-msg" title="${esc(msg)}" style="--tf:${+tileScale(v) || 1};flex:none;height:${msgH}px;line-height:${msgH}px;padding:0 calc(9px * var(--ui));font-size:calc(var(--fs-sub,9.5px) * var(--ui) * var(--tf,1));font-weight:500;color:var(--ink-page,#0F1E2E);opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(msg)}</div>` : ''}
      <div class="t-body">${svg}${ANTI[v.kind] ? '<div class="ap"></div>' : ''}</div>
      ${footH ? `<div class="t-foot">${chips}</div>` : ''}
      <div class="badges">${req}${st}${pri}${note}<span class="badge${v.engine === 'ck' ? ' ck' : (v.engine === 'custom' ? ' cv' : '')}" title="${esc(t('tip.badge.' + (v.engine === 'ck' ? 'ck' : v.engine === 'deneb' ? 'deneb' : v.engine === 'custom' ? 'cv' : 'pbi')))}">${v.engine === 'ck' ? 'CK' : v.engine === 'deneb' ? 'Deneb' : v.engine === 'custom' ? 'CV' : 'PBI'}</span></div>${acts}</div>${notePop}`;
  }
  const notePopFor = ico => pageEl.querySelector(`.note-pop[data-note-for="${CSS.escape(ico.dataset.note || '')}"]`);
  // Chips der Kachelfußzeile: gebundene Felder, dazu gestrichelt „PL ?" für vorgesehene, aber ungebundene Bezüge (effScen)
  // Zusatzrollen von Deneb (Bandgrenzen, Oberposition …) gehören dort dazu
  const chipRoles = v => { const def = CAT.byId[v.kind]; return !def ? [] : v.engine === 'deneb' ? CAT.rolesFor(def, v) : def.roles; };
  function chipList(v) {
    const out = []; const mm = refMismatch(v);
    chipRoles(v).forEach(r => ((v.roles || {})[r.key] || []).forEach((f, i) => { const c = chipState(f, mm && mm.roleKey === r.key && mm.idx === i ? mm : null, v); out.push({ t: f.name, cls: c.cls, tip: r.label + c.tip }); }));
    placeholderChips(v).forEach(p => out.push({ t: p.t, cls: ' ph', tip: p.tip }));
    return out;
  }
  function roleChips(v) { return chipList(v).map(c => `<span class="rchip${c.cls}" title="${esc(c.tip)}">${esc(c.t)}</span>`).join(''); }
  // Darstellung eines gebundenen Felds: neu (gestrichelt), fehlt im Modell (rot), passt nicht zum Szenario (gelb) samt Tooltip-Zusatz
  function chipState(f, mm, v) {
    const st = fieldStatus(f);
    if (st === 'missing') return { cls: ' missing', tip: ' · ' + t('model.missingTip', { r: f.table + '.' + f.name }) };
    if (mm) return { cls: (st === 'new' ? ' new' : '') + ' warn', tip: ' · ' + mismatchText(mm, v) };
    return { cls: st === 'new' ? ' new' : '', tip: '' };
  }
  // Hinweis im Kachel-Panel samt Angebot: passendes Feld binden (nur bei eindeutigem Namen), Szenario angleichen bzw. Δ-Basis zurück auf automatisch
  function mismatchHtml(v, mm) {
    if (!mm) return '';
    const plan = swapPlan(v, mm); const btns = [];
    if (plan && !plan.blocked) btns.push(`<button type="button" class="btn sm" data-mm="swap">${esc(plan.scen ? t('scen.swapScen', { n: plan.cand.name, s: plan.scen }) : t('scen.swap', { n: plan.cand.name }))}</button>`);
    if (mm.kind === 'scenario') { const s2 = scenarioFor(v, mm); if (s2) btns.push(`<button type="button" class="btn sm" data-mm="scen" data-s="${esc(s2)}">${esc(t('scen.fixScenario', { s: s2 }))}</button>`); }
    else btns.push(`<button type="button" class="btn sm" data-mm="auto">${esc(t('scen.autoBasis', { b: mm.fieldBasis }))}</button>`);
    return `<div class="warn mm" role="status">${esc(mismatchText(mm, v))}${plan || mm.extra ? '' : ' ' + esc(t('scen.noCandidate', { b: mm.want }))}${btns.length ? `<div class="row wrap mm-acts">${btns.join('')}</div>` : ''}</div>`;
  }
  function mismatchText(mm, v) { return mm.kind === 'scenario' ? t(mm.extra ? 'scen.mismatchExtra' : 'scen.mismatch', { s: mm.scenario || (v && v.scenario) || '', f: mm.field.name, b: mm.note }) : t('scen.mismatchBasis', { d: mm.want, f: mm.field.name, b: mm.note }); }
  function seedOf(id) { let h = 7; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h % 1000; }

  // ------------------------------------------------------------------ Interaktion: Seite
  pageEl.addEventListener('click', e => {
    const mg = e.target.closest('[data-merge]');
    if (mg) {
      // Verbinden erst beim Klick (B17): Maus ohne Bewegung losgelassen, oder Tastatur (Enter/Leertaste, e.detail === 0)
      e.stopPropagation(); const press = mergePress; mergePress = null;
      if (e.detail && (!press || press.moved)) return;
      const gi = lastRects.gutters[+mg.dataset.merge]; if (gi) mergeGutter(gi); return;
    }
    // Rand-„+": die Maus fügt schon beim Drücken ein (mousedown). Enter/Leertaste lösen nur click aus (e.detail === 0), daher hier.
    const edge = e.target.closest('[data-edge]');
    if (edge) { e.stopPropagation(); if (!e.detail) insertEdge(edge.dataset.edge); return; }
    const act = e.target.closest('[data-act]'); const tile = e.target.closest('[data-leaf]'); const rm = e.target.closest('[data-rmfilter]');
    if (rm) { S.chrome.filter.fields.splice(+rm.dataset.rmfilter, 1); commit(); return; }
    if (act && tile) {
      e.stopPropagation(); const id = tile.dataset.leaf; const nm = tileName(id);
      if (act.dataset.act === 'rm') removeTileUi(id);
      else if (splitLeaf(id, act.dataset.act)) { toastUndo(t(act.dataset.act === 'row' ? 'toast.act.splitRow' : 'toast.act.splitCol', { t: nm || t('toast.act.emptyTile') })); }
      return;
    }
    const zc = e.target.closest('[data-zcfg]'); if (zc) { openFrameSection(zc.dataset.zcfg); return; }
    if (e.target.closest('.note-pop')) return;                             // Klick ins angeheftete Popup: stehen lassen
    const ico = e.target.closest('.note-ico'); const icoPop = ico ? notePopFor(ico) : null;
    $$('.note-pop.pinned', pageEl).forEach(p => { if (p !== icoPop) p.classList.remove('pinned'); });
    if (ico) { if (icoPop) icoPop.classList.toggle('pinned'); return; }
    if (tile) { selectTile(tile.dataset.leaf); return; }
    // Abwählen ohne render(): ein Neuzeichnen zwischen den beiden Klicks ersetzt das Ziel, dann feuert der Doppelklick auf
    // Kopfband, Filter und Fußleiste nie (Review 09.10., R9; gleiche Ursache wie früher H1 bei Kacheln)
    selectTile(null);
  });
  // Notiz beim Darüberfahren zeigen (das Popup ist kein Geschwister des Symbols mehr, daher per Klasse statt :hover + )
  pageEl.addEventListener('mouseover', e => { const ico = e.target.closest && e.target.closest('.note-ico'); if (ico) { const p = notePopFor(ico); if (p) p.classList.add('hover'); } });
  pageEl.addEventListener('mouseout', e => { const ico = e.target.closest && e.target.closest('.note-ico'); if (ico && !ico.contains(e.relatedTarget)) { const p = notePopFor(ico); if (p) p.classList.remove('hover'); } });
  // Nur die Kachel selbst: Knöpfe darin (⇔ ⇕ ✕) bekommen Enter/Leertaste als eigenen Klick
  pageEl.addEventListener('keydown', e => {
    const tile = e.target.closest && e.target.closest('[data-leaf]'); if (!tile || e.target !== tile) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectTile(tile.dataset.leaf); if (e.key === 'Enter' && !findNode(sel).node.visual) openCatalog(); }
  });
  // Auswahl ohne Neu-Rendern der Seite, sonst geht das Zielelement zwischen zwei Klicks verloren (Doppelklick)
  // Eine gewählte Kachel bringt den Reiter „Kachel" nach vorn: sonst gibt es auf „Seite" oder „Design" keine Ablageziele für Felder (Review 09.10., R8)
  const INS_TABS = '.panel.right .tabs .tab';   // Reiter der rechten Leiste (die Tab-Leiste auf der Seite nutzt ebenfalls .tab)
  function showTab(key) { const tb = $(INS_TABS + '[data-tab="' + key + '"]'); if (tb && !tb.classList.contains('active')) tb.click(); }
  // mk:select: Auswahl ohne Neuzeichnen der Seite (tour.js W17: erste echte Aktion im Editor)
  function selectTile(id) { sel = id; $$('.tile', pageEl).forEach(t => t.classList.toggle('sel', t.dataset.leaf === id)); if (id) showTab('el'); renderInspector(); try { window.dispatchEvent(new CustomEvent('mk:select', { detail: id || null })); } catch (e) { /* Listener-Fehler nicht weitertragen */ } }
  function openFrameSection(key) {
    const tab = $(INS_TABS + '[data-tab="chrome"]'); if (tab) tab.click();
    const sec = $('#sec' + key.charAt(0).toUpperCase() + key.slice(1)); if (!sec) return;
    if (sec.tagName === 'DETAILS') sec.open = true;
    sec.scrollIntoView({ block: 'start', behavior: 'smooth' }); sec.classList.remove('flash'); void sec.offsetWidth; sec.classList.add('flash');
    const first = sec.querySelector('input:not([type=checkbox]), select'); if (first) first.focus({ preventScroll: true });
  }
  pageEl.addEventListener('dblclick', e => { const zn = e.target.closest('.zone'); if (zn && !e.target.closest('[data-leaf]')) { const key = ['header', 'nav', 'filter', 'footer'].find(k => zn.classList.contains(k)); if (key) { openFrameSection(key); return; } } const tile = e.target.closest('[data-leaf]'); if (tile && !e.target.closest('[data-act]')) { sel = tile.dataset.leaf; openCatalog(); } });
  stage.addEventListener('click', e => { if (e.target === stage || e.target.id === 'stageInner') { sel = null; render(); } });

  // Zwischenraum ziehen. Das Verbinden-„+" sitzt genau am Griffpunkt: ein Druck darauf merkt sich nur den Kandidaten.
  // Bewegt sich die Maus mehr als DRAG_PX, wird daraus normales Ziehen; nur ein Klick ohne Bewegung verbindet (B17, im click-Handler).
  let gdrag = null, mergePress = null;
  const DRAG_PX = 4;
  function gutterDrag(gi, e, el) {
    if (gi.grid) {
      const arr = gi.axis === 'col' ? gi.grid.cols : gi.grid.rows; const i = gi.boundary - 1; const total = arr.reduce((s, v) => s + v, 0); const cz = lastRects.zones.content;
      const spanPx = (gi.axis === 'col' ? cz.w : cz.h) - Math.round(S.spacing.gutter * ui()) * (arr.length - 1);
      if (el) el.classList.add('active');
      return { gi, arr, i, a0: arr[i], b0: arr[i + 1], unitPerPx: total / spanPx, x0: e.clientX, y0: e.clientY };
    }
    const p = gi.parent, a = p.children[gi.index], b = p.children[gi.index + 1]; const total = p.children.reduce((s, c) => s + c.size, 0);
    const kids = lastRects.leaves; const firstLeaf = leaves(p.children[0].node)[0], lastLeaf = leaves(p.children[p.children.length - 1].node).slice(-1)[0];
    const r0 = kids.find(l => l.node.id === firstLeaf.id).rect, r1 = kids.find(l => l.node.id === lastLeaf.id).rect;
    const spanPx = (gi.dir === 'row' ? (r1.x + r1.w - r0.x) : (r1.y + r1.h - r0.y)) - Math.round(S.spacing.gutter * ui()) * (p.children.length - 1);
    if (el) el.classList.add('active');
    return { gi, a, b, a0: a.size, b0: b.size, unitPerPx: total / spanPx, x0: e.clientX, y0: e.clientY };
  }
  pageEl.addEventListener('mousedown', e => {
    if (e.target.closest('[data-edge]')) { e.preventDefault(); e.stopPropagation(); insertEdge(e.target.closest('[data-edge]').dataset.edge); return; }
    const mg = e.target.closest('[data-merge]');
    if (mg) {
      e.preventDefault(); e.stopPropagation(); mergePress = { moved: false };
      const gi = lastRects.gutters[+mg.dataset.merge]; if (gi) { gdrag = gutterDrag(gi, e, mg.closest('[data-gutter]')); gdrag.pending = true; }
      return;
    }
    const g = e.target.closest('[data-gutter]'); if (!g) return;
    const gi = lastRects.gutters[+g.dataset.gutter]; if (!gi) return;
    e.preventDefault(); gdrag = gutterDrag(gi, e, g);
  });
  // ---- Einrasten beim Ziehen (Pixelraster Stufe 2, v0.10.0) ----
  // Im Rastermodus wird die Seite beim ersten Ziehen in Rastereinheiten umgeschrieben (kein Pixel bewegt sich, gridcheck.toLattice
  // mit tol 0). Danach sitzt jede Linie exakt: die gezogene Kante rastet auf j/12 ein, magnetisch auf Linien anderer Kacheln;
  // mit Shift frei auf ganze Pixel. Kanten bleiben bündig, jeder Zwischenraum bleibt genau g. Raster und Maße sind beim Ziehen sichtbar.
  let pxHud = null, pxGridShow = false;
  const units = (f, ax) => Math.round(Number(f[0]) * ax.P * ax.s / Number(f[1]));
  function latticeDragInit(gd) {
    const GC = window.MK_GRIDCHECK, lat = lattice(), pg = page(), gi = gd.gi;
    const geo = computeAll(pg), rects = {}; geo.leaves.forEach(l => { rects[l.node.id] = l.rect; });
    const norm = GC.toLattice(pg.layout, rects, { content: lat.content, g: lat.g }, lat, { tol: 0 });
    if (!norm.layout) return null;
    pg.layout = norm.layout;
    const host = findNode(gi.grid ? gi.grid.id : gi.parent.id); if (!host) return null;
    const node = host.node, axis = gi.dir === 'row' ? 'x' : 'y', ax = GC.axisOf(lat, axis);
    const placed = PG.layout(pg.layout, lat).leaves, cellOf = new Map(placed.map(l => [l.node.id, l.cell[axis]]));
    const ids = n => leaves(n).map(l => l.id);
    const startOf = list => Math.min(...list.map(id => units(cellOf.get(id)[0], ax)));
    let B, m, moving;
    if (gi.grid) {
      const arr = gi.axis === 'col' ? node.cols : node.rows, key = gi.axis === 'col' ? 'c' : 'r', span = gi.axis === 'col' ? 'cs' : 'rs';
      m = gi.boundary; B = [startOf(ids(node))]; arr.forEach((w, i) => B.push(B[i] + w));
      moving = node.children.filter(cl => cl[key] === m || cl[key] + cl[span] === m).flatMap(cl => ids(cl.node));
      gd.arr = arr;
    } else {
      m = gi.index + 1; B = [startOf(ids(node))]; node.children.forEach((ch, i) => B.push(B[i] + ch.size));
      moving = ids(node.children[m - 1].node).concat(ids(node.children[m].node));
      gd.kids = node.children;
    }
    const skip = new Set(moving), mags = [];
    const fr = new Set(freeIdsOf(pg)); gd.free = pageFree(pg) || moving.some(id => fr.has(id));
    placed.forEach(l => { if (skip.has(l.node.id)) return; l.cell[axis].forEach(f => { const u = units(f, ax); mags.push({ u, px: GC.unitPx(ax, u) }); }); });
    const minU = (Math.round(48 * ui()) + lat.g) * ax.s;
    let lo = B[m - 1] + minU, hi = B[m + 1] - minU; if (lo > hi) { lo = B[m]; hi = B[m]; }   // schon unter der Mindestgröße: Linie bleibt stehen
    return Object.assign(gd, { lat: true, ax, axis, B, m, magnets: mags, lo, hi, startPx: GC.unitPx(ax, B[m]), radius: Math.max(4, Math.round(lat.g / 2)) });
  }
  function latticeDragMove(gd, e) {
    const GC = window.MK_GRIDCHECK, ax = gd.ax, z = lattice();
    const dpx = (gd.axis === 'x' ? e.clientX - gd.x0 : e.clientY - gd.y0) / zoom;
    const tg = GC.dragTarget(ax, gd.startPx + dpx, { lo: gd.lo, hi: gd.hi, magnets: gd.magnets, radius: gd.radius, free: e.shiftKey || gd.free });
    const wa = tg.u - gd.B[gd.m - 1], wb = gd.B[gd.m + 1] - tg.u;
    if (gd.arr) { gd.arr[gd.m - 1] = wa; gd.arr[gd.m] = wb; } else { gd.kids[gd.m - 1].size = wa; gd.kids[gd.m].size = wb; }
    const col = ax.P * ax.s / ax.n, ca = wa / col, cb = wb / col;
    pxHud = { auto: !!gd.free && !e.shiftKey, axis: gd.axis, px: tg.px, kind: tg.kind, j: tg.j, n: ax.n, a: Math.round(wa / ax.s) - z.g, b: Math.round(wb / ax.s) - z.g, ca: Number.isInteger(ca) ? ca : null, cb: Number.isInteger(cb) ? cb : null, at: gd.axis === 'x' ? gd.gi.rect.y : gd.gi.rect.x, len: gd.axis === 'x' ? gd.gi.rect.h : gd.gi.rect.w };
    dragDraw();
  }
  // Rasterüberlagerung (Spalten bzw. Zeilen j/n) und Maßanzeige beim Ziehen; Taste G blendet das Raster dauerhaft ein
  function pxGridHtml(z) {
    const lat = lattice(); if (!lat || !(pxHud || pxGridShow)) return '';
    const c = lat.content, g = lat.g, n = lat.n, L = (j, P) => PG.line(j, n, P);
    const axes = pxHud ? [pxHud.axis] : ['x', 'y'];
    let h = '<div class="pxgrid" aria-hidden="true">';
    axes.forEach(a => { for (let j = 0; j < n; j++) { const p0 = L(j, lat.pitch[a]), p1 = L(j + 1, lat.pitch[a]) - g; h += a === 'x' ? `<i class="cx" style="left:${c.x + p0}px;top:${c.y}px;width:${p1 - p0}px;height:${c.h}px"></i>` : `<i class="cy" style="left:${c.x}px;top:${c.y + p0}px;width:${c.w}px;height:${p1 - p0}px"></i>`; } });
    h += '</div>';
    if (pxHud) {
      const k = pxHud.kind, cols = pxHud.ca != null && pxHud.cb != null ? t(pxHud.axis === 'x' ? 'px.hud.cols' : 'px.hud.rows', { a: pxHud.ca, b: pxHud.cb }) : k === 'grid' ? t('px.hud.grid', { j: pxHud.j, n: pxHud.n }) : t(k === 'line' ? 'px.hud.line' : 'px.hud.free');
      const pos = pxHud.axis === 'x' ? `left:${c.x + pxHud.px - g / 2}px;top:${pxHud.at + Math.min(40, pxHud.len / 2)}px` : `left:${pxHud.at + pxHud.len / 2}px;top:${c.y + pxHud.px - g / 2}px`;
      h += `<div class="pxhud ${k}" style="${pos}" role="status">${esc(cols)} · ${pxHud.a} | ${pxHud.b} px</div>`;
    }
    return h;
  }
  window.addEventListener('mousemove', e => {
    if (!gdrag) return;
    if (gdrag.pending) { if (Math.hypot(e.clientX - gdrag.x0, e.clientY - gdrag.y0) < DRAG_PX) return; gdrag.pending = false; if (mergePress) mergePress.moved = true; }
    if (latticeOn() && window.MK_GRIDCHECK && window.MK_GRIDCHECK.toLattice) {
      if (!gdrag.lat && !latticeDragInit(gdrag)) { gdrag = null; return; }
      return latticeDragMove(gdrag, e);
    }
    const dpx = (gdrag.gi.dir === 'row' ? e.clientX - gdrag.x0 : e.clientY - gdrag.y0) / zoom;
    const d = dpx * gdrag.unitPerPx; const minU = 48 * ui() * gdrag.unitPerPx;
    let na = gdrag.a0 + d, nb = gdrag.b0 - d;
    if (na < minU) { nb -= (minU - na); na = minU; } if (nb < minU) { na -= (minU - nb); nb = minU; }
    if (gdrag.arr) { gdrag.arr[gdrag.i] = na; gdrag.arr[gdrag.i + 1] = nb; } else { gdrag.a.size = na; gdrag.b.size = nb; }
    dragDraw();
  });
  // Ziehen (E9): je Mausschritt nur die Seite zeichnen. Gespeichert, gemeldet (mk:changed), geprüft und als Schritt gemerkt wird beim Loslassen (mark).
  // Vorher liefen je Schritt Autosave, alle Panels und die Live-Anzeige, mit großem Modell über 40 ms je Schritt.
  function dragDraw() { render({ canvasOnly: true }); }
  window.addEventListener('mouseup', () => {
    if (!gdrag) return;
    const pending = gdrag.pending; gdrag = null; const hud = pxHud; pxHud = null;
    // Druck ohne Bewegung: nichts geändert, nicht neu zeichnen (sonst verliert der folgende click sein Ziel, das „+")
    if (pending) { $$('.gutter.active', pageEl).forEach(x => x.classList.remove('active')); return; }
    mark(); render();
    if (hud && hud.kind === 'free' && !hud.auto) toast(t('px.drag.free'));
  });

  let dragTile = null;
  pageEl.addEventListener('dragstart', e => { const tile = e.target.closest('[data-leaf]'); if (!tile) return; dragTile = tile.dataset.leaf; e.dataTransfer.setData('application/mk-tile', dragTile); e.dataTransfer.effectAllowed = 'move'; setTimeout(() => tile.classList.add('dragging'), 0); });
  pageEl.addEventListener('dragend', () => { dragTile = null; $$('.dragging', pageEl).forEach(t => t.classList.remove('dragging')); });
  pageEl.addEventListener('dragover', e => {
    const t = e.target.closest('[data-leaf],[data-dropfilter]'); if (!t) return; const types = e.dataTransfer.types;
    if (t.dataset.dropfilter && !types.includes('application/mk-field')) return;
    e.preventDefault(); e.dataTransfer.dropEffect = types.includes('application/mk-tile') ? 'move' : 'copy';
    $$('.over', pageEl).forEach(x => x.classList.remove('over')); t.classList.add('over');
  });
  pageEl.addEventListener('dragleave', e => { const t = e.target.closest('[data-leaf],[data-dropfilter]'); if (t && !t.contains(e.relatedTarget)) t.classList.remove('over'); });
  pageEl.addEventListener('drop', e => {
    const t = e.target.closest('[data-leaf],[data-dropfilter]'); if (!t) return;
    e.preventDefault(); t.classList.remove('over');
    const field = e.dataTransfer.getData('application/mk-field'), kind = e.dataTransfer.getData('application/mk-kind'), tileId = e.dataTransfer.getData('application/mk-tile');
    if (t.dataset.dropfilter) { if (field) addFilterField(JSON.parse(field)); return; }
    const id = t.dataset.leaf;
    if (field) { assignField(id, JSON.parse(field)); return; }
    if (kind) { setKind(id, kind); return; }
    if (tileId && tileId !== id) swapTiles(tileId, id);
  });

  function swapTiles(a, b) {
    const na = findNode(a).node, nb = findNode(b).node; const an = tileName(a), bn = tileName(b); const tmp = na.visual; na.visual = nb.visual; nb.visual = tmp; sel = b; commit();
    // Ziehen tauscht, statt zu verschieben (es gibt keine freie Stelle): das muss der Toast sagen (Review 09.10., UX)
    toastUndo(bn ? t('toast.act.swapped', { a: an || t('toast.act.emptyTile'), b: bn }) : t('toast.act.moved', { a: an || t('toast.act.emptyTile') }));
  }
  function tileName(id) { const f = findNode(id); const v = f && f.node.visual; if (!v) return ''; return v.title || (CAT.byId[v.kind] || {}).label || v.kind; }
  function setKind(id, kind) {
    const n = findNode(id).node; const def = CAT.byId[kind]; if (!def) return;
    const old = n.visual || {}; const roles = {};
    const ALIAS = { ac: ['indicator', 'values', 'y'], indicator: ['ac', 'values'], ref: ['goal'], goal: ['ref'], values: ['ac', 'indicator'], category: ['rows', 'field'], rows: ['category'], field: ['category'] };
    def.roles.forEach(r => { const src = [r.key].concat(ALIAS[r.key] || []).find(k => old.roles && old.roles[k] && old.roles[k].length); if (src) roles[r.key] = old.roles[src].filter(f => r.kind === 'any' || f.kind === r.kind).slice(0, r.max); });
    n.visual = normVisual(Object.assign({ kind, engine: def.engine, title: old.title || '', sub: old.sub || '', scenario: old.scenario || S.defScenario, roles, notes: old.notes || '', link: old.link || '' }, old.dflt ? { dflt: JSON.parse(JSON.stringify(old.dflt)) } : {}));
    // Alternativen der Kachel (Visual-Wechsel, ab 0.8.1) hängen an der Kachel, nicht am Typ
    if (old.alts && old.alts.length) { n.visual.alts = old.alts; n.visual.altIx = old.altIx || 0; if (old.altLabel) n.visual.altLabel = old.altLabel; }
    sel = id; commit();
  }
  function assignField(id, f, roleKey) {
    const hit = findNode(id); if (!hit) return; const n = hit.node;
    // Leere Kachel: das Visual erst anlegen, wenn die Rolle feststeht (Review B15). Bis dahin nur ein Probe-Stand ohne Schreibzugriff auf den Baum,
    // sonst bliebe nach „Abbrechen", Esc oder Klick neben das Menü eine ungebundene Geister-Kachel zurück.
    const newKind = f.kind === 'measure' ? 'kpi' : 'slicer';
    const probe = n.visual || { kind: newKind, roles: {} }; const def = CAT.byId[probe.kind];
    const rolesDef = CAT.rolesFor(def, probe);
    let role = roleKey ? rolesDef.find(r => r.key === roleKey) : null;
    if (!role) {
      // passende Rollen (gleiche Feldart oder „any"); genau eine frei → direkt, sonst Menü statt raten (Review Valerie: Rollenzuweisung rät)
      const fitting = rolesDef.filter(r => r.kind === 'any' || r.kind === f.kind);
      const free = fitting.filter(r => (probe.roles[r.key] || []).length < r.max);
      if (free.length === 1 && fitting.length === 1) role = free[0];
      else if (fitting.length) { showRoleMenu(id, f, fitting, probe); return; }
      else return toast(t('toast.noRoom', { kind: f.kind === 'measure' ? t('kind.measure') : t('kind.column') }));
    }
    if (!n.visual) { n.visual = normVisual({ kind: newKind, engine: CAT.byId[newKind].engine, roles: {} }); if (!n.visual.title) n.visual.title = f.name; }
    const v = n.visual;
    const list = v.roles[role.key] = v.roles[role.key] || [];
    if (list.some(x => x.table === f.table && x.name === f.name)) return toast(t('toast.fieldAssigned'));
    if (list.length >= role.max) list.shift();
    list.push({ table: f.table, name: f.name, kind: f.kind, type: f.type || '', isNew: !!f.isNew });
    if (!v.title && role.key !== 'category' && role.key !== 'field') v.title = f.name;
    if (v.kind === 'slicer' && !v.title) v.title = f.name;
    sel = id; commit(); toastUndo(t('toast.act.assigned', { f: f.name, r: role.label, t: tileName(id) }));
  }
  function removeField(id, roleKey, idx) { const v = findNode(id).node.visual; if (!v) return; const f = v.roles[roleKey][idx]; v.roles[roleKey].splice(idx, 1); commit(); if (f) toastUndo(t('toast.act.unassigned', { f: f.name, t: tileName(id) })); }
  // Kleines Rollenmenü: erscheint, wenn mehrere Datenrollen zum Feld passen (ersetzt bei vollen Rollen den ältesten Eintrag)
  let roleMenu = null;
  function showRoleMenu(id, f, roles, v) {
    closeRoleMenu();
    const m = document.createElement('div'); m.className = 'rolemenu'; roleMenu = m;
    m.innerHTML = `<div class="rm-head">${esc(t('role.menuHead', { f: f.name }))}</div>` + roles.map(r => { const cur = v.roles[r.key] || []; const full = cur.length >= r.max; return `<button data-rk="${r.key}"><b>${esc(r.label)}</b><small>${cur.length ? esc(cur.map(x => x.name).join(', ')) + (full ? esc(t('role.replaces', { n: cur[0].name })) : '') : esc(t('role.free'))}</small></button>`; }).join('') + `<button data-rk="">${esc(t('btn.cancel'))}</button>`;
    document.body.appendChild(m);
    const tile = document.querySelector(`.tile[data-leaf="${CSS.escape(String(id))}"]`); const r = tile ? tile.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    m.style.left = Math.min(innerWidth - 280, Math.max(8, r.left + r.width / 2 - 130)) + 'px'; m.style.top = Math.min(innerHeight - 260, Math.max(8, r.top + r.height / 2 - 40)) + 'px';
    // Nach der Wahl (auch Abbrechen) steht der Fokus wieder auf der Kachel, nicht auf <body>
    m.addEventListener('click', e => { const b = e.target.closest('[data-rk]'); if (!b) return; const key = b.dataset.rk; closeRoleMenu(true); if (key) assignField(id, f, key); });
    m.setAttribute('role', 'group'); m.setAttribute('aria-label', t('role.menuHead', { f: f.name })); m.dataset.leaf = id;
    const first = m.querySelector('button'); if (first) first.focus({ preventScroll: true });
    setTimeout(() => document.addEventListener('mousedown', outsideRoleMenu), 0);
  }
  function outsideRoleMenu(e) { if (roleMenu && !roleMenu.contains(e.target)) closeRoleMenu(); }
  function closeRoleMenu(refocus) {
    if (!roleMenu) return;
    const id = roleMenu.dataset.leaf; roleMenu.remove(); roleMenu = null; document.removeEventListener('mousedown', outsideRoleMenu);
    if (refocus) { const tile = id && document.querySelector(`.tile[data-leaf="${CSS.escape(String(id))}"]`); if (tile) tile.focus({ preventScroll: true }); }
  }
  function addFilterField(f) { const list = S.chrome.filter.fields; if (list.some(x => x.table === f.table && x.name === f.name)) return toast(t('toast.slicerExists')); list.push({ table: f.table, name: f.name, kind: f.kind, isNew: !!f.isNew }); commit(); }

  // ------------------------------------------------------------------ Inspector · Element
  const insEl = $('#insEl');
  /* Deneb-Einstellungen (deneb.js OPTS): Titel, Farben, Legende, Einheit am Wert, Hintergrund. Bezug, Einheit und Polarität stehen wie
     bei allen Kacheln unter Analyse. attr = data-Attribut der Felder (Kachel-Panel dnp, Arbeitsbereich studn). */
  function denebFields(v, attr) {
    const DN = window.MK_DENEB; if (!DN || !DN.active(v)) return '';
    const sel = o => `<div class="field"><label title="${esc(t('dn.tip.' + o.key))}">${esc(t('dn.lbl.' + o.key))}</label><select class="ctl" data-${attr}="${o.key}" title="${esc(t('dn.tip.' + o.key))}">${o.values.map(x => `<option value="${x}"${DN.optOf(v, o.key) === x ? ' selected' : ''}>${esc(t('dn.opt.' + o.key + '.' + x))}</option>`).join('')}</select></div>`;
    const who = DN.titleInChart(v) ? `<div class="field"><label title="${esc(t('dn.tip.title1'))}">${esc(t('dn.lbl.title1'))}</label><input class="ctl" data-${attr}="title1" title="${esc(t('dn.tip.title1'))}" value="${esc((v.denebProps || {}).title1 || '')}" placeholder="${esc(t('dn.ph.title1'))}"></div>` : '';
    return DN.optsFor(v).map(o => sel(o) + (o.key === 'titleMode' ? who : '')).join('');
  }
  // Was das Chart nicht zeigt: gebundene Felder ohne Platz in der Vorlage, dazu Varianten, die es in Deneb nicht gibt
  function denebNotes(v, w, h, lang) {
    const t = (k, x) => (lang ? I18N.tl(lang, k, x) : I18N.t(k, x));
    const DN = window.MK_DENEB; if (!DN || !DN.active(v)) return [];
    const b = DN.planOf(v, denebCtx(v, w || 600, h || 300)); const out = []; const a = v.analysis || {};
    if (b.unused.length) out.push(t('dn.unused', { f: b.unused.map(r => r.slice(r.indexOf('.') + 1)).join(', ') }));
    if (a.smallMultiples) out.push(t('dn.noSmall')); if (a.fieldParam) out.push(t('dn.noFieldParam')); if (a.topN) out.push(t('dn.topN', { n: a.topN }));
    if (b.type === 'rechenbaum' && b.slots.ref) out.push(t('dn.futureRef', { f: b.slots.ref })); // Referenz nur in Perioden ohne Ist
    return out;
  }
  function setDeneb(v, key, val) {
    const DN = window.MK_DENEB; const o = DN.opts.find(x => x.key === key); const p = Object.assign({}, v.denebProps || {});
    if (val === '' || (o && val === o.def)) delete p[key]; else p[key] = val;
    const h = DN.healProps(p); if (h) v.denebProps = h; else delete v.denebProps;
  }
  function denebBox(v, rect) {
    const f = denebFields(v, 'dnp'); if (!f) return ''; const n = Object.keys(v.denebProps || {}).length;
    return grp('dnopts', t('dn.sec'), `<p class="hint" style="margin:0 0 8px">${esc(t('dn.hint'))}</p>${f}${denebNotes(v, rect.w, rect.h).map(x => `<p class="hint" style="margin:0 0 8px">${esc(x)}</p>`).join('')}`, true, n ? t('grp.set', { n }) : '');
  }
  function renderInspector() {
    const f = sel ? findNode(sel) : null;
    if (!f) { insEl.innerHTML = `<p class="hint">${esc(t('hint.pickTile'))}</p><div class="section"><h3>${esc(t('sec.quickstart'))}</h3><ol class="list-dense hint">${[1, 2, 3, 4, 5, 6].map(i => `<li>${esc(t('quickstart.s' + i))}</li>`).join('')}</ol></div>`; return; }
    const n = f.node, v = n.visual; const rect = (lastRects.leaves.find(l => l.node.id === n.id) || {}).rect || { x: 0, y: 0, w: 0, h: 0 };
    const dims = `<div class="kv" style="margin-top:8px"><span class="k">${esc(t('canvas.dims.xy'))}</span><span>${rect.x} · ${rect.y}</span><span class="k">${esc(t('canvas.dims.wh'))}</span><span>${rect.w} × ${rect.h} px</span></div>`
      + (latticeOn() && !pageFree(page()) ? `<label class="toggle px-adv" style="margin-top:6px" title="${esc(t('px.tile.tip'))}"><input type="checkbox" data-pxtile${n.pixelFree ? '' : ' checked'}> <span>${esc(t('px.tile'))}</span></label>` : '');
    if (!v) { insEl.innerHTML = `<button class="typebtn" id="btnPickType" title="${esc(t('tip.pickType'))}"><div class="pv"></div><div><b>${esc(t('btn.pickType'))}</b><small>${esc(t('hint.pickTypeSub'))}</small></div></button><p class="hint">${esc(t('hint.dragField'))}</p>${dims}<div class="section"><button class="btn sm" data-ins="rm" title="${esc(t('tip.removeTile'))}">${esc(t('btn.removeTile'))}</button></div>`; bindInspector(n); return; }
    const def = CAT.byId[v.kind] || { label: v.kind, roles: [], engines: ['native'] };
    const an = analysisOf(v); const a = v.analysis || {};
    const es = effScen(v);
    const pv = window.MK_SKETCH ? window.MK_SKETCH(def.sketch || v.kind, 64, 36, Object.assign({ scenarios: es.scenarios, deltaBasis: es.basis || undefined, noRef: es.source === 'none', seed: 3, lang: S.lang }, ckSketchOpt(v))) : '';
    const engines = def.engines.map(e => `<button data-engine="${e}" title="${esc(t('tip.engine.' + e))}" class="${v.engine === e ? 'on ' + e : ''}">${CAT.engineLabel[e]}</button>`).join('');
    const rolesDef = CAT.rolesFor(def, v); const hasRef = rolesDef.some(r => r.key === 'ref');
    // Δ-Basis auch bei Typen mit Ziel-Rolle (KPI, Tacho) zeigen: dort folgt das Szenario der gebundenen Referenz (Review B13)
    const hasBasis = hasRef || rolesDef.some(r => r.key === 'goal');
    const mm = refMismatch(v);
    const roles = rolesDef.map(r => {
      const list = v.roles[r.key] || [];
      const chips = list.map((x, i) => { const c = chipState(x, mm && mm.roleKey === r.key && mm.idx === i ? mm : null, v); return `<span class="fchip ${x.kind === 'measure' ? 'm' : 'c'}${c.cls}" draggable="false"${c.tip ? ` title="${esc(c.tip.replace(/^ · /, ''))}"` : ''}><span class="ico">${x.kind === 'measure' ? 'Σ' : '≡'}</span><span class="nm">${esc(x.name)}</span><button class="x" data-rmrole="${r.key}" data-i="${i}" title="${esc(t('tip.remove'))}" aria-label="${esc(t('tip.removeNamed', { name: x.name }))}">×</button></span>`; }).join('');
      const kindLbl = r.kind === 'any' ? t('kind.any') : r.kind === 'measure' ? t('kind.measure') : t('kind.column');
      return `<div class="role" data-role="${r.key}"><div class="rl" title="${esc(t('tip.role.' + r.labelKey))}">${esc(r.label)}${r.req ? '<span class="req">*</span>' : ''}<span class="k">${esc(kindLbl)} · ${esc(t('canvas.maxN', { n: r.max }))}</span></div>${chips ? `<div class="chips">${chips}</div>` : ''}${list.length < r.max ? `<div class="drop">${esc(t('canvas.dropFieldRole'))} ${esc(t('canvas.orCreate'))} <button type="button" class="lnk" data-newfield="${r.key}" data-newkind="${r.kind}" title="${esc(t('canvas.createHereTip'))}">+ ${esc(t('canvas.createHere'))}</button></div>` : ''}</div>`;
    }).join('');
    const links = `<option value="">${esc(t('opt.linkNone'))}</option>` + S.pages.filter(p => p.id !== S.cur).map(p => `<option value="${esc(p.id)}" ${v.link === p.id ? 'selected' : ''}>${esc(roleOf(p) === 'nav' ? p.name : t('pgl.linkRole', { n: p.name, r: t('pgl.' + roleOf(p) + 'S') }))}</option>`).join('');
    const hasMeasure = rolesDef.some(r => ['ac', 'indicator', 'values', 'y'].includes(r.key));
    const variants = CAT.variantsFor(def) ? grp('variants', t('sec.variants'), `
      <label class="toggle" style="padding:0 0 6px" title="${esc(t('tip.an.smallMultiples'))}"><input type="checkbox" data-an="smallMultiples" ${an.smallMultiples ? 'checked' : ''}> ${esc(t('lbl.smallMultiples'))}</label>
      ${an.smallMultiples && !(v.roles.multiples || []).length ? `<p class="hint" style="margin:0 0 8px">${esc(t('lbl.smHint'))}</p>` : ''}
      <label class="toggle" style="padding:0 0 6px" title="${esc(t('tip.an.fieldParam'))}"><input type="checkbox" data-an="fieldParam"${an.fieldParam ? 'checked' : ''}> ${esc(t('lbl.fieldParam'))}</label>
      ${an.fieldParam ? `<div class="field"><label title="${esc(t('tip.an.fieldParamName'))}">${esc(t('lbl.fieldParamName'))}</label><input class="ctl" data-an="fieldParamName" title="${esc(t('tip.an.fieldParamName'))}" value="${esc(an.fieldParamName)}" placeholder="${esc(t('lbl.fieldParamPh'))}"></div><p class="hint" style="margin:0 0 8px">${esc(t('lbl.fieldParamHint'))}</p>` : ''}
    `, false, [an.smallMultiples, an.fieldParam].filter(Boolean).length ? t('grp.on', { n: [an.smallMultiples, an.fieldParam].filter(Boolean).length }) : '') : '';
    const opt = (list, cur, labels) => list.map(x => `<option value="${esc(x)}" ${String(cur) === String(x) ? 'selected' : ''}>${esc(labels ? labels[x] : x)}</option>`).join('');
    // ChartKitchen-Optionen (ab 1.47): nur bei Umsetzung mit ChartKitchen; die Vorgabe des Visuals steht als „(Vorgabe)" in der Liste
    const ckOpts = (v.engine === 'ck' || v.engine === 'custom') ? CAT.ckOptsFor(v.kind) : [];
    const ckSet = ckOpts.filter(o => ((v.ckProps || {})[o.key] || o.def) !== o.def).length;
    const ckBox = ckOpts.length ? grp('ckopts', t('ck.sec'), `
      <p class="hint" style="margin:0 0 8px">${esc(t('ck.hint'))}</p>
      <div>${ckOpts.map(o => { const labels = {}; o.values.forEach(x => { labels[x] = o.def === x ? t('ck.dflt', { v: t('ck.opt.' + o.key + '.' + x) }) : t('ck.opt.' + o.key + '.' + x); }); return `<div class="field"><label title="${esc(t('ck.tip.' + o.key))}">${esc(t('ck.lbl.' + o.key))}</label><select class="ctl" data-ckp="${o.key}" title="${esc(t('ck.tip.' + o.key))}">${opt(o.values, CAT.ckValue(v, o.key), labels)}</select></div>`; }).join('')}</div>
      ${ckOpts.some(o => o.role && !(v.roles[o.role] || []).length) ? `<p class="hint" style="margin:0 0 8px">${esc(t('ck.trendHint'))}</p>` : ''}
    `, true, ckSet ? t('grp.set', { n: ckSet }) : '') : '';
    const dnBox = denebBox(v, rect);
    const analysis = hasMeasure ? grp('analysis', t('sec.analysis'), `
      <div class="grid2">
        <div class="field"><label title="${esc(t('tip.an.polarity'))}">${esc(t('lbl.polarity'))}</label><select class="ctl" data-an="polarity" title="${esc(t('tip.an.polarity'))}">${opt(['', 'higher', 'lower'], a.polarity || '', { '': t('opt.polarity.auto', { v: t('opt.polarity.' + an.polarity) }), higher: t('opt.polarity.higher'), lower: t('opt.polarity.lower') })}</select></div>
        ${hasBasis ? `<div class="field"><label title="${esc(t('tip.an.deltaBasis'))}">${esc(t('lbl.deltaBasis'))}</label><select class="ctl" data-an="deltaBasis" title="${esc(t('tip.an.deltaBasis'))}">${opt(['', 'PL', 'PY', 'BU', 'FC'], a.deltaBasis || '', { '': t('opt.autoBase', { v: AUTO_BASIS.find(x => es.refs.includes(x)) || es.refs[0] || '–' }), PL: 'PL', PY: 'PY', BU: 'BU', FC: 'FC' })}</select></div>` : '<div></div>'}
        <div class="field"><label title="${esc(t('tip.an.unit'))}">${esc(t('lbl.unit'))}</label><input class="ctl" data-an="unit" title="${esc(t('tip.an.unit'))}" value="${esc(an.unit)}" placeholder="${esc(t('ph.anUnit'))}"></div>
        <div class="field"><label title="${esc(t('tip.an.displayUnits'))}">${esc(t('lbl.displayUnits'))}</label><select class="ctl" data-an="displayUnits" title="${esc(t('tip.an.displayUnits'))}">${opt(['auto', 'none', 'K', 'M'], an.displayUnits, { auto: t('opt.du.auto'), none: t('opt.du.none'), K: t('opt.du.K'), M: t('opt.du.M') })}</select></div>
        <div class="field"><label title="${esc(t('tip.an.decimals'))}">${esc(t('lbl.decimals'))}</label><input class="ctl" type="number" min="0" max="4" data-an="decimals" title="${esc(t('tip.an.decimals'))}" value="${an.decimals == null ? '' : esc(an.decimals)}" placeholder="${esc(t('ph.anDecimals'))}"></div>
        <div class="field"><label title="${esc(t('tip.an.deltaKind'))}">${esc(t('lbl.deltaKind'))}</label><div class="row"><label class="toggle" style="padding:0" title="${esc(t('tip.an.deltaAbs'))}"><input type="checkbox" data-ank="abs" ${an.deltaKind.includes('abs') ? 'checked' : ''}> abs</label><label class="toggle" style="padding:0" title="${esc(t('tip.an.deltaRel'))}"><input type="checkbox" data-ank="rel" ${an.deltaKind.includes('rel') ? 'checked' : ''}> %</label></div></div>
        <div class="field"><label title="${esc(t('tip.an.sort'))}">${esc(t('lbl.sort'))}</label><select class="ctl" data-an="sortBy" title="${esc(t('tip.an.sort'))}">${opt(['', 'value', 'delta', 'category'], an.sort ? an.sort.by : '', { '': t('opt.sort.none'), value: t('opt.sort.value'), delta: t('opt.sort.delta'), category: t('opt.sort.category') })}</select></div>
        <div class="field"><label title="${esc(t('tip.an.sortDir'))}">${esc(t('lbl.sortDir'))}</label><select class="ctl" data-an="sortDir" title="${esc(t('tip.an.sortDir'))}">${opt(['desc', 'asc'], an.sort ? an.sort.dir : 'desc', { desc: t('opt.sort.desc'), asc: t('opt.sort.asc') })}</select></div>
        <div class="field"><label title="${esc(t('tip.an.topN'))}">${esc(t('lbl.topN'))}</label><input class="ctl" type="number" min="1" max="100" data-an="topN" title="${esc(t('tip.an.topN'))}" value="${esc(an.topN || '')}" placeholder="${esc(t('ph.anTopN'))}"></div>
        <div class="field"><label title="${esc(t('tip.an.timeGrain'))}">${esc(t('lbl.timeGrain'))}</label><select class="ctl" data-an="timeGrain" title="${esc(t('tip.an.timeGrain'))}">${opt(['', 'day', 'week', 'month', 'quarter', 'year'], an.timeGrain || '', { '': t('opt.grain.none'), day: t('opt.grain.day'), week: t('opt.grain.week'), month: t('opt.grain.month'), quarter: t('opt.grain.quarter'), year: t('opt.grain.year') })}</select></div>
        <div class="field"><label title="${esc(t('tip.an.scaleGroup'))}">${esc(t('lbl.scaleGroup'))}</label><input class="ctl" data-an="scaleGroup" title="${esc(t('tip.an.scaleGroup'))}" value="${esc(an.scaleGroup)}" placeholder="${esc(t('ph.anScaleGroup'))}"></div>
        <div class="field"><label class="toggle" style="text-transform:none;letter-spacing:0" title="${esc(t('tip.an.cumulative'))}"><input type="checkbox" data-an="cumulative" ${an.cumulative ? 'checked' : ''}> ${esc(t('lbl.cumulative'))}</label></div>
      </div>
      <div class="field"><label title="${esc(t('tip.an.message'))}">${esc(t('lbl.message'))}</label><input class="ctl" data-an="message" title="${esc(t('tip.an.message'))}" value="${esc(an.message)}" placeholder="${esc(t('ph.anMessage'))}"></div>
    `, false, Object.keys(a).length ? t('grp.set', { n: Object.keys(a).length }) : '') : '';
    const isText = v.kind === 'text' || v.kind === 'button';
    insEl.innerHTML = `
      <button class="btn tilewin-btn" data-tilewin="1" title="${esc(t('tip.tileWindow'))}">⤢ ${esc(t('lbl.tileWindow'))}</button>
      <button class="typebtn" id="btnPickType" title="${esc(t('tip.pickType'))}"><div class="pv">${pv}</div><div><b>${esc(def.label)}</b><small>${esc(t('hint.changeType', { group: def.group || '' }))}</small></div></button>
      ${def.note ? `<p class="${def.warnNote ? 'warn' : 'hint'}" style="margin-top:8px">${esc(def.note)}</p>` : ''}
      <div class="field" style="margin-top:10px"><label title="${esc(t('tip.engineSec'))}">${esc(t('lbl.engine'))}</label><div class="engine">${engines}</div></div>
      <div class="field"><label title="${esc(t('tip.an.vizTitle'))}">${esc(t('lbl.vizTitle'))}</label><input class="ctl" data-vk="title" title="${esc(t('tip.an.vizTitle'))}" value="${esc(v.title)}" placeholder="${esc(def.label)}"></div>
      <div class="field"><label title="${esc(t('tip.an.vizSub'))}">${esc(t('lbl.vizSub'))}</label><input class="ctl" data-vk="sub" title="${esc(t('tip.an.vizSub'))}" value="${esc(v.sub)}" placeholder="${esc(t('ph.vizSub'))}"></div>
      ${isText ? `<div class="field"><label>${esc(v.kind === 'button' ? t('lbl.btnCaption') : t('lbl.tileText'))}</label><textarea class="ctl" data-vk="content" placeholder="${esc(t('ph.tileText'))}">${esc(v.content || '')}</textarea></div>` : ''}
      ${hasRef ? `<div class="field"><label title="${esc(t('tip.scenario'))}">${esc(t('lbl.scenario'))}</label><select class="ctl" data-vk="scenario" title="${esc(t('tip.scenario'))}">${SCEN_OPTIONS.map(s => { const tip = t('tip.scenOpt.' + s.toLowerCase().replace(/\W/g, '')); return `<option value="${s}" title="${esc(tip)}" ${v.scenario === s ? 'selected' : ''}>${esc(tip)}</option>`; }).join('')}</select></div>` : ''}
      ${mismatchHtml(v, mm)}
      ${variants}
      ${ckBox}
      ${dnBox}
      <div class="section"><h3 title="${esc(t('tip.rolesSec'))}">${esc(t('sec.roles'))} <span class="k" style="font-weight:400;text-transform:none;letter-spacing:0">${esc(t('sec.rolesHint'))}</span></h3>${roles || `<p class="hint">${esc(t('hint.noRoles'))}</p>`}</div>
      ${analysis}
      ${grp('workshop', t('sec.workshop'), `
        <div class="grid2">
          <div class="field"><label title="${esc(t('tip.an.priority'))}">${esc(t('lbl.priority'))}</label><select class="ctl" data-vk="priority" title="${esc(t('tip.an.priority'))}">${opt(['', 'must', 'should', 'could'], v.priority || '', { '': t('opt.pri.none'), must: t('opt.pri.must'), should: t('opt.pri.should'), could: t('opt.pri.could') })}</select></div>
          <div class="field"><label title="${esc(t('tip.an.status'))}">${esc(t('lbl.status'))}</label><select class="ctl" data-vk="status" title="${esc(t('tip.an.status'))}">${opt(['open', 'agreed', 'approved'], v.status || 'open', { open: t('opt.status.open'), agreed: t('opt.status.agreed'), approved: t('opt.status.approved') })}</select></div>
        </div>
        <div class="field"><label title="${esc(t('tip.an.notes'))}">${esc(t('lbl.notes'))}</label><textarea class="ctl" data-vk="notes" title="${esc(t('tip.an.notes'))}" placeholder="${esc(t('ph.notes'))}">${esc(v.notes)}</textarea></div>
        <label class="toggle" title="${esc(t('tip.an.openQuestion'))}"><input type="checkbox" data-vkb="openQuestion" ${v.openQuestion ? 'checked' : ''}> ${esc(t('lbl.openQuestion'))}</label>
        <div class="field"><label title="${esc(t('tip.an.link'))}">${esc(t('lbl.link'))}</label><select class="ctl" data-vk="link" title="${esc(t('tip.an.link'))}">${links}</select></div>
      `, true, v.priority ? t('opt.pri.' + v.priority) : (v.openQuestion ? '?' : ''))}
      ${dims}
      <div class="section row wrap"><button class="btn sm" data-ins="clear" title="${esc(t('tip.clearTile'))}">${esc(t('btn.clearTile'))}</button><button class="btn sm" data-ins="rm" title="${esc(t('tip.removeTile'))}">${esc(t('btn.removeTile'))}</button></div>`;
    bindInspector(n);
    const wb = $('[data-tilewin]', insEl); if (wb) wb.onclick = () => openTileDialog(n.id);
  }
  // Kachel-Fenster: Notiz, Workshop-Status und Verhalten groß in einem Dialog; schreibt direkt in den Zustand
  function openTileDialog(id) {
    const hit = findNode(id); const n = hit && hit.node; if (!n || !n.visual) return;
    const v = n.visual; const def = CAT.byId[v.kind] || { label: v.kind, roles: [] }; const an = analysisOf(v); const it = v.interaction || {};
    const opt = (list, cur, labels) => list.map(x => `<option value="${esc(x)}" ${String(cur) === String(x) ? 'selected' : ''}>${esc(labels ? labels[x] : x)}</option>`).join('');
    const links = `<option value="">${esc(t('opt.linkNone'))}</option>` + S.pages.filter(p => p.id !== S.cur).map(p => `<option value="${esc(p.id)}" ${v.link === p.id ? 'selected' : ''}>${esc(roleOf(p) === 'nav' ? p.name : t('pgl.linkRole', { n: p.name, r: t('pgl.' + roleOf(p) + 'S') }))}</option>`).join('');
    const hasCat = CAT.rolesFor(def, v).some(r => r.key === 'category'); const canVar = CAT.variantsFor(def); const isText = v.kind === 'text' || v.kind === 'button' || v.kind === 'image';
    $('#dlgTileH').textContent = v.title || def.label;
    $('#dlgTileBody').innerHTML = `<div class="tw-grid"><div class="tw-left">
      <div class="field"><label>${esc(t('lbl.vizTitle'))}</label><input class="ctl" data-tk="title" value="${esc(v.title)}" placeholder="${esc(def.label)}"></div>
      <div class="field grow"><label>${esc(t('lbl.notes'))}</label><textarea class="ctl big" data-tk="notes" placeholder="${esc(t('ph.notes'))}">${esc(v.notes || '')}</textarea></div>
      </div><div class="tw-right"><div class="box"><h3>${esc(t('sec.workshop'))}</h3>
      <div class="grid2">
        <div class="field"><label>${esc(t('lbl.priority'))}</label><select class="ctl" data-tk="priority">${opt(['', 'must', 'should', 'could'], v.priority || '', { '': t('opt.pri.none'), must: t('opt.pri.must'), should: t('opt.pri.should'), could: t('opt.pri.could') })}</select></div>
        <div class="field"><label>${esc(t('lbl.status'))}</label><select class="ctl" data-tk="status">${opt(['open', 'agreed', 'approved'], v.status || 'open', { open: t('opt.status.open'), agreed: t('opt.status.agreed'), approved: t('opt.status.approved') })}</select></div>
      </div>
      <label class="toggle"><input type="checkbox" data-tkb="openQuestion" ${v.openQuestion ? 'checked' : ''}> ${esc(t('lbl.openQuestion'))}</label></div>
      ${isText ? '' : `<div class="box"><h3>${esc(t('sec.behaviour'))}</h3>
      ${hasCat ? `<label class="toggle mk-adv"><input type="checkbox" data-ti="drillDown" ${it.drillDown ? 'checked' : ''}> ${esc(t('lbl.drillDown'))}</label>` : ''}
      <label class="toggle"><input type="checkbox" data-ti="crossFilter" ${it.crossFilter === false ? '' : 'checked'}> ${esc(t('lbl.crossFilter'))}</label>
      <div class="field"><label>${esc(t('lbl.drillThrough'))}</label><select class="ctl" data-tk="link">${links}</select></div></div>`}
      ${canVar ? `<div class="box mk-adv"><h3>${esc(t('sec.variants'))}</h3>
      <label class="toggle"><input type="checkbox" data-ta="smallMultiples" ${an.smallMultiples ? 'checked' : ''}> ${esc(t('lbl.smallMultiples'))}</label>
      <label class="toggle"><input type="checkbox" data-ta="fieldParam" ${an.fieldParam ? 'checked' : ''}> ${esc(t('lbl.fieldParam'))}</label>
      <div class="field" ${an.fieldParam ? '' : 'hidden'} data-fpname><label>${esc(t('lbl.fieldParamName'))}</label><input class="ctl" data-ta="fieldParamName" value="${esc(an.fieldParamName)}" placeholder="${esc(t('lbl.fieldParamPh'))}"></div></div>` : ''}${isText ? '' : `<div class="box"><h3>${esc(t('smp.sec'))}</h3><p class="hint" style="margin:0 0 6px">${esc(t('smp.hint'))}</p>
      <div class="field"><label>${esc(t('smp.cats'))}</label><input class="ctl" data-ts="cats" value="${esc((v.samples || {}).cats || '')}" placeholder="${esc(t('smp.catsPh'))}"></div>
      <div class="grid2"><div class="field"><label>${esc(t('smp.values'))}</label><input class="ctl" data-ts="values" value="${esc((v.samples || {}).values || '')}" placeholder="${esc(t('smp.valuesPh'))}"></div>
      <div class="field"><label>${esc(t('smp.ref'))}</label><input class="ctl" data-ts="ref" value="${esc((v.samples || {}).ref || '')}" placeholder="${esc(t('smp.refPh'))}"></div></div></div>`}<p class="hint mk-simple-hint">${esc(t(isText ? 'simple.tileHintText' : 'simple.tileHint'))}</p><div class="box mk-adv"><h3>${esc(t('sec.typo'))}</h3><div class="field"><label>${esc(t('lbl.tileFont'))}</label><select class="ctl" data-ty="scale">${[['', t('opt.tileFont.auto')], ['0.85', '85 %'], ['1', '100 %'], ['1.15', '115 %'], ['1.3', '130 %'], ['1.5', '150 %']].map(([k, l]) => `<option value="${k}" ${String(tileScale(v)) === k || (k === '' && !(v.typo && v.typo.scale)) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div></div></div></div>`;
    const body = $('#dlgTileBody');
    const setAn = (key, val) => { const a = v.analysis = v.analysis || {}; if (val === '' || val === null || val === undefined || val === false) delete a[key]; else a[key] = val; };
    $$('[data-tk]', body).forEach(x => { const f = () => { v[x.dataset.tk] = x.value; dropDefault(v, x.dataset.tk); persist(); }; x.addEventListener('input', f); x.addEventListener('change', f); });
    $$('[data-tkb]', body).forEach(x => x.addEventListener('change', () => { v[x.dataset.tkb] = x.checked; persist(); }));
    $$('[data-ti]', body).forEach(x => x.addEventListener('change', () => { const o = v.interaction = v.interaction || {}; if (x.dataset.ti === 'crossFilter') { if (x.checked) delete o.crossFilter; else o.crossFilter = false; } else { if (x.checked) o[x.dataset.ti] = true; else delete o[x.dataset.ti]; } if (!Object.keys(o).length) delete v.interaction; persist(); }));
    $$('[data-ts]', body).forEach(x => x.addEventListener('input', () => { const o = v.samples = v.samples || {}; if (x.value.trim()) o[x.dataset.ts] = x.value; else delete o[x.dataset.ts]; if (!Object.keys(o).length) delete v.samples; persist(); }));
    $$('[data-ty]', body).forEach(x => x.addEventListener('change', () => { const o = v.typo = v.typo || {}; if (x.value === '' || +x.value === 1) delete o.scale; else o.scale = +x.value; if (!Object.keys(o).length) delete v.typo; persist(); }));
    $$('[data-ta]', body).forEach(x => x.addEventListener('change', () => { if (x.type === 'checkbox') { setAn(x.dataset.ta, x.checked); if (x.dataset.ta === 'fieldParam') { const r = $('[data-fpname]', body); if (r) r.hidden = !x.checked; } } else setAn(x.dataset.ta, x.value); persist(); }));
    const dlg = $('#dlgTile'); mark();
    // Schließen über ✕, Esc oder Klick auf den Hintergrund: erst schließen, dann Zustand übernehmen und neu zeichnen.
    // Nicht am close-Ereignis hängen, das feuert nicht in jedem Browser zuverlässig (Oberfläche blieb sonst stehen).
    let done = false; const finish = () => { if (done) return; done = true; if (dlg.open) dlg.close(); if (snapChanged()) { pushUndo(snap); snap = null; } commit({ noUndo: true }); };
    dlg.onclose = finish; dlg.oncancel = e => { e.preventDefault(); finish(); };
    dlg.onclick = e => { if (e.target === dlg) finish(); };
    $('#dlgTileClose').onclick = finish;
    dlg.showModal();
  }
  function bindInspector(n) {
    const b = $('#btnPickType'); if (b) b.onclick = openCatalog;
    // Raster je Kachel: aus = Kanten dieser Kachel rasten nicht ein; wieder an = nahe Kanten rasten ein
    $$('[data-pxtile]', insEl).forEach(x => x.onchange = () => { if (x.checked) { delete n.pixelFree; settlePage(page(), window.MK_GRIDCHECK.TOL); } else n.pixelFree = true; commit({ keep: true }); toastUndo(t(x.checked ? 'px.tile.on' : 'px.tile.off', { t: tileName(n.id) || t('toast.act.emptyTile') })); });
    $$('[data-ins]', insEl).forEach(x => x.onclick = () => { if (x.dataset.ins === 'rm') removeTileUi(n.id); else { n.visual = null; commit(); } });
    $$('[data-engine]', insEl).forEach(x => x.onclick = () => { if (n.visual.engine === x.dataset.engine) return; n.visual.engine = x.dataset.engine; commit({ keep: true }); toastUndo(t('toast.act.engine', { t: tileName(n.id), e: CAT.engineLabel[x.dataset.engine] })); });
    $$('[data-vk]', insEl).forEach(x => {
      const isSel = x.tagName === 'SELECT';
      // Text: beim Tippen nur die Seite neu zeichnen, das Feld selbst bleibt stehen. Sonst ersetzte jeder Anschlag das Feld,
      // das alte meldete change und legte je Buchstabe einen Rückgängig-Schritt an. Ein Schritt entsteht jetzt beim Verlassen.
      x.addEventListener('input', () => { n.visual[x.dataset.vk] = x.value; dropDefault(n.visual, x.dataset.vk); persist(); if (!isSel) renderPageOnly(); });
      x.addEventListener('change', () => {
        n.visual[x.dataset.vk] = x.value; dropDefault(n.visual, x.dataset.vk); mark(); if (isSel) renderFocusSoon();
        // Szenario gewechselt, gebundene Referenz passt nicht mehr: nicht still weiterrechnen, sondern melden (Review B2). Getauscht wird nur auf Klick im Panel.
        if (x.dataset.vk === 'scenario') { const mm = refMismatch(n.visual); if (mm && mm.kind === 'scenario') toast(t('scen.toast', { s: n.visual.scenario, f: mm.field.name, b: mm.note })); }
      });
    });
    $$('[data-mm]', insEl).forEach(b => b.onclick = () => {
      const v = n.visual; const mm = v && refMismatch(v); if (!mm) return render();
      if (b.dataset.mm === 'swap') {
        const plan = swapPlan(v, mm); if (!plan || plan.blocked) return render(); const c = plan.cand;
        v.roles[mm.roleKey][mm.idx] = { table: c.table, name: c.name, kind: c.kind, type: c.type || '', isNew: !!c.isNew };
        if (plan.scen) v.scenario = plan.scen;
        commit(); toast(t('toast.refSwapped', { o: mm.field.name, n: c.name }) + (plan.scen ? ' · ' + t('toast.scenAdjusted', { s: plan.scen }) : ''));
      } else if (b.dataset.mm === 'scen') { v.scenario = b.dataset.s; commit(); toast(t('toast.scenAdjusted', { s: v.scenario })); }
      else if (b.dataset.mm === 'auto') { if (v.analysis) delete v.analysis.deltaBasis; commit(); toast(t('toast.basisAuto', { b: analysisOf(v).deltaBasis || '–' })); }
    });
    $$('[data-vkb]', insEl).forEach(x => x.addEventListener('change', () => { n.visual[x.dataset.vkb] = x.checked; commit({ keep: true }); }));
    // ChartKitchen-Optionen: nur bewusst gewählte Werte merken; die Vorgabe des Visuals löscht den Schlüssel (v.ckProps fällt dann weg)
    $$('[data-ckp]', insEl).forEach(x => x.addEventListener('change', () => {
      const v = n.visual; const o = CAT.ckOptsFor(v.kind).find(z => z.key === x.dataset.ckp); if (!o) return;
      const p = v.ckProps = v.ckProps || {}; if (x.value === o.def) delete p[o.key]; else p[o.key] = x.value;
      if (!Object.keys(p).length) delete v.ckProps;
      commit({ keep: true });
    }));
    $$('[data-dnp]', insEl).forEach(x => x.addEventListener('change', () => { setDeneb(n.visual, x.dataset.dnp, x.value); commit({ keep: true }); }));
    // Analyse-Block: leer = nicht entschieden (Schlüssel wird entfernt), sonst Wert speichern
    const setAn = (key, val) => { const a = n.visual.analysis = n.visual.analysis || {}; if (val === '' || val === null || val === undefined) delete a[key]; else a[key] = val; };
    $$('[data-an]', insEl).forEach(x => {
      const apply = () => {
        const k = x.dataset.an; let val = x.type === 'checkbox' ? x.checked : x.value;
        if (k === 'sortBy' || k === 'sortDir') { const by = $('[data-an="sortBy"]', insEl).value; const dir = $('[data-an="sortDir"]', insEl).value; setAn('sort', by ? { by, dir } : ''); }
        else if (k === 'topN' || k === 'decimals') setAn(k, val === '' ? '' : +val);
        else if (k === 'cumulative' || k === 'smallMultiples' || k === 'fieldParam') setAn(k, val ? true : '');
        else if (k === 'displayUnits') setAn(k, val === 'auto' ? '' : val);
        else setAn(k, val);
      };
      x.addEventListener('input', () => { apply(); persist(); if (x.tagName !== 'INPUT' || x.type === 'checkbox') renderFocusSoon(); else renderPageOnly(); });
      x.addEventListener('change', () => { apply(); mark(); if (x.tagName === 'SELECT') renderFocusSoon(); });
    });
    $$('[data-ank]', insEl).forEach(x => x.addEventListener('change', () => { const kinds = $$('[data-ank]', insEl).filter(c => c.checked).map(c => c.dataset.ank); setAn('deltaKind', kinds.length === 2 ? '' : kinds); commit({ keep: true }); }));
    $$('[data-rmrole]', insEl).forEach(x => x.onclick = () => removeField(n.id, x.dataset.rmrole, +x.dataset.i));
    $$('[data-newfield]', insEl).forEach(b => b.onclick = e => { e.stopPropagation(); openNewFieldFor(n.id, b.dataset.newfield, b.dataset.newkind); });
    $$('.role .fchip', insEl).forEach(chip => chip.addEventListener('dblclick', () => { const key = chip.closest('.role').dataset.role; const i = +chip.querySelector('[data-i]').dataset.i; const f = n.visual.roles[key][i]; if (f) openFieldMeta(f); }));
    $$('.role', insEl).forEach(r => {
      r.addEventListener('dragover', e => { if (e.dataTransfer.types.includes('application/mk-field')) { e.preventDefault(); r.classList.add('over'); } });
      r.addEventListener('dragleave', () => r.classList.remove('over'));
      r.addEventListener('drop', e => { e.preventDefault(); r.classList.remove('over'); const d = e.dataTransfer.getData('application/mk-field'); if (d) assignField(n.id, JSON.parse(d), r.dataset.role); });
    });
  }
  // Beim Tippen im Kachel-Panel: Seite, Seitenleiste und Prüfungen neu zeichnen, das Panel selbst nicht (das Feld behält Fokus und Cursor)
  function renderPageOnly() { render({ inspector: false }); }

  $$('.panel.right details.sub[id]').forEach(d => { if (d.id in panelOpen) d.open = !!panelOpen[d.id]; });
  $('.panel.right').addEventListener('toggle', e => { const d = e.target; if (d && d.matches && d.matches('details.sub')) { const key = d.dataset.grp || d.id; if (key) grpRemember(key, d.open); } }, true);
  // Tab „Live" (live.js, nur mit ?live=1 sichtbar): den Inhalt zeichnet live.js, hier nur das Umschalten wie bei den anderen Tabs
  // Reiter als ARIA-Tabs (S5): ein Tabstopp, Pfeiltasten, Pos1/Ende. Nur die Reiter der rechten Leiste, die Tab-Leiste auf der Seite heißt auch .tab
  $$(INS_TABS).forEach(tb => tb.onclick = () => { $$(INS_TABS).forEach(x => { const on = x === tb; x.classList.toggle('active', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1; }); ['el', 'page', 'report', 'chrome', 'design', 'live'].forEach(k => { const el = $('#ins' + k[0].toUpperCase() + k.slice(1)); if (el) el.hidden = tb.dataset.tab !== k; }); try { window.dispatchEvent(new CustomEvent('mk:tab', { detail: tb.dataset.tab })); } catch (e) { /* kein Listener */ } });
  $('.panel.right .tabs').addEventListener('keydown', e => {
    const tabs = $$(INS_TABS).filter(x => getComputedStyle(x).display !== 'none'); const i = tabs.indexOf(document.activeElement); if (i < 0) return;
    const k = e.key, n = (k === 'ArrowRight' || k === 'ArrowDown') ? (i + 1) % tabs.length : (k === 'ArrowLeft' || k === 'ArrowUp') ? (i - 1 + tabs.length) % tabs.length : k === 'Home' ? 0 : k === 'End' ? tabs.length - 1 : -1;
    if (n < 0) return; e.preventDefault(); e.stopPropagation(); tabs[n].click(); tabs[n].focus();
  });

  // ------------------------------------------------------------------ Inspector · Seite / Rahmen / Design
  const bind = (id, set, ev) => {
    const el = $('#' + id); if (!el) return; const val = () => el.type === 'checkbox' ? el.checked : el.value;
    if (ev === 'input') { el.addEventListener('input', () => { set(val()); commit({ noUndo: true }); }); el.addEventListener('change', () => { set(val()); mark(); }); }
    // Text- und Zahlenfelder melden change beim Verlassen, oft mitten im Klick auf eine Kachel: erst nach dem Klick zeichnen (B12)
    else el.addEventListener('change', () => { set(val()); commit(el.tagName === 'INPUT' && el.type !== 'checkbox' ? { soon: true } : undefined); });
    return el;
  };
  // Barrierefreiheit: Prüfung über alle Seiten, Ergebnis im Design-Reiter (Modul a11y.js)
  function a11yFindings() { if (!window.MK_A11Y) return []; const byPage = {}; S.pages.forEach(p => { byPage[p.id] = computeAll(p); }); return window.MK_A11Y.check(S, byPage, { lang: S.lang, catalog: CAT }); }
  let a11yGuideLang = null;
  function renderA11y() {
    const panel = $('#a11yPanel'); if (!panel || !window.MK_A11Y) return;
    const f = a11yFindings(); panel.innerHTML = window.MK_A11Y.renderList(f, S.lang);
    const sum = $('#dsA11y > summary'); if (sum) sum.textContent = t('sec.a11y') + ' · ' + window.MK_A11Y.summary(f, S.lang);
    if (a11yGuideLang !== S.lang) { $('#a11yGuide').innerHTML = window.MK_A11Y.renderGuide(S.lang); a11yGuideLang = S.lang; }
  }
  // Kleine Vorschau einer Oberfläche (Design-Reiter und Start-Assistent): Kopfband, Filterbereich, Kacheln, Fußleiste
  function surfaceArt(sf, o) {
    o = o || {}; const W = o.w || 120, H = o.h || 70, f = o.filter || 'right', r = Math.min(4, (sf.tile.radius || 0) / 3);
    const R = (x, y, w, h, fill, extra) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${esc(fill)}"${extra || ''}/>`;
    let g = R(0, 0, W, H, sf.page); const hh = 11, fh = o.footer === false ? 0 : 6; let cx = 4, cy = hh + 4, cw = W - 8, ch = H - hh - 8 - fh;
    if (o.nav) { g += R(0, hh, 12, H - hh, sf.nav.bg) + R(3, hh + 4, 6, 4, 'none', ` rx="1" stroke="${esc(sf.nav.ink)}" stroke-opacity=".6" stroke-width=".8"`); cx += 12; cw -= 12; }
    if (f === 'right' || f === 'left') { const fw = 26, fx = f === 'right' ? W - fw : (o.nav ? 12 : 0); g += R(fx, hh, fw, H - hh - fh, sf.filter.bg) + R(f === 'right' ? fx : fx + fw - 0.6, hh, 0.6, H - hh - fh, sf.filter.line) + R(fx + 3, hh + 3, 12, 1.6, sf.filter.ink);
      [0, 1, 2].forEach(i => { g += R(fx + 3, hh + 7 + i * 7, fw - 6, 5, sf.filter.slicerBg, ` rx="1" stroke="${esc(sf.filter.slicerLine)}" stroke-width=".5"`); }); if (f === 'right') cw -= fw; else { cx += fw; cw -= fw; } }
    else if (f === 'top') { g += R(cx - 4 + (o.nav ? 0 : 0), hh, W - (o.nav ? 12 : 0), 9, sf.filter.bg) + R(o.nav ? 12 : 0, hh + 8.4, W, 0.6, sf.filter.line); [0, 1, 2].forEach(i => { g += R(cx + 2 + i * 20, hh + 2, 17, 5, sf.filter.slicerBg, ` rx="1" stroke="${esc(sf.filter.slicerLine)}" stroke-width=".5"`); }); cy += 9; ch -= 9; }
    g += R(0, 0, W, hh, sf.header.bg) + R(4, 4, 26, 3, sf.header.ink) + R(W - 30, 4, 10, 3.4, sf.header.actBg, ' rx="1"') + R(W - 17, 4, 10, 3.4, 'none', ` rx="1" stroke="${esc(sf.header.ink)}" stroke-opacity=".45" stroke-width=".6"`);
    if (sf.header.rule === 'line') g += R(0, hh - 0.6, W, 0.6, sf.line); else if (sf.header.rule === 'shadow') g += R(0, hh, W, 1.6, '#0F1E2E', ' opacity=".08"') + R(0, hh + 1.6, W, 1.2, '#0F1E2E', ' opacity=".04"');
    if (fh) g += R(0, H - fh, W, fh, sf.footer.bg) + R(0, H - fh, W, 0.6, sf.footer.line) + R(4, H - fh / 2 - 0.8, 22, 1.6, sf.footer.ink, ' opacity=".8"');
    const gap = 3, tw = (cw - gap) / 2, th = (ch - gap) / 2;
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j]) => { const x = cx + i * (tw + gap), y = cy + j * (th + gap); const sh = sf.tile.style === 'shadow' ? R(x + 0.4, y + 1, tw, th, '#0F1E2E', ` rx="${r}" opacity=".09"`) : '';
      g += sh + R(x, y, tw, th, sf.tile.bg, ` rx="${r}"` + (sf.tile.style === 'border' ? ` stroke="${esc(sf.tile.line)}" stroke-width=".7"` : '')) + R(x + 3, y + 3, tw * 0.45, 1.8, sf.tile.ink, ' opacity=".85"') + R(x + 3, y + th - 6, tw - 6, 3, (S && S.design && S.design.accent) || '#C25A2D', ' opacity=".35"'); });
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${g}</svg>`;
  }
  function syncLook() {
    const box = $('#dsLookCards'); if (!box) return; const d = S.design; const cur = d.surface === 'custom' ? 'custom' : surfaceId(d);
    const fl = S.chrome.filter.on ? (S.chrome.filter.side === 'burger' ? 'none' : S.chrome.filter.side) : 'none';
    box.innerHTML = SURFACE_IDS.concat(['custom']).map(id => { const dd = id === 'custom' ? d : (() => { const x = JSON.parse(JSON.stringify(d)); applySurface(x, id); return x; })();
      return `<button type="button" class="lk-card" role="radio" data-look="${id}" aria-checked="${cur === id}" tabindex="${cur === id ? 0 : -1}" title="${esc(t('look.d.' + id))}">${surfaceArt(surfaceOf(dd), { filter: fl, nav: !!S.chrome.nav.on })}<b>${esc(t('look.s.' + id))}</b><small>${esc(t('look.d.' + id))}</small></button>`; }).join('');
    const cu = $('#dsLookCustom'); cu.hidden = cur !== 'custom';
    const sf = surfaceOf(d); const val = { lkPage: sf.page, lkTile: sf.tile.bg, lkHeader: sf.header.bg, lkHeaderInk: sf.header.ink, lkFilter: sf.filter.bg, lkFilterInk: sf.filter.ink, lkNav: sf.nav.bg, lkNavInk: sf.nav.ink, lkFooter: sf.footer.bg, lkFooterInk: sf.footer.ink, lkLine: sf.line };
    Object.keys(val).forEach(id => { const el = $('#' + id); if (el && document.activeElement !== el) el.value = String(val[id]).toLowerCase(); });
    $('#lkRule').value = sf.header.rule;
    const loc = I18N.lang === 'en' ? 'en' : 'de';
    $('#dsLookCheck').innerHTML = `<p>${esc(t('look.check'))}</p>` + surfaceContrast(d).map(x => `<span class="${x.ok ? '' : 'bad'}" title="${esc(x.ink + ' / ' + x.bg)}">${esc(t('look.z.' + x.zone))} ${x.ratio.toLocaleString(loc)}:1 ${x.ok ? '✓' : '⚠'}</span>`).join('');
  }
  function syncTypo() {
    const el = $('#tyMode'); if (!el) return; const m = typoMode(); el.value = m; $('#tyAutoHint').hidden = m !== 'auto';
    const ty = typo(), k = ui(); const ls = computeAll().leaves.filter(l => l.node.visual).map(l => tileScale(l.node.visual)); const lo = ls.length ? Math.min.apply(null, ls) : 1, hi = ls.length ? Math.max.apply(null, ls) : 1;
    const r1 = x => (Math.round(x * 10) / 10).toLocaleString(I18N.lang === 'en' ? 'en' : 'de'); const fr = lo === hi ? r1(lo) : r1(lo) + '–' + r1(hi);
    $('#tyNow').textContent = t('typo.now', { t: r1(ty.title * ty.scale * k), s: r1(ty.sub * ty.scale * k), c: r1(ty.chart * ty.scale * k), f: fr });
    ['tyScale', 'tyTitle', 'tySub', 'tyChart'].forEach(id => { const x = $('#' + id); if (x) x.classList.toggle('muted', m === 'auto'); });
  }
  function syncPageInputs() {
    renderA11y();
    const c = S.chrome, d = S.design, p = page();
    $('#projName').value = S.name; $('#rpName').value = S.name; $('#pageName').value = p.name; $('#pageNotes').value = p.notes || ''; { const r = $('#pagePxRow'); if (r) { r.hidden = !latticeOn(); $('#pagePx').checked = !pageFree(p); } } $('#pageQuestion').value = p.question || ''; renderPageList();
    const rp = S.report; $('#rpAudience').value = rp.audience; $('#rpPurpose').value = rp.purpose; $('#rpDecision').value = rp.decision; $('#rpVersion').value = rp.version; $('#rpDataDate').value = rp.dataDate; $('#rpParticipants').value = rp.participants; $('#rpLang').value = S.lang || 'de';
    $('#canvasPreset').value = S.canvas.preset; $('#customSize').hidden = S.canvas.preset !== 'custom'; $('#canvasW').value = S.canvas.w; $('#canvasH').value = S.canvas.h;
    $('#uiScaleInfo').textContent = t('hint.uiScaleInfo', { k: ui().toFixed(2) });
    $('#spMargin').value = S.spacing.margin; $('#spGutter').value = S.spacing.gutter; $('#spPad').value = S.spacing.pad; $('#defScenario').value = S.defScenario;
    { const lat = lattice(); $('#spPixel').value = lat ? String(lat.n) : 'off'; $('#spMargin').value = lat ? (S.pixel.margin == null ? 18 : S.pixel.margin) : S.spacing.margin; $('#spMargin').title = lat ? t('px.marginTip') : ''; $('#spExact').textContent = t(lat ? 'px.exact.btn' : 'px.exact.btnOn'); $('#spExact').title = t('px.exact.tip'); const inf = $('#spPixelInfo'); inf.hidden = !lat; if (lat) inf.textContent = t('hint.pixelInfo', { l: lat.margins.l, r: lat.margins.r, t: lat.margins.t, b: lat.margins.b, g: lat.g, px: lat.pitch.x / lat.n, col: lat.pitch.x / lat.n - lat.g, py: lat.pitch.y / lat.n }); }
    $('#hdOn').checked = c.header.on; $('#hdH').value = c.header.h; $('#hdLogoPos').value = c.header.logoPos || 'left'; $('#hdTitle').value = c.header.title; $('#hdSub').value = c.header.sub; $('#hdNavPos').value = navPosOf(c); $('#hdNavAuto').checked = !!c.header.navAuto; $('#hdNav').value = (c.header.nav || []).join(', '); $('#hdNav').disabled = !!c.header.navAuto;
    $('#nvOn').checked = c.nav.on; $('#nvW').value = c.nav.w;
    $('#ftOn').checked = c.filter.on; $('#ftSide').value = c.filter.side; const fh0 = c.filter.heading || {}; $('#ftHeadShow').value = fh0.show || 'auto'; $('#ftHeadText').value = fh0.text || ''; $('#ftText').value = c.filter.text || ''; const ty0 = typo(); $('#tyScale').value = String(ty0.scale); $('#tyTitle').value = ty0.title; $('#tySub').value = ty0.sub; $('#tyChart').value = ty0.chart; $('#ftW').value = c.filter.side === 'top' ? (c.filter.topH || 56) : c.filter.w; $('#ftWHint').textContent = c.filter.side === 'top' ? t('hint.height') : t('hint.width'); $('#ftW').disabled = c.filter.side === 'burger';
    $('#ftCollapsible').checked = c.filter.collapsible; $('#ftCollapsibleRow').style.display = (c.filter.side === 'left' || c.filter.side === 'right') ? '' : 'none';
    $('#ftFieldList').innerHTML = (c.filter.fields || []).map((f, i) => { const cs = chipState(f, null); return `<div class="row" style="margin-bottom:4px"><span class="fchip ${f.kind === 'measure' ? 'm' : 'c'}${cs.cls}" draggable="false" style="margin:0;flex:1;min-width:0"${cs.tip ? ` title="${esc(f.name + cs.tip)}"` : ''}><span class="ico">${f.kind === 'measure' ? 'Σ' : '≡'}</span><span class="nm">${esc(f.name)}</span><button class="x" data-rmfilter2="${i}" title="${esc(t('tip.slicerRemove'))}" aria-label="${esc(t('tip.removeNamed', { name: f.name }))}">×</button></span><select class="ctl" data-fttype="${i}" title="${esc(t('lbl.slicerType'))}" style="width:96px;padding:3px 4px;font-size:11px">${['dropdown', 'list', 'tile', 'button', 'between', 'date', 'relative', 'search'].map(k => `<option value="${k}" ${(f.type || 'dropdown') === k ? 'selected' : ''}>${esc(t('opt.slicer.' + k))}</option>`).join('')}</select><input class="ctl" data-ftdef="${i}" value="${esc(f.default || '')}" placeholder="${esc(t('ph.slicerDefault'))}" style="width:90px;padding:3px 6px;font-size:11.5px"></div>`; }).join('') || `<span class="hint">${esc(t('hint.noSlicers'))}</span>`;
    $('#ffOn').checked = c.footer.on; $('#ffH').value = c.footer.h; $('#ffText').value = c.footer.text;
    $('#dsRadius').value = String(d.radius); $('#dsTile').value = d.tile; $('#dsPageBg').value = d.pageBg; $('#dsHeader').value = d.header; $('#dsAccent').value = d.accent; $('#dsAccentTxt').textContent = d.accent;
    $('#dsPalette').value = d.palette || 'teal'; $('#dsNative').value = d.nativePalette || 'neutral'; $('#dsPageBgRow').hidden = d.pageBg !== 'custom'; $('#dsPageBgHex').value = d.pageBgHex || '#F4F4F1'; $('#dsPageBgHexTxt').textContent = d.pageBgHex || '#F4F4F1';
    $('#dsTileBg').value = d.tileBg || '#FFFFFF'; $('#dsTileBgTxt').textContent = d.tileBg || '#FFFFFF'; $('#dsInk').value = d.ink || '#0F1E2E'; $('#dsInkTxt').textContent = d.ink || '#0F1E2E';
    // Kontrast direkt am Farbwähler zeigen (B5), nicht nur im eingeklappten Kontrast-Check weiter unten
    // Die Zahl ist der Kontrast der gewählten Farbe. Zeichnet das Tool stattdessen hell (tileInk), sagt der Zusatz das; der Export übernimmt dann die helle Schrift (R14).
    { const ti = tileInk(d); const warn = $('#dsInkWarn'); const low = ti.ratio < 4.5; warn.hidden = !low;
      if (low) warn.textContent = t('hint.inkContrast', { r: (Math.round(ti.ratio * 10) / 10).toLocaleString(I18N.lang === 'en' ? 'en' : 'de') }) + (ti.chosen ? '' : ' ' + t('hint.inkAuto')); }
    syncLook(); syncTypo();
    $('#dsHeaderRow').hidden = d.header !== 'custom'; $('#dsHeaderBg').value = d.headerBg || '#0F1E2E'; $('#dsHeaderBgTxt').textContent = d.headerBg || '#0F1E2E'; $('#dsHeaderInk').value = d.headerInk || '#FFFFFF'; $('#dsHeaderInkTxt').textContent = d.headerInk || '#FFFFFF';
    const dsel = $('#demoModelSel'); if (!dsel.options.length || dsel.dataset.lang !== S.lang) { dsel.innerHTML = CAT.demoModels.map(m => `<option value="${m.id}">${esc(m.label)}</option>`).join(''); dsel.dataset.lang = S.lang; dsel.value = S.demoId || 'controlling'; }
  }
  // Eigene Eingabe löscht den Standardtext-Merker (B27): der Text folgt dann keinem Sprachwechsel mehr
  bind('projName', v => { S.name = v; dropDefault(S, 'name'); }, 'input'); bind('rpName', v => { S.name = v; dropDefault(S, 'name'); }, 'input');
  bind('pageName', v => { page().name = v; dropDefault(page(), 'name'); }, 'input');
  $('#pageName').addEventListener('change', () => warnNameTaken(page()));
  bind('pagePx', v => { const p = page(); if (v) { delete p.pixelFree; settlePage(p, window.MK_GRIDCHECK.TOL); } else p.pixelFree = true; setTimeout(() => toastUndo(t(v ? 'px.page.on' : 'px.page.off')), 0); });
  bind('pageNotes', v => page().notes = v, 'input'); bind('pageQuestion', v => page().question = v, 'input');
  bind('rpAudience', v => S.report.audience = v, 'input'); bind('rpPurpose', v => S.report.purpose = v, 'input'); bind('rpDecision', v => S.report.decision = v, 'input');
  bind('rpVersion', v => S.report.version = v, 'input'); bind('rpDataDate', v => S.report.dataDate = v, 'input'); bind('rpParticipants', v => S.report.participants = v, 'input');
  // Sprache: Auswahlfeld im Reiter „Bericht" und der kleine Umschalter oben führen auf denselben Weg
  // Unveränderte Standardinhalte ziehen mit um (relabelDefaults); der Wechsel selbst ist kein Rückgängig-Schritt.
  function setLang(lang) {
    const to = lang === 'en' ? 'en' : 'de';
    const n = relabelDefaults(to);
    S.lang = I18N.set(to);
    I18N.apply(document);
    persist(true); render(); snap = snapNow();
    toast(n ? t('toast.langSwitchedN', { n }) : t('toast.langSwitched'));
  }
  $('#rpLang').addEventListener('change', e => setLang(e.target.value));
  $('#btnLang').onclick = () => setLang(I18N.lang === 'de' ? 'en' : 'de');
  $('#ftFieldList').addEventListener('input', e => { const inp = e.target.closest('[data-ftdef]'); if (inp) { S.chrome.filter.fields[+inp.dataset.ftdef].default = inp.value; persist(); } });
  $('#ftFieldList').addEventListener('change', e => { if (e.target.closest('[data-ftdef]')) mark(); const ts = e.target.closest('[data-fttype]'); if (ts) { S.chrome.filter.fields[+ts.dataset.fttype].type = ts.value; commit(); } });
  $('#btnPageDup').onclick = dupPage; $('#btnPageDel').onclick = delPage;
  bind('canvasPreset', v => { S.canvas.preset = v; if (v !== 'custom') { const m = /^(\d+)x(\d+)(?:@(\d+))?$/.exec(v); if (m) { S.canvas.w = +m[1]; S.canvas.h = +m[2]; if (m[3]) S.canvas.base = +m[3]; else delete S.canvas.base; } fitZoom(); } });
  // Canvas in ganzen Pixeln (Konzept Stufe 0): 1280,5 ließe sonst jede Rasterlinie auf halbe Pixel fallen
  bind('canvasW', v => { S.canvas.w = clamp(Math.round(+v) || 1280, 320, 4000); fitZoom(); }); bind('canvasH', v => { S.canvas.h = clamp(Math.round(+v) || 720, 200, 4000); fitZoom(); });
  // Einschalten = „Pixelgenau machen" für alle Seiten (ein Rückgängig-Schritt), sonst deuteten die Gewichte um (bis zu 6 px Versatz)
  // Aus und wieder an ist umkehrbar (M7, Fahrplan 1.0): Aus merkt je Seite den Rasterstand und den Stand danach (pxBack, nicht
  // gespeichert). Wieder an holt jede Seite zurück, die seitdem niemand angefasst hat; nur bearbeitete Seiten werden aus den
  // sichtbaren Pixeln neu umgestellt. Aus meldet, wie weit Kacheln in der freien Verteilung wandern.
  let pxBack = null;
  const rectsById = () => { const m = {}; S.pages.forEach(p => computeAll(p).leaves.forEach(l => { m[l.node.id] = l.rect; })); return m; };
  function rectMoves(a, b) {
    let n = 0, d = 0;
    Object.keys(a).forEach(id => { const x = a[id], y = b[id]; if (!y) return; const m = Math.max(Math.abs(x.x - y.x), Math.abs(x.y - y.y), Math.abs(x.x + x.w - y.x - y.w), Math.abs(x.y + x.h - y.y - y.h)); if (m) n++; d = Math.max(d, m); });
    return { n, d };
  }
  function pixelOff() {
    const before = rectsById(), key = latKeyNow(), lat = new Map(S.pages.map(p => [p.id, JSON.stringify(p.layout)]));
    const old = Object.assign({}, S.pixel); delete S.pixel; pxGridShow = false; computeAll();
    pxBack = { pixel: old, key, pages: new Map(S.pages.map(p => [p.id, { lat: lat.get(p.id), off: JSON.stringify(p.layout) }])) };
    const mv = rectMoves(before, rectsById());
    setTimeout(() => toastUndo(mv.n ? t('px.off.moved', { m: mv.n, d: mv.d }) : t('px.off.none')), 0);
  }
  function pixelOn(n) {
    const back = pxBack; pxBack = null;
    const keep = back ? S.pages.filter(p => { const e = back.pages.get(p.id); return e && e.off === JSON.stringify(p.layout); }) : [];
    const rest = S.pages.filter(p => keep.indexOf(p) < 0);
    const px = Object.assign({}, back ? back.pixel : {}, { mode: 'lattice', n });
    const r = rest.length ? toLatticePages(true, rest, px) : null;
    if (!r) S.pixel = px;
    keep.forEach(p => { p.layout = JSON.parse(back.pages.get(p.id).lat); if (latKeyNow() !== back.key) settlePage(p, 0); });
    computeAll();
    const msg = !keep.length ? (r ? pxExactMsg(r) : '') : !rest.length ? t('px.on.restored') : pxExactMsg(r) + ' ' + t('px.on.partly', { r: keep.length });
    if (msg) setTimeout(() => toastUndo(msg), 0);
  }
  bind('spPixel', v => {
    if (v === 'off') { if (latticeOn()) pixelOff(); return; }
    if (latticeOn()) { S.pixel = Object.assign({}, S.pixel, { mode: 'lattice', n: +v }); return; }
    pixelOn(+v);
  });
  // Rastermodus (v0.12.1): der Rand ist der Basisrand des Rasters (S.pixel.margin, Vorgabe 18 bei 1280 px), bis 0.11.0 gesperrt
  bind('spMargin', v => { if (latticeOn()) S.pixel = Object.assign({}, S.pixel, { margin: clamp(+v, 0, 64) }); else S.spacing.margin = clamp(+v, 0, 64); }, 'input'); bind('spGutter', v => S.spacing.gutter = clamp(+v, 0, 48), 'input'); bind('spPad', v => S.spacing.pad = clamp(+v, 0, 32), 'input');
  bind('defScenario', v => S.defScenario = v);
  bind('hdOn', v => S.chrome.header.on = v); bind('hdH', v => S.chrome.header.h = clamp(+v, 32, 120), 'input'); bind('hdLogoPos', v => S.chrome.header.logoPos = v);
  bind('ftHeadShow', v => { S.chrome.filter.heading = Object.assign({}, S.chrome.filter.heading, { show: v }); }); bind('ftHeadText', v => { S.chrome.filter.heading = Object.assign({}, S.chrome.filter.heading, { text: v }); }, 'input'); bind('ftText', v => S.chrome.filter.text = v, 'input');
  // Ein Wert von Hand schaltet die Automatik ab; die übrigen Größen bleiben auf dem, was die Automatik gerade zeigt
  const typoManual = patch => { const cur = typo(); S.design.typo = Object.assign({ scale: cur.scale, title: cur.title, sub: cur.sub, chart: cur.chart }, typoMode() === 'manual' ? S.design.typo : {}, patch, { mode: 'manual' }); };
  bind('tyScale', v => typoManual({ scale: +v || 1 })); bind('tyTitle', v => typoManual({ title: +v || 12 })); bind('tySub', v => typoManual({ sub: +v || 9.5 })); bind('tyChart', v => typoManual({ chart: +v || 9 }));
  bind('tyMode', v => { if (v === 'manual') typoManual({}); else S.design.typo = { mode: 'auto' }; });
  // Oberfläche: Karten wählen den Stil, „Eigene" zeigt die Farbfelder; jedes Farbfeld setzt den Stil auf „Eigene"
  { const cards = $('#dsLookCards'); if (cards) cards.addEventListener('click', e => { const b = e.target.closest('[data-look]'); if (!b) return; const id = b.dataset.look;
      if (id === 'custom') { S.design.surface = 'custom'; if (!S.design.zones) S.design.zones = Object.assign({}, SURFACES.kitchen().zones); commit(); return; }
      applySurface(S.design, id); commit(); toastUndo(t('look.applied', { s: t('look.s.' + id) })); });
    if (cards) cards.addEventListener('keydown', e => { const d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0; if (!d) return; e.preventDefault(); const bs = $$('[data-look]', cards); const i = bs.indexOf(document.activeElement); const nx = bs[(i + d + bs.length) % bs.length]; if (nx) { nx.click(); setTimeout(() => { const again = $(`[data-look="${nx.dataset.look}"]`, cards); if (again) again.focus(); }, 0); } }); }
  const LOOK_FIELDS = { lkPage: 'pageBg', lkTile: 'tileBg', lkHeader: 'headerBg', lkHeaderInk: 'headerInk', lkFilter: 'filterBg', lkFilterInk: 'filterInk', lkNav: 'navBg', lkNavInk: 'navInk', lkFooter: 'footerBg', lkFooterInk: 'footerInk', lkLine: 'line' };
  Object.keys(LOOK_FIELDS).forEach(id => bind(id, v => { const key = LOOK_FIELDS[id], sf = surfaceOf(S.design);
    const o = {}; o[key] = v; if (/Bg$/.test(key) && key !== 'pageBg' && key !== 'tileBg') { const ik = key.replace(/Bg$/, 'Ink'); o[ik] = undefined; } else if (/Ink$/.test(key)) { o[key.replace(/Ink$/, 'Bg')] = ({ headerInk: sf.header.bg, filterInk: sf.filter.bg, navInk: sf.nav.bg, footerInk: sf.footer.bg })[key]; }
    applySurface(S.design, 'custom', o); }, 'input'));
  bind('lkRule', v => applySurface(S.design, 'custom', { headerRule: v }));
  bind('hdTitle', v => { S.chrome.header.title = v; dropDefault(S.chrome.header, 'title'); }, 'input'); bind('hdSub', v => { S.chrome.header.sub = v; dropDefault(S.chrome.header, 'sub'); }, 'input'); bind('hdNavPos', v => { S.chrome.navPos = v; S.chrome.header.navOn = v === 'header'; }); bind('hdNavAuto', v => S.chrome.header.navAuto = v);
  bind('hdNav', v => S.chrome.header.nav = v.split(',').map(s => s.trim()).filter(Boolean), 'input');
  bind('nvOn', v => S.chrome.nav.on = v); bind('nvW', v => S.chrome.nav.w = clamp(+v, 40, 120), 'input');
  bind('ftOn', v => S.chrome.filter.on = v); bind('ftSide', v => S.chrome.filter.side = v); bind('ftCollapsible', v => S.chrome.filter.collapsible = v);
  bind('ftW', v => { if (S.chrome.filter.side === 'top') S.chrome.filter.topH = clamp(+v, 40, 160); else S.chrome.filter.w = clamp(+v, 120, 360); }, 'input');
  $('#ftFieldList').addEventListener('click', e => { const b = e.target.closest('[data-rmfilter2]'); if (b) { S.chrome.filter.fields.splice(+b.dataset.rmfilter2, 1); commit(); } });
  // ---------------------------------------------------------------- Kennzahlen-Steckbrief (fieldMeta je Tabelle.Feld)
  let fmRef = null;
  function fieldInfo(ref) { const i = ref.indexOf('.'); const t = S.model.tables.find(x => x.name === ref.slice(0, i)); if (!t) return null; return t.measures.find(x => x.name === ref.slice(i + 1)) || t.columns.find(x => x.name === ref.slice(i + 1)) || null; }
  const FORMAT_WISH = { int: '#,0', dec1: '#,0.0', dec2: '#,0.00', k: '#,0.0, "Tsd."', m: '#,0.0,, "Mio."', pct0: '0 %', pct1: '0.0 %', eur: '#,0 "€"', teur: '#,0, "T€"' };
  function fmtOf(info) { return info && window.MK_FMTINFO ? window.MK_FMTINFO.describe(info.format, S.lang, { dynamic: !!info.formatDynamic }) : null; }
  function openFieldMeta(f) {
    fmRef = f.table + '.' + f.name; const m = S.fieldMeta[fmRef] || {}; const info = fieldInfo(fmRef); const nf = S.newFields.find(x => x.table === f.table && x.name === f.name);
    // Status live bestimmen (Review B3): ein Feld, das es im geladenen Modell nicht mehr gibt, meldet das hier statt still leer zu bleiben
    const st = fieldStatus(f);
    $('#fmRef').textContent = fmRef + (st === 'new' ? t('model.isNew') : st === 'missing' ? t('model.isMissing') : '');
    $('#fmModel').innerHTML = info ? `<span class="k">${esc(t('model.type'))}</span><span>${esc(info.kind === 'measure' ? t('kind.measure') : t('model.colOf', { t: info.type || '' }))}</span><span class="k">${esc(t('model.format'))}</span><span>${fmtOf(info) ? `${esc(fmtOf(info).label)}${fmtOf(info).sample ? ` <span class="fm-sample">${esc(t('dax.sample'))} ${esc(fmtOf(info).sample)}</span>` : ''}${info.format ? `<br><span class="mono fm-raw">${esc(info.format)}</span>` : ''}` : '–'}</span>${info.folder ? `<span class="k">${esc(t('dax.folder'))}</span><span>${esc(info.folder)}</span>` : ''}<span class="k">${esc(t('model.description'))}</span><span>${esc(info.desc || t('model.noDesc'))}</span>` : (nf ? `<span class="k">${esc(t('model.description'))}</span><span>${esc(nf.desc || '–')}</span>` : (st === 'missing' ? `<span class="k">${esc(t('model.status'))}</span><span class="fm-missing">${esc(t('model.missingInfo'))}</span>` : ''));
    $('#fmAlias').value = m.alias || ''; $('#fmConfirmed').checked = !!m.confirmed; $('#fmRename').checked = !!m.rename; $('#fmOwner').value = m.owner || (nf ? nf.owner || '' : ''); $('#fmSource').value = m.source || (nf ? nf.source || '' : ''); $('#fmTarget').value = m.target || (nf ? nf.target || '' : ''); $('#fmUnit').value = m.unit || (nf ? nf.unit || '' : ''); $('#fmNote').value = m.note || '';
    // DAX und dynamischer Formatausdruck aus dem TMDL-Import (v0.5.3)
    const dax = info && info.expr; $('#fmDax').hidden = !dax; $('#fmDaxCode').textContent = dax || '';
    const fx = info && info.formatExpr; $('#fmFmtExpr').hidden = !fx; $('#fmFmtExprCode').textContent = fx || '';
    $('#fmNoDax').hidden = !!dax || !info || info.kind !== 'measure';
    // Warum keine Formel? Altes Import-Format (vor 0.5.3), Demo-Modell oder im TMDL wirklich keine Formel
    $('#fmNoDax').textContent = !S.model.loadedAt ? t('dax.noneDemo') : (!S.model.parser ? t('dax.noneStale') : t('dax.noneTmdl'));
    $('#fmDaxNote').value = m.daxNote || ''; $('#fmFormatWish').value = m.formatWish || '';
    $('#dlgFieldMeta').showModal();
  }
  $('#fmOk').onclick = () => {
    if (!fmRef) return;
    const m = { alias: $('#fmAlias').value.trim(), confirmed: $('#fmConfirmed').checked, rename: $('#fmRename').checked, owner: $('#fmOwner').value.trim(), source: $('#fmSource').value.trim(), target: $('#fmTarget').value.trim(), unit: $('#fmUnit').value.trim(), note: $('#fmNote').value.trim(), daxNote: $('#fmDaxNote').value.trim(), formatWish: $('#fmFormatWish').value };
    if (Object.values(m).some(v => v === true || (typeof v === 'string' && v))) S.fieldMeta[fmRef] = m; else delete S.fieldMeta[fmRef];
    $('#dlgFieldMeta').close(); commit(); toast(t('toast.metaSaved'));
  };
  $('#ftFieldList').addEventListener('dragover', e => { if (e.dataTransfer.types.includes('application/mk-field')) e.preventDefault(); });
  $('#ftFieldList').addEventListener('drop', e => { e.preventDefault(); const d = e.dataTransfer.getData('application/mk-field'); if (d) addFilterField(JSON.parse(d)); });
  bind('ffOn', v => S.chrome.footer.on = v); bind('ffH', v => S.chrome.footer.h = clamp(+v, 16, 48), 'input'); bind('ffText', v => { S.chrome.footer.text = v; dropDefault(S.chrome.footer, 'text'); }, 'input');
  bind('dsRadius', v => S.design.radius = +v); bind('dsTile', v => S.design.tile = v); bind('dsPageBg', v => S.design.pageBg = v); bind('dsHeader', v => S.design.header = v);
  bind('dsAccent', v => S.design.accent = v, 'input'); bind('dsPalette', v => S.design.palette = v); bind('dsNative', v => S.design.nativePalette = v);
  bind('dsPageBgHex', v => S.design.pageBgHex = v, 'input'); bind('dsTileBg', v => S.design.tileBg = v, 'input'); bind('dsInk', v => S.design.ink = v, 'input'); bind('dsHeaderBg', v => S.design.headerBg = v, 'input'); bind('dsHeaderInk', v => S.design.headerInk = v, 'input');
  // Inhalt neu aufteilen: Eingaben prüfen statt still zu klemmen (B32), vor dem Verwerfen überzähliger Visuals fragen (B16)
  function splitErr(bad, keepFocus) {
    const p = $('#spErr'); p.textContent = bad.length ? t('hint.splitInvalid') : ''; p.hidden = !bad.length;
    [$('#spRows'), $('#spCols')].forEach(el => { if (bad.includes(el)) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', 'spErr'); } else { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); } });
    if (bad.length && !keepFocus) { bad[0].focus(); bad[0].select(); }
  }
  const spOkNum = el => el.value.trim() !== '' && Number.isInteger(+el.value) && el.checkValidity();
  // Beim Tippen: nur Felder, die schon als ungültig markiert sind und es noch sind, bleiben markiert (nicht beide auf einmal freigeben)
  ['#spRows', '#spCols'].forEach(s => $(s).addEventListener('input', () => splitErr([$('#spRows'), $('#spCols')].filter(el => el.getAttribute('aria-invalid') === 'true' && !spOkNum(el)), true)));
  $('#btnSplitRoot').onclick = () => { splitErr([]); $('#dlgSplit').showModal(); };
  $('#spOk').onclick = async () => {
    const bad = [$('#spRows'), $('#spCols')].filter(el => !spOkNum(el)); if (bad.length) return splitErr(bad);
    const rows = +$('#spRows').value, cols = +$('#spCols').value;
    const vs = visuals(), lost = vs.slice(rows * cols);
    if (lost.length) {
      const names = lost.map(l => l.visual.title || (CAT.byId[l.visual.kind] || {}).label || l.visual.kind);
      const list = names.slice(0, 8).join(', ') + (names.length > 8 ? ' ' + t('ask.splitMore', { n: names.length - 8 }) : '');
      if (!(await askYes(t('ask.splitReplace', { c: rows * cols, k: vs.length, n: lost.length, t: list })))) return;
    }
    rebuildGrid(rows, cols); $('#dlgSplit').close();
  };

  // ------------------------------------------------------------------ Katalog-Dialog
  const dlgCat = $('#dlgCatalog');
  function openCatalog() { if (!sel) return toast(t('toast.pickTileFirst')); renderCatalog(''); dlgCat.showModal(); $('#catSearch').value = ''; $('#catSearch').focus(); }
  function renderCatalog(q) {
    q = (q || '').toLowerCase(); const cur = sel ? (findNode(sel).node.visual || {}).kind : null; let html = '';
    CAT.groups.forEach(g => {
      const items = CAT.list.filter(k => k.group === g && (!q || (k.label + ' ' + k.id + ' ' + g).toLowerCase().includes(q)));
      if (!items.length) return;
      html += `<h3>${esc(g)}</h3><div class="cat-grid">` + items.map(k => `<button class="cat-item${k.id === cur ? ' cur' : ''}" data-kind="${k.id}" draggable="true" title="${esc(k.note || '')}"><div class="pv">${window.MK_SKETCH ? window.MK_SKETCH(k.sketch, 130, 56, { scenario: 'AC/PL', seed: 5, lang: S.lang }) : ''}</div><b>${esc(k.label)}</b><small>${k.engines.map(e => CAT.engineLabel[e]).join(' · ')}</small></button>`).join('') + '</div>';
    });
    $('#catBody').innerHTML = html || `<p class="hint">${esc(t('hint.noTypeMatch'))}</p>`;
  }
  $('#catSearch').addEventListener('input', e => renderCatalog(e.target.value));
  $('#catBody').addEventListener('click', e => { const b = e.target.closest('[data-kind]'); if (!b) return; setKind(sel, b.dataset.kind); dlgCat.close(); });
  $('#catBody').addEventListener('dragstart', e => { const b = e.target.closest('[data-kind]'); if (!b) return; e.dataTransfer.setData('application/mk-kind', b.dataset.kind); dlgCat.close(); });

  // ------------------------------------------------------------------ Vorlagen-Dialog
  $('#btnNew').onclick = async () => { const n = S.pages.reduce((a, p) => a + leaves(p.layout).filter(l => l.visual).length, 0); if ((n || S.pages.length > 1) && !(await askYes(t('ask.newReplace', { n, p: S.pages.length })))) return; window.MK.reset(); toast(t('toast.newProject')); };
  // Vorlagenkarten sind per Tab erreichbar und mit Enter/Leertaste wählbar, sonst hat der Dialog nur den Schließen-Knopf
  $('#btnTemplates').onclick = () => { $('#tplGrid').innerHTML = CAT.templates.filter(tp => !tp.hidden).map(tp => `<div class="tpl${tp.form === 'phone' ? ' phone' : ''}" data-tpl="${tp.id}" role="button" tabindex="0" aria-label="${esc(tp.label)}"><div class="pv">${templateSvg(tp)}</div><b>${esc(tp.label)}</b><span class="tplb">${tplBadges(tp)}</span><small>${esc(tp.desc)}</small></div>`).join(''); $('#dlgTemplates').showModal(); };
  $('#tplGrid').addEventListener('click', e => { const el = e.target.closest('[data-tpl]'); if (!el) return; applyTemplate(el.dataset.tpl); $('#dlgTemplates').close(); });
  $('#tplGrid').addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const el = e.target.closest('[data-tpl]'); if (!el) return; e.preventDefault(); el.click(); });
  // Kennzeichen in der Vorlagenauswahl: für welches Ziel die Vorlage gedacht ist (Handy, App, Power BI)
  function tplBadges(tp) {
    const tg = tp.targets || ['pbi', 'app']; const b = [];
    if (tp.form === 'phone') b.push(['phone', t('tplb.phone')]);
    if (tg.includes('app')) b.push(['app', t('target.app')]);
    if (tg.includes('pbi')) b.push(['pbi', t('target.pbi')]);
    return b.map(x => `<i class="tb-${x[0]}${S.target === x[0] || (x[0] === 'phone' && S.canvas.base && S.canvas.base < 1280) ? ' cur' : ''}">${esc(x[1])}</i>`).join('');
  }
  function templateSvg(tp) {
    const tree = tp.tree(); const out = { leaves: [], gutters: [] }; layoutRects(tree, tp.form === 'phone' ? { x: 74, y: 2, w: 52, h: 92 } : { x: 2, y: 2, w: 196, h: 92 }, out, tp.form === 'phone' ? 2 : 3);
    return `<svg viewBox="0 0 200 96">${out.leaves.map(l => `<rect x="${l.rect.x}" y="${l.rect.y}" width="${l.rect.w}" height="${l.rect.h}" rx="2" fill="${l.node.visual ? '#E9EEF5' : '#fff'}" stroke="#C9C6BA" stroke-dasharray="${l.node.visual ? '' : '3 2'}"/>${l.node.visual ? `<text x="${l.rect.x + 4}" y="${l.rect.y + 11}" font-size="7" fill="#475569" font-family="Geist,system-ui">${esc((CAT.byId[l.node.visual.kind] || {}).label || '').slice(0, Math.max(3, l.rect.w / 5))}</text>` : ''}`).join('')}</svg>`;
  }

  // ------------------------------------------------------------------ Datenmodell (TMDL / Demo)
  function parseTmdl(text) {
    const lines = text.replace(/^﻿/, '').replace(/\r/g, '').split('\n');
    // base: Einrückung der table-Zeilen. Im Ordner (tables/*.tmdl) 0, im TMDL-Skript (createOrReplace, model, table) tiefer.
    // Alle Stufen darunter rechnen relativ dazu (Dez. 2026). Bis zur ersten Tabelle ist jede Einrückung erlaubt.
    let table = null, base = Infinity, cur = null, pendingDesc = []; const out = [];
    const unq = s => { s = s.trim(); return (s.startsWith("'") && s.endsWith("'")) ? s.slice(1, -1).replace(/''/g, "'") : s; };
    // DAX-Formeln (v0.5.3): einzeilig hinter „=", mehrzeilig tiefer eingerückt als die Eigenschaften, oder in ```-Blöcken
    let expr = null;          // { target, lines, fence, indent }
    const endExpr = () => {
      if (!expr) return;
      const ls = expr.lines; while (ls.length && !ls[ls.length - 1].trim()) ls.pop(); while (ls.length && !ls[0].trim()) ls.shift();
      const min = ls.filter(l => l.trim()).reduce((m, l) => Math.min(m, l.match(/^ */)[0].length), 1e9);
      const text = ls.map(l => l.slice(Math.min(min, l.match(/^ */)[0].length)).replace(/^(?: {4})+/, s => '\t'.repeat(s.length / 4))).join('\n').trim();
      if (expr.key === 'expr') expr.target.expr = text; else if (expr.key === 'formatExpr') expr.target.formatExpr = text;
      expr = null;
    };
    const tmdlValue = v => { v = v.trim(); return (v.length > 1 && v.startsWith('"') && v.endsWith('"')) ? v.slice(1, -1).replace(/""/g, '"') : v; };
    for (const raw of lines) {
      const line = raw.replace(/\t/g, '    '); const indent = line.match(/^ */)[0].length; const t = line.trim();
      if (expr) {
        if (expr.fence) { if (t === '```') { endExpr(); continue; } expr.lines.push(line); continue; }
        if (!t || indent > expr.indent) { expr.lines.push(line); continue; }
        endExpr();
      }
      if (!t) continue;
      if (indent <= base) {
        const tm = t.match(/^table\s+([^\s=].*)$/);
        if (tm) { table = { name: unq(tm[1].replace(/\s*\/\/.*$/, '')), columns: [], measures: [], hidden: false, desc: pendingDesc.join(' ') }; out.push(table); base = indent; cur = null; pendingDesc = []; }
        else if (t.startsWith('///')) pendingDesc.push(t.slice(3).trim());
        else { if (base !== Infinity) table = null; cur = null; pendingDesc = []; }   // Beziehung, Ausdruck, Rolle o. Ä. im Skript beendet die Tabelle
        continue;
      }
      if (!table) continue;
      const rel = indent - base;
      if (rel <= 4 && t.startsWith('///')) { pendingDesc.push(t.slice(3).trim()); continue; }
      if (rel <= 4) {
        const m = t.match(/^(measure|column|calculatedColumn|hierarchy)\s+('(?:[^']|'')+'|[^\s=]+)(\s*=.*)?$/);
        if (m) {
          const kind = m[1] === 'measure' ? 'measure' : (m[1] === 'hierarchy' ? 'hierarchy' : 'column');
          cur = { name: unq(m[2]), kind, type: kind === 'measure' ? 'measure' : '', desc: pendingDesc.join(' '), hidden: false, format: '' }; pendingDesc = [];
          if (kind === 'measure') table.measures.push(cur); else if (kind === 'column') table.columns.push(cur); else cur = null;
          const rhs = m[3] ? m[3].replace(/^\s*=\s*/, '') : null;
          if (cur && rhs !== null) {
            if (rhs.startsWith('```')) expr = { target: cur, key: 'expr', lines: rhs.slice(3).trim() ? [rhs.slice(3)] : [], fence: true, indent };
            else if (rhs.trim()) cur.expr = rhs.trim();
            else expr = { target: cur, key: 'expr', lines: [], fence: false, indent: indent + 4 };
          }
        } else if (t.startsWith('isHidden') && !cur) table.hidden = true;
        else { cur = null; pendingDesc = []; }
        continue;
      }
      if (cur && rel <= 8) {
        if (t.startsWith('dataType:')) cur.type = t.slice(9).trim();
        else if (t === 'isHidden' || t.startsWith('isHidden:')) cur.hidden = true;
        else if (t.startsWith('formatString:')) cur.format = tmdlValue(t.slice(13));
        else if (t.startsWith('description:')) cur.desc = tmdlValue(t.slice(12));
        else if (t.startsWith('displayFolder:')) cur.folder = tmdlValue(t.slice(14));
        else if (t.startsWith('formatStringDefinition')) {
          cur.formatDynamic = true; const rhs = t.replace(/^formatStringDefinition\s*=?\s*/, '');
          if (rhs.startsWith('```')) expr = { target: cur, key: 'formatExpr', lines: [], fence: true, indent };
          else if (rhs) cur.formatExpr = rhs; else expr = { target: cur, key: 'formatExpr', lines: [], fence: false, indent };
        }
      }
    }
    endExpr();
    return out;
  }
  // Modellname (R20), in dieser Reihenfolge: (a) database.tmdl / model.tmdl, (b) Ordner „*.SemanticModel" im Pfad, (c) nachfragen
  const relPath = f => f.webkitRelativePath || f.__mkPath || '';          // __mkPath: beim Ziehen gesetzt (entry.fullPath)
  const GENERIC_MODEL = /^(tables|definition|model|database|cultures|expressions)$/i;
  const stripSm = n => String(n || '').trim().replace(/\.SemanticModel$/i, '');
  // „database 'Mein Modell'" bzw. „model Name"; PBIP schreibt oft nur „database" oder „model Model".
  // Im TMDL-Skript (eine Datei mit createOrReplace) stehen die Zeilen eingerückt: gesucht wird nur vor der ersten Tabelle,
  // damit „database = Sql.Database(…)" in einer Partition nicht zählt (Dez. 2026).
  function modelNameFromTmdl(text, kind) {
    for (const line of text.replace(/^﻿/, '').replace(/\r/g, '').split('\n')) {
      if (/^\s*table\s/.test(line)) break;
      const m = line.match(new RegExp('^[ \\t]*' + kind + "[ \\t]+('(?:[^']|'')+'|[^\\s=']+)[ \\t]*(?:$|//)"));
      if (!m) continue;
      const v = m[1], name = (v.startsWith("'") && v.endsWith("'")) ? v.slice(1, -1).replace(/''/g, "'") : v;
      return GENERIC_MODEL.test(name) ? '' : stripSm(name);
    }
    return '';
  }
  // Nur Leerzeichen und Tabs vor dem Schlüsselwort (nicht \s): \s mit Flag m läuft über Zeilenumbrüche, dann prüft die Engine ab
  // jedem Zeilenanfang alle folgenden Leerzeilen, bei 200 000 Umbrüchen rund 20 s (ReDoS). So bleibt es linear.
  const isTmdlScript = text => { text = String(text || '').replace(/^\uFEFF/, ''); return /^[ \t]*createOrReplace[ \t]*\r?$/m.test(text) || /^[ \t]+(?:model|database)[ \t]+\S/m.test(text.split(/^[ \t]*table\s/m)[0]); };
  function modelNameFromPath(files) {
    for (const f of files) { const hit = relPath(f).split('/').filter(Boolean).slice(0, -1).find(p => /\.SemanticModel$/i.test(p)); if (hit) return stripSm(hit); }
    return '';
  }
  function modelFolderGuess(files) {          // erster Ordnername über der Datei, der nicht „tables" o. Ä. heißt
    for (const f of files) { const ps = relPath(f).split('/').filter(Boolean); if (ps.length > 1 && !GENERIC_MODEL.test(ps[0])) return ps[0]; }
    return '';
  }
  async function renameModel() {
    if (!S.model.tables.length) return;
    const ans = await askText(t('ask.modelName'), S.model.source || '');
    if (ans == null || !stripSm(ans)) return;
    S.model.source = stripSm(ans); commit();
  }
  // opts.source: Name der Quelle (live.js übergibt den Projektnamen, File-Objekte aus Verzeichnis-Handles haben keinen webkitRelativePath).
  // Liefert ein Promise: true, wenn ein Modell geladen wurde.
  function ingestTmdlFiles(files, opts) {
    const tmdl = files.filter(f => /\.tmdl$/i.test(f.name) && !/^(model|database|relationships|expressions|cultures)\.tmdl$/i.test(f.name));
    if (!tmdl.length) { toast(t('toast.noTmdl', { n: files.length })); return Promise.resolve(false); }
    const metaFiles = ['database', 'model'].map(k => files.find(f => f.name.toLowerCase() === k + '.tmdl')).filter(Boolean);
    return Promise.all([Promise.all(tmdl.map(f => f.text())), Promise.all(metaFiles.map(f => f.text().then(tx => modelNameFromTmdl(tx, f.name.toLowerCase().replace('.tmdl', '')))))]).then(async ([texts, metaNames]) => {
      const tables = []; texts.forEach(txt => parseTmdl(txt).forEach(tb => tables.push(tb)));
      const good = tables.filter(tb => tb.columns.length || tb.measures.length);
      if (!good.length) { toast(t('toast.tmdlEmpty')); return false; }
      // Modellname: database.tmdl / model.tmdl bzw. database/model im TMDL-Skript, dann Projektname (live), dann Ordner „*.SemanticModel", sonst nachfragen
      const scripts = tmdl.map((f, i) => ({ f, txt: texts[i] })).filter(x => isTmdlScript(x.txt));
      const scriptName = scripts.map(x => modelNameFromTmdl(x.txt, 'database') || modelNameFromTmdl(x.txt, 'model')).find(Boolean);
      let name = metaNames.find(Boolean) || scriptName || stripSm(opts && opts.source) || modelNameFromPath(files);
      // Vorschlag beim Nachfragen: Ordner über den Dateien, beim Skript sonst der Dateiname („ControllingModel.tmdl" → ControllingModel)
      const guess = () => modelFolderGuess(tmdl) || (scripts.length === 1 ? stripSm(scripts[0].f.name.replace(/\.tmdl$/i, '')) : '');
      if (!name) { const ans = await askText(t('ask.modelName'), guess()); if (ans && stripSm(ans)) name = stripSm(ans); }   // Abbrechen: bisheriges Label
      const rel = relPath(tmdl[0]); const src = name || (rel.includes('/') ? rel.split('/')[0] : t('model.tmdlSrc', { n: tmdl.length }));
      const mdl = { tables: good, source: src, loadedAt: new Date().toISOString(), parser: 2 };   // parser 2 = mit DAX-Formeln (v0.5.3)
      if (opts && opts.parse) return mdl;   // Start-Assistent (0.12.0): nur lesen, das Modell setzt erst „Anlegen“
      S.model = mdl;
      const miss = syncFieldFlags(); openMeasureTable(); commit();
      toast(t('toast.tmdlOk', { tables: good.length, measures: good.reduce((a, tb) => a + tb.measures.length, 0), columns: good.reduce((a, tb) => a + tb.columns.length, 0) }) + (miss ? ' · ' + t('toast.fieldsMissing', { n: miss }) : ''));
      return true;
    }).catch(err => { toast(t('toast.readFailed', { msg: err.message })); return false; });
  }
  // Seiten aus dem Projekt übernehmen (live.js, Layout aus dem PBIR, Bericht einlesen): ein Rückgängig-Schritt. opts.canvas = { w, h } setzt die
  // Seitengröße mit. Dieselbe Heilung wie beim Öffnen einer Datei (healPages: IDs, Typen, Zahlen, Verweise), jede Seite wird probeweise berechnet. Ist eine Seite unbrauchbar (kein Objekt, kein Layout-Objekt, nicht lesbar,
  // Berechnung scheitert), gilt keine: Rückgabe false, Hinweis (außer opts.quiet), der Stand bleibt ganz wie er war.
  // Vorher fielen solche Seiten still weg, der Rest wurde übernommen, und fehlende Typen oder Zahlen kamen ungeprüft durch.
  function setPages(pages, opts) {
    const no = () => { if (!(opts && opts.quiet)) toast(t('toast.pagesUnusable')); return false; };
    if (!Array.isArray(pages) || !pages.length) return no();
    let next; try { next = plainCopy(pages); } catch (e) { return no(); }
    if (next.length !== pages.length || !next.every(p => isObj(p) && isObj(p.layout))) return no();
    const prev = S, probe = Object.assign({}, S, { pages: next, cur: next[0].id });
    try {
      healPages(probe); probe.pages.forEach(p => ensureIds(p.layout));
      if (!probe.pages.some(p => p.id === probe.cur)) probe.cur = probe.pages[0].id;
      S = probe; probeState();
    } catch (e) { S = prev; return no(); }
    S = prev; S.pages = probe.pages; S.cur = probe.cur; sel = null;
    const cv = opts && opts.canvas; if (cv && cv.w > 0 && cv.h > 0) { S.canvas.w = Math.round(cv.w); S.canvas.h = Math.round(cv.h); const pre = S.canvas.w + 'x' + S.canvas.h; S.canvas.preset = $$('#canvasPreset option').some(o => o.value === pre) ? pre : 'custom'; fitZoom(); }
    try { syncFieldFlags(); } catch (e) { /* Prüfung darf das Übernehmen nie verhindern */ }
    commit();
    try { window.dispatchEvent(new CustomEvent('mk:imported')); } catch (e) { /* Listener-Fehler nicht weitertragen */ }   // shell.js klappt die Bereiche ein
    return true;
  }
  $('#btnImportTmdl').onclick = () => $('#fileTmdl').click();
  $('#fileTmdl').addEventListener('change', e => { ingestTmdlFiles(Array.from(e.target.files)); e.target.value = ''; });
  $('#fileTmdlSingle').addEventListener('change', e => { ingestTmdlFiles(Array.from(e.target.files)); e.target.value = ''; });
  $('#modelMeta').addEventListener('click', renameModel);
  $('#modelMeta').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); renameModel(); } });
  $('#btnDemoModel').onclick = () => { const id = $('#demoModelSel').value || 'controlling'; const m = CAT.demoModels.find(x => x.id === id); S.demoId = id; S.model = m ? m.build() : CAT.demoModel; const miss = syncFieldFlags(); openMeasureTable(); commit(); toast(t('toast.demoLoaded') + (miss ? ' · ' + t('toast.fieldsMissing', { n: miss }) : '')); };
  function openMeasureTable() { const tb = S.model.tables.find(x => x.measures.length); if (tb) openTables.add(tb.name); }
  const mdrop = $('#modelDrop');
  mdrop.addEventListener('click', () => $('#fileTmdlSingle').click());
  mdrop.addEventListener('dragover', e => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); mdrop.classList.add('over'); } });
  mdrop.addEventListener('dragleave', () => mdrop.classList.remove('over'));
  mdrop.addEventListener('drop', async e => {
    e.preventDefault(); mdrop.classList.remove('over');
    // Entries synchron einsammeln: nach dem ersten await sind die DataTransfer-Items nicht mehr lesbar
    const items = Array.from(e.dataTransfer.items || []);
    const entries = items.map(it => (it.webkitGetAsEntry ? it.webkitGetAsEntry() : null)).filter(Boolean);
    const flat = Array.from(e.dataTransfer.files || []);
    const files = [];
    const walk = entry => new Promise(res => {
      if (entry.isFile) entry.file(f => { try { f.__mkPath = String(entry.fullPath || '').replace(/^\//, ''); } catch (e) { /* Pfad nur Zusatz */ } files.push(f); res(); }, () => res());
      else if (entry.isDirectory) { const rd = entry.createReader(); const all = []; const next = () => rd.readEntries(async ents => { if (!ents.length) { for (const en of all) await walk(en); res(); } else { all.push(...ents); next(); } }, () => res()); next(); }
      else res();
    });
    try { for (const en of entries) await walk(en); } catch (err) { /* Fallback unten */ }
    ingestTmdlFiles(files.length ? files : flat);
  });

  function usedFieldKeys() {
    const set = new Set();
    S.pages.forEach(p => visuals(p).forEach(l => Object.values(l.visual.roles).forEach(list => list.forEach(f => set.add(f.table + '|' + f.name)))));
    (S.chrome.filter.fields || []).forEach(f => set.add(f.table + '|' + f.name));
    return set;
  }
  const openTables = new Set();
  let modelListKey = null; const objIds = new WeakMap(); let objSeq = 0;
  const objId = o => { if (!o || typeof o !== 'object') return 0; let i = objIds.get(o); if (!i) objIds.set(o, i = ++objSeq); return i; };
  function renderModel() {
    const list = $('#modelList'); const q = ($('#modelSearch').value || '').toLowerCase(); const onlyUsed = $('#onlyUsed').checked; const showHid = !!($('#showHidden') && $('#showHidden').checked); const used = usedFieldKeys(); const m = S.model;
    const mm = $('#modelMeta'); mm.textContent = m.tables.length ? t('model.meta', { src: m.source || t('model.fallbackSrc'), tables: m.tables.length, measures: m.tables.reduce((a, tb) => a + tb.measures.length, 0) }) : t('model.none');
    if (m.tables.length) { mm.setAttribute('role', 'button'); mm.tabIndex = 0; mm.title = t('tip.modelName'); } else { mm.removeAttribute('role'); mm.removeAttribute('tabindex'); mm.removeAttribute('title'); }
    // Gebundene Felder, die das geladene Modell nicht kennt (Review B3): sichtbar oben, damit die Suche sie findet
    const missing = []; const seenMissing = new Set();
    eachBinding(f => { const k = f.table + '|' + f.name; if (!seenMissing.has(k) && fieldStatus(f) === 'missing') { seenMissing.add(k); missing.push(f); } });
    // Die Liste nur neu bauen, wenn sich etwas an ihr ändert (E9): mit großem Modell (Tausende Felder) kostete sie je Anschlag Dutzende ms.
    // Das Modell zählt über Objekt, Quelle und Feldzahlen (es wird beim Laden ersetzt, nicht an Ort und Stelle umgebaut).
    const key = [objId(m), m.source, m.loadedAt, m.tables.length, m.tables.reduce((a, tb) => a + tb.columns.length * 7 + tb.measures.length * 3 + (tb.hidden ? 1 : 0), 0), I18N.lang, q, onlyUsed, showHid,
      Array.from(used).join('\n'), Array.from(seenMissing).join('\n'), JSON.stringify(S.newFields), Array.from(openTables).join('\n')].join('\u0001');
    if (key === modelListKey && list.childElementCount) return;
    modelListKey = key;
    $('#nmTables').innerHTML = Array.from(new Set(m.tables.map(tb => tb.name).concat(S.newFields.map(f => f.table)))).map(n => `<option value="${esc(n)}">`).join('');
    const chip = (f, table, extra) => {
      const key = table + '|' + f.name; if (onlyUsed && !used.has(key)) return ''; if (q && !(f.name + ' ' + table).toLowerCase().includes(q)) return '';
      return `<span class="fchip ${f.kind === 'measure' ? 'm' : 'c'}${f.isNew ? ' new' : ''}${f.missing ? ' missing' : ''}${f.hidden ? ' hid' : ''}${used.has(key) ? ' used' : ''}" draggable="${f.missing ? 'false' : 'true'}"${f.missing ? ' data-missing="1"' : ''} data-field='${esc(JSON.stringify({ table, name: f.name, kind: f.kind, type: f.type || '', isNew: !!f.isNew }))}' title="${esc((f.hidden ? t('model.hiddenTip') + (f.desc ? ' · ' : '') : '') + (f.desc || '') + (f.type ? ' · ' + f.type : '') + (f.open ? ' · ' + t('model.openQ', { o: f.open }) : ''))}"><span class="ico">${f.kind === 'measure' ? 'Σ' : '≡'}</span><span class="nm">${esc(f.name)}</span>${f.hidden ? `<span class="hid-ico" aria-hidden="true">⊘</span><span class="sr-only">${esc(t('model.hiddenTip'))}</span>` : ''}${extra || ''}</span>`;
    };
    let html = '';
    if (missing.length) html += `<div class="table-block open missing"><div class="table-head"><span class="car">▸</span>${esc(t('model.missingGroup'))}<span class="cnt">${missing.length}</span></div><div class="table-body">${missing.map(f => chip({ name: f.name, kind: f.kind, type: f.type, missing: true, desc: f.name + ' · ' + t('model.missingTip', { r: f.table + '.' + f.name }) }, f.table)).join('')}</div></div>`;
    if (S.newFields.length) html += `<div class="table-block open"><div class="table-head"><span class="car">▸</span>${esc(t('model.newGroup'))}<span class="cnt">${S.newFields.length}</span></div><div class="table-body">${S.newFields.map((f, i) => chip(f, f.table, `<button class="x" data-rmnew="${i}" title="${esc(t('tip.rmNewField'))}" aria-label="${esc(t('tip.removeNamed', { name: f.name }))}">×</button>`)).join('')}</div></div>`;
    if (!m.tables.length && !S.newFields.length) html += `<div class="empty-model"><strong>${esc(t('model.emptyTitle'))}</strong>${esc(t('model.emptyText'))}</div>`;
    m.tables.forEach(tb => {
      // Ausgeblendete Felder (isHidden, R11): mit Schalter oder bei der Suche sichtbar und markiert, gebundene immer; der Zähler zählt, was die Liste zeigt
      const vis = f => !f.hidden || showHid || !!q || used.has(tb.name + '|' + f.name);
      const ms = tb.measures.filter(vis), cs = tb.columns.filter(vis), nHid = tb.measures.length + tb.columns.length - ms.length - cs.length;
      const inner = ms.map(f => chip(f, tb.name)).join('') + cs.map(f => chip(f, tb.name)).join('');
      if (!inner) return; const open = openTables.has(tb.name) || !!q || onlyUsed;
      html += `<div class="table-block${open ? ' open' : ''}" data-table="${esc(tb.name)}"><div class="table-head"><span class="car">▸</span><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(tb.name)}</span><span class="cnt">${ms.length}Σ ${cs.length}≡${nHid ? `<span class="hidn" title="${esc(t('model.hiddenCnt', { n: nHid }))}"> +${nHid}⊘</span>` : ''}</span></div><div class="table-body">${inner}</div></div>`;
    });
    list.innerHTML = html;
  }
  $('#modelList').addEventListener('dblclick', e => { const c = e.target.closest('[data-field]'); if (c) openFieldMeta(JSON.parse(c.dataset.field)); });
  $('#modelList').addEventListener('click', async e => {
    // Klick-Fallback zur Feldzuweisung (Tastatur/Touch): Chip anklicken → gewählte Kachel
    const chip = e.target.closest('[data-field]');
    if (chip && !e.target.closest('.x') && sel && !chip.dataset.missing) { assignField(sel, JSON.parse(chip.dataset.field)); return; }
    const rm = e.target.closest('[data-rmnew]');
    if (rm) {
      const f = S.newFields[+rm.dataset.rmnew]; if (!f) return;
      const same = x => x.table === f.table && x.name === f.name;
      // erst zählen, dann fragen, dann entfernen (sonst wäre der Zustand bei „Abbrechen" schon verändert)
      let n = S.chrome.filter.fields.filter(same).length;
      S.pages.forEach(p => visuals(p).forEach(l => Object.values(l.visual.roles).forEach(list => { n += list.filter(same).length; })));
      if (n && !(await askYes(t('ask.rmField', { n: f.name, c: n })))) return;
      S.pages.forEach(p => visuals(p).forEach(l => Object.keys(l.visual.roles).forEach(k => { l.visual.roles[k] = l.visual.roles[k].filter(x => !same(x)); })));
      S.chrome.filter.fields = S.chrome.filter.fields.filter(x => !same(x));
      S.newFields.splice(+rm.dataset.rmnew, 1); commit(); if (n) toast(t('toast.fieldRemoved', { n: f.name, c: n })); return;
    }
    const h = e.target.closest('.table-head'); if (!h) return; const blk = h.parentElement; const nm = blk.dataset.table; if (!nm) return;
    blk.classList.toggle('open'); if (blk.classList.contains('open')) openTables.add(nm); else openTables.delete(nm);
  });
  $('#modelList').addEventListener('dragstart', e => { const c = e.target.closest('[data-field]'); if (!c) return; e.dataTransfer.setData('application/mk-field', c.dataset.field); e.dataTransfer.effectAllowed = 'copy'; });
  $('#modelSearch').addEventListener('input', renderModel); $('#onlyUsed').addEventListener('change', renderModel); $('#showHidden').addEventListener('change', renderModel);
  // Standardtabelle: Measures in die Measure-Tabelle (erste mit Measures, sonst „_Measures"). Dimensionen bekommen keine Vorgabe,
  // die Tabelle wird gefragt (R12): sonst landete z. B. „Phase" aus der Rolle Zeit still in der Datumstabelle
  const defaultTableFor = kind => { if (kind !== 'measure') return ''; const tb = S.model.tables.find(x => x.measures.length); return tb ? tb.name : '_Measures'; };
  // Neues Feld direkt aus einer Datenrolle heraus anlegen (erster Workshop: Kennzahlen fehlen oft noch) und sofort binden
  let pendingNewField = null;
  function openNewFieldFor(tileId, roleKey, roleKind) {
    pendingNewField = { tileId, roleKey };
    $('#nmKind').value = roleKind === 'column' ? 'column' : 'measure';
    $('#nmName').value = ''; $('#nmDesc').value = ''; $('#nmOpen').value = ''; $('#nmTable').value = defaultTableFor($('#nmKind').value); nmTableReset();
    $('#dlgNewMeasure').showModal(); $('#nmName').focus();
  }
  $('#btnNewMeasure').onclick = () => { pendingNewField = null; $('#nmName').value = ''; $('#nmDesc').value = ''; $('#nmOpen').value = ''; $('#nmTable').value = defaultTableFor($('#nmKind').value); nmTableReset(); $('#dlgNewMeasure').showModal(); $('#nmName').focus(); };
  $('#nmKind').addEventListener('change', () => { $('#nmTable').value = defaultTableFor($('#nmKind').value); nmTableReset(); });
  // Tabellenname gegen das Modell prüfen (Review B26): vorhandene Tabelle, schon vorgemerkte neue Tabelle, unbekannt (nur mit Häkchen) oder unzulässig (Punkt)
  const nmTableOf = kind => $('#nmTable').value.trim() || (kind === 'measure' ? '_Measures' : '');
  function nmTableCheck(strict) {
    const tb = nmTableOf($('#nmKind').value); const names = S.model.tables.map(x => x.name);
    const state = !tb ? 'ask' : tb.includes('.') ? 'dot' : (!names.length || names.includes(tb)) ? 'ok' : S.newFields.some(x => x.table === tb) ? 'staged' : 'unknown';
    const box = $('#nmTableCheck'), msg = $('#nmTableMsg'), near = $('#nmTableNear');
    box.hidden = state === 'ok'; $('#nmNewTableRow').hidden = state !== 'unknown'; near.hidden = true;
    const blocked = state === 'dot' || (strict && state === 'ask') || (strict && state === 'unknown' && !$('#nmNewTable').checked);
    box.classList.toggle('bad', blocked); $('#nmTable').setAttribute('aria-invalid', blocked ? 'true' : 'false');
    if (state === 'ask') msg.textContent = t('nm.tableAsk');
    else if (state === 'dot') msg.textContent = t('nm.tableDot');
    else if (state === 'staged') msg.textContent = t('nm.tableStaged', { tb });
    else if (state === 'unknown') {
      msg.textContent = t('nm.tableUnknown', { tb }) + (blocked ? ' ' + t('nm.tableConfirm') : '');
      const flat = s => s.toLowerCase().replace(/[^a-z0-9äöüß]/g, '');
      const hit = names.find(n => n.toLowerCase() === tb.toLowerCase()) || names.find(n => flat(n) === flat(tb));
      if (hit) { near.hidden = false; near.textContent = t('nm.tableNear', { tb: hit }); near.dataset.tb = hit; }
    }
    return { state, tb, blocked };
  }
  function nmTableReset() { $('#nmNewTable').checked = false; $('#nmTable').placeholder = $('#nmKind').value === 'measure' ? t('ph.nmTable') : t('nm.tablePh'); nmTableCheck(false); }
  $('#nmTable').addEventListener('input', nmTableReset);
  $('#nmNewTable').addEventListener('change', () => nmTableCheck(false));
  $('#nmTableNear').addEventListener('click', e => { $('#nmTable').value = e.currentTarget.dataset.tb || ''; nmTableReset(); $('#nmTable').focus(); });
  $('#nmOk').onclick = () => {
    const name = $('#nmName').value.trim(); if (!name) return $('#nmName').focus();
    const kind = $('#nmKind').value;
    const chk = nmTableCheck(true); if (chk.blocked) return $('#nmTable').focus();
    const nf = { id: uid(), name, table: chk.tb, kind, desc: $('#nmDesc').value.trim(), open: $('#nmOpen').value.trim(), unit: $('#nmUnit').value.trim(), target: $('#nmTarget').value.trim(), owner: $('#nmOwner').value.trim(), source: $('#nmSource').value.trim(), isNew: true, type: kind === 'measure' ? 'measure' : '' };
    if (chk.state === 'unknown' || chk.state === 'staged') nf.newTable = true;   // ausdrücklich bestätigt: die Tabelle entsteht neu
    S.newFields.push(nf); syncFieldFlags();
    ['nmUnit', 'nmTarget', 'nmOwner', 'nmSource'].forEach(id => { $('#' + id).value = ''; });
    $('#dlgNewMeasure').close();
    if (pendingNewField && findNode(pendingNewField.tileId)) { const { tileId, roleKey } = pendingNewField; pendingNewField = null; sel = tileId; assignField(tileId, { table: nf.table, name: nf.name, kind: nf.kind, type: nf.type, isNew: true }, roleKey); toast(t('toast.fieldCreated', { n: name })); return; }
    commit(); toast(t('toast.fieldCreated', { n: name }));
  };

  // ------------------------------------------------------------------ Zoom, Toolbar, Tastatur
  function fitZoom() { const r = stage.getBoundingClientRect(); zoom = clamp(Math.min((r.width - 60) / S.canvas.w, (r.height - 60) / S.canvas.h), 0.1, 2); }
  $('#btnZoomFit').onclick = () => { fitZoom(); render(); };
  $('#btnZoomIn').onclick = () => { zoom = clamp(zoom * 1.15, 0.1, 3); render(); };
  $('#btnZoomOut').onclick = () => { zoom = clamp(zoom / 1.15, 0.1, 3); render(); };
  window.addEventListener('resize', () => { if (focusId) { const id = focusId; zoom = zoomBefore != null ? zoomBefore : zoom; fitZoom(); zoomBefore = zoom; focusTile(id); } else { fitZoom(); render(); } });
  $('#btnHelp').onclick = () => $('#dlgHelp').showModal();
  // Panel „Über“ (M14): Version, Lizenz, Speicherort, Grenzen; aus der Hilfe und über den Link unter der Seite
  function openAbout() { const v = $('#aboutVer'); if (v) v.textContent = window.MK_VERSION; const h = $('#dlgHelp'); if (h.open) h.close(); $('#dlgAbout').showModal(); }
  $('#helpAbout').onclick = openAbout;
  $('#lnkAbout').addEventListener('click', e => { e.preventDefault(); openAbout(); });
  $('#helpTour').onclick = () => { $('#dlgHelp').close(); if (window.MK_TOUR) window.MK_TOUR.openMenu(); };
  // Pixelgenau pruefen (v0.5.0): Befunde je Seite, Ausrichten, Rand/Zwischenraum anpassen
  // „Pixelgenau machen" (Pixelraster Stufe 2, v0.10.0): Seiten in einem Schritt aufs 12er-Raster bringen. Die Gewichte entstehen aus
  // den sichtbaren Pixeln (gridcheck.toLattice: Kachel plus Zwischenraum), die alten Zahlen werden nie umgedeutet. Nahe Linien werden
  // eine Linie, Linien nahe am Raster rasten ein, gleich breite Nachbarn bleiben gleich breit. Das Raster gilt für den ganzen Bericht:
  // Ist es noch aus, schaltet es sich ein und alle Seiten werden umgestellt, sonst nur die aktuelle (all = true: alle Seiten).
  // Ändert S, zeichnet nicht. Liefert { pages, moved, max, failed, on } oder null.
  // only: nur diese Seiten umstellen (Wieder-an nach Aus, M7); px: Rastereinstellung beim Einschalten (Rand bleibt erhalten)
  function toLatticePages(all, only, px) {
    const GC = window.MK_GRIDCHECK; if (!GC || !GC.toLattice) return null;
    const wasOn = latticeOn(), list = only || ((!wasOn || all) ? S.pages : [page()]);
    const oldG = wasOn ? lattice().g : Math.round(S.spacing.gutter * ui());
    const before = list.map(p => { const geo = computeAll(p), rects = {}; geo.leaves.forEach(l => { rects[l.node.id] = l.rect; }); return { p, rects, content: geo.zones.content }; });
    if (!wasOn) S.pixel = px || { mode: 'lattice', n: 12 };
    const lat = lattice(), out = { pages: 0, moved: 0, max: 0, failed: [], on: !wasOn };
    before.forEach(b => {
      // Umstieg aus der freien Verteilung: Fangradius g/2 (deckt den Bedeutungswechsel der Gewichte ab). Schon im Raster: nur Kanten
      // bis 3 px neben einer Linie (OFF_LATTICE), freie Linien wie 7/37 bleiben stehen.
      const free = freeIdsOf(b.p), o = pageFree(b.p) ? { tol: 0, even: true } : wasOn ? { tol: GC.TOL } : {};
      const res = GC.toLattice(b.p.layout, b.rects, { content: b.content, g: oldG }, lat, Object.assign(o, { free }));
      if (!res.layout) { out.failed.push(b.p.name); return; }
      b.p.layout = res.layout; out.pages++;
      computeAll(b.p).leaves.forEach(l => {
        const a = b.rects[l.node.id], r = l.rect; if (!a) return;
        const d = Math.max(Math.abs(a.x - r.x), Math.abs(a.y - r.y), Math.abs(a.x + a.w - r.x - r.w), Math.abs(a.y + a.h - r.y - r.h));
        if (d) out.moved++; out.max = Math.max(out.max, d);
      });
    });
    computeAll();
    return out;
  }
  function pxExactMsg(r) {
    const fail = r.failed.length ? ' ' + t('px.exact.failed', { list: r.failed.join(', ') }) : '';
    if (r.on) return t('px.exact.on', { p: r.pages, d: r.max }) + fail;
    return (r.moved ? t('px.exact.done', { m: r.moved, d: r.max }) : t('px.exact.none')) + fail;
  }
  function makePixelExact() {
    // „Pixelgenau machen" auf einer freien Seite holt sie zurück ins Raster
    if (latticeOn() && pageFree(page())) { delete page().pixelFree; }
    // Raster war vorher an und wurde ausgeschaltet: wie „wieder an" (unveränderte Seiten kommen pixelgleich zurück)
    if (!latticeOn() && pxBack) { pixelOn(12); commit(); if ($('#dlgGrid').open) openGridCheck(); return; }
    const was = JSON.stringify(S.pages.map(p => p.layout)) + latticeOn();
    const r = toLatticePages(false); if (!r) return;
    if (JSON.stringify(S.pages.map(p => p.layout)) + latticeOn() === was) { render(); return toast(pxExactMsg(r)); }   // nichts geändert: kein Rückgängig-Schritt
    commit(); toastUndo(pxExactMsg(r));
    if ($('#dlgGrid').open) openGridCheck();
  }
  function gridCheck(p) { p = p || page(); const geo = computeAll(p); return window.MK_GRIDCHECK ? window.MK_GRIDCHECK.check(p.layout, geo, Math.round(S.spacing.gutter * ui())) : { ok: true, findings: [] }; }
  function gridFix() { const geo = computeAll(); return window.MK_GRIDCHECK ? window.MK_GRIDCHECK.marginFix(page().layout, geo.zones.content, Math.round(S.spacing.gutter * ui()), 8) : null; }
  const gcAxis = a => t(a === 'cols' ? 'gc.cols' : 'gc.rows');
  const gcText = f => t('gc.f.' + f.code, Object.assign({}, f, { axis: f.axis ? gcAxis(f.axis) : '' }));
  const signed = v => (v > 0 ? '+' : '') + v;
  function openGridCheck(note) {
    const res = gridCheck(); const fix = gridFix(); const g = Math.round(S.spacing.gutter * ui());
    const lat = lattice();
    if (lat && window.MK_GRIDCHECK) {
      // Rastermodus: Zwischenräume sind immer genau g, die Ränder lösen sich selbst. Es zählen Kanten neben dem Raster und Bündigkeit.
      const lr = pageFree(page()) ? { findings: [{ code: 'PAGE_FREE', level: 'info' }] } : window.MK_GRIDCHECK.checkLattice(computeAll().leaves.filter(l => !l.node.pixelFree).map(l => Object.assign({ id: l.node.id }, l.rect)), lat);
      res.findings = lr.findings.concat(res.findings.filter(f => f.code === 'EDGE_NEAR_X' || f.code === 'EDGE_NEAR_Y'));
    }
    const body = $('#dlgGridBody');
    body.innerHTML = (note || '') + (res.findings.length ? `<ul class="gc-list">${res.findings.map(f => `<li class="${f.level}"><span class="gc-tag ${f.level}">${esc(t('gc.' + f.level))}</span> ${esc(gcText(f))}</li>`).join('')}</ul>` : `<p class="gc-ok">✓ ${esc(t('gc.ok', { g }))}</p>`);
    $('#dlgGridP').textContent = t('gc.p', { n: res.findings.filter(f => f.level === 'warn').length });
    $('#gcSnap').hidden = !res.findings.some(f => ['TREE_CONVERTIBLE', 'TRACK_NEAR', 'EDGE_NEAR_X', 'EDGE_NEAR_Y', 'GUTTER_MISMATCH'].includes(f.code)) || res.layoutType === 'leaf';
    // Label immer setzen (sonst bleibt ein veralteter oder anderssprachiger Text stehen, B10); nur Teile nennen, die sich ändern
    const needFix = !!(fix && (fix.margin || fix.gutter) && res.findings.some(f => f.code === 'REST_PX'));
    const what = !needFix ? '' : fix.gutter ? [fix.margin ? t('gc.dMargin', { d: signed(fix.margin) }) : '', t('gc.dGutter', { g: signed(fix.gutter) })].filter(Boolean).join(', ') : signed(fix.margin) + ' px';
    $('#gcMargin').hidden = !needFix; $('#gcMargin').textContent = needFix ? t('gc.marginBtn', { what }) : t('gc.margin'); $('#gcMargin').title = t('gc.marginTip');
    // „Ausrichten" und „Rand anpassen" rechnen in freier Verteilung; im Rastermodus übernimmt „Pixelgenau machen"
    if (lat) { $('#gcSnap').hidden = true; $('#gcMargin').hidden = true; }
    $('#gcExact').hidden = !!lat && !res.findings.length; $('#gcExact').textContent = t(lat ? 'px.exact.btn' : 'px.exact.btnOn'); $('#gcExact').title = t('px.exact.tip');
    if (!$('#dlgGrid').open) $('#dlgGrid').showModal();
  }
  $('#btnGridCheck').onclick = () => openGridCheck(); $('#btnGridCheck2').onclick = () => openGridCheck();
  $('#gcExact').onclick = makePixelExact; $('#spExact').onclick = makePixelExact;
  $('#gcSnap').onclick = () => { const cz = computeAll().zones.content; const r = window.MK_GRIDCHECK.snap(page().layout, uid, { w: cz.w, h: cz.h, g: Math.round(S.spacing.gutter * ui()) }); if (r.layout !== page().layout) page().layout = r.layout; if (r.changed.length) { commit(); toast(t('gc.snapped')); } openGridCheck(); };
  // „Rand anpassen" (B21): Rand und Zwischenraum sind global. Vorher warnen (mit der voraussichtlichen Wirkung auf die anderen Seiten),
  // danach alle Seiten neu prüfen und das Ergebnis im Dialog zeigen, statt andere Seiten still zu verschieben.
  const pageStates = () => S.pages.map(p => ({ p, geo: computeAll(p), gc: gridCheck(p) }));
  function spacingImpact(before, after) {
    return before.map((b, i) => {
      const a = after[i]; if (b.p === page()) return null;
      const lines = []; const reg = window.MK_GRIDCHECK.regressions(b.geo, a.geo);
      if (reg.n) lines.push(t('gc.impactTiles', { n: reg.n, v: reg.values ? ` (${reg.values} px)` : '' }));
      a.gc.findings.filter(f => (f.level === 'warn' || f.code === 'REST_PX') && !b.gc.findings.some(x => x.code === f.code)).forEach(f => lines.push(gcText(f)));
      return lines.length ? t('gc.impactPage', { p: b.p.name, list: lines.join('; ') }) : null;
    }).filter(Boolean);
  }
  $('#gcMargin').onclick = async () => {
    const fix = gridFix(); if (!fix || (!fix.margin && !fix.gutter)) return;
    const k = ui(), sp = S.spacing;
    const m = clamp(Math.round(((Math.round(sp.margin * k) + fix.margin) / k) * 100) / 100, 0, 64), gu = clamp(Math.round(((Math.round(sp.gutter * k) + fix.gutter) / k) * 100) / 100, 0, 48);
    const before = pageStates();
    if (S.pages.length > 1) {
      // Vorschau: mit den neuen Werten rechnen, dann zurückstellen (nichts wird gespeichert)
      const old = { margin: sp.margin, gutter: sp.gutter }; sp.margin = m; sp.gutter = gu; const guess = spacingImpact(before, pageStates()); sp.margin = old.margin; sp.gutter = old.gutter; computeAll();
      const more = '\n\n' + (guess.length ? t('ask.marginAffected') + '\n' + guess.join('\n') : t('ask.marginNone'));
      if (!(await askYes(t('ask.marginAll', { n: S.pages.length, more })))) return;
    }
    sp.margin = m; sp.gutter = gu; commit();
    const hit = spacingImpact(before, pageStates());
    toast(hit.length ? t('gc.marginSetWarn', { k: hit.length }) : (S.pages.length > 1 ? t('gc.marginSetAll', { n: S.pages.length }) : t('gc.marginSet')));
    const note = S.pages.length < 2 ? '' : hit.length
      ? `<div class="gc-note warn" role="status">${esc(t('gc.allWarn', { n: S.pages.length, k: hit.length }))}<ul>${hit.map(h => `<li>${esc(h)}</li>`).join('')}</ul></div>`
      : `<div class="gc-note" role="status">✓ ${esc(t('gc.allOk', { n: S.pages.length }))}</div>`;
    openGridCheck(note);
  };
  // Staende vergleichen (v0.4.7): gespeicherte Datei (Zustand oder Spec) gegen den aktuellen Stand
  let lastDiff = null;
  // Kachel-Rechtecke für den Vergleich: beide Stände mit dem aktuellen Chrome und Canvas rechnen, damit eine
  // Zonenänderung (steht einmal unter „Zonen") nicht jede Kachel als verschoben meldet.
  const diffRects = p => { const m = {}; computeAll(p).leaves.forEach(l => { m[l.node.id] = l.rect; }); return m; };
  // Gegen eine exportierte Spec: deren Rechtecke sind fest. Den aktuellen Stand deshalb mit Inhaltsbereich und Zwischenraum der Datei
  // rechnen, sonst meldet eine Rand- oder Zonenänderung jede Kachel als verschoben (sie steht einmal unter Design bzw. Zonen).
  function specForDiff(old) {
    const spec = window.MK_EXPORT.buildSpec(); const g = old && old.spacing ? old.spacing.gutter : null; if (typeof g !== 'number') return spec;
    const byId = {}; ((old && old.pages) || []).forEach(p => { if (p && p.id) byId[p.id] = p; });
    spec.pages.forEach(sp => {
      const cr = byId[sp.id] && byId[sp.id].contentRect; const src = S.pages.find(x => x.id === sp.id); if (!src || !cr || !(cr.w > 0) || !(cr.h > 0)) return;
      const out = { leaves: [], gutters: [] }; layoutRects(src.layout, cr, out, g); const m = {}; out.leaves.forEach(l => { m[l.node.id] = l.rect; });
      sp.visuals.forEach(v => { if (m[v.stableId]) v.rect = m[v.stableId]; });
    });
    return spec;
  }
  $('#btnDiff').onclick = () => $('#fileDiff').click();
  $('#fileDiff').addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    f.text().then(txt => {
      try {
        const json = JSON.parse(txt); const other = window.MK_DIFF.from(json, { rects: diffRects }); if (!other) throw new Error('kein Mockup');
        const cur = other.source === 'spec' ? window.MK_DIFF.fromSpec(specForDiff(json)) : window.MK_DIFF.fromState(S, { rects: diffRects });
        const res = window.MK_DIFF.compare(other, cur); lastDiff = { res, names: { older: f.name, newer: t('diff.current') } };
        $('#dlgDiffP').textContent = t('diffui.p', { a: f.name, n: res.counts.total }); $('#dlgDiffBody').innerHTML = window.MK_DIFF.render(res, t); $('#dlgDiff').showModal();
      } catch (err) { toast(t('toast.notAMockup')); }
      e.target.value = '';
    });
  });
  $('#btnDiffCopy').onclick = () => { if (!lastDiff) return; copyText(window.MK_DIFF.markdown(lastDiff.res, t, lastDiff.names)).then(() => toast(t('diffui.copied')), () => toast(t('diffui.copyFailed'))); };
  // Zwischenablage: verweigert der Browser (Rechte, unfokussiertes Dokument, iframe, alter Browser), gibt es eine Meldung statt eines stillen Fehlers
  function copyText(text) { try { return navigator.clipboard.writeText(text); } catch (err) { return Promise.reject(err); } }
  $('#btnUndo').onclick = undo; $('#btnRedo').onclick = redo;
  function togglePresent(on) { if (focusId) { focusId = null; zoomBefore = null; } document.body.classList.toggle('present', on); const p = document.body.classList.contains('present'); const b = $('#btnPresent'); b.textContent = p ? t('btn.presentEnd') : t('btn.present'); b.setAttribute('data-i18n', p ? 'btn.presentEnd' : 'btn.present'); setTimeout(() => { fitZoom(); render(); }, 30); }
  $('#btnPresent').onclick = () => togglePresent();
  $$('dialog [data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
  // Tab-Umlauf in offenen Dialogen (B4). Die native Fokusfalle von showModal() springt in Chromium/Edge am Ende der Reihe
  // kurz auf <body> (kein Fokusring), und scrollbare Dialogflächen werden zu unsichtbaren Stopps. Deshalb die Reihe selbst führen.
  const FOCUSABLE = 'a[href], button, input, select, textarea, summary, [tabindex]';
  function dialogStops(dlg) {
    const vis = el => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    return $$(FOCUSABLE + ', .dlg-body, pre.code', dlg).filter(el => {
      if (el.matches('.dlg-body, pre.code') && (!el.hasAttribute('tabindex') || el.hasAttribute('data-scrollstop'))) {
        // Scrollfläche ohne eigene Bedienelemente: als Stopp aufnehmen, damit sie per Tastatur scrollbar bleibt
        const stop = el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY) && !$$(FOCUSABLE, el).some(vis);
        if (stop) { el.setAttribute('tabindex', '0'); el.setAttribute('data-scrollstop', ''); } else if (el.hasAttribute('data-scrollstop')) { el.removeAttribute('tabindex'); el.removeAttribute('data-scrollstop'); }
        return stop && vis(el);
      }
      return !el.disabled && el.tabIndex >= 0 && vis(el) && !(el.tagName === 'INPUT' && el.type === 'hidden');
    });
  }
  function openDialog() { const open = $$('dialog[open]'); return open.find(d => d.contains(document.activeElement)) || open[open.length - 1] || null; }
  function trapTab(e, dlg) {
    const stops = dialogStops(dlg); e.preventDefault(); if (!stops.length) return;
    const a = document.activeElement; let i = stops.indexOf(a), j;
    if (i >= 0) j = (i + (e.shiftKey ? -1 : 1) + stops.length) % stops.length;
    else if (a && a !== dlg && dlg.contains(a)) {                             // Fokus auf einem Element ohne Stopp: nach Dokumentreihenfolge weiter
      const after = stops.findIndex(s => a.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING);
      j = e.shiftKey ? (after < 0 ? stops.length - 1 : (after - 1 + stops.length) % stops.length) : (after < 0 ? 0 : after);
    } else j = e.shiftKey ? stops.length - 1 : 0;
    stops[j].focus();
  }
  // Nach dem Schließen: war der Auslöser inzwischen neu gezeichnet (Inspektor, Kachel), stünde der Fokus auf <body>
  $$('dialog').forEach(d => d.addEventListener('close', () => setTimeout(() => { const a = document.activeElement; if ((!a || a === document.body) && !openDialog()) focusCanvas(sel); }, 0)));
  window.addEventListener('keydown', e => {
    const tgt = e.target;
    // Handy-Hinweis sichtbar (B6): die App dahinter ist ausgeblendet, ihre Kürzel (Strg+E, P, N …) wirken nicht
    if (!document.body.classList.contains('mobile-ok') && getComputedStyle($('#mobileNote')).display !== 'none') return;
    // Offenes Rollen-Menü: Esc schließt es, nichts wird zugeordnet (Review B36); andere Kürzel wirken solange nicht auf die Seite
    // Tab bleibt im Menü (sonst wanderte der Fokus hinaus, das Menü bliebe offen und hielte alle Tasten fest)
    if (roleMenu) {
      if (e.key === 'Escape') { e.preventDefault(); closeRoleMenu(true); }
      else if (e.key === 'Tab') { e.preventDefault(); const bs = $$('button', roleMenu); const i = bs.indexOf(document.activeElement); if (bs.length) bs[i < 0 ? (e.shiftKey ? bs.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus(); }
      return;
    }
    // F1 öffnet die Hilfe (und unterdrückt die Browser-Hilfe); bei offenem Dialog bleibt es still
    if (e.key === 'F1' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) { e.preventDefault(); if (!openDialog()) $('#btnHelp').click(); return; }
    const dlgOpen = openDialog(); if (dlgOpen) { if (e.key === 'Tab' && !e.altKey && !e.ctrlKey && !e.metaKey) trapTab(e, dlgOpen); return; }   // Esc schließt nativ
    // Strg+S und Strg+E auch aus einem Eingabefeld (W20): erst das Feld verlassen (change übernimmt den Text), dann speichern bzw.
    // exportieren; sonst speicherte der Browser die HTML-Seite. Strg+Z bleibt im Feld nativ.
    if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 's' || e.key.toLowerCase() === 'e')) {
      e.preventDefault(); const save = e.key.toLowerCase() === 's';
      const inField = tgt && tgt.matches && tgt.matches('input,textarea,select,[contenteditable="true"]'); if (inField && tgt.blur) tgt.blur();
      $(save ? '#btnSave' : '#btnExport').click();
      if (inField && save && tgt.isConnected && tgt.focus) { try { tgt.focus({ preventScroll: true }); } catch (x) { /* weg */ } }
      return;
    }
    // Esc in einem Feld: Feld verlassen, Fokus auf die gewählte Kachel (sonst stünde er auf <body>, ohne sichtbaren Ring)
    if (tgt && tgt.matches && tgt.matches('input,textarea,select')) { if (e.key === 'Escape' && tgt.blur) { tgt.blur(); focusCanvas(sel); } return; }
    if (e.key === 'Escape') { const pinned = $$('.note-pop.pinned', pageEl); if (pinned.length) { pinned.forEach(p => p.classList.remove('pinned')); return; } if (document.body.classList.contains('present')) togglePresent(false); else { const was = sel; sel = null; render(); const a = document.activeElement; if (!a || a === document.body) focusCanvas(was); } }
    else if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); $('#btnHelp').click(); }
    else if (e.key.toLowerCase() === 'p' && !e.ctrlKey && !e.metaKey && !e.altKey) togglePresent();
    else if (e.key.toLowerCase() === 'g' && !e.ctrlKey && !e.metaKey && !e.altKey && latticeOn()) { pxGridShow = !pxGridShow; render(); toast(t(pxGridShow ? 'px.grid.on' : 'px.grid.off')); }
    else if (e.key.toLowerCase() === 'n' && sel && !e.ctrlKey && !e.metaKey && !e.altKey) { const hit = findNode(sel); if (hit && hit.node.visual) openTileDialog(sel); }
    else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) { e.preventDefault(); redo(); }
    // Entf/Rücktaste leeren die Kachel nur mit Fokus auf der Zeichenfläche (W20), nicht wenn ein Knopf im Panel den Fokus hat
    else if ((e.key === 'Delete' || e.key === 'Backspace') && sel && onCanvas(tgt)) { const n = findNode(sel).node; if (n.visual) { n.visual = null; commit(); toast(t('toast.tileCleared')); } else removeTileUi(sel); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
  });
  const onCanvas = el => !el || el === document.body || el === document.documentElement || el === stage || pageEl.contains(el);
  // Handy-Hinweis (B6): „Trotzdem ansehen" blendet ihn für diese Sitzung aus, die Seite ist dann seitlich scrollbar.
  // Die Wahl gilt bis zum Schließen des Tabs (sessionStorage), sonst käme der Hinweis nach jedem Neuladen wieder,
  // z. B. am Desktop mit 200 % Browser-Zoom.
  const MOBILE_OK = 'mockupkitchen.mobileOk';
  try { if (sessionStorage.getItem(MOBILE_OK) === '1') document.body.classList.add('mobile-ok'); } catch (e) { /* blockiert */ }
  $('#mobileGo').onclick = () => { document.body.classList.add('mobile-ok'); try { sessionStorage.setItem(MOBILE_OK, '1'); } catch (e) { /* blockiert */ } fitZoom(); render(); };
  $('#mobileLang').onclick = () => setLang(I18N.lang === 'de' ? 'en' : 'de');
  let toastT = null;
  function toast(msg, ms) { const el = $('#toast'); el.textContent = msg; el.classList.remove('act'); el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), ms || 3200); }
  // Hinweis mit eigener Schaltfläche (Autosave voll, anderer Tab): steht länger als ein einfacher Toast
  function toastBtn(msg, label, fn, ms) {
    const el = $('#toast'); el.textContent = msg + ' ';
    const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.onclick = () => { el.classList.remove('show'); fn(); };
    el.appendChild(b); el.classList.add('show', 'act'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), ms || 8000);
  }
  // Benannte Aktion nach commit(): Toast mit „Rückgängig" und Name im Verlauf (Review 09.10.: Teilen, Entfernen, Tauschen, Rollen, Umsetzung waren stumm)
  function toastUndo(msg) {
    if (undoStack.length) undoLabels[undoLabels.length - 1] = msg;
    const el = $('#toast'); el.textContent = msg + ' ';
    const b = document.createElement('button'); b.type = 'button'; b.textContent = t('toast.undoBtn'); b.onclick = () => { el.classList.remove('show'); undo(); };
    el.appendChild(b); el.classList.add('show', 'act'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 5000);
  }
  // Rückfrage im Stil des Tools statt Browser-confirm (M8, ab 1.0): Titel, Text, optionale Liste der Folgen und Wahlknöpfe.
  // Die erste Wahl ist die Hauptaktion (Akzent, volle Breite), Abbrechen steht immer darunter. Liefert ein Promise mit der id
  // der gewählten Aktion oder null (Abbrechen, Esc, Klick daneben). Der Fokus geht danach an den Auslöser zurück.
  function ask(o) {
    let dlg = $('#dlgAsk');
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.id = 'dlgAsk'; dlg.className = 'narrow mk-ask'; dlg.setAttribute('aria-labelledby', 'dlgAskH');
      dlg.innerHTML = '<div class="dlg-head"><div><h2 id="dlgAskH"></h2></div></div><div class="dlg-body" id="dlgAskBody"></div><div class="dlg-foot" id="dlgAskFoot"></div>';
      document.body.appendChild(dlg);
      const st = document.createElement('style');
      st.textContent = 'dialog.mk-ask{width:min(94vw,560px)}#dlgAskBody p{margin:0 0 8px;line-height:1.45}#dlgAskBody ul{margin:4px 0 10px;padding-left:18px}#dlgAskBody li{margin:2px 0}'
        + '#dlgAskFoot{flex-direction:column;align-items:stretch;gap:6px}#dlgAskFoot .btn{justify-content:center;flex-direction:column;align-items:center;gap:1px}#dlgAskFoot .btn small{display:block;font-weight:400;font-size:11.5px;color:inherit;opacity:.8}';
      document.head.appendChild(st);
    }
    const opener = document.activeElement;
    $('#dlgAskH', dlg).textContent = o.title || '';
    $('#dlgAskBody', dlg).innerHTML = (o.text || []).map(x => `<p>${esc(x)}</p>`).join('') + (o.list && o.list.length ? `<ul>${o.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
    const acts = (o.actions || []).concat([{ id: null, label: o.cancel || t('ask.cancel') }]);
    $('#dlgAskFoot', dlg).innerHTML = acts.map((a, i) => `<button type="button" class="btn${i === 0 ? ' accent full' : a.id === null ? ' ghost' : ''}" data-ask="${i}">${esc(a.label)}${a.sub ? `<small>${esc(a.sub)}</small>` : ''}</button>`).join('');
    return new Promise(resolve => {
      let done = false;
      const end = id => { if (done) return; done = true; if (dlg.open) dlg.close(); if (opener && opener.isConnected && opener.focus) { try { opener.focus({ preventScroll: true }); } catch (e) { /* weg */ } } resolve(id); };
      $('#dlgAskFoot', dlg).onclick = e => { const b = e.target.closest('[data-ask]'); if (b) end(acts[+b.dataset.ask].id); };
      dlg.oncancel = e => { e.preventDefault(); end(null); };
      dlg.onclick = e => { if (e.target === dlg) end(null); };
      dlg.showModal(); const first = $('[data-ask="0"]', dlg); if (first) first.focus();
    });
  }

  // Öffnen fragt nur, wenn etwas verloren ginge (B8): nicht bei einem frischen Projekt und nicht, wenn der Stand dem zuletzt
  // gespeicherten oder geöffneten entspricht. Verglichen wird ohne IDs (die sind je Anlage zufällig).
  function fingerprint(o) { if (Array.isArray(o)) return '[' + o.map(fingerprint).join(',') + ']'; if (o && typeof o === 'object') return '{' + Object.keys(o).filter(k => k !== 'id' && k !== 'cur' && o[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + fingerprint(o[k])).join(',') + '}'; return JSON.stringify(o); }
  function isPristine() { const cur = S; let fresh = null; try { S = defaultState(); S.pages.forEach(p => markTemplate(ensureIds(p.layout))); fresh = S; } catch (e) { fresh = null; } finally { S = cur; } return !!fresh && fingerprint(fresh) === fingerprint(S); }
  let cleanPrint = null;

  // Rückfragen als Dialog in der Seite statt confirm()/prompt(): Die Claude-App (Artefakt) lässt die Browser-Dialoge nicht
  // zu und meldet dann nur „This artifact asked you a question that can't be shown here“. Beide geben ein Promise zurück.
  function askDlg(msg, withText, def) {
    return new Promise(resolve => {
      const d = document.createElement('dialog'); d.className = 'narrow mk-ask';
      d.innerHTML = `<div class="dlg-body"><p style="white-space:pre-line;margin:0 0 12px"></p>${withText ? '<input class="ctl" style="width:100%">' : ''}</div><div class="dlg-foot"><button class="btn" type="button" data-a="0">${esc(t('btn.cancel'))}</button><button class="btn primary" type="button" data-a="1">${esc(t('btn.ok'))}</button></div>`;
      d.querySelector('p').textContent = msg; const inp = d.querySelector('input'); if (inp) inp.value = def == null ? '' : String(def);
      let done = false; const end = ok => { if (done) return; done = true; const v = inp ? inp.value : true; d.close(); d.remove(); resolve(ok ? v : (withText ? null : false)); };
      d.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) end(b.dataset.a === '1'); });
      d.addEventListener('cancel', e => { e.preventDefault(); end(false); });
      if (inp) inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); end(true); } });
      document.body.append(d); d.showModal(); (inp || d.querySelector('[data-a="1"]')).focus(); if (inp) inp.select();
    });
  }
  const askYes = msg => askDlg(msg, false);
  const askText = (msg, def) => askDlg(msg, true, def);

  // Fremden Stand übernehmen (Datei öffnen, dwg, Live): erst als Kopie prüfen (migrate) und jede Seite probeweise berechnen.
  // Erst wenn das klappt, ersetzt er Stand und Autosave; sonst bleibt alles wie vorher und der Fehler geht an den Aufrufer,
  // der „kein Mockup" meldet (W15). Vorher war der kaputte Stand schon übernommen und gesichert, nach dem Neuladen war die App leer.
  function probeState() { const cur = S.cur; try { S.pages.forEach(p => { S.cur = p.id; computeAll(p).leaves.forEach(l => tileHtml(l.node, l.rect)); }); } finally { S.cur = cur; } }
  function applyState(v) {
    const next = migrate(plainCopy(v));
    const prev = { S, sel, snap, focusId, u: undoStack.slice(), ul: undoLabels.slice(), r: redoStack.slice(), rl: redoLabels.slice(), ms: new Map(modelStore), mc: modelCur, mj: modelJson };
    S = next;
    try { probeState(); try { syncFieldFlags(); } catch (e) { /* Prüfung darf das Öffnen nie verhindern */ } sel = null; syncLatKey(); commit(); }
    catch (e) {
      S = prev.S; sel = prev.sel; snap = prev.snap; focusId = prev.focusId; undoStack = prev.u; undoLabels = prev.ul; redoStack = prev.r; redoLabels = prev.rl;
      modelStore.clear(); prev.ms.forEach((j, k) => modelStore.set(k, j)); modelCur = prev.mc; modelJson = prev.mj;
      try { syncLatKey(); persist(true); render(); syncUndoButtons(); } catch (x) { /* der alte Stand lief vorher, Anzeige folgt beim nächsten Zeichnen */ }
      throw e;
    }
  }
  // Öffentliche API für export.js
  window.MK = {
    askYes, askText,
    get state() { return S; }, set state(v) { applyState(v); },
    page, visuals, leaves, zones, computeAll, lattice, ui, ckSketchOpt, toast, findNode, insertEdge, mergeGutter, fmtOf, FORMAT_WISH, rebuildGrid, splitLeaf, removeLeaf, gridCheck, samplesOf, samplesOpt, catalog: CAT, persist, pageBg: PAGE_BG, pageBgOf, isDark, analysisOf, navPosOf, navNames, roleOf, PAGE_ROLES, typo, tileScale, a11yFindings, primaryMeasure, fieldInfo, seedOf, anti: ANTI,
    fieldStatus, refMismatch, sketchScenario, basisOfName, syncFieldFlags,
    effScen, sketchOpts, tileSvg, denebCtx, denebFields, denebNotes, setDeneb, headInChart, chipRoles, sketchInfo, tileGeom, placeholderChips, hasChips: hasChipsOf,
    // Zielmodus, gespeicherte Filter und Bühne (appmode.js, stage.js)
    TARGETS, pixelDefault, ask, applyTemplate, commit, render, gotoPage, burgerOn, chipsOn, togglePresent, fitZoom, showTab, uid,
    // Einrichten-Modus, Typauswahl und Ansichten einer Seite (ab 0.8.0)
    focusTile, unfocusTile, get focusId() { return focusId; }, get sel() { return sel; }, openCatalog, selectTile, viewFamily, addView, dropView,
    setLang, get lang() { return I18N.lang; }, copyText, tileInk, filterFill,
    // Oberflächen-Stile und Schrift automatisch (0.15.0)
    surface: { IDS: SURFACE_IDS, of: surfaceOf, apply: applySurface, id: surfaceId, contrast: surfaceContrast, art: surfaceArt, preset: (id, d) => (SURFACES[id] ? SURFACES[id](d || S.design) : null) }, typoMode, autoTileScale,
    ingestTmdlFiles, setPages, setKind, historyStats,
    // Einstieg „Bestehendes Projekt“ (standards.js, 0.16.0): Seiten ins Pixelraster, ohne commit (der Aufrufer macht einen Schritt daraus).
    // pageIds: nur diese Seiten umstellen, die übrigen bleiben pixelgleich (ohne Liste alle). Ist das Raster noch aus, gilt die Liste
    // nicht: das Raster gilt für den ganzen Bericht, eine nicht umgestellte Seite würde sonst beim Einschalten wandern.
    toLattice: pageIds => toLatticePages(true, Array.isArray(pageIds) && latticeOn() ? S.pages.filter(p => pageIds.indexOf(p.id) >= 0) : undefined),
    // Template-Modus der Visuals (templates-visuals.js, ab 0.11.0): Kachel-Visual aus Vorlagenangaben bauen (roleRefs gegen das Modell)
    normVisual,
    // Start-Assistent (ab 0.12.0): Seitenbaum wie eine Vorlage anlegen (IDs, Felder gegen das Modell, Standardtexte markiert)
    layoutOf: tree => markTemplate(ensureIds(tree)),
    // Einstieg (0.13.2): „Weiterarbeiten" nur, wenn der Stand mehr ist als ein frisches Projekt (markClean zählt hier nicht)
    isPristine: () => isPristine(),
    markClean() { cleanPrint = fingerprint(S); }, isUnchanged() { return (cleanPrint !== null && cleanPrint === fingerprint(S)) || isPristine(); },
    // ensureIds wie in load(): erst mit gesetztem S werden die Vorlagenfelder gebunden (sonst fehlt visual.roles)
    // Der Verlauf beginnt neu; commit() legt danach den Stand vor „Neu" als einen Schritt ab, Strg+Z holt ihn also zurück.
    // Das geladene Modell gehört zum Arbeitsplatz, nicht zum Bericht: „Neu" behält es (Review 09.10., R5: TMDL-Import war sonst still weg)
    // build(S): Start-Assistent (0.12.0) richtet den frischen Stand vor dem commit ein, so bleibt es ein Rückgängig-Schritt
    // reset({ clearModel: true }): neues Projekt ohne das bisherige Modell (Einstieg gegen ein anderes Projekt); reset(build, opts) und reset({ build }) gehen auch
    reset(a, b) { const opts = (typeof a === 'function' ? b : a) || {}, build = typeof a === 'function' ? a : opts.build; const keep = S && !opts.clearModel ? { model: S.model, demoId: S.demoId } : null; S = defaultState(); if (opts.clearModel) S.model = { tables: [], source: '' }; if (keep && keep.model) { S.model = keep.model; if (keep.demoId) S.demoId = keep.demoId; } S.pages.forEach(p => markTemplate(ensureIds(p.layout))); if (typeof build === 'function') build(S); syncFieldFlags(); sel = null; syncLatKey(); undoDropped = undoStack.length ? 'new' : undoDropped; undoStack = []; undoLabels = []; redoStack = []; redoLabels = []; commit(); syncUndoButtons(); },
  };

  { const vEl = $('#mkVersion'); if (vEl) vEl.textContent = window.MK_VERSION; }
  // Start: läuft der gespeicherte Stand trotz Prüfung nicht durch (W15), wird er gesichert und ein frisches Projekt geöffnet
  const boot = () => { syncLatKey(); I18N.apply(document); snap = snapNow(); fitZoom(); render(); };
  load();
  try { boot(); } catch (e) { if (!loadRaw || loadNote) throw e; keepBroken(loadRaw); freshState(); boot(); }
  syncUndoButtons();
  if (loadNote) setTimeout(() => toast(loadNote, 10000), 600);
})();
