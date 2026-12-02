#!/usr/bin/env python3
"""Schreibt das Planeten-Sieb als Artifact-Seite (claude.ai) nach zweite-erde/export/artifact/.

    python3 -I zweite-erde/scripts/export_artifact.py

Unterschiede zur Seite im Repo: kein eigenes HTML-Gerüst (das setzt die Plattform), Schrift eingebettet, die 6.470
Planetenzeilen liegen als planeten.json neben der Seite und werden nachgeladen, statt eines Datei-Downloads (dort
gesperrt) kopiert ein Knopf die Liste in die Zwischenablage, Verweise auf andere Seiten der Website entfallen.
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
ZIEL = ROOT / "zweite-erde" / "export" / "artifact"


def ersetze(s, alt, neu, anzahl=1):
    if s.count(alt) != anzahl:
        sys.exit(f"Erwartet {anzahl}×, gefunden {s.count(alt)}×: {alt[:70]!r}")
    return s.replace(alt, neu)


def main():
    s = QUELLE.read_text(encoding="utf-8")
    daten = json.loads(DATEN.read_text(encoding="utf-8"))
    css = re.search(r"<style>\n(.*?)</style>", s, re.S).group(1)
    koerper = s[s.index("<body>") + len("<body>"):s.index("</body>")]
    blob_start = koerper.index("const DATA = ") + len("const DATA = ")
    blob_ende = koerper.index(";\n</script>", blob_start)
    planeten = daten.pop("p")
    koerper = koerper[:blob_start] + json.dumps(daten, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + koerper[blob_ende:]

    koerper = ersetze(koerper, '<script src="assets/js/site-chrome.js" data-chrome="mini"></script>\n', "")
    koerper = ersetze(koerper, '    <a class="zur-story" href="zweite-erde-story.html">← zur Story „Zweite Erde gesucht“</a>\n', "")
    koerper = ersetze(koerper, 'stehen in der <a href="zweite-erde-story.html#appendix">Story</a>. Die Tabelle',
                      "stehen in der Story „Zweite Erde gesucht“. Die Tabelle")
    # Bühne zeigt einen Hinweis, bis die Planeten geladen sind
    koerper = ersetze(koerper, '    <canvas id="cv" role="img" aria-label=""></canvas>',
                      '    <p id="laedt" style="padding:26px 20px;font-family:var(--mono);font-size:13px;color:var(--muted-chart)">Lade 6.470 Planeten …</p>\n'
                      '    <canvas id="cv" role="img" aria-label=""></canvas>')
    # Hauptskript erst nach dem Laden der Planeten starten
    kopf = "<script>\n/* ================================================================\n   Planeten-Sieb"
    koerper = ersetze(koerper, kopf, "<script>\nfunction start(){\n/* ================================================================\n   Planeten-Sieb")
    koerper = ersetze(koerper, "stufe(0);\n</script>", '''document.getElementById("laedt").hidden = true;
stufe(0);
}
fetch("planeten.json").then(r=>{ if (!r.ok) throw new Error(r.status); return r.json(); }).then(p=>{ DATA.p = p; start(); })
  .catch(()=>{ document.getElementById("laedt").textContent = "Die Planetendaten ließen sich nicht laden. Seite neu laden."; });
</script>''')
    # Kopieren statt Download
    koerper = ersetze(koerper, '<button class="knopf" id="csv" type="button">Liste als CSV speichern</button>',
                      '<span><button class="knopf" id="csv" type="button">Liste kopieren</button> <span id="kopiert" role="status" style="font-family:var(--mono);font-size:12px;color:var(--amber-soft)"></span></span>')
    koerper = ersetze(koerper, '    <div id="liste-inhalt"></div>',
                      '    <textarea id="kopie" hidden readonly aria-label="Liste als Text zum Kopieren" style="width:100%;height:160px;margin-bottom:12px;background:var(--surface);color:var(--ink);border:1px solid var(--ring);font-family:var(--mono);font-size:12px;padding:10px"></textarea>\n'
                      '    <div id="liste-inhalt"></div>')
    koerper = ersetze(koerper, 'L.length ? DATA.hinweise.filter((_,j)=>L[12] & (1<<j)).map(h=>HINWEIS_TEXT[h]).join(", ") : ""].map(de).join(";"); });',
                      'L.length ? DATA.hinweise.filter((_,j)=>L[12] & (1<<j)).map(h=>HINWEIS_TEXT[h]).join(", ") : ""].map(de).join("\\t"); });')
    a = koerper.index('  const blob = new Blob(["\\ufeff"')
    ende = "setTimeout(()=>URL.revokeObjectURL(a.href), 1000);\n"
    b = koerper.index(ende, a) + len(ende)
    koerper = koerper[:a] + '''  const text = kopf.join("\\t") + "\\n" + zeilen.join("\\n"), feld = document.getElementById("kopie"), meld = document.getElementById("kopiert");
  const ersatz = ()=>{ feld.hidden = false; feld.value = text; feld.focus(); feld.select(); meld.textContent = "Text markiert: mit Strg+C kopieren."; };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(()=>{ feld.hidden = true; meld.textContent = `${listeAktuell.length} Zeilen kopiert. In Excel einfügen.`; }, ersatz);
  else ersatz();
''' + koerper[b:]

    zusatz = '''
/* Artifact: ein Aussehen (dunkel), Seitenrand nach Plattformvorgabe */
:root{color-scheme:dark}
main{padding-left:max(16px, env(safe-area-inset-left, 0px));padding-right:max(16px, env(safe-area-inset-right, 0px))}
.kopf{padding-top:34px}
'''
    seite = ('<title>Das Planeten-Sieb</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n<style>\n'
             + css + zusatz + "</style>\n<style>\n" + schrift_css() + "</style>\n" + koerper.strip() + "\n")
    rest = re.findall(r'(?:src|href)="((?!#|https?://)[^"]+)"', seite)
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
