#!/usr/bin/env python3
"""Nacharbeit und Haltbarkeit des Codes (Whitepaper 2026, ab v0.4).

Aufruf aus dem Repo-Wurzelordner von PowerBI-Kitchen- (vollständiger Klon, nicht shallow):
  python3 -I whitepaper-2026/daten/nacharbeit.py > whitepaper-2026/daten/nacharbeit.json

Drei Messungen je Produkt, alle zum festen Stand REV:
1. Umschlag: hinzugefügte und gelöschte Zeilen im Quellcode (git numstat, ohne Merges, ohne Tests,
   Build und Fremdcode), getrennt nach Tag 0 bis 29 und ab Tag 30 seit dem ersten Commit.
2. Haltbarkeit: Von den nicht leeren Zeilen, die an einem Stichtag im Quellcode standen, wie viele
   stehen am Stand REV noch unverändert dort? Zwei Lesarten als Spanne: streng (`git blame`, jede
   Änderung an der Zeile zählt) und tolerant (`git blame -w -M -C`, Leerraum-Änderungen und
   verschobene Zeilen zählen nicht; kann leicht überschätzen, weil kopierte Zeilen der alten
   Herkunft zugerechnet werden). Eine Zeile gilt als erhalten, wenn ihr letzter
   ändernder Commit schon im Stand des Stichtags enthalten war.
3. Rücknahmen: Commits, deren Betreff eine Rücknahme nennt (Liste zur Kontrolle von Hand).
"""
import datetime as dt
import json
import re
import subprocess
import sys

REV = "decf4a52"  # origin/main am 19.12.2026, derselbe Stand wie git_kennzahlen.py
CODE = {
    "chartkitchen": r"^ibcsInspiredChartDeck/src/.*\.ts$",
    "pnl": r"^pnlByDatenWG/src/.*\.ts$",
    "mockupkitchen": r"^assets/mockup/.*\.m?js$",
}
EXCLUDE = re.compile(r"(^|/)(test|tests|dist|vendor|node_modules|data|research|raw)/|_generated|\.min\.|\.d\.ts$")
REVERT = re.compile(r"(^revert\b|zurückgenommen|zurücknehmen|wieder entfernt|rückgängig|zurückgestellt|rückbau|wieder raus)", re.I)


def git(*args):
    return subprocess.run(["git", *args], capture_output=True, text=True, check=True).stdout


def is_code(case, path):
    return re.search(CODE[case], path) and not EXCLUDE.search(path)


def commits_numstat():
    """(Zeit, Hash, Betreff, [(added, deleted, Pfad)]) für alle Commits ohne Merges bis REV, älteste zuerst."""
    out = git("log", REV, "--no-merges", "--reverse", "--numstat", "--format=@@%H\t%at\t%s")
    res, cur = [], None
    for line in out.splitlines():
        if line.startswith("@@"):
            h, t, s = line[2:].split("\t", 2)
            cur = (int(t), h, s, [])
            res.append(cur)
        elif line.strip() and cur:
            a, d, p = line.split("\t", 2)
            if a != "-":
                cur[3].append((int(a), int(d), p))
    return res


DIRS = {"chartkitchen": "ibcsInspiredChartDeck/src", "pnl": "pnlByDatenWG/src", "mockupkitchen": "assets/mockup"}


def rev_before(ts, case):
    """Letzter Commit vor dem Zeitpunkt ts (Commit-Datum), der den Quellcode des Produkts geändert hat."""
    iso = dt.datetime.fromtimestamp(ts, dt.timezone.utc).isoformat()
    return git("log", "-1", "--format=%H", f"--before={iso}", REV, "--", DIRS[case]).strip()


def files_at(rev, case):
    return [p for p in git("ls-tree", "-r", "--name-only", rev).splitlines() if is_code(case, p)]


def nonblank_lines(rev, path):
    return sum(1 for l in git("show", f"{rev}:{path}").splitlines() if l.strip())


def surviving(case, base_rev, flags):
    """Nicht leere Zeilen am Stand REV, deren letzter ändernder Commit schon im Stand base_rev enthalten war."""
    old = set(git("rev-list", base_rev).split())
    n = 0
    for path in files_at(REV, case):
        out = git("blame", *flags, "--line-porcelain", REV, "--", path)
        h = None
        for line in out.splitlines():
            if re.match(r"^[0-9a-f]{40} \d+ \d+", line):
                h = line[:40]
            elif line.startswith("\t"):
                if line[1:].strip() and h in old:
                    n += 1
    return n


def main():
    commits = commits_numstat()
    res = {"rev": REV}
    day = 86400
    for case in CODE:
        touching = [(t, h, s, [(a, d) for a, d, p in files if is_code(case, p)]) for t, h, s, files in commits]
        touching = [c for c in touching if c[3]]
        t0 = touching[0][0]
        r = {"first_commit": dt.datetime.fromtimestamp(t0, dt.timezone.utc).date().isoformat(), "umschlag": {}}
        for name, lo, hi in (("tag_0_29", 0, 30), ("ab_tag_30", 30, 10**6), ("gesamt", 0, 10**6)):
            sel = [c for c in touching if lo * day <= c[0] - t0 < hi * day]
            a = sum(x for c in sel for x, _ in c[3]); d = sum(y for c in sel for _, y in c[3])
            r["umschlag"][name] = {"commits": len(sel), "added": a, "deleted": d,
                                   "deleted_per_added": round(d / a, 3) if a else None}
        r["haltbarkeit"] = {}
        marks = [("tag_30", t0 + 30 * day)]
        if case == "chartkitchen":
            # Ende des Juli-Sprints: 15.07.2026, 24:00 Uhr MESZ
            marks.insert(0, ("sprint_15_07", int(dt.datetime(2026, 7, 15, 22, 0, tzinfo=dt.timezone.utc).timestamp())))
        for name, ts in marks:
            rev = rev_before(ts, case)
            base = sum(nonblank_lines(rev, p) for p in files_at(rev, case))
            streng = surviving(case, rev, [])
            tolerant = surviving(case, rev, ["-w", "-M", "-C"])
            r["haltbarkeit"][name] = {"stand": rev[:8], "zeilen_damals": base,
                                      "heute_unveraendert_streng": streng, "anteil_streng": round(streng / base, 3),
                                      "heute_unveraendert_tolerant": tolerant, "anteil_tolerant": round(tolerant / base, 3)}
        r["zeilen_heute"] = sum(nonblank_lines(REV, p) for p in files_at(REV, case))
        res[case] = r
    res["ruecknahmen"] = [{"datum": dt.datetime.fromtimestamp(t, dt.timezone.utc).date().isoformat(), "commit": h[:8], "betreff": s}
                          for t, h, s, _ in commits if REVERT.search(s)]
    res["commits_ohne_merges"] = len(commits)
    json.dump(res, sys.stdout, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
