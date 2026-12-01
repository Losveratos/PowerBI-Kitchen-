'use strict';
/* Gemeinsame Helfer der MockupKitchen-Prüfungen (tests/mockup/*.test.js).
   Nur Node-Bordmittel; Playwright wird gesucht wie in tests/rechner/lib/harness.js.

   Jede Suite meldet am Ende eine Zeile  ##SUITE## {"pass":n,"fail":n,"skip":n,"errors":n}
   die scripts/mockup-check.js einsammelt. Exit-Code 0 nur ohne Fehlschlag. */

const path = require('path');
const fs = require('fs');
const os = require('os');
const http = require('http');
const { execFileSync, spawnSync } = require('child_process');

const REPO = path.resolve(__dirname, '..', '..', '..');
const SKILL = path.join(REPO, '.claude', 'skills', 'mockup-to-powerbi');
const ARTIFACTS = path.join(REPO, 'tests', 'mockup', '.artifacts');

/* ---------------------------------------------------------------- Prüfprotokoll */
function suite(name) {
  const s = { name, pass: 0, fail: 0, skip: 0, errors: 0, fails: [] };
  const quiet = process.argv.includes('--quiet');
  s.ok = (cond, msg, detail) => {
    if (cond) { s.pass++; if (!quiet) console.log('  ok    ' + msg); }
    else { s.fail++; s.fails.push(msg); console.log('  FAIL  ' + msg + (detail != null ? '  ::  ' + String(detail).slice(0, 400) : '')); }
    return !!cond;
  };
  s.skipped = msg => { s.skip++; console.log('  skip  ' + msg); };
  s.section = t => { if (!quiet) console.log('\n' + t); };
  s.done = () => {
    console.log('\n' + name + ': ' + s.pass + ' ok, ' + s.fail + ' Fehler' + (s.skip ? ', ' + s.skip + ' übersprungen' : ''));
    if (s.fails.length) console.log('Fehlgeschlagen:\n  - ' + s.fails.join('\n  - '));
    console.log('##SUITE## ' + JSON.stringify({ pass: s.pass, fail: s.fail, skip: s.skip, errors: s.errors }));
    process.exit(s.fail || s.errors ? 1 : 0);
  };
  s.crash = e => { s.errors++; console.log('ABBRUCH: ' + (e && e.stack || e)); s.done(); };
  return s;
}

/* ---------------------------------------------------------------- Playwright */
function loadPlaywright() {
  const tried = [];
  try { return require('playwright'); } catch (e) { tried.push('require("playwright")'); }
  const roots = [];
  if (process.env.NODE_PATH) roots.push(...process.env.NODE_PATH.split(path.delimiter).filter(Boolean));
  roots.push(path.join(REPO, 'node_modules'));
  try { roots.push(execFileSync('npm', ['root', '-g'], { encoding: 'utf8', shell: true, stdio: ['ignore', 'pipe', 'ignore'] }).trim()); } catch (e) { /* npm fehlt */ }
  if (process.env.APPDATA) roots.push(path.join(process.env.APPDATA, 'npm', 'node_modules'));
  roots.push('/usr/local/lib/node_modules', '/usr/lib/node_modules', '/opt/node22/lib/node_modules');
  for (const r of roots) {
    const p = path.join(r, 'playwright'); tried.push(p);
    try { if (fs.existsSync(p)) return require(p); } catch (e) { /* nächster */ }
  }
  const err = new Error('Playwright nicht gefunden. Gesucht in:\n  ' + tried.join('\n  ') +
    '\nAbhilfe: npm i -g playwright && npx playwright install chromium');
  err.code = 'NO_PLAYWRIGHT';
  throw err;
}

/* ---------------------------------------------------------------- statischer Server
   Liefert das Repo über http://127.0.0.1:<frei> aus, damit das Tool wie auf der Website läuft
   (localStorage je Origin, keine file://-Sonderfälle). Kein Netz nach außen. */
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain' };
function startServer(root) {
  root = root || REPO;
  const srv = http.createServer((req, res) => {
    let rel = decodeURIComponent(req.url.split('?')[0]);
    if (rel.endsWith('/')) rel += 'index.html';
    const file = path.join(root, rel);
    if (!file.startsWith(root) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end('404'); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise(resolve => srv.listen(0, '127.0.0.1', () => resolve({ url: 'http://127.0.0.1:' + srv.address().port + '/', close: () => new Promise(r => srv.close(r)) })));
}

/* ---------------------------------------------------------------- Python */
let PY = null;
function python() {
  if (PY !== null) return PY;
  const cands = process.env.PYTHON ? [process.env.PYTHON] : (process.platform === 'win32' ? ['python', 'py', 'python3'] : ['python3', 'python']);
  for (const c of cands) {
    const r = spawnSync(c, ['-c', 'import sys; print(sys.version_info[0])'], { encoding: 'utf8', shell: false });
    if (r.status === 0 && r.stdout.trim() === '3') { PY = c; return PY; }
  }
  PY = '';
  return PY;
}
/** Python-Skript laufen lassen; stdout/stderr als UTF-8. */
function runPy(args, opts) {
  const env = Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' }, (opts && opts.env) || {});
  return spawnSync(python(), args, Object.assign({ encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }, opts || {}, { env }));
}

/** Ein Programm im PATH? (pbir, actionlint). */
function which(cmd) {
  const r = spawnSync(process.platform === 'win32' ? 'where' : 'which', [cmd], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout.split(/\r?\n/)[0].trim() : '';
}

function tmpDir(prefix) { return fs.mkdtempSync(path.join(os.tmpdir(), prefix || 'mk-test-')); }
function artifactDir(name) { const d = path.join(ARTIFACTS, name); fs.mkdirSync(d, { recursive: true }); return d; }

/** Version aus app.js (die eine Quelle). */
function mkVersion() {
  const m = fs.readFileSync(path.join(REPO, 'assets', 'mockup', 'app.js'), 'utf8').match(/window\.MK_VERSION\s*=\s*'([^']+)'/);
  return m ? m[1] : null;
}

module.exports = { REPO, SKILL, ARTIFACTS, suite, loadPlaywright, startServer, python, runPy, which, tmpDir, artifactDir, mkVersion };
