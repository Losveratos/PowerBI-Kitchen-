# Navigation, Drill-through und Lesezeichen

Erzeugt aus `mockup-spec.json`. Alle Befehle laufen **nach** dem Anlegen der Seiten und Visuals.

## Seiten

| # | Seite | Ordner-Seed | Fragestellung | Visuals | Zweck |
|---|---|---|---|---|---|
| 1 | Overview | `Overview.Page` | – | 6 | – |
| 2 | Detail | `Detail.Page` | – | 3 | – |

## Nav-Buttons (auf jeder Seite)

Ziel-Reihenfolge: Overview · Detail. Die Buttons heißen auf jeder Seite `chrome_nav_1 … chrome_nav_n`; der Button der eigenen Seite bekommt Akzentfüllung und **keine** Aktion (das erledigt `chrome-commands.sh` bzw. `chrome-batch.json` bereits).

| Seite | Button | Ziel | Aktion |
|---|---|---|---|
| Overview | `chrome_nav_1` | – | aktiv, Akzentfüllung, keine Aktion |
| Overview | `chrome_nav_2` | Detail | `PageNavigation` |
| Detail | `chrome_nav_1` | Overview | `PageNavigation` |
| Detail | `chrome_nav_2` | – | aktiv, Akzentfüllung, keine Aktion |

> `pbir visuals action --target` schreibt den Text 1:1 in `navigationSection`. Springt ein Button in Desktop nicht, den internen Seitennamen aus `definition/pages/<ordner>/page.json` (`name`) als `--target` setzen:

```bash
pbir cat "Test.Report/Overview.Page" | head -5   # interner name
```

## Drill-through

Keine Drill-through-Verknüpfung im Mockup.

## Filter-Panel und Lesezeichen

Filter-Modus `right` — festes Panel, keine Lesezeichen nötig.

## Gespeicherte Filter

Im Mockup ohne Chip-Zeile (ausgeblendet oder Ziel Fabric App). Power BI kennt keine gespeicherten Filter als Chips: je Filter ein Lesezeichen **mit** Datenzustand, aber ohne Seitenwechsel (`--no-current-page`); ohne Chip-Zeile gibt es keine Schaltflächen, die Lesezeichen stehen im Lesezeichenbereich. Den Filterzustand setzt man in Desktop (Slicer oder Filterbereich) und aktualisiert danach das Lesezeichen.

| Lesezeichen | Filter laut Mockup |
|---|---|
| North | DimRegion.Region = Nord |

```bash
pbir add bookmark "Test.Report" "North" --no-current-page
```

> Ist ein Filterfeld nur als Kurzname notiert (z. B. `Year` statt `DimDate.Year`), das Feld in Desktop zuordnen.
