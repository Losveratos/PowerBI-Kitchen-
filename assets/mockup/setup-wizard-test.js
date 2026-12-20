/* MockupKitchen · Selbsttest Start-Assistent (Node): node assets/mockup/setup-wizard-test.js
   Prüft die Planung ohne DOM: jedes Thema baut jede Seitenart (Übersicht, Filter, Details, Drill) im Quer- und Hochformat,
   alle Feldbezüge binden im passenden Demo-Modell in DE und EN, Handy-Seiten haben höchstens zwei Kacheln nebeneinander,
   Rollen und Seitennamen stimmen, Texte gibt es in beiden Sprachen. */
'use strict';
const path = require('path');
const fs = require('fs');
const vm = require('vm');

const HERE = __dirname;
const store = {};
const ctx = {
  console,
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
  document: { documentElement: { setAttribute() {} }, querySelector: () => null, createElement: () => ({ style: {} }), head: { appendChild() {} } },
};
ctx.window = ctx;
vm.createContext(ctx);
['i18n.js', 'i18n-app.js', 'catalog.js', 'demo-models-extra.js', 'templates-visuals-data.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(HERE, f), 'utf8'), ctx, { filename: f }));
ctx.MK = { state: { model: { tables: [] }, pages: [] }, findNode: () => null, TARGETS: ['pbi', 'app', 'wire'] };
vm.runInContext(fs.readFileSync(path.join(HERE, 'templates-visuals.js'), 'utf8'), ctx, { filename: 'templates-visuals.js' });
vm.runInContext(fs.readFileSync(path.join(HERE, 'setup-wizard.js'), 'utf8'), ctx, { filename: 'setup-wizard.js' });

let passed = 0, failures = 0;
function ok(cond, msg) { if (cond) passed++; else { failures++; console.error('FAIL: ' + msg); } }

const CAT = ctx.MK_CATALOG, WZ = ctx.MK_WIZARD, I = ctx.MK_I18N;
ok(!!WZ && typeof WZ.plan === 'function', 'MK_WIZARD geladen');
ok(WZ.STEPS.join() === 'target,res,data,usecase,pages,filter,look,preview', 'Reihenfolge der Schritte');
ok(WZ.RES.uhd && WZ.RES.uhd.w === 3840 && WZ.RES.uhd.h === 2160 && !WZ.RES.uhd.base, 'UHD 3840 × 2160 ohne eigene Basis');
ok(WZ.LOOK_IDS.join() === 'kitchen,fine,calm,contrast,framed,dark,custom', 'Oberflächen im Assistenten');
{ const w0 = WZ.defaults(); ok(w0.look === 'kitchen', 'Oberfläche Vorgabe Kitchen'); w0.scheme = 'clean'; WZ.settle(w0); ok(w0.look === 'fine', 'Klar: Oberfläche Hell und fein'); w0.look = 'calm'; w0.touched.look = true; w0.scheme = 'kitchen'; WZ.settle(w0); ok(w0.look === 'calm', 'gewählte Oberfläche bleibt'); }

// Texte: jeder mkw.*-Schlüssel in DE und EN
const deKeys = Object.keys(I.dict.de).filter(k => k.indexOf('mkw.') === 0 || k.indexOf('tpl.t.wz') === 0);
ok(deKeys.length > 100, 'Texte des Assistenten vorhanden (' + deKeys.length + ')');
deKeys.forEach(k => ok(I.dict.en[k] != null, 'EN-Text für ' + k));
// Texte ohne Gedankenstrich
deKeys.forEach(k => ['de', 'en'].forEach(l => ok(!/ [–—] /.test(I.dict[l][k] || ''), l + ': kein Gedankenstrich in ' + k)));

const walk = (n, out) => { if (!n) return out; if (n.type === 'leaf') out.push(n); else (n.children || []).forEach(c => walk(c.node, out)); return out; };
function hasField(model, ref) {
  const i = ref.indexOf('.'); if (i < 0) return false; const tb = model.tables.find(x => x.name === ref.slice(0, i)); if (!tb) return false;
  const names = [ref.slice(i + 1)].concat(CAT.fieldAliases(ref.slice(i + 1)));
  return names.some(nm => tb.measures.some(x => x.name === nm) || tb.columns.some(x => x.name === nm));
}
const demoIds = CAT.demoModels.map(m => m.id);
WZ.THEMES.forEach(th => ok(th.id === 'free' || demoIds.includes(th.demo), th.id + ': Demo-Modell vorhanden'));
// Jedes Demo-Modell hat ein passendes Thema
demoIds.forEach(id => ok(WZ.THEMES.some(th => th.demo === id || (th.alt && th.alt[id])), 'Demo ' + id + ' hat ein Thema'));

['de', 'en'].forEach(lang => {
  I.set(lang);
  WZ.THEMES.forEach(th => {
    const demos = th.demo ? [th.demo].concat(Object.keys(th.alt || {})) : ['controlling'];
    demos.forEach(demo => {
      const model = CAT.demoModels.find(m => m.id === demo).build(lang);
      ['fhd', 'phone'].forEach(res => ['pbi', 'app'].forEach(target => {
        const w = Object.assign(WZ.defaults(), { target, res, data: { mode: 'demo', demo }, usecase: th.id, count: 3 });
        WZ.KINDS.forEach(kind => {
          w.kinds = [kind].concat(WZ.KINDS.filter(k => k !== kind)).slice(0, 3);
          const p = WZ.plan(w); const pg = p.pages[0]; const tag = `${lang}/${th.id}/${demo}/${res}/${target}/${kind}`;
          ok(pg.kind === kind && pg.role === (kind === 'detail' ? 'detail' : kind === 'drill' ? 'drill' : 'nav'), tag + ': Rolle');
          ok(pg.name === I.t('mkw.pn.' + kind), tag + ': Seitenname');
          const ls = walk(pg.tree, []);
          ok(ls.length > 0, tag + ': Seite hat Kacheln');
          if (th.id === 'free' && kind !== 'filter') return;
          const vis = ls.filter(l => l.visual);
          ok(vis.length > 0, tag + ': Seite hat Visuals');
          vis.forEach(l => {
            const v = l.visual; const def = CAT.byId[v.kind]; ok(!!def, tag + ': Typ ' + v.kind + ' bekannt');
            if (!def || th.id === 'free') return;
            Object.keys(v.roleRefs || {}).forEach(r => (v.roleRefs[r] || []).forEach(ref => ok(hasField(model, ref), tag + ': Feld ' + ref + ' (' + v.kind + '.' + r + ') im Modell')));
            def.roles.filter(r => r.req).forEach(r => ok(((v.roleRefs || {})[r.key] || []).length > 0, tag + ': Pflichtrolle ' + v.kind + '.' + r.key + ' belegt'));
          });
          // M9: keine leere Textkachel; der Text ist ein Platzhalter (tpl.t.wzPh*) und damit Standardtext mit Merker
          vis.filter(l => l.visual.kind === 'text' || l.visual.kind === 'button').forEach(l => {
            const txt = String(l.visual.content || '').trim();
            ok(txt.length > 0, tag + ': Textkachel „' + l.visual.title + '“ hat Text');
            ok(Object.keys(I.dict[lang]).some(k => k.indexOf('tpl.t.wzPh') === 0 && I.dict[lang][k] === txt), tag + ': Text ist ein Platzhalter mit Schlüssel');
          });
          if (th.id !== 'free') ok(ls.every(l => l.visual), tag + ': keine leere Kachel');
          const c = WZ.check(w, { theme: p.theme, pages: [pg] });
          ok(th.id === 'free' || c.open === 0, tag + ': keine offenen Pflichtfelder (' + c.open + ')');
          if (res === 'phone') {
            const rows = []; (function scan(n) { if (!n || n.type === 'leaf') return; if (n.dir === 'row') rows.push(n.children.length); n.children.forEach(ch => scan(ch.node)); })(pg.tree);
            ok(rows.every(n => n <= 2), tag + ': Handy höchstens zwei nebeneinander');
          }
        });
      }));
    });
  });
});
I.set('de');

// 1 Seite und doppelte Seitenarten
{
  const w = Object.assign(WZ.defaults(), { data: { mode: 'demo', demo: 'controlling' }, usecase: 'mgmt', count: 1, kinds: ['filter', 'detail', 'drill'] });
  const p = WZ.plan(w); ok(p.pages.length === 1 && p.pages[0].kind === 'filter' && p.pages[0].role === 'nav', '1 Seite: Filterseite mit Rolle nav');
  w.count = 3; w.kinds = ['overview', 'overview', 'drill'];
  const q = WZ.plan(w); ok(q.pages[0].name === I.t('mkw.pn.overview') + ' 1' && q.pages[1].name === I.t('mkw.pn.overview') + ' 2', 'doppelte Seitenart bekommt Nummern');
}
// Seitenzahl 1 bis 6 (ab 0.13.1): Vorgabe der Arten je Anzahl, Namen eindeutig, Wiederholung mit anderem Layout, alle Felder binden
{
  const ROLE = { overview: 'nav', filter: 'nav', detail: 'detail', drill: 'drill' };
  ok(WZ.MAX_PAGES === 6, 'höchstens sechs Seiten');
  ok(WZ.slots(Object.assign(WZ.defaults(), { count: 9 })).length === 6 && WZ.slots(Object.assign(WZ.defaults(), { count: 0 })).length === 1, 'Anzahl wird auf 1 bis 6 begrenzt');
  ['de', 'en'].forEach(lang => {
    I.set(lang);
    WZ.THEMES.forEach(th => {
      const demo = th.demo || 'controlling'; const model = CAT.demoModels.find(m => m.id === demo).build(lang);
      ['fhd', 'phone'].forEach(res => {
        for (let n = 1; n <= 6; n++) {
          const w = Object.assign(WZ.defaults(), { res, data: { mode: 'demo', demo }, usecase: th.id, count: n }); WZ.settle(w);
          const p = WZ.plan(w); const tag = `${lang}/${th.id}/${res}/${n}`;
          ok(p.pages.length === n, tag + ': ' + n + ' Seite(n)');
          ok(p.pages.map(x => x.kind).join() === WZ.DEF_KINDS[n].join(), tag + ': Vorgabe der Seitenarten');
          ok(p.pages[0].kind === 'overview' && p.pages[0].role === 'nav', tag + ': erste Seite ist die Übersicht');
          ok(p.pages.every(x => x.role === ROLE[x.kind]), tag + ': Rollen passen zur Art');
          const names = p.pages.map(x => x.name); ok(new Set(names).size === names.length, tag + ': Seitennamen eindeutig ' + names);
          if (th.id !== 'free') {
            const refs = []; p.pages.forEach(pg => walk(pg.tree, []).forEach(l => { const v = l.visual; if (v) Object.keys(v.roleRefs || {}).forEach(r => (v.roleRefs[r] || []).forEach(x => refs.push(x))); }));
            ok(refs.every(x => hasField(model, x)), tag + ': alle Felder binden ' + refs.filter(x => !hasField(model, x)).join(','));
            ok(WZ.check(w, p).open === 0, tag + ': keine offenen Pflichtfelder');
            // Wiederholte Art: gleiches Layout wie die erste Seite dieser Art
            const dup = p.pages.find(x => x.n === 2);
            if (dup) { const first = p.pages.find(x => x.kind === dup.kind && x.n === 1); ok(JSON.stringify(first.tree) === JSON.stringify(dup.tree), tag + ': ' + dup.name + ' wie ' + first.name); }
          }
        }
      });
    });
  });
  I.set('de');
  // Handy: mehr als fünf Navigationsseiten → Filter im Burger-Menü, auch wenn vorher anders gewählt
  const w = Object.assign(WZ.defaults(), { res: 'phone', count: 6, kinds: ['overview', 'overview', 'filter', 'overview', 'filter', 'overview'], filter: 'left', touched: { filter: true } });
  WZ.settle(w); ok(w.filter === 'burger', 'Handy mit 6 Navigationsseiten: Filter im Burger-Menü');
  w.res = 'fhd'; w.filter = 'left'; WZ.settle(w); ok(w.filter === 'left', 'Querformat: Wahl bleibt');
  const v = Object.assign(WZ.defaults(), { res: 'phone', count: 6 }); v.filter = 'right'; v.touched.filter = true; WZ.settle(v); ok(v.filter === 'right', 'Handy mit 6 Seiten, davon 3 in der Navigation: Wahl bleibt');
}
// Nicht baubar: Textkacheln und Slicer im Ziel App
{
  const w = Object.assign(WZ.defaults(), { target: 'app', data: { mode: 'demo', demo: 'controlling' }, usecase: 'mgmt', count: 3, kinds: ['filter', 'detail', 'drill'] });
  const c = WZ.check(w); ok(c.na > 0 && c.naKinds.length > 0, 'App: Slicer und Text als nicht baubar gezählt (' + c.na + ')');
  w.target = 'pbi'; ok(WZ.check(w).na === 0, 'Power BI: alles baubar');
}
// Vorgaben hängen an Ziel und Daten, bis die Frage beantwortet ist
{
  const w = WZ.defaults(); ok(w.filter === 'right' && w.res === 'fhd' && w.count === 3, 'Vorgaben: rechts, Full HD, 3 Seiten');
  w.target = 'app'; WZ.settle(w); ok(w.filter === 'burger', 'App: Filter im Burger-Menü');
  w.target = 'pbi'; w.res = 'phone'; WZ.settle(w); ok(w.filter === 'burger', 'Handy: Filter im Burger-Menü');
  w.filter = 'left'; w.touched.filter = true; w.res = 'fhd'; WZ.settle(w); ok(w.filter === 'left', 'beantwortete Frage bleibt');
  w.data = { mode: 'demo', demo: 'stock' }; WZ.settle(w); ok(w.usecase === 'stock', 'Demo Lager → Thema Lager');
  w.data = { mode: 'demo', demo: 'pnl' }; WZ.settle(w); ok(w.usecase === 'guv', 'Demo GuV kompakt → Thema GuV');
  w.data = { mode: 'tmdl', model: null }; WZ.settle(w); ok(w.usecase === 'mgmt', 'eigenes Modell → Management-Übersicht');
}

// M8: die zwei GuV-Demo-Modelle tragen unterscheidbare Namen in DE und EN
['de', 'en'].forEach(l => { I.set(l); const a = CAT.demoModels.find(m => m.id === 'pnl').label, b = CAT.demoModels.find(m => m.id === 'guv').label; ok(a && b && a !== b && ![a, b].some(x => /^(GuV \(P&L\)|P&L|GuV-Dashboard|P&L dashboard)$/i.test(x)), l + ': GuV-Modelle eindeutig benannt (' + a + ' / ' + b + ')'); });
I.set('de');
// Platzhaltertexte gibt es in beiden Sprachen und ohne Gedankenstrich
Object.keys(I.dict.de).filter(k => k.indexOf('tpl.t.wzPh') === 0).forEach(k => ok(I.dict.en[k] && I.dict.en[k] !== I.dict.de[k], 'EN-Platzhalter ' + k));

// ------------------------------------------------------------------ Einstieg (start-page.js, ab 0.13.2)
vm.runInContext(fs.readFileSync(path.join(HERE, 'start-page.js'), 'utf8'), ctx, { filename: 'start-page.js' });
const ST = ctx.MK_START;
ok(!!ST && typeof ST.choices === 'function', 'MK_START geladen');
ok(ST.WAYS.join() === 'resume,wizard,kitchen,existing', 'Einstieg: vier Wege in fester Reihenfolge (0.16.0: Bestehendes Projekt)');
{ const src = fs.readFileSync(path.join(HERE, 'setup-wizard.js'), 'utf8'); ok(src.indexOf('function open(mode, o)') >= 0 && /onCancel/.test(src), 'Assistent nimmt open(mode, { onCancel })'); ok(/!window.MK_START && !dlg.open/.test(src), 'Assistent öffnet nicht selbst, wenn der Einstieg da ist'); }
{
  // Texte: jeder mks.*-Schlüssel in DE und EN, verschieden, ohne Gedankenstrich; „Neu" hat einen neuen Tooltip
  const keys = Object.keys(I.dict.de).filter(k => k.indexOf('mks.') === 0);
  ok(keys.length >= 40, 'Texte des Einstiegs vorhanden (' + keys.length + ')');
  keys.forEach(k => ok(I.dict.en[k] != null, 'EN-Text für ' + k));
  keys.filter(k => k !== 'mks.brand').forEach(k => ok(I.dict.en[k] !== I.dict.de[k], 'EN übersetzt: ' + k));
  keys.concat(['tip.new']).forEach(k => ['de', 'en'].forEach(l => ok(!/[–—]/.test(I.dict[l][k] || ''), l + ': kein Gedankenstrich in ' + k)));
  ['de', 'en'].forEach(l => ok(/Assist/i.test(I.dict[l]['tip.new']) && /kitchen/i.test(I.dict[l]['tip.new']), l + ': Tooltip „Neu" nennt den Einstieg'));
  const work = { name: 'Vertrieb', p: 3, n: 12, t: 'Power BI', m: '' };
  ['de', 'en'].forEach(l => {
    I.set(l);
    // Erststart ohne Stand: Assistent vorgewählt, Karte 1 heißt „Vorhandenes öffnen", Hauptaktion öffnet eine Datei
    let c = ST.choices({ work: null, mode: 'start' });
    ok(c.pick === 'wizard', l + ': ohne Stand ist der Assistent vorgewählt');
    ok(c.cards.map(x => x.id).join() === 'resume,wizard,kitchen,existing', l + ': Reihenfolge bleibt ohne Stand');
    ok(c.cards[0].title === I.t('mks.c.open') && !c.cards[0].work, l + ': Karte 1 ohne Stand = Vorhandenes öffnen');
    ok(!!c.cards[1].badge, l + ': Assistent ohne Stand mit Hinweis');
    ok(ST.goLabel('resume', { work: null }) === I.t('mks.go.open'), l + ': Hauptaktion ohne Stand öffnet eine Datei');
    // Mit gespeichertem Stand: Weiterarbeiten vorn und vorgewählt, Name in der Hauptaktion
    c = ST.choices({ work, mode: 'start' });
    ok(c.pick === 'resume' && c.cards[0].id === 'resume', l + ': mit Stand steht Weiterarbeiten vorn und ist vorgewählt');
    ok(c.cards[0].title === I.t('mks.c.resume') && c.cards[0].work, l + ': Karte 1 mit Stand = Weiterarbeiten');
    ok(ST.goLabel('resume', { work }).indexOf('Vertrieb') >= 0, l + ': Hauptaktion nennt das Projekt');
    ok(!c.cards[1].badge, l + ': mit Stand kein Anfänger-Hinweis');
    // Über „Neu": Assistent vorgewählt, Weiterarbeiten bleibt als erste Karte
    c = ST.choices({ work, mode: 'new' });
    ok(c.pick === 'wizard' && c.cards[0].id === 'resume' && c.cards[0].sub === I.t('mks.c.resumeNew'), l + ': über Neu Assistent vorgewählt, Weiterarbeiten bleibt');
    ok(ST.goLabel('wizard', {}) === I.t('mks.go.wizard'), l + ': Hauptaktion Assistent');
    ok(ST.goLabel('kitchen', { dirty: false }) === I.t('mks.go.kitchen') && ST.goLabel('kitchen', { dirty: true }) === I.t('mks.go.kitchenReplace'), l + ': Kitchen sagt, wenn ein Entwurf ersetzt wird');
    ok(I.t('mks.meta', work).indexOf('12') >= 0 && I.t('mks.meta', work).indexOf('3') >= 0, l + ': Kurzinfo nennt Seiten und Kacheln');
  });
  I.set('de');
}

console.log(`setup-wizard-test: ${passed} Prüfungen bestanden, ${failures} Fehler`);
process.exit(failures ? 1 : 0);
