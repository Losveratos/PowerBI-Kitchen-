# Checkliste vor dem Schreiben

Mockup: **Lager und Bestände** · specVersion 3 (gelesen als v3) · Hash `97101a22` · 3 Seite(n) · Canvas 1080×1920 (uiScale ×2.7)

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

- Visuals gesamt: 11 (ChartKitchen 7 · nativ 4 · Deneb 0)
- Slicer je Seite: 3 (Filter-Modus `burger`)
- Filterbereich: Überschrift **keine** · Hinweistext keiner
- Slicer-Arten: Year → Dropdown (`data.mode = Dropdown`) · Warehouse → Dropdown (`data.mode = Dropdown`) · ArticleGroup → Dropdown (`data.mode = Dropdown`)
- Seitennavigation: Tab-Leiste in der Fußzone (Nachbau: gleich breite Schaltflächen, Power BI hat keine Tab-Leiste)
- Verknüpfungen: 1 (1 Drill-through, 0 Seitenwechsel)

| Seite | Ordner | Fragestellung | native Visuals + Slicer | Text/Button | Chrome | CK | Deneb | Custom |
|---|---|---|---|---|---|---|---|---|
| Übersicht | `Ubersicht/` | – | 3 | 0 | 12 | 4 | 0 | 0 |
| Filter | `Filter/` | – | 7 | 0 | 12 | 1 | 0 | 0 |
| Details | `Details/` | – | 3 | 0 | 11 | 2 | 0 | 0 |

## Barrierefreiheit

Befunde der Barrierefreiheits-Prüfung im Tool (Kontrast, Schriftgrößen, Kachelgrößen, Titel, Dichte, Lesereihenfolge, Navigation, Slicer-Beschriftung).

| | Schwere | Code | Seite | Kachel | Befund |
|---|---|---|---|---|---|
| ☐ | warn | `A11Y_TILE_SMALL` | Filter | mk_tr9lrxv | Kachel „Year" ist knapp bemessen (994×187px) (Unter ca. 432×243px wird ein Diagramm schwer lesbar. Mehr Platz geben oder Inhalt vereinfachen.) |
| ☐ | warn | `A11Y_TILE_SMALL` | Filter | mk_pr6rcoy | Kachel „Warehouse" ist knapp bemessen (994×187px) (Unter ca. 432×243px wird ein Diagramm schwer lesbar. Mehr Platz geben oder Inhalt vereinfachen.) |
| ☐ | warn | `A11Y_TILE_SMALL` | Filter | mk_9gjv1eh | Kachel „ArticleGroup" ist knapp bemessen (994×187px) (Unter ca. 432×243px wird ein Diagramm schwer lesbar. Mehr Platz geben oder Inhalt vereinfachen.) |
| ☐ | warn | `A11Y_TILE_SMALL` | Filter | mk_rkju28s | Kachel „ABCClass" ist knapp bemessen (994×187px) (Unter ca. 432×243px wird ein Diagramm schwer lesbar. Mehr Platz geben oder Inhalt vereinfachen.) |

## Offene Punkte aus der Spec (`issues`)

| Schwere | Code | Seite | Kachel | Text |
|---|---|---|---|---|
| info | `PAGE_NO_QUESTION` | Übersicht | – | Seite ohne Fragestellung / Kernbotschaft |
| info | `PAGE_NO_QUESTION` | Filter | – | Seite ohne Fragestellung / Kernbotschaft |
| info | `PAGE_NO_QUESTION` | Details | – | Seite ohne Fragestellung / Kernbotschaft |
| info | `REPORT_NO_AUDIENCE` | – | – | Berichtskopf: Zielgruppe fehlt |
| info | `REPORT_NO_DECISION` | – | – | Berichtskopf: Entscheidung fehlt |

## Hinweise aus dem Chrome-Aufbau

- [ ] Filterbereich ohne Überschrift (`zones.filter.heading: null`) — es entsteht kein `chrome_filter_title`.
- [ ] Filter-Overlay: Panel, Ueberschrift, Schliessen-Button und Slicer liegen ueber dem Inhalt und werden ausgeblendet angelegt (`pbir visuals hide` in analysis-commands.sh). Lesezeichen und Button-Aktionen stehen in navigation.md.
- [ ] Tab-Leiste (`navPosition: "tabs"`): Power BI hat keine Tab-Leiste. Nachbau als 2 gleich breite Seiten-Schaltflächen `chrome_nav_*` in der Fußzone (151 px hoch), aktive Seite in Akzentfarbe ohne Aktion; die Symbole des Mockups entfallen, ebenso der Fußtext.
- [ ] Seite „Details" steht nicht in der Tab-Leiste: kein Tab ist aktiv (wie im Mockup).

## ChartKitchen-Rollen-Mapping

- [ ] [Übersicht / mk_4oz61ko] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.
- [ ] [Übersicht / mk_m1e3qj4] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.
- [ ] [Übersicht / mk_rdplwb1] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.

## Kennzahlen-Steckbrief (`fields`) — gegen das Modell prüfen (`te list`, nicht per Regex)

| Feld | Art | Alias (Fachbereich) | Definition laut Modell | Format | Einheit | Owner | Quelle | Ziel | bestätigt | neu |
|---|---|---|---|---|---|---|---|---|---|---|
| `DimArticle.ABCClass` | column | – | A, B oder C nach Wertanteil | – | – | – | – | – | ☐ | nein |
| `DimArticle.Article` | column | – | – | – | – | – | – | – | ☐ | nein |
| `DimArticle.ArticleGroup` | column | – | – | – | – | – | – | – | ☐ | nein |
| `DimDate.Month` | column | – | Monatsname, sortiert nach MonthKey | – | – | – | – | – | ☐ | nein |
| `DimDate.Year` | column | – | – | – | – | – | – | – | ☐ | nein |
| `DimMovement.MovementType` | column | – | – | – | – | – | – | – | ☐ | nein |
| `DimMovement.RowType` | column | – | Token für ChartKitchen Bestand und Fluss: stock, inflow, outflow | – | – | – | – | – | ☐ | nein |
| `DimWarehouse.Warehouse` | column | – | – | – | – | – | – | – | ☐ | nein |
| `_Measures.Lagerbewegung AC` | measure | – | – | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.Lagerbewegung PL` | measure | – | – | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.Lagerwert AC` | measure | – | – | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.Lagerwert PL` | measure | – | – | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.Lagerwert PY` | measure | – | – | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.Lieferbereitschaft % AC` | measure | – | – | 0.0% | – | – | – | – | ☐ | nein |
| `_Measures.Lieferbereitschaft % PL` | measure | – | – | 0.0% | – | – | – | – | ☐ | nein |
| `_Measures.Reichweite Tage AC` | measure | – | – | #,##0.0 | – | – | – | – | ☐ | nein |
| `_Measures.Reichweite Tage PL` | measure | – | – | #,##0.0 | – | – | – | – | ☐ | nein |

> Ein einziges fehlendes Feld lässt `pbir add visual --from-json` die komplette Datei ablehnen ('no visuals were created'). Erst Modell, dann Report. Nicht bestätigte Definitionen (☐) im Workshop klären — sie sind der häufigste Grund für „die Zahl stimmt nicht".
