#!/usr/bin/env bash
# Seitenhintergrund, Chrome-Texte, -Farben, Kachel-Container, Aktionen und z-Order.
# Fallback zu chrome-batch.json (ein Lauf statt vieler Aufrufe).
# Zuletzt ausfuehren: erst chrome-visuals.json, dann pbir-visuals.json einspielen.
set -euo pipefail

# Seitenhintergrund aus design.pageBackground
pbir pages background "Test.Report/Übersicht.Page" --color "#F4F4F1" --transparency 0

# Kopfband — Flaeche
pbir set "Test.Report/Übersicht.Page/chrome_header_bg.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Übersicht.Page/chrome_header_bg.Visual.fill.show" --value true
pbir set "Test.Report/Übersicht.Page/chrome_header_bg.Visual.fill.fillColor" --value "#FFFFFF"
pbir set "Test.Report/Übersicht.Page/chrome_header_bg.Visual.outline.show" --value false
pbir visuals position "Test.Report/Übersicht.Page/chrome_header_bg.Visual" --z 0

# Kopfband-Unterkante (Linie #E3E1D8)
pbir set "Test.Report/Übersicht.Page/chrome_header_rule.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Übersicht.Page/chrome_header_rule.Visual.fill.show" --value true
pbir set "Test.Report/Übersicht.Page/chrome_header_rule.Visual.fill.fillColor" --value "#E3E1D8"
pbir set "Test.Report/Übersicht.Page/chrome_header_rule.Visual.outline.show" --value false
pbir visuals position "Test.Report/Übersicht.Page/chrome_header_rule.Visual" --z 1

# Burger-Button — oeffnet das Filter-Overlay ueber ein Lesezeichen
pbir set "Test.Report/Übersicht.Page/chrome_burger.Visual.fill.show" --value false
pbir set "Test.Report/Übersicht.Page/chrome_burger.Visual.outline.show" --value true
pbir set "Test.Report/Übersicht.Page/chrome_burger.Visual.outline.lineColor" --value "#0F1E2E"
pbir set "Test.Report/Übersicht.Page/chrome_burger.Visual.outline.transparency" --value 70
pbir set "Test.Report/Übersicht.Page/chrome_burger.Visual.outline.weight" --value 1
pbir set "Test.Report/Übersicht.Page/chrome_burger.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Übersicht.Page/chrome_burger.Visual.shape.default.rectangleRoundedCurve" --value 11
pbir set "Test.Report/Übersicht.Page/chrome_burger.Visual.text.show" --value true
pbir set "Test.Report/Übersicht.Page/chrome_burger.Visual.text.default.text" --value "☰"
pbir set "Test.Report/Übersicht.Page/chrome_burger.Visual.text.default.fontSize" --value 32.5
pbir set "Test.Report/Übersicht.Page/chrome_burger.Visual.text.default.fontColor" --value "#0F1E2E"
pbir set "Test.Report/Übersicht.Page/chrome_burger.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Übersicht.Page/chrome_burger.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Übersicht.Page/chrome_burger.Visual" --z 5

# Kopfband-Titel — Text (Shape ohne Fuellung; Textboxen koennen per CLI keinen Text bekommen)
pbir set "Test.Report/Übersicht.Page/chrome_header_title.Visual.fill.show" --value false
pbir set "Test.Report/Übersicht.Page/chrome_header_title.Visual.outline.show" --value false
pbir set "Test.Report/Übersicht.Page/chrome_header_title.Visual.text.show" --value true
pbir set "Test.Report/Übersicht.Page/chrome_header_title.Visual.text.default.text" --value "Management Report"
pbir set "Test.Report/Übersicht.Page/chrome_header_title.Visual.text.default.fontSize" --value 34.5
pbir set "Test.Report/Übersicht.Page/chrome_header_title.Visual.text.default.fontColor" --value "#0F1E2E"
pbir set "Test.Report/Übersicht.Page/chrome_header_title.Visual.text.default.horizontalAlignment" --value left
pbir set "Test.Report/Übersicht.Page/chrome_header_title.Visual.text.default.verticalAlignment" --value middle
pbir set "Test.Report/Übersicht.Page/chrome_header_title.Visual.text.default.leftMargin" --value 0
pbir set "Test.Report/Übersicht.Page/chrome_header_title.Visual.text.default.rightMargin" --value 0
pbir set "Test.Report/Übersicht.Page/chrome_header_title.Visual.text.default.topMargin" --value 0
pbir set "Test.Report/Übersicht.Page/chrome_header_title.Visual.text.default.bottomMargin" --value 0
pbir set "Test.Report/Übersicht.Page/chrome_header_title.Visual.text.default.bold" --value true
pbir visuals position "Test.Report/Übersicht.Page/chrome_header_title.Visual" --z 4

# Kopfband-Untertitel — Text (Shape ohne Fuellung; Textboxen koennen per CLI keinen Text bekommen)
pbir set "Test.Report/Übersicht.Page/chrome_header_subtitle.Visual.fill.show" --value false
pbir set "Test.Report/Übersicht.Page/chrome_header_subtitle.Visual.outline.show" --value false
pbir set "Test.Report/Übersicht.Page/chrome_header_subtitle.Visual.text.show" --value true
pbir set "Test.Report/Übersicht.Page/chrome_header_subtitle.Visual.text.default.text" --value "in T€ · YTD 2026"
pbir set "Test.Report/Übersicht.Page/chrome_header_subtitle.Visual.text.default.fontSize" --value 22.5
pbir set "Test.Report/Übersicht.Page/chrome_header_subtitle.Visual.text.default.fontColor" --value "#57626D"
pbir set "Test.Report/Übersicht.Page/chrome_header_subtitle.Visual.text.default.horizontalAlignment" --value left
pbir set "Test.Report/Übersicht.Page/chrome_header_subtitle.Visual.text.default.verticalAlignment" --value middle
pbir set "Test.Report/Übersicht.Page/chrome_header_subtitle.Visual.text.default.leftMargin" --value 0
pbir set "Test.Report/Übersicht.Page/chrome_header_subtitle.Visual.text.default.rightMargin" --value 0
pbir set "Test.Report/Übersicht.Page/chrome_header_subtitle.Visual.text.default.topMargin" --value 0
pbir set "Test.Report/Übersicht.Page/chrome_header_subtitle.Visual.text.default.bottomMargin" --value 0
pbir visuals position "Test.Report/Übersicht.Page/chrome_header_subtitle.Visual" --z 4

# Gespeicherter Filter 'Nord 2026' (DimRegion.Region = Nord; DimDate.Year = 2026) -> Lesezeichen, Aktion in navigation.md
pbir set "Test.Report/Übersicht.Page/chrome_chip_1.Visual.fill.show" --value false
pbir set "Test.Report/Übersicht.Page/chrome_chip_1.Visual.outline.show" --value true
pbir set "Test.Report/Übersicht.Page/chrome_chip_1.Visual.outline.lineColor" --value "#0F1E2E"
pbir set "Test.Report/Übersicht.Page/chrome_chip_1.Visual.outline.transparency" --value 65
pbir set "Test.Report/Übersicht.Page/chrome_chip_1.Visual.outline.weight" --value 1
pbir set "Test.Report/Übersicht.Page/chrome_chip_1.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Übersicht.Page/chrome_chip_1.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Übersicht.Page/chrome_chip_1.Visual.shape.default.rectangleRoundedCurve" --value 27
pbir set "Test.Report/Übersicht.Page/chrome_chip_1.Visual.text.show" --value true
pbir set "Test.Report/Übersicht.Page/chrome_chip_1.Visual.text.default.text" --value "Nord 2026"
pbir set "Test.Report/Übersicht.Page/chrome_chip_1.Visual.text.default.fontSize" --value 21.5
pbir set "Test.Report/Übersicht.Page/chrome_chip_1.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Übersicht.Page/chrome_chip_1.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Übersicht.Page/chrome_chip_1.Visual" --z 5

# Gespeicherter Filter 'Getränke' (DimProduct.Category = Getränke) -> Lesezeichen, Aktion in navigation.md
pbir set "Test.Report/Übersicht.Page/chrome_chip_2.Visual.fill.show" --value false
pbir set "Test.Report/Übersicht.Page/chrome_chip_2.Visual.outline.show" --value true
pbir set "Test.Report/Übersicht.Page/chrome_chip_2.Visual.outline.lineColor" --value "#0F1E2E"
pbir set "Test.Report/Übersicht.Page/chrome_chip_2.Visual.outline.transparency" --value 65
pbir set "Test.Report/Übersicht.Page/chrome_chip_2.Visual.outline.weight" --value 1
pbir set "Test.Report/Übersicht.Page/chrome_chip_2.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Übersicht.Page/chrome_chip_2.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Übersicht.Page/chrome_chip_2.Visual.shape.default.rectangleRoundedCurve" --value 27
pbir set "Test.Report/Übersicht.Page/chrome_chip_2.Visual.text.show" --value true
pbir set "Test.Report/Übersicht.Page/chrome_chip_2.Visual.text.default.text" --value "Getränke"
pbir set "Test.Report/Übersicht.Page/chrome_chip_2.Visual.text.default.fontSize" --value 21.5
pbir set "Test.Report/Übersicht.Page/chrome_chip_2.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Übersicht.Page/chrome_chip_2.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Übersicht.Page/chrome_chip_2.Visual" --z 5

# Filter-Panel — Flaeche
pbir set "Test.Report/Übersicht.Page/chrome_filter_bg.Visual.shape.tileShape" --value rectangleRounded
pbir set "Test.Report/Übersicht.Page/chrome_filter_bg.Visual.shape.rectangleRoundedCurve" --value 22
pbir set "Test.Report/Übersicht.Page/chrome_filter_bg.Visual.fill.show" --value true
pbir set "Test.Report/Übersicht.Page/chrome_filter_bg.Visual.fill.fillColor" --value "#ECEBE5"
pbir set "Test.Report/Übersicht.Page/chrome_filter_bg.Visual.outline.show" --value false
pbir visuals position "Test.Report/Übersicht.Page/chrome_filter_bg.Visual" --z 20

# Filter-Überschrift — Text (Shape ohne Fuellung; Textboxen koennen per CLI keinen Text bekommen)
pbir set "Test.Report/Übersicht.Page/chrome_filter_title.Visual.fill.show" --value false
pbir set "Test.Report/Übersicht.Page/chrome_filter_title.Visual.outline.show" --value false
pbir set "Test.Report/Übersicht.Page/chrome_filter_title.Visual.text.show" --value true
pbir set "Test.Report/Übersicht.Page/chrome_filter_title.Visual.text.default.text" --value FILTER
pbir set "Test.Report/Übersicht.Page/chrome_filter_title.Visual.text.default.fontSize" --value 22.5
pbir set "Test.Report/Übersicht.Page/chrome_filter_title.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Übersicht.Page/chrome_filter_title.Visual.text.default.horizontalAlignment" --value left
pbir set "Test.Report/Übersicht.Page/chrome_filter_title.Visual.text.default.verticalAlignment" --value middle
pbir set "Test.Report/Übersicht.Page/chrome_filter_title.Visual.text.default.leftMargin" --value 0
pbir set "Test.Report/Übersicht.Page/chrome_filter_title.Visual.text.default.rightMargin" --value 0
pbir set "Test.Report/Übersicht.Page/chrome_filter_title.Visual.text.default.topMargin" --value 0
pbir set "Test.Report/Übersicht.Page/chrome_filter_title.Visual.text.default.bottomMargin" --value 0
pbir set "Test.Report/Übersicht.Page/chrome_filter_title.Visual.text.default.bold" --value true
pbir visuals position "Test.Report/Übersicht.Page/chrome_filter_title.Visual" --z 22

# Schliessen-Button des Panels — Ziel ist das Lesezeichen 'Filter schliessen' (siehe navigation.md)
pbir set "Test.Report/Übersicht.Page/chrome_filter_close.Visual.fill.show" --value false
pbir set "Test.Report/Übersicht.Page/chrome_filter_close.Visual.outline.show" --value false
pbir set "Test.Report/Übersicht.Page/chrome_filter_close.Visual.text.show" --value true
pbir set "Test.Report/Übersicht.Page/chrome_filter_close.Visual.text.default.text" --value "✕"
pbir set "Test.Report/Übersicht.Page/chrome_filter_close.Visual.text.default.fontSize" --value 28.5
pbir set "Test.Report/Übersicht.Page/chrome_filter_close.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Übersicht.Page/chrome_filter_close.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Übersicht.Page/chrome_filter_close.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Übersicht.Page/chrome_filter_close.Visual" --z 24

# Filter-Overlay: Grundzustand ausgeblendet
pbir visuals hide "Test.Report/Übersicht.Page/chrome_filter_bg.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/chrome_filter_title.Visual"
pbir visuals hide "Test.Report/Übersicht.Page/chrome_filter_close.Visual"

# Tab-Leiste — Flaeche
pbir set "Test.Report/Übersicht.Page/chrome_footer_bg.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Übersicht.Page/chrome_footer_bg.Visual.fill.show" --value true
pbir set "Test.Report/Übersicht.Page/chrome_footer_bg.Visual.fill.fillColor" --value "#FFFFFF"
pbir set "Test.Report/Übersicht.Page/chrome_footer_bg.Visual.outline.show" --value false
pbir visuals position "Test.Report/Übersicht.Page/chrome_footer_bg.Visual" --z 0

# Tab-Leiste Oberkante (Linie #E3E1D8)
pbir set "Test.Report/Übersicht.Page/chrome_footer_rule.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Übersicht.Page/chrome_footer_rule.Visual.fill.show" --value true
pbir set "Test.Report/Übersicht.Page/chrome_footer_rule.Visual.fill.fillColor" --value "#E3E1D8"
pbir set "Test.Report/Übersicht.Page/chrome_footer_rule.Visual.outline.show" --value false
pbir visuals position "Test.Report/Übersicht.Page/chrome_footer_rule.Visual" --z 1

# Achtung: pbir schreibt --target 1:1 in navigationSection.
# Springt der Button in Desktop nicht, den INTERNEN Seitennamen
# (page.json -> name, z. B. c98a70696fe77757) als --target setzen.

# Nav-Button 'Übersicht' — aktive Seite, ohne Aktion
pbir set "Test.Report/Übersicht.Page/chrome_nav_1.Visual.fill.show" --value false
pbir set "Test.Report/Übersicht.Page/chrome_nav_1.Visual.outline.show" --value false
pbir set "Test.Report/Übersicht.Page/chrome_nav_1.Visual.text.show" --value true
pbir set "Test.Report/Übersicht.Page/chrome_nav_1.Visual.text.default.text" --value "Übersicht"
pbir set "Test.Report/Übersicht.Page/chrome_nav_1.Visual.text.default.fontSize" --value 21.5
pbir set "Test.Report/Übersicht.Page/chrome_nav_1.Visual.text.default.fontColor" --value "#C25A2D"
pbir set "Test.Report/Übersicht.Page/chrome_nav_1.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Übersicht.Page/chrome_nav_1.Visual.text.default.verticalAlignment" --value middle
pbir set "Test.Report/Übersicht.Page/chrome_nav_1.Visual.text.default.bold" --value true
pbir visuals position "Test.Report/Übersicht.Page/chrome_nav_1.Visual" --z 5

# Tab-Markierung — Flaeche
pbir set "Test.Report/Übersicht.Page/chrome_tab_mark.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Übersicht.Page/chrome_tab_mark.Visual.fill.show" --value true
pbir set "Test.Report/Übersicht.Page/chrome_tab_mark.Visual.fill.fillColor" --value "#C25A2D"
pbir set "Test.Report/Übersicht.Page/chrome_tab_mark.Visual.outline.show" --value false
pbir visuals position "Test.Report/Übersicht.Page/chrome_tab_mark.Visual" --z 4

# Nav-Button 'Verlauf' -> Seite 'Verlauf'
pbir set "Test.Report/Übersicht.Page/chrome_nav_2.Visual.fill.show" --value false
pbir set "Test.Report/Übersicht.Page/chrome_nav_2.Visual.outline.show" --value false
pbir set "Test.Report/Übersicht.Page/chrome_nav_2.Visual.text.show" --value true
pbir set "Test.Report/Übersicht.Page/chrome_nav_2.Visual.text.default.text" --value Verlauf
pbir set "Test.Report/Übersicht.Page/chrome_nav_2.Visual.text.default.fontSize" --value 21.5
pbir set "Test.Report/Übersicht.Page/chrome_nav_2.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Übersicht.Page/chrome_nav_2.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Übersicht.Page/chrome_nav_2.Visual.text.default.verticalAlignment" --value middle
pbir visuals action "Test.Report/Übersicht.Page/chrome_nav_2.Visual" --type PageNavigation --target Verlauf
pbir visuals position "Test.Report/Übersicht.Page/chrome_nav_2.Visual" --z 5

# Nav-Button 'Produkte' -> Seite 'Produkte'
pbir set "Test.Report/Übersicht.Page/chrome_nav_3.Visual.fill.show" --value false
pbir set "Test.Report/Übersicht.Page/chrome_nav_3.Visual.outline.show" --value false
pbir set "Test.Report/Übersicht.Page/chrome_nav_3.Visual.text.show" --value true
pbir set "Test.Report/Übersicht.Page/chrome_nav_3.Visual.text.default.text" --value Produkte
pbir set "Test.Report/Übersicht.Page/chrome_nav_3.Visual.text.default.fontSize" --value 21.5
pbir set "Test.Report/Übersicht.Page/chrome_nav_3.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Übersicht.Page/chrome_nav_3.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Übersicht.Page/chrome_nav_3.Visual.text.default.verticalAlignment" --value middle
pbir visuals action "Test.Report/Übersicht.Page/chrome_nav_3.Visual" --type PageNavigation --target Produkte
pbir visuals position "Test.Report/Übersicht.Page/chrome_nav_3.Visual" --z 5

