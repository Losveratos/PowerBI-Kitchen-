'use strict';
/* Verstöße gegen die Content Security Policy mitschreiben (Ereignis securitypolicyviolation), für csp.test.js, smoke.test.js
   und standalone.test.js. Der Horcher kommt per addInitScript vor jedes Skript der Seite und meldet über eine Bindung an
   Node, so gehen auch Verstöße beim Laden und über ein Neuladen hinweg nicht verloren. Beides läuft über DevTools und
   unterliegt selbst nicht der CSP. */

function LISTEN() {
  document.addEventListener('securitypolicyviolation', e => {
    const v = {
      dir: e.effectiveDirective || e.violatedDirective || '', uri: String(e.blockedURI || '').slice(0, 160),
      src: String(e.sourceFile || '').split('?')[0].split('/').pop(), line: e.lineNumber || 0, sample: String(e.sample || '').slice(0, 80),
    };
    try { window.__mkCspReport(v); } catch (x) { (window.__mkCsp = window.__mkCsp || []).push(v); }
  }, true);
}

/** Horcher im Kontext anmelden (vor newPage/goto); liefert die Liste, in die jeder Verstoß wandert. */
async function watchCsp(ctx) {
  const list = [];
  await ctx.exposeBinding('__mkCspReport', (src, v) => { list.push(Object.assign({ page: (src.frame.url() || '').split(/[?#]/)[0].split('/').pop() }, v)); });
  await ctx.addInitScript(LISTEN);
  return list;
}

const fmt = list => list.map(v => v.dir + ' ' + (v.uri || '') + (v.sample ? ' „' + v.sample + '“' : '') + (v.src ? ' @' + v.src + ':' + v.line : '')).join(' | ');

/** Meta-CSP aus HTML lesen: { raw, dirs: Map<Name, Quellen[]> } oder null */
function parseMetaCsp(html) {
  const all = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]*)"\s*\/?>/gi) || [];
  if (all.length !== 1) return all.length ? { count: all.length } : null;
  const raw = all[0].match(/content="([^"]*)"/i)[1].replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  const dirs = new Map();
  raw.split(';').map(s => s.trim()).filter(Boolean).forEach(d => { const [name, ...src] = d.split(/\s+/); dirs.set(name.toLowerCase(), src); });
  return { count: 1, raw, dirs, at: html.indexOf(all[0]) };
}

module.exports = { LISTEN, watchCsp, fmt, parseMetaCsp };
