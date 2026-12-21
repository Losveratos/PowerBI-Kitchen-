'use strict';
/* Bedienschritte im Tool für smoke.test.js und e2e-pbir.test.js.
   Alles über die sichtbare Oberfläche (Einstieg, Assistent, Exportdialog), nicht über interne Setter. */

const fs = require('fs');
const path = require('path');

/** Neue Seite mit frischem Speicher; sammelt Konsolenfehler, Seitenfehler, fehlgeschlagene und fremde Anfragen. */
async function openTool(browser, base, opts) {
  opts = opts || {};
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 1440, height: 900 }, deviceScaleFactor: opts.scale || 1, locale: opts.locale || 'de-DE', acceptDownloads: true });
  const page = await ctx.newPage();
  const log = { errors: [], warnings: [], foreign: [], failed: [], dialogs: [] };
  const origin = new URL(base).origin;
  page.on('console', m => { if (m.type() === 'error') log.errors.push('console.error: ' + m.text()); else if (m.type() === 'warning') log.warnings.push(m.text()); });
  page.on('pageerror', e => log.errors.push('pageerror: ' + e.message));
  page.on('request', r => { const u = r.url(); if (!/^(data|blob|about):/.test(u) && !u.startsWith(origin)) log.foreign.push(u); });
  page.on('requestfailed', r => log.failed.push(r.url() + ' ' + ((r.failure() || {}).errorText || '')));
  page.on('response', r => { if (r.status() >= 400) log.failed.push(r.status() + ' ' + r.url()); });
  page.on('dialog', d => { log.dialogs.push(d.message()); d.accept(); });
  await page.goto(base + 'mockup-kitchen.html', { waitUntil: 'load' });
  return { ctx, page, log };
}

const isOpen = (page, id) => page.evaluate(i => { const d = document.getElementById(i); return !!(d && d.open); }, id);
async function waitOpen(page, id, ms) { await page.waitForFunction(i => { const d = document.getElementById(i); return !!(d && d.open); }, id, { timeout: ms || 5000 }); }
async function waitClosed(page, id, ms) { await page.waitForFunction(i => { const d = document.getElementById(i); return !d || !d.open; }, id, { timeout: ms || 5000 }); }

/** Vom Einstieg in den Assistenten; lang 'en' schaltet vorher über den Sprachknopf des Einstiegs um. */
async function startToWizard(page, lang) {
  await waitOpen(page, 'dlgStart', 6000);
  // Seit 0.16 folgt die Startsprache dem Browser (navigator.languages): nur umschalten, wenn sie abweicht
  if (lang && await page.evaluate(() => document.documentElement.lang) !== lang) {
    await page.click('#mksLang'); await page.waitForFunction(l => document.documentElement.lang === l, lang);
  }
  await page.click('#dlgStart [data-way="wizard"]');
  await page.click('#mksGo');
  await waitOpen(page, 'dlgWizard');
}

/** Assistent durchklicken. picks: { target: 'app', res: 'phone', demo: 'sales', count: '1', filter: 'left', … }
    Jede Wahl wird auf dem Schritt gesetzt, auf dem sie sichtbar ist; danach Weiter, am Ende Anlegen. */
async function runWizard(page, picks) {
  picks = Object.assign({}, picks || {});
  for (let i = 0; i < 14 && await isOpen(page, 'dlgWizard'); i++) {
    for (const k of Object.keys(picks)) {
      const sel = `#dlgWizard [data-k="${k}"][data-v="${picks[k]}"]`;
      if (await page.$(sel)) { await page.click(sel); delete picks[k]; }
    }
    await page.click('#mkwGo');
    await page.waitForTimeout(60);
  }
  await waitClosed(page, 'dlgWizard');
  return Object.keys(picks);   // nicht gefundene Wahlen
}

/** Exportdialog öffnen, Kopf, Reiter und Prüfkästen lesen, Spec aus dem Reiter mockup-spec.json holen. */
async function openExport(page) {
  await page.click('#btnExport');
  await waitOpen(page, 'dlgExport');
  const info = await page.evaluate(() => ({
    head: document.getElementById('dlgExportH').textContent,
    tabs: [...document.querySelectorAll('#expTabs button')].filter(b => !b.hidden).map(b => b.dataset.exp),
    errors: [...document.querySelectorAll('#expChecks .warn')].map(e => e.textContent.trim()),
    ready: [...document.querySelectorAll('#expChecks .ok')].map(e => e.textContent.trim()).join(' | '),
  }));
  await page.click('#expTabs [data-exp="json"]');
  info.specText = await page.textContent('#expOut');
  info.spec = JSON.parse(info.specText);
  await page.click('#expTabs [data-exp="prompt"]');
  info.prompt = await page.textContent('#expOut');
  return info;
}

/** „Alles als ZIP herunterladen“: Download abfangen und ablegen. */
async function downloadZip(page, dir) {
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.click('#btnExpAll')]);
  const file = path.join(dir, dl.suggestedFilename());
  await dl.saveAs(file);
  return file;
}

async function closeExport(page) { await page.click('#dlgExport [data-close]'); await waitClosed(page, 'dlgExport'); }

/** Sichtbare Texte, die wie ein unaufgelöster i18n-Schlüssel aussehen (z. B. „exp.dlg.h_app“). */
function rawKeys(page) {
  return page.evaluate(() => {
    const out = new Set(); const rx = /^[a-z][a-zA-Z0-9]{1,12}(\.[a-zA-Z0-9_]+){1,4}$/;
    const vis = el => { if (!el) return false; const s = getComputedStyle(el); if (s.display === 'none' || s.visibility === 'hidden') return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const t = n.nodeValue.trim(); if (!t || !rx.test(t)) continue;
      const el = n.parentElement; if (!el || el.closest('script,style,pre,code,.mono,textarea') || !vis(el)) continue;
      if (/\.(json|md|txt|js|py|pbix|pbip|tmdl|html|png|zip|report)$/i.test(t)) continue;   // Dateinamen
      out.add(t);
    }
    document.querySelectorAll('[title],[aria-label],[placeholder]').forEach(el => {
      ['title', 'aria-label', 'placeholder'].forEach(a => { const v = (el.getAttribute(a) || '').trim(); if (rx.test(v) && !/\.(json|md|txt|js)$/i.test(v)) out.add(a + '=' + v); });
    });
    return [...out];
  });
}

function writeJson(file, obj) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(obj, null, 2)); }

module.exports = { openTool, isOpen, waitOpen, waitClosed, startToWizard, runWizard, openExport, downloadZip, closeExport, rawKeys, writeJson };
