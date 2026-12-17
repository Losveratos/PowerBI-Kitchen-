#!/usr/bin/env python3
"""Gemeinsame Helfer: SQLite öffnen, Schema anlegen, Sendungsregister laden,
höflich abrufen (Cache unter data/raw/, eine Anfrage pro Sekunde je Host)."""
import hashlib
import json
import sqlite3
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
DB_PATH = BASE / "data" / "talkshows.sqlite"
RAW = BASE / "data" / "raw"
UA = "DatenWG-Talkshow-Analyse/0.1 (+https://datenwgknowledgekitchen.com)"
_last_hit: dict[str, float] = {}
# Mindestabstand je Host in Sekunden (sonst 1 s); seriell, also nie parallel
INTERVAL = {"www.wikidata.org": 0.3, "www.abgeordnetenwatch.de": 0.5}


def connect() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(DB_PATH, timeout=120)
    con.execute("PRAGMA foreign_keys = ON")
    con.execute("PRAGMA journal_mode = WAL")
    con.executescript((Path(__file__).parent / "schema.sql").read_text(encoding="utf-8"))
    return con


def load_shows() -> dict:
    return json.loads((Path(__file__).parent / "shows.json").read_text(encoding="utf-8"))


def sync_shows(con: sqlite3.Connection) -> None:
    for s in load_shows()["shows"]:
        con.execute(
            "INSERT INTO shows(show_id,name,broadcaster,kind,region,source_url) VALUES(?,?,?,?,?,?) "
            "ON CONFLICT(show_id) DO UPDATE SET name=excluded.name, broadcaster=excluded.broadcaster, "
            "kind=excluded.kind, region=excluded.region",
            (s["show_id"], s["name"], s["broadcaster"], s["kind"], s.get("region"), s.get("source_url")),
        )
    con.commit()


def now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def fetch(url: str, con: sqlite3.Connection | None = None, refresh: bool = False,
          headers: dict | None = None, data: bytes | None = None) -> bytes:
    """Holt eine URL mit Datei-Cache. Gleiche URL = gleiche Rohdatei."""
    key = hashlib.sha1(url.encode() + (data or b"")).hexdigest()[:16]
    host = urllib.parse.urlparse(url).netloc
    path = RAW / host / f"{key}.raw"
    if path.exists() and not refresh:
        return path.read_bytes()
    wait = INTERVAL.get(host, 1.0) - (time.time() - _last_hit.get(host, 0))
    if wait > 0:
        time.sleep(wait)
    req = urllib.request.Request(url, data=data, headers={"User-Agent": UA, **(headers or {})})
    for attempt in range(7):
        try:
            with urllib.request.urlopen(req, timeout=40) as r:
                body, status = r.read(), r.status
            break
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503) and attempt < 6:
                retry = e.headers.get("Retry-After", "")
                time.sleep(int(retry) if retry.isdigit() else 5 * 2 ** attempt)
                continue
            raise
    _last_hit[host] = time.time()
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(body)
    if con is not None:
        con.execute("INSERT OR REPLACE INTO fetch_log VALUES(?,?,?,?)",
                    (url, status, now(), str(path.relative_to(BASE))))
        con.commit()  # Schreibsperre nie über den nächsten Abruf halten
    return body


if __name__ == "__main__":
    c = connect()
    sync_shows(c)
    print(f"✓ {DB_PATH.relative_to(BASE.parent)}: {c.execute('select count(*) from shows').fetchone()[0]} Sendungen im Register")
