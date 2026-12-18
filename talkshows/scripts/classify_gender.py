#!/usr/bin/env python3
"""Geschlecht je Person (w, m, unbekannt) für den Filter im Explorer.

Abgeleitet aus der öffentlichen Vorstellung, keine Selbstauskunft. Drei Stufen, die erste
mit einem klaren Ergebnis gilt:
  1. vorstellung: weibliche oder männliche Berufs- und Funktionsbezeichnungen in den Gästetexten
     aller Auftritte der Person („Journalistin“, „Bundestagsabgeordneter“), Mehrheit mit Abstand
  2. wikidata: Eigenschaft P21 bei bekannter QID oder bei genau einem Menschen mit diesem Namen
  3. vorname: Vornamen, die in Stufe 1 und 2 eindeutig einem Geschlecht zugeordnet sind (mindestens
     3 Personen mit 90 %, oder nur ein Geschlecht belegt), ohne Vornamen, die für beide üblich sind
Alles andere bleibt „unbekannt“. Nichtbinäre Personen bildet das Verfahren nicht verlässlich ab.

    python3 talkshows/scripts/classify_gender.py [--no-wikidata]
"""
import argparse
import json
import re
import urllib.parse
from collections import Counter, defaultdict

from db import connect, fetch

# Weibliche Personenbezeichnungen: Basis mit typischer Endung plus „-in“ („Journalistin“, „Präsidentin“).
# Männliche Formen zählen nur, wenn genau diese Basis irgendwo in den Daten auch weiblich vorkommt.
# So zählen Adjektive wie „Bayerischer“ oder „Neuer“ nicht mit.
STEM = r"[A-ZÄÖÜa-zäöüß][A-Za-zÄÖÜäöüß-]+?(?:er|ist|ent|or|at|og|eur|ant|ekt|eut|ar|ör|af|oph|är|ier|aut|wirt|chef|ling)"
FEM = re.compile(r"\b(" + STEM + r")in(?:nen)?\b")
WORD = re.compile(r"\b[A-ZÄÖÜ][A-Za-zÄÖÜäöüß-]+\b")
FEM_UML = re.compile(r"\b\w*(Ärztin|Anwältin|Rätin|Bäuerin|Köchin|Fürstin|Gräfin|Wirtin)\b")
MASC_UML = re.compile(r"\b\w*(Arzt|Anwalt|Landrat|Stadtrat|Gemeinderat|Fürst|Graf)\b")
# Substantivierte Adjektive ohne Artikel: -e weiblich, -er männlich („Bundestagsabgeordnete“, „Vorsitzender“)
ADJ = r"(?:abgeordnet|vorsitzend|bevollmächtigt|sachverständig|delegiert)"
FEM_ADJ = re.compile(r"(?:\b|-)\w*" + ADJ + r"e\b(?!\s+(?:des|der)\b)", re.I)
MASC_ADJ = re.compile(r"(?:\b|-)\w*" + ADJ + r"er\b", re.I)
NOT_PERSON = {"Berl", "Mediz", "Diszipl", "Termin"}
BASES: set = set()


def learn_bases(texts):
    for t in texts:
        for m in FEM.finditer(t or ""):
            BASES.add(m.group(1))
    BASES.update({b + "e" for b in list(BASES) if b.endswith("og")})  # Politologin -> Politologe


def votes_from_text(text: str) -> Counter:
    c = Counter()
    if not text:
        return c
    t = re.sub(r"\(.*?\)", " ", text)
    c["w"] += sum(1 for m in FEM.finditer(t) if m.group(1) not in NOT_PERSON)
    c["m"] += sum(1 for w in WORD.findall(t) if w in BASES)
    c["w"] += len(FEM_UML.findall(t)) + len(FEM_ADJ.findall(t))
    c["m"] += len(MASC_UML.findall(t)) + len(MASC_ADJ.findall(t))
    return c


def decide(c: Counter) -> str | None:
    w, m = c["w"], c["m"]
    if w + m == 0:
        return None
    if w >= 1 and w >= 2 * m:
        return "w"
    if m >= 1 and m >= 3 * w:  # männliche Formen werden auch generisch benutzt: strengere Schwelle
        return "m"
    return None


TITLE = re.compile(r"^(?:Prof\.|Dr\.|med\.|rer\.|nat\.|phil\.|h\.\s?c\.|jur\.|Sir|Dame|PD|·|-)$", re.I)


def first_name(name: str) -> str | None:
    parts = [p for p in name.strip().split() if not TITLE.match(p)]
    if len(parts) < 2:
        return None
    return parts[0].split("-")[0].lower()


# Vornamen, die für Frauen und Männer gebräuchlich sind: nie allein aus dem Vornamen schließen
UNISEX = {"kim", "andrea", "sascha", "mischa", "robin", "toni", "alex", "chris", "jule", "maxi", "luca", "nicola", "eike",
          "kai", "jo", "sam", "charlie", "dominique", "jean", "ali", "noa", "noah", "ariel", "yael", "mika", "joschka"}


SPARQL = "https://query.wikidata.org/sparql"


def wikidata_by_qid(qids: list[str], con) -> dict:
    out = {}
    for i in range(0, len(qids), 80):
        vals = " ".join("wd:" + q for q in qids[i:i + 80])
        q = f"SELECT ?i ?g WHERE {{ VALUES ?i {{ {vals} }} ?i wdt:P21 ?g }}"
        try:
            res = json.loads(fetch(SPARQL + "?" + urllib.parse.urlencode({"query": q, "format": "json"}), con))
        except Exception as e:  # Wikidata ist optional
            print("Wikidata QID-Abfrage übersprungen:", e)
            return out
        for b in res["results"]["bindings"]:
            out.setdefault(b["i"]["value"].rsplit("/", 1)[1], set()).add(b["g"]["value"].rsplit("/", 1)[1])
    return out


def wikidata_by_label(names: list[str], con) -> dict:
    """Name -> Menge der Geschlechter aller Menschen mit genau diesem deutschen Label."""
    out = defaultdict(set)
    for i in range(0, len(names), 60):
        chunk = [n for n in names[i:i + 60] if '"' not in n and "\\" not in n]
        vals = " ".join(f'"{n}"@de' for n in chunk)
        q = f"SELECT ?l ?i ?g WHERE {{ VALUES ?l {{ {vals} }} ?i rdfs:label ?l; wdt:P31 wd:Q5; wdt:P21 ?g }}"
        try:
            res = json.loads(fetch(SPARQL + "?" + urllib.parse.urlencode({"query": q, "format": "json"}), con))
        except Exception as e:
            print("Wikidata Namensabfrage übersprungen:", e)
            return out
        for b in res["results"]["bindings"]:
            out[b["l"]["value"]].add((b["i"]["value"].rsplit("/", 1)[1], b["g"]["value"].rsplit("/", 1)[1]))
    return out


WD_GENDER = {"Q6581072": "w", "Q1052281": "w", "Q6581097": "m", "Q2449503": "m"}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--no-wikidata", action="store_true")
    args = ap.parse_args()
    con = connect()
    cols = [r[1] for r in con.execute("PRAGMA table_info(people)")]
    if "gender" not in cols:
        con.execute("ALTER TABLE people ADD COLUMN gender TEXT")
        con.execute("ALTER TABLE people ADD COLUMN gender_source TEXT")
    people = {pid: (name, qid) for pid, name, qid in con.execute("SELECT person_id, name, wikidata_qid FROM people")}
    texts = defaultdict(list)
    for pid, role in con.execute("SELECT person_id, raw_role FROM appearances WHERE raw_role IS NOT NULL"):
        # Rollen aus Folgentexten („aus Folgentext:“) können andere Personen beschreiben
        if role and not role.startswith("aus Folgentext"):
            texts[pid].append(role)

    learn_bases(t for ts in texts.values() for t in ts)
    result, weak = {}, {}
    for pid in people:
        c = Counter()
        for t in texts.get(pid, []):
            c += votes_from_text(t)
        g = decide(c)
        weak[pid] = c["w"] + c["m"]
        if g:
            result[pid] = (g, "vorstellung")

    if not args.no_wikidata:
        open_q = {pid: q for pid, (n, q) in people.items() if pid not in result and q}
        byq = wikidata_by_qid(sorted(set(open_q.values())), con)
        for pid, q in open_q.items():
            gs = {WD_GENDER.get(x) for x in byq.get(q, set())} - {None}
            if len(gs) == 1:
                result[pid] = (gs.pop(), "wikidata")
        open_n = {pid: n for pid, (n, q) in people.items() if pid not in result}
        byl = wikidata_by_label(sorted(set(open_n.values())), con)
        for pid, n in open_n.items():
            hits = byl.get(n, set())
            gs = {WD_GENDER.get(g) for _, g in hits} - {None}
            if len({i for i, _ in hits}) == 1 and len(gs) == 1:
                result[pid] = (gs.pop(), "wikidata")

    # Vornamen aus den sicheren Fällen lernen
    fn = defaultdict(Counter)
    for pid, (g, _) in result.items():
        f = first_name(people[pid][0])
        if f:
            fn[f][g] += 1
    for pid, (name, _) in people.items():
        if pid in result:
            continue
        f = first_name(name)
        c = fn.get(f)
        if c and f not in UNISEX and (sum(c.values()) >= 3 or len(c) == 1):
            g, n = c.most_common(1)[0]
            if n / sum(c.values()) >= .9:
                result[pid] = (g, "vorname")

    for pid, (g, src) in list(result.items()):
        f = first_name(people[pid][0]); c = fn.get(f)
        if src == "vorstellung" and c and sum(c.values()) >= 6:
            top, n = c.most_common(1)[0]
            if top != g and n / sum(c.values()) >= .9 and weak.get(pid, 0) <= 2:
                result[pid] = (top, "vorname")
    con.execute("UPDATE people SET gender='unbekannt', gender_source=NULL")
    con.executemany("UPDATE people SET gender=?, gender_source=? WHERE person_id=?",
                    [(g, s, pid) for pid, (g, s) in result.items()])
    con.commit()
    st = Counter((g, s) for g, s in result.values())
    n = len(people)
    print(f"{n} Personen: " + ", ".join(f"{g}/{s} {v}" for (g, s), v in sorted(st.items())) +
          f", unbekannt {n - len(result)}")
    # Auftrittsgewichtet
    for g, cnt in con.execute("SELECT p.gender, count(*) FROM appearances a JOIN people p USING(person_id) GROUP BY 1"):
        print("  Auftritte", g, cnt)


if __name__ == "__main__":
    main()
