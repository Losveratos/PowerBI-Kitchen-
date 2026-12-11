# Workshop-Dokumentation · Vertrag · Power BI quer

Stand: <datum> · Version 0.1 · Spec-Hash `95942c58` · erstellt mit MockupKitchen byDatenWG 1.0-contract

| | |
|---|---|
| Teilnehmende | [ausfüllen] |
| Zielgruppe | [ausfüllen] |
| Ziel des Berichts | [ausfüllen] |
| Entscheidung | [ausfüllen] |
| Datenstand / Aktualisierung | [ausfüllen] |
| Seiten | Übersicht · Übersicht · Ansicht 2 |
| Datenmodell | Demo · Controlling (6 Tabellen) |

## Entscheidungen zur Gestaltung

- Format 1920 × 1080 px (Full HD).
- Kopfband „Management Report" · in T€ · YTD 2026, Stil light, Logo links.
- Filter als Panel rechts: Region (Dropdown), Year (Liste); ohne Überschrift.
- Fußleiste „Stand: TT.MM.JJJJ · Quelle: DWH · Kontakt: Controlling".
- Kacheln gerundet (12 px), mit feinem Rahmen, Seitenhintergrund #F4F4F1, Akzent #C25A2D.
- Varianz-Palette Teal (Petrol / Rot): gut #1E8F9E, schlecht #D64541. Schriftfarbe #0F1E2E.
- Typografie: Basis 1280px, Skalierung ×1.0: Kacheltitel 18.0 px (13.5 pt), Untertitel 14.25 px (10.5 pt), Diagrammbeschriftung 13.5 px (10 pt) bei 1920 px Seitenbreite; eigene Skalierung: Umsatz ×0.9, Marge ×0.9, Kosten ×0.9, Aufträge ×0.9, Umsatz AC/FC vs PL je Monat ×1.2, Δ PL je Produktlinie ×1.15, Umsatz ×0.9, Marge ×0.9, Kosten ×0.9, Aufträge ×0.9, Umsatz AC/FC vs PL je Monat ×1.2, Δ PL je Produktlinie ×1.15.
- Seitennavigation im Kopfband.

## Seite 1 · Übersicht

**Fragestellung:** [ausfüllen]

| # | Kachel | Darstellung | Felder | Analyse | Prio | Status | Notizen |
|---|---|---|---|---|---|---|---|
| 1.1 | Umsatz | KPI-Kachel (ChartKitchen) | Kennzahl: Umsatz; Ziel / Referenz: PL; Kategorie / Zeit: Month | – | – | offen | – |
| 1.2 | Marge | KPI-Kachel (ChartKitchen) | Kennzahl: Marge; Ziel / Referenz: PL; Kategorie / Zeit: Month | – | – | offen | – |
| 1.3 | Kosten | KPI-Kachel (ChartKitchen) | Kennzahl: Kosten; Ziel / Referenz: PL; Kategorie / Zeit: Month | kleiner = besser | – | offen | – |
| 1.4 | Aufträge | KPI-Kachel (ChartKitchen) | Kennzahl: Aufträge; Ziel / Referenz: PY; Kategorie / Zeit: Month | – | – | offen | – |
| 1.5 | Umsatz AC/FC vs PL je Monat (in T€) | Integrierte Varianzanalyse, AC/PL/FC, ChartKitchen | Kategorie / Zeit: Month; AC · Ist-Wert: AC; Referenz (PL / PY / BU): PL; FC-Flag (1/0): IsForecast | – | – | offen | – |
| 1.6 | Δ PL je Produktlinie | Balken (Kategorien, sortiert), AC/PL, ChartKitchen | Kategorie / Zeit: Category; AC · Ist-Wert: AC; Referenz (PL / PY / BU): PL | sortiert nach delta | – | offen | – |

## Seite 2 · Übersicht · Ansicht 2

**Fragestellung:** [ausfüllen]

| # | Kachel | Darstellung | Felder | Analyse | Prio | Status | Notizen |
|---|---|---|---|---|---|---|---|
| 2.1 | Umsatz | KPI-Kachel (ChartKitchen) | Kennzahl: Umsatz; Ziel / Referenz: PL; Kategorie / Zeit: Month | – | – | offen | – |
| 2.2 | Marge | KPI-Kachel (ChartKitchen) | Kennzahl: Marge; Ziel / Referenz: PL; Kategorie / Zeit: Month | – | – | offen | – |
| 2.3 | Kosten | KPI-Kachel (ChartKitchen) | Kennzahl: Kosten; Ziel / Referenz: PL; Kategorie / Zeit: Month | kleiner = besser | – | offen | – |
| 2.4 | Aufträge | KPI-Kachel (ChartKitchen) | Kennzahl: Aufträge; Ziel / Referenz: PY; Kategorie / Zeit: Month | – | – | offen | – |
| 2.5 | Umsatz AC/FC vs PL je Monat (in T€) | Integrierte Varianzanalyse, AC/PL/FC, ChartKitchen | Kategorie / Zeit: Month; AC · Ist-Wert: AC; Referenz (PL / PY / BU): PL; FC-Flag (1/0): IsForecast | – | – | offen | – |
| 2.6 | Δ PL je Produktlinie | Balken (Kategorien, sortiert), AC/PL, ChartKitchen | Kategorie / Zeit: Category; AC · Ist-Wert: AC; Referenz (PL / PY / BU): PL | sortiert nach delta | – | offen | – |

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
| DimRegion.Region | – | [ausfüllen] | – | – | – | – | ☐ |
| DimDate.Year | – | [ausfüllen] | – | – | – | – | ☐ |

## Offene Punkte

- [ ] Übersicht: Kachel „Umsatz AC/FC vs PL je Monat“ hat 3 Fassungen mit Schalter. Achtung Lesezeichen: in Power BI je Fassung ein Lesezeichen, das die anderen Visuals ausblendet, plus Schaltflächen.
- [ ] Übersicht · Ansicht 2: Kachel „Umsatz AC/FC vs PL je Monat“ hat 3 Fassungen mit Schalter. Achtung Lesezeichen: in Power BI je Fassung ein Lesezeichen, das die anderen Visuals ausblendet, plus Schaltflächen.
- [ ] Gespeicherte Filter (2): in Power BI je Filter ein Lesezeichen und eine Schaltfläche. Lesezeichen nach jeder Berichtsänderung prüfen.

## Hinweise

- Seite ohne Fragestellung / Kernbotschaft
- Ansichten-Schalter (2 Ansichten): in Power BI Schaltflächen mit Seitennavigation im Kopfband, die Ansichten als ausgeblendete Seiten.
- Seite ohne Fragestellung / Kernbotschaft
- Seite „Übersicht": 1 Abweichung(en) vom pixelgenauen Raster (im Tool: Seite → „Pixelgenau prüfen").
- Seite „Übersicht · Ansicht 2": 1 Abweichung(en) vom pixelgenauen Raster (im Tool: Seite → „Pixelgenau prüfen").
- Berichtskopf: Zielgruppe fehlt
- Berichtskopf: Entscheidung fehlt

## Nächste Schritte

- [ ] Kennzahlen-Definitionen bestätigen (Steckbrief), fehlende Kennzahlen im Semantikmodell anlegen
- [ ] Seiten mit dem Skill `mockup-to-powerbi` ins PBIP übertragen
- [ ] Review der gebauten Seiten mit den Teilnehmenden, Status auf „abgenommen" setzen
