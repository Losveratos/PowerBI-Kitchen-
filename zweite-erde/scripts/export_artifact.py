#!/usr/bin/env python3
"""Schreibt das Planeten-Sieb als Artifact-Seite (claude.ai) nach zweite-erde/export/artifact/.

    python3 -I zweite-erde/scripts/export_artifact.py

Grundlage ist zweite-erde-analyse.html mit dem gemeinsamen Code des Siebs (assets/zweite-erde/sieb.js, sieb.css,
sieb-daten.js). Unterschiede zur Seite im Repo: kein eigenes HTML-Gerüst (das setzt die Plattform), Schrift, Code und
Gestaltung eingebettet, die 6.470 Planetenzeilen (Name, eine Ziffer je Merkmal, Entfernung, Radius, Schwerkraft,
Licht) liegen als planeten.json neben der Seite und werden nachgeladen, statt eines Datei-Downloads (dort gesperrt)
kopiert ein Knopf die Liste in die Zwischenablage, Verweise auf andere Seiten der Website entfallen.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).resolve().parent))
from export_standalone import schrift_css  # noqa: E402

QUELLE = ROOT / "zweite-erde-analyse.html"
DATEN = ROOT / "zweite-erde" / "data" / "analyse_data.json"
SIEB = ROOT / "assets" / "zweite-erde"
ZIEL = ROOT / "zweite-erde" / "export" / "artifact"


def ersetze(s, alt, neu, anzahl=1):
    if s.count(alt) != anzahl:
        sys.exit(f"Erwartet {anzahl}×, gefunden {s.count(alt)}×: {alt[:70]!r}")
    return s.replace(alt, neu)


def ersetze_re(s, muster, neu):
    s2, n = re.subn(muster, lambda m: neu, s)
    if n != 1:
        sys.exit(f"Erwartet 1×, gefunden {n}×: {muster[:70]!r}")
    return s2


def main():
    s = QUELLE.read_text(encoding="utf-8")
    daten = json.loads(DATEN.read_text(encoding="utf-8"))
    css = re.search(r"<style>\n(.*?)</style>", s, re.S).group(1)
    koerper = s[s.index("<body>") + len("<body>"):s.index("</body>")]

    # Planetenzeilen wie früher: Name, Codes je Merkmal, Entfernung, Radius, Schwerkraft, Licht
    k = len(daten["merkmale"])
    codes = daten["codes"]
    planeten = [[b[0]] + [int(c) for c in codes[i * k:(i + 1) * k]] + b[1:] for i, b in enumerate(daten["p"])]
    sieb_ohne = {x: daten[x] for x in ("n", "merkmale", "dims", "hinweise", "weg")}

    koerper = ersetze(koerper, '<script src="assets/js/site-chrome.js" data-chrome="mini"></script>\n', "")
    koerper = ersetze(koerper, '    <a class="zur-story" href="zweite-erde-story.html">← zur Story „Zweite Erde gesucht“</a>\n', "")
    koerper = ersetze(koerper, 'stehen in der <a href="zweite-erde-story.html#appendix">Story</a>. Die Tabelle',
                      "stehen in der Story „Zweite Erde gesucht“. Die Tabelle")
    koerper = ersetze(koerper, '  <div id="sieb"></div>',
                      '  <p id="laedt" style="padding:26px 20px;font-family:var(--mono);font-size:13px;color:var(--muted-chart)">Lade 6.470 Planeten …</p>\n'
                      '  <div id="sieb"></div>')
    # Daten: nur die Liste bleibt eingebettet, Planeten kommen aus planeten.json
    a = koerper.index("const BASIS = ") + len("const BASIS = ")
    b = koerper.index(";\n</script>", a)
    koerper = koerper[:a] + json.dumps({"liste": daten["liste"]}, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + koerper[b:]
    koerper = ersetze_re(koerper, r'<script src="assets/zweite-erde/sieb-daten\.js\?v=[0-9a-f]+"></script>\n',
                         "<script>\nwindow.SIEB_DATEN = " + json.dumps(sieb_ohne, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + ";\n</script>\n")
    koerper = ersetze_re(koerper, r'<script src="assets/zweite-erde/sieb\.js\?v=[0-9a-f]+"></script>\n',
                         "<script>\n" + (SIEB / "sieb.js").read_text(encoding="utf-8") + "</script>\n")
    # Start erst nach dem Laden der Planeten; Liste kopieren statt speichern; kein Verweis auf die Story
    start = koerper.index('PlanetenSieb.mount(document.getElementById("sieb")')
    ende = koerper.index("</script>", start)
    koerper = koerper[:start] + '''function start(p){
  const k = SIEB_DATEN.merkmale.length;
  SIEB_DATEN.codes = p.map(z=>z.slice(1, 1 + k).join("")).join("");
  document.getElementById("laedt").hidden = true;
  PlanetenSieb.mount(document.getElementById("sieb"), {daten: SIEB_DATEN, basis: p.map(z=>[z[0], ...z.slice(1 + k)]), liste: BASIS.liste,
    id: "sieb", ueberschrift: 2, ausgabe: "kopieren"});
}
fetch("planeten.json").then(r=>{ if (!r.ok) throw new Error(r.status); return r.json(); }).then(start)
  .catch(()=>{ document.getElementById("laedt").textContent = "Die Planetendaten ließen sich nicht laden. Seite neu laden."; });
''' + koerper[ende:]

    zusatz = '''
/* Artifact: ein Aussehen (dunkel), Seitenrand nach Plattformvorgabe */
:root{color-scheme:dark}
main{padding-left:max(16px, env(safe-area-inset-left, 0px));padding-right:max(16px, env(safe-area-inset-right, 0px))}
.kopf{padding-top:34px}
'''
    seite = ('<title>Das Planeten-Sieb</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n<style>\n'
             + css + zusatz + "</style>\n<style>\n" + (SIEB / "sieb.css").read_text(encoding="utf-8") + "</style>\n<style>\n"
             + schrift_css() + "</style>\n" + koerper.strip() + "\n")
    rest = re.findall(r'(?:src|href)="((?!#|https?://|\$\{)[^"]+)"', seite)
    if rest:
        sys.exit(f"Seite verweist noch auf lokale Dateien: {rest}")
    ZIEL.mkdir(parents=True, exist_ok=True)
    (ZIEL / "planeten-sieb.html").write_text(seite, encoding="utf-8")
    zeilen = ",\n".join(json.dumps(p, ensure_ascii=False, separators=(",", ":")) for p in planeten)
    (ZIEL / "planeten.json").write_text("[\n" + zeilen + "\n]\n", encoding="utf-8")
    for n in ("planeten-sieb.html", "planeten.json"):
        print(f"✓ {ZIEL / n} · {(ZIEL / n).stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
