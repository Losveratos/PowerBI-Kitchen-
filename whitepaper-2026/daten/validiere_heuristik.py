#!/usr/bin/env python3
"""Prüft die Commit-Typ-Heuristik aus git_kennzahlen.py gegen die Hand-Klassifikation.

Aufruf aus dem Repo-Wurzelordner: python3 -I whitepaper-2026/daten/validiere_heuristik.py
Ziehung (hier nachvollzogen und gegen stichprobe_wartung.csv geprüft): aus `git log decf4a52 --no-merges`
zuerst 100 Commits mit random.seed(2026) zum Festlegen der Regeln, danach aus dem Rest 50 mit
random.seed(2027) als Holdout. Von Hand eingeordnet, nachdem die Regeln feststanden; beim Holdout war
die Vorhersage sichtbar (Grenze dieser Prüfung). Klassen: W Wartung, R Release/Status, F Funktion.
Verglichen wird zusätzlich die alte Stichwortliste aus Entwurf v0.1. Ausgegeben werden Präzision und
Trefferquote (95-%-Intervall nach Wilson) und der Wartungsanteil je Zeitraum, von Hand und laut Heuristik.
"""
import csv
import datetime as dt
import importlib.util
import math
import pathlib
import random
import re
import subprocess

here = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("gk", here / "git_kennzahlen.py")
gk = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gk)
OLD = re.compile(r"(fix|behoben|behebt|bugfix|hotfix|regression|revert|korrektur|repariert|doku|docs|changelog|readme|"
                 r"statt|aufr[aä]um|cleanup|lint|politur|audit|nachgezogen|sync|abnahme|guide|version)", re.I)


def wilson(k, n):
    if n == 0:
        return (float("nan"),) * 2
    p, z = k / n, 1.96
    c = (p + z * z / (2 * n)) / (1 + z * z / n)
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    return c - h, c + h


log = subprocess.run(["git", "log", gk.REV_KITCHEN, "--no-merges", "--format=%h|%at|%s"],
                     capture_output=True, text=True, check=True).stdout.strip().split("\n")
hs = [x.split("|")[0] for x in log]
when = {x.split("|")[0]: int(x.split("|")[1]) for x in log}
random.seed(2026)
s1 = random.sample(hs, 100)
rest = [h for h in hs if h not in s1]
random.seed(2027)
s2 = random.sample(rest, 50)
rows = list(csv.DictReader(open(here / "stichprobe_wartung.csv", encoding="utf-8")))
assert [r["commit"] for r in rows] == s1 + s2, "Stichprobe weicht von der Ziehung ab"
print("Ziehung reproduziert: 100 + 50 Commits\n")

for name, pred in (("neu", gk.commit_type), ("alt (v0.1)", lambda s: "W" if OLD.search(s) else "F")):
    for part in ("kalibrierung", "holdout", "alle"):
        r = [x for x in rows if part == "alle" or x["stichprobe"] == part]
        p = [pred(x["betreff"]) for x in r]
        t = [x["von_hand"] for x in r]
        tp = sum(a == "W" and b == "W" for a, b in zip(p, t))
        pw, tw = p.count("W"), t.count("W")
        pl, ph = wilson(tp, pw)
        rl, rh = wilson(tp, tw)
        print(f"{name:11s} {part:13s} n={len(r):3d}  Wartung von Hand {tw:2d}, erkannt {pw:2d}, "
              f"Präzision {tp / pw:.2f} [{pl:.2f}–{ph:.2f}], Trefferquote {tp / tw:.2f} [{rl:.2f}–{rh:.2f}]")


def period(ts):
    m = dt.datetime.fromtimestamp(ts, dt.timezone.utc).month
    return "Mai–Jul" if m <= 7 else "Aug–Sep" if m <= 9 else "Okt–Dez"


print("\nWartungsanteil je Zeitraum (neue Heuristik)")
for per in ("Mai–Jul", "Aug–Sep", "Okt–Dez"):
    r = [x for x in rows if period(when[x["commit"]]) == per]
    hw = sum(x["von_hand"] == "W" for x in r)
    pw = sum(gk.commit_type(x["betreff"]) == "W" for x in r)
    tp = sum(x["von_hand"] == "W" and gk.commit_type(x["betreff"]) == "W" for x in r)
    pop = [x for x in log if period(int(x.split("|")[1])) == per]
    popw = sum(gk.commit_type(x.split("|", 2)[2]) == "W" for x in pop)
    lo, hi = wilson(hw, len(r))
    print(f"{per}: Stichprobe n={len(r):2d}, von Hand {hw / len(r):.0%} [{lo:.0%}–{hi:.0%}], Heuristik {pw / len(r):.0%}, "
          f"Trefferquote {tp / hw:.2f} · alle {len(pop)} Commits laut Heuristik {popw / len(pop):.0%}")
