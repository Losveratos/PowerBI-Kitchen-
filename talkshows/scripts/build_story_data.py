#!/usr/bin/env python3
"""Baut aus der SQLite die Daten für Story und Explorer:
  ../talkshows/talkshow-data.js   (window.TALK = {...}, kompakt, für beide Seiten)
  data/story_facts.json           (alle im Text genannten Zahlen, für check_numbers.py)

    python3 talkshows/scripts/build_story_data.py
"""
import json
import re
from collections import Counter, defaultdict

from db import BASE, connect

ELECTION_DAY = "2025-02-23"
BIG = ["Union", "SPD", "Grüne", "FDP", "AfD", "Linke", "BSW"]
# Zweitstimmen in % (Bundeswahlleiterin, endgültige Ergebnisse) und Sitze im Bundestag zu Beginn der Wahlperiode
ELECTIONS = {
    "2021": {"label": "Bundestagswahl 2021", "votes": {"Union": 24.14, "SPD": 25.71, "Grüne": 14.72, "FDP": 11.43, "AfD": 10.39, "Linke": 4.87, "BSW": None},  # Zweitstimmen nach der Berliner Wiederholungswahl 2024
             "seats": {"Union": 197, "SPD": 206, "Grüne": 118, "FDP": 91, "AfD": 83, "Linke": 39, "BSW": 0}, "seats_total": 735,
             "source": "https://www.bundeswahlleiterin.de/bundestagswahlen/2021/ergebnisse/bund-99.html"},
    "2025": {"label": "Bundestagswahl 2025", "votes": {"Union": 28.52, "SPD": 16.41, "Grüne": 11.61, "FDP": 4.33, "AfD": 20.8, "Linke": 8.77, "BSW": 4.98},
             "seats": {"Union": 208, "SPD": 120, "Grüne": 85, "FDP": 0, "AfD": 152, "Linke": 64, "BSW": 0}, "seats_total": 630,
             "source": "https://www.bundeswahlleiterin.de/bundestagswahlen/2025/ergebnisse/bund-99.html"},
}
ROLE_ORDER = ["Politik", "Journalismus", "Wissenschaft", "Verband/Unternehmen", "Thinktank/Stiftung",
              "Zivilgesellschaft", "Bürger/Betroffene", "Kultur/Sport/Unterhaltung", "Sonstiges"]


TITLES = re.compile(r"\b(Prof\.|Dr\.|med\.|rer\.\s?nat\.|h\.\s?c\.|Dipl\.-\w+\.?)\s*")


# Namensvarianten derselben Person (Gegenprobe aus dem Peer-Review v1)
ALIASES = {
    "fred pleitgen": "Frederik Pleitgen", "peter neumann": "Peter R. Neumann", "ulf röller": "Ulf-Jensen Röller",
    "andrii melnyk": "Andrij Melnyk", "andriy melnyk": "Andrij Melnyk", "daniel sturm": "Daniel Friedrich Sturm",
    "claus r. madsen": "Claus Ruhe Madsen", "johanes hano": "Johannes Hano", "isabella m. weber": "Isabella Weber",
    "marielusie beck": "Marieluise Beck", "andrei gurkov": "Andrey Gurkov", "güner yasemin balci": "Güner Balci",
    "reint e. gropp": "Reint Gropp", "c. aschenberg-dugnus": "Christine Aschenberg-Dugnus",
    "collien monica fernandes": "Collien Fernandes", "wolfram a. guenther": "Wolfram Guenther",
    "kristin-marie schwietzer": "Kristin Schwietzer", "khola-maryam hübsch": "Khola Maryam Hübsch",
    "khola hübsch": "Khola Maryam Hübsch", "jeanette zu fürstenberg": "Jeannette zu Fürstenberg",
    "ken weinstein": "Kenneth Weinstein", "burkhardt jung": "Burkhard Jung", "abdul chahin": "Abdul Kader Chahin",
    "m. brunnermeier": "Markus Brunnermeier", "kai h. warnecke": "Kai Warnecke", "ulrike herrman": "Ulrike Herrmann",
    "cathryn clüver ashbrook": "Cathryn Clüver Ashbrook", "cathryn cluever-ashbrook": "Cathryn Clüver Ashbrook",
    "clüver ashbrook": "Cathryn Clüver Ashbrook", "david precht": "Richard David Precht",
    "papperger": "Armin Papperger", "hattmannsdorfer": "Wolfgang Hattmannsdorfer", "bischof/\u200bgeorg bätzing": "Georg Bätzing",
}
ROLE_WORDS = re.compile(r"^(FDP|CDU|CSU|SPD|AfD|B’90|Grüne|Kanzler|Botschafter|Außenminister|Fraktionsvorsitzende[rn]?|"
                        r"Bundestagsabgeordnete[rn]?|Rentnerin|Rentner|Wirtschaftswissenschaftler(in)?|Der .*|Die .*)$")


def display(name: str) -> str:
    n = re.sub(r"\s+", " ", TITLES.sub("", name)).strip()
    n = re.sub(r"^[•·\-\s]+|^(?:vet\.|-?Ing\.)\s*", "", n).strip()
    n = re.sub(r"\s*\(+.*$", "", n).strip()
    return ALIASES.get(n.lower(), n)


def is_junk(n: str) -> bool:
    """Textreste aus Gästelisten, die keine Personen sind."""
    return (not n or not n[0].isupper() or len(n) > 45 or bool(re.search(r"[);„“]|\bhergestellt\b|Gemeinschaft", n))
            or bool(ROLE_WORDS.match(n)))


def union(p: str | None) -> str:
    return "Union" if p in ("CDU", "CSU") else (p or "unbekannt")


def main() -> None:
    con = connect()
    shows = [dict(zip(("id", "name", "broadcaster", "kind", "region"), r)) for r in con.execute(
        "SELECT show_id, name, broadcaster, kind, region FROM shows WHERE show_id IN (SELECT DISTINCT show_id FROM episodes) "
        "ORDER BY CASE kind WHEN 'tv_bund' THEN 0 WHEN 'tv_regional' THEN 1 ELSE 2 END, name")]
    sidx = {s["id"]: i for i, s in enumerate(shows)}
    topics = [t for (t,) in con.execute("SELECT topic FROM episode_topics GROUP BY 1 ORDER BY count(*) DESC")]
    tidx = {t: i for i, t in enumerate(topics)}
    ep_topics = defaultdict(list)
    for eid, t in con.execute("SELECT episode_id, topic FROM episode_topics ORDER BY confidence DESC"):
        ep_topics[eid].append(tidx[t])
    episodes, eidx = [], {}
    for eid, show, day, title, url in con.execute(
            "SELECT episode_id, show_id, air_date, title, url FROM episodes ORDER BY air_date, show_id"):
        eidx[eid] = len(episodes)
        episodes.append([day, sidx[show], title or "", ep_topics.get(eid, []), url or ""])
    people, pidx = [], {}
    orgs, oidx = [], {}
    for oid, name, sector in con.execute("SELECT org_id, name, lobby_sector FROM organisations ORDER BY name"):
        oidx[oid] = len(orgs)
        orgs.append([name.strip(), sector or "", oid])
    parties = BIG + ["Freie Wähler", "parteilos", "unbekannt", "ohne Parteiangabe"]
    paidx = {p: i for i, p in enumerate(parties)}
    ridx = {r: i for i, r in enumerate(ROLE_ORDER)}
    apps = []
    gvotes = defaultdict(Counter)
    for eid, pid, name, role, rcls, party, org, gender in con.execute(
            "SELECT a.episode_id, a.person_id, p.name, a.raw_role, a.role_class, a.party, a.org_id, p.gender "
            "FROM appearances a JOIN people p USING(person_id)"):
        dn = display(name)
        if is_junk(dn):
            continue
        key = dn.lower()  # gleiche Person aus TV (fs:) und Podcast (n:) zusammenführen
        if key not in pidx:
            pidx[key] = len(people)
            people.append(dn)
        pid = key
        if gender in ("w", "m"):
            gvotes[pidx[pid]][gender] += 1
        # Partei nur für Gäste in der Rolle Politik (Journalisten mit Parteibuch zählen nicht)
        pu = union(party) if rcls == "Politik" else "ohne Parteiangabe"
        apps.append([eidx[eid], pidx[pid], paidx.get(pu, paidx["unbekannt"]), ridx.get(rcls or "Sonstiges", 8),
                     oidx.get(org, -1), (role or "")[:90]])
    # Nach der Zusammenführung: Politik-Auftritte ohne belegte Partei übernehmen die Partei derselben Person,
    # wenn sie in allen anderen Folgen gleich ist (keine Parteiwechsler-Raterei)
    pol = paidx["unbekannt"], paidx["ohne Parteiangabe"]
    seen = defaultdict(set)
    for a in apps:
        if a[3] == ridx["Politik"] and a[2] not in pol:  # parteilos zählt mit, sonst erben Ausgetretene die alte Partei
            seen[a[1]].add(a[2])
    filled = 0
    for a in apps:
        if a[3] == ridx["Politik"] and a[2] in pol and len(seen.get(a[1], ())) == 1:
            a[2] = next(iter(seen[a[1]]))
            filled += 1
    print(f"  {filled} Politik-Auftritte ohne Partei nach Zusammenführung ergänzt")
    apps.sort(key=lambda a: (a[0], a[1]))
    # Geschlecht je zusammengeführter Person: nur wenn alle Teile übereinstimmen (classify_gender.py)
    genders = "".join((next(iter(gvotes[i])) if len(gvotes[i]) == 1 else "u") for i in range(len(people)))

    # ---------- Fakten für den Text ----------
    def kind(a): return shows[episodes[a[0]][1]]["kind"]
    def day(a): return episodes[a[0]][0]
    tvb = [a for a in apps if kind(a) == "tv_bund"]
    pol = [a for a in tvb if ROLE_ORDER[a[3]] == "Politik"]
    def share(rows, key):
        c = Counter(key(a) for a in rows)
        tot = sum(c.values())
        return {k: round(100 * v / tot, 1) for k, v in c.items()}, tot
    party_known = lambda rows: [a for a in rows if parties[a[2]] in BIG]  # noqa
    pre = party_known([a for a in pol if day(a) <= ELECTION_DAY])
    post = party_known([a for a in pol if day(a) > ELECTION_DAY])
    sh_pre, n_pre = share(pre, lambda a: parties[a[2]])
    sh_post, n_post = share(post, lambda a: parties[a[2]])
    roles_tvb, n_tvb = share(tvb, lambda a: ROLE_ORDER[a[3]])
    per_kind = {}
    for k in ("tv_bund", "tv_regional", "podcast"):
        rows = [a for a in apps if kind(a) == k]
        per_kind[k] = {"appearances": len(rows), "episodes": len({a[0] for a in rows}),
                       "episodes_total": sum(1 for e in episodes if shows[e[1]]["kind"] == k),
                       "roles": share(rows, lambda a: ROLE_ORDER[a[3]])[0]}
    top = Counter(a[1] for a in tvb).most_common(25)
    facts = {
        "episodes": len(episodes), "appearances": len(apps), "people": len(people),
        "shows": len(shows), "from": episodes[0][0], "to": episodes[-1][0],
        "tv_bund_appearances": n_tvb, "tv_bund_roles": roles_tvb,
        "party_pre": sh_pre, "party_pre_n": n_pre, "party_post": sh_post, "party_post_n": n_post,
        "per_kind": per_kind,
        "top_guests": [[people[p], n] for p, n in top],
        "lobby_appearances": sum(1 for a in apps if a[4] >= 0), "lobby_orgs": len(orgs),
        "party_unknown_share_politik": round(100 * sum(1 for a in pol if parties[a[2]] in ("unbekannt", "ohne Parteiangabe")) / len(pol), 1),
    }
    data = {"meta": {"stand": episodes[-1][0], "election_day": ELECTION_DAY,
                     "source": "fernsehserien.de (Sendertexte), RSS der Podcasts, Lobbyregister des Bundestags, abgeordnetenwatch, Wikidata"},
            "shows": shows, "topics": topics, "parties": parties, "roles": ROLE_ORDER, "people": people, "genders": genders,
            "orgs": orgs, "episodes": episodes, "apps": apps, "elections": ELECTIONS, "facts": facts}
    out = BASE.parent / "talkshows" / "talkshow-data.js"
    out.write_text("window.TALK=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    (BASE / "data" / "story_facts.json").write_text(json.dumps(facts, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"✓ {out.name}: {out.stat().st_size // 1024} KB, {len(episodes)} Folgen, {len(apps)} Auftritte")
    print(json.dumps({k: facts[k] for k in ('party_pre', 'party_post', 'tv_bund_roles', 'party_unknown_share_politik')}, ensure_ascii=False))


if __name__ == "__main__":
    main()
