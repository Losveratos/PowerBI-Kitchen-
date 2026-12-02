#!/usr/bin/env python3
"""Baut die interaktive Analyse „Planeten-Sieb“.

    python3 -I zweite-erde/scripts/build_analyse.py

Liest   data/analyse/planeten_analyse.csv
Schreibt data/analyse_data.json, ../assets/zweite-erde/sieb-daten.js und ../zweite-erde-analyse.html

Der Code des Siebs liegt in ../assets/zweite-erde/sieb.js und sieb.css und wird von dieser Seite und vom Kapitel
„Selbst sieben“ der Story (build_story.py) gleich benutzt. sieb-daten.js enthält, was nur das Sieb braucht: die
Merkmale mit Kategorien und Farben, je Planet eine Ziffer je Merkmal und den geführten Weg. Namen und Messwerte
(Entfernung, Radius, Schwerkraft, Licht) und die Zusatzwerte der Liste bringt die jeweilige Seite selbst mit, damit
die Story nichts doppelt lädt. Diese Seite trägt sie eingebettet (`BASIS`), die Story nimmt sie aus ihren eigenen Daten.

Jeder Planet ist ein Punkt. Die Seite kann die Punkte nach einem Merkmal in Fächer sortieren, nach einem zweiten
einfärben und per Klick eingrenzen, bis eine Liste übrig bleibt. Alle Einteilungen (welcher Planet in welches Fach
gehört) entstehen hier, nicht im Browser; die Seite zeichnet nur.
"""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
sys.path.insert(0, str(Path(__file__).resolve().parent))
VORLAGE = ROOT / "analyse_template.html"
AUSGABE = ROOT.parent / "zweite-erde-analyse.html"
AUSGABE_EN = ROOT.parent / "zweite-erde-analyse_en.html"
ASSETS = ROOT.parent / "assets" / "zweite-erde"
SIEB_DATEN = ASSETS / "sieb-daten.js"
SIEB_EN = ASSETS / "sieb.en.js"                  # englischer Code des Siebs, erzeugt aus sieb.js (zweite-erde/i18n/sieb.en.txt)
SIEB_LABELS_EN = ASSETS / "sieb-labels.en.js"    # englische Beschriftungen zu sieb-daten.js (zweite-erde/i18n/sieb-daten.en.txt)
I18N = ROOT / "i18n"
MARKE = "/*__BASIS__*/null"
MARKE_V = "__SIEB_V__"

SIEB = ["zu_heiss", "kein_fester_boden", "zu_kalt", "stern", "schwerkraft", "luftlos"]
HINWEISE = ["umstritten", "einstrahlung_widerspruch", "exzentrizitaet_unbekannt", "nur_mindestmasse",
            "standardfehler_genutzt", "dichte_unplausibel", "grenzfall_kandidat", "qualitaet_nicht_belastbar"]
GRAU, AMBER, AMBER_HELL, ROT, BLAU, BLAU_HELL, TUERKIS, VIOLETT = (
    "#6f6d68", "#c2831a", "#f0b54a", "#e66767", "#3987e5", "#86b6ef", "#56b6a6", "#9b8fd6")


def stufen(x, grenzen):
    """Klasse je Wert: Index des ersten Grenzwerts, der überschritten wird; NaN bekommt die letzte Klasse."""
    c = np.full(len(x), len(grenzen) + 1)
    v = x.to_numpy(float)
    for i in range(len(grenzen), -1, -1):
        oben = grenzen[i] if i < len(grenzen) else np.inf
        c = np.where(v <= oben, i, c)
    return np.where(np.isfinite(v), c, len(grenzen) + 1).astype(int)


def zahl(v, n=3):
    return None if not np.isfinite(v) else float(f"{v:.{n}g}")


def hinweis_bits(s):
    t = s.split(";") if isinstance(s, str) else []
    return sum(1 << j for j, h in enumerate(HINWEISE) if h in t)


def liste_zeile(r):
    """Zusatzwerte eines Planeten im Rennen, in der Reihenfolge, die sieb.js liest (L[0] bis L[15])."""
    return [round(100 * r["chance"]), round(100 * r["chance_streng"]), round(100 * r["chance_grosszuegig"]),
            zahl(r["erwartungswert"]), zahl(r["erwartungswert_min"]), zahl(r["erwartungswert_max"]),
            int(r["rang"]), int(r["rang_bester"]), int(r["rang_schlechtester"]),
            zahl(r["schwerkraft_g_p05"], 2), zahl(r["schwerkraft_g_p95"], 2), 1 if r["schwerkraft_gemessen"] else 0,
            hinweis_bits(r["datenhinweise"]), zahl(r["entfernung_lj_min"], 4), zahl(r["entfernung_lj_max"], 4),
            zahl(r["erwartungswert_ohne_atmosphaere"])]


def basis_zeile(r):
    """Name und Messwerte je Planet, wie sieb.js sie liest: Name, Lichtjahre, Radius, Schwerkraft, Licht."""
    return [r["planet"], zahl(r["entfernung_lj"]), zahl(r["radius_re_median"]), zahl(r["schwerkraft_g_median"]),
            zahl(r["einstrahlung_mittel_median"])]


def lade_analyse():
    return pd.read_csv(DATA / "analyse" / "planeten_analyse.csv", low_memory=False)


def sieb_version(sprache="de"):
    """Kurzer Fingerabdruck von Code und Daten des Siebs; hängt als ?v= an den Verweisen und erneuert den Browser-Cache."""
    h = hashlib.sha256()
    dateien = ("sieb.js", "sieb.css", "sieb-daten.js") if sprache == "de" else \
        ("sieb.en.js", "sieb.css", "sieb-daten.js", "sieb-labels.en.js")
    for n in dateien:
        h.update((ASSETS / n).read_bytes())
    return h.hexdigest()[:10]


def sieb_englisch(sieb):
    """Englische Fassung des Siebs: Code (sieb.en.js aus sieb.js) und Beschriftungen (sieb-labels.en.js, wird nach
    sieb-daten.js geladen und ersetzt dort nur Namen, Kategorien, Hilfetexte und die Texte des Wegs).
    Gibt die Befunde zurück; die Daten selbst (Ziffern je Planet, Anzahlen, Filter des Wegs) bleiben geteilt."""
    import i18n
    probleme = []
    wb_code, wb_daten = i18n.lade(I18N / "sieb.en.txt"), i18n.lade(I18N / "sieb-daten.en.txt")
    code = (ASSETS / "sieb.js").read_text(encoding="utf-8")
    code_en = i18n.uebersetze(code, "js", wb_code, "sieb.js", probleme)
    probleme += i18n.deutsch_rest(code_en, "js", [wb_code], "sieb.en.js")
    t = lambda de, ort: i18n.wert(wb_daten, de, ort, probleme)
    labels = {"dims": {k: {"name": t(d["name"], f"{k}.name"), "kat": [t(x, f"{k}.kat") for x in d["kat"]],
                           "hilfe": t(d["hilfe"], f"{k}.hilfe")} for k, d in sieb["dims"].items()},
              "weg": [{"titel": t(w["titel"], "weg.titel"), "text": t(w["text"], "weg.text")} for w in sieb["weg"]]}
    SIEB_EN.write_text("/* Planet Sieve · English code, generated by zweite-erde/scripts/build_analyse.py from sieb.js and "
                       "zweite-erde/i18n/sieb.en.txt. Do not edit by hand. */\n" + code_en, encoding="utf-8")
    SIEB_LABELS_EN.write_text(
        "/* Planet Sieve · English labels for sieb-daten.js, generated by zweite-erde/scripts/build_analyse.py from "
        "zweite-erde/i18n/sieb-daten.en.txt. Load after sieb-daten.js. Do not edit by hand. */\n"
        "window.SIEB_TEXT = " + json.dumps(labels, ensure_ascii=False, separators=(",", ":")) + ";\n"
        "(function(D,T){Object.keys(T.dims).forEach(function(k){Object.assign(D.dims[k],T.dims[k]);});"
        "T.weg.forEach(function(w,i){Object.assign(D.weg[i],w);});})(window.SIEB_DATEN,window.SIEB_TEXT);\n",
        encoding="utf-8")
    return probleme, [wb_code, wb_daten]


def main():
    a = lade_analyse()
    N = len(a)
    im_rennen = a["klasse"].isin(["kandidat", "eher_nicht"]).to_numpy()
    dims = {}

    def dim(key, name, kategorien, farben, codes, hilfe=""):
        codes = np.asarray(codes, int)
        if codes.min() < 0 or codes.max() >= len(kategorien):
            sys.exit(f"Merkmal {key}: Code außerhalb der Kategorien")
        dims[key] = {"name": name, "kat": kategorien, "farben": farben, "hilfe": hilfe, "_codes": codes}

    # ---------- Urteil
    kl = ["sicher_ausgeschlossen", "nicht_bewertbar", "eher_nicht", "kandidat"]
    dim("urteil", "Urteil", ["sicher ausgeschlossen", "nicht bewertbar", "eher nicht", "Kandidat"],
        ["#8c4a4a", GRAU, AMBER, AMBER_HELL], a["klasse"].map(kl.index),
        "sicher: in mindestens 95 % der Ziehungen eine harte Grenze verletzt · Kandidat: Chance ab 50 %")

    # ---------- Ausschlussgrund: erste sicher verletzte Grenze in fester Reihenfolge
    def grund(r):
        if r["klasse"] == "nicht_bewertbar":
            return 7
        if r["klasse"] != "sicher_ausgeschlossen":
            return 8
        g = r["sichere_gruende"].split(";") if isinstance(r["sichere_gruende"], str) else []
        return next((i for i, k in enumerate(SIEB) if k in g), 6)
    dim("ausschluss", "Ausschlussgrund",
        ["zu heiß", "kein fester Boden", "zu kalt", "Stern ungeeignet", "Schwerkraft über 4 g", "luftlos",
         "mehrere Grenzen zusammen", "nicht bewertbar", "nicht ausgeschlossen"],
        [ROT, TUERKIS, BLAU, VIOLETT, "#d98ad0", "#b9b7ae", "#8f8d86", GRAU, AMBER_HELL], a.apply(grund, axis=1),
        "jeder Planet zählt bei der ersten Grenze in der Reihenfolge zu heiß, kein fester Boden, zu kalt, Stern, Schwerkraft, luftlos")

    # ---------- Entfernung
    dim("entfernung", "Entfernung",
        ["bis 20 Lichtjahre", "20 bis 50", "50 bis 100", "100 bis 500", "über 500", "unbekannt"],
        ["#fde725", "#7ad151", "#22a884", "#2a8fa8", "#6a70c8", GRAU], stufen(a["entfernung_lj"], [20, 50, 100, 500]),
        "Entfernung des Systems von der Sonne in Lichtjahren")

    # ---------- Stern
    st = ["M", "K", "G", "F", "A/B", "unbekannt"]
    dim("stern", "Sternklasse", ["roter Zwerg (M)", "oranger Zwerg (K)", "sonnenähnlich (G)", "heller (F)", "sehr heiß (A/B)", "unbekannt"],
        ["#e8704a", "#f0a04a", "#f5d76e", "#f3f0e0", "#9cc4f2", GRAU], a["sternklasse"].fillna("unbekannt").map(st.index),
        "grobe Klasse aus der Temperatur des Sterns")

    # ---------- Datenlage
    dl = ["radius_und_masse_gemessen", "nur_radius_gemessen", "nur_masse_bekannt", "weder_radius_noch_masse"]
    dim("datenlage", "Datenlage", ["Radius und Masse gemessen", "nur Radius gemessen", "nur Masse bekannt", "weder Radius noch Masse"],
        [AMBER_HELL, BLAU_HELL, TUERKIS, GRAU], a["datenlage"].map(dl.index),
        "nur wenn beides gemessen ist, ist die Schwerkraft ein Messwert")

    # ---------- Entdeckung
    me = {"Transit": 0, "Radial Velocity": 1, "Microlensing": 2, "Imaging": 3}
    dim("methode", "Entdeckung", ["Transit", "Radialgeschwindigkeit", "Mikrolinse", "Direktaufnahme", "andere"],
        [BLAU, AMBER_HELL, VIOLETT, TUERKIS, GRAU], a["entdeckung_methode"].map(lambda m: me.get(m, 4)),
        "das Verfahren bestimmt, was man über den Planeten weiß")

    # ---------- Größe, Schwerkraft, Licht
    dim("groesse", "Größe", ["bis 1,6 Erdradien", "1,6 bis 3", "3 bis 8", "über 8", "unbekannt"],
        [AMBER_HELL, AMBER, TUERKIS, "#3f8f83", GRAU], stufen(a["radius_re_median"], [1.6, 3, 8]),
        "Radius (Median der Ziehungen): bis 1,6 wahrscheinlich Gestein, bis 3 Grauzone, darüber Gas- oder Eishülle")
    dim("schwerkraft", "Schwerkraft", ["unter 0,8 g", "0,8 bis 1,2 g", "1,2 bis 2 g", "2 bis 4 g", "über 4 g", "unbekannt"],
        [BLAU_HELL, AMBER_HELL, AMBER, "#d9825a", ROT, GRAU], stufen(a["schwerkraft_g_median"], [0.8, 1.2, 2, 4]),
        "Schwerkraft an der Oberfläche (Median der Ziehungen); meist geschätzt, nicht gemessen")
    licht = stufen(a["einstrahlung_mittel_median"], [0.25, 2, 10, 100])
    dim("licht", "Sternenlicht", ["unter 0,25× Erde", "0,25 bis 2× (wie Erde)", "2 bis 10×", "10 bis 100×", "über 100×", "unbekannt"],
        [BLAU, AMBER_HELL, "#e0a05a", "#e07a5a", ROT, GRAU], licht,
        "über die Bahn gemittelte Einstrahlung im Vergleich zur Erde")

    # ---------- Chance, Szenarien, Güte, Stufe (nur für Planeten im Rennen sinnvoll)
    ch = np.where(a["klasse"] == "sicher_ausgeschlossen", 0, np.where(a["klasse"] == "nicht_bewertbar", 1,
                  2 + stufen(a["chance"], [0.05, 0.25, 0.5, 0.75])))
    ch = np.where(im_rennen, np.minimum(ch, 6), ch)
    dim("chance", "Chance", ["sicher ausgeschlossen", "nicht bewertbar", "unter 5 %", "5 bis 25 %", "25 bis 50 %", "50 bis 75 %", "ab 75 %"],
        ["#8c4a4a", GRAU, "#7a6a55", "#9a7a45", AMBER, "#e0a035", "#fff3c4"], ch,
        "Anteil der Ziehungen ohne harte Grenze und mit Gestein; keine Wahrscheinlichkeit für Bewohnbarkeit")
    sz = np.where(im_rennen, 3 - a["kandidat_in_szenarien"].fillna(0), 4)
    dim("szenarien", "Gesteinsannahmen", ["Kandidat in allen drei", "in zwei", "nur in der großzügigen", "in keiner", "nicht im Rennen"],
        ["#fff3c4", AMBER_HELL, AMBER, "#7a6a55", GRAU], sz,
        "ab welcher Größe ein Planet kein Gestein mehr ist, rechnen wir streng, mittel und großzügig")
    em = a["erwartungswert_min"]
    gu = np.where(~im_rennen, 3, np.where(em >= 50, 0, np.where(em >= 25, 1, 2)))
    dim("guete", "Mindestgüte", ["ab 50 im schlechtesten Fall", "25 bis 50", "unter 25", "nicht im Rennen"],
        ["#fff3c4", AMBER_HELL, AMBER, GRAU], gu,
        "kleinster Erwartungswert über sechs Rechnungen (drei Gesteinsannahmen, mit und ohne Atmosphärennote)")
    sf = {"A_kern": 0, "B_erweitert": 1, "C_beobachten": 2}
    dim("stufe", "Shortlist-Stufe", ["A · Kern", "B · erweitert", "C · beobachten", "keine Stufe"],
        ["#fff3c4", AMBER_HELL, BLAU_HELL, GRAU], a["shortlist_stufe"].map(lambda s: sf.get(s, 3)),
        "A: Kandidat in allen drei Gesteinsannahmen und ohne Datenwarnung · B: Kandidat in der mittleren Annahme · C: nur in der großzügigen")

    schluessel = list(dims)
    for k in schluessel:
        c = dims[k].pop("_codes")
        dims[k]["anzahl"] = np.bincount(c, minlength=len(dims[k]["kat"])).tolist()
        dims[k]["_c"] = c

    # ---------- je Planet eine Ziffer je Merkmal, Planeten aneinandergereiht
    for k in schluessel:
        if len(dims[k]["kat"]) > 10:
            sys.exit(f"Merkmal {k}: mehr als zehn Kategorien passen nicht in eine Ziffer")
    codes = "".join("".join(str(int(dims[k]["_c"][i])) for k in schluessel) for i in range(N))
    code_spalten = {k: np.asarray(dims[k]["_c"]) for k in schluessel}
    for k in schluessel:
        dims[k].pop("_c")
    basis = [basis_zeile(r) for _, r in a.iterrows()]
    liste = {str(i): liste_zeile(a.iloc[i]) for i in np.flatnonzero(im_rennen)}

    # ---------- Der geführte Weg: jede Stufe setzt Fächer, Farbe und Filter
    def code(key, *namen):
        return [dims[key]["kat"].index(n) for n in namen]
    weg = [
        {"titel": "Alle Planeten", "faecher": "alle", "farbe": "neutral", "filter": [],
         "text": "Jeder Punkt ist ein bestätigter Planet aus dem NASA Exoplanet Archive. Noch ist nichts sortiert."},
        {"titel": "Harte Ausschlüsse einfärben", "faecher": "alle", "farbe": "ausschluss", "filter": [],
         "text": "Jetzt trägt jeder Punkt die Farbe der ersten Grenze, die er sicher verletzt. Gelb bleibt, was keine verletzt."},
        {"titel": "Nach Ausschlussgrund sortieren", "faecher": "ausschluss", "farbe": "ausschluss", "filter": [],
         "text": "Dieselben Punkte, in Fächer sortiert. Die Fläche eines Stapels entspricht der Zahl der Planeten."},
        {"titel": "Ausgeschlossene heraus", "faecher": "urteil", "farbe": "urteil",
         "filter": [["urteil", code("urteil", "nicht bewertbar", "eher nicht", "Kandidat")]],
         "text": "Wer sicher eine harte Grenze verletzt, fällt weg. Übrig bleiben Planeten ohne sicheren Ausschluss."},
        {"titel": "Nur bewertbare", "faecher": "chance", "farbe": "urteil",
         "filter": [["urteil", code("urteil", "eher nicht", "Kandidat")]],
         "text": "Ohne Einstrahlung, Sterntemperatur oder Größe ist kein Urteil möglich. Der Rest, sortiert nach Chance."},
        {"titel": "Kandidaten", "faecher": "szenarien", "farbe": "stufe",
         "filter": [["urteil", code("urteil", "Kandidat")]],
         "text": "Chance ab 50 %. Die Fächer zeigen, ob ein Planet auch bei strengerer Annahme über Gestein Kandidat bleibt."},
        {"titel": "Belastbar: Stufe A", "faecher": "entfernung", "farbe": "entfernung",
         "filter": [["stufe", code("stufe", "A · Kern")]],
         "text": "Kandidat in allen drei Gesteinsannahmen, nicht umstritten, keine widersprüchlichen Katalogwerte. Sortiert nach Entfernung."},
        {"titel": "Mindestgüte", "faecher": "entfernung", "farbe": "entfernung",
         "filter": [["stufe", code("stufe", "A · Kern")], ["guete", code("guete", "ab 50 im schlechtesten Fall")]],
         "text": "Dazu ein Erwartungswert von mindestens 50, auch in der ungünstigsten der sechs Rechnungen. Das ist der Vorschlag für die Shortlist."},
    ]
    # Zahl der Planeten je Stufe gleich mitrechnen (zur Kontrolle und für die Beschriftung)
    for s in weg:
        m = np.ones(N, bool)
        for key, keep in s["filter"]:
            m &= np.isin(code_spalten[key], keep)
        s["n"] = int(m.sum())
    if weg[-1]["n"] == 0 or weg[-1]["n"] > 60:
        sys.exit(f"Letzte Stufe des Wegs ergibt {weg[-1]['n']} Planeten; erwartet wird eine kurze Liste")

    sieb = {"n": N, "merkmale": schluessel, "dims": dims, "codes": codes, "hinweise": HINWEISE, "weg": weg}
    seite_daten = {"p": basis, "liste": liste}
    (DATA / "analyse_data.json").write_text(json.dumps({**sieb, **seite_daten}, ensure_ascii=False, separators=(",", ":")),
                                           encoding="utf-8")
    ASSETS.mkdir(parents=True, exist_ok=True)
    SIEB_DATEN.write_text("/* Planeten-Sieb · Daten, erzeugt von zweite-erde/scripts/build_analyse.py aus "
                          "data/analyse/planeten_analyse.csv. Nicht von Hand ändern. */\n"
                          "window.SIEB_DATEN = " + json.dumps(sieb, ensure_ascii=False, separators=(",", ":")) + ";\n",
                          encoding="utf-8")

    tpl = VORLAGE.read_text(encoding="utf-8")
    if tpl.count(MARKE) != 1:
        sys.exit(f"Marke {MARKE!r} nicht genau einmal in der Vorlage")
    blob = json.dumps(seite_daten, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    seite = (tpl.replace(MARKE, blob).replace(MARKE_V, sieb_version())
             .replace("{{n_gesamt}}", f"{N:,}".replace(",", ".")).replace("{{n_liste}}", str(weg[-1]["n"])))
    AUSGABE.write_text(seite, encoding="utf-8")
    print(f"✓ {AUSGABE.name} · {AUSGABE.stat().st_size / 1024:.0f} KB · {N} Planeten · {len(dims)} Merkmale")

    # ---------- Englische Fassung: dieselbe Vorlage und derselbe Code, nur die Texte aus zweite-erde/i18n/
    import i18n
    probleme, woerterbuecher = sieb_englisch(sieb)
    wb = i18n.lade(I18N / "analyse.en.txt")
    tpl_en = i18n.uebersetze(tpl, "html", wb, VORLAGE.name, probleme)
    seite_en = (tpl_en.replace(MARKE_V, sieb_version("en"))
                .replace("{{n_gesamt}}", f"{N:,}").replace("{{n_liste}}", str(weg[-1]["n"])))
    probleme += i18n.deutsch_rest(seite_en, "html", [wb], AUSGABE_EN.name)              # ohne Datenblock (Namen)
    seite_en = seite_en.replace(MARKE, blob)
    i18n.melde(probleme, [wb] + woerterbuecher)
    AUSGABE_EN.write_text(seite_en, encoding="utf-8")
    print(f"✓ {AUSGABE_EN.name} · {AUSGABE_EN.stat().st_size / 1024:.0f} KB · "
          f"{SIEB_EN.name} {SIEB_EN.stat().st_size / 1024:.0f} KB · {SIEB_LABELS_EN.name} {SIEB_LABELS_EN.stat().st_size / 1024:.0f} KB")
    print(f"✓ {SIEB_DATEN.relative_to(ROOT.parent)} · {SIEB_DATEN.stat().st_size / 1024:.0f} KB")
    print("Weg:", " → ".join(f"{s['n']}" for s in weg))
    for k in schluessel:
        print(f"  {dims[k]['name']}: " + ", ".join(f"{n} {c}" for c, n in zip(dims[k]["kat"], dims[k]["anzahl"]) if n))


if __name__ == "__main__":
    main()
