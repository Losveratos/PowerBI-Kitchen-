#!/usr/bin/env bash
# Alles, was `pbir batch` nicht kann: Button-Aktionen, Sortierung, Top-N,
# Anzeigeeinheiten, Untertitel, Slicer-Vorauswahl, Annotationen.
# Bewusst OHNE set -e: einzelne Visualtypen kennen manche Eigenschaft nicht,
# das darf den Rest nicht abbrechen.

# Filter-Overlay: Grundzustand ausgeblendet
pbir visuals hide "Test.Report/Produkte.Page/chrome_filter_bg.Visual"
pbir visuals hide "Test.Report/Produkte.Page/chrome_filter_title.Visual"
pbir visuals hide "Test.Report/Produkte.Page/chrome_filter_close.Visual"

# Nav-Button 'Übersicht' -> Seite 'Übersicht'
pbir visuals action "Test.Report/Produkte.Page/chrome_nav_1.Visual" --type PageNavigation --target "Übersicht"

# Nav-Button 'Verlauf' -> Seite 'Verlauf'
pbir visuals action "Test.Report/Produkte.Page/chrome_nav_2.Visual" --type PageNavigation --target Verlauf

