# AGENT-GUIDE · P&L Statement byDatenWG

**Zielgruppe: KI-Agenten** (Claude, Copilot, Cursor, GPT …), die Power-BI-Berichte
mit diesem Visual bauen, konfigurieren oder debuggen. Diese Datei macht das
Visual maschinen-konfigurierbar: exakte Property-Namen fürs PBIR-Authoring,
Datenvertrag mit Semantik, versteckte persistierte Zustände und die bekannten
Fallen. Menschen lesen besser [README.md](README.md) und
[QUICKSTART.md](QUICKSTART.md); die maschinenlesbare Quelle der Wahrheit ist
[capabilities.json](capabilities.json), die Pane-Texte stehen in
[src/settings.ts](src/settings.ts) und `stringResources/<locale>/resources.resjson`.
Geometrie und Notation des Mega-Tables: [SPEC-MEGATABLE.md](SPEC-MEGATABLE.md).
Vorbild dieser Datei: `../ibcsInspiredChartDeck/AGENT-GUIDE.md` (ChartKitchen).

Stand: **1.13.0.0** (22.12.2026). Bei Versionssprüngen: CHANGELOG.md zuerst lesen.

## Steckbrief

| | |
| --- | --- |
| GUID | `pnlByDatenWG3F9A7D2C51E64B08A1C4E7F0B92D6358` |
| visual.json `visualType` | GUID wie oben (Import ersetzt ältere Version automatisch) |
| Paket | `dist/pnlByDatenWG3F9A7D2C51E64B08A1C4E7F0B92D6358.1.13.0.0.pbiviz` |
| API | `powerbi-visuals-api` 5.11 |
| Datenfenster | `dataReductionAlgorithm window 30000` Zeilen; weitere Segmente lädt das Visual per `fetchMoreData` nach (Ladebalken + „≈" an Summen, bis alles da ist) |
| Fähigkeiten | Tooltips (default + canvas) · Tastaturfokus · Landing Page · Multi-Visual-Selektion · `supportsHighlight: true` (1.7: nur der Sankey zeigt eine Markierung anderer Visuals im Gesamt, alle anderen Ansichten verhalten sich wie gefiltert — Falle 22) |
| Lizenz | MIT · keine externen Calls, kein Storage, keine Telemetrie (einzige Ausnahme: der Knopf „📖 Doku öffnen" im Hub ruft auf Klick `host.launchUrl` mit der Doku-Seite auf — nur Bearbeitungsmodus) |

## Feld-Rollen (Datenvertrag)

Interne Rollennamen für PBIR (`projections`) — je Rolle max. 1 Feld, `levels` max. 8:

| Rolle (intern) | Kind | Semantik + Fallstricke |
| --- | --- | --- |
| `levels` | Grouping | Sternschema L1..Ln (Reihenfolge = Hierarchie). **Primärer Modus.** Ragged: leere tiefere Ebene oder Wiederholung der vorigen beendet den Pfad. Gleiche Pfade werden aggregiert |
| `account` | Grouping | Konto-ID (Key), eindeutig + stabil. Pflicht im Parent-Child-Modus; im Level-Modus optional (Blatt-ID). Ohne `levels` und `account` zeigt das Visual im Bearbeitungsmodus den Start-Hub (1.3; `emptyState.mode`) |
| `accountName` | Grouping | Anzeigename. Ohne ihn heißt das Blatt wie die letzte gefüllte Ebene |
| `parent` | Grouping | Parent-ID → Parent-Child-Modus (gewinnt, wenn zusätzlich `levels` gebunden ist) |
| `ac` | Measure | AC (Pflicht) |
| `py` / `pl` / `fc` | Measure | PY / PL / FC je Periode |
| `period` | Grouping | Monat/Periode — schaltet Sparklines, MTD/YTD-Blöcke, `secondBlock` frei. Formate: `2026-03`, Datum, Monatsnamen deutsch/englisch (lang/kurz), `1..12`, **1.8:** Jahre `2021` (vierstellig 1900 bis 2200, chronologisch sortiert; ROI-Baum 11A); Fiskaljahr → `columns.periodSort = data` |
| `colCategory` | Grouping | **1.2** Spalten-Kategorie (max. 1), nur klassische Tabelle: der Spaltensatz des YTD-Blocks (sonst des ersten) wiederholt sich je Kategoriewert (Segment, Quartal …) mit Gruppen-Kopf, danach der Block als „Gesamt". Jede Kategorie rechnet ein eigenes Modell (Formeln, Margen), Monate auf den Kalender des Gesamtmodells gelegt; einheitlicher Δ-Maßstab; max. 24 Werte (Rest → Fußnote). Mega-Table/Balken/Waterfall ignorieren die Rolle (Hinweis im Bearbeitungsmodus). **1.11:** mit `columns.megaCategory` wiederholt auch die Mega-Tabelle ihren YTD-Block (sonst den letzten) je Kategoriewert (Falle 38). Measures müssen additiv sein (Gesamt = Σ Kategorien, wie bei der Periode) |
| `rowType` | Grouping | `Account` · `Subtotal` · `Formula` · `KPI` · `Separator` (Groß/klein egal). KPI = Margenzeile (%-Anzeige mit `pctDecimals`, Δ in pp, kein Δ%). **1.7:** dazu in derselben Zelle das Token `stock` (Aliasse `bestand`, `balance`, `stichtag`, `point`; Stand am Periodenende), `opening` (`anfangsbestand`, `eröffnung`, `open`, `begin`; Stand am Periodenanfang) oder `flow` (`fluss`, `bewegung`, `movement`), getrennt durch Leerzeichen, Komma, Semikolon oder `\|` — z. B. `Account stock`, `Formula; stock`, `Account opening`. Zellen ohne Token liest das Visual wie vor 1.7 (Falle 20). **1.8:** Zahlformat einer KPI-Zeile per Token `factor` (`faktor`, `times`, `multiple`, `×`; z. B. Kapitalumschlag 1,3, Δ als Zahl mit Vorzeichen), `amount` (`betrag`, `absolute`, `currency`; skaliert wie ein Betrag, mit Einheit) oder `pct` (Standard), z. B. `KPI factor`. Auf anderen Zeilen wird das Token ignoriert (Falle 28). **1.11:** `davon` (Aliasse `thereof`, `ofwhich`, `of-which`, `darunter`, `うち`) macht eine Konto- oder Summenzeile zur davon-Zeile (Teil der Elternzeile, nie summiert, Falle 36); `neutral` (`neutr`, `wertneutral`) bewertet ihre Abweichung weder gut noch schlecht (Falle 39). Beide auch allein in der Zelle (`davon` = `Account davon`) |
| `formulaDef` | Grouping | für Formula/KPI: `[EBITDA]/[Umsatz]`, `+ - * /`, Klammern; Verweis per eindeutigem Zeilennamen, Formel-auf-Formel erlaubt, Zirkel → Fehler an der Zeile |
| `signConvention` | Grouping | Rechenvorzeichen: Erlös `1`, Kosten `-1` (Subtotal = Vorzeichen × Σ Kinder). Ungebunden zählt jede Zeile als Ertrag; der Bearbeitungsmodus zeigt dann einen Hinweisstreifen (Falle 42) |
| `displayInvert` | Grouping | Kosten positiv anzeigen (Anzeige ≠ Rechnung) |
| `varianceInvert` | Grouping | Gut/schlecht drehen. **Nicht** auf Kostenzeilen mit `SignConvention = -1` setzen: deren Δ ist über das Rechenvorzeichen schon richtig bewertet, ein zusätzliches Drehen färbt eine Kostenüberschreitung fälschlich günstig. Nur für Zeilen mit +1, bei denen „mehr“ schlecht ist |
| `sortOrder` | Grouping | Reihenfolge innerhalb des Elternknotens |
| `comment` | Grouping | Kommentar je Zeile → Marker ①② + Fußnote |
| `filterInfo` | Measure (Text) | Filterkontext-Text für die Filter-Fußzeile (`titleBlock.filterFooter`) — Berichtsfilter sind für Custom Visuals unsichtbar |
| `reportMonth` | Measure (Text oder Zahl) | **1.9** Berichtsmonat, z. B. `SELECTEDVALUE` einer eigenen Monatstabelle (getrennter Slicer, die Periodenachse behält alle Monate). Gebunden und nicht leer gewinnt die Rolle vor `columns.reportMonth`; der erste nicht leere Wert zählt. Aufgelöst wie `reportMonthFixed` (Periodenschlüssel `2026-11`, Monatsname, `1..12`, dazu `202611`, `20261130`, `11.2026`). Ein Datums-Measure lässt die Rolle nicht zu (`requiredTypes` kennt kein Datum): `FORMAT ( …, "yyyy-MM" )` oder `YEAR ( … ) * 100 + MONTH ( … )` liefern. Kein Treffer: Rückfall auf den Standard-Berichtsmonat plus Hinweis (Falle 31). Wie bei `filterInfo` muss das Measure für Konto/Periode-Kombinationen ohne Fakten BLANK liefern (Wächter-Muster unten), sonst entstehen Geisterzeilen und zusätzliche Perioden |
| `scaleMax` / `scaleVarMax` | Measure (Zahl) | **1.10** Skalen-Maximum für Werte bzw. Δ (K1, gleiche Namen und Bedeutung wie ChartKitchen 1.60). Gebunden mit einem Wert über 0 gewinnt der **größte** Wert der Abfrage vor `numbers.fixedMax` bzw. `fixedVarMax` (auch wenn er kleiner ist), leer oder ≤ 0 ohne Wirkung. Nicht im Fingerprint: ein Slicer, der den Wert ändert, zeichnet neu, ohne das Modell neu zu bauen (Auswahl bleibt). DAX-Muster und Fallen in Falle 35 |
| `fcFy` / `plFy` | Measure | FY-Ausblick: AC&FC Gesamtjahr / PL Gesamtjahr (Skalar, auf jeder Monatszeile wiederholt — das Visual nimmt den ersten Wert, ab 1.13 je Spalten-Kategorie einen und summiert sie). Schaltet den FY-Block frei (Mega `blockKind = fy`, 12G). **1.7:** für Bestände ist der Wert der Endstand (Dezember), für Anfangsbestände der Stand am Jahresanfang — nie die Summe. Ohne gebundene FY-Rollen nimmt ein Modell **mit Beständen** den FY-Ausblick aus den Monatsreihen (Bestand: FC- bzw. PL-Endstand; Fluss: AC bis zum Ist-Monat + FC-Rest bzw. Σ PL) und bietet den FY-Block an |

Reihenfolge = Feldliste seit 1.2 (Ebenen → Schlüssel → AC · PY · PL · FC → Periode → Spalten-Kategorie → Spezialrollen → Filter-Info → 1.9 Berichtsmonat → 1.10 Skalen-Rollen → FY). Das Visual liest jede Spalte über ihre **Rolle**, nie über die Position.

**Vorzeichen-Dreierlogik:** SignConvention (rechnen) · DisplayInvert (zeigen) ·
VarianceInvert (bewerten) sind unabhängig. Typische Kostenzeile: `SignConvention -1` · `DisplayInvert true` · `VarianceInvert false` (so rechnen Engine-Tests und Pharma-Demo). **Warnung:** `-1` zusammen mit `VarianceInvert true` dreht die Bewertung doppelt — eine Kostenüberschreitung würde als günstig gefärbt.

**DAX-Regel:** Measures, die für nicht existierende Konto/Perioden-Kombinationen
non-blank liefern (`COALESCE(x,0)`, `+0`), erzeugen Geisterzeilen und
Kreuzprodukte. Wächter-Muster: `IF(COUNTROWS('Fakt') > 0, …)`.

## Modus-Wahl

| Aufgabe | Weg |
| --- | --- |
| GuV / Statement lesen, Spalten-Presets | Ansicht Tabelle (klassisch), `columns.preset` |
| IBCS-Tabelle T01–T04, 12A/12G/12H | Ansicht Tabelle + `columns.template` (Mega-Table) |
| Struktur der Zeilen | Ansicht Balken (`uiState.view = "bars"`) |
| Zeilen-Kaskade | Ansicht Waterfall (`"waterfall"`) |
| Werttreiberbaum / DuPont | Ansicht Baum (`"tree"`), Start über `columns.treeRoot/treeLevel/treeCard` |
| GuV als Fluss (Umsatz → Gewinn, Kosten zweigen ab) | Ansicht Sankey (`"sankey"`, 1.6) — derselbe Graph wie der Baum, Start über `columns.treeRoot/treeLevel`; **bewusst außerhalb der IBCS-Notation** |
| Bilanz zum Stichtag | Template `T05A` (1.7) — ohne Token-Spalte setzt es `statement.stockMode = allStock` |
| Cashflow-Brücke (Anfangsbestand → Flüsse → Endbestand) | Template `T05B` (1.7); Ansicht Waterfall zeigt dieselbe Brücke mit Beständen als Anker |
| Nur die Ausreißer farbig („zeige nur Abweichungen ≥ x % gegen PL / PY") | ⚡ „Nur Ausnahmen" (1.7): Toolbar-Gruppe Ausnahmen bzw. Karte `exceptions` — in jeder Ansicht; Falle 21 |

Die Ansicht ist Leser-Zustand (Toolbar) und steht in `state.uiState` (unten).
Welche Ansichten Leser überhaupt bekommen, legt der Autor fest (1.6:
`toolbar.viewTable` … `viewSankey`, Falle 18). Die Mega-Table ist keine eigene
Ansicht, sondern ein Template der Tabelle — `viewTable` gilt für beide.

## Mega-Table in 60 Sekunden

- **An** ist er, sobald ein Spalten-Schalter (`showPY/showPL/showMinuend`,
  `dPy*`/`dPl*`) an ist **und** die Ansicht Tabelle ist. Alles aus = klassische Tabelle.
- `columns.template` ist nur ein **Preset**: es schreibt alle Schalter + Dezimalen
  (12G/12H zusätzlich `titleBlock.headline`) per `persistProperties` und merkt sich
  das in `columns.templateApplied`. Danach ist jeder Schalter frei.
- Notation (eine Regel): Minuend → Füllung (AC voll · FC schraffiert · PL umrandet,
  auch die Δ-Elemente: rot/grün umrandet auf Papier, 1.5.1), Subtrahend → Achse
  (PY grau · PL doppelt).
- Blöcke: `blockKind` (month · ytd · fy) + optional `secondBlock` mit
  `leftBlockKind`. FY-Block: Minuend = AC&FC (`fcFy`), PL = `plFy`, PY = ganzes Vorjahr.
- 12G (FY + Wert-Kaskade + Minuend AC): der AC&FC-Balken stapelt YTD (voll, Zahl
  innen, 1.5.2: sonst vor dem Balkenanfang, `data-pos="out"`) + Restjahr (schraffiert,
  Jahreszahl außen); Δ-Elemente des FY-Blocks schraffiert. Headline: „liegt im Forecast“.
- 1.5.2: Fußzeile `data-pnl="footer"` (IBCS-Notationszeile) bleibt mit Kommentarblock in
  der Kachel. Strukturdaten mit `sort` ≠ `cat`: auch die Blöcke der obersten Ebene
  (inkl. Einkindgruppen) werden in derselben Richtung sortiert wie die Zeilen.
- 1.5.3: Gemessen wird in Layout-Pixeln (`rect()`/`zoom()` in visual.ts): Auf einer
  skalierten Bühne (Fabric App, CSS-Transform) liefert `getBoundingClientRect`
  Bildschirmpixel. Haftende Fußnoten nur, solange unter Kopf und Spaltenkopf noch
  mindestens 5 Zeilen bzw. 30 % der Kachel bleiben. Test `npm run test:stage`.
- Ab 150 sichtbaren Zeilen zeichnet der Mega-Table nur das Fenster um den Viewport
  (+30 Zeilen Puffer); Export zeichnet immer alles.

## Settings-Referenz (aus Settings-Modell + capabilities.json generiert, 1.13.0.0)

**Neu in 1.13** (Prüfung 12/2026, 22.12.2026): keine neue Eigenschaft, keine neue Rolle. Leere Summanden zählen in
Formeln als 0, der FY-Skalar summiert über die Spalten-Kategorie, % vom Umsatz trägt das Vorzeichen, bekannte Konten ohne
Daten sind leer statt Fehler, der Klick auf eine Summe wählt nur ihre Bestandteile. Details in Falle 43.

**Neu in 1.12** (UX-Review, 04.12.2026): keine neue Eigenschaft, keine neue Rolle. Hinweisstreifen im
Bearbeitungsmodus, solange `signConvention` ungebunden ist, und der Leerzustand „Keine Daten für die aktuelle
Auswahl“ (ohne Schlusspunkt) für gebundene Pflichtrollen ohne Zeilen, auch wenn der Host die Spalten weglässt.
Neue Texte `UI_SignHint`, `UI_SignHintGo`, `UI_SignHintGoTip`, `UI_SignHintClose`. Details in Falle 42.

**Neu in 1.11** (Welle 5, 29.11.2026): `columns.thereofList` (Text), `columns.topN` (0 bis 50, Standard 0),
`columns.topNLabel` (Text), `columns.megaCategory` (bool, Gruppe Mega-Table, Standard aus),
`style.variancePreset` += `bw`, `style.neutralList` (Text), `style.neutralColor` (Farbe),
`titleBlock.source`, `titleBlock.asOf`, `titleBlock.adjusted` (Text), die Karte `commentsPanel` mit
`editComments` (bool, Standard aus) und dem versteckten `userComments` (JSON), die Zeilentyp-Token `davon`
und `neutral` sowie die Platzhalter `{month}` `{mon}` `{ytd}` `{year}` in den Titeltexten. Keine neue Rolle.
Ohne die neuen Eigenschaften und Token rendert ein Bericht wie 1.10 (DOM-Vergleich aller 166 Teststufen).
Details in den Fallen 36 bis 41.

**Neu in 1.10** (ROI-Baum 11A, Ellipse am Knoten, Skalen, 28.11.2026): `columns.treeFill` (bool,
Standard aus, Gruppe Werttreiberbaum nach `treeAllLabels`), `columns.highlightTarget` (enum `auto` ·
`all` · `value` · `delta` · `deltaPct`, Standard `auto`, nach `highlightStyle`, sichtbar mit einem
Ellipsen-Stil), `numbers.fixedMin` (Text, nach `fixedMax`), die Rollen `scaleMax` und `scaleVarMax`, die
Adress-Grammatik `Zeile@Periode[@Szenario]` in `columns.highlight` und die Skalen-Marke
`<g data-icd="scale">` (K3, keine Eigenschaft). Die Vorlage 11A schreibt zusätzlich `treeFill = true`.
Ohne die neuen Eigenschaften und Rollen rendert ein Bericht wie 1.9, bis auf zwei Notationskorrekturen im
Baum (Zahl über der höheren von Säule und PL-Kontur; Szenario-Tags AC · FC · PL in der Karte) und den
Ringen, die eine vorhandene Hervorhebung mit Ellipsen-Stil jetzt auch in der Baum-Ansicht zeichnet. Neue Texte
`UI_ScaleFixedMin`, `UI_FrScaleMax`, `UI_FrScaleVarMax`. Details in den Fallen 32 bis 35.

**Neu in 1.9** (Berichtsmonat, 27.11.2026): `columns.reportMonth` (enum `ac` ·
`minuend` · `period` · `fixed`, Standard `ac`) und `columns.reportMonthFixed` (Text) in der Gruppe
Tabelle direkt nach `periodSort`, dazu die Rolle `reportMonth`. Ohne Eigenschaft und Rolle rendert ein
Bericht pixelgleich wie 1.8.5. Die FC-Templates (T01D, T02E, T02F, T03B, T04D, T04E) schreiben beim
Anwenden `reportMonth = minuend`, alle anderen Templates `ac`, „off“ lässt die Eigenschaft stehen.
Neue Texte `UI_RmMiss`, `UI_RmEmpty`, `UI_FrReportMonth`. Details in Falle 31.

**Neu in 1.8.4** (Notationskorrekturen Welle 1, 25.11.2026): `columns.capPins` (bool, Standard
an) und `columns.capFactor` (numeric, Standard 4, 1 bis 20) direkt nach `capBars` in der Gruppe
Mega-Table. Keine neue Rolle, kein neuer Zustand. Mit den Standards rendert ein Bericht wie 1.8.3,
bis auf die Korrekturen der Falle 29 (Δ% n.a. über die Null, Schwellen-Rot auf der gedruckten
Zahl, Kopf gekappter Pins auch in der klassischen Tabelle, Zahlen folgen einem Sprachwechsel des Hosts,
`roundedZero = plain` in allen Templates). Neuer Text `UI_RelNa` („n.a.“).

**Neu in 1.7** (Bestand vs. Fluss, in Arbeit): Objekt **`statement`** mit
`stockMode` (`auto` · `allStock` · `allFlow`, Standard `auto`, eigene Karte
„Bestand & Fluss"); `columns.template` += `T05A` (Bilanz) · `T05B` (Cashflow,
beide setzen zusätzlich `statement.stockMode`); RowType-Token `stock` /
`opening` / `flow` (Datenvertrag oben). Keine neue Rolle. Ohne Token und mit
`stockMode = auto` rendert ein Bericht wie in 1.6 (Pixel-Regression). Details
in Falle 20.

**Neu in 1.7** (Nur Ausnahmen, in Arbeit): Objekt **`exceptions`** (Karte
„Ausnahmen", im Pane direkt nach „Darstellung & Toolbar") mit `enabled`,
`thresholdPct`, `thresholdAbs`, `reference`, `direction`, `mode`;
`toolbar.showExceptions` (Gruppe „Ausnahmen (⚡)", Standard **an** — der Knopf
selbst steht auf `enabled = false`); `state.uiState` += `exc`. Keine neue Rolle.
Mit ⚡ aus rendert ein Bericht pixelgleich wie vorher — einzige Abweichung ist
die Gruppe selbst in der Toolbar-Zeile (aus: ein Knopf „⚡" unter dem
Gruppen-Label; in vollen Toolbars kann sie eine neue Zeile öffnen). Details in
Falle 21.

**Neu in 1.7** (Cross-Highlight, in Arbeit): `capabilities.json` →
`supportsHighlight: true`. Keine neue Property, keine neue Rolle, nichts wird
gespeichert. Markiert ein anderes Visual einen Teil der Daten, zeigt **nur der
Sankey** ihn **im Gesamt** (graues Ganzes, farbige Innen-Bänder, „923 von
1 685“, Fußzeile `data-pnl="hl-note"`). Alle anderen Ansichten — Tabelle,
Mega-Table, Balken, Wasserfall, Baum, Kachel-Ansicht — rendern die Markierung
**exakt wie einen Filter** (byte-gleich, ohne Fußzeile; Zeilen ohne markierten
Wert verschwinden). Ohne Markierung rendert ein Bericht byte-gleich wie vorher.
**Achtung beim Update bestehender Berichte:** die Standard-Interaktion anderer
Visuals auf die GuV wechselt von Filtern auf Hervorheben — außerhalb des Sankey
sieht der Leser dasselbe wie beim Filtern. Details in Falle 22.

**Neu in 1.7** (Polish, in Arbeit): ⚡ `exceptions.mode = hide` wirkt in
**jeder** Ansicht (Falle 21); Objekt **`toolbarColors`** (Karte
„Toolbar-Farben“: `buttonBackground`, `buttonText`, `activeBackground`,
`activeText`, `groupBorder`, alle leer = automatisch) und Objekt **`layout`**
(Karte „Fläche“: `maximize`, Standard aus). Keine neue Rolle. Ohne die neuen
Schalter (⚡ aus, `maximize` aus, Farben leer) rendert ein Bericht byte-gleich.
Details in Falle 23.

**Neu in 1.6** (Sankey + angebotene Ansichten): fünf Schalter `toolbar.viewTable`,
`viewBars`, `viewWaterfall`, `viewTree`, `viewSankey` (alle Standard **an**,
sichtbar mit `toolbar.show` und `showView`); `state.uiState.view` += `sankey`.
Keine neue Rolle. Die Gruppe „Werttreiberbaum" (`treeRoot`, `treeLevel`,
`treeCard`, `treeStatus`) steht auch in der Sankey-Ansicht im Pane; der Sankey
liest davon `treeRoot` und `treeLevel`. Details in den Fallen 18 und 19.

**Neu in 1.5** (Skalierung nach IBCS 2.0 / ISO 24896): `toolbar.foldable` und
`toolbar.startFolded` (Bedienleisten einklappbar, Standard aus); keine neue Rolle.
Die Skalierung ist Standard, nicht Option: eine Skala je Einheit über alle
Perioden-Blöcke und Ansichten, Ausreißerzone, Skalenhinweis (Fallen 5 und 6).
Templates schreiben `numbers.pctDecimals = 1`. **1.5.1:** keine neue Property;
Schwellen-Standard (−20 / −220 Tsd.) bei m/b umgerechnet, Margen ohne Δ% mit Δ in
pp, Auto-Headline mit Wirkung in Worten, Δ-Balken bei Minuend PL umrandet.
**1.4.2:** Bugfix der Blockreihenfolge im Ebenen-Modus mit Sortierspalte, ohne
neue Property.

**Neu in 1.4** (Hub-Polish): keine neue Property, keine neue Rolle. Der Hub
schreibt zusätzlich `style.fontPreset` (Leiste HD · Full HD · UHD unten auf
jeder Hub-Seite, Echo-Guard) und ruft auf Klick `host.launchUrl` (Doku). Galerie
nach Zweck gruppiert, Feld-Intro mit allen Rollen, Checkliste „🚀 Loslegen",
„☰ Start" als erstes Toolbar-Element. Details unter „Hub-Polish (1.4)" bei den Fallen.

**Neu in 1.3** (Start-Hub): `emptyState.mode` += `hub` (neuer **Standard**, erster
Eintrag; `demo`/`fields`/`message` unverändert wählbar). Keine neue Property,
keine neue Rolle. Der Hub ist lokaler Zustand (nichts davon wird gespeichert);
geschrieben wird nur beim Klick auf ein Template (wie das Toolbar-Dropdown).
Details unter „Start-Hub (1.3)" bei den Fallen.

**Neu in 1.2** (Ease of Use): `columns.preset` += `custom` mit `colAc`/`colPy`/
`colPl`/`colFc`/`colDelta`; `columns.barOverlap`/`barTriangles` (Balken-Ansicht);
`toolbar.showValues` (Wertspalten-Schalter für Leser) und `toolbar.showTemplate`
(Template-Dropdown nur im Bearbeitungsmodus); `emptyState.mode`; Rolle
`colCategory`; `state.uiState` += `vals`/`megaVals`. Pane: die Gruppe Mega-Table
(Template) steht jetzt **vor** der Gruppe Tabelle.

**Neu in 1.1** (Pakete A–C): `columns.blockKind`/`leftBlockKind`/`pctOfRevenue`/
`exportExpandAll`/`highlight`/`materialityAbs`/`materialityPct`;
`columns.minuend` += `pl`; `columns.template` += `12G`/`12H`;
`numbers.financeFormat`/`sumSafeRounding`/`fixedMax`/`fixedVarMax`; `numbers.scaling` += `b`;
Karte `labels` (`labelAc/Py/Pl/Fc`); Karte `emptyState` (`title`/`body`);
`style.variancePreset`; `titleBlock.autoMessage`/`headline`/`footer`/`filterFooter`;
`toolbar.showScenario`; Rolle `filterInfo`.

PBIR: `visual.json → visual.objects.<objekt>[0].properties.<property>` als
Literal — Text/Enum `{"expr":{"Literal":{"Value":"'12G'"}}}`, Bool
`"true"`, Zahl `"0D"`, Farbe `{"solid":{"color":{"expr":{"Literal":{"Value":"'#2C7BB6'"}}}}}`.
Enums als String-Wert aus der Tabelle. Leere Texte = Automatik.

### Objekt `columns` — Spalten & Mega-Table

| Property | Typ | Default | Bedeutung (de-DE-Pane) |
| --- | --- | --- | --- |
| `preset` | enum `full` · `acref` · `dall` · `acpydpy` · `acpldpl` · `dpct` · `custom` | `full` | Standard-Spalten-Preset: Spaltensatz der klassischen Tabelle beim Öffnen des Berichts; Leser schalten ihn in der Toolbar um. Standard: AC·PY·PL·FC. `custom` (1.2) = „Eigene Auswahl" aus den fünf Schaltern darunter |
| `colAc` | bool | `true` | Eigene Auswahl: Spalte AC: Istwerte als Zahlenspalte (mit % vom Umsatz, falls an). Standard: an — nur bei `preset = custom` sichtbar |
| `colPy` | bool | `true` | Eigene Auswahl: Spalte PY: Vorjahreswerte als Zahlenspalte. Standard: an |
| `colPl` | bool | `true` | Eigene Auswahl: Spalte PL: Planwerte als Zahlenspalte. Standard: an |
| `colFc` | bool | `false` | Eigene Auswahl: Spalte FC: Forecastwerte als Zahlenspalte. Standard: aus |
| `colDelta` | bool | `true` | Eigene Auswahl: Δ-Balken + Δ%-Pin: Abweichung von AC zur Δ-Referenz als Balken und Pin. Standard: an |
| `reference` | enum `auto` · `py` · `pl` · `fc` | `auto` | Standard-Δ-Referenz: Basis der Δ-Spalten, -Balken und Baumkarten. Auto nimmt PL, sonst PY. Standard: Auto |
| `barOverlap` | bool | `false` | Balken-Ansicht: Szenario-Balken überlappt: AC vorn in voller Stärke, die Referenz (PY grau / PL umrandet / FC schraffiert) dahinter, leicht versetzt — die ChartKitchen-Notation. Standard: aus |
| `barTriangles` | bool | `false` | Balken-Ansicht: Dreieck-Marker weiterer Szenarien: Kleine Dreiecke über den Balken am Wert jedes weiteren gebundenen Szenarios (PY grau, PL umrandet, FC schraffiert). Standard: aus |
| `periodSort` | enum `auto` · `data` · `calendar` | `auto` | Perioden-Sortierung: Automatisch liest JJJJ-MM-Schlüssel, Datumswerte und Monatsnamen; Datenreihenfolge behält die Reihenfolge des Modells (Fiskaljahre). Standard: Automatisch |
| `reportMonth` | enum `ac` · `minuend` · `period` · `fixed` | `ac` | Berichtsmonat (1.9): Monat des Monatsblocks, Ende des _YTD-Fensters und der Marke „_Nov“ (auch Stichtag der Bestände). `ac` = letzter Monat mit AC-Daten (wie bisher, ohne AC der letzte Periodenmonat); `minuend` = letzter Monat des analysierten Szenarios (FC zählt die AC-Monate mit, AC&FC; PL die PL-Monate; klassische Ansichten = AC); `period` = letzter Monat der Periode (gedacht für eine per Slicer gekürzte Periode; auf voller Achse mit AC als Minuend sonst Geisterwerte nach dem letzten Ist); `fixed` = Textfeld darunter. Eine gebundene Rolle `reportMonth` gewinnt. Standard: letzter Monat mit AC-Daten. Sichtbar mit gebundener Periode. FC-Templates schreiben `minuend` (Falle 31) |
| `reportMonthFixed` | text | `""` | Fester Berichtsmonat (1.9): Periodenschlüssel (`2026-11`), Monatsname (`Nov`, `November`, auch in der Berichtssprache) oder Nummer `1` bis `12`. Bei zwei Jahren auf der Achse zählt der spätere Monat. Kein Treffer oder leer: der Standard-Berichtsmonat (`ac`) und ein Hinweis unter der Tabelle. Standard: leer. Sichtbar nur bei `reportMonth = fixed` |
| `pctRevenue` | bool | `true` | %-vom-Umsatz-Spalte: Anteil jeder Zeile an der Umsatz-Basiszeile, neben AC. Standard: an |
| `revenueBase` | text | `—` | Umsatz-Basiszeile (ID oder Name): Zeile, auf die sich % vom Umsatz bezieht. Leer = erste Zeile der obersten Ebene |
| `hideZeroRows` | bool | `false` | Nullzeilen ausblenden (Standard): Zeilen ohne jeden Wert verschwinden; Leser schalten es in der Toolbar um. Standard: aus |
| `fitWidth` | bool | `false` | Tabelle auf Breite einpassen (Standard): Staucht die Diagramm-Spalten, bis die Tabelle in den Viewport passt — kein Querscrollen. Standard: aus |
| `exportExpandAll` | bool | `true` | Export: alle Zeilen aufklappen: PDF-/PowerPoint-Export und Abonnements drucken jede Zeile aufgeklappt, egal was am Bildschirm zugeklappt ist. Standard: an |
| `highlight` | text | `—` | Zeilen hervorheben: Kommagetrennte Zeilennamen (oder IDs), ohne Groß-/Kleinschreibung: ein dezentes Band läuft über alle Spalten dieser Zeilen (IBCS EMPHASIZE). **1.10:** eine Adresse `Zeile@Periode[@Szenario]` (z. B. `ROI@2026`, `ROI@2026@PL`) meint einen Säulenwert einer Baumkarte; ein exakter Zeilenname geht immer vor, unbekannte Adressen werden übersprungen, in Tabellen und mit Stil Band gilt die Adresse für ihre Zeile (Falle 33). Leer = aus |
| `highlightStyle` | enum `band` · `ellipse` · `both` | `band` | Art der Hervorhebung (1.8.2): Band über die Zeile, oder (Mega-Tabelle) Ellipse um die Δ-Zahl in der ersten Δ-Balken- oder Wasserfallspalte des letzten Blocks (12G/12H). Zeilen ohne Ring behalten bei `ellipse` das Band; die klassische Tabelle zeigt immer das Band. 1.10: welche Zahl, legt `highlightTarget` fest; im Baum umkreist die Ellipse eine Zahl der Karte (ohne Band) |
| `highlightTarget` | enum `auto` · `all` · `value` · `delta` · `deltaPct` | `auto` | Ellipse um (1.10, Anzeigenamen wie ChartKitchen `chart.highlightTarget`): `auto` wie 1.8.2 (Mega-Tabelle: Δ-Zahl der ersten Δ-Balken- oder Wasserfallspalte des letzten Blocks; Baum: Δ der Karte, sonst Δ %); `value` / `delta` / `deltaPct` diese Zahl des letzten Blocks bzw. der Karte; `all` jede Zahl der Zeile. Sichtbar mit `highlightStyle` `ellipse` oder `both`. Falle 33 |
| `materialityAbs` | numeric | `0` | Wesentlichkeit ab (absolut): Abweichungen unter diesem absoluten Betrag (Dateneinheiten, vor k/m-Skalierung) werden in sanftem Grau statt in den Abweichungsfarben dargestellt — Zahlen, Balken, Pins und Wasserfall-Stufen. 0 = aus |
| `thereofList` | text | `—` | „davon“-Zeilen (1.11): kommagetrennte Zeilennamen oder IDs (ohne Groß-/Kleinschreibung), die als Teil ihrer Elternzeile gelten: unter ihr, kleiner und eingerückt, nie in einer Summe, Kaskade oder im Baum. Wie das Zeilentyp-Token `davon`, aber ohne Datenspalte; Parse-Zeit (im Fingerprint). Falle 36 |
| `topN` | numeric | `0` | Top N mit Rest (1.11): jede Liste von Detailzeilen behält ihre N größten Zeilen nach dem Betrag des analysierten Szenarios, der Rest (mit einer „Other“-Zeile der Daten) wird eine Zeile am Ende. Tabelle, Mega-Tabelle, Wasserfall. 0 = aus, bis 50. Falle 37 |
| `topNLabel` | text | `—` | Name der Restzeile (1.11): leer = „Übrige (n)“, `{0}` = Anzahl. Sichtbar mit `topN` > 0 |
| `materialityPct` | numeric | `0` | Wesentlichkeit ab (%): Abweichungen unter diesem Δ % werden in sanftem Grau dargestellt. Sind beide Schwellen gesetzt, muss eine Abweichung beide überschreiten, um farbig zu sein. 0 = aus |
| `template` | enum `off` · `T01A` · `T01B` · `T01C` · `T01D` · `T02A` · `T02B` · `T02C` · `T02D` · `T02E` · `T02F` · `T03A` · `T03B` · `T04A` · `T04B` · `T04C` · `T04D` · `T04E` · `12A` · `12G` · `12H` · `T05A` · `T05B` | `off` | Template (IBCS-Tabelle): Setzt die Schalter darunter auf die Template-Vorgaben — danach ist jeder Schalter frei. Bilanz (T05A) und Cashflow (T05B) setzen zusätzlich Bestand & Fluss. Standard: aus (klassische Tabelle) |
| `minuend` | enum `ac` · `fc` · `pl` | `ac` | Analysiertes Szenario (Minuend): AC gefüllt, FC schraffiert, PL umrandet; die Δ-Balken folgen dem Minuenden (bei PL rot/grün umrandet, Planrechnung 12H). Die Δ-Spalten vergleichen es mit PY / PL. FC / PL brauchen ihr Feld. Standard: AC |
| `showPY` | bool | `false` | Wertspalte PY: Vorjahreswerte als Zahlenspalte. Standard: aus |
| `showPL` | bool | `false` | Wertspalte PL: Planwerte als Zahlenspalte. Standard: aus |
| `showMinuend` | bool | `false` | Wertspalte AC / FC: Werte des analysierten Szenarios als Zahlenspalte. Standard: aus |
| `valueCascade` | bool | `false` | Wertspalten als Wert-Kaskaden (12A): Jedes gezeigte Szenario wird zur Kaskaden-Diagrammspalte: Schritte auf der laufenden Summe, =-Zeilen ab null, Kostenzeilen hell. Standard: aus |
| `dPyAbs` | bool | `false` | ΔPY als Zahl: Absolute Abweichung zum Vorjahr. Standard: aus |
| `dPyBar` | bool | `false` | ΔPY als Balken: Abweichungsbalken auf einer Nulllinie, graue PY-Achse. Standard: aus |
| `dPyWaterfall` | bool | `false` | ΔPY als integrierter Wasserfall: Jeder Δ-Balken beginnt am Ende des vorigen; =-Zeilen setzen an der Nulllinie neu an (T04C/E). Standard: aus |
| `dPyPct` | bool | `false` | ΔPY% als Zahl: Relative Abweichung zum Vorjahr. Standard: aus |
| `dPyPin` | bool | `false` | ΔPY% als Pins: Relative Abweichung als Pins (Lollipops). Standard: aus |
| `dPlAbs` | bool | `false` | ΔPL als Zahl: Absolute Abweichung zum Plan. Standard: aus |
| `dPlBar` | bool | `false` | ΔPL als Balken: Abweichungsbalken auf einer Nulllinie, doppelte PL-Achse. Standard: aus |
| `dPlWaterfall` | bool | `false` | ΔPL als integrierter Wasserfall: Jeder Δ-Balken beginnt am Ende des vorigen; =-Zeilen setzen an der Nulllinie neu an (T04B/D). Standard: aus |
| `dPlPct` | bool | `false` | ΔPL% als Zahl: Relative Abweichung zum Plan. Standard: aus |
| `dPlPin` | bool | `false` | ΔPL% als Pins: Relative Abweichung als Pins (Lollipops). Standard: aus |
| `pctOfRevenue` | bool | `false` | Spalte % vom Umsatz: Anteil jeder Zeile an der Umsatz-Basiszeile (Gruppe Tabelle), rechts neben den Wertspalten. Standard: aus |
| `secondBlock` | bool | `false` | Zweiter Perioden-Block (Monat | _YTD): Braucht das Periodenfeld: links der Monat der letzten Ist-Daten, rechts der Jahresverlauf. Standard: aus |
| `blockKind` | enum `month` · `ytd` · `fy` | `ytd` | Perioden-Block: Monat der letzten Ist-Daten, Jahr bis dato oder FY-Ausblick (AC&FC vs PL, braucht die FY-Felder — Bestände nehmen ohne FY-Felder den FC-Endstand); mit zweitem Block der rechte. Bestände zeigen in jedem Block den Stand zum Stichtag. Standard: YTD |
| `leftBlockKind` | enum `month` · `ytd` · `fy` | `month` | Zweiter Block (links): Periode des Blocks links vom Perioden-Block, wenn der zweite Block an ist. Standard: Monat |
| `structureSubtotals` | bool | `true` | Zwischensummen-Blöcke (Strukturdaten): Regionen / Strukturhierarchien: Zwischensummen-Blöcke mit Leerzeile; aus = nur Blätter + Gesamtsumme. Standard: an |
| `structureTotal` | bool | `false` | Gesamtzeile über mehrere Wurzeln (1.8): Strukturdaten, deren oberste Ebene mehrere Zeilen hat (Regionen ohne gemeinsame Oberebene): eine fette Gesamtzeile am Ende mit allen Werten, Δ-Spalten, Balken und Pins. Eine einzige Wurzel ist schon die Gesamtzeile. Standard: aus |
| `structureTotalLabel` | text | `""` | Name der Gesamtzeile (1.8): Leer = Gesamt in der Berichtssprache |
| `showPctRows` | bool | `true` | Margen-/%-Zeilen: KPI-Zeilen (Margen) kursiv, ihre Δ in Prozentpunkten. Standard: an. 1.5.1: Δ als „+8,6 pp“, kein relatives Δ%, Margen mit `pctDecimals`; steuert T03 und T04 gleich. 1.8.3: in Wertkaskaden (12G) zusätzlich der Margenwert kursiv vor der Kaskadenhöhe (nicht für KPI-Format Faktor/Betrag) |
| `thresholds` | bool | `false` | Δ rot unter Schwelle (+ Fußzeile): Δ-Zahlen unter den Schwellen werden rot; eine Fußzeile nennt die Regel. Standard: aus |
| `thresholdAbs` | numeric | `-20` | Schwelle Δ (Monat / einziger Block): In Anzeige-Einheiten (nach k/m-Skalierung). Standard: −20 Tsd., bei Mio.- und Mrd.-Skalierung umgerechnet (Mio.: −0,02); ein gesetzter Wert gilt wie eingetippt |
| `thresholdPct` | numeric | `-10` | Schwelle Δ% (Monat / einziger Block): In ganzen Prozent. Standard: −10 |
| `thresholdYtdAbs` | numeric | `-220` | Schwelle Δ (_YTD-Block): Schwelle des zweiten Blocks, in Anzeige-Einheiten. Standard: −220 Tsd., bei Mio.- und Mrd.-Skalierung umgerechnet (Mio.: −0,22); ein gesetzter Wert gilt wie eingetippt |
| `thresholdYtdPct` | numeric | `-10` | Schwelle Δ% (_YTD-Block): Schwelle des zweiten Blocks, in ganzen Prozent. Standard: −10 |
| `scenarioMarks` | bool | `true` | Szenario-Unterstreichungen (Kopf + Schluss): AC voll, PY grau, PL doppelt, FC schraffiert unter den Spaltenköpfen. Standard: an |
| `chartLabels` | bool | `true` | Zahlen an Balken / Pins / Kaskaden: Wertbeschriftung an jedem Diagramm-Element. Standard: an |
| `capBars` | bool | `false` | Ausreißer-Pfeile auch für Δ-Balken: Pins kappen Ausreißer (Q3 + Faktor × IQR, Schalter und Faktor darunter); dies erweitert es auf die Δ-Balken. Standard: aus |
| `capPins` | bool | `true` | Ausreißer-Pfeile für Pins (1.8.4): Ein Δ%-Pin weit jenseits der übrigen läuft in eine Ausreißerzone, wird von einem Bruchzeichen geschnitten und endet nach seinem Kopf in einem Dreieck; der Kopf behält seine Szenario-Kennung. Aus: jeder Pin in voller Länge auf einer Skala. Standard: an (= Verhalten bis 1.8.3). Sichtbar, sobald eine Pin-Spalte an ist |
| `capFactor` | numeric | `4` | Ausreißer-Schwelle (× IQR) (1.8.4): Ein Wert gilt als Ausreißer jenseits von Q3 + Faktor × Interquartilsabstand seiner Spaltenfamilie (Pins; mit `capBars` auch die Δ-Balken), ab 8 Werten. Kleiner = mehr Pfeile. Bereich 1 bis 20, Standard: 4 (= bis 1.8.3 fest) |
| `sort` | enum `cat` · `min` · `delta` · `pct` | `cat` | Sortierung (Strukturdaten): Je Zwischensummen-Block; Zeilen namens Sonstige … bleiben unten. `pct` (1.8) = Δ% der Sortier-Referenz. Standard: Kategoriereihenfolge |
| `sortBlock` | enum `period` · `ytd` | `ytd` | Sortierender Block: Welcher Perioden-Block die Reihenfolge bestimmt. Standard: YTD-Block |
| `megaCategory` | bool | `false` | Spalten-Kategorie: ein Block je Wert (1.11, Gruppe Mega-Table): mit gebundener Rolle `colCategory` wiederholt sich der YTD-Block (sonst der letzte) je Kategoriewert, die Gesamt-Blöcke folgen, die Zeilenbeschriftung steht vorn. Aus = die Mega-Tabelle ignoriert das Feld wie bis 1.10. Falle 38 |
| `keepBlockOrder` | bool | `false` | Blockreihenfolge beibehalten (1.8): Zwischensummen-Blöcke (Regionen) bleiben in Kategoriereihenfolge, sortiert werden nur die Zeilen darin, wie in den IBCS-Blättern. Aus: die Blöcke werden zusätzlich nach ihrer Summe sortiert (1.5.2). Zeilen namens Other … und die Gesamtzeile bleiben in beiden Fällen unten. Standard: aus |
| `treeRoot` | text | `—` | Wurzelzeile Treiberbaum (ID, Name oder Kategorie): Leer = letzte Formel-/KPI-Zeile mit Operanden, sonst die Modell-Wurzel |
| `treeLevel` | numeric | `0` | Start-Tiefe Treiberbaum (0 = ganzer Baum): Wie viele Ebenen des Baums beim Start offen sind. 0 = ganzer Baum. Standard: 0 |
| `treeCard` | enum `months` · `delta` · `bridge` | `months` | Karten-Diagramm im Treiberbaum: Mini-Diagramm auf jeder Karte: Monatssäulen, Abweichungssäulen oder Mini-Brücke. Standard: Monatssäulen |
| `treeStatus` | bool | `true` | Status-Indikator der Karten (Δ-Farbe): Kartenrand und Δ% im Kartenkopf in der Abweichungsfarbe. Standard: an |
| `treeFill` | bool | `false` | Karten füllen die Kachel (1.10): die Karten wachsen in der Breite, bis der Baum die Kachelbreite füllt, und in der Höhe bis zur Kachelhöhe; die Schrift wächst mit der kleineren der beiden Reserven, höchstens ×1,6; Werte und Perioden mindestens 10 px. Die Vorlage 11A schaltet es an. Falle 32 |
| `treeAllLabels` | bool | `false` | Alle Perioden der Karten beschriften (1.8): Jede Säule des Kartendiagramms trägt ihren Wert und ihre Periode, die erste Planperiode wird benannt (Szenario-Kürzel in zweiter Zeile, Prozent ohne %-Zeichen, die Einheit steht im Kartenkopf). Für kurze Reihen wie Jahre (ROI-Baum). Aus: nur erster, letzter und Extremwert. Standard: aus. 1.8.3 wie Blatt 11A: einheitliche Nachkommastellen je Karte (1; 0 ab 100; 2 unter 1), Linie Ist/Plan; negative Ist mittelgrau und Plan hell gefüllt (nicht HC, nicht gegen PY-Säulen, nicht bei eigener Kartenfarbe) |

### Objekt `toolbar` — Darstellung & Toolbar

| Property | Typ | Default | Bedeutung (de-DE-Pane) |
| --- | --- | --- | --- |
| `show` | bool | `true` | Toolbar anzeigen (Leser können umschalten): Knöpfe über dem Statement: Ansicht, Spalten, Einheit, Dichte, Ebenen. Standard: an |
| `showLegend` | bool | `true` | Szenario-Legende anzeigen: Chips für AC · PY · PL · FC sowie günstige / ungünstige Δ unter der Toolbar. Standard: an |
| `showView` | bool | `true` | Gruppe: Ansicht: Tabelle · Balken · Wasserfall · Baum · Sankey — nur die unten angebotenen Ansichten. Standard: an |
| `viewTable` | bool | `true` | Ansicht: Tabelle anbieten: Leser dürfen zur Tabelle wechseln (klassisch oder Mega-Table). Aus: der Knopf verschwindet, ein gespeicherter Tabellen-Zustand zeigt die erste angebotene Ansicht. Standard: an (1.6) |
| `viewBars` | bool | `true` | Ansicht: Balken anbieten: Leser dürfen zu den Struktur-Balken wechseln. Standard: an (1.6) |
| `viewWaterfall` | bool | `true` | Ansicht: Wasserfall anbieten: Leser dürfen zum Zeilen-Wasserfall wechseln. Standard: an (1.6) |
| `viewTree` | bool | `true` | Ansicht: Treiberbaum anbieten: Leser dürfen zum Werttreiberbaum wechseln. Aus: eine gespeicherte Kachel-Ansicht öffnet nur noch aus dem Sankey. Standard: an (1.6) |
| `viewSankey` | bool | `true` | Ansicht: Sankey anbieten: Leser dürfen zur Fluss-Ansicht (Sankey) wechseln — eine bewusste Ergänzung außerhalb der IBCS-Notation. Standard: an (1.6) |
| `showPresets` | bool | `true` | Gruppe: Spalten-Presets: Spaltensätze der klassischen Tabelle. Standard: an |
| `showReference` | bool | `true` | Gruppe: Δ-Referenz: PY · PL · FC als Basis jeder Δ. Standard: an |
| `showPeriods` | bool | `true` | Gruppe: Perioden (MTD/YTD/FY): Perioden-Blöcke der klassischen Tabelle. Standard: an |
| `showUnit` | bool | `true` | Gruppe: Einheit: Umschalten zwischen Tausend und Millionen. Standard: an |
| `showDensity` | bool | `true` | Gruppe: Dichte: Normale oder kompakte Zeilen. Standard: an |
| `showLevels` | bool | `true` | Gruppe: Aufklapp-Ebene: Hierarchie bis Ebene 1, 2 … oder ganz öffnen. Standard: an |
| `showOptions` | bool | `true` | Gruppe: Optionen: % vom Umsatz, Nullzeilen ausblenden, auf Breite einpassen. Standard: an |
| `showScenario` | bool | `false` | Gruppe: Szenario (Mega-Table): Leser schalten das analysierte Szenario AC / FC und die Referenz-Sicht ΔPY · ΔPL · beide des Mega-Tables um. Standard: aus |
| `showValues` | bool | `false` | Gruppe: Wertspalten (Szenarien einzeln): Leser kombinieren die Wertspalten frei — AC, PY, PL, FC und Δ gegen die Δ-Referenz (klassische Tabelle), analysiertes Szenario · PY · PL (Mega-Table). Die Spalten-Presets bleiben als Schnellwahl. Standard: aus |
| `showExceptions` | bool | `true` | Gruppe: Ausnahmen (⚡): Leser färben nur die Ausnahmen — Zeilen, deren Δ gegen die Referenz eine Schwelle erreicht — und grauen den Rest aus oder blenden ihn aus. Dieselben Einstellungen wie die Karte Ausnahmen. Standard: an (1.7) |
| `showTemplate` | bool | `true` | Template-Auswahl im Bearbeitungsmodus: Kompaktes Template-Dropdown am Anfang der Toolbar, solange du den Bericht bearbeitest (Ansicht Tabelle). Leser und Export sehen es nie. Standard: an |
| `foldable` | bool | `false` | Bedienleisten einklappbar (☰): Toolbar, Legende und Hinweiszeilen klappen hinter einen kleinen ☰-Knopf; eingeklappt bleibt eine schmale Zeile. Für kleine Kacheln. Exporte drucken die Legende immer. Standard: aus (1.5) |
| `startFolded` | bool | `true` | Startzustand eingeklappt (nur mit `foldable`); die Wahl des Lesers gilt zur Laufzeit, nichts wird gespeichert (1.5) |

### Objekt `numbers` — Zahlen

| Property | Typ | Default | Bedeutung (de-DE-Pane) |
| --- | --- | --- | --- |
| `scaling` | enum `auto` · `none` · `k` · `m` · `b` | `auto` | Skalierung: Auto schaltet ab 50.000 auf k und ab 50 Mio. auf m. Standard: Auto |
| `unitText` | text | `EUR` | Einheit (z. B. EUR): Folgt auf k / m in Titel, Skalen-Hinweis und Karten. Standard: EUR |
| `decimals` | numeric | `1` | Dezimalstellen (Werte): Nachkommastellen von Werten und Δ. Standard: 1 |
| `pctDecimals` | numeric | `1` | Dezimalstellen (Δ%): Nachkommastellen von Δ% und Margen. Standard: 1 |
| `sheetPctDecimals` | bool | `false` | Δ%-Dezimalen wie im Referenzblatt (1.8): Beim Anwenden eines Templates werden die Δ%-Dezimalen des Referenzblatts geschrieben (T03 und die 12er-Reihe ganzzahlig, T04B bis T04E zwei Stellen) statt einer Stelle für jedes Template. Standard: aus Margen und ihre pp behalten dabei mindestens eine Stelle (T03: `45.3%`, `+8.6%p`). Wirkt erst beim nächsten Anwenden: Template in der Galerie erneut anklicken. Galerie-Vorschauen zeigen die Standard-Notation.. 1.8.3, Anzeigename „Notation wie im Referenzblatt“: gestapelte FY-Kaskade „YTD“/„Jahr“ (12G), ein einzelner FY-Block trägt sein Jahr im Minuend-Kopf statt im Titel („PL 2026“), 12G-Margen ganzzahlig über Preset `sheetMdec`, solange `pctDecimals` = `sheetPdec`; pp behalten eine Stelle |
| `ppUnit` | enum `pp` · `pctp` | `pp` | Einheit der Margen-Δ (1.8): Prozentpunkte als „pp" oder „%p" (wie in den IBCS-Blättern T03). Standard: pp |
| `roundedZero` | enum `signed` · `plain` | `signed` | Gerundete Null (1.8): Eine Δ, die nicht null ist, aber auf null rundet: Vorzeichen behalten oder 0,0 wie in den Referenzblättern. Werte tragen bei null nie ein Vorzeichen (in allen Ansichten). Standard: Vorzeichen behalten. 1.8.4: jedes Template schreibt beim Anwenden `plain` (Falle 29) |
| `marginRel` | bool | `false` | Relative Änderung der Margen (1.8.2): Margenzeilen zeigen im Δ%-Feld ihre relative Änderung (T03: +8,6 %p und +23 %), gerechnet über den Betrag der Referenz |
| `marginAxisPp` | bool | `true` | Margen-Δ an der Achse (1.8.2): Punktdifferenz der Margen an der Achse von Δ-Balken und Δ-Wasserfall (T04); aus wie in den Blättern |
| `financeFormat` | bool | `false` | Finance-Format (Klammern): Finanzkonvention: negative Werte in Klammern statt Minuszeichen — (1 234) — und Null als „–“. Gilt für Werte, Δ und Δ %; positive Δ behalten ihr „+“. Standard: aus |
| `sumSafeRounding` | bool | `false` | Σ-treue Rundung: Rundet die Wertspalten nach dem Restwertverfahren, sodass die gedruckten Kinder exakt ihre gedruckte Zwischensumme ergeben (Formel- und Margenzeilen behalten die exakte Rundung). Standard: aus |
| `fixedMax` | text | `—` | Skalen-Mindestmaximum (Werte): Wertbalken und Wert-Kaskaden reichen mindestens bis zu diesem Betrag — gleiche Skalen über mehrere Visuals (IBCS). Dateneinheiten, k / m / b erlaubt (z. B. 1.5m). Größere Werte erweitern die Skala weiterhin. Leer = automatisch. 1.10: eine gebundene Rolle `scaleMax` gewinnt |
| `fixedMin` | text | `—` | Skalen-Höchstminimum (Werte) (1.10, K2): Wertbalken und Wert-Kaskaden reichen nach unten mindestens bis zu diesem negativen Betrag. Dateneinheiten, k / m / b; `-500k` und `500k` bedeuten beide −500 000. Kleinere Werte erweitern weiter. Leer = automatisch. Kein `fixedVarMin` (Δ bleibt symmetrisch) |
| `fixedVarMax` | text | `—` | Skalen-Mindestmaximum (Δ): Dasselbe für Δ-Balken und integrierte Δ-Wasserfälle (symmetrisch ±). Dateneinheiten, k / m / b erlaubt. Leer = automatisch. 1.10: eine gebundene Rolle `scaleVarMax` gewinnt |

### Objekt `labels` — Szenario-Begriffe

| Property | Typ | Default | Bedeutung (de-DE-Pane) |
| --- | --- | --- | --- |
| `labelAc` | text | `—` | AC umbenennen: Eigener Begriff für AC in Toolbar, Legende, Spaltenköpfen, Tooltips, Titel und Fußzeilen (z. B. „Ist“). Leer = AC |
| `labelPy` | text | `—` | PY umbenennen: Eigener Begriff für PY, auch in den ΔPY-Köpfen (z. B. „Vorjahr“). Leer = PY |
| `labelPl` | text | `—` | PL umbenennen: Eigener Begriff für PL, auch in den ΔPL-Köpfen (z. B. „Budget“). Leer = PL |
| `labelFc` | text | `—` | FC umbenennen: Eigener Begriff für FC (z. B. „Prognose“). Leer = FC |

### Objekt `style` — Stil

| Property | Typ | Default | Bedeutung (de-DE-Pane) |
| --- | --- | --- | --- |
| `appearance` | enum `auto` · `light` · `dark` | `auto` | Erscheinungsbild: „Auto“ erkennt dunkle Berichts-Themes an der Hintergrundfarbe und stellt Tinte, Achsen und Flächen auf helle Töne um; von Hand dunkel gefärbte Seiten brauchen „Dunkel“. Standard: Auto |
| `variancePreset` | enum `auto` · `teal` · `ibcs` · `blueOrange` · `bw` | `auto` | Abweichungsfarben-Preset: Blau / Orange ist das ColorBrewer-Paar #2C7BB6 / #E66101, bei Rot-Grün-Sehschwäche unterscheidbar, im Schwarzweiß-Druck nicht (1.11 korrigiert). **1.11 `bw` Schwarzweiß-Druck:** günstig dunkelgrau, ungünstig schwarz kreuzschraffiert (Pin-Köpfe als Ring), neutral mittelgrau. Auto behält die Abweichungsfarben oben. Die beiden Farbwähler darunter übersteuern weiterhin (ein Wähler für ungünstig schaltet die Kreuzschraffur ab). Standard: Auto. Falle 40 |
| `colorMode` | enum `teal` · `ibcs` | `teal` | Abweichungsfarben: Teal ersetzt IBCS-Grün, damit es bei Rot-Grün-Sehschwäche lesbar bleibt (dokumentierte Abweichung). Standard: Teal |
| `goodColor` | color | `—` | Farbe günstige Δ (Überschreibung): Leer = Farbe des Abweichungsmodus |
| `badColor` | color | `—` | Farbe ungünstige Δ (Überschreibung): Leer = Farbe des Abweichungsmodus |
| `neutralList` | text | `—` | Neutrale Abweichungen (1.11): kommagetrennte Zeilennamen oder IDs, deren Δ-Elemente in der neutralen Farbe stehen, nie rot oder grün, nie Schwellen-Rot. Wie das Token `neutral`; Render-Zeit (kein Neubau). Falle 39 |
| `neutralColor` | color | `—` | Farbe neutrale Δ (1.11): leer = Blau #3A6FB0 (dunkel #6FA0DC), Schwarzweiß-Druck mittelgrau, hoher Kontrast Vordergrund |
| `accentColor` | color | `#404040` | Akzentfarbe Bedienelemente: Aktive Toolbar-Knöpfe, Zurück-Knopf und Breadcrumb-Hover — nie Datenmarken oder Achsen. Standard: #404040 |
| `pageBackground` | color | `#FFFFFF` | Hintergrund Seite: Grund des Statements, des Baums und der Kachel-Ansicht. Standard: weiß (im Dunkelmodus dunkel) |
| `cardBackground` | color | `#FFFFFF` | Hintergrund Kacheln: Füllung der Baumkarten, Kacheln und des Hover-Panels. Standard: weiß (im Dunkelmodus dunkel) |
| `fontPreset` | enum `hd` · `fullhd` · `uhd` | `hd` | Schriftgrößen-Preset: Skaliert alle Beschriftungen auf einmal: HD ×1 · Full HD ×1,25 · UHD ×1,6. Standard: HD |
| `fontZoom` | numeric | `100` | Schrift-Feinskalierung (%): 80–160 % zusätzlich zum Preset (100 = Preset unverändert). Standard: 100 |
| `headerFontSize` | numeric | `0` | Schriftgröße Kopfzeilen (px, 0 = automatisch): 0 = automatisch (eingebaute Größen), sonst 7–20 px. Standard: 0 |
| `headerColor` | color | `—` | Schriftfarbe Kopfzeilen (Überschreibung): Leer = eingebautes weiches Grau |
| `density` | enum `normal` · `compact` | `normal` | Standard-Dichte: Zeilenhöhe beim Öffnen des Berichts; Leser schalten sie in der Toolbar um. Standard: Normal |
| `stickyHeader` | bool | `true` | Kopfbereich fixieren: Titel, Toolbar, Legende und Spaltenköpfe bleiben oben, während die Zeilen scrollen. Standard: an |
| `interactions` | bool | `true` | Selektion & Kontextmenü aktiv: Klick setzt die Seiten-Selektion (Kreuzfilterung, Drillthrough), Rechtsklick öffnet das native Menü. Standard: an |

### Objekt `titleBlock` — Titelblock

| Property | Typ | Default | Bedeutung (de-DE-Pane) |
| --- | --- | --- | --- |
| `show` | bool | `true` | Titelblock anzeigen: IBCS-Titel: Berichtseinheit · Kennzahl + Einheit · Zeitraum + Szenarien. Standard: an |
| `unitLine` | text | `—` | Zeile 1 · Berichtseinheit: Wer berichtet — Unternehmen, Segment, Konsolidierungskreis |
| `measureLine` | text | `—` | Zeile 2 · Kennzahl + Einheit: Leer = „GuV (P&L) in <Einheit>“ aus den Daten |
| `periodLine` | text | `—` | Zeile 3 · Zeitraum + Szenarien: Leer = Zeitraum und Szenarien aus den Daten |
| `message` | text | `—` | Message-Zeile (Interpretation): Die Erkenntnis in einem Satz, fett über dem Titel (IBCS SAY) |
| `autoMessage` | bool | `false` | Automatische Botschaft: Erzeugt die Botschafts-Zeile aus der Abweichung der Ergebniszeile und dem stärksten / schwächsten Treiber, wenn keine eigene Botschaft eingegeben ist. Standard: aus |
| `headline` | bool | `false` | Headline-Slot (große Botschaft): Zeigt die Botschaft als große Headline neben dem Titel (Layout der IBCS-12er-Serie); ohne eigene Botschaft die generierte Auto-Botschaft. Standard: aus |
| `footer` | text | `—` | Fußzeile (Datenstand · Quelle): Fußzeile unter dem Statement — z. B. Datenstand und Quelle; wird auch im Export gedruckt |
| `source` | text | `—` | Quelle (1.11): unter dem Statement als „Quelle: …“, auch im Export. Falle 41 |
| `asOf` | text | `—` | Datenstand (1.11): in derselben Zeile als „Stand: …“ |
| `adjusted` | text | `—` | Bereinigung (1.11): Sternchen hinter der Kennzahlzeile, Fußnote „* …“ (z. B. währungsbereinigt) |
| `filterFooter` | bool | `false` | Filter-Fußzeile anzeigen: Zweite Fußzeile mit dem Filterkontext: die gebundene „Filter-Info“-Text-Measure (Report-Filter sind für Custom Visuals nicht sichtbar) plus der eigene Zustand des Visuals — ausgeblendete Nullzeilen, Szenario-Sicht des Lesers. Standard: aus |

Platzhalter (1.11) in `unitLine`, `measureLine`, `periodLine`, `message`, `footer`, `source`, `asOf`,
`adjusted`: `{month}` Berichtsmonat wie im Monatsblock („Juni“), `{mon}` kurz („Jun“), `{ytd}` Fenster
(„Jan..Jun“), `{year}` Jahr der Periode; deutsch `{monat}`, `{jahr}`. Ohne geschweifte Klammern bleibt jeder Text
unverändert.

### Objekt `commentsPanel` — Kommentare (1.11)

| Property | Typ | Default | Bedeutung (de-DE-Pane) |
| --- | --- | --- | --- |
| `editComments` | bool | `false` | Kommentarmodus: im Bearbeitungsmodus öffnet ein Klick auf eine Zeilenbeschriftung (klassische Tabelle, Mega-Tabelle) ein Eingabefeld statt die Zeile zu klappen; der Kommentar wird im Bericht gespeichert und bekommt Marker und Fußnote wie das Kommentarfeld. Leser und Exporte sehen die Kommentare, nie den Editor. Falle 41 |

### Objekt `hierarchy` — Hierarchie

| Property | Typ | Default | Bedeutung (de-DE-Pane) |
| --- | --- | --- | --- |
| `defaultLevel` | numeric | `2` | Standard-Aufklapp-Ebene: Wie tief das Statement aufklappt. 0 = alles aufklappen. Standard: 2 |
| `indent` | numeric | `16` | Einrückung je Ebene (px): Einrückung der Zeilenbeschriftung je Hierarchie-Ebene. Standard: 16 |

### Objekt `emptyState` — Leer-Zustand

| Property | Typ | Default | Bedeutung (de-DE-Pane) |
| --- | --- | --- | --- |
| `mode` | enum `hub` · `demo` · `fields` · `message` | `hub` | Solange Felder fehlen (Bearbeitungsmodus): Start-Hub = große Knöpfe für Feature-Tour, Template-Galerie, Demo und Feld-Intro · Demo = Beispiel-GuV (Smart Start) · Feld-Intro = welches Feld wohin, minimal und im Ausbau · Eigene Nachricht = Titel und Text darunter. Leser sehen immer den Standardtext oder die eigene Nachricht. Standard: Start-Hub |
| `title` | text | `—` | Eigener Titel: Ersetzt die Überschrift, wenn nichts dargestellt wird (im Lesemodus keine Felder gebunden oder Auswahl ohne Zeilen). Leer = Standardtext |
| `body` | text | `—` | Eigener Text: Textkörper unter dem Titel im Leer-Zustand — z. B. ein Hinweis, welche Filter der Leser prüfen soll. Leer = Standardtext |
### Objekt `statement` — Bestand & Fluss (1.7)

| Property | Typ | Default | Bedeutung (de-DE-Pane) |
| --- | --- | --- | --- |
| `stockMode` | enum `auto` · `allStock` · `allFlow` | `auto` | Bestand vs. Fluss: Auto: Zeilen mit dem Zeilentyp-Token stock / Bestand (Stand am Periodenende) oder opening / Anfangsbestand (Stand am Periodenanfang) sind Bestände; Summen und Formeln über Beständen erben das. Alle Zeilen Bestand: reine Bilanz ohne Token-Spalte. Alle Zeilen Fluss: Verhalten vor 1.7. Bestände zeigen im YTD-Block den Stand der letzten Periode, im FY-Ausblick den FC-Endstand und Δ zum selben Stichtag. Standard: Auto |

### Objekt `exceptions` — Ausnahmen (1.7)

| Property | Typ | Default | Bedeutung (de-DE-Pane) |
| --- | --- | --- | --- |
| `enabled` | bool | `false` | Nur Ausnahmen (⚡): Nur Zeilen, deren Δ gegen die Referenz die Schwelle erreicht, behalten ihre Farbe in Δ-Balken, Pins, Δ-Zahlen, Baumkarten und Sankey-Strömen; der Rest ist grau. Leser schalten es in der Toolbar um. Standard: aus |
| `thresholdPct` | numeric | `5` | Schwelle Δ% (ab): Ausnahme ab diesem \|Δ%\|, in ganzen Prozent (Margenzeilen: Prozentpunkte). 0 = nur die absolute Schwelle. Standard: 5 |
| `thresholdAbs` | numeric | `0` | Schwelle Δ absolut (ab): Auch Ausnahme ab diesem \|Δ\|, in Dateneinheiten (vor k/m-Skalierung) — eine der beiden Schwellen reicht. 0 = aus; die Toolbar bietet den Wert von „Wesentlichkeit ab (absolut)" an. Standard: 0 |
| `reference` | enum `auto` · `py` · `pl` · `fc` | `auto` | Referenz: Gegen welches Szenario Δ gemessen wird. Auto folgt der Δ-Referenz der Ansicht (Mega-Table: seinen Δ-Spalten). Standard: Auto |
| `direction` | enum `both` · `up` · `down` | `both` | Richtung: Vorzeichen von Δ gegen die Referenz: darüber, darunter oder beides — nicht günstig/ungünstig, die Bewertung behält ihre Farben. Standard: beide |
| `mode` | enum `gray` · `hide` | `gray` | Rest: Grau: alle Zeilen bleiben, nur die Ausnahmen behalten ihre Farbe. Ausblenden: der Rest tritt in jeder Ansicht zurück — Detailzeilen unter der Schwelle verlassen Tabelle, Mega-Table und Balken; Wasserfall und Kaskaden-Templates (T04B–E, 12A/G/H) fassen sie je Abschnitt zu einem Schritt „übrige (n)“ zusammen (die Kaskade bleibt geschlossen); der Baum klappt ruhige Äste zu einer grauen „+n“-Karte ein, der Sankey bündelt ruhige Ströme zu einem grauen Band je Knoten. Zwischensummen und Ergebniszeilen bleiben immer; eine Fußzeile zählt, was ausgeblendet oder zusammengefasst wurde. Standard: grau |

### Objekt `toolbarColors` — Toolbar-Farben (1.7)

Alle Farben leer = **automatisch** (genau das Aussehen vor 1.7, hell wie dunkel;
die aktive Füllung folgt `style.accentColor`). Hochkontrast ignoriert sie. Gilt
nur für die **Berichts-Toolbar** (Knöpfe, ☰, Template-Dropdown, ⚡-Trennstriche) —
der Start-Hub und sein „☰ Start“-Knopf behalten den Familien-Look.

| Property | Typ | Default | Bedeutung (de-DE-Pane) |
| --- | --- | --- | --- |
| `buttonBackground` | color | `—` | Knopf-Hintergrund: Füllung der nicht gedrückten Knöpfe. Leer = automatisch (Papier des Visuals, im Dunkelmodus dunkel) |
| `buttonText` | color | `—` | Knopf-Text: Beschriftungsfarbe der nicht gedrückten Knöpfe. Leer = automatisch (Tinte des Visuals) |
| `activeBackground` | color | `—` | Aktiver Knopf: Hintergrund — Füllung eines gedrückten Knopfs (aktuelle Ansicht, Einheit, ⚡ …). Leer = automatisch: die Akzentfarbe der Karte Stil (#404040) |
| `activeText` | color | `—` | Aktiver Knopf: Text. Leer = automatisch: weiß auf dunkler, dunkle Tinte (#1E1E1E) auf heller Füllung (relative Luminanz > 0,45) |
| `groupBorder` | color | `—` | Rahmen (Knöpfe und Gruppen): Umriss der Knöpfe, des Template-Dropdowns und des ☰-Knopfs sowie die Trennstriche in einer Gruppe. Leer = automatisch (#DEDCD7, im Dunkelmodus dunkel) |

### Objekt `layout` — Fläche (1.7)

| Property | Typ | Default | Bedeutung (de-DE-Pane) |
| --- | --- | --- | --- |
| `maximize` | bool | `false` | Ganze Kachel nutzen (maximieren): minimale Außenränder, eine Toolbar nur so hoch wie nötig (Gruppennamen neben den Knöpfen), kompakte Kopf- und Fußzeilen. Tabelle, Mega-Table und Balken skalieren Schrift und Zeilen auf die Kachelhöhe (bis ×1,6, hinunter bis 9 px, danach wird gescrollt); Baum und Sankey füllen die Kachel. Standard: aus |

<!-- hidden: columns.templateApplied -->
<!-- hidden: state.uiState -->

### Versteckte / persistierte Properties

| Property | Typ | Inhalt |
| --- | --- | --- |
| `columns.templateApplied` | text | zuletzt angewendetes Template (Echo-Guard). **Beim Vorkonfigurieren = `template` setzen**, sonst wendet das Visual das Template beim ersten Rendern an und überschreibt die Schalter |
| `state.uiState` | text (JSON) | Leser-Zustand der Toolbar, bookmark-fähig (Schema unten) |
| `commentsPanel.userComments` | text (JSON) | 1.11: im Bericht erfasste Kommentare, `{ "<Zeilen-ID>": "Text" }` (IDs wie im Datenvertrag: Konto-ID, im Ebenen-Modus ohne Konto `L:Ebene1¦Ebene2`). Vorkonfigurierbar; leere Texte werden ignoriert |

`state.uiState` (alle Felder optional, Unbekanntes wird ignoriert):

```json
{
  "view": "table",            // table | bars | waterfall | tree | sankey (1.6)
  "preset": "full",           // full | acref | dall | acpydpy | acpldpl | dpct | custom
  "ref": "pl",                // Δ-Referenz der klassischen Ansichten: py | pl | fc
  "unit": "auto",             // auto | none | k | m | b
  "density": "normal",        // normal | compact
  "pctRev": true, "hideZero": false, "fit": false,
  "collapsed": ["OPEX"],      // zugeklappte Zeilen-IDs (Tabelle)
  "spark": [],                // Zeilen-IDs mit offener Sparkline
  "blocks": { "mtd": false, "ytd": true, "fy": false },
  "treeRoot": "", "treeCollapsed": null, "treeCard": "months", "treeStatus": true,
  "treeZoom": null, "treeV": 2,
  "megaMin": "",              // Leser-Szenario des Mega-Tables: "" | ac | fc
  "megaRef": "",              // "" | py | pl | both
  "vals": { "ac": true, "py": true, "pl": true, "fc": false, "d": true },
                              // 1.2: Wertspalten der Eigenen Auswahl (gilt nur bei preset = custom)
  "megaVals": null,           // 1.2: Leser-Wertspalten des Mega-Tables { "min", "py", "pl" } | null = Pane
  "exc": { "on": false, "pct": 5, "abs": 0, "ref": "auto", "dir": "both", "mode": "gray" }
                              // 1.7: ⚡ Nur Ausnahmen = exceptions.enabled / thresholdPct / thresholdAbs /
                              //      reference / direction / mode; fehlende Felder kommen aus dem Pane
}
```

(Kommentare nur zur Erklärung — im PBIR steht reines JSON als String-Literal.)
Pane-Vorgaben gewinnen, sobald sie sich **ändern** (nur die geänderte); sonst
bleibt die Leser-Entscheidung aus `uiState`.

## PBIR-Beispiel (12G-GuV mit Headline, Hausbegriffen, Skalen-Sync)

```json
{
  "visual": {
    "visualType": "pnlByDatenWG3F9A7D2C51E64B08A1C4E7F0B92D6358",
    "query": { "queryState": {
      "levels":         { "projections": [ { "field": { "Column": { "Expression": { "SourceRef": { "Entity": "Konten" } }, "Property": "L1" } }, "queryRef": "Konten.L1" },
                                           { "field": { "Column": { "Expression": { "SourceRef": { "Entity": "Konten" } }, "Property": "L2" } }, "queryRef": "Konten.L2" } ] },
      "rowType":        { "projections": [ { "field": { "Column": { "Expression": { "SourceRef": { "Entity": "Konten" } }, "Property": "RowType" } }, "queryRef": "Konten.RowType" } ] },
      "formulaDef":     { "projections": [ { "field": { "Column": { "Expression": { "SourceRef": { "Entity": "Konten" } }, "Property": "FormulaDef" } }, "queryRef": "Konten.FormulaDef" } ] },
      "signConvention": { "projections": [ { "field": { "Column": { "Expression": { "SourceRef": { "Entity": "Konten" } }, "Property": "Sign" } }, "queryRef": "Konten.Sign" } ] },
      "displayInvert":  { "projections": [ { "field": { "Column": { "Expression": { "SourceRef": { "Entity": "Konten" } }, "Property": "DisplayInvert" } }, "queryRef": "Konten.DisplayInvert" } ] },
      "period":         { "projections": [ { "field": { "Column": { "Expression": { "SourceRef": { "Entity": "Datum" } }, "Property": "Monat" } }, "queryRef": "Datum.Monat" } ] },
      "ac":   { "projections": [ { "field": { "Measure": { "Expression": { "SourceRef": { "Entity": "Kennzahlen" } }, "Property": "AC" } }, "queryRef": "Kennzahlen.AC" } ] },
      "py":   { "projections": [ { "field": { "Measure": { "Expression": { "SourceRef": { "Entity": "Kennzahlen" } }, "Property": "PY" } }, "queryRef": "Kennzahlen.PY" } ] },
      "fcFy": { "projections": [ { "field": { "Measure": { "Expression": { "SourceRef": { "Entity": "Kennzahlen" } }, "Property": "AC&FC FY" } }, "queryRef": "Kennzahlen.AC&FC FY" } ] }
    } },
    "objects": {
      "columns":    [ { "properties": {
        "template":        { "expr": { "Literal": { "Value": "'12G'" } } },
        "templateApplied": { "expr": { "Literal": { "Value": "'12G'" } } },
        "showPY":          { "expr": { "Literal": { "Value": "true" } } },
        "showMinuend":     { "expr": { "Literal": { "Value": "true" } } },
        "valueCascade":    { "expr": { "Literal": { "Value": "true" } } },
        "dPyBar":          { "expr": { "Literal": { "Value": "true" } } },
        "dPyPin":          { "expr": { "Literal": { "Value": "true" } } },
        "blockKind":       { "expr": { "Literal": { "Value": "'fy'" } } } } } ],
      "numbers":    [ { "properties": {
        "decimals":    { "expr": { "Literal": { "Value": "0D" } } },
        "pctDecimals": { "expr": { "Literal": { "Value": "1D" } } },
        "fixedMax":    { "expr": { "Literal": { "Value": "'2m'" } } },
        "fixedVarMax": { "expr": { "Literal": { "Value": "'500k'" } } } } } ],
      "titleBlock": [ { "properties": {
        "unitLine":  { "expr": { "Literal": { "Value": "'Software and Service Group'" } } },
        "headline":  { "expr": { "Literal": { "Value": "true" } } } } } ],
      "labels":     [ { "properties": { "labelAc": { "expr": { "Literal": { "Value": "'Ist'" } } } } } ],
      "style":      [ { "properties": { "variancePreset": { "expr": { "Literal": { "Value": "'blueOrange'" } } } } } ]
    }
  }
}
```

Mit `template` **und** `templateApplied` = `12G` rendert das Visual genau die
geschriebenen Schalter und persistiert nichts. Ohne `templateApplied` setzt es
beim ersten Rendern alle Schalter des Presets (eigene Schalter-Werte im PBIR
werden dann überschrieben).

**Bilanz ohne Token-Spalte (1.7, T05A):** zusätzlich zu den T05A-Schaltern
(`showPY`, `showMinuend`, `dPyAbs`, `dPyPct`, Dezimalen 0 / 1) und
`templateApplied = 'T05A'` das Objekt

```json
"statement": [ { "properties": { "stockMode": { "expr": { "Literal": { "Value": "'allStock'" } } } } } ]
```

Mit Token in der RowType-Spalte (`Account stock`) bleibt `stockMode` auf
`auto` (nicht schreiben). T05B (Cashflow) braucht die Token `opening` am
Anfangsbestand und `stock` am Endbestand (Formel `[Anfangsbestand]+[Operativ]+…`).

## Bekannte Fallen

1. **Echo-Guard (Template-Persistenz):** Ein Template schreibt in EINEM
   `persistProperties`-Merge (`columns` + `numbers` [+ `titleBlock.headline`]).
   Bis das Echo des Hosts zurückkommt, halten veraltete Updates die geschriebenen
   Werte (TTL 5 Updates), danach gewinnt wieder der Pane. Ein Session-Guard
   verhindert Re-Apply-Schleifen, wenn das Echo verloren geht. Agenten, die PBIR
   schreiben: `templateApplied` mitschreiben (siehe oben). Der Toolbar-Zustand
   (`state.uiState`) hat einen eigenen Echo-Guard (TTL 5); ein fremder Zustand
   (Lesezeichen) wirkt sofort.
2. **Perioden:** „Monat" = letzter Monat **mit AC-Daten** (nicht der letzte der
   Achse; 1.9: Standard von `columns.reportMonth`, die anderen Modi in Falle 31);
   YTD = periodengleiches Fenster bis dorthin (PY/PL werden auf dasselbe
   Fenster gekürzt). Ohne `period`-Rolle gibt es nur einen Block, `secondBlock`
   und `blockKind = month` fallen still auf YTD zurück. FY braucht `fcFy`
   (sonst Rückfall auf YTD); PY im FY-Block = Summe aller PY-Perioden.
3. **Mega vs. klassisch:** Der Mega-Table gilt nur in der Tabellen-Ansicht
   (`megaInView`). In Balken/Waterfall/Baum/Sankey zeigen dieselben Daten die
   klassischen Spalten — ein gesetztes Template ändert dort nichts. Im
   Mega-Modus blendet die Toolbar Spalten-Preset, Δ-Referenz, Perioden und Fit
   aus (die Spalten kommen aus dem Pane); Leser schalten Szenario/Referenz nur
   mit `toolbar.showScenario`, die Wertspalten (1.2) mit `toolbar.showValues`.
4. **Minuend PL (12H):** `minuend = pl` braucht die PL-Rolle (sonst AC). Ein ΔPL
   gegen sich selbst existiert nicht — ΔPL-Schalter wirken dann nicht, `showPL`
   und `showMinuend` ergeben EINE PL-Spalte.
5. **Skalen im Mega-Table (1.5, IBCS 2.0 / ISO 24896):** eine Skala je Einheit
   über alle Perioden-Blöcke (Δ-Balken, Δ-Wasserfälle und Wert-Kaskaden teilen
   sie, Pins haben eine zweite). 1.5.1: zwischen Blöcken (Monat | YTD | FY) gibt
   es keinen Faktor mehr, auch wenn der Monat dabei kurz wird. Einziger Faktor:
   Δ gegenüber den Wert-Kaskaden (12A, 12G, 12H), wenn die Δ-Balken bei der
   Kaskadenskala unter die Mindest-Datenfläche fielen; dann ein runder Faktor für
   alle Δ-Spalten der Tabelle, im Kopf („ΔPY ×5") und im Skalenhinweis genannt.
   Gekappte Ausreißer laufen in eine Ausreißerzone
   (Bruchzeichen, Dreieck, Zahl außen); die Kappungsgrenze gilt tabellenweit.
   Templates schreiben `numbers.pctDecimals = 1`. Dieselbe Regel gilt in Balken-
   und Wasserfall-Ansicht (Δ-Balken in der Skala der Wertbalken, sonst „ΔPL ×5")
   und im Baum (eine Kartenskala je Einheit, kleine Karten „×n"); Hover-Lupe und
   Kachel-Hauptchart sind als eigene Skala gekennzeichnet.
6. **Skalen-Sync** (`fixedMax`/`fixedVarMax`): Text in **Dateneinheiten** (vor
   k/m/b-Skalierung), Suffixe k/m/b, Komma oder Punkt. Es ist ein
   **Mindest**-Maximum wie im ChartKitchen: größere Daten erweitern die Skala
   weiterhin. `fixedMax` hält die Wert-Kaskaden (12A/12G/12H) bei `[0, max]`,
   `fixedVarMax` die Δ-Balken und Δ-Wasserfälle bei `±max` (jeweils mit Platz
   für die fette Zahl); Δ%-Pins bleiben immer automatisch. In den 12er-Templates
   sind Kaskade und Δ eine Einheit: die kleinere der beiden Skalen gilt für beide.
   Gleiche Pixel je Betrag über Reiter einer Gruppe gibt es bei gleich großen
   Kacheln, gleichem Template-Spaltensatz und gleicher Schriftgröße, wenn kein
   Reiter über die Werte hinausgeht. In 12A/12G/12H **beide** Werte setzen:
   sonst kann ein Reiter „ΔPY ×5" bekommen und ein anderer nicht (gemessen bei
   1566 × 742: nur `fixedMax` 2k → 12H Δ ×5, 12A/12G ×1; mit `fixedVarMax`
   gleich 0,158 px je Einheit in allen drei). Im Bearbeitungsmodus steht
   „Skala fixiert" unter der Tabelle, für Leser im Skalenhinweis.
7. **`variancePreset = auto`** folgt dem älteren `colorMode` (teal/ibcs); jeder
   andere Wert übersteuert ihn (der colorMode-Schalter verschwindet dann aus dem
   Pane). `goodColor`/`badColor` übersteuern beides. Hochkontrast ignoriert alles
   (Muster statt Farbe).
8. **const enums der API:** `powerbi.VisualDataChangeOperationKind`,
   `ViewMode` u. a. sind in der d.ts als `const enum` deklariert — zur Laufzeit
   gibt es kein Objekt. Im Code als Zahl spiegeln (`OP_APPEND = 1`), nie
   `powerbi.X.Y` zur Laufzeit lesen (esbuild-Harness bricht sonst).
9. **Export/Abo** (`allowInteractions = false`): keine Toolbar, alle Zeilen
   aufgeklappt (`columns.exportExpandAll`), keine Virtualisierung, keine
   Autoren-Notiz „Skala fixiert" unter der Tabelle (im Mega-Table nennt der
   Skalenhinweis eine fixierte Skala auch im Export, 1.5). Bildschirm und PDF
   dürfen sich absichtlich unterscheiden.
10. **Formelzeilen** verweisen per Zeilen**name** — doppelte Namen machen die
   Referenz mehrdeutig (Fehler an der Zeile). Σ-treue Rundung lässt Formel- und
   Margenzeilen aus.
11. **Template-Auswahl in der Toolbar (1.2)** ist ein Autoren-Werkzeug: Sie
    erscheint nur, wenn der Host `viewMode` ≥ 1 meldet (Desktop-Bearbeitung,
    Service-Bearbeiten), und schreibt `columns.template` + `templateApplied` +
    alle Schalter in einem Merge, also genau das, was ein PBIR-Agent auch
    schreiben soll. Dieselbe Bedingung gilt für die Umschalter im Leerzustand
    (`emptyState.mode`). Ohne gemeldeten View-Mode (Test-Harness) gibt es beides
    nicht.
12. **Wertspalten-Schalter (1.2):** Ein Klick in der Gruppe „Wertspalten"
    schreibt `preset = custom` + `vals` in `state.uiState`. Ein geändertes
    `columns.preset` oder `colAc…colDelta` im Pane gewinnt wie jede
    Pane-Vorgabe. Ein PBIR-Agent setzt für eine feste freie Kombination
    `preset = 'custom'` plus die `col*`-Schalter.
13. **Spalten-Kategorie (1.2)** wirkt in der klassischen Tabellen-Ansicht und (1.11) mit
    `columns.megaCategory` in der Mega-Tabelle (Falle 38).
    Die Kategorie-Blöcke rechnen ohne Σ-treue Rundung und ohne „% vom Umsatz"
    (beides bleibt im Gesamt-Block). Nicht-additive Measures (Durchschnitte,
    distinct counts) ergeben im Gesamt-Block die Summe der Kategorien, nicht
    den Modellwert. Die gleiche Regel gilt schon für die Periode.
14. **Start-Hub (1.3):** Ohne Felder zeigt der Bearbeitungsmodus (`viewMode` ≥ 1 oder
    kein gemeldeter View-Mode, Bühne ≥ 300 × 220 px, `allowInteractions` nicht
    false) den Hub: Tour (1.6: 8 Karten mit Mini-Renderings, Karte 8 = Sankey), Template-Galerie
    (18 Kacheln, 1.7: 20, 1.8: 23 — T05A/T05B zeichnen ihr eigenes Beispiel aus `src/demo-stock.ts`), Demo, Feld-Intro (1.4: dazu „🚀 Loslegen" und die untere Leiste). Leser, Export und kleine Visuals bekommen wie
    bisher den Landing-Text. Mit gebundenen Daten öffnet der Toolbar-Knopf
    „☰ Start" (nur `viewMode` ≥ 1) den Hub als Overlay; Schließen stellt die
    Ansicht unverändert her. Ein Galerie-Klick schreibt in **einem** Merge
    `columns` (`template`, `templateApplied`, alle Schalter) + `numbers` (+
    `titleBlock.headline`) und, wenn die Ansicht nicht Tabelle war,
    `state.uiState.view = table`. **PBIR-Agenten:** Wer einen Bericht ohne Hub
    ausliefern will, setzt `emptyState.mode` = `demo` / `fields` / `message`;
    ein vorkonfiguriertes Template braucht wie bisher `templateApplied`. Die
    Minis sind verschachtelte Visual-Instanzen über der Demo (`renderMini`),
    ohne Persist, Selektion und Tooltips. Der Hub zeichnet sie nach dem ersten
    Paint in Päckchen.
15. **Template erneut anwenden (1.3):** Ein natives Dropdown feuert für den
    bereits gewählten Eintrag kein `change`. Wiederanwenden geht über einen Klick
    auf die aktive Galerie-Kachel oder über „↺ Zum Template zurück" (nur
    sichtbar, wenn Template-Schalter abweichen). Beide schreiben unbedingt
    (`applyMegaTemplate(tpl, true)`, Echo-Guard wie beim Dropdown); ein
    PBIR-Agent muss dafür nichts tun, `template` + `templateApplied` reichen.
16. **Hub-Polish (1.4):** Die Galerie ordnet die Kacheln (1.7: 20, 1.8: 23) in
    Zweck-Gruppen (`HUB_GALLERY` in `src/hub.ts`: Struktur-Vergleich · Forecast ·
    GuV-Statement · 1.7 Bilanz & Cashflow · Report-Ansichten; die klassische Tabelle steht zuletzt) —
    die Enum-Reihenfolge von `columns.template` bleibt Pane-Reihenfolge. Die
    untere Leiste jeder Hub-Seite schreibt `style.fontPreset` (`hd` · `fullhd` ·
    `uhd`) per `persistProperties` mit Echo-Guard (TTL 5) — dieselbe Property wie
    der Formatbereich; ein PBIR-Agent setzt sie wie bisher direkt. „📖 Doku
    öffnen" erscheint nur bei `viewMode` ≥ 1 und ruft `host.launchUrl`
    (`pnl-doku.html` für `de-*`, sonst `pnl-doku_en.html`). Das Feld-Intro des
    Hubs listet alle Rollen aus `FIELD_GROUPS` (Test: = capabilities.json);
    der Modus `emptyState.mode = fields` zeigt weiter das knappe 1.2-Intro.
    „🚀 Loslegen" ist lokaler Zustand: die Häkchen lesen gebundene Rollen,
    `labels.*`, `columns.thresholds`/`materiality*` und `numbers.*Decimals`.
17. **Baum unantastbar:** Der Werttreiberbaum hat eigenen Klapp-Zustand
    (`treeCollapsed`) und SVG-Titel statt Tooltips; Mega-/Finance-Schalter wirken
    dort nicht. Seit 1.6 teilt der Sankey diesen Zustand (`treeRoot`,
    `treeCollapsed`, `treeZoom`): ein im Sankey zugeklappter Ast ist auch im Baum zu.
18. **Angebotene Ansichten (1.6):** `toolbar.viewTable … viewSankey` steuern nur,
    welche Knöpfe die Ansichts-Gruppe zeigt (Reihenfolge Tabelle → Balken →
    Waterfall → Baum → Sankey); bleibt genau eine übrig, entfällt die Gruppe.
    Zeigt `state.uiState.view` (gespeichert oder Lesezeichen) auf eine
    abgeschaltete Ansicht, zeichnet das Visual still die **erste angebotene** —
    ein reiner Anzeige-Fallback (`view()` in visual.ts), `uiState.view` wird
    **nicht** überschrieben; ein späterer Toolbar-Klick (z. B. Einheit) schreibt
    den Zustand mit der alten Ansicht zurück, und nach dem Wiedereinschalten ist
    sie wieder da. Sind alle fünf aus, bleibt die Tabelle. Ein gespeicherter
    Kachel-Zoom (`treeZoom`) öffnet nur, wenn die gezeichnete Ansicht Baum oder
    Sankey ist. Alle Lese-Stellen der Ansicht (Toolbar-Gruppen, `megaInView`,
    Spalten-Kategorie, Pane-Gates, Hochkontrast) gehen über die gezeichnete
    Ansicht. **PBIR-Agenten:** Für einen Bericht mit fester Ansicht genügt,
    die anderen vier Schalter auf `false` zu setzen; `uiState` muss dafür nicht
    geschrieben werden (ein frischer Bericht öffnet in der ersten angebotenen).
19. **Sankey (1.6):** Fluss über dem Graphen des Baums (`buildTreeCtx(true)`):
    Werte = periodengerechtes AC-YTD (`ytdDisplay`), eine Skala für alle Spalten.
    Eine KPI-Wurzel (Net margin) gibt den Fluss an ihren ersten Wert-Operanden
    ab; × und ÷ beenden den Fluss (Endknoten ohne Chevron). Fluss-Regel je
    Knoten: Beiträge mit seinem Vorzeichen fließen von links zu, Gegenbeiträge
    (Kosten) stehen in seiner Spalte darunter und werden aus demselben Zufluss
    gespeist; ein Kostenknoten zerlegt sich nach rechts. Eine gestapelte
    Zuordnung je Knoten ⇒ die Bänder eines Anschlusses ergeben die Knotenhöhe;
    nur inkonsistente Daten (Eigenwert eines Summenknotens, Formel mit
    Konstante) erzeugen ein graues Rest-Band „Sonstige". Farben: Kosten =
    ungünstige, Gewinn-Strang = günstige Farbe (Presets/Overrides wirken),
    reine Zufluss-Zerlegung grau; Dark Mode tönt die Bänder zum dunklen Papier,
    **Hochkontrast** zeichnet Muster (Gewinn gefüllt, Kosten umrandet/schraffiert,
    neutral gestrichelt/gepunktet). %-Basis = `columns.revenueBase`, sonst die
    Umsatzzeile der %-vom-Umsatz-Spalte, bei reiner Hierarchie die Fluss-Wurzel.
    Klick → Kachel-Zoom („← Zurück zum Sankey"), Rechtsklick → Kontextmenü,
    Hover → IBCS-Detail-Panel. Bewusst **außerhalb der IBCS-Notation**: der
    Footer sagt es (`UI_FooterSankey`), die Kachel-Ansicht bleibt IBCS. Volle
    Spalten behalten nur die Labels der größten Knoten (Rest per Tooltip).
    Export druckt den Sankey ohne Toolbar, mit dem gespeicherten Klapp-Zustand.

20. **Bestand vs. Fluss (1.7):** Jede Zeile ist Fluss (Monate summieren) oder
    Bestand (Stand zeigen). Quelle der Wahrheit ist `engine.ts`
    (`parseRowTypeInfo`, `classifyStock`, `windowValue`).
    - **Token:** nur eine RowType-Zelle mit `stock`/`opening`/`flow`-Token wird
      in Wörter zerlegt — `net margin` bleibt Account wie vor 1.7, `Subtotal
      stock` ist Subtotal + Bestand. `statement.stockMode`: `auto` (Token +
      Vererbung), `allStock` (jede Zeile Bestand, `opening` bleibt Anfangsbestand),
      `allFlow` (Token ignoriert = 1.6). Der Modus entscheidet beim Parsen
      (Fingerprint); ein Template, das ihn ändert, baut das Modell sofort neu
      und hält ihn per Echo-Guard (`megaPending.stmt`) durch veraltete Updates.
    - **Vererbung:** Summe ohne Token = Bestand, wenn alle beitragenden Kinder
      Bestände sind; Formel/KPI, wenn alle Operanden Bestände sind; gemischt
      (Bestand ± Fluss) nach dem **ersten Operanden** (dann immer „Stand am
      Ende": Anfangsbestand + Cashflows = Endbestand). Gemischte Summe bleibt
      Fluss. Ohne Token nennt ein Hinweis unter der Tabelle (nur
      Bearbeitungsmodus, `data-pnl="stock-note"`) die Zeilen.
    - **Rechenregeln** (Tabelle im Bericht 1.7): Monat = Monatsstand ·
      YTD = Stand im letzten Ist-Monat (Anfangsbestand: im ersten Monat des
      Fensters) · FY = `fcFy`/`plFy` wie geliefert, ohne FY-Rollen FC-/PL-Endstand ·
      Δ/Δ% = Stand gegen Stand zum selben Stichtag (PY = Vorjahresstichtag,
      FY-Block: PY = Vorjahres-Endstand). Formeln über Beständen rechnen auf
      den Fensterwerten ihrer Operanden; `node.computed` eines Bestands ist der
      Stand am Ende der gebundenen Periode (AC: letzter Ist-Monat).
    - **Ansichten:** Mega-Table: Bestands-Wurzeln sind eigene „="-Ketten,
      ankern in Δ-Wasserfall und Wert-Kaskade, Bestands-Summen der obersten
      Ebene tragen den Doppelstrich (`MegaRow.dbl`), im 12G-Stapel ist ein
      Bestand ein schraffierter Balken (FC-Endstand, kein YTD-Anteil). Klassische
      Tabelle: Doppelstrich unter Bestands-Summen der obersten Ebene. Balken
      und Wasserfall lesen in Modellen mit Beständen **jede** Zeile im Fenster
      ihres Blocks (sonst wie 1.6 die ganze Periode), Bestände ankern im
      Wasserfall (in einer Bestands-Summe setzen sich die Positionen darin
      zusammen). Baum: Bestandsknoten normal (Stand). Sankey: Bestände sind
      neutrale Anker — grauer Knoten, graue Bänder, nie Gewinn-Strang oder
      Kosten; Abflüsse bleiben rot.
    - **Σ-treue Rundung:** verteilt nur unter Zeilen derselben Art (alle Fluss
      oder alle Bestand gleicher Aggregation) — eine Summe aus Ständen und
      Bewegungen wird nie auf ihre Kinder verteilt.
    - **Datenmodell:** Bestände ultimo je Monat liefern, nie kumuliert;
      Passiva aus einer Saldenliste mit `SignConvention -1` (Haben-Salden
      negativ geliefert), `DisplayInvert false`, `VarianceInvert` nach Fachlogik
      (`-1 · false · true` ist bei Beständen kein Doppel-Dreh). Skill
      `finance-data-model`, `konten-dimension.md` §4a/§6.

21. **Nur Ausnahmen (⚡, 1.7) vs. Wesentlichkeit:** Quelle der Wahrheit für die
    Regel ist `engine.isExceptionVariance`, die Anbindung `excFn`/`excOf` in
    visual.ts (einmal je Render gebaut, je Zeile memoisiert).
    - **Regel:** Ausnahme = \|Δ%\| ≥ `thresholdPct` **oder** \|Δ\| ≥
      `thresholdAbs` (eins reicht; Δ% bei Referenz 0 = unendlich), Richtung nach
      dem Vorzeichen von Δ in **Anzeige**-Orientierung (eine gewachsene Kostenzeile
      mit `DisplayInvert` ist ▲ darüber, obwohl ungünstig). Die Farbe bleibt die
      Engine-Bewertung (`VarianceInvert`). Margen/KPI: Schwelle in pp, die
      absolute gilt nicht. Ein Zeilen-Merkmal: Ausnahme, wenn **irgendein
      sichtbarer** Δ der Zeile (jeder Perioden-Block × Referenz) reißt — dann
      behalten alle ihre Δ-Elemente die Farbe.
    - **Welches Δ:** Referenz `auto` = die Δ-Spalten der Ansicht (`deltaCombos`;
      Mega-Table: `activeRefs`, analysiertes Szenario als Minuend), ohne Δ-Spalten
      die Δ-Referenz der Toolbar; fest (`py`/`pl`/`fc`) = diese in jedem
      sichtbaren Block (FY-Block: PL → PL FY). Baum und Sankey: AC gegen die
      Referenz im periodengerechten YTD (wie ihre Karten). Bestände vergleichen
      Stand gegen Stand (die vorhandene Block-Δ).
    - **Wirkung:** Nicht-Ausnahmen nehmen die Grau-Mechanik der Wesentlichkeit
      (`mat` in `bodyRow`/`catCell`, `MegaDelta.immaterial` + neu `quiet`) —
      Δ-Zahlen, Balken, Pins, Δ-Wasserfall-Stufen, pp-Texte; die rote
      „Δ rot unter Schwelle"-Regel gewinnt weiter. Baum: Karte `opacity 0.5`,
      Status-Rand und Δ% grau. Sankey: mit ⚡ färbt er **Abweichungen statt
      Familien** — Ausnahmen-Ströme in günstig/ungünstig ihres Δ, alles andere grau
      (`data-sk-fam` bleibt, `data-sk-tone`/`data-sk-exc` neu); ein Band gehört
      zum Kind-Knoten (Eltern-Kind), unter Geschwistern zum Kostenknoten.
      Hochkontrast (Mega-Table, Sankey): Rest gestrichelt ohne Füllung/Muster
      (`stroke-dasharray 2,2`).
    - **Ausblenden (`mode = hide`) — in jeder Ansicht** (Polish; bis dahin nur
      Blatt-Konten in Tabelle/Balken, alles andere fiel still auf grau zurück —
      auf der Standard-Aufklappebene verschwand deshalb oft gar nichts, der
      Nutzertest: „das Wegfiltern geht noch nicht“). Quelle der Wahrheit:
      `excHideMode`, `excQuiet`, `excPlan`, `excFoldGraph` in visual.ts,
      `engine.mergeNodes`.
      - **Ruhige Detailzeile** (`excQuiet`): Konto oder Gruppe, die keine Kinder
        zeigt (Blatt oder zugeklappt **unterhalb** der obersten Ebene), ohne
        Ausnahme in sich **und darunter**. Nie: Formel-, Margen-, Trennzeilen,
        offene Gruppen (bleiben als Summenzeile, auch wenn alle Kinder gehen),
        zugeklappte Blöcke der obersten Ebene, der Waisen-Topf.
      - **Tabelle, Mega-Table ohne Kaskade, Balken** (`drop`): ruhige
        Detailzeilen verschwinden. Fußzeile „n Zeilen unter der Schwelle
        ausgeblendet“.
      - **Zeilen-Wasserfall und Kaskaden-Templates** (T04B–E, 12A/G/H, `sum`):
        je Geschwisterliste und Abschnitt (zwischen zwei Ankern: Formel-, Marge-,
        Trennzeile, Bestands-Anker; auf der obersten Ebene zusätzlich jeder
        Block mit Kindern) werden **mindestens zwei** ruhige Schritte zu EINER
        Zeile „übrige (n)“ am Abschnittsende (Summe ihrer Werte und Monate,
        `mergeNodes`; ein einzelner ruhiger Schritt bleibt, grau). Sind **alle**
        Kinder einer offenen Zeile ruhig, verschwinden sie, die Zeile ist selbst
        ihre Summe. Σ behalten + übrige = Eltern ⇒ die Kaskade bleibt
        geschlossen (Test: Spannen und =-Zeilen landen exakt). „übrige“ ist nie
        eine Ausnahme (grau, kursiv, Mitglieder im Tooltip, Auswahl = alle
        Mitglieder, Σ-treue Rundung = Σ der gedruckten Mitglieder). Fußzeile
        „n Schritte unter der Schwelle zu „übrige“ bzw. in ihre Summe
        zusammengefasst“.
      - **Baum** (`tree`): ein Ast ist ruhig, wenn weder seine Karte noch eine
        darunter (im ganzen gebauten Graphen, auch zugeklappt) Ausnahme ist.
        Alle ruhigen Äste einer Karte → EINE kompakte graue, gestrichelte
        Karte „+n übrige“ (`data-pnl="tree-rest"`, Namen im Tooltip, Operator
        nur, wenn alle gleich). Der Pfad von der Wurzel zu jeder Ausnahme bleibt.
        Fußzeile „n Knoten … zu „+n“ eingeklappt“.
      - **Sankey** (`flow`): ruhige Ströme eines Knotens werden je Operator und
        Seite (Zufluss/Abfluss) ab zwei zu EINEM grauen Band „übrige (n)“
        gebündelt (`data-sk-rest`, kein Klick in die Kachel); ein einzelner
        ruhiger Strom bleibt, aber als Endknoten (was in ihn fließt, ist auch
        ruhig). Ports summieren weiter exakt, eine Skala, %-Basis bleibt die
        Umsatzzeile. Fußzeile „n Ströme … gebündelt bzw. eingeklappt“.
      - Die Kachel-Ansicht kennt kein Ausblenden (die ⚡-Gruppe fehlt dort).
        Alle Fußzeilen auch im Export. Grau-Modus und ⚡ aus unverändert
        (byte-gleich).
    - **Wesentlichkeit** (`columns.materialityAbs/Pct`) bleibt unabhängig und
      immer aktiv: sie graut, was beide Schwellen **nicht** überschreitet (UND,
      Margen ausgenommen); ⚡ graut, was **keine** seiner Schwellen erreicht (ODER).
      Mit beiden an graut eine Zeile, sobald einer der beiden Gründe greift. Die
      Toolbar bietet `materialityAbs` als absolute ⚡-Schwelle an (Knopf
      „\|Δ\| ≥ …", setzt `thresholdAbs`).
    - **Persistenz:** Ein Toolbar-Klick schreibt in **einem** Merge
      `state.uiState` (Feld `exc`, Echo-Guard wie Falle 1/9) **und** die sechs
      `exceptions.*`-Properties (Spiegel im Pane). Das Echo dieses Spiegels ist
      keine Pane-Änderung (`excWritten`); eine echte Pane-Änderung gewinnt wie jede
      Pane-Vorgabe. Templates und Hub schreiben `exceptions` nie. Lesezeichen
      wirken sofort; Export rendert den gespeicherten Zustand ohne Toolbar.
    - **Toolbar:** Die Gruppe steht zuletzt in der Toolbar-Zeile, klappt mit ☰
      (`toolbar.foldable`) wie alle Gruppen und zeigt aus nur „⚡"; an kommen
      Stepper (− \|Δ%\| ≥ 5 % +, Stufen 1 … 100), „\|Δ\| ≥ …", Auto · PY · PL · FC,
      ▲ · ▼ · ▲▼ und ⬚ grau · ⊘ ausblenden dazu (`data-pnl="tb-exc-…"`). Sie
      entfällt im Kachel-Zoom und ohne gebundenes PY/PL/FC. Leser (auch
      `viewMode` 0) bedienen sie; der Tooltip von ⚡ nennt die aktuelle Regel.
    - **PBIR-Agenten:** Für einen Bericht mit festem ⚡ genügt das Objekt
      `exceptions` (`enabled: true` …); `uiState` muss dafür nicht geschrieben
      werden. Ohne Leser-Schalter: `toolbar.showExceptions = false`.

22. **Cross-Highlight (1.7, `supportsHighlight: true`) — maximal im Sankey,
    sonst wie ein Filter:** Klickt ein Leser in einem anderen Visual (Balken,
    Karte, Slicer-Visual), schickt der Host die **ungefilterte** Abfrage und je
    Measure-Spalte zusätzlich `highlights` (null, wo die Markierung keine Daten
    hat). Entscheidung des Produktverantwortlichen: „Cross-Highlight maximal im
    Sankey, sonst raus — nur Filter.“ Quelle der Wahrheit: `buildModels`,
    `hlFilterRows`, `hlSelect`, `parseRows(…, marked)` in visual.ts, pure Helfer
    `markedShare`, `stackPairs`, `sameShape` in engine.ts.
    - **Drei Modelle je Markierung:** das Ganze aus `values` (`hlWhole`), der
      markierte Teil in der Form des Ganzen (`hlPart`, gleiche Ids und Monate,
      `sameShape`) — beide nur für den Sankey — und das **Filter-Modell**
      (`hlFilter`): genau die Zeilen, die ein Filter auf dieselbe Auswahl
      liefert (Datenzeilen mit markiertem Wert, dazu Strukturzeilen ohne jeden
      Wert im Ganzen wie Formel- und Margenzeilen), Monate, Spalten-Kategorien
      und Optionen aus diesen Zeilen. `hlSelect` wählt je Render: Sankey (nicht
      seine Kachel) → `hlPart` + `hlFull = hlWhole`, jede andere Ansicht →
      Filter-Modell, `hlFull = null`; ein Wechsel erhöht `modelVer` (Caches).
      Hat die Auswahl gar keine Daten, zeigen die Filter-Ansichten den
      Leerzustand. Der Fingerprint nimmt die `highlights` nur auf, wenn sie da
      sind; jede neue Markierung baut neu, die Rückkehr ohne Markierung auch.
    - **Tabelle, Mega-Table, Balken, Wasserfall, Baum, Kachel-Ansicht:**
      byte-gleich zur selben Auswahl als Filter (Test F12 und tree-interact:
      auch ohne „Nullzeilen ausblenden“; nur SVG-Muster-Ids, die den
      Datenzeilen-Index tragen, sind ausgenommen). Zeilen ohne markierten Wert
      verschwinden, Periodenfenster, Skalen, % vom Umsatz, Δ, Wesentlichkeit
      und ⚡ rechnen auf der Auswahl, **keine** Fußzeile, keine Anteilsleisten
      oder „von …“ im Baum.
    - **Sankey:** Geometrie aus dem Ganzen (Knoten und Bänder stehen exakt wie
      ohne Markierung), das Ganze grau (`data-sk-hl="ctx"`), darin der markierte
      Teil in den Fluss-Farben: Knoten von oben gefüllt (`data-sk-hlbar`,
      `data-sk-share`), Innen-Bänder oben im Band (`data-sk-hl="part"`). Die
      Innen-Bänder kommen aus einem zweiten gestapelten Matching über die
      markierten Beträge (`stackPairs`). Labels „923 von 1 685“, Tooltip
      „Markiert … (54,8 %)“, eigener Hinweis `UI_SankeyHintHl`, Fußzeile
      `data-pnl="hl-note"`: „◐ Markierte Auswahl aus einem anderen Visual … ·
      Net revenue 923 von 1 685 EUR gesamt (54,8 %) · farbig = markierter Teil,
      grau = gesamt“ (Basis = `columns.revenueBase`, sonst erste Wurzel), auch im
      Export. Hochkontrast: das Ganze gestrichelt ohne Muster, der markierte
      Teil mit Muster. Dark Mode: Grau zum dunklen Papier getönt. ⚡ färbt nach
      den markierten Δ (Ausblenden bündelt mit einem Zwilling des Rests im
      Ganzen). Anteile über 100 % kappt `markedShare` auf 1, gegen das
      Vorzeichen des Ganzen auf 0.
    - **Autoren:** Außerhalb des Sankey sieht der Leser beim Hervorheben
      dasselbe wie beim Filtern; wer auch den Sankey filtern will, stellt unter
      Format → „Interaktionen bearbeiten“ am auslösenden Visual das
      Filter-Symbol ein. Selbst-Selektion (Klick in der GuV) erzeugt nach
      Power-BI-Verhalten keine Highlights in der GuV selbst.
    - **Export/Abo:** Highlights → Filter-Bild bzw. Sankey mit Fußzeile; ohne
      Highlights unverändert.
    - **Bestände:** Highlight auf einem Bestand = Teilbestand, Regeln aus
      Falle 20 unverändert.
    - **Tests:** engine-test (zweiter Lauf, Konsistenz, `stackPairs`),
      tree-interact (Block „highlight“: Sankey-Geometrie, Innen-Bänder,
      Port-Summen, Rückweg byte-gleich, HC, dark, de, Export; Baum, Kachel und
      Ansichtswechsel Sankey → Tabelle → Sankey = Filter), finance F12 (alle
      Ansichten außer Sankey byte-gleich zum Filter, Fußzeile nur im Sankey),
      perf („highlight“: drei Parses).

23. **Toolbar-Farben und Fläche (1.7, Polish):**
    - **`toolbarColors`:** gilt für die Knöpfe der Berichts-Toolbar
      (`tbBtn` während `buildToolbar`, Flag `tbPaint`), ☰, Template-Dropdown
      und die ⚡-Trennstriche; Hover = Tönung der eigenen Farbe. Leerzustands-
      Umschalter, Hub und „☰ Start“ bleiben automatisch. Hochkontrast
      (`colorPalette.isHighContrast`) ignoriert die Karte in jeder Ansicht.
      Leer = byte-gleich zu einem Bericht ohne die Karte (Test N).
    - **`layout.maximize`:** Ränder 4 px (Tabelle 2 px) statt 14 px; Toolbar
      mit Gruppennamen **neben** den Knöpfen (eine Zeile je Gruppe, enge
      Abstände — typisch ein bis zwei Zeilen statt drei bis vier), Titel,
      Legende, Fußnoten und Fuß kompakt. Tabelle, Mega-Table, Balken und
      Wasserfall: `fillHeight` misst die Seite und skaliert den Körper
      (`bodyK` auf Schrift, Zeilenhöhe, Spaltenköpfe) bis die Seite die
      Kachelhöhe füllt — höchstens ×1,6, nach unten bis 9 px Körperschrift,
      darunter wird gescrollt; ein Körper, der schon breiter als die Kachel
      ist, wächst nicht, ein gewachsener gibt Breite zurück. Gemessen (Pharma,
      1400 × 900, T04B, Ebene 1): Mega-Schrift 13 → 21 px, Zeile 22 → 36 px
      (×1,6), Kopfblock 130 → 87 px, Seite 694 → 883 von 900 px. Sankey: die gemessene Resthöhe geht in die Flusshöhe (Mindesthöhe
      240 px bleibt). Baum: Karten ×0,8–1,6 bis Breite oder Höhe gefüllt
      (`treeK`). Kachel-Ansicht und Hub-Minis unverändert. Templates setzen
      den Schalter nicht (Autoren-Entscheidung je Kachel).

24. **Kachel-Zoom und Ist = 0 (1.7.1):**
    - **`treeZoomCombo`** hat drei Zonen: Δ%-Pins · Δ-Zone · Werte. Jede Δ-Stufe
      der Kachel liegt auf **einer** Skala (`dPx = unit × mag`), ohne Mindesthöhe
      (höchstens 1 px). `mag` ∈ 1 · 2 · 5 · … · 100, sichtbar als „ΔPL ×n“ am
      Zonenlabel (`data-pnl="combo-dlabel"`, `data-mag`); alle Δ null → ×1. Passt
      das Δ nicht einmal in ×1, schrumpft die ganze Werteskala (`unit = dFit`),
      nie das Δ allein. Keine Stauchung der Monatssäulen mehr (`mk` entfällt).
    - **Bestandszeilen** (`node.stock != null`): keine Monatssummen, keine
      kumulierte Brücke. Gesamtsäule = Stand am Ende der AC&FC-Reihe (`opening`:
      am Anfang), Δ je Monat steht auf der Δ-Achse. Wer hier wieder `acSum +=`
      über Monate schreibt, bricht `test:tile`.
    - **Ist = 0 statt BLANK:** `engine.unpostedActualMonths` erkennt nachlaufende
      Monate mit Ist 0 in **jeder** Zeile und Forecast im selben Monat;
      `dropActuals` setzt dort AC auf null. Entschieden wird einmal auf dem ganzen
      Datenview (`parseRows` ohne `only`/`marked`, Feld `acUnposted`) und auf jede
      Teilmenge angewendet (Spalten-Kategorie, Cross-Highlight) — sonst hätten
      Kategorien verschiedene Kalender. Ohne Forecast im Monat bleibt eine 0 eine
      echte 0. Autorenhinweis `UI_AcUnposted` nur im Bearbeitungsmodus.

25. **Referenzblätter und ihre Fehler (Stand 19.11.2026):** Wer ein Template
    gegen ein IBCS-Blatt prüft und eine Zahl anders findet, schaut zuerst in
    `TEMPLATE-GUIDE.md` §5.2. Dort stehen die bestätigten Blattfehler mit
    Blattfassung (Datum in der Fußzeile des Blatts), z. B. T03B ΔPY Group result
    (+169.7 gedruckt, +193.5 richtig), T01A Japan `+770` und Schwelle `<-2`,
    „Gross margin" als operative Marge in T03A/T03B/T04C/T04E/12G, T04E voller
    Pin-Kopf. Behoben in den Fassungen vom 17./18.11.2026: T03A, 12H, T04C/T04E
    Financial income, T01A/T01B Dezimalen. `prototype/refs/` zeigt noch die
    Juli-Fassungen. Druckfehler nie nachbauen; das Visual rechnet selbst.
26. **Gesamtzeile über mehrere Wurzeln (1.8, `structureTotal`):** Nur Strukturdaten
    (nie GuV), nur bei mindestens zwei Wurzeln mit Wert (hideZero zählt, ⚡ nicht,
    der Orphan-Bucket wird summiert, zählt aber nicht als Wurzel). Ohne
    Zwischensummen (T01A) klappen die Wurzeln weg: Blätter plus Gesamtzeile. Mit
    „% vom Umsatz" und leerer Basiszeile ist die Gesamtzeile die Basis. Der Knoten
    ist `engine.syntheticTotal` (id `__TOTAL__`, nicht in `model.byId`), je
    Modellobjekt gemerkt (`megaTotalNode`), Name aus `structureTotalLabel` oder
    `UI_Total`. Er ist Anker (`megaAnchor`), bleibt bei jeder Sortierung unten und
    ist nie „Other". Summe wie eine Zwischensumme: nur Account/Subtotal-Wurzeln mit
    ihrer SignConvention; VarianceInvert nur, wenn alle Wurzeln es tragen (bei
    gemischten Wurzeln färbt Δ der Gesamtzeile wie ein Erlös). Klick
    wählt nichts aus und klappt nichts zu (nur Tooltip). Σ-treue Rundung: die
    Zeile druckt die Summe der gedruckten Wurzeln. Die Struktur-Templates (T01x,
    T02x) setzen den Schalter an; Schalter, die erst 1.8 in Templates schreibt
    (`TEMPLATE_SWITCHES_1_8` in `hub.ts`), zählen in `templateDeviation()` nur, wenn
    der Bericht sie speichert, damit ein mit 1.7 angewendetes Template sich nicht
    ändert und kein „↺ Zum Template zurück" zeigt. Schaltet der Autor eines
    Altberichts den Schalter an und wieder aus, ist `false` gespeichert und „↺"
    erscheint; der Klick schreibt das 1.8-Template (Gesamtzeile an).

27. **Sortierung nach Δ% und Blockreihenfolge (1.8, B04):** `sort = pct`
    sortiert nach `blk.delta(r, min, ref).p`, also nach der Zahl, die Δ%-Spalte
    und Pin drucken (Referenz wie bei `delta`: `activeRefs(t)[0]`, bei PY und PL
    also PY). Zeilen ohne Basis (Δ% n. a.) stehen hinter allen Zahlen, vor
    „Other". Der Pfeil sitzt an der Δ%-Zahl der Referenz, sonst am Pin, sonst am
    Kategorie-Kopf („(↓) ΔPL% _November"). Seit 1.8 vergleicht `orderRows` über
    `cmp` (zwei Zeilen ohne Schlüssel gaben vorher NaN). `keepBlockOrder` hält
    die Segmente der obersten Ebene in Datenreihenfolge, wirkt aber nur, wenn
    mindestens ein Segment mehr als eine Zeile hat (sonst wäre die Sortierung
    einer Tabelle aus Einzelzeilen aus). Standard aus (= 1.5.2); alle
    sortierenden Templates (T01C, T01D, T02B bis T02F) setzen es an. Wie
    `structureTotal` steht es in `TEMPLATE_SWITCHES_1_8`: ein mit 1.7
    angewendetes T02C sortiert seine Blöcke weiter, bis das Template neu
    angewendet oder der Schalter gesetzt wird. Einzelzeilen-Segmente (Region
    ohne Länder, Einkindgruppe, zugeklappte Region) zwischen den Blöcken werden
    auch mit dem Schalter untereinander gereiht, ein „Other …"-Block geht ans
    Ende. Achtung: ein PBIR-Bericht mit `template`, aber ohne `templateApplied`
    wendet das Template bei jedem Laden neu an und bekommt damit die 1.8-Schalter.
    Kleine Basen ergeben große Δ% und stehen oben.

28. **KPI-Zahlformat und ROI-Baum (1.8, B07):** `InputRow.kfmt` kommt aus dem
    RowType-Token (`engine.parseRowTypeInfo`, `KPI_FORMAT_TOKENS`) und reist im
    Level-Modus mit. Im Visual formatieren `kpiText`/`kpiDelta`/`kpiUnit`/`kpiScale`
    jede KPI-Stelle (klassische Tabelle, Baumkarten, Kachel, Szenario-Raster,
    Tooltip); der Mega-Table liest `MegaRow.kfmt` über `megaKpiVal`/`megaKpiPp`
    (`amount`: Wert und Δ kommen in Anzeige-Einheiten aus `buildMega`). Ohne Token
    bleibt alles wie vor 1.8 (Prozent, Δ in pp). Faktor-KPIs haben im Baum eine
    eigene Skalengruppe (`x`), nie gemeinsam mit Prozent. Vorlage **11A
    ROI-Baum** (`VIEW_PRESETS` in `hub.ts`, Galerie „Report-Ansichten"): schreibt
    `treeCard = months`, `treeStatus = false`, `treeLevel = 0` und die Ansicht
    Baum; kein Mega-Template, kein Eintrag im Template-Dropdown. Ohne gebundene
    Felder reist die Ansicht im gespeicherten `uiState` und greift beim Binden.
    Die Wurzel bleibt der Standard (letzte KPI-/Formelzeile mit Operanden).
    Datenvertrag für 11A: `Return`, `Net sales`, `Invested capital` (Token
    `stock`), `Return on sales = [Return]/[Net sales]` (KPI),
    `Capital turnover = [Net sales]/[Invested capital]` (`KPI factor`),
    `ROI = [Return on sales]*[Capital turnover]` (KPI), Periode = Jahr, PL nur
    für die Planjahre. Test `mega-shot` t11a/t11b/t11c, Daten `MEGA_DEMO.roi()`.
    Nach dem Fable-Review: `pct`/`%` wird gelesen, aber nicht gespeichert (wie
    ohne Token); Zellen mit einem Format-Wort werden gesplittet, „Ratio %" ist
    damit KPI, „Summe Betrag" Subtotal. ⚡ prüft `amount` wie einen Betrag und
    `factor` über Δ%. Faktoren haben mindestens eine Dezimale, Beträge im Baum
    eine eigene Skalengruppe (`kamt`). Reine Jahresachsen bekommen kein
    Jahres-Präfix in Kopf- und Periodenzeilen; die Spalten-Kategorie liest
    vierstellige Codes nicht als Jahre (`sortMonths(…, false)`). Die Vorlage setzt
    zusätzlich `treeAllLabels` und startet den Baum frisch (`treeCollapsed`,
    `treeZoom`, `treeRoot` zurück); ohne Felder eine Schreibaktion und die Notiz
    „gespeichert". Mit Jahren als Periode summieren YTD-Spalten, Raster und
    Tooltip über alle Jahre (Kennzahlen als Quotient der Summen); fachlich
    richtig sind dort die Säulenkarten. Die Galerie-Vorschau zeigt den
    DuPont-Baum (seit 1.8.1, `src/demo-roi.ts`, Blattzahlen, Schlüssel `UI_DN_Roi*`).
    1.8.1: Division im Baum als „:" gezeichnet (Formel-Operator bleibt `÷`,
    `data-op` am Text); geteilte Blattkarten derselben Ebene unter verschiedenen
    Eltern werden einmal gezeichnet (`TreeCard.twin`, `treeLayout`), nur ohne eigene
    Äste, nie über eine ⚡ Rest-Karte hinweg und nur, wenn beide Eltern einen
    einheitlichen Operator haben; die Kanten treten getrennt ein (`twinOff`).
    `opGlyph` zeichnet `÷` als „:" in Baum und Mikrokarten.

29. **Notationskorrekturen Welle 1 (1.8.4):**
    - **Δ% n.a.:** Quelle ist `engine.relDelta(a, rv)`: Δ / |rv|, `null` bei `rv = 0` und bei
      verschiedenen Vorzeichen von Wert und Referenz (Rohwerte, rechnerisches Vorzeichen). Beträge bis
      1e−9 × max(1, |a|, |rv|) gelten als 0 (Gleitkomma-Rauschen: ein Wert so nah an null ergibt ±100 %,
      eine Referenz so nah an null n.a.). Zwei negative Werte bleiben eine Zahl, sonst wäre jede
      Kostenzeile (SignConvention −1) n.a.; bewusst anders als die ChartKitchen-Karte (Basis ≤ 0), die
      Anzeigewerte liest. Alle Δ%-Stellen gehen darüber:
      `varianceOf`, `displayVariance` (auch KPI/`marginRel`), `ytdVariance`/`blockVariance` im Visual,
      Baumkarten und Kachel. Ist Δ da, Δ% aber `null`, steht „n.a.“ (`UI_RelNa`, `Visual.relNa()`):
      Mega-Tabelle über `MegaInput.naText` (Δ%-Zelle; Pin-Spalte: `MegaCol.na`, Text
      `data-pnl="mega-na"` an der Achse, kein Pin), klassische Pins (`data-pnl="pin-na"`), Tooltips,
      Szenario-Raster (`data-pnl-na`, grau kursiv, nie Abweichungsfarbe) und Kartenköpfe (`relNaEl`,
      Mikrokarte `micro-delta`, SVG-Kopf der Baumkarte `data-pnl="tree-na"`). Ohne `naText` bleibt die
      Zelle leer (Altaufrufer). Margenzeilen zeigen n.a. nur mit `marginRel`. ⚡ und `sort = pct`
      behandeln n.a. wie Referenz 0.
    - **Schwellen-Rot:** `cellText` vergleicht `megaRound(D.impact, dec)` bzw.
      `megaRound(D.impactPct × 100, pdec)` mit der Schwelle. Gleiche gedruckte Zahl = gleiche Farbe.
      ⚡ und Wesentlichkeit prüfen weiter den Rohwert.
    - **Gekappter Pin:** Kopf (`data-pnl="mega-pin-head"`, Notation des Minuenden) sitzt am Ende der
      Ausreißerzone, die Spitze folgt; die Layoutbreite ist unverändert. `MegaInput.capPins` (Standard
      an) und `capFactor` (Standard `MEGA_OUTLIER.fence` = 4) kommen aus `columns.capPins`/`capFactor`;
      `outlierCap(values, factor)` fällt bei 0 oder NaN auf 4 zurück. Die klassische Tabelle hat eine
      eigene, feste Pin-Kappung (±40 %, ohne Schalter); ihr gekappter Pin trägt den Kopf
      (`data-pnl="pin-head"`, gleiche Füllung wie der ungekappte) direkt vor dem Dreieck. Der Kopf
      eines AC&FC-Pins (FY) ist wie im Blatt 12G in Tinte umrandet und schraffiert (`data-pnl-fc`,
      Muster `pnlpinfc…` aus Tinte und Papier, Periode 2,0, Strich 0,9), nur der Stiel trägt die
      Abweichungsfarbe; das Muster steht einmal je Tabelle (`svg[data-pnl="pin-defs"]`, `tablePinHatch`),
      seine Kennung enthält die Instanz (`this.uid`), damit ein verstecktes Zwillings-Visual es nicht
      überdeckt. Tests, die das Markup zweier Visuals vergleichen, entfernen `pnlpinfc…` vorher.
    - **Sprache:** `syncLocale()` übernimmt `host.locale` zu Beginn jedes `update()` (leer = die zuletzt
      bekannte, im Konstruktor en-US). Zahlformat-Speicher (`treeNf`, `megaNf`) sind nach Sprache und
      Dezimalen geschlüsselt. Damit folgen die Zahlen einem Sprachwechsel des Hosts zur Laufzeit; bis
      1.8.3 zogen dabei nur die Texte nach. Der Prüfstand-Befund „4.28“ (11A) war ein Lesefehler, Power
      BI und App zeigen dort Kommas.
    - **Gerundete Null in Templates:** `MegaPreset.roundedZero = "plain"` in jedem Preset (aus `P_OFF`);
      `templateSwitches().nums` trägt `roundedZero` neben den Dezimalen für jedes Template außer „off“
      (gleicher `persistProperties`-Merge, gleicher Echo-Guard `megaPending.nums`). Wie die Dezimalen
      zählt sie nicht in `templateDeviation()`: Bestandsberichte mit `templateApplied` bekommen kein „↺“.
      PBIR: wer ein Template mit `templateApplied` vorkonfiguriert, setzt `numbers.roundedZero` selbst
      (`'plain'`), sonst gilt der Standard `signed`.
    - **Flache Listen:** `megaRows` setzt zwischen Elementen der obersten Ebene keine Leerzeile, wenn
      im MODELL jedes Element der obersten Ebene (unter einer einzigen Wurzel deren Kinder) ein Blatt ist
      (`flatTop`); die Gesamtzeile behält ihre Leerzeile. ⚡ ausblenden und Nullzeilen ändern das nicht.
    - **Maximieren:** `fillHeight(cur, base, build(shrink), shrink, canShrink, chartW)` sucht den Faktor
      auf einem Raster von 0,02: Klammer ab der Höhenschätzung des Aufbaus bei ×1 entlang der Schätzungen
      der Aufbauten, dann Halbieren, bis passender und gescheiterter Schritt Nachbarn sind. Ein Kandidat
      passt, wenn Höhe UND Breite passen (`bodyOverflow`, bei k ≤ 1 nur die Höhe) und bei k > 1 keine
      Diagrammspalte unter 70 % ihrer Breite bei ×1 fällt (`chartW` aus `megaLast.charts`, `CHART_FLOOR`).
      Jeder Kandidat nimmt seinen Diagramm-Abzug (`buildMega(fmt, shrink)`) frisch ab 0 und nur bei
      Überstand, in bis zu sechs Schritten, zusammen höchstens 40 px (`SHRINK_MAX`). Ergebnis ist der
      größte geprüft passende Schritt; endet die Suche auf einem anderen Aufbau, wird er neu gebaut.
      Je Update im Mittel 5 bis 9 Aufbauten, einzeln bis etwa 35.
    - **⚡ gedruckt:** `ExceptionRule.rd`/`rp`/`rpp` runden Δ (Anzeigeeinheit, Dezimalen), Δ% (Δ%-Dezimalen)
      und die pp der Margen (Mega-Tabelle: `sheetMdec`, dann mindestens eine Stelle) wie die Tabelle
      (`engine.roundShown`), bevor die Schwellen greifen; bei beiden Schwellen 0 zählt nur eine Δ, die
      nicht als 0 gedruckt wird. Σ-treue Rundung bleibt außen vor (⚡ prüft die gerundete Rohdifferenz).

30. **Fixierter Spaltenkopf (1.8.5):** Die klassische Tabelle zeichnet ihre zwei Kopfzeilen als
    überlagerten Klon (`buildFloatHead`, `data-pnl="float-head"`, `position:absolute; display:table;
    table-layout:fixed`), die Originalzeilen (`data-pnl="hdr-row"`) bleiben unsichtbar als Breitengeber.
    Der Klon braucht die Breite der Tabelle (`wrap.style.width = tb.width`): ohne sie schrumpft ein
    absolutes `display:table` auf den Platz rechts seines `left`, und bei `fitWidth` aus stehen die
    Köpfe vor ihren Spalten. Ab `VIRT_MIN_ROWS` Zeilen rendert die Tabelle ein Zeilenfenster und
    ihre Spalten folgen den Zeilen im DOM; `renderWindow` ruft deshalb `refreshFloatHead()`, das die
    Breiten der ersten Kopfzeile und der Tabelle mit der Signatur `floatSig` vom Aufbau vergleicht und
    den Klon nur bei einer Änderung neu baut. Im Aufbau läuft `measureWindow()` vor `applySticky()`:
    so entsteht der Kopf einmal aus dem endgültigen Fenster, und die Messung kostet beim Aufbau nichts
    (umgekehrt wurde „expand rerender“ in `test/perf.js` messbar langsamer). Tests: `tree-interact.js`
    Abschnitte 21b und 21c.

31. **Berichtsmonat (1.9, `columns.reportMonth`, `reportMonthFixed`, Rolle `reportMonth`):**
    - **Eine Stelle:** `mtdIndex()` in `src/visual.ts`; die reine Logik steht in `src/reportmonth.ts`
      (`lastMonthWith`, `reportMonthToken`, `resolveMonthIndex`, `reportMonthPick`, `reportMonthIndex`,
      Tests in `test/engine-test.js`). Alles, was bisher am letzten AC-Monat hing, folgt: Monatsblock,
      Ende des _YTD-Fensters (PY, PL und FC werden gekürzt, `ytdFull()` ist nur beim letzten
      Achsenmonat voll), Kopfmarke „_Nov“, Stichtag der Bestände, Kreuzhervorhebung (`hlFull`).
    - **Verschobener Berichtsmonat (`rmShifted()`):** weicht der Index vom Standard-Index (Regel `ac`)
      ab, lesen auch die Stellen das Fenster, die sonst Werte über alle Monate nehmen: Balken
      (`viewDisplay`, Skala in `scans()`), Wasserfall-YTD (Segmente und Zahl), Baum (Mini-Brücke,
      kompakte Karte, Kachel-Raster über `treeAc`), % vom Umsatz der klassischen Tabelle und
      KPI-Zeilen. KPI-Zeilen rechnet `engine.windowValue(…, kpiWindow = true)` aus den Fensterwerten
      ihrer Operanden (Marge Januar bis Juni statt über alle Monate), in Tabelle, Mega-Tabelle
      (`megaRaw`), Balken und Baum; Δ in pp aus den beiden Fenster-Margen. In Spalten-Kategorien
      rechnet die KPI-Zeile im Modell ihrer Kategorie (`catCell` reicht `catModels[c].model` an
      `blockDisplay` / `blockVariance` / `ytdVariance` durch), sonst stünde in jeder Kategorie die
      Marge des Gesamtmodells. Unter dem Standard-Index
      bleibt alles wie bis 1.8 (dort zeigen Balken und KPI-Zeilen weiter Werte über alle Monate).
    - **Was trotzdem über den Berichtsmonat hinaus liest:** der FY-Block (AC&FC und PL FY sind
      Jahreswerte), die Kachel-Kombigrafik des Baums (Monatssäulen und Brücke über die ganze Achse,
      AC plus FC), Sparklines und Spannen-Labels (`Jan..Dez`) und die Auto-Skalierung k/m/b, die sich
      nach den Gesamtsummen richtet. Unter dem Standard-Index zusätzlich die KPI-Zeilen (siehe oben).
    - **Cache:** die letzten AC-/FC-/PL-Monate je `modelVer`, der Index und `rmShift` einmal je Render
      (`renderSeq`, hochgezählt in `renderView`), weil sie an Einstellungen, Rollenwert und
      Leser-Szenario hängen. `scanKey()` enthält den Index, damit Δ-Skalen und Geometrie nicht veralten.
      Aufrufe außerhalb eines Renders (Tooltips, Fenster-Scroll) lesen den Wert des letzten Renders.
      Rolle `reportMonth` und `filterInfo` zählen nicht zum `fingerprint`: ein Slicer-Wechsel (auch
      als Zahl 202606) baut das Modell nicht neu und lässt die Auswahl stehen. Ohne Datenansicht wird
      der Rollenwert gelöscht.
    - **minuend:** in der Mega-Tabelle das Szenario aus `megaToggles().min` (Pane plus Leser-Szenario der
      Toolbar), in allen klassischen Ansichten AC. FC: `max(letzter AC-Monat, letzter FC-Monat)`, PL:
      letzter PL-Monat (ohne PL-Daten wie `ac`). Ohne AC-Daten reichen FC bzw. PL. Die AC-Rolle selbst
      bleibt Pflicht (`parseRows`), „ohne AC“ heißt: AC gebunden, aber leer.
    - **period:** gedacht für eine per Slicer gekürzte Periode. Auf einer vollen Achse mit AC als
      analysiertem Szenario steht nach dem letzten Ist sonst ein leerer AC-Monat gegen volle
      Vergleichswerte (Geisterwerte, die der Standard `ac` vermeidet).
    - **fixed / Rolle:** Reihenfolge exakter Schlüssel, Monatslabel der Berichtssprache (`monthLabel`,
      `megaMonthName`), Kalendermonat über `parsePeriod(…, false)` (eine Jahreszahl im Text muss passen,
      reine Jahresachsen haben keinen Monat 1). Mehrere Treffer: der letzte. Kein Treffer oder leerer
      fester Text: der Standard-Index (`ac`), Hinweis `UI_RmMiss` / `UI_RmEmpty` („Standard-Berichtsmonat“)
      in den Fußnoten (für alle Leser, er erklärt den gezeigten Monat). Eine leere Rolle (BLANK,
      Mehrfachauswahl im Slicer) zählt als nicht gebunden, dann gilt die Eigenschaft.
    - **Wertebildung (Variante A):** nur der Monat wandert. Ein FC-Measure, das selbst AC&FC liefert,
      ergibt das Blatt („November FC“ bei Ist bis August). Ein reines FC-Measure ohne Ist-Monate
      summiert im _YTD-Block nur FC. Die FY-Logik der Engine (`acFc` mit `lastAc`, FY-Rückfall) bleibt
      beim letzten AC-Monat.
    - **Templates:** `templateSwitches().cols.reportMonth` = `minuend` für die FC-Templates
      (`templateNeedsFc`), `ac` für alle anderen, „off“ schreibt nichts. Nur beim (Neu-)Anwenden; keine
      Migration. `TEMPLATE_SWITCHES_1_9` = `["reportMonth"]`: in Berichten, die es nicht speichern,
      zählt es nicht als Abweichung (kein „↺ Zum Template zurück“), sie bleiben bei `ac`; ein
      gespeicherter, geänderter Wert zählt als Abweichung.
    - **PBIR / dwg:** wer ein Template vorkonfiguriert, schreibt `template` **und** `templateApplied`
      (gleicher Code) und bei T01D, T02E, T02F, T03B, T04D, T04E zusätzlich `reportMonth: 'minuend'`.
      Fehlt `templateApplied`, wendet das Visual das Template beim ersten Rendern an und überschreibt
      `reportMonth` (und jeden anderen Schalter) mit den Template-Werten.
    - **Wasserfall-Ansicht, Monatsblock:** das Segment liest seit jeher `mtdIndex()`, die Zahl daneben
      unter dem Standard-Index den letzten Achsenmonat. Das bleibt in 1.9 so (Backlog, Wirkung auf
      bestehende Berichte); bei verschobenem Berichtsmonat lesen Segment und Zahl denselben Monat.
    - **Lesezeichen (Desktop-Test 29.11.2026):** Power-BI-Lesezeichen speichern Filter, Slicer und
      Sichtbarkeit, aber keine Formateigenschaften. Ein Lesezeichen schaltet `reportMonth = fixed` mit
      `reportMonthFixed` daher nicht um. Wer den Monat per Lesezeichen wechseln will, bindet die Rolle
      `reportMonth` an eine eigene Monatstabelle und legt einen Slicer darauf; das Lesezeichen speichert
      dann die Slicer-Auswahl. Die Unterzeile nennt den Monat mit dem Platzhalter `{month}` (1.11).
    - **T01D und die Dezimalen:** jede Vorlage schreibt beim Anwenden ihre Dezimalen; T01D setzt
      `numbers.decimals = 0` (Blatt in ganzen Tausend). Werte in Mio. EUR werden dann 0 oder 1. Wer T01D
      auf andere Einheiten anwendet (auch die dwg CLI), setzt `decimals` nach der Vorlage.

32. **Baum füllt die Kachel, Kontur und Tags (1.10, `columns.treeFill`, Blatt 11A):**
    - **Geometrie:** `buildTree` rechnet mit `base` (Schriftgrad × Dichte × `treeK`) und, mit `treeFill`,
      den Faktoren `treeFx` (Breite der Karten und Spaltenabstände) und `treeFy` (Höhe der Karten und
      Zeilenabstände); die Schrift der Karten `s = base × min(fx, fy, 1,6)`. `renderView` misst das
      Baum-SVG nach dem Aufbau und setzt die Faktoren aus der Restbreite (Kachel − 2 × Rand − 4 px) und
      der Resthöhe, ohne die festen 6 px Rand des SVG, höchstens vier Durchläufe, nie unter 1 (die Karten
      wachsen nur). Mit `treeFill` läuft die `treeK`-Schleife von `layout.maximize` nicht.
    - **Mindestschrift:** `treeLblMin` (10 px, `TREE_FILL_MIN_PX`) über `treeFs()` für Werte (7,5 × s),
      Perioden-Tags (7 × s), Δ-Werte, Mini-Brücke; der Tag-Streifen wächst mit (`tagFs × 15/7`).
      Ohne `treeFill` ist `treeLblMin` 0 und jede Größe wie in 1.9. **Nur, wo sie passt (Review):**
      Würde unter der Untergrenze ein Perioden-Tag gekürzt, eine Säulen- oder Δ-Zahl breiter als ihr
      Platz (ein Slot mit `treeAllLabels`, sonst zwei), oder liefe eine Zahl der Mini-Brücke aus der
      Karte, setzt der Aufbau `treeFloorMiss`; `renderView` zeichnet den Baum dann einmal ohne Untergrenze
      (`treeFloorOff`), die Karten behalten ihr Wachstum, die Schrift wächst nur mit min(fx, fy). In
      kleinen Kacheln (11A in 600 × 742 oder 640 × 360, fx ≈ 1) sind das die kompakten Karten wie ohne
      `treeFill`. Die Untergrenze lebt nur während `buildTree` (am Ende und zu Beginn jedes Renders 0):
      Hover-Panel und Kachel-Ansicht zeichnen ohne sie, gleich, ob vorher ein gefüllter Baum stand.
    - **Zahl an der Plan-Kontur (ändert bestehende Bäume):** `treeMini` setzt die Zahl einer Säule mit PL
      (oder PL FY) als Referenz über `max(Wert, Plan)` (negativ: unter `min`). Prüfung in `mega-shot`
      (q3, p8, t11c) und `tree-interact` über die Bounding-Boxen der Säulen.
    - **Tags (ändert Bäume mit `treeAllLabels`):** `treeSeries` schreibt „AC“ (oder „FC“, wenn die Reihe mit
      Prognose beginnt) unter die erste Periode, „FC“ unter die erste Prognose-Periode nach Ist, den Code
      der Referenz unter `planStart`; die Trennlinie steht an `sep` (= `planStart`, sonst vor der ersten
      Prognose, wenn danach nur Prognose kommt). Zweizeilige Tags bekommen den Streifen
      `tagOff + 1,45 × tagFs` (bis 1.9 saß die zweite Zeile auf dem Kartenrand), zentrierte Tags werden
      an den Kartenrand geschoben statt überzulaufen.
    - **Hub:** die Vorlage 11A (`VIEW_PRESETS`) schreibt `treeFill: true`. Sie ist kein Mega-Template
      (setzt weder `template` noch `templateApplied`), `templateDeviation()` sieht sie nicht; eine
      Schalterliste wie `TEMPLATE_SWITCHES_1_9` braucht es deshalb nicht (die im Kandidaten angelegte
      `TEMPLATE_SWITCHES_1_10` war wirkungslos und ist entfernt). Ein 11A-Bericht aus 1.8 oder 1.9 bleibt
      kompakt, bis die Vorlage neu angeklickt wird. Die Galerie-Vorschau 11A zeigt die gefüllte Kachel.
    - **Offen (Backlog):** die Einheit „mEUR“ im Kartenkopf trotz Titel „Mio. EUR“; die Karten wachsen
      gleichmäßig (das Blatt hat eine größere Wurzelkarte).

33. **Ellipse am Knoten und `highlightTarget` (1.10):**
    - **Lesen:** `hlParsed()` zerlegt `columns.highlight` je Modellversion in Zeilen und Adressen. Ein Text,
      der einen Zeilennamen oder eine ID trifft, ist immer eine Zeile, auch mit „@“; sonst ist
      `Zeile@Periode` oder `Zeile@Periode@Szenario` (AC, FC, PL, PY) eine Adresse, alles andere bleibt ein
      Zeilentext ohne Treffer. `isHighlighted()` nimmt Adressen als ihre Zeile (Band, Tabellen).
    - **Baum:** `treeCardG` sammelt die druckbaren Zahlen der Karte (`TreeHlCand`: Säulenwerte mit
      Periode und Szenario, Δ-Säulen, Δ-Zeile der Mini-Brücke, Δ % im Kopf, Wert der kompakten Karte) und
      `treeEllipses()` zeichnet die Ringe (`data-pnl="tree-ellipse"`, `data-kind`, `data-i`), Tinte wie die
      Karten. Gemessen wird nur der gedruckte Text (Textknoten, `<tspan>` in ihrer eigenen Größe, nie der
      `<title>`-Tooltip; im Kandidaten maß der Ring um Δ % den Tooltip mit und war doppelt so breit, auf
      kompakten Karten über 350 px). Der Ring bleibt in seiner Karte (Radien an den Kartenrand
      gekappt). Eine Adresse trifft nur eine gedruckte Zahl ihrer Periode (Monatskarten ohne
      `treeAllLabels` beschriften nur erste, letzte und Extremwerte); steht eine FC-Säule vor der
      PL-Kontur, druckt die Karte nur die FC-Zahl: `ROI@2026@PL` trifft dann nichts, `ROI@2026` oder
      `ROI@2026@FC` trifft die FC-Zahl. Der Baum kennt kein Band; im hohen Kontrast behält er seine
      Farben (Falle 17).
    - **Mega-Tabelle:** `paintMega` legt die Ziele vor dem Zahlen-Durchlauf fest (`ell.nums`, `ell.charts`):
      `auto` = die Spalte von 1.8.2, `value` / `delta` / `deltaPct` = erste passende Zahlenspalte des
      letzten Blocks, sonst die passende Diagrammspalte (Wert-Kaskade, Δ-Balken bzw. Wasserfall, Pins),
      `all` = alle Spalten. Zahlenspalten ringen ohne Diagramm-Beschriftung (`megaEllipseAt`), Pins und
      Kaskaden über `megaEllipse` mit demselben Versatz wie die Δ-Balken. Die Reserve `ellipseRoom` hängt
      nur am Stil, nicht am Ziel: ein Zielwechsel ändert das Layout nicht. Zeilen ohne Ring behalten bei
      `ellipse` das Band.
    - **PBIR / dwg:** Blatt 11A = `highlight: 'ROI@2026'`, `highlightStyle: 'ellipse'`; Ziel nur setzen,
      wenn nicht `auto`. Bestandsberichte mit `highlight` und Stil Ellipse (12G, 12H) zeichnen in der
      Baum-Ansicht seit 1.10 Ringe (Ziel `auto`: Δ, sonst Δ % im Kartenkopf).

34. **Skalenwerte am DOM (1.10, K3, keine Eigenschaft):**
    - **Wo:** Mega-Tabelle: je Diagrammspalte eines Betrags ein leeres `<g data-icd="scale">` am Ende des
      Body-SVG (`svg[data-pnl="mega-body"]`), in Spaltenreihenfolge, auch nach dem Nachzeichnen eines
      Zeilenfensters (`megaVs.marks`). Balken- und Wasserfall-Ansicht: ein SVG ohne Größe
      (`svg[data-pnl="scale-marks"]`, `position:absolute`) nach der Tabelle, darin je Wertbalken-,
      Wasserfall- und Δ-Balken-Spalte eine Marke (die Zellen zeichnen je Zeile ein eigenes SVG). Keine
      Marke für Pins (Δ %), die klassische Tabellen-Ansicht, den Baum, den Sankey und die Kachel.
    - **Werte** (`writeScaleMarks`, Rundung wie ChartKitchen: min/max 6 Stellen, len/zero 4, px ungerundet):
      `data-len` = gezeichnete Breite der Spalte (Mega: innere Breite `c.inner`; klassisch: Breite des
      Zell-SVG), `data-zero` = Lage der Nulllinie darin, `data-px` = px je **Dateneinheit** (Mega: `c.k / div`),
      `data-min` = −zero / px, `data-max` = (len − zero) / px; damit gilt exakt px = len / (max − min) und
      zero = |min| · px. Die Domain schließt den Platz der Beschriftungen ein.
    - **Zuordnung:** Wert-Kaskade `base`/`cascade`, `main` für den Minuenden, sonst `ref`; Δ-Balken
      `var`/`bar`/`delta`; Δ-Wasserfall `var`/`waterfall`/`bridge`; klassisch Wertbalken `main`/`bar`,
      Wasserfall `bridge`/`waterfall`. `data-path` `combined` (eine Skala je Einheit), `reduced` für Δ mit
      Lupe; `data-zoom` 1 für Werte, für Δ der Faktor neben einer Wert-Kaskade bzw. den Wertbalken, leer ohne
      feste Beziehung (Δ-Spalten ohne Kaskade); `data-cell` leer (keine getrennten Skalen je Block).
    - **`data-fixed`** = 1, wenn eine Ausreißerzone die Δ-Balken kappt (`data-cap` = 1) oder ein fester Wert
      den Maßstab bestimmt. Mega-Tabelle (Review): Wert-Kaskaden und Δ-Spalten teilen **eine** Skala je
      Einheit; `layoutMega` vergleicht das kleinste eigene k der Spalten mit und ohne Phantom-Elemente
      (`MegaEl.ph`, aus `fixedMax`, `fixedMin`, `fixedVarMax` oder den Rollen) und setzt
      `L.unitFixed.amount`; dann tragen **alle** Marken der Einheit 1 (ein `fixedVarMax`, das die Kaskaden
      stauchen lässt, fixiert auch deren Marken, ein `fixedMax`, dessen Lupe die Δ-Spalten bestimmt, auch
      die Δ-Marken). Klassische Ansichten: Wertbalken und Wasserfall 1, wenn `fixedMax` bzw. `fixedMin`
      über den Daten liegt; Δ-Balken 1, wenn der Wertmaßstab fest ist (sie nehmen ihn mal Lupe) oder
      `fixedVarMax` über allen Δ liegt (es bestimmt Spur und Lupe). Liegen die Daten darüber, 0.
    - **Tests, die Markup vergleichen,** filtern `<g data-icd="scale"…></g>` und
      `<svg data-pnl="scale-marks"…></svg>` heraus (DOM-Vergleich gegen 1.9 bytegleich, bis auf die
      Notationskorrekturen aus Falle 32).

35. **Skalen-Rollen und Höchstminimum (1.10, K1 `scaleMax`/`scaleVarMax`, K2 `fixedMin`):**
    - `readScaleRole` nimmt je Rolle den größten endlichen Wert über 0 aller Zeilen; `fixedMax()` und
      `fixedVarMax()` geben ihn vor dem Text zurück, also wirkt die Rolle überall, wo der Text wirkt
      (Mega-Wert-Kaskaden, Δ-Balken, Δ-Wasserfälle, Wertbalken und Wasserfall der klassischen Ansichten,
      „Skala fixiert“, Skalenhinweis). Die Rollen zählen nicht zum `fingerprint` (wie `reportMonth`).
      Ohne Datenansicht wird der Wert gelöscht.
    - `fixedMin()` liest den Text mit oder ohne Minus als negativen Betrag: Phantom-Element `[F, 0]` in
      jeder Wert-Kaskade der Mega-Tabelle (`MegaInput.fixedMin`, Anzeigeeinheiten), `negD` der
      klassischen Wertbalken und Wasserfälle. Δ bleibt symmetrisch, eine Rolle für das Minimum gibt es
      nicht (wie ChartKitchen). Wie `fixedMax` reserviert das Phantom links der Achse Platz für seine
      Zahl: ein `fixedMin` knapp unter null kostet auch ohne negative Daten etwas Maßstab (12A mit
      `-1`: px 0,260 auf 0,244) und setzt `data-fixed = 1`. Ohne Wirkung ist ein `fixedMin` nur, wenn die
      Daten (mit ihrer Beschriftung) schon weiter links reichen.
    - **DAX-Muster** (gleicher Maßstab für alle Visuals einer Seite, folgt den Slicern):

      ```DAX
      Skala Max GuV =
      VAR _max =
          CALCULATE (
              MAXX (
                  SUMMARIZE ( 'Fakten', 'Konten'[L1], 'Datum'[Monat], 'Datum'[Monat Sort] ),
                  MAX ( MAX ( [AC], [PY] ), [PL] )
              ),
              ALLSELECTED ( 'Konten'[L1] ),
              ALLSELECTED ( 'Datum'[Monat], 'Datum'[Monat Sort] )
          )
      RETURN
          IF ( NOT ISBLANK ( [AC] ), _max )
      ```

      Hat eine Spalte eine Sortierspalte (`sortByColumn`), muss `ALLSELECTED` beide nennen, sonst filtert
      jede Visual-Zeile die Sortierspalte weiter und das Maximum gilt nur für die eigene Zeile. Das
      `IF ( NOT ISBLANK ( [AC] ), … )` hält die Rolle leer, wo kein Ist steht: ein Measure mit einem Wert in
      jeder Kombination holt sonst Geisterzeilen und leere Perioden in die Abfrage (DAX-Regel oben). Das
      Maximum muss über die Ebene laufen, die das Visual zeichnet; für Wert-Kaskaden ist die laufende Summe
      maßgeblich (für 12A und 12G die Umsatzzeile bzw. die größte Zwischensumme), für Δ ein Maximum über
      `ABS ( [AC] - [PY] )`.

36. **„davon“-Zeilen (1.11, Token `davon`, `columns.thereofList`):**
    - **Engine:** `InputRow.thereof`; `contributes()` (jetzt exportiert) ist für sie falsch. Damit fehlen sie
      in `childSum`, `childSeriesSum`, `windowValue`, `syntheticTotal`, `excQuiet` (nie in „übrige (n)“), der
      Wurzelliste des Wasserfalls, der Bestands-Klassifikation und
      `sumSafeRound` (sie runden für sich, die Elternzeile verteilt ihren gedruckten Wert nur an echte
      Kinder). Hat eine Zeile nur davon-Kinder, liefert `aggregateSubtotal` ihren eigenen Wert (Rückfall),
      eine Konto-Elternzeile rechnet eigenen Wert plus echte Kinder.
    - **Ebenen-Modus mit Konto-ID:** ein Pfad `Personal / Sozialabgaben` mit Token `davon` hängt in
      `rowsFromLevels` an das Konto mit dem Pfad `Personal`, wenn die Platzhalterzeile dort nur davon-Zeilen
      hält (`leafAt`). Die Liste `thereofList` reicht das Visual als dritten Parameter herein, damit das auch
      für Namen aus der Liste gilt. Ohne Konto-ID hatte die Platzhalterzeile schon dieselbe ID wie das Konto.
    - **Ansichten:** klassische Tabelle `data-pnl-thereof="1"` (Name und Zahlen 0,88 × Schrift, weiche
      Tinte); Mega-Tabelle `MegaRow.thereof` (Schrift `fsSmall`, `MEGA_C.soft`, Label `data-pnl="mega-thereof"`),
      in `megaRows` nach der Elternzeile ausgegeben, eine Stufe eingerückt, ohne Vorzeichen, keine Leerzeile
      davor; `megaCascade` lässt sie aus, `orderRows` hängt sie als Einheit an ihre Elternzeile. Wasserfall
      (`cascadeSegments`), Baum und Sankey (`treeBranches`) und die Auto-Botschaft lassen sie aus.
    - **Name:** `thereofLabel` setzt „davon …“ (`UI_ThereofRow`) davor, solange der Name nicht mit davon,
      darunter, thereof, of which, うち oder de ello beginnt.
    - **Grenzen:** Formel-, KPI- und Trennzeilen ignorieren das Token. Eine davon-Zeile, auf die eine Formel
      direkt verweist, liefert ihren Wert (die Formel entscheidet). Bis 1.10 war der Text „davon“ allein in der
      Zeilentyp-Spalte eine gewöhnliche Kontozeile.
37. **Top N mit Rest (1.11, `columns.topN`, `topNLabel`):**
    - Hängt am Faltplan der Ausnahmen (`excPlan`, `topFold`), wirkt also überall, wo `excKids`/`excRoots`
      lesen: klassische Tabelle (`excFlatten`), Mega-Tabelle (`megaRows`) und Wasserfall
      (`cascadeSegments`). Baum, Sankey und Balken behalten jede Zeile (`topNActive()` = 0 außerhalb von
      Tabelle und Wasserfall).
    - Gefaltet wird nur eine reine Detail-Liste: jedes Mitglied (ohne Trenn- und davon-Zeilen) ist eine
      Konto- oder Summenzeile ohne echte Kinder. Rangfolge nach |Betrag| des analysierten Szenarios über die
      Periode im gezeigten Fenster (`megaRaw(n, rankKey, scen)`: YTD, in der Mega-Tabelle ohne YTD-Block der
      letzte Block; `topNScenario`: Mega-Minuend, sonst AC); eine ⚡-Ausnahme (`excOf` = true) bleibt immer
      stehen, in beiden ⚡-Modi zusätzlich zu den N (eine Liste kann dann mehr als N Zeilen zeigen); Zeilen namens Other, Sonstige, Übrige, Rest …
      (`OTHER_RX`, derselbe Ausdruck wie beim Sortieren) werden nie gezählt, sie gehen in den Rest. Ein Rest
      aus einer Zeile entsteht nicht.
    - Die Restzeile ist ein `excRestNode` mit `topN: true` (`isTopNRest`): weiche Kursive in der klassischen
      Tabelle, `data-pnl-topn` = Anzahl, Tooltip `UI_TopNRestTip`, in der Mega-Tabelle `other` (bleibt beim
      Sortieren unten). Die Zähler der ⚡-Fußzeile bleiben unberührt; mit ⚡ „ausblenden“ faltet erst die
      Ausnahme, dann Top N; eine Liste, in der ⚡ schon eine Restzeile gebildet hat, faltet Top N nicht mehr.
      Im ⚡-Modus „grau“ ist die Top-N-Restzeile grau (sie ist nie eine Ausnahme). Eine Liste mit KPI-Zeile
      oder einem Mitglied mit Kindern faltet ohne Hinweis nicht. Mit Spalten-Kategorie summiert `catRest`
      die Mitglieder je Kategorie; Restzeilen bekommen keinen Kommentar-Editor (kein Speicherplatz).
38. **Spalten-Kategorie in der Mega-Tabelle (1.11, `columns.megaCategory`):**
    - `megaCatBlocks` baut je `catModels[k]` einen Block der Art, die der Gesamtblock wiederholt (YTD, sonst
      der letzte), über dieselbe Fabrik `mkBlock` wie die Gesamt-Blöcke; Werte über `megaRaw(…, model)` im
      Modell der Kategorie (KPI-Fenster und Bestände dort, anders als die klassische Tabelle, die für
      Wertzeilen das Hauptmodell liest). Gesamtzeile (`TOTAL_ID`) und Restzeilen werden je Kategorie aus deren
      Mitgliedern gebildet. Σ-treue Rundung gilt nur im Gesamt-Block.
    - `MegaInput.cats` = Zahl der Kategorie-Blöcke: `buildColumns(t, nb, cats)` setzt die Beschriftung nach
      vorn (sonst Monat | Beschriftung | YTD). Die Gesamt-Blöcke heißen „Gesamt · …“ (`UI_ColCatTotal`),
      `sortBlock` zeigt auf den Gesamt-Block (`tL`). Ohne Schalter kein Unterschied zu 1.10, auch nicht mit
      gebundener Rolle (dann weiter der Hinweis `UI_ColCatIgnored` im Bearbeitungsmodus).
    - Breite: jede Kategorie bringt den ganzen Spaltensatz; ab etwa drei Kategorien scrollt eine Kachel quer.
39. **Neutrale Abweichung (1.11, Token `neutral`, `style.neutralList`, `style.neutralColor`):**
    - `isNeutral(node)` (Token oder Liste, die Liste zur Render-Zeit, kein Neubau). `vCol(node, good)` ersetzt
      `good ? goodColor : badColor` in Tabelle, Baum, Kacheln; die Mega-Tabelle bekommt `MegaDelta.neutral`
      und `pal.neutral`: eigene Farbe, nie das Muster für „ungünstig“, nie Schwellen-Rot.
    - Die Bewertung selbst (`Variance.good`) bleibt unberührt; ⚡ „Nur Ausnahmen“ misst neutrale Zeilen wie
      jede andere (Richtung, nicht Bewertung). Legende `data-pnl="lg-neutral"` nur, wenn eine Zeile neutral ist.
40. **Schwarzweiß-Druck (1.11, `style.variancePreset = bw`):**
    - Farben `C.bwGood` #6E6E6E, `C.bwBad` #1A1A1A, `C.bwNeutral` #8C8C8C (dunkel #9A9A9A, #E6E6E6, #7A7A7A).
      `bwOn()` ist wahr, solange kein hoher Kontrast gilt und kein eigener Wähler für „ungünstig“ gesetzt ist.
    - Zweiter Kanal: `crossPattern` (beide Diagonalen, `<pattern data-pnl="cross">`) für ungünstige Δ-Balken
      (klassisch und Mega) und Wasserfallstufen der Mega-Tabelle; ungünstige Pin-Köpfe als Ring
      (`data-pnl-bw`), Ausreißer-Pfeile hohl, Schwellen-Zahlen unterstrichen (wie im hohen Kontrast).
      FC-Elemente verlieren bei „ungünstig“ ihre einfache Schraffur zugunsten der Kreuzschraffur.
    - Baum und Sankey nehmen nur die Grautöne. Legende: kreuzschraffiertes Kästchen (`lg-bad-cross`),
      Hinweis `UI_LgBw`, Fußzeile `UI_FooterDevBw`.
41. **Kommentare, Quellenzeile, Platzhalter, Fokus (1.11):**
    - **Kommentare:** `syncUserComments` liest `commentsPanel.userComments`; ein eigener Schreibvorgang gewinnt,
      bis das Echo des Hosts kommt (TTL `UI_ECHO_TTL` Updates). `applyUserComments` setzt in jedem Update
      `row.comment` = Kommentar des Feldes + „ · ✎ “ + Eingabe (Original in `origComment`); alle Ansichten
      lesen danach wie bisher `row.comment`. Der Editor (`data-pnl="cmt-editor"`, `role="dialog"`) erscheint nur
      mit `commentMode()` = Schalter an, Bearbeitungsmodus, kein Export, keine Demo. In diesem Modus klappt ein
      Klick auf die Beschriftung nicht (klassische Tabelle: der Pfeil ▾ klappt weiter; Mega-Tabelle: im
      Modus klappt keine Zeile), die Zahlen selektieren weiter. Der Editor öffnet nur per Maus.
    - **Quellenzeile:** `titleFooterLines` druckt nach der Fußzeile „Quelle: … · Stand: …“ und „* …“; das
      Sternchen hängt an der Kennzahlzeile (auch an einem eigenen Text).
    - **Platzhalter:** `fillTokens` ersetzt `{month}`, `{mon}`, `{ytd}`, `{year}`, `{monat}`, `{jahr}` (Groß-
      und Kleinschreibung egal) aus `mtdIndex()`; Texte ohne „{“ bleiben byte-gleich.
    - **Fokus:** `render()` merkt sich vor dem Neuaufbau das fokussierte Bedienelement (Klapp-Steuerung über
      `data-pnl-kb` + `aria-label`, Knöpfe über Text, Titel und Position) und setzt den Fokus danach wieder,
      sofern der Render ihn nicht selbst gesetzt hat.
42. **Hinweis ohne Rechenvorzeichen und Leerzustand (1.12):**
    - **Hinweisstreifen** (`data-pnl="sign-hint"`, erstes Element im Kopf): erscheint, solange die Rolle
      `signConvention` nicht gebunden ist (`roleBound` liest `metadata.columns` und die Kategorien), nur mit
      `editMode()` (`viewMode` ≥ 1, Interaktionen erlaubt), nie im Export, in der Demo oder in den Minis des
      Hubs. Ohne gemeldeten View-Mode (Test-Harness) fehlt er, die Renderstufen bleiben also byte-gleich.
      „🚀 Loslegen öffnen“ (`sign-hint-go`) ruft `openHub("start")`, ✕ (`sign-hint-close`) setzt
      `signHintClosed` für die Lebensdauer des Visuals; gespeichert wird nichts. Die Färbung ändert sich
      nicht: ohne Feld zählt jede Zeile weiter als Ertrag (Strukturvergleiche T01, T02 brauchen kein Feld).
      Ein PBIR-Agent, der eine GuV mit positiv gelieferten Kosten baut, bindet `signConvention`; dann
      verschwindet der Streifen von selbst.
    - **Leerzustand:** Gibt `missingRoles` eine leere Liste zurück (AC und Ebenen oder Konto-ID gebunden) und
      liefert `parseRows` keine Zeilen oder `null` (Host schickt die Spalten nicht mit), zeigt `renderEmpty`
      „Keine Daten für die aktuelle Auswahl“ (`data-pnl="no-data"`, ohne Schlusspunkt) in Lese- und Bearbeitungsmodus, ohne
      Hub und ohne Landing-Karte; eine offene Start-Ebene schließt sich. Nichts gebunden oder nur ein Teil
      gebunden: Hub bzw. Landing-Karte wie bisher. `emptyState.title` / `body` gewinnen weiter. Test:
      `npm run test:signhint`.
43. **Rechenregeln ab 1.13:**
    - **Leere Werte in Formeln:** `+` und `−` lesen eine leere Seite als 0, wenn die andere Seite einen Wert aus einer Zeile
      hat. Beide leer → leer. Nicht als 0 zählen Kennzahlen (`kpi`), Divisionen und Bestände (`blankSummand`); `*` und `/`
      mit einer leeren Seite bleiben leer. Kein `COALESCE(…, 0)` im Measure nötig.
    - **Bekannte Konten:** `BuildOptions.knownRefs` trägt IDs und eindeutige Namen aus früheren Abfragen (`learnRefs`,
      Neustart bei anderem Konto- oder Ebenenfeld). Fehlt ein Konto schon beim ersten Laden, steht weiter „unknown
      reference“: dann die Dimension mit „Elemente ohne Daten anzeigen“ liefern.
    - **% vom Umsatz:** Verluste negativ. Positiv bleibt der Anteil nur bei reinen Kostenzeilen (`signConvention` −1 oder
      eine Summe daraus, `costSide`). Kosten, die negativ geliefert und ohne Rechenvorzeichen gezeigt werden, haben jetzt
      einen negativen Anteil: Rechenvorzeichen binden.
    - **Fingerprint:** `columnHash` liest jeden Wert an seiner Stelle. Rollen, die ein Slicer ändert (`reportMonth`,
      `filterInfo`, `scaleMax`, `scaleVarMax`), bleiben ausgenommen, sonst ginge die Auswahl verloren.

## Verwandte Dateien

- `capabilities.json` — Rollen/Objekte (Quelle der Tabellen oben)
- `src/settings.ts` — Pane-Modell, Gates (`applyPaneGates`), Enum-Listen
- `src/megatable.ts` — Layout/Painter/Notation/Presets des Mega-Tables (ohne Power-BI-Import, unit-testbar)
- `src/reportmonth.ts`: 1.9 Berichtsmonat, reiner Teil (Modus, Monatsauflösung, Index; Tests in `test/engine-test.js`)
- `SPEC-MEGATABLE.md` — Maße, Notation, Abweichungen von den Referenzblättern
- `TEMPLATE-GUIDE.md` §5: bewusste Abweichungen und Blattfehler mit Blattfassung
- `CHANGELOG.md` · `README.md` · `QUICKSTART.md`
- `../.claude/skills/pnl-report/` — Claude-Skill: GuV-Seite in ein PBIP bauen
- `src/hub.ts` — Start-Hub, reiner Teil (Template-Schalter, Tour-Karten, Mini-Objekte; 1.4: Galerie-Gruppen, Feld-Rollen, Loslegen-Schritte, Schrift-Presets, Doku-URL)
- `test/test.html` — Render-Fälle p1–p29 · m1–m46 als lebende Beispiele (1.7: m39–m42, p28, p29 Bestände; m43–m46 ⚡ Nur Ausnahmen, m45 = ⊘ ausblenden im Δ-Wasserfall mit „übrige (n)“; 1.9: m87 bis m99 Berichtsmonat; 1.10: q1 bis q22 ROI-Baum mit `treeFill`, Ellipsen-Ziele, K1/K2/K3; 1.11: r1 bis r10 davon-Zeilen, Top N, neutral, Schwarzweiß-Druck, Spalten-Kategorie der Mega-Tabelle, Kommentare, Quellenzeile, geprüft von `test/w5-shot.js`)
- `src/demo-stock.ts`, `test/gen-stock.js`, `test/stock-data.js`, `demoData/bilanz-*.csv`, `demoData/cashflow-*.csv` — 1.7 Bilanz- und Cashflow-Beispiel aus einem Generator
