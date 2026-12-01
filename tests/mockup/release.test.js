#!/usr/bin/env node
'use strict';
/* Prüft scripts/mockup-release.js an einer Kopie von app.js, mockup-kitchen.html, README.md und CHANGELOG.md (unter 2 s).
   Das Repo selbst bleibt unberührt (--root auf einen Temp-Ordner, --no-check, festes Datum über MK_TODAY).

   node tests/mockup/release.test.js [--quiet] */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { REPO, suite, tmpDir, mkVersion } = require('./lib/env');

const S = suite('release');
const SCRIPT = path.join(REPO, 'scripts', 'mockup-release.js');
const FILES = ['assets/mockup/app.js', 'mockup-kitchen.html', 'assets/mockup/README.md', 'assets/mockup/CHANGELOG.md'];
const LOG = 'assets/mockup/CHANGELOG.md';
// Abschnitt „## Unveröffentlicht“ im CHANGELOG der Kopie setzen oder entfernen (das Repo hat ihn nur zwischen zwei Releases)
function setOpen(root, on) {
  const f = path.join(root, LOG); let md = fs.readFileSync(f, 'utf8');
  md = md.replace(/^## Unveröffentlicht[^\n]*\n[\s\S]*?(?=^## )/m, '');
  if (on) { const i = md.search(/^## /m); md = md.slice(0, i) + '## Unveröffentlicht (Test)\n\n- Eintrag aus der Welle\n\n' + md.slice(i); }
  fs.writeFileSync(f, md);
}

const roots = [];
function fresh() {
  const root = tmpDir('mk-release-'); roots.push(root);
  for (const f of FILES) { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.copyFileSync(path.join(REPO, f), path.join(root, f)); }
  return root;
}
const rel = (root, ...a) => spawnSync(process.execPath, [SCRIPT, ...a, '--root', root, '--no-check'], { encoding: 'utf8', env: Object.assign({}, process.env, { MK_TODAY: '2026-12-01' }) });
const relEnv = (root, env, ...a) => spawnSync(process.execPath, [SCRIPT, ...a, '--root', root, '--no-check'], { encoding: 'utf8', env: Object.assign({}, process.env, env) });
const rd = (root, f) => fs.readFileSync(path.join(root, f), 'utf8');
const stamps = html => [...new Set([...html.matchAll(/assets\/mockup\/[^"?]+\?v=([^"]+)"/g)].map(m => m[1]))];

try {
  const cur = mkVersion();
  const [ma, mi, pa] = cur.split('.').map(Number);
  const next = ma + '.' + mi + '.' + (pa + 1);
  const curStamp = stamps(rd(REPO, 'mockup-kitchen.html'))[0];

  S.section('Eingaben');
  { const root = fresh();
    const r = rel(root);
    S.ok(r.status === 2 && /Version fehlt/.test(r.stderr), 'ohne Version: Exit 2 mit Hinweis', r.status + ' ' + r.stderr);
    const r2 = rel(root, cur);
    S.ok(r2.status === 2 && /nicht größer/.test(r2.stderr), 'gleiche Version ohne --force: Exit 2', r2.status + ' ' + r2.stderr);
    const r3 = rel(root, next, '--stamp', 'kaputt');
    S.ok(r3.status === 2, 'falscher Stempel: Exit 2', r3.status);
    const r4 = rel(root, next, '--dry-run');
    S.ok(r4.status === 0 && FILES.every(f => rd(root, f) === rd(REPO, f)), 'Probelauf schreibt nichts', r4.stdout);
    S.ok(/Probelauf/.test(r4.stdout) && r4.stdout.includes(next), 'Probelauf nennt die Änderungen'); }

  S.section('Neue Version, gleicher Tag, „Unveröffentlicht“ im CHANGELOG');
  { const root = fresh(); setOpen(root, true);
    const r = relEnv(root, { MK_TODAY: curStamp.slice(0, 4) + '-' + curStamp.slice(4, 6) + '-' + curStamp.slice(6, 8) }, next);
    const app = rd(root, 'assets/mockup/app.js'), html = rd(root, 'mockup-kitchen.html'), md = rd(root, 'assets/mockup/README.md'), log = rd(root, LOG);
    S.ok(app.includes("window.MK_VERSION = '" + next + "';"), 'MK_VERSION gesetzt: ' + next);
    const st = stamps(html), letter = curStamp.slice(8);
    const want = curStamp.slice(0, 8) + (letter ? letter.slice(0, -1) + String.fromCharCode(letter.charCodeAt(letter.length - 1) + 1) : 'a');
    S.ok(st.length === 1 && st[0] === want, 'alle Stempel auf den nächsten Buchstaben: ' + curStamp + ' → ' + st.join('/'), want);
    S.ok((html.match(/\?v=/g) || []).length === (rd(REPO, 'mockup-kitchen.html').match(/\?v=/g) || []).length, 'Zahl der Stempel unverändert');
    S.ok(new RegExp('^# .*\\(v' + next.replace(/\./g, '\\.') + '\\)', 'm').test(md) || !/^# .*\(v\d/m.test(rd(REPO, 'assets/mockup/README.md')), 'README-Kopf trägt die neue Version');
    S.ok(new RegExp('^## v' + next.replace(/\./g, '\\.') + ' \\(\\d{2}\\.\\d{2}\\.\\d{4}\\)\\n\\n- Eintrag aus der Welle').test(log.slice(log.search(/^## /m))), '„Unveröffentlicht“ wird zum Abschnitt der Version, Text bleibt');
    S.ok(!/^## Unveröffentlicht/m.test(log), 'kein „Unveröffentlicht“ mehr');
    S.ok(r.status === 0 && !/Gerüst/.test(r.stdout), 'kein Gerüst, Exit 0', r.status + ' ' + r.stdout.slice(-200));
    S.ok(!new RegExp('^## .*v' + next.replace(/\./g, '\\.')).test(md.replace(/^# .*$/m, '')), 'README bekommt keinen Versionsabschnitt'); }

  S.section('Neue Version ohne „Unveröffentlicht“: Gerüst im CHANGELOG');
  { const root = fresh(); setOpen(root, false);
    const r = rel(root, next); const log = rd(root, LOG), html = rd(root, 'mockup-kitchen.html');
    S.ok(new RegExp('^## v' + next.replace(/\./g, '\\.') + ' \\(').test(log.slice(log.search(/^## /m))), 'fehlender Abschnitt als erster ##-Abschnitt im CHANGELOG eingefügt');
    S.ok(r.status === 3 && /Gerüst/.test(r.stdout), 'Gerüst gemeldet, Exit 3', r.status + ' ' + r.stdout.slice(-200));
    const diff = html.split('\n').filter((l, i) => l !== rd(REPO, 'mockup-kitchen.html').split('\n')[i]);
    S.ok(diff.every(l => /\?v=/.test(l)), 'im HTML ändern sich nur Zeilen mit Stempel (' + diff.length + ')'); }

  S.section('Neuer Tag, vorhandener Abschnitt');
  { const root = fresh();
    // Abschnitt der aktuellen Version mit Zusatz „, lokal“ vorbereiten, dann mit --force dieselbe Version freigeben
    const mdPath = path.join(root, LOG);
    let md = fs.readFileSync(mdPath, 'utf8');
    if (!new RegExp('^## .*v' + cur.replace(/\./g, '\\.') + '.*, lokal', 'm').test(md)) md = md.replace(/^(## [^\n]*v)\d+\.\d+\.\d+ \((\d{2}\.\d{2}\.\d{4})[^)]*\)/m, '$1' + cur + ' ($2, lokal auf `x`)');
    fs.writeFileSync(mdPath, md);
    const r = relEnv(root, { MK_TODAY: '2026-12-24' }, cur, '--force', '--date', '24.12.2026');
    const out = rd(root, LOG);
    S.ok(r.status === 0, 'vorhandener Abschnitt: Exit 0', r.status + ' ' + r.stderr);
    S.ok(stamps(rd(root, 'mockup-kitchen.html')).join() === '20261224a', 'neuer Tag beginnt bei a');
    S.ok(new RegExp('^## [^\\n]*v' + cur.replace(/\./g, '\\.') + ' \\(24\\.12\\.2026\\)$', 'm').test(out), 'Datum gesetzt, Zusatz „lokal“ entfernt');
    S.ok((out.match(new RegExp('^## [^\\n]*v' + cur.replace(/\./g, '\\.') + '\\b', 'gm')) || []).length === 1, 'kein zweiter Abschnitt'); }

  S.section('Fehlender Stempel');
  { const root = fresh();
    const p = path.join(root, 'mockup-kitchen.html');
    fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/(assets\/mockup\/a11y\.js)\?v=[^"]+"/, '$1"'));
    const r = rel(root, next, '--stamp', '20300101a');
    S.ok(/1 ergänzt/.test(r.stdout) && stamps(rd(root, 'mockup-kitchen.html')).join() === '20300101a', 'fehlender Stempel ergänzt, --stamp übernommen', r.stdout); }
} catch (e) { S.crash(e); }
roots.forEach(r => fs.rmSync(r, { recursive: true, force: true }));
S.done();
