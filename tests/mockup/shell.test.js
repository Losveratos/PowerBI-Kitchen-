#!/usr/bin/env node
'use strict';
/* Rahmen der Oberfläche (assets/mockup/shell.js, ab 0.18.0): Leisten, Ein- und Ausklappen, „Mehr“. Playwright, rund 15 s.
   Die Seite hat eingeklappt den Platz, Kachelklick öffnet Format (Doppelklick nicht), rechts höchstens ein Bereich, nach dem
   Einlesen ist alles zu, „Nur Seite“ und zurück, Wahl bleibt beim Neuladen, Tasten und Fokus, 390 px ohne Überlauf, Tour-Ziele.
   node tests/mockup/shell.test.js [--quiet] [--headed] */
const { suite, loadPlaywright, startServer } = require('./lib/env');
const B = require('./lib/browser');
const S = suite('shell');

(async () => {
  let pw; try { pw = loadPlaywright(); } catch (e) { S.skipped('Playwright fehlt: ' + e.message.split('\n')[0]); return S.done(); }
  const browser = await pw.chromium.launch({ headless: !process.argv.includes('--headed') });
  const srv = await startServer();
  const open = async (w, h) => {
    const r = await B.openTool(browser, srv.url, { viewport: { width: w, height: h } });
    await r.page.setViewportSize({ width: w, height: h });
    await r.page.waitForTimeout(400);
    await r.page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
    return r;
  };
  const st = page => page.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(), v = s => getComputedStyle(document.querySelector(s)).display !== 'none'; return { l: MK_SHELL.left, r: MK_SHELL.right, page: Math.round(r('#page').width), top: Math.round(r('.topbar').height), model: v('.panel.left'), props: v('.panel.right'), over: document.documentElement.scrollWidth - innerWidth }; });
  const TILE = '#page .tile[data-leaf]', AT = { position: { x: 30, y: 45 } };
  try {
    S.section('1270 px: Platz für die Seite');
    {
      const { ctx, page, log } = await open(1270, 744);
      await page.evaluate(() => { MK_SHELL.openLeft(false); MK_SHELL.closeRight(); }); await page.waitForTimeout(100);
      let a = await st(page);
      S.ok(!a.model && !a.props && a.page > 1000 && a.top < 60 && a.over <= 0, 'eingeklappt: Seite über 1000 px breit, Kopfleiste eine Zeile', JSON.stringify(a));
      await page.evaluate(() => window.dispatchEvent(new Event('mk:imported')));   // wie nach dem Einlesen: Kachelklick darf Format öffnen
      await page.click(TILE, AT); await page.waitForTimeout(600);
      a = await st(page);
      S.ok(a.r === 'props' && a.props && a.page > 700, 'Klick auf eine Kachel öffnet Format', JSON.stringify(a));
      await page.click('#btnRailProps'); await page.click(TILE, AT); await page.waitForTimeout(600);
      S.ok((await st(page)).r === null, 'selbst geschlossen: Kachelklick öffnet Format nicht wieder');
      await page.click('#btnRailModel'); await page.click('#btnRailProps');
      a = await st(page); S.ok(a.model && a.props, 'Modell und Format zusammen', JSON.stringify(a));
      await page.click('#btnOnly'); a = await st(page); await page.click('#btnOnly'); const b = await st(page);
      S.ok(!a.model && !a.props && b.model && b.props, '„Nur Seite“ klappt alles ein, nochmal holt es zurück');
      await page.evaluate(() => MK.setPages(JSON.parse(JSON.stringify(MK.state.pages)))); await page.waitForTimeout(150);
      a = await st(page); S.ok(!a.model && !a.props, 'nach dem Einlesen eines Projekts ist alles eingeklappt');
      await page.dblclick(TILE, AT); await page.waitForTimeout(600);
      S.ok(await page.evaluate(() => MK_SHELL.right === null && !!document.querySelector('dialog[open]')), 'Doppelklick öffnet den Visual-Dialog, die Seite bleibt liegen');
      await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
      // Zusatzbereich (Claude-App): rechts immer nur einer
      const x = await page.evaluate(() => { const e = document.createElement('aside'); e.className = 'mk-side'; e.id = 'zz'; e.hidden = true; document.querySelector('.app').append(e); const ev = []; MK_SHELL.add({ id: 'zz', el: e, btnId: 'btnZz', icon: '', width: 360, label: () => 'Zz', onOpen: p => ev.push('auf:' + p), onClose: n => ev.push('zu:' + n) }); MK_SHELL.openRight('props'); MK_SHELL.openRight('zz'); const p = getComputedStyle(document.querySelector('.panel.right')).display; MK_SHELL.openRight('props'); return { ev, p, ex: document.getElementById('btnZz').getAttribute('aria-expanded') }; });
      S.ok(x.ev.join() === 'auf:props,zu:props' && x.p === 'none' && x.ex === 'false', 'rechts höchstens ein Bereich', JSON.stringify(x));
      // Menü und Fokus
      await page.click('#btnMenu');
      const m = await page.evaluate(() => ({ ids: ['btnNew', 'btnOpen', 'btnImportTmdl', 'btnSimple'].every(i => document.querySelector('#mkMore #' + i)), f: document.querySelector('#mkMore').contains(document.activeElement) }));
      await page.keyboard.press('ArrowDown'); await page.keyboard.press('Escape');
      S.ok(m.ids && m.f && await page.evaluate(() => document.querySelector('#mkMore').hidden && document.activeElement.id === 'btnMenu'), '„Mehr“: Inhalt, Pfeiltasten, Esc schließt und gibt den Fokus zurück');
      await page.evaluate(() => MK_SHELL.openRight('props')); await page.focus('.panel.right .mk-fold'); await page.keyboard.press('Enter');
      S.ok(await page.evaluate(() => MK_SHELL.right === null && document.activeElement.id === 'btnRailProps'), '» per Tastatur: Fokus geht an den Knopf der Leiste');
      await page.click('#btnPresent'); await page.waitForTimeout(150);
      S.ok(await page.evaluate(() => Array.from(document.querySelectorAll('.mk-rail')).every(r => getComputedStyle(r).display === 'none')), 'Präsentieren ohne Leisten');
      await page.keyboard.press('Escape');
      const en = await page.evaluate(() => { const b = document.querySelector('#btnLang'); if (b) b.click(); const r = [document.querySelector('#btnRailModel .lb').textContent, document.querySelector('#btnOnly .lb').textContent, document.querySelector('#btnMenu .lb').textContent].join(); if (b) b.click(); return [r, document.querySelector('#btnOnly .lb').textContent]; });
      S.ok(en.some(x => /Model|Page only/.test(x)) && en.some(x => /Nur Seite/.test(x)), 'Sprachwechsel auch in den Leisten', JSON.stringify(en));
      S.ok(!log.errors.length, 'keine Konsolenfehler', log.errors.join(' | ')); await ctx.close();
    }
    S.section('390 px');
    {
      const { ctx, page, log } = await open(390, 800);
      if (await page.isVisible('#mobileGo').catch(() => false)) await page.click('#mobileGo');
      await page.evaluate(() => { MK_SHELL.openLeft(false); MK_SHELL.closeRight(); }); const a = await st(page);
      await page.click('#btnRailModel'); const b = await st(page); await page.click('#btnRailProps'); const c = await st(page);
      S.ok(a.over <= 0 && b.over <= 0 && c.over <= 0 && b.page === a.page && b.model && !c.model && c.props, 'kein Überlauf, Bereiche liegen über der Seite, immer nur einer', JSON.stringify([a, b, c]));
      S.ok(!log.errors.length, 'keine Konsolenfehler', log.errors.join(' | ')); await ctx.close();
    }
  } catch (e) { S.crash(e); }
  finally { await browser.close(); await srv.close(); }
  S.done();
})();
