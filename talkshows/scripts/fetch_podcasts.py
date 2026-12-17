#!/usr/bin/env python3
"""Podcast-Folgen aus den öffentlichen RSS-Feeds in `episodes` schreiben.
Gäste stehen bei Podcasts in Titel und Beschreibung; parse_guests.py zieht sie heraus.

    python3 talkshows/scripts/fetch_podcasts.py
"""
import html
import re
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime

from db import connect, fetch, load_shows, now, sync_shows

ITUNES = "{http://www.itunes.com/dtds/podcast-1.0.dtd}"


def clean(s: str | None) -> str:
    s = re.sub(r"<br\s*/?>|</p>", "\n", s or "")
    s = re.sub(r"<[^>]+>", "", s)
    return re.sub(r"\n{3,}", "\n\n", html.unescape(s)).strip()


def duration(s: str | None) -> int | None:
    if not s:
        return None
    parts = [int(p) for p in s.split(":") if p.isdigit()]
    if len(parts) == 1:
        return round(parts[0] / 60)
    secs = sum(v * 60 ** i for i, v in enumerate(reversed(parts)))
    return round(secs / 60)


def main() -> None:
    cfg = load_shows()
    con = connect()
    sync_shows(con)
    for show in cfg["shows"]:
        if not show.get("feed"):
            continue
        root = ET.fromstring(fetch(show["feed"], con, refresh=True))
        n = 0
        for item in root.iter("item"):
            pub = item.findtext("pubDate")
            if not pub:
                continue
            day = parsedate_to_datetime(pub).date().isoformat()
            if day < cfg["zeitraum_ab"]:
                continue
            guid = (item.findtext("guid") or item.findtext("link") or item.findtext("title"))[-40:]
            desc = item.findtext(f"{ITUNES}summary") or item.findtext("description")
            con.execute(
                "INSERT INTO episodes(episode_id,show_id,air_date,title,description,duration_min,url,source,fetched_at) "
                "VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(episode_id) DO UPDATE SET title=excluded.title, "
                "description=excluded.description, fetched_at=excluded.fetched_at",
                (f"{show['show_id']}:{day}:{guid}", show["show_id"], day, clean(item.findtext("title")),
                 clean(desc), duration(item.findtext(f"{ITUNES}duration")), item.findtext("link"),
                 f"RSS {show['feed']}", now()))
            n += 1
        con.commit()
        print(f"✓ {show['name']}: {n} Folgen ab {cfg['zeitraum_ab']}")


if __name__ == "__main__":
    main()
