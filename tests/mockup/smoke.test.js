#!/usr/bin/env node
'use strict';
/* Browser-Rauchtest für MockupKitchen (Playwright, Chromium headless, rund 20 s).

   A  DE · Einstieg → Assistent (Power BI, Vorgaben) → Anlegen → Export Power BI → ZIP
   B  EN · Sprache am Einstieg → Assistent (Fabric App, Handy) → Export App, keine rohen Schlüssel
   C  Einstieg „Direkt ins ganze Kitchen“, Neuladen bietet „Weiterarbeiten“ an, Sprachwechsel im Tool
   Überall: keine Konsolenfehler, keine Seitenfehler, keine 404, keine Anfrage an fremde Server, kein Verstoß gegen die
   Content Security Policy (securitypolicyviolation, ausführlich in csp.test.js).

   Die exportierten Specs landen unter tests/mockup/.artifacts/smoke/<fall>/ (gitignoriert); e2e-pbir.test.js
   erzeugt seine eigenen, ist also nicht auf diesen Lauf angewiesen.

   node tests/mockup/smoke.test.js [--quiet] [--headed] */

const fs = require('fs');
const path = require('path');
const { suite, loadPlaywright, startServer, artifactDir, mkVersion } = require('./lib/env');
const B = require('./lib/browser');
const { watchCsp, fmt } = require('./lib/csp');

const S = suite('smoke');
const VER = mkVersion();
const OUT = artifactDir('smoke');

const zipNames = file => { const buf = fs.readFileSync(file); const names = []; for (let i = 0; i + 30 < buf.length; i++) { if (buf.readUInt32LE(i) === 0x04034b50) { const n = buf.readUInt16LE(i + 26), x = buf.readUInt16LE(i + 28); names.push(buf.slice(i + 30, i + 30 + n).toString('utf8')); i += 29 + n + x; } } return names; };
const visualsOf = spec => (spec.pages || []).reduce((n, p) => n + (p.visuals || []).length, 0);

function checkLog(tag, log, ctx) {
  S.ok(!log.errors.length, tag + ': keine Konsolen- oder Seitenfehler', log.errors.join(' | '));
  S.ok(!(ctx.__csp || ['Horcher fehlt']).length, tag + ': kein CSP-Verstoß', ctx.__csp ? fmt(ctx.__csp) : 'Horcher fehlt');
  S.ok(!log.failed.length, tag + ': keine fehlgeschlagene Anfrage', log.failed.join(' | '));
  S.ok(!log.foreign.length, tag + ': nichts von fremden Servern geladen', log.foreign.join(' | '));
}

(async () => {
  let pw;
  try { pw = loadPlaywright(); } catch (e) { S.ok(false, 'Playwright verfügbar', e.message); S.done(); return; }
  const srv = await startServer();
  const browser = await pw.chromium.launch({ headless: !process.argv.includes('--headed') });
  // Jeder Kontext aus B.openTool bekommt den CSP-Horcher, bevor die Seite lädt
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async o => { const c = await newContext(o); c.__csp = await watchCsp(c); return c; };
  try {
    // ------------------------------------------------------------ A · DE, Power BI
    S.section('A · DE, Assistent mit Vorgaben, Export Power BI');
    {
      const { ctx, page, log } = await B.openTool(browser, srv.url);
      await B.startToWizard(page);
      S.ok(await page.evaluate(() => document.documentElement.lang) === 'de', 'A: Oberfläche startet auf Deutsch');
      const left = await B.runWizard(page, {});
      S.ok(!left.length, 'A: Assistent bis Anlegen');
      const st = await page.evaluate(() => ({ target: MK.state.target, pages: MK.state.pages.length, tiles: MK.state.pages.reduce((n, p) => n + MK.leaves(p.layout).filter(l => l.visual).length, 0), ver: document.getElementById('mkVersion').textContent }));
      S.ok(st.target === 'pbi' && st.pages >= 1 && st.tiles > 0, 'A: Projekt angelegt (Ziel ' + st.target + ', ' + st.pages + ' Seiten, ' + st.tiles + ' Kacheln)');
      S.ok(st.ver === VER, 'A: Kopfzeile zeigt v' + VER, st.ver);
      const ex = await B.openExport(page);
      S.ok(/Power BI/.test(ex.head), 'A: Exportdialog für Power BI', ex.head);
      S.ok(ex.tabs.includes('pbir') && ex.tabs.includes('json') && ex.tabs.includes('prompt'), 'A: Reiter Spec, pbir, Prompt', ex.tabs.join());
      S.ok(!ex.errors.length, 'A: Assistent erzeugt keine Exportwarnung (M9)', ex.errors.join(' | '));
      S.ok(ex.spec.meta && ex.spec.meta.version === VER, 'A: Spec meta.version = MK_VERSION', ex.spec.meta && ex.spec.meta.version);
      S.ok(ex.spec.meta && ex.spec.meta.specVersion >= 3 && /^[0-9a-f]{6,}$/i.test(ex.spec.meta.specHash || ''), 'A: specVersion und specHash gesetzt', JSON.stringify(ex.spec.meta || {}).slice(0, 200));
      S.ok(ex.spec.pages.length === st.pages && visualsOf(ex.spec) === st.tiles, 'A: Spec hat alle Seiten und Kacheln (' + ex.spec.pages.length + '/' + visualsOf(ex.spec) + ')');
      S.ok(/mockup-to-powerbi/.test(ex.prompt), 'A: Prompt nennt den Skill mockup-to-powerbi');
      B.writeJson(path.join(OUT, 'pbi-de', 'mockup-spec.json'), ex.spec);
      const zip = await B.downloadZip(page, path.join(OUT, 'pbi-de'));
      const names = zipNames(zip);
      const need = ['mockup-spec.json', 'AGENT-BRIEF.md', 'WORKSHOP-DOKU.md', 'claude-prompt.txt'];
      S.ok(need.every(n => names.includes(n)), 'A: ZIP mit Spec, Brief, Doku, Prompt', names.join(', '));
      S.ok(names.some(n => /pbir-visuals/.test(n)) && names.some(n => /\.png$/.test(n)), 'A: ZIP mit pbir-visuals und Seitenbildern', names.join(', '));
      await B.closeExport(page);
      S.ok(!(await B.rawKeys(page)).length, 'A: keine rohen i18n-Schlüssel sichtbar', (await B.rawKeys(page)).join(', '));
      checkLog('A', log, ctx);
      await ctx.close();
    }

    // ------------------------------------------------------------ B · EN, Fabric App, Handy
    S.section('B · EN, Fabric App im Handy-Format, Export App');
    {
      // Browser auf Deutsch: die Startsprache folgt seit W20 dem Browser, hier geht es um den Sprachknopf am Einstieg
      const { ctx, page, log } = await B.openTool(browser, srv.url, { locale: 'de-DE' });
      await B.startToWizard(page, 'en');
      S.ok(await page.evaluate(() => document.documentElement.lang) === 'en', 'B: Sprache am Einstieg auf Englisch');
      const left = await B.runWizard(page, { target: 'app', res: 'phone' });
      S.ok(!left.length, 'B: Ziel App und Handy wählbar', left.join());
      const st = await page.evaluate(() => ({ target: MK.state.target, base: MK.state.canvas.base, pages: MK.state.pages.length, lang: MK.lang }));
      S.ok(st.target === 'app' && st.base === 400 && st.lang === 'en', 'B: App im Handy-Format, Englisch', JSON.stringify(st));
      const ex = await B.openExport(page);
      S.ok(/Fabric App/.test(ex.head), 'B: Exportdialog für die Fabric App', ex.head);
      S.ok(!ex.tabs.includes('pbir'), 'B: kein pbir-Reiter beim Ziel App', ex.tabs.join());
      S.ok(/\bdwg\b/.test(ex.prompt) && /mockup import/.test(ex.prompt), 'B: Prompt führt über dwg mockup import', ex.prompt.slice(0, 160));
      S.ok(ex.spec.meta.skill === 'dwg mockup import', 'B: meta.skill nennt dwg mockup import', ex.spec.meta.skill);
      S.ok(!ex.errors.length, 'B: keine Exportwarnung', ex.errors.join(' | '));
      S.ok(ex.spec.meta.version === VER && ex.spec.meta.lang === 'en', 'B: Spec Version und Sprache', ex.spec.meta.version + ' ' + ex.spec.meta.lang);
      B.writeJson(path.join(OUT, 'app-en', 'mockup-spec.json'), ex.spec);
      const raw = await B.rawKeys(page);
      S.ok(!raw.length, 'B: Exportdialog ohne rohe i18n-Schlüssel', raw.join(', '));
      const zip = await B.downloadZip(page, path.join(OUT, 'app-en'));
      const names = zipNames(zip);
      S.ok(names.includes('mockup-spec.json') && !names.some(n => /pbir-visuals/.test(n)), 'B: ZIP ohne pbir-visuals', names.join(', '));
      await B.closeExport(page);
      const raw2 = await B.rawKeys(page);
      S.ok(!raw2.length, 'B: Oberfläche ohne rohe i18n-Schlüssel', raw2.join(', '));
      checkLog('B', log, ctx);
      await ctx.close();
    }

    // ------------------------------------------------------------ C · Einstieg direkt, Weiterarbeiten, Sprachwechsel
    S.section('C · Einstieg direkt ins Kitchen, Weiterarbeiten, Sprachwechsel');
    {
      const { ctx, page, log } = await B.openTool(browser, srv.url);
      await B.waitOpen(page, 'dlgStart', 6000);
      const ways = await page.evaluate(() => [...document.querySelectorAll('#dlgStart [data-way]')].map(b => b.dataset.way));
      S.ok(ways.length === 4 && ways.includes('wizard') && ways.includes('kitchen') && ways.includes('existing'), 'C: Einstieg mit vier Wegen', ways.join());
      await page.click('#dlgStart [data-way="kitchen"]'); await page.click('#mksGo');
      await B.waitClosed(page, 'dlgStart');
      const tiles = await page.evaluate(() => MK.state.pages.reduce((n, p) => n + MK.leaves(p.layout).length, 0));
      S.ok(tiles > 0, 'C: Kitchen mit Seite geöffnet (' + tiles + ' Kacheln)');
      await page.waitForTimeout(400);   // Autosave
      await page.reload({ waitUntil: 'load' });
      await B.waitOpen(page, 'dlgStart', 6000);
      const pre = await page.evaluate(() => (document.querySelector('#dlgStart [data-way][aria-checked="true"]') || {}).dataset);
      S.ok(pre && pre.way === 'resume', 'C: nach Neuladen ist „Weiterarbeiten“ vorgewählt', pre && pre.way);
      await page.click('#mksGo'); await B.waitClosed(page, 'dlgStart');
      await page.click('#btnLang'); await page.waitForFunction(() => document.documentElement.lang === 'en');
      const raw = await B.rawKeys(page);
      S.ok(!raw.length, 'C: nach Wechsel auf EN keine rohen Schlüssel', raw.join(', '));
      const title = await page.title();
      await page.click('#btnLang'); await page.waitForFunction(() => document.documentElement.lang === 'de');
      S.ok(title !== (await page.title()), 'C: Seitentitel folgt der Sprache', title);
      const ex = await B.openExport(page);
      S.ok(ex.spec.pages.length >= 1, 'C: Export aus dem Kitchen läuft');
      await B.closeExport(page);
      checkLog('C', log, ctx);
      await ctx.close();
    }
  } catch (e) { S.errors++; console.log('ABBRUCH: ' + (e && e.stack || e)); }
  await browser.close();
  await srv.close();
  S.done();
})();
