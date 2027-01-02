#!/usr/bin/env node
'use strict';
/* MockupKitchen · Sammel-Runner: ein Befehl prüft alles, lokal und in GitHub Actions.

   node scripts/mockup-check.js                 Standard: alle Stufen außer den langen
   node scripts/mockup-check.js --ci            CI-Stufe: Skill schnell (sobald run_tests.py --fast kennt), Live --fast
   node scripts/mockup-check.js --full          zusätzlich mockup-live lang (Testbed nötig, rund 90 min) und model_ops
   node scripts/mockup-check.js --group node,python    nur diese Gruppen (node, python, browser)
   node scripts/mockup-check.js smoke e2e       nur Stufen, deren Name eines der Muster enthält
   node scripts/mockup-check.js --list          Stufen auflisten, nichts starten
   node scripts/mockup-check.js --quiet         nur Stufenzeilen und Zusammenfassung
   node scripts/mockup-check.js -v              volle Ausgabe jeder Stufe

   Gruppen
     node     tests/mockup/version.test.js (Version, Stempel, README, DE/EN), release.test.js (Release-Skript),
              claude-app-cmd.test.js (Befehlszeilen der Claude-App) und alle assets/mockup/*-test.js
     python   Skill mockup-to-powerbi (tests/run_tests.py), mockup-live --fast, test_page_order
     browser  tests/mockup/smoke.test.js, e2e-pbir.test.js, tmdl-import.test.js, dwg-bridge.test.js, standalone.test.js,
              claude-app.test.js (Playwright + Chromium)

   Exit-Code 0 nur, wenn jede gestartete Stufe grün ist. Zusammenfassung zusätzlich als JSON unter
   tests/mockup/.artifacts/check-summary.json. Läuft aus jedem Verzeichnis. */

const path = require('path');
const fs = require('fs');
const { spawnSync } = require('child_process');

const REPO = path.resolve(__dirname, '..');
const ART = path.join(REPO, 'tests', 'mockup', '.artifacts');
const args = process.argv.slice(2);
const has = f => args.includes(f);
const CI = has('--ci') || process.env.CI === 'true';
const FULL = has('--full');
const QUIET = has('--quiet');
const VERBOSE = has('-v') || has('--verbose');
const groupArg = (() => { const i = args.indexOf('--group'); return i >= 0 ? (args[i + 1] || '').split(',').filter(Boolean) : null; })();
const filters = args.filter((a, i) => !a.startsWith('-') && args[i - 1] !== '--group');

/* ---------------------------------------------------------------- Python suchen */
function findPython() {
  const cands = process.env.PYTHON ? [process.env.PYTHON] : (process.platform === 'win32' ? ['python', 'py', 'python3'] : ['python3', 'python']);
  for (const c of cands) {
    const r = spawnSync(c, ['-c', 'import sys; print(sys.version_info[0])'], { encoding: 'utf8' });
    if (r.status === 0 && r.stdout.trim() === '3') return c;
  }
  return '';
}
const PY = findPython();

/* ---------------------------------------------------------------- Stufen */
const node = (name, file, extra) => ({ name, group: 'node', cmd: process.execPath, args: [file].concat(extra || []), timeout: 180 });
const stages = [];
stages.push(node('version', 'tests/mockup/version.test.js', QUIET ? ['--quiet'] : []));
stages.push(node('release', 'tests/mockup/release.test.js', QUIET ? ['--quiet'] : []));
stages.push(node('claude-app-cmd', 'tests/mockup/claude-app-cmd.test.js', QUIET ? ['--quiet'] : []));
for (const f of fs.readdirSync(path.join(REPO, 'assets', 'mockup')).filter(f => f.endsWith('-test.js')).sort()) {
  stages.push(node(f.replace(/-test\.js$/, ''), 'assets/mockup/' + f));
}
stages.push(node('deneb-node 1', 'tests/mockup/deneb-node.test.js', ['--part', '1']));
stages.push(node('deneb-node 2', 'tests/mockup/deneb-node.test.js', ['--part', '2']));
const skillRun = '.claude/skills/mockup-to-powerbi/tests/run_tests.py';
const skillFast = CI && /["']--fast["']/.test(fs.readFileSync(path.join(REPO, skillRun), 'utf8'));
stages.push({ name: 'skill' + (skillFast ? ' --fast' : ''), group: 'python', cmd: PY, args: [skillRun].concat(skillFast ? ['--fast'] : []), timeout: 900 });
stages.push({ name: 'live --fast', group: 'python', cmd: PY, args: ['mockup-live/tests/run_tests.py', '--fast'], timeout: 600 });
stages.push({ name: 'live page_order', group: 'python', cmd: PY, args: ['mockup-live/tests/test_page_order.py'], timeout: 120 });
if (FULL) {
  stages.push({ name: 'live model_ops', group: 'python', cmd: PY, args: ['mockup-live/tests/test_model_ops.py'], timeout: 900 });
  stages.push({ name: 'live lang', group: 'python', cmd: PY, args: ['mockup-live/tests/run_tests.py'], timeout: 3 * 3600 });
}
const q = QUIET ? ['--quiet'] : [];
stages.push({ name: 'smoke', group: 'browser', cmd: process.execPath, args: ['tests/mockup/smoke.test.js'].concat(q), timeout: 600 });
stages.push({ name: 'deneb', group: 'browser', cmd: process.execPath, args: ['tests/mockup/deneb.test.js'].concat(q), timeout: 300 });
stages.push({ name: 'e2e-pbir', group: 'browser', cmd: process.execPath, args: ['tests/mockup/e2e-pbir.test.js'].concat(q, CI ? ['--no-pbir'] : []), timeout: 900 });
stages.push({ name: 'tmdl-import', group: 'browser', cmd: process.execPath, args: ['tests/mockup/tmdl-import.test.js'].concat(q), timeout: 300 });
stages.push({ name: 'dwg-bridge', group: 'browser', cmd: process.execPath, args: ['tests/mockup/dwg-bridge.test.js'].concat(q), timeout: 300 });
stages.push({ name: 'standards', group: 'browser', cmd: process.execPath, args: ['tests/mockup/standards.test.js'].concat(q), timeout: 300 });
stages.push({ name: 'load-safety', group: 'browser', cmd: process.execPath, args: ['tests/mockup/load-safety.test.js'].concat(q), timeout: 300 });
stages.push({ name: 'contract', group: 'browser', cmd: process.execPath, args: ['tests/mockup/contract.test.js'], timeout: 600 });
stages.push({ name: 'csp', group: 'browser', cmd: process.execPath, args: ['tests/mockup/csp.test.js'].concat(q), timeout: 600 });
stages.push({ name: 'perf', group: 'browser', cmd: process.execPath, args: ['tests/mockup/perf.test.js'].concat(q), timeout: 300 });
stages.push({ name: 'ui-hooks', group: 'browser', cmd: process.execPath, args: ['tests/mockup/ui-hooks.test.js'].concat(q), timeout: 300 });
stages.push({ name: 'shell', group: 'browser', cmd: process.execPath, args: ['tests/mockup/shell.test.js'].concat(q), timeout: 300 });
stages.push({ name: 'standalone', group: 'browser', cmd: process.execPath, args: ['tests/mockup/standalone.test.js'].concat(q), timeout: 600 });
stages.push({ name: 'claude-app', group: 'browser', cmd: process.execPath, args: ['tests/mockup/claude-app.test.js'].concat(q), timeout: 600 });

let run = stages;
if (groupArg) run = run.filter(s => groupArg.includes(s.group));
if (filters.length) run = run.filter(s => filters.some(f => s.name.includes(f)));
if (!run.length) { console.error('Keine Stufe gefunden' + (filters.length ? ' für: ' + filters.join(', ') : '')); process.exit(2); }
if (has('--list')) { run.forEach(s => console.log(s.group.padEnd(8) + s.name.padEnd(20) + [path.basename(s.cmd)].concat(s.args).join(' '))); process.exit(0); }

/* ---------------------------------------------------------------- Zählen
   Jede Suite meldet anders; der Exit-Code entscheidet, die Zahlen sind nur für die Tabelle. */
function count(out) {
  const m = out.match(/^##SUITE## (.+)$/m);
  if (m) { try { const s = JSON.parse(m[1]); return { pass: s.pass, fail: s.fail + (s.errors || 0), skip: s.skip }; } catch (e) { /* weiter */ } }
  let r = out.match(/(\d[\d.\s]*) Pruefungen · (\d+) ok · (\d+) fehlgeschlagen/);
  if (r) return { pass: +r[2], fail: +r[3] };
  r = out.match(/Ergebnis: (\d+) Tests, (\d+) bestanden, (\d+) fehlgeschlagen, (\d+) uebersprungen/);
  if (r) return { pass: +r[2], fail: +r[3], skip: +r[4] };
  r = out.match(/^Ran (\d+) tests?/m);
  if (r) { const f = out.match(/FAILED \((?:failures=(\d+))?(?:, )?(?:errors=(\d+))?/); const fail = f ? (+(f[1] || 0) + +(f[2] || 0)) : 0; return { pass: +r[1] - fail, fail }; }
  const lines = out.trim().split(/\r?\n/).slice(-4).join(' ');
  const p = lines.match(/(\d[\d.]*)\s+(?:Tests\s+|Prüfungen\s+)?(?:bestanden|ok)\b/i);
  const f = lines.match(/(\d+)\s+(?:fehlgeschlagen|Fehler)\b/i);
  return { pass: p ? +p[1].replace(/\./g, '') : null, fail: f ? +f[1] : null };
}

/* ---------------------------------------------------------------- Lauf */
const env = Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1', FORCE_COLOR: '0' });
console.log('MockupKitchen · ' + run.length + ' Stufe(n)' + (CI ? ' · CI' : '') + (FULL ? ' · voll' : '') + (PY ? '' : ' · ohne Python'));
const results = [];
const t00 = Date.now();
for (const s of run) {
  process.stdout.write('▶ ' + (s.group + ' ' + s.name).padEnd(28) + ' ');
  if (!s.cmd) { console.log('FEHLT  (Python 3 nicht gefunden, PYTHON setzen)'); results.push({ name: s.name, group: s.group, ok: false, secs: 0, note: 'kein Python' }); continue; }
  const t0 = Date.now();
  const r = spawnSync(s.cmd, s.args, { cwd: REPO, env, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, timeout: s.timeout * 1000 });
  const secs = (Date.now() - t0) / 1000;
  const out = (r.stdout || '') + (r.stderr || '');
  const ok = r.status === 0;
  const c = count(out);
  const note = r.error ? (r.error.code === 'ETIMEDOUT' ? 'Zeitlimit ' + s.timeout + ' s' : r.error.message) : '';
  results.push({ name: s.name, group: s.group, ok, secs: +secs.toFixed(1), pass: c.pass, fail: c.fail, skip: c.skip || 0, note });
  console.log((ok ? 'OK    ' : 'FEHLER') + ' ' + String(c.pass == null ? '' : c.pass).padStart(6) + ' ok' +
    (c.fail ? ', ' + c.fail + ' Fehler' : '') + (c.skip ? ', ' + c.skip + ' übersprungen' : '') + '  ' + secs.toFixed(1) + ' s' + (note ? '  (' + note + ')' : ''));
  if (VERBOSE) console.log(out);
  else if (!ok) console.log(out.trim().split(/\r?\n/).slice(-40).map(l => '   │ ' + l).join('\n'));
}

/* ---------------------------------------------------------------- Zusammenfassung */
const bad = results.filter(r => !r.ok);
const total = results.reduce((n, r) => n + (r.pass || 0), 0);
const secs = ((Date.now() - t00) / 1000).toFixed(0);
console.log('\n' + (bad.length ? 'ROT' : 'GRÜN') + ' · ' + (results.length - bad.length) + ' von ' + results.length + ' Stufen grün · ' +
  total + ' Prüfungen · ' + secs + ' s' + (bad.length ? '\nRot: ' + bad.map(r => r.group + ' ' + r.name).join(', ') : ''));
try {
  fs.mkdirSync(ART, { recursive: true });
  fs.writeFileSync(path.join(ART, 'check-summary.json'), JSON.stringify({ at: new Date().toISOString(), ci: CI, full: FULL, ok: !bad.length, secs: +secs, results }, null, 2));
} catch (e) { /* Zusammenfassung ist Beigabe */ }
process.exit(bad.length ? 1 : 0);
