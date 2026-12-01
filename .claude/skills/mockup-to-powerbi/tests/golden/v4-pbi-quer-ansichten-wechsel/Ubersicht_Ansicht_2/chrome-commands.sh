#!/usr/bin/env bash
# Seitenhintergrund, Chrome-Texte, -Farben, Kachel-Container, Aktionen und z-Order.
# Fallback zu chrome-batch.json (ein Lauf statt vieler Aufrufe).
# Zuletzt ausfuehren: erst chrome-visuals.json, dann pbir-visuals.json einspielen.
set -euo pipefail

# Seitenhintergrund aus design.pageBackground
pbir pages background "Test.Report/Übersicht · Ansicht 2.Page" --color "#F4F4F1" --transparency 0
# Seite ausblenden (Rolle detail)
pbir set "Test.Report/Übersicht · Ansicht 2.Page.visibility" --value HiddenInViewMode

# Kopfband — Flaeche
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_bg.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_bg.Visual.fill.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_bg.Visual.fill.fillColor" --value "#FFFFFF"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_bg.Visual.outline.show" --value false
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_bg.Visual" --z 0

# Kopfband-Unterkante (Linie #E3E1D8)
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_rule.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_rule.Visual.fill.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_rule.Visual.fill.fillColor" --value "#E3E1D8"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_rule.Visual.outline.show" --value false
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_rule.Visual" --z 1

# Logo-Platzhalter (Kitchen: gestrichelter Kasten 88 x 30 px; Power BI kennt keinen gestrichelten Umriss) — durch ein Bild ersetzen:
#   pbir rm "Test.Report/Übersicht · Ansicht 2.Page/chrome_logo.Visual" -f
#   pbir add visual image "Test.Report/Übersicht · Ansicht 2.Page" -n chrome_logo -x 24 -y 19 -w 132 -h 45 --image "<Pfad zum Logo>"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_logo.Visual.fill.show" --value false
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_logo.Visual.outline.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_logo.Visual.outline.lineColor" --value "#0F1E2E"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_logo.Visual.outline.transparency" --value 60
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_logo.Visual.outline.weight" --value 1
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_logo.Visual.shape.tileShape" --value rectangleRounded
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_logo.Visual.shape.rectangleRoundedCurve" --value 6
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_logo.Visual.text.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_logo.Visual.text.default.text" --value LOGO
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_logo.Visual.text.default.fontSize" --value 11.5
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_logo.Visual.text.default.fontColor" --value "#6F7882"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_logo.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_logo.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/chrome_logo.Visual" --z 4

# Achtung: pbir schreibt --target 1:1 in navigationSection.
# Springt der Button in Desktop nicht, den INTERNEN Seitennamen
# (page.json -> name, z. B. c98a70696fe77757) als --target setzen.

# Nav-Button 'Übersicht' -> Seite 'Übersicht'
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_nav_1.Visual.fill.show" --value false
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_nav_1.Visual.outline.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_nav_1.Visual.outline.lineColor" --value "#0F1E2E"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_nav_1.Visual.outline.transparency" --value 70
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_nav_1.Visual.outline.weight" --value 1
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_nav_1.Visual.text.default.fontColor" --value "#0F1E2E"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_nav_1.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_nav_1.Visual.shape.default.rectangleRoundedCurve" --value 6
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_nav_1.Visual.text.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_nav_1.Visual.text.default.text" --value "Übersicht"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_nav_1.Visual.text.default.fontSize" --value 13
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_nav_1.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_nav_1.Visual.text.default.verticalAlignment" --value middle
pbir visuals action "Test.Report/Übersicht · Ansicht 2.Page/chrome_nav_1.Visual" --type PageNavigation --target "Übersicht"
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/chrome_nav_1.Visual" --z 5

# Ansicht 'Ansicht 1' -> Lesezeichen 'Ansicht · Übersicht', Aktion in navigation.md
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_1.Visual.fill.show" --value false
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_1.Visual.outline.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_1.Visual.outline.lineColor" --value "#0F1E2E"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_1.Visual.outline.transparency" --value 70
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_1.Visual.outline.weight" --value 1
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_1.Visual.text.default.fontColor" --value "#0F1E2E"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_1.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_1.Visual.shape.default.rectangleRoundedCurve" --value 6
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_1.Visual.text.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_1.Visual.text.default.text" --value "Ansicht 1"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_1.Visual.text.default.fontSize" --value 13
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_1.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_1.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_1.Visual" --z 5

# Ansicht 'Ansicht 2' (diese Seite, ohne Aktion)
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_2.Visual.fill.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_2.Visual.fill.fillColor" --value "#C25A2D"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_2.Visual.outline.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_2.Visual.outline.lineColor" --value "#C25A2D"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_2.Visual.outline.weight" --value 1
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_2.Visual.text.default.fontColor" --value "#FFFFFF"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_2.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_2.Visual.shape.default.rectangleRoundedCurve" --value 6
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_2.Visual.text.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_2.Visual.text.default.text" --value "Ansicht 2"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_2.Visual.text.default.fontSize" --value 13
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_2.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_2.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/chrome_view_2.Visual" --z 5

# Kopfband-Titel — Text (Shape ohne Fuellung; Textboxen koennen per CLI keinen Text bekommen)
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_title.Visual.fill.show" --value false
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_title.Visual.outline.show" --value false
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_title.Visual.text.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_title.Visual.text.default.text" --value "Management Report"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_title.Visual.text.default.fontSize" --value 19
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_title.Visual.text.default.fontColor" --value "#0F1E2E"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_title.Visual.text.default.horizontalAlignment" --value left
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_title.Visual.text.default.verticalAlignment" --value middle
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_title.Visual.text.default.leftMargin" --value 0
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_title.Visual.text.default.rightMargin" --value 0
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_title.Visual.text.default.topMargin" --value 0
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_title.Visual.text.default.bottomMargin" --value 0
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_title.Visual.text.default.bold" --value true
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_title.Visual" --z 4

# Kopfband-Untertitel — Text (Shape ohne Fuellung; Textboxen koennen per CLI keinen Text bekommen)
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_subtitle.Visual.fill.show" --value false
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_subtitle.Visual.outline.show" --value false
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_subtitle.Visual.text.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_subtitle.Visual.text.default.text" --value "in T€ · YTD 2026"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_subtitle.Visual.text.default.fontSize" --value 12.5
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_subtitle.Visual.text.default.fontColor" --value "#57626D"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_subtitle.Visual.text.default.horizontalAlignment" --value left
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_subtitle.Visual.text.default.verticalAlignment" --value middle
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_subtitle.Visual.text.default.leftMargin" --value 0
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_subtitle.Visual.text.default.rightMargin" --value 0
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_subtitle.Visual.text.default.topMargin" --value 0
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_subtitle.Visual.text.default.bottomMargin" --value 0
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/chrome_header_subtitle.Visual" --z 4

# Gespeicherter Filter 'Nord 2026' (DimRegion.Region = Nord; DimDate.Year = 2026) -> Lesezeichen, Aktion in navigation.md
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_1.Visual.fill.show" --value false
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_1.Visual.outline.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_1.Visual.outline.lineColor" --value "#0F1E2E"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_1.Visual.outline.transparency" --value 65
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_1.Visual.outline.weight" --value 1
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_1.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_1.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_1.Visual.shape.default.rectangleRoundedCurve" --value 15
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_1.Visual.text.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_1.Visual.text.default.text" --value "Nord 2026"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_1.Visual.text.default.fontSize" --value 12
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_1.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_1.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_1.Visual" --z 5

# Gespeicherter Filter 'Alle Regionen' (DimDate.Year = 2026) -> Lesezeichen, Aktion in navigation.md
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_2.Visual.fill.show" --value false
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_2.Visual.outline.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_2.Visual.outline.lineColor" --value "#0F1E2E"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_2.Visual.outline.transparency" --value 65
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_2.Visual.outline.weight" --value 1
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_2.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_2.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_2.Visual.shape.default.rectangleRoundedCurve" --value 15
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_2.Visual.text.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_2.Visual.text.default.text" --value "Alle Regionen"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_2.Visual.text.default.fontSize" --value 12
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_2.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_2.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/chrome_chip_2.Visual" --z 5

# Visual-Wechsel 'Umsatz AC/FC vs PL je Monat', Satz der Fassung 'Säulen': 'Säulen' (aktiv)
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_1.Visual.fill.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_1.Visual.fill.fillColor" --value "#C25A2D"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_1.Visual.outline.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_1.Visual.outline.lineColor" --value "#C25A2D"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_1.Visual.outline.weight" --value 1
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_1.Visual.text.default.fontColor" --value "#FFFFFF"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_1.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_1.Visual.shape.default.rectangleRoundedCurve" --value 9
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_1.Visual.text.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_1.Visual.text.default.text" --value "Säulen"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_1.Visual.text.default.fontSize" --value 10.5
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_1.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_1.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_1.Visual" --z 12

# Visual-Wechsel 'Umsatz AC/FC vs PL je Monat', Satz der Fassung 'Säulen': 'Tabelle'
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_2.Visual.fill.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_2.Visual.fill.fillColor" --value "#FFFFFF"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_2.Visual.outline.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_2.Visual.outline.lineColor" --value "#0F1E2E"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_2.Visual.outline.transparency" --value 75
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_2.Visual.outline.weight" --value 1
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_2.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_2.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_2.Visual.shape.default.rectangleRoundedCurve" --value 9
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_2.Visual.text.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_2.Visual.text.default.text" --value Tabelle
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_2.Visual.text.default.fontSize" --value 10.5
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_2.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_2.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_2.Visual" --z 12

# Visual-Wechsel 'Umsatz AC/FC vs PL je Monat', Satz der Fassung 'Säulen': 'Balken'
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_3.Visual.fill.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_3.Visual.fill.fillColor" --value "#FFFFFF"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_3.Visual.outline.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_3.Visual.outline.lineColor" --value "#0F1E2E"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_3.Visual.outline.transparency" --value 75
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_3.Visual.outline.weight" --value 1
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_3.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_3.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_3.Visual.shape.default.rectangleRoundedCurve" --value 9
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_3.Visual.text.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_3.Visual.text.default.text" --value Balken
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_3.Visual.text.default.fontSize" --value 10.5
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_3.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_3.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw1_3.Visual" --z 12

# Visual-Wechsel 'Umsatz AC/FC vs PL je Monat', Satz der Fassung 'Tabelle': 'Säulen'
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_1.Visual.fill.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_1.Visual.fill.fillColor" --value "#FFFFFF"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_1.Visual.outline.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_1.Visual.outline.lineColor" --value "#0F1E2E"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_1.Visual.outline.transparency" --value 75
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_1.Visual.outline.weight" --value 1
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_1.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_1.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_1.Visual.shape.default.rectangleRoundedCurve" --value 9
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_1.Visual.text.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_1.Visual.text.default.text" --value "Säulen"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_1.Visual.text.default.fontSize" --value 10.5
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_1.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_1.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_1.Visual" --z 12

# Visual-Wechsel 'Umsatz AC/FC vs PL je Monat', Satz der Fassung 'Tabelle': 'Tabelle' (aktiv)
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_2.Visual.fill.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_2.Visual.fill.fillColor" --value "#C25A2D"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_2.Visual.outline.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_2.Visual.outline.lineColor" --value "#C25A2D"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_2.Visual.outline.weight" --value 1
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_2.Visual.text.default.fontColor" --value "#FFFFFF"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_2.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_2.Visual.shape.default.rectangleRoundedCurve" --value 9
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_2.Visual.text.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_2.Visual.text.default.text" --value Tabelle
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_2.Visual.text.default.fontSize" --value 10.5
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_2.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_2.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_2.Visual" --z 12

# Visual-Wechsel 'Umsatz AC/FC vs PL je Monat', Satz der Fassung 'Tabelle': 'Balken'
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_3.Visual.fill.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_3.Visual.fill.fillColor" --value "#FFFFFF"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_3.Visual.outline.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_3.Visual.outline.lineColor" --value "#0F1E2E"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_3.Visual.outline.transparency" --value 75
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_3.Visual.outline.weight" --value 1
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_3.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_3.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_3.Visual.shape.default.rectangleRoundedCurve" --value 9
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_3.Visual.text.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_3.Visual.text.default.text" --value Balken
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_3.Visual.text.default.fontSize" --value 10.5
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_3.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_3.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw2_3.Visual" --z 12

# Visual-Wechsel 'Umsatz AC/FC vs PL je Monat', Satz der Fassung 'Balken': 'Säulen'
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_1.Visual.fill.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_1.Visual.fill.fillColor" --value "#FFFFFF"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_1.Visual.outline.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_1.Visual.outline.lineColor" --value "#0F1E2E"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_1.Visual.outline.transparency" --value 75
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_1.Visual.outline.weight" --value 1
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_1.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_1.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_1.Visual.shape.default.rectangleRoundedCurve" --value 9
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_1.Visual.text.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_1.Visual.text.default.text" --value "Säulen"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_1.Visual.text.default.fontSize" --value 10.5
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_1.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_1.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_1.Visual" --z 12

# Visual-Wechsel 'Umsatz AC/FC vs PL je Monat', Satz der Fassung 'Balken': 'Tabelle'
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_2.Visual.fill.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_2.Visual.fill.fillColor" --value "#FFFFFF"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_2.Visual.outline.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_2.Visual.outline.lineColor" --value "#0F1E2E"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_2.Visual.outline.transparency" --value 75
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_2.Visual.outline.weight" --value 1
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_2.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_2.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_2.Visual.shape.default.rectangleRoundedCurve" --value 9
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_2.Visual.text.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_2.Visual.text.default.text" --value Tabelle
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_2.Visual.text.default.fontSize" --value 10.5
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_2.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_2.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_2.Visual" --z 12

# Visual-Wechsel 'Umsatz AC/FC vs PL je Monat', Satz der Fassung 'Balken': 'Balken' (aktiv)
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_3.Visual.fill.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_3.Visual.fill.fillColor" --value "#C25A2D"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_3.Visual.outline.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_3.Visual.outline.lineColor" --value "#C25A2D"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_3.Visual.outline.weight" --value 1
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_3.Visual.text.default.fontColor" --value "#FFFFFF"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_3.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_3.Visual.shape.default.rectangleRoundedCurve" --value 9
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_3.Visual.text.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_3.Visual.text.default.text" --value Balken
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_3.Visual.text.default.fontSize" --value 10.5
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_3.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_3.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_sw3_3.Visual" --z 12

# Filter-Panel — Flaeche
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_filter_bg.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_filter_bg.Visual.fill.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_filter_bg.Visual.fill.fillColor" --value "#ECEBE5"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_filter_bg.Visual.outline.show" --value false
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/chrome_filter_bg.Visual" --z 0

# Filter-Panel Kante (Linie #E3E1D8)
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_filter_rule.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_filter_rule.Visual.fill.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_filter_rule.Visual.fill.fillColor" --value "#E3E1D8"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_filter_rule.Visual.outline.show" --value false
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/chrome_filter_rule.Visual" --z 1

# Fußleiste — Flaeche
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_bg.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_bg.Visual.fill.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_bg.Visual.fill.fillColor" --value "#F4F4F1"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_bg.Visual.outline.show" --value false
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_bg.Visual" --z 0

# Fußleiste Oberkante (Linie #E3E1D8)
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_rule.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_rule.Visual.fill.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_rule.Visual.fill.fillColor" --value "#E3E1D8"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_rule.Visual.outline.show" --value false
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_rule.Visual" --z 1

# Fußleisten-Text — Text (Shape ohne Fuellung; Textboxen koennen per CLI keinen Text bekommen)
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_text.Visual.fill.show" --value false
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_text.Visual.outline.show" --value false
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_text.Visual.text.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_text.Visual.text.default.text" --value "Stand: TT.MM.JJJJ · Quelle: DWH · Kontakt: Controlling"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_text.Visual.text.default.fontSize" --value 11.5
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_text.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_text.Visual.text.default.horizontalAlignment" --value left
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_text.Visual.text.default.verticalAlignment" --value middle
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_text.Visual.text.default.leftMargin" --value 0
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_text.Visual.text.default.rightMargin" --value 0
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_text.Visual.text.default.topMargin" --value 0
pbir set "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_text.Visual.text.default.bottomMargin" --value 0
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/chrome_footer_text.Visual" --z 4

# Kachel-Container aus design: tileStyle 'border', Ecken 12 px, Hintergrund #FFFFFF — dasselbe steht als Theme-Fragment in theme-fragment.json (Theme schlaegt Overrides)
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_v2.Visual.background.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_v2.Visual.background.color" --value "#FFFFFF"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_v2.Visual.background.transparency" --value 0
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_v2.Visual.border.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_v2.Visual.border.color" --value "#E1DFD6"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_v2.Visual.border.width" --value 1
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_v2.Visual.dropShadow.show" --value false
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_v2.Visual.border.radius" --value 12

# Typografie aus design.typography: Titel 13.5 pt, Untertitel 10.5 pt (Kacheln mit eigener Skalierung weichen ab)
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_v2.Visual.title.fontSize" --value 13.5
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_v2.Visual.subTitle.fontSize" --value 10.5

# Optik aus dem Kitchen: IBCS-Skizzen ohne Legende, Wertachse und Gitter, mit Werten und Szenariofarben (AC #404040, PY #B3B3B3, PL Umriss); Power-BI-Klassiker mit gepunktetem Gitter
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_v2.Visual.title.show" --value false

# Slicer im Kitchen-Kasten: Rahmen #D9D6CC, Kopf an, Container-Titel aus
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Region_p2.Visual.title.show" --value false
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Region_p2.Visual.background.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Region_p2.Visual.background.color" --value "#FFFFFF"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Region_p2.Visual.background.transparency" --value 0
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Region_p2.Visual.border.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Region_p2.Visual.border.color" --value "#D9D6CC"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Region_p2.Visual.border.width" --value 1
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Region_p2.Visual.border.radius" --value 6
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Region_p2.Visual.dropShadow.show" --value false
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Region_p2.Visual.header.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Region_p2.Visual.header.textSize" --value 12
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Region_p2.Visual.header.fontColor" --value "#374151"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Region_p2.Visual.header.bold" --value false
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Region_p2.Visual.items.textSize" --value 12
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Region_p2.Visual.items.fontColor" --value "#374151"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Year_p2.Visual.title.show" --value false
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Year_p2.Visual.background.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Year_p2.Visual.background.color" --value "#FFFFFF"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Year_p2.Visual.background.transparency" --value 0
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Year_p2.Visual.border.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Year_p2.Visual.border.color" --value "#D9D6CC"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Year_p2.Visual.border.width" --value 1
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Year_p2.Visual.border.radius" --value 6
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Year_p2.Visual.dropShadow.show" --value false
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Year_p2.Visual.header.show" --value true
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Year_p2.Visual.header.textSize" --value 12
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Year_p2.Visual.header.fontColor" --value "#374151"
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Year_p2.Visual.header.bold" --value false
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Year_p2.Visual.items.textSize" --value 12
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Year_p2.Visual.items.fontColor" --value "#374151"

# Slicer „Region" als Dropdown (zones.filter.slicers[0].type = dropdown)
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Region_p2.Visual.data.mode" --value Dropdown

# Slicer „Year" als Liste (zones.filter.slicers[1].type = list)
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Year_p2.Visual.data.mode" --value Basic
pbir set "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Year_p2.Visual.general.orientation" --value 0

# Inhalt ueber die Chrome-Flaechen legen (--from-json vergibt immer z=0)
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_v2.Visual" --z 10

# Slicer
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Region_p2.Visual" --z 10
pbir visuals position "Test.Report/Übersicht · Ansicht 2.Page/mk_slicer_Year_p2.Visual" --z 10

