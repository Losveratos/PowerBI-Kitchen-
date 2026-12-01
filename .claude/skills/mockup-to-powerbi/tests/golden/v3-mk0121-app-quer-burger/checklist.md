# Checkliste vor dem Schreiben

Mockup: **Management-Übersicht** · specVersion 3 (gelesen als v4) · Hash `8384d453` · 3 Seite(n) · Canvas 1920×1080 (uiScale ×1.5)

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
- Typografie (`design.typography`, Basis 1280px, Skalierung ×1.0, k = 1.5): Titel 18.0 px → **13.5 pt**, Untertitel 14.25 px → **10.5 pt**, Diagrammbeschriftung 13.5 px → **10 pt** (pt = px × 0,75). Geht als `title`/`subTitle.fontSize` in `chrome-batch.json` und als `textClasses` in `theme-fragment.json`.

## Umfang

- Visuals gesamt: 13 (ChartKitchen 9 · nativ 4 · Deneb 0)
- Slicer je Seite: 3 (Filter-Modus `burger`)
- Filterbereich: Überschrift **keine** · Hinweistext keiner
- Slicer-Arten: Year → Dropdown (`data.mode = Dropdown`) · Region → Dropdown (`data.mode = Dropdown`) · Category → Dropdown (`data.mode = Dropdown`)
- Seitennavigation: im Burger-Menü (Nachbau: ausgeblendetes Panel links mit Lesezeichen, Power BI hat kein Burger-Menü)
- Verknüpfungen: 1 (1 Drill-through, 0 Seitenwechsel)

| Seite | Ordner | Fragestellung | native Visuals + Slicer | Text/Button | Chrome | CK | Deneb | Custom |
|---|---|---|---|---|---|---|---|---|
| Übersicht | `Ubersicht/` | – | 3 | 0 | 18 | 6 | 0 | 0 |
| Filter | `Filter/` | – | 6 | 0 | 18 | 1 | 0 | 0 |
| Details | `Details/` | – | 3 | 1 | 18 | 2 | 0 | 0 |

## Offene Punkte aus der Spec (`issues`)

| Schwere | Code | Seite | Kachel | Text |
|---|---|---|---|---|
| warn | `TEXT_EMPTY` | Details | mk_psnyt5e | „Kommentar zur Auswahl" hat keinen Text; Kachel käme leer im Bericht an |
| warn | `APP_NOT_BUILDABLE` | Filter | mk_213o1p3 | Kachel „Year“ (slicer): Typ kann die dwg cli heute nicht aus der Spec erzeugen. Für die App einen ChartKitchen- oder P&L-Typ wählen oder als Wunsch stehen lassen. |
| warn | `APP_NOT_BUILDABLE` | Filter | mk_d16cy1s | Kachel „Region“ (slicer): Typ kann die dwg cli heute nicht aus der Spec erzeugen. Für die App einen ChartKitchen- oder P&L-Typ wählen oder als Wunsch stehen lassen. |
| warn | `APP_NOT_BUILDABLE` | Filter | mk_4h3gtej | Kachel „Category“ (slicer): Typ kann die dwg cli heute nicht aus der Spec erzeugen. Für die App einen ChartKitchen- oder P&L-Typ wählen oder als Wunsch stehen lassen. |
| warn | `APP_NOT_BUILDABLE` | Details | mk_psnyt5e | Kachel „Kommentar zur Auswahl“ (text): Typ kann die dwg cli heute nicht aus der Spec erzeugen. Für die App einen ChartKitchen- oder P&L-Typ wählen oder als Wunsch stehen lassen. |
| info | `PAGE_NO_QUESTION` | Übersicht | – | Seite ohne Fragestellung / Kernbotschaft |
| info | `PAGE_NO_QUESTION` | Filter | – | Seite ohne Fragestellung / Kernbotschaft |
| info | `PAGE_NO_QUESTION` | Details | – | Seite ohne Fragestellung / Kernbotschaft |
| info | `APP_SHELL_SAVED_FILTERS` | – | – | Gespeicherte Filter (2) sind eine Vorgabe für die App-Shell; die dwg-Shell kennt heute nur Querfilter-Chips. |
| info | `APP_SHELL_BURGER` | – | – | Burger-Menü ist eine Vorgabe für die App-Shell; die dwg-Shell zeigt Navigation heute in der Kopfleiste und Filter im Panel links. |
| info | `REPORT_NO_AUDIENCE` | – | – | Berichtskopf: Zielgruppe fehlt |
| info | `REPORT_NO_DECISION` | – | – | Berichtskopf: Entscheidung fehlt |

## Hinweise aus dem Chrome-Aufbau

- [ ] Gespeicherte Filter als Chip-Zeile: 2 Schaltfläche(n) `chrome_chip_*` mit je einem Lesezeichen (Datenzustand). Den Filterzustand setzt man in Desktop und aktualisiert das Lesezeichen; Rezept in navigation.md.
- [ ] Burger-Menü (`navPosition: "burger"`): Power BI hat kein Burger-Menü. Nachbau als Panel links (300 px breit) mit 2 Seiten-Schaltflächen, ausgeblendet angelegt; der Burger-Button öffnet es über das Lesezeichen „Menü öffnen", das auch das Filter-Panel zeigt. Rezept in navigation.md.
- [ ] Filterbereich ohne Überschrift (`zones.filter.heading: null`) — es entsteht kein `chrome_filter_title`.
- [ ] Filter-Overlay: Panel, Ueberschrift, Schliessen-Button und Slicer liegen ueber dem Inhalt und werden ausgeblendet angelegt (`pbir visuals hide` in analysis-commands.sh). Lesezeichen und Button-Aktionen stehen in navigation.md.
- [ ] Kachel „Kommentar zur Auswahl" (mk_psnyt5e) hat keinen Text — im Bericht steht sonst der Titel. Text im Workshop nachtragen.

## ChartKitchen-Rollen-Mapping

- [ ] [Übersicht / mk_fvv8fdm] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.
- [ ] [Übersicht / mk_acti07e] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.
- [ ] [Übersicht / mk_ek6yt14] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.
- [ ] [Übersicht / mk_tqc3gi3] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.
- [ ] [Übersicht / mk_9s0lzn9] `fcFlag` muss die **Zahl** 1/0 liefern, kein Boolean (DimDate.IsForecast pruefen).

## Analyse-Angaben ohne direkten pbir-Befehl

Vollständig in [`analysis-todos.md`](analysis-todos.md) — hier nur die Zahl je Code:

- `SORT_NOT_NATIVE`: 2

## Kennzahlen-Steckbrief (`fields`) — gegen das Modell prüfen (`te list`, nicht per Regex)

| Feld | Art | Alias (Fachbereich) | Definition laut Modell | Format | Einheit | Owner | Quelle | Ziel | bestätigt | neu |
|---|---|---|---|---|---|---|---|---|---|---|
| `DimCustomer.Customer` | column | – | – | – | – | – | – | – | ☐ | nein |
| `DimDate.IsForecast` | column | – | 1 = Forecast-Monat, 0 = Ist | – | – | – | – | – | ☐ | nein |
| `DimDate.Month` | column | – | Monatsname, sortiert nach MonthKey | – | – | – | – | – | ☐ | nein |
| `DimDate.Year` | column | – | – | – | – | – | – | – | ☐ | nein |
| `DimProduct.Category` | column | – | Produktlinie | – | – | – | – | – | ☐ | nein |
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
