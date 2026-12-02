#!/usr/bin/env python3
"""Schreibt Story und Planeten-Sieb als eigenständige HTML-Dateien zum Weitergeben.

    python3 -I zweite-erde/scripts/export_standalone.py [zielordner]

Die Seiten im Repo laden Schrift und Kitchen-Navigation aus `assets/`. Außerhalb des Repos fehlen diese Dateien.
Hier wird die Schrift eingebettet, die Navigation entfernt und der Link zur Startseite auf die Website gesetzt.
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


def schrift_css():
    css = (SCHRIFT / "jetbrains-mono.css").read_text(encoding="utf-8")
    def ein(m):
        daten = base64.b64encode((SCHRIFT / m.group(1)).read_bytes()).decode("ascii")
        return f"url(data:font/woff2;base64,{daten})"
    return re.sub(r"url\(([^)]+\.woff2)\)", ein, css)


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
