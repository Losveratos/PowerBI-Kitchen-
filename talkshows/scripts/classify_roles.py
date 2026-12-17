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
                r"Botschafter|Diplomat|Bundestagspräsident|FREIE WÄHLER|Vizekanzler|Unionsfraktion|Landrätin|Juso|JU-Vorsitz|Ministerpräsident|Bundesrat|"
                r"Präsident(?:in)? (?:der Ukraine|von|des Bundestag)|"
                r"\b(CDU|CSU|SPD|FDP|AfD|BSW|Grünen?|Linken?|LINKE|Freie Wähler)\b(?![\w-]*(?:Mitglied ist|Anhänger|Wähler|Veranstaltung|Experte|Expertin|Kritiker|Aussteiger|Forscher|Verbot|Umfeld))"),
    ("Journalismus", r"Journalist|Korrespondent|Redakteur|Chefredakteur|Reporter|Publizist|Kolumnist|Moderator|"
                     r"Hauptstadtstudio|Podcaster|Axel Springer|\bSpiegel\b|\bZeit\b|\bFAZ\b|Süddeutsche|\bBild\b|\bWelt\b|\btaz\b|\bStern\b|Handelsblatt|"
                     r"\bARD\b|\bZDF\b|\bRTL\b|n-tv|Tagesspiegel|Table\.?\s?(?:Media|Briefings)|Pioneer|Zürcher Zeitung|\bNZZ\b|\bFocus\b|"
                     r"Redaktionsnetzwerk|RND|The European|t-online|Frankfurter Allgemeine|Deutschlandfunk|Cicero|"
                     r"Rheinische Post|\bFunke|Augsburger|Stuttgarter|\bMDR\b|\bBR\b|\bSWR\b|\bWDR\b|\bNDR\b|\brbb\b|Phoenix|Politico|Bloomberg|Rundschau|Deutsche Welle|Pressegesellschaft|Redaktion|Zeitung|Magazin|Blätter für|Nachrichtenagentur|\bdpa\b|Verleger|Herausgeber"),
    ("Thinktank/Stiftung", r"Stiftung|Thinktank|Think Tank|Denkfabrik|Bertelsmann|Konrad-Adenauer|Friedrich-Ebert|"
                           r"Sicherheitskonferenz|Agora|SWP|DGAP|Atlantik-Brücke"),
    ("Wissenschaft", r"Professor|Prof\.|Wissenschaftler|Forscher|Ökonom|Historiker|Politolog|Soziolog|Virolog|"
                     r"Epidemiolog|Experte|Expertin|Institut|Universität|Hochschule|Wirtschaftsweise|Physiker|Jurist|"
                     r"Psycholog|Philosoph|Mediziner|Klimaforscher|Militärexpert|Analyst|Völkerrecht|Theolog|Ingenieur|\bArzt\b|Ärztin|Psychiater|Informatiker|\w+loge\b|\w+login\b|Akademie|Mathematiker|Chemiker|Biolog|Hirnforscher"),
    ("Verband/Unternehmen", r"Verband|Gewerkschaft|Kammer|Unternehmer|Geschäftsführer|Vorstand|CEO|Manager|Gründer|"
                            r"Arbeitgeber|Lobby|Bauernpräsident|Handwerk|Konzern|\bAG\b|GmbH|Industrie|Bank"),
    ("Zivilgesellschaft", r"Aktivist|Initiative|Verein|Kirche|Bischof|Pfarrer|Rabbiner|Imam|Seenotrett|Hilfsorganisation|"
                          r"Fridays|Letzte Generation|Patientenschützer|Bildungsstätte|Menschenrechtler|Greenpeace|Caritas|Diakonie|Tafel|Betroffene|Sprecher(?:in)? der"),
    ("Kultur/Sport/Unterhaltung", r"Schauspieler|Autor|Schriftsteller|Musiker|Sänger|Kabarettist|Comedian|Regisseur|"
                                  r"Künstler|Sportler|Fußball|Trainer|Influencer|YouTuber|Moderatorin des|Liedermacher|Lyriker|Filmemacher|Tierfilmer|Rapper|Entertainer"),
    ("Bürger/Betroffene", r"Bürger|Landwirt|Pflegekraft|Pfleger|Schulleiter|Reservist|Veteran|Inhaber|Überlebende|\w+meister(?:in)?\b|Lehrer|Polizist|Krankenschwester|Rentner|"
                          r"Studentin|Student|Mutter|Vater|Unternehmerin aus|aus \w+$"),
]
COMPILED = [(c, re.compile(p, re.I if c != "Politik" else 0)) for c, p in RULES]
# Ausdrückliche Berufsbezeichnungen schlagen Parteinennungen im selben Satz
STRONG_JOURNALISM = re.compile(r"Journalist|Korrespondent|Redakteur|Reporter|Studioleiter|Politik-?[Cc]hef|"
                               r"Hauptstadtstudio|Kolumnist|Publizist|Ressortleiter|Chefreporter", re.I)
# „BSW, Publizist“, „CDU, frühere Familienministerin“: Partei vorn heißt Politik
PARTY_FIRST = re.compile(r"^\(?(CDU|CSU|SPD|FDP|AfD|BSW|Grüne|B’90|Bündnis 90|Die Linke|DIE LINKE|Linke)\b(?![-‐])")
POLITICS_WORDS = re.compile(r"kanzler|bürgermeister|landrat|landrätin|minister|abgeordnete|staatssekretär", re.I)


def classify(role: str | None) -> str:
    if not role:
        return "Sonstiges"
    if PARTY_FIRST.match(role):
        return "Politik"
    if STRONG_JOURNALISM.search(role):
        return "Journalismus"
    if POLITICS_WORDS.search(role):
        return "Politik"
    for cls, rx in COMPILED:
        if rx.search(role):
            return cls
    return "Sonstiges"


def main() -> None:
    con = connect()
    con.execute("UPDATE appearances SET raw_role=NULL WHERE raw_role LIKE 'aus Folgentext:%'")
    rows = con.execute("SELECT episode_id, person_id, raw_role FROM appearances").fetchall()
    for eid, pid, role in rows:
        con.execute("UPDATE appearances SET role_class=? WHERE episode_id=? AND person_id=?", (classify(role), eid, pid))
    # Ohne Vorstellung (v. a. Podcasts): häufigste Rolle derselben Person aus anderen Folgen
    best = {}
    for pid, cls, n in con.execute("SELECT person_id, role_class, count(*) FROM appearances "
                                   "WHERE role_class != 'Sonstiges' GROUP BY 1, 2 ORDER BY 3"):
        best[pid] = cls
    filled = 0
    for eid, pid in con.execute("SELECT episode_id, person_id FROM appearances WHERE role_class = 'Sonstiges' "
                                "AND (raw_role IS NULL OR raw_role = '')").fetchall():
        if pid in best:
            con.execute("UPDATE appearances SET role_class=? WHERE episode_id=? AND person_id=?", (best[pid], eid, pid))
            filled += 1
    print(f"  {filled} Rollen aus anderen Folgen derselben Person übernommen")
    # Podcasts: Umfeld des Namens in Titel und Beschreibung („Extremismusforscher Ahmad Mansour“)
    ctx = 0
    for eid, pid, name, title, desc in con.execute(
            "SELECT a.episode_id, a.person_id, a.raw_name, e.title, e.description FROM appearances a "
            "JOIN episodes e USING(episode_id) WHERE a.role_class = 'Sonstiges' "
            "AND (a.raw_role IS NULL OR a.raw_role = '')").fetchall():
        window = None
        others = [n for (n,) in con.execute("SELECT raw_name FROM appearances WHERE episode_id=? AND person_id!=?", (eid, pid))]
        for text in (desc or "", re.sub(r"^#\d+\s*-\s*", "", title or "")):
            # nur die Zeile mit dem Namen, Nachbargäste abschneiden
            i0 = text.find(name) if name in text else text.find(name.split()[-1])
            if i0 < 0:
                continue
            ls, le = text.rfind("\n", 0, i0) + 1, text.find("\n", i0)
            text = text[ls: le if le > 0 else len(text)]
            for o in others:
                j = text.find(o)
                if j >= 0:
                    text = text[:j] if j > text.find(name.split()[-1]) else text[j + len(o):]
            last = name.split()[-1]
            i = text.find(name) if name in text else text.find(last)
            if i < 0:
                continue
            start = max(text.rfind(".", 0, i), text.rfind("?", 0, i), text.rfind("!", 0, i), i - 40) + 1
            end = text.find(".", i + len(name))
            end = min(end if end > 0 else len(text), i + len(name) + 70)
            window = text[start:end]
            break
        if not window:
            continue
        cls = classify(window)
        if cls != "Sonstiges":
            con.execute("UPDATE appearances SET role_class=?, raw_role=COALESCE(NULLIF(raw_role,''), ?) "
                        "WHERE episode_id=? AND person_id=?", (cls, "aus Folgentext: " + window.strip()[:80], eid, pid))
            ctx += 1
    print(f"  {ctx} Rollen aus dem Folgentext abgeleitet (Prüfliste)")
    con.commit()
    for cls, n in con.execute("SELECT role_class, count(*) FROM appearances GROUP BY 1 ORDER BY 2 DESC"):
        print(f"  {cls:28s} {n}")


if __name__ == "__main__":
    main()
