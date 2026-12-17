#!/usr/bin/env python3
"""Gästeliste je TV-Folge aus dem Abschnitt „Cast & Crew“ der Folgenseite
(fernsehserien.de): Name, Personen-Kennung und die Vorstellung durch die
Sendung („Gast CDU, ehemaliger Bundesminister“). Moderation zählt nicht.

    python3 talkshows/scripts/fetch_guests.py [--show lanz] [--limit 50]
"""
import argparse
import html
import re

from db import connect, fetch



def parse_cast(page: str) -> list[dict]:
    start = page.find('Cast-Crew">Cast')
    if start < 0:
        return []
    end = page.find("</ul>", start)
    out = []
    for li in page[start:end].split('<li itemscope="" itemtype="http://schema.org/Person">')[1:]:
        name = re.search(r'<dt itemprop="name">(.*?)</dt>', li, re.S)
        role = re.search(r"<dd>(.*?)</dd>", li, re.S)
        slug = re.search(r'href="/([^"/]+)/filmografie"', li)
        if not name or not role:
            continue
        role = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", role.group(1)))).replace("\u200b", "").strip()
        if not role.startswith("Gast"):
            continue  # Moderation, Redaktion usw.
        out.append({"slug": slug.group(1) if slug else None,
                    "name": html.unescape(re.sub(r"<[^>]+>", "", name.group(1))).strip(),
                    "role": role[4:].strip(" ,:")})
    return out


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--show")
    ap.add_argument("--limit", type=int, default=0)
    args = ap.parse_args()
    con = connect()
    q = ("SELECT e.episode_id, e.url FROM episodes e JOIN shows s USING(show_id) "
         "WHERE s.kind != 'podcast' AND e.url IS NOT NULL "
         "AND NOT EXISTS (SELECT 1 FROM appearances a WHERE a.episode_id = e.episode_id)")
    params: list = []
    if args.show:
        q += " AND e.show_id = ?"
        params.append(args.show)
    rows = con.execute(q + " ORDER BY e.air_date DESC", params).fetchall()
    if args.limit:
        rows = rows[: args.limit]
    empty = 0
    for i, (eid, url) in enumerate(rows, 1):
        guests = parse_cast(fetch(url, con).decode("utf-8", "replace"))
        if not guests:
            empty += 1
        for g in guests:
            pid = f"fs:{g['slug']}" if g["slug"] else "n:" + g["name"].lower()
            con.execute("INSERT OR IGNORE INTO people(person_id,name) VALUES(?,?)", (pid, g["name"]))
            con.execute("INSERT OR IGNORE INTO appearances(episode_id,person_id,raw_name,raw_role,confidence) "
                        "VALUES(?,?,?,?,?)", (eid, pid, g["name"], g["role"], 1.0))
        con.commit()
        if i % 25 == 0:
            print(f"  {i}/{len(rows)} Folgen, {empty} ohne Gästeliste", flush=True)
    con.commit()
    print(f"✓ {len(rows)} Folgen gelesen, {empty} ohne Gästeliste")


if __name__ == "__main__":
    main()
