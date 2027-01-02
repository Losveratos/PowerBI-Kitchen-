// Baut assets/start/feed-data.js fuer die Startseite (index.html) aus
//   - EPISODES in folgen.html (Folgen-Bibliothek, gepflegt vom kitchen-update-Skill)
//   - den Beitraegen in beitraege.html (eine JSON-Zeile je Beitrag)
// Alle Bilder liegen lokal unter assets/start/ (yt/, shots/, covers/), damit beim
// Laden der Startseite keine Anfrage an YouTube oder andere Dienste geht.
//
// Schreibt ausserdem die statische Liste fuer Crawler in index.html (Marker feed-static).
//
// Aufruf im Repo-Root:
//   python scripts/fetch_start_thumbs.py   # fehlende YouTube-Vorschaubilder holen
//   node scripts/build_start_feed.js
const fs = require('fs');
const path = require('path');

const OUT = 'assets/start';
const html = fs.readFileSync('folgen.html', 'utf8');

function arrayLiteral(src, name) {
  const i = src.indexOf(`const ${name} = [`);
  if (i < 0) throw new Error(name + ' nicht gefunden');
  let d = 0, j = src.indexOf('[', i);
  for (; j < src.length; j++) { if (src[j] === '[') d++; else if (src[j] === ']' && --d === 0) break; }
  return new Function('return ' + src.slice(src.indexOf('[', i), j + 1))();
}

const EPISODES = arrayLiteral(html, 'EPISODES');
const BUCKETS = arrayLiteral(html, 'BUCKETS');
const bucketName = Object.fromEntries(BUCKETS.map(b => [b.id, b.name]));

const posts = fs.readFileSync('beitraege.html', 'utf8')
  .split('\n').filter(l => /^\{"id": /.test(l.trim()))
  .map(l => JSON.parse(l.trim().replace(/,$/, '')));

const MONTHS = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const shotDir = path.join(OUT, 'shots');
const ytDir = path.join(OUT, 'yt');
const hasShot = n => fs.existsSync(path.join(shotDir, n + '.webp'));
const hasYt = id => fs.existsSync(path.join(ytDir, id + '.webp'));

// Beitrag -> Vorschaubild (aus gerenderten Seiten oder eigenen Bildern der Beitraege)
const SHOT_FOR = {
  'zwei-heimaten.html': 'story-zwei-heimaten', 'koelner-raser-story.html': 'story-koeln-blitzt',
  'koelner-raser-post.html': 'story-koeln-blitzt', 'rhein-story.html': 'story-rhein',
  'talkshow-story.html': 'story-talkshows', 'talkshow-explorer.html': 'tool-talkshows',
  'zweite-erde-story.html': 'story-zweite-erde', 'zweite-erde-analyse.html': 'story-zweite-erde',
  'waermestreifen-3d.html': 'story-waermestreifen', 'strommix-story.html': 'story-strommix',
  'whitepaper-strommix.html': 'story-strommix', 'talks/budapest-bi26/': 'talk-budapest', 'talks/databash-2026/': 'talk-databash', 'talks/databash-2026/?lang=de': 'talk-databash',
  'playbook-ropug-talk.html': 'talk-ropug', 'playbook-ropug-talk_en.html': 'talk-ropug',
  'talks/crm-fabric-apps/': 'talk-crm', 'talks/crm-fabric-apps/?lang=de': 'talk-crm',
  'talks/dwg-cli/': 'talk-dwg-cli', 'talks/dwg-cli/?lang=de': 'talk-dwg-cli', 'dwg-cli-einstieg.html': 'talk-dwg-cli',
  'finance-reporting-budapest-post.html': 'talk-budapest', 'morally_aligned_ai.html': 'talk-morally-aligned',
  'power-bi-on-claude.html': 'talk-pbi-on-claude', 'sessions/how-i-started-to-build-custom-visuals.html': 'talk-custom-visuals',
  'wohlstandsatlas.html': 'tool-wohlstandsatlas', 'laender-indikatoren-explorer.html': 'tool-laender',
  'ibcs-trainer.html': 'tool-ibcs-trainer', 'mockup-kitchen.html': 'tool-mockup-kitchen',
  'mockupkitchen-post.html': 'tool-mockup-kitchen', 'mockupkitchen-doku.html': 'tool-mockup-kitchen', 'business-chart-builder.html': 'tool-chart-builder', 'deneb-bibliothek.html': 'tool-deneb-bibliothek', 'deneb-bibliothek-doku.html': 'tool-deneb-bibliothek',
  'business-chart-builder-anleitung.html': 'tool-chart-builder', 'ki-co2-simulator.html': 'tool-co2',
  'daten-imperium.html': 'tool-daten-imperium', 'sankey-wasserfall-post.html': 'post-sankey',
  'fabric-apps-controlling-post.html': 'post-fabric-apps', 'pnl-doku.html': 'vis-pnl-tabelle',
  'pnl-schnellstart.html': 'vis-pnl-tabelle', 'pnl-beta-post.html': 'vis-pnl-baum',
  'pnl-treiberbaum-demo.html': 'vis-pnl-baum', 'prototyping-pnl-treiberbaum.html': 'vis-pnl-baum',
  'chartkitchen-doku.html': 'vis-chartkitchen', 'chartkitchen-schnellstart.html': 'vis-chartkitchen',
  'wissensgraph/': 'tool-library', 'mobilitaets-karte-post.html': 'post-mobilitaet',
  'newsletter-lupe-post.html': 'p-newsletter-lupe-story', 'newsletter-lupe-story.html': 'p-newsletter-lupe-story',
};

// Was willst du? -> Art
const KIND = {
  story: 'Story', talk: 'Talk', post: 'Post', whitepaper: 'Post', werkzeug: 'Werkzeug', sandbox: 'Sandbox',
  doku: 'Doku', event: 'Event',
};
// Einsteiger-Guides sind Lernstoff, keine Produktdoku: bleiben im Format Lernen
const GUIDES = new Set(['praxis-pfad', 'pbi-guide', 'fabric-guide']);
const isVisual = url => /chartkitchen|pnl-|pnl_|sankey/.test(url);

// Themen vereinheitlichen (Beitraege-Topics und Folgen-Buckets)
const TOPIC_POST = { report: 'Power BI', ibcs: 'Visualisierung & IBCS', ki: 'KI', story: 'Datenstorys',
  planung: 'Planung & Finance', fabric: 'Fabric', karriere: 'Karriere & Community', modell: 'Modellierung & DAX',
  dax: 'Modellierung & DAX', integration: 'Fabric', perf: 'Power BI', governance: 'Strategie & Governance', devops: 'Fabric' };
const TOPIC_BUCKET = { 'bucket-1': 'Power BI', 'bucket-2': 'Fabric', 'bucket-3': 'Modellierung & DAX',
  'bucket-4': 'Strategie & Governance', 'bucket-5': 'Visualisierung & IBCS', 'bucket-6': 'Power BI',
  'bucket-7': 'Karriere & Community', 'bucket-8': 'Strategie & Governance', 'bucket-9': 'Event', 'bucket-10': 'Power BI' };

// Monat -> sortierbares Datum. Folgen haben nur "Monat JJJJ": Monatsmitte.
function epDate(d) {
  const [m, y] = (d || '').split(' ');
  const mi = MONTHS.indexOf(m);
  return mi < 0 || !+y ? '2025-01-15' : `${y}-${String(mi + 1).padStart(2, '0')}-15`;
}
function postDate(d) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
  if (/^\d{4}-\d{2}$/.test(d)) return d + '-15';
  return '2025-01-15';
}

// Ein Datumsformat fuer alle Eintraege: "18. Dezember 2026", ohne Tag "Dezember 2026".
function dateDe(date, label) {
  const [y, m, d] = date.split('-');
  const exact = /^\d{4}-\d{2}-\d{2}$/.test(label || '');
  return (exact ? +d + '. ' : '') + MONTHS[+m - 1] + ' ' + y;
}
// Kurzer Teaser: ganze Saetze bis ~170 Zeichen, sonst an Wortgrenze kuerzen. desc bleibt fuer die Suche.
function teaserOf(desc) {
  const t = String(desc || '').trim();
  if (t.length <= 170) return t;
  // Satzende = Punkt/!/? gefolgt von Leerzeichen (so bleibt "10.002" ganz)
  let out = '';
  for (const m of t.matchAll(/[.!?](?=\s|$)/g)) { if (m.index + 1 > 170) break; out = t.slice(0, m.index + 1); }
  if (out.length >= 60) return out;
  const cut = t.slice(0, 165); return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:·\s]+$/, '') + ' …';
}
// Lesbare Art fuer die statische Liste; Thema nur, wenn es etwas Neues sagt.
const KIND_DE = { Story: 'Datenstory', Folge: 'Podcast-Folge', Short: 'Short', Talk: 'Talk', Visual: 'Visual',
  Werkzeug: 'Werkzeug', Sandbox: 'Sandbox', Post: 'Beitrag', Doku: 'Doku', Lernen: 'Lernen', Event: 'Event' };
const kindLine = i => [KIND_DE[i.kind] || i.kind, i.topic && !(i.topic === 'Datenstorys' && i.kind === 'Story') && i.topic !== 'Event' ? i.topic : null].filter(Boolean).join(' · ');

const items = [];

EPISODES.forEach((e, k) => {
  const short = e.bucket === 'bucket-10';
  items.push({
    id: 'ep-' + e.ytId,
    kind: short ? 'Short' : 'Folge',
    title: e.title.replace(/\s*\|\s*Daten-WG Podcast (mit|with)\s*/i, ' · mit ').replace(/^#(\d+) · /, '#$1 '),
    desc: e.desc,
    date: epDate(e.date),
    dateLabel: e.date,
    meta: [e.guest && e.guest !== 'Solo' ? e.guest : null, e.duration].filter(Boolean).join(' · '),
    topic: TOPIC_BUCKET[e.bucket],
    topics: [TOPIC_BUCKET[e.bucket]].concat(
      /\b(KI|AI|LLM|MCP|GenAI)\b|\b(Agent|Agents|Agenten|Copilot|Claude|ChatGPT)\b/.test(e.title.replace(/\[AI dubbed\]/i, '') + ' ' + (e.tags || []).join(' ')) ? ['KI'] : []),
    section: bucketName[e.bucket] || '',
    url: `folgen.html#ep-${e.ytId}`,
    img: hasYt(e.ytId) ? `${OUT}/yt/${e.ytId}.webp` : null,
    guest: !e.solo,
    tags: (e.tags || []).filter(t => !/^(DE|EN|Podcast|Shorts?)$/i.test(t)),
    order: k,
  });
});

posts.forEach(p => {
  const url = p.url;
  const key = url.replace(/^\.?\//, '');
  const shot = SHOT_FOR[key];
  items.push({
    id: 'p-' + p.id,
    kind: p.type === 'doku' ? (GUIDES.has(p.id) ? 'Lernen' : 'Doku')
      : isVisual(url) && p.type !== 'story' ? 'Visual' : (KIND[p.type] || 'Post'),
    title: p.title,
    desc: p.desc,
    date: postDate(p.date),
    dateLabel: p.date,
    meta: p.eyebrow || '',
    topic: TOPIC_POST[(p.topics || [])[0]] || 'Power BI',
    topics: (p.topics || []).map(t => TOPIC_POST[t]).filter(Boolean),
    section: p.eyebrow || '',
    tags: (p.eyebrow || '').split(/\s*·\s*/).filter(t => t && t.length < 28),
    url: url.replace(/^\.\//, ''),
    img: shot && hasShot(shot) ? `${OUT}/shots/${shot}.webp` : null,
    ...(p.also === 'werkzeug' ? { tool: true } : {}), // auch unter Tools zeigen (Werkzeugkette, Schnellstart der Visuals)
    boost: +p.boost || 0, // optional in beitraege.html: Aufmacher-Bonus fuer den Score (neue Hauptthemen)
  });
});

// Seiten, die nicht in beitraege.html stehen
items.push({ id: 'p-visuals-sicherheit', kind: 'Doku', title: 'Sicherheit & Betrieb der byDatenWG-Visuals',
  desc: 'Eine Seite für Power-BI-Admins, IT-Security und Datenschutz: was die Custom Visuals tun, was nicht, und wie man sie prüft und verteilt.',
  date: '2026-10-20', dateLabel: '2026-10', meta: 'Visuals · Admin & Security', topic: 'Visualisierung & IBCS', topics: ['Visualisierung & IBCS'],
  section: 'Visuals', url: 'visuals-sicherheit.html', img: hasShot('p-visuals-sicherheit') ? `${OUT}/shots/p-visuals-sicherheit.webp` : null });

// Eigene Titelbilder (covers/<id>.webp, scripts/build_start_covers.py) gehen vor
for (const i of items) if (fs.existsSync(path.join(OUT, 'covers', i.id + '.webp'))) i.img = `${OUT}/covers/${i.id}.webp`;
// Seiten-Screenshots p-<slug> (scripts/render_start_shots.py) fuer Beitraege ohne eigene Zuordnung
const slug = u => u.toLowerCase().replace('.html', '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
for (const i of items) if (!i.img && i.id.startsWith('p-')) { const n = 'p-' + slug(i.url); if (hasShot(n)) i.img = `${OUT}/shots/${n}.webp`; }
const noImg = items.filter(i => !i.img);
if (noImg.length) console.warn('Ohne Bild (erscheinen als Text, ggf. render_start_shots.py / fetch_start_thumbs.py laufen lassen):', noImg.map(i => i.id).join(', '));

// Wichtigkeit: neuer ist wichtiger; Stories, Talks und Gast-Folgen wiegen mehr; mit Bild mehr.
const WEIGHT = { Story: 34, Talk: 30, Visual: 24, Werkzeug: 22, Sandbox: 22, Post: 20, Folge: 14, Doku: 10, Lernen: 8, Event: 6, Short: 2 };
const newest = items.reduce((m, i) => (i.date > m ? i.date : m), '0');
const days = d => (Date.parse(newest) - Date.parse(d)) / 864e5;
for (const i of items) {
  i.dateLabel = dateDe(i.date, i.dateLabel);
  i.teaser = teaserOf(i.desc);
  i.score = Math.round(100 - days(i.date) * 0.9 + (WEIGHT[i.kind] || 0) + (i.img ? 18 : 0) + (i.guest ? 10 : 0) + (i.boost || 0));
}

fs.writeFileSync(path.join(OUT, 'feed-data.js'),
  '// erzeugt von scripts/build_start_feed.js aus folgen.html (EPISODES) und beitraege.html. Nicht von Hand bearbeiten.\n' +
  'window.FEED = ' + JSON.stringify(items, null, 0) + ';\n');

// Statische Fassung fuer Crawler ohne JavaScript (KI-Crawler, Vorschau-Dienste):
// die neuesten Eintraege als einfache Liste direkt in index.html, zwischen den Markern.
// Mit JavaScript blendet die Seite sie aus und rendert wie gewohnt (render() ersetzt #main).
{
  const escH = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const latest = [...items].filter(i => i.kind !== 'Short').sort((a, b) => b.date.localeCompare(a.date) || b.score - a.score).slice(0, 40);
  const li = latest.map(i => `<li><article><a href="${escH(i.url)}"><h3>${escH(i.title)}</h3></a><p><span>${escH(kindLine(i))} · <time datetime="${i.date}">${escH(i.dateLabel)}</time></span> ${escH(i.teaser)}</p></article></li>`).join('\n');
  const block = `<!--feed-static:start--><section class="static-feed" aria-label="Neueste Beiträge"><h2>Neueste Beiträge und Folgen</h2><ul>\n${li}\n</ul><p>Alles auf einen Blick: <a href="folgen.html">alle Folgen</a> · <a href="beitraege.html">alle Beiträge</a> · <a href="wissensgraph/">Library</a> · <a href="index_en.html">English edition</a></p></section><!--feed-static:end-->`;
  const idx = fs.readFileSync('index.html', 'utf8');
  const rx = /<!--feed-static:start-->[\s\S]*?<!--feed-static:end-->/;
  if (!rx.test(idx)) throw new Error('Marker <!--feed-static:start--> fehlt in index.html');
  fs.writeFileSync('index.html', idx.replace(rx, () => block));
  console.log('index.html: statische Liste mit', latest.length, 'Eintraegen aktualisiert');
}

const c = {};
items.forEach(i => { c[i.kind] = (c[i.kind] || 0) + 1; });
console.log(items.length, 'Eintraege', JSON.stringify(c), '| mit Bild:', items.filter(i => i.img).length);
console.log('Top 8 nach Wichtigkeit:');
[...items].sort((a, b) => b.score - a.score).slice(0, 8)
  .forEach(i => console.log(' ', i.score, i.kind.padEnd(8), i.date, i.img ? 'IMG' : '   ', i.title.slice(0, 60)));
