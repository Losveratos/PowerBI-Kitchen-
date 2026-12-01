# Workshop documentation · Management-Übersicht

As of: <datum> · Version 0.1 · Spec hash `8384d453` · created with MockupKitchen byDatenWG 0.12.1

| | |
|---|---|
| Participants | [to be filled in] |
| Audience | [to be filled in] |
| Purpose of the report | [to be filled in] |
| Decision | [to be filled in] |
| Data as of / refresh | [to be filled in] |
| Pages | Übersicht · Filter · Details |
| Semantic model | Demo · Controlling (6 tables) |

## Design decisions

- Format 1920 × 1080 px (Full HD).
- Header band „Management-Übersicht" · in T€ · YTD 2026, style light, logo left.
- Filter as a burger menu (bookmark): Year (dropdown), Region (dropdown), Category (dropdown); no heading.
- Footer „Stand: <datum> · Quelle: DWH · Kontakt: Controlling".
- Tiles rounded (12 px), with a hairline border, page background #F4F4F1, accent #C25A2D.
- Variance palette teal (petrol / red): good #1E8F9E, bad #D64541. Text colour #0F1E2E.
- Typography: basis 1280px, scale ×1.0: tile title 18.0 px (13.5 pt), subtitle 14.25 px (10.5 pt), chart labels 13.5 px (10 pt) at a page width of 1920 px.
- Page navigation in the burger menu: Übersicht · Filter.

## Page 1 · Übersicht

**Question:** [to be filled in]

| # | Tile | Rendering | Fields | Analysis | Prio | Status | Notes |
|---|---|---|---|---|---|---|---|
| 1.1 | Umsatz | KPI-Kachel (ChartKitchen) | Measure: Umsatz; Target / reference: PL; Category / time: Month | – | – | open | – |
| 1.2 | Marge | KPI-Kachel (ChartKitchen) | Measure: Marge; Target / reference: PL; Category / time: Month | – | – | open | – |
| 1.3 | Kosten | KPI-Kachel (ChartKitchen) | Measure: Kosten; Target / reference: PL; Category / time: Month | lower is better | – | open | – |
| 1.4 | Aufträge | KPI-Kachel (ChartKitchen) | Measure: Aufträge; Target / reference: PY; Category / time: Month | – | – | open | – |
| 1.5 | Umsatz AC/FC vs PL je Monat (in T€) | Integrierte Varianzanalyse, AC/PL/FC, ChartKitchen | Category / time: Month; AC · actual: AC; Reference (PL / PY / BU): PL; FC flag (1/0): IsForecast | – | – | open | → Details |
| 1.6 | Δ PL je Produktlinie | Balken (Kategorien, sortiert), AC/PL, ChartKitchen | Category / time: Category; AC · actual: AC; Reference (PL / PY / BU): PL | sorted by delta | – | open | – |

## Page 2 · Filter

**Question:** [to be filled in]

| # | Tile | Rendering | Fields | Analysis | Prio | Status | Notes |
|---|---|---|---|---|---|---|---|
| 2.1 | Year | Slicer | Field: Year | – | – | open | – |
| 2.2 | Region | Slicer | Field: Region | – | – | open | – |
| 2.3 | Category | Slicer | Field: Category | – | – | open | – |
| 2.4 | Ergebnis | Berichtstabelle (ChartKitchen), AC | Rows: Region; AC · actual: Umsatz | – | – | open | – |

## Page 3 · Details

**Question:** [to be filled in]

| # | Tile | Rendering | Fields | Analysis | Prio | Status | Notes |
|---|---|---|---|---|---|---|---|
| 3.1 | Umsatz je Kunde (Top 10) | Balken (Kategorien, sortiert), AC/PY, ChartKitchen | Category / time: Customer; AC · actual: AC; Reference (PL / PY / BU): PY | sorted by value, Top 10 | – | open | – |
| 3.2 | Details zur Auswahl | Berichtstabelle (ChartKitchen), AC/PL | Rows: Product; AC · actual: AC; Reference (PL / PY / BU): PL | – | – | open | Zeigt die Zeilen zum links gewählten Eintrag (Querfilter). |
| 3.3 | Kommentar zur Auswahl | Textfeld | – | – | – | open | Text zur gewählten Zeile: Ursache, Maßnahme, wer kümmert sich. |

## Navigation and drill paths

- From „Übersicht" (mk_9s0lzn9) to „Details" (drill-through (DimDate.Month))

## Measure profile

| Field | Business name | Definition in the model | Unit | Target | Owner | Source | confirmed |
|---|---|---|---|---|---|---|---|
| _Measures.Umsatz | – | [to be filled in] | #,##0 | – | – | – | ☐ |
| _Measures.PL | – | Plan | #,##0 | – | – | – | ☐ |
| DimDate.Month | – | Monatsname, sortiert nach MonthKey | – | – | – | – | ☐ |
| _Measures.Marge | – | Umsatz − Kosten | #,##0 | – | – | – | ☐ |
| _Measures.Kosten | – | [to be filled in] | #,##0 | – | – | – | ☐ |
| _Measures.Aufträge | – | [to be filled in] | #,##0 | – | – | – | ☐ |
| _Measures.PY | – | Vorjahr | #,##0 | – | – | – | ☐ |
| _Measures.AC | – | Ist | #,##0 | – | – | – | ☐ |
| DimDate.IsForecast | – | 1 = Forecast-Monat, 0 = Ist | – | – | – | – | ☐ |
| DimProduct.Category | – | Produktlinie | – | – | – | – | ☐ |
| DimDate.Year | – | [to be filled in] | – | – | – | – | ☐ |
| DimRegion.Region | – | [to be filled in] | – | – | – | – | ☐ |
| DimCustomer.Customer | – | [to be filled in] | – | – | – | – | ☐ |
| DimProduct.Product | – | [to be filled in] | – | – | – | – | ☐ |

## Open points

- [ ] Details: „Kommentar zur Auswahl" hat keinen Text; Kachel käme leer im Bericht an
- [ ] Filter: Kachel „Year“ (slicer): Typ kann die dwg cli heute nicht aus der Spec erzeugen. Für die App einen ChartKitchen- oder P&L-Typ wählen oder als Wunsch stehen lassen.
- [ ] Filter: Kachel „Region“ (slicer): Typ kann die dwg cli heute nicht aus der Spec erzeugen. Für die App einen ChartKitchen- oder P&L-Typ wählen oder als Wunsch stehen lassen.
- [ ] Filter: Kachel „Category“ (slicer): Typ kann die dwg cli heute nicht aus der Spec erzeugen. Für die App einen ChartKitchen- oder P&L-Typ wählen oder als Wunsch stehen lassen.
- [ ] Details: Kachel „Kommentar zur Auswahl“ (text): Typ kann die dwg cli heute nicht aus der Spec erzeugen. Für die App einen ChartKitchen- oder P&L-Typ wählen oder als Wunsch stehen lassen.

## Notes

- Seite ohne Fragestellung / Kernbotschaft
- Seite ohne Fragestellung / Kernbotschaft
- Seite ohne Fragestellung / Kernbotschaft
- Gespeicherte Filter (2) sind eine Vorgabe für die App-Shell; die dwg-Shell kennt heute nur Querfilter-Chips.
- Burger-Menü ist eine Vorgabe für die App-Shell; die dwg-Shell zeigt Navigation heute in der Kopfleiste und Filter im Panel links.
- Berichtskopf: Zielgruppe fehlt
- Berichtskopf: Entscheidung fehlt

## Next steps

- [ ] Confirm measure definitions (profile), create missing measures in the semantic model
- [ ] Build the pages with the `mockup-to-powerbi` skill
- [ ] Review the built pages with the participants, set status to „approved"
