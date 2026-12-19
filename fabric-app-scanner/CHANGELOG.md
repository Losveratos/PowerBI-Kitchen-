# Änderungen an fabscan

## 0.8.2 · 12.12.2026

Vertrauen und Datenschutz: Arbeitspaket 1 aus dem Review vom 12.12.2026 (kritische Punkte K1 bis K5, dazu W1, W2,
W4, W5, W7 und W12). Darunter die Punkte aus dem UX-Review vom 03.12.2026 (Paket 1), die bisher unveröffentlicht
waren und mit 0.8.2 freigegeben werden.

### Achtung: geändertes Verhalten (0.8.2)

- **Rohdaten nur auf Wunsch.** `fabscan fetch` schreibt `rohdaten/scan.json` und `rohdaten/abfragen.json` nur noch
  mit `--rohdaten`, das Notebook `scan-<datum>.json` und `abfragen-<datum>.json` nur mit `ROHDATEN = True`. Dann
  sind Nutzerkennungen pseudonymisiert und Geheimnisse maskiert. Bisher standen dort jede Nutzerkennung und jeder
  Abfragetext im Klartext.
- **Maskierte Ausgaben.** Bericht, Zusammenfassung, `befunde.json`, `befunde.csv` und die Delta-Tabelle enthalten
  keine Passwörter, Schlüssel, Query-Strings und `user:pass@` mehr (ersetzt durch `***`, auch mit `--klarnamen`) und
  ohne `--klarnamen` keine E-Mail-Adressen und Nutzernamen in Pfaden (Pseudonym).
- **Neue Pseudonyme.** „Kennung-<12 Zeichen>“ per HMAC-SHA256 mit Salz je Installation statt „Kennung-<8 Zeichen>“
  per SHA-256 mit dem öffentlichen Standard-Salz. Pseudonyme aus früheren Läufen passen nicht zu den neuen.
- **Befund-IDs:** Befunde, deren Titel ein Pseudonym oder ein Geheimnis enthält (etwa `LIN-SRC-LOCAL` mit Nutzerpfad,
  `LIN-SRC-EXTERNAL` mit Zugangsdaten in der Adresse), bekommen einmalig eine neue ID; eine Ausnahme per `id` auf
  einen solchen Befund erscheint als „ohne Treffer“ und muss neu angelegt werden. Ausnahmen per `regel` gelten weiter.
- **Datenvertrag 5:** keine neue Spalte, maskierte Werte, in `befunde.json` der Block `datenschutz`.
- **Exit-Code 3** für Abbrüche (Eingabe nicht lesbar, interner Fehler) statt 1 mit Traceback. Fehlt eine Datei aus
  `--scan-result` oder `--query-log`, ist das ein Aufruffehler (2).
- **RLS nur mit Filter.** Eine Rolle ohne `tablePermission` mit Filterausdruck zählt nicht mehr als Zeilensicherheit:
  `SEC-NO-RLS` ℹ erscheint dann, und ein Service Principal auf einem solchen Modell ist im Tenant ℹ statt ⚠.
- **Ampel grau bei einem fehlenden Modell.** Fehlt für einen von mehreren Semantikmodell-Konnektoren das Modell, sind
  „Eine Zahl“, „Zeilensicherheit“ und „Datenweg“ nicht prüfbar (?) statt grün.
- **`KEEPFILTERS` ist kein `QRY-OVERRIDE` mehr**, es schränkt Filter nur zusätzlich ein.

### Behoben (0.8.2)

- Tenant: Eine Abfrage mit Kommentar am Anfang (`//`, `--`, `/* */`) wurde nicht geprüft, weil fabscan sie vor dem
  Parsen auf eine Zeile zusammenzog. Jetzt wird der Originaltext geparst; zusammengefasst wird weiter nach Text ohne
  Leerraum (K1).
- Absturz „dictionary changed size during iteration“ beim Nachladen der Herkunft (K2).
- Falsches ✗ `LIN-MISSING-FIELD` und verlorene Modellzuordnung durch `${…}`-Platzhalter in Template-Literalen: solche
  Verweise prüft fabscan nicht gegen das Modell und zählt sie nicht für die Abdeckung (K5).
- Absturz an der YAML-Kurzschreibweise in `rayfin.yml` (`config: {…}`, `auth: {type: …}`); Listen in Klammern
  (`allowedRedirectUris: [ … ]`) werden gelesen, `SEC-REDIRECT` greift wieder (W1).
- Pfade mit Leerzeichen im Nutzernamen, UNC-Heimatordner, Mac-Pfade, OneDrive-`cid` und E-Mail-Adressen in
  Abfragetexten standen im Klartext; der Berichtskopf zeigte ohne Git-Remote den absoluten Pfad (W2).
- Auskommentierter M-Code galt als Quelle (`LIN-SRC-LOCAL`, `LIN-SRC-PERSONAL`) (W4).
- Mehrzeiliges `DEFINE MEASURE` mit `VAR … RETURN` verlor seinen Ausdruck; ein lokal definiertes Measure, in
  `EVALUATE` qualifiziert verwendet, gab `LIN-MISSING-FIELD` (W5).
- README und SKILL.md nennen alle Regeln, Version und `schema_version` stimmen überall; ein Test prüft das (W12).

### Achtung: geändertes Verhalten (UX-Paket 1)

- **Exit-Code 2 bei fehlenden Pfaden.** `fabscan --config DATEI` und `fabscan --models ORDNER` brechen jetzt mit
  einer Zeile auf stderr und Exit-Code 2 ab, wenn die Datei oder der Ordner fehlt. Bisher lief der Scan still ohne
  sie weiter, mit Exit-Code 0, und Themen erschienen als „nicht prüfbar“, ohne dass ein Hinweis den Grund nannte.
  Wer solche Aufrufe in CI hat, sieht den Lauf jetzt rot. Das gilt auch für `fabscan fetch --config`.
- **Unbekannte Regel-IDs unter `severity` wirken nicht mehr** und stehen nicht mehr unter `settings` in
  `befunde.json` und im Kopf des Berichts. Bisher wurden sie still übernommen, ohne je zu greifen.
- **Kopf des Berichts und erste Zeile von `zusammenfassung.md`.** Die Kacheln „kritisch“ und „zu prüfen“ zählten
  Befunde nach Schwere, die Ampel zählt Themen; so stand „0 kritisch“ über einem roten Kreuz. Kacheln und Zählsatz
  zählen jetzt wie die Ampel: je App die schlechteste Themenfarbe. Wer die Zeile „N Apps geprüft · N kritisch · …“
  aus `zusammenfassung.md` ausgewertet hat, nimmt stattdessen `themes` aus `befunde.json`.

### Neu (UX-Paket 1)

- Unter dem Titel ein Zählsatz je Themenfarbe, etwa „2 von 7 Apps haben mindestens ein rotes Thema (✗), 4 weitere
  haben ein gelbes (⚠), 1 weitere ist in mindestens einem Thema nicht prüfbar (?), 0 sind in allen Themen
  unauffällig (✓)“, dazu die Zahl akzeptierter und abgelaufener Ausnahmen. Keine Gesamtnote, kein Freigabe-Urteil.
- Abgelaufene Ausnahmen und Ausnahmen ohne Treffer: eine Zeile auf stderr nach dem Lauf (auch mit `-q`) und ein
  Abschnitt „Ausnahmen“ in `zusammenfassung.md`, jeweils mit IDs bzw. Regeln. `befunde.json` führt die abgelaufenen
  zusätzlich unter `ausnahmen.abgelaufene`.
- Hinweise mit Vorschlag für unbekannte Schlüssel in der Ausnahmen-Datei (etwa `exceptions` statt `ausnahmen`,
  `reason` statt `begruendung`) und in `fabscan.json` (etwa `modells`), für unbekannte Regel-IDs unter `severity`
  (geprüft gegen die Regelliste `texts.RULE_IDS`) und für Pfade unter `models`, die es nicht gibt.

### Behoben (UX-Paket 1)

- Code-Links im Bericht führten bei Läufen unter Windows auf 404, weil Rückstriche als `%5C` in der Adresse standen.
  Pfade werden vor dem Verlinken und in der Anzeige auf Schrägstriche gebracht.
