# Navigation, Drill-through und Lesezeichen

Erzeugt aus `mockup-spec.json`. Alle Befehle laufen **nach** dem Anlegen der Seiten und Visuals.

## Seiten

| # | Seite | Ordner-Seed | Fragestellung | Visuals | Zweck |
|---|---|---|---|---|---|
| 1 | Übersicht | `Ubersicht.Page` | – | 8 | – |
| 2 | Übersicht · Ansicht 2 | `Ubersicht_Ansicht_2.Page` | – | 8 | – |

## Nav-Buttons (auf jeder Seite)

Ziel-Reihenfolge: Übersicht. Die Buttons heißen auf jeder Seite `chrome_nav_1 … chrome_nav_n`; der Button der eigenen Seite bekommt Akzentfüllung und **keine** Aktion (das erledigt `chrome-commands.sh` bzw. `chrome-batch.json` bereits).

| Seite | Button | Ziel | Aktion |
|---|---|---|---|
| Übersicht | `chrome_nav_1` | – | aktiv, Akzentfüllung, keine Aktion |
| Übersicht · Ansicht 2 | `chrome_nav_1` | Übersicht | `PageNavigation` |

> `pbir visuals action --target` schreibt den Text 1:1 in `navigationSection`. Springt ein Button in Desktop nicht, den internen Seitennamen aus `definition/pages/<ordner>/page.json` (`name`) als `--target` setzen:

```bash
pbir cat "Test.Report/Übersicht.Page" | head -5   # interner name
```

## Drill-through

Keine Drill-through-Verknüpfung im Mockup.

## Filter-Panel und Lesezeichen

Filter-Modus `right` — festes Panel, keine Lesezeichen nötig.

## Gespeicherte Filter

Im Mockup als Chip-Zeile unter dem Kopfband. Power BI kennt keine gespeicherten Filter als Chips: je Filter ein Lesezeichen **mit** Datenzustand, aber ohne Seitenwechsel (`--no-current-page`); die Chips `chrome_chip_*` springen per Aktion dorthin. Den Filterzustand setzt man in Desktop (Slicer oder Filterbereich) und aktualisiert danach das Lesezeichen.

| Lesezeichen | Filter laut Mockup |
|---|---|
| Nord 2026 | DimRegion.Region = Nord; DimDate.Year = 2026 |
| Alle Regionen | DimDate.Year = 2026 |

```bash
pbir add bookmark "Test.Report" "Nord 2026" --no-current-page
pbir add bookmark "Test.Report" "Alle Regionen" --no-current-page
pbir visuals action "Test.Report/Übersicht.Page/chrome_chip_1.Visual" --type Bookmark --target "Nord 2026"
pbir visuals action "Test.Report/Übersicht.Page/chrome_chip_2.Visual" --type Bookmark --target "Alle Regionen"
pbir visuals action "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_1.Visual" --type Bookmark --target "Nord 2026"
pbir visuals action "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_2.Visual" --type Bookmark --target "Alle Regionen"
```

> Ist ein Filterfeld nur als Kurzname notiert (z. B. `Year` statt `DimDate.Year`), das Feld in Desktop zuordnen.

## Ansichten (Schalter im Kopfband)

Im Mockup schaltet ein Schalter im Kopfband zwischen Ansichten derselben Seite. In Power BI ist jede Ansicht eine eigene Seite (die weiteren sind als Detailseiten ausgeblendet). Je Ansicht ein Lesezeichen, das **nur die Seite** merkt (ohne Daten, ohne Sichtbarkeit), so bleibt die Filterauswahl beim Wechsel erhalten. Die Schaltflächen `chrome_view_<n>` stehen schon in `chrome-commands.sh`; hier entstehen Lesezeichen und Aktionen. Kein Desktop-Schritt nötig.

| Gruppe | Ansicht | Seite | Lesezeichen |
|---|---|---|---|
| a6dndwl | Ansicht 1 | Übersicht | Ansicht · Übersicht |
| a6dndwl | Ansicht 2 | Übersicht · Ansicht 2 | Ansicht · Übersicht · Ansicht 2 |

```bash
pbir add bookmark "Test.Report" "Ansicht · Übersicht" --no-data --no-display
pbir bookmarks page "Test.Report" "Ansicht · Übersicht" "Übersicht"
pbir add bookmark "Test.Report" "Ansicht · Übersicht · Ansicht 2" --no-data --no-display
pbir bookmarks page "Test.Report" "Ansicht · Übersicht · Ansicht 2" "Übersicht · Ansicht 2"
pbir visuals action "Test.Report/Übersicht.Page/chrome_view_2.Visual" --type Bookmark --target "Ansicht · Übersicht · Ansicht 2"
pbir visuals action "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_1.Visual" --type Bookmark --target "Ansicht · Übersicht"
```

## Visual-Wechsel (Schalter in der Kachel)

Jede Fassung ist ein eigenes Visual am selben Platz: `<id>` ist die im Mockup gezeigte, `<id>_v<n>` die weiteren. Weil Power-BI-Schaltflächen keinen Zustand kennen, hat jede Fassung ihren eigenen Schaltersatz `<id>_sw<Fassung>_<n>` mit hervorgehobener Fassung. Je Fassung ein Lesezeichen nur für die **Sichtbarkeit** dieser Kachel (ohne Daten, ohne Seite).

```bash
# Seite Übersicht · Kachel Umsatz AC/FC vs PL je Monat (mk_07s584h)
pbir add bookmark "Test.Report" "Fassung · Umsatz AC/FC vs PL je Monat · Säulen · Übersicht" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Fassung · Umsatz AC/FC vs PL je Monat · Säulen · Übersicht" "mk_07s584h" "mk_07s584h_v2" "mk_07s584h_v3" "mk_07s584h_sw1_1" "mk_07s584h_sw1_2" "mk_07s584h_sw1_3" "mk_07s584h_sw2_1" "mk_07s584h_sw2_2" "mk_07s584h_sw2_3" "mk_07s584h_sw3_1" "mk_07s584h_sw3_2" "mk_07s584h_sw3_3"
pbir add bookmark "Test.Report" "Fassung · Umsatz AC/FC vs PL je Monat · Tabelle · Übersicht" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Fassung · Umsatz AC/FC vs PL je Monat · Tabelle · Übersicht" "mk_07s584h" "mk_07s584h_v2" "mk_07s584h_v3" "mk_07s584h_sw1_1" "mk_07s584h_sw1_2" "mk_07s584h_sw1_3" "mk_07s584h_sw2_1" "mk_07s584h_sw2_2" "mk_07s584h_sw2_3" "mk_07s584h_sw3_1" "mk_07s584h_sw3_2" "mk_07s584h_sw3_3"
pbir add bookmark "Test.Report" "Fassung · Umsatz AC/FC vs PL je Monat · Balken · Übersicht" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Fassung · Umsatz AC/FC vs PL je Monat · Balken · Übersicht" "mk_07s584h" "mk_07s584h_v2" "mk_07s584h_v3" "mk_07s584h_sw1_1" "mk_07s584h_sw1_2" "mk_07s584h_sw1_3" "mk_07s584h_sw2_1" "mk_07s584h_sw2_2" "mk_07s584h_sw2_3" "mk_07s584h_sw3_1" "mk_07s584h_sw3_2" "mk_07s584h_sw3_3"
#   Grundzustand: gezeigte Fassung und ihr Schaltersatz sichtbar
pbir visuals hide "Test.Report/Übersicht.Page/mk_07s584h_v2.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/mk_07s584h_sw2_1.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/mk_07s584h_sw2_2.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/mk_07s584h_sw2_3.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/mk_07s584h_v3.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/mk_07s584h_sw3_1.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/mk_07s584h_sw3_2.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/mk_07s584h_sw3_3.Visual"
pbir visuals action "Test.Report/Übersicht.Page/mk_07s584h_sw1_2.Visual" --type Bookmark --target "Fassung · Umsatz AC/FC vs PL je Monat · Tabelle · Übersicht"
pbir visuals action "Test.Report/Übersicht.Page/mk_07s584h_sw1_3.Visual" --type Bookmark --target "Fassung · Umsatz AC/FC vs PL je Monat · Balken · Übersicht"
pbir visuals action "Test.Report/Übersicht.Page/mk_07s584h_sw2_1.Visual" --type Bookmark --target "Fassung · Umsatz AC/FC vs PL je Monat · Säulen · Übersicht"
pbir visuals action "Test.Report/Übersicht.Page/mk_07s584h_sw2_3.Visual" --type Bookmark --target "Fassung · Umsatz AC/FC vs PL je Monat · Balken · Übersicht"
pbir visuals action "Test.Report/Übersicht.Page/mk_07s584h_sw3_1.Visual" --type Bookmark --target "Fassung · Umsatz AC/FC vs PL je Monat · Säulen · Übersicht"
pbir visuals action "Test.Report/Übersicht.Page/mk_07s584h_sw3_2.Visual" --type Bookmark --target "Fassung · Umsatz AC/FC vs PL je Monat · Tabelle · Übersicht"

# Seite Übersicht · Ansicht 2 · Kachel Umsatz AC/FC vs PL je Monat (mk_umgpbsz)
pbir add bookmark "Test.Report" "Fassung · Umsatz AC/FC vs PL je Monat · Säulen · Übersicht · Ansicht 2" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Fassung · Umsatz AC/FC vs PL je Monat · Säulen · Übersicht · Ansicht 2" "mk_umgpbsz" "mk_umgpbsz_v2" "mk_umgpbsz_v3" "mk_umgpbsz_sw1_1" "mk_umgpbsz_sw1_2" "mk_umgpbsz_sw1_3" "mk_umgpbsz_sw2_1" "mk_umgpbsz_sw2_2" "mk_umgpbsz_sw2_3" "mk_umgpbsz_sw3_1" "mk_umgpbsz_sw3_2" "mk_umgpbsz_sw3_3"
pbir add bookmark "Test.Report" "Fassung · Umsatz AC/FC vs PL je Monat · Tabelle · Übersicht · Ansicht 2" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Fassung · Umsatz AC/FC vs PL je Monat · Tabelle · Übersicht · Ansicht 2" "mk_umgpbsz" "mk_umgpbsz_v2" "mk_umgpbsz_v3" "mk_umgpbsz_sw1_1" "mk_umgpbsz_sw1_2" "mk_umgpbsz_sw1_3" "mk_umgpbsz_sw2_1" "mk_umgpbsz_sw2_2" "mk_umgpbsz_sw2_3" "mk_umgpbsz_sw3_1" "mk_umgpbsz_sw3_2" "mk_umgpbsz_sw3_3"
pbir add bookmark "Test.Report" "Fassung · Umsatz AC/FC vs PL je Monat · Balken · Übersicht · Ansicht 2" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Fassung · Umsatz AC/FC vs PL je Monat · Balken · Übersicht · Ansicht 2" "mk_umgpbsz" "mk_umgpbsz_v2" "mk_umgpbsz_v3" "mk_umgpbsz_sw1_1" "mk_umgpbsz_sw1_2" "mk_umgpbsz_sw1_3" "mk_umgpbsz_sw2_1" "mk_umgpbsz_sw2_2" "mk_umgpbsz_sw2_3" "mk_umgpbsz_sw3_1" "mk_umgpbsz_sw3_2" "mk_umgpbsz_sw3_3"
#   Grundzustand: gezeigte Fassung und ihr Schaltersatz sichtbar
pbir visuals hide "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_v2.Visual"
pbir visuals hide "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_1.Visual"
pbir visuals hide "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_2.Visual"
pbir visuals hide "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_3.Visual"
pbir visuals hide "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_v3.Visual"
pbir visuals hide "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_1.Visual"
pbir visuals hide "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_2.Visual"
pbir visuals hide "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_3.Visual"
pbir visuals action "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_2.Visual" --type Bookmark --target "Fassung · Umsatz AC/FC vs PL je Monat · Tabelle · Übersicht · Ansicht 2"
pbir visuals action "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_3.Visual" --type Bookmark --target "Fassung · Umsatz AC/FC vs PL je Monat · Balken · Übersicht · Ansicht 2"
pbir visuals action "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_1.Visual" --type Bookmark --target "Fassung · Umsatz AC/FC vs PL je Monat · Säulen · Übersicht · Ansicht 2"
pbir visuals action "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_3.Visual" --type Bookmark --target "Fassung · Umsatz AC/FC vs PL je Monat · Balken · Übersicht · Ansicht 2"
pbir visuals action "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_1.Visual" --type Bookmark --target "Fassung · Umsatz AC/FC vs PL je Monat · Säulen · Übersicht · Ansicht 2"
pbir visuals action "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_2.Visual" --type Bookmark --target "Fassung · Umsatz AC/FC vs PL je Monat · Tabelle · Übersicht · Ansicht 2"

```

```bash
pbir bookmarks list "Test.Report"
```

> Den **Zustand** der Fassungs-Lesezeichen füllt Power BI erst in Desktop: je Fassung nur ihr Visual und ihren Schaltersatz sichtbar schalten (Bereich Auswahl), dann das Lesezeichen aktualisieren. Zum Schluss den Grundzustand wiederherstellen (gezeigte Fassung sichtbar).
