# Befehlsfolge · Contract · Power BI grid

2 Seite(n), Canvas 1920×1080, Spec-Hash `5fd168da`. Reihenfolge einhalten. Vor dem ersten schreibenden Befehl: Power BI Desktop schließen, `pbir backup` oder Git-Commit.

> **Hinweis:** Der Modellname in der Spec („Demo · Controlling") ist kein Name für `te -m` (das Mockup wurde auf einem Demo-Modell gezeichnet). `<Modell>.SemanticModel` durch den Ordnernamen des Semantikmodells im PBIP ersetzen, z. B. `Vertrieb.SemanticModel`.

```bash
# 0 · Ausgangslage sichern
pbir backup "Test.Report"

# 1 · Modell zuerst (siehe model-todos.md), dann prüfen
te validate -m "<Modell>.SemanticModel" --errors-only
```

## 1 · Seite „Overview"

```bash
# Seite anlegen (legt automatisch eine Textbox 'Title' an — entfernen)
pbir add page "Test.Report/Overview.Page" -n "Overview" -w 1920 -h 1080
pbir rm "Test.Report/Overview.Page/Title.Visual" -f
#   Bestehende Seite stattdessen nur umskalieren:
# pbir pages resize "Test.Report/Overview.Page" -w 1920 -h 1080

# Chrome-Geometrie (Flächen, Textrahmen, Buttons)
pbir add visual "Test.Report/Overview.Page" --from-json "<out>/Overview/chrome-visuals.json"

# Native Visuals + Slicer
pbir add visual "Test.Report/Overview.Page" --from-json "<out>/Overview/pbir-visuals.json"

# Seitenhintergrund (kann `pbir batch` nicht — nur als CLI-Aufruf)
pbir pages background "Test.Report/Overview.Page" --color "#F4F4F1" --transparency 0

# Hauptweg: alle uebrigen Setzungen in EINEM Lauf (Texte, Farben,
#           Kachel-Container, Anzeigeeinheiten, z-Order)
pbir batch validate "<out>/Overview/chrome-batch.json"
pbir batch plan "<out>/Overview/chrome-batch.json" --root "Test.Report"
pbir batch run "<out>/Overview/chrome-batch.json" --root "Test.Report"

# Fallback, wenn batch streikt (~1,5 s je Aufruf, läuft ein paar Minuten)
# bash "<out>/Overview/chrome-commands.sh"   # PowerShell: chrome-commands.ps1

# Analyse: Sortierung, Top-N, Slicer-Vorauswahl, Annotationen
bash "<out>/Overview/analysis-commands.sh"
```

## 2 · Seite „Detail"

```bash
# Seite anlegen (legt automatisch eine Textbox 'Title' an — entfernen)
pbir add page "Test.Report/Detail.Page" -n "Detail" -w 1920 -h 1080
pbir rm "Test.Report/Detail.Page/Title.Visual" -f
#   Bestehende Seite stattdessen nur umskalieren:
# pbir pages resize "Test.Report/Detail.Page" -w 1920 -h 1080

# Chrome-Geometrie (Flächen, Textrahmen, Buttons)
pbir add visual "Test.Report/Detail.Page" --from-json "<out>/Detail/chrome-visuals.json"

# Native Visuals + Slicer
pbir add visual "Test.Report/Detail.Page" --from-json "<out>/Detail/pbir-visuals.json"

# Text-/Button-Kacheln (als shape/actionButton, nicht als textbox)
pbir add visual "Test.Report/Detail.Page" --from-json "<out>/Detail/text-visuals.json"

# Seitenhintergrund (kann `pbir batch` nicht — nur als CLI-Aufruf)
pbir pages background "Test.Report/Detail.Page" --color "#F4F4F1" --transparency 0

# Hauptweg: alle uebrigen Setzungen in EINEM Lauf (Texte, Farben,
#           Kachel-Container, Anzeigeeinheiten, z-Order)
pbir batch validate "<out>/Detail/chrome-batch.json"
pbir batch plan "<out>/Detail/chrome-batch.json" --root "Test.Report"
pbir batch run "<out>/Detail/chrome-batch.json" --root "Test.Report"

# Fallback, wenn batch streikt (~1,5 s je Aufruf, läuft ein paar Minuten)
# bash "<out>/Detail/chrome-commands.sh"   # PowerShell: chrome-commands.ps1

# Analyse: Sortierung, Top-N, Slicer-Vorauswahl, Annotationen
bash "<out>/Detail/analysis-commands.sh"
```

> Kachel „Comment on the selection" (mk_3lns1gl) hat keinen Text — im Bericht steht sonst der Titel. Text im Workshop nachtragen.

## Zweiter Lauf (Delta)

Visualnamen sind stabil (`id` aus der Spec). Läuft der Bau ein zweites Mal, **nicht neu anlegen**: `pbir add visual --from-json` würde an den vorhandenen Namen scheitern. Stattdessen je Seite:

```bash
pbir batch run "<out>/Overview/delta-batch.json" --root "Test.Report"
pbir batch run "<out>/Detail/delta-batch.json" --root "Test.Report"
```

Das aktualisiert Position, Größe und Feldbindung der vorhandenen Visuals. Was im Bericht steht, aber nicht mehr im Mockup: wird **nur gemeldet** (`mockup_verify.py`), nie gelöscht.

## Theme statt Overrides

`theme-fragment.json` enthält dieselbe Kachel-Optik als `visualStyles`-`*`-Eintrag. Wer ein Theme pflegt, merged das Fragment dorthin (Skill `reports:modifying-theme-json`) und lässt die `background`/`border`/`dropShadow`-Schritte aus der Batch-Spec weg — dann steht die Gestaltung an einer Stelle statt an jedem Visual.

## Navigation, Drill-through, Lesezeichen

Erst wenn **alle** Seiten stehen — Ziele müssen existieren. Befehle in [`navigation.md`](navigation.md).

## ChartKitchen-Slots (nicht per from-json)

Nur über eine vorhandene Referenz-Instanz replizieren — Vorgehen in `.claude/skills/chartkitchen-report/references/pbir-insertion.md`. Solange keine Instanz im Report liegt: Platzhalter setzen.

```bash
# Overview · Revenue (kpi → orientation cards)
pbir add visual shape "Test.Report/Overview.Page" -n "mk_r5ps67t_slot" -x 27 -y 111 -w 378 -h 167 -t "ChartKitchen: kpi"
pbir set "Test.Report/Overview.Page/mk_r5ps67t_slot.Visual.text.show" --value true
pbir set "Test.Report/Overview.Page/mk_r5ps67t_slot.Visual.text.default.text" --value "ChartKitchen: kpi · Revenue"
# Overview · Margin (kpi → orientation cards)
pbir add visual shape "Test.Report/Overview.Page" -n "mk_hpt3oqw_slot" -x 423 -y 111 -w 378 -h 167 -t "ChartKitchen: kpi"
pbir set "Test.Report/Overview.Page/mk_hpt3oqw_slot.Visual.text.show" --value true
pbir set "Test.Report/Overview.Page/mk_hpt3oqw_slot.Visual.text.default.text" --value "ChartKitchen: kpi · Margin"
# Overview · Cost (kpi → orientation cards)
pbir add visual shape "Test.Report/Overview.Page" -n "mk_5augdjo_slot" -x 819 -y 111 -w 378 -h 167 -t "ChartKitchen: kpi"
pbir set "Test.Report/Overview.Page/mk_5augdjo_slot.Visual.text.show" --value true
pbir set "Test.Report/Overview.Page/mk_5augdjo_slot.Visual.text.default.text" --value "ChartKitchen: kpi · Cost"
# Overview · Orders (kpi → orientation cards)
pbir add visual shape "Test.Report/Overview.Page" -n "mk_xzyeqi7_slot" -x 1215 -y 111 -w 378 -h 167 -t "ChartKitchen: kpi"
pbir set "Test.Report/Overview.Page/mk_xzyeqi7_slot.Visual.text.show" --value true
pbir set "Test.Report/Overview.Page/mk_xzyeqi7_slot.Visual.text.default.text" --value "ChartKitchen: kpi · Orders"
# Overview · Revenue AC/FC vs PL by month (varint → orientation intwaterfall)
pbir add visual shape "Test.Report/Overview.Page" -n "mk_07s584h_slot" -x 27 -y 296 -w 1038 -h 721 -t "ChartKitchen: varint"
pbir set "Test.Report/Overview.Page/mk_07s584h_slot.Visual.text.show" --value true
pbir set "Test.Report/Overview.Page/mk_07s584h_slot.Visual.text.default.text" --value "ChartKitchen: varint · Revenue AC/FC vs PL by month"
# Overview · Δ PL by product line (bars → orientation bars)
pbir add visual shape "Test.Report/Overview.Page" -n "mk_362ldc4_slot" -x 1083 -y 296 -w 510 -h 721 -t "ChartKitchen: bars"
pbir set "Test.Report/Overview.Page/mk_362ldc4_slot.Visual.text.show" --value true
pbir set "Test.Report/Overview.Page/mk_362ldc4_slot.Visual.text.default.text" --value "ChartKitchen: bars · Δ PL by product line"
# Detail · Revenue by customer (top 10) (bars → orientation bars)
pbir add visual shape "Test.Report/Detail.Page" -n "mk_s044g8h_slot" -x 27 -y 111 -w 616 -h 906 -t "ChartKitchen: bars"
pbir set "Test.Report/Detail.Page/mk_s044g8h_slot.Visual.text.show" --value true
pbir set "Test.Report/Detail.Page/mk_s044g8h_slot.Visual.text.default.text" --value "ChartKitchen: bars · Revenue by customer (top 10)"
# Detail · Details for the selection (table → orientation table)
pbir add visual shape "Test.Report/Detail.Page" -n "mk_ea133z2_slot" -x 661 -y 111 -w 932 -h 675 -t "ChartKitchen: table"
pbir set "Test.Report/Detail.Page/mk_ea133z2_slot.Visual.text.show" --value true
pbir set "Test.Report/Detail.Page/mk_ea133z2_slot.Visual.text.default.text" --value "ChartKitchen: table · Details for the selection"
```

## Verifizieren

```bash
pbir validate "Test.Report" --fields
te validate -m "<Modell>.SemanticModel" --errors-only

# Abnahme gegen das Sollbild aus der Spec (Rechtecke ±1 px, Bindungen, Slicer)
python .claude/skills/mockup-to-powerbi/scripts/mockup_verify.py "Test.Report" "<out>/acceptance.json"

export PYTHONIOENCODING=utf-8   # sonst brechen beide Skripte an Umlauten ab
python .claude/skills/powerbi-design-framework/scripts/bulk_restyle.py "Test.Report" \
  --check --zones "<out>/Overview/zones.json" --grid 0 \
  --skip-types shape,textbox,actionButton,image,slicer --pages "Overview,Detail"
python .claude/skills/powerbi-design-framework/scripts/render_wireframe.py "Test.Report" \
  --zones "<out>/Overview/zones.json" --pages "Overview,Detail" --html
```

Alle Seiten teilen dieselbe Inhaltszone, deshalb reicht eine `zones.json`. `--grid 0` weil MockupKitchen-Splits selten auf dem 8-px-Raster landen; `--skip-types` weil Chrome-Elemente absichtlich außerhalb der Content-Zone liegen. **`--pages` erwartet eine kommagetrennte Liste**, keine einzelnen Argumente.
