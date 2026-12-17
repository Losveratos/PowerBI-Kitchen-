#!/usr/bin/env python3
"""Sendungen und Gäste der TV-Talks holen.

Quelle: Episodenführer von fernsehserien.de. Dort steht je Folge der Gästetext
des Senders (markiert mit „Text: ZDF“, „Text: ARD“ usw.), auch für Folgen, die
in den Mediatheken längst depubliziert sind. Die Seiten werden höflich
abgerufen (1 Anfrage/s, Cache in data/raw/) und in die Tabelle `episodes`
geschrieben; die Gästezeilen zerlegt parse_guests.py.

    python3 talkshows/scripts/fetch_shows.py              # alle Sendungen mit fs_slug
    python3 talkshows/scripts/fetch_shows.py --show lanz
"""
import argparse
import html
import re
import urllib.error

from db import connect, fetch, load_shows, now, sync_shows

FS = "https://www.fernsehserien.de"
RX_EP = re.compile(r'<section itemprop="episode".*?</section></li>', re.S)
RX_NAV = re.compile(r'<a href="([^"]+)" class="episode-ueberschrift-(weiter|zurueck)')


def text(fragment: str) -> str:
    fragment = re.sub(r'<span class="br"></span>', "\n", fragment)
    fragment = re.sub(r"<werbung></werbung>", "", fragment)
    fragment = re.sub(r"<[^>]+>", "", fragment)
    return html.unescape(fragment).replace("\u2060", "").strip()


def parse_page(page: str) -> tuple[list[dict], dict]:
    eps = []
    for block in RX_EP.findall(page):
        url = re.search(r'itemprop="url"[^>]*href="([^"]+)"', block)
        title = re.search(r'<span itemprop="name">(.*?)</span>', block, re.S)
        dates = re.findall(r'<ea-angabe data-sort="\d+-(\d{4}-\d{2}-\d{2})">.*?<ea-angabe-sender>(.*?)</ea-angabe-sender>', block, re.S)
        if not dates:
            dates = [(d, "") for d in re.findall(r'data-sort="\d+-(\d{4}-\d{2}-\d{2})"', block)]
        dur = re.search(r"\((\d+)&nbsp;Min\.\)", block)
        nr = re.search(r'itemprop="episodeNumber" content="([^"]+)"', block)
        body = re.search(r'<div class="episode-output-inhalt-inner">(.*?)</div>', block, re.S)
        src = re.search(r"\(Text:&nbsp;([^)]+)\)", block)
        content = text(re.sub(r'<span class="text-quelle">.*?</span>', "", body.group(1), flags=re.S)) if body else ""
        eps.append({
            "url": FS + url.group(1) if url else None,
            "title": text(title.group(1)) if title else "",
            "air_date": min(d for d, _ in dates) if dates else None,
            "channel": dates[0][1] if dates else "",
            "duration_min": int(dur.group(1)) if dur else None,
            "number": nr.group(1) if nr else None,
            "content": content,
            "text_source": html.unescape(src.group(1)) if src else None,
        })
    nav = {kind: FS + href for href, kind in RX_NAV.findall(page)}
    return eps, nav


def season_pages(slug: str, form: str, season: int, con, fresh: bool) -> list[str]:
    """Alle Unterseiten einer Staffel (…/<staffel>/<form>, …/2, …/3)."""
    url = f"{FS}/{slug}/episodenguide/{season}/{form}"
    pages, prefix = [], f"/{slug}/episodenguide/{season}/{form}"
    while url and url not in pages:
        pages.append(url)
        _, nav = parse_page(fetch(url, con, refresh=fresh).decode("utf-8", "replace"))
        nxt = nav.get("weiter")
        url = nxt if nxt and nxt[len(FS):].startswith(prefix) else None
    return pages


def crawl(show: dict, start: str, con) -> int:
    slug = show["fs_slug"]
    index = fetch(f"{FS}/{slug}/episodenguide", con, refresh=True).decode("utf-8", "replace")
    found = re.findall(rf'href="/{re.escape(slug)}/episodenguide/(\d+)/(\d+)', index)
    if not found:
        raise RuntimeError(f"{slug}: kein Episodenführer gefunden")
    forms: dict[str, int] = {}
    for season, form in found:
        forms[form] = max(forms.get(form, 0), int(season))
    n = 0
    for form, top in forms.items():
        for season in range(top, -1, -1):
            dates = []
            try:
                pages = season_pages(slug, form, season, con, fresh=(season == top))
            except urllib.error.HTTPError as e:
                if e.code == 404:
                    continue  # Staffelnummer nicht vergeben
                raise
            for url in pages:
                eps, _ = parse_page(fetch(url, con).decode("utf-8", "replace"))
                for ep in eps:
                    if not ep["air_date"]:
                        continue
                    dates.append(ep["air_date"])
                    if ep["air_date"] < start:
                        continue
                    eid = f"{show['show_id']}:{ep['air_date']}"
                    if ep["number"]:
                        eid += f":{ep['number']}"
                    con.execute(
                        "INSERT INTO episodes(episode_id,show_id,air_date,title,description,duration_min,url,source,fetched_at) "
                        "VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(episode_id) DO UPDATE SET title=excluded.title, "
                        "description=excluded.description, duration_min=excluded.duration_min, url=excluded.url, "
                        "source=excluded.source, fetched_at=excluded.fetched_at",
                        (eid, show["show_id"], ep["air_date"], ep["title"], ep["content"], ep["duration_min"],
                         ep["url"], f"fernsehserien.de (Text: {ep['text_source'] or 'ohne Angabe'})", now()))
                    n += 1
            con.commit()
            if season < top and dates and max(dates) < start:
                break  # ältere Staffeln liegen vollständig vor dem Zeitraum
    return n


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--show")
    args = ap.parse_args()
    cfg = load_shows()
    con = connect()
    sync_shows(con)
    for show in cfg["shows"]:
        if not show.get("fs_slug") or (args.show and show["show_id"] != args.show):
            continue
        try:
            n = crawl(show, cfg["zeitraum_ab"], con)
            print(f"✓ {show['name']}: {n} Folgen ab {cfg['zeitraum_ab']}")
        except Exception as e:  # eine Sendung darf die anderen nicht aufhalten
            print(f"✗ {show['name']}: {e}")


if __name__ == "__main__":
    main()
