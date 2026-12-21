# Befehlsfolge · Lager und Bestände

3 Seite(n), Canvas 1080×1920, Spec-Hash `97101a22`. Reihenfolge einhalten. Vor dem ersten schreibenden Befehl: Power BI Desktop schließen, `pbir backup` oder Git-Commit.

> **Hinweis:** Der Modellname in der Spec („Demo · Lager und Bestände") ist kein Name für `te -m` (das Mockup wurde auf einem Demo-Modell gezeichnet). `<Modell>.SemanticModel` durch den Ordnernamen des Semantikmodells im PBIP ersetzen, z. B. `Vertrieb.SemanticModel`.

```bash
# 0 · Ausgangslage sichern
pbir backup Test.Report

# 1 · Modell zuerst (siehe model-todos.md), dann prüfen
te validate -m '<Modell>.SemanticModel' --errors-only
```

## 1 · Seite „Übersicht"

```bash
# Seite anlegen (legt automatisch eine Textbox 'Title' an — entfernen);
# Title nur entfernen, wenn die Seite gerade neu angelegt wurde (&&)
pbir add page Test.Report/Ubersicht.Page -n 'Übersicht' -w 1080 -h 1920 \
  && pbir rm 'Test.Report/Übersicht.Page/Title.Visual' -f
#   Bestehende Seite stattdessen nur umskalieren:
# pbir pages resize 'Test.Report/Übersicht.Page' -w 1080 -h 1920

# Chrome-Geometrie (Flächen, Textrahmen, Buttons)
pbir add visual 'Test.Report/Übersicht.Page' --from-json <out>/Ubersicht/chrome-visuals.json

# Native Visuals + Slicer
pbir add visual 'Test.Report/Übersicht.Page' --from-json <out>/Ubersicht/pbir-visuals.json

# Seitenhintergrund (kann `pbir batch` nicht — nur als CLI-Aufruf)
pbir pages background 'Test.Report/Übersicht.Page' --color '#F4F4F1' --transparency 0

# Hauptweg: alle uebrigen Setzungen in EINEM Lauf (Texte, Farben,
#           Kachel-Container, Anzeigeeinheiten, z-Order)
pbir batch validate <out>/Ubersicht/chrome-batch.json
pbir batch plan <out>/Ubersicht/chrome-batch.json --root Test.Report
pbir batch run <out>/Ubersicht/chrome-batch.json --root Test.Report

# Fallback, wenn batch streikt (~1,5 s je Aufruf, läuft ein paar Minuten)
# bash <out>/Ubersicht/chrome-commands.sh   # PowerShell: chrome-commands.ps1

# Analyse: Sortierung, Top-N, Slicer-Vorauswahl, Annotationen
bash <out>/Ubersicht/analysis-commands.sh
```

> Filterbereich ohne Überschrift (`zones.filter.heading: null`) — es entsteht kein `chrome_filter_title`.
> Filter-Overlay: Panel, Ueberschrift, Schliessen-Button und Slicer liegen ueber dem Inhalt und werden ausgeblendet angelegt (`pbir visuals hide` in analysis-commands.sh). Lesezeichen und Button-Aktionen stehen in navigation.md.
> Tab-Leiste (`navPosition: "tabs"`): Power BI hat keine Tab-Leiste. Nachbau als 2 gleich breite Seiten-Schaltflächen `chrome_nav_*` in der Fußzone (151 px hoch), aktive Seite in Akzentfarbe ohne Aktion; die Symbole des Mockups entfallen, ebenso der Fußtext.

## 2 · Seite „Filter"

```bash
# Seite anlegen (legt automatisch eine Textbox 'Title' an — entfernen);
# Title nur entfernen, wenn die Seite gerade neu angelegt wurde (&&)
pbir add page Test.Report/Filter.Page -n Filter -w 1080 -h 1920 \
  && pbir rm Test.Report/Filter.Page/Title.Visual -f
#   Bestehende Seite stattdessen nur umskalieren:
# pbir pages resize Test.Report/Filter.Page -w 1080 -h 1920

# Chrome-Geometrie (Flächen, Textrahmen, Buttons)
pbir add visual Test.Report/Filter.Page --from-json <out>/Filter/chrome-visuals.json

# Native Visuals + Slicer
pbir add visual Test.Report/Filter.Page --from-json <out>/Filter/pbir-visuals.json

# Seitenhintergrund (kann `pbir batch` nicht — nur als CLI-Aufruf)
pbir pages background Test.Report/Filter.Page --color '#F4F4F1' --transparency 0

# Hauptweg: alle uebrigen Setzungen in EINEM Lauf (Texte, Farben,
#           Kachel-Container, Anzeigeeinheiten, z-Order)
pbir batch validate <out>/Filter/chrome-batch.json
pbir batch plan <out>/Filter/chrome-batch.json --root Test.Report
pbir batch run <out>/Filter/chrome-batch.json --root Test.Report

# Fallback, wenn batch streikt (~1,5 s je Aufruf, läuft ein paar Minuten)
# bash <out>/Filter/chrome-commands.sh   # PowerShell: chrome-commands.ps1

# Analyse: Sortierung, Top-N, Slicer-Vorauswahl, Annotationen
bash <out>/Filter/analysis-commands.sh
```

> Filterbereich ohne Überschrift (`zones.filter.heading: null`) — es entsteht kein `chrome_filter_title`.
> Filter-Overlay: Panel, Ueberschrift, Schliessen-Button und Slicer liegen ueber dem Inhalt und werden ausgeblendet angelegt (`pbir visuals hide` in analysis-commands.sh). Lesezeichen und Button-Aktionen stehen in navigation.md.
> Tab-Leiste (`navPosition: "tabs"`): Power BI hat keine Tab-Leiste. Nachbau als 2 gleich breite Seiten-Schaltflächen `chrome_nav_*` in der Fußzone (151 px hoch), aktive Seite in Akzentfarbe ohne Aktion; die Symbole des Mockups entfallen, ebenso der Fußtext.

## 3 · Seite „Details"

```bash
# Seite anlegen (legt automatisch eine Textbox 'Title' an — entfernen);
# Title nur entfernen, wenn die Seite gerade neu angelegt wurde (&&)
pbir add page Test.Report/Details.Page -n Details -w 1080 -h 1920 \
  && pbir rm Test.Report/Details.Page/Title.Visual -f
#   Bestehende Seite stattdessen nur umskalieren:
# pbir pages resize Test.Report/Details.Page -w 1080 -h 1920

# Chrome-Geometrie (Flächen, Textrahmen, Buttons)
pbir add visual Test.Report/Details.Page --from-json <out>/Details/chrome-visuals.json

# Native Visuals + Slicer
pbir add visual Test.Report/Details.Page --from-json <out>/Details/pbir-visuals.json

# Seitenhintergrund (kann `pbir batch` nicht — nur als CLI-Aufruf)
pbir pages background Test.Report/Details.Page --color '#F4F4F1' --transparency 0

# Hauptweg: alle uebrigen Setzungen in EINEM Lauf (Texte, Farben,
#           Kachel-Container, Anzeigeeinheiten, z-Order)
pbir batch validate <out>/Details/chrome-batch.json
pbir batch plan <out>/Details/chrome-batch.json --root Test.Report
pbir batch run <out>/Details/chrome-batch.json --root Test.Report

# Fallback, wenn batch streikt (~1,5 s je Aufruf, läuft ein paar Minuten)
# bash <out>/Details/chrome-commands.sh   # PowerShell: chrome-commands.ps1

# Analyse: Sortierung, Top-N, Slicer-Vorauswahl, Annotationen
bash <out>/Details/analysis-commands.sh
```

> Filterbereich ohne Überschrift (`zones.filter.heading: null`) — es entsteht kein `chrome_filter_title`.
> Filter-Overlay: Panel, Ueberschrift, Schliessen-Button und Slicer liegen ueber dem Inhalt und werden ausgeblendet angelegt (`pbir visuals hide` in analysis-commands.sh). Lesezeichen und Button-Aktionen stehen in navigation.md.
> Tab-Leiste (`navPosition: "tabs"`): Power BI hat keine Tab-Leiste. Nachbau als 2 gleich breite Seiten-Schaltflächen `chrome_nav_*` in der Fußzone (151 px hoch), aktive Seite in Akzentfarbe ohne Aktion; die Symbole des Mockups entfallen, ebenso der Fußtext.
> Seite „Details" steht nicht in der Tab-Leiste: kein Tab ist aktiv (wie im Mockup).

## Zweiter Lauf (Delta)

Visualnamen sind stabil (`id` aus der Spec). Läuft der Bau ein zweites Mal, **nicht neu anlegen**: `pbir add visual --from-json` würde an den vorhandenen Namen scheitern. Stattdessen je Seite:

```bash
pbir batch run <out>/Ubersicht/delta-batch.json --root Test.Report
pbir batch run <out>/Filter/delta-batch.json --root Test.Report
pbir batch run <out>/Details/delta-batch.json --root Test.Report
```

Das aktualisiert Position, Größe und Feldbindung der vorhandenen Visuals. Was im Bericht steht, aber nicht mehr im Mockup: wird **nur gemeldet** (`mockup_verify.py`), nie gelöscht.

## Theme statt Overrides

`theme-fragment.json` enthält dieselbe Kachel-Optik als `visualStyles`-`*`-Eintrag. Wer ein Theme pflegt, merged das Fragment dorthin (Skill `reports:modifying-theme-json`) und lässt die `background`/`border`/`dropShadow`-Schritte aus der Batch-Spec weg — dann steht die Gestaltung an einer Stelle statt an jedem Visual.

## Navigation, Drill-through, Lesezeichen

Erst wenn **alle** Seiten stehen — Ziele müssen existieren. Befehle in [`navigation.md`](navigation.md).

## ChartKitchen-Slots (nicht per from-json)

Nur über eine vorhandene Referenz-Instanz replizieren — Vorgehen in `.claude/skills/chartkitchen-report/references/pbir-insertion.md`. Solange keine Instanz im Report liegt: Platzhalter setzen.

```bash
# Übersicht · Lagerwert (kpi → orientation cards)
pbir add visual shape 'Test.Report/Übersicht.Page' -n mk_4oz61ko_slot -x 43 -y 194 -w 481 -h 395 -t 'ChartKitchen: kpi'
pbir set 'Test.Report/Übersicht.Page/mk_4oz61ko_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht.Page/mk_4oz61ko_slot.Visual.text.default.text' --value 'ChartKitchen: kpi · Lagerwert'
# Übersicht · Reichweite Tage (kpi → orientation cards)
pbir add visual shape 'Test.Report/Übersicht.Page' -n mk_m1e3qj4_slot -x 556 -y 194 -w 481 -h 395 -t 'ChartKitchen: kpi'
pbir set 'Test.Report/Übersicht.Page/mk_m1e3qj4_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht.Page/mk_m1e3qj4_slot.Visual.text.default.text' --value 'ChartKitchen: kpi · Reichweite Tage'
# Übersicht · Lieferbereitschaft % (kpi → orientation cards)
pbir add visual shape 'Test.Report/Übersicht.Page' -n mk_rdplwb1_slot -x 43 -y 621 -w 994 -h 395 -t 'ChartKitchen: kpi'
pbir set 'Test.Report/Übersicht.Page/mk_rdplwb1_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht.Page/mk_rdplwb1_slot.Visual.text.default.text' --value 'ChartKitchen: kpi · Lieferbereitschaft %'
# Übersicht · Bestand und Fluss (stockflow → orientation stockflow)
pbir add visual shape 'Test.Report/Übersicht.Page' -n mk_3czynmv_slot -x 43 -y 1048 -w 994 -h 677 -t 'ChartKitchen: stockflow'
pbir set 'Test.Report/Übersicht.Page/mk_3czynmv_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht.Page/mk_3czynmv_slot.Visual.text.default.text' --value 'ChartKitchen: stockflow · Bestand und Fluss'
# Filter · Ergebnis (table → orientation table)
pbir add visual shape Test.Report/Filter.Page -n mk_qwyr5r0_slot -x 43 -y 1070 -w 994 -h 655 -t 'ChartKitchen: table'
pbir set Test.Report/Filter.Page/mk_qwyr5r0_slot.Visual.text.show --value true
pbir set Test.Report/Filter.Page/mk_qwyr5r0_slot.Visual.text.default.text --value 'ChartKitchen: table · Ergebnis'
# Details · Lagerwert je Lager (bars → orientation bars)
pbir add visual shape Test.Report/Details.Page -n mk_frzrvoo_slot -x 43 -y 194 -w 994 -h 750 -t 'ChartKitchen: bars'
pbir set Test.Report/Details.Page/mk_frzrvoo_slot.Visual.text.show --value true
pbir set Test.Report/Details.Page/mk_frzrvoo_slot.Visual.text.default.text --value 'ChartKitchen: bars · Lagerwert je Lager'
# Details · Lagerwert je Artikel (table → orientation table)
pbir add visual shape Test.Report/Details.Page -n mk_ao03bpd_slot -x 43 -y 976 -w 994 -h 750 -t 'ChartKitchen: table'
pbir set Test.Report/Details.Page/mk_ao03bpd_slot.Visual.text.show --value true
pbir set Test.Report/Details.Page/mk_ao03bpd_slot.Visual.text.default.text --value 'ChartKitchen: table · Lagerwert je Artikel'
```

## Verifizieren

```bash
pbir validate Test.Report --fields
te validate -m '<Modell>.SemanticModel' --errors-only

# Abnahme gegen das Sollbild aus der Spec (Rechtecke ±1 px, Bindungen, Slicer)
python .claude/skills/mockup-to-powerbi/scripts/mockup_verify.py Test.Report <out>/acceptance.json

export PYTHONIOENCODING=utf-8   # sonst brechen beide Skripte an Umlauten ab
python .claude/skills/powerbi-design-framework/scripts/bulk_restyle.py Test.Report \
  --check --zones <out>/Ubersicht/zones.json --grid 0 \
  --skip-types shape,textbox,actionButton,image,slicer --pages 'Übersicht,Filter,Details'
python .claude/skills/powerbi-design-framework/scripts/render_wireframe.py Test.Report \
  --zones <out>/Ubersicht/zones.json --pages 'Übersicht,Filter,Details' --html
```

Alle Seiten teilen dieselbe Inhaltszone, deshalb reicht eine `zones.json`. `--grid 0` weil MockupKitchen-Splits selten auf dem 8-px-Raster landen; `--skip-types` weil Chrome-Elemente absichtlich außerhalb der Content-Zone liegen. **`--pages` erwartet eine kommagetrennte Liste**, keine einzelnen Argumente.
