#!/usr/bin/env bash
# Alles, was `pbir batch` nicht kann: Button-Aktionen, Sortierung, Top-N,
# Anzeigeeinheiten, Untertitel, Slicer-Vorauswahl, Annotationen.
# Bewusst OHNE set -e: einzelne Visualtypen kennen manche Eigenschaft nicht,
# das darf den Rest nicht abbrechen.

# Nav-Button 'Overview' -> Seite 'Overview'
pbir visuals action "Test.Report/Detail.Page/chrome_nav_1.Visual" --type PageNavigation --target Overview

# Notiz/Workshop-Status als Annotation im Bericht ablegen
pbir add annotation "Test.Report/Detail.Page/mk_3lns1gl.Visual" --text "Text for the selected row: cause, action, owner." --author mockup-to-powerbi --category Documentation
