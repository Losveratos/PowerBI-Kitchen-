#!/usr/bin/env python3
"""Nicht gemergte Zweige einordnen (Whitepaper 2026, ab v0.4).

Git nennt einen Zweig „nicht gemergt“, sobald einer seiner Commits nicht im Hauptstand liegt. Nach einem
Squash-Merge trifft das auf jeden Zweig zu, obwohl sein Inhalt übernommen ist. Das Skript trennt deshalb:
Zweige mit gemergtem Pull Request, mit offenem Pull Request und ohne Pull Request.

Vorbereitung (Stand 20.12.2026):
  git fetch origin '+refs/heads/*:refs/remotes/origin/*'
  for p in 1 2; do gh api "repos/Losveratos/PowerBI-Kitchen-/pulls?state=all&per_page=100&page=$p" \
      --jq '.[]|[.number,.head.ref,.state,(.merged_at//"")]|@tsv'; done > whitepaper-2026/daten/pull_requests_zweige.tsv
Aufruf:
  python3 -I whitepaper-2026/daten/zweige.py > whitepaper-2026/daten/zweige.txt
"""
import pathlib
import subprocess

HERE = pathlib.Path(__file__).parent
STICHTAG = "2026-12-20"
ALT = "2026-11-20"  # älter als 30 Tage


def git(*args):
    return subprocess.run(["git", *args], capture_output=True, text=True, check=True).stdout


prs = {}
for line in (HERE / "pull_requests_zweige.tsv").read_text(encoding="utf-8").splitlines():
    nr, ref, state, merged = (line.split("\t") + [""])[:4]
    prs.setdefault(ref, []).append((state, bool(merged)))

rows = []
for ref in git("for-each-ref", "refs/remotes/origin", "--no-merged", "origin/main", "--format=%(refname:short)").split():
    name = ref.split("/", 1)[1]
    if name == "HEAD":
        continue
    datum = git("log", "-1", "--format=%cs", ref).strip()
    if datum > STICHTAG:
        continue
    eigene = sum(1 for c in git("cherry", "origin/main", ref).splitlines() if c.startswith("+"))
    art = ("PR gemergt" if any(m for _, m in prs.get(name, [])) else
           "PR offen" if any(s == "open" for s, _ in prs.get(name, [])) else
           "PR geschlossen" if name in prs else "kein PR")
    rows.append((art, datum, eigene, name))

print(f"Nicht gemergte Zweige laut Git am {STICHTAG}: {len(rows)}")
for art in ("PR gemergt", "PR offen", "PR geschlossen", "kein PR"):
    r = [x for x in rows if x[0] == art]
    if r:
        print(f"  {art}: {len(r)}, davon letzter Commit vor {ALT}: {sum(1 for x in r if x[1] < ALT)}")
print()
for art, datum, eigene, name in sorted(rows):
    print(f"{art}\t{datum}\t{eigene} eigene Commits\t{name}")
