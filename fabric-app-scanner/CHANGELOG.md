# Änderungen an fabscan

## 0.8.3 (02.01.2027)

### Achtung: geändertes Verhalten

- **`fabscan fetch` speichert keine Rohdaten mehr.** Den Ordner `rohdaten/` mit `scan.json` (Modelle samt DAX und
  M-Code) und `abfragen.json` (Abfragen im Wortlaut) legt `fetch` nur noch mit `--rohdaten` an. Bisher entstand er bei
  jedem Lauf. Wer die Dateien weiterverarbeitet, ergänzt den Schalter; Inhalt und Namen sind gleich geblieben,
  ausführende Nutzer als Pseudonym, Klartext nur mit `--klarnamen`. Bericht und Befunde sind mit und ohne Schalter gleich.
- **Dasselbe im Notebook:** `scan-<datum>.json` und `abfragen-<datum>.json` unter `OUTPUT_DIR` entstehen nur noch mit
  `ROHDATEN = True` (Vorgabe `False`). Ein geplantes Notebook muss dafür neu importiert werden; ältere Fassungen
  speichern weiter.
- **Alte Rohdaten bleiben liegen.** Findet ein Lauf ohne Schalter noch Dateien aus einem früheren Lauf, löscht er sie
  nicht, sondern gibt einen Hinweis mit dem Pfad aus.

## 0.8.2 (31.12.2026)

Enthält alles, was seit 0.8.1 auf `main` gesammelt war, und die offenen Korrekturen aus dem Review vom 12.12.2026.

### Aus dem Review vom 12.12.2026

#### Achtung: geändertes Verhalten

- **Mehr Befunde im Tenant.** Abfragen, die mit `//` oder `--` beginnen (viele Werkzeuge schreiben so einen Kopf),
  wurden bisher nicht geprüft und galten als unauffällig. Belege aus dem Log zeigen jetzt die Originalzeile statt der
  zusammengezogenen Abfrage.
- **Weniger Fehlalarme.** `KEEPFILTERS` ist keine Filteraufhebung mehr (`QRY-OVERRIDE`): es verschärft den Filter. In
  der Abfrage definierte Measures gelten in `EVALUATE` nicht mehr als fehlend. `${…}`-Platzhalter ergeben kein
  `LIN-MISSING-FIELD` mehr, zählen nicht in die Abdeckung und verhindern die Zuordnung zum Modell nicht;
  `QRY-RUNTIME` meldet die Stelle weiter. Steht der Platzhalter an der Stelle eines Measures, entfällt auch `CALC-RAW`.
- **Rollen ohne Filterausdruck zählen nicht als Zeilensicherheit.** `SEC-NO-RLS` erscheint jetzt auch für Modelle, die
  nur solche Rollen haben, mit eigenem Titel. Ein Service Principal auf einem solchen Modell ist ℹ statt ⚠, und die
  Spalte RLS in der Modell-Übersicht zählt nur Rollen mit Filter.
- **Befund-IDs einmalig neu** bei Befunden mit einer Person im Titel (`LIN-SRC-LOCAL`, `LIN-SRC-PERSONAL`) oder einem
  Geheimnis im Titel. ID und Stand hängen nicht mehr vom Salz ab und sind mit und ohne `--klarnamen` gleich. Der Stand
  ändert sich auch dort, wo ein Beleg jetzt stärker maskiert wird. Zwei Personen mit demselben Pfad teilen sich die
  ID; ihre Zahl gehört zum Stand, eine Ausnahme für die eine Person deckt die zweite nicht ab.
- **Keine absoluten Pfade mehr** im Berichtskopf (nur noch der Ordnername, wenn das Repo keine Git-Adresse hat) und in
  `befunde.json` unter `ausnahmen.datei` und `trend.previous.path` (relativ, sonst nur der Dateiname).

#### Behoben

- Absturz `dictionary changed size during iteration`, wenn beim Nachladen der Herkunft ein weiterer Workspace mit
  Dataflows dazukam.
- Auskommentierter M-Code galt als Quelle, in Partitionen, Expressions und Dataflows. `//` in einer Adresse ist weiter
  kein Kommentar.
- `DEFINE MEASURE` mit `VAR … RETURN` über mehrere Zeilen wurde nach der ersten Zeile abgeschnitten, auch bei
  verschachtelten Ausdrücken. Mehrere Definitionen in einer Zeile werden erkannt.
- RLS-Filter, die in den Zeilen unter `tablePermission` stehen, werden gelesen.
- Personen standen im Klartext in den Ausgaben: Mailadressen in Abfragetexten, Nutzernamen in Freigaben wie
  `\\fs01\home$\<name>\`, persönliches OneDrive über WebDAV, `cid=` bei `onedrive.live.com`. Titel, Erklärungen und Belege
  aller Regeln laufen jetzt durch dieselbe Ersetzung. Umgekehrt bleiben `react@18.2.0`, `/users/me` und
  `/home/dashboard` stehen.
- Geheimnisse standen im Klartext in den Ausgaben: ODBC-Kennwörter in geschweiften Klammern (`Pwd={…;…}`) und in
  doppelten Anführungszeichen, `Authorization: Basic …`, kurze Schlüssel, Namen mit Vorsilbe (`dbPassword`,
  `VITE_API_KEY`), Schlüssel in Adressen von CDN-Diensten, Zugangsdaten im Servernamen von `SEC-EXTERNAL`.
- Die Schwärzung brauchte bei Zeilen von 1 MB mehrere Sekunden, jetzt deutlich unter einer.

### Aus dem Review vom 21.12.2026 (Pakete 1 bis 3)

#### Achtung: geändertes Verhalten

- **Ausnahmen per ID tragen den Stand der Fundstellen.** Die ID für die Ausnahmen-Datei heißt jetzt
  `<id>-<stand>` (im Bericht und als `exception_id` in `befunde.json`). Ändert sich eine Fundstelle oder kommt eine
  dazu, gilt die Ausnahme nicht mehr, und fabscan nennt die neue ID. Bestehende Einträge ohne Stand gelten für
  Befunde mit Fundstellen nicht mehr; der erste Lauf nennt je Eintrag die neue ID. Ausnahmen per `regel` sind
  nicht betroffen.
- **Befund-IDs ändern sich einmalig**, wenn der Scan aus einem Unterordner des Repos oder unter Windows lief: Pfade
  zählen jetzt ab der Wurzel des Repos und immer mit Schrägstrichen, damit dieselbe App überall dieselbe ID hat.
  Zahlen in Hostnamen und IP-Adressen gehören jetzt zur ID (bisher fielen zwei Server zu einem Befund zusammen).
- **Ungültiges `bis` macht eine Ausnahme ungültig** (bisher galt sie dann unbefristet). `ausnahmen` muss eine Liste
  sein.
- **Exit-Codes.** 2 auch für kaputte Eingabedateien und wenn mit `--fail-on fail|warn` gar nichts geprüft wurde
  (bisher 0). 3 für interne Fehler, mit einer Zeile statt Fehlerspur (`FABSCAN_DEBUG=1` zeigt sie).
- **Pseudonyme sind neu.** „Kennung-<12 Zeichen>“ per HMAC mit einem zufälligen Salz je Installation
  (`~/.config/fabscan/pseudonym-salz`, oder `FABSCAN_PSEUDONYM_SALZ`). Kennungen aus früheren Läufen passen nicht
  mehr zu neuen. Das feste, öffentliche Salz ließ sich mit einer Namensliste zurückrechnen.
- **`rohdaten/abfragen.json` und `abfragen-<datum>.json` im Notebook** enthalten Nutzerkennungen nur noch als
  Pseudonym, Klartext allein mit `--klarnamen` bzw. `KLARNAMEN = True`.
- **`befunde.csv`** ist UTF-8 mit BOM (Excel liest Umlaute richtig); Zellen, die mit `=`, `+`, `-` oder `@`
  beginnen, bekommen ein `'` vorangestellt.
- **Tenant-Ampel.** „Zuordnung“ ist bei Clients aus dem Log nicht mehr fest gelb, sondern wie „Abfluss“ nicht
  prüfbar. Beides steht einmal unter „Abdeckung“ und zählt nicht in Kacheln und Zählsatz, sodass ein sonst
  unauffälliger Client als unauffällig zählt.
- **Mehr Befunde bei gleichem Code.** DAX in gewöhnlichen Zeichenketten wird geprüft (bisher nur Template-Strings),
  `CALC-TS` färbt bei echten Rechnungen gelb (bisher meist nur Hinweis), Dateien in Latin-1 oder UTF-16 und die
  Endungen `.cjs`, `.mts`, `.cts`, `.vue`, `.svelte` werden gelesen, Ordner wie `rayfinClient/` nicht mehr
  übersprungen. Apps, die bisher grün waren, können gelb werden.

#### Neu

- Regel `LIN-UNREADABLE` (⚠, Thema Datenweg): `rayfin.yml`, Modell-Datei oder Quelldatei nicht lesbar. Die
  betroffenen Themen sind „nicht prüfbar“ statt grün.
- Schalter `--fail-on-unchecked`: Exit-Code 1, wenn ein Thema nicht prüfbar war.
- Hinweise des Abrufs (Teilscan, fehlendes Monitoring, Workspaces ohne Zugriff) stehen unter „Abdeckung“ im
  Bericht, in `zusammenfassung.md` und in `befunde.json` (`coverage.notes`), auch im Notebook.
- Ohne Clients oder Apps steht „Nichts geprüft“ statt „✓ Keine Befunde“. Modelle ohne Tabellen im Scan zählen als
  nicht prüfbar und stehen in der Abdeckung.
- `rayfin.yml` in Flow-Schreibweise (`{…}`, `[…]`), mit Schlüsseln in Anführungszeichen und `auth: delegated` wird
  gelesen; Anker und Aliasse melden „nicht lesbar“ statt still grün.
- `CALC-RAW` erkennt `EVALUATE <Tabelle>` und Spalten ohne Alias, `CALC-PROJ` Rechnungen im Tabellenkonstruktor
  `{ … }`. TMDL mit zwei Leerzeichen Einrückung wird gelesen.
- `fabscan fetch -w <GUID>` wechselt ohne Admin-Rechte in den Workspace-Modus (bisher Abbruch).

#### Behoben

- Skriptausführung im Bericht über eine `verlauf.json` aus dem geprüften Repo: Werte der Verlaufstabelle werden
  als ganze Zahlen übernommen und escaped.
- Geheimnisse standen im Klartext im Bericht, wenn dieselbe Zeile eine andere Regel auslöste. Jede zitierte Zeile
  und Quelladresse läuft jetzt durch eine Schwärzung („‹entfernt›“).
- Namen und Freitext aus dem Repo (App-Ordner, Modellnamen, Begründungen) konnten in `zusammenfassung.md` und auf
  der Konsole eigene Überschriften und Steuerzeichen einschleusen. Sie stehen jetzt einzeilig, gekürzt und maskiert.
- Pfade mit Leerzeichen im Nutzernamen, macOS-, Linux- und UNC-Pfade sowie Mailadressen in Quelladressen wurden
  nicht pseudonymisiert.
- `fabscan skill --ziel` löschte den Zielordner samt fremden Dateien. Es schreibt jetzt nur in einen leeren Ordner
  oder einen vorhandenen fabscan-Skill und ersetzt dort nur die eigenen Dateien.
- Abstürze mit Fehlerspur bei binären oder falsch kodierten Dateien, `.platform` als Liste, `"models": 5` und
  ähnlichen Eingaben; Symlinks aus dem Repo heraus werden nicht mehr gelesen. Lange Dateien (20000 Zeilen)
  brauchten über 20 Sekunden, jetzt unter einer.
- Code-Links im Bericht stimmten nicht, wenn der Scan aus einem Unterordner des Repos lief.

### Aus dem UX-Review vom 03.12.2026 (Paket 1)

#### Achtung: geändertes Verhalten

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

#### Neu

- Unter dem Titel ein Zählsatz je Themenfarbe, etwa „2 von 7 Apps haben mindestens ein rotes Thema (✗), 4 weitere
  haben ein gelbes (⚠), 1 weitere ist in mindestens einem Thema nicht prüfbar (?), 0 sind in allen Themen
  unauffällig (✓)“, dazu die Zahl akzeptierter und abgelaufener Ausnahmen. Keine Gesamtnote, kein Freigabe-Urteil.
- Abgelaufene Ausnahmen und Ausnahmen ohne Treffer: eine Zeile auf stderr nach dem Lauf (auch mit `-q`) und ein
  Abschnitt „Ausnahmen“ in `zusammenfassung.md`, jeweils mit IDs bzw. Regeln. `befunde.json` führt die abgelaufenen
  zusätzlich unter `ausnahmen.abgelaufene`.
- Hinweise mit Vorschlag für unbekannte Schlüssel in der Ausnahmen-Datei (etwa `exceptions` statt `ausnahmen`,
  `reason` statt `begruendung`) und in `fabscan.json` (etwa `modells`), für unbekannte Regel-IDs unter `severity`
  (geprüft gegen die Regelliste `texts.RULE_IDS`) und für Pfade unter `models`, die es nicht gibt.

#### Behoben

- Code-Links im Bericht führten bei Läufen unter Windows auf 404, weil Rückstriche als `%5C` in der Adresse standen.
  Pfade werden vor dem Verlinken und in der Anzeige auf Schrägstriche gebracht.
