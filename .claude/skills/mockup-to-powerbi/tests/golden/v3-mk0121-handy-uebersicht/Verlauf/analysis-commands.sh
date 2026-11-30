#!/usr/bin/env bash
# Alles, was `pbir batch` nicht kann: Button-Aktionen, Sortierung, Top-N,
# Anzeigeeinheiten, Untertitel, Slicer-Vorauswahl, Annotationen.
# Bewusst OHNE set -e: einzelne Visualtypen kennen manche Eigenschaft nicht,
# das darf den Rest nicht abbrechen.

# Filter-Overlay: Grundzustand ausgeblendet
pbir visuals hide "Test.Report/Verlauf.Page/chrome_filter_bg.Visual"
pbir visuals hide "Test.Report/Verlauf.Page/chrome_filter_title.Visual"
pbir visuals hide "Test.Report/Verlauf.Page/chrome_filter_close.Visual"

# Nav-Button 'Übersicht' -> Seite 'Übersicht'
pbir visuals action "Test.Report/Verlauf.Page/chrome_nav_1.Visual" --type PageNavigation --target "Übersicht"

# Nav-Button 'Produkte' -> Seite 'Produkte'
pbir visuals action "Test.Report/Verlauf.Page/chrome_nav_3.Visual" --type PageNavigation --target Produkte

