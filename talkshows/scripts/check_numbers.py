#!/usr/bin/env python3
"""Prüft die fest eingetragenen Zahlen der Story gegen talkshow-data.js.
Jede Zahl wird aus den Daten neu gerechnet und muss so im HTML stehen.

    python3 talkshows/scripts/check_numbers.py
"""
import json
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
T = json.loads((ROOT / "talkshows/talkshow-data.js").read_text(encoding="utf-8")[len("window.TALK="):].rstrip().rstrip(";"))
HTML = (ROOT / "talkshow-story.html").read_text(encoding="utf-8")
BIG = ["Union", "SPD", "Grüne", "FDP", "AfD", "Linke", "BSW"]
EP, A, SH = T["episodes"], T["apps"], T["shows"]
ED = T["meta"]["election_day"]


def de(v: float, d: int = 1) -> str:
    return f"{v:,.{d}f}".replace(",", "X").replace(".", ",").replace("X", ".")


def n(v: int) -> str:
    return f"{v:,}".replace(",", ".")


kind = lambda a: SH[EP[a[0]][1]]["kind"]
role = lambda a: T["roles"][a[3]]
party = lambda a: T["parties"][a[2]]
day = lambda a: EP[a[0]][0]
TVB = [a for a in A if kind(a) == "tv_bund"]
POL = [a for a in TVB if role(a) == "Politik" and party(a) in BIG]
pre = [a for a in POL if day(a) <= ED]
post = [a for a in POL if day(a) > ED]
rc = Counter(role(a) for a in TVB)


def share(rows, p):
    return 100 * sum(1 for a in rows if party(a) == p) / len(rows)


def votes(y, p):
    v = T["elections"][y]["votes"]
    return 100 * v[p] / sum(v[q] or 0 for q in BIG)


EXPECT = {
    "Auftritte gesamt": n(len(A)),
    "Folgen mit Gästen": n(len({a[0] for a in A})),
    "Folgen gesamt": n(len(EP)),
    "Personen": n(len(T["people"])),
    "Politik im Bund": de(100 * rc["Politik"] / len(TVB)) + " %",
    "Journalismus im Bund": de(100 * rc["Journalismus"] / len(TVB)) + " %",
    "Wissenschaft im Bund": de(100 * rc["Wissenschaft"] / len(TVB)) + " %",
    "Grüne vor der Wahl": de(share(pre, "Grüne")) + " %",
    "FDP vor der Wahl": de(share(pre, "FDP")) + " %",
    "AfD vor der Wahl": de(share(pre, "AfD")) + " %",
    "AfD vor der Wahl n": f"{sum(1 for a in pre if party(a) == 'AfD')} von {n(len(pre))}",
    "Union nach der Wahl": de(share(post, "Union")) + " %",
    "SPD nach der Wahl": de(share(post, "SPD")) + " %",
    "AfD nach der Wahl": de(share(post, "AfD")) + " %",
    "AfD nach der Wahl n": f"{sum(1 for a in post if party(a) == 'AfD')} von {n(len(post))}",
    "Union Stimmenanteil 2025": de(votes("2025", "Union")) + " %",
    "AfD Stimmenanteil 2025": de(votes("2025", "AfD")) + " %",
    "AfD Stimmenanteil 2021": de(votes("2021", "AfD")) + " %",
    "Ohne Partei": de(T["facts"]["party_unknown_share_politik"]) + " %",
    "Lobby-Auftritte": f"<span class=\"big\">{T['facts']['lobby_appearances']}</span>",
}
bad = [(k, v) for k, v in EXPECT.items() if v not in HTML]
for k, v in EXPECT.items():
    print(f"{'✓' if (k, v) not in bad else '✗'} {k:28s} {v}")
if bad:
    print(f"\n{len(bad)} Zahlen stehen nicht so in talkshow-story.html")
    sys.exit(1)
print("\n✓ alle geprüften Zahlen stimmen")
