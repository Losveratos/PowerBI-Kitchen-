#!/usr/bin/env bash
# Alles, was `pbir batch` nicht kann: Button-Aktionen, Sortierung, Top-N,
# Anzeigeeinheiten, Untertitel, Slicer-Vorauswahl, Annotationen.
# Bewusst OHNE set -e: einzelne Visualtypen kennen manche Eigenschaft nicht,
# das darf den Rest nicht abbrechen.

# Filter-Overlay: Grundzustand ausgeblendet
pbir visuals hide "Test.Report/Filter.Page/chrome_filter_bg.Visual"
pbir visuals hide "Test.Report/Filter.Page/chrome_filter_close.Visual"
pbir visuals hide "Test.Report/Filter.Page/mk_slicer_Year_p2.Visual"
pbir visuals hide "Test.Report/Filter.Page/mk_slicer_Warehouse_p2.Visual"
pbir visuals hide "Test.Report/Filter.Page/mk_slicer_ArticleGroup_p2.Visual"

# Nav-Button 'Übersicht' -> Seite 'Übersicht'
pbir visuals action "Test.Report/Filter.Page/chrome_nav_1.Visual" --type PageNavigation --target "Übersicht"

