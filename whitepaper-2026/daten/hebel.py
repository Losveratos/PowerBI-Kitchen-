#!/usr/bin/env python3
"""Kostenhebel nach derselben Methode für Juli (Einzelfall) und das Portfolio seit 16.07.2026.

Aufruf: python3 -I whitepaper-2026/daten/hebel.py > whitepaper-2026/daten/hebel.json
Liest git_kennzahlen.json. Alle Beträge in Euro.

Wiederbeschaffungswert (zwei Verfahren wie im Thesenpapier vom Juli):
  COCOMO II  PM = 2,94 · KSLOC^1,10 · EM, EM 0,4 bis 0,5 (erfahrenes Spezialistenteam), je Produkt
  Function Points per Backfiring: FP = SLOC / 50, 8 bis 15 h je FP, 152 h je PM, je Produkt
  intern 9.000 € je PM, extern 900 bis 1.200 € je Tag, 19 Tage je PM
Abschlag für KI-Code [A]: Anteil der Zeilen, die nicht als Wert zählen: 0, 25, 50 (Leitwert), 75 %.
Invest: Stunden × Satz + Werkzeuge. Juli 33 h (Zeitstempel) bis 45 h (dokumentiert 20 h plus 15 bis 25 h
für den Vollumfang laut Thesenpapier), Werkzeuge 180 €. Portfolio 246 h (Zeitstempel) bis 305 h
(Eigenangabe 50 bis 60 h je Monat), Werkzeuge 700 €.
Symmetrisch: Wert und Stunden zum selben Satz (intern/intern, extern/extern).
Extremwerte: streng = Wert intern gegen Stunden extern; günstig = Wert extern gegen Stunden intern.
"""
import json
import pathlib

here = pathlib.Path(__file__).resolve().parent
gk = json.loads((here / "git_kennzahlen.json").read_text(encoding="utf-8"))
S = gk["sloc_now"]
JUL = gk["chartkitchen_jul15"]["sloc"]

PRODUKTE = {"chartkitchen (Zuwachs)": S["chartkitchen"] - JUL, "pnl": S["pnl"], "mockupkitchen": S["mockupkitchen"],
            "fabscan": S["fabscan"], "gantt": S["gantt"], "dwgcli": S["dwgcli"]}
STORIES = {"klima": S["klima"], "talkshow": S["talkshow"]}
H_PORT = (round(gk["since_jul16"]["est_hours"] + gk["dwgcli"]["est_hours"]), 305)
FALL = {
    "juli": dict(sloc={"chartkitchen": JUL}, hours=(33, 45), tools=180),
    "portfolio": dict(sloc=PRODUKTE, hours=H_PORT, tools=700),
    "portfolio_mit_stories": dict(sloc={**PRODUKTE, **STORIES}, hours=H_PORT, tools=700),
    # Gegenprobe ohne dwg cli (eigenes Repo): ohne dessen Zeilen und Zeitstempel-Stunden; Obergrenze bleibt die Eigenangabe
    "portfolio_ohne_dwg": dict(sloc={k: v for k, v in PRODUKTE.items() if k != "dwgcli"},
                               hours=(round(gk["since_jul16"]["est_hours"]), 305), tools=700),
}
RATE = {"intern": 100, "extern": 250}


def pm_cocomo(sloc, em):
    return 2.94 * (sloc / 1000) ** 1.10 * em


def pm_fp(sloc, h_per_fp):
    return sloc / 50 * h_per_fp / 152


def value(pm, kind):
    return (pm * 9000, pm * 9000) if kind == "intern" else (pm * 19 * 900, pm * 19 * 1200)


def portfolio_pm(sloc_map, keep, method):
    lo = sum(pm_cocomo(s * keep, 0.4) if method == "cocomo" else pm_fp(s * keep, 8) for s in sloc_map.values())
    hi = sum(pm_cocomo(s * keep, 0.5) if method == "cocomo" else pm_fp(s * keep, 15) for s in sloc_map.values())
    return lo, hi


def invest(hours, rate, tools):
    return hours * rate + tools


out = {"eingaben": dict(sloc_juli=JUL, produkte=PRODUKTE, stories=STORIES, stunden_portfolio=H_PORT,
                        zeilen_je_stunde_juli=[round(JUL / h) for h in reversed(FALL["juli"]["hours"])],
                        zeilen_je_stunde_portfolio=[round(sum(PRODUKTE.values()) / h) for h in reversed(H_PORT)])}
for fall, f in FALL.items():
    res = {}
    for method in ("cocomo", "fp"):
        for cut in (0, 25, 50, 75):
            pm = portfolio_pm(f["sloc"], 1 - cut / 100, method)
            vi = (value(pm[0], "intern")[0], value(pm[1], "intern")[1])
            ve = (value(pm[0], "extern")[0], value(pm[1], "extern")[1])
            h_lo, h_hi = f["hours"]
            ii = (invest(h_lo, 100, f["tools"]), invest(h_hi, 100, f["tools"]))
            ie = (invest(h_lo, 250, f["tools"]), invest(h_hi, 250, f["tools"]))
            res[f"{method}_{cut}"] = dict(
                pm=[round(x, 1) for x in pm], wert_intern=[round(x) for x in vi], wert_extern=[round(x) for x in ve],
                invest_intern=ii, invest_extern=ie,
                hebel_intern=[round(vi[0] / ii[1], 1), round(vi[1] / ii[0], 1)],
                hebel_extern=[round(ve[0] / ie[1], 1), round(ve[1] / ie[0], 1)],
                hebel_streng=round(vi[0] / ie[1], 1), hebel_guenstig=round(ve[1] / ii[0], 1))
    out[fall] = res
print(json.dumps(out, indent=1, ensure_ascii=False))
