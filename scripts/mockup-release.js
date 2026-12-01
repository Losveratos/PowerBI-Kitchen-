#!/usr/bin/env node
'use strict';
/* MockupKitchen · Release-Helfer für die Admin-Session (S10): Version, Stempel, README-Kopf und Changelog in einem
   Schritt, danach der Sammel-Runner.

   node scripts/mockup-release.js 0.14.0                  setzt alles, dann node scripts/mockup-check.js
   node scripts/mockup-release.js 0.14.0 --dry-run        zeigt nur, was sich ändern würde
   node scripts/mockup-release.js 0.14.0 --quick          danach nur die schnellen Stufen (--group node)
   node scripts/mockup-release.js 0.14.0 --no-check       ohne Runner
   Weitere Schalter: --stamp 20261205a (sonst Datum + nächster Buchstabe), --date 05.12.2026 (sonst heute;
   MK_TODAY=JJJJ-MM-TT ersetzt „heute“), --force (auch kleinere oder gleiche Version), --root <Ordner> (für Tests).

   Was gesetzt wird
     assets/mockup/app.js       window.MK_VERSION = '<Version>'  (die eine Quelle; Export, Kopfzeile, Einstieg lesen sie)
     mockup-kitchen.html        jeder ?v=-Stempel unter assets/mockup/ auf denselben neuen Wert; fehlende werden ergänzt
     assets/mockup/README.md    Versionsangabe in der Hauptüberschrift „# MockupKitchen (v<Version>)“
     assets/mockup/CHANGELOG.md Abschnitt „## v<Version> (<Datum>)“ (seit Welle 3b; ohne CHANGELOG.md wie früher im
                                README als „## Neu in v<Version> (<Datum>)“):
                                vorhanden → Zusatz wie „, lokal …“ im Datum fällt weg;
                                fehlt er, wird „## Unveröffentlicht …“ zu diesem Abschnitt (die Wellen tragen ihre
                                Änderungen dort ein); gibt es auch den nicht, wird ein Gerüst eingefügt und der Lauf
                                meldet, dass der Text noch fehlt.
   Exit-Code: der des Runners; 2 bei falscher Eingabe; 3 wenn der Abschnitt nur als Gerüst angelegt wurde. */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const args = process.argv.slice(2);
const has = f => args.includes(f);
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const ROOT = path.resolve(opt('--root') || path.join(__dirname, '..'));
const VERSION = args.find((a, i) => /^\d+\.\d+\.\d+$/.test(a) && !['--stamp', '--date', '--root'].includes(args[i - 1]));
const DRY = has('--dry-run');
const die = (msg, code) => { console.error('Fehler: ' + msg); process.exit(code || 2); };

if (!VERSION) die('Version fehlt. Aufruf: node scripts/mockup-release.js 0.14.0 [--dry-run] [--quick] [--no-check]');

const F = { app: 'assets/mockup/app.js', html: 'mockup-kitchen.html', readme: 'assets/mockup/README.md', changelog: 'assets/mockup/CHANGELOG.md' };
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const exists = rel => fs.existsSync(path.join(ROOT, rel));
const pad = n => String(n).padStart(2, '0');

/* ---------------------------------------------------------------- heute */
function today() {
  const fixed = process.env.MK_TODAY;
  if (fixed && /^\d{4}-\d{2}-\d{2}$/.test(fixed)) { const [y, m, d] = fixed.split('-').map(Number); return { y, m, d }; }
  const n = new Date(); return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() };
}
const T = today();
const dateDe = opt('--date') || pad(T.d) + '.' + pad(T.m) + '.' + T.y;
if (!/^\d{2}\.\d{2}\.\d{4}$/.test(dateDe)) die('--date im Format TT.MM.JJJJ');

/* ---------------------------------------------------------------- Version vergleichen */
const appSrc = read(F.app);
const VER_RX = /(window\.MK_VERSION\s*=\s*')([^']*)(';)/;
const vm = appSrc.match(VER_RX);
if (!vm) die(F.app + ': Zeile window.MK_VERSION = \'…\' nicht gefunden');
const old = vm[2];
const cmp = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
if (/^\d+\.\d+\.\d+$/.test(old) && cmp(VERSION, old) <= 0 && !has('--force')) die('neue Version ' + VERSION + ' ist nicht größer als ' + old + ' (--force, falls gewollt)');

/* ---------------------------------------------------------------- Stempel */
const html = read(F.html);
const TAG_RX = /((?:src|href)="assets\/mockup\/[^"?#]+)(\?v=[^"#]*)?"/g;
const oldStamps = [...new Set([...html.matchAll(TAG_RX)].map(m => (m[2] || '').replace('?v=', '')).filter(Boolean))];
function nextStamp() {
  const day = T.y + pad(T.m) + pad(T.d);
  const same = oldStamps.filter(s => s.startsWith(day)).map(s => s.slice(8)).sort((a, b) => a.length - b.length || a.localeCompare(b));
  if (!same.length) return day + 'a';
  const last = same[same.length - 1];
  if (!last) return day + 'a';
  const ch = last[last.length - 1];
  return day + (ch === 'z' ? last + 'a' : last.slice(0, -1) + String.fromCharCode(ch.charCodeAt(0) + 1));
}
const STAMP = opt('--stamp') || nextStamp();
if (!/^\d{8}[a-z]*$/.test(STAMP)) die('--stamp im Format JJJJMMTT plus Buchstabe, z. B. 20261205a');
let nTags = 0, nAdded = 0;
const htmlNew = html.replace(TAG_RX, (m, a, v) => { nTags++; if (!v) nAdded++; return a + '?v=' + STAMP + '"'; });

/* ---------------------------------------------------------------- README und CHANGELOG */
const readme = read(F.readme);
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const notes = [], logNotes = [];
let readmeNew = readme;
// Hauptüberschrift: „(v0.4)“ o. ä. → aktuelle Version
readmeNew = readmeNew.replace(/^(# [^\n]*\(v)(\d+(?:\.\d+){1,2})(\))/m, (m, a, v, b) => { if (v !== VERSION) notes.push('README-Kopf v' + v + ' → v' + VERSION); return a + VERSION + b; });
// Abschnitt zur Version: im CHANGELOG, solange es ihn gibt (Welle 3b), sonst wie früher im README
const useLog = exists(F.changelog);
const logOld = useLog ? read(F.changelog) : null;
let doc = useLog ? logOld : readmeNew; const docNotes = useLog ? logNotes : notes;
const secRx = new RegExp('^(#{2,3} [^\\n]*\\bv' + esc(VERSION) + '\\b[^\\n]*)$', 'm');
const sec = doc.match(secRx);
const openRx = /^(## Unveröffentlicht[^\n]*)$/m;
let scaffold = false;
if (sec) {
  // „(01.12.2026, lokal)“ oder „(01.12.2026, lokal auf `branch`)“ → „(<Datum>)“
  const fixed = sec[1].replace(/\((\d{2}\.\d{2}\.\d{4})(?:,[^)]*)?\)/, '(' + dateDe + ')');
  if (fixed !== sec[1]) { docNotes.push('Abschnitt: „' + sec[1].trim() + '“ → „' + fixed.trim() + '“'); doc = doc.replace(sec[1], fixed); }
} else if (useLog && openRx.test(doc)) {
  const head = '## v' + VERSION + ' (' + dateDe + ')';
  docNotes.push('„' + doc.match(openRx)[1].trim() + '“ → „' + head + '“'); doc = doc.replace(openRx, head);
} else {
  const block = (useLog ? '## v' : '## Neu in v') + VERSION + ' (' + dateDe + ')\n\n- (Änderungen eintragen)\n\n';
  const i = doc.search(/^## /m);
  doc = i >= 0 ? doc.slice(0, i) + block + doc.slice(i) : doc.trimEnd() + '\n\n' + block;
  scaffold = true;
  docNotes.push('Abschnitt zu v' + VERSION + ' fehlte: Gerüst eingefügt, Text ergänzen');
}
if (!useLog) readmeNew = doc;
const logNew = useLog ? doc : null;

/* ---------------------------------------------------------------- Schreiben */
const appNew = appSrc.replace(VER_RX, '$1' + VERSION + '$3');
console.log('MockupKitchen-Release ' + old + ' → ' + VERSION + (DRY ? '  (Probelauf, nichts geschrieben)' : ''));
console.log('  ' + F.app.padEnd(26) + 'MK_VERSION ' + old + ' → ' + VERSION);
console.log('  ' + F.html.padEnd(26) + nTags + ' Stempel ' + (oldStamps.join('/') || 'keine') + ' → ' + STAMP + (nAdded ? ' (' + nAdded + ' ergänzt)' : ''));
console.log('  ' + F.readme.padEnd(26) + (notes.length ? notes.join('; ') : 'unverändert'));
if (useLog) console.log('  ' + F.changelog.padEnd(26) + (logNotes.length ? logNotes.join('; ') : 'unverändert (Abschnitt vorhanden)'));
if (!DRY) {
  fs.writeFileSync(path.join(ROOT, F.app), appNew);
  fs.writeFileSync(path.join(ROOT, F.html), htmlNew);
  if (readmeNew !== readme) fs.writeFileSync(path.join(ROOT, F.readme), readmeNew);
  if (useLog && logNew !== logOld) fs.writeFileSync(path.join(ROOT, F.changelog), logNew);
}
if (scaffold) console.log('\nHinweis: Abschnitt in ' + (useLog ? 'CHANGELOG.md' : 'README.md') + ' ist nur ein Gerüst. Text eintragen, dann den Runner erneut starten.');
if (DRY || has('--no-check')) process.exit(scaffold && !DRY ? 3 : 0);

/* ---------------------------------------------------------------- Runner */
console.log('\nSammel-Runner' + (has('--quick') ? ' (schnelle Stufen)' : '') + ' …\n');
const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'mockup-check.js')].concat(has('--quick') ? ['--group', 'node'] : []).concat(has('--quiet') ? ['--quiet'] : []), { stdio: 'inherit', cwd: ROOT });
const code = r.status == null ? 1 : r.status;
process.exit(code || (scaffold ? 3 : 0));
