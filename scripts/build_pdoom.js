#!/usr/bin/env node
/* Baut die p(doom)-Rangliste und alle Zählwerte in pdoom-ki-risiko.html aus assets/pdoom/pdoom-data.js.
   Aufruf: node scripts/build_pdoom.js  (danach scripts/build_md.py und build_seo.js wie gewohnt) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets/pdoom/pdoom-data.js'), 'utf8'), ctx);
const { rows, stand } = ctx.window.PDOOM;

const de = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toString().replace('.', ',');
const median = a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const band = v => v == null ? 'qual' : v < 10 ? 'low' : v < 50 ? 'mid' : 'high';

const num = rows.filter(r => r.v != null), vs = num.map(r => r.v);
const grp = k => num.filter(r => r.k === k).map(r => r.v);
const years = rows.map(r => r.y);
const S = {
  total: rows.length,
  numeric: num.length,
  under20: vs.filter(v => v < 20).length,
  ge50: vs.filter(v => v >= 50).length,
  gt50: vs.filter(v => v > 50).length,
  median: de(median(vs)),
  mean: de(mean(vs)),
  y0: Math.min(...years), y1: Math.max(...years),
  neu: rows.filter(r => r.n).length,
  medForschung: de(median(grp('Forschung'))),
  medIndustrie: de(median(grp('CEO/Industrie'))),
  medPrognose: de(median(grp('Prognose'))),
  nPrognose: grp('Prognose').length,
  stand,
};
S.range = `${S.y0}–${S.y1}`;

const tr = rows.map(r => `          <tr${r.n ? ' class="is-new"' : ''}><td class="country"><a class="src-link" href="${esc(r.u)}" target="_blank" rel="noopener" title="Quelle: ${esc(r.q)}">${esc(r.p)}<span class="ext">↗</span></a>${r.n ? ' <span class="new-tag">neu</span>' : ''}</td><td>${esc(r.k)}</td><td>${r.y}</td><td><span class="grp ${band(r.v)}">${esc(r.o)}</span></td><td class="value">${r.v == null ? '—' : de(r.v, 2) + ' %'}</td></tr>`).join('\n');

const file = path.join(ROOT, 'pdoom-ki-risiko.html');
let html = fs.readFileSync(file, 'utf8');
html = html.replace(/(<!--pdoom-rank:start-->)[\s\S]*?(<!--pdoom-rank:end-->)/, `$1\n${tr}\n          $2`);
let missing = [];
html = html.replace(/(<span data-pdoom="(\w+)">)[^<]*(<\/span>)/g, (m, a, k, b) => {
  if (!(k in S)) { missing.push(k); return m; }
  return a + S[k] + b;
});
if (missing.length) { console.error('Unbekannte Platzhalter:', missing.join(', ')); process.exit(1); }
fs.writeFileSync(file, html);
console.log('p(doom):', JSON.stringify(S));
