#!/usr/bin/env python3
"""CSV-Exporte für den Download (Methodenkasten der Story) und eine kurze Bilanz.

    python3 talkshows/scripts/export_csv.py
"""
import csv

from db import BASE, connect

QUERIES = {
    "episodes.csv": "SELECT e.episode_id, s.name AS sendung, s.broadcaster AS sender, s.kind AS art, e.air_date AS datum, "
                    "e.title AS titel, e.duration_min AS minuten, e.url, e.source AS quelle "
                    "FROM episodes e JOIN shows s USING(show_id) ORDER BY e.air_date, s.name",
    "appearances.csv": "SELECT a.episode_id, e.air_date AS datum, s.name AS sendung, a.raw_name AS gast, "
                       "a.raw_role AS vorstellung, a.role_class AS rolle, a.party AS partei, a.party_source AS partei_quelle, "
                       "o.name AS organisation_lobbyregister, o.lobby_register_nr AS registernummer, a.confidence AS sicherheit "
                       "FROM appearances a JOIN episodes e USING(episode_id) JOIN shows s USING(show_id) "
                       "LEFT JOIN organisations o USING(org_id) ORDER BY e.air_date, s.name",
    "people.csv": "SELECT person_id, name, gender, gender_source, wikidata_qid, aw_politician_id, "
                  "(SELECT count(*) FROM appearances a WHERE a.person_id = p.person_id) AS auftritte "
                  "FROM people p ORDER BY auftritte DESC, name",
    "organisations.csv": "SELECT org_id, name, lobby_register_nr, lobby_sector, "
                         "(SELECT count(*) FROM appearances a WHERE a.org_id = o.org_id) AS auftritte "
                         "FROM organisations o ORDER BY auftritte DESC",
    "review_queue.csv": "SELECT id, kind, ref, question, suggestion FROM review_queue WHERE decision IS NULL ORDER BY kind, id",
}


def main() -> None:
    con = connect()
    out = BASE / "data" / "export"
    out.mkdir(parents=True, exist_ok=True)
    for fname, q in QUERIES.items():
        cur = con.execute(q)
        with open(out / fname, "w", newline="", encoding="utf-8") as f:
            w = csv.writer(f, delimiter=";")
            w.writerow([d[0] for d in cur.description])
            n = 0
            for row in cur:
                w.writerow(row)
                n += 1
        print(f"✓ {fname}: {n} Zeilen")


if __name__ == "__main__":
    main()
