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

# Commit-Typ aus der Betreffzeile: W = Wartung (Fehler beheben, prüfen/testen, dokumentieren),
# R = Release/Status (Versionsstand, Pakete, Statusdateien), F = Funktion (neu oder ausgebaut).
# Validiert an 150 von Hand klassifizierten Commits, siehe daten/stichprobe_wartung.csv und
# daten/validiere_heuristik.py.
K_FIX = re.compile(r"(\bfix(es|ed)?\b|\bfix:|-fix|behoben|behebt|bugfix|hotfix|regression|\brevert|korrektur|repariert|"
                   r"nacharbeit|\bfehlten?\b|\bremove\b|entfernt|\bstreich|übersetz|angeglichen|aufgeräumt\b(?!:))", re.I)
K_REV = re.compile(r"(\baudit|\breview\b|review-|befunde?\b|\btests?\b(?!.*(wip|in arbeit))|teststufe|harness|testrahmen|"
                   r"lint\b|abnahme|barrierefreiheit|accessibility)", re.I)
K_DOC = re.compile(r"(\bdoku\b|\bdocs?\b|readme|changelog|backlog|plan-1|fahrplan|\bdocument|handbuch|auf stand)", re.I)
K_REL = re.compile(r"(: version,|paket in dist|downloads|zum download|cert-export|deploy-katalog|^release|\blive:|^status|"
                   r"stand: |seite auf \d|auf \S+ \d+\.\d+)", re.I)
K_FEAT = re.compile(r"(\(entwurf\)|\(in arbeit\)|\(wip|neuer typ|: neu|^add |^neue? )", re.I)


def commit_type(subject):
    if K_REL.search(subject):
        return "R"
    if K_FIX.search(subject) or K_REV.search(subject) or K_DOC.search(subject):
        return "F" if K_FEAT.search(subject) and not K_FIX.search(subject) else "W"
    return "F"


CO_AUTHOR = re.compile(r"Co-Authored-By:\s*Claude\s*([^<\n]*?)\s*<", re.I)
SQUASH = re.compile(r"\(#\d+\)\s*$")


def utc(t):
    return dt.datetime.fromtimestamp(t, dt.timezone.utc)


def git(repo, *args):
    return subprocess.run(["git", "-C", repo, *args], capture_output=True, text=True, check=True).stdout


def read_commits(repo, rev):
    out = git(repo, "log", rev, "--no-merges", "--reverse", "--format=@@%H|%at|%ae|%s", "--numstat")
    bodies = {}
    for chunk in git(repo, "log", rev, "--no-merges", "--format=%x1e%H%x1f%B").split("\x1e")[1:]:
        h, b = chunk.split("\x1f", 1)
        bodies[h] = b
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
        models = sorted({(m.strip() or "ohne Angabe").replace(" (1M context)", "") for m in CO_AUTHOR.findall(bodies.get(h, ""))})
        commits.append(dict(h=h, t=int(t), ae=ae, s=s, files=files, typ=commit_type(s), models=models,
                            ai="anthropic" in ae.lower() or bool(models)))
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
                claude_author=sum(1 for c in cs if "anthropic" in c["ae"]),
                ai_author_or_coauthor=sum(1 for c in cs if c["ai"]),
                types={k: sum(1 for c in cs if c["typ"] == k) for k in "FWR"},
                squash=sum(1 for c in cs if SQUASH.search(c["s"])))


def touches(c, rx):
    return any(rx.search(f) for f, _, _ in c["files"])


def timeline(cs):
    t0 = min(c["t"] for c in cs)
    return [[int((c["t"] - t0) // 86400), c["typ"]] for c in sorted(cs, key=lambda c: c["t"])]


def maint_split(cs, day=30):
    """Wartungsanteil (Typ W) vor und ab Tag `day`, Release-Commits zählen mit in die Basis."""
    t0 = min(c["t"] for c in cs)
    out = {}
    for name, sel in (("tag0_29", lambda d: d < day), ("ab_tag30", lambda d: d >= day)):
        part = [c for c in cs if sel((c["t"] - t0) // 86400)]
        n = len(part)
        out[name] = dict(n=n, W=sum(c["typ"] == "W" for c in part), R=sum(c["typ"] == "R" for c in part),
                         w_share=round(sum(c["typ"] == "W" for c in part) / n, 3) if n else None)
    return out


def loc_series(cs, rx):
    t0, tot, series = None, 0, []
    for c in sorted(cs, key=lambda c: c["t"]):
        d = sum(a - r for f, a, r in c["files"] if rx.search(f) and not EXCLUDE.search(f))
        if d:
            t0 = c["t"] if t0 is None else t0
            tot += d
            series.append([int((c["t"] - t0) // 86400), tot])
    return series


def sloc_files(repo, rev, rx):
    """Code-Zeilen je Datei (ohne Leer- und Kommentarzeilen)."""
    files = [f for f in git(repo, "ls-tree", "-r", "--name-only", rev).split("\n") if f and rx.search(f) and not EXCLUDE.search(f)]
    out = {}
    for f in files:
        n, in_block = 0, False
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
        out[f] = n
    return out


def sloc(repo, rev, rx):
    return sum(sloc_files(repo, rev, rx).values())


def largest_file(repo, rev, rx):
    per = sloc_files(repo, rev, rx)
    f = max(per, key=per.get)
    return dict(datei=f, zeilen=per[f], anteil=round(per[f] / sum(per.values()), 3), dateien=len(per))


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
    res["since_jul16"] = stats([c for c in commits if utc(c["t"]).date() >= dt.date(2026, 7, 16)])
    merges = defaultdict(int)
    for line in git(repo, "log", REV_KITCHEN, "--merges", "--format=%at").split():
        merges[utc(int(line)).strftime("%Y-%m")] += 1
    res["merges_monthly"] = dict(sorted(merges.items()))
    mm = defaultdict(lambda: defaultdict(int))
    for c in commits:
        for mdl in c["models"]:
            mm[utc(c["t"]).strftime("%Y-%m")][mdl] += 1
    res["models_monthly"] = {k: dict(sorted(v.items(), key=lambda x: -x[1])) for k, v in sorted(mm.items())}

    loc, sl, big = {}, {}, {}
    for k, rx in KITCHEN_CODE.items():
        loc[k] = loc_series(cases[k], re.compile(rx))
        sl[k] = sloc(repo, REV_KITCHEN, re.compile(rx))
        big[k] = largest_file(repo, REV_KITCHEN, re.compile(rx))
    if dwg:
        dc = read_commits(dwg, REV_DWG)
        cases["dwgcli"] = dc
        res["dwgcli"] = stats(dc)
        res["dwgcli_since_jul16"] = res["dwgcli"]
        loc["dwgcli"] = loc_series(dc, re.compile(DWG_CODE))
        sl["dwgcli"] = sloc(dwg, REV_DWG, re.compile(DWG_CODE))
        big["dwgcli"] = largest_file(dwg, REV_DWG, re.compile(DWG_CODE))
    res["timeline_day0"] = {k: timeline(cases[k]) for k in TIMELINE if cases.get(k)}
    res["maint_split_day30"] = {k: maint_split(cases[k]) for k in TIMELINE if cases.get(k)}
    # Juli-Stand von ChartKitchen nach beiden Zählregeln (Thesenpapier: alle Zeilen; hier: ohne Leer-/Kommentarzeilen)
    rev_jul = git(repo, "rev-list", "-1", "--before=2026-07-15 23:59:59 +0000", REV_KITCHEN).strip()
    ck_rx = re.compile(KITCHEN_CODE["chartkitchen"])
    ck_files = [f for f in git(repo, "ls-tree", "-r", "--name-only", rev_jul).split("\n") if ck_rx.search(f)]
    res["chartkitchen_jul15"] = dict(rev=rev_jul[:8], sloc=sloc(repo, rev_jul, ck_rx),
                                     raw_lines=sum(len(git(repo, "show", f"{rev_jul}:{f}").splitlines()) for f in ck_files))
    res["loc_day0"] = loc
    res["sloc_now"] = sl
    res["largest_file"] = big
    print(json.dumps(res, indent=1))


if __name__ == "__main__":
    main()
