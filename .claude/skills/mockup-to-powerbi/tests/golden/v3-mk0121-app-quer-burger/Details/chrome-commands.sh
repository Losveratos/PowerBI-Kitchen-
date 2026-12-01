#!/usr/bin/env bash
# Seitenhintergrund, Chrome-Texte, -Farben, Kachel-Container, Aktionen und z-Order.
# Fallback zu chrome-batch.json (ein Lauf statt vieler Aufrufe).
# Zuletzt ausfuehren: erst chrome-visuals.json, dann pbir-visuals.json einspielen.
set -euo pipefail

# Seitenhintergrund aus design.pageBackground
pbir pages background "Test.Report/Details.Page" --color "#F4F4F1" --transparency 0
# Seite ausblenden (Rolle detail)
pbir set "Test.Report/Details.Page.visibility" --value HiddenInViewMode

# Kopfband — Flaeche
pbir set "Test.Report/Details.Page/chrome_header_bg.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Details.Page/chrome_header_bg.Visual.fill.show" --value true
pbir set "Test.Report/Details.Page/chrome_header_bg.Visual.fill.fillColor" --value "#FFFFFF"
pbir set "Test.Report/Details.Page/chrome_header_bg.Visual.outline.show" --value false
pbir visuals position "Test.Report/Details.Page/chrome_header_bg.Visual" --z 0

# Kopfband-Unterkante (Linie #E3E1D8)
pbir set "Test.Report/Details.Page/chrome_header_rule.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Details.Page/chrome_header_rule.Visual.fill.show" --value true
pbir set "Test.Report/Details.Page/chrome_header_rule.Visual.fill.fillColor" --value "#E3E1D8"
pbir set "Test.Report/Details.Page/chrome_header_rule.Visual.outline.show" --value false
pbir visuals position "Test.Report/Details.Page/chrome_header_rule.Visual" --z 1

# Burger-Button — oeffnet das Menue (Seiten und Filter) ueber ein Lesezeichen
pbir set "Test.Report/Details.Page/chrome_burger.Visual.fill.show" --value false
pbir set "Test.Report/Details.Page/chrome_burger.Visual.outline.show" --value true
pbir set "Test.Report/Details.Page/chrome_burger.Visual.outline.lineColor" --value "#0F1E2E"
pbir set "Test.Report/Details.Page/chrome_burger.Visual.outline.transparency" --value 70
pbir set "Test.Report/Details.Page/chrome_burger.Visual.outline.weight" --value 1
pbir set "Test.Report/Details.Page/chrome_burger.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Details.Page/chrome_burger.Visual.shape.default.rectangleRoundedCurve" --value 6
pbir set "Test.Report/Details.Page/chrome_burger.Visual.text.show" --value true
pbir set "Test.Report/Details.Page/chrome_burger.Visual.text.default.text" --value "☰"
pbir set "Test.Report/Details.Page/chrome_burger.Visual.text.default.fontSize" --value 18
pbir set "Test.Report/Details.Page/chrome_burger.Visual.text.default.fontColor" --value "#0F1E2E"
pbir set "Test.Report/Details.Page/chrome_burger.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Details.Page/chrome_burger.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Details.Page/chrome_burger.Visual" --z 5

# Logo-Platzhalter (Kitchen: gestrichelter Kasten 88 x 30 px; Power BI kennt keinen gestrichelten Umriss) — durch ein Bild ersetzen:
#   pbir rm "Test.Report/Details.Page/chrome_logo.Visual" -f
#   pbir add visual image "Test.Report/Details.Page" -n chrome_logo -x 93 -y 25 -w 132 -h 45 --image "<Pfad zum Logo>"
pbir set "Test.Report/Details.Page/chrome_logo.Visual.fill.show" --value false
pbir set "Test.Report/Details.Page/chrome_logo.Visual.outline.show" --value true
pbir set "Test.Report/Details.Page/chrome_logo.Visual.outline.lineColor" --value "#0F1E2E"
pbir set "Test.Report/Details.Page/chrome_logo.Visual.outline.transparency" --value 60
pbir set "Test.Report/Details.Page/chrome_logo.Visual.outline.weight" --value 1
pbir set "Test.Report/Details.Page/chrome_logo.Visual.shape.tileShape" --value rectangleRounded
pbir set "Test.Report/Details.Page/chrome_logo.Visual.shape.rectangleRoundedCurve" --value 6
pbir set "Test.Report/Details.Page/chrome_logo.Visual.text.show" --value true
pbir set "Test.Report/Details.Page/chrome_logo.Visual.text.default.text" --value LOGO
pbir set "Test.Report/Details.Page/chrome_logo.Visual.text.default.fontSize" --value 11.5
pbir set "Test.Report/Details.Page/chrome_logo.Visual.text.default.fontColor" --value "#6F7882"
pbir set "Test.Report/Details.Page/chrome_logo.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Details.Page/chrome_logo.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Details.Page/chrome_logo.Visual" --z 4

# Kopfband-Titel — Text (Shape ohne Fuellung; Textboxen koennen per CLI keinen Text bekommen)
pbir set "Test.Report/Details.Page/chrome_header_title.Visual.fill.show" --value false
pbir set "Test.Report/Details.Page/chrome_header_title.Visual.outline.show" --value false
pbir set "Test.Report/Details.Page/chrome_header_title.Visual.text.show" --value true
pbir set "Test.Report/Details.Page/chrome_header_title.Visual.text.default.text" --value "Management-Übersicht"
pbir set "Test.Report/Details.Page/chrome_header_title.Visual.text.default.fontSize" --value 19
pbir set "Test.Report/Details.Page/chrome_header_title.Visual.text.default.fontColor" --value "#0F1E2E"
pbir set "Test.Report/Details.Page/chrome_header_title.Visual.text.default.horizontalAlignment" --value left
pbir set "Test.Report/Details.Page/chrome_header_title.Visual.text.default.verticalAlignment" --value middle
pbir set "Test.Report/Details.Page/chrome_header_title.Visual.text.default.leftMargin" --value 0
pbir set "Test.Report/Details.Page/chrome_header_title.Visual.text.default.rightMargin" --value 0
pbir set "Test.Report/Details.Page/chrome_header_title.Visual.text.default.topMargin" --value 0
pbir set "Test.Report/Details.Page/chrome_header_title.Visual.text.default.bottomMargin" --value 0
pbir set "Test.Report/Details.Page/chrome_header_title.Visual.text.default.bold" --value true
pbir visuals position "Test.Report/Details.Page/chrome_header_title.Visual" --z 4

# Kopfband-Untertitel — Text (Shape ohne Fuellung; Textboxen koennen per CLI keinen Text bekommen)
pbir set "Test.Report/Details.Page/chrome_header_subtitle.Visual.fill.show" --value false
pbir set "Test.Report/Details.Page/chrome_header_subtitle.Visual.outline.show" --value false
pbir set "Test.Report/Details.Page/chrome_header_subtitle.Visual.text.show" --value true
pbir set "Test.Report/Details.Page/chrome_header_subtitle.Visual.text.default.text" --value "in T€ · YTD 2026"
pbir set "Test.Report/Details.Page/chrome_header_subtitle.Visual.text.default.fontSize" --value 12.5
pbir set "Test.Report/Details.Page/chrome_header_subtitle.Visual.text.default.fontColor" --value "#57626D"
pbir set "Test.Report/Details.Page/chrome_header_subtitle.Visual.text.default.horizontalAlignment" --value left
pbir set "Test.Report/Details.Page/chrome_header_subtitle.Visual.text.default.verticalAlignment" --value middle
pbir set "Test.Report/Details.Page/chrome_header_subtitle.Visual.text.default.leftMargin" --value 0
pbir set "Test.Report/Details.Page/chrome_header_subtitle.Visual.text.default.rightMargin" --value 0
pbir set "Test.Report/Details.Page/chrome_header_subtitle.Visual.text.default.topMargin" --value 0
pbir set "Test.Report/Details.Page/chrome_header_subtitle.Visual.text.default.bottomMargin" --value 0
pbir visuals position "Test.Report/Details.Page/chrome_header_subtitle.Visual" --z 4

# Gespeicherter Filter 'Aktuelles Jahr' (Year = 2026) -> Lesezeichen, Aktion in navigation.md
pbir set "Test.Report/Details.Page/chrome_chip_1.Visual.fill.show" --value false
pbir set "Test.Report/Details.Page/chrome_chip_1.Visual.outline.show" --value true
pbir set "Test.Report/Details.Page/chrome_chip_1.Visual.outline.lineColor" --value "#0F1E2E"
pbir set "Test.Report/Details.Page/chrome_chip_1.Visual.outline.transparency" --value 65
pbir set "Test.Report/Details.Page/chrome_chip_1.Visual.outline.weight" --value 1
pbir set "Test.Report/Details.Page/chrome_chip_1.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Details.Page/chrome_chip_1.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Details.Page/chrome_chip_1.Visual.shape.default.rectangleRoundedCurve" --value 15
pbir set "Test.Report/Details.Page/chrome_chip_1.Visual.text.show" --value true
pbir set "Test.Report/Details.Page/chrome_chip_1.Visual.text.default.text" --value "Aktuelles Jahr"
pbir set "Test.Report/Details.Page/chrome_chip_1.Visual.text.default.fontSize" --value 12
pbir set "Test.Report/Details.Page/chrome_chip_1.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Details.Page/chrome_chip_1.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Details.Page/chrome_chip_1.Visual" --z 5

# Gespeicherter Filter 'Top-Regionen' (Region = Nord, West) -> Lesezeichen, Aktion in navigation.md
pbir set "Test.Report/Details.Page/chrome_chip_2.Visual.fill.show" --value false
pbir set "Test.Report/Details.Page/chrome_chip_2.Visual.outline.show" --value true
pbir set "Test.Report/Details.Page/chrome_chip_2.Visual.outline.lineColor" --value "#0F1E2E"
pbir set "Test.Report/Details.Page/chrome_chip_2.Visual.outline.transparency" --value 65
pbir set "Test.Report/Details.Page/chrome_chip_2.Visual.outline.weight" --value 1
pbir set "Test.Report/Details.Page/chrome_chip_2.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Details.Page/chrome_chip_2.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Details.Page/chrome_chip_2.Visual.shape.default.rectangleRoundedCurve" --value 15
pbir set "Test.Report/Details.Page/chrome_chip_2.Visual.text.show" --value true
pbir set "Test.Report/Details.Page/chrome_chip_2.Visual.text.default.text" --value Top-Regionen
pbir set "Test.Report/Details.Page/chrome_chip_2.Visual.text.default.fontSize" --value 12
pbir set "Test.Report/Details.Page/chrome_chip_2.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Details.Page/chrome_chip_2.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Details.Page/chrome_chip_2.Visual" --z 5

# Menü-Panel — Flaeche
pbir set "Test.Report/Details.Page/chrome_menu_bg.Visual.shape.tileShape" --value rectangleRounded
pbir set "Test.Report/Details.Page/chrome_menu_bg.Visual.shape.rectangleRoundedCurve" --value 12
pbir set "Test.Report/Details.Page/chrome_menu_bg.Visual.fill.show" --value true
pbir set "Test.Report/Details.Page/chrome_menu_bg.Visual.fill.fillColor" --value "#FFFFFF"
pbir set "Test.Report/Details.Page/chrome_menu_bg.Visual.outline.show" --value false
pbir visuals position "Test.Report/Details.Page/chrome_menu_bg.Visual" --z 20

# Menü-Überschrift — Text (Shape ohne Fuellung; Textboxen koennen per CLI keinen Text bekommen)
pbir set "Test.Report/Details.Page/chrome_menu_title.Visual.fill.show" --value false
pbir set "Test.Report/Details.Page/chrome_menu_title.Visual.outline.show" --value false
pbir set "Test.Report/Details.Page/chrome_menu_title.Visual.text.show" --value true
pbir set "Test.Report/Details.Page/chrome_menu_title.Visual.text.default.text" --value SEITEN
pbir set "Test.Report/Details.Page/chrome_menu_title.Visual.text.default.fontSize" --value 12.5
pbir set "Test.Report/Details.Page/chrome_menu_title.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Details.Page/chrome_menu_title.Visual.text.default.horizontalAlignment" --value left
pbir set "Test.Report/Details.Page/chrome_menu_title.Visual.text.default.verticalAlignment" --value middle
pbir set "Test.Report/Details.Page/chrome_menu_title.Visual.text.default.leftMargin" --value 0
pbir set "Test.Report/Details.Page/chrome_menu_title.Visual.text.default.rightMargin" --value 0
pbir set "Test.Report/Details.Page/chrome_menu_title.Visual.text.default.topMargin" --value 0
pbir set "Test.Report/Details.Page/chrome_menu_title.Visual.text.default.bottomMargin" --value 0
pbir set "Test.Report/Details.Page/chrome_menu_title.Visual.text.default.bold" --value true
pbir visuals position "Test.Report/Details.Page/chrome_menu_title.Visual" --z 22

# Schliessen-Button des Menues — Ziel ist das Lesezeichen 'Menü schließen' (siehe navigation.md)
pbir set "Test.Report/Details.Page/chrome_menu_close.Visual.fill.show" --value false
pbir set "Test.Report/Details.Page/chrome_menu_close.Visual.outline.show" --value false
pbir set "Test.Report/Details.Page/chrome_menu_close.Visual.text.show" --value true
pbir set "Test.Report/Details.Page/chrome_menu_close.Visual.text.default.text" --value "✕"
pbir set "Test.Report/Details.Page/chrome_menu_close.Visual.text.default.fontSize" --value 16
pbir set "Test.Report/Details.Page/chrome_menu_close.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Details.Page/chrome_menu_close.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Details.Page/chrome_menu_close.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Details.Page/chrome_menu_close.Visual" --z 24

# Achtung: pbir schreibt --target 1:1 in navigationSection.
# Springt der Button in Desktop nicht, den INTERNEN Seitennamen
# (page.json -> name, z. B. c98a70696fe77757) als --target setzen.

# Nav-Button 'Übersicht' -> Seite 'Übersicht'
pbir set "Test.Report/Details.Page/chrome_nav_1.Visual.fill.show" --value false
pbir set "Test.Report/Details.Page/chrome_nav_1.Visual.text.default.fontColor" --value "#0F1E2E"
pbir set "Test.Report/Details.Page/chrome_nav_1.Visual.outline.show" --value false
pbir set "Test.Report/Details.Page/chrome_nav_1.Visual.text.show" --value true
pbir set "Test.Report/Details.Page/chrome_nav_1.Visual.text.default.text" --value "Übersicht"
pbir set "Test.Report/Details.Page/chrome_nav_1.Visual.text.default.fontSize" --value 14
pbir set "Test.Report/Details.Page/chrome_nav_1.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Details.Page/chrome_nav_1.Visual.text.default.verticalAlignment" --value middle
pbir visuals action "Test.Report/Details.Page/chrome_nav_1.Visual" --type PageNavigation --target "Übersicht"
pbir visuals position "Test.Report/Details.Page/chrome_nav_1.Visual" --z 24

# Nav-Button 'Filter' -> Seite 'Filter'
pbir set "Test.Report/Details.Page/chrome_nav_2.Visual.fill.show" --value false
pbir set "Test.Report/Details.Page/chrome_nav_2.Visual.text.default.fontColor" --value "#0F1E2E"
pbir set "Test.Report/Details.Page/chrome_nav_2.Visual.outline.show" --value false
pbir set "Test.Report/Details.Page/chrome_nav_2.Visual.text.show" --value true
pbir set "Test.Report/Details.Page/chrome_nav_2.Visual.text.default.text" --value Filter
pbir set "Test.Report/Details.Page/chrome_nav_2.Visual.text.default.fontSize" --value 14
pbir set "Test.Report/Details.Page/chrome_nav_2.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Details.Page/chrome_nav_2.Visual.text.default.verticalAlignment" --value middle
pbir visuals action "Test.Report/Details.Page/chrome_nav_2.Visual" --type PageNavigation --target Filter
pbir visuals position "Test.Report/Details.Page/chrome_nav_2.Visual" --z 24

# Filter-Panel — Flaeche
pbir set "Test.Report/Details.Page/chrome_filter_bg.Visual.shape.tileShape" --value rectangleRounded
pbir set "Test.Report/Details.Page/chrome_filter_bg.Visual.shape.rectangleRoundedCurve" --value 12
pbir set "Test.Report/Details.Page/chrome_filter_bg.Visual.fill.show" --value true
pbir set "Test.Report/Details.Page/chrome_filter_bg.Visual.fill.fillColor" --value "#ECEBE5"
pbir set "Test.Report/Details.Page/chrome_filter_bg.Visual.outline.show" --value false
pbir visuals position "Test.Report/Details.Page/chrome_filter_bg.Visual" --z 20

# Schliessen-Button des Panels — Ziel ist das Lesezeichen 'Filter schliessen' (siehe navigation.md)
pbir set "Test.Report/Details.Page/chrome_filter_close.Visual.fill.show" --value false
pbir set "Test.Report/Details.Page/chrome_filter_close.Visual.outline.show" --value false
pbir set "Test.Report/Details.Page/chrome_filter_close.Visual.text.show" --value true
pbir set "Test.Report/Details.Page/chrome_filter_close.Visual.text.default.text" --value "✕"
pbir set "Test.Report/Details.Page/chrome_filter_close.Visual.text.default.fontSize" --value 16
pbir set "Test.Report/Details.Page/chrome_filter_close.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Details.Page/chrome_filter_close.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Details.Page/chrome_filter_close.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Details.Page/chrome_filter_close.Visual" --z 24

# Filter-Overlay: Grundzustand ausgeblendet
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

# Fußleiste — Flaeche
pbir set "Test.Report/Details.Page/chrome_footer_bg.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Details.Page/chrome_footer_bg.Visual.fill.show" --value true
pbir set "Test.Report/Details.Page/chrome_footer_bg.Visual.fill.fillColor" --value "#F4F4F1"
pbir set "Test.Report/Details.Page/chrome_footer_bg.Visual.outline.show" --value false
pbir visuals position "Test.Report/Details.Page/chrome_footer_bg.Visual" --z 0

# Fußleiste Oberkante (Linie #E3E1D8)
pbir set "Test.Report/Details.Page/chrome_footer_rule.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Details.Page/chrome_footer_rule.Visual.fill.show" --value true
pbir set "Test.Report/Details.Page/chrome_footer_rule.Visual.fill.fillColor" --value "#E3E1D8"
pbir set "Test.Report/Details.Page/chrome_footer_rule.Visual.outline.show" --value false
pbir visuals position "Test.Report/Details.Page/chrome_footer_rule.Visual" --z 1

# Fußleisten-Text — Text (Shape ohne Fuellung; Textboxen koennen per CLI keinen Text bekommen)
pbir set "Test.Report/Details.Page/chrome_footer_text.Visual.fill.show" --value false
pbir set "Test.Report/Details.Page/chrome_footer_text.Visual.outline.show" --value false
pbir set "Test.Report/Details.Page/chrome_footer_text.Visual.text.show" --value true
pbir set "Test.Report/Details.Page/chrome_footer_text.Visual.text.default.text" --value "Stand: <datum> · Quelle: DWH · Kontakt: Controlling"
pbir set "Test.Report/Details.Page/chrome_footer_text.Visual.text.default.fontSize" --value 11.5
pbir set "Test.Report/Details.Page/chrome_footer_text.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Details.Page/chrome_footer_text.Visual.text.default.horizontalAlignment" --value left
pbir set "Test.Report/Details.Page/chrome_footer_text.Visual.text.default.verticalAlignment" --value middle
pbir set "Test.Report/Details.Page/chrome_footer_text.Visual.text.default.leftMargin" --value 0
pbir set "Test.Report/Details.Page/chrome_footer_text.Visual.text.default.rightMargin" --value 0
pbir set "Test.Report/Details.Page/chrome_footer_text.Visual.text.default.topMargin" --value 0
pbir set "Test.Report/Details.Page/chrome_footer_text.Visual.text.default.bottomMargin" --value 0
pbir visuals position "Test.Report/Details.Page/chrome_footer_text.Visual" --z 4

# Text-Kachel „Kommentar zur Auswahl" — Text als shape (eine Textbox bliebe per CLI leer)
pbir set "Test.Report/Details.Page/mk_psnyt5e.Visual.fill.show" --value false
pbir set "Test.Report/Details.Page/mk_psnyt5e.Visual.outline.show" --value false
pbir set "Test.Report/Details.Page/mk_psnyt5e.Visual.text.show" --value true
pbir set "Test.Report/Details.Page/mk_psnyt5e.Visual.text.default.text" --value "Kommentar zur Auswahl"
pbir set "Test.Report/Details.Page/mk_psnyt5e.Visual.text.default.fontSize" --value 16
pbir set "Test.Report/Details.Page/mk_psnyt5e.Visual.text.default.fontColor" --value "#0F1E2E"
pbir set "Test.Report/Details.Page/mk_psnyt5e.Visual.text.default.horizontalAlignment" --value left
pbir set "Test.Report/Details.Page/mk_psnyt5e.Visual.text.default.verticalAlignment" --value top
pbir visuals position "Test.Report/Details.Page/mk_psnyt5e.Visual" --z 10

# Kachel-Container aus design: tileStyle 'border', Ecken 12 px, Hintergrund #FFFFFF — dasselbe steht als Theme-Fragment in theme-fragment.json (Theme schlaegt Overrides)
pbir set "Test.Report/Details.Page/mk_psnyt5e.Visual.background.show" --value true
pbir set "Test.Report/Details.Page/mk_psnyt5e.Visual.background.color" --value "#FFFFFF"
pbir set "Test.Report/Details.Page/mk_psnyt5e.Visual.background.transparency" --value 0
pbir set "Test.Report/Details.Page/mk_psnyt5e.Visual.border.show" --value true
pbir set "Test.Report/Details.Page/mk_psnyt5e.Visual.border.color" --value "#E1DFD6"
pbir set "Test.Report/Details.Page/mk_psnyt5e.Visual.border.width" --value 1
pbir set "Test.Report/Details.Page/mk_psnyt5e.Visual.dropShadow.show" --value false
pbir set "Test.Report/Details.Page/mk_psnyt5e.Visual.border.radius" --value 12

# Slicer im Kitchen-Kasten: Rahmen #D9D6CC, Kopf an, Container-Titel aus
pbir set "Test.Report/Details.Page/mk_slicer_Year_p3.Visual.title.show" --value false
pbir set "Test.Report/Details.Page/mk_slicer_Year_p3.Visual.background.show" --value true
pbir set "Test.Report/Details.Page/mk_slicer_Year_p3.Visual.background.color" --value "#FFFFFF"
pbir set "Test.Report/Details.Page/mk_slicer_Year_p3.Visual.background.transparency" --value 0
pbir set "Test.Report/Details.Page/mk_slicer_Year_p3.Visual.border.show" --value true
pbir set "Test.Report/Details.Page/mk_slicer_Year_p3.Visual.border.color" --value "#D9D6CC"
pbir set "Test.Report/Details.Page/mk_slicer_Year_p3.Visual.border.width" --value 1
pbir set "Test.Report/Details.Page/mk_slicer_Year_p3.Visual.border.radius" --value 6
pbir set "Test.Report/Details.Page/mk_slicer_Year_p3.Visual.dropShadow.show" --value false
pbir set "Test.Report/Details.Page/mk_slicer_Year_p3.Visual.header.show" --value true
pbir set "Test.Report/Details.Page/mk_slicer_Year_p3.Visual.header.textSize" --value 12
pbir set "Test.Report/Details.Page/mk_slicer_Year_p3.Visual.header.fontColor" --value "#374151"
pbir set "Test.Report/Details.Page/mk_slicer_Year_p3.Visual.header.bold" --value false
pbir set "Test.Report/Details.Page/mk_slicer_Year_p3.Visual.items.textSize" --value 12
pbir set "Test.Report/Details.Page/mk_slicer_Year_p3.Visual.items.fontColor" --value "#374151"
pbir set "Test.Report/Details.Page/mk_slicer_Region_p3.Visual.title.show" --value false
pbir set "Test.Report/Details.Page/mk_slicer_Region_p3.Visual.background.show" --value true
pbir set "Test.Report/Details.Page/mk_slicer_Region_p3.Visual.background.color" --value "#FFFFFF"
pbir set "Test.Report/Details.Page/mk_slicer_Region_p3.Visual.background.transparency" --value 0
pbir set "Test.Report/Details.Page/mk_slicer_Region_p3.Visual.border.show" --value true
pbir set "Test.Report/Details.Page/mk_slicer_Region_p3.Visual.border.color" --value "#D9D6CC"
pbir set "Test.Report/Details.Page/mk_slicer_Region_p3.Visual.border.width" --value 1
pbir set "Test.Report/Details.Page/mk_slicer_Region_p3.Visual.border.radius" --value 6
pbir set "Test.Report/Details.Page/mk_slicer_Region_p3.Visual.dropShadow.show" --value false
pbir set "Test.Report/Details.Page/mk_slicer_Region_p3.Visual.header.show" --value true
pbir set "Test.Report/Details.Page/mk_slicer_Region_p3.Visual.header.textSize" --value 12
pbir set "Test.Report/Details.Page/mk_slicer_Region_p3.Visual.header.fontColor" --value "#374151"
pbir set "Test.Report/Details.Page/mk_slicer_Region_p3.Visual.header.bold" --value false
pbir set "Test.Report/Details.Page/mk_slicer_Region_p3.Visual.items.textSize" --value 12
pbir set "Test.Report/Details.Page/mk_slicer_Region_p3.Visual.items.fontColor" --value "#374151"
pbir set "Test.Report/Details.Page/mk_slicer_Category_p3.Visual.title.show" --value false
pbir set "Test.Report/Details.Page/mk_slicer_Category_p3.Visual.background.show" --value true
pbir set "Test.Report/Details.Page/mk_slicer_Category_p3.Visual.background.color" --value "#FFFFFF"
pbir set "Test.Report/Details.Page/mk_slicer_Category_p3.Visual.background.transparency" --value 0
pbir set "Test.Report/Details.Page/mk_slicer_Category_p3.Visual.border.show" --value true
pbir set "Test.Report/Details.Page/mk_slicer_Category_p3.Visual.border.color" --value "#D9D6CC"
pbir set "Test.Report/Details.Page/mk_slicer_Category_p3.Visual.border.width" --value 1
pbir set "Test.Report/Details.Page/mk_slicer_Category_p3.Visual.border.radius" --value 6
pbir set "Test.Report/Details.Page/mk_slicer_Category_p3.Visual.dropShadow.show" --value false
pbir set "Test.Report/Details.Page/mk_slicer_Category_p3.Visual.header.show" --value true
pbir set "Test.Report/Details.Page/mk_slicer_Category_p3.Visual.header.textSize" --value 12
pbir set "Test.Report/Details.Page/mk_slicer_Category_p3.Visual.header.fontColor" --value "#374151"
pbir set "Test.Report/Details.Page/mk_slicer_Category_p3.Visual.header.bold" --value false
pbir set "Test.Report/Details.Page/mk_slicer_Category_p3.Visual.items.textSize" --value 12
pbir set "Test.Report/Details.Page/mk_slicer_Category_p3.Visual.items.fontColor" --value "#374151"

# Slicer „Year" als Dropdown (zones.filter.slicers[0].type = dropdown)
pbir set "Test.Report/Details.Page/mk_slicer_Year_p3.Visual.data.mode" --value Dropdown

# Slicer „Region" als Dropdown (zones.filter.slicers[1].type = dropdown)
pbir set "Test.Report/Details.Page/mk_slicer_Region_p3.Visual.data.mode" --value Dropdown

# Slicer „Category" als Dropdown (zones.filter.slicers[2].type = dropdown)
pbir set "Test.Report/Details.Page/mk_slicer_Category_p3.Visual.data.mode" --value Dropdown

# Inhalt ueber die Chrome-Flaechen legen (--from-json vergibt immer z=0)
pbir visuals position "Test.Report/Details.Page/mk_psnyt5e.Visual" --z 10

# Slicer (Overlay-Panel)
pbir visuals position "Test.Report/Details.Page/mk_slicer_Year_p3.Visual" --z 24
pbir visuals position "Test.Report/Details.Page/mk_slicer_Region_p3.Visual" --z 24
pbir visuals position "Test.Report/Details.Page/mk_slicer_Category_p3.Visual" --z 24

