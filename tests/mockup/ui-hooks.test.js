#!/usr/bin/env node
'use strict';
/* Feste Haken des Kerns für die Claude-App und das Tour-Angebot (Review D1, W17).
   Playwright, Chromium headless, rund 20 s.

   A  Datenschutz-Haken: help.body trägt <span data-mk-priv="local"> um „Alles bleibt in deinem Browser.“, about.body
      <div data-mk-priv="storage"> um den Abschnitt „Speicherort“ (Überschrift und Text), in DE und EN; sichtbarer Text unverändert,
      die Attribute kommen im Dialog an (nichts filtert sie)
   B  Tour-Angebot: rückt neben ein angedocktes Panel (--mk-dock-right), die Tourkarte ebenso; geht nach der ersten echten
      Aktion im Editor (Kachel gewählt, Visual gesetzt) von selbst und kommt dann nicht mehr von allein (W17);
      MK_TOUR.offer() (Start-Assistent) bietet weiter an
   C  Live-Spec: MK_EXPORT.buildSpec({ live: true }) schreibt meta.addOnly false für eingelesene Seiten (Live am eigenen PBIP
      mit Sicherung), true sobald eine Seite gerahmt ist; specHash gleich

   node tests/mockup/ui-hooks.test.js [--quiet] [--headed] */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { REPO, suite, loadPlaywright, startServer } = require('./lib/env');
const B = require('./lib/browser');

const S = suite('ui-hooks');

(async () => {
  // ------------------------------------------------------------ A · Wörterbuch
  S.section('A · Datenschutz-Haken im Wörterbuch');
  {
    const ctx = { console, localStorage: { getItem: () => null, setItem() {} }, document: { documentElement: { setAttribute() {} } } };
    ctx.window = ctx; vm.createContext(ctx);
    for (const f of ['i18n.js', 'i18n-app.js']) vm.runInContext(fs.readFileSync(path.join(REPO, 'assets', 'mockup', f), 'utf8'), ctx, { filename: f });
    const d = ctx.MK_I18N.dict, n = (s, rx) => (String(s).match(rx) || []).length;
    const want = { de: ['Alles bleibt in deinem Browser.', 'Speicherort', 'Grenzen'], en: ['Everything stays in your browser.', 'Where your data lives', 'Limits'] };
    for (const l of ['de', 'en']) {
      const help = d[l]['help.body'], about = d[l]['about.body'], [sent, head, next] = want[l];
      S.ok(n(help, /data-mk-priv=/g) === 1 && help.includes('<span data-mk-priv="local">' + sent + '</span>'), l + ': help.body mit genau einem Haken um den Satz');
      S.ok(n(about, /data-mk-priv=/g) === 1 && about.includes('<div data-mk-priv="storage"><h3>' + head + '</h3>') && /<\/p><\/div><h3>/.test(about) && about.includes('</div><h3>' + next + '</h3>'),
        l + ': about.body mit dem Abschnitt „' + head + '“ im Haken, bis vor „' + next + '“');
    }
  }

  let pw; try { pw = loadPlaywright(); } catch (e) { S.skipped('Playwright fehlt: ' + e.message.split('\n')[0]); return S.done(); }
  const browser = await pw.chromium.launch({ headless: !process.argv.includes('--headed') });
  const srv = await startServer();
  try {
    // ------------------------------------------------------------ A · im Dialog
    S.section('A · Datenschutz-Haken im Dialog');
    {
      const { ctx, page, log } = await B.openTool(browser, srv.url);
      await page.waitForTimeout(500);
      const read = () => page.evaluate(() => {
        const help = document.querySelector('#dlgHelp .dlg-body'), about = document.querySelector('#dlgAbout .dlg-body');
        const loc = help && help.querySelector('[data-mk-priv="local"]'), st = about && about.querySelector('[data-mk-priv="storage"]');
        return { loc: loc && loc.textContent, locTag: loc && loc.tagName, locP: !!(loc && loc.closest('p')),
          stHead: st && st.firstElementChild && st.firstElementChild.tagName + ':' + st.firstElementChild.textContent,
          stText: st && st.textContent, after: st && st.nextElementSibling && st.nextElementSibling.textContent,
          aboutText: about && about.textContent };
      });
      const de = await read();
      S.ok(de.loc === 'Alles bleibt in deinem Browser.' && de.locTag === 'SPAN' && de.locP, 'DE: Hilfe zeigt den Satz im Haken, im selben Absatz', JSON.stringify(de).slice(0, 300));
      S.ok(de.stHead === 'H3:Speicherort' && /Local Storage/.test(de.stText) && de.after === 'Grenzen', 'DE: Über zeigt „Speicherort“ samt Text im Haken', JSON.stringify(de).slice(0, 300));
      S.ok(/LizenzMockupKitchen.*SpeicherortAlles bleibt in deinem Browser\. Der Entwurf.*GrenzenSkizzen/.test(de.aboutText), 'DE: sichtbarer Text in gleicher Folge');
      await page.evaluate(() => MK.setLang('en')); await page.waitForTimeout(200);
      const en = await read();
      S.ok(en.loc === 'Everything stays in your browser.' && en.locP, 'EN: help sentence inside the hook', JSON.stringify(en).slice(0, 300));
      S.ok(en.stHead === 'H3:Where your data lives' && /local storage/.test(en.stText) && en.after === 'Limits', 'EN: about section inside the hook', JSON.stringify(en).slice(0, 300));
      S.ok(!log.errors.length, 'A: keine Konsolenfehler', log.errors.join(' | '));
      await ctx.close();
    }

    // ------------------------------------------------------------ B · Tour-Angebot
    S.section('B · Tour-Angebot (Dock, W17)');
    const fresh = async () => {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'de-DE' });
      await ctx.addInitScript(() => { try { localStorage.setItem('mockupkitchen.start.v1', 'off'); } catch (e) { /* ohne Speicher */ } });
      const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
      await page.goto(srv.url + 'mockup-kitchen.html', { waitUntil: 'load' });
      await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
      return { ctx, page, errs };
    };
    const offer = page => page.evaluate(() => { const o = document.querySelector('.mkt-offer'); if (!o) return null; const r = o.getBoundingClientRect(); return { right: Math.round(r.right), vis: !o.classList.contains('hidden'), vw: innerWidth }; });
    {
      const { ctx, page, errs } = await fresh();
      await page.waitForSelector('.mkt-offer:not(.hidden)', { timeout: 4000 }).catch(() => {});
      await page.waitForTimeout(300);
      const o0 = await offer(page);
      S.ok(o0 && o0.vis && o0.right === o0.vw - 16, 'B: Angebot erscheint unten rechts', JSON.stringify(o0));
      await page.evaluate(() => document.documentElement.style.setProperty('--mk-dock-right', '360px'));
      const o1 = await offer(page);
      S.ok(o1 && o1.right === o1.vw - 16 - 360, 'B: angedocktes Panel (--mk-dock-right): Angebot rückt links daneben', JSON.stringify(o1));
      // erste echte Aktion: Kachel wählen
      await page.click('#page [data-leaf]');
      await page.waitForTimeout(400);
      S.ok(!(await offer(page)), 'B: Kachel gewählt: Angebot geht von selbst (W17)');
      const ls = await page.evaluate(() => localStorage.getItem('mockupkitchen.tour.v1'));
      S.ok(ls === null, 'B: dabei nichts gemerkt (der nächste Besuch darf wieder anbieten)', String(ls));
      // Start-Assistent bietet ausdrücklich an: das gilt weiter
      await page.evaluate(() => { MK.selectTile(null); window.MK_TOUR.offer(); }); await page.waitForTimeout(200);
      const o2 = await offer(page);
      S.ok(o2 && o2.vis, 'B: MK_TOUR.offer() bietet nach der Aktion weiter an', JSON.stringify(o2));
      // Tourkarte neben dem Panel
      await page.evaluate(() => window.MK_TOUR.start('essentials')); await page.waitForTimeout(700);
      const card = await page.evaluate(() => { const c = document.querySelector('.mkt-card'); if (!c) return null; const r = c.getBoundingClientRect(); return { right: Math.round(r.right), vw: innerWidth }; });
      S.ok(card && card.right <= card.vw - 360, 'B: Tourkarte bleibt links vom angedockten Panel', JSON.stringify(card));
      await page.evaluate(() => window.MK_TOUR.stop());
      S.ok(!errs.length, 'B: keine Seitenfehler', errs.join(' | '));
      await ctx.close();
    }
    {
      // Visual gesetzt, bevor das Angebot kommt: es kommt gar nicht
      const { ctx, page, errs } = await fresh();
      await page.evaluate(() => { const l = MK.leaves(MK.page().layout).find(x => !x.visual || x.visual.kind !== 'card'); MK.findNode(l.id).node.visual = MK.normVisual({ kind: 'card' }); MK.commit(); MK.selectTile(null); });
      await page.waitForTimeout(1800);
      S.ok(!(await offer(page)), 'B: Visual gesetzt vor dem Angebot: kein Angebot (W17)');
      S.ok(!errs.length, 'B: keine Seitenfehler (2)', errs.join(' | '));
      await ctx.close();
    }
    // ------------------------------------------------------------ C · Live-Spec und meta.addOnly
    S.section('C · Live-Spec: meta.addOnly false am eigenen PBIP');
    {
      const { ctx, page } = await B.openTool(browser, srv.url);
      await page.waitForTimeout(300);
      const r = await page.evaluate(() => {
        const out = {};
        out.plain = [window.MK_EXPORT.buildSpec().meta.addOnly, window.MK_EXPORT.buildSpec({ live: true }).meta.addOnly];
        MK.page().pbir = { page: 'p1_alt' }; MK.commit();
        out.pbir = [window.MK_EXPORT.buildSpec().meta.addOnly, window.MK_EXPORT.buildSpec({ live: true }).meta.addOnly];
        MK.page().framedFrom = { name: 'Alt', page: 'p1_alt' }; delete MK.page().pbir; MK.commit();
        out.framed = [window.MK_EXPORT.buildSpec().meta.addOnly, window.MK_EXPORT.buildSpec({ live: true }).meta.addOnly];
        out.hash = window.MK_EXPORT.buildSpec().meta.specHash === window.MK_EXPORT.buildSpec({ live: true }).meta.specHash;
        return out;
      });
      S.ok(r.plain[0] === undefined && r.plain[1] === undefined, 'C: neuer Entwurf: kein addOnly, auch nicht live', JSON.stringify(r.plain));
      S.ok(r.pbir[0] === true && r.pbir[1] === false, 'C: eingelesene Seite: Export true, Live ausdrücklich false (bleibt bearbeitbar)', JSON.stringify(r.pbir));
      S.ok(r.framed[0] === true && r.framed[1] === true, 'C: gerahmte Seite: auch live true (Altbestand geschützt)', JSON.stringify(r.framed));
      S.ok(r.hash, 'C: specHash gleich mit und ohne live');
      await ctx.close();
    }
  } catch (e) { S.crash(e); }
  finally { await browser.close(); await srv.close(); }
  S.done();
})();
