/* MockupKitchen · ZIP-Schreiber aus export.js, Selbsttest (Node)
 * Aufruf: node assets/mockup/export-zip-test.js
 * Lädt nur den ZIP-Teil von export.js (der Dialog-Teil bleibt ohne document still) und prüft das Archiv mit einem
 * eigenen Leser: Signaturen, Zentralverzeichnis, CRC32 gegen zlib.crc32, UTF-8-Namen, doppelte Namen, Binärdaten.
 * Ist Python da, öffnet zusätzlich zipfile das Archiv (testzip).
 */
'use strict';
const zlib = require('zlib');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const Z = require('./export.js');

let failures = 0, passed = 0;
function assert(cond, msg) { if (cond) passed++; else { failures++; console.error('FAIL: ' + msg); } }

// ---------------------------------------------------------------- CRC32 gegen zlib
for (const s of ['', 'a', '123456789', 'Übersicht · Δ PY', 'x'.repeat(10000)]) {
  const b = Buffer.from(s, 'utf8');
  assert(Z.crc32(new Uint8Array(b)) === zlib.crc32(b), 'crc32 wie zlib für ' + JSON.stringify(s.slice(0, 20)));
}
assert(Z.crc32(new TextEncoder().encode('123456789')) === 0xCBF43926, 'crc32 Prüfwert 123456789');

// ---------------------------------------------------------------- Leser (nur stored)
function readZip(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength); const dec = new TextDecoder();
  const eocd = buf.length - 22; assert(dv.getUint32(eocd, true) === 0x06054b50, 'Ende des Zentralverzeichnisses am Schluss');
  const n = dv.getUint16(eocd + 10, true), cdSize = dv.getUint32(eocd + 12, true), cdOff = dv.getUint32(eocd + 16, true);
  assert(cdOff + cdSize === eocd, 'Zentralverzeichnis liegt direkt vor dem Ende');
  const out = []; let p = cdOff;
  for (let i = 0; i < n; i++) {
    assert(dv.getUint32(p, true) === 0x02014b50, 'Zentraleintrag ' + i);
    const flags = dv.getUint16(p + 8, true), method = dv.getUint16(p + 10, true), crc = dv.getUint32(p + 16, true), size = dv.getUint32(p + 20, true), usize = dv.getUint32(p + 24, true);
    const nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
    const name = dec.decode(buf.subarray(p + 46, p + 46 + nl));
    assert(flags & 0x0800, 'UTF-8-Bit gesetzt: ' + name); assert(method === 0, 'stored: ' + name); assert(size === usize, 'Größen gleich: ' + name);
    assert(dv.getUint32(lo, true) === 0x04034b50, 'lokaler Kopf: ' + name);
    const lnl = dv.getUint16(lo + 26, true), lel = dv.getUint16(lo + 28, true);
    assert(dec.decode(buf.subarray(lo + 30, lo + 30 + lnl)) === name, 'Name im lokalen Kopf: ' + name);
    assert(dv.getUint32(lo + 14, true) === crc, 'CRC im lokalen Kopf: ' + name);
    const data = buf.subarray(lo + 30 + lnl + lel, lo + 30 + lnl + lel + size);
    assert(zlib.crc32(Buffer.from(data)) === crc, 'CRC stimmt: ' + name);
    out.push({ name, data }); p += 46 + nl + el + cl;
  }
  return out;
}

// ---------------------------------------------------------------- Archiv
const png = new Uint8Array(300); for (let i = 0; i < png.length; i++) png[i] = (i * 37) & 0xFF;
const spec = JSON.stringify({ meta: { name: 'Vertrieb Übersicht' }, pages: [] }, null, 2);
const files = [
  { name: 'mockup-spec.json', data: spec },
  { name: 'AGENT-BRIEF.md', data: '# Brief\n„Größe" Δ' },
  { name: 'pbir-visuals.Ubersicht.json', data: '[]' },
  { name: 'pbir-visuals.Ubersicht.json', data: '[1]' },           // gleicher Slug zweier Seiten
  { name: 'page-1-Übersicht.png', data: png },
  { name: 'leer.txt', data: '' },
];
const zip = Z.zip(files, new Date(2026, 11, 1, 10, 30, 0));
const got = readZip(zip);
assert(got.length === files.length, 'alle Dateien im Archiv');
assert(got.map(f => f.name).join('|') === 'mockup-spec.json|AGENT-BRIEF.md|pbir-visuals.Ubersicht.json|pbir-visuals.Ubersicht_2.json|page-1-Übersicht.png|leer.txt', 'Namen und Reihenfolge, Dublette mit _2');
assert(new TextDecoder().decode(got[0].data) === spec, 'Text unverändert');
assert(Buffer.compare(Buffer.from(got[4].data), Buffer.from(png)) === 0, 'Binärdaten unverändert');
assert(got[5].data.length === 0, 'leere Datei');
{ const dv = new DataView(zip.buffer); const d = dv.getUint16(12, true), t = dv.getUint16(10, true);
  assert((d >> 9) + 1980 === 2026 && ((d >> 5) & 15) === 12 && (d & 31) === 1, 'DOS-Datum 2026-12-01'); assert((t >> 11) === 10 && ((t >> 5) & 63) === 30, 'DOS-Zeit 10:30'); }
assert(Z.uniqueNames([{ name: 'a.json' }, { name: 'A.json' }, { name: 'a.json' }]).map(f => f.name).join(',') === 'a.json,A_2.json,a_3.json', 'Dubletten ohne Rücksicht auf Groß/klein');
assert(readZip(Z.zip([])).length === 0, 'leeres Archiv');

// ---------------------------------------------------------------- Herkunft, Dateinamen, Slicer-Namen (Review D, Vertrag 4.x)
const slug = s => String(s || 'seite').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40) || 'Seite';
const leaf = visual => ({ type: 'leaf', visual });
const pageOf = (extra, visual) => Object.assign({ id: 'p', name: 'S', layout: { type: 'split', children: [{ node: leaf(visual || { id: 'v' }) }] } }, extra);
assert(Z.addOnlyOf({ pages: [pageOf()] }) === false, 'addOnly: neuer Entwurf ohne Herkunft = false');
assert(Z.addOnlyOf({ pages: [pageOf({ pbir: { page: 'p1' } })] }) === true, 'addOnly: Seite aus dem PBIP (pbir)');
assert(Z.addOnlyOf({ pages: [pageOf({ framedFrom: { name: 'Ergebnis' } })] }) === true, 'addOnly: gerahmte Seite (framedFrom)');
assert(Z.addOnlyOf({ pages: [pageOf({}, { id: 'v', rayfin: { id: 'x' } })] }) === true, 'addOnly: Kachel aus der Fabric App (rayfin)');
assert(Z.addOnlyOf({ pages: [pageOf({}, { id: 'v', pbir: { visual: 'x' } })] }) === true, 'addOnly: Kachel aus dem PBIP in tiefem Baum');
for (const k of ['pbir', 'rayfin', 'fabric']) assert(Z.addOnlyOf({ source: { [k]: { name: 'x' } }, pages: [] }) === true, 'addOnly: source.' + k);
assert(Z.addOnlyOf(null) === false, 'addOnly: kein Zustand');
{ const n = Z.pbirFileNames([{ id: 'a', name: 'Übersicht' }, { id: 'b', name: 'Ubersicht' }, { id: 'c', name: 'ÜBERSICHT' }], slug);
  assert(n.a === 'pbir-visuals.Ubersicht.json' && n.b === 'pbir-visuals.Ubersicht_2.json' && n.c === 'pbir-visuals.UBERSICHT_3.json', 'pbir-Dateinamen je Seite eindeutig (gleicher Slug, Groß/klein)'); }
{ const n = Z.slicerNames([{ table: 'DimDate', name: 'Year' }, { table: 'DimFiscal', name: 'Year' }, { table: 'DimFiscal', name: 'Year' }, { table: 'X', name: 'Region' }], 2, slug);
  assert(n.join(',') === 'mk_slicer_Year_p2,mk_slicer_DimFiscal_Year_p2,mk_slicer_DimFiscal_Year_2_p2,mk_slicer_Region_p2', 'Slicer-Namen: Tabelle bei gleichem Feldnamen, dann Nummer (wie slicer_names im Skill): ' + n.join(',')); }

// ---------------------------------------------------------------- Texte exp.x.* nur aus i18n.js (kein Rückfall in export.js)
{ const vm = require('vm'); const ctx = { console, localStorage: { getItem: () => null, setItem() {} }, document: { documentElement: { setAttribute() {} } } };
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(__dirname, 'i18n.js'), 'utf8'), ctx, { filename: 'i18n.js' });
  const d = ctx.MK_I18N.dict, src = fs.readFileSync(path.join(__dirname, 'export.js'), 'utf8');
  const used = [...new Set([...src.matchAll(/\bXT\([^,]+,\s*'(\w+)'/g)].map(m => m[1]))];
  const miss = used.filter(k => !d.de['exp.x.' + k] || !d.en['exp.x.' + k]);
  assert(used.length >= 13 && !miss.length, 'exp.x.*: jeder Text aus export.js in i18n.js, Deutsch und Englisch (' + used.length + '), fehlt: ' + miss.join(', '));
  const xde = Object.keys(d.de).filter(k => k.startsWith('exp.x.')).sort().join(), xen = Object.keys(d.en).filter(k => k.startsWith('exp.x.')).sort().join();
  assert(xde === xen, 'exp.x.*: gleiche Schlüssel in Deutsch und Englisch');
  assert(!/XTXT|I18N\.has\('exp\.x\./.test(src), 'export.js ohne eigene Rückfalltexte für exp.x.*'); }

// ---------------------------------------------------------------- Gegenprobe mit Python zipfile (wenn vorhanden)
const tmp = path.join(os.tmpdir(), 'mk-zip-test-' + process.pid + '.zip'); fs.writeFileSync(tmp, zip);
let py = null;
for (const cmd of ['python', 'python3']) { try { py = execFileSync(cmd, ['-I', '-c', 'import sys,zipfile;sys.stdout.reconfigure(encoding="utf-8");z=zipfile.ZipFile(sys.argv[1]);print(z.testzip() or "ok");print("|".join(z.namelist()))', tmp], { encoding: 'utf8' }); break; } catch (e) { /* nächster Versuch */ } }
fs.unlinkSync(tmp);
if (py) { const [res, names] = py.trim().split(/\r?\n/); assert(res === 'ok', 'zipfile.testzip ok'); assert(names.split('|').length === files.length && names.includes('page-1-Übersicht.png'), 'zipfile liest UTF-8-Namen'); }
else console.log('(Python nicht gefunden, Gegenprobe übersprungen)');

console.log(`export-zip-test: ${passed} ok, ${failures} Fehler`);
process.exit(failures ? 1 : 0);
