#!/usr/bin/env python3
"""Baut Grafiken, HTML und (mit --pdf) PDF des Whitepapers 2026.

Aufruf aus dem Repo-Wurzelordner:
  python3 -I whitepaper-2026/build.py          # SVGs + whitepaper-ki-entwicklung-2026.html
  python3 -I whitepaper-2026/build.py --pdf    # zusätzlich PDF (Playwright/Chromium)
Braucht pandoc. Stil wie das Thesenpapier vom Juli (CSS wird von dort übernommen).
"""
import html, json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WP = ROOT / "whitepaper-2026"
ABB = WP / "abb"
MD = WP / "whitepaper-ki-entwicklung-2026.md"
OUT = ROOT / "whitepaper-ki-entwicklung-2026.html"
PDF = ROOT / "whitepaper-ki-entwicklung-2026.pdf"
DATA = json.loads((WP / "daten" / "git_kennzahlen.json").read_text(encoding="utf-8"))

INK, SOFT, GRID, TEAL, ACC, GREY = "#0F1E2E", "#475569", "#E4E2DA", "#1B9AA8", "#C25A2D", "#9AA3AE"
FONT = "Geist, 'Segoe UI', system-ui, sans-serif"


def svg(w, h, body, title, sub):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" '
            f'font-family="{FONT}" role="img" aria-label="{html.escape(title)}">'
            f'<rect width="{w}" height="{h}" fill="#FFFFFF"/>'
            f'<text x="24" y="32" font-size="16" font-weight="700" fill="{INK}">{html.escape(title)}</text>'
            f'<text x="24" y="52" font-size="12" fill="{SOFT}">{html.escape(sub)}</text>{body}</svg>')


def fig_monate():
    months = DATA["monthly"]
    names = {"05": "Mai", "06": "Jun", "07": "Jul", "08": "Aug", "09": "Sep", "10": "Okt", "11": "Nov", "12": "Dez"}
    keys = sorted(months)
    w, h, x0, x1 = 860, 330, 190, 830
    step = (x1 - x0) / len(keys)
    b = []
    panels = [("commits", "Commits", TEAL, 75, 175, "{:.0f}"), ("est_hours", "Stunden (Zeitstempel)", ACC, 205, 285, "{:.0f} h")]
    for field, label, col, top, base, fmt in panels:
        vmax = max(months[k][field] for k in keys)
        b.append(f'<text x="24" y="{(top+base)/2+4:.0f}" font-size="13" font-weight="700" fill="{col}">{label}</text>'
                 f'<line x1="{x0}" y1="{base}" x2="{x1}" y2="{base}" stroke="{INK}"/>')
        for i, k in enumerate(keys):
            v = months[k][field]; cx = x0 + step * i + step / 2; bh = (base - top - 14) * v / vmax
            b.append(f'<rect x="{cx-step*0.3:.1f}" y="{base-bh:.1f}" width="{step*0.6:.1f}" height="{bh:.1f}" rx="3" fill="{col}"/>'
                     f'<text x="{cx:.1f}" y="{base-bh-5:.1f}" font-size="11.5" text-anchor="middle" fill="{INK}">{fmt.format(v)}</text>')
    for i, k in enumerate(keys):
        b.append(f'<text x="{x0+step*i+step/2:.1f}" y="305" font-size="12" text-anchor="middle" fill="{SOFT}">{names[k[-2:]]}</text>')
    return svg(w, h, "".join(b), "Output schwankt stärker als der Aufwand",
               "Commits (ohne Merges) und geschätzte Stunden pro Monat · PowerBI-Kitchen 2026, Dezember bis 19.12.")


def fig_hebel():
    rows = [("Juli · Einzelfall ChartKitchen (symmetrisch)", 13, 93, GREY),
            ("Produkte seit Juli (6 inkl. dwg cli)", 7, 72, TEAL),
            ("Produkte + Datenstories", 9, 88, "#2F6FAF")]
    w, h, x0, x1 = 860, 260, 330, 820
    scale = lambda v: x0 + (x1 - x0) * v / 100
    b = []
    for t in (0, 10, 25, 50, 75, 100):
        b.append(f'<line x1="{scale(t):.1f}" y1="70" x2="{scale(t):.1f}" y2="230" stroke="{GRID}"/>'
                 f'<text x="{scale(t):.1f}" y="248" font-size="11" text-anchor="middle" fill="{SOFT}">{t}×</text>')
    for i, (label, lo, hi, col) in enumerate(rows):
        y = 100 + i * 50
        b.append(f'<text x="24" y="{y+5}" font-size="13" fill="{INK}">{html.escape(label)}</text>'
                 f'<rect x="{scale(lo):.1f}" y="{y-9}" width="{scale(hi)-scale(lo):.1f}" height="18" rx="9" fill="{col}"/>'
                 f'<text x="{scale(lo)-6:.1f}" y="{y+5}" font-size="12" text-anchor="end" font-weight="700" fill="{INK}">{lo}</text>'
                 f'<text x="{scale(hi)+6:.1f}" y="{y+5}" font-size="12" font-weight="700" fill="{INK}">{hi}</text>')
    b.append(f'<line x1="{scale(1):.1f}" y1="70" x2="{scale(1):.1f}" y2="230" stroke="{ACC}" stroke-dasharray="4 3"/>'
             f'<text x="{scale(1)+4:.1f}" y="80" font-size="11" fill="{ACC}">1× = Break-even</text>')
    return svg(w, h, "".join(b), "Der Kostenhebel bleibt deutlich über 1, wird aber kleiner",
               "Wiederbeschaffungswert ÷ Invest (Kostenhebel, kein ROI) · strengste bis günstigste Rechnung")


def fig_forschung():
    # (Studie, Punkt, KI-unten, KI-oben) in % Geschwindigkeits- bzw. Output-Gewinn; None = kein Intervall veröffentlicht
    rows = [("METR 2025 · erfahrene OSS-Entwickler", -19, -39, -2),
            ("Anthropic 2026 · Tempo (n. s.)", None, None, None),
            ("METR 2026 · neue Teilnehmende", 4, -9, 15),
            ("Dell'Acqua 2026 · innerhalb der Grenze", 25, None, None),
            ("Stanford 2025 · netto nach Nacharbeit", 17.5, 15, 20),
            ("METR 2026 · Rückkehrer", 18, -9, 38),
            ("Faros 2025 · Aufgaben je Entwickler", 21, None, None),
            ("Cui/Demirer 2025 · Feldexperimente", 26, 6, 46),
            ("Peng 2023 · Copilot, neue Aufgabe", 55.8, 21, 89)]
    rows = [r for r in rows if r[1] is not None]
    w, x0, x1 = 860, 330, 820
    h = 90 + len(rows) * 30 + 40
    lo_ax, hi_ax = -50, 100
    sc = lambda v: x0 + (x1 - x0) * (v - lo_ax) / (hi_ax - lo_ax)
    b = []
    for t in range(-50, 101, 25):
        b.append(f'<line x1="{sc(t):.1f}" y1="70" x2="{sc(t):.1f}" y2="{h-40}" stroke="{INK if t == 0 else GRID}"/>'
                 f'<text x="{sc(t):.1f}" y="{h-22}" font-size="11" text-anchor="middle" fill="{SOFT}">{t:+d} %</text>')
    for i, (lab, p, lo, hi) in enumerate(rows):
        y = 90 + i * 30
        col = ACC if p < 0 else TEAL
        b.append(f'<text x="24" y="{y+4}" font-size="12.5" fill="{INK}">{html.escape(lab)}</text>')
        if lo is not None:
            b.append(f'<line x1="{sc(lo):.1f}" y1="{y}" x2="{sc(hi):.1f}" y2="{y}" stroke="{col}" stroke-width="3" stroke-linecap="round" opacity="0.45"/>')
        b.append(f'<circle cx="{sc(p):.1f}" cy="{y}" r="5.5" fill="{col}"/>'
                 f'<text x="{sc(p):.1f}" y="{y-9}" font-size="11" text-anchor="middle" fill="{INK}">{p:+.0f} %</text>')
    return svg(w, h, "".join(b), "Was kontrollierte Studien messen: Prozente, keine Faktoren",
               "Geschwindigkeits- bzw. Output-Gewinn durch KI · Stanford: Spanne 15–20 % · Quellen im Anhang")


TOOLS = [("chartkitchen", "ChartKitchen", TEAL), ("pnl", "P&L Statement", ACC), ("mockupkitchen", "MockupKitchen", "#5B4B8A"),
         ("fabscan", "fabscan", "#4A6B5B"), ("gantt", "dataKitchenGantt", GREY),
         ("dwgcli", "dwg cli", "#B8860B"), ("klima", "Klima-Stories", "#2F6FAF"), ("talkshow", "Talkshow-Story", "#A0527A")]


def fig_tag0_kumuliert():
    tl, loc = DATA["timeline_day0"], DATA["loc_day0"]
    w, x0, x1, dmax = 860, 80, 620, 160
    panels = [("Commits (kumuliert)", 80, 250, {k: [[d, i + 1] for i, (d, _) in enumerate(v)] for k, v in tl.items()}, 100, "{:.0f}"),
              ("Code-Zeilen (netto)", 300, 470, loc, 10000, "{:,.0f}")]
    h = 520
    sx = lambda d: x0 + (x1 - x0) * d / dmax
    b = []
    for title, top, base, series, tick, fmt in panels:
        vmax = max(v[-1][1] for v in series.values() if v) * 1.05
        sy = lambda c, top=top, base=base, vmax=vmax: base - (base - top) * c / vmax
        b.append(f'<text x="{x0}" y="{top-8}" font-size="13" font-weight="700" fill="{INK}">{title}</text>')
        for d in range(0, dmax + 1, 30):
            b.append(f'<line x1="{sx(d):.1f}" y1="{top}" x2="{sx(d):.1f}" y2="{base}" stroke="{GRID}"/>')
        for c in range(0, int(vmax) + 1, tick):
            b.append(f'<text x="{x0-8}" y="{sy(c)+4:.1f}" font-size="11" text-anchor="end" fill="{SOFT}">{fmt.format(c).replace(",", ".")}</text>')
        b.append(f'<line x1="{x0}" y1="{base}" x2="{x1}" y2="{base}" stroke="{INK}"/>')
        ends = []
        for key, name, col in TOOLS:
            v = series.get(key) or []
            if not v:
                continue
            pts = [f"{sx(0):.1f},{sy(0):.1f}"] + [f"{sx(d):.1f},{sy(c):.1f}" for d, c in v]
            b.append(f'<polyline fill="none" stroke="{col}" stroke-width="2.3" stroke-linejoin="round" points="{" ".join(pts)}"/>')
            b.append(f'<circle cx="{sx(v[-1][0]):.1f}" cy="{sy(v[-1][1]):.1f}" r="3.5" fill="{col}"/>')
            ends.append([sy(v[-1][1]) + 4, sx(v[-1][0]), name, col, fmt.format(v[-1][1]).replace(",", ".")])
        ends.sort()
        for i in range(1, len(ends)):  # Beschriftungen nicht übereinander
            ends[i][0] = max(ends[i][0], ends[i - 1][0] + 14)
        for y, x, name, col, val in ends:
            b.append(f'<line x1="{x+5:.1f}" y1="{y-4:.1f}" x2="{x1+14}" y2="{y-4:.1f}" stroke="{col}" stroke-width="0.8" stroke-dasharray="2 2"/>'
                     f'<text x="{x1+18}" y="{y:.1f}" font-size="12" fill="{col}" font-weight="700">{html.escape(name)} · {val}</text>')
    for d in range(0, dmax + 1, 30):
        b.append(f'<text x="{sx(d):.1f}" y="{h-30}" font-size="11" text-anchor="middle" fill="{SOFT}">Tag {d}</text>')
    return svg(w, h, "".join(b), "Jedes Werkzeug ab Tag 0: Commits und Code-Zeilen",
               "Ab dem ersten Commit des jeweiligen Werkzeugs · Code-Zeilen: hinzugefügt minus gelöscht, ohne Tests und Fremdcode · bis 19.12.2026")


def fig_tag0_wartung():
    tl = DATA["timeline_day0"]
    tools = [t for t in TOOLS if t[0] in ("chartkitchen", "pnl", "mockupkitchen", "dwgcli")]
    w, ph, x0, x1 = 860, 120, 270, 830
    h = 80 + len(tools) * (ph + 20)
    weeks = 22
    bw = (x1 - x0) / weeks
    allmax = max(max([sum(1 for d, _ in tl[k] if d // 7 == wk) for wk in range(weeks)]) for k, _, _ in tools)
    b = []
    for i, (key, name, _) in enumerate(tools):
        yb = 80 + i * (ph + 20) + ph
        v = tl[key]
        early = [m for d, m in v if d < 30]; late = [m for d, m in v if d >= 30]
        sub = f"Wartung: {100*sum(early)/max(1,len(early)):.0f} % in den ersten 30 Tagen, {100*sum(late)/max(1,len(late)):.0f} % danach"
        b.append(f'<text x="24" y="{yb-ph+18}" font-size="13" font-weight="700" fill="{INK}">{html.escape(name)}</text>'
                 f'<text x="24" y="{yb-ph+36}" font-size="11" fill="{SOFT}">{sub.split(":")[0]}:</text>'
                 f'<text x="24" y="{yb-ph+51}" font-size="11" fill="{SOFT}">{sub.split(": ")[1]}</text>'
                 f'<line x1="{x0}" y1="{yb}" x2="{x1}" y2="{yb}" stroke="{INK}"/>')
        for wk in range(weeks):
            dev = sum(1 for d, m in v if d // 7 == wk and not m)
            mnt = sum(1 for d, m in v if d // 7 == wk and m)
            x = x0 + wk * bw + bw * 0.15
            hd = (ph - 10) * dev / allmax; hm = (ph - 10) * mnt / allmax
            if dev: b.append(f'<rect x="{x:.1f}" y="{yb-hd:.1f}" width="{bw*0.7:.1f}" height="{hd:.1f}" fill="{TEAL}"/>')
            if mnt: b.append(f'<rect x="{x:.1f}" y="{yb-hd-hm:.1f}" width="{bw*0.7:.1f}" height="{hm:.1f}" fill="{ACC}"/>')
        if i == len(tools) - 1:
            for wk in range(0, weeks, 4):
                b.append(f'<text x="{x0+wk*bw+bw/2:.1f}" y="{yb+16}" font-size="11" text-anchor="middle" fill="{SOFT}">Woche {wk}</text>')
    b.append(f'<rect x="{w-310}" y="62" width="12" height="12" fill="{TEAL}"/><text x="{w-292}" y="72" font-size="12" fill="{INK}">Entwicklung</text>'
             f'<rect x="{w-200}" y="62" width="12" height="12" fill="{ACC}"/><text x="{w-182}" y="72" font-size="12" fill="{INK}">Wartung (Fix, Doku, Pflege)</text>')
    return svg(w, h, "".join(b), "Entwicklung und Wartung ab Tag 0",
               "Commits pro Woche seit dem ersten Commit · Einordnung per Stichwort in der Betreffzeile (Heuristik)")


def write_svgs():
    ABB.mkdir(exist_ok=True)
    for name, fn in (("fig-monate.svg", fig_monate), ("fig-hebel.svg", fig_hebel), ("fig-forschung.svg", fig_forschung),
                     ("fig-tag0-kumuliert.svg", fig_tag0_kumuliert), ("fig-tag0-wartung.svg", fig_tag0_wartung)):
        (ABB / name).write_text(fn(), encoding="utf-8")


def v1_css():
    src = (ROOT / "whitepaper-ki-entwicklung-roi.html").read_text(encoding="utf-8")
    return re.search(r"<style>(.*?)</style>", src, re.S).group(1)


def build_html():
    md = MD.read_text(encoding="utf-8")
    # Titelblock (H1, Untertitel, Meta-Zeile) kommt in den Hero, nicht in den Fließtext
    body_md = md.split("\n---\n", 1)[1]
    frag = subprocess.run(["pandoc", "-f", "markdown-smart+pipe_tables+implicit_figures", "-t", "html5",
                           "--wrap=none"],
                          input=body_md, capture_output=True, text=True, check=True).stdout
    frag = frag.replace('src="abb/', 'src="whitepaper-2026/abb/')
    frag = re.sub(r"<table>", '<div class="tablewrap"><table>', frag)
    frag = frag.replace("</table>", "</table></div>")
    frag = re.sub(r"\[(M|A|S|H)\]", r'<span class="ev ev-\1">\1</span>', frag)
    heads = re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', frag)
    toc = "\n".join(f'<a class="tocrow" href="#{i}">{t}</a>' for i, t in heads)
    s = DATA["ALL"]
    facts = [("1.292 Commits", "in zwei Repos, fast alle mit KI als Autor oder Co-Autor"),
             ("~40 h / Monat", "Steuerungszeit laut Zeitstempeln (Eigenangabe 50–60 h)"),
             ("7–72×", "Kostenhebel der Produkte seit Juli (Juli: 13–93×)"),
             ("83 → 197", "Render-Testfälle ChartKitchen, dazu Audits und Desktop-Abnahmen")]
    facts_html = "\n".join(f'  <div class="fact"><div class="n">{n}</div><div class="l">{l}</div></div>' for n, l in facts)
    assert s["commits"] == 1168 or "--force" in sys.argv, "Fakten-Kacheln an neue Zahlen anpassen"
    page = f"""<!doctype html>
<html lang="de"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ein Jahr KI-gestützte Entwicklung: Was belegbar ist · Daten-WG</title>
<link rel="canonical" href="https://datenwgknowledgekitchen.com/whitepaper-ki-entwicklung-2026.html">
<link rel="alternate" type="text/markdown" title="Markdown" href="whitepaper-2026/whitepaper-ki-entwicklung-2026.md">
<meta name="description" content="Jahresbilanz 2026: Output, Aufwand und Qualität KI-gestützter Entwicklung an fünf Produkten, einer Website und Datenstories, gemessen an der Git-Historie und gegen die Forschung geprüft.">
<meta name="author" content="Michael Tenner · Daten-WG">
<link rel="stylesheet" href="assets/fonts/fraunces/fraunces.css">
<link rel="stylesheet" href="assets/fonts/geist/geist.css">
<link rel="stylesheet" href="assets/fonts/jetbrains-mono/jetbrains-mono.css">
<style>{v1_css()}</style>
</head>
<body>
<script src="assets/js/site-chrome.js" data-chrome="full"></script>
<div class="rule"></div><div class="rule2"></div>
<header class="hero">
  <div class="kicker">Whitepaper · Jahresbilanz 2026</div>
  <h1 class="hero-t">Ein Jahr KI-gestützte Entwicklung: Was belegbar ist</h1>
  <p class="hero-sub">Output, Aufwand und Qualität an fünf Produkten, einer Website und Datenstories, gemessen an der Git-Historie und gegen die Forschung geprüft</p>
  <div class="hero-meta">Michael Tenner · Daten-WG · Dezember 2026 · Entwurf v0.1 · <a href="whitepaper-ki-entwicklung-2026.pdf">Als PDF laden</a> · <a href="ki-entwicklung-zehn-tage.html">Thesenpapier vom Juli</a></div>
</header>
<div class="facts">
{facts_html}
</div>
<nav class="toc"><div class="toc-box">
  <h2>Inhalt</h2>
{toc}
</div></nav>
<main>
{frag}
<hr>
<p><em>Entwurf v0.1 · Zahlen Stand 19.12.2026 · Rohdaten und Skript: <code>whitepaper-2026/daten/</code>. Feedback willkommen:
Michael Tenner · <a href="mailto:michael.tenner84@gmail.com">michael.tenner84@gmail.com</a></em></p>
</main>
<footer><div class="foot-in">
  <span><b>Michael Tenner</b> · Daten-WG · <a href="mailto:michael.tenner84@gmail.com">michael.tenner84@gmail.com</a></span>
  <span><a href="whitepaper-2026/whitepaper-ki-entwicklung-2026.md">📄 Dieses Whitepaper als Markdown</a></span>
  <span>Dezember 2026 · Entwurf v0.1</span>
</div></footer>
</body></html>
"""
    OUT.write_text(page, encoding="utf-8")


def build_pdf():
    js = f"""
const {{ chromium }} = require('playwright');
(async () => {{
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://{OUT}', {{ waitUntil: 'networkidle' }});
  await p.evaluate(() => {{ const r = document.querySelector('.rule');
    while (r && r.previousElementSibling) r.previousElementSibling.remove();
    document.querySelectorAll('body > :not(.rule):not(.rule2):not(header):not(.facts):not(nav.toc):not(main):not(footer)').forEach(e => e.remove()); }});
  await p.pdf({{ path: '{PDF}', format: 'A4', printBackground: true,
    margin: {{ top: '16mm', bottom: '16mm', left: '14mm', right: '14mm' }} }});
  await b.close();
}})();"""
    subprocess.run(["node", "-e", js], check=True, cwd=str(ROOT))


if __name__ == "__main__":
    write_svgs()
    build_html()
    if "--pdf" in sys.argv:
        build_pdf()
    print("ok:", OUT.name, "+ SVGs" + (" + PDF" if "--pdf" in sys.argv else ""))
