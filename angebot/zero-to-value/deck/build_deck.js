#!/usr/bin/env node
/*
 * Zero to Value · Fabric Apps on Claude — Angebots-Decks (kurz und lang)
 *
 * Aufruf (pptxgenjs und sharp müssen auflösbar sein, z. B. per NODE_PATH):
 *   NODE_PATH=<node_modules> node angebot/zero-to-value/deck/build_deck.js [kurz|lang|beide]
 * Ausgabe: angebot/zero-to-value/dl/Zero-to-Value-kurz.pptx und -lang.pptx
 * Optional: APPLY_THEME=<pfad zu apply_theme.js> schreibt die Theme-Farben ins Deck.
 *
 * Stil angelehnt an das Unternehmensprofil Daten-WG/platformimpulse (hell):
 * weiß, Schwarz 0D0D0D, Gelb F5C400 als Markierung, Consolas für Augenbrauen,
 * Arial für Text. Screenshots aus der eigenen Werkstatt (synthetische Daten).
 */
const path = require('path');
const fs = require('fs');
const pptxgen = require('pptxgenjs');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const HERE = path.resolve(__dirname, '..');
const T = p => path.join(ROOT, 'talks/databash-2026/assets', p);
const B = p => path.join(ROOT, 'blog/assets/fabric-apps', p);
const CRM = p => path.join(ROOT, 'talks/crm-fabric-apps/assets', p);
const IMG = p => path.join(HERE, 'img', p);

const THEME = {
  name: 'Daten-WG Zero to Value',
  headFontFace: 'Arial',
  bodyFontFace: 'Arial',
  colors: {
    dk1: '0D0D0D', lt1: 'FFFFFF', dk2: '3D3D3A', lt2: 'F2F2EE',
    accent1: 'F5C400', accent2: '117865', accent3: 'C0185A',
    accent4: '6B6A64', accent5: 'D6D6D0', accent6: '0077B6',
    hlink: '0077B6', folHlink: '6B6A64'
  }
};
const HEX = { ink: '0D0D0D', yellow: 'F5C400', soft: 'F2F2EE', line: 'D6D6D0', mute: '6B6A64', teal: '117865', wash: 'FFF6CC' };
const MONO = 'Consolas';
const W = 13.333, H = 7.5, MX = 0.6;

/* Bild auf ein Seitenverhältnis zuschneiden, oben links verankert */
async function crop(file, w, h, pos) {
  const px = 1800, ph = Math.round(px * h / w);
  const buf = await sharp(file).resize(px, ph, { fit: 'cover', position: pos || 'left top' }).jpeg({ quality: 86 }).toBuffer();
  return 'image/jpeg;base64,' + buf.toString('base64');
}

async function build(variant) {
  const LONG = variant === 'lang';
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.author = 'Daten-WG by platformimpulse';
  pres.company = 'platformimpulse GmbH';
  pres.title = 'Zero to Value · Fabric Apps on Claude' + (LONG ? ' (lang)' : ' (kurz)');
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;

  const logo = { path: IMG('logo-daten-wg-platformimpulse.png') };
  const footer = { text: 'platformimpulse  ·  Daten-WG', options: { x: MX, y: 7.0, w: 5, h: 0.3, fontFace: MONO, fontSize: 9, color: C.accent4, margin: 0 } };

  pres.defineSlideMaster({
    title: 'CONTENT', background: { color: 'FFFFFF' },
    objects: [
      { image: { ...logo, x: 12.0, y: 0.32, w: 0.75, h: 0.3 } },
      { text: footer },
      { placeholder: { options: { name: 'eyebrow', type: 'body', x: MX, y: 0.42, w: 10.8, h: 0.3, fontFace: MONO, fontSize: 10, color: C.text2, charSpacing: 1.5, margin: 0, valign: 'top' }, text: '' } },
      { placeholder: { options: { name: 'title', type: 'title', x: MX, y: 0.78, w: 11.0, h: 0.95, fontSize: 28, bold: true, color: C.text1, margin: 0, valign: 'top', align: 'left' }, text: '' } }
    ],
    slideNumber: { x: 12.33, y: 7.0, w: 0.4, h: 0.3, fontFace: MONO, fontSize: 9, color: C.accent4, align: 'right' }
  });
  pres.defineSlideMaster({
    title: 'COVER', background: { path: IMG('cover-texture.png') },
    objects: [{ image: { ...logo, x: MX, y: 0.5, w: 1.6, h: 0.64 } }]
  });
  pres.defineSlideMaster({
    title: 'DIVIDER', background: { color: HEX.yellow },
    objects: [{ image: { ...logo, x: 12.0, y: 0.32, w: 0.75, h: 0.3 } }, { text: footer }],
    slideNumber: { x: 12.33, y: 7.0, w: 0.4, h: 0.3, fontFace: MONO, fontSize: 9, color: C.text1, align: 'right' }
  });
  pres.defineSlideMaster({
    title: 'CLOSE', background: { path: IMG('close-texture.png') },
    objects: [{ image: { ...logo, x: MX, y: 0.5, w: 1.6, h: 0.64 } }]
  });

  /* ---------- Helfer ---------- */
  const content = (section, eyebrow, title) => {
    const s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: section });
    s.addText(eyebrow.toUpperCase(), { placeholder: 'eyebrow' });
    s.addText(title, { placeholder: 'title' });
    return s;
  };
  const txt = (s, t, o) => s.addText(t, { isTextBox: true, margin: 0, fontSize: 14, color: C.text2, valign: 'top', ...o });
  const mono = (s, t, o) => txt(s, t, { fontFace: MONO, fontSize: 10, color: C.accent4, charSpacing: 1, ...o });
  const rule = (s, x, y, w, o) => s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color: C.accent5, width: 1, ...(o || {}) } });
  const box = (s, x, y, w, h, fill, o) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.06, fill: { color: fill || C.background1 }, line: { color: C.accent5, width: 1 }, ...o });
  const pill = (s, t, x, y, w, o) => s.addText(t, { isTextBox: true, x, y, w, h: 0.28, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.14, fill: { color: C.accent1 }, fontFace: MONO, fontSize: 9.5, color: C.text1, align: 'center', valign: 'middle', margin: 0, ...o });
  const stat = (s, x, y, w, num, label, o) => {
    txt(s, num, { x, y, w, h: 0.62, fontSize: 32, bold: true, color: C.text1, ...(o || {}) });
    mono(s, label, { x, y: y + 0.66, w, h: 0.5, fontSize: 9.5 });
  };
  const shot = async (s, file, x, y, w, h, cap, pos) => {
    s.addImage({ data: await crop(file, w, h, pos), x, y, w, h, altText: cap || '' });
    s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { type: 'none' }, line: { color: C.accent5, width: 0.75 } });
    if (cap) mono(s, cap, { x, y: y + h + 0.08, w, h: 0.28, fontSize: 9 });
  };

  /* ================= 1 · Cover ================= */
  pres.addSection({ title: 'Einstieg' });
  {
    const s = pres.addSlide({ masterName: 'COVER', sectionTitle: 'Einstieg' });
    mono(s, 'ANGEBOT  ·  MICROSOFT FABRIC  ·  FABRIC APPS  ·  AGENTIC DEVELOPMENT', { x: MX, y: 1.75, w: 11, h: 0.3, color: C.text2 });
    s.addText([
      { text: 'Zero to ', options: {} },
      { text: 'Value', options: { highlight: HEX.yellow } },
      { text: '.', options: {} }
    ], { isTextBox: true, x: MX, y: 2.1, w: 11, h: 1.3, fontSize: 66, bold: true, color: C.text1, margin: 0 });
    txt(s, 'Von den Rohdaten zur geprüften Fabric App. Code first für Self-Service.', { x: MX, y: 3.45, w: 10.5, h: 0.5, fontSize: 22, color: C.text1 });
    txt(s, 'Enablement und Proof of Concept für Fabric Apps mit Coding-Agent' + (LONG ? '  ·  ausführliche Fassung' : ''), { x: MX, y: 4.0, w: 10.5, h: 0.4, fontSize: 15 });
    mono(s, '49:15 min Rohdaten bis Deploy     17 min Änderung nach Feedback     131 Measures im Modell     0 kritische Befunde', { x: MX, y: 4.75, w: 12, h: 0.3, color: C.text1, fontSize: 10 });
    s.addNotes('Kernbotschaft: Fabric Apps sind schnell gebaut. Unser Angebot sorgt dafür, dass sie auch richtig rechnen, einheitlich aussehen und geprüft sind, und dass Ihr Team die nächste App selbst baut. Die vier Zahlen unten stammen aus einem protokollierten Durchlauf vom 1. Dezember 2026 auf synthetischen Daten.');
  }

  /* ================= 2 · Kurzfassung (lang) ================= */
  if (LONG) {
    const s = content('Einstieg', 'Kurzfassung', 'Ein Coding-Agent baut die App, das Playbook sorgt für Standard und Prüfung');
    const cols = [
      ['01', 'Zero', 'Enablement', 'Ihr Team lernt Fabric Apps, Setup und Werkzeuge an Ihrem eigenen Modell.', '2 Tage'],
      ['02', 'Value', 'Proof of Concept', 'Wir bauen mit Ihnen eine Fach-App, prüfen sie und übergeben sie mit Entscheidungsgrundlage.', '5–10 Tage'],
      ['03', 'Hero', 'Kompakt', 'Für Teams mit PBIP, Git und CLI: Enablement und PoC in einem.', '2–3 Tage']
    ];
    cols.forEach((c, i) => {
      const x = MX + i * 4.1;
      rule(s, x, 2.0, 3.8, { color: C.text1, width: 1.5 });
      mono(s, c[0], { x, y: 2.12, w: 1, h: 0.25 });
      txt(s, c[1], { x, y: 2.42, w: 3.8, h: 0.5, fontSize: 24, bold: true, color: C.text1 });
      mono(s, c[2].toUpperCase(), { x, y: 2.95, w: 3.8, h: 0.25 });
      txt(s, c[3], { x, y: 3.3, w: 3.7, h: 0.9, fontSize: 14 });
      pill(s, c[4], x, 4.3, 1.1);
    });
    mono(s, 'Vorher immer: Mise en place. Checkliste und Setup-Call, weil Zugänge immer ein Thema sind.', { x: MX, y: 4.85, w: 12, h: 0.3, color: C.text1 });
    rule(s, MX, 5.4, 12.1);
    stat(s, MX, 5.55, 2.8, '49:15', 'min von Rohdaten bis Deploy');
    stat(s, MX + 3.05, 5.55, 2.8, '17 min', 'von Rückmeldung bis Deploy');
    stat(s, MX + 6.1, 5.55, 2.8, '131', 'Measures im Modell');
    stat(s, MX + 9.15, 5.55, 2.8, '0', 'kritische Befunde im fabscan');
    s.addNotes('Drei Stufen, ein Prinzip: Das Semantikmodell bleibt die Quelle, ein Standard sorgt für einheitliche Darstellung, Prüfung gehört zur Kette. Einsteiger beginnen mit Zero, Fortgeschrittene mit Hero.');
  }

  /* ================= 3 · These ================= */
  pres.addSection({ title: 'Warum' });
  {
    const s = content('Warum', 'Die These', 'Fabric Apps können alles. Genau das ist das Risiko');
    txt(s, 'Eine Fabric App ist eine Web-App in React, gehostet in Fabric, mit Entra-Anmeldung und Live-DAX gegen das Semantikmodell. Ein Agent baut so etwas in Stunden. Ohne Leitplanken erfindet er dabei jedes Mal eine neue Diagrammsprache und rechnet Kennzahlen im Browser nach.', { x: MX, y: 1.75, w: 11.5, h: 0.9, fontSize: 15 });
    box(s, MX, 2.95, 5.9, 3.6, C.background2);
    mono(s, 'OHNE PLAYBOOK', { x: MX + 0.35, y: 3.2, w: 5, h: 0.25 });
    txt(s, 'Jeder Prompt, eine neue App-Sprache', { x: MX + 0.35, y: 3.5, w: 5.3, h: 0.45, fontSize: 18, bold: true, color: C.text1 });
    txt(s, [
      { text: 'Plan blau auf Seite 1, grün auf Seite 2', options: { bullet: true, breakLine: true } },
      { text: 'Kennzahlen im Code statt im Modell: zwei Wahrheiten', options: { bullet: true, breakLine: true } },
      { text: 'Keine Versionierung, keine Prüfung, kein Wiederholen', options: { bullet: true, breakLine: true } },
      { text: 'Review heißt: Pixel mit dem Auge prüfen', options: { bullet: true } }
    ], { x: MX + 0.35, y: 4.1, w: 5.3, h: 2.2, fontSize: 14, paraSpaceAfter: 8 });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 6.85, y: 2.95, w: 5.9, h: 3.6, rectRadius: 0.06, fill: { color: C.text1 }, line: { color: C.text1 } });
    mono(s, 'ZERO TO VALUE', { x: 7.2, y: 3.2, w: 5, h: 0.25, color: C.accent1 });
    txt(s, 'Ein Modell, ein Standard, eine Kette', { x: 7.2, y: 3.5, w: 5.3, h: 0.45, fontSize: 18, bold: true, color: C.background1 });
    txt(s, [
      { text: 'Das Semantikmodell bleibt die einzige Quelle', options: { bullet: true, breakLine: true } },
      { text: 'IBCS-inspirierte Notation über ChartKitchen und P&L Statement', options: { bullet: true, breakLine: true } },
      { text: 'Jeder Schritt ist ein Befehl, alles liegt im Git', options: { bullet: true, breakLine: true } },
      { text: 'DAX-Stichproben, Browser-Tests und fabscan vor dem Deploy', options: { bullet: true } }
    ], { x: 7.2, y: 4.1, w: 5.3, h: 2.2, fontSize: 14, color: C.background1, paraSpaceAfter: 8 });
    s.addNotes('Mit einem Coding-Agent wird ein Standard wertvoller, nicht überflüssiger. Er ist eine Spezifikation, die der Agent befolgen und ein Prüfer kontrollieren kann. Ohne Standard muss jede App neu gelesen werden.');
  }

  /* ================= 4 · Was sind Fabric Apps (lang) ================= */
  if (LONG) {
    const s = content('Warum', 'Grundlagen · Microsoft Learn, 8. Dezember 2026', 'Was eine Fabric App ist: Web-App vorne, Fabric dahinter');
    // Schaubild: Nutzer → App → Konnektor → Modell
    const nodes = [
      ['Leser', 'Entra-Anmeldung über Fabric SSO', 0.6],
      ['Fabric App', 'React-Frontend, gehostet in Fabric, deployt mit rayfin up', 3.65],
      ['Konnektor', 'DAX über Execute Queries, delegiert im Namen des Lesers', 6.7],
      ['Semantikmodell', 'Measures, RLS, Formate: die einzige Wahrheit', 9.75]
    ];
    nodes.forEach((n, i) => {
      const fill = i === 3 ? C.text1 : i === 1 ? C.accent1 : C.background2;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: n[2], y: 2.1, w: 2.75, h: 1.55, rectRadius: 0.08, fill: { color: fill }, line: { color: i === 3 ? C.text1 : C.accent5 } });
      txt(s, n[0], { x: n[2] + 0.2, y: 2.28, w: 2.4, h: 0.4, fontSize: 17, bold: true, color: i === 3 ? C.background1 : C.text1 });
      txt(s, n[1], { x: n[2] + 0.2, y: 2.72, w: 2.4, h: 0.85, fontSize: 12, color: i === 3 ? C.background1 : C.text2 });
      if (i < 3) s.addShape(pres.shapes.LINE, { x: n[2] + 2.78, y: 2.875, w: 0.27, h: 0, line: { color: C.text1, width: 1.75, endArrowType: 'triangle' } });
    });
    const facts = [
      ['Status', 'Preview: Rayfin SDK, Functions und Konnektoren'],
      ['Erstellen', 'Mit Power BI Pro (Microsoft-verwaltet, Grenzen) oder F-, Trial- bzw. P-Kapazität'],
      ['Tenant', 'Einstellungen „Fabric Apps“ und „Semantic Model Execute Queries REST API“'],
      ['Rechte', 'Leser brauchen Read und Build auf dem Modell (Konnektor nur delegiert)'],
      ['Git', 'App-Item in Git und Deployment Pipelines, als gebautes Paket'],
      ['Grenzen', '120 Abfragen pro Minute je Nutzer, 100.000 Zeilen je Abfrage']
    ];
    facts.forEach((f, i) => {
      const x = MX + (i % 2) * 6.15, y = 4.15 + Math.floor(i / 2) * 0.82;
      rule(s, x, y, 5.9);
      mono(s, f[0].toUpperCase(), { x, y: y + 0.12, w: 1.3, h: 0.3 });
      txt(s, f[1], { x: x + 1.4, y: y + 0.1, w: 4.5, h: 0.6, fontSize: 13 });
    });
    s.addNotes('Alle Angaben geprüft gegen Microsoft Learn am 8. Dezember 2026. Wichtig für die Planung: Der Semantikmodell-Konnektor arbeitet nur delegiert. Jeder Leser braucht also Read und Build auf dem Modell. SQL-Konnektoren nutzen dagegen standardmäßig die Identität des App-Besitzers.');
  }

  /* ================= 5 · Der Lauf (Gantt) ================= */
  pres.addSection({ title: 'Beleg' });
  {
    const s = content('Beleg', 'Beleg aus der Werkstatt · Durchlauf vom 1. Dezember 2026', 'Von den Rohdaten zur deployten App in 49 Minuten');
    const RUN = [
      ['Einlesen', 0.0, 1.3, 'w'], ['App-Gerüst', 1.3, 5.5, 'q'], ['Lakehouse', 3.4, 0.3, 'q'], ['Datenvertrag', 3.7, 3.5, 'w'],
      ['Demodaten', 7.2, 13.9, 'w'], ['Semantikmodell', 7.2, 7.8, 'w'], ['Mockup', 7.2, 17.4, 'w'], ['Tabellen laden', 22.2, 10.6, 'q'],
      ['Spec', 24.7, 5.8, 'w'], ['Modell nach Fabric', 30.6, 5.0, 'w'], ['Seiten und Build', 34.5, 1.2, 'q'], ['Vorschau, 3 Runden', 36.4, 10.2, 'w'],
      ['Unabhängige Prüfung', 46.4, 3.6, 'w'], ['Deploy 1', 46.8, 2.5, 'q'], ['Befunde umsetzen', 50.2, 9.0, 'w'], ['Deploy 2 und 3', 55.6, 0.9, 'q', 59.2], ['fabscan', 61.2, 0.3, 'q']
    ];
    const gx = MX + 1.9, gw = 6.6, gy = 2.3, rh = 0.25, MAXM = 63;
    const X = m => gx + gw * m / MAXM;
    [0, 10, 20, 30, 40, 50, 60].forEach(t => {
      mono(s, t + (t === 60 ? ' min' : ''), { x: X(t) - 0.3, y: gy - 0.32, w: 0.6, h: 0.22, fontSize: 8.5, align: 'center' });
      s.addShape(pres.shapes.LINE, { x: X(t), y: gy - 0.06, w: 0, h: RUN.length * rh + 0.06, line: { color: C.background2, width: 0.75 } });
    });
    RUN.forEach((r, i) => {
      const y = gy + i * rh;
      txt(s, r[0], { x: MX, y: y + 0.02, w: 1.8, h: rh - 0.04, fontSize: 10.5, color: C.text1, valign: 'middle' });
      [r[1], r[4]].filter(v => v !== undefined).forEach(st => {
        s.addShape(pres.shapes.RECTANGLE, { x: X(st), y: y + 0.06, w: Math.max(0.04, gw * r[2] / MAXM), h: rh - 0.12, fill: { color: r[3] === 'w' ? C.text1 : C.accent1 }, line: { type: 'none' } });
      });
    });
    [[49.25, 'erster Deploy 49:15'], [60.1, 'Endstand 60:07']].forEach(([m, l], k) => {
      s.addShape(pres.shapes.LINE, { x: X(m), y: gy - 0.06, w: 0, h: RUN.length * rh + 0.1, line: { color: C.accent3, width: 1.25, dashType: 'dash' } });
    });
    s.addShape(pres.shapes.RECTANGLE, { x: MX, y: 6.72, w: 0.3, h: 0.12, fill: { color: C.text1 }, line: { type: 'none' } });
    mono(s, 'Arbeit: Agent entwirft, schreibt, prüft', { x: MX + 0.4, y: 6.66, w: 3.0, h: 0.22, fontSize: 8.5, charSpacing: 0 });
    s.addShape(pres.shapes.RECTANGLE, { x: MX + 3.5, y: 6.72, w: 0.3, h: 0.12, fill: { color: C.accent1 }, line: { type: 'none' } });
    mono(s, 'Warten: Befehl läuft', { x: MX + 3.9, y: 6.66, w: 1.8, h: 0.22, fontSize: 8.5, charSpacing: 0 });
    s.addShape(pres.shapes.LINE, { x: MX + 5.75, y: 6.66, w: 0, h: 0.22, line: { color: C.accent3, width: 1.25, dashType: 'dash' } });
    mono(s, 'erster Deploy 49:15 · Endstand 60:07', { x: MX + 5.85, y: 6.66, w: 3.0, h: 0.22, fontSize: 8.5, color: C.accent3, charSpacing: 0 });
    // rechte Spalte
    const rx = 9.55;
    stat(s, rx, 1.95, 3.2, '49:15', 'Minuten vom leeren Ordner bis zum ersten Deploy');
    stat(s, rx, 3.15, 3.2, '60:07', 'bis zum Endstand, nach unabhängiger Prüfung und zwei Nachbesserungen');
    stat(s, rx, 4.5, 3.2, '~25', 'Minuten davon Warten auf Werkzeuge');
    txt(s, 'Vier Agenten: Hauptsitzung, Daten, Modell, Prüfer. Erfundene Brauerei, synthetische Daten, Zeiten aus den Zeitstempeln der Skripte.', { x: rx, y: 5.7, w: 3.2, h: 0.9, fontSize: 11.5 });
    s.addNotes('Das ist kein Marketing-Wert, sondern ein Protokoll. Gelb ist Wartezeit auf Werkzeuge: Paketinstallation, Laden ins Lakehouse, Deploy. Schwarz ist Arbeit der Agenten. Vieles lief parallel. Für Ihren PoC heißt das nicht, dass alles in einer Stunde fertig ist: Abstimmung mit dem Fachbereich und Rechte brauchen ihre Zeit. Aber die technische Strecke ist kein Engpass mehr.');
  }

  /* ================= 6 · Ergebnis ================= */
  {
    const s = content('Beleg', 'Das Ergebnis der 49 Minuten', 'Drei Seiten, 16 Kacheln, ein Semantikmodell als Quelle');
    await shot(s, T('zl-overview.webp'), MX, 1.85, 8.3, 4.67, 'Fabric App „ZLATY LEV Sales“ · Overview · synthetische Daten');
    const rx = 9.3;
    stat(s, rx, 1.85, 3.4, '15 + 1', 'ChartKitchen-Kacheln und eine P&L-Kachel');
    stat(s, rx, 3.05, 3.4, '131', 'Measures im Direct-Lake-Modell');
    stat(s, rx, 4.25, 3.4, '6 / 6', 'DAX-Stichproben gleich den Kontrollwerten');
    txt(s, 'Die Geschichte in den Daten: Netto-Umsatz +4,5 % zum Vorjahr, 2,7 % unter Plan. Jede Zahl der App ist mit DAX auf dem Modell nachgerechnet.', { x: rx, y: 5.45, w: 3.4, h: 1.1, fontSize: 12 });
    s.addNotes('Wichtig: Die App rechnet nicht selbst. Sie fragt Measures im Semantikmodell ab. Darum lassen sich die Zahlen mit DAX direkt am Modell gegenprüfen, und darum gibt es keine zweite Wahrheit.');
  }

  /* ================= 7 · Änderung nach Feedback (lang) ================= */
  if (LONG) {
    const s = content('Beleg', 'Eine Änderung nach Feedback', 'Rückmeldung um 22:49, deployt um 23:06');
    mono(s, 'VORHER · WASSERFALL VORJAHR → IST', { x: MX, y: 1.85, w: 7.6, h: 0.25 });
    await shot(s, T('zl-bridge-before.webp'), MX, 2.15, 7.6, 2.05, null, 'centre');
    mono(s, 'NACHHER · CHARTKITCHEN-BRÜCKE PLAN → IST, ABWEICHUNG JE KANAL', { x: MX, y: 4.45, w: 7.6, h: 0.25 });
    await shot(s, T('zl-bridge-after.webp'), MX, 4.75, 7.6, 2.06, null, 'centre');
    const rx = 8.75;
    stat(s, rx, 1.85, 3.9, '17 min', 'von der Rückmeldung bis zum Deploy, davon 7 Warten auf die Auswahl');
    stat(s, rx, 3.15, 3.9, '53 s', 'der Deploy selbst, ein rayfin up');
    txt(s, 'Geändert wurden ein Template und ein Schritt im Feinschliff-Skript. Gleiche Kachel, gleicher Platz. Zwei Varianten in sechs Minuten, beide hell und dunkel geprüft. Alle acht Abweichungen stimmen mit DAX auf dem Modell überein.', { x: rx, y: 4.5, w: 3.9, h: 1.9, fontSize: 13 });
    s.addNotes('So fühlt sich Iteration mit dem Fachbereich an: Rückmeldung am Abend, eine Viertelstunde später ist die geänderte Seite live. Die Brücke endet jetzt auf den −338K der KPI-Karte und erklärt sie nach Kanal.');
  }

  /* ================= 8 · Werkzeugkette ================= */
  pres.addSection({ title: 'Wie' });
  {
    const s = content('Wie', 'Die Werkzeugkette', 'Aus der Skizze wird eine geprüfte App');
    const stages = [
      ['1 · VORBEREITEN', [['MockupKitchen', 1], ['Datenquelle', 0]]],
      ['2 · BAUSTEINE', [['App-Spec', 1], ['ChartKitchen', 1], ['P&L Statement', 1], ['fab · te', 0]]],
      ['3 · ERZEUGEN', [['dwg cli', 1], ['Paritätstest', 1]]],
      ['4 · AUSLIEFERN', [['Rayfin CLI', 0], ['Git · Pipelines', 0]]],
      ['5 · PRÜFEN', [['fabscan', 1], ['Playwright', 0], ['DAX-Stichproben', 1]]]
    ];
    const cw = 2.3, gap = 0.155;
    stages.forEach((st, i) => {
      const x = MX + i * (cw + gap);
      s.addShape(pres.shapes.LINE, { x, y: 1.95, w: cw, h: 0, line: { color: C.text1, width: 2.25 } });
      mono(s, st[0], { x, y: 2.07, w: cw, h: 0.25 });
      st[1].forEach((t, j) => {
        const y = 2.45 + j * 0.62;
        s.addText(t[0], { isTextBox: true, x, y, w: cw, h: 0.5, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.06, fill: { color: t[1] ? C.background1 : C.background2 }, line: { color: t[1] ? C.text1 : C.accent5, width: t[1] ? 1.25 : 0.75 }, fontSize: 13, bold: true, color: C.text1, margin: 8, valign: 'middle' });
        if (t[1]) s.addShape(pres.shapes.OVAL, { x: x + cw - 0.24, y: y + 0.18, w: 0.13, h: 0.13, fill: { color: C.accent1 }, line: { type: 'none' } });
      });
      if (i < 4) s.addShape(pres.shapes.LINE, { x: x + cw + 0.015, y: 2.7, w: gap - 0.03, h: 0, line: { color: C.text1, width: 1.25, endArrowType: 'triangle' } });
    });
    // Rückkopplung
    s.addShape(pres.shapes.LINE, { x: MX + 0.2, y: 5.15, w: 11.9, h: 0, line: { color: C.accent3, width: 1.25, dashType: 'dash', beginArrowType: 'triangle' } });
    mono(s, 'Befunde der Prüfung fließen in die nächsten Releases der Visuals und der dwg cli zurück', { x: MX + 0.2, y: 5.22, w: 11.5, h: 0.25, color: C.accent3 });
    const lanes = [['Agent plant', 'Claude Code liest Modell, Spec und Regeln und schlägt den Plan vor'], ['CLI führt aus', 'jeder Schritt ist ein Befehl: wiederholbar und im Protokoll'], ['Check prüft', 'dwg check, Parität, DAX-Stichproben, Playwright, fabscan'], ['Mensch gibt frei', 'Push, Merge und Deploy entscheidet ein Mensch']];
    lanes.forEach((l, i) => {
      const x = MX + i * 3.05;
      txt(s, l[0], { x, y: 5.75, w: 2.9, h: 0.35, fontSize: 15, bold: true, color: C.text1 });
      txt(s, l[1], { x, y: 6.12, w: 2.85, h: 0.75, fontSize: 11.5 });
    });
    s.addShape(pres.shapes.OVAL, { x: 9.0, y: 0.5, w: 0.13, h: 0.13, fill: { color: C.accent1 }, line: { type: 'none' } });
    mono(s, 'eigene Entwicklung', { x: 9.2, y: 0.45, w: 2.5, h: 0.24, fontSize: 9 });
    s.addNotes('Gelber Punkt: eigene Werkzeuge der Daten-WG. ChartKitchen und P&L Statement sind Open Source und laufen unverändert in Power BI und in der Fabric App. Die dwg cli erzeugt aus einer Spec die App, einen Power-BI-Bericht oder beides. fabscan prüft Governance. Die Microsoft-Werkzeuge Rayfin, Fabric CLI und Playwright sowie Tabular Editor nutzen wir, wo sie passen.');
  }

  /* ================= 9 · Skizze und Spec (lang) ================= */
  if (LONG) {
    const s = content('Wie', 'Schritt 1 und 3 · MockupKitchen und dwg cli', 'Erst abstimmen, dann erzeugen');
    await shot(s, T('zl-mk-overview.webp'), MX, 1.85, 6.0, 3.38, 'MockupKitchen · Seite skizzieren mit dem Fachbereich');
    await shot(s, T('zl-dwg-output.webp'), 6.85, 1.85, 5.9, 3.38, 'dwg cli · Import, Feinschliff, lint, check, Seiten');
    const pts = [['Minuten statt Stunden', 'Umbauen im Mockup kostet Minuten, im Code Stunden. Der Fachbereich sieht das Ergebnis früh.'], ['Unter vier Sekunden', 'Import 1,8 s, Feinschliff 0,2 s, lint 0,3 s, check 0,4 s, Seiten 0,5 s: 3 Seiten, 16 Kacheln, 3 Slicer.'], ['Eine Spec, zwei Ziele', 'Aus derselben Spec entsteht die App, ein PBIP-Bericht oder beides, mit denselben Visuals.']];
    pts.forEach((p, i) => {
      const x = MX + i * 4.1;
      rule(s, x, 5.75, 3.85);
      txt(s, p[0], { x, y: 5.85, w: 3.85, h: 0.35, fontSize: 15, bold: true, color: C.text1 });
      txt(s, p[1], { x, y: 6.2, w: 3.85, h: 0.7, fontSize: 11.5 });
    });
    s.addNotes('Die Skizze ist das Gesprächsdokument mit dem Fachbereich. Erst wenn sie steht, wird gebaut. Die dwg cli liest Spec, Modell und Visual-Pakete und erzeugt daraus reproduzierbar die Seiten.');
  }

  /* ================= 10 · Prüfen (lang) ================= */
  if (LONG) {
    const s = content('Wie', 'Schritt 5 · Prüfen', 'Drei Prüfungen, die keine Pixel ansehen');
    await shot(s, T('zl-dax-checks.webp'), MX, 1.85, 6.0, 2.64, 'DAX-Stichproben · App gegen Modell, alle gleich den Kontrollwerten');
    await shot(s, T('zl-fabscan.webp'), 6.85, 1.85, 5.9, 2.54, 'fabscan 0.8.1 · 0 kritisch, Herkunft bis zum Lakehouse');
    const pts = [['DAX-Stichproben', 'Kennzahlen der App direkt am Modell nachgerechnet, gegen die Kontrollwerte aus dem Datenvertrag.'], ['Unabhängiger Prüfer', 'Ein zweiter Agent prüft ohne den Kontext des Bauenden, 3:39 Minuten im Durchlauf.'], ['fabscan', 'Rechnet die App selbst? Feste Filter, ALL, fremde Server, Geheimnisse, fehlende RLS, App-Identität. Ampel je Thema, Maßnahmen mit Verantwortlichen.']];
    pts.forEach((p, i) => {
      const x = MX + i * 4.1;
      rule(s, x, 5.1, 3.85);
      txt(s, p[0], { x, y: 5.2, w: 3.85, h: 0.35, fontSize: 15, bold: true, color: C.text1 });
      txt(s, p[1], { x, y: 5.57, w: 3.85, h: 1.2, fontSize: 11.5 });
    });
    s.addNotes('KI baut Apps schnell. Jemand muss prüfen, was sie laden, wie sie rechnen und worauf sie zugreifen. fabscan ist unsere Antwort darauf: nur lesend, auch ohne Admin-Rechte, als CLI, Skill oder Notebook für den Tenant.');
  }

  /* ================= 11 · Galerie ================= */
  {
    const s = content('Wie', 'Was dabei herauskommt', 'Arbeitspferde statt Feuerwerk');
    await shot(s, B('cockpit-uebersicht.jpg'), MX, 1.85, 6.6, 3.2, 'Finance KPI Cockpit · AC gegen PY, Plan und Forecast');
    await shot(s, B('vertrieb-zoom-small-multiples.jpg'), 7.45, 1.85, 5.3, 2.57, 'Vertrieb · Zoom in Small Multiples');
    await shot(s, CRM('crm-pipeline.webp'), 7.45, 4.8, 2.55, 1.43, 'CRM · Fabric SQL + MCP');
    await shot(s, T('en-app-pnl.webp'), 10.2, 4.8, 2.55, 1.43, 'P&L in der App');
    txt(s, 'Je etwa eine Stunde mit Coding-Agent. Filter sichtbar über der Seite, Dunkelmodus mit einem Klick, jede Ansicht als teilbare URL. Alle Daten synthetisch.', { x: MX, y: 5.5, w: 6.6, h: 0.9, fontSize: 13 });
    s.addNotes('Zwei Apps im Heimrevier von Power BI: Vertriebscontrolling und Finance Reporting, dazu ein CRM, das in Fabric SQL schreibt und Claude per MCP mitarbeiten lässt. Bewusst keine Show, sondern Werkzeuge, die jeden Monat wieder gelesen werden.');
  }

  /* ================= 12 · Mehrwert ================= */
  pres.addSection({ title: 'Mehrwert' });
  {
    const s = content('Mehrwert', 'Der Mehrwert', 'Schneller zum Wert, ohne zweite Wahrheit');
    const aud = [
      ['FACHBEREICH', 'Skizze am Tag 1', 'und eine laufende App mit den eigenen Zahlen in der ersten Woche'],
      ['BI-TEAM', 'Modell bleibt Quelle', 'die App ist eine weitere Oberfläche auf dem Modell, keine Parallelwelt'],
      ['IT UND GOVERNANCE', 'Geprüft und im Git', 'jede App mit fabscan-Bericht, Befunden, Verantwortlichen'],
      ['MANAGEMENT', 'Nutzen nach 2 Wochen', 'ein PoC mit Abnahmekriterien, nicht ein Projekt über zwei Quartale']
    ];
    aud.forEach((a, i) => {
      const x = MX + (i % 2) * 3.3, y = 1.9 + Math.floor(i / 2) * 2.25;
      box(s, x, y, 3.1, 2.05);
      mono(s, a[0], { x: x + 0.25, y: y + 0.22, w: 2.7, h: 0.25, fontSize: 9 });
      txt(s, a[1], { x: x + 0.25, y: y + 0.52, w: 2.7, h: 0.4, fontSize: 16, bold: true, color: C.text1 });
      txt(s, a[2], { x: x + 0.25, y: y + 0.98, w: 2.65, h: 0.95, fontSize: 12 });
    });
    const vals = [['Tempo, das sich messen lässt', '49 Minuten bis Deploy, 17 Minuten für eine Änderung. Protokolliert.'], ['Eine Zahl, eine Wahrheit', 'Measures im Modell, DAX-Stichproben gegen Kontrollwerte.'], ['Standard als Leitplanke', 'IBCS-inspirierte Notation: die dritte App liest sich wie die erste.'], ['Governance eingebaut', 'fabscan, Git, Freigaben beim Menschen.'], ['Selbst weiterführen', 'Skills, Vorlagen und Open-Source-Visuals bleiben bei Ihnen.']];
    vals.forEach((v, i) => {
      const y = 1.9 + i * 0.9;
      rule(s, 7.45, y, 5.3);
      mono(s, '0' + (i + 1), { x: 7.45, y: y + 0.14, w: 0.5, h: 0.25 });
      txt(s, v[0], { x: 8.05, y: y + 0.1, w: 4.7, h: 0.32, fontSize: 14.5, bold: true, color: C.text1 });
      txt(s, v[1], { x: 8.05, y: y + 0.43, w: 4.7, h: 0.42, fontSize: 11.5 });
    });
    s.addNotes('Fabric Apps sind eine Ergänzung zu Power BI, kein Ersatz. Spannend werden sie dort, wo Interaktion den Unterschied macht. Unser Beitrag: Sie fangen dort nicht bei null an, und Ihr Team kann danach allein weitermachen.');
  }

  /* ================= 13 · App oder Bericht (lang) ================= */
  if (LONG) {
    const s = content('Mehrwert', 'Entscheidungshilfe', 'App, Bericht oder beides aus einer Spec?');
    const cols = [
      ['FABRIC APP', C.accent1, C.text1, ['Freies Erkunden: Zoom, Details auf Abruf, eigene Navigation', 'Abläufe: Kommentare, Freigaben, Rückschreiben', 'Eigener Rahmen, Handy, Dunkelmodus, Ansicht per URL', 'Daten auch schreiben (App-Datenbank, SQL)']],
      ['BEIDES', C.background2, C.text1, ['Dieselben Zahlen in App und Bericht', 'Gleiche Visuals, gleiche Notation', 'Paritätstest hält beide gleich', 'Eine Spec, ein Pflegeaufwand']],
      ['POWER-BI-BERICHT', C.text1, C.background1, ['PDF, PowerPoint und Abos sind Pflicht', 'Fachbereich ändert ohne Code', 'Viele Leser ohne Build-Recht aufs Modell', 'Produktiv mit SLA, Preview keine Option']]
    ];
    cols.forEach((c, i) => {
      const x = MX + i * 4.1;
      s.addText(c[0], { isTextBox: true, x, y: 1.9, w: 3.85, h: 0.5, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.06, fill: { color: c[1] }, fontFace: MONO, fontSize: 12, bold: true, color: c[2], align: 'center', valign: 'middle', margin: 0 });
      c[3].forEach((t, j) => {
        const y = 2.6 + j * 0.85;
        rule(s, x, y, 3.85);
        txt(s, t, { x, y: y + 0.12, w: 3.85, h: 0.62, fontSize: 13 });
      });
    });
    txt(s, 'Faustregel: Wo Interaktion oder Abläufe den Unterschied machen, lohnt die App. Wo Export, Abos und breite Leserschaft zählen, bleibt der Bericht der einfachere Weg. Die interaktive Fassung dieser Entscheidung finden Sie auf der Angebotsseite.', { x: MX, y: 6.15, w: 12.1, h: 0.65, fontSize: 12, color: C.text1 });
    s.addNotes('Nicht jeder Bericht wird eine App. Die dwg cli kann aus einer Spec beide Ziele erzeugen, deshalb ist die Entscheidung nicht endgültig.');
  }

  /* ================= 14 · Divider Angebot ================= */
  pres.addSection({ title: 'Angebot' });
  {
    const s = pres.addSlide({ masterName: 'DIVIDER', sectionTitle: 'Angebot' });
    mono(s, 'DAS ANGEBOT', { x: MX, y: 2.45, w: 8, h: 0.3, color: C.text1 });
    txt(s, 'Zero, Value, Hero', { x: MX, y: 2.85, w: 11, h: 1.1, fontSize: 54, bold: true, color: C.text1 });
    txt(s, 'Einsteiger brauchen erst ein Enablement, auch zu Setup und Werkzeugen. Teams mit PBIP, Git und Kommandozeile schaffen es mit dem richtigen Setup kompakt. Zugänge sind immer ein Thema, deshalb gehört die Vorbereitung fest dazu.', { x: MX, y: 4.05, w: 9.5, h: 1.2, fontSize: 16, color: C.text1 });
    s.addNotes('Ab hier geht es um das konkrete Angebot: Stufen, Ablauf, Voraussetzungen.');
  }

  /* ================= 15 · Stufen ================= */
  {
    const s = content('Angebot', 'Stufen', 'Vier Bausteine, inhouse und mit Ihren Daten');
    const tiers = [
      ['STUFE 0 · IMMER DABEI', 'Mise en place', 'Checkliste · Setup-Call ca. 2 h', ['Tenant-Einstellungen, Region', 'Kapazität oder Pro-Weg', 'Workspaces, Rechte, Build', 'Node, Rayfin CLI, Claude Code, Git'], 'Tag 1 startet mit Bauen, nicht mit Installieren', 'pre'],
      ['STUFE 1 · ENABLEMENT', 'Zero', '2 Tage · bis 10 Personen', ['Fabric Apps: was sie sind', 'Setup und Werkzeuge, Dev/Prod', 'Modell als Quelle, DAX', 'Playbook, Sicherheit, Prüfen'], 'Erste eigene App auf dem eigenen Modell', ''],
      ['STUFE 2 · PROOF OF CONCEPT', 'Value', '5–10 Tage · Festpreis', ['Klären, skizzieren, Modell', 'Bauen mit Reviews', 'DAX, Playwright, fabscan', 'Deploy in 2. Workspace'], 'Abgenommene Fach-App, Entscheidung weiter / Pilot / Stopp', ''],
      ['KOMPAKT · FORTGESCHRITTENE', 'Hero', '2–3 Tage · Enablement + PoC', ['Erprobtes Setup', 'Ihr Use Case ab Tag 1', 'Skills und Regeln für Ihr Haus', 'Abnahme mit fabscan'], 'Geprüfte App und ein Team, das die nächste allein baut', 'hero']
    ];
    const cw = 2.92, gap = 0.14;
    tiers.forEach((t, i) => {
      const x = MX + i * (cw + gap), y = 1.9, h = 4.55;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: cw, h, rectRadius: 0.06, fill: { color: t[5] === 'pre' ? C.background2 : C.background1 }, line: { color: t[5] === 'hero' ? C.text1 : C.accent5, width: t[5] === 'hero' ? 1.75 : 1 } });
      mono(s, t[0], { x: x + 0.22, y: y + 0.2, w: cw - 0.4, h: 0.25, fontSize: 8.5 });
      txt(s, t[1], { x: x + 0.22, y: y + 0.5, w: cw - 0.4, h: 0.55, fontSize: 26, bold: true, color: C.text1 });
      mono(s, t[2], { x: x + 0.22, y: y + 1.15, w: cw - 0.4, h: 0.25, fontSize: 9.5, color: C.text1 });
      rule(s, x + 0.22, y + 1.5, cw - 0.44);
      txt(s, t[3].map((b, j) => ({ text: b, options: { bullet: true, breakLine: j < t[3].length - 1 } })), { x: x + 0.22, y: y + 1.65, w: cw - 0.4, h: 1.9, fontSize: 12.5, paraSpaceAfter: 6 });
      rule(s, x + 0.22, y + 3.5, cw - 0.44);
      mono(s, 'ERGEBNIS', { x: x + 0.22, y: y + 3.62, w: 2, h: 0.22, fontSize: 8.5 });
      txt(s, t[4], { x: x + 0.22, y: y + 3.86, w: cw - 0.4, h: 0.65, fontSize: 12, color: C.text1 });
      if (t[5] === 'hero') pill(s, 'mit Vorkenntnissen', x + cw - 1.75, y - 0.14, 1.6);
    });
    mono(s, 'Zero und Value lassen sich kombinieren. Preise nach Vorgespräch, je nach Gruppe und Use Case.', { x: MX, y: 6.58, w: 12, h: 0.22, fontSize: 9 });
    s.addNotes('Einsteiger: Mise en place, dann Zero mit zwei Tagen, danach Value auf dem eigenen Modell, gerne auch kombiniert. Fortgeschrittene mit PBIP, Git und CLI: Mise en place und Hero, zwei bis drei Tage kompakt.');
  }

  /* ================= 16 · Wegweiser (lang) ================= */
  if (LONG) {
    const s = content('Angebot', 'Welcher Weg passt', 'Drei Fragen entscheiden über den Einstieg');
    const qx = MX, qw = 3.3;
    const q = [['Gibt es einen Use Case mit Semantikmodell?', 1.95], ['Arbeitet das Team mit PBIP, Git und CLI?', 3.55], ['Ist Fabric Apps im Tenant freigeschaltet?', 5.25]];
    q.forEach(([t, y]) => {
      s.addText(t, { isTextBox: true, x: qx, y, w: qw, h: 0.9, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.06, fill: { color: C.background2 }, line: { color: C.accent5 }, fontSize: 13.5, bold: true, color: C.text1, margin: 8, valign: 'middle' });
    });
    const res = [
      [1.95, 'nein', 'Zero', 'Enablement zuerst; der Use Case entsteht dabei. Value folgt, sobald er steht.', C.background1],
      [3.15, 'ja', 'Hero', 'Kompakt in 2–3 Tagen, Enablement und PoC in einem.', C.accent1],
      [3.95, 'teilweise / nein', 'Zero + Value', 'Kombiniert am Use Case des PoC oder nacheinander.', C.background1],
      [5.25, 'nein / unklar', 'Mise en place zuerst', 'Tenant-Einstellung, Region, Kapazität und Rechte vor dem Start klären.', C.background1]
    ];
    res.forEach(([y, lab, name, d, fill]) => {
      s.addShape(pres.shapes.LINE, { x: qx + qw, y: y + 0.4, w: 1.4, h: 0, line: { color: C.text1, width: 1.25, endArrowType: 'triangle' } });
      mono(s, lab, { x: qx + qw + 0.08, y: y + 0.14, w: 1.4, h: 0.2, fontSize: 8, color: C.text1, charSpacing: 0 });
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 5.4, y, w: 7.35, h: 0.72, rectRadius: 0.06, fill: { color: fill }, line: { color: C.text1, width: 1 } });
      txt(s, name, { x: 5.6, y: y + 0.08, w: 2.4, h: 0.56, fontSize: 16, bold: true, color: C.text1, valign: 'middle' });
      txt(s, d, { x: 8.0, y: y + 0.08, w: 4.6, h: 0.56, fontSize: 12, valign: 'middle' });
    });
    s.addShape(pres.shapes.LINE, { x: qx + 1.65, y: 2.85, w: 0, h: 0.7, line: { color: C.text1, width: 1.25, endArrowType: 'triangle' } });
    mono(s, 'ja', { x: qx + 1.75, y: 3.05, w: 0.6, h: 0.22, fontSize: 9, color: C.text1 });
    mono(s, 'Die dritte Frage gilt für jeden Weg: Ohne Freischaltung im Tenant beginnt jeder Einstieg mit Mise en place.', { x: MX, y: 6.55, w: 12, h: 0.25, fontSize: 9.5 });
    s.addNotes('Die interaktive Version dieses Wegweisers ist auf der Angebotsseite. Die meisten Teams landen bei Zero plus Value; Teams, die schon mit PBIP und Git arbeiten, bei Hero.');
  }

  /* ================= 17 · Mise en place Checkliste (lang) ================= */
  if (LONG) {
    const s = content('Angebot', 'Stufe 0 · Mise en place', 'Was vor Tag 1 stehen muss');
    const groups = [
      ['TENANT', 'Fabric-Admin', ['Tenant-Einstellung „Fabric Apps“', '„Semantic Model Execute Queries REST API“', 'Region unterstützt Fabric Apps', 'Git-Integration für Workspaces (optional)']],
      ['KAPAZITÄT', 'Admin · Einkauf', ['Dev-Workspace auf F-, Trial- oder P-Kapazität (oder Pro-Weg)', 'Zweiter Workspace für Test/Prod', 'Capacity Metrics App']],
      ['RECHTE', 'BI-Team', ['Contributor oder höher im Workspace', 'Read und Build auf dem Modell', 'Workspace- und Item-ID des Modells']],
      ['ARBEITSPLATZ', 'IT', ['Node.js LTS, Git, VS Code', 'Claude Code mit Zugang, Datenschutz geklärt', 'npm und GitHub durch den Proxy', 'Browser-Anmeldung an Fabric']],
      ['FACHLICH', 'Fachbereich', ['Use Case, Leser, Entscheidung', 'Kennzahlen mit Kontrollwerten', 'Ansprechpartner für Abnahme']]
    ];
    const cw = 2.33, gap = 0.12;
    groups.forEach((g, i) => {
      const x = MX + i * (cw + gap);
      s.addShape(pres.shapes.LINE, { x, y: 1.95, w: cw, h: 0, line: { color: C.text1, width: 2 } });
      mono(s, g[0], { x, y: 2.07, w: cw, h: 0.24, color: C.text1 });
      mono(s, g[1], { x, y: 2.32, w: cw, h: 0.24, fontSize: 9 });
      g[2].forEach((it, j) => {
        const y = 2.72 + j * 0.92;
        s.addShape(pres.shapes.RECTANGLE, { x, y: y + 0.05, w: 0.2, h: 0.2, fill: { color: C.background1 }, line: { color: C.text1, width: 1 } });
        txt(s, it, { x: x + 0.32, y, w: cw - 0.34, h: 0.82, fontSize: 11.5, color: C.text1 });
      });
    });
    mono(s, 'Interaktiv mit Fortschritt und „offene Punkte kopieren“ auf der Angebotsseite. Ausführlich im PoC-Leitfaden.', { x: MX, y: 6.6, w: 12, h: 0.24, fontSize: 9.5 });
    s.addNotes('Erfahrungsgemäß hängt der erste Tag an Zugängen: Tenant-Einstellung, Build-Recht, Proxy für npm. Deshalb ist Mise en place keine Option, sondern fester Bestandteil. Der Setup-Call dauert etwa zwei Stunden.');
  }

  /* ================= 18 · Enablement-Module (lang) ================= */
  if (LONG) {
    const s = content('Angebot', 'Stufe 1 · Zero · 2 Tage', 'Sieben Module, am eigenen Modell');
    const mods = [
      ['Was Fabric Apps sind', 'Rayfin, Konnektoren, App oder Bericht, Lizenzwege, Preview, Desktop for Apps'],
      ['Setup und Werkzeuge', 'Rayfin CLI, Claude Code, Git, fab, te, Dev- und Prod-Workspace, Pipelines'],
      ['Modell als Quelle', 'Konnektor, DAX-Abfragen, Measures statt Browser-Logik, API-Grenzen'],
      ['Das Playbook', 'MockupKitchen, App-Spec, ChartKitchen, P&L, dwg cli, Notation'],
      ['Sicherheit und Rechte', 'Run, Edit, Reshare, Build für Leser, delegiert vs. App-Identität'],
      ['Prüfen und Freigeben', 'DAX-Stichproben, Playwright, Parität, fabscan, wer gibt frei'],
      ['Praxis', 'Erste eigene App von der Skizze bis zum Deploy']
    ];
    mods.forEach((m, i) => {
      const col = i < 4 ? 0 : 1, row = i < 4 ? i : i - 4;
      const x = MX + col * 6.15, y = 1.95 + row * 1.15;
      s.addText(String(i + 1), { isTextBox: true, x, y: y + 0.05, w: 0.5, h: 0.5, shape: pres.shapes.OVAL, fill: { color: i === 6 ? C.accent1 : C.text1 }, color: i === 6 ? C.text1 : C.background1, fontSize: 14, bold: true, align: 'center', valign: 'middle', margin: 0 });
      txt(s, m[0], { x: x + 0.7, y, w: 5.2, h: 0.36, fontSize: 15.5, bold: true, color: C.text1 });
      txt(s, m[1], { x: x + 0.7, y: y + 0.38, w: 5.2, h: 0.62, fontSize: 12 });
    });
    box(s, 6.75, 5.4, 6.0, 1.25, C.background2);
    mono(s, 'ERGEBNIS', { x: 7.0, y: 5.55, w: 2, h: 0.22, fontSize: 9 });
    txt(s, 'Die erste eigene App auf dem eigenen Modell, eine lauffähige Arbeitsumgebung und alle gezeigten Skills und Vorlagen.', { x: 7.0, y: 5.82, w: 5.6, h: 0.75, fontSize: 12.5, color: C.text1 });
    s.addNotes('Zero ist für Teams gedacht, die Fabric Apps, Git und die Arbeit mit einem Coding-Agent neu kennenlernen. Gearbeitet wird von Anfang an am eigenen Modell, nicht an einem Beispieldatensatz.');
  }

  /* ================= 19 · PoC-Ablauf (lang) ================= */
  if (LONG) {
    const s = content('Angebot', 'Stufe 2 · Value · 5 bis 10 Tage', 'Der PoC in sechs Phasen');
    const ph = [['½ Tag', 'Klären', 'Use Case, Leser, Kennzahlen; App, Bericht oder beides', 'Steckbrief, Kontrollwerte'], ['½–1 Tag', 'Skizzieren', 'MockupKitchen mit dem Fachbereich', 'mockup-spec.json'], ['½–1 Tag', 'Modell', 'fehlende Measures mit te, Formate, RLS', 'TMDL im Git'], ['2–4 Tage', 'Bauen', 'dwg cli und Rayfin, Reviews mit dem Fachbereich', 'App im Dev-Workspace'], ['1 Tag', 'Prüfen', 'DAX, Playwright, fabscan, Leser-Konto, CU', 'Prüfprotokoll'], ['½ Tag', 'Übergeben', 'Repo, Betriebsnotiz, Deploy in 2. Workspace', 'weiter · Pilot · Stopp']];
    const cw = 1.95, gap = 0.08;
    s.addShape(pres.shapes.LINE, { x: MX, y: 2.42, w: 12.15, h: 0, line: { color: C.text1, width: 1.5 } });
    ph.forEach((p, i) => {
      const x = MX + i * (cw + gap);
      s.addShape(pres.shapes.OVAL, { x: x, y: 2.3, w: 0.24, h: 0.24, fill: { color: i === 4 ? C.accent1 : C.text1 }, line: { color: C.text1 } });
      pill(s, p[0], x, 1.85, 1.0);
      mono(s, '0' + (i + 1), { x, y: 2.75, w: 0.5, h: 0.22 });
      txt(s, p[1], { x, y: 3.0, w: cw - 0.1, h: 0.4, fontSize: 17, bold: true, color: C.text1 });
      txt(s, p[2], { x, y: 3.45, w: cw - 0.1, h: 1.2, fontSize: 12 });
      rule(s, x, 4.75, cw - 0.1);
      mono(s, '→ ' + p[3], { x, y: 4.85, w: cw - 0.1, h: 0.5, fontSize: 9.5, color: C.text1 });
    });
    box(s, MX, 5.6, 12.15, 1.05, C.background2);
    txt(s, [
      { text: 'Rollen  ', options: { bold: true, color: C.text1 } },
      { text: 'Daten-WG: Lead, Bau, Prüfung  ·  Fachbereich: Skizze, Reviews, Abnahme  ·  BI-Team: Modell, RLS  ·  Fabric-Admin: Tenant, Kapazität, Workspaces  ·  Security: Identitäten, Datenfluss zum KI-Dienst' }
    ], { x: MX + 0.25, y: 5.75, w: 11.7, h: 0.8, fontSize: 12, valign: 'middle' });
    s.addNotes('Die Bau-Phase ist variabel: zwei Tage für eine Seite mit vorhandenem Modell, vier Tage für mehrere Seiten oder wenn Measures fehlen. Die Prüfphase ist fest eingeplant, sie ist Teil des Ergebnisses.');
  }

  /* ================= 20 · Abnahmekriterien (lang) ================= */
  if (LONG) {
    const s = content('Angebot', 'Abnahme', 'Woran wir den PoC messen');
    const ak = [['Zahlen', 'Alle vereinbarten Kennzahlen gleich DAX auf dem Modell (Kontrollwerte, Abweichung 0)'], ['Logik', 'Keine Rechenlogik im App-Code ohne Test und Dokumentation'], ['Governance', 'fabscan ohne kritischen Befund, Hinweise begründet oder als Ausnahme dokumentiert'], ['Leistung', 'Ladezeit je Seite und CU-Verbrauch gemessen und dokumentiert'], ['Wiederholbar', 'Die App lässt sich aus dem Repository in einen zweiten Workspace deployen'], ['Rechte', 'Test mit Leser-Konto ohne Entwicklerrechte: sieht nur, was es im Modell sehen darf']];
    ak.forEach((a, i) => {
      const x = MX + (i % 3) * 4.1, y = 1.95 + Math.floor(i / 3) * 2.3;
      box(s, x, y, 3.85, 2.05);
      s.addText('✓', { isTextBox: true, x: x + 0.25, y: y + 0.25, w: 0.42, h: 0.42, shape: pres.shapes.OVAL, fill: { color: C.accent2 }, color: C.background1, fontSize: 14, bold: true, align: 'center', valign: 'middle', margin: 0 });
      txt(s, a[0], { x: x + 0.82, y: y + 0.27, w: 2.8, h: 0.4, fontSize: 16, bold: true, color: C.text1 });
      txt(s, a[1], { x: x + 0.25, y: y + 0.85, w: 3.4, h: 1.1, fontSize: 12.5 });
    });
    s.addNotes('Die Kriterien legen wir im Vorgespräch gemeinsam fest. Sie machen den PoC zu einer echten Entscheidungsgrundlage statt zu einer Demo.');
  }

  /* ================= 21 · Risiken ================= */
  pres.addSection({ title: 'Ehrlich' });
  {
    const s = content('Ehrlich', 'Ehrlich gesagt', 'Was man vor dem Start wissen muss');
    if (!LONG) {
      const r = [['PREVIEW', 'Kein SLA', 'APIs und CLI ändern sich. Deshalb PoC statt Produktivzusage, CLI-Version gepinnt.'], ['RECHTE', 'Build für Leser', 'Der Modell-Konnektor arbeitet nur delegiert: jeder Leser braucht Read und Build.'], ['LOGIK', 'Zwei Wahrheiten', 'Rechnet die App selbst, entsteht eine zweite Wahrheit. fabscan findet solche Stellen.'], ['LAST', 'Grenzen der API', '120 Abfragen pro Minute je Nutzer, 100.000 Zeilen je Abfrage, Kapazität misst mit.']];
      r.forEach((c, i) => {
        const x = MX + i * 3.06;
        box(s, x, 1.95, 2.88, 2.75);
        mono(s, c[0], { x: x + 0.25, y: 2.17, w: 2.4, h: 0.24, fontSize: 9 });
        txt(s, c[1], { x: x + 0.25, y: 2.47, w: 2.4, h: 0.42, fontSize: 17, bold: true, color: C.text1 });
        txt(s, c[2], { x: x + 0.25, y: 3.0, w: 2.42, h: 2.0, fontSize: 13 });
      });
      txt(s, 'Weitere Punkte wie Region, Kapazität, App-Identität, Git-Umfang und Export behandelt die ausführliche Fassung.', { x: MX, y: 5.0, w: 12, h: 0.5, fontSize: 13 });
    } else {
      const rows = [
        ['Preview', 'APIs und CLI ändern sich, kein SLA', 'PoC statt Produktivzusage, CLI-Version pinnen'],
        ['Region', 'nicht jede Region unterstützt Fabric Apps', 'vor dem Vorgespräch prüfen'],
        ['Build-Recht', 'Leser brauchen Read und Build auf dem Modell', 'über Gruppen vergeben, mit RLS kombinieren'],
        ['Logik im Code', 'zwei Wahrheiten', 'Measures im Modell, fabscan prüft Abfragen'],
        ['API-Grenzen', '120 Abfragen/min je Nutzer, 100.000 Zeilen', 'Abfragen bündeln, TOPN, Kacheln sparsam'],
        ['Kapazität', 'kleine SKUs drosseln', 'CU im PoC messen'],
        ['App-Identität', 'SQL-Konnektoren nutzen die Identität des App-Besitzers', 'delegiert wählen, fabscan meldet es'],
        ['Git', 'Item-Sync nur als gebautes Paket', 'Quellcode im eigenen Ordner'],
        ['Export', 'PDF, PowerPoint, Abos sind Power-BI-Funktionen', 'Bericht oder beides aus einer Spec'],
        ['Datenfluss', 'Metadaten und Ergebnisse gehen an den Agenten', 'freigegebene oder synthetische Daten']
      ];
      const hdr = ['RISIKO', 'WIRKUNG', 'UMGANG'].map(t => ({ text: t, options: { fontFace: MONO, fontSize: 9.5, color: C.accent4, bold: false, border: [{ type: 'none' }, { type: 'none' }, { pt: 1.5, color: HEX.ink }, { type: 'none' }] } }));
      const body = rows.map(r => r.map((t, j) => ({ text: t, options: { fontSize: 11.5, bold: j === 0, color: j === 0 ? C.text1 : C.text2, border: [{ type: 'none' }, { type: 'none' }, { pt: 0.75, color: HEX.line }, { type: 'none' }] } })));
      s.addTable([hdr, ...body], { x: MX, y: 1.9, w: 12.1, colW: [2.2, 4.95, 4.95], rowH: 0.42, margin: [3, 6, 3, 6], valign: 'middle' });
    }
    s.addNotes('Wir benennen die Grenzen vorab, damit der PoC an den richtigen Stellen misst. Fabric Apps und das Rayfin SDK sind laut Microsoft Learn (Stand 8. Dezember 2026) Preview.');
  }

  /* ================= 22 · Faktencheck (lang) ================= */
  if (LONG) {
    const s = content('Ehrlich', 'Faktencheck · Microsoft Learn, 8. Dezember 2026', 'Lizenz, Kapazität und die Alternativen von Microsoft');
    const cols = [
      ['POWER BI PRO', 'Erstellen im Power-BI-Portal, Microsoft-verwaltete Kapazität', ['App-Datenbank PostgreSQL bis 1 GB', 'keine Functions, kein Dateispeicher', 'Modell-Konnektor möglich', 'Abrechnung je Nutzer']],
      ['FABRIC-KAPAZITÄT', 'F-, Trial- oder P-Kapazität mit Fabric', ['volle Funktionen', 'CUs für SQL, GraphQL, Functions, OneLake', 'Nutzen auch mit Fabric (Free) und Item-Recht', 'Capacity Metrics App misst']],
      ['ALTERNATIVEN', 'Power BI Desktop for Apps (Preview), Copilot-Vorlage „data app“', ['Chat-Oberfläche bzw. Vorlage mit Playwright', 'gut für Einzelfälle', 'unser Plus: gemeinsame Notation, eine Spec für App und Bericht, fabscan, Ablauf im Git']]
    ];
    cols.forEach((c, i) => {
      const x = MX + i * 4.1;
      s.addShape(pres.shapes.LINE, { x, y: 1.95, w: 3.85, h: 0, line: { color: C.text1, width: 2 } });
      mono(s, c[0], { x, y: 2.07, w: 3.85, h: 0.25, color: C.text1 });
      txt(s, c[1], { x, y: 2.4, w: 3.85, h: 0.65, fontSize: 13.5, bold: true, color: C.text1 });
      txt(s, c[2].map((b, j) => ({ text: b, options: { bullet: true, breakLine: j < c[2].length - 1 } })), { x, y: 3.15, w: 3.85, h: 2.4, fontSize: 12.5, paraSpaceAfter: 6 });
    });
    mono(s, 'Quellen: learn.microsoft.com/fabric/apps/overview · /licensing · /pricing · /connectors · /source-control · /fundamentals/whats-new · power-bi/create-reports/desktop-for-apps/overview', { x: MX, y: 6.35, w: 12.1, h: 0.45, fontSize: 8.5 });
    s.addNotes('Die Microsoft-Werkzeuge sind keine Konkurrenz, sondern Teil des Baukastens. Unser Mehrwert liegt in Standard, Wiederholbarkeit und Prüfung über mehrere Apps hinweg.');
  }

  /* ================= 23 · Kontakt ================= */
  pres.addSection({ title: 'Kontakt' });
  {
    const s = pres.addSlide({ masterName: 'CLOSE', sectionTitle: 'Kontakt' });
    s.addText([{ text: 'Sprechen wir über Ihren ' }, { text: 'ersten', options: { highlight: HEX.yellow } }, { text: ' Fall' }], { isTextBox: true, x: MX, y: 2.3, w: 6.3, h: 1.4, fontSize: 34, bold: true, color: C.text1, margin: 0, valign: 'top' });
    txt(s, 'Vorgespräch von 30 Minuten: Use Case, Tenant-Stand und welcher Weg passt. Danach erhalten Sie die Checkliste für Mise en place und ein Festpreisangebot.', { x: MX, y: 3.85, w: 6.0, h: 1.0, fontSize: 14 });
    s.addImage({ data: await sharp(T('michael-tenner.webp')).resize(400, 400, { fit: 'cover' }).png().toBuffer().then(b => 'image/png;base64,' + b.toString('base64')), x: MX, y: 5.05, w: 0.85, h: 0.85, rounding: true, altText: 'Michael Tenner' });
    txt(s, [{ text: 'Michael Tenner', options: { bold: true, color: C.text1, breakLine: true } }, { text: 'Full Stack Power BI Engineer · platformimpulse GmbH · Köln', options: { fontSize: 11 } }], { x: MX + 1.05, y: 5.15, w: 5.2, h: 0.7, fontSize: 14 });
    mono(s, 'DREI WEGE ZUM EINSTIEG', { x: 7.4, y: 2.35, w: 5, h: 0.25 });
    [['01', 'Zero', 'Enablement, 2 Tage, für Einsteiger'], ['02', 'Value', 'PoC auf Ihrem Modell, 5–10 Tage'], ['03', 'Hero', 'Kompakt, 2–3 Tage, mit Vorkenntnissen']].forEach((r, i) => {
      const y = 2.75 + i * 0.75;
      rule(s, 7.4, y, 5.3);
      mono(s, r[0], { x: 7.4, y: y + 0.14, w: 0.5, h: 0.25 });
      txt(s, r[1], { x: 8.0, y: y + 0.1, w: 1.3, h: 0.35, fontSize: 15, bold: true, color: C.text1 });
      txt(s, r[2], { x: 9.3, y: y + 0.12, w: 3.4, h: 0.35, fontSize: 12.5 });
    });
    mono(s, 'daten-wg.com/kontakt  ·  datenwgknowledgekitchen.com', { x: 7.4, y: 5.15, w: 5.3, h: 0.25, color: C.text1 });
    mono(s, 'Alle gezeigten Daten synthetisch. Fabric Apps ist Preview. ChartKitchen und P&L Statement sind von IBCS® inspiriert, nicht zertifiziert.', { x: MX, y: 6.15, w: 12, h: 0.24, fontSize: 8.5 });
    s.addNotes('Nächster Schritt ist ein kurzes Vorgespräch. Bringen Sie, wenn möglich, den Use Case und jemanden mit, der den Tenant-Stand kennt.');
  }

  const out = path.join(HERE, 'dl', 'Zero-to-Value-' + variant + '.pptx');
  await pres.writeFile({ fileName: out });
  if (process.env.APPLY_THEME) {
    const { applyTheme } = require(process.env.APPLY_THEME);
    await applyTheme(out, THEME);
  }
  console.log('✓', path.relative(ROOT, out));
}

(async () => {
  const arg = process.argv[2] || 'beide';
  for (const v of arg === 'beide' ? ['kurz', 'lang'] : [arg]) await build(v);
})().catch(e => { console.error(e); process.exit(1); });
