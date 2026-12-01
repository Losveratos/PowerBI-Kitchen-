#!/usr/bin/env bash
# Alles, was `pbir batch` nicht kann: Button-Aktionen, Sortierung, Top-N,
# Anzeigeeinheiten, Untertitel, Slicer-Vorauswahl, Annotationen.
# Bewusst OHNE set -e: einzelne Visualtypen kennen manche Eigenschaft nicht,
# das darf den Rest nicht abbrechen.

# Nav-Button 'Übersicht' -> Seite 'Übersicht'
pbir visuals action "Test.Report/Details.Page/chrome_nav_1.Visual" --type PageNavigation --target "Übersicht"

# Nav-Button 'Filter' -> Seite 'Filter'
pbir visuals action "Test.Report/Details.Page/chrome_nav_2.Visual" --type PageNavigation --target Filter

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

# Notiz/Workshop-Status als Annotation im Bericht ablegen
pbir add annotation "Test.Report/Details.Page/mk_psnyt5e.Visual" --text "Text zur gewählten Zeile: Ursache, Maßnahme, wer kümmert sich." --author mockup-to-powerbi --category Documentation
