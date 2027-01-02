# MockupKitchen · Änderungen

Versionsgeschichte, neueste zuerst. Nutzerdoku: [`README.md`](README.md). Fahrplan: [`PLAN-1.0.md`](PLAN-1.0.md).
Ältere Abschnitte sind Bauprotokolle aus der jeweiligen Zeit und nennen Arbeitsstände und Branches von damals.

## v0.18.0 (02.01.2027)

- **Ein- und ausklappen, in allen Ausgaben.** Modell, Vorlagen und Format liegen hinter schmalen Leisten (`shell.js`).
  Rechts ist höchstens ein Bereich offen, „Nur Seite“ klappt alles ein und wieder aus, die Wahl bleibt gemerkt
  (`mockupkitchen.shell.v1`). Nach dem Einlesen eines Projekts ist alles eingeklappt: Bei 1270 px Fensterbreite ist die
  Seite dann rund 1050 px breit. Ein Klick auf eine Kachel öffnet Format. Die Kopfleiste ist eine Zeile, Selteneres steht
  unter „Mehr“. Test: `tests/mockup/shell.test.js`.
- **Claude-App: Claude, Projekt und Deploy in derselben Leiste wie Format** statt als eigene Spalte daneben.
- **Claude-App: Deploy neu.** Statt „Spec & Deploy“ ein Knopf „Deploy“ mit Ziel, „Prüfen (ändert nichts)“ und Ausführen,
  Fortschritt je Schritt und am Ende „Bericht öffnen“, „App öffnen“ oder „Im Ordner zeigen“. Felder, die dem Modell
  fehlen, nennt die Prüfung einzeln, der Deploy legt sie nicht an. Export-Paket, Spec, Auftrag und dwg-Befehl stehen
  unter „Erweitert“.
- **Claude-App: neues Ziel „In mein Power-BI-Projekt“.** Schreibt neue Seiten direkt in die geöffnete PBIP, vorhandene
  bleiben, fehlende Visuals (ChartKitchen, P&L Statement) werden eingetragen. Braucht dwg mit `dwg pbip plan` und
  `pbip pages --register`; bei älterem dwg sagt die App, was zu tun ist.
- **Deneb-Kacheln bleiben Charts.** Nach mehr als 240 gezeichneten Bildern (viele Größen, lange Sitzung) fiel das älteste
  aus dem Speicher und wurde nie neu gezeichnet: die Kachel zeigte dauerhaft die Skizze, auch nach Rückgängig und im
  PNG. Jetzt wird es beim nächsten Anzeigen neu gezeichnet. Test: `tests/mockup/deneb.test.js`.

## v0.17.0 (31.12.2026)

- **Deneb-Kacheln aus „ChartKitchen für Deneb“.** Deneb lässt sich für alle 42 Kachelarten wählen, für die die
  Bibliothek eine Vorlage hat. Die Kachel zeigt das echte Chart statt der Skizze, auch im Arbeitsbereich, im Vollbild und
  im Seitenbild. Einstellbar sind Titel, Referenz, Farben und Einheit (`denebProps`). Neu in der Spec: `visuals[].deneb`
  (optional, zählt zum specHash; ohne Deneb-Vorlage bleibt der Hash gleich) und im Export die Datei `deneb-visuals.json`.
  Der Skill `mockup-to-powerbi` macht daraus fertige Visuals und setzt sie mit `scripts/deneb_insert.py` in den Bericht.
  Fehlen Pflichtfelder, nennt der Export sie (`DENEB_INCOMPLETE`), die Kachel bleibt dann ein Platzhalter. Noch nicht
  dabei: Fabric Apps über dwg und der Live-Deploy, dort bleibt Deneb ein Platzhalter. Tests: `tests/mockup/deneb.test.js`,
  `tests/mockup/deneb-node.test.js`.
- **Deneb-Bibliothek, Kennzahlenbaum:** ohne Gruppenfeld keine leere Zwischenebene mehr, Gesamt führt direkt zu den
  Kategorien.
- **Claude-App: Workspace oder Projekt binden (Abnahme 22.12.2026).** Einmal einen Fabric-Workspace oder einen
  Projektordner binden, die App merkt es sich (`mkapp.bind`): Kopfleiste mit Namen und ⟳, „Bestehendes Projekt“ führt
  direkt zu Berichten und Fabric Apps der Bindung. Vor dem ersten Workspace ein Check über `dwg fabric status --json`
  (dwg wird auch an üblichen Orten gesucht, fab, Anmeldung) mit Knopf „Anmelden“ (Terminal mit `fab auth login`) und
  Satz für ein zu altes dwg. Berichte liegen als feste Kopie unter `~/Projekte/<Workspace>/<Bericht>`, aufgefrischt mit
  `dwg fabric pull --update` (unverändert: nichts ersetzt). Fabric Apps aus dem Workspace über `dwg fabric list
  --local`, ohne Quellordner einmal zuweisen (`mkapp.appSrc`). Ein Entwurf mit Änderungen wird nie still ersetzt.
  Fehler von dwg kommen vollständig statt nur der letzten Zeile. Braucht dwg mit `fabric status`. Test:
  `tests/mockup/claude-app.test.js` (180 Prüfungen).
- **Claude-App: Einstieg „Bestehendes Projekt“ als eigener Schritt (Abnahme 21.12.2026).** Startdialog und „⇄ Projekt
  öffnen“ führen in einen Dialog mit zwei Wegen statt in die Seitenleiste vor dem Demo-Bericht. *Ordner auf dem Rechner*:
  Ordneransicht mit „Zuletzt genutzt“, Orten und markierten PBIP- und App-Ordnern, „Öffnen“ in der Zeile, „Nur das Modell
  laden“, Pfad als Ausweg. *Aus Fabric-Workspace*: Workspaces und Berichte als Listen mit Suche (`dwg fabric list`), dann
  `dwg fabric pull` und der Standards-Dialog. Fehler und Fortschritt stehen im Dialog. Der Reiter „Projekt“ zeigt nur noch
  das aktuelle Projekt, „Anderes Projekt …“ und „Neu einlesen“. Test: `tests/mockup/claude-app.test.js` (162 Prüfungen).

## v0.16.0 (21.12.2026)

Neuer Einstieg „Bestehendes Projekt“: einen Power-BI-Bericht (PBIP), eine Fabric App oder einen Bericht aus dem
Fabric-Workspace einlesen, in die DatenWG-Standards bringen und mit `--add-only` als neue Seiten neben die alten bauen.
Dazu das Review Dezember 2026 (Sicherheit, Laden, Claude-App, Live).

- **Review Dezember 2026, Sicherheit und Laden:** MockupKitchen prüft jeden Stand beim Laden (Arbeitsdatei, dwg-Stand,
  Autosave) auf einer Kopie, heilt IDs, Aufzählungen, Farben und Zahlen und sichert einen kaputten Autosave, statt ihn zu
  überschreiben. Kundentexte laufen überall durch `esc()`. `mockup-kitchen.html` hat eine Content Security Policy
  (nur eigene Skripte, Verbindungen nur zu sich selbst und zum Live-Helfer auf 127.0.0.1), der Standalone-Build trägt
  sie mit Hashes, die Claude-App baut ohne. Einlesen ist begrenzt (300 Seiten, 1000 Kacheln, 8 MB je Datei, 5000 Dateien
  je Ordner), das TMDL-Erkennen läuft auch bei 200 000 Zeilen in Millisekunden. Neue Prüfungen `load-safety`, `csp`.
- **Review, Bestehendes Projekt:** Erst lesen, dann ersetzen: scheitert das Übernehmen, bleibt der Entwurf, wie er war
  (in Browser und Claude-App). Nur geänderte Seiten werden gerahmt, der Zusatz ist eindeutig („(Standard)“,
  „(Standard 2)“). Hinweise beim Einlesen sind gruppiert (genähert, Reihenfolge der Kacheln, Grenzen) und in
  Alltagssprache. Die Standards stehen im Reiter Zonen, der Einstieg erklärt vier Wege und sieben Fragen. Fabric-App-Leser:
  Chart und Abfrage werden über Bezeichner verbunden, Kopf, Filter und Fuß einer dwg-App kommen pixelgenau.
- **Review, add-only-Vertrag:** Die Spec sagt mit `meta.addOnly` und `pages[].framedFrom`, dass der Bestand unangetastet
  bleibt. Skill und dwg legen dann nur neue Seiten an, mischen kein Theme ein, setzen keine Startseite und brechen bei
  einem Namenskonflikt ab. Der Live-Modus schreibt `meta.addOnly: false`, solange keine Seite gerahmt ist, damit
  eingelesene Seiten weiter direkt geändert werden. Befehle für Bash und PowerShell sind sicher gequotet, `.ps1` mit BOM.
- **Review, Claude-App:** absolute Pfade und Quoting je Plattform, Ausführen nur nach geprüftem Plan
  (`dwg deploy … --plan --json`: ersetzte Seiten gelb, Probleme rot, Deploy gesperrt), Modell in anderem Workspace aus
  `.dwg-fabric-pull.json`, Rückfrage vor Löschen und Überschreiben, Rechte-Dialog bei fehlendem Zugriff, Datenschutz in
  Hilfe, Über und `datenschutz.html`.
- **Review, Live-Helfer:** Sperre `runner.lock`, Freigaben mit Hash über vorher und nachher und Sitzungsschlüssel,
  Aufräumen nach Absturz, Rücknahme auch für Modelländerungen, add-only-Konflikt hält an (Exit 2), nur eigene Prozesse
  werden beendet, `.cmd`-Shims ohne Shell. Im Browser verbindet nur ein Tab je Projekt (Übernehmen fragt nach).
- **Review, Bedienung und Leistung:** Rückgängig speichert das Modell nur bei Änderung (200 Schritte 2 MB statt 481 MB,
  Ziehen 1,4 ms statt 47 ms), Autosave gebündelt und sofort beim Seitenwechsel und Schließen. Kopierte Seiten heißen
  „(Kopie)“, „(Kopie 2)“. Startsprache aus `?lang=`, gespeicherter Wahl oder Browser. Die Tour weicht dem Claude-Panel
  aus. Speicher voll und zweiter Tab werden angezeigt. Neue Prüfungen `perf`, `ui-hooks`.
- **Website:** dwg cli Version 0.2.0 auf `dwg-cli.html`, `dwg-cli-einstieg.html` (je DE und EN), `llms.txt` und im SEO-Block.

- **Bericht aus dem Fabric-Workspace (Schritt 7):** In der Claude-App gibt es unter „Projekt“ den Abschnitt „Aus Fabric
  holen“: Workspace und Bericht eintragen, `dwg fabric pull` holt Bericht und Modell mit der fab-Anmeldung als PBIP
  (nur lesend, Standard-Ziel `~/Projekte/Fabric-<Bericht>`), danach öffnet MockupKitchen den Ordner wie „Projekt öffnen“
  und zeigt gleich „In DatenWG-Standards bringen“. Workspace und Modell stehen danach schon im Deploy-Bereich, der
  Deploy läuft mit `--add-only`. Im Browser nennt die Erklärung zu „Bestehendes Projekt“ diesen Weg.

- **Fabric App als Einstieg (Schritt 6, `rayfin-import.js`):** „Bestehendes Projekt“ erkennt einen Rayfin-Ordner
  (`rayfin/rayfin.yml`, `packages/frontend`). Eine von dwg gebaute App liest MockupKitchen direkt aus `src/dwg` (Seiten,
  Lage, Titel, Bindungen, Slicer), in der Claude-App exakt über `dwg mockup export --app … --out -`. Eine fremde App wird
  genähert: DAX-Abfragen (.dax-Dateien und Abfragen im Code) geben Kategorien und Kennzahlen, Chart-Komponenten (BarChart,
  LineChart, Table …) die Kachelart, Seiten sind die Dateien unter `pages/`, `routes/`, `views/`. Jede Kachel nennt in der
  Notiz ihre Quelle, der Dialog zeigt „Hinweise zum Einlesen“ (genähert, Ausdrücke in der Abfrage, Rechnen im Code).
  Gerahmt bekommt auch der App-Name den Zusatz „(Standard)“, `dwg app page` legt die neue App neben die alte, der Code der
  App bleibt unverändert. ChartKitchen-Karten aus PBIR behalten jetzt Indikator und Ziel. Tests:
  `assets/mockup/rayfin-test.js`, Abschnitte Fabric App in `tests/mockup/standards.test.js`, Test-Apps
  `tests/mockup/fixtures/rayfin-fremd` (`make-rayfin.js`) und `rayfin-dwg`.

- **Gerahmte Seiten neben die alten (Schritt 5):** Die Claude-App hängt an den Deploy-Befehl `--add-only`, sobald eine
  Seite aus „In DatenWG-Standards bringen“ stammt. dwg legt dann nur neue Seiten an und bricht ab, statt eine vorhandene
  Seite zu ersetzen (dwg-cli, `dwg pbip pages` und `dwg deploy`). Behoben: eine Tabelle mit nur einer Spalte bekam das
  Feld doppelt in die Zeilen, dwg lehnte die Kachel ab. Durchstich mit dem Testprojekt Altbericht: drei Seiten „… (Standard)“
  neben den drei alten, die alten Dateien unverändert.

- **Einstieg „Bestehendes Projekt“** (`standards.js`, Plan im Thread vom 19.12.2026, Schritte 1 bis 4): vierte Karte im
  Einstieg. Ein PBIP-Ordner wird mit Modell eingelesen, danach zeigt der Dialog „In DatenWG-Standards bringen“, was vom
  Standard abweicht: Kopfband, Navigation, Filterpanel, Fußleiste, Pixelraster, Lücken und Farben DatenWG (abwählbar, dann
  bleibt die Kunden-CI). Je native Kachel ein Vorschlag aus dem Katalog: Säulen über Zeit werden ChartKitchen-Säulen,
  sonst Balken, Kreis, Ring und Treemap werden Balken, Karte und Tacho werden KPI-Karten, eine Matrix mit Kontenzeilen
  wird die GuV (P&L Statement byDatenWG). Vergleichskennzahlen (PY, PL, BU, FC) werden zur Referenz und ergeben die
  Szenario-Notation, nicht übernommene Felder stehen in der Notiz. Slicer wandern ins Filterpanel. Jeder Punkt einzeln
  abwählbar, Übernehmen ist ein Rückgängig-Schritt. Gerahmte Seiten heißen „… (Standard)“ und verlieren die Zuordnung zum
  Bericht (Herkunft in `framedFrom`), ein Deploy legt sie also neben die alten Seiten. Vorher und nachher als Bild je Seite,
  auch über den Knopf im Reiter Bericht. Claude-App: die Karte öffnet „Projekt öffnen“ über den Projektordner, danach
  derselbe Dialog. Tests: `assets/mockup/standards-test.js`, `tests/mockup/standards.test.js` mit dem Testprojekt
  `tests/mockup/fixtures/altbericht` (`make-altbericht.js`). Rayfin Apps und Fabric Workspace folgen.
- **Template-Schalter in der Kachel** (`tile-options.js`): Unter dem Visual-Typ steht das Feld „Template“ mit allen
  P&L- und ChartKitchen-Templates (gruppiert) und ◀ ▶ zum Durchblättern. Beim Wechsel bleiben gebundene Felder je
  Rolle, ein eigener Titel, Notizen, Priorität und Status. „Kein Template (frei)“ nimmt es weg. Sichtbar, solange der
  Template-Modus an ist.
- **Small Multiples als Option an jeder Kachel** (`tile-options.js`): Schalter „▦ Small Multiples“ direkt unter der
  Visual-Wahl, auch im einfachen Modus, für alle Diagramme mit Kategorieachse. Template- und Art-Wechsel behalten die
  Option samt Feld, wenn das Ziel sie kann; aus dem festen Visual „Small Multiples (Säulen, fest)“ wird die Facette zur
  Rolle `multiples`. Ein Knopf stellt das feste Visual auf Säulen mit Option um. `resolveRoleRefs` kennt jetzt die
  Varianten-Rollen (vorher fiel `multiples` aus Vorlagen und Claude-Bauten heraus). Claude in der App: `get_report`
  zeigt `smallMultiples`/`fieldParam`, Rolle `multiples` schaltet die Option ein, die Regeln erklären sie.
- **Bedingte Formatierung je Spalte** für Tabellenkacheln (table, matrix, ckmatrix, sparktable, pnl, pnlmega, pnlbs,
  ckpnl, multirow): je gebundener Spalte, bei Referenz auch Δ abs und Δ %, eine Regel (Datenbalken, Farbskala,
  Symbole, Schrift nach Vorzeichen, Schwellwert, Hintergrund, Fett) mit Detail. Neu in der Spec:
  `analysis.columnFormats` (optional, specVersion bleibt 4; Schema und `spec-format.md` ergänzt), dazu die Zeile
  „Spaltenformate“ in Agent-Brief und Workshop-Doku. Die dwg cli braucht danach `dwg mockup build`, sonst lehnt ihre
  Schema-Kopie das Feld ab.
- **Doku ergänzt:** neue Kapitel „Handy-Ansicht“ und „Live-Modus am Power-BI-Projekt (Beta)“ in
  `mockupkitchen-doku.html` und `_en.html` (Kapitel ab 08 neu nummeriert), `mockup-live/BETA.md` und `PLAYBOOK.md` auf
  Stand 0.15.1 und Runner 0.3.3. Alle Dokus der Kitchen stehen jetzt auf `dokumentation.html` (Menüpunkt „Doku“).
- **Doku online:** `mockupkitchen-doku.html` und `mockupkitchen-doku_en.html` (mit Markdown unter `md/`), verlinkt aus
  der Hilfe.

## v0.15.1 (08.12.2026)

- **Rundlauf mit der dwg cli** (`dwg-bridge.js`): `dwg mockup open` startet einen Server nur auf 127.0.0.1 und öffnet
  `mockup-kitchen.html?dwg=<url>&token=…`. MockupKitchen lädt dann den Stand von dort, zeigt keinen Einstieg und keine
  Tour, nimmt `dwg` und `token` aus der Adresszeile und zeigt in der Kopfleiste „Zurück an dwg“ / „Back to dwg“ als
  Hauptknopf (Export ohne Akzent). Der Knopf schickt die Export-Spec (`MK_EXPORT.buildSpec`) und die Arbeitsdatei an
  dwg; dwg führt `mockup import --base` aus und meldet Datei, Seiten und Kacheln zurück.
  - Nur http(s) auf `127.0.0.1`, `localhost` oder `[::1]`, ohne Nutzer im Host; Token 16 bis 128 Zeichen, als
    Kopfzeile `X-DWG-Token`. Sonst nichts geladen, kein Knopf, Hinweis.
  - Neuladen im selben Tab: Verbindung aus dem Session Storage (`mockupkitchen.dwg`), Stand aus dem Autosave, kein
    zweiter Abruf, der Stand geht als Entwurf an dwg. Läuft dwg nicht mehr, sagt der Knopf das.
  - Live mit einem Agenten: jede Änderung geht nach 0,8 s als Entwurf an dwg (`POST draft`), so liest `dwg mockup
    pull` jederzeit den aktuellen Stand. Solange der Tab sichtbar ist, fragt die Seite alle 1,5 s nach einem neuen
    Stand (`GET state?since=<rev>`) und übernimmt ihn mit Toast, Rückgängig geht (`dwg mockup push`). Nach der
    Übergabe ohne `--stay` hört die Seite auf zu fragen.
  - Ohne `?dwg=` ändert sich nichts. Neue Stufe `dwg-bridge` (Browser). `datenschutz.html` nennt den Eintrag und
    den Rundlauf.

## v0.15.0 (08.12.2026)

- **TMDL-Skript als Einzeldatei:** Eine `.tmdl`-Datei mit `createOrReplace` (Skript aus Desktop, SSMS oder te) lädt
  jetzt wie der Ordner. `parseTmdl` merkt sich die Einrückung der `table`-Zeilen und rechnet Spalten, Measures und
  Eigenschaften relativ dazu; vorher galt nur Einrückung 0 und es kam „keine Spalten/Measures erkannt“. Der
  Modellname kommt aus `database`/`model` im Skript, bei `model Model` schlägt die Nachfrage den Dateinamen vor.
  Ordner-Import unverändert. Neue Stufe `tmdl-import` (Browser) mit synthetischen Fixtures unter
  `tests/mockup/tmdl.fixtures/`: Ordner und Skript liefern dasselbe Modell.

**Oberflächen, UHD, Schrift automatisch (specVersion bleibt 4)**

- Oberflächen-Stile: Kitchen, Hell und fein, Ruhig grau, Kontrast-Kopf, Sanft gerahmt, Dunkler Kopf und Eigene. Ein
  Stil setzt Seite, Kachel, Kopfband, Filterbereich, Navigation und Fuß samt Trennlinie, Radius und Schatten. Wahl im
  Assistenten (neuer Schritt mit Live-Vorschau) und im Design-Bereich, bei Eigene mit Farbfeld je Zone. Kontrast
  Text auf Fläche je Zone wird geprüft (WCAG AA), alle Vorlagen bestehen.
- Assistent bietet Ultra HD (3840 × 2160) an; Raster, Chrome-Zonen und Seitenbild laufen exakt.
- Schrift Automatisch (neue Vorgabe): Titel, Untertitel und Diagrammschrift folgen Seiten- und Kachelgröße, mit
  Mindestgrößen (14, 12 und 10,7 px am Bildschirm). Eigene Werte schalten auf Manuell.
- Spec: optional `design.surface`, `design.headerRule`, `colors.panelInk`, `footerInk`, `navBackground`, `navInk`,
  `typography.mode`, `visuals[].typography.auto`. Skill setzt Filter-, Nav- und Fußfarben und den Kopfband-Schatten
  um. Golden-Specs neu erzeugt.

## v0.14.0 (01.12.2026)

Ausgeliefert zusammen mit dwg Welle 3a. Die Admin-Session setzt Version und Datum mit `scripts/mockup-release.js`;
dabei wird diese Überschrift zu `## v<Version> (<Datum>)`.

**Welle 2a · specVersion 4 (M5, S7, S8)**

- Vertrag eingefroren: Schema geschlossen (`additionalProperties: false`, Erweiterungen nur `x-…`), Skill liest 1 bis
  4 und lehnt ab 5 ab, `upgrade_file()` hebt v3 auf v4. Der Hash umfasst ab v4 auch Ansichten (`viewGroup`, `views`)
  und Visual-Wechsel (`switchLabel`, `switchIndex`, `alternatives`); Mockups ohne beides behalten ihren Hash.
- `spec-format.md` mit Feldverzeichnis aller Schemafelder. Golden-Specs unter `tests/mockup/contract.fixtures/`
  (Export aus dem Tool), `contract.test.js` prüft Tool, Skill und Sollbild in einem Befehl.
- Skill baut Ansichten und Visual-Wechsel als Schalter mit Lesezeichen, `model-todos.md` mit `te add … -p`.

**Welle 3b · Doku, Hilfe und kleine Reste (M14, S5, S12)**

- **Doku:** `README.md` ist Nutzerdoku, die Versionsgeschichte steht hier. Hilfe (`?`, F1) neu in DE und EN: Einstieg
  mit drei Wegen, Einfach und Alle Optionen, Pixelraster aus und an, Vorlagen mit Rückfrage, Touren, Präsentieren,
  Export für Power BI und Fabric App. Neues Fenster **„Über“** (aus der Hilfe und unter der Seite): Version, Lizenz,
  Speicherort, Grenzen (pbir nur nicht-kommerziell, te Preview bis 31.12.2026, Live nur Chromium und Beta).
- **Tour:** Essentials mit den neuen Schritten Einstieg („Neu“) und „Einfach | Alle Optionen“; „+“ verbindet bzw. fügt
  am Rand an, geteilt wird mit ⇔ ⇕; TMDL über die Ablagefläche oder „Alle Optionen“; Vorlagen fragen nach. Der Knopf
  zeigt „◎ Tour“ jetzt auch unter 1640 px.
- **Pixelraster als Vorgabe auch für Power BI** (Entscheidung 01.12.2026, `PIXEL_DEFAULT` in `app.js`): neue Projekte,
  Assistent und „Ziel wechseln“ mit Vorgaben starten im 12er-Raster. Aus ist es weiter unter Design › Abstände.
- **Barrierefreiheit (S5):** Reiter rechts als ARIA-Tabs (ein Tabstopp, Pfeiltasten, Pos1/Ende). Namen für
  Projektname, Feldsuche, Demo-Auswahl und Sprachknopf jetzt per `data-i18n-aria` im Markup (`A11Y_LBL` in `app.js`
  entfällt), dazu Labels für Kachelgrund, Schrift- und Akzentfarbe, Rand, Zwischenraum, Innenabstand, Schriftgrößen
  und die Hex-Eingabe der Firmenfarben.
- **Review-Reste (S12):** Auf dunklem Kachelgrund übernimmt der Export die helle Schrift, die das Tool zeichnet
  (`design.colors.ink`, R14); die Filterzone folgt einer dunklen Seite (Bühne und PNG). Im Modell ausgeblendete Felder
  zeigt der Schalter „ausgeblendete Felder zeigen“, die Suche findet sie immer, beide markiert, der Zähler zählt, was
  die Liste zeigt (R11). Eine neue Dimension fragt nach der Tabelle statt still die erste Dimensionstabelle zu nehmen
  (R12). Der tote Schalter „Dark Mode (Backlog)“ ist weg. Die Fußzeile startet mit „Stand: TT.MM.JJJJ“ statt eines
  festen Datums (E17).
- **Slicer im pbir-Export wie im Skill (B24):** `buildPbir` rechnet Ursprung, Höhe je Slicer-Art und Button-Slicer
  wie `filter_layout`/`slicer_rects`; `SLICER_KNOWN_DRIFT` im Skill-Test ist entfallen.
- **Release-Skript:** `mockup-release.js` pflegt den Abschnitt der Version jetzt in `CHANGELOG.md` und macht aus
  „Unveröffentlicht“ den Versionsabschnitt.
- **Golden-Specs neu erzeugt:** neuer Fußzeilentext, `pbi-quer-ansichten-wechsel` bewusst ohne Raster. Hashes:
  pbi-quer f4f6fed5, pbi-handy ffed029c, app-quer 37fe6e5f, app-handy 3838bccb, pbi-raster 347ea5f7.

## v0.13.2 (01.12.2026)

Wunsch nach dem Test von 0.13.1: vor dem Assistenten ein Einstieg, der vorhandene Arbeit und den direkten Weg ins volle
Tool gleichwertig anbietet.

- **Einstieg mit drei Wegen** (`start-page.js`), ganzseitig beim Öffnen und über „Neu“:
  1. **Weiterarbeiten** am zuletzt bearbeiteten Stand (Name, Seiten, Kacheln, Ziel, Modell auf der Karte). Dazu
     „Andere Projektdatei öffnen“ und „Power-BI-Bericht einlesen“: PBIP-Ordner wählen, Seiten und Kacheln kommen aus dem
     PBIR (`pbir-import.js`), das Modell aus `*.SemanticModel`, falls der Ordner es enthält. Mit Live-Oberfläche
     (`?live=1`) läuft das über „PBIP verbinden“. Ohne gespeicherten Stand heißt die Karte „Vorhandenes öffnen“.
  2. **Neu mit dem Assistenten** wie bisher; Abbrechen im Assistenten führt zurück auf den Einstieg.
  3. **Direkt ins ganze Kitchen:** leere Seite (2 × 2) oder Beispielseite, Einfach-Modus aus, keine Fragen.
- Reihenfolge der Karten bleibt fest. Vorgewählt ist „Weiterarbeiten“, wenn ein Stand da ist, sonst der Assistent;
  über „Neu“ der Assistent. Ein geänderter Entwurf wird erst nach Rückfrage ersetzt, Strg+Z holt ihn zurück.
- „Beim Start nicht mehr zeigen“ (localStorage `mockupkitchen.start.v1`); „Neu“ öffnet den Einstieg trotzdem.
- Tastatur wie im Assistenten: ein Tabstopp je Gruppe, Pfeiltasten wählen, Enter wählt und startet, Esc schließt,
  Fokus zurück auf den Auslöser bzw. die Seite. DE und EN, Sprachschalter oben.
- Spec und Export unverändert. Geprüft: `setup-wizard-test.js` 9 978 Prüfungen (neu: Einstieg, Texte DE und EN,
  Vorwahl, Beschriftung), Browserlauf 54 Prüfungen (Erststart, mit Stand, alle drei Wege, Datei, Bericht, „Neu“,
  „nicht mehr zeigen“, DE und EN, keine Konsolenfehler).

## v0.13.1 (01.12.2026)

Wunsch aus dem Test von 0.13.0: im Start-Assistenten mehr als 1 oder 3 Seiten.

- **Seitenzahl 1 bis 6** im Schritt „Seiten“ (Zahl-Chips statt zwei Karten). Je Seite wie bisher Übersicht, Filter,
  Details oder Drill. Vorgabe je Anzahl: 1 Übersicht · 2 Übersicht, Details · 3 Übersicht, Details, Drill ·
  4 Übersicht, Filter, Details, Drill · 5 Übersicht, Filter, Details, Details, Drill · 6 Übersicht, Übersicht, Filter,
  Details, Details, Drill. Eine einmal gewählte Art bleibt beim Ändern der Anzahl stehen.
- **Wiederholte Seitenart:** Nummer im Namen (Details 1, Details 2), gleiches Layout wie die erste Seite dieser Art;
  im Workshop dann z. B. eine Detailseite je Region und eine je Produkt daraus machen.
- **Handy:** Die Tab-Leiste zeigt höchstens fünf Seiten. Bei mehr als fünf Navigationsseiten liegen die übrigen im
  Burger-Menü; der Assistent setzt den Filter dann ins Burger-Menü und sagt es im Schritt Seiten und Filter.
- Spec und Export unverändert. Geprüft: `setup-wizard-test.js` 9 768 Prüfungen (jede Anzahl je Thema quer und hochkant,
  DE und EN, alle Felder binden, Namen eindeutig, Tab-Überlauf), Browserlauf DE und EN.

## v0.13.0 (01.12.2026)

Erste Welle auf dem Weg zur 1.0 (Fahrplan `PLAN-1.0.md`). specVersion bleibt 3, alle neuen Felder sind optional.

- **Skill Handy und App:** `mockup-to-powerbi` baut Exporte mit Tab-Leiste, Burger-Menü, Handy-Format (1080 × 1920)
  und gespeicherten Filtern; das Schema prüft den Block `app` mit.
- **Export nach Ziel (1a):** beim Ziel Fabric App führen Dialog, Prompt und `meta.skill` auf `dwg mockup import`.
  „Alles als ZIP herunterladen“ statt Einzeldateien. Warnungen sind anklickbar und nennen die Kachel per Titel.
  Gespeicherte Filter bleiben auch bei ausgeblendeter Chip-Zeile in der Spec (`zones.chips.on: false`,
  `app.shell.chipRow: false`); neue Warnungen zu leeren Filtern. Raster je Seite und Kachel steht in der Spec
  (`pages[].pixelExact`, `pages[].pixelFree`, `visuals[].pixelFree`).
- **Bedienung (1b):** Pixelraster aus und wieder an führt pixelgleich zurück und meldet Verschiebungen. Vorlage mit
  Modellwechsel fragt im eigenen Dialog und nennt die Folgen; die zwei GuV-Demo-Modelle heißen eindeutig. Der
  Start-Assistent legt keine leeren Textkacheln mehr an. Kopfzeile bei 1440 px einzeilig. Schalter „Einfach | Alle
  Optionen“ mit gekürztem Kachelfenster, Pfeiltasten im Assistenten, Tour-Auswahl, IBCS-inspired Templates als Vorgabe an.
- **Governance (1c):** keine Google Fonts mehr im Live-Prototyp, `mockup-live/` nicht mehr auf Pages,
  `datenschutz.html` nennt alle Speicherorte. Standalone-Datei mit eingebetteten Schriften, offline ohne Anfrage
  nach außen. Live-Doctor meldet abgelaufenes te rot, Live-Tests mit schneller Stufe.
- **Kreuzprüfung Release:** Konverter liest `zones.chips.on: false` ohne Fläche (`mockup_spec.chip_row()`),
  `upgrade()` behält `viewGroup`, `pixelFree`, `pixelExact`; Schema und `spec-format.md` kennen die neuen Felder.
- Offen: dwg liest `app.shell.chipRow` noch nicht (Handy mit Chip-Zeile aus: Kacheln dort 82 px tiefer).
  Pixelraster als Vorgabe für Power BI bleibt offen (`PIXEL_DEFAULT` in app.js).

## v0.12.1 (30.11.2026)

Das Pixelraster ist nachgiebiger. Pixelgenauigkeit bleibt das Ziel, Bedienen geht vor. Spec-Format und
`pixelgrid.js` sind unverändert.

- **Löschen geht immer**, in Teilungsbaum, Grid, Vorlagen und Handy, mit und ohne Raster. Bis 0.11.0 leerte ✕ in
  einem Grid nur die Kachel; ein Grid entsteht aber schon beim ersten „Verbinden“. Jetzt füllen die Nachbarn den Platz
  (`gridcheck.removeCell`): Kacheln gleicher Höhe in derselben Reihe teilen sich die Reihe im alten Verhältnis (aus
  vier gleichen KPIs werden drei gleiche, wie im Baum), sonst wachsen die Nachbarn einer Seite hinüber. Alle anderen
  Linien bleiben stehen, ein Rückgängig-Schritt. Lässt sich der Platz nicht lückenlos füllen (Windrad), wird die
  Kachel geleert und der Hinweis sagt das; die letzte Kachel einer Seite bleibt. Die Meldung nennt, was wirklich
  passiert ist (bisher „entfernt“, auch wenn nichts entfernt wurde).
- **Zonen frei schalten:** Kopfband, Filter (auch Seite oben, links, Burger), Navigation, Fußleiste, Chip-Zeile und
  Canvas-Wechsel halten das Raster. Die Kacheln nutzen den Platz im alten Verhältnis, gleich große bleiben auf das
  Pixel gleich (vorher Handy 314 | 313 px nach „Kopfband aus“), und Aus und wieder An landet auf denselben Pixeln.
  Nachgezogen wird immer vom letzten selbst bearbeiteten Stand (`settleZones`, `toLattice` mit `even`), ohne Drift.
- **Verbinden im Raster exakt:** Der Baum wird in Rastereinheiten ins Grid übertragen (`layoutBoxes`, `boxesToGrid`),
  keine Kachel bewegt sich. Bricht man die Rückfrage ab, bleibt die Seite unverändert (vorher blieb sie still als Grid).
- **„+“ am Seitenrand:** Die neue Kachel bekommt einen gleichen Anteil, die übrigen behalten ihr Verhältnis. Bisher
  wurden alle Spuren gleich gesetzt (im Grid zerfiel die Aufteilung) und quer zur Hauptrichtung wurde die neue Kachel
  eine halbe Seite. Im Grid ist es eine Kachel über die ganze Kante statt einer je Spur.
- **Teilen, Löschen, Hinzufügen, Vorlagen, neue Seiten** rasten im Rastermodus danach Linien bis 3 px neben dem Raster
  ein (`settlePage`), gleich große Nachbarn bleiben gleich. Shift zieht weiter frei.
- **Rand im Raster einstellbar** (Design › Abstände, bisher gesperrt): Basisrand bei 1280 px, Vorgabe 18
  (`S.pixel.margin`, gab es schon im Zustand), das Raster rechnet neu. Canvas-Breite und -Höhe werden auf ganze Pixel
  gerundet.
- **Chip-Zeile ein- und ausblenden** (Zonen › Gespeicherte Filter, Schalter „Chip-Zeile anzeigen“, Vorgabe an):
  Die gespeicherten Filter bleiben erhalten (Präsentation, App-Shell), nur die Zeile fällt weg
  (`S.chrome.chips.on === false`; die Spec hat dann wie ohne Filter keine Zone `chips`).
- **Raster je Seite und je Kachel:** Seite › Raster „Pixelraster auf dieser Seite“ (`page.pixelFree`) und im
  Kachel-Panel „Am Pixelraster ausrichten“ (`leaf.pixelFree`), Vorgabe an. Aus heißt: Kanten rasten nicht ein (Ziehen
  wie mit Shift), werden nicht geprüft und bei Teilen oder Löschen nicht eingerastet; Zonen, Ränder und exakte
  Zwischenräume bleiben, andere Seiten und Kacheln bleiben im Raster, nichts wird umgestellt. Wieder an rastet nahe
  Kanten ein; „Pixelgenau machen“ auf einer freien Seite schaltet sie wieder ein. Im Einfach-Modus ausgeblendet
  (Klasse `px-adv`). Spec und Export unverändert.
- Tests: gridcheck 88 (vorher 65): Löschen im Grid, Baum → Grid ohne Pixelversatz, Windrad, Zonenwechsel Handy,
  freie Kachel.

## v0.12.0 (30.11.2026)

Der Einstieg wird leichter: ein Start-Assistent fragt die Grundentscheidungen ab und baut daraus das Grundgerüst.

- **Start-Assistent** (`setup-wizard.js`): ganzseitiger Dialog beim ersten Öffnen und über „Neu“, sechs Fragen mit
  Fortschritt, Zurück und Vorgabe je Frage, danach eine Vorschau der Seiten mit Rahmen und Skizzen. „Überspringen“
  springt mit den Vorgaben zur Vorschau, ein Klick in der Schrittleiste oder in der Zusammenfassung zur Frage.
  Sprache im Dialog umschaltbar. Die Tour wird erst danach angeboten.
  1. **Ziel:** Power BI, Fabric App oder Wireframe (dazu das Farbschema Kitchen oder Klar).
  2. **Auflösung:** Full HD, HD, 4:3 oder Handy im Hochformat (1080 × 1920, Basisbreite 400 wie die Handy-Vorlage).
  3. **Daten:** eines der acht Demo-Modelle (neu markiert: GuV-Dashboard, Lager und Bestände, Liquidität und Cashflow),
     eigenes TMDL (Ordner oder Dateien, wird gelesen und erst beim Anlegen übernommen) oder das geladene Modell behalten.
  4. **Use Case:** neun Fachthemen, je eines passend zu einem Demo-Modell (Management-Übersicht, Vertrieb, Kosten,
     GuV und Ergebnis, Lager und Bestände, Liquidität und Cashflow, Personal, Online-Marketing) plus „Freies Raster“.
     Passende Themen stehen vorn; mit eigenem Modell kommen Layout und Visuals, die Felder bleiben offen.
  5. **Seiten:** 1 oder 3, je Seite die Art Übersicht, Filter, Details oder Drill. Die Art legt die Rolle fest
     (Übersicht und Filter `nav`, Details `detail`, Drill `drill`); die Filterseite ist keine neue Rolle, Spec und
     Export bleiben unverändert. Die erste Grafik der Übersicht springt zur Detailseite.
  6. **Filter:** rechts, links, Burger-Menü, oben oder ohne. Vorgabe: rechts, bei App und Handy das Burger-Menü. Die
     Felder des Themas kommen in den Filterbereich.
- **Gebaut aus vorhandenen Bausteinen:** Zielmodus (`applyTarget`), Canvas-Presets, Rahmen der Handy-Vorlage (Tab-Leiste
  unten), Seitenvorlagen aus `catalog.js`, IBCS-inspired Templates (`vt-12A`, `vt-C20`, `vt-T05A` usw.), Seitenrollen,
  Demo-Modelle. Eigene Seitenbäume nur für Themen ohne Vorlage (Lager, Liquidität, Personal, Marketing, GuV mit dem
  Modell GuV (P&L)); im Handy-Format werden alle Seiten gestapelt, Karten paarweise.
- **Nicht baubar** wird wie bisher gekennzeichnet: die Vorschau markiert Kacheln, die das Ziel nicht kann (z. B. Slicer
  und Textfelder in der Fabric App), und nennt die Zahl; Pflichtrollen ohne passendes Feld nennt sie ebenfalls.
- **Nichts geht verloren:** Bei geändertem Projekt sagt der Assistent, was ersetzt wird, und fragt vor dem Anlegen nach;
  Schließen ändert nichts. Alles ist ein Rückgängig-Schritt (Toast mit „Rückgängig“, Strg+Z holt den vorigen Stand).
- **„Start ohne Voreinstellung“:** eine leere Seite mit 2 × 2 Kacheln, Power BI, Full HD; das geladene Modell bleibt.
- **Schmale Haken:** `app.js` (`MK.reset(build)` richtet den frischen Stand vor dem Speichern ein, `MK.layoutOf(tree)`,
  `ingestTmdlFiles(files, { parse: true })` liest nur), `tour.js` (`MK_TOUR.offer()`, kein Angebot über dem Assistenten).
  Der Dialog „Neu“ mit den drei Zielkarten in `appmode.js` bleibt für „Ziel wechseln“ an der Pille.
- **Geprüft:** `setup-wizard-test.js` (7 846 Prüfungen: jedes Thema baut jede Seitenart quer und hochkant, alle Felder
  binden im passenden Demo-Modell in DE und EN, Pflichtrollen belegt, Handy höchstens zwei Kacheln nebeneinander,
  Rollen, Namen, Vorgaben, Texte DE und EN). Im Browser (Chromium, Playwright) alle Wege: App und Power BI, Handy,
  1 und 3 Seiten, Filter rechts, links, Burger, oben, ohne, Demo und eigenes TMDL, ohne Voreinstellung, DE und EN,
  Rückgängig, Erststart mit Tour danach; keine Konsolenfehler.

## v0.11.0 (29.11.2026)

Die Vorschauen und Vorlagen zeigen jetzt, was ChartKitchen und P&L Statement byDatenWG können. Einfach bleibt es,
weil alles hinter einem Schalter liegt, der standardmäßig aus ist.

- **Schalter „IBCS-inspired Templates“** im Dialog „Vorlagen“ (`templates-visuals.js`, gemerkt unter
  `mockupkitchen.vtpl.v1`, Vorgabe aus). Aus: die gewohnten Seitenvorlagen. An: alle **47 Templates** der Visuals
  (24 ChartKitchen 1.61, 23 P&L 1.11), gruppiert nach Zweck wie in den Galerien der Visuals, Filter ChartKitchen / P&L.
  Jede Karte zeigt die echte Skizze des Templates (P&L-Tabellen mit ihrem Template, Brücken mit Ausrichtung,
  Bestand und Fluss usw.), Zweck, Pflichtrollen, Ziele (Power BI, Fabric App) und das passende Demo-Modell.
  IBCS nur als Bezug: „An IBCS angelehnt, ohne Zertifizierung“.
- **Direkt nutzen:** Ein Klick legt die Seite an wie im Showcase: drei Kontextkarten oben, darunter die Kachel mit dem
  Template, Felder gebunden. Ist eine Kachel gewählt, kann das Template auch nur auf sie (Schalter „Nur gewählte
  Kachel“). Ist kein Modell geladen, kommt das passende Demo-Modell; bei einem anderen, unveränderten Demo-Modell
  fragt das Tool nach. Ein Rückgängig-Schritt.
- **Quelle der Templates:** `templates-visuals-data.js`, erzeugt mit `node scripts/build_mockup_templates.mjs` aus dem
  Generator der dwg cli (`dwg-cli/visuals/templates.mjs`) über die Visuals dieses Repos. Titel, Zweck, Gruppe,
  Rollen und alle Format-Objekte kommen aus dem Visual-Code, nicht von Hand. Nach einem Visual-Release neu erzeugen.
  Welche Kachel ein Template trägt (Typ, Szenario, Felder), steht in `MAP` in `templates-visuals.js`.
- **Drei neue Demo-Modelle mit DAX** (`demo-models-extra.js`, DE und EN): **GuV-Dashboard** (Konten L1 bis L3 mit
  Zeilentyp, Formel, Vorzeichen, Umkehr; GuV AC/PL/PY/FC, FC und PL Gesamtjahr, PY und PL bis Ist, Umsatz, Rohertrag,
  EBITDA, EBIT, Margen), **Lager und Bestände** (Artikel mit ABC/XYZ, Lager, Bewegungsarten mit Token stock/inflow/
  outflow; Lagerwert AC/PL/PY/FC, Bewegungen, Reichweite, Umschlag, Lieferbereitschaft, Fehlmengen, Überbestand,
  Ladenhüter, Inventurdifferenz), **Liquidität und Cashflow** (Bilanz- und Cashflow-Konten mit Token, Bankkonten;
  Bilanz und Cashflow AC/PL/PY, Liquidität AC/PL/PY/FC, Free Cashflow, Eigenkapitalquote, Net Working Capital, DSO,
  DPO, Nettoverschuldung). Szenario-Schema wie im Kitchen, keine echten Firmennamen.
- **Export:** `visuals[].visualTemplate { id, visual, version, objects }` (zählt zum specHash, fehlt ohne Template). Bei
  P&L stehen dieselben Werte flach in `customVisualProps`; `pnlmega` und `pnlbs` schreiben jetzt immer alle Schalter des
  gewählten Templates, nicht nur `template`. Der Agent-Brief nennt das Template je Kachel.
- **Katalog:** `pnlmega` kennt alle 20 Mega-Templates, die Periode ist freiwillig (ohne sie ein Block, wie die GuV-
  und Forecast-Templates im Showcase).
- **Skill `mockup-to-powerbi`:** `ck_template_settings` schreibt die ChartKitchen-Template-Objekte nach
  `visual.objects` (nach den abgeleiteten Einstellungen, vor den Workshop-Optionen); `visualTemplate` im Hash, im Schema
  und in `spec-format.md`. Nachgezogen: die Typen aus 0.7 (`stockflow` bis `pnlsankey`) fehlten im Schema, der
  Konverter brach bei ihnen ab.
- **Geprüft:** `templates-visuals-test.js` (1 254 Prüfungen: jedes Template hat eine Kachel, Modus passt zum Visual,
  alle Felder binden in DE und EN, jede Pflichtrolle gebunden oder gekennzeichnet, DAX-Bezüge der Demo-Modelle
  bekannt), Skill-Tests 616/616, Hash JS gleich Python, Konverter-Lauf mit C14, C06, C20, C24, T04B und 11A. Im Browser
  (Chromium, Playwright) ohne Konsolenfehler, DE und EN.
- **Nicht baubar bzw. offen:** 12G braucht FC Gesamtjahr (`fcFy`), der ROI-Baum 11A die Formel-Spalte; beide Rollen
  kennt MockupKitchen nicht, die Karte sagt es („Im Bericht ergänzen“). C15 sortiert im Visual nach ΔPL %, die Skizze
  nach Δ. `dwg mockup import` liest `visualTemplate` noch nicht (dwg-Seite offen); `dwg tile add --template` nutzt
  denselben Katalog.

## v0.10.0 (29.11.2026)

Pixelraster Stufe 2 aus `KONZEPT-PIXELRASTER.md`: pixelgenau bearbeiten, nicht nur anzeigen.

- **Einrasten beim Ziehen** (Rastermodus): Ein gezogener Zwischenraum rastet auf die Rasterlinien j/12 ein und
  magnetisch auf Linien anderer Kacheln (Radius g/2). Mit Shift wird frei auf ganze Pixel gezogen. Kanten bleiben
  bündig, jeder Zwischenraum bleibt genau g. Beim Ziehen zeigt die Seite die Spalten bzw. Zeilen und an der Kante
  die Maße, z. B. „8 | 4 Spalten · 1038 | 510 px“; Taste G blendet das Raster dauerhaft ein. Gilt für Teilungsbäume
  und Raster (grid), Querformat und Handy (canvas.base 400).
- **„Pixelgenau machen“** (Design > Abstände unter „Pixelraster“ und im Dialog „Pixelgenau prüfen“; im Einfach-Modus
  ausgeblendet): bringt die Seite in einem Rückgängig-Schritt aufs Raster. Die Gewichte entstehen aus den sichtbaren
  Pixeln („Kachel plus Zwischenraum“), die alten Zahlen werden nie umgedeutet. Nahe Linien werden eine Linie, Linien
  nahe am Raster rasten ein, gleich breite Nachbarn bleiben gleich breit (bei 5 Spalten ±1 px). Fangradius beim Umstieg
  aus der freien Verteilung g/2 (deckt den Bedeutungswechsel der Gewichte ab), bei Seiten im Raster 3 px (nur
  `OFF_LATTICE`), freie Linien wie 7/37 bleiben stehen. Ist das Raster aus, schaltet der Knopf es ein und stellt alle
  Seiten um. Standardprojekt FHD: KPIs 27/423/819/1215 × 378, Hauptzeile 1038 + 510, höchstens 5 px Versatz.
- **Raster einschalten** über die Auswahl „Pixelraster“ macht dasselbe für alle Seiten (bis 0.9 deuteten sich die
  Gewichte um, bis zu 6 px Versatz). Verbinden über „+“ im Rastermodus baut die Spurgewichte ebenfalls aus Pixeln.
- **Rasterstand** in der Fußleiste der Bühne („Raster 12 ✓“ oder Zahl der Abweichungen). Der Prüfdialog nutzt im
  Rastermodus `checkLattice` (Kanten neben dem Raster, Bündigkeit); „Ausrichten“ und „Rand anpassen“ bleiben der
  freien Verteilung vorbehalten.
- **Rechenkern** in `gridcheck.js`: `toLattice()` (Seite aufs Raster), `dragTarget()` (Einrasten), `axisOf()`,
  `snapUnits()`. Eine Achse rechnet in Einheiten von 1/s px mit s = 2n / ggT(2n, P), damit jede Linie j/24 ganzzahlig
  ist; bei P mod 24 = 0 sind die Gewichte Pixel. `pixelgrid.js` ist unverändert.
- **Skill `mockup-to-powerbi`:** `--resnap` rechnet Positionen aus `visuals[].cell` und `canvas.pixel`; mit
  `canvas.pixel.exact` verlangt die Abnahme Toleranz 0, `near()` vergleicht Rohwerte, Befund `NONINT` für Kommazahlen
  samt `pbir visuals position`-Aufruf. Spec-Format unverändert (specVersion 3).
- **Tests:** `gridcheck-test` 65 (vorher 8), `pixelgrid-test` 49, `a11y-test` 30, `diff-test` 48, `fmtinfo-test` 37,
  Skill `run_tests.py` 632 von 632 (vorher 613).
- **Offen:** Split-Dialog mit „±1 px“-Badge, harte Mindestgröße 48k beim Teilen, gelbe Markierung frei gezogener
  Splits mit Chip „ins Raster“, Raster 10 und 8 (Konzept Abschnitt 4 und 6). Ausschalten des Rasters deutet die
  Gewichte zurück (wenige Pixel Versatz). Das Ziel Fabric App setzt das Raster beim Anlegen ohne Umstellung
  (`appmode.js applyTarget`), bei Vorlagen ist das gewollt.

## v0.9.0 (25.11.2026)

- **Arbeitsbereich „Visual einrichten“** (`studio.js`, `MK_STUDIO.open(leafId)`): „Einrichten“ in der Kachel-Leiste
  öffnet einen ganzseitigen Dialog für genau eine Kachel. Links die Felder des Modells mit Suche, in der Mitte die
  große Vorschau mit Titel und Untertitel, rechts die Rollen und die Darstellung, unten „Fertig“.
- **Rollen erklären sich selbst:** jede Rolle zeigt Feldart, Pflicht oder freiwillig, die Höchstzahl und in einem Satz,
  was sie im Visual bewirkt (Texte aus `tip.role.*`). Eine Rolle anklicken, dann links ein Feld wählen; unpassende
  Felder treten zurück. Ziehen geht auch. Leere Rollen zeigen bis zu drei Vorschläge, „Felder vorschlagen“ füllt alle.
- **Darstellung an einer Stelle:** Vergleich (Szenario), Abweichung absolut und in Prozent, Bewertung, Sortierung,
  Top N, kumuliert, Small Multiples, die ChartKitchen-Optionen des Typs und die Kernaussage. Es erscheinen nur die
  Schalter, die der Typ hat. Jede Änderung wirkt sofort auf Vorschau und Kachel (ein Rückgängig-Schritt je Änderung).
- **„Das kann dieses Visual“:** kurze Liste je Umsetzung (ChartKitchen-Modus, P&L byDatenWG, Gantt, nativ, Deneb) mit
  Etikett „hier einstellbar“, „über Typ ändern“ oder „im Bericht einstellbar“. Das Etikett wird an der Kachel
  geprüft (`capWhere`), es verspricht also nie einen Schalter, den der Dialog nicht zeigt. Quelle der Liste sind die
  AGENT-GUIDEs der Visuals; sie ist bewusst kurz und nennt keine Property-Namen.
- **Typ und Alternativen im Kopf:** „Typ ändern“ öffnet die Typauswahl über dem Arbeitsbereich, die Fassungen einer
  Kachel sind als Schalter sichtbar, „+ Alternative“ und „Alternative entfernen“ sitzen daneben.
- Der frühere Zoom auf die Kachel (`MK.focusTile`) bleibt als Rückfall im Code, hat aber keinen Knopf mehr.
- Nicht geändert: Spec-Format und Skill. Der Arbeitsbereich schreibt dieselben Felder wie der Kachel-Reiter.

## v0.8.1 (25.11.2026)

- **Feld-Vorschläge je Rolle** (`suggestFor`, `autoFill` in `appmode.js`): Leere Rollen im Kachel-Reiter zeigen bis zu
  drei passende Felder aus dem Modell als Knöpfe, ein Klick ordnet zu. Im Einrichten-Modus füllt „Felder vorschlagen“
  alle leeren Rollen auf einmal (Pflichtrollen immer, freiwillige nur bei klarem Treffer), als ein Rückgängig-Schritt.
  Die Regeln lesen nur Namen und Feldart: Zeitfelder, Szenario-Kennzahlen (AC, PL, PY, BU, FC nach dem Szenario der
  Kachel), Dimensionen ohne Schlüssel- und Sortierspalten, FC-Kennzeichen, Zeilentyp.
- **Visual-Wechsel an einer Kachel** (`v.alts`, `v.altIx`, `addAlt`, `switchAlt`): eine Kachel kann mehrere Fassungen
  haben, z. B. Balken und Tabelle. „+ Alternative“ im Einrichten-Modus kopiert die Fassung samt Feldern und öffnet die
  Typauswahl. Der Schalter sitzt oben rechts in der Kachel und ist in der Präsentation klickbar. Bearbeitet wird immer
  die gezeigte Fassung. Export: `visuals[].switchLabel`, `switchIndex`, `alternatives[]`; Issues
  `BOOKMARKS_TILE_SWITCH` (Power BI braucht Lesezeichen) bzw. `APP_TILE_SWITCH`.
- **Nachgezogen:** Ansichten-Schalter im PNG-Export, aktive Hauptseite in der PNG-Navigation, Kopfleiste bis 1640 px
  enger (bei 1500 px einzeilig), keine Bearbeiten-Knöpfe an der Kachel in der Präsentation.
- Branch auf `origin/main` vom 25.11. nachgezogen (konfliktfrei).

## v0.8.0 (25.11.2026)

Rückmeldung der Nutzer: das Tool ist viel geworden. Diese Fassung macht den Einstieg leichter.

- **Einfach-Modus** (`#btnSimple` in der Kopfleiste, `body.simple`, gemerkt unter `mockupkitchen.simple.v1`, Vorgabe an):
  blendet aus, was man für die ersten Entwürfe nicht braucht: Reiter Bericht, Typografie, Barrierefreiheit, Pixelraster
  und Abstände, Seitenleiste links, Feinheiten von Kopfband, Filter und Fußleiste, Engine-Wahl, Varianten,
  ChartKitchen-Optionen, Workshop-Angaben, Vergleich, TMDL-Knopf (die Ablagefläche links bleibt). Reines CSS in
  `appmode.js`, nichts geht verloren; der Schalter zeigt alles wieder.
- **Kachel-Leiste und Einrichten-Modus** (`#tileBar`, `MK.focusTile`/`MK.unfocusTile`): Ein Klick auf eine Kachel zeigt
  an ihr „Visual wählen“ und „Einrichten“. Einrichten zoomt die Kachel groß in die Mitte, der Rest der Seite tritt
  zurück; Felder zieht man von links auf die Kachel oder ordnet sie rechts den Rollen zu. „Fertig“ oder Esc führt
  zurück zum vorigen Zoom.
- **Farbschema „Klar“** (an IBCS orientiert): dritte Wahl neben Kitchen Basis und Firmenfarben, auch im Dialog „Neu“.
  Weiße Seite, flache Kacheln ohne Rahmen und Rundung, kein Logo, Akzent in Dunkelgrau, Abweichungen Grün/Rot.
  Beim Zurückschalten kommen Rahmen, Rundung, Teal/Rot und das Logo wieder.
- **Ansichten einer Seite** (`p.viewOf`, `p.viewLabel`, `MK.viewFamily`, `MK.addView`, Reiter Seite): mehrere Fassungen
  derselben Seite, z. B. Diagramm und Tabelle. Im Kopfband erscheint ein Schalter, in der Präsentation ist er
  klickbar; beim Blättern zählen Ansichten als ihre Hauptseite. Ansichten haben die Rolle `detail`. Export:
  `pages[].viewGroup`, `viewLabel`, `views[]`, Issues `VIEW_SWITCH` (Power BI: Schaltflächen mit Seitennavigation)
  bzw. `APP_VIEW_SWITCH` (Vorgabe für die App-Shell).
- **Essentials-Tour** (`tour.js`, `MK_TOUR.start('essentials'|'app')`, Knopf „Tour“ neben den Vorlagen): zehn Karten
  mit Spotlight vom Ziel über Vorlagen, Kachel einrichten, Felder, Gestaltung bis Präsentieren und Export; danach
  wahlweise die kurze App-Tour (Burger-Menü, gespeicherte Filter, Handy-Vorlage, Präsentation). Beim ersten Besuch
  erscheint unten rechts ein Angebot (`mockupkitchen.tour.v1`). Die Tour ändert nichts am Projekt.

## v0.7.2 (24.11.2026)

Zwei Punkte aus dem ersten Test.

- **KPI-Karte mit mehr Inhalt** (`S.kpi` in `sketches.js`): KPI-Kacheln sind breit und flach, die Skizze fiel dort in
  den Klein-Modus (Zahl 16 px, kein Verlauf, halbe Fläche leer). Neu sind zwei Aufbauten: *flach* (große Zahl mit
  Einheit, Δ-Zeile, Vergleichsbalken AC gegen Bezug in Szenario-Notation mit Werten, Verlauf rechts) und *hoch* (Zahl,
  Δ-Zeile, Vergleichsbalken, Verlauf unten). In der Kachel zeichnet die Skizze ohne eigenen Rahmen (`o.bare`), nur der
  Status-Akzent links bleibt. Der Kacheltitel von `kpi` und `card` ist kleiner und ruhiger (Klasse `k-<kind>` an der
  Kachel), auch im PNG.
- **Farbschema** (Reiter Design, `appmode.js`): „Kitchen Basis“ oder „Firmenfarben“. Firmenfarben kommen aus einer
  Power-BI-Theme-Datei (`dataColors`, `background`, `foreground`, `tableAccent`), aus einer beliebigen Textdatei mit
  Hex-Werten (CSS, Text) oder aus einer eingefügten Liste. Zustand `design.scheme` und `design.brand { name, colors[],
  source, head?, accent? }`. Wirkung: Kopfband (erste Farbe, Schrift nach Kontrast), Akzent (erste kräftige Farbe mit
  mindestens 3:1 auf Weiß), native Visuals (`nativePalette: 'brand'`, Skizzen-Option `nativeColors`). Kopfband und
  Akzent lassen sich per Klick auf eine Farbe umstellen. Die Szenario-Notation der ChartKitchen-Skizzen bleibt
  unverändert. Export: `design.colors.brand { name, palette[], source, active }`; der Konverter nimmt die Palette als
  `dataColors` des Themes und für native Visuals (`native_palette()` in `mockup_to_pbir.py`).

## v0.7.1 (24.11.2026)

Vorlagen für das Ziel Fabric App, darunter eine Handy-Vorlage im Hochformat.

- **Fünf neue Vorlagen** (`TEMPLATES` in `catalog.js`, mit Feldbindungen auf das Demo-Modell):
  `app-phone` (Handy · Übersicht), `app-hub` (Start-Hub), `app-detail` (Übersicht mit Detail-Panel), `app-pnl`
  (GuV-Cockpit, nur ChartKitchen und P&L) und `app-monthly` (Monatsgespräch). Dazu zwei versteckte Bausteine
  (`app-phone-trend`, `app-phone-list`, `hidden: true`) für die Zusatzseiten der Handy-Vorlage.
- **Vorlagen mit Vorgaben** (`setup`): Eine Vorlage kann Canvas, Ziel und Rahmen setzen (`applyTplSetup`), Zusatzseiten
  anlegen, wenn das Projekt erst eine Seite hat, und ihre Kacheln mit vorhandenen Seiten verknüpfen (`applyTplAfter`,
  Start-Hub). Der Toast nennt, was gesetzt wurde; Strg+Z nimmt alles in einem Schritt zurück.
- **Kennzeichen in der Vorlagenauswahl** (`targets`, `form`): Handy, Fabric App, Power BI; das aktuelle Ziel ist
  hervorgehoben, die Handy-Vorlage zeigt ihre Vorschau im Hochformat.
- **Handy-Format** (`canvas.base`): 1080 × 1920 mit logischer Breite 400. `ui()` rechnet `Breite / base`, also Faktor
  2,7 statt 0,84; ohne `base` gilt 1280 wie bisher. `pixelgrid.js` bleibt unberührt, `uiComp()` gleicht Rahmenmaße
  und Ränder aus. Canvas-Vorgabe „Handy · 1080 × 1920“ (`1080x1920@400`). `a11y.js` prüft Mindestgrößen mit
  demselben Faktor: die vier Karten der Handy-Vorlage sind 472 × 261 px (Warnschwelle 432 × 243), auch mit Chip-Zeile
  bleibt es ohne Befund.
- **Tab-Leiste unten** (`chrome.navPos = 'tabs'`): bis zu fünf Seiten in der Fußleiste, im Entwurf, im PNG und auf der
  Bühne (Klick wechselt die Seite). Im Hochformat steht die Steuerleiste der Bühne rechts neben der Seite.
- **Export:** `canvas.base`, `canvas.form`, `zones.footer.navPosition: "tabs"` mit `tabBar`, `app.shell.resolution:
  "phone"`.
- **Geprüft:** Pixelraster (`checkLattice`) und `gridcheck` ohne Befund für alle fünf Vorlagen, Felder vollständig
  gebunden, im Ziel App keine nicht erzeugbaren Kacheln bei Handy, Hub und GuV-Cockpit (Detail-Panel und Monatsgespräch
  enthalten je eine Text-Kachel für den Kommentar).

## v0.7.0 (24.11.2026)

MockupKitchen als Workshop-Werkzeug, Design-Werkzeug und Vorlage für Rayfin-Apps. Hintergrund, Abgleich mit der
dwg cli und Vorschläge für weitere Funktionen: [`KONZEPT-APPMODUS.md`](KONZEPT-APPMODUS.md).

- **Zielmodus** (`S.target`, Export `meta.target`): Power BI, Fabric App oder Wireframe. Auswahl im Dialog „Neu“,
  über die Pille oben links und im Reiter Bericht. Fabric App setzt Burger-Menü, Kopfleiste 96 px bei Full HD und das
  12er-Pixelraster; Wireframe zeichnet in Grautönen. Modul `appmode.js` (`MK_APPMODE.applyTarget`).
- **Gespeicherte Filter** (`S.views[] = { id, name, filters }`, Reiter Zonen): Chip-Zeile unter dem Kopfband, eigene
  Zone `chips` (30 px bei 1280). Im Ziel Power BI erscheint der Hinweis „Achtung Lesezeichen“, im Export die Issues
  `BOOKMARKS_SAVED_FILTERS` und `BOOKMARKS_BURGER_NAV`.
- **Navigation im Burger-Menü** (`chrome.navPos = 'burger'`), zusätzlich zum Filter-Panel per Burger.
- **Bühne** (`stage.js`, `MK_STAGE`): Die Präsentation ist klickbar. Burger-Menü mit Seiten, gespeicherten Filtern
  und Slicern, Chips zum Wegklicken, Querfilter per Klick auf eine Kachel, Sprungziele, Doppelklick vergrößert,
  Steuerleiste unten, Tasten ← → M F R Esc. Gefiltert wird nur der Startwert der Skizzen (`MK_STAGE.shift`), der
  Zustand ist flüchtig und steht nicht im Export.
- **Typauswahl mit Schlagwort-Chips** (`MK_CATALOG.tagIds`, `tagsOf`): Zeit, Struktur, Abweichung, KPI, Tabelle,
  Anteil, Verteilung, Karte, IBCS-Notation, Nativ, Steuerung, Text und Bild. Im Ziel Fabric App zusätzlich „nur für
  das Ziel passende“; nicht erzeugbare Typen tragen ⚠ (`def.targets`).
- **Neue Typen aus ChartKitchen 1.57 und P&L 1.8.3** (63 statt 51): `stockflow`, `areastack`, `cumline`, `lineidx`,
  `scatpath`, `bubshare`, `ckpnl`, `ckmatrix`, `pnlmega`, `pnlbs`, `pnltree`, `pnlsankey`; `marimekko` hat jetzt den
  ChartKitchen-Modus `bars`. Feste Voreinstellungen je Typ in `ckFixed` bzw. `cvFixed`, wählbare in `CK_OPTS`.
- **Export:** `meta.target`, `zones.chips { views, bookmarks }`, `zones.header.burgerNav`, Block `app { shell,
  notBuildable }`, Issues `APP_SHELL_*`, `APP_NOT_BUILDABLE`. `meta.target` und `app` zählen nicht zum specHash, die
  Chip-Zeile über `zones` schon. Texte der neuen Teile in `i18n-app.js` (flache Schlüssel, nach `i18n.js` geladen).
- **KPI als ChartKitchen-Karte:** Der Konverter baut `kpi` mit Engine ChartKitchen als `cards` mit Trend statt als
  `ibcsKpiCard` (Schalter `--kpi-card ibcs` für den alten Weg). Das passt zur dwg cli, die KPI-Kacheln ebenfalls
  als ChartKitchen `cards` anlegt.
- **Für später:** Die dwg-Shell kennt weder Burger-Menü noch gespeicherte Ansichten; der Export nennt beides als
  Vorgabe. `dwg mockup import` liest `meta.target`, `app` und `zones.chips` noch nicht.

## Stand und Arbeitszweig (24.11.2026)

Der weitere Ausbau von MockupKitchen geschieht auf dem Branch **`feat/mockup-kitchen`**. Er setzt auf `origin/main`
(69b3ba1) auf und führt drei Stände zusammen, die vorher verstreut lagen:

- `origin/main` mit der dort veröffentlichten 0.6.0 (ChartKitchen 1.47: Streudiagramm mit Engine ChartKitchen,
  `chartKitchenProps`, selbst gehostete Schriften, gemeinsame Navigation),
- das lokale `main` mit 0.6.0 live, 0.6.1 und 0.6.2 (Live-/Agent-Modus, `live.js`, `mockup-live/`, Seitenrolle),
- `feat/mockup-pixelgrid` (Pixelraster als Modul, Abschnitt unten).

Die Versionsnummer **0.6.0 gibt es deshalb zweimal** mit verschiedenem Inhalt (online: ChartKitchen 1.47, lokal: Live-Modus);
maßgeblich ist jetzt 0.6.2 mit beidem. Entscheidungen beim Zusammenführen:

- Skizzen-Optionen laufen über `MK.sketchOpts()` (lokal); die ChartKitchen-Optionen (`ckSketchOpt`, online) fließen dort ein,
  Bildschirm, PNG-Export und Vorschau im Kachel-Reiter zeichnen also dasselbe.
- KPI-Verlauf: die Skizze beachtet beide Schalter, `o.spark` (kein Zeitfeld gebunden) und `o.trend` (Option `cardTrendChart`).
- Spec-Hash zählt Seitenrolle (≠ nav) und `chartKitchenProps`.
- Konverter: beim Zusammenführen blieb `kpi` mit Engine ChartKitchen zunächst `ibcsKpiCard`. **Entschieden am
  24.11.2026:** `kpi` wird als ChartKitchen `cards` mit Rolle `trend` gebaut (ab ChartKitchen 1.47). `ibcsKpiCard`
  bleibt als Schalter (`--kpi-card ibcs`, `MK_KPI_CARD=ibcs`); der Live-Runner setzt ihn vorerst selbst, bis ein
  Desktop-Lauf die ChartKitchen-Karte dort bestätigt hat.
- Nichts davon ist gepusht. Das lokale `main` und `feat/mockup-pixelgrid` bleiben unverändert stehen.

Tests auf diesem Stand: `pixelgrid-test` 49, `gridcheck-test` 8, `a11y-test` 30, `diff-test` 48, `fmtinfo-test` 37,
Skill `run_tests.py` 620 von 620. Nächster Schritt laut `KONZEPT-PIXELRASTER.md`: Stufe 2 (Einrasten beim Ziehen,
„Pixelgenau machen“, Skill wertet `canvas.pixel` aus).

**Basisbreite in `pixelgrid.js`** (29.11.2026): `zones(canvas, chrome, { base: 400 })` rechnet `k = Breite / base`
(Handy 2,7) statt `Breite / 1280`; dazu `kOf(width, base)` und `BASE = 1280`. Ohne `base` ist alles wie bisher,
MockupKitchen bleibt bei `uiComp()`. Gedacht für die dwg-Shell, die damit dieselben Handy-Maße rechnet (Kopf und
Tab-Leiste 151, Rand 52, Zwischenraum 32, Schritt 84). `pixelgrid-test` jetzt 56, einer davon gegen den `uiComp()`-Weg.

## Pixelraster als gemeinsames Modul (20.10.2026)

- **`pixelgrid.js`** setzt Stufe 1 aus `KONZEPT-PIXELRASTER.md` als reines Rechenmodul um: `zones()` (Raster als
  Standard, `{legacy: true}` = fester Rand wie 0.6.2, byte-gleich, Test über 384 Fälle), `solveMargins()`, `line()`
  (Ganzzahl-Brüche, BigInt), `place()` und `placeFrac()`, `layout()` (Baum und Grid im Pitch-Raum), `cellOf()` und
  `transfer()` (Seite pixelgenau in eine andere Auflösung), `slicerStack()`, `inside()`, `lines()`, `pixelBlock()`,
  Chrome-Vorlagen `MOCKUP_CHROME` und `DWG_CHROME`. Typen in `pixelgrid.d.ts`. Die API folgt der ersten dwg-Fassung
  (`dwg/layout/pixelgrid.mjs` der Showcase-Runde), damit deren Aufrufer und Tests unverändert bleiben.
- **Eine Quelle für zwei Werkzeuge:** MockupKitchen lädt die Datei per `<script>` vor `gridcheck.js` und `app.js`
  (`window.MK_PIXELGRID`). Die dwg cli (Repo Fabric-Apps-Demo) erzeugt daraus mit `dwg mockup build` ihr ES-Modul
  `dwg/layout/pixelgrid.mjs` (Inhalt unverändert plus Export-Zeilen) und holt `gridcheck.js`, `a11y.js` und den
  Konverter des Skills `mockup-to-powerbi` nach `dwg/mockup/vendor/`. Warum hier: MockupKitchen ist ein Browser-Tool
  ohne Build und kann nichts aus dem dwg-Repo laden; dwg hat schon den Weg „aus dem Kitchen-Repo bauen“ (`dwg visuals
  build`) und prüft per Manifest, dass niemand die geholten Dateien von Hand ändert. Änderungen also nur hier.
- **Rastermodus im Tool:** Design > Abstände > „Pixelraster“ (aus · 12er-Raster). Mit Raster lösen sich die Ränder
  (Basis 18), die Lesezeile zeigt Rand, Zwischenraum, Spalten- und Zeilenschritt; die Rand-Eingabe ruht. Zustand
  `S.pixel = {mode: 'lattice', n: 12}`, Export `canvas.pixel` und `visuals[].cell` (Brüche), beides ohne Einfluss auf
  den specHash. Standardprojekt FHD: KPIs 27/423/819/1215, 378 × 167, Hauptzeile 1038 + 510 wie im Konzept.
- **`gridcheck.checkLattice(rects, lat)`:** Befunde `OFF_LATTICE` (Kante 1 bis 3 px neben einer Linie j/12 bzw. j/24),
  `NOT_FLUSH` (Außenkante knapp nicht am Inhaltsrand), `OUTSIDE_CONTENT`. Freie Linien wie 1/5 bleiben erlaubt.
- **Tests:** `node assets/mockup/pixelgrid-test.js` (alle Tabellenwerte aus Abschnitt 3, Sweep 320 bis 4000 px),
  `node assets/mockup/gridcheck-test.js`. `a11y.js` exportiert für Node zusätzlich per `module.exports`.
- **Stufe 2** (Einrasten beim Ziehen, „Pixelgenau machen“, Skill-Seite mit Toleranz 0, NONINT, `--resnap`) ist seit
  v0.10.0 drin, siehe oben. Offen bleiben Split-Dialog mit „±1 px“-Badge und Mindestgröße 48k.

## v0.6.2 (stabiler Stand)

Führt den Live-Zweig (v0.6.0, v0.6.1) mit den Punkten aus dem Persona-Review (v0.5.5, v0.5.6) zusammen.

- **Seiten sortieren (v0.6.1, Kundenfeedback):** Reiter in der Seitenleiste per Ziehen umstellen; im Reiter „Seite" eine
  Liste „Alle Seiten" zum Ziehen, mit ↑/↓ für die Tastatur.
- **Seitenrolle:** je Seite *Navigation* (Standard), *Detailseite* oder *Drillthrough*. Detail- und Drillthrough-Seiten
  stehen nicht in Kopfband-, Fußleisten- und linker Navigation, tragen ein Abzeichen am Reiter und werden vom Skill in
  Power BI ausgeblendet (`visibility: HiddenInViewMode`). Export: `pages[].role` und `pages[].hidden`, Brief-Hinweis je
  Seite, Prüfung `DRILL_NO_SOURCE`. Der PBIR-Import liest ausgeblendete Seiten als Detail-, Drillthrough-Bindungen als
  Drillthrough-Seite. Im Spec-Hash zählt die Rolle nur, wenn sie vom Standard abweicht (gleiche Regel in `export.js`
  und `mockup_spec.py`, im Browser gegen Python nachgerechnet).
- **Zusammengeführt:** Botschaftszeile, Sortierung, Top-N und leere Kennzahl laufen über `tileGeom`/`sketchOpts`, damit
  Bildschirm, PNG, Vergleichsbild (Live) und Export-Analyse gleich rechnen. TMDL-Import: Modellname aus
  `database.tmdl`/`model.tmdl`, dann Projektname (Live), dann `*.SemanticModel`-Ordner, sonst Abfrage.

## v0.6 für alle (auch ohne Live-Modus)

Die Live-Oberfläche erscheint nur mit `?live=1` (Schalter, siehe `mockup-live/BETA.md`). Für alle Nutzerinnen und Nutzer
geändert hat sich nur, was die Skizze ehrlicher macht (Praxistest 02.10.2026, Befund B3):

- **KPI-Kachel (`kpi`):** Die Verlaufslinie erscheint nur, wenn das Zeitfeld (Rolle „Zeit (Sparkline)") gebunden ist. Ist
  nur die Hauptkennzahl gebunden, gibt es keine Linie, so wie Desktop es zeigt. Ohne jede Bindung bleibt die
  Platzhalter-Skizze mit Linie. Ohne gebundenen Bezug gibt es weiter keine Δ-Zeile.
- **Tacho (`gauge`):** Die Zielnadel erscheint nur mit gebundenem Ziel.
- **Spec:** neues Feld `display.drawn.sparkline` (`true`/`false`); der Konverter setzt daraus `showSparkline` der
  KPI-Karte (`ibcsKpiCard`).

## v0.4 (erstes Nutzer-Feedback)

- **Skizzen:** Δ-Ebene in `varint` als echte kumulierte Brücke (`deltaBridge()`, Verbinder, Labels, Σ-Spalte); Balkenbreiten
  zentral über `colGeom()/rowGeom()`; Optionen `palette` (`teal` Standard = ChartKitchen-Farben `#1E8F9E/#D64541`, `ibcs` =
  Grün/Rot), `ink`, `dark`, `paper` (Kachelgrund); keine globalen Farbkonstanten mehr (`theme(o)`); neuer Typ `pnl`.
- **Custom Visuals:** Engine `custom` mit `customVisual {name, guid, map}` im Katalog; `gantt` → `dataKitchenGantt`
  (Rollen task/start/end/phase), `pnl` → `pnlByDatenWG` (levels/ac/py/pl/fc/rowType, Referenz-Measures nach Namen auf
  py/pl verteilt). GUIDs aus den `pbiviz.json` im Repo. Export: `visuals[].customVisual.buckets`, Badge „CV".
- **Design:** Palette-Umschalter, eigene Farben für Seite (`pageBg: custom` + Hex), Kachelgrund, Schrift und Kopfband
  (`header: custom` + zwei Farben). Dunkler Kachelgrund schaltet Skizzen und PNG-Renderer auf helle Schrift.
  Export: `design.variancePalette`, `varianceColors`, `colors{…}`, `darkMode`.
- **Demo-Modelle:** fünf typische Modelle (Controlling, Sales, HR, Online-Marketing, GuV) über `CAT.demoModels`, Auswahl
  im Modell-Panel; `S.demoId` merkt sich die Wahl.

- **Darstellungsvarianten je Kachel (v0.4.1):** Checkbox *Small Multiples* (Zusatzrolle „Small Multiples nach", Skizze als
  2×2/3×2-Raster über `MK_SKETCH.small`, Export `analysis.smallMultiples.field`) und *Achse per Feldparameter* (Achsenrolle nimmt
  bis zu acht Felder, Name des Parameters, Export `analysis.fieldParam {name, role, fields}`); Rollen je Kachel über
  `CAT.rolesFor(def, v)`. Issues `SM_NO_FIELD`, `FIELDPARAM_FEW`.
- **Native Klassiker (v0.4.1):** `ncolumn`, `nbar`, `nline`, `ndonut` (Gruppe „Native Klassiker & Sonstige") ohne
  Szenario-Notation (`plain: true` → Skizze mit Szenario AC), Rollen Kategorie/Legende/Werte, Donut-Skizze `S.donut`.
- **ChartKitchen 1.47 (v0.6.0):** *Streudiagramm / Bubble* hat jetzt die Engine ChartKitchen (`CK_MODE.scatter = 'scatter'`, Vorgabe für neue Kacheln; native `scatterChart` bleibt Alternative, gespeicherte Kacheln behalten ihre Engine). Rollen-Schlüssel `x`, `y`, `size` bleiben, beschriftet als X-Achse, Y-Achse · AC und Blasengröße; der Skill bildet sie auf `xValue`, `actual`, `bubbleSize` ab. *KPI-Kachel:* das optionale Zeitfeld (Schlüssel `category`) heißt „Trend (Zeit)" und geht im Skill in die ChartKitchen-Rolle `trend`. *ChartKitchen-Optionen* je Kachel (Klappgruppe im Reiter „Kachel", nur bei Engine ChartKitchen, Katalog `CK_OPTS`): KPI Mini-Chart Sparkline/Säulen/aus und Kartenwert letzter Wert/Summe, Brücke Ausrichtung automatisch/Balken/Säulen, Scatter Quadranten Mittelwert/Median/aus. Zustand `v.ckProps` (nur bewusst gewählte Werte), Export `visuals[].chartKitchenProps` mit aufgelösten Werten, nur bei Engine `ck` (zählt zum specHash, nur wenn vorhanden), AGENT-BRIEF-Zeilen „ChartKitchen-Optionen" und „ChartKitchen-Rollen", Stände vergleichen erkennt die Optionen. *Skizzen* folgen der Wahl: KPI mit Sparkline oder Säulen, ohne Zeitfeld ohne Verlauf; Brücke waagerecht (`auto`/`bars`, wie ChartKitchen) oder als Säulen-Kaskade; Scatter mit Quadranten-Kreuz (Ø/Md) und Blasen nur mit gebundener Größe. Ohne diese Optionen sind alle Skizzen byte-identisch zu 0.5.6.
- **Sofort-Punkte aus dem Persona-Review (v0.5.6, `REVIEW-2026-10-09.md`):** *Skizze* zeigt Sortierung und Top-N aus dem Analyse-Block (Balken, Kombi, Bullet, Punktdiagramm, Tabelle, Varianzen, native Balken/Säulen; Top-N wählt wie der Konverter nach dem Wert), die Kernaussage als Botschaftszeile unter dem Titel (Bühne, Präsentation, PNG), eine KPI-, Karten- oder Tacho-Kachel ohne Kennzahl zeigt „?" und „Kennzahl fehlt" statt einer Zahl, die Legende von `bars` nur gezeichnete Szenarien (R7, R16). *Bedienung:* Eine gewählte Kachel holt den Reiter „Kachel" nach vorn (R8); Doppelklick auf Kopfband, Filter und Fußleiste öffnet die Zonen wieder, das Zahnrad ist dauerhaft sichtbar (R9); Teilen, Entfernen, Tauschen, Rollen setzen und entfernen und der Wechsel der Umsetzung melden sich mit Namen und Knopf „Rückgängig", Strg+Z und Strg+Y sagen, was sie zurücknehmen, die Undo-Knöpfe sind ohne Verlauf deaktiviert. *Hilfe:* Tooltips an allen Bedienelementen, Analyse-Feldern, Datenrollen, Szenario-Optionen, Umsetzungen und Badges; Hilfe-Abschnitt „Begriffe", Verbinden und Rand-„+" erklärt, vollständige Tastaturliste, F1 und ? öffnen die Hilfe. *Export:* Der Dialog öffnet auf dem Prompt; Seitenbilder ohne Feldnamen und Notizsymbole, zwei Schalter blenden sie ein. *Modell:* Name aus `database.tmdl`/`model.tmdl` oder dem `*.SemanticModel`-Ordner, sonst Abfrage, per Klick änderbar (R20); Formatklartext liest `+`/`-` als Vorzeichen statt als Einheit (R22, `fmtinfo-test.js`). *Skill:* Ladetexte und Demo-Modelle werden in `te -m` zum Platzhalter `<Modell>.SemanticModel` mit Hinweis, Namen ohne Endung bekommen `.SemanticModel`. Favicon eingebunden.
- **Fixes aus dem Persona-Review vom 09.10. (v0.5.5, `REVIEW-2026-10-09.md`):** *R1* Die Namensregel für die Szenario-Rollen des GuV-Visuals griff seit v0.4 nie (in `catalog.js` standen Backspace-Steuerzeichen statt `\b`), Referenzen wurden der Reihe nach verteilt und BU landete als Vorjahr im Bericht. Jetzt Lookarounds auf Buchstaben (erkennt auch `PL2`, `FC1` bis `FC3`, `AC_PY`, nicht mehr „Monthly“ oder „Supply“), eine geratene Zuordnung meldet der Export als `CV_ROLE_GUESS`, und `mockup_to_pbir.py` warnt bei alten Exporten mit vertauschten Buckets. *R2* `render-png.js` benennt Seitenbilder wie `export.js` und der Skill (`page-1-Ubersicht.png`), die PowerPoint des Skills bettet sie wieder ein; alte Namen findet `mockup_to_docs.py` weiterhin. *R3* `meta.specHash` ist aus der Spec nachrechenbar, `--validate` prüft ihn; reine Protokoll-Angaben im Steckbrief (bestätigt, Owner, Quelle, Zielwert, Notiz, DAX-Kommentar, offene Frage) zählen nicht mehr zum Bau-Hash. *R4* Kacheltypen ohne Referenz-Rolle exportieren keine Δ-Basis und Δ-Art mehr, Typen ohne Kennzahl-Rolle (Slicer) keine Polarität; der AGENT-BRIEF schreibt sie dort nicht mehr hin. Das ändert den Hash solcher Kacheln einmalig. *R5* „Neu“ behält das geladene Modell (vorher wurde ein TMDL-Import still durch das Demo-Modell ersetzt).
- **Verbinden hält die Achsen (v0.5.4, Tester-Feedback):** Ist eine Seite ein verschachtelter Baum (Spalten mit Zeilen oder umgekehrt), überführt ein Klick auf „+" sie zuerst pixelgenau in ein echtes Raster (`pageToGrid`, Spuren über `MK_PBIR.solveRects`, höchstens 2 px Versatz beim Umstellen) und verbindet dann die beiden Zellen am „+". Damit geht Verbinden waagerecht und senkrecht über Gruppengrenzen hinweg, und keine andere Kachel verschiebt sich. Lässt sich die Seite nicht exakt als Raster darstellen, bleibt das bisherige Verhalten.
- **DAX im Kennzahlen-Steckbrief (v0.5.3):** Der TMDL-Import liest die DAX-Formel von Measures und berechneten Spalten (einzeilig, mehrzeilig, ```-Blöcke), dynamische Formate und den Anzeigeordner. Der Steckbrief zeigt Formel, Beschreibung und das Format in Klartext mit Beispiel (Modul `fmtinfo.js`, `MK_FMTINFO.describe`), dazu ein Kommentarfeld zu Berechnung und Beschreibung und die gewünschte Darstellung. Export: `fields[].expression/formatDescription/formatWish/formatWishString/daxComment` u. a.; Brief und Workshop-Doku bekommen den Abschnitt „Definitionen und Kommentare" mit DAX-Codeblöcken.
- **Review-Fixes (v0.5.2):** 43 Befunde aus `REVIEW-2026-09-25.md` behoben, in fünf Gruppen. *Modell und Felder:* Szenario-Wechsel meldet eine unpassende Referenz-Kennzahl und bietet im Panel Tauschen, Szenario übernehmen oder Δ-Basis automatisch an, die KPI-Skizze folgt der gebundenen Referenz, Export-Issue `SCENARIO_REF_MISMATCH` (B2, B13); gebundene Felder, die nach einem TMDL-Neuimport fehlen, stehen rot in der Gruppe „Fehlt im Modell" und gehen als `missing: true` mit Issue `FIELD_NOT_IN_MODEL` in den Export (B3); ein neues Feld in einer unbekannten Tabelle fragt nach (Tippfehler oder neue Tabelle), `newFields[].newTable`, Issue `NEW_FIELD_NEW_TABLE` (B26); Abbrechen des Rollen-Menüs legt nichts ab, Esc schließt es (B15, B36). *Barrierefreiheit und Darstellung:* Fokusfang in offenen Dialogen mit sichtbarem Fokusring, Esc zum Abwählen lässt den Fokus auf der Seite (B4, B42); alle Dialoge mit `aria-labelledby`, Icon-Buttons mit `aria-label` (B29, B30); „Export für Claude Code" mit AA-Kontrast (B43); Kacheltitel und Eyebrow auf dunklem Kachelgrund lesbar, Kontrasthinweis im Design (B5); Hinweis „Bitte am Desktop öffnen" auf Handy-Breite, Topbar bei 1280 und 1366 px in einer Zeile, Zoom-Anzeige frei (B6, B38, B39); Notiz-Popup nicht mehr gequetscht oder abgeschnitten (B47). *Raster:* Greifen eines Zwischenraums zieht die Spur, verbunden wird erst per Klick (B17); „Rand anpassen" nur bei Bedarf, übersetzt, mit Wert im Label, Rückfrage für alle Seiten und Neuprüfung aller Seiten (B10, B21); bewusst gesetzte Spaltenbreiten gelten nicht mehr als „fast gleich" (B23); „Inhalt neu aufteilen" fragt, bevor Visuals wegfallen, und weist ungültige Werte ab (B16, B32); das Rand-„+" hält die Mindestgröße der Kacheln ein (B49). *Export und Vergleich:* eine Versionskonstante `MK_VERSION` in `app.js` für Kopfzeile, `meta.version`, AGENT-BRIEF und WORKSHOP-DOKU (B7); Export-Dialog nennt je Seite native und ChartKitchen-Visuals und erklärt leere `pbir-visuals`-Dateien (B1); Text-Kacheln nicht mehr als `textbox` in der Tool-Datei (B25); Kopieren meldet eine verweigerte Zwischenablage (B33); Markdown-Exporte mit sauberer Verhaltenszeile, Seitennamen in den Hinweisen und entschärftem Nutzertext (B34, B35, B50); Stände vergleichen erkennt Kachel-Ecken und weitere Design-Felder, spricht Fachsprache statt interner Werte, übersteht Seiten-Umbenennungen und setzt Anführungszeichen je Sprache, Node-Test `diff-test.js` (B44, B45, B46, B41). *Texte und Sprache:* Öffnen fragt mit „Speichern und öffnen" und „Verwerfen und öffnen" (B8); Text-Kacheln zeigen ihren Inhalt in Canvas, Präsentation und PNG (B14); der Sprachwechsel übersetzt unveränderte Standardtexte und das Demo-Modell samt Bindungen, auch in PNG und Visual-Picker (B27, B28, B40, B11); der erste Klick nach dem Tippen in eine Notiz geht nicht mehr verloren (B12); Tooltip von „Neu" beschreibt die Startseite (B37); Verlauf mit 200 Schritten und ehrlicher Meldung am Ende (B48). Offen für das Konzept Pixelraster: B18 bis B20, B22, B31; B24 bleibt offen, B9 ist so gewollt.
- **Fix „Ausrichten" (v0.5.1):** Die Überführung Baum → Raster legte Zeilen mit weniger Kacheln in die ersten Spalten (Löcher, Hauptdiagramm der Standardvorlage schrumpfte von 2/3 auf 1/4). Jetzt: jede Linie wird in Pixeln ausgelegt, Spalten entstehen zwischen den Zwischenräumen aller Linien (Abstand < 1,2 % bzw. 3 px → zusammengelegt), Spurgewichte = Spurbreiten in px. Ergebnis in allen Vorlagen: keine Löcher, Kacheln bleiben auf ±1 px, nur fast fluchtende Kanten werden bewusst zusammengezogen.
- **Pixelgenau prüfen (v0.5.0):** Modul `gridcheck.js` (`MK_GRIDCHECK.check/snap/marginFix`, Node-testbar). Knopf unter Seite → Raster und „⌗" in der Fußleiste der Bühne: Befunde je Seite (Kanten, die um 1 bis 3 px auseinanderliegen; Zwischenräume ≠ g px; fast gleiche Spuren; Pixelrest am Rand; Teilungsbaum), „Ausrichten" überführt regelmäßige Bäume aus Vorlagen ins Raster und gleicht Spuren an, „Rand anpassen" verschiebt Rand und notfalls Zwischenraum um 1 bis 2 px, damit gleiche Spalten und Zeilen ohne Rest aufgehen. Export-Issue `LAYOUT_NOT_PIXEL_PERFECT` (info) je Seite mit Abweichungen.
- **Echtes Raster (v0.4.9, Nutzer-Feedback):** „Inhalt neu aufteilen" legt einen Layoutknoten `grid` an (`cols[]`, `rows[]` als Spurgewichte, `children[] = {r, c, rs, cs, node}`). Spuren werden einmal berechnet, damit alle Zellen einer Spalte bzw. Zeile exakt fluchten; Zwischenraum ziehen ändert die ganze Spur; Verbinden über „+" waagerecht und senkrecht hält das Raster ein (nur Nachbarn gleicher Höhe bzw. Breite, sonst Hinweis); Teilen einer verbundenen Zelle stellt die Zellen wieder her; „+" am Rand legt eine Spur an. Vorlagen bleiben Bäume (`split`). Export `layoutTree` kennt `{grid, cells}`. Behoben damit: willkürliches Verbinden, nur waagerecht, Zwischenräume verschiedener Zeilen nicht auf einer Linie.
- **Rechtes Panel aufgeräumt (v0.4.8):** Kachel-Reiter mit Klappgruppen Darstellung, Analyse (zu, Badge „n gesetzt“) und Workshop (offen, Badge Priorität); Canvas, Abstände und Standard-Szenario von „Seite“ nach „Design“ (Gruppen Canvas, Kacheln & Flächen, Farben, Typografie, Barrierefreiheit zu); „Stände vergleichen“ ans Ende von „Bericht“; Zonen als Klappgruppen (Zahnrad/Doppelklick klappt auf). Zustand der Gruppen liegt in `localStorage` (`mockupkitchen.panels.v1`), Inspector-Gruppen über `grp(key, title, inner, default, badge)`.
- **Beispielwerte, Farbschema, Vergleich (v0.4.7):** Kachel-Fenster mit Box „Beispielwerte" (Kategorien, Werte, Vergleich als Text, `v.samples`, Export `visuals[].samples {categories, values, refValues}`), Skizzen zeigen die Namen und formatierte Zahlen; Design „Farbschema native Visuals" (`design.nativePalette` neutral/pbi/kitchen, Vorgabe neutral); Reiter „Bericht" → „Stände vergleichen": gespeicherte Datei oder Export gegen den aktuellen Stand (`diff.js`, `MK_DIFF.compare`), Dialog + Markdown-Kopie; Tooltip an Kacheln erklärt Tauschen per Drag.
- **Einfügen am Rand, neue Slicer-Arten (v0.4.6):** „+" an den vier Seitenrändern fügt eine Kachel auf der obersten Ebene ein und verteilt alle Kacheln dieser Ebene gleich (aus 2 gleichen werden 3 gleiche; `MK.insertEdge(side)`); Slicer-Arten `relative` (relatives Datum, `data.mode = Relative`) und `button` (Button-Slicer = `advancedSlicerVisual`), im Skill mit pbir am Testbed verifiziert.
- **Skizzen näher an ChartKitchen und Power BI (v0.4.5):** `sketches.js` überarbeitet (53 Skizzenarten, Node-Matrix 13.804 Renderings): Varianzanalyse mit drei Ebenen (Δ%, Δ-Brücke, Säulen AC/FC vs PL), Kombi, Tabelle, KPI-Kacheln; native Klassiker mit eigenem Look (`ncolumn`, `nbar`, `nline`); GuV-Skizze mit Darstellungsmodi (`mode: full|acref|dall|acpydpy|acpldpl|dpct`, `treeCard`, `density`); Skizzen übernehmen `fontScale`/`fonts` aus der Typografie und den dunklen Kachelgrund. Fix: Barrierefreiheits-Check warf bei Fußleisten-Navigation einen Fehler.
- **Typografie, Filter, Barrierefreiheit (v0.4.4):** zentrale Schriftgrößen im Design-Reiter (`design.typo {scale,title,sub,chart}`,
  Basis 1280 px, skaliert mit der Seite; CSS-Variablen `--fs-title/--fs-sub`, Skizzen-Option `fontScale`/`fonts`), je Kachel
  übersteuerbar (`visual.typo.scale`, Kachel-Fenster). Filterbereich: Überschrift auto/immer/nie mit eigenem Titel, Freitext,
  Slicer-Art je Feld (dropdown, list, tile, between, date, search) mit Glyphe auf der Seite; Export `zones.filter.heading/text`,
  `slicers[].type`, `design.typography`, `visuals[].typography`. Reiter „Rahmen" heißt „Zonen". Modul `a11y.js`
  (`MK_A11Y.check/summary/guide/renderList/renderGuide`, Node-Test `a11y-test.js`): Kontrast, Schriftgrößen, Kachelgrößen,
  fehlende Titel, Dichte, Lesereihenfolge, Navigation, Slicer-Namen; Ergebnis im Design-Reiter und als `A11Y_*`-Issues im
  Export. Neue Projekte starten in Full HD (1920 × 1080).
- **Layout und Zonen (v0.4.3):** gleiche Kachelbreiten (Pixelrest an den Rand), Nachbarn verbinden über „+" im
  Zwischenraum (`mergeGutter`), Zahnrad je Zone und Doppelklick auf Kopfband/Filter/Fußleiste öffnen den passenden
  Abschnitt im Reiter „Rahmen" (`openFrameSection`), Seitennavigation im Kopfband, in der Fußleiste oder aus
  (`chrome.navPos`, Export `zones.header.navPosition`, `zones.footer.nav`).
- **Kachel-Fenster (v0.4.2):** Button „Notiz & Einstellungen" oben im Inspector (Taste N) öffnet einen Dialog mit Titel,
  Priorität, Status, offener Frage, großer Notiz, Verhalten (Drill-down, Cross-Filter, Drill-through-Ziel) und
  Darstellung (Small Multiples, Feldparameter). Export `visuals[].interaction {drillDown, crossFilter, drillThrough}`,
  Brief-Zeile „Verhalten: …". Tooltips von Öffnen/Speichern erklären den Weiterarbeiten-Weg (.mockup.json).
- **Kopfband (v0.4.1):** Seitennavigation abschaltbar (`chrome.header.navOn`, Export `zones.header.navOn`);
  Pille „← Knowledge Kitchen" unten links (im Präsentiermodus ausgeblendet).

## v0.3 (Roadmap aus dem Sechs-Personen-Review, `REVIEW-2026-09-18.md`)

- **Spec v3:** stabile Visual-IDs (`mk_<Knoten-ID>`), `meta.specHash`, `report` (Berichtskopf), `analysis` je Kachel
  (Polarität, Δ-Basis/-Art, Einheit, Anzeige-Einheit, Dezimalen, Sortierung, Top-N, Zeitgranularität, kumuliert,
  Skalengruppe, Kernaussage), `workshop` (Priorität, Status, offene Frage), `content` bei Text/Button, `fields`
  (Steckbrief je gebundenem Feld: Alias, bestätigt, Owner, Quelle, Ziel, Einheit, Anmerkung), `links[].drillField`,
  `slicers[].default`, strukturierte `issues[]`.
- **Tool:** Reiter „Bericht" (Zielgruppe, Ziel, Entscheidung, Version, Datenstand, Teilnehmende, Sprache), Fragestellung
  je Seite, Rollenmenü statt Raten bei mehrdeutiger Feldzuweisung, Klick-Fallback (Chip anklicken → gewählte Kachel),
  Kacheln per Tastatur (Tab/Enter), Präsentiermodus (Taste P, Panels weg, Zoom ~100 %), Undo/Redo-Buttons,
  gegenskalierte Editier-Controls, rote Markierung leerer Pflichtrollen, Anti-Pattern-Überzug (Kreis, Tacho),
  Engine-Whitelist (Typen ohne ChartKitchen-Modus bekommen keine ck-Engine), Steckbrief per Doppelklick auf ein Feld.
- **Skizzen:** `polarity`, `scenarios`/`deltaBasis`, `lang`, `unit`, `antiPattern` als Optionen.
- **Export:** Seitenbilder als PNG (`render-png.js`), Native Visuals mit leeren Pflichtrollen werden nicht mehr in
  `pbir-visuals` geschrieben, Text-Kacheln tragen `content`.
- **Sprache:** `i18n.js`, Umschalter DE/EN; Skizzen-Beschriftungen und Export-Dokumente folgen `S.lang`.
