# Workshop-Dokumentation · Management-Übersicht

Stand: <datum> · Version 0.1 · Spec-Hash `8384d453` · erstellt mit MockupKitchen byDatenWG 0.12.1

| | |
|---|---|
| Teilnehmende | [ausfüllen] |
| Zielgruppe | [ausfüllen] |
| Ziel des Berichts | [ausfüllen] |
| Entscheidung | [ausfüllen] |
| Datenstand / Aktualisierung | [ausfüllen] |
| Seiten | Übersicht · Filter · Details |
| Datenmodell | Demo · Controlling (6 Tabellen) |

## Entscheidungen zur Gestaltung

- Format 1920 × 1080 px (Full HD).
- Kopfband „Management-Übersicht" · in T€ · YTD 2026, Stil light, Logo links.
- Filter als Burger-Menü (Bookmark): Year (Dropdown), Region (Dropdown), Category (Dropdown); ohne Überschrift.
- Fußleiste „Stand: <datum> · Quelle: DWH · Kontakt: Controlling".
- Kacheln gerundet (12 px), mit feinem Rahmen, Seitenhintergrund #F4F4F1, Akzent #C25A2D.
- Varianz-Palette Teal (Petrol / Rot): gut #1E8F9E, schlecht #D64541. Schriftfarbe #0F1E2E.
- Typografie: Basis 1280px, Skalierung ×1.0: Kacheltitel 18.0 px (13.5 pt), Untertitel 14.25 px (10.5 pt), Diagrammbeschriftung 13.5 px (10 pt) bei 1920 px Seitenbreite.
- Seitennavigation im Burger-Menü: Übersicht · Filter.

## Seite 1 · Übersicht

**Fragestellung:** [ausfüllen]

| # | Kachel | Darstellung | Felder | Analyse | Prio | Status | Notizen |
|---|---|---|---|---|---|---|---|
| 1.1 | Umsatz | KPI-Kachel (ChartKitchen) | Kennzahl: Umsatz; Ziel / Referenz: PL; Kategorie / Zeit: Month | – | – | offen | – |
| 1.2 | Marge | KPI-Kachel (ChartKitchen) | Kennzahl: Marge; Ziel / Referenz: PL; Kategorie / Zeit: Month | – | – | offen | – |
| 1.3 | Kosten | KPI-Kachel (ChartKitchen) | Kennzahl: Kosten; Ziel / Referenz: PL; Kategorie / Zeit: Month | kleiner = besser | – | offen | – |
| 1.4 | Aufträge | KPI-Kachel (ChartKitchen) | Kennzahl: Aufträge; Ziel / Referenz: PY; Kategorie / Zeit: Month | – | – | offen | – |
| 1.5 | Umsatz AC/FC vs PL je Monat (in T€) | Integrierte Varianzanalyse, AC/PL/FC, ChartKitchen | Kategorie / Zeit: Month; AC · Ist-Wert: AC; Referenz (PL / PY / BU): PL; FC-Flag (1/0): IsForecast | – | – | offen | → Details |
| 1.6 | Δ PL je Produktlinie | Balken (Kategorien, sortiert), AC/PL, ChartKitchen | Kategorie / Zeit: Category; AC · Ist-Wert: AC; Referenz (PL / PY / BU): PL | sortiert nach delta | – | offen | – |

## Seite 2 · Filter

**Fragestellung:** [ausfüllen]

| # | Kachel | Darstellung | Felder | Analyse | Prio | Status | Notizen |
|---|---|---|---|---|---|---|---|
| 2.1 | Year | Slicer | Feld: Year | – | – | offen | – |
| 2.2 | Region | Slicer | Feld: Region | – | – | offen | – |
| 2.3 | Category | Slicer | Feld: Category | – | – | offen | – |
| 2.4 | Ergebnis | Berichtstabelle (ChartKitchen), AC | Zeilen: Region; AC · Ist-Wert: Umsatz | – | – | offen | – |

## Seite 3 · Details

**Fragestellung:** [ausfüllen]

| # | Kachel | Darstellung | Felder | Analyse | Prio | Status | Notizen |
|---|---|---|---|---|---|---|---|
| 3.1 | Umsatz je Kunde (Top 10) | Balken (Kategorien, sortiert), AC/PY, ChartKitchen | Kategorie / Zeit: Customer; AC · Ist-Wert: AC; Referenz (PL / PY / BU): PY | sortiert nach value, Top 10 | – | offen | – |
| 3.2 | Details zur Auswahl | Berichtstabelle (ChartKitchen), AC/PL | Zeilen: Product; AC · Ist-Wert: AC; Referenz (PL / PY / BU): PL | – | – | offen | Zeigt die Zeilen zum links gewählten Eintrag (Querfilter). |
| 3.3 | Kommentar zur Auswahl | Textfeld | – | – | – | offen | Text zur gewählten Zeile: Ursache, Maßnahme, wer kümmert sich. |

## Navigation und Drill-Wege

- Von „Übersicht" (mk_9s0lzn9) nach „Details" (Drill-through (DimDate.Month))

## Kennzahlen-Steckbrief

| Feld | Heißt beim Fachbereich | Definition laut Modell | Einheit | Ziel | Owner | Quelle | bestätigt |
|---|---|---|---|---|---|---|---|
| _Measures.Umsatz | – | [ausfüllen] | #,##0 | – | – | – | ☐ |
| _Measures.PL | – | Plan | #,##0 | – | – | – | ☐ |
| DimDate.Month | – | Monatsname, sortiert nach MonthKey | – | – | – | – | ☐ |
| _Measures.Marge | – | Umsatz − Kosten | #,##0 | – | – | – | ☐ |
| _Measures.Kosten | – | [ausfüllen] | #,##0 | – | – | – | ☐ |
| _Measures.Aufträge | – | [ausfüllen] | #,##0 | – | – | – | ☐ |
| _Measures.PY | – | Vorjahr | #,##0 | – | – | – | ☐ |
| _Measures.AC | – | Ist | #,##0 | – | – | – | ☐ |
| DimDate.IsForecast | – | 1 = Forecast-Monat, 0 = Ist | – | – | – | – | ☐ |
| DimProduct.Category | – | Produktlinie | – | – | – | – | ☐ |
| DimDate.Year | – | [ausfüllen] | – | – | – | – | ☐ |
| DimRegion.Region | – | [ausfüllen] | – | – | – | – | ☐ |
| DimCustomer.Customer | – | [ausfüllen] | – | – | – | – | ☐ |
| DimProduct.Product | – | [ausfüllen] | – | – | – | – | ☐ |

## Offene Punkte

- [ ] Details: „Kommentar zur Auswahl" hat keinen Text; Kachel käme leer im Bericht an
- [ ] Filter: Kachel „Year“ (slicer): Typ kann die dwg cli heute nicht aus der Spec erzeugen. Für die App einen ChartKitchen- oder P&L-Typ wählen oder als Wunsch stehen lassen.
- [ ] Filter: Kachel „Region“ (slicer): Typ kann die dwg cli heute nicht aus der Spec erzeugen. Für die App einen ChartKitchen- oder P&L-Typ wählen oder als Wunsch stehen lassen.
- [ ] Filter: Kachel „Category“ (slicer): Typ kann die dwg cli heute nicht aus der Spec erzeugen. Für die App einen ChartKitchen- oder P&L-Typ wählen oder als Wunsch stehen lassen.
- [ ] Details: Kachel „Kommentar zur Auswahl“ (text): Typ kann die dwg cli heute nicht aus der Spec erzeugen. Für die App einen ChartKitchen- oder P&L-Typ wählen oder als Wunsch stehen lassen.

## Hinweise

- Seite ohne Fragestellung / Kernbotschaft
- Seite ohne Fragestellung / Kernbotschaft
- Seite ohne Fragestellung / Kernbotschaft
- Gespeicherte Filter (2) sind eine Vorgabe für die App-Shell; die dwg-Shell kennt heute nur Querfilter-Chips.
- Burger-Menü ist eine Vorgabe für die App-Shell; die dwg-Shell zeigt Navigation heute in der Kopfleiste und Filter im Panel links.
- Berichtskopf: Zielgruppe fehlt
- Berichtskopf: Entscheidung fehlt

## Nächste Schritte

- [ ] Kennzahlen-Definitionen bestätigen (Steckbrief), fehlende Kennzahlen im Semantikmodell anlegen
- [ ] Seiten mit dem Skill `mockup-to-powerbi` ins PBIP übertragen
- [ ] Review der gebauten Seiten mit den Teilnehmenden, Status auf „abgenommen" setzen
