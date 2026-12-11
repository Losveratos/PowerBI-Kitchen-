#!/usr/bin/env python3
"""Bereitet die NASA-Rohdaten für „Zweite Erde“ auf.

    python3 -I zweite-erde/scripts/prepare.py

Liest data/raw/*.csv (aus fetch_nasa.py, kein Netzzugriff) und schreibt
  data/planeten.csv       eine Zeile je Planet, Originalspalten + abgeleitete Spalten
  data/datenprofil.json   Zeilenzahlen, Lücken, Herkunftsverteilungen, Plausibilitätsprüfungen

Regeln:
  * Originalspalten behalten ihre NASA-Namen (err2 ist im Archiv negativ, lim = 1/-1 Ober-/Untergrenze).
  * Abgeleitete Spalten haben deutsche snake_case-Namen, Einheiten wie im Archiv (Erde bzw. Sonne).
  * Was das Archiv selbst aus einer Masse-Radius-Beziehung füllt, steht als `katalog_mr` und wird nie als
    Messung geführt. Nichts wird erfunden: wo Eingänge fehlen, steht NaN und `fehlt`.
  * Keine Bewertung: keine habitable Zone, keine Scores, keine Ausschlüsse.
"""
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data" / "raw"
OUT = ROOT / "data"

FREEZE = pd.Timestamp("2026-11-15")
T_SONNE = 5772.0       # K, nominelle Sonnen-Effektivtemperatur
T_ERDE = 278.5         # K, Gleichgewichtstemperatur ohne Albedo bei S = 1
ALBEDO = 0.3           # Bond-Albedo, einheitlich für alle Planeten
TAGE_JAHR = 365.25

MARKER = "Calculated Value"
# Größen, für die ein `<größe>_archiv_berechnet`-Flag aus dem reflink-Text abgeleitet wird
FLAG_GROESSEN = ["pl_rade", "pl_bmasse", "pl_insol", "pl_orbsmax", "pl_eqt", "pl_dens",
                 "st_lum", "st_rad", "st_mass", "st_teff"]
# Größen mit relativer Unsicherheit (Plus/Minus getrennt)
REL_GROESSEN = {"pl_rade": "radius", "pl_bmasse": "masse", "pl_insol": "einstrahlung",
                "pl_orbsmax": "halbachse", "pl_orbper": "umlaufzeit", "st_teff": "teff",
                "st_rad": "sternradius", "st_mass": "sternmasse", "st_lum": "sternleuchtkraft"}


# ---------------------------------------------------------------- Formeln (Erde = 1)
def schwerkraft_g(m, r):
    return m / r ** 2


def dichte_erde(m, r):
    return m / r ** 3


def fluchtgeschw_erde(m, r):
    return np.sqrt(m / r)


def halbachse_kepler(m_stern, p_tage):
    """Keplers drittes Gesetz, Planetenmasse vernachlässigt: a[AU] = (M★[Msun]·(P/365,25)²)^(1/3)."""
    return np.cbrt(m_stern * (p_tage / TAGE_JAHR) ** 2)


def leuchtkraft_aus_teff(r_stern, teff):
    return r_stern ** 2 * (teff / T_SONNE) ** 4


def einstrahlung(lum, a):
    return lum / a ** 2


def gleichgewichtstemp(s, albedo=ALBEDO):
    return T_ERDE * np.power(s, 0.25) * (1.0 - albedo) ** 0.25


# ---------------------------------------------------------------- Hilfen
def pct(s, q):
    return float(np.nanpercentile(s, q))


def main():
    d = pd.read_csv(RAW / "pscomppars.csv.gz", low_memory=False)
    ps = pd.read_csv(RAW / "ps_erstveroeffentlichung.csv")
    abruf = json.loads((RAW / "abruf.json").read_text(encoding="utf-8"))
    n_archiv = abruf["zeilen"]["archiv_zaehlung_pscomppars"]

    # reflink-Spalten zu Klartext; Markerflags vorher bestimmen
    ref_cols = [c for c in d.columns if c.endswith("_reflink")]
    flags = {}
    for g in FLAG_GROESSEN:
        flags[f"{g}_archiv_berechnet"] = d[g + "_reflink"].fillna("").str.contains(MARKER).to_numpy()
    # Die Quellenverweise selbst bleiben in den Rohdaten; planeten.csv führt nur die Flags.
    d = d.drop(columns=ref_cols)

    # Erstveröffentlichung
    ps["erstveroeffentlichung"] = pd.to_datetime(ps["erstveroeffentlichung"], errors="coerce")
    d = d.merge(ps, on="pl_name", how="left", validate="one_to_one")

    A = {}   # abgeleitete Spalten
    A["erstveroeffentlichung"] = d.pop("erstveroeffentlichung").dt.strftime("%Y-%m-%d")
    A["nach_freeze"] = (pd.to_datetime(A["erstveroeffentlichung"]) > FREEZE).fillna(False)
    for k, v in flags.items():
        A[k] = v

    # ---------- Herkunft Radius und Masse
    r, m = d["pl_rade"], d["pl_bmasse"]
    rh = np.where(r.isna(), "fehlt", np.where(flags["pl_rade_archiv_berechnet"], "katalog_mr", "gemessen"))
    prov = d["pl_bmassprov"]
    mh = np.select(
        [m.isna(),
         (prov == "M-R relationship") | flags["pl_bmasse_archiv_berechnet"],
         prov == "Msini",
         prov.isin(["Mass", "Msin(i)/sin(i)"])],
        ["fehlt", "katalog_mr", "msini", "gemessen"], default="unklar")
    A["radius_herkunft"] = rh
    A["masse_herkunft"] = mh
    A["radius_ist_grenzwert"] = d["pl_radelim"].fillna(0) != 0
    A["masse_ist_grenzwert"] = d["pl_bmasselim"].fillna(0) != 0
    beide = m.notna() & r.notna()
    # unabhängig: Radius und Masse beide gemessen, keine Mindestmasse, keine Grenzwerte
    A["mr_unabhaengig"] = ((rh == "gemessen") & (mh == "gemessen")
                           & ~A["radius_ist_grenzwert"] & ~A["masse_ist_grenzwert"])
    # zirkulär: eine der beiden Größen stammt aus der Masse-Radius-Beziehung des Archivs
    A["mr_zirkulaer"] = beide & ((rh == "katalog_mr") | (mh == "katalog_mr"))

    # ---------- Radius/Masse-abgeleitet
    with np.errstate(all="ignore"):
        g = schwerkraft_g(m, r)
        rho = dichte_erde(m, r)
        v = fluchtgeschw_erde(m, r)
    A["schwerkraft_g"], A["dichte_erde"], A["fluchtgeschw_erde"] = g, rho, v
    hk = np.where(beide, "berechnet", "fehlt")
    for n in ("schwerkraft_g", "dichte_erde", "fluchtgeschw_erde"):
        A[n + "_herkunft"] = hk

    # ---------- Halbachse
    a_kat = d["pl_orbsmax"]
    with np.errstate(all="ignore"):
        a_kep = halbachse_kepler(d["st_mass"], d["pl_orbper"])
    a = a_kat.where(a_kat.notna(), a_kep)
    A["halbachse_au"] = a
    A["halbachse_au_herkunft"] = np.where(a_kat.notna(), "katalog", np.where(a_kep.notna(), "berechnet", "fehlt"))

    # ---------- Leuchtkraft
    l_kat = 10.0 ** d["st_lum"]
    with np.errstate(all="ignore"):
        l_teff = leuchtkraft_aus_teff(d["st_rad"], d["st_teff"])
    lum = l_kat.where(l_kat.notna(), l_teff)
    A["leuchtkraft_sonne"] = lum
    A["leuchtkraft_sonne_herkunft"] = np.where(l_kat.notna(), "katalog", np.where(l_teff.notna(), "berechnet", "fehlt"))

    # ---------- Einstrahlung und Gleichgewichtstemperatur
    s_kat = d["pl_insol"]
    with np.errstate(all="ignore"):
        s_rech = einstrahlung(lum, a)
        s_rech = s_rech.where(np.isfinite(s_rech))
    s = s_kat.where(s_kat.notna(), s_rech)
    A["einstrahlung_erde"] = s
    A["einstrahlung_erde_herkunft"] = np.where(s_kat.notna(), "katalog", np.where(s_rech.notna(), "berechnet", "fehlt"))
    A["einstrahlung_erde_aus_l_a2"] = s_rech   # zum Vergleich mit dem Katalogwert
    with np.errstate(all="ignore"):
        teq = gleichgewichtstemp(s)
    A["gleichgewichtstemp_k"] = teq
    A["gleichgewichtstemp_k_herkunft"] = np.where(s.notna(), "berechnet", "fehlt")
    # Hinweis: pl_eqt (Katalog) bleibt unverändert daneben stehen.

    # ---------- Relative Unsicherheiten (nur wo err1/err2 vorhanden)
    for col, kurz in REL_GROESSEN.items():
        e1, e2, val = d[col + "err1"], d[col + "err2"], d[col]
        with np.errstate(all="ignore"):
            if col == "st_lum":      # log10-Größe: Fehler in dex → relativer Fehler der Leuchtkraft
                plus, minus = 10.0 ** e1 - 1.0, 1.0 - 10.0 ** e2
            else:
                plus, minus = e1 / val, -e2 / val
        A[f"{kurz}_relfehler_plus"] = plus.where(np.isfinite(plus))
        A[f"{kurz}_relfehler_minus"] = minus.where(np.isfinite(minus))

    # ---------- Sternklassen
    teff = d["st_teff"]
    kl = np.select([teff.isna(), teff < 3900, teff < 5300, teff < 6000, teff < 7300],
                   ["unbekannt", "M", "K", "G", "F"], default="A/B")
    A["sternklasse"] = kl
    spec = d["st_spectype"].fillna("")
    host = d["hostname"].fillna("")
    ist_psr = host.str.startswith("PSR")
    ist_wd = host.str.match(r"^WD[ J\d]") | spec.str.match(r"^(sd)?D[ABOQZCX]")
    ist_riese = spec.str.contains(r"III|IV") | (d["st_logg"] < 3.5)
    A["stern_besonders"] = np.select([ist_psr, ist_wd, ist_riese],
                                     ["pulsar", "weisser_zwerg", "riese_unterriese"], default="")
    A["ohne_sterndaten"] = d[["st_teff", "st_rad", "st_mass", "st_lum"]].isna().all(axis=1)

    out = pd.concat([d, pd.DataFrame(A, index=d.index)], axis=1).copy()
    out.to_csv(OUT / "planeten.csv", index=False, encoding="utf-8", float_format="%.10g")

    # ---------------------------------------------------------------- Prüfungen
    pruef = {}
    erde = {"schwerkraft_g": float(schwerkraft_g(1.0, 1.0)), "dichte_erde": float(dichte_erde(1.0, 1.0)),
            "fluchtgeschw_erde": float(fluchtgeschw_erde(1.0, 1.0)),
            "halbachse_kepler_M1_P365.25": float(halbachse_kepler(1.0, 365.25)),
            "einstrahlung": float(einstrahlung(leuchtkraft_aus_teff(1.0, T_SONNE), 1.0)),
            "gleichgewichtstemp_k": float(gleichgewichtstemp(1.0))}
    erde_ok = (all(abs(erde[k] - 1.0) < 1e-12 for k in
                   ["schwerkraft_g", "dichte_erde", "fluchtgeschw_erde", "halbachse_kepler_M1_P365.25", "einstrahlung"])
               and abs(erde["gleichgewichtstemp_k"] - 254.7) < 0.1)
    pruef["erde_eingaben"] = {"werte": erde, "ok": bool(erde_ok)}

    mask = out["pl_insol"].notna() & out["einstrahlung_erde_aus_l_a2"].notna() & (out["pl_insol"] > 0)
    ratio = (out.loc[mask, "pl_insol"] / out.loc[mask, "einstrahlung_erde_aus_l_a2"])
    pruef["insol_katalog_zu_l_a2"] = {"n": int(mask.sum()), "median": float(ratio.median()),
                                      "p05": pct(ratio, 5), "p95": pct(ratio, 95)}
    pruef["keine_doppelten_pl_name"] = bool(out["pl_name"].is_unique)
    pruef["zeilen_gleich_archivzahl"] = bool(len(out) == n_archiv)
    pruef["nach_freeze_ohne_datum"] = int(out["erstveroeffentlichung"].isna().sum())

    # Teq-Vergleich mit Katalog
    mt = out["pl_eqt"].notna() & out["gleichgewichtstemp_k"].notna()
    rt = out.loc[mt, "pl_eqt"] / out.loc[mt, "gleichgewichtstemp_k"]
    pruef["eqt_katalog_zu_gleichgewichtstemp"] = {"n": int(mt.sum()), "median": float(rt.median()),
                                                  "p05": pct(rt, 5), "p95": pct(rt, 95)}
    # Kepler-Rückprobe an Katalogwerten
    mk = out["pl_orbsmax"].notna() & out["st_mass"].notna() & out["pl_orbper"].notna()
    ak = halbachse_kepler(out.loc[mk, "st_mass"], out.loc[mk, "pl_orbper"]) / out.loc[mk, "pl_orbsmax"]
    pruef["kepler_zu_katalog_halbachse"] = {"n": int(mk.sum()), "median": float(ak.median()),
                                            "p05": pct(ak, 5), "p95": pct(ak, 95)}

    # ---------------------------------------------------------------- Profil
    fehl = {c: round(float(out[c].isna().mean()), 4) for c in out.columns}
    def vc(s):
        return {str(k): int(v) for k, v in s.fillna("(leer)").value_counts().items()}
    luecken = {}
    for spalte in ["pl_rade", "pl_bmasse", "pl_insol", "einstrahlung_erde", "st_teff", "pl_orbeccen"]:
        luecken[spalte] = {
            "gesamt_fehlt": int(out[spalte].isna().sum()),
            "nach_radius_herkunft": {h: int(((out["radius_herkunft"] == h) & out[spalte].isna()).sum())
                                     for h in sorted(set(out["radius_herkunft"]))},
            "nach_masse_herkunft": {h: int(((out["masse_herkunft"] == h) & out[spalte].isna()).sum())
                                    for h in sorted(set(out["masse_herkunft"]))}}
    profil = {
        "erstellt_aus_abruf_utc": abruf["abruf_utc"],
        "zeilen": int(len(out)), "spalten": int(out.shape[1]),
        "freeze_datum": str(FREEZE.date()),
        "anteil_fehlend_je_spalte": fehl,
        "je_entdeckungsmethode": vc(out["discoverymethod"]),
        "je_pl_bmassprov_archiv": vc(out["pl_bmassprov"]),
        "je_masse_herkunft": vc(out["masse_herkunft"]),
        "je_radius_herkunft": vc(out["radius_herkunft"]),
        "kombination_radius_masse_herkunft": {f"{a}|{b}": int(n) for (a, b), n in
                                              out.groupby(["radius_herkunft", "masse_herkunft"]).size().items()},
        "archiv_berechnet_flags": {k: int(v.sum()) for k, v in flags.items()},
        "radius_und_masse_vorhanden": int(beide.sum()),
        "radius_und_masse_gemessen": int(((rh == "gemessen") & (mh == "gemessen")).sum()),
        "radius_und_masse_gemessen_ohne_grenzwerte": int(A["mr_unabhaengig"].sum()),
        "mr_zirkulaer": int(A["mr_zirkulaer"].sum()),
        "nach_freeze": int(A["nach_freeze"].sum()),
        "herkunft_abgeleitet": {c: vc(out[c]) for c in out.columns if c.endswith("_herkunft") and c not in
                                ("radius_herkunft", "masse_herkunft")},
        "sternklasse": vc(out["sternklasse"]),
        "stern_besonders": vc(out["stern_besonders"].replace("", "(normal)")),
        "ohne_sterndaten": int(A["ohne_sterndaten"].sum()),
        "luecken_schluesselfelder": luecken,
        "pruefungen": pruef,
    }

    namen = ["TRAPPIST-1 e", "Kepler-452 b", "Proxima Cen b", "Kepler-442 b", "TOI-700 d", "LHS 1140 b",
             "K2-18 b", "51 Peg b", "55 Cnc e", "PSR B1257+12 c"]
    spalten_show = ["pl_name", "pl_rade", "radius_herkunft", "pl_bmasse", "masse_herkunft", "mr_zirkulaer",
                    "pl_orbper", "halbachse_au", "halbachse_au_herkunft", "st_teff", "sternklasse", "stern_besonders",
                    "leuchtkraft_sonne", "einstrahlung_erde", "einstrahlung_erde_herkunft", "pl_insol",
                    "gleichgewichtstemp_k", "pl_eqt", "schwerkraft_g", "dichte_erde", "fluchtgeschw_erde",
                    "radius_relfehler_plus", "masse_relfehler_plus", "nach_freeze", "erstveroeffentlichung"]
    sub = out[out["pl_name"].isin(namen)].set_index("pl_name").reindex(namen).reset_index()
    profil["stichproben"] = json.loads(sub[spalten_show].to_json(orient="records", force_ascii=False))
    (OUT / "datenprofil.json").write_text(json.dumps(profil, ensure_ascii=False, indent=2), encoding="utf-8")

    # ---------------------------------------------------------------- Ausgabe
    print(f"planeten.csv: {len(out)} Zeilen, {out.shape[1]} Spalten")
    print("Erde:", erde, "ok" if erde_ok else "FEHLER")
    for k in ("insol_katalog_zu_l_a2", "eqt_katalog_zu_gleichgewichtstemp", "kepler_zu_katalog_halbachse"):
        print(k, pruef[k])
    pd.set_option("display.width", 250, "display.max_columns", 50)
    print(sub[spalten_show].set_index("pl_name").T.to_string())
    if not (erde_ok and pruef["keine_doppelten_pl_name"] and pruef["zeilen_gleich_archivzahl"]):
        sys.exit("Prüfung fehlgeschlagen")


if __name__ == "__main__":
    main()
