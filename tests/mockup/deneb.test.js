#!/usr/bin/env node
'use strict';
/* Deneb-Kacheln im echten Tool: alle Arten aus MK_DENEB.MAP zeichnen eine echte Vorschau (sechs je Seite), Einstellungen
   per Klick, Arbeitsbereich, Vollbild, PNG, Export mit deneb-visuals.json (jede Spezifikation kompiliert und zeichnet), Englisch.

   node tests/mockup/deneb.test.js [--quiet] */
const path = require('path');
const { REPO, suite, loadPlaywright, startServer } = require('./lib/env');
const { openTool } = require('./lib/browser');
const S = suite('deneb');

(async () => {
  let pw; try { pw = loadPlaywright(); } catch (e) { S.ok(false, 'Playwright verfügbar', e.message); S.done(); return; }
  const srv = await startServer(REPO); const browser = await pw.chromium.launch();
  try {
    const { page, log } = await openTool(browser, srv.url);
    await page.evaluate(() => { localStorage.setItem('mockupkitchen.start.v1', 'off'); });
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => window.MK && window.MK_EXPORT && window.MK_DENEB);
    page.setDefaultTimeout(10000);

    S.section('Vorschau');
    const kinds = await page.evaluate(async () => {
      const NM = { category: 'Region', series: 'Produktgruppe', subcategory: 'Kanal', ac: 'Umsatz AC', ref: ['Umsatz PL', 'Umsatz PY'], fc: 'Umsatz FC', rows: ['Position', 'Unterposition'], indicator: 'Umsatz AC', goal: ['Umsatz PL', 'Umsatz PY'], x: 'Marktanteil', y: 'Wachstum', size: 'Umsatz AC', share: 'Anteil', parent: 'Oberposition', start: 'Beginn', end: 'Ende' };
      const TIME = 'columns kombi colline absvar relvar line varint fan zchart multiples stockflow areastack cumline lineidx scatpath sparktable'.split(' ');
      const S = MK.state, kinds = Object.keys(window.MK_DENEB.MAP);
      const leafs = kinds.map(k => {
        const def = MK.catalog.byId[k], v = { kind: k, engine: 'deneb', title: 'Test ' + k, sub: '2026', roles: {} };
        MK.catalog.rolesFor(def, v).forEach(r => {
          let l = [].concat(r.key === 'category' && TIME.includes(k) ? 'Monat' : NM[r.key] || []).slice(0, r.max); if (k === 'stockflow' && r.key === 'series') l = ['Flussart'];
          if (l.length && (r.req || ['ref', 'goal', 'size', 'share', 'series', 'rows'].includes(r.key))) v.roles[r.key] = l.map(x => ({ table: 'Fakt', name: x, kind: r.kind === 'any' ? 'column' : r.kind, isNew: true }));
        });
        return { type: 'leaf', visual: MK.normVisual(v) };
      });
      const row = a => ({ type: 'split', dir: 'row', children: a.map(node => ({ size: 1, node })) });
      const first = MK.page(); S.pages = [];
      for (let i = 0; i < leafs.length; i += 6) S.pages.push(Object.assign({}, first, { id: MK.uid(), name: 'Seite ' + (i / 6 + 1), layout: MK.layoutOf({ type: 'split', dir: 'col', children: [{ size: 1, node: row(leafs.slice(i, i + 3)) }, { size: 1, node: row(leafs.slice(i + 3, i + 6)) }] }) }));
      S.cur = S.pages[0].id; MK.commit(); await window.MK_DENEB.load(); return kinds;
    });
    S.ok(kinds.length === 42, '42 Arten mit Vorlage', kinds.length);
    const n = Math.ceil(kinds.length / 6); const bad = [];
    for (let i = 0; i < n; i++) {
      await page.evaluate(i => { MK.state.cur = MK.state.pages[i].id; MK.commit(); }, i);
      const want = Math.min(6, kinds.length - i * 6);
      await page.waitForFunction(w => document.querySelectorAll('#page .tile svg[data-dnb-ok]').length === w, want, { timeout: 15000 }).catch(() => bad.push('Seite ' + (i + 1)));
    }
    S.ok(!bad.length, 'alle Arten zeichnen eine echte Vorschau', bad.join(', '));

    S.section('Export');
    const ex = await page.evaluate(async () => {
      const EX = window.MK_EXPORT, spec = EX.buildSpec(); await EX.ready(spec); const files = EX.textFiles(spec); const f = files.find(x => x[0] === 'deneb-visuals.json');
      const doc = f ? JSON.parse(f[1]) : null; const err = [];
      const all = spec.pages.flatMap(p => p.visuals).filter(v => v.engine === 'deneb');
      for (const x of doc ? doc.visuals : []) {
        try {
          const vg = window.vegaLite.compile(JSON.parse(JSON.stringify(Object.assign({}, x.spec, { width: 300, height: 200 }))), { config: x.config }).spec;
          await new window.vega.View(window.vega.parse(vg, null, { ast: true }), { expr: window.vega.expressionInterpreter, renderer: 'none' }).runAsync();
        } catch (e) { err.push(x.kind + ': ' + e.message); }
        // Jedes gebundene Feld kommt unter seinem Anzeigenamen in der Spezifikation vor
        const t = JSON.stringify(x.spec); x.fields.forEach(q => { if (!t.includes(JSON.stringify(q.name).slice(1, -1))) err.push(x.kind + ': Feld ' + q.name + ' fehlt'); });
      }
      return { hash: doc && doc.specHash === spec.meta.specHash, n: doc ? doc.visuals.length : 0, open: all.filter(v => !v.deneb.complete).map(v => v.kind + '(' + v.deneb.missing + ')'), all: all.length, err, issues: spec.issues.filter(i => /DENEB/.test(i.code)).length };
    });
    S.ok(ex.all === 42 && ex.n + ex.open.length === 42, 'Block deneb an allen Kacheln, Datei für alle vollständigen (' + ex.n + ')', JSON.stringify(ex));
    S.ok(ex.open.length === 0, 'alle Pflichtfelder gefunden', ex.open.join(', '));
    S.ok(ex.hash, 'specHash der Datei gleich dem der Spec');
    S.ok(!ex.err.length, 'jede Spezifikation kompiliert und läuft (ohne eval)', ex.err.slice(0, 5).join(' | '));
    await page.click('#btnExport'); await page.waitForSelector('#dlgExport[open] #expTabs [data-exp="deneb"]:not([hidden])');
    await page.click('#expTabs [data-exp="deneb"]');
    S.ok(/"visuals"/.test(await page.textContent('#expOut')), 'Reiter deneb-visuals.json zeigt den Inhalt');
    await page.keyboard.press('Escape');

    S.section('Einstellungen');
    await page.evaluate(() => { MK.state.cur = MK.state.pages[0].id; MK.commit(); });
    await page.waitForFunction(() => document.querySelectorAll('#page .tile svg[data-dnb-ok]').length === 6);
    await page.click('#page .tile >> nth=0');
    const sel = '[data-dnp="titleMode"]';
    await page.waitForSelector(sel, { state: 'attached' });
    const leafId = await page.evaluate(() => MK.sel);
    await page.evaluate(s => { const x = document.querySelector(s); for (let d = x.closest('details'); d; d = d.parentElement.closest('details')) d.open = true; }, sel);
    await page.selectOption(sel, 'chart');
    await page.waitForFunction(id => { const g = document.querySelector('#page .tile[data-leaf="' + id + '"] svg[data-dnb-ok]'); return g && /Test /.test(g.textContent); }, leafId, { timeout: 8000 }).catch(() => {});
    const st1 = await page.evaluate(id => { const l = MK.leaves(MK.page().layout).find(x => x.id === id), g = document.querySelector('#page .tile[data-leaf="' + id + '"] svg'); return { p: l.visual.denebProps, inChart: /Test /.test(g ? g.textContent : ''), leg: !!document.querySelector('[data-dnp="legend"]'), v: MK_EXPORT.buildSpec().pages[0].visuals.find(v => v.kind === l.visual.kind) }; }, leafId);
    S.ok(st1.p && st1.p.titleMode === 'chart' && st1.inChart, 'Titel im Chart: Vorschau zeigt ihn', JSON.stringify(st1.p));
    S.ok(st1.leg, 'Legende erscheint als weitere Einstellung');
    S.ok(!st1.v.title && !st1.v.subtitle && st1.v.deneb.options.titelZeigen === true, 'Kachelkopf in der Spec leer, kein doppelter Titel', st1.v.title + '|' + st1.v.subtitle);
    await page.selectOption('[data-dnp="palette"]', 'barrierearm');
    S.ok(await page.evaluate(() => MK_EXPORT.buildSpec().pages[0].visuals.some(v => v.deneb && v.deneb.options.palette === 'barrierearm')), 'Farbwahl steht in der Spec');

    S.section('Arbeitsbereich, Vollbild, PNG');
    const shots = process.env.MK_SHOTS;
    await page.evaluate(id => window.MK_STUDIO.open(id), leafId);
    await page.waitForFunction(() => document.querySelector('dialog.studio[open] svg[data-dnb-ok]'), null, { timeout: 10000 }).then(() => S.ok(true, 'Arbeitsbereich zeigt das Chart'), e => S.ok(false, 'Arbeitsbereich zeigt das Chart', e.message.slice(0, 80)));
    S.ok(/ChartKitchen für Deneb/.test(await page.evaluate(() => document.querySelector('dialog.studio').innerHTML)), 'Arbeitsbereich nennt die Vorlage');
    if (shots) await page.screenshot({ path: path.join(shots, 'studio.png') });
    await page.evaluate(() => document.querySelector('dialog.studio').close());
    await page.evaluate(id => { window.MK_STAGE.openFocus(id); }, leafId);
    await page.waitForTimeout(900);
    const big = await page.evaluate(() => { const g = [...document.querySelectorAll('svg[data-dnb-ok]')].map(x => x.getBoundingClientRect()).sort((a, b) => b.width - a.width)[0]; return g ? [Math.round(g.width), Math.round(g.height)] : null; });
    S.ok(big && big[0] > 450, 'Vollbild zeichnet größer neu', JSON.stringify(big));
    if (shots) await page.screenshot({ path: path.join(shots, 'vollbild.png') });
    await page.keyboard.press('Escape');

    S.section('Bildspeicher');
    // Ein aus dem Speicher verdrängtes Bild (Grenze 240) wird beim nächsten Anzeigen neu gezeichnet statt Skizze zu bleiben
    const mem = await page.evaluate(async () => {
      const v = { kind: 'columns', engine: 'deneb', title: 'A', roles: { category: [{ table: 'F', name: 'Monat', kind: 'column' }], ac: [{ table: 'F', name: 'AC', kind: 'measure' }] } };
      const c = MK.denebCtx(MK.normVisual(JSON.parse(JSON.stringify(v))), 120, 80), ok = s => /data-dnb-ok/.test(s);
      const get = w => MK_DENEB.svg(v, c, w, 80, 'mem', () => '<svg data-sk="1"></svg>', true);
      get(120); await MK_DENEB.flush(); const first = ok(get(120));
      for (let i = 1; i <= 245; i++) get(120 + i);
      await MK_DENEB.flush(); const evicted = !ok(get(120));
      await MK_DENEB.flush(); return { first, evicted, again: ok(get(120)) };
    });
    S.ok(mem.first && mem.evicted && mem.again, 'verdrängtes Bild wird neu gezeichnet', JSON.stringify(mem));

    S.section('Englisch');
    await page.evaluate(() => { MK.setLang('en'); MK.commit(); });
    await page.waitForTimeout(400);
    await page.waitForFunction(() => document.querySelectorAll('#page .tile svg[data-dnb-ok]').length === 6, null, { timeout: 15000 });
    const en = await page.evaluate(() => { const s = MK_EXPORT.buildSpec(); return { l: s.pages[0].visuals[0].deneb.options.sprache, raw: /\bdn\.[a-z]/.test(document.body.innerText) }; });
    S.ok(en.l === 'en' && !en.raw, 'Vorlagen und Texte auf Englisch', JSON.stringify(en));
    if (shots) await page.screenshot({ path: path.join(shots, 'englisch.png') });
    S.ok(!log.errors.length, 'keine Konsolenfehler', log.errors.slice(0, 3).join(' | '));
    S.ok(!log.foreign.length && !log.failed.length, 'keine fremden oder fehlgeschlagenen Anfragen', log.foreign.concat(log.failed).slice(0, 3).join(' | '));
  } finally { await browser.close(); await srv.close(); }
  S.done();
})().catch(e => { S.ok(false, 'Ablauf ohne Ausnahme', e.stack); S.done(); });
