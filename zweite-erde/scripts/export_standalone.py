#!/usr/bin/env python3
"""Schreibt Story und Planeten-Sieb als eigenständige HTML-Dateien zum Weitergeben.

    python3 -I zweite-erde/scripts/export_standalone.py [zielordner]

Die Seiten im Repo laden Schrift und Kitchen-Navigation aus `assets/`. Außerhalb des Repos fehlen diese Dateien.
Hier werden die Schrift sowie Code, Gestaltung und Daten des Planeten-Siebs (assets/zweite-erde/) eingebettet, die
Navigation entfernt und der Link zur Startseite auf die Website gesetzt. In der Story lädt das Sieb dann nicht nach,
es steht schon in der Datei.
Beide Dateien verweisen aufeinander und gehören deshalb in denselben Ordner. Ohne Angabe: zweite-erde/export/
(nicht versioniert).
"""
import base64
import re
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SCHRIFT = ROOT / "assets" / "fonts" / "jetbrains-mono"
SEITEN = ["zweite-erde-story.html", "zweite-erde-analyse.html"]
LINK = '<link rel="stylesheet" href="assets/fonts/jetbrains-mono/jetbrains-mono.css">'
CHROME = '<script src="assets/js/site-chrome.js" data-chrome="mini"></script>\n'
WEBSITE = "https://datenwgknowledgekitchen.com/"
SIEB = ROOT / "assets" / "zweite-erde"
SIEB_SKRIPTE = ["sieb-daten.js", "sieb.js"]


def schrift_css():
    css = (SCHRIFT / "jetbrains-mono.css").read_text(encoding="utf-8")
    def ein(m):
        daten = base64.b64encode((SCHRIFT / m.group(1)).read_bytes()).decode("ascii")
        return f"url(data:font/woff2;base64,{daten})"
    return re.sub(r"url\(([^)]+\.woff2)\)", ein, css)


def skript(name):
    return "<script>\n" + (SIEB / name).read_text(encoding="utf-8").replace("</script", "<\\/script") + "</script>\n"


def sieb_einbetten(name, s):
    """Gestaltung, Code und Daten des Siebs einbetten: in der Analyse statt der <script src>, in der Story vor dem Hauptskript."""
    css = re.compile(r'<link rel="stylesheet" href="assets/zweite-erde/sieb\.css\?v=[0-9a-f]+">')
    if len(css.findall(s)) != 1:
        sys.exit(f"{name}: Verweis auf sieb.css nicht genau einmal gefunden")
    s = css.sub(lambda m: "<style>\n" + (SIEB / "sieb.css").read_text(encoding="utf-8") + "</style>", s)
    for n in SIEB_SKRIPTE:
        tag = re.compile(r'<script src="assets/zweite-erde/' + re.escape(n) + r'\?v=[0-9a-f]+"></script>\n')
        if tag.search(s):
            s = tag.sub(lambda m: skript(n), s, count=1)
    laden = re.compile(r' data-laden="[^"]*"')
    if laden.search(s):
        s = laden.sub(' data-laden=""', s, count=1)
        marke = "<script>\nconst DATA = "
        if s.count(marke) != 1:
            sys.exit(f"{name}: Hauptskript nicht gefunden")
        s = s.replace(marke, "".join(skript(n) for n in SIEB_SKRIPTE) + marke)
    if "window.SIEB_DATEN = " not in s:
        sys.exit(f"{name}: Daten des Siebs nicht eingebettet")
    return s


def main():
    ziel = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "zweite-erde" / "export"
    ziel.mkdir(parents=True, exist_ok=True)
    css = schrift_css()
    for name in SEITEN:
        s = (ROOT / name).read_text(encoding="utf-8")
        for marke in (LINK, CHROME):
            if s.count(marke) != 1:
                sys.exit(f"{name}: {marke!r} nicht genau einmal gefunden")
        s = s.replace(LINK, f"<style>\n{css}</style>").replace(CHROME, "")
        s = sieb_einbetten(name, s)
        s = s.replace('href="index.html"', f'href="{WEBSITE}"')
        rest = re.findall(r'(?:src|href)="(assets/[^"]+)"', s)
        if rest:
            sys.exit(f"{name}: verweist noch auf {rest}")
        (ziel / name).write_text(s, encoding="utf-8")
        print(f"✓ {ziel / name} · {(ziel / name).stat().st_size / 1024:.0f} KB")
    with zipfile.ZipFile(ziel / "zweite-erde.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for name in SEITEN:
            z.write(ziel / name, name)
    print(f"✓ {ziel / 'zweite-erde.zip'} · {(ziel / 'zweite-erde.zip').stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
