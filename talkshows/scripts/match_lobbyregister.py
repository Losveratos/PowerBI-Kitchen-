#!/usr/bin/env python3
"""Organisationen der Gäste gegen das Lobbyregister abgleichen.

Sucht in der Vorstellung jedes Gastes (raw_role) nach Namen oder Kürzeln aus
`lobby_entries`. Treffer: Eintrag in `organisations`, Verweis in
`appearances.org_id`. Kürzel-Treffer (z. B. „BDI“) gehen zusätzlich in die
Prüfliste. „Lobby“ heißt hier nur: Organisation steht im Register.

    python3 talkshows/scripts/match_lobbyregister.py
"""
import re
import unicodedata

from db import connect

LEGAL = r"\b(e\.\s?V\.|eV|gGmbH|GmbH|AG|SE|KG|KGaA|mbH|Co\.|& Co|Stiftung bürgerlichen Rechts|Inc\.|Ltd\.?)\b"
# Medienhäuser und Hochschulen stehen teils im Register, sind hier aber keine Interessenvertretung im Sinn der Story
PARTIES = {"cdu", "csu", "spd", "fdp", "afd", "bsw", "linke", "grüne", "ssw", "ödp", "mlpd", "dkp"}
SKIP = PARTIES | {"ard", "zdf", "spiegel", "die zeit", "zeit", "welt", "bild", "faz", "taz", "stern", "focus"}


# Bekannte Kürzel, die im Registernamen nicht in Klammern stehen (Registernummer)
ALIASES = {"VDA": "R001243", "BDI": "R000534", "BDEW": "R000888", "VKU": "R000098", "DUH": "R001683",
           "VdK": "R001964", "vzbv": "R001211", "Bitkom": "R000672", "DPolG": "R003660", "DMB": "R002288"}


# Stichwörter in der Vorstellung, die sicher auf einen Registereintrag zeigen (Wortgrenze, Groß/klein egal)
WORD_ALIASES = [
    (r"Paritätische", "R002086"), (r"Volkswagen|\bVW\b", "R001681"), (r"foodwatch", "R001267"),
    (r"Rheinmetall", "R002018"), (r"\bVDMA\b|Maschinen- und Anlagenbau", "R000802"),
    (r"Familienunternehmer", "R000433"), (r"Mieterbund", "R002288"), (r"Pro Asyl", "R002696"),
    (r"Umwelthilfe", "R001683"), (r"Verbraucherzentrale Bundesverband|\bvzbv\b", "R001211"),
    (r"Handwerk(?:s)?präsident|\bZDH\b", "R002265"), (r"Bauernverband|Bauernpräsident", "R002175"),
    (r"Sozialverband Deutschland|\bSoVD\b", "R001866"), (r"Caritas", "R000896"), (r"Greenpeace", "R001281"),
    (r"Handelsverband|\bHDE\b", "R000479"), (r"\bBUND\b(?!es)", "R002287"),
    (r"Automobilindustrie|Autoverband|Autoindustrie-Verband", "R001243"),
]
# Bekannte Fehlgriffe: Treffer verwerfen, wenn die Vorstellung so aussieht
NOT_ORG = re.compile(r"FC Carl Zeiss|New[- ]Work[- ]Expert|Fußball|ehemalig|früher|\bEx-|Betriebsrat|Aufsichtsrat", re.I)


def norm(s: str) -> str:
    s = unicodedata.normalize("NFKC", s).replace("\u200b", "")
    s = re.sub(LEGAL, " ", s)
    s = re.sub(r"[„“\"'’()\[\],;:]", " ", s)
    return re.sub(r"\s+", " ", s).strip().lower()


def build_index(con) -> tuple[dict, dict]:
    names, abbr = {}, {}
    for nr, name, activity, fields in con.execute(
            "SELECT register_nr, name, activity, fields FROM lobby_entries WHERE name IS NOT NULL"):
        base = re.sub(r"\(([^)]*)\)", "", name)
        n = norm(base)
        if len(n) >= 6 and len(n.split()) >= 2 and n not in SKIP:
            names.setdefault(n, (nr, name, activity, fields))
        for a in re.findall(r"\(([A-ZÄÖÜ][A-Za-zÄÖÜäöü&\-]{1,9})\)", name):
            if len(a) >= 3 and sum(ch.isupper() for ch in a) >= 2 and a.lower() not in SKIP:
                abbr.setdefault(a, []).append((nr, name, activity, fields))
    abbr = {a: v[0] for a, v in abbr.items() if len(v) == 1}
    for a, nr in ALIASES.items():
        row = con.execute("SELECT register_nr, name, activity, fields FROM lobby_entries WHERE register_nr=?", (nr,)).fetchone()
        if row:
            abbr[a] = row
    return names, abbr


def main() -> None:
    con = connect()
    names, abbr = build_index(con)
    max_len = max(len(n.split()) for n in names)
    # jedes Mal komplett neu abgleichen, damit geänderte Regeln alte Treffer ersetzen
    con.execute("UPDATE appearances SET org_id=NULL")
    con.execute("DELETE FROM review_queue WHERE kind='lobby' AND decision IS NULL")
    rows = con.execute("SELECT episode_id, person_id, raw_role FROM appearances "
                       "WHERE raw_role IS NOT NULL AND raw_role NOT LIKE 'aus Folgentext:%' "
                       "AND role_class != 'Journalismus'").fetchall()
    word = [(re.compile(rx, re.I if "\\b" not in rx else 0), nr) for rx, nr in WORD_ALIASES]
    hits = 0
    for eid, pid, role in rows:
        if NOT_ORG.search(role):
            continue
        toks = norm(role).split()
        best, how = None, None
        for rx, nr in word:
            if rx.search(role):
                best, how = con.execute("SELECT register_nr, name, activity, fields FROM lobby_entries WHERE register_nr=?",
                                        (nr,)).fetchone(), "stichwort"
                break
        for size in range(min(max_len, len(toks)), 1, -1) if not best else ():  # längster Treffer gewinnt
            for i in range(len(toks) - size + 1):
                cand = " ".join(toks[i:i + size])
                if cand in names:
                    best, how = names[cand], "name"
                    break
            if best:
                break
        if not best:
            for a in re.findall(r"\b[A-Za-zÄÖÜ][A-Za-zÄÖÜ&]{2,9}\b", role):
                if a in abbr:
                    best, how = abbr[a], "kuerzel"
                    break
        if not best:
            continue
        nr, name, activity, fields = best
        con.execute("INSERT OR IGNORE INTO organisations(org_id,name,lobby_register_nr,lobby_sector,source) "
                    "VALUES(?,?,?,?,?)", (nr, name, nr, activity, "Lobbyregister Bundestag"))
        con.execute("UPDATE appearances SET org_id=? WHERE episode_id=? AND person_id=?", (nr, eid, pid))
        if how == "kuerzel" or len(norm(name).split()) <= 2:
            con.execute("INSERT INTO review_queue(kind,ref,question,suggestion) VALUES(?,?,?,?)",
                        ("lobby", f"{eid}|{pid}", f"Gehört „{role}“ zu {name} ({nr})?", how))
        hits += 1
    con.commit()
    print(f"✓ {len(rows)} Vorstellungen geprüft, {hits} mit Organisation aus dem Lobbyregister")


if __name__ == "__main__":
    main()
