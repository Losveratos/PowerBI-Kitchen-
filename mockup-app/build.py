#!/usr/bin/env python3
"""Baut MockupKitchen als Claude-App (Prototyp): Standalone-Build + Claude-Panel.

Aufruf (im Repo-Root): python3 mockup-app/build.py [Zielordner]   (Standard: dist/mockup-app)
Schritte: scripts/build_mockup_standalone.py ausführen, dann
- window.MK um settle (Raster nachziehen) ergänzen,
- die Meta-CSP des Standalone-Baus (sha256-Hashes) herausnehmen: im Artefakt gilt die CSP des Rahmens, und der Rahmen
  setzt eigene Skripte in die Seite, deren Hashes niemand vorher kennt (eine Meta-CSP würde sie sperren),
- Kennzeichen „(Standalone)" aus dem Titel nehmen (der Titel wird der App-Name),
- claude:search-Meta und Artifact-Manifest (Desktop-Rechte) in den Kopf,
- claude-app.js vor </body>, mit Baudatum statt __MK_APP_BUILD__ (das Panel zeigt Version und Baudatum;
  MK_APP_BUILD=JJJJ-MM-TT setzt es fest, z. B. für reproduzierbare Builds).
"""
import datetime
import os
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
repo = HERE.parent
out = Path(sys.argv[1]) if len(sys.argv) > 1 else repo / "dist" / "mockup-app"
out.mkdir(parents=True, exist_ok=True)
base = out / "standalone.html"
subprocess.run([sys.executable, str(repo / "scripts" / "build_mockup_standalone.py"), str(base)], check=True)
html = base.read_text(encoding="utf-8")


def once(old, new):
    global html
    n = html.count(old)
    if n != 1:
        sys.exit(f"Erwartet genau 1 Treffer, gefunden {n}: {old[:60]!r}")
    html = html.replace(old, new)


once("ingestTmdlFiles, setPages, setKind,", "ingestTmdlFiles, setPages, setKind, settle: p => settlePage(p, window.MK_GRIDCHECK.TOL),")
html, n_csp = re.subn(r'<meta http-equiv="Content-Security-Policy" content="[^"]*">',
                      "<!-- Meta-CSP entfällt in der Claude-App: es gilt die CSP des Artefakt-Rahmens -->", html)
if n_csp != 1:
    sys.exit(f"Erwartet genau eine Meta-CSP im Standalone-Bau, gefunden {n_csp}")
once("var M = ' (Standalone)';", "var M = '';")
once(" (Standalone)</title>", "</title>")
meta = (
    '\n<meta name="claude:search" content="MockupKitchen ist ein Werkzeug, in dem man Power-BI-Berichtsseiten und Fabric Apps '
    'als Mockup skizziert: Kacheln teilen, Visual-Arten wählen, Felder eines Semantikmodells binden. Claude baut im Seitenpanel mit, '
    'prüft den Export und liefert eine Spec für den Deploy mit dwg. Ähnlich einem Wireframe-Editor für Dashboards.">'
    '\n<script type="application/json" id="claude-artifacts-manifest">{"permissions": ["full-access"]}</script>'
)
i = html.index("</title>") + len("</title>")
html = html[:i] + meta + html[i:]
build_date = os.environ.get("MK_APP_BUILD") or datetime.date.today().isoformat()
addon = (HERE / "claude-app.js").read_text(encoding="utf-8").replace("</script", "<\\/script")
if addon.count("__MK_APP_BUILD__") != 2:
    sys.exit("claude-app.js: Platzhalter __MK_APP_BUILD__ nicht wie erwartet (2 Treffer)")
addon = addon.replace("__MK_APP_BUILD__", build_date)
j = html.rindex("</body>")
html = html[:j] + "<script>\n" + addon + "\n</script>\n" + html[j:]
(out / "index.html").write_text(html, encoding="utf-8")
base.unlink()
print(f"-> {out / 'index.html'} ({len(html.encode('utf-8')) // 1024} KB)")
