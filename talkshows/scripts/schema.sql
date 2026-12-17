-- Talkshow-Gäste · Datenbank-Schema (SQLite)
-- Eine Zeile je Auftritt; Personen, Organisationen und Zuordnungen mit Quelle.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS shows (
  show_id      TEXT PRIMARY KEY,          -- z. B. 'lanz', 'illner', 'fakt-ist'
  name         TEXT NOT NULL,
  broadcaster  TEXT NOT NULL,             -- ZDF, ARD, MDR, BR, SWR, rbb, Phoenix, Podcast
  kind         TEXT NOT NULL CHECK (kind IN ('tv_bund', 'tv_regional', 'podcast')),
  region       TEXT,                      -- Bundesland(e) bei Regionaltalks
  source_url   TEXT
);

CREATE TABLE IF NOT EXISTS episodes (
  episode_id   TEXT PRIMARY KEY,          -- show_id + Datum (+ Zähler)
  show_id      TEXT NOT NULL REFERENCES shows(show_id),
  air_date     TEXT NOT NULL,             -- ISO YYYY-MM-DD
  title        TEXT,
  description  TEXT,
  duration_min INTEGER,
  url          TEXT,
  source       TEXT NOT NULL,             -- woher die Zeile stammt
  fetched_at   TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_episodes_show_date ON episodes(show_id, air_date);

CREATE TABLE IF NOT EXISTS people (
  person_id    TEXT PRIMARY KEY,          -- Wikidata-QID, sonst 'p:' + Normalname
  name         TEXT NOT NULL,
  wikidata_qid TEXT,
  aw_politician_id INTEGER,               -- abgeordnetenwatch
  note         TEXT
);

CREATE TABLE IF NOT EXISTS appearances (
  episode_id   TEXT NOT NULL REFERENCES episodes(episode_id),
  person_id    TEXT NOT NULL REFERENCES people(person_id),
  raw_name     TEXT NOT NULL,             -- wie die Sendung den Gast nennt
  raw_role     TEXT,                      -- Vorstellung durch die Sendung
  role_class   TEXT,                      -- Politik, Verband/Unternehmen, Wissenschaft, Journalismus, Zivilgesellschaft, Thinktank, Sonstiges
  party        TEXT,                      -- nur belegt zum Sendetermin, sonst 'parteilos'/'unbekannt'
  party_source TEXT,
  org_id       TEXT REFERENCES organisations(org_id),
  confidence   REAL,                      -- 0..1, unter 0.8 → review_queue
  PRIMARY KEY (episode_id, person_id)
);

CREATE TABLE IF NOT EXISTS organisations (
  org_id       TEXT PRIMARY KEY,
  name         TEXT NOT NULL,
  lobby_register_nr TEXT,                 -- Registernummer, falls eingetragen
  lobby_sector TEXT,                      -- Branche laut Register
  source       TEXT
);

CREATE TABLE IF NOT EXISTS episode_topics (
  episode_id   TEXT NOT NULL REFERENCES episodes(episode_id),
  topic        TEXT NOT NULL,
  method       TEXT NOT NULL CHECK (method IN ('regel', 'claude', 'manuell')),
  confidence   REAL,
  PRIMARY KEY (episode_id, topic)
);

CREATE TABLE IF NOT EXISTS review_queue (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  kind         TEXT NOT NULL,             -- name_match, party, role, topic, lobby
  ref          TEXT NOT NULL,             -- betroffene Zeile
  question     TEXT NOT NULL,
  suggestion   TEXT,
  decision     TEXT,                      -- leer = offen
  decided_at   TEXT
);

CREATE TABLE IF NOT EXISTS fetch_log (
  url          TEXT PRIMARY KEY,
  status       INTEGER,
  fetched_at   TEXT,
  raw_path     TEXT                       -- Rohdatei unter data/raw/
);
