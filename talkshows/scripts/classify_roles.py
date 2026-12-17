#!/usr/bin/env python3
"""Hauptrolle je Auftritt aus der Vorstellung durch die Sendung (raw_role).
Erste passende Regel gewinnt; ohne Treffer „Sonstiges“ und ab in die Prüfliste.

    python3 talkshows/scripts/classify_roles.py
"""
import re

from db import connect

RULES = [
    ("Politik", r"Politiker|abgeordnete|Minister|Staatssekretär|Bürgermeister|Fraktion|Generalsekretär|Kanzler|"
                r"Parteivorsitz|Parteichef|Landrat|Senator|Bundespräsident|Spitzenkandidat|Landesvorsitz|Kommissar|"
                r"Botschafter|Diplomat|Vizekanzler|Unionsfraktion|Landrätin|Juso|JU-Vorsitz|Ministerpräsident|Bundesrat|"
                r"Präsident(?:in)? (?:der Ukraine|von|des Bundestag)|\b(CDU|CSU|SPD|FDP|AfD|BSW|Grünen?|Linken?|Freie Wähler)\b"),
    ("Journalismus", r"Journalist|Korrespondent|Redakteur|Chefredakteur|Reporter|Publizist|Kolumnist|Moderator|"
                     r"Hauptstadtstudio|Podcaster|Spiegel|Zeit\b|FAZ|Süddeutsche|Bild|Welt|taz|Stern|Handelsblatt|"
                     r"\bARD\b|\bZDF\b|RTL|n-tv|Tagesspiegel|Table\.?\s?(?:Media|Briefings)|Pioneer|Zürcher Zeitung|NZZ|Focus|"
                     r"Redaktionsnetzwerk|RND|The European|t-online|Frankfurter Allgemeine|Deutschlandfunk|Cicero|"
                     r"Rheinische Post|Funke|Augsburger|Stuttgarter|MDR|\bBR\b|SWR|WDR|NDR|rbb|Phoenix|Politico|Bloomberg"),
    ("Wissenschaft", r"Professor|Prof\.|Wissenschaftler|Forscher|Ökonom|Historiker|Politolog|Soziolog|Virolog|"
                     r"Epidemiolog|Experte|Expertin|Institut|Universität|Hochschule|Wirtschaftsweise|Physiker|Jurist|"
                     r"Psycholog|Philosoph|Mediziner|Klimaforscher|Militärexpert|Analyst|Völkerrecht|Theolog|Ingenieur"),
    ("Verband/Unternehmen", r"Verband|Gewerkschaft|Kammer|Unternehmer|Geschäftsführer|Vorstand|CEO|Manager|Gründer|"
                            r"Arbeitgeber|Lobby|Bauernpräsident|Handwerk|Konzern|\bAG\b|GmbH|Industrie|Bank"),
    ("Thinktank/Stiftung", r"Stiftung|Thinktank|Think Tank|Denkfabrik|Bertelsmann|Konrad-Adenauer|Friedrich-Ebert|"
                           r"Sicherheitskonferenz|Agora|SWP|DGAP|Atlantik-Brücke"),
    ("Zivilgesellschaft", r"Aktivist|Initiative|Verein|Kirche|Bischof|Pfarrer|Rabbiner|Imam|Seenotrett|Hilfsorganisation|"
                          r"Fridays|Letzte Generation|Greenpeace|Caritas|Diakonie|Tafel|Betroffene|Sprecher(?:in)? der"),
    ("Kultur/Sport/Unterhaltung", r"Schauspieler|Autor|Schriftsteller|Musiker|Sänger|Kabarettist|Comedian|Regisseur|"
                                  r"Künstler|Sportler|Fußball|Trainer|Influencer|YouTuber|Moderatorin des"),
    ("Bürger/Betroffene", r"Bürger|Landwirt|Pflegekraft|Lehrer|Polizist|Arzt|Ärztin|Krankenschwester|Rentner|"
                          r"Studentin|Student|Mutter|Vater|Unternehmerin aus|aus \w+$"),
]
COMPILED = [(c, re.compile(p, re.I if c != "Politik" else 0)) for c, p in RULES]


def classify(role: str | None) -> str:
    if not role:
        return "Sonstiges"
    for cls, rx in COMPILED:
        if rx.search(role):
            return cls
    return "Sonstiges"


def main() -> None:
    con = connect()
    rows = con.execute("SELECT episode_id, person_id, raw_role FROM appearances").fetchall()
    for eid, pid, role in rows:
        con.execute("UPDATE appearances SET role_class=? WHERE episode_id=? AND person_id=?", (classify(role), eid, pid))
    con.commit()
    for cls, n in con.execute("SELECT role_class, count(*) FROM appearances GROUP BY 1 ORDER BY 2 DESC"):
        print(f"  {cls:28s} {n}")


if __name__ == "__main__":
    main()
