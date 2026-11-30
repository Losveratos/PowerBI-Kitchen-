# Navigation, Drill-through und Lesezeichen

Erzeugt aus `mockup-spec.json`. Alle Befehle laufen **nach** dem Anlegen der Seiten und Visuals.

## Seiten

| # | Seite | Ordner-Seed | Fragestellung | Visuals | Zweck |
|---|---|---|---|---|---|
| 1 | Übersicht | `Ubersicht.Page` | – | 6 | – |
| 2 | Verlauf | `Verlauf.Page` | – | 2 | – |
| 3 | Produkte | `Produkte.Page` | – | 2 | – |

## Nav-Buttons (auf jeder Seite)

Seitennavigation als **Tab-Leiste** (`navPosition: "tabs"`, Tool 0.7.1). Power BI kennt keine Tab-Leiste: die Fußzone wird zur Leiste aus 3 gleich breiten Schaltflächen über die ganze Breite, die aktive Seite in Akzentfarbe mit Strich oben (`chrome_tab_mark`). Die Symbole des Mockups entfallen. In der Power-BI-App auf dem Handy erscheint die Seite als Hochformat-Seite; die native Seitenleiste von Power BI bleibt zusätzlich verfügbar.

Ziel-Reihenfolge: Übersicht · Verlauf · Produkte. Die Buttons heißen auf jeder Seite `chrome_nav_1 … chrome_nav_n`; der Button der eigenen Seite bekommt Akzentschrift und **keine** Aktion (das erledigt `chrome-commands.sh` bzw. `chrome-batch.json` bereits).

| Seite | Button | Ziel | Aktion |
|---|---|---|---|
| Übersicht | `chrome_nav_1` | – | aktiv, Akzentschrift, keine Aktion |
| Übersicht | `chrome_nav_2` | Verlauf | `PageNavigation` |
| Übersicht | `chrome_nav_3` | Produkte | `PageNavigation` |
| Verlauf | `chrome_nav_1` | Übersicht | `PageNavigation` |
| Verlauf | `chrome_nav_2` | – | aktiv, Akzentschrift, keine Aktion |
| Verlauf | `chrome_nav_3` | Produkte | `PageNavigation` |
| Produkte | `chrome_nav_1` | Übersicht | `PageNavigation` |
| Produkte | `chrome_nav_2` | Verlauf | `PageNavigation` |
| Produkte | `chrome_nav_3` | – | aktiv, Akzentschrift, keine Aktion |

> `pbir visuals action --target` schreibt den Text 1:1 in `navigationSection`. Springt ein Button in Desktop nicht, den internen Seitennamen aus `definition/pages/<ordner>/page.json` (`name`) als `--target` setzen:

```bash
pbir cat "Test.Report/Übersicht.Page" | head -5   # interner name
```

## Drill-through

Keine Drill-through-Verknüpfung im Mockup.

## Filter-Panel und Lesezeichen

Filter-Modus `burger` (Overlay per Burger-Button). Lesezeichen erfassen **nur die Sichtbarkeit**, nicht den Datenzustand — sonst friert das Lesezeichen die Slicer-Auswahl ein.

```bash
# Seite Übersicht
pbir add bookmark "Test.Report" "Filter öffnen · Übersicht" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Filter öffnen · Übersicht" "chrome_filter_bg" "chrome_filter_title" "chrome_filter_close"
pbir add bookmark "Test.Report" "Filter schließen · Übersicht" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Filter schließen · Übersicht" "chrome_filter_bg" "chrome_filter_title" "chrome_filter_close"
#   Grundzustand: Panel ausgeblendet
pbir visuals hide "Test.Report/Übersicht.Page/chrome_filter_bg.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/chrome_filter_title.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/chrome_filter_close.Visual"
pbir visuals action "Test.Report/Übersicht.Page/chrome_burger.Visual" --type Bookmark --target "Filter öffnen · Übersicht"
pbir visuals action "Test.Report/Übersicht.Page/chrome_filter_close.Visual" --type Bookmark --target "Filter schließen · Übersicht"

# Seite Verlauf
pbir add bookmark "Test.Report" "Filter öffnen · Verlauf" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Filter öffnen · Verlauf" "chrome_filter_bg" "chrome_filter_title" "chrome_filter_close"
pbir add bookmark "Test.Report" "Filter schließen · Verlauf" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Filter schließen · Verlauf" "chrome_filter_bg" "chrome_filter_title" "chrome_filter_close"
#   Grundzustand: Panel ausgeblendet
pbir visuals hide "Test.Report/Verlauf.Page/chrome_filter_bg.Visual"
pbir visuals hide "Test.Report/Verlauf.Page/chrome_filter_title.Visual"
pbir visuals hide "Test.Report/Verlauf.Page/chrome_filter_close.Visual"
pbir visuals action "Test.Report/Verlauf.Page/chrome_burger.Visual" --type Bookmark --target "Filter öffnen · Verlauf"
pbir visuals action "Test.Report/Verlauf.Page/chrome_filter_close.Visual" --type Bookmark --target "Filter schließen · Verlauf"

# Seite Produkte
pbir add bookmark "Test.Report" "Filter öffnen · Produkte" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Filter öffnen · Produkte" "chrome_filter_bg" "chrome_filter_title" "chrome_filter_close"
pbir add bookmark "Test.Report" "Filter schließen · Produkte" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Filter schließen · Produkte" "chrome_filter_bg" "chrome_filter_title" "chrome_filter_close"
#   Grundzustand: Panel ausgeblendet
pbir visuals hide "Test.Report/Produkte.Page/chrome_filter_bg.Visual"
pbir visuals hide "Test.Report/Produkte.Page/chrome_filter_title.Visual"
pbir visuals hide "Test.Report/Produkte.Page/chrome_filter_close.Visual"
pbir visuals action "Test.Report/Produkte.Page/chrome_burger.Visual" --type Bookmark --target "Filter öffnen · Produkte"
pbir visuals action "Test.Report/Produkte.Page/chrome_filter_close.Visual" --type Bookmark --target "Filter schließen · Produkte"

```

```bash
pbir bookmarks list "Test.Report"
```

> `pbir add bookmark` legt das Lesezeichen an; den **Zustand** füllt Power BI erst, wenn das Lesezeichen in Desktop einmal aktualisiert wird (Ansicht → Lesezeichen → … → Aktualisieren). Also: Report in Desktop öffnen, Panel sichtbar schalten, „Filter öffnen" aktualisieren; Panel ausblenden, „Filter schließen" aktualisieren. Das ist der einzige Schritt dieses Skills, der Desktop braucht.

## Gespeicherte Filter

Im Mockup als Chip-Zeile unter dem Kopfband. Power BI kennt keine gespeicherten Filter als Chips: je Filter ein Lesezeichen **mit** Datenzustand, aber ohne Seitenwechsel (`--no-current-page`); die Chips `chrome_chip_*` springen per Aktion dorthin. Den Filterzustand setzt man in Desktop (Slicer oder Filterbereich) und aktualisiert danach das Lesezeichen.

| Lesezeichen | Filter laut Mockup |
|---|---|
| Nord 2026 | DimRegion.Region = Nord; DimDate.Year = 2026 |
| Getränke | DimProduct.Category = Getränke |

```bash
pbir add bookmark "Test.Report" "Nord 2026" --no-current-page
pbir add bookmark "Test.Report" "Getränke" --no-current-page
pbir visuals action "Test.Report/Übersicht.Page/chrome_chip_1.Visual" --type Bookmark --target "Nord 2026"
pbir visuals action "Test.Report/Übersicht.Page/chrome_chip_2.Visual" --type Bookmark --target "Getränke"
pbir visuals action "Test.Report/Verlauf.Page/chrome_chip_1.Visual" --type Bookmark --target "Nord 2026"
pbir visuals action "Test.Report/Verlauf.Page/chrome_chip_2.Visual" --type Bookmark --target "Getränke"
pbir visuals action "Test.Report/Produkte.Page/chrome_chip_1.Visual" --type Bookmark --target "Nord 2026"
pbir visuals action "Test.Report/Produkte.Page/chrome_chip_2.Visual" --type Bookmark --target "Getränke"
```

> Ist ein Filterfeld nur als Kurzname notiert (z. B. `Year` statt `DimDate.Year`), das Feld in Desktop zuordnen.
