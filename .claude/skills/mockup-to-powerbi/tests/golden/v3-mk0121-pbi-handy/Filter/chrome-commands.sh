#!/usr/bin/env bash
# Seitenhintergrund, Chrome-Texte, -Farben, Kachel-Container, Aktionen und z-Order.
# Fallback zu chrome-batch.json (ein Lauf statt vieler Aufrufe).
# Zuletzt ausfuehren: erst chrome-visuals.json, dann pbir-visuals.json einspielen.
set -euo pipefail

# Seitenhintergrund aus design.pageBackground
pbir pages background "Test.Report/Filter.Page" --color "#F4F4F1" --transparency 0

# Kopfband — Flaeche
pbir set "Test.Report/Filter.Page/chrome_header_bg.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Filter.Page/chrome_header_bg.Visual.fill.show" --value true
pbir set "Test.Report/Filter.Page/chrome_header_bg.Visual.fill.fillColor" --value "#FFFFFF"
pbir set "Test.Report/Filter.Page/chrome_header_bg.Visual.outline.show" --value false
pbir visuals position "Test.Report/Filter.Page/chrome_header_bg.Visual" --z 0

# Kopfband-Unterkante (Linie #E3E1D8)
pbir set "Test.Report/Filter.Page/chrome_header_rule.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Filter.Page/chrome_header_rule.Visual.fill.show" --value true
pbir set "Test.Report/Filter.Page/chrome_header_rule.Visual.fill.fillColor" --value "#E3E1D8"
pbir set "Test.Report/Filter.Page/chrome_header_rule.Visual.outline.show" --value false
pbir visuals position "Test.Report/Filter.Page/chrome_header_rule.Visual" --z 1

# Burger-Button — oeffnet das Filter-Overlay ueber ein Lesezeichen
pbir set "Test.Report/Filter.Page/chrome_burger.Visual.fill.show" --value false
pbir set "Test.Report/Filter.Page/chrome_burger.Visual.outline.show" --value true
pbir set "Test.Report/Filter.Page/chrome_burger.Visual.outline.lineColor" --value "#0F1E2E"
pbir set "Test.Report/Filter.Page/chrome_burger.Visual.outline.transparency" --value 70
pbir set "Test.Report/Filter.Page/chrome_burger.Visual.outline.weight" --value 1
pbir set "Test.Report/Filter.Page/chrome_burger.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Filter.Page/chrome_burger.Visual.shape.default.rectangleRoundedCurve" --value 11
pbir set "Test.Report/Filter.Page/chrome_burger.Visual.text.show" --value true
pbir set "Test.Report/Filter.Page/chrome_burger.Visual.text.default.text" --value "☰"
pbir set "Test.Report/Filter.Page/chrome_burger.Visual.text.default.fontSize" --value 32.5
pbir set "Test.Report/Filter.Page/chrome_burger.Visual.text.default.fontColor" --value "#0F1E2E"
pbir set "Test.Report/Filter.Page/chrome_burger.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Filter.Page/chrome_burger.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Filter.Page/chrome_burger.Visual" --z 5

# Kopfband-Titel — Text (Shape ohne Fuellung; Textboxen koennen per CLI keinen Text bekommen)
pbir set "Test.Report/Filter.Page/chrome_header_title.Visual.fill.show" --value false
pbir set "Test.Report/Filter.Page/chrome_header_title.Visual.outline.show" --value false
pbir set "Test.Report/Filter.Page/chrome_header_title.Visual.text.show" --value true
pbir set "Test.Report/Filter.Page/chrome_header_title.Visual.text.default.text" --value "Lager und Bestände"
pbir set "Test.Report/Filter.Page/chrome_header_title.Visual.text.default.fontSize" --value 34.5
pbir set "Test.Report/Filter.Page/chrome_header_title.Visual.text.default.fontColor" --value "#0F1E2E"
pbir set "Test.Report/Filter.Page/chrome_header_title.Visual.text.default.horizontalAlignment" --value left
pbir set "Test.Report/Filter.Page/chrome_header_title.Visual.text.default.verticalAlignment" --value middle
pbir set "Test.Report/Filter.Page/chrome_header_title.Visual.text.default.leftMargin" --value 0
pbir set "Test.Report/Filter.Page/chrome_header_title.Visual.text.default.rightMargin" --value 0
pbir set "Test.Report/Filter.Page/chrome_header_title.Visual.text.default.topMargin" --value 0
pbir set "Test.Report/Filter.Page/chrome_header_title.Visual.text.default.bottomMargin" --value 0
pbir set "Test.Report/Filter.Page/chrome_header_title.Visual.text.default.bold" --value true
pbir visuals position "Test.Report/Filter.Page/chrome_header_title.Visual" --z 4

# Kopfband-Untertitel — Text (Shape ohne Fuellung; Textboxen koennen per CLI keinen Text bekommen)
pbir set "Test.Report/Filter.Page/chrome_header_subtitle.Visual.fill.show" --value false
pbir set "Test.Report/Filter.Page/chrome_header_subtitle.Visual.outline.show" --value false
pbir set "Test.Report/Filter.Page/chrome_header_subtitle.Visual.text.show" --value true
pbir set "Test.Report/Filter.Page/chrome_header_subtitle.Visual.text.default.text" --value "in T€ · YTD 2026"
pbir set "Test.Report/Filter.Page/chrome_header_subtitle.Visual.text.default.fontSize" --value 22.5
pbir set "Test.Report/Filter.Page/chrome_header_subtitle.Visual.text.default.fontColor" --value "#57626D"
pbir set "Test.Report/Filter.Page/chrome_header_subtitle.Visual.text.default.horizontalAlignment" --value left
pbir set "Test.Report/Filter.Page/chrome_header_subtitle.Visual.text.default.verticalAlignment" --value middle
pbir set "Test.Report/Filter.Page/chrome_header_subtitle.Visual.text.default.leftMargin" --value 0
pbir set "Test.Report/Filter.Page/chrome_header_subtitle.Visual.text.default.rightMargin" --value 0
pbir set "Test.Report/Filter.Page/chrome_header_subtitle.Visual.text.default.topMargin" --value 0
pbir set "Test.Report/Filter.Page/chrome_header_subtitle.Visual.text.default.bottomMargin" --value 0
pbir visuals position "Test.Report/Filter.Page/chrome_header_subtitle.Visual" --z 4

# Filter-Panel — Flaeche
pbir set "Test.Report/Filter.Page/chrome_filter_bg.Visual.shape.tileShape" --value rectangleRounded
pbir set "Test.Report/Filter.Page/chrome_filter_bg.Visual.shape.rectangleRoundedCurve" --value 22
pbir set "Test.Report/Filter.Page/chrome_filter_bg.Visual.fill.show" --value true
pbir set "Test.Report/Filter.Page/chrome_filter_bg.Visual.fill.fillColor" --value "#ECEBE5"
pbir set "Test.Report/Filter.Page/chrome_filter_bg.Visual.outline.show" --value false
pbir visuals position "Test.Report/Filter.Page/chrome_filter_bg.Visual" --z 20

# Schliessen-Button des Panels — Ziel ist das Lesezeichen 'Filter schliessen' (siehe navigation.md)
pbir set "Test.Report/Filter.Page/chrome_filter_close.Visual.fill.show" --value false
pbir set "Test.Report/Filter.Page/chrome_filter_close.Visual.outline.show" --value false
pbir set "Test.Report/Filter.Page/chrome_filter_close.Visual.text.show" --value true
pbir set "Test.Report/Filter.Page/chrome_filter_close.Visual.text.default.text" --value "✕"
pbir set "Test.Report/Filter.Page/chrome_filter_close.Visual.text.default.fontSize" --value 28.5
pbir set "Test.Report/Filter.Page/chrome_filter_close.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Filter.Page/chrome_filter_close.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Filter.Page/chrome_filter_close.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Filter.Page/chrome_filter_close.Visual" --z 24

# Filter-Overlay: Grundzustand ausgeblendet
pbir visuals hide "Test.Report/Filter.Page/chrome_filter_bg.Visual"
pbir visuals hide "Test.Report/Filter.Page/chrome_filter_close.Visual"
pbir visuals hide "Test.Report/Filter.Page/mk_slicer_Year_p2.Visual"
pbir visuals hide "Test.Report/Filter.Page/mk_slicer_Warehouse_p2.Visual"
pbir visuals hide "Test.Report/Filter.Page/mk_slicer_ArticleGroup_p2.Visual"

# Tab-Leiste — Flaeche
pbir set "Test.Report/Filter.Page/chrome_footer_bg.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Filter.Page/chrome_footer_bg.Visual.fill.show" --value true
pbir set "Test.Report/Filter.Page/chrome_footer_bg.Visual.fill.fillColor" --value "#FFFFFF"
pbir set "Test.Report/Filter.Page/chrome_footer_bg.Visual.outline.show" --value false
pbir visuals position "Test.Report/Filter.Page/chrome_footer_bg.Visual" --z 0

# Tab-Leiste Oberkante (Linie #E3E1D8)
pbir set "Test.Report/Filter.Page/chrome_footer_rule.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Filter.Page/chrome_footer_rule.Visual.fill.show" --value true
pbir set "Test.Report/Filter.Page/chrome_footer_rule.Visual.fill.fillColor" --value "#E3E1D8"
pbir set "Test.Report/Filter.Page/chrome_footer_rule.Visual.outline.show" --value false
pbir visuals position "Test.Report/Filter.Page/chrome_footer_rule.Visual" --z 1

# Achtung: pbir schreibt --target 1:1 in navigationSection.
# Springt der Button in Desktop nicht, den INTERNEN Seitennamen
# (page.json -> name, z. B. c98a70696fe77757) als --target setzen.

# Nav-Button 'Übersicht' -> Seite 'Übersicht'
pbir set "Test.Report/Filter.Page/chrome_nav_1.Visual.fill.show" --value false
pbir set "Test.Report/Filter.Page/chrome_nav_1.Visual.outline.show" --value false
pbir set "Test.Report/Filter.Page/chrome_nav_1.Visual.text.show" --value true
pbir set "Test.Report/Filter.Page/chrome_nav_1.Visual.text.default.text" --value "Übersicht"
pbir set "Test.Report/Filter.Page/chrome_nav_1.Visual.text.default.fontSize" --value 21.5
pbir set "Test.Report/Filter.Page/chrome_nav_1.Visual.text.default.fontColor" --value "#6B7280"
pbir set "Test.Report/Filter.Page/chrome_nav_1.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Filter.Page/chrome_nav_1.Visual.text.default.verticalAlignment" --value middle
pbir visuals action "Test.Report/Filter.Page/chrome_nav_1.Visual" --type PageNavigation --target "Übersicht"
pbir visuals position "Test.Report/Filter.Page/chrome_nav_1.Visual" --z 5

# Nav-Button 'Filter' — aktive Seite, ohne Aktion
pbir set "Test.Report/Filter.Page/chrome_nav_2.Visual.fill.show" --value false
pbir set "Test.Report/Filter.Page/chrome_nav_2.Visual.outline.show" --value false
pbir set "Test.Report/Filter.Page/chrome_nav_2.Visual.text.show" --value true
pbir set "Test.Report/Filter.Page/chrome_nav_2.Visual.text.default.text" --value Filter
pbir set "Test.Report/Filter.Page/chrome_nav_2.Visual.text.default.fontSize" --value 21.5
pbir set "Test.Report/Filter.Page/chrome_nav_2.Visual.text.default.fontColor" --value "#C25A2D"
pbir set "Test.Report/Filter.Page/chrome_nav_2.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Filter.Page/chrome_nav_2.Visual.text.default.verticalAlignment" --value middle
pbir set "Test.Report/Filter.Page/chrome_nav_2.Visual.text.default.bold" --value true
pbir visuals position "Test.Report/Filter.Page/chrome_nav_2.Visual" --z 5

# Tab-Markierung — Flaeche
pbir set "Test.Report/Filter.Page/chrome_tab_mark.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Filter.Page/chrome_tab_mark.Visual.fill.show" --value true
pbir set "Test.Report/Filter.Page/chrome_tab_mark.Visual.fill.fillColor" --value "#C25A2D"
pbir set "Test.Report/Filter.Page/chrome_tab_mark.Visual.outline.show" --value false
pbir visuals position "Test.Report/Filter.Page/chrome_tab_mark.Visual" --z 4

# Kachel-Container aus design: tileStyle 'border', Ecken 22 px, Hintergrund #FFFFFF — dasselbe steht als Theme-Fragment in theme-fragment.json (Theme schlaegt Overrides)
pbir set "Test.Report/Filter.Page/mk_tr9lrxv.Visual.background.show" --value true
pbir set "Test.Report/Filter.Page/mk_tr9lrxv.Visual.background.color" --value "#FFFFFF"
pbir set "Test.Report/Filter.Page/mk_tr9lrxv.Visual.background.transparency" --value 0
pbir set "Test.Report/Filter.Page/mk_tr9lrxv.Visual.border.show" --value true
pbir set "Test.Report/Filter.Page/mk_tr9lrxv.Visual.border.color" --value "#E1DFD6"
pbir set "Test.Report/Filter.Page/mk_tr9lrxv.Visual.border.width" --value 1
pbir set "Test.Report/Filter.Page/mk_tr9lrxv.Visual.dropShadow.show" --value false
pbir set "Test.Report/Filter.Page/mk_tr9lrxv.Visual.border.radius" --value 22
pbir set "Test.Report/Filter.Page/mk_pr6rcoy.Visual.background.show" --value true
pbir set "Test.Report/Filter.Page/mk_pr6rcoy.Visual.background.color" --value "#FFFFFF"
pbir set "Test.Report/Filter.Page/mk_pr6rcoy.Visual.background.transparency" --value 0
pbir set "Test.Report/Filter.Page/mk_pr6rcoy.Visual.border.show" --value true
pbir set "Test.Report/Filter.Page/mk_pr6rcoy.Visual.border.color" --value "#E1DFD6"
pbir set "Test.Report/Filter.Page/mk_pr6rcoy.Visual.border.width" --value 1
pbir set "Test.Report/Filter.Page/mk_pr6rcoy.Visual.dropShadow.show" --value false
pbir set "Test.Report/Filter.Page/mk_pr6rcoy.Visual.border.radius" --value 22
pbir set "Test.Report/Filter.Page/mk_9gjv1eh.Visual.background.show" --value true
pbir set "Test.Report/Filter.Page/mk_9gjv1eh.Visual.background.color" --value "#FFFFFF"
pbir set "Test.Report/Filter.Page/mk_9gjv1eh.Visual.background.transparency" --value 0
pbir set "Test.Report/Filter.Page/mk_9gjv1eh.Visual.border.show" --value true
pbir set "Test.Report/Filter.Page/mk_9gjv1eh.Visual.border.color" --value "#E1DFD6"
pbir set "Test.Report/Filter.Page/mk_9gjv1eh.Visual.border.width" --value 1
pbir set "Test.Report/Filter.Page/mk_9gjv1eh.Visual.dropShadow.show" --value false
pbir set "Test.Report/Filter.Page/mk_9gjv1eh.Visual.border.radius" --value 22
pbir set "Test.Report/Filter.Page/mk_rkju28s.Visual.background.show" --value true
pbir set "Test.Report/Filter.Page/mk_rkju28s.Visual.background.color" --value "#FFFFFF"
pbir set "Test.Report/Filter.Page/mk_rkju28s.Visual.background.transparency" --value 0
pbir set "Test.Report/Filter.Page/mk_rkju28s.Visual.border.show" --value true
pbir set "Test.Report/Filter.Page/mk_rkju28s.Visual.border.color" --value "#E1DFD6"
pbir set "Test.Report/Filter.Page/mk_rkju28s.Visual.border.width" --value 1
pbir set "Test.Report/Filter.Page/mk_rkju28s.Visual.dropShadow.show" --value false
pbir set "Test.Report/Filter.Page/mk_rkju28s.Visual.border.radius" --value 22

# Typografie aus design.typography: Titel 24.5 pt, Untertitel 19 pt (Kacheln mit eigener Skalierung weichen ab)
pbir set "Test.Report/Filter.Page/mk_tr9lrxv.Visual.title.fontSize" --value 24.5
pbir set "Test.Report/Filter.Page/mk_tr9lrxv.Visual.subTitle.fontSize" --value 19.5
pbir set "Test.Report/Filter.Page/mk_pr6rcoy.Visual.title.fontSize" --value 24.5
pbir set "Test.Report/Filter.Page/mk_pr6rcoy.Visual.subTitle.fontSize" --value 19.5
pbir set "Test.Report/Filter.Page/mk_9gjv1eh.Visual.title.fontSize" --value 24.5
pbir set "Test.Report/Filter.Page/mk_9gjv1eh.Visual.subTitle.fontSize" --value 19.5
pbir set "Test.Report/Filter.Page/mk_rkju28s.Visual.title.fontSize" --value 24.5
pbir set "Test.Report/Filter.Page/mk_rkju28s.Visual.subTitle.fontSize" --value 19.5

# Slicer im Kitchen-Kasten: Rahmen #D9D6CC, Kopf an, Container-Titel aus
pbir set "Test.Report/Filter.Page/mk_slicer_Year_p2.Visual.title.show" --value false
pbir set "Test.Report/Filter.Page/mk_slicer_Year_p2.Visual.background.show" --value true
pbir set "Test.Report/Filter.Page/mk_slicer_Year_p2.Visual.background.color" --value "#FFFFFF"
pbir set "Test.Report/Filter.Page/mk_slicer_Year_p2.Visual.background.transparency" --value 0
pbir set "Test.Report/Filter.Page/mk_slicer_Year_p2.Visual.border.show" --value true
pbir set "Test.Report/Filter.Page/mk_slicer_Year_p2.Visual.border.color" --value "#D9D6CC"
pbir set "Test.Report/Filter.Page/mk_slicer_Year_p2.Visual.border.width" --value 1
pbir set "Test.Report/Filter.Page/mk_slicer_Year_p2.Visual.border.radius" --value 11
pbir set "Test.Report/Filter.Page/mk_slicer_Year_p2.Visual.dropShadow.show" --value false
pbir set "Test.Report/Filter.Page/mk_slicer_Year_p2.Visual.header.show" --value true
pbir set "Test.Report/Filter.Page/mk_slicer_Year_p2.Visual.header.textSize" --value 21.5
pbir set "Test.Report/Filter.Page/mk_slicer_Year_p2.Visual.header.fontColor" --value "#374151"
pbir set "Test.Report/Filter.Page/mk_slicer_Year_p2.Visual.header.bold" --value false
pbir set "Test.Report/Filter.Page/mk_slicer_Year_p2.Visual.items.textSize" --value 21.5
pbir set "Test.Report/Filter.Page/mk_slicer_Year_p2.Visual.items.fontColor" --value "#374151"
pbir set "Test.Report/Filter.Page/mk_slicer_Warehouse_p2.Visual.title.show" --value false
pbir set "Test.Report/Filter.Page/mk_slicer_Warehouse_p2.Visual.background.show" --value true
pbir set "Test.Report/Filter.Page/mk_slicer_Warehouse_p2.Visual.background.color" --value "#FFFFFF"
pbir set "Test.Report/Filter.Page/mk_slicer_Warehouse_p2.Visual.background.transparency" --value 0
pbir set "Test.Report/Filter.Page/mk_slicer_Warehouse_p2.Visual.border.show" --value true
pbir set "Test.Report/Filter.Page/mk_slicer_Warehouse_p2.Visual.border.color" --value "#D9D6CC"
pbir set "Test.Report/Filter.Page/mk_slicer_Warehouse_p2.Visual.border.width" --value 1
pbir set "Test.Report/Filter.Page/mk_slicer_Warehouse_p2.Visual.border.radius" --value 11
pbir set "Test.Report/Filter.Page/mk_slicer_Warehouse_p2.Visual.dropShadow.show" --value false
pbir set "Test.Report/Filter.Page/mk_slicer_Warehouse_p2.Visual.header.show" --value true
pbir set "Test.Report/Filter.Page/mk_slicer_Warehouse_p2.Visual.header.textSize" --value 21.5
pbir set "Test.Report/Filter.Page/mk_slicer_Warehouse_p2.Visual.header.fontColor" --value "#374151"
pbir set "Test.Report/Filter.Page/mk_slicer_Warehouse_p2.Visual.header.bold" --value false
pbir set "Test.Report/Filter.Page/mk_slicer_Warehouse_p2.Visual.items.textSize" --value 21.5
pbir set "Test.Report/Filter.Page/mk_slicer_Warehouse_p2.Visual.items.fontColor" --value "#374151"
pbir set "Test.Report/Filter.Page/mk_slicer_ArticleGroup_p2.Visual.title.show" --value false
pbir set "Test.Report/Filter.Page/mk_slicer_ArticleGroup_p2.Visual.background.show" --value true
pbir set "Test.Report/Filter.Page/mk_slicer_ArticleGroup_p2.Visual.background.color" --value "#FFFFFF"
pbir set "Test.Report/Filter.Page/mk_slicer_ArticleGroup_p2.Visual.background.transparency" --value 0
pbir set "Test.Report/Filter.Page/mk_slicer_ArticleGroup_p2.Visual.border.show" --value true
pbir set "Test.Report/Filter.Page/mk_slicer_ArticleGroup_p2.Visual.border.color" --value "#D9D6CC"
pbir set "Test.Report/Filter.Page/mk_slicer_ArticleGroup_p2.Visual.border.width" --value 1
pbir set "Test.Report/Filter.Page/mk_slicer_ArticleGroup_p2.Visual.border.radius" --value 11
pbir set "Test.Report/Filter.Page/mk_slicer_ArticleGroup_p2.Visual.dropShadow.show" --value false
pbir set "Test.Report/Filter.Page/mk_slicer_ArticleGroup_p2.Visual.header.show" --value true
pbir set "Test.Report/Filter.Page/mk_slicer_ArticleGroup_p2.Visual.header.textSize" --value 21.5
pbir set "Test.Report/Filter.Page/mk_slicer_ArticleGroup_p2.Visual.header.fontColor" --value "#374151"
pbir set "Test.Report/Filter.Page/mk_slicer_ArticleGroup_p2.Visual.header.bold" --value false
pbir set "Test.Report/Filter.Page/mk_slicer_ArticleGroup_p2.Visual.items.textSize" --value 21.5
pbir set "Test.Report/Filter.Page/mk_slicer_ArticleGroup_p2.Visual.items.fontColor" --value "#374151"

# Slicer „Year" als Dropdown (zones.filter.slicers[0].type = dropdown)
pbir set "Test.Report/Filter.Page/mk_slicer_Year_p2.Visual.data.mode" --value Dropdown

# Slicer „Warehouse" als Dropdown (zones.filter.slicers[1].type = dropdown)
pbir set "Test.Report/Filter.Page/mk_slicer_Warehouse_p2.Visual.data.mode" --value Dropdown

# Slicer „ArticleGroup" als Dropdown (zones.filter.slicers[2].type = dropdown)
pbir set "Test.Report/Filter.Page/mk_slicer_ArticleGroup_p2.Visual.data.mode" --value Dropdown

# Inhalt ueber die Chrome-Flaechen legen (--from-json vergibt immer z=0)
pbir visuals position "Test.Report/Filter.Page/mk_tr9lrxv.Visual" --z 10
pbir visuals position "Test.Report/Filter.Page/mk_pr6rcoy.Visual" --z 10
pbir visuals position "Test.Report/Filter.Page/mk_9gjv1eh.Visual" --z 10
pbir visuals position "Test.Report/Filter.Page/mk_rkju28s.Visual" --z 10

# Slicer (Overlay-Panel)
pbir visuals position "Test.Report/Filter.Page/mk_slicer_Year_p2.Visual" --z 24
pbir visuals position "Test.Report/Filter.Page/mk_slicer_Warehouse_p2.Visual" --z 24
pbir visuals position "Test.Report/Filter.Page/mk_slicer_ArticleGroup_p2.Visual" --z 24

