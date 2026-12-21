/* MockupKitchen byDatenWG · Kachel-Optionen: Template-Schalter und bedingte Formatierung je Spalte.
 * Template-Modus als Schalter direkt in der Kachel: alle P&L- und ChartKitchen-Templates (MK_VTPL). Beim Wechsel bleiben gebundene
 * Felder, soweit die Rolle im Ziel-Template existiert, dazu eigener Titel und Workshop-Angaben. Tabellen bekommen je Spalte eine
 * Regel für bedingte Formatierung (analysis.columnFormats, exportiert in mockup-spec.json).
 * Small Multiples als Schalter an jeder Kachel mit Kategorieachse (analysis.smallMultiples + Rolle multiples).
 * API: window.MK_TILEOPT = { TABLE_KINDS, CF_RULES, switchTemplate(node, id), setSmallMultiples(v, on), multiplesToOption(node), tableColumns(v), setColumnFormats(v, list), templates() } */
(function () {
  'use strict';
  const MK = window.MK; if (!MK) return;
  const el = (tag, attrs, kids) => { const e = document.createElement(tag); Object.entries(attrs || {}).forEach(([k, v]) => { if (k === 'text') e.textContent = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v); }); (kids || []).forEach(c => c && e.append(c)); return e; };
  const L = () => ((window.MK_I18N && window.MK_I18N.lang) === 'en' ? 'en' : 'de');
  const ref = f => f.table + '[' + f.name + ']';
  const st = document.createElement('style'); st.textContent = ".mkx-row{display:flex;gap:4px;align-items:center}.mkx-row select{flex:1;min-width:0}.mkx-vt{margin-top:10px}.mkx-sm{margin-top:8px}.mkx-sm .hint{margin:4px 0 0}.mkx-sm .btn{margin-top:4px}.mkx-vt .hint{margin:4px 0 0}.mkx-cfrow{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:4px 6px;align-items:center;margin:0 0 6px}.mkx-cfrow input{grid-column:1/-1}.mkx-cfn{font:12px/1.3 'JetBrains Mono',monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}";
  document.head.append(st);
  // Template-Modus als Schalter direkt in der Kachel: alle P&L- und ChartKitchen-Templates (MK_VTPL), gebundene Felder bleiben,
  // soweit die Rolle im Ziel-Template existiert. Tabellen bekommen je Spalte eine Regel für bedingte Formatierung (analysis.columnFormats).
  const VT = window.MK_VTPL;
  const TABLE_KINDS = ['table', 'matrix', 'ckmatrix', 'sparktable', 'pnl', 'pnlmega', 'pnlbs', 'ckpnl', 'multirow'];
  const CF_RULES = ['dataBars', 'colorScale', 'icons', 'signColor', 'threshold', 'background', 'bold'];
  const CFT = {
    de: { vt: 'Template', vt_none: 'Kein Template (frei)', vt_prev: 'Vorheriges Template', vt_next: 'Nächstes Template', vt_set: 'Template {id}: {t}', vt_off: 'Template gilt erst mit Umsetzung {e}', vt_kept: ', {n} Felder übernommen',
      cf: 'Bedingte Formatierung je Spalte', cf_hint: 'Wird mit der Spec exportiert. dwg setzt die Regeln bei nativen Tabellen um, der Skill mockup-to-powerbi legt dafür eine Aufgabe an.', cf_none: 'keine', cf_note: 'Detail, z. B. rot unter 0, Ziel 95 %', cf_empty: 'Erst Felder binden, dann je Spalte eine Regel wählen.',
      dAbs: 'Δ absolut', dRel: 'Δ %',
      r_dataBars: 'Datenbalken', r_colorScale: 'Farbskala', r_icons: 'Symbole (Ampel)', r_signColor: 'Schrift nach Vorzeichen', r_threshold: 'Schwellwert hervorheben', r_background: 'Hintergrund nach Regel', r_bold: 'Fett (Summen)',
      sm: 'Small Multiples', sm_tip: 'Ein kleines Diagramm je Wert eines Feldes, alle mit gleicher Skala. Option für jedes Diagramm mit Kategorieachse.', sm_field: 'Feld in die Rolle „Small Multiples nach“ ziehen.', sm_conv: 'Als Option an Säulen umstellen', sm_convHint: 'Dieses Visual ist fest auf Small Multiples. Dieselbe Darstellung geht als Option an Säulen, Balken, Linie und den meisten anderen Diagrammen.', sm_done: 'Small Multiples sind jetzt eine Option der Säulen' },
    en: { vt: 'Template', vt_none: 'No template (free)', vt_prev: 'Previous template', vt_next: 'Next template', vt_set: 'Template {id}: {t}', vt_off: 'Template applies only with engine {e}', vt_kept: ', kept {n} fields',
      cf: 'Conditional formatting per column', cf_hint: 'Exported with the spec. dwg applies the rules to native tables, the mockup-to-powerbi skill creates a task for them.', cf_none: 'none', cf_note: 'Detail, e.g. red below 0, target 95 %', cf_empty: 'Bind fields first, then pick a rule per column.',
      dAbs: 'Δ absolute', dRel: 'Δ %',
      r_dataBars: 'Data bars', r_colorScale: 'Color scale', r_icons: 'Icons (traffic light)', r_signColor: 'Font color by sign', r_threshold: 'Highlight threshold', r_background: 'Background by rule', r_bold: 'Bold (totals)',
      sm: 'Small multiples', sm_tip: 'One small chart per value of a field, all on the same scale. Option for every chart with a category axis.', sm_field: 'Drag a field into the role “Small multiples by”.', sm_conv: 'Turn into an option on columns', sm_convHint: 'This visual is fixed to small multiples. The same view works as an option on columns, bars, line and most other charts.', sm_done: 'Small multiples are now an option on the columns' },
  };
  const ct = (k, v) => String((CFT[L()] || CFT.de)[k] || k).replace(/\{(\w+)\}/g, (_, x) => (v && v[x] != null ? v[x] : ''));
  const vtName = x => (x.visual === 'pnl' ? 'P&L' : 'ChartKitchen');
  const vtTitle = x => (x && x.title && (x.title[L()] || x.title.de)) || '';
  const vtList = () => (VT ? VT.list : []);
  function templates() { return vtList().map(x => ({ id: x.id, visual: vtName(x), kind: VT.map[x.id].kind, title: vtTitle(x), use: (x.use && (x.use[L()] || x.use.de)) || '' })); }

  // Wechselt das Template einer Kachel und behält gebundene Felder je Rolle, eigenen Titel und Workshop-Angaben
  function switchTemplate(node, id) {
    const old = node.visual || null; let kept = 0;
    if (!id) { if (old && old.vtpl) { const v = Object.assign({}, old); delete v.vtpl; node.visual = v; } return { visual: node.visual, kept }; }
    if (!VT || !VT.byId[id]) throw new Error('Template unbekannt: ' + id);
    const base = VT.tileOf(id); const def = MK.catalog.byId[base.kind];
    if (old && def) {
      const refs = Object.assign({}, base.roleRefs);
      def.roles.forEach(r => { const ok = ((old.roles || {})[r.key] || []).filter(f => r.kind === 'any' || f.kind === r.kind).slice(0, r.max); if (ok.length) { refs[r.key] = ok.map(f => f.table + '.' + f.name); kept += ok.length; } });
      base.roleRefs = refs;
      const oldTpl = old.vtpl && VT.byId[old.vtpl.id] ? vtTitle(VT.byId[old.vtpl.id]) : null;
      if (old.title && old.title !== oldTpl) base.title = old.title;
      ['notes', 'priority', 'status', 'link'].forEach(k => { if (old[k]) base[k] = old[k]; });
      // Small Multiples und Feldparameter sind Optionen jeder Kachel mit Kategorieachse: bleiben beim Wechsel, wenn das Ziel sie kann.
      // Aus dem festen Visual „Small Multiples“ wird die Facette (series) zur Rolle multiples.
      const oa = old.analysis || {}; const fromFixed = old.kind === 'multiples';
      if (MK.catalog.variantsFor(def) && (oa.smallMultiples || oa.fieldParam || fromFixed)) {
        const an = base.analysis = Object.assign({}, base.analysis || {});
        const mult = ((old.roles || {})[fromFixed ? 'series' : 'multiples'] || []).filter(f => f.kind === 'column').slice(0, 1);
        if (oa.smallMultiples || fromFixed) { an.smallMultiples = true; if (mult.length) { refs.multiples = mult.map(f => f.table + '.' + f.name); kept += 1; } }
        if (oa.fieldParam) { an.fieldParam = true; if (oa.fieldParamName) an.fieldParamName = oa.fieldParamName; }
      }
      const cf = old.analysis && old.analysis.columnFormats; if (cf && cf.length && TABLE_KINDS.includes(base.kind)) base.analysis = Object.assign(base.analysis || {}, { columnFormats: cf });
    }
    node.visual = MK.normVisual(base);
    return { visual: node.visual, kept };
  }

  // Festes Visual „Small Multiples“ (kind multiples) in Säulen mit der Option Small Multiples umbauen
  function multiplesToOption(node) {
    const v = node.visual; if (!v || v.kind !== 'multiples') return null;
    const r = v.roles || {}; const roles = {};
    ['category', 'ac', 'ref'].forEach(k => { if ((r[k] || []).length) roles[k] = r[k].slice(); });
    if ((r.series || []).length) roles.multiples = r.series.slice(0, 1);
    const nv = Object.assign({}, v, { kind: 'columns', roles, analysis: Object.assign({}, v.analysis || {}, { smallMultiples: true }) });
    delete nv.vtpl; node.visual = MK.normVisual(nv);
    return node.visual;
  }
  function setSmallMultiples(v, on) {
    const a = Object.assign({}, v.analysis || {}); if (on) a.smallMultiples = true; else delete a.smallMultiples; v.analysis = a;
    if (!on && v.roles && v.roles.multiples) delete v.roles.multiples;
    return !!on;
  }

  // Spalten einer Tabellenkachel: gebundene Felder in Rollen-Reihenfolge, bei Referenz zusätzlich die Abweichungsspalten
  function tableColumns(v) {
    const def = MK.catalog.byId[v.kind]; if (!def) return [];
    const cols = [];
    def.roles.forEach(r => ((v.roles || {})[r.key] || []).forEach(f => cols.push({ field: ref(f), label: f.name, kind: f.kind })));
    if (((v.roles || {}).ac || []).length && ((v.roles || {}).ref || []).length) { cols.push({ field: 'Δ abs', label: ct('dAbs'), kind: 'delta' }); cols.push({ field: 'Δ %', label: ct('dRel'), kind: 'delta' }); }
    return cols;
  }
  function setColumnFormats(v, list) {
    const clean = (list || []).filter(c => c && c.field && c.rule && CF_RULES.includes(String(c.rule))).map(c => Object.assign({ field: String(c.field), rule: String(c.rule) }, c.note ? { note: String(c.note) } : {}));
    const a = Object.assign({}, v.analysis || {}); if (clean.length) a.columnFormats = clean; else delete a.columnFormats; v.analysis = a;
    return clean;
  }

  function decorateInspector() {
    const ins = document.getElementById('insEl'); if (!ins || ins.querySelector('.mkx')) return;
    const id = MK.sel; const hit = id ? MK.findNode(id) : null; const node = hit && hit.node;
    if (!node || node.type !== 'leaf' || !node.visual) return;
    const v = node.visual; const pick = ins.querySelector('#btnPickType'); if (!pick) return;
    // Template-Schalter
    if (VT && VT.on && vtList().length) {
      const act = VT.activeOf(v); const cur = act ? act.id : (v.vtpl && v.vtpl.id) || '';
      const box = el('div', { class: 'field mkx mkx-vt' });
      box.append(el('label', { text: ct('vt') }));
      const sel = el('select', { class: 'ctl', 'aria-label': ct('vt') });
      sel.append(el('option', { value: '', text: ct('vt_none') }));
      ['pnl', 'chartkitchen'].forEach(vis => {
        const g = document.createElement('optgroup'); g.label = vis === 'pnl' ? 'P&L Statement byDatenWG' : 'ChartKitchen byDatenWG';
        vtList().filter(x => x.visual === vis).forEach(x => g.append(el('option', { value: x.id, text: x.id + ' · ' + vtTitle(x) })));
        sel.append(g);
      });
      sel.value = cur;
      const go = nid => { const r = switchTemplate(node, nid); MK.commit(); if (nid) MK.toast(ct('vt_set', { id: nid, t: vtTitle(VT.byId[nid]) }) + (r.kept ? ct('vt_kept', { n: r.kept }) : '')); };
      sel.addEventListener('change', () => go(sel.value));
      const ids = vtList().map(x => x.id);
      const step = d => { const i = ids.indexOf(sel.value); const n = i < 0 ? (d > 0 ? 0 : ids.length - 1) : (i + d + ids.length) % ids.length; go(ids[n]); };
      const row = el('div', { class: 'mkx-row' });
      row.append(el('button', { type: 'button', class: 'btn sm', title: ct('vt_prev'), 'aria-label': ct('vt_prev'), text: '◀', onclick: () => step(-1) }), sel, el('button', { type: 'button', class: 'btn sm', title: ct('vt_next'), 'aria-label': ct('vt_next'), text: '▶', onclick: () => step(1) }));
      box.append(row);
      if (v.vtpl && !act && VT.byId[v.vtpl.id]) box.append(el('p', { class: 'hint', text: ct('vt_off', { e: VT.byId[v.vtpl.id].visual === 'pnl' ? 'Custom (P&L)' : 'ChartKitchen' }) }));
      else if (act) box.append(el('p', { class: 'hint', text: (act.use && (act.use[L()] || act.use.de)) || '' }));
      pick.after(box);
    }
    // Small Multiples als Option direkt unter der Visual-Wahl, auch im einfachen Modus
    const def = MK.catalog.byId[v.kind];
    if (def && MK.catalog.variantsFor(def)) {
      const on = !!(v.analysis && v.analysis.smallMultiples);
      const box = el('div', { class: 'mkx mkx-sm' });
      const lab = el('label', { class: 'toggle', title: ct('sm_tip') }); const cb = el('input', { type: 'checkbox' }); cb.checked = on;
      lab.append(cb, document.createTextNode(' ▦ ' + ct('sm'))); box.append(lab);
      if (on && !((v.roles || {}).multiples || []).length) box.append(el('p', { class: 'hint', text: ct('sm_field') }));
      cb.addEventListener('change', () => { setSmallMultiples(v, cb.checked); MK.commit(); });
      (ins.querySelector('.mkx-vt') || pick).after(box);
    } else if (v.kind === 'multiples') {
      const box = el('div', { class: 'mkx mkx-sm' });
      box.append(el('p', { class: 'hint', text: ct('sm_convHint') }), el('button', { type: 'button', class: 'btn sm', text: ct('sm_conv'), onclick: () => { multiplesToOption(node); MK.commit(); MK.toast(ct('sm_done')); } }));
      (ins.querySelector('.mkx-vt') || pick).after(box);
    }
    // Spaltenformate
    if (TABLE_KINDS.includes(v.kind)) {
      const cols = tableColumns(v); const cur = (v.analysis && v.analysis.columnFormats) || [];
      const sec = el('div', { class: 'section mkx mkx-cf' });
      sec.append(el('h3', { text: ct('cf') }));
      if (!cols.length) sec.append(el('p', { class: 'hint', text: ct('cf_empty') }));
      const rows = [];
      cols.forEach(c => {
        const have = cur.find(x => x.field === c.field) || {};
        const r = el('div', { class: 'mkx-cfrow' });
        r.append(el('span', { class: 'mkx-cfn', title: c.field, text: (c.kind === 'measure' ? 'Σ ' : c.kind === 'delta' ? '' : '≡ ') + c.label }));
        const s = el('select', { class: 'ctl', 'aria-label': c.label });
        s.append(el('option', { value: '', text: ct('cf_none') })); CF_RULES.forEach(k => s.append(el('option', { value: k, text: ct('r_' + k) })));
        s.value = have.rule || '';
        const n = el('input', { class: 'ctl', placeholder: ct('cf_note'), 'aria-label': ct('cf_note') }); n.value = have.note || ''; n.hidden = !have.rule;
        r.append(s, n); rows.push({ c, s, n }); sec.append(r);
      });
      const save = () => { const keepOther = cur.filter(x => !cols.some(c => c.field === x.field)); setColumnFormats(v, keepOther.concat(rows.map(x => ({ field: x.c.field, rule: x.s.value, note: x.n.value.trim() })))); MK.commit({ keep: true }); };
      rows.forEach(x => { x.s.addEventListener('change', () => { x.n.hidden = !x.s.value; save(); }); x.n.addEventListener('change', save); });
      if (cols.length) sec.append(el('p', { class: 'hint', text: ct('cf_hint') }));
      const rolesSec = ins.querySelector('.role') && ins.querySelector('.role').closest('.section');
      if (rolesSec) rolesSec.after(sec); else ins.append(sec);
    }
  }
  const insWatch = document.getElementById('insEl');
  if (insWatch) { new MutationObserver(() => decorateInspector()).observe(insWatch, { childList: true }); decorateInspector(); }


  window.MK_TILEOPT = { TABLE_KINDS, CF_RULES, switchTemplate, setSmallMultiples, multiplesToOption, tableColumns, setColumnFormats, templates, decorate: decorateInspector };
})();
