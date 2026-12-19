#!/usr/bin/env python3
"""Prüft die Commit-Typ-Heuristik aus git_kennzahlen.py gegen die Hand-Klassifikation.

Aufruf: python3 -I whitepaper-2026/daten/validiere_heuristik.py
Stichprobe: 100 zufällige Commits (Seed 2026) zum Kalibrieren der Regeln, danach 50 weitere (Seed 2027)
als Holdout, von Hand klassifiziert, nachdem die Regeln feststanden (die Vorhersage war dabei
sichtbar; das ist eine Grenze dieser Prüfung). Klassen: W Wartung,
R Release/Status, F Funktion. Verglichen wird zusätzlich die alte Stichwortliste aus Entwurf v0.1.
"""
import csv
import importlib.util
import pathlib
import re

here = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("gk", here / "git_kennzahlen.py")
gk = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gk)
OLD = re.compile(r"(fix|behoben|behebt|bugfix|hotfix|regression|revert|korrektur|repariert|doku|docs|changelog|readme|"
                 r"statt|aufr[aä]um|cleanup|lint|politur|audit|nachgezogen|sync|abnahme|guide|version)", re.I)

rows = list(csv.DictReader(open(here / "stichprobe_wartung.csv", encoding="utf-8")))
for name, pred in (("neu", gk.commit_type), ("alt (v0.1)", lambda s: "W" if OLD.search(s) else "F")):
    for part in ("kalibrierung", "holdout"):
        r = [x for x in rows if x["stichprobe"] == part]
        p = [pred(x["betreff"]) for x in r]
        t = [x["von_hand"] for x in r]
        tp = sum(a == "W" and b == "W" for a, b in zip(p, t))
        pw, tw = p.count("W"), t.count("W")
        acc = sum((a == "W") == (b == "W") for a, b in zip(p, t)) / len(r)
        print(f"{name:11s} {part:13s} n={len(r):3d}  Wartung von Hand {tw:2d}, erkannt {pw:2d}, "
              f"Präzision {tp / pw:.2f}, Trefferquote {tp / tw:.2f}, Genauigkeit W/nicht-W {acc:.0%}")
