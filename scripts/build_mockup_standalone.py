#!/usr/bin/env python3
"""Baut aus mockup-kitchen.html + assets/mockup/*.js eine einzelne, weitergebbare HTML-Datei.

Aufruf (im Repo-Root):  python scripts/build_mockup_standalone.py [Zielpfad]
Standardziel: dist/MockupKitchen.html

Die Datei ist eigenständig: sie lädt beim Öffnen nichts nach, weder von dieser Website noch aus
relativen Pfaden neben der Datei. Dafür
- werden alle Skripte unter assets/mockup/ eingebettet,
- die verlinkten Schriften (assets/fonts/<familie>/<familie>.css, nur Familien, die das Tool
  tatsächlich nutzt) samt woff2 als data-URI eingebettet, mit OFL-Lizenztext als Kommentar,
- die Favicons durch ein eingebettetes PNG ersetzt,
- site-chrome.js (Website-Footer) weggelassen; die sichtbaren Links Impressum und Datenschutz
  zeigen absolut auf die Website,
- der Titel mit „(Standalone)“ gekennzeichnet; i18n.js setzt document.title zur Laufzeit neu,
  deshalb hängt ein kleiner Setter das Kennzeichen jedes Mal wieder an (i18n.js bleibt unverändert),
- die Content Security Policy der Seite übernommen, nur script-src erlaubt statt 'self' genau die
  eingebetteten Skripte über ihre sha256-Hashes (kein 'unsafe-inline'), font-src zusätzlich data:.
Bleibt danach ein relativer Verweis übrig, bricht der Bau ab. mockup-app/build.py nimmt die CSP wieder
heraus (im Artefakt gilt die CSP des Rahmens, der eigene Skripte einsetzt).
"""
import base64
import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "mockup-kitchen.html"
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "dist" / "MockupKitchen.html"
SITE = "https://datenwgknowledgekitchen.com/"
MARK = " (Standalone)"
FAVICON = "assets/favicon-32.png"

# Hält das Kennzeichen im Titel, auch wenn i18n.js oder live.js document.title neu setzen.
TITLE_GUARD = (
    "(function () { var M = %r; var d = Object.getOwnPropertyDescriptor(Document.prototype, 'title');"
    " if (!d || !d.get || !d.set) return;"
    " Object.defineProperty(document, 'title', { configurable: true,"
    " get: function () { return d.get.call(document); },"
    " set: function (v) { v = String(v); d.set.call(document, v.indexOf(M) < 0 ? v + M : v); } }); })();"
) % MARK


def b64(path: Path) -> str:
    return base64.b64encode(path.read_bytes()).decode("ascii")


def embed_fonts(html: str) -> tuple[str, list[str]]:
    """Ersetzt <link rel="stylesheet" href="assets/fonts/..css"> durch <style> mit data-URIs."""
    used = []

    def font_css(match: re.Match) -> str:
        rel = match.group(1)
        css_path = ROOT / rel
        css = css_path.read_text(encoding="utf-8")
        families = sorted(set(re.findall(r"font-family:\s*'([^']+)'", css)))
        # Nur Familien einbetten, die das Tool außerhalb der @font-face-Regeln auch anspricht
        if not any(re.search(r"'%s'" % re.escape(f), html.replace(match.group(0), "")) for f in families):
            return "<!-- %s: im Tool nicht genutzt, nicht eingebettet -->" % rel

        def data_uri(m: re.Match) -> str:
            woff = css_path.parent / m.group(1)
            if not woff.exists():
                raise SystemExit(f"Schrift fehlt: {woff}")
            return "url(data:font/woff2;base64,%s)" % b64(woff)

        css, n = re.subn(r"url\(['\"]?([^)'\"]+\.woff2)['\"]?\)", data_uri, css)
        if n == 0:
            raise SystemExit(f"{rel}: keine woff2-Verweise gefunden")
        ofl = (css_path.parent / "OFL.txt").read_text(encoding="utf-8").strip()
        if "*/" in ofl or "</style" in css.lower():
            raise SystemExit(f"{rel}: Lizenztext oder CSS kann nicht eingebettet werden")
        used.append("%s (%d Dateien)" % (", ".join(families), n))
        return ("<style>/* %s · eingebettet aus %s · Lizenz der Schrift:\n\n%s\n*/\n%s</style>"
                % (", ".join(families), rel, ofl, css.strip()))

    html, _ = re.subn(r'<link rel="stylesheet" href="(assets/fonts/[^"]+\.css)">', font_css, html)
    return html, used


def standalone_head(html: str) -> str:
    # Favicons: alle Verweise raus, eines eingebettet zurück
    html, n = re.subn(r'[ \t]*<link rel="(?:icon|apple-touch-icon)"[^>]*>\n?', "", html)
    if n == 0:
        raise SystemExit("Keine Favicon-Verweise gefunden, Vorlage geändert?")
    icon = '<link rel="icon" type="image/png" href="data:image/png;base64,%s">\n' % b64(ROOT / FAVICON)
    html = re.sub(r"(<title>)", icon.replace("\\", "\\\\") + r"\1", html, count=1)
    # Titel kennzeichnen
    html, n = re.subn(r"<title>(.*?)</title>", lambda m: "<title>%s%s</title>" % (m.group(1), MARK), html, count=1)
    if n == 0:
        raise SystemExit("Kein <title> gefunden")
    # Website-Footer (site-chrome.js) entfällt
    html, n = re.subn(r'<script src="assets/js/site-chrome\.js"[^>]*></script>',
                      "<!-- site-chrome.js (Website-Footer) entfällt in der Standalone-Datei -->", html)
    return html


def absolute_links(html: str) -> str:
    """Relative Links in <a href> zeigen auf die Website; jeder andere relative Verweis bricht den Bau ab."""
    rel_rx = r'(?!https?:|#|data:|mailto:|javascript:|assets/mockup/[^"?]+\.js)'

    def to_site(m: re.Match) -> str:
        return m.group(1) + SITE + m.group(2) + '"'

    html = re.sub(r'(<a\b[^>]*?\bhref=")' + rel_rx + r'([^"]+)"', to_site, html)
    left = re.findall(r'\b(?:src|href|srcset|poster)="' + rel_rx + r'([^"]*)"', html)
    left += re.findall(r"url\((?!['\"]?(?:data:|https?:|#))['\"]?([^)'\"]+)", html)
    if left:
        raise SystemExit("Relative Verweise übrig, die Datei wäre nicht eigenständig: %s" % ", ".join(sorted(set(left))))
    return html


CSP_RX = re.compile(r'<meta http-equiv="Content-Security-Policy" content="([^"]*)">')
SCRIPT_RX = re.compile(r"<script\b([^>]*)>(.*?)</script>", re.S | re.I)
DATA_BLOCKS = ("application/ld+json", "application/json")


def script_hashes(html: str) -> list[str]:
    """sha256 je ausführbarem Inline-Skript, so wie der Browser ihn bildet (Text zwischen den Tags, Zeilenenden als LF)."""
    out = []
    for m in SCRIPT_RX.finditer(html):
        attrs, body = m.group(1), m.group(2)
        if re.search(r"\bsrc=", attrs):
            raise SystemExit("Externes Skript in der Standalone-Datei: <script%s>" % attrs)
        typ = re.search(r'\btype="([^"]*)"', attrs)
        if typ and typ.group(1).strip().lower() in DATA_BLOCKS:
            continue   # Datenblock (ld+json), führt der Browser nicht aus, die CSP prüft ihn nicht
        if "<!--" in body and re.search(r"<script", body, re.I):
            # <!-- … <script im Skript bringt den HTML-Parser in einen Sonderzustand: das Skript endete womöglich woanders
            raise SystemExit("Skript mit <!-- und <script im Text, Grenze für den Hash unsicher: %s" % body[:60])
        body = body.replace("\r\n", "\n").replace("\r", "\n")
        out.append("'sha256-%s'" % base64.b64encode(hashlib.sha256(body.encode("utf-8")).digest()).decode("ascii"))
    return out


def csp_with_hashes(html: str) -> tuple[str, int]:
    """Meta-CSP der Seite: script-src = Hashes aller eingebetteten Skripte, font-src mit data: (eingebettete Schriften)."""
    found = CSP_RX.findall(html)
    if len(found) != 1:
        raise SystemExit("Erwartet genau eine Meta-CSP in mockup-kitchen.html, gefunden %d" % len(found))
    dirs = {}
    for part in found[0].split(";"):
        words = part.split()
        if words:
            dirs[words[0].lower()] = words[1:]
    if dirs.get("script-src") != ["'self'"]:
        raise SystemExit("script-src der Seite ist nicht nur 'self' (%s): Vorlage geändert, Bau abgebrochen" % dirs.get("script-src"))
    hashes = script_hashes(html)
    if not hashes:
        raise SystemExit("Keine eingebetteten Skripte gefunden")
    dirs["script-src"] = hashes
    font = dirs.setdefault("font-src", ["'self'"])
    if "data:" not in font:
        font.append("data:")
    policy = "; ".join(" ".join([k] + v) for k, v in dirs.items())
    return CSP_RX.sub(lambda m: '<meta http-equiv="Content-Security-Policy" content="%s">' % policy, html, count=1), len(hashes)


def deneb_library(html: str) -> tuple[str, int]:
    """Vorschau der Deneb-Kacheln: deneb.js lädt Vega und die Vorlagen sonst erst bei Bedarf nach. In der
    eigenständigen Datei geht das nicht, deshalb stehen alle Dateien aus seiner Liste FILES davor."""
    text = (ROOT / "assets/mockup/deneb.js").read_text(encoding="utf-8")
    block = re.search(r"const FILES = \[(.*?)\]", text, re.S)
    files = re.findall(r"'([^']+\.js)'", block.group(1)) if block else []
    if len(files) < 4:
        raise SystemExit("Liste FILES in assets/mockup/deneb.js nicht gefunden, Bau abgebrochen")
    tags = []
    for rel in files:
        js = (ROOT / rel).read_text(encoding="utf-8")
        if "</script" in js.lower():
            raise SystemExit(f"{rel} enthält '</script>' und kann nicht inline eingebettet werden")
        tags.append(f"<script>/* {rel} */\n{js}\n</script>")
    html, n = re.subn(r'(?=<script src="assets/mockup/deneb\.js)', lambda m: "\n".join(tags) + "\n", html, count=1)
    if n != 1:
        raise SystemExit("Skripttag von deneb.js nicht gefunden, Bau abgebrochen")
    return html, len(files)


def main() -> None:
    html = SRC.read_text(encoding="utf-8")
    html, fonts = embed_fonts(html)
    html = standalone_head(html)
    html = absolute_links(html)
    html, lib = deneb_library(html)

    missing = []

    def inline(match: re.Match) -> str:
        rel = match.group(1)
        path = ROOT / rel
        # Optionale Module (z. B. pbir-import.js für den Live-Modus) dürfen fehlen; live.js prüft, ob sie da sind
        if not path.exists():
            missing.append(rel)
            return f"<!-- {rel} fehlt beim Bauen, übersprungen -->"
        js = path.read_text(encoding="utf-8")
        if "</script" in js.lower():
            raise SystemExit(f"{rel} enthält '</script>' und kann nicht inline eingebettet werden")
        return f"<script>/* {rel} */\n{js}\n</script>"

    out, n = re.subn(r'<script src="(assets/mockup/[^"?]+\.js)(?:\?v=[^"]*)?"></script>', inline, html)
    if n == 0:
        raise SystemExit("Keine Script-Tags gefunden, Vorlage geändert?")
    if re.search(r'<script src="', out):
        raise SystemExit("Externes Skript übrig: %s" % re.search(r'<script src="[^"]*"', out).group(0))
    # Standalone: Live-Oberfläche ohne ?live=1 an (live.js liest window.MK_STANDALONE). Fehlt der Anker, bricht der Bau ab:
    # sonst entstünde still eine Datei ohne Live-Oberfläche (Safety-Review 7).
    anchor = "<script>/* assets/mockup/i18n.js */"
    if anchor not in out:
        raise SystemExit("Anker für den Standalone-Schalter fehlt (%s): Vorlage geändert, Bau abgebrochen" % anchor)
    if "/* assets/mockup/live.js */" not in out:
        raise SystemExit("assets/mockup/live.js wurde nicht eingebettet, Bau abgebrochen")
    out = out.replace(anchor, "<script>window.MK_STANDALONE = true; /* Standalone: Live-Oberfläche an */\n"
                      + TITLE_GUARD + " /* Titel behält „(Standalone)“ */</script>\n" + anchor, 1)
    # Zuletzt: danach darf sich an keinem Skript mehr etwas ändern, sonst passt der Hash nicht
    out, hashed = csp_with_hashes(out)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(out, encoding="utf-8")
    print(f"{n - len(missing)} Skripte eingebettet -> {OUT} ({OUT.stat().st_size // 1024} KB)")
    print(f"Deneb-Bibliothek eingebettet: {lib} Dateien")
    print("Schriften eingebettet: " + ("; ".join(fonts) if fonts else "keine"))
    print(f"Content Security Policy: {hashed} Skripte per sha256 erlaubt, sonst keins")
    for rel in missing:
        print(f"Hinweis: {rel} fehlt und wurde übersprungen")


if __name__ == "__main__":
    main()
