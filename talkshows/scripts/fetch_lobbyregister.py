#!/usr/bin/env python3
"""Lobbyregister des Bundestags komplett laden (API V2, Cursor-Paging) und die
Kerndaten je Eintrag in die Tabelle `lobby_entries` schreiben. Der öffentliche
API-Key steht auf der Open-Data-Seite des Registers und wird dort gelesen.

    python3 talkshows/scripts/fetch_lobbyregister.py
"""
import html
import json
import re
import urllib.parse

from db import RAW, connect, fetch, now

INFO = "https://www.lobbyregister.bundestag.de/informationen-und-hilfe/open-data-1049716"
API = "https://api.lobbyregister.bundestag.de/rest/v2/registerentries"


def api_key(con) -> str:
    page = html.unescape(re.sub(r"<[^>]+>", " ", fetch(INFO, con, refresh=True).decode("utf-8", "replace")))
    m = re.search(r"lautet:\W*([A-Za-z0-9]{32})", page)
    if not m:
        raise RuntimeError("API-Key nicht auf der Open-Data-Seite gefunden")
    return m.group(1)


def main() -> None:
    con = connect()
    con.execute("""CREATE TABLE IF NOT EXISTS lobby_entries (
        register_nr TEXT PRIMARY KEY, name TEXT, legal_form TEXT, activity TEXT, fields TEXT,
        first_published TEXT, active INTEGER, details_url TEXT, fetched_at TEXT)""")
    key = api_key(con)
    state = RAW / "lobbyregister_next_url.txt"
    next_url = state.read_text().strip() if state.exists() else None
    cursor, last = None, None
    n = con.execute("SELECT count(*) FROM lobby_entries").fetchone()[0] if next_url else 0
    while True:
        url = next_url or API + "?" + urllib.parse.urlencode({"format": "json"})
        d = json.loads(fetch(url, con, refresh=True, headers={"Authorization": f"ApiKey {key}"}))
        if "errorCode" in d:
            raise RuntimeError(d)
        items = d.get("results") or []
        for e in items:
            ident = e.get("lobbyistIdentity") or {}
            act = e.get("activitiesAndInterests") or {}
            acc = e.get("accountDetails") or {}
            name = ident.get("name") or " ".join(filter(None, [ident.get("commonFirstName") or ident.get("firstName"), ident.get("lastName")]))
            fields = [f.get("de") for f in act.get("fieldsOfInterest", []) if isinstance(f, dict) and f.get("de")]
            con.execute("INSERT OR REPLACE INTO lobby_entries VALUES(?,?,?,?,?,?,?,?,?)", (
                e.get("registerNumber"), name, (ident.get("legalForm") or {}).get("de"),
                (act.get("activity") or {}).get("de"), "; ".join(fields),
                (acc.get("firstPublicationDate") or "")[:10], 1 if acc.get("activeLobbyist") else 0,
                (e.get("registerEntryDetails") or {}).get("detailsPageUrl"), now()))
        n += len(items)
        con.commit()
        last, cursor, next_url = cursor, d.get("cursor"), d.get("nextUrl")
        state.write_text(next_url or "")  # zum Fortsetzen nach Abbruch
        print(f"  {n} Einträge", flush=True)
        if not items or not cursor or cursor == last:
            break
    state.unlink(missing_ok=True)
    print(f"✓ Lobbyregister: {n} Einträge geladen")


if __name__ == "__main__":
    main()
