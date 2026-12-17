#!/usr/bin/env python3
"""Gäste aus Titel und Beschreibung ziehen, wo keine Gästeliste vorliegt:
alle Podcast-Folgen und TV-Folgen ohne „Cast & Crew“. Regelbasiert, daher
Konfidenz < 1; Treffer unter 0.8 landen zusätzlich in review_queue.

    python3 talkshows/scripts/parse_text_guests.py
"""
import re

from db import connect

NAME_TOK = r"[A-ZÄÖÜ][\w\.\'’-]+"
PARTICLE = r"(?:von|van|de|der|zu|di|da|el|al|ben)"
NAME = rf"{NAME_TOK}(?:\s+(?:{PARTICLE}\s+)*{NAME_TOK}){{1,2}}"
HOSTS = {"Markus Lanz", "Sandra Maischberger", "Maybrit Illner", "Caren Miosga", "Anne Will",
         "Louis Klamroth", "Frank Plasberg", "Tilo Jung", "Paul Ronzheimer", "Michael Bröcker",
         "Helene Bubrowski", "Stefan Braun"}
STOP = {"Die Gäste", "Zu Gast", "Im Studio", "Im Einzelgespräch", "Es diskutieren", "Gäste"}


def clean_name(s: str) -> str | None:
    s = re.sub(r"\s+", " ", s.strip(" .,:;!?\"„“"))
    if s in HOSTS or s in STOP or len(s.split()) < 2:
        return None
    return s


def split_role_name(chunk: str) -> tuple[str | None, str | None]:
    """„Kriegsreporter Christoph Reuter“ → (Christoph Reuter, Kriegsreporter)."""
    toks = chunk.split()
    if len(toks) < 2:
        return None, None
    i = len(toks) - 1
    while i > 0 and re.fullmatch(PARTICLE, toks[i - 1]):
        i -= 1
    i = max(i - 1, 0)
    name = " ".join(toks[i:])
    role = chunk[: len(chunk) - len(name)].strip(" ,:-–&")
    return clean_name(name), role or None


def podcast_guests(show: str, title: str, desc: str) -> list[tuple[str, str | None, float]]:
    out = []
    m = re.search(rf"\b[Mm]it ({NAME}(?:(?:,| und| &) {NAME})*)\.?\s*$", title)
    if m:
        for n in re.split(r",| und | & ", m.group(1)):
            if clean_name(n):
                out.append((clean_name(n), None, 0.8))
    m = re.search(r",\s+(Herr|Frau) ([A-ZÄÖÜ][\w-]+(?: [A-ZÄÖÜ][\w-]+)?)\?", title)
    if m:
        full = re.search(rf"({NAME_TOK}(?:\s+{PARTICLE})?\s+{re.escape(m.group(2))})", desc or "")
        out.append((full.group(1), None, 0.8) if full else (m.group(2), None, 0.4))
    m = re.search(r"\(Gast: ([^)]+)\)", title)
    if m:
        out += [(clean_name(n), None, 0.8) for n in re.split(r",| und | & ", m.group(1)) if clean_name(n)]
    if show == "jung-naiv" and not out:
        m = re.match(r"#\d+\s*-\s*(.+)", title)
        if m:
            chunk = m.group(1)
            chunk = chunk.split(":")[-1] if ":" in chunk else chunk
            chunk = re.split(r"\s+(?:über|on|zu|im|zum|mit)\s+|\s*\(|,", chunk)[0]
            name, role = split_role_name(chunk.strip())
            if name:
                paren = re.search(r"\(([^)]+)\)", m.group(1))
                out.append((name, role or (paren.group(1) if paren else None), 0.6))
    return out


def tv_guests(desc: str) -> list[tuple[str, str | None, float]]:
    out = []
    for line in (desc or "").splitlines():
        line = line.strip()
        line = re.sub(r"^(Gäste|Die Gäste sind unter anderem|Die Gäste|Im Einzelgespräch|Zu Gast[^:]*):\s*", "", line)
        for m in re.finditer(rf"({NAME})\s*\(([^()]*(?:\([^()]*\)[^()]*)*)\)", line):
            if clean_name(m.group(1)):
                out.append((clean_name(m.group(1)), m.group(2), 0.7))
        if not out or line.count(",") == 1:
            m = re.fullmatch(rf"({NAME}),\s*([^.]{{2,80}}?)(?:\s+–\s+.*)?", line)
            if m and clean_name(m.group(1)):
                out.append((clean_name(m.group(1)), m.group(2), 0.7))
    seen, uniq = set(), []
    for g in out:
        if g[0] not in seen:
            seen.add(g[0])
            uniq.append(g)
    return uniq


def main() -> None:
    con = connect()
    rows = con.execute(
        "SELECT e.episode_id, e.show_id, s.kind, e.title, e.description FROM episodes e JOIN shows s USING(show_id) "
        "WHERE NOT EXISTS (SELECT 1 FROM appearances a WHERE a.episode_id = e.episode_id)").fetchall()
    hits = 0
    for eid, show, kind, title, desc in rows:
        guests = podcast_guests(show, title or "", desc or "") if kind == "podcast" else tv_guests(desc)
        for name, role, conf in guests:
            pid = "n:" + name.lower()
            con.execute("INSERT OR IGNORE INTO people(person_id,name) VALUES(?,?)", (pid, name))
            con.execute("INSERT OR IGNORE INTO appearances(episode_id,person_id,raw_name,raw_role,confidence) "
                        "VALUES(?,?,?,?,?)", (eid, pid, name, role, conf))
            if conf < 0.8:
                con.execute("INSERT INTO review_queue(kind,ref,question,suggestion) VALUES(?,?,?,?)",
                            ("name_match", f"{eid}|{pid}", f"Gast aus Text erkannt: „{name}“ – stimmt das?",
                             f"Titel: {title}"))
            hits += 1
    con.commit()
    print(f"✓ {len(rows)} Folgen ohne Gästeliste geprüft, {hits} Gäste aus Text erkannt")


if __name__ == "__main__":
    main()
