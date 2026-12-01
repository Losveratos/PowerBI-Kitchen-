#!/usr/bin/env bash
# Alles, was `pbir batch` nicht kann: Button-Aktionen, Sortierung, Top-N,
# Anzeigeeinheiten, Untertitel, Slicer-Vorauswahl, Annotationen.
# Bewusst OHNE set -e: einzelne Visualtypen kennen manche Eigenschaft nicht,
# das darf den Rest nicht abbrechen.

# Nav-Button 'Filter' -> Seite 'Filter'
pbir visuals action "Test.Report/Übersicht.Page/chrome_nav_2.Visual" --type PageNavigation --target Filter

# Filter-Overlay: Grundzustand ausgeblendet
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

