#!/usr/bin/env python3
"""Schreibt das Planeten-Sieb als Artifact-Seite (claude.ai) nach zweite-erde/export/artifact/.

    python3 -I zweite-erde/scripts/export_artifact.py [--sprache de|en]

Grundlage ist zweite-erde-analyse.html mit dem gemeinsamen Code des Siebs (assets/zweite-erde/sieb.js, sieb.css,
sieb-daten.js). Unterschiede zur Seite im Repo: kein eigenes HTML-Gerüst (das setzt die Plattform), Schrift, Code und
Gestaltung eingebettet, die 6.470 Planetenzeilen (Name, eine Ziffer je Merkmal, Entfernung, Radius, Schwerkraft,
Licht) liegen als planeten.json neben der Seite und werden nachgeladen, statt eines Datei-Downloads (dort gesperrt)
kopiert ein Knopf die Liste in die Zwischenablage, Verweise auf andere Seiten der Website entfallen.
`--sprache en` schreibt die englische Fassung aus zweite-erde-analyse_en.html (Code sieb.en.js, Beschriftungen aus
sieb-labels.en.js) nach zweite-erde/export/artifact-en/ (planet-sieve.html, planets.json).
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).resolve().parent))
from export_standalone import schrift_css  # noqa: E402

DATEN = ROOT / "zweite-erde" / "data" / "analyse_data.json"
SIEB = ROOT / "assets" / "zweite-erde"
EXPORT = ROOT / "zweite-erde" / "export"
# Je Sprache: Quellseite, Zielordner, Dateinamen, Code des Siebs, Texte, die nur das Artifact hat
SPRACHEN = {
    "de": dict(quelle="zweite-erde-analyse.html", ziel="artifact", seite="planeten-sieb.html", json="planeten.json",
               code="sieb.js", labels=None, titel="Das Planeten-Sieb",
               zur_story='    <a class="zur-story" href="zweite-erde-story.html">← zur Story „Zweite Erde gesucht“</a>\n',
               verweis=('stehen in der <a href="zweite-erde-story.html#appendix">Story</a>. Die Tabelle',
                        "stehen in der Story „Zweite Erde gesucht“. Die Tabelle"),
               laedt="Lade 6.470 Planeten …", fehler="Die Planetendaten ließen sich nicht laden. Seite neu laden."),
    "en": dict(quelle="zweite-erde-analyse_en.html", ziel="artifact-en", seite="planet-sieve.html", json="planets.json",
               code="sieb.en.js", labels="sieb-labels.en.js", titel="The Planet Sieve",
               zur_story='    <a class="zur-story" href="zweite-erde-story_en.html">← to the story “Searching for a Second Earth”</a>\n',
               verweis=('are in the <a href="zweite-erde-story_en.html#appendix">story</a>. The table',
                        "are in the story “Searching for a Second Earth”. The table"),
               laedt="Loading 6,470 planets …", fehler="The planet data could not be loaded. Reload the page."),
}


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
    sprache = sys.argv[sys.argv.index("--sprache") + 1] if "--sprache" in sys.argv[:-1] else "de"
    if sprache not in SPRACHEN:
        sys.exit("--sprache: de oder en")
    c = SPRACHEN[sprache]
    ziel = EXPORT / c["ziel"]
    s = (ROOT / c["quelle"]).read_text(encoding="utf-8")
    daten = json.loads(DATEN.read_text(encoding="utf-8"))
    css = re.search(r"<style>\n(.*?)</style>", s, re.S).group(1)
    koerper = s[s.index("<body>") + len("<body>"):s.index("</body>")]

    # Planetenzeilen wie früher: Name, Codes je Merkmal, Entfernung, Radius, Schwerkraft, Licht
    k = len(daten["merkmale"])
    codes = daten["codes"]
    planeten = [[b[0]] + [int(c) for c in codes[i * k:(i + 1) * k]] + b[1:] for i, b in enumerate(daten["p"])]
    sieb_ohne = {x: daten[x] for x in ("n", "merkmale", "dims", "hinweise", "weg")}
    if c["labels"]:
        # Beschriftungen wie sieb-labels.en.js im Browser: nur Namen, Kategorien, Hilfetexte und Texte des Wegs
        js = (SIEB / c["labels"]).read_text(encoding="utf-8")
        a = js.index("window.SIEB_TEXT = ") + len("window.SIEB_TEXT = ")
        text = json.loads(js[a:js.index(";\n", a)])
        for k, d in text["dims"].items():
            sieb_ohne["dims"][k].update(d)
        for i, w in enumerate(text["weg"]):
            sieb_ohne["weg"][i].update(w)

    koerper = ersetze(koerper, '<script src="assets/js/site-chrome.js" data-chrome="mini"></script>\n', "")
    koerper = ersetze(koerper, c["zur_story"], "")
    koerper = ersetze_re(koerper, r'    <a class="lang-switch"[^>]*>[A-Z]{2}</a>\n', "")
    koerper = ersetze(koerper, *c["verweis"])
    koerper = ersetze(koerper, '  <div id="sieb"></div>',
                      '  <p id="laedt" style="padding:26px 20px;font-family:var(--mono);font-size:13px;color:var(--muted-chart)">'
                      + c["laedt"] + '</p>\n  <div id="sieb"></div>')
    # Daten: nur die Liste bleibt eingebettet, Planeten kommen aus planeten.json
    a = koerper.index("const BASIS = ") + len("const BASIS = ")
    b = koerper.index(";\n</script>", a)
    koerper = koerper[:a] + json.dumps({"liste": daten["liste"]}, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + koerper[b:]
    koerper = ersetze_re(koerper, r'<script src="assets/zweite-erde/sieb-daten\.js\?v=[0-9a-f]+"></script>\n',
                         "<script>\nwindow.SIEB_DATEN = " + json.dumps(sieb_ohne, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + ";\n</script>\n")
    if c["labels"]:
        koerper = ersetze_re(koerper, r'<script src="assets/zweite-erde/' + re.escape(c["labels"]) + r'\?v=[0-9a-f]+"></script>\n', "")
    koerper = ersetze_re(koerper, r'<script src="assets/zweite-erde/' + re.escape(c["code"]) + r'\?v=[0-9a-f]+"></script>\n',
                         "<script>\n" + (SIEB / c["code"]).read_text(encoding="utf-8") + "</script>\n")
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
fetch("''' + c["json"] + '''").then(r=>{ if (!r.ok) throw new Error(r.status); return r.json(); }).then(start)
  .catch(()=>{ document.getElementById("laedt").textContent = "''' + c["fehler"] + '''"; });
''' + koerper[ende:]

    zusatz = '''
/* Artifact: ein Aussehen (dunkel), Seitenrand nach Plattformvorgabe */
:root{color-scheme:dark}
main{padding-left:max(16px, env(safe-area-inset-left, 0px));padding-right:max(16px, env(safe-area-inset-right, 0px))}
.kopf{padding-top:34px}
'''
    seite = (f'<title>{c["titel"]}</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n<style>\n'
             + css + zusatz + "</style>\n<style>\n" + (SIEB / "sieb.css").read_text(encoding="utf-8") + "</style>\n<style>\n"
             + schrift_css() + "</style>\n" + koerper.strip() + "\n")
    rest = re.findall(r'(?:src|href)="((?!#|https?://|\$\{)[^"]+)"', seite)
    if rest:
        sys.exit(f"Seite verweist noch auf lokale Dateien: {rest}")
    ziel.mkdir(parents=True, exist_ok=True)
    (ziel / c["seite"]).write_text(seite, encoding="utf-8")
    zeilen = ",\n".join(json.dumps(p, ensure_ascii=False, separators=(",", ":")) for p in planeten)
    (ziel / c["json"]).write_text("[\n" + zeilen + "\n]\n", encoding="utf-8")
    for n in (c["seite"], c["json"]):
        print(f"✓ {ziel / n} · {(ziel / n).stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
