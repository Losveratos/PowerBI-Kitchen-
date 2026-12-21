# Befehlsfolge · Neuer Bericht

3 Seite(n), Canvas 1080×1920, Spec-Hash `6ded3f8d`. Reihenfolge einhalten. Vor dem ersten schreibenden Befehl: Power BI Desktop schließen, `pbir backup` oder Git-Commit.

> **Hinweis:** Der Modellname in der Spec („Demo · Controlling") ist kein Name für `te -m` (das Mockup wurde auf einem Demo-Modell gezeichnet). `<Modell>.SemanticModel` durch den Ordnernamen des Semantikmodells im PBIP ersetzen, z. B. `Vertrieb.SemanticModel`.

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

> Gespeicherte Filter als Chip-Zeile: 2 Schaltfläche(n) `chrome_chip_*` mit je einem Lesezeichen (Datenzustand). Den Filterzustand setzt man in Desktop und aktualisiert das Lesezeichen; Rezept in navigation.md.
> Filter-Overlay: Panel, Ueberschrift, Schliessen-Button und Slicer liegen ueber dem Inhalt und werden ausgeblendet angelegt (`pbir visuals hide` in analysis-commands.sh). Lesezeichen und Button-Aktionen stehen in navigation.md.
> Tab-Leiste (`navPosition: "tabs"`): Power BI hat keine Tab-Leiste. Nachbau als 3 gleich breite Seiten-Schaltflächen `chrome_nav_*` in der Fußzone (151 px hoch), aktive Seite in Akzentfarbe ohne Aktion; die Symbole des Mockups entfallen, ebenso der Fußtext.

## 2 · Seite „Verlauf"

```bash
# Seite anlegen (legt automatisch eine Textbox 'Title' an — entfernen);
# Title nur entfernen, wenn die Seite gerade neu angelegt wurde (&&)
pbir add page Test.Report/Verlauf.Page -n Verlauf -w 1080 -h 1920 \
  && pbir rm Test.Report/Verlauf.Page/Title.Visual -f
#   Bestehende Seite stattdessen nur umskalieren:
# pbir pages resize Test.Report/Verlauf.Page -w 1080 -h 1920

# Chrome-Geometrie (Flächen, Textrahmen, Buttons)
pbir add visual Test.Report/Verlauf.Page --from-json <out>/Verlauf/chrome-visuals.json

# Native Visuals + Slicer
pbir add visual Test.Report/Verlauf.Page --from-json <out>/Verlauf/pbir-visuals.json

# Seitenhintergrund (kann `pbir batch` nicht — nur als CLI-Aufruf)
pbir pages background Test.Report/Verlauf.Page --color '#F4F4F1' --transparency 0

# Hauptweg: alle uebrigen Setzungen in EINEM Lauf (Texte, Farben,
#           Kachel-Container, Anzeigeeinheiten, z-Order)
pbir batch validate <out>/Verlauf/chrome-batch.json
pbir batch plan <out>/Verlauf/chrome-batch.json --root Test.Report
pbir batch run <out>/Verlauf/chrome-batch.json --root Test.Report

# Fallback, wenn batch streikt (~1,5 s je Aufruf, läuft ein paar Minuten)
# bash <out>/Verlauf/chrome-commands.sh   # PowerShell: chrome-commands.ps1

# Analyse: Sortierung, Top-N, Slicer-Vorauswahl, Annotationen
bash <out>/Verlauf/analysis-commands.sh
```

> Gespeicherte Filter als Chip-Zeile: 2 Schaltfläche(n) `chrome_chip_*` mit je einem Lesezeichen (Datenzustand). Den Filterzustand setzt man in Desktop und aktualisiert das Lesezeichen; Rezept in navigation.md.
> Filter-Overlay: Panel, Ueberschrift, Schliessen-Button und Slicer liegen ueber dem Inhalt und werden ausgeblendet angelegt (`pbir visuals hide` in analysis-commands.sh). Lesezeichen und Button-Aktionen stehen in navigation.md.
> Tab-Leiste (`navPosition: "tabs"`): Power BI hat keine Tab-Leiste. Nachbau als 3 gleich breite Seiten-Schaltflächen `chrome_nav_*` in der Fußzone (151 px hoch), aktive Seite in Akzentfarbe ohne Aktion; die Symbole des Mockups entfallen, ebenso der Fußtext.

## 3 · Seite „Produkte"

```bash
# Seite anlegen (legt automatisch eine Textbox 'Title' an — entfernen);
# Title nur entfernen, wenn die Seite gerade neu angelegt wurde (&&)
pbir add page Test.Report/Produkte.Page -n Produkte -w 1080 -h 1920 \
  && pbir rm Test.Report/Produkte.Page/Title.Visual -f
#   Bestehende Seite stattdessen nur umskalieren:
# pbir pages resize Test.Report/Produkte.Page -w 1080 -h 1920

# Chrome-Geometrie (Flächen, Textrahmen, Buttons)
pbir add visual Test.Report/Produkte.Page --from-json <out>/Produkte/chrome-visuals.json

# Native Visuals + Slicer
pbir add visual Test.Report/Produkte.Page --from-json <out>/Produkte/pbir-visuals.json

# Seitenhintergrund (kann `pbir batch` nicht — nur als CLI-Aufruf)
pbir pages background Test.Report/Produkte.Page --color '#F4F4F1' --transparency 0

# Hauptweg: alle uebrigen Setzungen in EINEM Lauf (Texte, Farben,
#           Kachel-Container, Anzeigeeinheiten, z-Order)
pbir batch validate <out>/Produkte/chrome-batch.json
pbir batch plan <out>/Produkte/chrome-batch.json --root Test.Report
pbir batch run <out>/Produkte/chrome-batch.json --root Test.Report

# Fallback, wenn batch streikt (~1,5 s je Aufruf, läuft ein paar Minuten)
# bash <out>/Produkte/chrome-commands.sh   # PowerShell: chrome-commands.ps1

# Analyse: Sortierung, Top-N, Slicer-Vorauswahl, Annotationen
bash <out>/Produkte/analysis-commands.sh
```

> Gespeicherte Filter als Chip-Zeile: 2 Schaltfläche(n) `chrome_chip_*` mit je einem Lesezeichen (Datenzustand). Den Filterzustand setzt man in Desktop und aktualisiert das Lesezeichen; Rezept in navigation.md.
> Filter-Overlay: Panel, Ueberschrift, Schliessen-Button und Slicer liegen ueber dem Inhalt und werden ausgeblendet angelegt (`pbir visuals hide` in analysis-commands.sh). Lesezeichen und Button-Aktionen stehen in navigation.md.
> Tab-Leiste (`navPosition: "tabs"`): Power BI hat keine Tab-Leiste. Nachbau als 3 gleich breite Seiten-Schaltflächen `chrome_nav_*` in der Fußzone (151 px hoch), aktive Seite in Akzentfarbe ohne Aktion; die Symbole des Mockups entfallen, ebenso der Fußtext.

## Zweiter Lauf (Delta)

Visualnamen sind stabil (`id` aus der Spec). Läuft der Bau ein zweites Mal, **nicht neu anlegen**: `pbir add visual --from-json` würde an den vorhandenen Namen scheitern. Stattdessen je Seite:

```bash
pbir batch run <out>/Ubersicht/delta-batch.json --root Test.Report
pbir batch run <out>/Verlauf/delta-batch.json --root Test.Report
pbir batch run <out>/Produkte/delta-batch.json --root Test.Report
```

Das aktualisiert Position, Größe und Feldbindung der vorhandenen Visuals. Was im Bericht steht, aber nicht mehr im Mockup: wird **nur gemeldet** (`mockup_verify.py`), nie gelöscht.

## Theme statt Overrides

`theme-fragment.json` enthält dieselbe Kachel-Optik als `visualStyles`-`*`-Eintrag. Wer ein Theme pflegt, merged das Fragment dorthin (Skill `reports:modifying-theme-json`) und lässt die `background`/`border`/`dropShadow`-Schritte aus der Batch-Spec weg — dann steht die Gestaltung an einer Stelle statt an jedem Visual.

## Navigation, Drill-through, Lesezeichen

Erst wenn **alle** Seiten stehen — Ziele müssen existieren. Befehle in [`navigation.md`](navigation.md).

## ChartKitchen-Slots (nicht per from-json)

Nur über eine vorhandene Referenz-Instanz replizieren — Vorgehen in `.claude/skills/chartkitchen-report/references/pbir-insertion.md`. Solange keine Instanz im Report liegt: Platzhalter setzen.

```bash
# Übersicht · Umsatz (kpi → orientation cards)
pbir add visual shape 'Test.Report/Übersicht.Page' -n mk_9kwan4q_slot -x 52 -y 284 -w 472 -h 245 -t 'ChartKitchen: kpi'
pbir set 'Test.Report/Übersicht.Page/mk_9kwan4q_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht.Page/mk_9kwan4q_slot.Visual.text.default.text' --value 'ChartKitchen: kpi · Umsatz'
# Übersicht · Marge (kpi → orientation cards)
pbir add visual shape 'Test.Report/Übersicht.Page' -n mk_qc687k4_slot -x 556 -y 284 -w 472 -h 245 -t 'ChartKitchen: kpi'
pbir set 'Test.Report/Übersicht.Page/mk_qc687k4_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht.Page/mk_qc687k4_slot.Visual.text.default.text' --value 'ChartKitchen: kpi · Marge'
# Übersicht · Kosten (kpi → orientation cards)
pbir add visual shape 'Test.Report/Übersicht.Page' -n mk_wwurq36_slot -x 52 -y 561 -w 472 -h 245 -t 'ChartKitchen: kpi'
pbir set 'Test.Report/Übersicht.Page/mk_wwurq36_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht.Page/mk_wwurq36_slot.Visual.text.default.text' --value 'ChartKitchen: kpi · Kosten'
# Übersicht · Aufträge (kpi → orientation cards)
pbir add visual shape 'Test.Report/Übersicht.Page' -n mk_22towmn_slot -x 556 -y 561 -w 472 -h 245 -t 'ChartKitchen: kpi'
pbir set 'Test.Report/Übersicht.Page/mk_22towmn_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht.Page/mk_22towmn_slot.Visual.text.default.text' --value 'ChartKitchen: kpi · Aufträge'
# Übersicht · Umsatz AC/FC vs PL je Monat (varint → orientation intwaterfall)
pbir add visual shape 'Test.Report/Übersicht.Page' -n mk_1wiiyh8_slot -x 52 -y 838 -w 976 -h 443 -t 'ChartKitchen: varint'
pbir set 'Test.Report/Übersicht.Page/mk_1wiiyh8_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht.Page/mk_1wiiyh8_slot.Visual.text.default.text' --value 'ChartKitchen: varint · Umsatz AC/FC vs PL je Monat'
# Übersicht · Top 5 Abweichungen zum Plan (bars → orientation bars)
pbir add visual shape 'Test.Report/Übersicht.Page' -n mk_kchad6c_slot -x 52 -y 1313 -w 976 -h 403 -t 'ChartKitchen: bars'
pbir set 'Test.Report/Übersicht.Page/mk_kchad6c_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht.Page/mk_kchad6c_slot.Visual.text.default.text' --value 'ChartKitchen: bars · Top 5 Abweichungen zum Plan'
# Verlauf · Trend 12 Monate (line → orientation line)
pbir add visual shape Test.Report/Verlauf.Page -n mk_l7sl02f_slot -x 52 -y 284 -w 976 -h 700 -t 'ChartKitchen: line'
pbir set Test.Report/Verlauf.Page/mk_l7sl02f_slot.Visual.text.show --value true
pbir set Test.Report/Verlauf.Page/mk_l7sl02f_slot.Visual.text.default.text --value 'ChartKitchen: line · Trend 12 Monate'
# Verlauf · Umsatz-Brücke PY → AC je Region (bridge → orientation waterfall)
pbir add visual shape Test.Report/Verlauf.Page -n mk_fs7yu7h_slot -x 52 -y 1016 -w 976 -h 700 -t 'ChartKitchen: bridge'
pbir set Test.Report/Verlauf.Page/mk_fs7yu7h_slot.Visual.text.show --value true
pbir set Test.Report/Verlauf.Page/mk_fs7yu7h_slot.Visual.text.default.text --value 'ChartKitchen: bridge · Umsatz-Brücke PY → AC je Region'
# Produkte · Top-Produkte (table → orientation table)
pbir add visual shape Test.Report/Produkte.Page -n mk_uky66lp_slot -x 52 -y 284 -w 976 -h 847 -t 'ChartKitchen: table'
pbir set Test.Report/Produkte.Page/mk_uky66lp_slot.Visual.text.show --value true
pbir set Test.Report/Produkte.Page/mk_uky66lp_slot.Visual.text.default.text --value 'ChartKitchen: table · Top-Produkte'
# Produkte · Umsatz je Region (bars → orientation bars)
pbir add visual shape Test.Report/Produkte.Page -n mk_53qej89_slot -x 52 -y 1163 -w 976 -h 553 -t 'ChartKitchen: bars'
pbir set Test.Report/Produkte.Page/mk_53qej89_slot.Visual.text.show --value true
pbir set Test.Report/Produkte.Page/mk_53qej89_slot.Visual.text.default.text --value 'ChartKitchen: bars · Umsatz je Region'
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
  --skip-types shape,textbox,actionButton,image,slicer --pages 'Übersicht,Verlauf,Produkte'
python .claude/skills/powerbi-design-framework/scripts/render_wireframe.py Test.Report \
  --zones <out>/Ubersicht/zones.json --pages 'Übersicht,Verlauf,Produkte' --html
```

Alle Seiten teilen dieselbe Inhaltszone, deshalb reicht eine `zones.json`. `--grid 0` weil MockupKitchen-Splits selten auf dem 8-px-Raster landen; `--skip-types` weil Chrome-Elemente absichtlich außerhalb der Content-Zone liegen. **`--pages` erwartet eine kommagetrennte Liste**, keine einzelnen Argumente.
