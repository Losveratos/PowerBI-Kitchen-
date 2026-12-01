#!/usr/bin/env node
'use strict';
/* Ende zu Ende ohne Power BI: Export aus dem Browser → mockup_to_pbir.py --validate → --plan → Bausteine.

   Fälle (je ein Durchlauf durch Einstieg und Assistent, Spec aus dem Exportdialog):
     pbi-full   Power BI, Full HD, Vorgaben (3 Seiten, ChartKitchen, Slicer, Drill)
     pbi-phone  Power BI im Handy-Format
     wire-en    Wireframe 4:3, Englisch
     app-en     Fabric App, Englisch: nur --validate (gebaut wird über dwg, nicht über den Skill)
   Geprüft: Validierung Exit 0, Plan mit plan.json und acceptance.json, je Seite ein Ordner mit pbir-visuals.json
   und chrome-batch.json, jede Kachel der Spec im Sollbild mit identischem Rechteck (Toleranz 0), Hash gleich.
   Ist pbir im PATH (lokal, nicht in der CI): zusätzlich `pbir batch validate` für jede erzeugte Batch-Datei.

   node tests/mockup/e2e-pbir.test.js [--quiet] [--no-pbir] [--keep] */

const fs = require('fs');
const path = require('path');
const { SKILL, suite, loadPlaywright, startServer, python, runPy, which, tmpDir, artifactDir } = require('./lib/env');
const B = require('./lib/browser');

const S = suite('e2e-pbir');
const CONV = path.join(SKILL, 'scripts', 'mockup_to_pbir.py');
const CASES = [
  { id: 'pbi-full', picks: {}, plan: true },
  { id: 'pbi-phone', picks: { res: 'phone' }, plan: true },
  { id: 'wire-en', lang: 'en', picks: { target: 'wire', res: 'r43' }, plan: true },
  // Befund 0.13.2: der Assistent legt für die App im Querformat Textkacheln an, die dwg nicht baut (2 Warnungen)
  { id: 'app-en', lang: 'en', picks: { target: 'app' }, plan: false, knownWarn: 'Textkacheln beim Ziel App (M9, Befund 2b)' },
];
const slugDirs = dir => fs.readdirSync(dir, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name);

(async () => {
  if (!python()) { S.ok(false, 'Python 3 verfügbar (PYTHON setzen)'); S.done(); return; }
  let pw;
  try { pw = loadPlaywright(); } catch (e) { S.ok(false, 'Playwright verfügbar', e.message); S.done(); return; }
  const pbir = process.argv.includes('--no-pbir') ? '' : which('pbir');
  const work = tmpDir('mk-e2e-');
  const keep = artifactDir('e2e');
  const srv = await startServer();
  const browser = await pw.chromium.launch();
  const specs = {};
  try {
    S.section('Export aus dem Browser');
    for (const c of CASES) {
      const { ctx, page, log } = await B.openTool(browser, srv.url, { locale: c.lang === 'en' ? 'en-US' : 'de-DE' });
      await B.startToWizard(page, c.lang);
      const left = await B.runWizard(page, c.picks);
      const ex = await B.openExport(page);
      const lv = l => (ex.spec.issues || []).filter(i => i.level === l).map(i => i.text);
      S.ok(!left.length && !lv('error').length, c.id + ': Assistent bis Anlegen, Export ohne Fehler', left.concat(lv('error')).join(' | '));
      if (c.knownWarn) { if (lv('warn').length) S.skipped(c.id + ': ' + lv('warn').length + ' Exportwarnung(en), bekannt: ' + c.knownWarn); }
      else S.ok(!lv('warn').length, c.id + ': Export ohne Warnung', lv('warn').join(' | '));
      S.ok(!log.errors.length, c.id + ': keine Konsolenfehler', log.errors.join(' | '));
      const file = path.join(work, c.id, 'mockup-spec.json');
      B.writeJson(file, ex.spec);
      B.writeJson(path.join(keep, c.id, 'mockup-spec.json'), ex.spec);
      specs[c.id] = { file, spec: ex.spec };
      await ctx.close();
    }
  } catch (e) { S.errors++; console.log('ABBRUCH Browser: ' + (e && e.stack || e)); }
  await browser.close();
  await srv.close();

  for (const c of CASES) {
    const x = specs[c.id]; if (!x) continue;
    S.section(c.id + ' · Skill mockup-to-powerbi');
    const spec = x.spec;
    const nVis = spec.pages.reduce((n, p) => n + p.visuals.length, 0);
    const v = runPy([CONV, x.file, '--validate']);
    S.ok(v.status === 0, c.id + ': --validate Exit 0', (v.stdout + v.stderr).trim().slice(-400));
    S.ok(new RegExp(spec.pages.length + ' Seite').test(v.stdout) && new RegExp(nVis + ' Kachel').test(v.stdout), c.id + ': Validierung zählt ' + spec.pages.length + ' Seiten und ' + nVis + ' Kacheln', v.stdout.trim().split('\n')[0]);
    S.ok(v.stdout.includes(spec.meta.specHash), c.id + ': Hash aus dem Browser stimmt in Python (' + spec.meta.specHash + ')', v.stdout.trim().split('\n')[0]);
    if (!c.plan) continue;

    const out = path.join(work, c.id, 'out');
    const p = runPy([CONV, x.file, '--plan', '--out', out, '--report', 'E2E.Report']);
    S.ok(p.status === 0, c.id + ': --plan Exit 0', (p.stdout + p.stderr).trim().slice(-400));
    if (p.status !== 0) continue;
    const need = ['plan.json', 'acceptance.json', 'checklist.md', 'commands.md', 'navigation.md', 'model-todos.md', 'theme-fragment.json'];
    const miss = need.filter(f => !fs.existsSync(path.join(out, f)));
    S.ok(!miss.length, c.id + ': Wurzeldateien vollständig', miss.join(', '));
    const dirs = slugDirs(out);
    S.ok(dirs.length === spec.pages.length, c.id + ': je Seite ein Ordner (' + dirs.join(', ') + ')');
    const perPage = ['pbir-visuals.json', 'chrome-batch.json', 'delta-batch.json', 'zones.json', 'chartkitchen-slots.json'];
    const missP = dirs.flatMap(d => perPage.filter(f => !fs.existsSync(path.join(out, d, f))).map(f => d + '/' + f));
    S.ok(!missP.length, c.id + ': Seitendateien vollständig', missP.join(', '));
    let parsed = true;
    for (const d of dirs) for (const f of fs.readdirSync(path.join(out, d)).filter(f => f.endsWith('.json'))) {
      try { JSON.parse(fs.readFileSync(path.join(out, d, f), 'utf8')); } catch (e) { parsed = false; S.ok(false, c.id + ': ' + d + '/' + f + ' ist gültiges JSON', e.message); }
    }
    S.ok(parsed, c.id + ': alle erzeugten JSON-Dateien lesbar');

    const plan = JSON.parse(fs.readFileSync(path.join(out, 'plan.json'), 'utf8'));
    const firstWrite = (plan.steps || []).find(st => st.op !== 'confirm');
    S.ok(plan.steps.length > spec.pages.length && firstWrite && firstWrite.op === 'backup', c.id + ': Sicherung vor dem ersten schreibenden Schritt (' + plan.steps.length + ' Schritte)', firstWrite && firstWrite.op);
    const acc = JSON.parse(fs.readFileSync(path.join(out, 'acceptance.json'), 'utf8'));
    S.ok(acc.specHash === spec.meta.specHash, c.id + ': Sollbild trägt den Spec-Hash', acc.specHash);
    S.ok(acc.pages.map(q => q.name).join('|') === spec.pages.map(q => q.name).join('|'), c.id + ': Sollbild mit denselben Seiten', acc.pages.map(q => q.name).join(','));
    const off = [];
    spec.pages.forEach((pg, i) => {
      const accVis = new Map(((acc.pages[i] || {}).visuals || []).map(a => [a.name, a]));
      pg.visuals.forEach(vs => {
        const a = accVis.get(vs.id); const r = vs.rect || {};
        if (!a) { off.push(pg.name + ': ' + vs.id + ' fehlt'); return; }
        if (['x', 'y', 'w', 'h'].some(k => a.rect[k] !== r[k])) off.push(pg.name + ': ' + vs.id + ' ' + JSON.stringify(r) + ' → ' + JSON.stringify(a.rect));
      });
    });
    S.ok(!off.length, c.id + ': jede Kachel im Sollbild, Rechteck identisch (Toleranz 0)', off.slice(0, 6).join(' | '));

    if (pbir) {
      const batches = dirs.flatMap(d => ['chrome-batch.json', 'delta-batch.json'].map(f => path.join(out, d, f))).filter(f => fs.existsSync(f));
      const bad = [];
      for (const f of batches) {
        const r = require('child_process').spawnSync(pbir, ['batch', 'validate', f], { encoding: 'utf8', timeout: 120000, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) });
        if (r.status !== 0) bad.push(path.relative(out, f) + ': ' + ((r.stdout || '') + (r.stderr || '')).trim().split('\n').slice(-2).join(' '));
      }
      S.ok(!bad.length, c.id + ': pbir batch validate für ' + batches.length + ' Batch-Dateien', bad.join(' | '));
    } else S.skipped(c.id + ': pbir batch validate (pbir nicht im PATH)');
  }
  if (!process.argv.includes('--keep')) fs.rmSync(work, { recursive: true, force: true });
  S.done();
})().catch(e => S.crash(e));
