#!/usr/bin/env node
'use strict';
/* Claude-App (mockup-app/claude-app.js): Befehlszeilen für dwg als reine Funktionen (window.MK_APPCMD), ohne Browser.
   Review H6: unter Windows läuft desktop.childProcess.exec in cmd.exe, sonst in /bin/sh. Geprüft wird, dass jedes Argument
   genau so bei dwg ankommt, wie es gemeint ist, oder mit klarer Fehlerkennung (EBADCHAR) abgelehnt wird.
     win32  Nachbau von cmd.exe (Prozent-Ersetzung, Anführungszeichen, & | < >) und der MSVCRT-Zerlegung (wie node.exe),
            dazu ein zweiter Durchlauf wie im npm-Shim dwg.cmd (%*)
     posix  echte /bin/sh mit einem dwg, das seine Argumente als JSON ausgibt
   Dazu: ~ und relative Pfade, dwg-Befehl mit Leerzeichen, add-only-Regel (gleich MK_ZIP.addOnlyOf), eindeutige Dateinamen,
   Prüfsumme, Zielordner mit Datum.

   node tests/mockup/claude-app-cmd.test.js [--quiet] */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { REPO, suite, tmpDir } = require('./lib/env');

const S = suite('claude-app-cmd');
const C = require(path.join(REPO, 'mockup-app', 'claude-app.js'));

// ---------------------------------------------------------------- cmd.exe und MSVCRT (wie repros/A/quote.js der Prüfer)
const ENV = { USERNAME: 'max', COMSPEC: 'C:\\Windows\\system32\\cmd.exe', PATH: 'C:\\Windows' };
function cmdParse(line, env) {
  if (env) line = line.replace(/%([^%\s]+)%/g, (m, k) => (k in env ? env[k] : m));
  const cmds = []; let cur = '', inQ = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') { inQ = !inQ; cur += c; continue; }
    if (!inQ && c === '^') { cur += line[++i] || ''; continue; }
    if (!inQ && (c === '&' || c === '|')) { cmds.push({ text: cur.trim(), op: c }); cur = ''; if (line[i + 1] === c) i++; continue; }
    if (!inQ && (c === '<' || c === '>')) { cmds.push({ text: cur.trim(), op: c }); cur = ''; continue; }
    cur += c;
  }
  cmds.push({ text: cur.trim(), op: null });
  return cmds;
}
function crtArgv(s) {
  const out = []; let cur = '', inQ = false, has = false, i = 0;
  while (i < s.length) {
    const c = s[i];
    if (!inQ && (c === ' ' || c === '\t')) { if (has) { out.push(cur); cur = ''; has = false; } i++; continue; }
    if (c === '\\') { let n = 0; while (s[i] === '\\') { n++; i++; } if (s[i] === '"') { cur += '\\'.repeat(n >> 1); has = true; if (n & 1) { cur += '"'; i++; } } else { cur += '\\'.repeat(n); has = true; } continue; }
    if (c === '"') { has = true; if (inQ && s[i + 1] === '"') { cur += '"'; i += 2; continue; } inQ = !inQ; i++; continue; }
    cur += c; has = true; i++;
  }
  if (has) out.push(cur);
  return out;
}
/** Zeile wie cmd /d /s /c "…": ein Befehl, keine Operatoren; dann wie dwg.cmd mit %* noch einmal; Ergebnis argv */
function win(line) {
  const p1 = cmdParse(line, ENV);
  if (p1.length !== 1) return { split: p1 };
  const p2 = cmdParse(p1[0].text, null);   // zweiter Durchlauf im Shim: %* wird nicht erneut ersetzt, Operatoren schon
  if (p2.length !== 1) return { split: p2 };
  return { argv: crtArgv(p2[0].text) };
}

// ---------------------------------------------------------------- /bin/sh mit einem dwg, das argv als JSON ausgibt
const BIN = tmpDir('mk-appcmd-');
fs.writeFileSync(path.join(BIN, 'dwg'), '#!/usr/bin/env node\nprocess.stdout.write(JSON.stringify(process.argv.slice(2)));\n', { mode: 0o755 });
const shOk = process.platform !== 'win32' && fs.existsSync('/bin/sh');
function sh(line) {
  const out = execSync(line, { shell: '/bin/sh', cwd: BIN, env: { PATH: BIN + ':' + process.env.PATH, HOME: '/home/max', USERNAME: 'max' } }).toString();
  return JSON.parse(out);
}

const WH = 'C:\\Users\\Max Muster', PH = '/home/max';
const ap = (p, plat) => C.absPath(p, plat, plat === 'win32' ? WH : PH);
const code = fn => { try { fn(); return null; } catch (e) { return e; } };

S.section('Pfade absolut (~, relativ, Windows, UNC)');
S.ok(ap('~/Meine Projekte/Umsatz', 'posix') === '/home/max/Meine Projekte/Umsatz', 'posix: ~/Meine Projekte/Umsatz');
S.ok(ap('~/Meine Projekte/Umsatz', 'win32') === 'C:\\Users\\Max Muster\\Meine Projekte\\Umsatz', 'win32: ~/Meine Projekte/Umsatz', ap('~/Meine Projekte/Umsatz', 'win32'));
S.ok(ap('~', 'posix') === '/home/max' && ap('~', 'win32') === WH, '~ allein');
S.ok(ap('Projekte/Vertrieb', 'posix') === '/home/max/Projekte/Vertrieb', 'relativ ab Home (wie desktop.fs)');
S.ok(ap('C:\\Users\\Max Muster\\Projekte\\', 'win32') === 'C:\\Users\\Max Muster\\Projekte', 'win32: absolut bleibt, ohne \\ am Ende');
S.ok(ap('C:/Users/Max Muster/Projekte', 'win32') === 'C:\\Users\\Max Muster\\Projekte', 'win32: / wird \\');
S.ok(ap('\\\\fs01\\BI Team\\Projekte', 'win32') === '\\\\fs01\\BI Team\\Projekte', 'win32: UNC bleibt heil');
S.ok(ap('C:\\', 'win32') === 'C:\\' && ap('/', 'posix') === '/', 'Wurzel bleibt');
S.ok((code(() => C.absPath('~/x', 'posix', null)) || {}).code === 'EHOME', 'ohne Home: EHOME statt wörtlichem ~');
S.ok((code(() => ap('C:Projekte', 'win32')) || {}).code === 'EPATH', 'win32: C:Projekte (laufwerksrelativ) abgelehnt');

S.section('win32: cmd.exe + MSVCRT');
const cases = [
  { what: 'Workspace mit &', args: ['fabric', 'pull', '--workspace', 'Finanzen & Controlling', '--report', 'Umsatz 2026', '--out', ap('~/Meine Projekte/Umsatz', 'win32'), '--json'] },
  { what: 'Ziel mit Leerzeichen', args: ['fabric', 'pull', '--workspace', 'Finanzen', '--report', 'Umsatz', '--out', 'C:\\Users\\Max Muster\\Projekte'] },
  { what: 'UNC mit Leerzeichen', args: ['deploy', '--spec', '\\\\fs01\\BI Team\\Projekte\\mockup\\app-spec.json', '--pbip', '\\\\fs01\\BI Team\\Projekte'] },
  { what: 'Klammern, <, >, |', args: ['--report', 'Umsatz (Ist) <> Plan | Q4', '--workspace', 'A&B'] },
  { what: 'Umlaute und Apostroph', args: ['--report', "Marge Süd d'Or", '--workspace', 'Größe'] },
  { what: 'Backslash am Ende', args: ['--out', 'C:\\Pro jekte\\'] },
  { what: 'leeres Argument', args: ['--model', ''] },
];
for (const c of cases) {
  const line = C.buildLine(['dwg'].concat(c.args), 'win32');
  const r = win(line);
  S.ok(r.argv && JSON.stringify(r.argv.slice(1)) === JSON.stringify(c.args), 'win32 ' + c.what, line + ' → ' + JSON.stringify(r.argv || r.split));
}
{ const l = C.buildLine(['dwg', '--pbip', '\\\\fs01\\BI Team\\Projekte'], 'win32'); S.ok(l === 'dwg --pbip "\\\\fs01\\BI Team\\Projekte"', 'win32: Backslashes im UNC nicht verdoppelt', l); }
const rejects = [['Q4 "Plan & Ist', '"'], ['Vertrieb %USERNAME%', '%'], ['x" & calc.exe & echo "', '"'], ['Hallo!', '!'], ['a^b', '^'], ['Zeile1\nZeile2', '\n']];
for (const [v, ch] of rejects) {
  const e = code(() => C.buildLine(['dwg', '--report', v], 'win32'));
  S.ok(e && e.code === 'EBADCHAR' && e.char === ch && e.value === v, 'win32 lehnt ab: ' + JSON.stringify(v), e && (e.code + ' ' + JSON.stringify(e.char)));
}
S.ok(win('dwg --workspace "Vertrieb %USERNAME%"').argv[2] === 'Vertrieb max', 'Gegenprobe: % würde cmd.exe auch in Anführungszeichen ersetzen');

S.section('win32: dwg-Befehl mit Leerzeichen');
const pd = (s, plat) => C.parseDwg(s, plat, plat === 'win32' ? WH : PH);
S.ok(JSON.stringify(pd('dwg', 'win32')) === '["dwg"]' && JSON.stringify(pd('', 'posix')) === '["dwg"]', 'dwg bzw. leer → dwg');
S.ok(JSON.stringify(pd('node C:\\Users\\Max Muster\\dwg-cli\\dwg.mjs', 'win32')) === JSON.stringify(['node', 'C:\\Users\\Max Muster\\dwg-cli\\dwg.mjs']), 'node C:\\Users\\Max Muster\\dwg-cli\\dwg.mjs ohne Anführungszeichen');
S.ok(JSON.stringify(pd('C:\\Program Files\\nodejs\\node.exe C:\\Users\\Max Muster\\dwg-cli\\dwg.mjs', 'win32')) === JSON.stringify(['C:\\Program Files\\nodejs\\node.exe', 'C:\\Users\\Max Muster\\dwg-cli\\dwg.mjs']), 'node.exe mit Leerzeichen im Pfad');
S.ok(JSON.stringify(pd('"C:\\Program Files\\nodejs\\node.exe" "D:\\dwg cli\\dwg.mjs"', 'win32')) === JSON.stringify(['C:\\Program Files\\nodejs\\node.exe', 'D:\\dwg cli\\dwg.mjs']), 'mit Anführungszeichen');
S.ok(JSON.stringify(pd('C:\\Tools\\dwg\\dwg.cmd', 'win32')) === JSON.stringify(['C:\\Tools\\dwg\\dwg.cmd']) && JSON.stringify(pd('npx dwg', 'win32')) === '["npx","dwg"]', 'dwg.cmd-Pfad bzw. npx dwg');
S.ok(JSON.stringify(pd('~/dwg-cli/dwg.mjs', 'posix')) === JSON.stringify(['node', '/home/max/dwg-cli/dwg.mjs']), 'nur Skriptpfad mit ~ → node + absoluter Pfad');
{
  const line = C.buildLine(pd('node C:\\Users\\Max Muster\\dwg-cli\\dwg.mjs', 'win32').concat(['check', '--spec', 'C:\\Users\\Max Muster\\Projekte\\Vertrieb\\mockup\\app-spec.json']), 'win32');
  const r = win(line);
  S.ok(r.argv && r.argv[0] === 'node' && r.argv[1] === 'C:\\Users\\Max Muster\\dwg-cli\\dwg.mjs' && r.argv[4] === 'C:\\Users\\Max Muster\\Projekte\\Vertrieb\\mockup\\app-spec.json', 'win32: node + Skript + Pfade mit Leerzeichen', line);
}

S.section('posix: /bin/sh');
if (!shOk) S.skipped('/bin/sh fehlt (Windows)');
else {
  const pcases = [
    ['Finanzen & Controlling', 'Umsatz 2026', ap('~/Meine Projekte/Umsatz', 'posix')],
    ['Finanzen', 'Q4 "Plan & Ist', '/tmp/x'],
    ['Vertrieb %USERNAME%', 'Plan $HOME `id` $(id)', '/tmp/x'],
    ["d'Or", 'Zeile1\nZeile2', '/tmp/Mein Ordner/'],
    ['~Team', '*', '-'],
    ['x" & calc.exe & echo "', '\\\\fs01\\BI Team', ''],
  ];
  for (const [w, r, o] of pcases) {
    const args = ['fabric', 'pull', '--workspace', w, '--report', r, '--out', o, '--json'];
    const line = C.buildLine(['dwg'].concat(args), 'posix');
    let got = null; try { got = sh(line); } catch (e) { got = e.message; }
    S.ok(JSON.stringify(got) === JSON.stringify(args), 'posix ' + JSON.stringify([w, r, o]), line + ' → ' + JSON.stringify(got));
  }
  S.ok((code(() => C.buildLine(['dwg', 'a\0b'], 'posix')) || {}).code === 'EBADCHAR', 'posix: NUL abgelehnt');
  // Programm mit Leerzeichen (node + Skript): Skript als eigenes Argument
  const script = path.join(BIN, 'mein dwg.mjs'); fs.writeFileSync(script, 'process.stdout.write(JSON.stringify(process.argv.slice(2)));\n');
  const line = C.buildLine(C.parseDwg('node ' + script, 'posix', PH).concat(['check', '--spec', '/tmp/a b/app-spec.json']), 'posix');
  let got = null; try { got = sh(line); } catch (e) { got = e.message; }
  S.ok(JSON.stringify(got) === JSON.stringify(['check', '--spec', '/tmp/a b/app-spec.json']), 'posix: node + Skriptpfad mit Leerzeichen', line + ' → ' + JSON.stringify(got));
}

S.section('add-only nach Herkunft (Vertrag MK_EXPORT.addOnlyOf)');
const leaf = v => ({ type: 'leaf', visual: v });
const states = [
  ['frischer Entwurf', { pages: [{ name: 'A', layout: leaf({ kind: 'kpi' }) }] }, false],
  ['eingelesen (Seite mit pbir)', { pages: [{ name: 'A', pbir: { page: 'p1' }, layout: leaf(null) }] }, true],
  ['Kachel mit pbir', { pages: [{ name: 'A', layout: { type: 'split', children: [{ node: leaf({ pbir: { page: 'p1' } }) }] } }] }, true],
  ['gerahmt (framedFrom)', { pages: [{ name: 'A · DatenWG', framedFrom: { name: 'A' }, layout: leaf(null) }] }, true],
  ['Fabric App (source.rayfin)', { source: { rayfin: { name: 'X' } }, pages: [] }, true],
  ['aus Fabric geholt (source.fabric)', { source: { fabric: { workspace: 'W' } }, pages: [{ name: 'A', layout: leaf(null) }] }, true],
  ['source.pbir', { source: { pbir: {} }, pages: [] }, true],
];
let ZIP = null; try { ZIP = require(path.join(REPO, 'assets', 'mockup', 'export.js')); } catch (e) { ZIP = null; }
for (const [what, st, want] of states) {
  S.ok(C.addOnlyOf(st) === want, 'addOnlyOf: ' + what + ' → ' + want);
  if (ZIP && ZIP.addOnlyOf) S.ok(!!ZIP.addOnlyOf(st) === want, 'gleich MK_ZIP.addOnlyOf: ' + what);
}
if (!ZIP || !ZIP.addOnlyOf) S.skipped('MK_ZIP.addOnlyOf (export.js) noch nicht da, Vergleich entfällt');

S.section('Dateinamen, Prüfsumme, Zielordner');
S.ok(JSON.stringify(C.uniqueNames(['pbir-visuals.Umsatz.json', 'pbir-visuals.umsatz.json', 'pbir-visuals.Umsatz.json', 'x'])) === JSON.stringify(['pbir-visuals.Umsatz.json', 'pbir-visuals.umsatz_2.json', 'pbir-visuals.Umsatz_3.json', 'x']), 'gleicher Slug → _2, _3 (ohne Groß/klein)');
if (ZIP && ZIP.uniqueNames) S.ok(JSON.stringify(ZIP.uniqueNames(['a.json', 'A.json', 'b'].map(name => ({ name }))).map(f => f.name)) === JSON.stringify(C.uniqueNames(['a.json', 'A.json', 'b'])), 'gleich MK_ZIP.uniqueNames');
const h1 = C.hashText('{"a":1}'), h2 = C.hashText('{"a":2}');
S.ok(h1 === C.hashText('{"a":1}') && h1 !== h2 && /^[0-9a-f]{8}:\d+$/.test(h1), 'Prüfsumme stabil und empfindlich', h1 + ' ' + h2);
const dt = C.datedTargets('/home/max/Projekte/Fabric-Umsatz', '2026-12-21', 3);
S.ok(JSON.stringify(dt) === JSON.stringify(['/home/max/Projekte/Fabric-Umsatz', '/home/max/Projekte/Fabric-Umsatz-2026-12-21', '/home/max/Projekte/Fabric-Umsatz-2026-12-21-2', '/home/max/Projekte/Fabric-Umsatz-2026-12-21-3']), 'Zielordner mit Datum', JSON.stringify(dt));

S.section('Modell in anderem Workspace (dwg fabric pull → deploy --model)');
S.ok(C.modelArg('Vertrieb', 'Zentral', 'Finanzen & Controlling') === 'Zentral/Vertrieb', 'anderer Workspace: <Workspace>/<Modell>');
S.ok(C.modelArg('Vertrieb', 'finanzen', 'Finanzen') === 'Vertrieb' && C.modelArg('Vertrieb', '', 'X') === 'Vertrieb', 'gleicher Workspace (Groß/klein egal) oder unbekannt: nur der Name');
S.ok(C.modelArg('', 'Zentral', 'X') === '' && C.modelArg(null, null, 'X') === '', 'ohne Modell leer');
S.ok(C.modelArg('Vertrieb', 'Zentral', '') === 'Zentral/Vertrieb', 'Ziel noch offen (Befehl fürs Terminal): mit Workspace');
const MARK = { tool: 'dwg fabric pull', reports: { 'Umsatz 2026.Report': { workspace: 'Finanzen', report: 'Umsatz 2026', pulledAt: '2026-12-20T10:00:00.000Z', reportHash: 'ab', model: 'Vertrieb', modelWorkspace: 'Zentral', modelDir: 'Vertrieb.SemanticModel' }, 'Alt.Report': { workspace: 'W', report: 'Alt' } } };
const pe = C.pullEntry(MARK, ['umsatz 2026.report']);
S.ok(pe && pe.dir === 'Umsatz 2026.Report' && pe.model === 'Vertrieb' && pe.modelWorkspace === 'Zentral' && pe.workspace === 'Finanzen' && pe.report === 'Umsatz 2026', 'Merkdatei: Eintrag zum Berichtsordner (Groß/klein egal)', JSON.stringify(pe));
S.ok(C.pullEntry(MARK, ['Anderer.Report']) === null && C.pullEntry({}, ['x']) === null && C.pullEntry(null, ['x']) === null && C.pullEntry({ reports: { 'A.Report': 'kaputt' } }, ['A.Report']) === null, 'kein passender oder kaputter Eintrag: null');
S.ok(C.jsonOf('{"a":1}').a === 1 && C.jsonOf('Hinweis vorab\n{\n  "a": 2\n}\n').a === 2 && C.jsonOf('kein JSON') === null && C.jsonOf('') === null, 'jsonOf: JSON auch nach Text davor, sonst null');

S.section('Plan aus dwg deploy --plan --json (echte Ausgaben von dwg mit Attrappe für fab)');
// gekürzt aus `dwg deploy … --add-only --no-app --plan --json` mit DWG_DEPLOY_RUNNER=deploy/test/fake-runner.mjs (dwg 21.12.2026)
const PLAN = { mode: 'plan', workspace: 'Test WS', model: 'ChartKitchen byDatenWG Demo', modelWorkspace: 'Zentral', problems: [], notes: [], warnings: [{ code: 'SERVICE_REPLACE', text: 'Der Bericht im Workspace wird ersetzt. Änderungen im Service seit dem Holen am 20.12.2026, 10:00 gehen verloren.' }], pbip: { name: 'DWG GuV', addOnly: true, pulled: { workspace: 'Test WS', report: 'DWG GuV', pulledAt: '2026-12-20T10:00:00.000Z', file: '/home/max/Projekte/Umsatz/.dwg-fabric-pull.json' } }, steps: [{ id: 'check', title: 'dwg check' }, { id: 'ids', title: 'IDs lesen' }] };
const planOf = (svc, extra) => JSON.stringify(Object.assign(JSON.parse(JSON.stringify(PLAN)), extra || {}, { pbip: Object.assign({}, PLAN.pbip, svc === undefined ? {} : { service: svc }) }), null, 2);
const changed = C.planView(C.jsonOf(planOf({ same: false }, { problems: ['Bericht: „DWG GuV“ wurde im Workspace seit dem Holen am 20.12.2026, 10:00 geändert; der Deploy würde diese Änderungen überschreiben. Erst neu holen (node dwg.mjs fabric pull --workspace "Test WS" --report "DWG GuV" --out "/home/max/Projekte/Umsatz" --force), dann erneut deployen; die Seiten baut dwg aus der Spec neu.'] })));
S.ok(changed && changed.replace && changed.service === 'changed' && changed.problems.length === 1 && changed.pulled.report === 'DWG GuV' && changed.pulled.file.endsWith('.dwg-fabric-pull.json'), 'geändert im Workspace: SERVICE_REPLACE, service changed, Problem', JSON.stringify(changed));
S.ok(changed.model === 'ChartKitchen byDatenWG Demo' && changed.modelWorkspace === 'Zentral' && changed.workspace === 'Test WS' && changed.addOnly, 'Plan nennt Modell und Modell-Workspace');
const same = C.planView(C.jsonOf(planOf({ same: true }, { notes: ['Bericht im Workspace unverändert seit dem Holen am 20.12.2026, 10:00 (Vergleich per fab export).'] })));
S.ok(same.service === 'same' && !same.problems.length && same.notes.length === 1, 'unverändert: service same, kein Problem');
const failed = C.planView(C.jsonOf(planOf({ error: '[NotFound] Attrappe ohne Stand im Workspace' })));
S.ok(failed.service === 'unchecked' && failed.serviceError === '[NotFound] Attrappe ohne Stand im Workspace', 'Vergleich ging nicht (fab export): unchecked mit Grund');
const noRunner = C.planView(C.jsonOf(planOf(undefined, { notes: ['Vergleich mit dem Workspace: nicht geprüft; die Warnung SERVICE_REPLACE gilt.'] })));
S.ok(noRunner.service === 'unchecked' && noRunner.serviceError === '', 'ohne Runner (kein Vergleich): unchecked');
const other = C.planView(C.jsonOf(planOf(undefined, { warnings: [], notes: ['Bericht geholt aus „Test WS“ („DWG GuV“), Ziel ist „Anderer WS“ („DWG GuV“): fab import -f ersetzt dort einen gleichnamigen Bericht.'] })));
S.ok(other.service === null && !other.replace, 'anderer Ziel-Workspace: keine Warnung, kein Vergleich');
S.ok(C.planView({ mode: 'plan' }) === null && C.planView(null) === null && C.planView(C.jsonOf('Fehler: --spec fehlt.')) === null, 'kein Plan (Aufruffehler): null');

S.section('Quelltext');
const src = fs.readFileSync(path.join(REPO, 'mockup-app', 'claude-app.js'), 'utf8');
S.ok(!/childProcess\.exec\([^)]*cwd:\s*(proj|pth)\b/.test(src), 'exec nie mit dem Kundenordner als Arbeitsordner');
S.ok(!/\$\{LS\.get\('dwg'/.test(src), 'dwg-Befehl geht nie roh in die Zeile');
S.ok(!/\.mkt-offer/.test(src) && /--mk-dock-right/.test(src), 'Tour-Angebot nicht mehr per CSS verschoben, nur die Variable --mk-dock-right');
S.ok(/--plan --json/.test(src) && !/' --plan'\s*,/.test(src), 'Plan wird als JSON gelesen');
const de = src.slice(src.indexOf('de: {'), src.indexOf('en: {'));
S.ok(!/[–—]/.test(de), 'deutsche Texte ohne Gedankenstriche');

S.done();
