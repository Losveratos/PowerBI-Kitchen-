# Übergabe fabscan 0.4.0 und 0.5.0 · fetch und Notebook ohne Admin-Rechte, neues Workspace Monitoring

Für den Agenten, der fabscan weiterbaut. Stand 19.11.2026, Branch `feat/fabscan-nonadmin-fallback`, PR #56.
Neueste Version zuerst: 0.8.x, 0.7.0, 0.6.x, dann 0.5.x, darunter unverändert die Übergabe zu 0.4.0.

## 0.8.2 · Vertrauen und Datenschutz

Stand 12.12.2026, Branch `claude/fabscan-082-5b920c` auf `main`. Grundlage: Review vom 12.12.2026 (5 kritische, 13
wichtige, 17 kleine Lücken), hier Arbeitspaket 1: K1 bis K5, W1, W2, W4, W5, W7, W12. Ohne Zugriff auf Fabric gebaut
und getestet. Jede Korrektur hat einen Test aus der Reproduktion des Reviews in `tests/test_082.py`.

**Zentrale Maskierung** (`fabscan/datenschutz.py`, neu)
- `datenschutz.text(s, klarnamen)`: Geheimnisse immer (`mask_secrets`: Schlüssel-Wert-Paare wie `Pwd=`, `api_key=`,
  `sig=`, Code-Zuweisungen wie `client_secret: "…"`, Query-Strings, `user:pass@`, JWT, GitHub- und AWS-Schlüssel,
  private Schlüssel → `***`), Personen außer mit `klarnamen` (`mask_people`: E-Mail, Windows-Nutzerpfade bis zum
  nächsten Trenner, UNC `users`/`home$`/`profiles$`, `/Users/` und `/home/`, OneDrive `personal/`, `d.docs.live.net`,
  `cid=`). Idempotent; vorhandene Pseudonyme bleiben.
- `datenschutz.apps(apps, klarnamen)` maskiert Titel, Detail, Beleg, Rat und Fundstellen aller Befunde. Aufruf in
  `cli.cmd_scan` und `cli.cmd_fetch` direkt nach `_severity` und vor `_apply_ausnahmen` (die Befund-ID entsteht aus dem
  maskierten Titel), im Notebook vor `ausnahmen.apply`, und als Sicherheitsnetz in `export.write_run`.
- `herkunft.pseudo` ruft jetzt `datenschutz.text`: Knoten, Kanten und Hinweise im Block `herkunft` und in der
  Spaltenansicht sind damit ebenfalls maskiert.
- `datenschutz.raw` für Rohdaten (rekursiv, Kennungsfelder wie `ExecutingUser` als Pseudonym).

**Pseudonym** (`datenschutz.pseudonym`, `querylog.kennung` ruft es)
- HMAC-SHA256, 12 Hex-Zeichen, Salz: `FABSCAN_PSEUDONYM_SALZ` → Datei aus `FABSCAN_SALZ_DATEI` → `~/.fabscan/pseudonym-salz`
  (wird mit `secrets.token_hex(16)` angelegt). Ohne lesbares Salz ein Zufallssalz nur für den Lauf, mit Hinweis auf
  stderr; Hinweis auch bei Salz unter 16 Zeichen. Notebook: Datei unter `OUTPUT_DIR` oder Parameter `PSEUDONYM_SALZ`
  (Key Vault). Die Tests setzen `FABSCAN_SALZ_DATEI` in `tests/umgebung.py` auf den Temp-Ordner.
- Kopfzeile in `bericht.html` und `zusammenfassung.md` (`datenschutz.header_line`), Block `datenschutz` in
  `befunde.json` (`describe`). Berichtskopf ohne Git-Remote nur mit dem Ordnernamen.

**Datenvertrag 5**: keine neue Spalte, andere Werte (maskiert, neues Pseudonym), Block `datenschutz`.

**Bestehende Ausnahmen**: per `regel` unverändert. Per `id` unverändert, außer bei Befunden mit Pseudonym oder
Geheimnis im Titel (LIN-SRC-* mit Nutzerpfad oder Zugangsdaten): deren ID ändert sich einmal, die alte Ausnahme
erscheint als „ohne Treffer“. Eine Übergangsregel dafür gehört zu W3 (stabile IDs, 0.8.3); bis dahin die Ausnahme
mit der neuen ID aus dem Bericht neu anlegen.

**Weitere Korrekturen**
- K1 · `querylog.Client.samples` hält je normalisiertem Text den ersten Originaltext; `tenant.scan_client` parst ihn.
  `normalize` bleibt nur Schlüssel zum Zusammenfassen.
- K2 · `herkunft.analyse` iteriert über `list(cat.docs.values())`. Der Graph wird weiter je Runde neu gebaut; das
  Nachladen nur entlang der Upstream-Kanten (W10) bleibt für 0.8.3.
- K4 · `fetch --rohdaten` (Vorgabe aus), Notebook `ROHDATEN = False`; beide schreiben nur über `datenschutz.raw`.
- K5 · `dax.parse` entfernt Verweise mit `__X__` aus `refs` und zählt sie in `Query.placeholders`; damit fallen sie aus
  Abgleich, Abdeckung (`bind_models`) und Nutzung. `QRY-RUNTIME` ℹ meldet die Stelle wie bisher.
- W1 · Mini-YAML liest `{a: b}` und `[x, y]` (`rayfin._flow`), `rayfin.load` liest Nicht-Mappings als leer.
  `cli.main` fängt jede Ausnahme: eine Zeile `fabscan: Abbruch (Typ: Meldung)` auf stderr (maskiert), Exit-Code 3;
  `FABSCAN_DEBUG=1` wirft weiter. Fehlende Dateien bei `--scan-result`/`--query-log` → Exit-Code 2.
- W4 · `herkunft.mask_m_comments` vor `process_chunk`: Kommentare werden zu Leerzeichen, Strings (auch mit `//`) bleiben.
- W5 · `dax._define_entries`: ein `VAR` am Zeilenanfang gehört zum vorigen Eintrag, solange dessen Ausdruck leer ist,
  eine Klammer offen hat oder nach dem letzten `VAR` kein `RETURN` steht. `checks`: lokal definierte Measures auch
  in `EVALUATE` qualifiziert nicht als fehlend. `KEEPFILTERS` aus `dax.FILTER_OVERRIDES`.
- W7 · `tmdl.Model.rls_roles()` (Rollen mit mindestens einem Filterausdruck) für `SEC-NO-RLS` und den Service
  Principal im Tenant; `themen._grey` grau, sobald ein Semantikmodell-Konnektor ohne Modell ist (Grund nennt die
  Konnektoren).
- W12 · README (Stand, Regeltabelle vollständig, Exit-Codes, Abschnitt Datenschutz), SKILL.md (alle Regeln,
  `schema_version` 5, kein „braucht keine Verbindung zu Fabric“ mehr pauschal), `export`-Kopf, Notebook-Kommentar.
  `tests/test_082.py::W12Docs` prüft Version (`__init__`, `pyproject`, CHANGELOG, diese Datei, README), Schema und
  Regel-IDs gegen README und SKILL.md. Die Website `fabscan.html` prüft der Test nicht.

**Tests**: 204, grün, Laufzeit rund 4 bis 5 min (vorher 168). Neu `tests/test_082.py` (35 Tests) und `tests/test_aaa_umgebung.py`.
Angepasst: `test_fetch` (Rohdaten nur mit `--rohdaten`), `schema_version` 5, Pseudonym 12 Zeichen.

**Offen für 0.8.3** (aus dem Review): W3 stabile Befund-IDs mit Übergangsregel (auch für die hier geänderten IDs),
W8 Paging und Polling in `fetch`, W9 Monitoring-Präfix, W10 Herkunft-Abdeckung und Nachladen entlang der Kanten,
W11 Repo-Sonderfälle; W13 Bericht kann mitlaufen. Kleine Punkte k1 bis k17 unverändert offen.

## 0.8.1 · Herkunft online: Dataflows und Shortcuts

Stand 01.12.2026, Branch `claude/fabscan-081-online` auf `claude/fabscan-080-lineage-a985a1` (0.8.0) gestapelt.

**Lader** (`fetch.herkunft_loader`, für `herkunft.Catalog.loader`)
- Je Workspace, den ein gefundener Weg berührt: `GET workspaces/{ws}`, `…/items`, `…/lakehouses` und `…/warehouses`
  (SQL-Endpunkt → Item), Dataflows Gen2 mit CI/CD (`GET …/dataflows`, `POST …/dataflows/{id}/getDefinition`,
  `mashup.pq`), Gen1 und Gen2 ohne CI/CD (`GET v1.0/myorg/groups/{ws}/dataflows`, Export `…/dataflows/{id}`,
  `pbi:mashup.document`), Shortcuts je Lakehouse (`GET …/items/{lh}/shortcuts`). Höchstens 50 Definitionen je
  Workspace. `herkunft.analyse` baut den Graphen in Runden neu und lädt dabei nur Workspaces nach, die vor einer
  Modelltabelle liegen, höchstens `max_depth` = 4 Runden.
- Lücke 4 geschlossen: jeder Teilaufruf einzeln abgefangen. 403 auf den Workspace → `Catalog.denied`, Tabellen
  dahinter „ohne Zugriff“ und `LIN-SRC-UNKNOWN` („… ohne Zugriff“); 400 auf `warehouses`, 401 auf einen Gen1-Export und
  nicht lesbare Shortcuts werden Hinweise (Konsole, `fetch`-Hinweise), der Rest des Workspace wird trotzdem geladen.
  Drosselung über `fetch.http` (429/503 mit Retry-After).
- `fetch` lädt von selbst nach (nur für Modelle, die Clients abfragen), `--herkunft-offline` schaltet ab. Repo-Lauf
  mit `--herkunft` (und optional `--tenant`), sonst weiterhin ohne einen einzigen API-Aufruf. Notebook
  `HERKUNFT_ONLINE = True` (Fetcher mit Notebook-Token). `LIN-SRC-GEN1` ℹ greift jetzt.
- Hinweis, wenn ein Workspace geladen ist, der SQL-Endpunkt aus dem Modell dort aber fehlt (Item gelöscht oder
  Workspace ohne Kapazität).

**Gegenprobe** lesend (Ausgaben nur im Scratchpad)
- Alle Modelle aus den sechs Lesetest-Workspaces (Scan aus der 0.8.0-Gegenprobe) mit dem echten Lader: 33 Aufrufe
  (31 GET, 2 getDefinition), 52 s, 0 × 429. 5 Workspaces nachgeladen, 2 mit 403 (Workspaces ohne Mitgliedschaft, auf
  die Modelle zeigen): 14 Tabellen jetzt „ohne Zugriff“ statt still „bis Lakehouse“. 4 Dataflows Gen2 gelesen (2 mit
  leerer Definition wie im Lesetest); beim OData-Dataflow im älteren Format wird `odata_people` richtig als Ziel
  erkannt. Wie im Lesetest liegt vor keiner Tabelle eines App-Modells ein Dataflow oder Shortcut: die Lakehouses
  werden per Notebook und Upload befüllt, Ergebnis „Herkunft geprüft bis Lakehouse“.
- Repo-Lauf der Demo-Apps mit `--herkunft`: Das lokale Showcase-Modell zeigt auf einen Workspace ohne Kapazität; der
  Workspace wird geladen, der SQL-Endpunkt fehlt dort, der Bericht sagt das jetzt als Hinweis.
- Spaltenansicht mit Dataflow, Shortcut aus einem anderen Workspace und Tabelle ohne Zugriff aus den Testdaten im
  Browser angesehen.

Tests: 154 (neu `tests/test_herkunft_online.py`, 7 Tests mit nachgebauter API: Dataflow hinter dem Lakehouse,
Shortcut und Gen1 im zweiten Workspace, 403 und 400 ohne Abbruch, nur GET und getDefinition, Nachladen nur entlang
der Kanten, Befunde, CLI mit und ohne `--herkunft`).

**Offen**
- Kein echter Tenant mit Shortcuts auf ADLS/S3, Schema-Shortcuts mit Tabellen darunter und Gen1 mit verknüpften
  Tabellen über Workspaces (im Lesetest nicht vorhanden); getestet nur mit Attrappen.
- 0.9.0 (Stufe B1): Notebook-Tabellen `lineage_artifacts`/`lineage` lesen; Schema-Stabilität mit Artur König absprechen.
- Admin-Weg (Scanner-API mit `lineage=True`) bleibt zurückgestellt, bis ein Tenant mit Admin-Recht zum Messen da ist.

## 0.8.0 · Herkunft der App-Modelle, offline (Lineage Stufe A)

Grundlage: `recherche/05-lineage.md` (Plan mit Lesetest, Entscheidungen vom 30.11.2026). Stand 01.12.2026, Branch
`claude/fabscan-080-lineage-a985a1` auf `claude/fabscan-070-bericht` (PR #79) gestapelt.

**Parser** (`fabscan/herkunft.py`)
- M- und TMDL-Parser aus dem Lineage-Notebook von Artur König (Contributor, MIT; Nennung im Kopf der Datei, im README
  und im Commit). Nur Standardbibliothek, ohne Spark, ohne globalen Katalog (`Catalog`). IDs und Typen wie
  `lineage_artifacts` des Notebooks (`<Modell-ID>.table.<Name>`, `source:<funktion>: <adresse>`), damit Stufe B1
  (0.9.0) die Notebook-Tabellen lesen kann.
- Lücken aus dem Lesetest geschlossen: (1) M-Partitionen ohne erkannte Quelle werden eingeordnet (`classify_m`:
  erzeugt, eingebettet, unbekannter Konnektor mit Funktionsnamen), Kennzahlen-Tabellen und leere „Daten eingeben“ sind
  erzeugt; (2) älteres Gen2-Format `DestinationFor…` mit `Pipeline.ExecuteAction`/`TableAction.…` ist Ziel, nicht
  Eingang (Muster aus dem Lesetest als Test); (3) Fabric-SQL-Hosts gelten als Fabric, Workspace aus dem Hostnamen
  (`fabric_host`: Base32 der Tenant- und Workspace-ID, little endian, gegen die eigene Tenant-ID geprüft; ohne
  Tenant-ID „Tenant nicht geprüft“, bei anderem Format Rückfall „Workspace unbekannt“); (5) `DataflowsStaging…`-Modelle
  blendet `fetch` aus; (6) persönliches OneDrive wird an der Adresse erkannt, auch über `Web.Contents`.
- `tmdl.py` behält Partitionen (`m`, `entity`, `calculated`, `refreshPolicy` mit `sourceExpression`) und
  `expressions.tmdl`; ebenso `model.bim`, getDefinition (`_dataset_from_parts` → `partitions`, `expressions`) und die
  Scanner-API (`source[].expression`, `expressions`). Modelle ohne Partitionen (INFO.VIEW, alte Scans): Herkunft nicht
  geprüft, kein Befund.

**Regeln** im Thema Datenweg (Kategorie lineage, Eigentümer Modell, in der Maßnahmenliste je Modell gebündelt)
- `LIN-SRC-PERSONAL` ✗, `LIN-SRC-LOCAL` ⚠, `LIN-SRC-EMBEDDED` ⚠, `LIN-SRC-UNKNOWN` ℹ, `LIN-SRC-EXTERNAL` ℹ;
  `LIN-SRC-GEN1` ℹ ist vorbereitet und greift erst mit Dataflows (0.8.1). Je Regel und Quelle ein Befund, Titel mit
  der pseudonymisierten Quelle; die Befund-ID hängt an Modell und Quelle, nicht am Tabellennamen (Test: Umbenennen
  ändert die ID nicht). Hat keine Tabelle eines Modells eine Herkunft, ist der Datenweg grau („Herkunft des Modells
  nicht erkennbar“).
- Gilt nur für Modelle, die eine App bindet oder ein Client abfragt (`herkunft.pruefen` nach dem Scan, vor Schwere und
  Ausnahmen). Im Tenant-Bericht hat die Modell-Übersicht zusätzlich die Spalte Herkunft (Kurzform, ohne Befund).

**Schwere je Regel** (`severity`, für alle Regeln)
- `fabscan.json` (Wurzel und je App, App geht vor), `fetch` liest `fabscan.json` im aktuellen Ordner oder `--config`,
  Notebook `SEVERITY = {}`. Erlaubt `fail`, `warn`, `info`, `off`. `checks.apply_severity` setzt die Stufe und merkt
  die Vorgabe in `Finding.default`; ein gesetztes ⚠ färbt immer gelb (auch bei Regeln, die sonst rot eskalieren).
- Berichtskopf und `zusammenfassung.md` nennen jede Abweichung („Regel X auf ⚠ gesetzt“), `befunde.json` unter
  `settings`.

**Datenvertrag 4**: keine neue Spalte; `befunde.json` mit `herkunft` (`abdeckung`, `knoten`, `kanten`, ohne
`definition`) und `settings`. Pfade unter `C:\Users\<name>\`, `/personal/<konto>/` und `d.docs.live.net/<cid>/`
laufen durch `querylog.kennung` (Pseudonym), auch in IDs; Klartext nur mit `--klarnamen` bzw. `KLARNAMEN`.

**Bericht**: Ampel Datenweg mit Zusatz „Herkunft geprüft bis Lakehouse“ bzw. „bis zur Quelle“; je App die
Spaltenansicht Quelle | Dataflow | Lakehouse | Modelltabelle | App (SVG, Expressions übersprungen, lange Adressen in
der Mitte gekürzt, voller Text im Tooltip) und die Wege als Tabelle; darunter erzeugte Tabellen und Hinweise (Host
abgeleitet, nicht auflösbar). Keine Galaxie, keine fremden Ressourcen.

**Gegenprobe** (Ausgaben nur im Scratchpad)
- Repo-Modus, Kopie der zehn Apps aus `Fabric-Apps-Demo` mit drei Modellen: 34 Tabellen mit Partition, 32 mit
  Herkunft (5 bis Lakehouse, 27 bis zur Quelle), 1 eingebettet, 1 erzeugt. Vier Apps auf dem lokalen PBIP des
  ChartKitchen-Demomodells bekommen `LIN-SRC-LOCAL` ⚠ (CSV auf dem Desktop), das Sales-Cockpit auf dem Excel-basierten
  Vertriebsmodell `LIN-SRC-LOCAL` ⚠ zweimal (Ordner und Datei) und `LIN-SRC-EMBEDDED` ⚠. Nutzername im Pfad als
  Pseudonym. Spaltenansicht im Browser angesehen; dabei korrigiert: Tabellennamen bei Modellnamen mit Punkt.
- `fabscan fetch --ohne-admin` gegen die sechs Workspaces aus dem Lesetest (rund 12 Minuten, fast nur getDefinition):
  ohne Workspace Monitoring keine Clients, daher keine Befunde, aber die Spalte Herkunft in der Modell-Übersicht.
  Nach dem Filter für Staging-Items (Muster erweitert um „DataflowsStagingLakehouse (1)“ und
  „StagingLakehouseForDataflows“, die im ersten Lauf noch durchrutschten) 24 Modelle, 1 ohne lesbares TMDL, 23 mit
  Herkunft geprüft: 258 Tabellen mit Partition, 143 mit Herkunft (80 bis Fabric, 63 bis zur Quelle), 87 im Modell
  erzeugt, 22 eingebettet, 6 unbekannter Konnektor. Keine Tabelle fällt mehr still heraus (Lesetest: 32). Alle
  Direct-Lake-Tabellen bis zur Lakehouse-Tabelle; bei 7 Modellen kam der Workspace aus dem SQL-Hostnamen (geprüft
  gegen die Tenant-ID aus dem Token); kein Fabric-SQL-Host erscheint mehr als externe Quelle. Dabei gefunden und
  korrigiert: Eventhouse-Quellen über `AzureDataExplorer.Contents` auf `*.kusto.fabric.microsoft.com` galten als extern,
  jetzt als Fabric (5 Tabellen). Wären die Modelle abgefragt worden: 5 × `LIN-SRC-LOCAL`, 5 × `LIN-SRC-EMBEDDED`,
  1 × `LIN-SRC-UNKNOWN`, 21 × `LIN-SRC-EXTERNAL`.

Tests: 147 (neu `tests/test_herkunft.py`, 19 Tests).

## 0.7.0 · Bericht für Entscheider (Roadmap Punkt 7)

Grundlage: `recherche/04-bewertung.md`, Abschnitt 5.3. Stand 25.11.2026, Branch `claude/fabscan-070-bericht` auf
`claude/fabscan-063-rayfin` (PR #76) gestapelt.

**Ampel je Thema** (`fabscan/themen.py`)
- Fünf Themen statt der fünf Prüfbereiche: Eine Zahl, Zeilensicherheit, Datenweg, Abfluss, Zuordnung. Zuordnung der
  Regeln in `THEME_OF_RULE`, unbekannte Regeln über die Kategorie. Zustände rot, gelb, grün, grau.
- Rot: jedes ✗, dazu DEV-NAME, SEC-ANON, SEC-AUTH im Tenant (Service Principal auf RLS-Modell) und LIN-OTHER-SOURCE mit
  App-Identität. LIN-NO-MODEL färbt nicht gelb, sondern macht Zahl, Datenweg und Zeilensicherheit grau.
- Grau (`_grey`): Modell nicht gefunden, Rollen nicht lesbar, nur MDX, im Tenant Abfluss immer (keine Ergebnismengen im
  Log), Client ohne Anwendungsnamen, App ohne rayfin.yml. Vorrang rot, gelb, grau, grün: ein gefundener ⚠ geht vor
  „nicht prüfbar“ (im Lauf über die Demo-Apps verdeckte grau sonst das Rechnen im Browser). Im Tenant ist Zuordnung
  immer mindestens gelb, bis Punkt 4 Vertrauensstufen liefert.
- Konsole (`report.to_text`), Bericht und `zusammenfassung.md` zeigen die Themen; die alte Tabelle der Prüfbereiche
  steht im Bericht weiter, als „Für Entwickler: Prüfbereiche je App“.

**Maßnahmenliste** (`themen.actions`)
- Nur ✗ und ⚠, je Regel und Überschrift über alle Apps gebündelt; Modell-Themen (SEC-NO-RLS, SEC-HIDDEN, SEC-BUILD)
  je Modell. Wer (`OWNER`: App-Team, Modell-Verantwortliche, beide; im Tenant mit Workspace), Aufwand (`EFFORT`, grob,
  Standard mittel), betroffene Apps, Fundstellen, Status. Sortiert rot vor gelb, dann nach Zahl der Apps.
- „Die drei wichtigsten Maßnahmen“ stehen oben im Bericht und in der Zusammenfassung.

**Trend und Verlauf** (`fabscan/verlauf.py`)
- Vergleich über `finding_id` mit dem Vorlauf: neu, behoben, unverändert, akzeptiert, neu akzeptiert, neue und
  verschwundene Apps oder Clients. Nur ✗ und ⚠ zählen. Behoben nur, wenn die App wieder geprüft wurde; ein Befund, der
  zum Hinweis wird (z. B. fester Filter jetzt sichtbar), zählt als behoben.
- Vorlauf: `--vorlauf DATEI|ORDNER`, sonst `befunde.json` im Ausgabeordner (kaputt: Hinweis, Lauf ohne Trend);
  `--kein-vorlauf` schaltet Trend und `verlauf.json` ab. Gilt für den Repo-Lauf und `fetch`. Notebook: jüngster
  Unterordner von `OUTPUT_DIR` mit `befunde.json` (`verlauf.latest_run`), Parameter `TREND`.
- `verlauf.json` im Ausgabeordner (Notebook: in `OUTPUT_DIR`) mit bis zu 52 Läufen: je Thema Zahl der roten, gelben,
  grauen Apps, offene und akzeptierte Befunde, Abdeckung. Der Bericht zeigt die letzten acht.
- Datenvertrag 3: Spalten `first_seen` (aus dem Vorlauf übernommen) und `theme`; `befunde.json` zusätzlich mit
  `run_date`, `trend` und `themes`.

**Pseudonyme** (`querylog.kennung`)
- Personen-Kennungen werden zu „Kennung-<8 Zeichen>“ (SHA-256 mit Salz aus `FABSCAN_PSEUDONYM_SALZ`, Standard
  „fabscan“; Pseudonym, nicht anonym). Technische Identitäten (`is_service_principal`) bleiben lesbar. Heute nennt
  fabscan nur Service Principals in Befunden, Personen nie; die Funktion ist für Punkt 5 (KQL mit `User`) vorbereitet.
  `--klarnamen` (scan, fetch), Notebook `KLARNAMEN`.

**Gegenprobe** an der Kopie der zehn Apps aus `Fabric-Apps-Demo\apps`, Bericht im Browser angesehen (Ampel,
Maßnahmen, Verlauf über vier Läufe): budapest-demo, dwg-guv, showcase nur Abfluss ⚠ (Google Fonts); fünf Apps ohne
lokales Modell mit ? in Zeilensicherheit und Datenweg; library-app Datenweg ✗ (Lakehouse mit App-Identität). Top-3:
Lakehouse am Modell vorbei (1 App), fremde Schriften (10 Apps), Modell nicht im Repo (6 Apps).

Tests: 128 (neu `tests/test_bericht.py`, 16 Tests).

## 0.6.3 · Rayfin-Regeln (Roadmap Punkt 8)

Grundlage: `recherche/04-bewertung.md` (Punkt 8, Zeilen 10 und 11 der Bewertungstabelle), `recherche/03-clients.md`
(R4, R8, R10, TEN-ANON-APPS) und die Microsoft-Doku zu anonymem Datenzugriff und Konnektoren (Stand 25.11.2026).
Nur Repo-Modus, keine Tenant-Daten nötig.

**SEC-ANON · anonyme Datenrolle** (`tsscan.entity_roles`)
- Die Rolle steht nicht in `rayfin.yml`, sondern als Decorator an der Entität: `@role('anonymous', 'read')` oder
  `@role('anonymous', ['create', 'read'], { include: [...] })`. `entity_roles` liest alle Code-Dateien der App, auch
  unter `rayfin/` (Konnektor-Entitäten, die `list_sources` bewusst auslässt) und im Daten-Paket (`packages/data/src/`,
  `rayfin/data/`). Kommentare zählen nicht, `node_modules` und versteckte Ordner (`.agents`) werden übersprungen.
- ✗ an einer Entität unter `rayfin/connectors/<name>/` (Daten aus Lakehouse, Warehouse, SQL DB ohne Anmeldung). Sonst
  ⚠, Titel „App-Daten ohne Anmeldung erreichbar“, bei `update`, `delete` oder `*` „… änderbar“. Das Detail nennt
  Entität, Konnektor, Aktionen und ob `include`/`exclude` die Felder einschränkt. Im Gesamtbild direkt nach SEC-AUTH.
- Wirkt in Fabric nur zusammen mit dem Tenant-Schalter „Enable anonymous data access for Fabric Apps“ (Standard aus).
  Den sieht fabscan im Repo nicht; der Befund sagt das. Die Doku nennt außerdem eine App-Einstellung, ohne sie zu
  beschreiben; nicht geprüft.

**SEC-BUILD · Build für alle Nutzer** (ℹ, je delegiertem `fabric-semanticmodel`-Konnektor)
- Delegiert heißt: jeder App-Nutzer braucht Build. Build gilt für Excel, XMLA, REST und eigenes DAX, und der Entzug
  des App-Zugriffs entfernt es nicht. Nur Hinweis, zählt nicht für Ampel und Gesamtbild.

**SEC-AUTH · Besitzer-Identität**
- Bei `auth.type: application` sagt das Detail jetzt, dass die App-Identität der Besitzer des App-Items ist
  (Besitzerwechsel, Rechteverlust, Ausscheiden ändern den Zugriff für alle). Bei einem Semantikmodell zusätzlich:
  Fabric unterstützt dort nur delegiert. Titel unverändert, die Befund-IDs bleiben gleich.

**Gegenprobe** an der Kopie von `Fabric-Apps-Demo\apps` (zehn Apps, Scratchpad), 0.6.2 gegen 0.6.3: kein Befund fällt
weg, neu ist SEC-BUILD ℹ an neun Apps (dwg-spike 2×, zwei Modell-Konnektoren). Die Library-App (Lakehouse,
`application`) behält SEC-AUTH ⚠ mit dem neuen Besitzer-Text. Keine App nutzt `anonymous`; die Library-App hat 12×
`@role('authenticated', ['read'])`. Probeweise auf `anonymous` umgestellt (nur in der Kopie) wird daraus SEC-ANON ✗.

Tests: 112 (neu `tests/test_rayfin_regeln.py`, 8 Tests).

## 0.6.2 · fabscan.json je App, sichtbare feste Filter, UTF-8-Ausgabe

Aus dem Lauf über die dwg-Apps (Befunde aus dwg-cli, Branch `feat/fabscan-befunde`). Stand 24.11.2026.

**1 · fabscan.json je App** (`fabscan/config.py`, `cli._app_config`)
- Neben `<root>/fabscan.json` (oder `--config`, unverändert) liest fabscan je gefundener App `<App-Ordner>/fabscan.json`.
  Pfade darin relativ zum App-Ordner. Ist die App selbst der Scan-Ordner, ist es dieselbe Datei und wird einmal gelesen.
- App-Werte gelten nur für diese App und gehen vor: `connectors` überschreiben die Wurzel, Modelle aus der App-Datei
  stehen für diese App vorn in der Liste (Zuordnung per Name und per Abdeckung nimmt den ersten Treffer),
  `visibleFilters` der App vor denen der Wurzel. Gleiche Modellordner zählen einmal (`Model.folder`, `_unique_models`).
- Kaputte Datei: Exit-Code 2 mit Dateiname. Nicht lesbare Einträge (`models`, `visibleFilters`) sind Hinweise auf stderr.

**2 · Modellordner direkt** (`tmdl.find_models`)
- Zeigt ein Pfad aus `models` oder `--models` direkt auf `X.SemanticModel`, liest fabscan dieses Modell. Elternordner
  wie bisher. dwg kann also künftig den Modellordner selbst eintragen, der Elternordner bleibt gültig.

**3 · Sichtbare feste Filter** (`visibleFilters`, `dax.filter_conditions`, `config.visible_match`)
- Feld `visibleFilters` in fabscan.json: Liste, je Eintrag `{"column": "'Tabelle'[Spalte]", "values": [...]}` (Form
  wie `pages[].filters` in der dwg-Spec), optional `file` (Dateimuster relativ zur App, Text oder Liste) und `table`
  statt Tabelle in `column`; ohne `values` gilt jeder feste Wert der Spalte. Oder ein DAX-Ausdruck als Text
  (`"'Kalender'[Ist] = TRUE"`, `"'T'[S] IN {1, 2}"`, `"TREATAS({2026}, 'T'[Jahr])"`).
- Jede QRY-HARDCODED-Fundstelle wird in (Tabelle, Spalte, Operator, Wertemenge) zerlegt: `TREATAS({…}, 'T'[S])` mit
  genau einer Spalte, `'T'[S] = Wert`, `IN {…}`, `KEEPFILTERS(…)`, mehrere Bedingungen mit `&&`/`AND`. Vergleich klein,
  ohne Leerzeichen und Anführungszeichen, `TRUE()` = `true`, `2026` = `"2026"` = `2026.0`. Die Wertemenge muss gleich
  sein (Monat 1 bis 3 passt nicht zu gemeldet 1 bis 8). Jede Bedingung braucht einen Eintrag. `||`/`OR`, Tupel,
  Spalte gegen Spalte und Ausdrücke wie `SUM(…) > 3` sind nicht lesbar und bleiben ⚠.
- Treffer: Befund `QRY-HARDCODED` mit Stufe ℹ und Titel „Fester Filter, für Nutzer sichtbar“
  (`checks.VISIBLE_TITLE`, Klartext in `report._plain`). Zählt nicht für Ampel, Gesamtbild und `--fail-on`, hat eine
  eigene Befund-ID (anderer Titel). Nicht gelistete feste Filter bleiben ⚠ wie bisher.
- Prüfung an den echten Fundstellen: alle TREATAS in den `.dax`-Dateien der dwg-Apps haben die Form
  `TREATAS({Werte}, 'Tabelle'[Spalte])` mit Zahlen, Texten oder `TRUE()`; die Form `column`/`values` der dwg-Spec passt
  direkt. `TREATAS({TRUE()}, …)` meldet fabscan ohnehin nicht als fest (nur Zahlen und Texte in der Liste).

**4 · UTF-8-Ausgabe** (`cli.utf8_output`)
- `main()` stellt stdout und stderr per `reconfigure(encoding="utf-8", errors="replace")` um, wenn sie nicht schon
  UTF-8 sind. Vorher brach fabscan unter Git Bash/Windows (cp1252, Ausgabe in eine Pipe) an ✓/⚠ mit
  `UnicodeEncodeError` ab; geprüft mit dem Stand 0.6.1 gegen die Testdaten.

**Gegenprobe** an einer Kopie von `Fabric-Apps-Demo\apps` mit den Modellen daneben (Scratchpad, die echten Apps
unverändert), fabscan.json je App von Hand wie dwg sie schreiben würde (Modell direkt, Konnektor, sichtbare Filter):

| App | 0.6.1 (mit und ohne App-Dateien gleich) | 0.6.2 mit App-Dateien |
| --- | --- | --- |
| budapest-demo | LIN-NO-MODEL ⚠, QRY-HARDCODED ⚠ 6×, SEC-CDN ⚠ | Modell gebunden (Abdeckung), QRY-HARDCODED ℹ 6×, SEC-NO-RLS ℹ, SEC-CDN ⚠ |
| dwg-guv | LIN-NO-MODEL ⚠, QRY-HARDCODED ⚠ 4×, SEC-CDN ⚠ | Modell gebunden, QRY-HARDCODED ℹ 4×, SEC-NO-RLS ℹ, SEC-CDN ⚠ |
| dwg-spike | LIN-NO-MODEL ⚠ 2×, QRY-HARDCODED ⚠ 14×, SEC-CDN ⚠ | guv gebunden, auslastung weiter LIN-NO-MODEL (Modell nicht lokal); QRY-HARDCODED ℹ 4× (Jahr in dwg-spike.dax), ⚠ 10× (Szenario-CALCULATE in auslastung.dax, nicht gemeldet), SEC-NO-RLS ℹ, SEC-CDN ⚠ |
| showcase | LIN-NO-MODEL ⚠, SEC-CDN ⚠ | Modell gebunden (Elternordner), SEC-NO-RLS ℹ, SEC-CDN ⚠ |

SEC-CDN bleibt, weil die Apps in Fabric-Apps-Demo noch vor der Schriften-Änderung in dwg erzeugt sind.

Tests: 104 (neu `tests/test_config.py`, 18 Tests, darunter ein Lauf als Unterprozess ohne `PYTHONIOENCODING`).

## 0.6.1 · Fehlalarme aus dem Lauf über die dwg-Apps

Lauf über die vier von dwg erzeugten Apps in `Desktop\PnL Demo\Fabric-Apps-Demo\apps` (19.11.2026):
- `find_apps` und `tmdl.find_models` überspringen versteckte Ordner. Vorher kamen Apps aus
  `.claude/worktrees/<kopie>/` doppelt in den Bericht.
- `DEV-NAME` wertet Zeichenketten nicht mehr, die als Beschriftung stehen: Werte von `id`, `title`, `label`,
  `name`, `kpi` (ChartKitchen-Titel) u. a., sowie Anzeigenamen von Feldern (`"[actual]": "EBIT AC"`). Ein
  Feldzugriff wie `r["Umsatz"]` bleibt verdächtig (`checks._is_label`).
- Die eigentlichen dwg-Befunde (Google Fonts aus der Rayfin-Vorlage, feste Spec-Filter als TREATAS in den
  `.dax`-Dateien, Modell für fabscan nicht auffindbar) bearbeitet eine eigene Session in dwg-cli.

## 0.6.0 · Roadmap-Punkte 1 bis 3 aus der Recherche

Grundlage: `recherche/04-bewertung.md` (Roadmap Punkt 1 bis 3). Ziel: Vertrauen der Governance-Teams, bevor neue
Themen dazukommen.

**1 · Weniger Fehlalarme**
- `SEC-AUTH` im Tenant-Modus: Service Principal allein ist ℹ. ⚠ nur, wenn das abgefragte Modell RLS-Rollen hat
  (ein SP lässt sich keiner Rolle zuordnen und liest ungefiltert). Eigene Texte in `report.plain` für `origin="log"`.
  Der Repo-Modus bleibt unverändert (App-Identität am Modell-Connector bleibt ✗).
- `SEC-HIDDEN` meldet keine Sortier- und Schlüsselspalten mehr, außer ihr Name klingt vertraulich.
  `Model.helper_columns` kommt aus TMDL (`sortByColumn`, `relationships.tmdl`), model.bim, dem Scanner-Ergebnis
  (falls `sortByColumn`/`relationships` enthalten), getDefinition (`helperColumns` im umgebauten Dataset) und dem
  Leser-Weg (`INFO.VIEW.COLUMNS[SortByColumn]`, `INFO.VIEW.RELATIONSHIPS`). Ob die Scanner-API Sortierspalten und
  Beziehungen liefert, ist ungeprüft; ohne sie bleiben es Hinweise.
- `is_service_principal`: nur App-ID (GUID, auch mit @Tenant), `app@…` oder „serviceprincipal“. Andere Kennungen ohne
  „@“ zählen nicht mehr.

**2 · Ausnahmen und stabile Befund-ID** (`fabscan/ausnahmen.py`)
- `finding_id`: SHA-1 über Herkunft, Client, Pfad, Modell, Regel und Titel ohne Ziffern, 12 Zeichen. Gleich über
  Läufe, solange sich diese Teile nicht ändern.
- `fabscan-ausnahmen.json` (Standard im Repo bzw. aktuellen Ordner, `--ausnahmen`, Notebook `AUSNAHMEN`): Treffer
  per `id` oder `regel` + `client`/`modell`/`workspace` (fnmatch, ohne Groß/Klein). Pflicht: `begruendung`. `bis`
  abgelaufen: Befund zählt wieder, Status `abgelaufen`, Vermerk im Bericht. Akzeptierte Befunde liegen in
  `AppResult.accepted`, zählen nicht für Ampel, Gesamtbild und Exit-Code.
- Datenvertrag 2: neue Spalten `finding_id, status, exception_reason, exception_owner, exception_until`, akzeptierte
  Befunde stehen mit drin. Notebook schreibt mit `mergeSchema`. Bericht: Abschnitt „Bewusst akzeptiert“, ID je
  Befund im Entwicklerteil, ungenutzte Ausnahmen werden genannt.

**3 · Abdeckung** (`tenant.coverage`, `report.coverage_lines`)
- Workspaces geprüft und davon mit Monitoring (`Fetcher.monitored_ws`; bei `--monitoring` von Hand unbekannt),
  Modelle (im Scan, nur Namen, nicht lesbar, abgefragt), Ausführungen, verschiedene Abfragen, Clients, Zeitraum.
  „Nicht geprüft“: MDX, abgeschnittene Abfragen (`Client.dropped`, mehr als 400 verschiedene je Client),
  Berichtsabfragen. Steht im HTML-Bericht und in der Zusammenfassung vor dem Gesamtbild, in `befunde.json` als
  `coverage`.
- Nur im Tenant-Modus. Für den Repo-Modus gibt es keine Abdeckung.

Tests: 84 (neu `tests/test_governance.py`).

**Nächste Roadmap-Punkte** (siehe Bewertung): 4 Log-Fingerabdrücke je Client messen und Clients mit Vertrauensstufe
einordnen, 5 KQL um `User`, `Identity`, `Status` und Ergebniszeilen erweitern, 6 RLS-Wirksamkeit für beobachtete
Modelle (Scanner mit `getArtifactUsers=true`), 7 Bericht mit Ampel je Thema, Maßnahmenliste und Trend.

## 0.5.0 · Was sich geändert hat

**Monitoring-Suche (`fetch.find_monitoring`)**
- Neues Workspace Monitoring legt ein Item vom Typ **`Monitoring`** an (in der Fabric-REST-Doku als ItemType gelistet,
  im Tenant bestätigt: `items?type=Monitoring` antwortet 200, ein erfundener Typ 400 `InvalidItemType`).
- Suche je Workspace über `GET /v1/workspaces/{id}/monitoringItems` (liefert `properties.dataCollectionState`),
  Rückweg `GET /v1/workspaces/{id}/items?type=Monitoring`. Ist die Datensammlung nicht `Enabled`, steht das als
  Hinweis im Bericht.
- Die KQL-Datenbank heißt laut Doku `<Workspace>_<Item>_Database`, Sonderzeichen werden zu `_`, Leerzeichen
  bleiben. Verglichen wird über einen Schlüssel aus Buchstaben und Ziffern (`_kql_key`), damit Leerzeichen und
  Unterstriche egal sind. Erst im eigenen Workspace, dann (Modus „Linked“: Daten gehen an das Eventhouse eines
  anderen Monitoring-Items, je Quell-Workspace eine eigene Datenbank) in allen übrigen Workspaces mit Zugriff.
- Ohne Monitoring-Item greift das alte Muster (KQL-Datenbank mit „monitoring“ im Namen).
- `db_ids` merkt sich die Item-ID der Datenbank. Kusto nimmt die Item-ID als Datenbanknamen an (gegen ein echtes
  Eventhouse geprüft), `logs()` versucht sie, wenn der Anzeigename scheitert.

**Log-Abfrage (`querylog.kql`, `fetch.logs`)**
- Pflicht sind nur `Timestamp`, `OperationName`, `EventText`, `ItemId` (`REQUIRED_COLUMNS`). Alle anderen Spalten
  holt `column_ifexists`. Die KQL lief gegen eine echte Kusto-Engine (per `datatable` als Ersatz-Tabelle), mit
  voller Spaltenliste und mit nur den vier Pflichtspalten.
- Fehlt die Tabelle (Kusto meldet „Failed to resolve table“), sucht `fetch` sie per `.show tables` über
  `/v1/rest/mgmt` (nur lesend) und fragt die gefundene Tabelle ab; der Name kommt als Hinweis in den Bericht.
- Bei 401/403 bricht `logs()` nach den zwei Token-Versuchen ab, statt weitere Datenbanknamen zu probieren.

**Nur Leserecht (`fetch._dataset_from_info`)**
- getDefinition scheitert (403 oder anderer Fehler): `executeQueries` mit `INFO.VIEW.TABLES/COLUMNS/MEASURES`
  (braucht Build-Recht). Gegen echte Modelle geprüft: Namen, Tabellen, Ausgeblendet, Formate kommen, **die
  Spalte `Expression` ist leer, auch als Workspace-Admin**. `INFO.ROLES()` und `INFO.TABLEPERMISSIONS()` lehnt
  executeQueries ab (400 DatasetExecuteQueriesError).
- Solche Modelle tragen `rolesUnknown`. Folgen: `SEC-NO-RLS` entfällt, Modell-Übersicht zeigt RLS „?“,
  `QRY-SHADOW` schreibt „Ausdruck nicht lesbar“ statt eines leeren Ausdrucks und meldet nie „gleicher Ausdruck“.
- Neuer Hinweis, wenn ein Direct-Lake-Modell an der Kapazität scheitert (siehe Tenant-Befund unten).

**Notebook**
- `_NotebookAuth`: `getToken("pbi")` nur für die Power-BI- und Fabric-API, für andere Ressourcen (Kusto)
  `getToken(<resource>)`.
- `_admin_denied` liest zuerst den HTTP-Status (`e.status_code` oder `e.response.status_code`, auch über
  `__cause__`/`__context__`), so wie `sempy.fabric.exceptions.FabricHTTPException(response)` ihn trägt. Nur ohne
  Status zählt der Text („ 401“, „ 403“, unauthorized, forbidden). Das Wort „admin“ reicht nicht mehr (ein 429 auf
  einer Admin-URL fiel vorher fälschlich in den Workspace-Modus). `ImportError` (sempy ohne Admin-Modul) wechselt
  in den Workspace-Modus.

**Ganzer Tenant (Admin-Modus, ab 0.5.1)**
- `_find_monitoring_admin`: `GET /v1/admin/items?type=Monitoring` und `?type=KQLDatabase` (Preview-API, 10
  Aufrufe je Minute, 200 je Stunde, Seiten per continuationToken) statt Aufrufen je Workspace. Datenbank je
  Monitoring-Item über denselben Namensschlüssel, bevorzugt exakter Name, dann im eigenen Workspace.
  `queryServiceUri` kommt aus `GET /workspaces/{ws}/kqlDatabases/{id}` und braucht Zugriff auf den Workspace der
  Datenbank; ohne Zugriff ein Hinweis je Workspace („Mitwirkender im zentralen Monitoring-Workspace“).
  Antwortet die Admin-Liste nicht, läuft die Suche je Workspace wie im Workspace-Modus.
- Workspaces ohne Monitoring zählt der Bericht (mit bis zu 8 Namen). Den Sammelstatus (`dataCollectionState`)
  kennt die Admin-Liste nicht, er wird im Admin-Modus nicht geprüft.
- `scan()` merkt sich die Workspace-Namen aus dem Scan-Ergebnis (`ws_names`), damit der Namensschlüssel ohne
  Mitgliedschaft funktioniert.
- `logs_all`: Datenbanken auf demselben Eventhouse per `querylog.union_source` (`union isfuzzy=true
  database("…").SemanticModelLogs, …`), 25 je Abfrage. `isfuzzy` überspringt fehlende Tabellen und Datenbanken,
  scheitert nur, wenn keine da ist (gegen echtes Kusto geprüft). Scheitert die union, einzeln; eine unlesbare
  Datenbank wird zum Hinweis, nur bei genau einer Datenbank bricht der Lauf ab wie bisher.
- Notebook: im Admin-Modus mit leerem `MONITORING` dieselbe Suche, Abfragen ebenso gebündelt je Eventhouse.

**Sonstiges**: `fabric-app-scanner/.gitignore` schließt `fabscan-tenant/` aus. Tests: 62 statt 46
(neu `tests/test_monitoring.py`, Leser-Weg in `test_fetch.py`, Notebook-Helfer in `test_notebook.py`).

## 0.5.0 · Was der echte Tenant gezeigt hat

- **Kein Monitoring-Item im ganzen Tenant** (57 Workspaces durchsucht, zuletzt am 19.11.2026). Die Suche ist daher
  nur gegen Attrappen und die dokumentierte API getestet, nicht gegen ein echtes Monitoring-Item.
- **„AfterCon DatenWG“ hängt an keiner Kapazität mehr** (`capacityId: null`). Die Trial-Kapazität wurde am
  12.11.2026 neu angelegt (`Trial-20261112…`, FTL64), der Workspace ist nicht wieder zugeordnet. Folgen: Lakehouses,
  App, Notebooks sind über die API nicht mehr sichtbar (9 statt 40 Items), alle 4 Modelle sind Direct Lake und
  scheitern bei getDefinition („capacity does not support Direct Lake mode“) und bei executeQueries. Workspace
  Monitoring geht ohne Kapazität nicht. Erst den Workspace wieder an eine Fabric-Kapazität hängen, dann Monitoring
  einschalten, Datensammlung an, App „Rhein Köln“ benutzen, bis zu eine Stunde warten.
- Ein Token mit Power-BI-Audience (`analysis.windows.net/powerbi/api`, über `az`) nimmt `api.fabric.microsoft.com`
  an (200 auf workspaces, items, semanticModels). Das stützt `getToken("pbi")` im Notebook; im Notebook selbst ist
  es noch nicht gelaufen.

## 0.5.0 · Offen

1. **Echtes Monitoring-Item prüfen**, sobald eins existiert: Typname in `monitoringItems`, Name der KQL-Datenbank
   (Trenner zwischen Workspace und Item), Tabellenname `SemanticModelLogs` und Spalten. Befehl:
   `python -m fabscan fetch --ohne-admin -w "<Workspace>" --days 1 -o fabscan-tenant`. Spalten prüfen mit
   `SemanticModelLogs | getschema` in der Monitoring-Datenbank.
2. **Notebook in Fabric ausführen.** Braucht ein neues Notebook-Item (Import von `downloads/fabscan_tenant.ipynb`)
   und ein Lakehouse; nicht gemacht, weil die Regel nur Lesezugriffe erlaubt. Zu prüfen: `getToken("pbi")` gegen
   die Fabric-API, Gestalt der sempy-Ausnahme bei 401/403, Kusto-Spark-Connector mit `column_ifexists`-KQL.
3. **Admin-Modus ist nur mit Attrappen getestet.** Das Konto hier ist kein Fabric-Admin. Beim ersten Tenant-Lauf
   prüfen: Feldnamen der Admin-Item-Liste (`itemEntities`, `name`, `workspaceId`), ob Monitoring-Datenbanken darin
   auftauchen, und die Laufzeit der Scanner-API bei vielen Workspaces.
4. **Ergebnisgröße:** Kusto kürzt Ergebnisse über 500.000 Zeilen bzw. 64 MB. Die Abfrage fasst gleiche Abfragen
   zusammen, bei sehr vielen verschiedenen Abfragen im Zeitraum kann das trotzdem greifen; dann `--days` kürzen.
5. Drosselung bei vielen Modellen (siehe 0.4.0, Punkt 3) gilt jetzt auch für die drei executeQueries je
   Leser-Modell.

---

# Übergabe fabscan 0.4.0 · fetch und Notebook ohne Admin-Rechte

Stand 01.11.2026.

## Anlass

Der erste echte Lauf von `fabscan fetch` gegen einen Tenant brach sofort ab:
`GET https://api.powerbi.com/v1.0/myorg/admin/groups → 401`. Das Konto ist Workspace-Admin, aber kein
Fabric-Administrator (im Token nur die Standardrolle in `wids`). Das ist der Normalfall bei Beratern und
Fachbereichen. Ohne Fallback war `fetch` für sie unbenutzbar.

## Was sich geändert hat

**CLI (`fetch.py`, `cli.py`)**
- `Fetcher(admin=None|True|False)`: `None` versucht die Admin-API und wechselt bei 401/403 in den Workspace-Modus,
  `True` nur Admin (alter Abbruch), `False` gleich Workspace-Modus (`--ohne-admin` / `--no-admin`).
- Neue Ausnahme `AdminDenied(FetchError)` für 401/403 auf `/admin/`.
- Workspace-Modus:
  - `GET /v1/workspaces` mit `continuationToken`, nur `type == "Workspace"` (persönlicher Arbeitsbereich raus).
  - je Workspace `GET /v1/workspaces/{id}/semanticModels`, je Modell
    `POST .../semanticModels/{id}/getDefinition?format=TMDL`.
  - 202 → Polling über `GET /v1/operations/{id}` bis `Succeeded`, dann `GET /v1/operations/{id}/result`.
  - TMDL-Teile werden in ein Temp-Verzeichnis geschrieben, mit `tmdl.load_model` gelesen und in das Format der
    Scanner-API umgebaut (`_dataset_from_parts`). Alles danach (scanapi, tenant, report) bleibt unverändert.
  - Modelle ohne Zugriff (getDefinition 403) landen mit `schemaRetrievalError` in der Übersicht, kein Abbruch.
- Bericht und `befunde.json`: Scope `Workspaces` statt `Tenant`, Titel „Prüfbericht Fabric Apps (Workspaces mit
  eigenem Zugriff)“, Hinweis in der Ausgabe.

**Notebook (`notebook.py`)**
- Neuer Parameter `ADMIN_API = None`. Schlägt `sempy.fabric.admin` mit 401/403/„admin“ fehl, nutzt das Notebook
  den Fetcher aus dem eingebetteten Paket mit `notebookutils.credentials.getToken("pbi")`.
- Ist `MONITORING` leer, sucht es die Monitoring-Eventhouses in den geprüften Workspaces selbst.
- `SCOPE` und `REPORT_TITLE` folgen dem Modus, auch in `fabscan_findings`.
- Test-Haken: `FABSCAN_HTTP` im Notebook-Namensraum ersetzt die HTTP-Funktion (nur für Tests).

**Tests**: 46 grün. Neu: Fallback, 202-Polling, erzwungener Modus, Modell ohne Zugriff, unbekannter Workspace,
202 mit Body `null`, gleiche Befunde Admin vs. Workspace-Modus, Notebook ohne Admin. Der alte rote Notebook-Test
(`__file__.startswith("/tmp/fabscan_pkg")` unter Windows) ist plattformfest gemacht.

## Was der echte Tenant gezeigt hat

- `getDefinition` antwortet **202 mit Body `null`** (nicht leer). Die Operations-ID steht nur im Header
  `x-ms-operation-id` bzw. `Location`. `http()` behandelt das jetzt; vorher `AttributeError`.
- Lauf mit 2 Workspaces: 10 Modelle, 293 Measures, alle per getDefinition lesbar (Rolle Admin im Workspace).
- In beiden Workspaces war das Workspace Monitoring aus, daher keine Abfrage-Logs.

## Offen, bitte prüfen

1. **Neues Workspace Monitoring („Monitoring Item“).** Microsoft hat Monitoring umgebaut: Statt eines Eventhouse
   entsteht ein Monitoring Item mit Eventhouse, KQL-Datenbank (Name `<Workspace> <Item>_Database`), Eventstream und
   Activator. Es gibt **keine öffentliche REST-API** zum Einschalten, nur Workspace-Einstellungen → Monitoring.
   - `find_monitoring` sucht KQL-Datenbanken mit „monitoring“ im Namen. Heißt das Item anders, greift das nicht.
     Robuster: über `GET /v1/workspaces/{id}/items` nach dem Typ des Monitoring Items suchen (Typname im echten
     Tenant prüfen) und dessen KQL-Datenbank nehmen.
   - Prüfen, ob die Tabelle im neuen Modell weiter `SemanticModelLogs` heißt und dieselben Spalten hat
     (`querylog.kql`).
   - Monitoring sammelt erst ab dem Einschalten. Nach dem Einschalten eine App öffnen, bis zu eine Stunde warten.
2. **Notebook in echtem Fabric testen.** Bisher nur mit Attrappen. Unklar:
   - ob `notebookutils.credentials.getToken("pbi")` für `api.fabric.microsoft.com` akzeptiert wird (in der Praxis
     ja, nicht dokumentiert); sonst `getToken("https://api.fabric.microsoft.com")`.
   - wie die Ausnahme von `sempy.fabric.admin` bei fehlenden Rechten genau aussieht (`_admin_denied` prüft Text auf
     401/403/unauthorized/forbidden/admin).
3. **Drosselung**: getDefinition je Modell ist ein POST plus ggf. Polling. Bei hunderten Modellen an die Grenzen der
   Fabric-API denken (429 mit Retry-After wird in `http()` schon wiederholt).
4. **Rollen**: getDefinition braucht mindestens Mitwirkender. Nur-Leser-Workspaces liefern 403 je Modell. Eine
   Alternative für Leser wäre `executeQueries` mit `INFO.VIEW.MEASURES()` und `INFO.VIEW.TABLES()`
   (braucht Build-Recht), dann ohne Ausdrücke von Spalten.

## Prüfen lokal

```bash
cd fabric-app-scanner
python -m unittest discover -s tests          # 46 Tests
python -m fabscan fetch --ohne-admin -w "<Workspace>" --days 14 -o fabscan-tenant
python -m fabscan notebook -o ../downloads/fabscan_tenant.ipynb
python -m fabscan skill --ziel ../.claude/skills/fabscan && python -m fabscan skill --zip ../downloads/fabscan-skill.zip
```
