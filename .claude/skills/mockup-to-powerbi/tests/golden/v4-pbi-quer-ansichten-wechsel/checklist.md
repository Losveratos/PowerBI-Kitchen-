# Checkliste vor dem Schreiben

Mockup: **Vertrag · Power BI quer** · specVersion 4 (gelesen als v4) · Hash `95942c58` · 2 Seite(n) · Canvas 1920×1080 (uiScale ×1.5)

## Berichtskopf

| | |
|---|---|
| Zielgruppe | **offen** |
| Ziel | **offen** |
| Entscheidung | **offen** |
| Teilnehmende | – |
| Version / Datenstand | 0.1 / **offen** |

## Gestaltung (aus `design`, geht in die Container-Formatierung bzw. das Theme-Fragment)

- Kacheln: Stil `border`, Ecken 12 px, Hintergrund #FFFFFF
- Seitenhintergrund #F4F4F1 · Akzent #C25A2D
- Kopfband-Stil `light` (Fläche #FFFFFF, Text #0F1E2E) · Schriftfaktor ×1.5 (Visual-Titel siehe Typografie)
- Varianz-Palette `teal`: gut #1E8F9E · schlecht #D64541 · Ink #0F1E2E · dunkler Modus nein
- Schrift steht im Mockup auf **Automatisch**: Größen sind aus Seiten- und Kachelgröße abgeleitet (Mindestgrößen am Bildschirm Titel 14 px, Untertitel 12 px, Diagramm 10,7 px). Die Werte unten sind schon fertig gerechnet, nichts nachrechnen.
- Typografie (`design.typography`, Basis 1280px, Skalierung ×1.0, k = 1.5): Titel 18.0 px → **13.5 pt**, Untertitel 14.25 px → **10.5 pt**, Diagrammbeschriftung 13.5 px → **10 pt** (pt = px × 0,75). Geht als `title`/`subTitle.fontSize` in `chrome-batch.json` und als `textClasses` in `theme-fragment.json`.
- Kacheln mit eigener Schrift-Skalierung: `mk_r5ps67t` ×0.9 (Titel 12 pt), `mk_hpt3oqw` ×0.9 (Titel 12 pt), `mk_5augdjo` ×0.9 (Titel 12 pt), `mk_xzyeqi7` ×0.9 (Titel 12 pt), `mk_07s584h` ×1.2 (Titel 16 pt), `mk_07s584h_v2` ×1.2 (Titel 16 pt), `mk_07s584h_v3` ×1.2 (Titel 16 pt), `mk_362ldc4` ×1.15 (Titel 15.5 pt), `mk_jo15zgm` ×0.9 (Titel 12 pt), `mk_ea133z2` ×0.9 (Titel 12 pt), `mk_3lns1gl` ×0.9 (Titel 12 pt), `mk_szkc6vz` ×0.9 (Titel 12 pt), `mk_umgpbsz` ×1.2 (Titel 16 pt), `mk_umgpbsz_v2` ×1.2 (Titel 16 pt), `mk_umgpbsz_v3` ×1.2 (Titel 16 pt), `mk_nwws2z3` ×1.15 (Titel 15.5 pt)

## Umfang

- Visuals gesamt: 16 (ChartKitchen 14 · nativ 2 · Deneb 0)
- Slicer je Seite: 2 (Filter-Modus `right`)
- Filterbereich: Überschrift **keine** · Hinweistext keiner
- Slicer-Arten: Region → Dropdown (`data.mode = Dropdown`) · Year → Liste (`data.mode = Basic`, `general.orientation = 0`)
- Seitennavigation: im Kopfband
- Verknüpfungen: 0 (0 Drill-through, 0 Seitenwechsel)

| Seite | Ordner | Fragestellung | native Visuals + Slicer | Text/Button | Chrome | CK | Deneb | Custom |
|---|---|---|---|---|---|---|---|---|
| Übersicht | `Ubersicht/` | – | 3 | 0 | 24 | 7 | 0 | 0 |
| Übersicht · Ansicht 2 | `Ubersicht_Ansicht_2/` | – | 3 | 0 | 24 | 7 | 0 | 0 |

## Offene Punkte aus der Spec (`issues`)

| Schwere | Code | Seite | Kachel | Text |
|---|---|---|---|---|
| warn | `BOOKMARKS_TILE_SWITCH` | Übersicht | mk_07s584h | Kachel „Umsatz AC/FC vs PL je Monat“ hat 3 Fassungen mit Schalter. Achtung Lesezeichen: in Power BI je Fassung ein Lesezeichen, das die anderen Visuals ausblendet, plus Schaltflächen. |
| warn | `BOOKMARKS_TILE_SWITCH` | Übersicht · Ansicht 2 | mk_umgpbsz | Kachel „Umsatz AC/FC vs PL je Monat“ hat 3 Fassungen mit Schalter. Achtung Lesezeichen: in Power BI je Fassung ein Lesezeichen, das die anderen Visuals ausblendet, plus Schaltflächen. |
| warn | `BOOKMARKS_SAVED_FILTERS` | – | – | Gespeicherte Filter (2): in Power BI je Filter ein Lesezeichen und eine Schaltfläche. Lesezeichen nach jeder Berichtsänderung prüfen. |
| info | `PAGE_NO_QUESTION` | Übersicht | – | Seite ohne Fragestellung / Kernbotschaft |
| info | `VIEW_SWITCH` | Übersicht | – | Ansichten-Schalter (2 Ansichten): in Power BI Schaltflächen mit Seitennavigation im Kopfband, die Ansichten als ausgeblendete Seiten. |
| info | `PAGE_NO_QUESTION` | Übersicht · Ansicht 2 | – | Seite ohne Fragestellung / Kernbotschaft |
| info | `LAYOUT_NOT_PIXEL_PERFECT` | Übersicht | – | Seite „Übersicht": 1 Abweichung(en) vom pixelgenauen Raster (im Tool: Seite → „Pixelgenau prüfen"). |
| info | `LAYOUT_NOT_PIXEL_PERFECT` | Übersicht · Ansicht 2 | – | Seite „Übersicht · Ansicht 2": 1 Abweichung(en) vom pixelgenauen Raster (im Tool: Seite → „Pixelgenau prüfen"). |
| info | `REPORT_NO_AUDIENCE` | – | – | Berichtskopf: Zielgruppe fehlt |
| info | `REPORT_NO_DECISION` | – | – | Berichtskopf: Entscheidung fehlt |

## Hinweise aus dem Chrome-Aufbau

- [ ] Ansichten-Schalter im Kopfband: 2 Schaltflächen `chrome_view_*`, je Ansicht ein Lesezeichen (nur Seite); Rezept in navigation.md.
- [ ] Gespeicherte Filter als Chip-Zeile: 2 Schaltfläche(n) `chrome_chip_*` mit je einem Lesezeichen (Datenzustand). Den Filterzustand setzt man in Desktop und aktualisiert das Lesezeichen; Rezept in navigation.md.
- [ ] Visual-Wechsel 'Umsatz AC/FC vs PL je Monat': 3 Fassungen (Säulen `mk_07s584h`, Tabelle `mk_07s584h_v2`, Balken `mk_07s584h_v3`) als Visuals am selben Platz, je Fassung ein Schaltersatz und ein Lesezeichen (Sichtbarkeit); Rezept und Desktop-Schritt in navigation.md.
- [ ] Filterbereich ohne Überschrift (`zones.filter.heading: null`) — es entsteht kein `chrome_filter_title`.
- [ ] Visual-Wechsel 'Umsatz AC/FC vs PL je Monat': 3 Fassungen (Säulen `mk_umgpbsz`, Tabelle `mk_umgpbsz_v2`, Balken `mk_umgpbsz_v3`) als Visuals am selben Platz, je Fassung ein Schaltersatz und ein Lesezeichen (Sichtbarkeit); Rezept und Desktop-Schritt in navigation.md.

## ChartKitchen-Rollen-Mapping

- [ ] [Übersicht / mk_r5ps67t] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.
- [ ] [Übersicht / mk_hpt3oqw] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.
- [ ] [Übersicht / mk_5augdjo] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.
- [ ] [Übersicht / mk_xzyeqi7] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.
- [ ] [Übersicht / mk_07s584h] `fcFlag` muss die **Zahl** 1/0 liefern, kein Boolean (DimDate.IsForecast pruefen).
- [ ] [Übersicht / mk_07s584h_v3] Szenario `AC/PL/FC` nennt FC, aber weder eine `fcFlag`-Spalte (Zahl 1/0) noch eine `forecast`-Kennzahl ist gebunden. Eines von beidem nachziehen, sonst zeichnet ChartKitchen keinen Forecast.
- [ ] [Übersicht · Ansicht 2 / mk_jo15zgm] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.
- [ ] [Übersicht · Ansicht 2 / mk_ea133z2] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.
- [ ] [Übersicht · Ansicht 2 / mk_3lns1gl] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.
- [ ] [Übersicht · Ansicht 2 / mk_szkc6vz] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.
- [ ] [Übersicht · Ansicht 2 / mk_umgpbsz] `fcFlag` muss die **Zahl** 1/0 liefern, kein Boolean (DimDate.IsForecast pruefen).
- [ ] [Übersicht · Ansicht 2 / mk_umgpbsz_v3] Szenario `AC/PL/FC` nennt FC, aber weder eine `fcFlag`-Spalte (Zahl 1/0) noch eine `forecast`-Kennzahl ist gebunden. Eines von beidem nachziehen, sonst zeichnet ChartKitchen keinen Forecast.

## Analyse-Angaben ohne direkten pbir-Befehl

Vollständig in [`analysis-todos.md`](analysis-todos.md) — hier nur die Zahl je Code:

- `SORT_NOT_NATIVE`: 2

## Kennzahlen-Steckbrief (`fields`) — gegen das Modell prüfen (`te list`, nicht per Regex)

| Feld | Art | Alias (Fachbereich) | Definition laut Modell | Format | Einheit | Owner | Quelle | Ziel | bestätigt | neu |
|---|---|---|---|---|---|---|---|---|---|---|
| `DimDate.IsForecast` | column | – | 1 = Forecast-Monat, 0 = Ist | – | – | – | – | – | ☐ | nein |
| `DimDate.Month` | column | – | Monatsname, sortiert nach MonthKey | – | – | – | – | – | ☐ | nein |
| `DimDate.Year` | column | – | – | – | – | – | – | – | ☐ | nein |
| `DimProduct.Category` | column | – | Produktlinie | – | – | – | – | – | ☐ | nein |
| `DimRegion.Region` | column | – | – | – | – | – | – | – | ☐ | nein |
| `_Measures.AC` | measure | – | Ist | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.Aufträge` | measure | – | – | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.Kosten` | measure | – | – | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.Marge` | measure | – | Umsatz − Kosten | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.PL` | measure | – | Plan | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.PY` | measure | – | Vorjahr | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.Umsatz` | measure | – | – | #,##0 | – | – | – | – | ☐ | nein |

> Ein einziges fehlendes Feld lässt `pbir add visual --from-json` die komplette Datei ablehnen ('no visuals were created'). Erst Modell, dann Report. Nicht bestätigte Definitionen (☐) im Workshop klären — sie sind der häufigste Grund für „die Zahl stimmt nicht".
