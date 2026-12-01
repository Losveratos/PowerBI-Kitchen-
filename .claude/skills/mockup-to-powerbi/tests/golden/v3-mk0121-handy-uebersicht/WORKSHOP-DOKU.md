# Workshop-Dokumentation · Neuer Bericht

Stand: <datum> · Version 0.1 · Spec-Hash `6ded3f8d` · erstellt mit MockupKitchen byDatenWG 0.12.1

| | |
|---|---|
| Teilnehmende | [ausfüllen] |
| Zielgruppe | [ausfüllen] |
| Ziel des Berichts | [ausfüllen] |
| Entscheidung | [ausfüllen] |
| Datenstand / Aktualisierung | [ausfüllen] |
| Seiten | Übersicht · Verlauf · Produkte |
| Datenmodell | Demo · Controlling (6 Tabellen) |

## Entscheidungen zur Gestaltung

- Format 1080 × 1920 px (1080x1920@400).
- Kopfband „Management Report" · in T€ · YTD 2026, Stil light, Logo ohne.
- Filter als Burger-Menü (Bookmark), noch ohne Felder; Überschrift „Filter".
- Fußleiste „Stand: <datum> · Quelle: DWH · Kontakt: Controlling".
- Kacheln gerundet (22 px), mit feinem Rahmen, Seitenhintergrund #F4F4F1, Akzent #C25A2D.
- Varianz-Palette Teal (Petrol / Rot): gut #1E8F9E, schlecht #D64541. Schriftfarbe #0F1E2E.
- Typografie: Basis 1280px, Skalierung ×1.0: Kacheltitel 32.4 px (24.5 pt), Untertitel 25.65 px (19 pt), Diagrammbeschriftung 24.3 px (18 pt) bei 1080 px Seitenbreite.
- Seitennavigation als Tab-Leiste unten: Übersicht · Verlauf · Produkte.

## Seite 1 · Übersicht

**Fragestellung:** [ausfüllen]

| # | Kachel | Darstellung | Felder | Analyse | Prio | Status | Notizen |
|---|---|---|---|---|---|---|---|
| 1.1 | Umsatz | KPI-Kachel (ChartKitchen) | Kennzahl: Umsatz; Ziel / Referenz: PL; Kategorie / Zeit: Month | – | – | offen | – |
| 1.2 | Marge | KPI-Kachel (ChartKitchen) | Kennzahl: Marge; Ziel / Referenz: PL; Kategorie / Zeit: Month | – | – | offen | – |
| 1.3 | Kosten | KPI-Kachel (ChartKitchen) | Kennzahl: Kosten; Ziel / Referenz: PL; Kategorie / Zeit: Month | kleiner = besser | – | offen | – |
| 1.4 | Aufträge | KPI-Kachel (ChartKitchen) | Kennzahl: Aufträge; Ziel / Referenz: PY; Kategorie / Zeit: Month | – | – | offen | – |
| 1.5 | Umsatz AC/FC vs PL je Monat (in T€) | Integrierte Varianzanalyse, AC/PL/FC, ChartKitchen | Kategorie / Zeit: Month; AC · Ist-Wert: AC; Referenz (PL / PY / BU): PL; FC-Flag (1/0): IsForecast | – | – | offen | – |
| 1.6 | Top 5 Abweichungen zum Plan | Balken (Kategorien, sortiert), AC/PL, ChartKitchen | Kategorie / Zeit: Product; AC · Ist-Wert: AC; Referenz (PL / PY / BU): PL | sortiert nach delta, Top 5 | – | offen | – |

## Seite 2 · Verlauf

**Fragestellung:** [ausfüllen]

| # | Kachel | Darstellung | Felder | Analyse | Prio | Status | Notizen |
|---|---|---|---|---|---|---|---|
| 2.1 | Trend 12 Monate | Linie (AC vs Referenz), AC/PY, ChartKitchen | Kategorie / Zeit: Month; AC · Ist-Wert: AC; Referenz (PL / PY / BU): PY | – | – | offen | – |
| 2.2 | Umsatz-Brücke PY → AC je Region | Brücke (Σ Ref → Δ → Σ AC), AC/PY, ChartKitchen | Kategorie / Zeit: Region; AC · Ist-Wert: AC; Referenz (PL / PY / BU): PY | – | – | offen | – |

## Seite 3 · Produkte

**Fragestellung:** [ausfüllen]

| # | Kachel | Darstellung | Felder | Analyse | Prio | Status | Notizen |
|---|---|---|---|---|---|---|---|
| 3.1 | Top-Produkte | Berichtstabelle (ChartKitchen), AC/PL | Zeilen: Product; AC · Ist-Wert: AC; Referenz (PL / PY / BU): PL | – | – | offen | – |
| 3.2 | Umsatz je Region | Balken (Kategorien, sortiert), AC/PL, ChartKitchen | Kategorie / Zeit: Region; AC · Ist-Wert: AC; Referenz (PL / PY / BU): PL | – | – | offen | – |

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
| DimProduct.Product | – | [ausfüllen] | – | – | – | – | ☐ |
| DimRegion.Region | – | [ausfüllen] | – | – | – | – | ☐ |

## Offene Punkte

- [ ] keine offenen Punkte erfasst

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
