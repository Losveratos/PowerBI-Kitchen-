#!/usr/bin/env python3
"""Personen anreichern: Wikidata (QID, Parteimitgliedschaft mit Zeitraum) über
die Action-API (wbsearchentities, wbgetentities) und abgeordnetenwatch (Mandate).
Partei gilt nur, wenn sie zum Sendetermin belegt ist.

    python3 talkshows/scripts/enrich_people.py [--limit 50]
"""
import argparse
import json
import re
import urllib.parse

from db import connect, fetch, now

WD = "https://www.wikidata.org/w/api.php"
AW = "https://www.abgeordnetenwatch.de/api/v2"


def wd(params: dict, con) -> dict:
    url = WD + "?" + urllib.parse.urlencode({**params, "format": "json"})
    return json.loads(fetch(url, con))


def entities(qids: list[str], con) -> dict:
    out = {}
    for i in range(0, len(qids), 50):
        out.update(wd({"action": "wbgetentities", "ids": "|".join(qids[i:i + 50]),
                       "props": "labels|descriptions|claims|sitelinks", "languages": "de|en"}, con)
                   .get("entities", {}))
    return out


def claim_ids(ent: dict, prop: str) -> list[dict]:
    out = []
    for c in ent.get("claims", {}).get(prop, []):
        v = c.get("mainsnak", {}).get("datavalue", {}).get("value")
        if not isinstance(v, dict) or "id" not in v:
            continue
        q = c.get("qualifiers", {})
        t = lambda p: (q.get(p, [{}])[0].get("datavalue", {}).get("value", {}).get("time") or "")[1:11] or None  # noqa
        out.append({"id": v["id"], "start": t("P580"), "end": t("P582")})
    return out


def best_match(name: str, con) -> tuple[str | None, list]:
    hits = wd({"action": "wbsearchentities", "search": name, "language": "de", "type": "item", "limit": 7}, con)
    cands = [h["id"] for h in hits.get("search", []) if h.get("label", "").lower() == name.lower()
             or name.lower() in [a.lower() for a in h.get("aliases", [])]]
    if not cands:
        return None, hits.get("search", [])
    ents = entities(cands, con)
    humans = [q for q in cands if any(c["id"] == "Q5" for c in claim_ids(ents.get(q, {}), "P31"))]
    if len(humans) == 1:
        return humans[0], []
    if humans:  # mehrere Namensgleiche: der bekannteste, wenn klar vorn
        ranked = sorted(humans, key=lambda q: -len(ents[q].get("sitelinks", {})))
        a, b = (len(ents[q].get("sitelinks", {})) for q in ranked[:2])
        if a >= 3 * max(b, 1):
            return ranked[0], []
    return None, [{"qid": q, "desc": ents.get(q, {}).get("descriptions", {}).get("de", {}).get("value")} for q in humans]


PARTY_SHORT = {
    "Christlich Demokratische Union Deutschlands": "CDU", "Christlich-Soziale Union in Bayern": "CSU",
    "Sozialdemokratische Partei Deutschlands": "SPD", "Bündnis 90/Die Grünen": "Grüne",
    "Freie Demokratische Partei": "FDP", "Alternative für Deutschland": "AfD", "Die Linke": "Linke",
    "Bündnis Sahra Wagenknecht": "BSW", "Bündnis Sahra Wagenknecht – Vernunft und Gerechtigkeit": "BSW",
    "Freie Wähler": "Freie Wähler",
}
ROLE_PARTY = [("CDU/CSU", None), ("CDU", "CDU"), ("CSU", "CSU"), ("SPD", "SPD"), ("Grüne", "Grüne"),
              ("FDP", "FDP"), ("AfD", "AfD"), ("Linke", "Linke"), ("LINKE", "Linke"), ("BSW", "BSW"), ("Freie Wähler", "Freie Wähler"), ("FREIE WÄHLER", "Freie Wähler")]


def short(label: str) -> str:
    return PARTY_SHORT.get(label, label)


def party_from_role(role: str | None) -> str | None:
    """Partei, wenn die Sendung sie in der Vorstellung nennt („CDU, Bundestagsabgeordneter“)."""
    if not role or role.startswith("aus Folgentext:"):
        return None  # Textfenster aus Podcast-Beschreibungen sind zu unsicher für eine Partei
    if re.search(r"\bparteilos", role):
        return "parteilos"
    role = FORMER.sub(" ", role)
    found = {p for token, p in ROLE_PARTY
             if p and re.search(rf"(?<![\w-]){re.escape(token)}(?![\w-]*(?:{NOT_MEMBER}))", role)}
    return found.pop() if len(found) == 1 else None


# „(zuvor Grüne)“, „ehemals SPD“: frühere Partei zählt nicht; „AfD-Anhänger“, „AfD-Experte“: keine Mitgliedschaft
FORMER = re.compile(r"\((?:zuvor|früher|ehemals|bis \d{4})[^)]*\)|(?:zuvor|früher|ehemals|ehemalige[rs]?|Ex-)\s*(?:Mitglied (?:der|bei) )?\S+", re.I)
NOT_MEMBER = (r"Mitglied ist|Anhänger|Wähler|Veranstaltung|Experte|Expertin|Kritiker|Aussteiger|Forscher|Verbot|"
              r"Sympathisant|Umfeld|Vater|Mutter|Thema|Erfolg|Hochburg|Wahlkampf")


POLITICS = re.compile(r"Politiker|abgeordnete|Minister|Staatssekretär|Bürgermeister|Fraktion|Generalsekretär|"
                      r"Kanzler|Parteivorsitz|Landrat|Senator|Bundespräsident|Parteichef|Spitzenkandidat", re.I)
TITLES = re.compile(r"\b(Prof\.|Dr\.|med\.|h\.\s?c\.|Dipl\.-\w+\.?)\s*")


def party_at(spans: list[dict], day: str, labels: dict) -> str | None:
    hits = {labels.get(s["id"], s["id"]) for s in spans
            if (s["start"] is None or s["start"] <= day) and (s["end"] is None or day <= s["end"])}
    return hits.pop() if len(hits) == 1 else None


def aw_politician(name: str, con) -> int | None:
    first, _, last = name.rpartition(" ")
    url = f"{AW}/politicians?" + urllib.parse.urlencode({"first_name": first, "last_name": last})
    data = json.loads(fetch(url, con)).get("data", [])
    return data[0]["id"] if len(data) == 1 else None


def reassign_parties(con) -> int:
    """Parteien aus der Vorstellung nach den aktuellen Regeln neu ableiten und Übernahmen
    aus anderen Folgen zurücksetzen, damit propagate_party sie frisch bestimmt."""
    n = 0
    for eid, pid, role, party, src in con.execute(
            "SELECT episode_id, person_id, raw_role, party, party_source FROM appearances "
            "WHERE party_source LIKE 'Vorstellung%' OR party_source LIKE 'Politikrolle%' "
            "OR party_source LIKE 'keine Politikrolle%'").fetchall():
        fr = party_from_role(role)
        if fr:
            new, nsrc = short(fr), "Vorstellung in der Sendung"
        elif role and POLITICS.search(role) or src.startswith("Vorstellung derselben") or src.startswith("Politikrolle"):
            new, nsrc = "unbekannt", "Politikrolle ohne belegte Partei"
        else:
            new, nsrc = "ohne Parteiangabe", "keine Politikrolle laut Vorstellung"
        if new != party or not src.startswith(nsrc):
            con.execute("UPDATE appearances SET party=?, party_source=? WHERE episode_id=? AND person_id=?",
                        (new, f"{nsrc}@{now()[:10]}", eid, pid))
            n += 1
    con.commit()
    return n


def propagate_party(con) -> int:
    """„unbekannt“ füllen, wenn dieselbe Person in einer anderen Folge mit Partei vorgestellt wurde:
    die Angabe des zeitlich nächsten Auftritts, nur wenn sie nicht wechselt (keine Parteiwechsler-Raterei)."""
    known: dict[str, list] = {}
    for pid, day, party in con.execute(
            "SELECT a.person_id, e.air_date, a.party FROM appearances a JOIN episodes e USING(episode_id) "
            "WHERE (a.party_source LIKE 'Vorstellung in der Sendung%' OR a.party_source LIKE 'wikidata:Q%@%') "
            "AND a.party NOT IN ('unbekannt','ohne Parteiangabe')"):
        known.setdefault(pid, []).append((day, party))
    n = 0
    for eid, pid, day in con.execute(
            "SELECT a.episode_id, a.person_id, e.air_date FROM appearances a JOIN episodes e USING(episode_id) "
            "WHERE a.party = 'unbekannt'").fetchall():
        spans = known.get(pid)
        if not spans or len({p for _, p in spans}) != 1:
            continue
        con.execute("UPDATE appearances SET party=?, party_source=? WHERE episode_id=? AND person_id=?",
                    (spans[0][1], f"Vorstellung derselben Person in anderer Folge@{now()[:10]}", eid, pid))
        n += 1
    con.commit()
    return n


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--wikidata", action="store_true",
                    help="Wikidata für Politiker ohne Partei in der Vorstellung fragen (stark gedrosselt, langsam)")
    args = ap.parse_args()
    con = connect()
    rows = con.execute("SELECT person_id, name FROM people WHERE wikidata_qid IS NULL AND "
                       + ("(note IS NULL OR note LIKE 'wd:%' OR note = 'ohne Wikidata-Abfrage')" if args.wikidata else "note IS NULL")).fetchall()
    if args.limit:
        rows = rows[: args.limit]
    roles = {pid: " ".join(r for (r,) in con.execute(
        "SELECT raw_role FROM appearances WHERE person_id=? AND raw_role IS NOT NULL", (pid,))) for pid, _ in rows}
    for i, (pid, name) in enumerate(rows, 1):
        role = roles.get(pid) or ""
        politician = bool(party_from_role(role) or POLITICS.search(role))
        if not politician:
            # Wikidata ist stark gedrosselt; Nicht-Politiker brauchen keine Partei
            con.execute("UPDATE people SET note=? WHERE person_id=?", ("keine Politikrolle laut Vorstellung", pid))
            con.commit()
            continue
        clean = TITLES.sub("", name).strip()
        aw = aw_politician(clean, con)
        qid, alt = (None, [])
        if args.wikidata and not party_from_role(role):  # Partei nicht in der Vorstellung: Wikidata fragen
            qid, alt = best_match(clean, con)
        if qid:
            con.execute("UPDATE people SET wikidata_qid=? WHERE person_id=?", (qid, pid))
        else:
            con.execute("UPDATE people SET note=? WHERE person_id=?",
                        ("Partei aus Vorstellung" if party_from_role(role)
                         else "wd: kein eindeutiger Treffer" if args.wikidata else "ohne Wikidata-Abfrage", pid))
            if alt:
                con.execute("INSERT INTO review_queue(kind,ref,question,suggestion) VALUES(?,?,?,?)",
                            ("name_match", pid, f"Welche Wikidata-Person ist „{name}“?", json.dumps(alt, ensure_ascii=False)[:2000]))
        if aw:
            con.execute("UPDATE people SET aw_politician_id=? WHERE person_id=?", (aw, pid))
        con.commit()
        if i % 50 == 0:
            print(f"  {i}/{len(rows)} Personen", flush=True)

    # Partei je Auftritt zum Sendetermin, aus Wikidata P102 mit Zeitraum
    todo = con.execute(
        "SELECT a.episode_id, a.person_id, p.wikidata_qid, e.air_date, a.raw_role FROM appearances a "
        "JOIN people p USING(person_id) JOIN episodes e USING(episode_id) "
        "WHERE a.party IS NULL AND (p.wikidata_qid IS NOT NULL OR p.note IS NOT NULL)").fetchall()
    ents = entities(sorted({r[2] for r in todo if r[2]}), con)
    spans = {q: claim_ids(e, "P102") for q, e in ents.items()}
    party_ids = sorted({s["id"] for v in spans.values() for s in v})
    labels = {q: e.get("labels", {}).get("de", {}).get("value", q) for q, e in entities(party_ids, con).items()}
    for eid, pid, qid, day, role in todo:
        from_role = party_from_role(role)
        sp = spans.get(qid, []) if qid else []
        if from_role:
            party, src = from_role, "Vorstellung in der Sendung"
        elif sp and party_at(sp, day, labels):
            party, src = party_at(sp, day, labels), f"wikidata:{qid}"
        elif qid and not sp:
            party, src = "parteilos", f"wikidata:{qid} (keine Parteimitgliedschaft)"
        elif role and POLITICS.search(role):
            party, src = "unbekannt", "Politikrolle ohne belegte Partei"
        else:
            party, src = "ohne Parteiangabe", "keine Politikrolle laut Vorstellung"
        con.execute("UPDATE appearances SET party=?, party_source=? WHERE episode_id=? AND person_id=?",
                    (short(party), f"{src}@{now()[:10]}", eid, pid))
    con.commit()
    r = reassign_parties(con)
    n = propagate_party(con)
    print(f"  {r} Parteiangaben nach geänderten Regeln neu gesetzt")
    print(f"✓ {len(rows)} Personen geprüft, Partei für {len(todo)} Auftritte gesetzt, {n} aus anderen Folgen ergänzt")


if __name__ == "__main__":
    main()
