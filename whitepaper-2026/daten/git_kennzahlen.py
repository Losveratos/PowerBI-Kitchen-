#!/usr/bin/env python3
"""Kennzahlen je Fall aus der Git-Historie (Whitepaper 2026).

Aufruf aus dem Repo-Wurzelordner von PowerBI-Kitchen-:
  python3 -I whitepaper-2026/daten/git_kennzahlen.py . [--dwg <Pfad zum Klon von Losveratos/dwg-cli>] \
      > whitepaper-2026/daten/git_kennzahlen.json

Stände sind fest eingetragen (REV_KITCHEN, REV_DWG), damit spätere Commits die Zahlen nicht ändern.
Aufwand: Commits mit Abstand <= 60 min bilden eine Sitzung; Dauer = erster bis letzter Commit + 20 min
Vorlauf. Squash-Merges verdichten Sitzungen, die Schätzung ist dort eine Untergrenze.
Code-Zeilen ab Tag 0: hinzugefügt minus gelöscht (git numstat), nur Quellcode, ohne Tests, Build und
Fremdcode. Aktueller Code (sloc): ohne Leer- und Kommentarzeilen.
"""
import datetime as dt
import json
import re
import subprocess
import sys
from collections import defaultdict

REV_KITCHEN = "decf4a52"  # origin/main am 19.12.2026
REV_DWG = "737fa01"       # Losveratos/dwg-cli main am 19.12.2026

KITCHEN_CASES = {
    "chartkitchen": r"^(ibcsInspiredChartDeck/|chartkitchen|ibcsKpiCard/)",
    "pnl": r"^(pnlByDatenWG/|pnl-)",
    "gantt": r"^dataKitchenGantt/",
    "mockupkitchen": r"^(mockup-kitchen|mockupkitchen|assets/mockup/|mockup-app/|mockup-live/)",
    "fabscan": r"^(fabric-app-scanner/|fabscan)",
    "talkshow": r"^(talkshow|talkshows/)",
    "klima": r"^(waermestreifen|assets/waermestreifen/|md/waermestreifen|strommix|whitepaper-strommix|eauto)",
    "whitepaper_v1": r"^(whitepaper-|ki-entwicklung-zehn)",
}
# Quellcode je Fall (für Code-Zeilen)
KITCHEN_CODE = {
    "chartkitchen": r"^ibcsInspiredChartDeck/src/.*\.ts$",
    "pnl": r"^pnlByDatenWG/src/.*\.ts$",
    "gantt": r"^dataKitchenGantt/src/.*\.ts$",
    "mockupkitchen": r"^assets/mockup/.*\.m?js$",
    "fabscan": r"^fabric-app-scanner/.*\.(py|m?js)$",
    "talkshow": r"^(talkshows/scripts/.*\.(py|sql)|talkshow-(story|explorer)\.html)$",
    "klima": r"^((strommix|eauto)/.*\.(py|m?js)|waermestreifen-3d\.html|strommix-story\.html|whitepaper-strommix\.(js|html)|eauto-klimabilanz\.html)$",
}
DWG_CODE = r"^.*\.(m?js|ts|tsx|py)$"
EXCLUDE = re.compile(r"(^|/)(test|tests|dist|vendor|node_modules|data|research|raw)/|_generated|\.min\.|\.d\.ts$")
TIMELINE = ["chartkitchen", "pnl", "mockupkitchen", "fabscan", "gantt", "dwgcli", "klima", "talkshow"]

FIX = re.compile(r"\b(fix|fixes|bugfix|hotfix|behoben|behebt|regression|revert|korrektur|repariert)", re.I)
MAINT = re.compile(r"(fix|behoben|behebt|bugfix|hotfix|regression|revert|korrektur|repariert|doku|docs|changelog|readme|"
                   r"statt|aufr[aä]um|cleanup|lint|politur|audit|nachgezogen|sync|abnahme|guide|version)", re.I)


def utc(t):
    return dt.datetime.fromtimestamp(t, dt.timezone.utc)


def git(repo, *args):
    return subprocess.run(["git", "-C", repo, *args], capture_output=True, text=True, check=True).stdout


def read_commits(repo, rev):
    out = git(repo, "log", rev, "--no-merges", "--reverse", "--format=@@%H|%at|%ae|%s", "--numstat")
    commits = []
    for block in out.split("@@")[1:]:
        lines = block.strip().split("\n")
        h, t, ae, s = lines[0].split("|", 3)
        files = []
        for line in lines[1:]:
            p = line.split("\t")
            if len(p) == 3:
                a, d = (0, 0) if p[0] == "-" else (int(p[0]), int(p[1]))
                files.append((p[2], a, d))
        commits.append(dict(h=h, t=int(t), ae=ae, s=s, files=files))
    return commits


def sessions(ts, gap=3600, pad=1200):
    ts = sorted(set(ts))
    if not ts:
        return 0, 0
    tot, n, start, prev = 0, 0, ts[0], ts[0]
    for t in ts[1:]:
        if t - prev > gap:
            tot += prev - start + pad
            n += 1
            start = t
        prev = t
    return (tot + prev - start + pad) / 3600, n + 1


def stats(cs):
    if not cs:
        return dict(commits=0)
    ts = [c["t"] for c in cs]
    h, n = sessions(ts)
    return dict(commits=len(cs), active_days=len({utc(t).date() for t in ts}), est_hours=round(h, 1), sessions=n,
                fix_share=round(sum(1 for c in cs if FIX.search(c["s"])) / len(cs), 3),
                first=utc(min(ts)).date().isoformat(), last=utc(max(ts)).date().isoformat(),
                claude_author=sum(1 for c in cs if "anthropic" in c["ae"]))


def touches(c, rx):
    return any(rx.search(f) for f, _, _ in c["files"])


def timeline(cs):
    t0 = min(c["t"] for c in cs)
    return [[int((c["t"] - t0) // 86400), 1 if MAINT.search(c["s"]) else 0] for c in sorted(cs, key=lambda c: c["t"])]


def loc_series(cs, rx):
    t0, tot, series = None, 0, []
    for c in sorted(cs, key=lambda c: c["t"]):
        d = sum(a - r for f, a, r in c["files"] if rx.search(f) and not EXCLUDE.search(f))
        if d:
            t0 = c["t"] if t0 is None else t0
            tot += d
            series.append([int((c["t"] - t0) // 86400), tot])
    return series


def sloc(repo, rev, rx):
    files = [f for f in git(repo, "ls-tree", "-r", "--name-only", rev).split("\n") if f and rx.search(f) and not EXCLUDE.search(f)]
    n = 0
    for f in files:
        in_block = False
        for line in git(repo, "show", f"{rev}:{f}").split("\n"):
            s = line.strip()
            if in_block:
                in_block = "*/" not in s
                continue
            if not s or s.startswith(("//", "#", "<!--")):
                continue
            if s.startswith("/*"):
                in_block = "*/" not in s
                continue
            n += 1
    return n


def main():
    repo = sys.argv[1]
    dwg = sys.argv[sys.argv.index("--dwg") + 1] if "--dwg" in sys.argv else None
    commits = read_commits(repo, REV_KITCHEN)
    res, cases = {}, {}
    for k, rx in KITCHEN_CASES.items():
        cases[k] = [c for c in commits if touches(c, re.compile(rx))]
        res[k] = stats(cases[k])
    allrx = [re.compile(x) for x in KITCHEN_CASES.values()]
    res["website_rest"] = stats([c for c in commits if c["files"] and not any(touches(c, r) for r in allrx)])
    res["ALL"] = stats(commits)
    res["cal_jul6_15"] = stats([c for c in commits if dt.date(2026, 7, 6) <= utc(c["t"]).date() <= dt.date(2026, 7, 15)])
    m = defaultdict(list)
    for c in commits:
        m[utc(c["t"]).strftime("%Y-%m")].append(c)
    res["monthly"] = {k: stats(v) for k, v in sorted(m.items())}

    loc, sl = {}, {}
    for k, rx in KITCHEN_CODE.items():
        loc[k] = loc_series(cases[k], re.compile(rx))
        sl[k] = sloc(repo, REV_KITCHEN, re.compile(rx))
    if dwg:
        dc = read_commits(dwg, REV_DWG)
        cases["dwgcli"] = dc
        res["dwgcli"] = stats(dc)
        loc["dwgcli"] = loc_series(dc, re.compile(DWG_CODE))
        sl["dwgcli"] = sloc(dwg, REV_DWG, re.compile(DWG_CODE))
    res["timeline_day0"] = {k: timeline(cases[k]) for k in TIMELINE if cases.get(k)}
    res["loc_day0"] = loc
    res["sloc_now"] = sl
    print(json.dumps(res, indent=1))


if __name__ == "__main__":
    main()
