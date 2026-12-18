# Wer redet mit? · Talkshow- und Podcast-Gäste

Datenstory zu den Gästen der politischen Talkshows (ARD, ZDF, Phoenix), regionaler
Polittalks der Dritten (MDR, BR, SWR, rbb) und politischer Podcasts, **ab September 2021**
(zwei Bundestagswahlen). Plan: https://claude.ai/artifact/PkAahMWVmGxiqCFRG9wWML

## Ablage

Alles liegt in **`data/talkshows.sqlite`** (Schema: `scripts/schema.sql`):
`shows`, `episodes`, `appearances`, `people`, `organisations`, `episode_topics`,
`review_queue` (unsichere Fälle), `fetch_log`. CSV unter `data/export/` nur als Download.
Rohantworten werden unter `data/raw/<host>/` zwischengespeichert (nicht versioniert).
Quelle der TV-Gäste ist der Episodenführer von fernsehserien.de, der die Texte der Sender
übernimmt („Text: ZDF“) und auch depublizierte Folgen enthält.

## Pipeline

```bash
python3 talkshows/scripts/db.py                   # Datenbank + Sendungsregister (scripts/shows.json)
python3 talkshows/scripts/fetch_shows.py          # TV-Folgen (Episodenführer fernsehserien.de, Sendertexte)
python3 talkshows/scripts/fetch_podcasts.py       # Podcast-Folgen aus RSS
python3 talkshows/scripts/fetch_guests.py         # Gästeliste je TV-Folge („Cast & Crew“), ca. 2 s je Folge
python3 talkshows/scripts/parse_text_guests.py    # Gäste aus Titel/Text, wo keine Liste vorliegt
python3 talkshows/scripts/fetch_lobbyregister.py  # Lobbyregister komplett (API V2), fortsetzbar
python3 talkshows/scripts/classify_roles.py       # Hauptrolle je Auftritt (vor der Partei)
python3 talkshows/scripts/enrich_people.py        # Partei zum Sendetermin; „parteilos“, „zuvor X“ zählen nicht
python3 talkshows/scripts/match_lobbyregister.py  # Organisationen gegen das Register, jedes Mal komplett neu
python3 talkshows/scripts/classify_topics.py      # bis zu drei Themen je Folge (Gästevorstellung herausgeschnitten)
python3 talkshows/scripts/classify_gender.py      # Geschlecht je Person: Vorstellung, Wikidata, Vorname (sonst unbekannt)
python3 talkshows/scripts/build_story_data.py     # talkshow-data.js für Story und Explorer (Namensdubletten, Müll-Namen)
python3 talkshows/scripts/export_csv.py           # data/export/*.csv
python3 talkshows/scripts/check_numbers.py        # feste Zahlen der Story gegen die Daten prüfen
```

Alle Abrufe laufen seriell mit Pause je Host und Datei-Cache unter `data/raw/`;
ein zweiter Lauf holt nur Neues.

## Stand 17.12.2026

| | Folgen | davon mit Gästen | Auftritte |
|---|---|---|---|
| TV bundesweit (Lanz, Illner, maischberger, Will, Miosga, hart aber fair, Presseclub) | 1.752 | 1.583 | 7.178 |
| TV regional (Fakt ist!, Zur Sache BW, Jetzt red i) | 487 | 385 | 1.132 |
| Podcasts (Jung & Naiv, Table.Today, Ronzheimer, Politik mit Anne Will) | 2.533 | 1.629 | 1.692 |

Offen: Presseclub hat kaum Gästelisten; Phoenix Runde, rbb „Wir müssen reden!“ und
SWR „Zur Sache RP“ ohne Quelle; Podcast-Feeds von Ronzheimer (ab 08/2023), Table.Today
(ab 01/2024) und Anne Will (ab 04/2024) reichen nicht weiter zurück; Wikidata drosselt
stark, Partei kommt daher zuerst aus der Vorstellung durch die Sendung; 764 Folgen ohne
Thema; 1.274 offene Fälle in der Prüfliste. Peer-Review v1 mit Umsetzung: `research/peer-review-v1.md`.

## Regeln

Partei nur bei belegter Mitgliedschaft zum Sendetermin, sonst „parteilos“ oder „unbekannt“.
Rolle so, wie die Sendung den Gast vorstellt. „Lobby“ heißt nur: Organisation steht im
Lobbyregister. Moderation zählt nicht als Gast. Keine Fotos, keine privaten Angaben.
