# Checkliste vor dem Schreiben

Mockup: **Neuer Bericht** · specVersion 3 (gelesen als v3) · Hash `6ded3f8d` · 3 Seite(n) · Canvas 1080×1920 (uiScale ×2.7)

## Berichtskopf

| | |
|---|---|
| Zielgruppe | **offen** |
| Ziel | **offen** |
| Entscheidung | **offen** |
| Teilnehmende | – |
| Version / Datenstand | 0.1 / **offen** |

## Gestaltung (aus `design`, geht in die Container-Formatierung bzw. das Theme-Fragment)

- Kacheln: Stil `border`, Ecken 22 px, Hintergrund #FFFFFF
- Seitenhintergrund #F4F4F1 · Akzent #C25A2D
- Kopfband-Stil `light` (Fläche #FFFFFF, Text #0F1E2E) · Schriftfaktor ×2.7 (Visual-Titel siehe Typografie)
- Varianz-Palette `teal`: gut #1E8F9E · schlecht #D64541 · Ink #0F1E2E · dunkler Modus nein
- Typografie (`design.typography`, Basis 1280px, Skalierung ×1.0, k = 2.7): Titel 32.4 px → **24.5 pt**, Untertitel 25.65 px → **19 pt**, Diagrammbeschriftung 24.3 px → **18 pt** (pt = px × 0,75). Geht als `title`/`subTitle.fontSize` in `chrome-batch.json` und als `textClasses` in `theme-fragment.json`.

## Umfang

- Visuals gesamt: 10 (ChartKitchen 10 · nativ 0 · Deneb 0)
- Slicer je Seite: 0 (Filter-Modus `burger`)
- Filterbereich: Überschrift „Filter" · Hinweistext keiner
- Seitennavigation: Tab-Leiste in der Fußzone (Nachbau: gleich breite Schaltflächen, Power BI hat keine Tab-Leiste)
- Verknüpfungen: 0 (0 Drill-through, 0 Seitenwechsel)

| Seite | Ordner | Fragestellung | native Visuals + Slicer | Text/Button | Chrome | CK | Deneb | Custom |
|---|---|---|---|---|---|---|---|---|
| Übersicht | `Ubersicht/` | – | 0 | 0 | 16 | 6 | 0 | 0 |
| Verlauf | `Verlauf/` | – | 0 | 0 | 16 | 2 | 0 | 0 |
| Produkte | `Produkte/` | – | 0 | 0 | 16 | 2 | 0 | 0 |

## Offene Punkte aus der Spec (`issues`)

| Schwere | Code | Seite | Kachel | Text |
|---|---|---|---|---|
| info | `PAGE_NO_QUESTION` | Übersicht | – | Seite ohne Fragestellung / Kernbotschaft |
| info | `PAGE_NO_QUESTION` | Verlauf | – | Seite ohne Fragestellung / Kernbotschaft |
| info | `PAGE_NO_QUESTION` | Produkte | – | Seite ohne Fragestellung / Kernbotschaft |
| info | `APP_SHELL_SAVED_FILTERS` | – | – | Gespeicherte Filter (2) sind eine Vorgabe für die App-Shell; die dwg-Shell kennt heute nur Querfilter-Chips. |
| info | `APP_SHELL_BURGER` | – | – | Burger-Menü ist eine Vorgabe für die App-Shell; die dwg-Shell zeigt Navigation heute in der Kopfleiste und Filter im Panel links. |
| info | `REPORT_NO_AUDIENCE` | – | – | Berichtskopf: Zielgruppe fehlt |
| info | `REPORT_NO_DECISION` | – | – | Berichtskopf: Entscheidung fehlt |

## Hinweise aus dem Chrome-Aufbau

- [ ] Gespeicherte Filter als Chip-Zeile: 2 Schaltfläche(n) `chrome_chip_*` mit je einem Lesezeichen (Datenzustand). Den Filterzustand setzt man in Desktop und aktualisiert das Lesezeichen; Rezept in navigation.md.
- [ ] Filter-Overlay: Panel, Ueberschrift, Schliessen-Button und Slicer liegen ueber dem Inhalt und werden ausgeblendet angelegt (`pbir visuals hide` in analysis-commands.sh). Lesezeichen und Button-Aktionen stehen in navigation.md.
- [ ] Tab-Leiste (`navPosition: "tabs"`): Power BI hat keine Tab-Leiste. Nachbau als 3 gleich breite Seiten-Schaltflächen `chrome_nav_*` in der Fußzone (151 px hoch), aktive Seite in Akzentfarbe ohne Aktion; die Symbole des Mockups entfallen, ebenso der Fußtext.

## ChartKitchen-Rollen-Mapping

- [ ] [Übersicht / mk_9kwan4q] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.
- [ ] [Übersicht / mk_qc687k4] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.
- [ ] [Übersicht / mk_wwurq36] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.
- [ ] [Übersicht / mk_22towmn] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.
- [ ] [Übersicht / mk_1wiiyh8] `fcFlag` muss die **Zahl** 1/0 liefern, kein Boolean (DimDate.IsForecast pruefen).

## Analyse-Angaben ohne direkten pbir-Befehl

Vollständig in [`analysis-todos.md`](analysis-todos.md) — hier nur die Zahl je Code:

- `CK_NO_NATIVE`: 1
- `SORT_NOT_NATIVE`: 1

## Kennzahlen-Steckbrief (`fields`) — gegen das Modell prüfen (`te list`, nicht per Regex)

| Feld | Art | Alias (Fachbereich) | Definition laut Modell | Format | Einheit | Owner | Quelle | Ziel | bestätigt | neu |
|---|---|---|---|---|---|---|---|---|---|---|
| `DimDate.IsForecast` | column | – | 1 = Forecast-Monat, 0 = Ist | – | – | – | – | – | ☐ | nein |
| `DimDate.Month` | column | – | Monatsname, sortiert nach MonthKey | – | – | – | – | – | ☐ | nein |
| `DimProduct.Product` | column | – | – | – | – | – | – | – | ☐ | nein |
| `DimRegion.Region` | column | – | – | – | – | – | – | – | ☐ | nein |
| `_Measures.AC` | measure | – | Ist | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.Aufträge` | measure | – | – | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.Kosten` | measure | – | – | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.Marge` | measure | – | Umsatz − Kosten | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.PL` | measure | – | Plan | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.PY` | measure | – | Vorjahr | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.Umsatz` | measure | – | – | #,##0 | – | – | – | – | ☐ | nein |

> Ein einziges fehlendes Feld lässt `pbir add visual --from-json` die komplette Datei ablehnen ('no visuals were created'). Erst Modell, dann Report. Nicht bestätigte Definitionen (☐) im Workshop klären — sie sind der häufigste Grund für „die Zahl stimmt nicht".
