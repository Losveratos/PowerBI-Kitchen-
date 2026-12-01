#!/usr/bin/env node
'use strict';
/* Versions- und DE/EN-Abgleich ohne Browser (unter 1 s).

   Version: MK_VERSION in app.js ist die einzige Quelle; alle ?v=-Stempel in mockup-kitchen.html sind gleich,
   jede eingebundene Datei unter assets/mockup/ trägt einen; README (oder CHANGELOG) hat einen Abschnitt zur Version;
   export.js schreibt kein eigenes Versionsliteral.
   DE/EN: i18n.js + i18n-app.js haben dieselben Schlüssel, dieselben Platzhalter, keine leeren Texte; jeder
   data-i18n-Schlüssel im Markup existiert in beiden Sprachen.

   node tests/mockup/version.test.js [--quiet] */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { REPO, suite, mkVersion } = require('./lib/env');

const S = suite('version');
const read = rel => fs.readFileSync(path.join(REPO, rel), 'utf8');

try {
  const html = read('mockup-kitchen.html');
  const ver = mkVersion();

  S.section('Version');
  S.ok(ver && /^\d+\.\d+\.\d+$/.test(ver), 'MK_VERSION in app.js gesetzt und dreiteilig: ' + ver);

  const tags = [...html.matchAll(/<(?:script|link)\b[^>]*?(?:src|href)="(assets\/mockup\/[^"]+)"/g)].map(m => m[1]);
  S.ok(tags.length >= 20, 'mockup-kitchen.html bindet die Module ein (' + tags.length + ')');
  const unstamped = tags.filter(t => !/\?v=/.test(t));
  S.ok(!unstamped.length, 'jede eingebundene Datei unter assets/mockup/ hat einen ?v=-Stempel', unstamped.join(', '));
  const stamps = [...new Set(tags.map(t => (t.match(/\?v=([^"&#]+)/) || [])[1]).filter(Boolean))];
  S.ok(stamps.length === 1, 'alle ?v=-Stempel gleich: ' + stamps.join(' / '));
  S.ok(stamps.length === 1 && /^\d{8}[a-z]*$/.test(stamps[0]), 'Stempel im Format JJJJMMTT plus Buchstabe: ' + stamps[0]);
  const missing = tags.map(t => t.split('?')[0]).filter(f => !fs.existsSync(path.join(REPO, f)));
  S.ok(!missing.length, 'jede eingebundene Datei existiert', missing.join(', '));

  const exp = read('assets/mockup/export.js');
  S.ok(/VER\s*=\s*window\.MK_VERSION/.test(exp), 'export.js liest die Version aus window.MK_VERSION');
  S.ok(!/(?:VER|TOOL_VERSION|version)\s*=\s*'\d+\.\d+\.\d+'/.test(exp), 'export.js ohne eigenes Versionsliteral');

  const docs = ['assets/mockup/README.md', 'assets/mockup/CHANGELOG.md'].filter(f => fs.existsSync(path.join(REPO, f)));
  const head = new RegExp('^#{1,3} .*\\bv' + String(ver).replace(/\./g, '\\.') + '\\b', 'm');
  const where = docs.filter(f => head.test(read(f)));
  S.ok(where.length > 0, 'Abschnitt zu v' + ver + ' in ' + docs.join(' oder '), 'keine Überschrift mit v' + ver);
  const body = where.length ? read(where[0]).split(head)[1].split(/^#{1,3} /m)[0] : '';
  S.ok(where.length && !/\(Änderungen eintragen\)/.test(body) && body.trim().length > 40, 'Abschnitt zu v' + ver + ' hat Text (kein Gerüst aus mockup-release.js)', body.trim().slice(0, 80));

  S.section('DE/EN');
  const ctx = { console, localStorage: { getItem: () => null, setItem() {} }, document: { documentElement: { setAttribute() {} } } };
  ctx.window = ctx; vm.createContext(ctx);
  for (const f of ['i18n.js', 'i18n-app.js']) vm.runInContext(read('assets/mockup/' + f), ctx, { filename: f });
  const d = ctx.MK_I18N && ctx.MK_I18N.dict;
  S.ok(d && d.de && d.en, 'i18n.js und i18n-app.js laden ohne DOM');
  const de = Object.keys(d.de), en = Object.keys(d.en);
  const onlyDe = de.filter(k => !(k in d.en)), onlyEn = en.filter(k => !(k in d.de));
  S.ok(!onlyDe.length, 'jeder deutsche Schlüssel hat Englisch (' + de.length + ')', onlyDe.slice(0, 20).join(', '));
  S.ok(!onlyEn.length, 'jeder englische Schlüssel hat Deutsch (' + en.length + ')', onlyEn.slice(0, 20).join(', '));
  const ph = s => (String(s).match(/\{\w+\}/g) || []).sort().join(',');
  const phDiff = de.filter(k => k in d.en && ph(d.de[k]) !== ph(d.en[k]));
  S.ok(!phDiff.length, 'Platzhalter {…} in DE und EN gleich', phDiff.slice(0, 20).join(', '));
  const empty = [...de.filter(k => d.de[k] === '' || d.de[k] == null), ...en.filter(k => d.en[k] === '' || d.en[k] == null)];
  S.ok(!empty.length, 'keine leeren Texte', empty.slice(0, 20).join(', '));
  const used = [...new Set([...html.matchAll(/data-i18n(?:-html|-ph|-title|-aria)?="([^"]+)"/g)].map(m => m[1]))];
  const noKey = used.filter(k => !(k in d.de) || !(k in d.en));
  S.ok(used.length > 100 && !noKey.length, 'jeder data-i18n-Schlüssel im Markup existiert in DE und EN (' + used.length + ')', noKey.join(', '));
} catch (e) { S.crash(e); }
S.done();
