#!/usr/bin/env bash
# Seitenhintergrund, Chrome-Texte, -Farben, Kachel-Container, Aktionen und z-Order.
# Fallback zu chrome-batch.json (ein Lauf statt vieler Aufrufe).
# Zuletzt ausfuehren: erst chrome-visuals.json, dann pbir-visuals.json einspielen.
set -euo pipefail

# Seitenhintergrund aus design.pageBackground
pbir pages background "Test.Report/Detail.Page" --color "#F4F4F1" --transparency 0

# Kopfband — Flaeche
pbir set "Test.Report/Detail.Page/chrome_header_bg.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Detail.Page/chrome_header_bg.Visual.fill.show" --value true
pbir set "Test.Report/Detail.Page/chrome_header_bg.Visual.fill.fillColor" --value "#FFFFFF"
pbir set "Test.Report/Detail.Page/chrome_header_bg.Visual.outline.show" --value false
pbir visuals position "Test.Report/Detail.Page/chrome_header_bg.Visual" --z 0

# Kopfband-Unterkante (Linie #E3E1D8)
pbir set "Test.Report/Detail.Page/chrome_header_rule.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Detail.Page/chrome_header_rule.Visual.fill.show" --value true
pbir set "Test.Report/Detail.Page/chrome_header_rule.Visual.fill.fillColor" --value "#E3E1D8"
pbir set "Test.Report/Detail.Page/chrome_header_rule.Visual.outline.show" --value false
pbir visuals position "Test.Report/Detail.Page/chrome_header_rule.Visual" --z 1

# Logo-Platzhalter (Kitchen: gestrichelter Kasten 88 x 30 px; Power BI kennt keinen gestrichelten Umriss) — durch ein Bild ersetzen:
#   pbir rm "Test.Report/Detail.Page/chrome_logo.Visual" -f
#   pbir add visual image "Test.Report/Detail.Page" -n chrome_logo -x 24 -y 19 -w 132 -h 45 --image "<Pfad zum Logo>"
pbir set "Test.Report/Detail.Page/chrome_logo.Visual.fill.show" --value false
pbir set "Test.Report/Detail.Page/chrome_logo.Visual.outline.show" --value true
pbir set "Test.Report/Detail.Page/chrome_logo.Visual.outline.lineColor" --value "#0F1E2E"
pbir set "Test.Report/Detail.Page/chrome_logo.Visual.outline.transparency" --value 60
pbir set "Test.Report/Detail.Page/chrome_logo.Visual.outline.weight" --value 1
pbir set "Test.Report/Detail.Page/chrome_logo.Visual.shape.tileShape" --value rectangleRounded
pbir set "Test.Report/Detail.Page/chrome_logo.Visual.shape.rectangleRoundedCurve" --value 6
pbir set "Test.Report/Detail.Page/chrome_logo.Visual.text.show" --value true
pbir set "Test.Report/Detail.Page/chrome_logo.Visual.text.default.text" --value LOGO
pbir set "Test.Report/Detail.Page/chrome_logo.Visual.text.default.fontSize" --value 11.5
pbir set "Test.Report/Detail.Page/chrome_logo.Visual.text.default.fontColor" --value "#6F7882"
pbir set "Test.Report/Detail.Page/chrome_logo.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Detail.Page/chrome_logo.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Detail.Page/chrome_logo.Visual" --z 4

# Achtung: pbir schreibt --target 1:1 in navigationSection.
# Springt der Button in Desktop nicht, den INTERNEN Seitennamen
# (page.json -> name, z. B. c98a70696fe77757) als --target setzen.

# Nav-Button 'Overview' -> Seite 'Overview'
pbir set "Test.Report/Detail.Page/chrome_nav_1.Visual.fill.show" --value false
pbir set "Test.Report/Detail.Page/chrome_nav_1.Visual.outline.show" --value true
pbir set "Test.Report/Detail.Page/chrome_nav_1.Visual.outline.lineColor" --value "#0F1E2E"
pbir set "Test.Report/Detail.Page/chrome_nav_1.Visual.outline.transparency" --value 70
pbir set "Test.Report/Detail.Page/chrome_nav_1.Visual.outline.weight" --value 1
pbir set "Test.Report/Detail.Page/chrome_nav_1.Visual.text.default.fontColor" --value "#0F1E2E"
pbir set "Test.Report/Detail.Page/chrome_nav_1.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Detail.Page/chrome_nav_1.Visual.shape.default.rectangleRoundedCurve" --value 6
pbir set "Test.Report/Detail.Page/chrome_nav_1.Visual.text.show" --value true
pbir set "Test.Report/Detail.Page/chrome_nav_1.Visual.text.default.text" --value Overview
pbir set "Test.Report/Detail.Page/chrome_nav_1.Visual.text.default.fontSize" --value 13
pbir set "Test.Report/Detail.Page/chrome_nav_1.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Detail.Page/chrome_nav_1.Visual.text.default.verticalAlignment" --value middle
pbir visuals action "Test.Report/Detail.Page/chrome_nav_1.Visual" --type PageNavigation --target Overview
pbir visuals position "Test.Report/Detail.Page/chrome_nav_1.Visual" --z 5

# Nav-Button 'Detail' — aktive Seite, ohne Aktion
pbir set "Test.Report/Detail.Page/chrome_nav_2.Visual.fill.show" --value true
pbir set "Test.Report/Detail.Page/chrome_nav_2.Visual.fill.fillColor" --value "#C25A2D"
pbir set "Test.Report/Detail.Page/chrome_nav_2.Visual.outline.show" --value true
pbir set "Test.Report/Detail.Page/chrome_nav_2.Visual.outline.lineColor" --value "#C25A2D"
pbir set "Test.Report/Detail.Page/chrome_nav_2.Visual.outline.weight" --value 1
pbir set "Test.Report/Detail.Page/chrome_nav_2.Visual.text.default.fontColor" --value "#FFFFFF"
pbir set "Test.Report/Detail.Page/chrome_nav_2.Visual.shape.default.tileShape" --value rectangleRounded
pbir set "Test.Report/Detail.Page/chrome_nav_2.Visual.shape.default.rectangleRoundedCurve" --value 6
pbir set "Test.Report/Detail.Page/chrome_nav_2.Visual.text.show" --value true
pbir set "Test.Report/Detail.Page/chrome_nav_2.Visual.text.default.text" --value Detail
pbir set "Test.Report/Detail.Page/chrome_nav_2.Visual.text.default.fontSize" --value 13
pbir set "Test.Report/Detail.Page/chrome_nav_2.Visual.text.default.horizontalAlignment" --value center
pbir set "Test.Report/Detail.Page/chrome_nav_2.Visual.text.default.verticalAlignment" --value middle
pbir visuals position "Test.Report/Detail.Page/chrome_nav_2.Visual" --z 5

# Kopfband-Titel — Text (Shape ohne Fuellung; Textboxen koennen per CLI keinen Text bekommen)
pbir set "Test.Report/Detail.Page/chrome_header_title.Visual.fill.show" --value false
pbir set "Test.Report/Detail.Page/chrome_header_title.Visual.outline.show" --value false
pbir set "Test.Report/Detail.Page/chrome_header_title.Visual.text.show" --value true
pbir set "Test.Report/Detail.Page/chrome_header_title.Visual.text.default.text" --value "Management Report"
pbir set "Test.Report/Detail.Page/chrome_header_title.Visual.text.default.fontSize" --value 19
pbir set "Test.Report/Detail.Page/chrome_header_title.Visual.text.default.fontColor" --value "#0F1E2E"
pbir set "Test.Report/Detail.Page/chrome_header_title.Visual.text.default.horizontalAlignment" --value left
pbir set "Test.Report/Detail.Page/chrome_header_title.Visual.text.default.verticalAlignment" --value middle
pbir set "Test.Report/Detail.Page/chrome_header_title.Visual.text.default.leftMargin" --value 0
pbir set "Test.Report/Detail.Page/chrome_header_title.Visual.text.default.rightMargin" --value 0
pbir set "Test.Report/Detail.Page/chrome_header_title.Visual.text.default.topMargin" --value 0
pbir set "Test.Report/Detail.Page/chrome_header_title.Visual.text.default.bottomMargin" --value 0
pbir set "Test.Report/Detail.Page/chrome_header_title.Visual.text.default.bold" --value true
pbir visuals position "Test.Report/Detail.Page/chrome_header_title.Visual" --z 4

# Kopfband-Untertitel — Text (Shape ohne Fuellung; Textboxen koennen per CLI keinen Text bekommen)
pbir set "Test.Report/Detail.Page/chrome_header_subtitle.Visual.fill.show" --value false
pbir set "Test.Report/Detail.Page/chrome_header_subtitle.Visual.outline.show" --value false
pbir set "Test.Report/Detail.Page/chrome_header_subtitle.Visual.text.show" --value true
pbir set "Test.Report/Detail.Page/chrome_header_subtitle.Visual.text.default.text" --value "in k€ · YTD 2026"
pbir set "Test.Report/Detail.Page/chrome_header_subtitle.Visual.text.default.fontSize" --value 12.5
pbir set "Test.Report/Detail.Page/chrome_header_subtitle.Visual.text.default.fontColor" --value "#57626D"
pbir set "Test.Report/Detail.Page/chrome_header_subtitle.Visual.text.default.horizontalAlignment" --value left
pbir set "Test.Report/Detail.Page/chrome_header_subtitle.Visual.text.default.verticalAlignment" --value middle
pbir set "Test.Report/Detail.Page/chrome_header_subtitle.Visual.text.default.leftMargin" --value 0
pbir set "Test.Report/Detail.Page/chrome_header_subtitle.Visual.text.default.rightMargin" --value 0
pbir set "Test.Report/Detail.Page/chrome_header_subtitle.Visual.text.default.topMargin" --value 0
pbir set "Test.Report/Detail.Page/chrome_header_subtitle.Visual.text.default.bottomMargin" --value 0
pbir visuals position "Test.Report/Detail.Page/chrome_header_subtitle.Visual" --z 4

# Filter-Panel — Flaeche
pbir set "Test.Report/Detail.Page/chrome_filter_bg.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Detail.Page/chrome_filter_bg.Visual.fill.show" --value true
pbir set "Test.Report/Detail.Page/chrome_filter_bg.Visual.fill.fillColor" --value "#ECEBE5"
pbir set "Test.Report/Detail.Page/chrome_filter_bg.Visual.outline.show" --value false
pbir visuals position "Test.Report/Detail.Page/chrome_filter_bg.Visual" --z 0

# Filter-Panel Kante (Linie #E3E1D8)
pbir set "Test.Report/Detail.Page/chrome_filter_rule.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Detail.Page/chrome_filter_rule.Visual.fill.show" --value true
pbir set "Test.Report/Detail.Page/chrome_filter_rule.Visual.fill.fillColor" --value "#E3E1D8"
pbir set "Test.Report/Detail.Page/chrome_filter_rule.Visual.outline.show" --value false
pbir visuals position "Test.Report/Detail.Page/chrome_filter_rule.Visual" --z 1

# Filter-Überschrift — Text (Shape ohne Fuellung; Textboxen koennen per CLI keinen Text bekommen)
pbir set "Test.Report/Detail.Page/chrome_filter_title.Visual.fill.show" --value false
pbir set "Test.Report/Detail.Page/chrome_filter_title.Visual.outline.show" --value false
pbir set "Test.Report/Detail.Page/chrome_filter_title.Visual.text.show" --value true
pbir set "Test.Report/Detail.Page/chrome_filter_title.Visual.text.default.text" --value FILTERS
pbir set "Test.Report/Detail.Page/chrome_filter_title.Visual.text.default.fontSize" --value 12.5
pbir set "Test.Report/Detail.Page/chrome_filter_title.Visual.text.default.fontColor" --value "#555C66"
pbir set "Test.Report/Detail.Page/chrome_filter_title.Visual.text.default.horizontalAlignment" --value left
pbir set "Test.Report/Detail.Page/chrome_filter_title.Visual.text.default.verticalAlignment" --value middle
pbir set "Test.Report/Detail.Page/chrome_filter_title.Visual.text.default.leftMargin" --value 0
pbir set "Test.Report/Detail.Page/chrome_filter_title.Visual.text.default.rightMargin" --value 0
pbir set "Test.Report/Detail.Page/chrome_filter_title.Visual.text.default.topMargin" --value 0
pbir set "Test.Report/Detail.Page/chrome_filter_title.Visual.text.default.bottomMargin" --value 0
pbir set "Test.Report/Detail.Page/chrome_filter_title.Visual.text.default.bold" --value true
pbir visuals position "Test.Report/Detail.Page/chrome_filter_title.Visual" --z 4

# Fußleiste — Flaeche
pbir set "Test.Report/Detail.Page/chrome_footer_bg.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Detail.Page/chrome_footer_bg.Visual.fill.show" --value true
pbir set "Test.Report/Detail.Page/chrome_footer_bg.Visual.fill.fillColor" --value "#F4F4F1"
pbir set "Test.Report/Detail.Page/chrome_footer_bg.Visual.outline.show" --value false
pbir visuals position "Test.Report/Detail.Page/chrome_footer_bg.Visual" --z 0

# Fußleiste Oberkante (Linie #E3E1D8)
pbir set "Test.Report/Detail.Page/chrome_footer_rule.Visual.shape.tileShape" --value rectangle
pbir set "Test.Report/Detail.Page/chrome_footer_rule.Visual.fill.show" --value true
pbir set "Test.Report/Detail.Page/chrome_footer_rule.Visual.fill.fillColor" --value "#E3E1D8"
pbir set "Test.Report/Detail.Page/chrome_footer_rule.Visual.outline.show" --value false
pbir visuals position "Test.Report/Detail.Page/chrome_footer_rule.Visual" --z 1

# Fußleisten-Text — Text (Shape ohne Fuellung; Textboxen koennen per CLI keinen Text bekommen)
pbir set "Test.Report/Detail.Page/chrome_footer_text.Visual.fill.show" --value false
pbir set "Test.Report/Detail.Page/chrome_footer_text.Visual.outline.show" --value false
pbir set "Test.Report/Detail.Page/chrome_footer_text.Visual.text.show" --value true
pbir set "Test.Report/Detail.Page/chrome_footer_text.Visual.text.default.text" --value "As of: YYYY-MM-DD · Source: DWH · Contact: Controlling"
pbir set "Test.Report/Detail.Page/chrome_footer_text.Visual.text.default.fontSize" --value 11.5
pbir set "Test.Report/Detail.Page/chrome_footer_text.Visual.text.default.fontColor" --value "#555C66"
pbir set "Test.Report/Detail.Page/chrome_footer_text.Visual.text.default.horizontalAlignment" --value left
pbir set "Test.Report/Detail.Page/chrome_footer_text.Visual.text.default.verticalAlignment" --value middle
pbir set "Test.Report/Detail.Page/chrome_footer_text.Visual.text.default.leftMargin" --value 0
pbir set "Test.Report/Detail.Page/chrome_footer_text.Visual.text.default.rightMargin" --value 0
pbir set "Test.Report/Detail.Page/chrome_footer_text.Visual.text.default.topMargin" --value 0
pbir set "Test.Report/Detail.Page/chrome_footer_text.Visual.text.default.bottomMargin" --value 0
pbir visuals position "Test.Report/Detail.Page/chrome_footer_text.Visual" --z 4

# Text-Kachel „Comment on the selection" — Text als shape (eine Textbox bliebe per CLI leer)
pbir set "Test.Report/Detail.Page/mk_3lns1gl.Visual.fill.show" --value false
pbir set "Test.Report/Detail.Page/mk_3lns1gl.Visual.outline.show" --value false
pbir set "Test.Report/Detail.Page/mk_3lns1gl.Visual.text.show" --value true
pbir set "Test.Report/Detail.Page/mk_3lns1gl.Visual.text.default.text" --value "Comment on the selection"
pbir set "Test.Report/Detail.Page/mk_3lns1gl.Visual.text.default.fontSize" --value 16
pbir set "Test.Report/Detail.Page/mk_3lns1gl.Visual.text.default.fontColor" --value "#0F1E2E"
pbir set "Test.Report/Detail.Page/mk_3lns1gl.Visual.text.default.horizontalAlignment" --value left
pbir set "Test.Report/Detail.Page/mk_3lns1gl.Visual.text.default.verticalAlignment" --value top
pbir visuals position "Test.Report/Detail.Page/mk_3lns1gl.Visual" --z 10

# Kachel-Container aus design: tileStyle 'border', Ecken 12 px, Hintergrund #FFFFFF — dasselbe steht als Theme-Fragment in theme-fragment.json (Theme schlaegt Overrides)
pbir set "Test.Report/Detail.Page/mk_3lns1gl.Visual.background.show" --value true
pbir set "Test.Report/Detail.Page/mk_3lns1gl.Visual.background.color" --value "#FFFFFF"
pbir set "Test.Report/Detail.Page/mk_3lns1gl.Visual.background.transparency" --value 0
pbir set "Test.Report/Detail.Page/mk_3lns1gl.Visual.border.show" --value true
pbir set "Test.Report/Detail.Page/mk_3lns1gl.Visual.border.color" --value "#E1DFD6"
pbir set "Test.Report/Detail.Page/mk_3lns1gl.Visual.border.width" --value 1
pbir set "Test.Report/Detail.Page/mk_3lns1gl.Visual.dropShadow.show" --value false
pbir set "Test.Report/Detail.Page/mk_3lns1gl.Visual.border.radius" --value 12

# Inhalt ueber die Chrome-Flaechen legen (--from-json vergibt immer z=0)
pbir visuals position "Test.Report/Detail.Page/mk_3lns1gl.Visual" --z 10

