# Navigation, Drill-through und Lesezeichen

Erzeugt aus `mockup-spec.json`. Alle Befehle laufen **nach** dem Anlegen der Seiten und Visuals.

## Seiten

| # | Seite | Ordner-Seed | Fragestellung | Visuals | Zweck |
|---|---|---|---|---|---|
| 1 | Übersicht | `Ubersicht.Page` | – | 4 | – |
| 2 | Filter | `Filter.Page` | – | 5 | – |
| 3 | Details | `Details.Page` | – | 2 | – |

## Nav-Buttons (auf jeder Seite)

Seitennavigation als **Tab-Leiste** (`navPosition: "tabs"`, Tool 0.7.1). Power BI kennt keine Tab-Leiste: die Fußzone wird zur Leiste aus 2 gleich breiten Schaltflächen über die ganze Breite, die aktive Seite in Akzentfarbe mit Strich oben (`chrome_tab_mark`). Die Symbole des Mockups entfallen. In der Power-BI-App auf dem Handy erscheint die Seite als Hochformat-Seite; die native Seitenleiste von Power BI bleibt zusätzlich verfügbar.

Ziel-Reihenfolge: Übersicht · Filter. Die Buttons heißen auf jeder Seite `chrome_nav_1 … chrome_nav_n`; der Button der eigenen Seite bekommt Akzentschrift und **keine** Aktion (das erledigt `chrome-commands.sh` bzw. `chrome-batch.json` bereits).

| Seite | Button | Ziel | Aktion |
|---|---|---|---|
| Übersicht | `chrome_nav_1` | – | aktiv, Akzentschrift, keine Aktion |
| Übersicht | `chrome_nav_2` | Filter | `PageNavigation` |
| Filter | `chrome_nav_1` | Übersicht | `PageNavigation` |
| Filter | `chrome_nav_2` | – | aktiv, Akzentschrift, keine Aktion |
| Details | `chrome_nav_1` | Übersicht | `PageNavigation` |
| Details | `chrome_nav_2` | Filter | `PageNavigation` |

> `pbir visuals action --target` schreibt den Text 1:1 in `navigationSection`. Springt ein Button in Desktop nicht, den internen Seitennamen aus `definition/pages/<ordner>/page.json` (`name`) als `--target` setzen:

```bash
pbir cat "Test.Report/Übersicht.Page" | head -5   # interner name
```

## Drill-through

Für jede Verknüpfung: **Zielseite** bekommt das Drill-through-Feld, die Quellkachel braucht nichts weiter (Power BI bietet den Drill im Kontextmenü an). Das Drill-Feld steht in der Spec unter `links[].drillField` (Kategorie-Feld der Quellkachel).

```bash
# Übersicht / mk_3czynmv → Details
pbir pages drillthrough "Test.Report/Details.Page" --table "DimDate" --field "Month"
```

Zurück-Button auf jeder Drill-Zielseite (Power BI setzt ihn beim Drill automatisch aktiv):

```bash
pbir add visual actionButton "Test.Report/Details.Page" -n chrome_back -x 51 -y 202 -w 90 -h 28
pbir set "Test.Report/Details.Page/chrome_back.Visual.text.show" --value true
pbir set "Test.Report/Details.Page/chrome_back.Visual.text.default.text" --value "← Zurück"
pbir set "Test.Report/Details.Page/chrome_back.Visual.fill.fillColor" --value "#FFFFFF"
pbir visuals action "Test.Report/Details.Page/chrome_back.Visual" --type Back
pbir visuals position "Test.Report/Details.Page/chrome_back.Visual" --z 24
```

> **Offene Entscheidung:** Das Mockup sieht für den Zurück-Button keinen eigenen Platz vor. Er liegt hier in der linken oberen Ecke des Inhaltsbereichs und überlappt damit die erste Kachel (`pbir` meldet `PBIR_VISUAL_OVERLAP`, legt ihn aber an). Mit dem Menschen klären: eigene Kachel im Mockup vorsehen, in das Kopfband schieben oder als schwebendes Icon so lassen.

## Filter-Panel und Lesezeichen

Filter-Modus `burger` (Overlay per Burger-Button). Lesezeichen erfassen **nur die Sichtbarkeit**, nicht den Datenzustand — sonst friert das Lesezeichen die Slicer-Auswahl ein.

```bash
# Seite Übersicht
pbir add bookmark "Test.Report" "Filter öffnen · Übersicht" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Filter öffnen · Übersicht" "chrome_filter_bg" "chrome_filter_close" "mk_slicer_Year_p1" "mk_slicer_Warehouse_p1" "mk_slicer_ArticleGroup_p1"
pbir add bookmark "Test.Report" "Filter schließen · Übersicht" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Filter schließen · Übersicht" "chrome_filter_bg" "chrome_filter_close" "mk_slicer_Year_p1" "mk_slicer_Warehouse_p1" "mk_slicer_ArticleGroup_p1"
#   Grundzustand: Panel ausgeblendet
pbir visuals hide "Test.Report/Übersicht.Page/chrome_filter_bg.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/chrome_filter_close.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/mk_slicer_Year_p1.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/mk_slicer_Warehouse_p1.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/mk_slicer_ArticleGroup_p1.Visual"
pbir visuals action "Test.Report/Übersicht.Page/chrome_burger.Visual" --type Bookmark --target "Filter öffnen · Übersicht"
pbir visuals action "Test.Report/Übersicht.Page/chrome_filter_close.Visual" --type Bookmark --target "Filter schließen · Übersicht"

# Seite Filter
pbir add bookmark "Test.Report" "Filter öffnen · Filter" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Filter öffnen · Filter" "chrome_filter_bg" "chrome_filter_close" "mk_slicer_Year_p2" "mk_slicer_Warehouse_p2" "mk_slicer_ArticleGroup_p2"
pbir add bookmark "Test.Report" "Filter schließen · Filter" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Filter schließen · Filter" "chrome_filter_bg" "chrome_filter_close" "mk_slicer_Year_p2" "mk_slicer_Warehouse_p2" "mk_slicer_ArticleGroup_p2"
#   Grundzustand: Panel ausgeblendet
pbir visuals hide "Test.Report/Filter.Page/chrome_filter_bg.Visual"
pbir visuals hide "Test.Report/Filter.Page/chrome_filter_close.Visual"
pbir visuals hide "Test.Report/Filter.Page/mk_slicer_Year_p2.Visual"
pbir visuals hide "Test.Report/Filter.Page/mk_slicer_Warehouse_p2.Visual"
pbir visuals hide "Test.Report/Filter.Page/mk_slicer_ArticleGroup_p2.Visual"
pbir visuals action "Test.Report/Filter.Page/chrome_burger.Visual" --type Bookmark --target "Filter öffnen · Filter"
pbir visuals action "Test.Report/Filter.Page/chrome_filter_close.Visual" --type Bookmark --target "Filter schließen · Filter"

# Seite Details
pbir add bookmark "Test.Report" "Filter öffnen · Details" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Filter öffnen · Details" "chrome_filter_bg" "chrome_filter_close" "mk_slicer_Year_p3" "mk_slicer_Warehouse_p3" "mk_slicer_ArticleGroup_p3"
pbir add bookmark "Test.Report" "Filter schließen · Details" --no-data --no-current-page
pbir bookmarks visuals "Test.Report" "Filter schließen · Details" "chrome_filter_bg" "chrome_filter_close" "mk_slicer_Year_p3" "mk_slicer_Warehouse_p3" "mk_slicer_ArticleGroup_p3"
#   Grundzustand: Panel ausgeblendet
pbir visuals hide "Test.Report/Details.Page/chrome_filter_bg.Visual"
pbir visuals hide "Test.Report/Details.Page/chrome_filter_close.Visual"
pbir visuals hide "Test.Report/Details.Page/mk_slicer_Year_p3.Visual"
pbir visuals hide "Test.Report/Details.Page/mk_slicer_Warehouse_p3.Visual"
pbir visuals hide "Test.Report/Details.Page/mk_slicer_ArticleGroup_p3.Visual"
pbir visuals action "Test.Report/Details.Page/chrome_burger.Visual" --type Bookmark --target "Filter öffnen · Details"
pbir visuals action "Test.Report/Details.Page/chrome_filter_close.Visual" --type Bookmark --target "Filter schließen · Details"

```

```bash
pbir bookmarks list "Test.Report"
```

> `pbir add bookmark` legt das Lesezeichen an; den **Zustand** füllt Power BI erst, wenn das Lesezeichen in Desktop einmal aktualisiert wird (Ansicht → Lesezeichen → … → Aktualisieren). Also: Report in Desktop öffnen, Panel sichtbar schalten, „Filter öffnen" aktualisieren; Panel ausblenden, „Filter schließen" aktualisieren. Das ist der einzige Schritt dieses Skills, der Desktop braucht.
