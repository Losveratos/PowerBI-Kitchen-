#!/usr/bin/env python3
"""Baut die Datenstory „Zweite Erde“.

    python3 -I zweite-erde/scripts/build_story.py

Liest   data/bewertung.csv, data/ergebnis.json, data/planeten.csv, data/kriterien_quellen.json, data/annahmen.json
Schreibt data/story_data.json (alles, was die Seite zeichnet) und ../zweite-erde-story.html

Regel: Keine Kennzahl steht als Ziffer im Text der Vorlage. Zahlen sind Platzhalter `{{name}}` und kommen aus
`zahlen` in story_data.json; ein Platzhalter ohne Wert bricht den Lauf ab. Ausnahmen sind feste Grenzwerte aus
der Literatur (4 g, 3 Erdradien, 95 %) und Jahreszahlen.
"""
import html
import json
import re
import sys
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
sys.path.insert(0, str(Path(__file__).resolve().parent))
import model  # noqa: E402

VORLAGE = ROOT / "story_template.html"
AUSGABE = ROOT.parent / "zweite-erde-story.html"
MARKE_DATEN = "/*__DATA__*/null"
MARKE_QUELLEN = "<!--__QUELLEN__-->"

KLASSEN = ["sicher_ausgeschlossen", "eher_nicht", "kandidat", "nicht_bewertbar"]
SIEB = ["zu_heiss", "kein_fester_boden", "zu_kalt", "stern", "schwerkraft", "luftlos"]      # Reihenfolge des Siebs
DATENLAGE = ["radius_und_masse_gemessen", "nur_radius_gemessen", "nur_masse_bekannt", "weder_radius_noch_masse"]
METHODEN = ["Transit", "Radial Velocity"]                                                    # alles andere = 2
LJ_JE_PARSEC = 3.2616


def de(x, stellen=0):
    """Zahl in deutscher Schreibweise."""
    s = f"{x:,.{stellen}f}"
    return s.replace(",", "X").replace(".", ",").replace("X", ".")


def sig(x, n=3):
    """Auf n geltende Stellen runden (für kompakte Daten)."""
    if x is None or not np.isfinite(x):
        return None
    if x == 0:
        return 0
    return float(f"{x:.{n}g}")


def probe_note(name, erg):
    return next(r["erwartungswert"] for r in erg["probe_sonnensystem"] if r["pl_name"] == name)


def probe_ok(erg):
    """Stimmen die im Text ausgeschriebenen Urteile über das Sonnensystem?"""
    p = {r["pl_name"]: r for r in erg["probe_sonnensystem"]}
    g = lambda n: set((p[n]["sichere_gruende"] or "").split(";"))
    return (p["Erde"]["klasse"] == "kandidat" and "zu_heiss" in g("Venus") and {"zu_heiss", "luftlos"} <= g("Merkur")
            and "luftlos" in g("Mond") and p["Mars"]["klasse"] == "kandidat"
            and all("zu_kalt" in g(n) for n in ["Ceres", "Jupiter", "Saturn", "Uranus", "Neptun", "Titan", "Europa", "Pluto"]))


def main():
    b = pd.read_csv(DATA / "bewertung.csv")
    b = b[b["im_wettbewerb"]].reset_index(drop=True)
    pl = pd.read_csv(DATA / "planeten.csv", usecols=["pl_name", "ra", "dec"])
    b = b.merge(pl, on="pl_name", how="left", validate="one_to_one")
    erg = json.loads((DATA / "ergebnis.json").read_text(encoding="utf-8"))
    quellen, ann = model.lade_parameter()
    lauf_sicher = ann["lauf"]["schwelle_sicher"]

    # ---------- Siebstufe je Planet: erste sicher verletzte Grenze in fester Reihenfolge
    def stufe(r):
        if r["klasse"] == "kandidat":
            return 9
        if r["klasse"] == "eher_nicht":
            return 8
        if r["klasse"] == "nicht_bewertbar":
            return 7
        g = r["sichere_gruende"].split(";") if isinstance(r["sichere_gruende"], str) else []
        for i, k in enumerate(SIEB):
            if k in g:
                return i
        return 6                                    # nur in der Summe mehrerer Grenzen sicher
    b["stufe"] = b.apply(stufe, axis=1)
    n_stufe = b["stufe"].value_counts().to_dict()

    def maske(r):
        g = r["sichere_gruende"].split(";") if isinstance(r["sichere_gruende"], str) else []
        return sum(1 << i for i, k in enumerate(SIEB) if k in g)

    # ---------- kompakte Planetenliste (Atlas, Punktwolken, Himmelskarte)
    def n(x, f):
        return None if not np.isfinite(x) else f(x)
    planeten = []
    for _, r in b.iterrows():
        planeten.append([
            r["pl_name"],
            KLASSEN.index(r["klasse"]),
            int(r["stufe"]),
            maske(r),
            n(r["chance"], lambda v: round(100 * v)),
            n(r["qualitaet"], lambda v: round(v, 1)),
            n(r["erwartungswert"], lambda v: round(v, 1)),
            n(r["radius_re_median"], lambda v: sig(v, 3)),
            n(r["masse_me_median"], lambda v: sig(v, 3)),
            n(r["schwerkraft_g_median"], lambda v: sig(v, 3)),
            n(r["einstrahlung_mittel_median"], lambda v: sig(v, 3)),
            n(r["sy_dist"], lambda v: sig(v * LJ_JE_PARSEC, 3)),
            DATENLAGE.index(r["datenlage"]),
            r["sternklasse"] if isinstance(r["sternklasse"], str) else "",
            METHODEN.index(r["discoverymethod"]) if r["discoverymethod"] in METHODEN else 2,
            n(r["ra"], lambda v: round(v, 1)),
            n(r["dec"], lambda v: round(v, 1)),
            n(r["p_felsig"], lambda v: round(100 * v)),
            1 if bool(r["dichte_unplausibel"]) else 0,
        ])

    # ---------- Rangliste: Vereinigung der ersten zwölf beider Ranglisten
    rf = b[b["rang"].notna()]
    oben = rf[(rf["rang"] <= 12) | (rf["rang_ohne_atmosphaerennote"] <= 12)].sort_values("rang")
    rangliste = [{
        "name": r["pl_name"], "rang": int(r["rang"]), "rang_ohne": int(r["rang_ohne_atmosphaerennote"]),
        "erw": round(r["erwartungswert"], 1), "erw_ohne": round(r["erwartungswert_ohne_atmosphaerennote"], 1),
        "chance": round(100 * r["chance"]), "qual": round(r["qualitaet"], 1),
        "q05": round(r["qualitaet_p05"], 1), "q95": round(r["qualitaet_p95"], 1),
        "top10": round(100 * r["anteil_top10_bei_anderen_gewichten"]),
        "lj": sig(r["sy_dist"] * LJ_JE_PARSEC, 3), "stern": r["sternklasse"],
        "atm": round(r["note_atmosphaere"], 2), "g": sig(r["schwerkraft_g_median"], 3),
        "gemessen": r["datenlage"] == DATENLAGE[0],
    } for _, r in oben.iterrows()]

    # ---------- Shortlist: alle Planeten ohne sicheren Ausschluss, mit allem, was die Filter und Karten brauchen
    kurz = b[b["klasse"].isin(["kandidat", "eher_nicht"])].sort_values(
        ["erwartungswert", "chance"], ascending=False, na_position="last")
    kurzliste = [{
        "name": r["pl_name"], "kl": KLASSEN.index(r["klasse"]),
        "chance": round(100 * r["chance"]), "qual": n(r["qualitaet"], lambda v: round(v, 1)),
        "q05": n(r["qualitaet_p05"], lambda v: round(v)), "q95": n(r["qualitaet_p95"], lambda v: round(v)),
        "erw": round(r["erwartungswert"], 1), "erw_ohne": n(r["erwartungswert_ohne_atmosphaerennote"], lambda v: round(v, 1)),
        "lj": n(r["sy_dist"], lambda v: sig(v * LJ_JE_PARSEC, 3)), "stern": r["sternklasse"],
        "g": sig(r["schwerkraft_g_median"], 3), "g05": sig(r["schwerkraft_g_p05"], 2), "g95": sig(r["schwerkraft_g_p95"], 2),
        "r": sig(r["radius_re_median"], 3), "m": sig(r["masse_me_median"], 3), "s": sig(r["einstrahlung_mittel_median"], 3),
        "noten": [n(r["note_" + k], lambda v: round(v, 2)) for k in model.TEILNOTEN],
        "dl": DATENLAGE.index(r["datenlage"]), "felsig": round(100 * r["p_felsig"]),
        "risiko": r["groesstes_risiko"] if isinstance(r["groesstes_risiko"], str) else "",
        "gebunden": bool(r["gezeitenbindung_wahrscheinlich"]), "jahr": n(r["disc_year"], int),
        "umstritten": bool(r["pl_controv_flag"] == 1),
    } for _, r in kurz.iterrows()]

    # ---------- Grenzen der habitablen Zone für die Sonne (Bezugslinien in den Punktwolken)
    hz = quellen["hz_kopparapu2014"]["werte"]
    io_, ik, ak, ao = model.hz_grenzen(hz, np.array([[5772.0]]), np.array([[1.0]]))
    hz_sonne = {"innen_opt": round(float(io_[0, 0]), 3), "innen_kons": round(float(ik[0, 0]), 3),
                "aussen_kons": round(float(ak[0, 0]), 3), "aussen_opt": round(float(ao[0, 0]), 3)}

    # ---------- Zahlen für den Text
    kl = erg["klassen"]
    jk = erg["ausschluss"]["je_kriterium"]
    sk = erg["schwerkraft"]
    kd = erg["kandidaten"]
    N = len(b)
    im_bild = b["einstrahlung_mittel_median"].notna() & b["radius_re_median"].notna()
    # Power BI: eine logarithmische Achse zeigt keine Null
    im_log = im_bild & (b["einstrahlung_mittel_median"] > 0) & (b["radius_re_median"] > 0)
    mr = b[(b["datenlage"] == DATENLAGE[0]) & ~b["dichte_unplausibel"]]
    kand = b[b["klasse"] == "kandidat"]
    rest = b[b["klasse"].isin(["kandidat", "eher_nicht"])]
    meth = b["discoverymethod"].value_counts()
    s_med = b["einstrahlung_mittel_median"].median()
    nah = kand.sort_values("sy_dist").iloc[0]
    fels_max = sk["hoechste_schwerkraft_bei_sicherem_gestein"][0]

    def planet(name):
        r = b[b["pl_name"] == name]
        if len(r) != 1:
            sys.exit(f"Planet für den Text nicht gefunden: {name}")
        return r.iloc[0]

    z = {
        "stand_abruf": pd.Timestamp(erg["stand"]["abruf_utc"]).strftime("%d.%m.%Y"),
        "n_archiv": de(erg["stand"]["planeten_im_archiv"]), "n_nach_freeze": de(erg["stand"]["nach_freeze_ausgenommen"]),
        "n_gesamt": de(N), "ziehungen": de(erg["stand"]["ziehungen"]),
        "n_sicher": de(kl["sicher_ausgeschlossen"]), "n_eher_nicht": de(kl["eher_nicht"]),
        "n_kandidat": de(kl["kandidat"]), "n_nicht_bewertbar": de(kl["nicht_bewertbar"]),
        "anteil_sicher": de(100 * kl["sicher_ausgeschlossen"] / N), "n_rest": de(kl["eher_nicht"] + kl["kandidat"]),
        "n_im_bild": de(int(im_bild.sum())), "n_ohne_bild": de(int((~im_bild).sum())),
        "n_transit": de(int(meth.get("Transit", 0))), "n_rv": de(int(meth.get("Radial Velocity", 0))),
        "n_andere_methode": de(int(N - meth.get("Transit", 0) - meth.get("Radial Velocity", 0))),
        "anteil_transit": de(100 * meth.get("Transit", 0) / N),
        # alle drei Angaben über dieselben, eingezeichneten Planeten
        "median_einstrahlung": de(b.loc[im_bild, "einstrahlung_mittel_median"].median()),
        "median_radius": de(b.loc[im_bild, "radius_re_median"].median(), 1),
        "anteil_mehr_licht_als_erde": de(100 * (b.loc[im_bild, "einstrahlung_mittel_median"] > 1).mean()),
        # Power BI: eine logarithmische Achse zeigt keine Null, deshalb zählen dort nur Planeten mit Einstrahlung über 0
        "n_im_bild_log": de(int((im_bild & (b["einstrahlung_mittel_median"] > 0)).sum())),
        "n_radius_geschaetzt": de(int((im_bild & (b["datenlage"] == DATENLAGE[2])).sum())),
        "median_einstrahlung_log": de(b.loc[im_log, "einstrahlung_mittel_median"].median()),
        "median_radius_log": de(b.loc[im_log, "radius_re_median"].median(), 1),
        "anteil_mehr_licht_log": de(100 * (b.loc[im_log, "einstrahlung_mittel_median"] > 1).mean()),
        "n_transit_log": de(int((im_log & (b["discoverymethod"] == "Transit")).sum())),
        "n_rv_log": de(int((im_log & (b["discoverymethod"] == "Radial Velocity")).sum())),
        "anteil_transit_log": de(100 * (im_log & (b["discoverymethod"] == "Transit")).sum() / im_log.sum()),
        "n_radius_geschaetzt_log": de(int((im_log & (b["datenlage"] == DATENLAGE[2])).sum())),
        "rest_nach_heiss_log": de(int((im_log & (b["stufe"] != 0)).sum())),
        "rest_nach_boden_log": de(int((im_log & ~b["stufe"].isin([0, 1])).sum())),
        "rest_nach_sieb_log": de(int((im_log & (b["klasse"] != "sicher_ausgeschlossen")).sum())),
        "sieb_zu_heiss": de(n_stufe.get(0, 0)), "sieb_boden": de(n_stufe.get(1, 0)), "sieb_kalt": de(n_stufe.get(2, 0)),
        "sieb_stern": de(n_stufe.get(3, 0)), "sieb_schwerkraft": de(n_stufe.get(4, 0)), "sieb_luftlos": de(n_stufe.get(5, 0)),
        "sieb_zusammen": de(n_stufe.get(6, 0)),
        "sieb_kalt_stern_rest": de(sum(n_stufe.get(i, 0) for i in (2, 3, 4, 5, 6))),
        "rest_nach_heiss": de(N - n_stufe.get(0, 0)), "rest_nach_boden": de(N - n_stufe.get(0, 0) - n_stufe.get(1, 0)),
        "rest_nach_sieb": de(N - kl["sicher_ausgeschlossen"]),
        "krit_zu_heiss": de(jk["zu_heiss"]["sicher_verletzt"]), "krit_boden": de(jk["kein_fester_boden"]["sicher_verletzt"]),
        "krit_kalt": de(jk["zu_kalt"]["sicher_verletzt"]), "krit_stern": de(jk["stern"]["sicher_verletzt"]),
        "krit_schwerkraft": de(jk["schwerkraft"]["sicher_verletzt"]), "krit_luftlos": de(jk["luftlos"]["sicher_verletzt"]),
        "allein_zu_heiss": de(jk["zu_heiss"]["einziger_grund"]), "allein_boden": de(jk["kein_fester_boden"]["einziger_grund"]),
        "allein_kalt": de(jk["zu_kalt"]["einziger_grund"]), "allein_stern": de(jk["stern"]["einziger_grund"]),
        "allein_schwerkraft": de(jk["schwerkraft"]["einziger_grund"]), "allein_luftlos": de(jk["luftlos"]["einziger_grund"]),
        "n_mr": de(len(mr)), "n_mr_ueber_4g": de(int((mr["schwerkraft_g_median"] > 4).sum())),
        "n_mr_sicher_4g": de(int((mr["p_schwerkraft"] >= lauf_sicher).sum())),
        "n_mr_fels": de(int((mr["p_felsig"] >= 0.5).sum())),
        "g4_median_mj": de(sk["sicher_ueber_4g_median_jupitermassen"]),
        "g4_anteil_2mj": de(100 * sk["sicher_ueber_4g_anteil_ab_2_jupitermassen"]),
        "n_fels": de(sk["wahrscheinlich_gestein"]), "n_fels_2g": de(sk["wahrscheinlich_gestein_und_ueber_2g"]),
        "anteil_fels_2g": de(100 * sk["wahrscheinlich_gestein_und_ueber_2g"] / sk["wahrscheinlich_gestein"]),
        "fels_max_name": fels_max["pl_name"], "fels_max_g": de(fels_max["schwerkraft_g_median"], 1),
        "n_fels_sicher_4g": de(sk["sicher_ueber_4g_und_sicher_gestein"]),
        "kand_g_median": de(sk["kandidaten_median_g"], 1),
        "kand_g_von": de(sk["kandidaten_g_p05_p95"][0], 1), "kand_g_bis": de(sk["kandidaten_g_p05_p95"][1], 1),
        "kand_m": de(kd["nach_sternklasse"].get("M", 0)), "kand_k": de(kd["nach_sternklasse"].get("K", 0)),
        "kand_g_sterne": de(kd["nach_sternklasse"].get("G", 0)),
        "kand_gemessen": de(kd["nach_datenlage"].get(DATENLAGE[0], 0)),
        "kand_lj_median": de(kd["entfernung_lj_median"]),
        "naechster_name": nah["pl_name"], "naechster_lj": de(nah["sy_dist"] * LJ_JE_PARSEC, 1),
        "esi_n": de(erg["esi_vergleich"]["planeten_mit_esi_ab_0_8"]),
        "esi_kandidat": de(erg["esi_vergleich"]["klassen_je_esi_schwelle"]["0.8"].get("kandidat", 0)),
        "esi_eher_nicht": de(erg["esi_vergleich"]["klassen_je_esi_schwelle"]["0.8"].get("eher_nicht", 0)),
        "esi_07_sicher": de(erg["esi_vergleich"]["klassen_je_esi_schwelle"]["0.7"].get("sicher_ausgeschlossen", 0)),
        "esi_spearman": de(erg["esi_vergleich"]["rangkorrelation_spearman_bewertete"], 2),
        "genau_mittel": de(100 * erg["rechengenauigkeit"]["mittlere_abweichung_strittige"], 1),
        "n_strittig": de(erg["rechengenauigkeit"]["strittige_planeten"]),
        "ziehungen_fein": de(erg["stand"]["ziehungen_fein"]), "n_fein": de(erg["rechengenauigkeit"]["planeten_fein"]),
        "n_kand_streng": de(erg["szenarien"]["kandidaten_streng"]), "n_kand_grosszuegig": de(erg["szenarien"]["kandidaten_grosszuegig"]),
        "n_kand_alle_drei": de(erg["szenarien"]["kandidaten_in_allen_drei"]),
        "genau_wechsel": de(erg["rechengenauigkeit"]["klassenwechsel_sicher_ausgeschlossen_zwischen_haelften"]),
        "gewichte_ziehungen": de(ann["robustheit"]["gewichte_ziehungen"]),
        "hz_innen": de(hz_sonne["innen_opt"], 2), "hz_aussen": de(hz_sonne["aussen_opt"], 2),
    }
    for i, r in enumerate(rangliste[:5], 1):
        z[f"top{i}"] = r["name"]
        z[f"top{i}_erw"] = de(r["erw"])
    ohne = sorted(rangliste, key=lambda r: r["rang_ohne"])
    for i, r in enumerate(ohne[:3], 1):
        z[f"ohne{i}"] = r["name"]
        z[f"ohne{i}_rang"] = de(r["rang"])
        z[f"ohne{i}_erw"] = de(r["erw_ohne"], 1)
    ohne_abstand = abs(ohne[0]["erw_ohne"] - ohne[1]["erw_ohne"])
    # Sätze, deren Wortlaut vom Ergebnis abhängt
    n4 = sk["sicher_ueber_4g_und_sicher_gestein"]
    z["satz_fels_4g"] = ("Kein Planet, der sicher Gestein ist, liegt sicher über 4 g." if n4 == 0 else
                         f"{de(n4)} Planeten, die sicher Gestein sind, liegen sicher über 4 g.")
    # Gegenprobe zur Schwerkraft: wahrscheinliche Gesteinsplaneten, die im Mittel über 4 g liegen
    fels = b[(b["p_felsig"] >= 0.5) & ~b["dichte_unplausibel"]]
    ueber4 = fels[fels["schwerkraft_g_median"] > 4].sort_values("schwerkraft_g_median", ascending=False)
    z["n_fels_ueber4_mittel"] = de(len(ueber4))
    z["fels_ueber4_namen"] = " und ".join(ueber4["pl_name"].head(2)) if len(ueber4) else "keiner"
    z["n_fels_gemessen"] = de(int((fels["datenlage"] == DATENLAGE[0]).sum()))
    ga, gb = ann["gestein"]["otegi_felsig"]["R_von_M"]
    m_max = ann["ausschluss"]["kein_fester_boden"]["masse_max_me"]
    z["g_gesteinslinie_max"] = de(m_max / (ga * m_max ** gb) ** 2, 1)
    z["kand_g_min"] = de(kand["schwerkraft_g_median"].min(), 1)
    z["kand_g_max"] = de(kand["schwerkraft_g_median"].max(), 1)
    # „nur zu heiß“: wie viele davon wahrscheinlich Gestein sind, und wie viele bei roten Zwergen knapp über der Grenze
    andere = [k for k in SIEB if k != "zu_heiss"]
    nur_heiss = b[(b["p_zu_heiss"] >= lauf_sicher) & (b[["p_" + k for k in andere]] < 0.5).all(axis=1)]
    z["allein_zu_heiss_fels"] = de(int((nur_heiss["p_felsig"] >= 0.5).sum()))
    knapp = b[(b["klasse"] == "sicher_ausgeschlossen") & (b["sichere_gruende"] == "zu_heiss") & (b["sternklasse"] == "M")
              & (b["einstrahlung_mittel_median"] / b["hz_innen_optimistisch"] < 2)]
    z["n_heiss_knapp_m"] = de(len(knapp))
    z["heiss_knapp_beispiele"] = " und ".join(knapp[knapp["p_felsig"] >= 0.5].sort_values("sy_dist")["pl_name"].head(2))
    z["mars_rang"] = de(int((rest["erwartungswert"] > probe_note("Mars", erg)).sum()) + 1)
    ng = kd["nach_sternklasse"].get("G", 0)
    z["satz_sonnenaehnlich"] = ("keiner um einen Stern wie die Sonne" if ng == 0 else
                                f"{de(ng)} um einen Stern wie die Sonne")
    # Aussagen, die in der Vorlage ausgeschrieben sind: Lauf abbrechen, wenn die Daten sie nicht mehr tragen
    feste = [(n4 == 0, "Hero und Fazit: kein Gesteinsplanet sicher über 4 g"),
             (n_stufe.get(4, 0) == 0 and n_stufe.get(5, 0) == 0, "Akt 2: Schwerkraft und luftlos sieben niemanden neu aus"),
             (kl["sicher_ausgeschlossen"] / N > 0.9, "Hero: fast alle sicher ausgeschlossen"),
             (len(ueber4) >= 2, "Akt 3: mindestens zwei wahrscheinliche Gesteinsplaneten im Mittel über 4 g (Satzbau)"),
             (len(knapp[knapp["p_felsig"] >= 0.5]) >= 2, "Grenzen-Karte: zwei Beispiele knapp zu heißer Planeten"),
             (sk["sicher_ueber_4g_anteil_ab_2_jupitermassen"] > 0.9 and jk["schwerkraft"]["einziger_grund"] == 0,
              "Akt 3 und Fazit: über 4 g fast nur Riesen, Schwerkraft nie einziger Grund"),
             (ohne_abstand < 1, "Akt 5, Fazit, Power BI: ohne Atmosphärennote liegen die ersten beiden praktisch gleichauf"),
             (probe_ok(erg), "Probe: Erde besteht, Venus zu heiß, Merkur zu heiß und luftlos, Mond luftlos, jenseits des Mars zu kalt")]
    for ok, was in feste:
        if not ok:
            sys.exit("Ausgeschriebene Aussage stimmt nicht mehr: " + was)
    for kurz, name in [("k452", "Kepler-452 b"), ("k2_18", "K2-18 b"), ("k22", "Kepler-22 b"), ("tr_e", "TRAPPIST-1 e"),
                       ("prox", "Proxima Cen b"), ("toi700", "TOI-700 d"), ("lhs1140", "LHS 1140 b")]:
        r = planet(name)
        z[f"{kurz}_chance"] = de(100 * r["chance"])
        z[f"{kurz}_qual"] = de(r["qualitaet"])
        z[f"{kurz}_erw"] = de(r["erwartungswert"])
        z[f"{kurz}_g"] = de(r["schwerkraft_g_median"], 1)
        z[f"{kurz}_lj"] = de(r["sy_dist"] * LJ_JE_PARSEC, 1 if r["sy_dist"] * LJ_JE_PARSEC < 20 else 0)
        z[f"{kurz}_rang"] = de(r["rang"]) if np.isfinite(r["rang"]) else "–"
        z[f"{kurz}_rang_ohne"] = de(r["rang_ohne_atmosphaerennote"]) if np.isfinite(r["rang_ohne_atmosphaerennote"]) else "–"
        z[f"{kurz}_radius"] = de(r["radius_re_median"], 1)
        z[f"{kurz}_felsig"] = de(100 * r["p_felsig"])
        z[f"{kurz}_atm"] = de(100 * r["note_atmosphaere"])
    probe = {r["pl_name"]: r for r in erg["probe_sonnensystem"]}
    z["erde_note"] = de(probe["Erde"]["erwartungswert"])
    z["mars_note"] = de(probe["Mars"]["erwartungswert"])
    z["mars_g"] = de(probe["Mars"]["schwerkraft_g_median"], 2)
    z["n_probe"] = de(len(probe))
    z["n_kurz_nah"] = de(sum(1 for r in kurzliste if r["kl"] == 2 and r["lj"] is not None and r["lj"] <= 20))
    # Vorschlag für die Shortlist aus dem Analyse-Dataset: Stufe A und Erwartungswert mindestens 50 im schlechtesten Szenario
    ana = pd.read_csv(DATA / "analyse" / "planeten_analyse.csv", usecols=["planet", "shortlist_stufe", "erwartungswert_min"])
    z["n_stufe_a"] = de(int((ana["shortlist_stufe"] == "A_kern").sum()))
    z["n_shortlist"] = de(int(((ana["shortlist_stufe"] == "A_kern") & (ana["erwartungswert_min"] >= 50)).sum()))
    t_abruf = pd.Timestamp(erg["stand"]["abruf_utc"])
    z["stand_abruf_en"] = f"{t_abruf.day} {t_abruf.month_name()} {t_abruf.year}"
    z["fels_ueber4_namen_en"] = z["fels_ueber4_namen"].replace(" und ", " and ")
    z["top10_stabil"] = de(sum(1 for r in rangliste if r["top10"] >= 99))

    daten = {
        "meta": {"stand": z["stand_abruf"], "n": N, "klassen": KLASSEN, "sieb": SIEB, "datenlage": DATENLAGE,
                 "stufen_anzahl": {str(k): int(v) for k, v in sorted(n_stufe.items())}},
        "p": planeten,
        "rangliste": rangliste,
        "kurzliste": kurzliste,
        "teilnoten": model.TEILNOTEN,
        "probe": [{"name": r["pl_name"], "klasse": r["klasse"], "gruende": r["sichere_gruende"],
                   "note": r["erwartungswert"], "g": r["schwerkraft_g_median"], "s": r["einstrahlung_mittel_median"],
                   "atm": r["atmosphaere_tatsaechlich"], "temp": r["oberflaechentemp_k"]} for r in erg["probe_sonnensystem"]],
        "referenz": [{"name": r["koerper"], "r": r["radius_erde"], "m": r["masse_erde"],
                      "s": round(1 / r["halbachse_au"] ** 2, 4), "typ": r["typ"]}
                     for _, r in pd.read_csv(DATA / "referenz_sonnensystem.csv").iterrows()],
        "hz_sonne": hz_sonne,
        "gestein_linie": ann["gestein"]["otegi_felsig"]["R_von_M"],
        "zahlen": z,
    }
    (DATA / "story_data.json").write_text(json.dumps(daten, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    # ---------- Quellenliste: alle Einträge, auf die annahmen.json verweist
    genutzt = []
    def sammle(o):
        if isinstance(o, dict):
            for k, v in o.items():
                if k == "quelle":
                    genutzt.extend(v)
                else:
                    sammle(v)
        elif isinstance(o, list):
            for v in o:
                sammle(v)
    sammle(ann)
    genutzt = list(dict.fromkeys(genutzt + ["esi_phl_zwei_parameter", "referenz_sonnensystem"]))
    zeilen = []
    for qid in genutzt:
        if qid not in quellen:
            sys.exit(f"annahmen.json verweist auf unbekannte Quelle: {qid}")
        q = quellen[qid]
        link = f' <a href="{html.escape(q["url"])}" rel="noopener">Link</a>' if q.get("url") else ""
        zeilen.append(f'<tr><td>{html.escape(q["thema"])}</td><td>{html.escape(q["quelle"])}{link}</td>'
                      f'<td class="num">{html.escape(q["belegstufe"])}</td></tr>')
    quellen_html = "\n".join(zeilen)

    # ---------- Seite schreiben
    tpl = VORLAGE.read_text(encoding="utf-8")
    for marke in (MARKE_DATEN, MARKE_QUELLEN):
        if tpl.count(marke) != 1:
            sys.exit(f"Marke {marke!r} nicht genau einmal in der Vorlage")
    fehlend = sorted({m for m in re.findall(r"\{\{([a-z0-9_]+)\}\}", tpl) if m not in z})
    if fehlend:
        sys.exit("Platzhalter ohne Wert: " + ", ".join(fehlend))
    seite = re.sub(r"\{\{([a-z0-9_]+)\}\}", lambda m: html.escape(str(z[m.group(1)])), tpl)
    blob = json.dumps(daten, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    seite = seite.replace(MARKE_QUELLEN, quellen_html).replace(MARKE_DATEN, blob)
    AUSGABE.write_text(seite, encoding="utf-8")
    print(f"✓ {AUSGABE.name} · {AUSGABE.stat().st_size / 1024:.0f} KB · {len(planeten)} Planeten · "
          f"{len(set(re.findall(r'{{([a-z0-9_]+)}}', tpl)))} Platzhalter")


if __name__ == "__main__":
    main()
