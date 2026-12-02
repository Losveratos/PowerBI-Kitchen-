#!/usr/bin/env python3
"""Baut das Analyse-Dataset für „Zweite Erde“.

    python3 -I zweite-erde/scripts/build_dataset.py

Liest   data/planeten.csv (Katalogwerte mit Fehlern und Herkunft) und data/bewertung.csv (Modell)
Schreibt data/analyse/planeten_analyse.csv     eine Zeile je Planet im Wettbewerb, alle Spalten
         data/analyse/shortlist_grundlage.csv  nur die Planeten mit Shortlist-Stufe, Kernspalten
         data/analyse/shortlist_grundlage_de.csv   dasselbe mit Semikolon und Dezimalkomma (für Excel)
         data/analyse/szenarien_lang.csv       Planet × Szenario (drei Gesteinsannahmen × mit/ohne Atmosphärennote)
         data/analyse/datenwoerterbuch.csv     jede Spalte: Bedeutung, Einheit, Art, Hinweis

Grundsätze:
  * Eine Spalte, eine Bedeutung. Katalogwert, Modellwert und Kennzeichen stehen in getrennten Spalten.
  * Zu jedem geschätzten Wert gibt es die Spanne (5. und 95. Perzentil) und ein Herkunftsfeld.
  * Nichts wird aufgefüllt: fehlende Angaben bleiben leer, das Herkunftsfeld sagt „fehlt“.
  * Jede Spalte steht im Datenwörterbuch; fehlt eine, bricht der Lauf ab.
"""
import sys
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
AUS = DATA / "analyse"
LJ_JE_PARSEC = 3.26156

# Spalte → (Gruppe, Bedeutung, Einheit, Art, Hinweis). Art: Katalog · abgeleitet · Modell · Festlegung · Kennzeichen
W = {}


def spalte(name, gruppe, bedeutung, einheit="", art="Katalog", hinweis=""):
    W[name] = (gruppe, bedeutung, einheit, art, hinweis)


def main():
    p = pd.read_csv(DATA / "planeten.csv", low_memory=False)
    b = pd.read_csv(DATA / "bewertung.csv")
    b = b[b["im_wettbewerb"]]
    d = b.merge(p, on="pl_name", how="left", validate="one_to_one", suffixes=("", "_kat"))
    a = pd.DataFrame(index=d.index)

    # ------------------------------------------------------------ Identität
    a["planet"] = d["pl_name"]
    a["stern"] = d["hostname"]
    a["planeten_im_system"] = d["sy_pnum"]
    a["sterne_im_system"] = d["sy_snum"]
    a["entdeckung_methode"] = d["discoverymethod"]
    a["entdeckung_jahr"] = d["disc_year"]
    a["umstritten"] = d["pl_controv_flag"] == 1
    spalte("planet", "Identität", "Name des Planeten im NASA Exoplanet Archive", hinweis="Schlüssel, eindeutig")
    spalte("stern", "Identität", "Name des Wirtssterns")
    spalte("planeten_im_system", "Identität", "Zahl der bekannten Planeten im System", "Anzahl")
    spalte("sterne_im_system", "Identität", "Zahl der Sterne im System", "Anzahl")
    spalte("entdeckung_methode", "Identität", "Entdeckungsverfahren laut Archiv (englische Bezeichnung)")
    spalte("entdeckung_jahr", "Identität", "Jahr der Entdeckung", "Jahr")
    spalte("umstritten", "Identität", "Das Archiv führt die Existenz des Planeten als umstritten", "wahr/falsch", "Kennzeichen",
           "Archivfeld pl_controv_flag")

    # ------------------------------------------------------------ Entfernung
    pc = d["sy_dist"].copy()
    aus_plx = pc.isna() & (d["sy_plx"] > 0)
    pc = pc.where(~aus_plx, 1000.0 / d["sy_plx"])
    a["entfernung_lj"] = pc * LJ_JE_PARSEC
    a["entfernung_lj_min"] = (d["sy_dist"] + d["sy_disterr2"]) * LJ_JE_PARSEC
    a["entfernung_lj_max"] = (d["sy_dist"] + d["sy_disterr1"]) * LJ_JE_PARSEC
    a["entfernung_herkunft"] = np.where(d["sy_dist"].notna(), "gemessen", np.where(aus_plx, "aus_parallaxe", "fehlt"))
    a["entfernung_klasse"] = pd.cut(a["entfernung_lj"], [0, 20, 50, 100, 500, np.inf],
                                    labels=["bis 20 Lj", "20 bis 50 Lj", "50 bis 100 Lj", "100 bis 500 Lj", "über 500 Lj"]
                                    ).astype(object).fillna("unbekannt")
    a["rektaszension_grad"] = d["ra"]
    a["deklination_grad"] = d["dec"]
    spalte("entfernung_lj", "Entfernung", "Entfernung des Systems von der Sonne", "Lichtjahre", "abgeleitet",
           "Parsec des Archivs × 3,26156")
    spalte("entfernung_lj_min", "Entfernung", "Untere Grenze der Entfernung (Wert minus Messfehler)", "Lichtjahre", "abgeleitet",
           "leer, wenn das Archiv keinen Fehler nennt")
    spalte("entfernung_lj_max", "Entfernung", "Obere Grenze der Entfernung (Wert plus Messfehler)", "Lichtjahre", "abgeleitet")
    spalte("entfernung_herkunft", "Entfernung", "gemessen · aus_parallaxe (1000 / Parallaxe) · fehlt", art="Kennzeichen")
    spalte("entfernung_klasse", "Entfernung", "Entfernung in fünf Klassen, sonst „unbekannt“", art="abgeleitet")
    spalte("rektaszension_grad", "Entfernung", "Position am Himmel, Rektaszension", "Grad")
    spalte("deklination_grad", "Entfernung", "Position am Himmel, Deklination", "Grad")

    # ------------------------------------------------------------ Stern
    a["stern_temperatur_k"] = d["st_teff"]
    a["sternklasse"] = d["sternklasse"]
    a["stern_masse_sonne"] = d["st_mass"]
    a["stern_leuchtkraft_sonne"] = d["leuchtkraft_sonne"]
    a["stern_besonders"] = d["stern_besonders"].fillna("")
    a["stern_lebensdauer_mrd_jahre"] = d["lebensdauer_stern_gyr"]
    a["gezeitenbindung_wahrscheinlich"] = d["gezeitenbindung_wahrscheinlich"].astype(bool)
    spalte("stern_temperatur_k", "Stern", "Effektivtemperatur des Sterns", "Kelvin")
    spalte("sternklasse", "Stern", "Grobe Klasse aus der Temperatur: M unter 3900 K, K bis 5300, G bis 6000, F bis 7300, A/B darüber",
           art="abgeleitet")
    spalte("stern_masse_sonne", "Stern", "Masse des Sterns", "Sonne = 1")
    spalte("stern_leuchtkraft_sonne", "Stern", "Leuchtkraft des Sterns", "Sonne = 1", "abgeleitet",
           "Archivwert, sonst aus Radius und Temperatur")
    spalte("stern_besonders", "Stern", "pulsar · weisser_zwerg · riese_unterriese · leer", art="abgeleitet",
           hinweis="führt zum methodischen Ausschluss")
    spalte("stern_lebensdauer_mrd_jahre", "Stern", "Lebensdauer auf der Hauptreihe aus der Sternmasse", "Mrd. Jahre", "abgeleitet",
           "Loeb et al. 2016")
    spalte("gezeitenbindung_wahrscheinlich", "Stern", "Stern unter 0,42 Sonnenmassen: Planet zeigt ihm wahrscheinlich immer dieselbe Seite",
           "wahr/falsch", "abgeleitet")

    # ------------------------------------------------------------ Katalogwerte des Planeten
    a["radius_katalog_re"] = d["pl_rade_kat"] if "pl_rade_kat" in d else d["pl_rade"]
    a["radius_fehler_plus"] = d["pl_radeerr1"]
    a["radius_fehler_minus"] = -d["pl_radeerr2"]
    a["radius_herkunft"] = d["radius_herkunft"].replace({"katalog_mr": "archiv_geschaetzt"})
    a["masse_katalog_me"] = d["pl_bmasse_kat"] if "pl_bmasse_kat" in d else d["pl_bmasse"]
    a["masse_fehler_plus"] = d["pl_bmasseerr1"]
    a["masse_fehler_minus"] = -d["pl_bmasseerr2"]
    a["masse_herkunft"] = d["masse_herkunft"].replace({"katalog_mr": "archiv_geschaetzt", "msini": "mindestmasse"})
    a["masse_ist_grenzwert"] = d["masse_ist_grenzwert"].astype(bool)
    a["einstrahlung_katalog"] = d["pl_insol"]
    a["einstrahlung_fehler_plus"] = d["pl_insolerr1"]
    a["einstrahlung_fehler_minus"] = -d["pl_insolerr2"]
    a["einstrahlung_aus_leuchtkraft"] = d["einstrahlung_erde_aus_l_a2"]
    a["einstrahlung_herkunft"] = d["einstrahlung_erde_herkunft"].replace({"berechnet": "aus_leuchtkraft"})
    fehler = np.maximum(d["pl_insolerr1"].fillna(0.2 * d["pl_insol"]), 0.1 * d["pl_insol"])
    a["einstrahlung_widerspruch"] = (d["pl_insol"].notna() & d["einstrahlung_erde_aus_l_a2"].notna()
                                     & ((d["pl_insol"] - d["einstrahlung_erde_aus_l_a2"]).abs() > 2 * fehler))
    e, elim = d["pl_orbeccen_kat"] if "pl_orbeccen_kat" in d else d["pl_orbeccen"], d["pl_orbeccenlim"]
    a["exzentrizitaet"] = e
    a["exzentrizitaet_herkunft"] = np.select(
        [e.isna(), elim == 1, elim == -1, (e == 0) & d["pl_orbeccenerr1"].isna()],
        ["fehlt", "obergrenze", "untergrenze", "null_ohne_fehler"], default="gemessen")
    a["umlaufzeit_tage"] = d["pl_orbper_kat"] if "pl_orbper_kat" in d else d["pl_orbper"]
    a["halbachse_au"] = d["halbachse_au"]
    spalte("radius_katalog_re", "Katalog", "Radius laut Archiv", "Erdradien", hinweis="siehe radius_herkunft")
    spalte("radius_fehler_plus", "Katalog", "Messfehler des Radius nach oben", "Erdradien")
    spalte("radius_fehler_minus", "Katalog", "Messfehler des Radius nach unten (positiv geschrieben)", "Erdradien")
    spalte("radius_herkunft", "Katalog", "gemessen · archiv_geschaetzt (aus der Masse berechnet) · fehlt", art="Kennzeichen",
           hinweis="archiv_geschaetzt ist keine Messung; das Modell zieht solche Werte neu")
    spalte("masse_katalog_me", "Katalog", "Masse laut Archiv", "Erdmassen", hinweis="siehe masse_herkunft")
    spalte("masse_fehler_plus", "Katalog", "Messfehler der Masse nach oben", "Erdmassen")
    spalte("masse_fehler_minus", "Katalog", "Messfehler der Masse nach unten (positiv geschrieben)", "Erdmassen")
    spalte("masse_herkunft", "Katalog", "gemessen · mindestmasse (wahre Masse ist größer) · archiv_geschaetzt (aus dem Radius) · fehlt",
           art="Kennzeichen")
    spalte("masse_ist_grenzwert", "Katalog", "Der Archivwert ist eine Ober- oder Untergrenze, kein Messwert", "wahr/falsch", "Kennzeichen")
    spalte("einstrahlung_katalog", "Katalog", "Einstrahlung laut Archiv", "Erde = 1")
    spalte("einstrahlung_fehler_plus", "Katalog", "Fehler der Einstrahlung nach oben", "Erde = 1")
    spalte("einstrahlung_fehler_minus", "Katalog", "Fehler der Einstrahlung nach unten (positiv geschrieben)", "Erde = 1")
    spalte("einstrahlung_aus_leuchtkraft", "Katalog", "Einstrahlung aus Leuchtkraft und Bahnhalbachse nachgerechnet", "Erde = 1",
           "abgeleitet", "Gegenprobe zum Archivwert")
    spalte("einstrahlung_herkunft", "Katalog", "katalog · aus_leuchtkraft · fehlt: welcher Wert ins Modell geht", art="Kennzeichen")
    spalte("einstrahlung_widerspruch", "Katalog", "Archivwert und Nachrechnung weichen um mehr als den doppelten Fehler ab",
           "wahr/falsch", "Kennzeichen", "Fehler mindestens 10 % des Werts; die Sammeltabelle mischt Veröffentlichungen")
    spalte("exzentrizitaet", "Katalog", "Bahnexzentrizität laut Archiv", "0 bis 1")
    spalte("exzentrizitaet_herkunft", "Katalog", "gemessen · obergrenze · untergrenze · null_ohne_fehler · fehlt", art="Kennzeichen",
           hinweis="null_ohne_fehler ist oft eine Annahme der Veröffentlichung; „fehlt“ rechnet das Modell als Kreisbahn")
    spalte("umlaufzeit_tage", "Katalog", "Umlaufzeit", "Tage")
    spalte("halbachse_au", "Katalog", "Große Halbachse der Bahn", "Astronomische Einheiten", "abgeleitet", "Archivwert, sonst aus Keplers Gesetz")

    # ------------------------------------------------------------ Modellwerte
    a["datenlage"] = d["datenlage"]
    a["schwerkraft_gemessen"] = d["datenlage"] == "radius_und_masse_gemessen"
    for kurz, quelle in [("radius_re", "radius_re"), ("masse_me", "masse_me"), ("schwerkraft_g", "schwerkraft_g"),
                         ("einstrahlung_mittel", "einstrahlung_mittel")]:
        for q in ("median", "p05", "p95"):
            a[f"{kurz}_{q}"] = d[f"{quelle}_{q}"]
    a["dichte_g_cm3_median"] = d["dichte_g_cm3_median"]
    a["dichte_unplausibel"] = d["dichte_unplausibel"].astype(bool)
    for c in ("hz_innen_optimistisch", "hz_innen_konservativ", "hz_aussen_konservativ", "hz_aussen_optimistisch"):
        a[c] = d[c]
    spalte("datenlage", "Modellwerte", "radius_und_masse_gemessen · nur_radius_gemessen · nur_masse_bekannt · weder_radius_noch_masse",
           art="Kennzeichen", hinweis="als gemessen gilt eine Masse nur ab dem Dreifachen ihres Fehlers")
    spalte("schwerkraft_gemessen", "Modellwerte", "Schwerkraft folgt aus gemessener Masse und gemessenem Radius", "wahr/falsch", "Kennzeichen",
           "sonst stammt eine der beiden Größen aus der Masse-Radius-Beziehung")
    for kurz, text, einheit in [("radius_re", "Radius", "Erdradien"), ("masse_me", "Masse", "Erdmassen"),
                                ("schwerkraft_g", "Schwerkraft an der Oberfläche", "Erde = 1"),
                                ("einstrahlung_mittel", "Über die Bahn gemittelte Einstrahlung", "Erde = 1")]:
        spalte(f"{kurz}_median", "Modellwerte", f"{text}: Median der Ziehungen", einheit, "Modell")
        spalte(f"{kurz}_p05", "Modellwerte", f"{text}: 5. Perzentil der Ziehungen", einheit, "Modell", "untere Grenze der 90-%-Spanne")
        spalte(f"{kurz}_p95", "Modellwerte", f"{text}: 95. Perzentil der Ziehungen", einheit, "Modell", "obere Grenze der 90-%-Spanne")
    spalte("dichte_g_cm3_median", "Modellwerte", "Mittlere Dichte: Median der Ziehungen", "g/cm³", "Modell")
    spalte("dichte_unplausibel", "Modellwerte", "Dichte über 20 g/cm³ bei unter 100 Erdmassen: Katalogwerte passen nicht zusammen",
           "wahr/falsch", "Kennzeichen")
    for c, text in [("hz_innen_optimistisch", "innere Grenze „Recent Venus“"), ("hz_innen_konservativ", "innere Grenze „Runaway Greenhouse“"),
                    ("hz_aussen_konservativ", "äußere Grenze „Maximum Greenhouse“"), ("hz_aussen_optimistisch", "äußere Grenze „Early Mars“")]:
        spalte(c, "Modellwerte", f"Habitable Zone dieses Sterns, {text}", "Erde = 1", "Modell", "Kopparapu et al. 2014")

    # ------------------------------------------------------------ Ausschluss
    a["klasse"] = d["klasse"]
    a["p_ausschluss"] = d["p_ausschluss"]
    for neu, alt in [("p_zu_heiss", "p_zu_heiss"), ("p_zu_kalt", "p_zu_kalt"), ("p_kein_fester_boden", "p_kein_fester_boden"),
                     ("p_schwerkraft_ueber_4g", "p_schwerkraft"), ("p_luftlos", "p_luftlos"), ("p_stern_ungeeignet", "p_stern")]:
        a[neu] = d[alt]
    a["sichere_gruende"] = d["sichere_gruende"].fillna("")
    a["groesstes_risiko"] = d["groesstes_risiko"].fillna("")
    a["nur_methodisch_ausgeschlossen"] = d["nur_methodisch_ausgeschlossen"].astype(bool)
    a["ziehungen"] = d["ziehungen"]
    se_a = np.sqrt(d["p_ausschluss"] * (1 - d["p_ausschluss"]) / d["ziehungen"])
    a["grenzfall_ausschluss"] = (d["p_ausschluss"] - 0.95).abs() < 2 * se_a
    spalte("klasse", "Ausschluss", "sicher_ausgeschlossen · eher_nicht · kandidat · nicht_bewertbar", art="Festlegung",
           hinweis="sicher: p_ausschluss ab 0,95 · kandidat: chance ab 0,5 · nicht_bewertbar: Kernangaben fehlen")
    spalte("p_ausschluss", "Ausschluss", "Anteil der Ziehungen, in denen mindestens eine harte Grenze verletzt ist", "0 bis 1", "Modell",
           "bezieht sich auf Messfehler; die Grenzen selbst gelten als exakt")
    spalte("p_zu_heiss", "Ausschluss", "Anteil der Ziehungen über der inneren Grenze „Recent Venus“", "0 bis 1", "Modell")
    spalte("p_zu_kalt", "Ausschluss", "Anteil der Ziehungen unter der äußeren Grenze „Early Mars“", "0 bis 1", "Modell")
    spalte("p_kein_fester_boden", "Ausschluss", "Anteil der Ziehungen über 3 Erdradien, über 25 Erdmassen oder mit zu geringer gemessener Dichte",
           "0 bis 1", "Modell")
    spalte("p_schwerkraft_ueber_4g", "Ausschluss", "Anteil der Ziehungen mit mehr als 4 g", "0 bis 1", "Modell", "Grenze: Poljak et al. 2019, Belegstufe C")
    spalte("p_luftlos", "Ausschluss", "Anteil der Ziehungen weit auf der luftlosen Seite der „Cosmic Shoreline“", "0 bis 1", "Modell")
    spalte("p_stern_ungeeignet", "Ausschluss", "Anteil der Ziehungen mit Stern außerhalb des Modells", "0 bis 1", "Modell", "methodischer Ausschluss")
    spalte("sichere_gruende", "Ausschluss", "Kriterien mit Anteil ab 0,95, durch Semikolon getrennt", art="Modell")
    spalte("groesstes_risiko", "Ausschluss", "Kriterium mit dem höchsten Anteil, auch „wahrscheinlich_kein_gestein“; leer unter 5 %", art="Modell")
    spalte("nur_methodisch_ausgeschlossen", "Ausschluss", "Sicher ausgeschlossen allein wegen des Sterns", "wahr/falsch", "Kennzeichen")
    spalte("ziehungen", "Ausschluss", "Zahl der Ziehungen für diesen Planeten", "Anzahl", "Modell", "4.000, für Planeten im Rennen 20.000")
    spalte("grenzfall_ausschluss", "Ausschluss", "p_ausschluss liegt innerhalb des doppelten Zufallsfehlers um 0,95", "wahr/falsch", "Kennzeichen")

    # ------------------------------------------------------------ Bewertung (Basis)
    a["ziehungen_ohne_ausschluss"] = d["ziehungen_ohne_ausschluss"]
    a["p_felsig"] = d["p_felsig"]
    a["chance"] = d["chance"]
    a["chance_standardfehler"] = np.sqrt(d["chance"] * (1 - d["chance"]) / d["ziehungen"])
    a["qualitaet_median"] = d["qualitaet"]
    a["qualitaet_mittel"] = d["qualitaet_mittel"]
    a["qualitaet_p05"] = d["qualitaet_p05"]
    a["qualitaet_p95"] = d["qualitaet_p95"]
    a["qualitaet_belastbar"] = d["ziehungen_ohne_ausschluss"] >= 200
    a["erwartungswert"] = d["erwartungswert"]
    for k in ("klima", "atmosphaere", "schwerkraft", "bahn", "stern"):
        a["note_" + k] = d["note_" + k]
    spalte("ziehungen_ohne_ausschluss", "Bewertung", "Ziehungen ohne Ausschluss und mit Gestein: Grundlage der Qualität", "Anzahl", "Modell")
    spalte("p_felsig", "Bewertung", "Anteil der Ziehungen, in denen der Planet als Gestein gilt (Basisannahme)", "0 bis 1", "Modell",
           "bei nur einer gemessenen Größe ist das im Kern unsere Gesteinskurve")
    spalte("chance", "Bewertung", "Anteil der Ziehungen ohne harte Grenze und mit Gestein", "0 bis 1", "Modell",
           "keine Wahrscheinlichkeit für Bewohnbarkeit")
    spalte("chance_standardfehler", "Bewertung", "Zufallsfehler der Chance aus der Zahl der Ziehungen", "0 bis 1", "Modell")
    spalte("qualitaet_median", "Bewertung", "Note der bestandenen Ziehungen, Median", "0 bis 100", "Modell", "Erde = 100")
    spalte("qualitaet_mittel", "Bewertung", "Note der bestandenen Ziehungen, Mittelwert", "0 bis 100", "Modell", "chance × qualitaet_mittel = erwartungswert")
    spalte("qualitaet_p05", "Bewertung", "Note der bestandenen Ziehungen, 5. Perzentil", "0 bis 100", "Modell")
    spalte("qualitaet_p95", "Bewertung", "Note der bestandenen Ziehungen, 95. Perzentil", "0 bis 100", "Modell")
    spalte("qualitaet_belastbar", "Bewertung", "Mindestens 200 bestandene Ziehungen", "wahr/falsch", "Kennzeichen",
           "darunter beschreibt die Qualität einen seltenen Fall des Planeten")
    spalte("erwartungswert", "Bewertung", "Mittel über alle Ziehungen; ausgeschlossene zählen 0", "0 bis 100", "Modell")
    for k, text in [("klima", "Lage in der habitablen Zone"), ("atmosphaere", "Wahrscheinlichkeit, eine Atmosphäre zu halten (Preprint, Belegstufe C)"),
                    ("schwerkraft", "Nähe zu 0,8 bis 1,2 g"), ("bahn", "Exzentrizität und Gezeitenbindung"), ("stern", "Lebensdauer des Sterns")]:
        spalte("note_" + k, "Bewertung", f"Teilnote {text}: Median der bestandenen Ziehungen", "0 bis 1", "Modell")

    # ------------------------------------------------------------ Szenarien
    for name in ("streng", "grosszuegig"):
        a[f"p_felsig_{name}"] = d[f"p_felsig_{name}"]
        a[f"chance_{name}"] = d[f"chance_{name}"]
        a[f"erwartungswert_{name}"] = d[f"erwartungswert_{name}"]
    a["erwartungswert_ohne_atmosphaere"] = d["erwartungswert_ohne_atmosphaerennote"]
    for name in ("streng", "grosszuegig"):
        a[f"erwartungswert_ohne_atmosphaere_{name}"] = d[f"erwartungswert_ohne_atmosphaerennote_{name}"]
    a["erwartungswert_min"] = d["erwartungswert_min"]
    a["erwartungswert_max"] = d["erwartungswert_max"]
    a["kandidat_in_szenarien"] = d["kandidat_in_szenarien"]
    for name, text in [("streng", "strenge Gesteinsannahme (Mitte 1,5 Erdradien, 3 Erdmassen)"),
                       ("grosszuegig", "großzügige Gesteinsannahme (Mitte 1,8 Erdradien, 8 Erdmassen)")]:
        spalte(f"p_felsig_{name}", "Szenarien", f"Anteil Gestein, {text}", "0 bis 1", "Modell")
        spalte(f"chance_{name}", "Szenarien", f"Chance, {text}", "0 bis 1", "Modell", "gleiche Zufallszahlen wie die Basis")
        spalte(f"erwartungswert_{name}", "Szenarien", f"Erwartungswert, {text}", "0 bis 100", "Modell")
        spalte(f"erwartungswert_ohne_atmosphaere_{name}", "Szenarien", f"Erwartungswert ohne Atmosphärennote, {text}", "0 bis 100", "Modell")
    spalte("erwartungswert_ohne_atmosphaere", "Szenarien", "Erwartungswert ohne Atmosphärennote, Basisannahme", "0 bis 100", "Modell",
           "übrige Gewichte auf 1 hochgerechnet, je Ziehung")
    spalte("erwartungswert_min", "Szenarien", "Kleinster Erwartungswert über die sechs Szenarien", "0 bis 100", "Modell")
    spalte("erwartungswert_max", "Szenarien", "Größter Erwartungswert über die sechs Szenarien", "0 bis 100", "Modell")
    spalte("kandidat_in_szenarien", "Szenarien", "In wie vielen der drei Gesteinsannahmen die Chance mindestens 0,5 ist", "0 bis 3", "Modell",
           "3 = Kandidat unabhängig von der Gesteinsannahme")

    # ------------------------------------------------------------ Rang
    a["rang"] = d["rang"]
    a["rang_ohne_atmosphaere"] = d["rang_ohne_atmosphaerennote"]
    a["rang_bester"] = d["rang_bester"]
    a["rang_schlechtester"] = d["rang_schlechtester"]
    a["anteil_top10_andere_gewichte"] = d["anteil_top10_bei_anderen_gewichten"]
    a["rang_p05_andere_gewichte"] = d["rang_p05_bei_anderen_gewichten"]
    a["rang_p95_andere_gewichte"] = d["rang_p95_bei_anderen_gewichten"]
    a["esi_phl"] = d["esi_phl"]
    spalte("rang", "Rang", "Platz nach Erwartungswert (Basis) unter den bewertbaren, nicht sicher ausgeschlossenen Planeten", "Platz", "Modell")
    spalte("rang_ohne_atmosphaere", "Rang", "Platz nach Erwartungswert ohne Atmosphärennote", "Platz", "Modell")
    spalte("rang_bester", "Rang", "Bester Platz über die sechs Szenarien", "Platz", "Modell")
    spalte("rang_schlechtester", "Rang", "Schlechtester Platz über die sechs Szenarien", "Platz", "Modell")
    spalte("anteil_top10_andere_gewichte", "Rang", "Anteil von 200 anderen Gewichtungen der Teilnoten, in denen der Planet unter den ersten zehn bleibt",
           "0 bis 1", "Modell", "Dirichlet-Verteilung um die Hauptgewichte, Schärfe 10")
    spalte("rang_p05_andere_gewichte", "Rang", "Platz bei anderen Gewichtungen, 5. Perzentil", "Platz", "Modell")
    spalte("rang_p95_andere_gewichte", "Rang", "Platz bei anderen Gewichtungen, 95. Perzentil", "Platz", "Modell")
    spalte("esi_phl", "Rang", "Earth Similarity Index des PHL aus Einstrahlung und Radius, nur zum Vergleich", "0 bis 1", "abgeleitet",
           "aus Katalogwerten; geht nicht in die Bewertung ein")

    # ------------------------------------------------------------ Hinweise und Shortlist-Stufe
    rangfaehig = a["klasse"].isin(["kandidat", "eher_nicht"])
    a["grenzfall_kandidat"] = rangfaehig & ((a["chance"] - 0.5).abs() < 2 * a["chance_standardfehler"])
    hinweise = {
        "umstritten": a["umstritten"],
        "einstrahlung_widerspruch": a["einstrahlung_widerspruch"],
        "exzentrizitaet_unbekannt": a["exzentrizitaet_herkunft"].isin(["fehlt", "null_ohne_fehler"]),
        "nur_mindestmasse": a["masse_herkunft"] == "mindestmasse",
        "standardfehler_genutzt": d["standardfehler_genutzt"].notna(),
        "dichte_unplausibel": a["dichte_unplausibel"],
        "grenzfall_kandidat": a["grenzfall_kandidat"],
        "qualitaet_nicht_belastbar": rangfaehig & ~a["qualitaet_belastbar"],
    }
    a["datenhinweise"] = [";".join(k for k, v in hinweise.items() if v.iat[i]) for i in range(len(a))]
    kern = (rangfaehig & (a["kandidat_in_szenarien"] == 3) & ~a["umstritten"] & ~a["einstrahlung_widerspruch"]
            & (a["entfernung_herkunft"] != "fehlt") & ~a["grenzfall_kandidat"])
    erweitert = (a["klasse"] == "kandidat") & ~kern
    beobachten = rangfaehig & (a["klasse"] != "kandidat") & (a["chance_grosszuegig"] >= 0.5)
    a["shortlist_stufe"] = np.select([kern, erweitert, beobachten], ["A_kern", "B_erweitert", "C_beobachten"], default="")
    gruende = []
    for i in range(len(a)):
        r = a.iloc[i]
        if r["shortlist_stufe"] == "A_kern":
            gruende.append("Kandidat in allen drei Gesteinsannahmen, keine Datenwarnung")
        elif r["shortlist_stufe"] == "B_erweitert":
            g = []
            if r["kandidat_in_szenarien"] < 3:
                g.append("nicht in der strengen Gesteinsannahme")
            if r["umstritten"]:
                g.append("Existenz umstritten")
            if r["einstrahlung_widerspruch"]:
                g.append("Einstrahlung widersprüchlich")
            if r["grenzfall_kandidat"]:
                g.append("Chance innerhalb des Zufallsfehlers um 0,5")
            gruende.append("Kandidat in der Basis; " + ", ".join(g))
        elif r["shortlist_stufe"] == "C_beobachten":
            gruende.append("Kandidat nur in der großzügigen Gesteinsannahme")
        else:
            gruende.append("")
    a["shortlist_begruendung"] = gruende
    spalte("grenzfall_kandidat", "Shortlist", "Chance liegt innerhalb des doppelten Zufallsfehlers um 0,5", "wahr/falsch", "Kennzeichen")
    spalte("datenhinweise", "Shortlist", "Alle Warnungen zu diesem Planeten, durch Semikolon getrennt", art="Kennzeichen",
           hinweis="umstritten · einstrahlung_widerspruch · exzentrizitaet_unbekannt · nur_mindestmasse · standardfehler_genutzt · "
           "dichte_unplausibel · grenzfall_kandidat · qualitaet_nicht_belastbar")
    spalte("shortlist_stufe", "Shortlist", "A_kern · B_erweitert · C_beobachten · leer", art="Festlegung",
           hinweis="Vorschlag. A: Kandidat in allen drei Gesteinsannahmen, nicht umstritten, Einstrahlung ohne Widerspruch, Entfernung bekannt, "
           "kein Grenzfall. B: Kandidat in der Basis, aber nicht A. C: Kandidat nur in der großzügigen Annahme.")
    spalte("shortlist_begruendung", "Shortlist", "Warum der Planet in dieser Stufe steht", art="Festlegung")

    # ------------------------------------------------------------ Prüfen und schreiben
    fehlt = [c for c in a.columns if c not in W]
    zuviel = [c for c in W if c not in a.columns]
    if fehlt or zuviel:
        sys.exit(f"Datenwörterbuch passt nicht: ohne Eintrag {fehlt}, ohne Spalte {zuviel}")
    if a["planet"].duplicated().any():
        sys.exit("Planetennamen nicht eindeutig")
    ok = a["chance"].notna() & a["qualitaet_mittel"].notna()
    abw = (a.loc[ok, "chance"] * a.loc[ok, "qualitaet_mittel"] - a.loc[ok, "erwartungswert"]).abs().max()
    if abw > 0.05:
        sys.exit(f"chance × qualitaet_mittel weicht vom Erwartungswert ab: {abw}")
    stufen = a["shortlist_stufe"].replace("", np.nan)
    a = a.assign(_s=stufen).sort_values(["_s", "erwartungswert", "p_ausschluss", "planet"],
                                        ascending=[True, False, True, True], na_position="last").drop(columns="_s")
    AUS.mkdir(exist_ok=True)
    a.to_csv(AUS / "planeten_analyse.csv", index=False, encoding="utf-8", float_format="%.6g")

    kern_spalten = ["shortlist_stufe", "planet", "stern", "entfernung_lj", "entfernung_lj_min", "entfernung_lj_max", "entfernung_klasse",
                    "sternklasse", "klasse", "chance", "chance_streng", "chance_grosszuegig", "kandidat_in_szenarien",
                    "qualitaet_mittel", "qualitaet_p05", "qualitaet_p95", "erwartungswert", "erwartungswert_ohne_atmosphaere",
                    "erwartungswert_min", "erwartungswert_max", "rang", "rang_ohne_atmosphaere", "rang_bester", "rang_schlechtester",
                    "anteil_top10_andere_gewichte", "datenlage", "schwerkraft_gemessen", "schwerkraft_g_median", "schwerkraft_g_p05",
                    "schwerkraft_g_p95", "radius_re_median", "masse_me_median", "einstrahlung_mittel_median", "p_felsig",
                    "note_klima", "note_atmosphaere", "note_schwerkraft", "note_bahn", "note_stern",
                    "gezeitenbindung_wahrscheinlich", "umstritten", "groesstes_risiko", "datenhinweise", "shortlist_begruendung"]
    kurz = a.loc[a["shortlist_stufe"] != "", kern_spalten]
    kurz.to_csv(AUS / "shortlist_grundlage.csv", index=False, encoding="utf-8", float_format="%.4g")
    kurz.to_csv(AUS / "shortlist_grundlage_de.csv", index=False, encoding="utf-8-sig", sep=";", decimal=",", float_format="%.4g")

    # Szenarien im langen Format
    rf = a[a["klasse"].isin(["kandidat", "eher_nicht"])]
    zeilen = []
    for gestein, suf in [("streng", "_streng"), ("basis", ""), ("grosszuegig", "_grosszuegig")]:
        for atm, ecol in [("mit", "erwartungswert" + suf), ("ohne", "erwartungswert_ohne_atmosphaere" + suf)]:
            t = pd.DataFrame({"planet": rf["planet"], "entfernung_lj": rf["entfernung_lj"], "gesteinsannahme": gestein,
                              "atmosphaerennote": atm, "chance": rf["chance" + suf], "erwartungswert": rf[ecol]})
            t["kandidat"] = t["chance"] >= 0.5
            t["rang"] = t["erwartungswert"].rank(ascending=False, method="min")
            zeilen.append(t)
    lang = pd.concat(zeilen, ignore_index=True).sort_values(["planet", "gesteinsannahme", "atmosphaerennote"])
    lang.to_csv(AUS / "szenarien_lang.csv", index=False, encoding="utf-8", float_format="%.5g")

    wb = pd.DataFrame([(c, *W[c]) for c in a.columns], columns=["spalte", "gruppe", "bedeutung", "einheit", "art", "hinweis"])
    wb.to_csv(AUS / "datenwoerterbuch.csv", index=False, encoding="utf-8")

    # ------------------------------------------------------------ Ausgabe
    pd.set_option("display.width", 250, "display.max_columns", 30, "display.max_rows", 80)
    print(f"planeten_analyse.csv: {len(a)} Planeten, {a.shape[1]} Spalten · Datenwörterbuch vollständig")
    print("Shortlist-Stufen:", a["shortlist_stufe"].replace("", "(keine)").value_counts().to_dict())
    print("Kandidat in wie vielen Gesteinsannahmen:", rf["kandidat_in_szenarien"].value_counts().sort_index().to_dict(),
          "| Kandidaten streng/basis/großzügig:", int((rf["chance_streng"] >= .5).sum()), int((rf["chance"] >= .5).sum()),
          int((rf["chance_grosszuegig"] >= .5).sum()))
    print("Entfernung: fehlt bei", int((a["entfernung_herkunft"] == "fehlt").sum()), "von", len(a),
          "| in der Shortlist-Grundlage fehlt bei", int(kurz["entfernung_lj"].isna().sum()))
    print(kurz[kurz["shortlist_stufe"] != "C_beobachten"][["shortlist_stufe", "planet", "entfernung_lj", "chance_streng", "chance",
          "chance_grosszuegig", "erwartungswert", "erwartungswert_min", "erwartungswert_max", "rang_bester", "rang_schlechtester",
          "schwerkraft_gemessen", "datenhinweise"]].round(2).to_string(index=False))
    print("A_kern nach Entfernung:", kurz[kurz["shortlist_stufe"] == "A_kern"]["entfernung_klasse"].value_counts().to_dict())


if __name__ == "__main__":
    main()
