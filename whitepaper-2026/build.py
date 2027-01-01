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


HEBEL = json.loads((WP / "daten" / "hebel.json").read_text(encoding="utf-8"))
NAVY, PURPLE, GREEN, GOLD, BLUE, PLUM = "#2F4A6B", "#5B4B8A", "#4A6B5B", "#B8860B", "#2F6FAF", "#A0527A"
MON = {"05": "Mai", "06": "Jun", "07": "Jul", "08": "Aug", "09": "Sep", "10": "Okt", "11": "Nov", "12": "Dez"}


def fig_monate():
    months = DATA["monthly"]
    keys = sorted(months)
    w, h, x0, x1 = 860, 360, 190, 830
    step = (x1 - x0) / len(keys)
    cx = lambda i: x0 + step * i + step / 2
    b = []
    panels = [("commits", "Commits", NAVY, 95, 185, "{:.0f}", None),
              ("est_hours", "Stunden", ACC, 225, 315, "{:.0f} h", (50, 60))]
    for field, label, col, top, base, fmt, band in panels:
        vmax = max(max(months[k][field] for k in keys), band[1] if band else 0)
        sy = lambda v, top=top, base=base, vmax=vmax: base - (base - top - 14) * v / vmax
        b.append(f'<text x="24" y="{(top+base)/2+4:.0f}" font-size="13" font-weight="700" fill="{col}">{label}</text>')
        if band:
            b.append(f'<rect x="{x0+step*2}" y="{sy(band[1]):.1f}" width="{x1-x0-step*2}" height="{sy(band[0])-sy(band[1]):.1f}" fill="{ACC}" opacity="0.12"/>'
                     f'<rect x="24" y="{(top+base)/2+14:.0f}" width="12" height="10" fill="{ACC}" opacity="0.18"/>'
                     f'<text x="40" y="{(top+base)/2+23:.0f}" font-size="11" fill="{ACC}">Eigenangabe</text>'
                     f'<text x="40" y="{(top+base)/2+37:.0f}" font-size="11" fill="{ACC}">50–60 h ab Juli</text>')
        b.append(f'<line x1="{x0}" y1="{base}" x2="{x1}" y2="{base}" stroke="{INK}"/>')
        for i, k in enumerate(keys):
            v = months[k][field]
            b.append(f'<rect x="{cx(i)-step*0.28:.1f}" y="{sy(v):.1f}" width="{step*0.56:.1f}" height="{base-sy(v):.1f}" rx="3" fill="{col}"/>'
                     f'<text x="{cx(i):.1f}" y="{sy(v)-5:.1f}" font-size="11.5" text-anchor="middle" fill="{INK}">{fmt.format(v)}</text>')
    for i, k in enumerate(keys):
        b.append(f'<text x="{cx(i):.1f}" y="335" font-size="12" text-anchor="middle" fill="{SOFT}">{MON[k[-2:]]}</text>')
    for k, lab in (("2026-08", "ab Aug.: Pull Requests"), ("2026-10", "ab Okt.: viel Squash")):
        i = keys.index(k); x = x0 + step * i
        b.append(f'<line x1="{x:.1f}" y1="66" x2="{x:.1f}" y2="318" stroke="{SOFT}" stroke-dasharray="3 3"/>'
                 f'<text x="{x+4:.1f}" y="76" font-size="11" fill="{SOFT}">{lab}</text>')
    return svg(w, h, "".join(b), "Die Stunden schwanken zwischen 32 und 63 im Monat, die Commits springen im November",
               "Website-Repo ohne dwg cli · Commits ohne Merges, Stunden laut Zeitstempeln · Dezember bis 19.12. · gestrichelt: Wechsel der Arbeitsweise")


VALID = [("Mai bis Juli", 66, 20, 0.30, 0.21, 0.42, 0.29, 0.17), ("August, September", 37, 11, 0.30, 0.17, 0.46, 0.32, 0.28),
         ("Oktober bis Dezember", 47, 15, 0.32, 0.20, 0.46, 0.19, 0.28)]  # aus daten/validierung.txt


def fig_typen():
    """Abb. 6: Wartungsanteil je Zeitraum, Handstichprobe mit Intervall gegen Heuristik."""
    w, h, x0, x1 = 860, 300, 250, 800
    sc = lambda v: x0 + (x1 - x0) * v / 0.6
    b = []
    for t in range(0, 61, 10):
        b.append(f'<line x1="{sc(t/100):.1f}" y1="78" x2="{sc(t/100):.1f}" y2="226" stroke="{GRID}"/>'
                 f'<text x="{sc(t/100):.1f}" y="244" font-size="11" text-anchor="middle" fill="{SOFT}">{t} %</text>')
    for i, (lab, n, _, ph, lo, hi, heur_s, heur_all) in enumerate(VALID):
        y = 104 + i * 48
        b.append(f'<text x="24" y="{y+4}" font-size="13" fill="{INK}">{lab}</text>'
                 f'<text x="24" y="{y+20}" font-size="11" fill="{SOFT}">Stichprobe n = {n}</text>'
                 f'<line x1="{sc(lo):.1f}" y1="{y}" x2="{sc(hi):.1f}" y2="{y}" stroke="{NAVY}" stroke-width="3" opacity="0.35" stroke-linecap="round"/>'
                 f'<circle cx="{sc(ph):.1f}" cy="{y}" r="6" fill="{NAVY}"/>'
                 f'<text x="{sc(ph):.1f}" y="{y-11}" font-size="11.5" text-anchor="middle" font-weight="700" fill="{INK}">{100*ph:.0f} %</text>'
                 f'<circle cx="{sc(heur_all):.1f}" cy="{y}" r="5" fill="#FFFFFF" stroke="{ACC}" stroke-width="2"/>')
    ly = h - 26
    b.append(f'<circle cx="30" cy="{ly-4}" r="6" fill="{NAVY}"/><text x="42" y="{ly}" font-size="11.5" fill="{INK}">von Hand eingeordnet (Linie: 95-%-Intervall)</text>'
             f'<circle cx="350" cy="{ly-4}" r="5" fill="#FFFFFF" stroke="{ACC}" stroke-width="2"/><text x="362" y="{ly}" font-size="11.5" fill="{INK}">laut Heuristik, alle Commits des Zeitraums (Trefferquote schwankt)</text>')
    return svg(w, h, "".join(b), "Rund ein Drittel der Commits ist Wartung, im Sommer wie im Herbst",
               "Anteil der Wartungs-Commits (Fehler beheben, prüfen, dokumentieren) je Zeitraum · PowerBI-Kitchen 2026 · daten/validierung.txt")


def fig_hebel():
    """V2: gleiche Methode für alle Zeilen, Kern = symmetrisch mit Abschlag 50 %, Whisker = Extremwerte, Log-Achse."""
    rows = [("Juli · ChartKitchen-Sprint", "juli", GREY), ("Produkte seit 16.07.", "portfolio", NAVY),
            ("Produkte + Datenstories", "portfolio_mit_stories", BLUE)]
    w, h, x0, x1 = 860, 300, 260, 830
    import math
    lo_ax, hi_ax = 1, 200
    sc = lambda v: x0 + (x1 - x0) * (math.log10(v) - math.log10(lo_ax)) / (math.log10(hi_ax) - math.log10(lo_ax))
    b = []
    for t in (1, 2, 5, 10, 20, 50, 100, 200):
        b.append(f'<line x1="{sc(t):.1f}" y1="78" x2="{sc(t):.1f}" y2="232" stroke="{ACC if t == 1 else GRID}"{" stroke-dasharray=\"4 3\"" if t == 1 else ""}/>'
                 f'<text x="{sc(t):.1f}" y="250" font-size="11" text-anchor="middle" fill="{SOFT}">{t}×</text>')
    b.append(f'<text x="{sc(1)+4:.1f}" y="90" font-size="11" fill="{ACC}">Break-even</text>')
    for i, (label, key, col) in enumerate(rows):
        y = 112 + i * 50
        r50, r0 = HEBEL[key]["cocomo_50"], HEBEL[key]["cocomo_0"]
        lo = min(r50["hebel_intern"][0], r50["hebel_extern"][0]); hi = max(r50["hebel_intern"][1], r50["hebel_extern"][1])
        lo0 = min(r0["hebel_intern"][0], r0["hebel_extern"][0]); hi0 = max(r0["hebel_intern"][1], r0["hebel_extern"][1])
        b.append(f'<text x="24" y="{y+5}" font-size="13" fill="{INK}">{html.escape(label)}</text>'
                 f'<line x1="{sc(r50["hebel_streng"]):.1f}" y1="{y}" x2="{sc(r50["hebel_guenstig"]):.1f}" y2="{y}" stroke="{col}" stroke-width="1.5"/>'
                 f'<line x1="{sc(r50["hebel_streng"]):.1f}" y1="{y-6}" x2="{sc(r50["hebel_streng"]):.1f}" y2="{y+6}" stroke="{col}" stroke-width="1.5"/>'
                 f'<line x1="{sc(r50["hebel_guenstig"]):.1f}" y1="{y-6}" x2="{sc(r50["hebel_guenstig"]):.1f}" y2="{y+6}" stroke="{col}" stroke-width="1.5"/>'
                 f'<rect x="{sc(lo0):.1f}" y="{y-8}" width="{sc(hi0)-sc(lo0):.1f}" height="16" rx="3" fill="none" stroke="{col}" stroke-width="1.3" stroke-dasharray="3 2"/>'
                 f'<rect x="{sc(lo):.1f}" y="{y-8}" width="{sc(hi)-sc(lo):.1f}" height="16" rx="3" fill="{col}"/>'
                 f'<text x="{(sc(lo)+sc(hi))/2:.1f}" y="{y-13}" font-size="12" text-anchor="middle" font-weight="700" fill="{INK}">{lo:.0f}–{hi:.0f}</text>'
                 f'<text x="{sc(r50["hebel_streng"])-5:.1f}" y="{y+4}" font-size="10.5" text-anchor="end" fill="{SOFT}">{r50["hebel_streng"]:.0f}</text>'
                 f'<text x="{sc(r50["hebel_guenstig"])+5:.1f}" y="{y+4}" font-size="10.5" fill="{SOFT}">{r50["hebel_guenstig"]:.0f}</text>')
    b.append(f'<rect x="24" y="268" width="22" height="10" rx="2" fill="{NAVY}"/><text x="52" y="277" font-size="11.5" fill="{INK}">Leitwert: Wert und Stunden zum selben Satz, 50 % Abschlag auf KI-Code</text>'
             f'<rect x="500" y="268" width="22" height="10" rx="2" fill="none" stroke="{NAVY}" stroke-dasharray="3 2"/><text x="528" y="277" font-size="11.5" fill="{INK}">ohne Abschlag</text>'
             f'<line x1="640" y1="273" x2="662" y2="273" stroke="{NAVY}" stroke-width="1.5"/><text x="668" y="277" font-size="11.5" fill="{INK}">strengste bis günstigste</text>')
    return svg(w, h + 10, "".join(b), "Gleich gerechnet ist der Hebel seit Juli nicht kleiner geworden",
               "Wiederbeschaffungswert (COCOMO II) ÷ Invest, logarithmische Achse · Kostenhebel, kein ROI · alle Zeilen mit derselben Methode")


def fig_forschung():
    """V3: nach Effekt sortiert, Design kodiert, Metrik je Zeile."""
    # (Studie, Metrik, Punkt, KI-unten, KI-oben, Design) Design: rct, obs, unrel; Prozent bzw. Prozentpunkte
    rows = [("Peng 2023", "Zeit für eine neue Aufgabe", 55.8, 21, 89, "rct"),
            ("Cui/Demirer 2025", "erledigte Aufgaben (Feld)", 26, 6, 46, "rct"),
            ("Faros 2025", "Aufgaben je Entwickler", 21, None, None, "obs"),
            ("METR 2026 · Rückkehrer", "Zeit je Aufgabe", 18, -9, 38, "unrel"),
            ("Stanford 2025", "Produktivität netto", 17.5, 15, 20, "obs"),
            ("Dell'Acqua 2026 · innerhalb", "erledigte Aufgaben", 12.2, None, None, "rct"),
            ("METR 2026 · Neue", "Zeit je Aufgabe", 4, -9, 15, "unrel"),
            ("Anthropic 2026", "Verständnis im Quiz (Pp.)", -17, None, None, "rct"),
            ("METR 2025", "Zeit je Aufgabe", -19, -39, -2, "rct"),
            ("Dell'Acqua 2026 · außerhalb", "richtige Lösungen (Pp.)", -19, None, None, "rct")]
    w, x0, x1 = 860, 380, 830
    h = 100 + len(rows) * 30 + 64
    lo_ax, hi_ax = -50, 100
    sc = lambda v: x0 + (x1 - x0) * (v - lo_ax) / (hi_ax - lo_ax)
    b = []
    for t in range(-50, 101, 25):
        b.append(f'<line x1="{sc(t):.1f}" y1="80" x2="{sc(t):.1f}" y2="{h-62}" stroke="{INK if t == 0 else GRID}"/>'
                 f'<text x="{sc(t):.1f}" y="{h-46}" font-size="11" text-anchor="middle" fill="{SOFT}">{t:+d}</text>')
    for i, (lab, metric, p, lo, hi, d) in enumerate(rows):
        y = 100 + i * 30
        col = GREY if d == "unrel" else (ACC if p < 0 else NAVY)
        fill = "#FFFFFF" if d == "obs" else col
        b.append(f'<text x="24" y="{y+4}" font-size="12.5" fill="{INK}">{html.escape(lab)}</text>'
                 f'<text x="226" y="{y+4}" font-size="11" fill="{SOFT}">{html.escape(metric)}</text>')
        if lo is not None:
            b.append(f'<line x1="{sc(lo):.1f}" y1="{y}" x2="{sc(hi):.1f}" y2="{y}" stroke="{col}" stroke-width="3" stroke-linecap="round" opacity="0.4"/>')
        b.append(f'<circle cx="{sc(p):.1f}" cy="{y}" r="5.5" fill="{fill}" stroke="{col}" stroke-width="2"/>'
                 f'<text x="{sc(p):.1f}" y="{y-9}" font-size="11" text-anchor="middle" fill="{INK}">{p:+.0f}</text>')
    ly = h - 24
    b.append(f'<circle cx="30" cy="{ly-4}" r="5" fill="{NAVY}"/><text x="40" y="{ly}" font-size="11.5" fill="{INK}">randomisiert</text>'
             f'<circle cx="140" cy="{ly-4}" r="5" fill="#FFFFFF" stroke="{NAVY}" stroke-width="2"/><text x="150" y="{ly}" font-size="11.5" fill="{INK}">Beobachtungsdaten</text>'
             f'<circle cx="290" cy="{ly-4}" r="5" fill="{GREY}"/><text x="300" y="{ly}" font-size="11.5" fill="{INK}">laut Autoren unzuverlässig</text>'
             f'<text x="480" y="{ly}" font-size="11.5" fill="{SOFT}">Linie = Konfidenzintervall, wo veröffentlicht</text>')
    return svg(w, h, "".join(b), "Was Studien messen: Prozente, keine Faktoren",
               "Effekt der KI in % (Zeit: Ersparnis positiv) bzw. Prozentpunkten (Pp.) · Metrik je Studie verschieden · Quellen im Anhang")


TOOLS = [("chartkitchen", "ChartKitchen", TEAL), ("pnl", "P&L Statement", ACC), ("mockupkitchen", "MockupKitchen", PURPLE),
         ("fabscan", "fabscan", GREEN), ("dwgcli", "dwg cli", GOLD), ("klima", "Klima-Stories", BLUE)]


def fig_tag0_kumuliert():
    """V4: Talkshow und Gantt ausgelagert (Fußnote), Beschriftungen bleiben im Panel."""
    tl, loc = DATA["timeline_day0"], DATA["loc_day0"]
    w, x0, x1, dmax = 860, 80, 620, 160
    panels = [("Commits (kumuliert)", 80, 250, {k: [[d, i + 1] for i, (d, _) in enumerate(v)] for k, v in tl.items()}, 100, "{:.0f}"),
              ("Code-Zeilen (netto)", 300, 470, loc, 10000, "{:,.0f}")]
    h = 520
    sx = lambda d: x0 + (x1 - x0) * d / dmax
    b = []
    for title, top, base, series, tick, fmt in panels:
        keys = [k for k, _, _ in TOOLS]
        vmax = max(series[k][-1][1] for k in keys if series.get(k)) * 1.05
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
            ends.append([sy(v[-1][1]) + 4, sx(v[-1][0]), name, col, fmt.format(v[-1][1]).replace(",", "."), sy(v[-1][1])])
        ends.sort()
        for i in range(1, len(ends)):
            ends[i][0] = max(ends[i][0], ends[i - 1][0] + 15)
        if ends and ends[-1][0] > base - 2:  # nicht unter die Nullachse: von unten nach oben zurückschieben
            ends[-1][0] = base - 2
            for i in range(len(ends) - 2, -1, -1):
                ends[i][0] = min(ends[i][0], ends[i + 1][0] - 15)
        for y, x, name, col, val, py in ends:
            b.append(f'<polyline fill="none" points="{x+5:.1f},{py:.1f} {x1+8},{py:.1f} {x1+14},{y-4:.1f}" stroke="{col}" stroke-width="0.8" stroke-dasharray="2 2"/>'
                     f'<text x="{x1+18}" y="{y:.1f}" font-size="12" fill="{col}" font-weight="700">{html.escape(name)} · {val}</text>')
    for d in range(0, dmax + 1, 30):
        b.append(f'<text x="{sx(d):.1f}" y="{h-30}" font-size="11" text-anchor="middle" fill="{SOFT}">Tag {d}</text>')
    b.append(f'<text x="{x0}" y="{h-10}" font-size="11" fill="{SOFT}">Nicht gezeigt: dataKitchenGantt (16 Commits) und Talkshow-Story (3 Squash-Commits), Werte in Anhang A.</text>')
    return svg(w, h, "".join(b), "Jedes Werkzeug ab Tag 0: Commits und Code-Zeilen",
               "Ab dem ersten Commit des jeweiligen Werkzeugs · Code-Zeilen: hinzugefügt minus gelöscht, ohne Tests und Fremdcode · bis 19.12.2026")


STATUS2 = {"chartkitchen": "steigt", "pnl": "steigt", "mockupkitchen": "fällt, evtl. Messartefakt",
           "dwgcli": "n links zu klein", "klima": "n rechts zu klein"}


def fig_tag0_wartung():
    """V1: Wartungsanteil in %, Tag 0–29 gegen ab Tag 30, gemeinsame Skala, alle Richtungen sichtbar."""
    ms = DATA["maint_split_day30"]
    tools = [t for t in TOOLS if t[0] in ("chartkitchen", "pnl", "mockupkitchen", "dwgcli", "klima")]
    w, h = 860, 400
    xa, xb, top, base = 270, 500, 90, 340
    sy = lambda p: base - (base - top) * p / 60
    b = []
    for p in range(0, 61, 10):
        # Achsenbeschriftung nur oben und unten, damit sie nicht unter Punkten und Etiketten verschwindet
        b.append(f'<line x1="{xa}" y1="{sy(p):.1f}" x2="{xb}" y2="{sy(p):.1f}" stroke="{GRID}"/>')
        if p in (0, 60):
            b.append(f'<text x="{(xa+xb)/2:.0f}" y="{sy(p)-4:.1f}" font-size="10" fill="{SOFT}" text-anchor="middle">{p} %</text>')
    for x, lab in ((xa, "Tag 0 bis 29"), (xb, "ab Tag 30")):
        b.append(f'<line x1="{x}" y1="{top-6}" x2="{x}" y2="{base}" stroke="{INK}"/>'
                 f'<text x="{x}" y="{base+20}" font-size="12.5" font-weight="700" text-anchor="middle" fill="{INK}">{lab}</text>')
    left, right = [], []
    for key, name, col in tools:
        a, c = ms[key]["tag0_29"], ms[key]["ab_tag30"]
        pa, pc = 100 * a["w_share"], 100 * c["w_share"]
        b.append(f'<line x1="{xa}" y1="{sy(pa):.1f}" x2="{xb}" y2="{sy(pc):.1f}" stroke="{col}" stroke-width="2.5"/>'
                 f'<circle cx="{xa}" cy="{sy(pa):.1f}" r="5" fill="{col}"/><circle cx="{xb}" cy="{sy(pc):.1f}" r="5" fill="{col}"/>')
        left.append([sy(pa) + 4, f"{name} {pa:.0f} % (n = {a['n']})", col])
        right.append([sy(pc) + 4, f"{pc:.0f} % (n = {c['n']}) · {STATUS2[key]}", col])
    for arr, x, anchor in ((left, xa - 12, "end"), (right, xb + 12, "start")):
        arr.sort()
        for i in range(1, len(arr)):
            arr[i][0] = max(arr[i][0], arr[i - 1][0] + 14)
        for y, t, col in arr:
            b.append(f'<text x="{x}" y="{y:.1f}" font-size="11.5" text-anchor="{anchor}" fill="{col}" font-weight="700">{html.escape(t)}</text>')
    b.append(f'<text x="24" y="{h-14}" font-size="11" fill="{SOFT}">Heuristik über die Betreffzeile, an 150 Commits geprüft: Präzision 0,88, Trefferquote 0,76; ab Oktober erkennt sie Wartung seltener.</text>')
    return svg(w, h, "".join(b), "Wartungsanteil steigt bei den zwei ältesten Produkten, sonst kein klares Bild",
               "Anteil der Wartungs-Commits in den ersten 30 Tagen und danach, je Werkzeug ab dem ersten Commit")


def write_svgs():
    ABB.mkdir(exist_ok=True)
    for name, fn in (("fig-monate.svg", fig_monate), ("fig-hebel.svg", fig_hebel), ("fig-forschung.svg", fig_forschung),
                     ("fig-tag0-kumuliert.svg", fig_tag0_kumuliert), ("fig-tag0-wartung.svg", fig_tag0_wartung),
                     ("fig-typen.svg", fig_typen)):
        (ABB / name).write_text(fn(), encoding="utf-8")


def v1_css():
    src = (ROOT / "whitepaper-ki-entwicklung-roi.html").read_text(encoding="utf-8")
    css = re.search(r"<style>(.*?)</style>", src, re.S).group(1)
    # Kitchen-Layout: durchgehend serifenlos, Überschriften in Geist statt Fraunces
    return css.replace("font-family:'Fraunces',serif", "font-family:'Geist',system-ui,sans-serif;letter-spacing:-0.01em")


def build_html():
    md = MD.read_text(encoding="utf-8")
    # Titelblock (H1, Untertitel, Meta-Zeile) kommt in den Hero, nicht in den Fließtext
    body_md = md.split("\n---\n", 1)[1]
    frag = subprocess.run(["pandoc", "-f", "markdown-smart+pipe_tables+implicit_figures", "-t", "html5",
                           "--wrap=none"],
                          input=body_md, capture_output=True, text=True, check=True).stdout
    frag = frag.replace('src="abb/', 'src="whitepaper-2026/abb/')
    frag = re.sub(r"<table( [^>]*)?>", r'<div class="tablewrap"><table\1>', frag)
    frag = frag.replace("</table>", "</table></div>")
    frag = re.sub(r"\[(M|A|S|H)\]", r'<span class="ev ev-\1">\1</span>', frag)
    heads = re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', frag)
    toc = "\n".join(f'<a class="tocrow" href="#{i}">{t}</a>' for i, t in heads)
    s = DATA["ALL"]
    p = HEBEL["portfolio"]["cocomo_50"]; j = HEBEL["juli"]["cocomo_50"]
    lev = lambda r: f'{min(r["hebel_intern"][0], r["hebel_extern"][0]):.0f}–{max(r["hebel_intern"][1], r["hebel_extern"][1]):.0f}'
    ai = s["ai_author_or_coauthor"] / s["commits"]
    facts = [(f'{s["commits"] + DATA["dwgcli"]["commits"]:,}'.replace(",", ".") + " Commits", f"in zwei Repos, {100*ai:.0f} % mit KI-Agent als Autor oder Co-Autor"),
             ("~48 h / Monat", "seit Juli laut Zeitstempeln (Eigenangabe 50–60 h)"),
             (lev(p) + "×", f"Kostenhebel seit Juli, gleich gerechnet (Juli: {lev(j)}×)"),
             ("83 → 199", "Render-Testfälle ChartKitchen, dazu Audits und Desktop-Abnahmen")]
    facts_html = "\n".join(f'  <div class="fact"><div class="n">{n}</div><div class="l">{l}</div></div>' for n, l in facts)
    assert s["commits"] == 1168 or "--force" in sys.argv, "Fakten-Kacheln an neue Zahlen anpassen"
    page = f"""<!doctype html>
<html lang="de"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ein Jahr KI-gestützte Entwicklung: Was belegbar ist · Daten-WG</title>
<link rel="canonical" href="https://datenwgknowledgekitchen.com/whitepaper-ki-entwicklung-2026.html">
<link rel="alternate" type="text/markdown" title="Markdown" href="whitepaper-2026/whitepaper-ki-entwicklung-2026.md">
<meta name="description" content="Jahresbilanz 2026: Output, Aufwand und Qualität KI-gestützter Entwicklung an sechs Produkten, einer Website und Datenstories, gemessen an der Git-Historie und gegen die Forschung geprüft.">
<meta name="author" content="Michael Tenner · Daten-WG">
<link rel="stylesheet" href="assets/fonts/geist/geist.css">
<link rel="stylesheet" href="assets/fonts/jetbrains-mono/jetbrains-mono.css">
<style>{v1_css()}
  li {{ overflow-wrap:anywhere; }}
.fact .n {{ font-size:23px; letter-spacing:-0.02em; white-space:nowrap; }}
@media print {{
  h2 {{ break-before:auto; margin-top:30px; }}
  h2#management-summary, h2#anhang-a-kennzahlen-je-fall {{ break-before:page; }}
  h2, h3 {{ break-after:avoid; }}
  figure, tr, .fact {{ break-inside:avoid; }}
  nav.toc {{ display:none; }}
  .hero {{ padding:8px 0 10px; }}
  h1.hero-t {{ font-size:30px; margin-bottom:8px; }}
  .hero-sub {{ font-size:14px; }}
  .hero-meta {{ margin-top:8px; font-size:10.5px; }}
  .facts {{ grid-template-columns:repeat(4,1fr); gap:8px; padding:0 0 10px; }}
  .fact {{ padding:8px 10px; }}
  .fact .n {{ font-size:18px; }}
  .fact .l {{ font-size:10px; }}
  main {{ padding-top:0; }}
  h2#auf-einer-seite {{ margin-top:6px; }}
  body {{ font-size:10pt; }}
  table {{ font-size:9.5pt; }}
  th, td {{ padding:4px 8px !important; line-height:1.35; }}
  figure {{ margin:12px 0; }}
  p, li {{ line-height:1.5; }}
}}
</style>
</head>
<body>
<script src="assets/js/site-chrome.js" data-chrome="full"></script>
<div class="rule"></div><div class="rule2"></div>
<header class="hero">
  <div class="kicker">Whitepaper · Jahresbilanz 2026</div>
  <h1 class="hero-t">Ein Jahr KI-gestützte Entwicklung: Was belegbar ist</h1>
  <p class="hero-sub">Output, Aufwand und Qualität an sechs Produkten, einer Website und Datenstories, gemessen an der Git-Historie und gegen die Forschung geprüft</p>
  <div class="hero-meta">Michael Tenner · Daten-WG · Dezember 2026 · Version 1.0 · <a href="whitepaper-ki-entwicklung-2026.pdf">Als PDF laden</a> · <a href="ki-entwicklung-zehn-tage.html">Thesenpapier vom Juli</a></div>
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
<p><em>Version 1.0 · Zahlen Stand 19.12.2026 · Rohdaten und Skript: <code>whitepaper-2026/daten/</code>. Feedback willkommen:
Michael Tenner · <a href="mailto:michael.tenner84@gmail.com">michael.tenner84@gmail.com</a></em></p>
</main>
<footer><div class="foot-in">
  <span><b>Michael Tenner</b> · Daten-WG · <a href="mailto:michael.tenner84@gmail.com">michael.tenner84@gmail.com</a></span>
  <span><a href="whitepaper-2026/whitepaper-ki-entwicklung-2026.md">📄 Dieses Whitepaper als Markdown</a></span>
  <span>Dezember 2026 · Version 1.0</span>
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
