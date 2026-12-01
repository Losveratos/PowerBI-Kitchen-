# Navigation, Drill-through und Lesezeichen

Erzeugt aus `mockup-spec.json`. Alle Befehle laufen **nach** dem Anlegen der Seiten und Visuals.

## Seiten

| # | Seite | Ordner-Seed | Fragestellung | Visuals | Zweck |
|---|---|---|---|---|---|
| 1 | Übersicht | `Ubersicht.Page` | – | 6 | – |
| 2 | Filter | `Filter.Page` | – | 4 | – |
| 3 | Details | `Details.Page` | – | 3 | – |

## Nav-Buttons (auf jeder Seite)

Seitennavigation im **Burger-Menü** (`navPosition: "burger"`, Tool 0.8). Power BI kennt kein Burger-Menü: die Seiten-Schaltflächen stehen in einem Panel links (`chrome_menu_bg`), das ausgeblendet angelegt wird und über den Burger-Button per Lesezeichen erscheint (Rezept unten). Wer das nicht will: Seitennavigation im Mockup ins Kopfband legen oder in Power BI die Seitenregisterkarten zeigen.

Ziel-Reihenfolge: Übersicht · Filter. Die Buttons heißen auf jeder Seite `chrome_nav_1 … chrome_nav_n`; der Button der eigenen Seite bekommt Akzentfüllung und **keine** Aktion (das erledigt `chrome-commands.sh` bzw. `chrome-batch.json` bereits).

| Seite | Button | Ziel | Aktion |
|---|---|---|---|
| Übersicht | `chrome_nav_1` | – | aktiv, Akzentfüllung, keine Aktion |
| Übersicht | `chrome_nav_2` | Filter | `PageNavigation` |
| Filter | `chrome_nav_1` | Übersicht | `PageNavigation` |
| Filter | `chrome_nav_2` | – | aktiv, Akzentfüllung, keine Aktion |
| Details | `chrome_nav_1` | Übersicht | `PageNavigation` |
| Details | `chrome_nav_2` | Filter | `PageNavigation` |

> `pbir visuals action --target` schreibt den Text 1:1 in `navigationSection`. Springt ein Button in Desktop nicht, den internen Seitennamen aus `definition/pages/<ordner>/page.json` (`name`) als `--target` setzen:

```bash
pbir cat "Test.Report/Übersicht.Page" | head -5   # interner name
```

## Drill-through

Für jede Verknüpfung: **Zielseite** bekommt das Drill-through-Feld, die Quellkachel braucht nichts weiter (Power BI bietet den Drill im Kontextmenü an). Das Drill-Feld steht in der Spec unter `links[].drillField` (Kategorie-Feld der Quellkachel).

```bash
# Übersicht / mk_9s0lzn9 → Details
pbir pages drillthrough "Test.Report/Details.Page" --table "DimDate" --field "Month"
```

Zurück-Button auf jeder Drill-Zielseite (Power BI setzt ihn beim Drill automatisch aktiv):

```bash
pbir add visual actionButton "Test.Report/Details.Page" -n chrome_back -x 35 -y 177 -w 90 -h 28
pbir set "Test.Report/Details.Page/chrome_back.Visual.text.show" --value true
pbir set "Test.Report/Details.Page/chrome_back.Visual.text.default.text" --value "← Zurück"
pbir set "Test.Report/Details.Page/chrome_back.Visual.fill.fillColor" --value "#FFFFFF"
pbir visuals action "Test.Report/Details.Page/chrome_back.Visual" --type Back
pbir visuals position "Test.Report/Details.Page/chrome_back.Visual" --z 24
```

> **Offene Entscheidung:** Das Mockup sieht für den Zurück-Button keinen eigenen Platz vor. Er liegt hier in der linken oberen Ecke des Inhaltsbereichs und überlappt damit die erste Kachel (`pbir` meldet `PBIR_VISUAL_OVERLAP`, legt ihn aber an). Mit dem Menschen klären: eigene Kachel im Mockup vorsehen, in das Kopfband schieben oder als schwebendes Icon so lassen.

## Burger-Menü und Lesezeichen

Ein Burger-Button für alles, wie im Mockup: das Lesezeichen „Menü öffnen" zeigt das Panel mit den Seiten und das Filter-Panel, „Menü schließen" blendet alles wieder aus. Lesezeichen erfassen **nur die Sichtbarkeit**, nicht den Datenzustand.

```bash
# Seite Übersicht
pbir add bookmark "Test.Report" "Menü öffnen · Übersicht" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Menü öffnen · Übersicht" "chrome_menu_bg" "chrome_menu_title" "chrome_menu_close" "chrome_nav_1" "chrome_nav_2" "chrome_filter_bg" "chrome_filter_close" "mk_slicer_Year_p1" "mk_slicer_Region_p1" "mk_slicer_Category_p1"
pbir add bookmark "Test.Report" "Menü schließen · Übersicht" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Menü schließen · Übersicht" "chrome_menu_bg" "chrome_menu_title" "chrome_menu_close" "chrome_nav_1" "chrome_nav_2" "chrome_filter_bg" "chrome_filter_close" "mk_slicer_Year_p1" "mk_slicer_Region_p1" "mk_slicer_Category_p1"
#   Grundzustand: Panel ausgeblendet
pbir visuals hide "Test.Report/Übersicht.Page/chrome_menu_bg.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/chrome_menu_title.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/chrome_menu_close.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/chrome_nav_1.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/chrome_nav_2.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/chrome_filter_bg.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/chrome_filter_close.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/mk_slicer_Year_p1.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/mk_slicer_Region_p1.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/mk_slicer_Category_p1.Visual"
pbir visuals action "Test.Report/Übersicht.Page/chrome_burger.Visual" --type Bookmark --target "Menü öffnen · Übersicht"
pbir visuals action "Test.Report/Übersicht.Page/chrome_menu_close.Visual" --type Bookmark --target "Menü schließen · Übersicht"
pbir visuals action "Test.Report/Übersicht.Page/chrome_filter_close.Visual" --type Bookmark --target "Menü schließen · Übersicht"

# Seite Filter
pbir add bookmark "Test.Report" "Menü öffnen · Filter" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Menü öffnen · Filter" "chrome_menu_bg" "chrome_menu_title" "chrome_menu_close" "chrome_nav_1" "chrome_nav_2" "chrome_filter_bg" "chrome_filter_close" "mk_slicer_Year_p2" "mk_slicer_Region_p2" "mk_slicer_Category_p2"
pbir add bookmark "Test.Report" "Menü schließen · Filter" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Menü schließen · Filter" "chrome_menu_bg" "chrome_menu_title" "chrome_menu_close" "chrome_nav_1" "chrome_nav_2" "chrome_filter_bg" "chrome_filter_close" "mk_slicer_Year_p2" "mk_slicer_Region_p2" "mk_slicer_Category_p2"
#   Grundzustand: Panel ausgeblendet
pbir visuals hide "Test.Report/Filter.Page/chrome_menu_bg.Visual"
pbir visuals hide "Test.Report/Filter.Page/chrome_menu_title.Visual"
pbir visuals hide "Test.Report/Filter.Page/chrome_menu_close.Visual"
pbir visuals hide "Test.Report/Filter.Page/chrome_nav_1.Visual"
pbir visuals hide "Test.Report/Filter.Page/chrome_nav_2.Visual"
pbir visuals hide "Test.Report/Filter.Page/chrome_filter_bg.Visual"
pbir visuals hide "Test.Report/Filter.Page/chrome_filter_close.Visual"
pbir visuals hide "Test.Report/Filter.Page/mk_slicer_Year_p2.Visual"
pbir visuals hide "Test.Report/Filter.Page/mk_slicer_Region_p2.Visual"
pbir visuals hide "Test.Report/Filter.Page/mk_slicer_Category_p2.Visual"
pbir visuals action "Test.Report/Filter.Page/chrome_burger.Visual" --type Bookmark --target "Menü öffnen · Filter"
pbir visuals action "Test.Report/Filter.Page/chrome_menu_close.Visual" --type Bookmark --target "Menü schließen · Filter"
pbir visuals action "Test.Report/Filter.Page/chrome_filter_close.Visual" --type Bookmark --target "Menü schließen · Filter"

# Seite Details
pbir add bookmark "Test.Report" "Menü öffnen · Details" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Menü öffnen · Details" "chrome_menu_bg" "chrome_menu_title" "chrome_menu_close" "chrome_nav_1" "chrome_nav_2" "chrome_filter_bg" "chrome_filter_close" "mk_slicer_Year_p3" "mk_slicer_Region_p3" "mk_slicer_Category_p3"
pbir add bookmark "Test.Report" "Menü schließen · Details" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Menü schließen · Details" "chrome_menu_bg" "chrome_menu_title" "chrome_menu_close" "chrome_nav_1" "chrome_nav_2" "chrome_filter_bg" "chrome_filter_close" "mk_slicer_Year_p3" "mk_slicer_Region_p3" "mk_slicer_Category_p3"
#   Grundzustand: Panel ausgeblendet
pbir visuals hide "Test.Report/Details.Page/chrome_menu_bg.Visual"
pbir visuals hide "Test.Report/Details.Page/chrome_menu_title.Visual"
pbir visuals hide "Test.Report/Details.Page/chrome_menu_close.Visual"
pbir visuals hide "Test.Report/Details.Page/chrome_nav_1.Visual"
pbir visuals hide "Test.Report/Details.Page/chrome_nav_2.Visual"
pbir visuals hide "Test.Report/Details.Page/chrome_filter_bg.Visual"
pbir visuals hide "Test.Report/Details.Page/chrome_filter_close.Visual"
pbir visuals hide "Test.Report/Details.Page/mk_slicer_Year_p3.Visual"
pbir visuals hide "Test.Report/Details.Page/mk_slicer_Region_p3.Visual"
pbir visuals hide "Test.Report/Details.Page/mk_slicer_Category_p3.Visual"
pbir visuals action "Test.Report/Details.Page/chrome_burger.Visual" --type Bookmark --target "Menü öffnen · Details"
pbir visuals action "Test.Report/Details.Page/chrome_menu_close.Visual" --type Bookmark --target "Menü schließen · Details"
pbir visuals action "Test.Report/Details.Page/chrome_filter_close.Visual" --type Bookmark --target "Menü schließen · Details"

```

```bash
pbir bookmarks list "Test.Report"
```

> `pbir add bookmark` legt das Lesezeichen an; den **Zustand** füllt Power BI erst, wenn das Lesezeichen in Desktop einmal aktualisiert wird (Ansicht → Lesezeichen → … → Aktualisieren). Also: Report in Desktop öffnen, Menü und Filter-Panel sichtbar schalten, „Menü öffnen" aktualisieren; alles ausblenden, „Menü schließen" aktualisieren.

## Gespeicherte Filter

Im Mockup als Chip-Zeile unter dem Kopfband. Power BI kennt keine gespeicherten Filter als Chips: je Filter ein Lesezeichen **mit** Datenzustand, aber ohne Seitenwechsel (`--no-current-page`); die Chips `chrome_chip_*` springen per Aktion dorthin. Den Filterzustand setzt man in Desktop (Slicer oder Filterbereich) und aktualisiert danach das Lesezeichen.

| Lesezeichen | Filter laut Mockup |
|---|---|
| Aktuelles Jahr | Year = 2026 |
| Top-Regionen | Region = Nord, West |

```bash
pbir add bookmark "Test.Report" "Aktuelles Jahr" --no-current-page
pbir add bookmark "Test.Report" "Top-Regionen" --no-current-page
pbir visuals action "Test.Report/Übersicht.Page/chrome_chip_1.Visual" --type Bookmark --target "Aktuelles Jahr"
pbir visuals action "Test.Report/Übersicht.Page/chrome_chip_2.Visual" --type Bookmark --target "Top-Regionen"
pbir visuals action "Test.Report/Filter.Page/chrome_chip_1.Visual" --type Bookmark --target "Aktuelles Jahr"
pbir visuals action "Test.Report/Filter.Page/chrome_chip_2.Visual" --type Bookmark --target "Top-Regionen"
pbir visuals action "Test.Report/Details.Page/chrome_chip_1.Visual" --type Bookmark --target "Aktuelles Jahr"
pbir visuals action "Test.Report/Details.Page/chrome_chip_2.Visual" --type Bookmark --target "Top-Regionen"
```

> Ist ein Filterfeld nur als Kurzname notiert (z. B. `Year` statt `DimDate.Year`), das Feld in Desktop zuordnen.
