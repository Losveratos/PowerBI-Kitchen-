# Wer redet mit? · Talkshow- und Podcast-Gäste

Datenstory zu den Gästen der politischen Talkshows (ARD, ZDF, Phoenix), regionaler
Polittalks der Dritten (MDR, BR, SWR, rbb) und politischer Podcasts, **ab September 2021**
(zwei Bundestagswahlen). Plan: https://claude.ai/artifact/PkAahMWVmGxiqCFRG9wWML

## Ablage

Alles liegt in **`data/talkshows.sqlite`** (Schema: `scripts/schema.sql`):
`shows`, `episodes`, `appearances`, `people`, `organisations`, `episode_topics`,
`review_queue` (unsichere Fälle), `fetch_log`. CSV unter `data/export/` nur als Download.
Rohantworten werden unter `data/raw/<host>/` zwischengespeichert (nicht versioniert).

## Pipeline

```bash
python3 talkshows/scripts/db.py              # Datenbank + Sendungsregister (scripts/shows.json)
python3 talkshows/scripts/fetch_shows.py     # Sendungen und Gäste holen
python3 talkshows/scripts/enrich_people.py   # Wikidata + abgeordnetenwatch, Partei zum Sendetermin
python3 talkshows/scripts/match_lobbyregister.py
python3 talkshows/scripts/classify_topics.py
python3 talkshows/scripts/export_csv.py
```

## Regeln

Partei nur bei belegter Mitgliedschaft zum Sendetermin, sonst „parteilos“ oder „unbekannt“.
Rolle so, wie die Sendung den Gast vorstellt. „Lobby“ heißt nur: Organisation steht im
Lobbyregister. Moderation zählt nicht als Gast. Keine Fotos, keine privaten Angaben.
