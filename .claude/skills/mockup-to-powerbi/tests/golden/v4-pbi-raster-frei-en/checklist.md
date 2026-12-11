# Checkliste vor dem Schreiben

Mockup: **Contract · Power BI grid** · specVersion 4 (gelesen als v4) · Hash `5fd168da` · 2 Seite(n) · Canvas 1920×1080 (uiScale ×1.5)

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
- Kacheln mit eigener Schrift-Skalierung: `mk_r5ps67t` ×0.9 (Titel 12 pt), `mk_hpt3oqw` ×0.9 (Titel 12 pt), `mk_5augdjo` ×0.9 (Titel 12 pt), `mk_xzyeqi7` ×0.9 (Titel 12 pt), `mk_07s584h` ×1.2 (Titel 16 pt), `mk_362ldc4` ×1.15 (Titel 15.5 pt), `mk_s044g8h` ×1.2 (Titel 16 pt), `mk_ea133z2` ×1.2 (Titel 16 pt)

## Umfang

- Visuals gesamt: 9 (ChartKitchen 8 · nativ 1 · Deneb 0)
- Slicer je Seite: 0 (Filter-Modus `right`)
- Filterbereich: Überschrift „Filters" · Hinweistext keiner
- Seitennavigation: im Kopfband
- Verknüpfungen: 0 (0 Drill-through, 0 Seitenwechsel)

| Seite | Ordner | Fragestellung | native Visuals + Slicer | Text/Button | Chrome | CK | Deneb | Custom |
|---|---|---|---|---|---|---|---|---|
| Overview | `Overview/` | – | 0 | 0 | 13 | 6 | 0 | 0 |
| Detail | `Detail/` | – | 0 | 1 | 13 | 2 | 0 | 0 |

## Offene Punkte aus der Spec (`issues`)

| Schwere | Code | Seite | Kachel | Text |
|---|---|---|---|---|
| warn | `TEXT_EMPTY` | Detail | mk_3lns1gl | “Comment on the selection” has no text; the tile would arrive empty in the report |
| warn | `BOOKMARKS_SAVED_FILTERS` | – | – | Saved filters (1): in Power BI one bookmark and one button per filter. Check the bookmarks after every change to the report. |
| info | `PAGE_NO_QUESTION` | Overview | – | Page without a question / key message |
| info | `PAGE_NO_QUESTION` | Detail | – | Page without a question / key message |
| info | `REPORT_NO_AUDIENCE` | – | – | Report header: the audience is missing |
| info | `REPORT_NO_DECISION` | – | – | Report header: the decision is missing |

## Hinweise aus dem Chrome-Aufbau

- [ ] Kachel „Comment on the selection" (mk_3lns1gl) hat keinen Text — im Bericht steht sonst der Titel. Text im Workshop nachtragen.

## ChartKitchen-Rollen-Mapping

- [ ] [Overview / mk_r5ps67t] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.
- [ ] [Overview / mk_hpt3oqw] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.
- [ ] [Overview / mk_5augdjo] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.
- [ ] [Overview / mk_xzyeqi7] Rollen `trend`, `xValue`, `bubbleSize` und Modus `scatter` gibt es erst ab ChartKitchen **1.47** — aeltere .pbiviz im Bericht vorher aktualisieren.
- [ ] [Overview / mk_07s584h] `fcFlag` muss die **Zahl** 1/0 liefern, kein Boolean (DimDate.IsForecast pruefen).

## Analyse-Angaben ohne direkten pbir-Befehl

Vollständig in [`analysis-todos.md`](analysis-todos.md) — hier nur die Zahl je Code:

- `SORT_NOT_NATIVE`: 2

## Kennzahlen-Steckbrief (`fields`) — gegen das Modell prüfen (`te list`, nicht per Regex)

| Feld | Art | Alias (Fachbereich) | Definition laut Modell | Format | Einheit | Owner | Quelle | Ziel | bestätigt | neu |
|---|---|---|---|---|---|---|---|---|---|---|
| `DimCustomer.Customer` | column | – | – | – | – | – | – | – | ☐ | nein |
| `DimDate.IsForecast` | column | – | 1 = forecast month, 0 = actual | – | – | – | – | – | ☐ | nein |
| `DimDate.Month` | column | – | Month name, sorted by MonthKey | – | – | – | – | – | ☐ | nein |
| `DimProduct.Category` | column | – | Product line | – | – | – | – | – | ☐ | nein |
| `DimProduct.Product` | column | – | – | – | – | – | – | – | ☐ | nein |
| `_Measures.AC` | measure | – | Actual | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.Cost` | measure | – | – | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.Margin` | measure | – | Revenue − cost | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.Orders` | measure | – | – | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.PL` | measure | – | Plan | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.PY` | measure | – | Previous year | #,##0 | – | – | – | – | ☐ | nein |
| `_Measures.Revenue` | measure | – | – | #,##0 | – | – | – | – | ☐ | nein |

> Ein einziges fehlendes Feld lässt `pbir add visual --from-json` die komplette Datei ablehnen ('no visuals were created'). Erst Modell, dann Report. Nicht bestätigte Definitionen (☐) im Workshop klären — sie sind der häufigste Grund für „die Zahl stimmt nicht".
