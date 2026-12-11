#!/usr/bin/env python3
"""Holt die Rohdaten für „Zweite Erde“ aus dem NASA Exoplanet Archive (TAP-Schnittstelle).

    python3 -I zweite-erde/scripts/fetch_nasa.py

Schritte:
  1. Spaltenverzeichnis (TAP_SCHEMA.columns) für pscomppars und ps holen und speichern.
  2. Gewünschte Spalten gegen das Verzeichnis prüfen – es wird nie ein Spaltenname geraten.
  3. pscomppars (eine Zeile je Planet) und je Planet das früheste releasedate aus ps holen.
  4. Abrufprotokoll (Zeitpunkt UTC, Abfragen, Zeilenzahlen, URL) schreiben.

Nur Standardbibliothek. Der ausgehende Verkehr läuft über den vorkonfigurierten Proxy.
"""
import gzip
import csv
import io
import json
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data" / "raw"
TAP = "https://exoplanetarchive.ipac.caltech.edu/TAP/sync"
ARCHIV_URL = "https://exoplanetarchive.ipac.caltech.edu"

# Identifikation, Systemflags und Entdeckung – ohne Fehlerspalten
BASIS = ["pl_name", "hostname", "pl_letter", "sy_snum", "sy_pnum", "cb_flag", "discoverymethod",
         "disc_year", "disc_facility", "pl_controv_flag", "ttv_flag"]
# Physikalische Größen: je Größe zusätzlich err1, err2, lim und _reflink (falls vorhanden)
GROESSEN = ["pl_orbper", "pl_orbsmax", "pl_orbeccen", "pl_orbincl", "pl_rade", "pl_bmasse", "pl_dens",
            "pl_insol", "pl_eqt", "pl_trandep", "st_teff", "st_rad", "st_mass", "st_met", "st_lum",
            "st_logg", "st_age", "st_rotp", "sy_dist", "sy_plx", "sy_vmag", "sy_kmag", "sy_gaiamag"]
# Einzelspalten ohne Fehlerbegleiter
EINZEL = ["pl_bmassprov", "st_spectype", "ra", "dec", "glat", "glon"]
# Zusätzlich: alle Nachweismethoden-Flags (tran_flag, rv_flag, …) – sie zeigen, womit ein Planet belegt ist
SUFFIXE = ["err1", "err2", "lim", "_reflink"]


def abfrage(adql, fmt="csv"):
    url = TAP + "?" + urllib.parse.urlencode({"query": adql, "format": fmt})
    req = urllib.request.Request(url, headers={"User-Agent": "datenwg-zweite-erde/1.0"})
    with urllib.request.urlopen(req, timeout=300) as r:
        return url, r.read().decode("utf-8")


def spaltenverzeichnis(tabelle):
    q = ("select column_name,description,unit from TAP_SCHEMA.columns "
         f"where table_name='{tabelle}'")
    _, text = abfrage(q)
    zeilen = list(csv.DictReader(io.StringIO(text)))
    if not zeilen:
        sys.exit(f"Kein Spaltenverzeichnis für {tabelle}")
    return q, zeilen


def main():
    RAW.mkdir(parents=True, exist_ok=True)
    protokoll = {"abruf_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                 "archiv_url": ARCHIV_URL, "tap_endpunkt": TAP, "abfragen": [], "zeilen": {}}

    # 1. Spaltenverzeichnisse
    q_pc, dict_pc = spaltenverzeichnis("pscomppars")
    q_ps, dict_ps = spaltenverzeichnis("ps")
    with open(RAW / "spalten_pscomppars.csv", "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["column_name", "description", "unit"])
        w.writeheader()
        w.writerows(sorted(dict_pc, key=lambda z: z["column_name"]))
    protokoll["abfragen"] += [q_pc, q_ps]
    vorhanden = {z["column_name"] for z in dict_pc}
    vorhanden_ps = {z["column_name"] for z in dict_ps}

    # 2. Spaltenauswahl
    spalten, fehlend = [], []
    def nimm(s):
        (spalten if s in vorhanden else fehlend).append(s)
    for s in BASIS + EINZEL:
        nimm(s)
    for g in GROESSEN:
        nimm(g)
        for suf in SUFFIXE:
            name = g + suf
            if name in vorhanden:
                spalten.append(name)
    spalten += sorted(s for s in vorhanden if s.endswith("_flag") and s not in spalten)
    spalten = list(dict.fromkeys(spalten))
    protokoll["spalten_gewuenscht_aber_nicht_vorhanden"] = fehlend

    # 3. Daten
    q = f"select {','.join(spalten)} from pscomppars order by pl_name"
    _, text = abfrage(q)
    # gepackt ablegen (rund 22 MB als Klartext); mtime=0, damit gleiche Daten die gleiche Datei ergeben
    with open(RAW / "pscomppars.csv.gz", "wb") as fh:
        with gzip.GzipFile(fileobj=fh, mode="wb", mtime=0, filename="") as gz:
            gz.write(text.encode("utf-8"))
    n = len(list(csv.DictReader(io.StringIO(text))))
    protokoll["abfragen"].append(q)
    protokoll["zeilen"]["pscomppars"] = n

    if "releasedate" not in vorhanden_ps:
        sys.exit("ps hat keine Spalte releasedate")
    q2 = "select pl_name,min(releasedate) as erstveroeffentlichung from ps group by pl_name order by pl_name"
    _, t2 = abfrage(q2)
    (RAW / "ps_erstveroeffentlichung.csv").write_text(t2, encoding="utf-8")
    protokoll["abfragen"].append(q2)
    protokoll["zeilen"]["ps_erstveroeffentlichung"] = len(list(csv.DictReader(io.StringIO(t2))))

    q3 = "select count(*) as n from pscomppars"
    _, t3 = abfrage(q3)
    protokoll["abfragen"].append(q3)
    protokoll["zeilen"]["archiv_zaehlung_pscomppars"] = int(list(csv.DictReader(io.StringIO(t3)))[0]["n"])

    (RAW / "abruf.json").write_text(json.dumps(protokoll, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"pscomppars: {n} Zeilen, {len(spalten)} Spalten; ps: {protokoll['zeilen']['ps_erstveroeffentlichung']} Planeten")
    if fehlend:
        print("Nicht vorhanden:", fehlend)


if __name__ == "__main__":
    main()
