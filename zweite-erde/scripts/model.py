#!/usr/bin/env python3
"""Bewertung, Ausschlusskriterien und Unsicherheitsmodell für „Zweite Erde“.

    python3 -I zweite-erde/scripts/model.py

Liest   data/planeten.csv, data/kriterien_quellen.json, data/annahmen.json, data/referenz_sonnensystem.csv
Schreibt data/bewertung.csv  (eine Zeile je Planet) und data/ergebnis.json (Kennzahlen für Text und Diagramme)

Gedanke in drei Stufen:

  1. Ausschluss.  Sechs Kriterien, jedes mit Grenzwert und Quelle: ungeeigneter Stern, kein fester Boden,
     zu heiß, zu kalt, Schwerkraft über 4 g, luftlos. Ein Planet ist „sicher ausgeschlossen“, wenn er in
     mindestens 95 % der Ziehungen an mindestens einem Kriterium scheitert.
  2. Bewertung.   Für alles, was nicht scheitert: fünf Teilnoten zwischen 0 und 1 (Klima, Atmosphäre,
     Schwerkraft, Bahn, Stern), verbunden als gewichtetes geometrisches Mittel. Die Erde ergibt 100.
  3. Unsicherheit. Jede Größe wird je Planet 4000-mal gezogen: Messwerte aus ihren Fehlerbalken, eine vom
     Archiv nur geschätzte Masse oder ein geschätzter Radius aus einer Masse-Radius-Beziehung mit Streuung,
     getrennt für Gesteins- und Gasplaneten. Daraus folgen
         Chance        = Anteil der Ziehungen ohne Ausschluss,
         Qualität      = Note der Ziehungen ohne Ausschluss (Median, 5. und 95. Perzentil),
         Erwartungswert = Mittel über alle Ziehungen, ausgeschlossene zählen 0.

Es gibt keinen einzigen Planeten außer der Erde, von dem wir wissen, dass Menschen dort leben können. Ein
Modell, das Bewohnbarkeit aus Daten „lernt“, ist deshalb nicht möglich. Dieses Modell rechnet stattdessen
aus, wie sicher die veröffentlichten Grenzwerte bei der heutigen Messgenauigkeit über- oder unterschritten
sind. Fester Startwert, gleiche Eingabe ergibt gleiche Ausgabe.
"""
import copy
import json
import sys
import warnings
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

KRITERIEN = ["stern", "kein_fester_boden", "zu_heiss", "zu_kalt", "schwerkraft", "luftlos"]
TEILNOTEN = ["klima", "atmosphaere", "schwerkraft", "bahn", "stern"]
T_SONNE = 5772.0


# ------------------------------------------------------------------ Eingaben
def lade_parameter():
    quellen = {e["id"]: e for e in json.loads((DATA / "kriterien_quellen.json").read_text(encoding="utf-8"))}
    ann = json.loads((DATA / "annahmen.json").read_text(encoding="utf-8"))
    return quellen, ann


def referenz_als_planeten(pfad):
    """Körper des Sonnensystems in das Spaltenschema von planeten.csv bringen (ohne Messfehler)."""
    r = pd.read_csv(pfad)
    d = pd.DataFrame({
        "pl_name": r["koerper"], "hostname": "Sonne",
        "pl_rade": r["radius_erde"], "pl_bmasse": r["masse_erde"],
        "radius_herkunft": "gemessen", "masse_herkunft": "gemessen",
        "radius_ist_grenzwert": False, "masse_ist_grenzwert": False, "pl_bmasselim": 0.0,
        "einstrahlung_erde": 1.0 / r["halbachse_au"] ** 2, "einstrahlung_erde_herkunft": "berechnet",
        "st_teff": T_SONNE, "st_mass": 1.0, "leuchtkraft_sonne": 1.0,
        "pl_orbeccen": r["exzentrizitaet"], "pl_orbeccenlim": 0.0, "stern_besonders": "",
    })
    for c in ["pl_radeerr1", "pl_radeerr2", "pl_bmasseerr1", "pl_bmasseerr2", "pl_insolerr1", "pl_insolerr2",
              "st_tefferr1", "st_tefferr2", "pl_orbeccenerr1", "pl_orbeccenerr2"]:
        d[c] = 0.0
    return d, r


# ------------------------------------------------------------------ Physik
def s_eff(k, teff):
    """Kopparapu et al. 2014: Einstrahlung an einer Grenze der habitablen Zone (Erde = 1)."""
    t = teff - 5780.0
    return k["S_eff_sonne"] + k["a"] * t + k["b"] * t ** 2 + k["c"] * t ** 3 + k["d"] * t ** 4


def hz_grenzen(hz, teff, masse):
    """Vier Grenzen: innen optimistisch/konservativ, außen konservativ/optimistisch."""
    lo, hi = hz["gueltig_teff_k"]
    t = np.clip(teff, lo, hi)
    innen_opt = s_eff(hz["recent_venus"], t)
    aussen_kons = s_eff(hz["maximum_greenhouse"], t)
    aussen_opt = s_eff(hz["early_mars"], t)
    # Runaway Greenhouse hängt von der Planetenmasse ab (0,1 / 1 / 5 Erdmassen), dazwischen linear in log M
    lm = np.clip(np.log10(np.where(np.isfinite(masse) & (masse > 0), masse, 1.0)), -1.0, np.log10(5.0))
    r01, r1, r5 = (s_eff(hz[k], t) for k in ("runaway_greenhouse_0_1_me", "runaway_greenhouse_1_me",
                                               "runaway_greenhouse_5_me"))
    innen_kons = np.where(lm <= 0, r01 + (r1 - r01) * (lm + 1.0), r1 + (r5 - r1) * lm / np.log10(5.0))
    return innen_opt, innen_kons, aussen_kons, aussen_opt


def lebensdauer_gyr(m):
    """Hauptreihen-Lebensdauer nach Loeb et al. 2016 (drei Massenbereiche)."""
    return np.where(m >= 0.75, 10.0 * m ** -2.5, np.where(m >= 0.25, 7.6 * m ** -3.5, 53.0 * m ** -2.1))


def esi_phl(s, r):
    """Zwei-Parameter-ESI des PHL (Einstrahlung, Radius), nur als Vergleichszahl."""
    return 1.0 - np.sqrt(0.5 * (((s - 1.0) / (s + 1.0)) ** 2 + ((r - 1.0) / (r + 1.0)) ** 2))


# ------------------------------------------------------------------ Ziehen
def fehler(d, spalte, rel_std, ohne_fehler):
    """Plus- und Minusfehler je Planet; wo das Archiv keinen nennt: rel_std · Wert. Liefert auch ein Flag."""
    v = d[spalte].to_numpy(float)
    if ohne_fehler:
        z = np.zeros_like(v)
        return z, z, np.zeros(len(v), bool)
    e1 = d[spalte + "err1"].to_numpy(float)
    e2 = -d[spalte + "err2"].to_numpy(float)
    fehlt = ~(np.isfinite(e1) & np.isfinite(e2) & (e1 > 0) & (e2 > 0))
    e1 = np.where(fehlt, rel_std * np.abs(v), e1)
    e2 = np.where(fehlt, rel_std * np.abs(v), e2)
    return e1, e2, fehlt & np.isfinite(v)


def zweiteilig_normal(rng, v, e_plus, e_minus, n):
    """Zweiteilige Normalverteilung: oberhalb des Werts mit dem Plusfehler, unterhalb mit dem Minusfehler."""
    z = rng.standard_normal((len(v), n))
    return v[:, None] + np.where(z > 0, z * e_plus[:, None], z * e_minus[:, None])


def simuliere(d, quellen, ann, rng, n, ohne_fehler=False, gewichte=None, erw_gewichte=None):
    """Zieht n Fassungen jedes Planeten und wertet Ausschluss und Teilnoten aus. Liefert ein DataFrame.

    gewichte (K×5) und erw_gewichte (Liste): wenn gesetzt, wird je Gewichtsvektor der Erwartungswert je Planet
    gerechnet (mit derselben Formel, je Ziehung) und als Feld Planet×K an die Liste gehängt."""
    P = len(d)
    g_ann, sf, tn, aus = ann["gestein"], ann["standardfehler"], ann["teilnoten"], ann["ausschluss"]
    hz = quellen["hz_kopparapu2014"]["werte"]

    def sp(name, default=np.nan):
        return d[name].to_numpy(float) if name in d else np.full(P, default)

    # ---------- Fall je Planet: was ist gemessen?
    r_wert, m_wert = sp("pl_rade"), sp("pl_bmasse")
    rh, mh = d["radius_herkunft"].to_numpy(str), d["masse_herkunft"].to_numpy(str)
    r_ok = (rh == "gemessen") & ~d["radius_ist_grenzwert"].to_numpy(bool) & np.isfinite(r_wert)
    m_lim = np.nan_to_num(sp("pl_bmasselim", 0.0))
    re1, re2, r_std = fehler(d, "pl_rade", sf["radius_rel"], ohne_fehler)
    me1, me2, m_std = fehler(d, "pl_bmasse", sf["masse_rel"], ohne_fehler)
    with np.errstate(all="ignore"):
        signal = np.where(me2 > 0, m_wert / me2, np.inf)
    # Mindestmasse eines Transitplaneten ist praktisch die wahre Masse (Bahn von der Kante gesehen)
    m_gemessen = np.isin(mh, ["gemessen", "msini"]) & (m_lim == 0) & np.isfinite(m_wert)
    m_stark = m_gemessen & (signal >= g_ann["masse_messung_ab_signal_rausch"])
    fall = np.where(r_ok & m_stark, "A", np.where(r_ok, "B", np.where(m_gemessen, "C", "D")))
    ist_msini = (mh == "msini") & (fall == "C")

    R = zweiteilig_normal(rng, r_wert, re1, re2, n)
    R = np.maximum(R, 0.05 * r_wert[:, None])
    M = zweiteilig_normal(rng, m_wert, me1, me2, n)
    M = np.maximum(M, 0.05 * m_wert[:, None])
    # Mindestmasse: zufällige Bahnneigung, cos i gleichverteilt
    sin_i = np.maximum(np.sqrt(1.0 - rng.random((P, n)) ** 2), 0.1)
    M = np.where(ist_msini[:, None], M / sin_i, M)

    fA, fB, fC, fD = (fall == k for k in "ABCD")
    u = rng.random((P, n))
    z1 = rng.standard_normal((P, n))
    of, ov, st = g_ann["otegi_felsig"], g_ann["otegi_volatil"], g_ann["streuung_log10_radius"]
    r_max, m_max = aus["kein_fester_boden"]["radius_max_re"], aus["kein_fester_boden"]["masse_max_me"]

    with np.errstate(all="ignore"):
        # --- Fall A: beide gemessen, Dichte entscheidet
        rho = g_ann["dichte_erde_g_cm3"] * M / R ** 3
        pg = g_ann["p_felsig_gemessen"]
        d0, d1 = pg["dichte_rampe_g_cm3"]
        # Radius-Überschuss über der Gesteinslinie, in Streubreiten
        ueber = (np.log10(R) - np.log10(g_ann["otegi_felsig"]["R_von_M"][0] * M ** g_ann["otegi_felsig"]["R_von_M"][1])) \
            / g_ann["streuung_log10_radius"]["felsig"]
        p_linie = 1.0 / (1.0 + np.exp(np.clip((ueber - pg["radius_ueberschuss_mitte_sigma"])
                                              / pg["radius_ueberschuss_breite_sigma"], -50, 50)))
        p_a = np.clip((rho - d0) / (d1 - d0), 0.0, 1.0) * p_linie * (R <= r_max) * (M <= m_max)
        hart_a = ((rho < aus["kein_fester_boden"]["dichte_unter_g_cm3"]) & (R > aus["kein_fester_boden"]["und_radius_ueber_re"])) \
            | (R > r_max) | (M > m_max)
        hart_b = R > r_max
        hart_c = M > m_max
        kein_boden_hart = np.where(fA[:, None], hart_a, np.where(fB[:, None], hart_b, np.where(fC[:, None], hart_c, False)))
        # --- Fall B: nur Radius gemessen
        pr = g_ann["p_felsig_radius"]
        p_b = 1.0 / (1.0 + np.exp((R - pr["mitte_re"]) / pr["breite_re"])) * (R <= r_max)
        # --- Fall C: nur Masse bekannt
        pm = g_ann["p_felsig_masse"]
        p_c = 1.0 / (1.0 + np.exp((np.log10(M) - np.log10(pm["mitte_me"])) / pm["breite_dex"])) * (M <= m_max)
        p_felsig = np.where(fA[:, None], p_a, np.where(fB[:, None], p_b, np.where(fC[:, None], p_c, np.nan)))
        felsig = u < np.nan_to_num(p_felsig)

        # Masse aus Radius (Fall B)
        lr = np.log10(R)
        m_fels_mitte = of["M_von_R"][0] * R ** of["M_von_R"][1]
        m_fels = m_fels_mitte * 10 ** (z1 * st["felsig"] * of["M_von_R"][1])
        m_vol = ov["M_von_R"][0] * R ** ov["M_von_R"][1] * 10 ** (z1 * st["volatil"] * ov["M_von_R"][1])
        m_vol = np.minimum(m_vol, m_fels_mitte)          # Gasplanet ist leichter als Gestein gleicher Größe
        m_vol = np.where(R > g_ann["radius_plateau_ab_re"], np.nan, m_vol)   # Riesen: Radius sagt nichts über Masse
        m_b = np.where(felsig, m_fels, m_vol)
        # schwach gemessene Masse oder Obergrenze begrenzt die Schätzung nach oben
        deckel = np.where(m_lim == 1, m_wert, np.where(m_gemessen, m_wert + 3.0 * me1, np.inf))
        deckel = np.where(np.isfinite(deckel), deckel, np.inf)
        m_b = np.minimum(m_b, deckel[:, None])

        # Radius aus Masse (Fall C)
        lm = np.log10(M)
        r_fels_mitte = of["R_von_M"][0] * M ** of["R_von_M"][1]
        r_fels = r_fels_mitte * 10 ** (z1 * st["felsig"])
        r_vol = ov["R_von_M"][0] * M ** ov["R_von_M"][1] * 10 ** (z1 * st["volatil"])
        r_vol = np.maximum(r_vol, r_fels_mitte)          # Gasplanet ist größer als Gestein gleicher Masse
        rg = g_ann["riese_radius_von_masse_log10"]
        r_riese = 10 ** (rg["achsenabschnitt"] + rg["steigung"] * lm + z1 * st["riese"])
        r_c = np.where(felsig, r_fels, np.where(M > ov["gueltig_bis_me"], r_riese, r_vol))

    M = np.where(fB[:, None], m_b, np.where(fD[:, None], np.nan, M))
    R = np.where(fC[:, None], r_c, np.where(fD[:, None], np.nan, R))
    del u, z1, m_fels, m_vol, m_b, r_fels, r_vol, r_riese, r_c, p_a, p_b, p_c, rho, sin_i, ueber, p_linie

    with np.errstate(all="ignore"):
        grav = M / R ** 2
        v_esc = np.sqrt(M / R)
        dichte = g_ann["dichte_erde_g_cm3"] * M / R ** 3

    # ---------- Stern und Bahn
    s_wert = sp("einstrahlung_erde")
    if ohne_fehler:
        se1 = se2 = np.zeros(P)
        s_std = np.zeros(P, bool)
    else:
        e1, e2 = sp("pl_insolerr1"), -sp("pl_insolerr2")
        da = np.isfinite(e1) & np.isfinite(e2) & (e1 > 0) & (e2 > 0)
        s_std = ~da & np.isfinite(s_wert)
        boden = sf["einstrahlung_rel_mindestens"] * s_wert
        se1 = np.where(da, np.maximum(e1, boden), sf["einstrahlung_rel"] * s_wert)
        se2 = np.where(da, np.maximum(e2, boden), sf["einstrahlung_rel"] * s_wert)
    S = np.maximum(zweiteilig_normal(rng, s_wert, se1, se2, n), 0.05 * s_wert[:, None])

    t_wert = sp("st_teff")
    if ohne_fehler:
        T = np.repeat(t_wert[:, None], n, axis=1)
    else:
        te1, te2 = sp("st_tefferr1"), -sp("st_tefferr2")
        tda = np.isfinite(te1) & np.isfinite(te2) & (te1 > 0) & (te2 > 0)
        T = zweiteilig_normal(rng, t_wert, np.where(tda, te1, sf["teff_k"]), np.where(tda, te2, sf["teff_k"]), n)

    e_wert = np.nan_to_num(sp("pl_orbeccen"), nan=0.0)
    e_lim = np.nan_to_num(sp("pl_orbeccenlim", 0.0))
    if ohne_fehler:
        E = np.repeat(e_wert[:, None], n, axis=1)
    else:
        ee1, ee2 = sp("pl_orbeccenerr1"), -sp("pl_orbeccenerr2")
        eda = np.isfinite(ee1) & np.isfinite(ee2)
        std = np.where(e_wert > 0, sf["exzentrizitaet_abs"], 0.0)
        E = zweiteilig_normal(rng, e_wert, np.where(eda, ee1, std), np.where(eda, ee2, std), n)
        E = np.where((e_lim == 1)[:, None], rng.random((P, n)) * e_wert[:, None], E)   # Obergrenze: gleichverteilt
    E = np.clip(E, 0.0, 0.95)
    S_mittel = S / np.sqrt(1.0 - E ** 2)       # über die Bahn gemittelte Einstrahlung

    lum = sp("leuchtkraft_sonne")
    m_stern = sp("st_mass")
    besonders = d["stern_besonders"].fillna("").to_numpy(str)

    # ---------- Ausschlusskriterien je Ziehung (fehlende Angabe = Kriterium nicht prüfbar = kein Ausschluss)
    innen_opt, innen_kons, aussen_kons, aussen_opt = hz_grenzen(hz, T, M)
    ks = aus["stern"]
    with np.errstate(all="ignore"):
        K = {
            "stern": np.isin(besonders, ks["besondere_sterne"])[:, None] | (T > ks["teff_max_k"]) | (T < ks["teff_min_k"]),
            "kein_fester_boden": kein_boden_hart,
            "zu_heiss": S_mittel > innen_opt,
            "zu_kalt": S_mittel < aussen_opt,
            "schwerkraft": grav > aus["schwerkraft"]["g_max"],
            "luftlos": S_mittel > aus["luftlos"]["sicherheitsfaktor"] * aus["luftlos"]["normierung_erdeinheiten"] * v_esc ** 4,
        }
    ko_hart = np.zeros((P, n), bool)        # harte Grenzen: nur sie führen zu „sicher ausgeschlossen“
    for k in KRITERIEN:
        ko_hart |= K[k]
    ko = ko_hart | (~felsig & ~fD[:, None])  # dazu die Grauzone: wahrscheinlich kein Gestein

    # ---------- Teilnoten je Ziehung
    rand = tn["klima"]["note_am_rand_der_optimistischen_zone"]
    with np.errstate(all="ignore"):
        warm = 1.0 + (S_mittel - innen_kons) / (innen_opt - innen_kons) * (rand - 1.0)
        kalt = 1.0 + (aussen_kons - S_mittel) / (aussen_kons - aussen_opt) * (rand - 1.0)
        n_klima = np.where(S_mittel > innen_kons, warm, np.where(S_mittel < aussen_kons, kalt, 1.0))
        n_klima = np.where((S_mittel > innen_opt) | (S_mittel < aussen_opt), 0.0, n_klima)
        n_klima = np.where(np.isfinite(S_mittel) & np.isfinite(T), n_klima, np.nan)

        at = tn["atmosphaere"]
        log_grenz = at["log10_f0"] + at["steigung_v"] * np.log10(v_esc) + at["steigung_l"] * np.log10(lum)[:, None]
        delta = np.log10(S_mittel) - log_grenz
        n_atm = np.maximum(1.0 / (1.0 + np.exp(np.clip(delta / at["breite_dex"], -50, 50))), at["untergrenze"])
        n_atm = np.where(np.isfinite(delta), n_atm, np.nan)

        gs = tn["schwerkraft_stuetzstellen"]
        n_grav = np.where(np.isfinite(grav), np.interp(np.nan_to_num(grav), gs["g"], gs["note"]), np.nan)

        ba = tn["bahn"]
        es = ba["exzentrizitaet_stuetzstellen"]
        gebunden = np.where(np.isfinite(m_stern), m_stern < ba["gezeitenbindung_sternmasse_unter"],
                            t_wert < ba["gezeitenbindung_teff_unter_k"])
        n_bahn = np.interp(E, es["e"], es["note"]) * np.where(gebunden, ba["gezeitenbindung_faktor"], 1.0)[:, None]

        ls = tn["stern"]["lebensdauer_stuetzstellen_gyr"]
        t_ms = lebensdauer_gyr(m_stern)
        n_stern = np.where(np.isfinite(t_ms), np.interp(np.nan_to_num(t_ms), ls["t"], ls["note"]), 1.0)
        n_stern = np.repeat(n_stern[:, None], n, axis=1)

        N = {"klima": n_klima, "atmosphaere": n_atm, "schwerkraft": n_grav, "bahn": n_bahn, "stern": n_stern}
        w = tn["gewichte"]
        log_n = {k: np.log(np.maximum(N[k], 1e-9)) for k in TEILNOTEN}
        qual = 100.0 * np.exp(sum(w[k] * log_n[k] for k in TEILNOTEN))
        # dieselbe Note ohne Atmosphäre: Gewicht 0, die übrigen Gewichte auf 1 hochgerechnet
        w_oa = {k: (0.0 if k == "atmosphaere" else w[k]) for k in TEILNOTEN}
        qual_oa = 100.0 * np.exp(sum(w_oa[k] / sum(w_oa.values()) * log_n[k] for k in TEILNOTEN))

    # ---------- Zusammenfassen je Planet
    ok = ~ko
    def med(x, maske=None):
        y = np.where(maske, x, np.nan) if maske is not None else x
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            return np.nanmedian(y, axis=1)

    def perz(x, q, maske):
        y = np.where(maske, x, np.nan)
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            return np.nanpercentile(y, q, axis=1)

    erg = pd.DataFrame({"pl_name": d["pl_name"].to_numpy()})
    erg["fall"] = fall
    erg["p_ausschluss"] = ko_hart.mean(axis=1)
    h = n // 2
    erg["p_ausschluss_haelfte_1"] = ko_hart[:, :h].mean(axis=1)
    erg["p_ausschluss_haelfte_2"] = ko_hart[:, h:].mean(axis=1)
    for k in KRITERIEN:
        erg["p_" + k] = K[k].mean(axis=1)
    erg["chance"] = 1.0 - ko.mean(axis=1)
    erg["qualitaet"] = med(qual, ok)
    erg["qualitaet_p05"] = perz(qual, 5, ok)
    erg["qualitaet_p95"] = perz(qual, 95, ok)
    def erwartung(q):
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            return np.nanmean(np.where(ko, 0.0, q), axis=1)

    erg["erwartungswert"] = erwartung(qual)
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        erg["qualitaet_mittel"] = np.nanmean(np.where(ok, qual, np.nan), axis=1)   # Chance × dies = Erwartungswert
    erg["ziehungen"] = n
    erg["ziehungen_ohne_ausschluss"] = ok.sum(axis=1)
    erg["erwartungswert_ohne_atmosphaerennote"] = erwartung(qual_oa)
    erg["qualitaet_ohne_atmosphaerennote"] = med(qual_oa, ok)
    if gewichte is not None:
        erw_gewichte.append(np.stack([erwartung(100.0 * np.exp(sum(wj[i] * log_n[k] for i, k in enumerate(TEILNOTEN))))
                                      for wj in gewichte], axis=1))
    for k in TEILNOTEN:
        erg["note_" + k] = med(N[k], ok)
    erg["p_felsig"] = np.where(fD, np.nan, felsig.mean(axis=1))
    dm = med(dichte)
    erg["dichte_unplausibel"] = fA & (dm > g_ann["dichte_unplausibel_ab_g_cm3"]) & (m_wert < g_ann["dichte_unplausibel_bis_masse_me"])
    for name, arr in [("radius_re", R), ("masse_me", M), ("schwerkraft_g", grav), ("dichte_g_cm3", dichte),
                      ("fluchtgeschw_erde", v_esc), ("einstrahlung_mittel", S_mittel)]:
        erg[name + "_median"] = med(arr)
    alle = np.ones_like(ko)
    for name, arr in [("radius_re", R), ("masse_me", M), ("schwerkraft_g", grav), ("einstrahlung_mittel", S_mittel)]:
        erg[name + "_p05"] = perz(arr, 5, alle)
        erg[name + "_p95"] = perz(arr, 95, alle)
    erg["p_schwerkraft_ueber_2g"] = np.where(fD, np.nan, (np.nan_to_num(grav) > 2.0).mean(axis=1))
    erg["hz_innen_optimistisch"] = med(innen_opt)
    erg["hz_innen_konservativ"] = med(innen_kons)
    erg["hz_aussen_konservativ"] = med(aussen_kons)
    erg["hz_aussen_optimistisch"] = med(aussen_opt)
    erg["p_konservative_zone"] = np.where(np.isfinite(s_wert) & np.isfinite(t_wert),
                                          ((S_mittel <= innen_kons) & (S_mittel >= aussen_kons)).mean(axis=1), np.nan)
    erg["gezeitenbindung_wahrscheinlich"] = gebunden
    erg["lebensdauer_stern_gyr"] = t_ms
    erg["standardfehler_genutzt"] = [";".join(n_ for n_, f in (("radius", a), ("masse", b), ("einstrahlung", c)) if f)
                                     for a, b, c in zip(r_std & r_ok, m_std & m_gemessen, s_std)]
    fehlend = []
    for i in range(P):
        f = []
        if fD[i]:
            f.append("radius_und_masse")
        if not np.isfinite(s_wert[i]):
            f.append("einstrahlung")
        if not np.isfinite(t_wert[i]):
            f.append("sterntemperatur")
        if not np.isfinite(lum[i]):
            f.append("leuchtkraft")
        fehlend.append(";".join(f))
    erg["fehlende_angaben"] = fehlend
    return erg


def einordnen(erg, ann):
    """Klasse, Gründe und Hauptgrund je Planet."""
    sicher, kand = ann["lauf"]["schwelle_sicher"], ann["lauf"]["schwelle_kandidat"]
    physikalisch = [k for k in KRITERIEN if ann["ausschluss"][k]["art"] == "physikalisch"]
    p = erg[["p_" + k for k in KRITERIEN]].to_numpy()
    klasse, gruende, haupt, nur_meth = [], [], [], []
    for i in range(len(erg)):
        sg = [k for j, k in enumerate(KRITERIEN) if p[i, j] >= sicher]
        gruende.append(";".join(sg))
        # größtes Risiko: härtestes Kriterium oder die Grauzone „wahrscheinlich kein Gestein“
        pf = erg["p_felsig"].iat[i]
        risiken = dict(zip(KRITERIEN, p[i]))
        if np.isfinite(pf):
            risiken["wahrscheinlich_kein_gestein"] = 1.0 - pf
        groesstes = max(risiken, key=risiken.get)
        haupt.append(groesstes if risiken[groesstes] >= 0.05 else "")     # unter 5 % nennen wir kein Risiko
        pa = erg["p_ausschluss"].iat[i]
        if pa >= sicher:
            klasse.append("sicher_ausgeschlossen")
        elif erg["fehlende_angaben"].iat[i]:
            klasse.append("nicht_bewertbar")
        elif erg["chance"].iat[i] >= kand:
            klasse.append("kandidat")
        else:
            klasse.append("eher_nicht")
        nur_meth.append(klasse[-1] == "sicher_ausgeschlossen" and not any(k in physikalisch for k in sg)
                        and all(erg["p_" + k].iat[i] < kand for k in physikalisch))
    erg["klasse"] = klasse
    erg["sichere_gruende"] = gruende
    erg["anzahl_sichere_gruende"] = [len(g.split(";")) if g else 0 for g in gruende]
    erg["groesstes_risiko"] = haupt
    erg["nur_methodisch_ausgeschlossen"] = nur_meth
    unbewertbar = erg["klasse"] == "nicht_bewertbar"
    for c in ["chance", "qualitaet", "qualitaet_p05", "qualitaet_p95", "erwartungswert", "qualitaet_mittel",
              "erwartungswert_ohne_atmosphaerennote", "qualitaet_ohne_atmosphaerennote"]:
        erg.loc[unbewertbar, c] = np.nan
    return erg


def in_teilen(d, quellen, ann, startwert, n, **kw):
    """Simuliert in Stücken, damit der Speicher reicht. Gleicher Startwert = gleiche Zufallszahlen."""
    rng = np.random.default_rng(startwert)
    schritt = max(1, 800_000 // n)
    return pd.concat([simuliere(d.iloc[i:i + schritt].reset_index(drop=True), quellen, ann, rng, n, **kw)
                      for i in range(0, len(d), schritt)], ignore_index=True)


def mit_gesteinskurve(ann, sz):
    """Kopie der Annahmen mit anderer Mitte der Gesteinskurven (Szenario streng oder großzügig)."""
    b = copy.deepcopy(ann)
    b["gestein"]["p_felsig_radius"]["mitte_re"] = sz["radius_mitte_re"]
    b["gestein"]["p_felsig_masse"]["mitte_me"] = sz["masse_mitte_me"]
    return b


# ------------------------------------------------------------------ Lauf
def main():
    quellen, ann = lade_parameter()
    lauf = ann["lauf"]
    d = pd.read_csv(DATA / "planeten.csv", low_memory=False)

    # ---------- Stufe 1: alle Planeten
    grob = in_teilen(d, quellen, ann, lauf["startwert"], lauf["ziehungen"])

    # ---------- Stufe 2: wer nicht praktisch sicher ausgeschlossen ist, mit mehr Ziehungen und in drei Szenarien
    offen = (grob["p_ausschluss"] < lauf["fein_bis_p_ausschluss"]).to_numpy()
    d_fein = d[offen].reset_index(drop=True)
    rb, w0 = ann["robustheit"], ann["teilnoten"]["gewichte"]
    W = np.random.default_rng(lauf["startwert"] + 1).dirichlet(
        np.array([w0[k] for k in TEILNOTEN]) * rb["dirichlet_schaerfe"], rb["gewichte_ziehungen"])
    erw_w = []
    fein = in_teilen(d_fein, quellen, ann, lauf["startwert"] + 3, lauf["ziehungen_fein"], gewichte=W, erw_gewichte=erw_w)
    erw_w = pd.DataFrame(np.vstack(erw_w), index=fein["pl_name"])
    for name in ("streng", "grosszuegig"):
        sz = in_teilen(d_fein, quellen, mit_gesteinskurve(ann, ann["szenarien"][name]), lauf["startwert"] + 3,
                       lauf["ziehungen_fein"])
        for c in ("p_felsig", "chance", "erwartungswert", "erwartungswert_ohne_atmosphaerennote"):
            fein[f"{c}_{name}"] = sz[c].to_numpy()
    erg = pd.concat([grob[~offen], fein], ignore_index=True)
    erg = einordnen(erg, ann)
    unbewertbar = erg["klasse"] == "nicht_bewertbar"
    sz_spalten = [c for c in erg.columns if c.endswith(("_streng", "_grosszuegig"))]
    erg.loc[unbewertbar, [c for c in sz_spalten if not c.startswith("p_felsig")]] = np.nan

    # Stammdaten und Vergleichszahl dazu
    stamm = d[["pl_name", "hostname", "discoverymethod", "disc_year", "sy_dist", "st_teff", "sternklasse",
               "stern_besonders", "radius_herkunft", "masse_herkunft", "mr_unabhaengig", "pl_rade", "pl_bmasse",
               "einstrahlung_erde", "pl_orbper", "pl_orbeccen", "pl_controv_flag", "cb_flag", "sy_snum",
               "nach_freeze"]].copy()
    stamm["esi_phl"] = esi_phl(d["einstrahlung_erde"], d["pl_rade"])
    erg = stamm.merge(erg, on="pl_name", validate="one_to_one")
    erg["im_wettbewerb"] = ~erg["nach_freeze"].astype(bool)
    erg["datenlage"] = np.select([erg["fall"] == "A", erg["fall"] == "B", erg["fall"] == "C"],
                                 ["radius_und_masse_gemessen", "nur_radius_gemessen", "nur_masse_bekannt"],
                                 default="weder_radius_noch_masse")

    rangfaehig = erg["klasse"].isin(["kandidat", "eher_nicht"]) & erg["im_wettbewerb"]

    # ---------- Robustheit gegen andere Gewichte: Rang je Gewichtsvektor unter den ranglistenfähigen Planeten
    ew = erw_w.loc[erg.loc[rangfaehig, "pl_name"]].to_numpy()            # Planet × Gewichtsvektor
    rang_w = (-ew).argsort(axis=0).argsort(axis=0) + 1
    for c in ("anteil_top10_bei_anderen_gewichten", "rang_p05_bei_anderen_gewichten", "rang_p95_bei_anderen_gewichten"):
        erg[c] = np.nan
    erg.loc[rangfaehig, "anteil_top10_bei_anderen_gewichten"] = (rang_w <= rb["top_n"]).mean(axis=1)
    erg.loc[rangfaehig, "rang_p05_bei_anderen_gewichten"] = np.percentile(rang_w, 5, axis=1)
    erg.loc[rangfaehig, "rang_p95_bei_anderen_gewichten"] = np.percentile(rang_w, 95, axis=1)

    # ---------- Szenarien: Kandidat in wie vielen der drei Gesteinsannahmen, Rang in allen sechs Fassungen
    schwelle_k = lauf["schwelle_kandidat"]
    erg["kandidat_in_szenarien"] = np.where(
        rangfaehig, (erg[["chance_streng", "chance", "chance_grosszuegig"]] >= schwelle_k).sum(axis=1), np.nan)
    sechs = ["erwartungswert", "erwartungswert_ohne_atmosphaerennote", "erwartungswert_streng",
             "erwartungswert_ohne_atmosphaerennote_streng", "erwartungswert_grosszuegig",
             "erwartungswert_ohne_atmosphaerennote_grosszuegig"]
    raenge = erg.loc[rangfaehig, sechs].rank(ascending=False, method="min")
    erg["rang_bester"], erg["rang_schlechtester"] = np.nan, np.nan
    erg.loc[rangfaehig, "rang_bester"] = raenge.min(axis=1)
    erg.loc[rangfaehig, "rang_schlechtester"] = raenge.max(axis=1)
    erg["erwartungswert_min"] = erg[sechs].min(axis=1)
    erg["erwartungswert_max"] = erg[sechs].max(axis=1)
    erg["rang"] = np.nan
    erg.loc[rangfaehig, "rang"] = erg.loc[rangfaehig, "erwartungswert"].rank(ascending=False, method="first")
    erg["rang_ohne_atmosphaerennote"] = np.nan
    erg.loc[rangfaehig, "rang_ohne_atmosphaerennote"] = erg.loc[rangfaehig, "erwartungswert_ohne_atmosphaerennote"] \
        .rank(ascending=False, method="first")
    erg = erg.sort_values(["rang", "p_ausschluss", "pl_name"], na_position="last").reset_index(drop=True)
    erg.to_csv(DATA / "bewertung.csv", index=False, encoding="utf-8", float_format="%.5g")

    # ---------- Probe am Sonnensystem (ohne Messfehler)
    ref_d, ref_roh = referenz_als_planeten(DATA / "referenz_sonnensystem.csv")
    ref = einordnen(simuliere(ref_d, quellen, ann, np.random.default_rng(lauf["startwert"] + 2),
                              lauf["ziehungen"], ohne_fehler=True), ann)
    ref["esi_phl"] = esi_phl(ref_d["einstrahlung_erde"], ref_d["pl_rade"]).to_numpy()
    ref["atmosphaere_tatsaechlich"] = ref_roh["atmosphaere"].to_numpy()
    ref["oberflaechentemp_k"] = ref_roh["oberflaechentemp_k"].to_numpy()

    # ---------- Kennzahlen
    w = erg[erg["im_wettbewerb"]]
    aus = w[w["klasse"] == "sicher_ausgeschlossen"]
    sicher = lauf["schwelle_sicher"]

    def runde(x, s=3):
        return None if x is None or (isinstance(x, float) and not np.isfinite(x)) else round(float(x), s)

    def zeile(r, felder):
        return {f: (runde(r[f]) if isinstance(r[f], (float, np.floating)) else
                    (bool(r[f]) if isinstance(r[f], (bool, np.bool_)) else
                     (int(r[f]) if isinstance(r[f], (int, np.integer)) else r[f]))) for f in felder}

    je_kriterium = {}
    for k in KRITERIEN:
        s = w["p_" + k] >= sicher
        andere = [x for x in KRITERIEN if x != k]
        allein = s & (w[["p_" + x for x in andere]] < 0.5).all(axis=1)
        je_kriterium[k] = {"sicher_verletzt": int(s.sum()),
                           "einziger_grund": int(allein.sum()),
                           "beispiele_einziger_grund": w.loc[allein].sort_values("esi_phl", ascending=False)
                                                        ["pl_name"].head(8).tolist(),
                           "art": ann["ausschluss"][k]["art"], "belegstufe": ann["ausschluss"][k]["belegstufe"]}
    kombis = aus["sichere_gruende"].replace("", "(kein Einzelkriterium über der Schwelle)").value_counts()

    felder_top = ["rang", "pl_name", "hostname", "sternklasse", "sy_dist", "datenlage", "klasse", "chance", "qualitaet",
                  "qualitaet_p05", "qualitaet_p95", "erwartungswert", "p_felsig", "radius_re_median", "masse_me_median",
                  "schwerkraft_g_median", "schwerkraft_g_p05", "schwerkraft_g_p95", "einstrahlung_mittel_median",
                  "note_klima", "note_atmosphaere", "note_schwerkraft", "note_bahn", "note_stern", "esi_phl",
                  "anteil_top10_bei_anderen_gewichten", "rang_ohne_atmosphaerennote", "pl_controv_flag"]
    top = w[w["rang"].notna()].sort_values("rang")
    kand = w[w["klasse"] == "kandidat"]
    bewertet = w[w["klasse"].isin(["kandidat", "eher_nicht"])]

    # ESI gegen unser Urteil: hohe Ähnlichkeit, aber sicher ausgeschlossen
    esi_hoch = w[(w["esi_phl"] >= 0.8)]
    esi_falle = w[(w["esi_phl"] >= 0.6) & (w["klasse"] == "sicher_ausgeschlossen")].sort_values("esi_phl", ascending=False)
    esi_stufen = {str(g): {k: int(v) for k, v in w.loc[w["esi_phl"] >= g, "klasse"].value_counts().items()}
                  for g in (0.6, 0.7, 0.8, 0.9)}
    rs = bewertet[["esi_phl", "erwartungswert"]].dropna()
    spearman = float(rs["esi_phl"].rank().corr(rs["erwartungswert"].rank())) if len(rs) > 2 else None

    grav = w[w["schwerkraft_g_median"].notna()]
    halb = (w["p_ausschluss_haelfte_1"] - w["p_ausschluss_haelfte_2"]).abs()
    strittig = (w["p_ausschluss"] > 0) & (w["p_ausschluss"] < 1)
    se_chance = np.sqrt(w["chance"] * (1 - w["chance"]) / w["ziehungen"])
    nah_50 = w["klasse"].isin(["kandidat", "eher_nicht"]) & ((w["chance"] - schwelle_k).abs() < 2 * se_chance)
    wechsel = int((((w["p_ausschluss_haelfte_1"] >= sicher) != (w["p_ausschluss_haelfte_2"] >= sicher))).sum())

    felder_ref = ["pl_name", "klasse", "sichere_gruende", "chance", "qualitaet", "erwartungswert", "p_felsig",
                  "schwerkraft_g_median", "einstrahlung_mittel_median", "note_klima", "note_atmosphaere",
                  "note_schwerkraft", "note_bahn", "note_stern", "esi_phl", "atmosphaere_tatsaechlich",
                  "oberflaechentemp_k"]
    ergebnis = {
        "stand": {"abruf_utc": json.loads((DATA / "raw" / "abruf.json").read_text(encoding="utf-8"))["abruf_utc"],
                  "planeten_im_archiv": int(len(erg)), "nach_freeze_ausgenommen": int((~erg["im_wettbewerb"]).sum()),
                  "planeten_im_wettbewerb": int(len(w)), "ziehungen": lauf["ziehungen"],
                  "ziehungen_fein": lauf["ziehungen_fein"], "startwert": lauf["startwert"]},
        "szenarien": {"kandidaten_streng": int((bewertet["chance_streng"] >= schwelle_k).sum()),
                      "kandidaten_basis": int((w["klasse"] == "kandidat").sum()),
                      "kandidaten_grosszuegig": int((bewertet["chance_grosszuegig"] >= schwelle_k).sum()),
                      "kandidaten_in_allen_drei": int((w["kandidat_in_szenarien"] == 3).sum()),
                      "annahmen": {k: v for k, v in ann["szenarien"].items() if k in ("streng", "grosszuegig")}},
        "klassen": {k: int(v) for k, v in w["klasse"].value_counts().items()},
        "datenlage": {k: int(v) for k, v in w["datenlage"].value_counts().items()},
        "klassen_nach_datenlage": {f"{a}|{b}": int(v) for (a, b), v in w.groupby(["datenlage", "klasse"]).size().items()},
        "ausschluss": {
            "sicher_ausgeschlossen": int(len(aus)),
            "nur_methodisch": int(aus["nur_methodisch_ausgeschlossen"].sum()),
            "je_kriterium": je_kriterium,
            "anzahl_sichere_gruende": {str(k): int(v) for k, v in aus["anzahl_sichere_gruende"].value_counts().sort_index().items()},
            "haeufigste_kombinationen": {k: int(v) for k, v in kombis.head(15).items()},
            "groesstes_risiko": {k: int(v) for k, v in aus["groesstes_risiko"].value_counts().items()},
        },
        "nicht_bewertbar": {"anzahl": int((w["klasse"] == "nicht_bewertbar").sum()),
                            "fehlende_angaben": {k: int(v) for k, v in w.loc[w["klasse"] == "nicht_bewertbar",
                                                 "fehlende_angaben"].value_counts().items()},
                            "nach_methode": {k: int(v) for k, v in w.loc[w["klasse"] == "nicht_bewertbar",
                                             "discoverymethod"].value_counts().items()}},
        "schwerkraft": {
            "planeten_mit_schwerkraft": int(len(grav)),
            "sicher_ueber_4g": int((w["p_schwerkraft"] >= sicher).sum()),
            "sicher_ueber_4g_median_jupitermassen": runde(w.loc[w["p_schwerkraft"] >= sicher, "masse_me_median"].median() / 317.83, 1),
            "sicher_ueber_4g_anteil_ab_2_jupitermassen": runde((w.loc[w["p_schwerkraft"] >= sicher, "masse_me_median"] >= 2 * 317.83).mean(), 3),
            "sicher_ueber_4g_unter_100_erdmassen": w.loc[(w["p_schwerkraft"] >= sicher) & (w["masse_me_median"] < 100)
                                                         & ~w["dichte_unplausibel"], "pl_name"].tolist(),
            "sicher_ueber_4g_und_sicher_gestein": int(((w["p_schwerkraft"] >= sicher) & (w["p_felsig"] >= sicher)
                                                       & ~w["dichte_unplausibel"]).sum()),
            "wahrscheinlich_gestein_und_ueber_2g": int(((w["p_felsig"] >= 0.5) & (w["p_schwerkraft_ueber_2g"] >= 0.5)
                                                        & ~w["dichte_unplausibel"]).sum()),
            "wahrscheinlich_gestein": int(((w["p_felsig"] >= 0.5) & ~w["dichte_unplausibel"]).sum()),
            "dichte_unplausibel": w.loc[w["dichte_unplausibel"], "pl_name"].tolist(),
            "wahrscheinlich_ueber_2g": int((w["p_schwerkraft_ueber_2g"] >= 0.5).sum()),
            "kandidaten_median_g": runde(kand["schwerkraft_g_median"].median()),
            "kandidaten_g_p05_p95": [runde(kand["schwerkraft_g_median"].quantile(0.05)),
                                     runde(kand["schwerkraft_g_median"].quantile(0.95))],
            "kandidaten_mit_gemessener_schwerkraft": int((kand["datenlage"] == "radius_und_masse_gemessen").sum()),
            "hoechste_schwerkraft_bei_sicherem_gestein": [zeile(r, ["pl_name", "schwerkraft_g_median", "schwerkraft_g_p05",
                                                                    "schwerkraft_g_p95", "masse_me_median", "radius_re_median", "klasse"])
                                                          for _, r in w[(w["p_felsig"] >= sicher) & (w["datenlage"] == "radius_und_masse_gemessen")
                                                                        & ~w["dichte_unplausibel"]]
                                                          .sort_values("schwerkraft_g_median", ascending=False).head(8).iterrows()],
        },
        "kandidaten": {"anzahl": int(len(kand)), "eher_nicht": int((w["klasse"] == "eher_nicht").sum()),
                       "nach_sternklasse": {k: int(v) for k, v in kand["sternklasse"].value_counts().items()},
                       "nach_datenlage": {k: int(v) for k, v in kand["datenlage"].value_counts().items()},
                       "entfernung_lj_median": runde(kand["sy_dist"].median() * 3.2616, 1),
                       "naechster": zeile(kand.sort_values("sy_dist").iloc[0], ["pl_name", "sy_dist", "erwartungswert"]) if len(kand) else None},
        "rangliste_top25": [zeile(r, felder_top) for _, r in top.head(25).iterrows()],
        "rangliste_ohne_atmosphaerennote_top15": [zeile(r, ["rang_ohne_atmosphaerennote", "rang", "pl_name", "sternklasse",
                                                             "erwartungswert_ohne_atmosphaerennote", "erwartungswert", "note_atmosphaere"])
                                                  for _, r in w[w["rang_ohne_atmosphaerennote"].notna()]
                                                  .sort_values("rang_ohne_atmosphaerennote").head(15).iterrows()],
        "esi_vergleich": {"planeten_mit_esi_ab_0_8": int(len(esi_hoch)),
                          "klassen_je_esi_schwelle": esi_stufen,
                          "beispiele_aehnlich_aber_ausgeschlossen": [zeile(r, ["pl_name", "esi_phl", "sichere_gruende", "radius_re_median",
                                                                                "einstrahlung_mittel_median", "p_felsig"])
                                                                     for _, r in esi_falle.head(10).iterrows()],
                          "rangkorrelation_spearman_bewertete": runde(spearman)},
        "rechengenauigkeit": {"ziehungen": lauf["ziehungen"], "ziehungen_fein": lauf["ziehungen_fein"],
                              "planeten_fein": int(offen.sum()),
                              "mittlere_abweichung_strittige": runde(halb[strittig].mean(), 5),
                              "strittige_planeten": int(strittig.sum()),
                              "grenzfaelle_kandidatenschwelle": w.loc[nah_50, "pl_name"].tolist(),
                              "groesste_abweichung_zwischen_haelften": runde(halb.max(), 4),
                              "mittlere_abweichung_zwischen_haelften": runde(halb.mean(), 5),
                              "klassenwechsel_sicher_ausgeschlossen_zwischen_haelften": wechsel},
        "probe_sonnensystem": [zeile(r, felder_ref) for _, r in ref.iterrows()],
        "gewichte": ann["teilnoten"]["gewichte"],
    }
    (DATA / "ergebnis.json").write_text(json.dumps(ergebnis, ensure_ascii=False, indent=2), encoding="utf-8")

    # ---------- Ausgabe und Pflichtproben
    pd.set_option("display.width", 250, "display.max_columns", 40, "display.max_rows", 60)
    print("Klassen:", ergebnis["klassen"])
    print("Ausschluss je Kriterium:", {k: (v["sicher_verletzt"], v["einziger_grund"]) for k, v in je_kriterium.items()})
    print(top.head(15)[["rang", "pl_name", "sternklasse", "datenlage", "chance", "qualitaet", "erwartungswert",
                        "schwerkraft_g_median", "esi_phl"]].to_string(index=False))
    print(ref[["pl_name", "klasse", "sichere_gruende", "chance", "qualitaet", "erwartungswert"]].to_string(index=False))
    erde = ref.set_index("pl_name").loc["Erde"]
    venus = ref.set_index("pl_name").loc["Venus"]
    fehler_liste = []
    if not (erde["klasse"] == "kandidat" and erde["qualitaet"] > 99.0):
        fehler_liste.append(f"Erde ergibt nicht 100 (Klasse {erde['klasse']}, Qualität {erde['qualitaet']})")
    if venus["klasse"] != "sicher_ausgeschlossen" or "zu_heiss" not in venus["sichere_gruende"]:
        fehler_liste.append("Venus ist nicht als zu heiß ausgeschlossen")
    for name in ["Jupiter", "Saturn", "Uranus", "Neptun"]:
        if "kein_fester_boden" not in ref.set_index("pl_name").loc[name, "sichere_gruende"]:
            fehler_liste.append(f"{name} hat laut Modell festen Boden")
    if erg["pl_name"].duplicated().any() or len(erg) != len(d):
        fehler_liste.append("Zeilenzahl oder Planetennamen stimmen nicht")
    if fehler_liste:
        sys.exit("Probe fehlgeschlagen: " + "; ".join(fehler_liste))
    print("Proben bestanden.")


if __name__ == "__main__":
    main()
