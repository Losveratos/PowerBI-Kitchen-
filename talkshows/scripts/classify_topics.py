#!/usr/bin/env python3
"""Themen je Folge aus Titel und Beschreibung (Regeln, bis zu drei Themen).
Treffer zählen je Thema; ein Thema gilt ab 2 Treffern oder bei Treffer im Titel.
Folgen ohne Thema landen in der Prüfliste.

    python3 talkshows/scripts/classify_topics.py
"""
import re

from db import connect

TOPICS = {
    "Ukraine und Russland": r"Ukrain|Russland|Putin|Selenskyj|Kiew|Kyjiw|Kreml|Taurus|Waffenstillstand",
    "Nahost": r"Israel|Gaza|Hamas|Nahost|Palästin|Hisbollah|Netanjahu|Iran|Westjordanland|7\. Oktober",
    "Migration": r"Migration|Flücht|Asyl|Abschieb|Zuwander|Einwander|Grenzkontroll|Integration|Geflüchtete|Migrant",
    "Wirtschaft und Finanzen": r"Wirtschaft(?!sminister|sweise)|Inflation|Rezession|Konjunktur|Haushalt|Schuldenbremse|Steuer|Industrie|Unternehmen|"
                               r"Zölle|Zoll|Wachstum|Arbeitsplätze|Standort|Sondervermögen|Finanz|Preise|Bürokratie",
    "Klima und Energie": r"Klima|Energie|Heizung|Gas|Strom|Atomkraft|Kernkraft|Kohle|Wärmepumpe|Erneuerbar|Hitze|Dürre|Flut|CO2",
    "Soziales und Rente": r"Rente|Bürgergeld|Sozial(?!demokrat)|Armut|Pflege|Mindestlohn|Wohnung|Miete|Kinder|Familie|Gerechtigkeit|Arbeitsmarkt",
    "Gesundheit und Corona": r"Corona|Pandemie|Impf|Omikron|Lockdown|Krankenhaus|Gesundheit(?!sminister)|Covid|Klinik",
    "Rechtsextremismus und AfD": r"AfD(?![-‐])|Rechtsextrem|Brandmauer|Verbotsverfahren|Höcke|Remigration|Rechtsruck|Populis",
    "Innere Sicherheit": r"Anschlag|Terror|Messer|Polizei|Kriminal|Sicherheit|Islamis|Gewalt|Solingen|Magdeburg|Mannheim",
    "Regierung, Parteien, Wahlen": r"Ampel|Koalition|Kanzler|Wahl|Regierung|Merz|Scholz|Habeck|Lindner|Union|Bundestag\b|"
                                   r"Kanzlerkandidat|Neuwahl|Vertrauensfrage|Parteitag|Schwarz-Rot|Landtag\b|Landtagswahl",
    "USA und Weltpolitik": r"Trump|USA|Amerika|Biden|Harris|China|Europa|EU\b|Nato|NATO|Weltordnung|Washington",
    "Bundeswehr und Verteidigung": r"Bundeswehr|Wehrpflicht|Aufrüst|Verteidigung|Rüstung|Kriegstüchtig|Pistorius|Militär(?!expert|histori)|Drohne",
    "Gesellschaft, Medien, Kultur": r"Gesellschaft|Medien|Social Media|Demokratie|Meinungsfreiheit|Kultur|Bildung|Schule|KI\b|"
                                    r"Künstliche Intelligenz|Digital|Ost(?:deutsch|en)\b|Spaltung|Antisemit",
}
RX = {t: re.compile(p) for t, p in TOPICS.items()}


GUEST_PARA = re.compile(r"^(?:Die )?(?:Gäste|Gast|Zu Gast)\s*:.*?(?:\n\s*\n|$)", re.S | re.M)
GUEST_LINE = re.compile(r"^[^\n.!?]{3,60},[^\n.!?]{2,90}$", re.M)
PAREN = re.compile(r"\([^()]*\)")


def clean_desc(desc: str, names: list[str]) -> str:
    """Gästevorstellung entfernen, damit Rollen wie „AfD-Fraktionschef“ oder
    „Gesundheitsminister“ nicht als Thema der Folge zählen."""
    if not desc:
        return ""
    d = GUEST_PARA.sub("", desc)
    d = GUEST_LINE.sub("", d)
    for _ in range(2):
        d = PAREN.sub("", d)
    for n in sorted(names, key=len, reverse=True):
        if len(n) > 4:
            d = d.replace(n, "")
            last = n.split()[-1]
            if len(last) > 4:
                d = re.sub(rf"\b{re.escape(last)}\b", "", d)
    return d


def topics_for(title: str, desc: str) -> list[tuple[str, float]]:
    scores = {}
    for t, rx in RX.items():
        n_title = len(rx.findall(title or ""))
        n_desc = len(rx.findall(desc or ""))
        score = 2 * n_title + n_desc
        if n_title or n_desc >= 2:
            scores[t] = score
    top = sorted(scores.items(), key=lambda kv: -kv[1])[:3]
    best = top[0][1] if top else 0
    return [(t, round(s / best, 2)) for t, s in top if s >= best / 3]


def main() -> None:
    con = connect()
    con.execute("DELETE FROM episode_topics WHERE method = 'regel'")
    con.execute("DELETE FROM review_queue WHERE kind = 'topic' AND decision IS NULL")
    rows = con.execute("SELECT episode_id, title, description FROM episodes").fetchall()
    none = 0
    names: dict = {}
    for eid, n in con.execute("SELECT episode_id, raw_name FROM appearances"):
        names.setdefault(eid, []).append(n or "")
    for eid, title, desc in rows:
        found = topics_for(title, clean_desc(desc, names.get(eid, [])))
        for t, conf in found:
            con.execute("INSERT OR REPLACE INTO episode_topics VALUES(?,?,?,?)", (eid, t, "regel", conf))
        if not found:
            none += 1
            con.execute("INSERT INTO review_queue(kind,ref,question,suggestion) VALUES(?,?,?,?)",
                        ("topic", eid, f"Kein Thema erkannt: „{title}“", None))
    con.commit()
    print(f"✓ {len(rows)} Folgen, {len(rows) - none} mit Thema, {none} ohne")
    for t, n in con.execute("SELECT topic, count(*) FROM episode_topics GROUP BY 1 ORDER BY 2 DESC"):
        print(f"  {t:32s} {n}")


if __name__ == "__main__":
    main()
