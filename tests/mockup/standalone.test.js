#!/usr/bin/env node
'use strict';
/* Standalone-Bau prüfen: scripts/build_mockup_standalone.py in einen Temp-Ordner, dann die Datei offline über
   file:// öffnen. Erwartet: keine Anfrage außer der Datei selbst, keine Fehler, Geist und JetBrains Mono geladen,
   Titel mit „(Standalone)“ in DE und EN genau einmal, Version gleich MK_VERSION, Export läuft.
   Vorlage: mk10-1c-standalone-check.js aus Welle 1c.

   node tests/mockup/standalone.test.js [--quiet] [--keep] */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { REPO, suite, loadPlaywright, python, runPy, tmpDir, artifactDir, mkVersion } = require('./lib/env');

const S = suite('standalone');

(async () => {
  if (!python()) { S.ok(false, 'Python 3 verfügbar (PYTHON setzen)'); S.done(); return; }
  let pw;
  try { pw = loadPlaywright(); } catch (e) { S.ok(false, 'Playwright verfügbar', e.message); S.done(); return; }
  const dir = tmpDir('mk-standalone-');
  const file = path.join(dir, 'MockupKitchen.html');

  S.section('Bau');
  const b = runPy([path.join(REPO, 'scripts', 'build_mockup_standalone.py'), file], { cwd: REPO });
  S.ok(b.status === 0 && fs.existsSync(file), 'build_mockup_standalone.py baut die Datei', (b.stdout + b.stderr).trim().slice(-400));
  if (!fs.existsSync(file)) { S.done(); return; }
  const html = fs.readFileSync(file, 'utf8');
  const kb = Math.round(html.length / 1024);
  S.ok(kb > 500 && kb < 8000, 'Größe plausibel (' + kb + ' KB)');
  S.ok(!/<script[^>]+src="(?!data:)/.test(html) && !/<link[^>]+href="(?!data:|https:)/.test(html), 'keine relativen script/link-Verweise');

  S.section('Offline über file://');
  const self = pathToFileURL(file).href;
  const browser = await pw.chromium.launch();
  try {
    const ctx = await browser.newContext({ offline: true, viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const reqs = [], failed = [], errors = [];
    page.on('request', r => { const u = r.url(); if (!/^(data|blob):/.test(u) && u.split('?')[0] !== self) reqs.push(u); });
    page.on('requestfailed', r => failed.push(r.url().slice(0, 120) + ' ' + ((r.failure() || {}).errorText || '')));
    page.on('pageerror', e => errors.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push('console.error: ' + m.text().slice(0, 200)); });
    page.on('dialog', d => d.accept());
    await page.goto(self, { waitUntil: 'load' });
    await page.waitForTimeout(1200);
    const r = await page.evaluate(async () => {
      await document.fonts.ready;
      await document.fonts.load('600 14px Geist', 'Aäő'); await document.fonts.load('400 11px "JetBrains Mono"', 'Aő');
      const loaded = [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/["']/g, ''));
      const t1 = document.title;
      window.MK_I18N.set('en'); window.MK_I18N.apply(document); const t2 = document.title;
      window.MK_I18N.set('de'); window.MK_I18N.apply(document); const t3 = document.title;
      const spec = window.MK_EXPORT.buildSpec();
      return { loaded, t1, t2, t3, standalone: window.MK_STANDALONE, version: window.MK_VERSION, specVer: spec.meta.version, pages: spec.pages.length };
    });
    S.ok(!reqs.length, 'keine Anfrage außer der Datei selbst', reqs.join(' | '));
    S.ok(!failed.length, 'keine fehlgeschlagene Anfrage', failed.join(' | '));
    S.ok(!errors.length, 'keine Konsolen- oder Seitenfehler', errors.join(' | '));
    S.ok(r.loaded.includes('Geist') && r.loaded.includes('JetBrains Mono'), 'Schriften eingebettet und geladen', r.loaded.join(','));
    const titles = [r.t1, r.t2, r.t3];
    S.ok(titles.every(t => (t.match(/\(Standalone\)/g) || []).length === 1), 'Titel mit „(Standalone)“ genau einmal, DE und EN', titles.join(' / '));
    S.ok(r.t1 !== r.t2, 'Titel folgt der Sprache', titles.join(' / '));
    S.ok(r.version === mkVersion() && r.specVer === r.version, 'Version gleich MK_VERSION (' + r.version + ')', r.version + ' / ' + r.specVer);
    S.ok(r.pages >= 1, 'Export läuft im Standalone');
    await page.screenshot({ path: path.join(artifactDir('standalone'), 'standalone.png') });
    await ctx.close();
  } catch (e) { S.errors++; console.log('ABBRUCH: ' + (e && e.stack || e)); }
  await browser.close();
  if (!process.argv.includes('--keep')) fs.rmSync(dir, { recursive: true, force: true });
  S.done();
})().catch(e => S.crash(e));
