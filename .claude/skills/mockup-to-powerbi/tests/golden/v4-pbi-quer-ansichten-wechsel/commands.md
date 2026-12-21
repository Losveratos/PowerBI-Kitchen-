# Befehlsfolge · Vertrag · Power BI quer

2 Seite(n), Canvas 1920×1080, Spec-Hash `95942c58`. Reihenfolge einhalten. Vor dem ersten schreibenden Befehl: Power BI Desktop schließen, `pbir backup` oder Git-Commit.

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
pbir add page Test.Report/Ubersicht.Page -n 'Übersicht' -w 1920 -h 1080 \
  && pbir rm 'Test.Report/Übersicht.Page/Title.Visual' -f
#   Bestehende Seite stattdessen nur umskalieren:
# pbir pages resize 'Test.Report/Übersicht.Page' -w 1920 -h 1080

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

> Ansichten-Schalter im Kopfband: 2 Schaltflächen `chrome_view_*`, je Ansicht ein Lesezeichen (nur Seite); Rezept in navigation.md.
> Gespeicherte Filter als Chip-Zeile: 2 Schaltfläche(n) `chrome_chip_*` mit je einem Lesezeichen (Datenzustand). Den Filterzustand setzt man in Desktop und aktualisiert das Lesezeichen; Rezept in navigation.md.
> Visual-Wechsel 'Umsatz AC/FC vs PL je Monat': 3 Fassungen (Säulen `mk_07s584h`, Tabelle `mk_07s584h_v2`, Balken `mk_07s584h_v3`) als Visuals am selben Platz, je Fassung ein Schaltersatz und ein Lesezeichen (Sichtbarkeit); Rezept und Desktop-Schritt in navigation.md.
> Filterbereich ohne Überschrift (`zones.filter.heading: null`) — es entsteht kein `chrome_filter_title`.

## 2 · Seite „Übersicht · Ansicht 2"

```bash
# Seite anlegen (legt automatisch eine Textbox 'Title' an — entfernen);
# Title nur entfernen, wenn die Seite gerade neu angelegt wurde (&&)
pbir add page Test.Report/Ubersicht_Ansicht_2.Page -n 'Übersicht · Ansicht 2' -w 1920 -h 1080 \
  && pbir rm 'Test.Report/Übersicht · Ansicht 2.Page/Title.Visual' -f
#   Bestehende Seite stattdessen nur umskalieren:
# pbir pages resize 'Test.Report/Übersicht · Ansicht 2.Page' -w 1920 -h 1080

# Chrome-Geometrie (Flächen, Textrahmen, Buttons)
pbir add visual 'Test.Report/Übersicht · Ansicht 2.Page' --from-json <out>/Ubersicht_Ansicht_2/chrome-visuals.json

# Native Visuals + Slicer
pbir add visual 'Test.Report/Übersicht · Ansicht 2.Page' --from-json <out>/Ubersicht_Ansicht_2/pbir-visuals.json

# Seitenhintergrund (kann `pbir batch` nicht — nur als CLI-Aufruf)
pbir pages background 'Test.Report/Übersicht · Ansicht 2.Page' --color '#F4F4F1' --transparency 0

# Hauptweg: alle uebrigen Setzungen in EINEM Lauf (Texte, Farben,
#           Kachel-Container, Anzeigeeinheiten, z-Order)
pbir batch validate <out>/Ubersicht_Ansicht_2/chrome-batch.json
pbir batch plan <out>/Ubersicht_Ansicht_2/chrome-batch.json --root Test.Report
pbir batch run <out>/Ubersicht_Ansicht_2/chrome-batch.json --root Test.Report

# Fallback, wenn batch streikt (~1,5 s je Aufruf, läuft ein paar Minuten)
# bash <out>/Ubersicht_Ansicht_2/chrome-commands.sh   # PowerShell: chrome-commands.ps1

# Analyse: Sortierung, Top-N, Slicer-Vorauswahl, Annotationen
bash <out>/Ubersicht_Ansicht_2/analysis-commands.sh
```

> Ansichten-Schalter im Kopfband: 2 Schaltflächen `chrome_view_*`, je Ansicht ein Lesezeichen (nur Seite); Rezept in navigation.md.
> Gespeicherte Filter als Chip-Zeile: 2 Schaltfläche(n) `chrome_chip_*` mit je einem Lesezeichen (Datenzustand). Den Filterzustand setzt man in Desktop und aktualisiert das Lesezeichen; Rezept in navigation.md.
> Visual-Wechsel 'Umsatz AC/FC vs PL je Monat': 3 Fassungen (Säulen `mk_umgpbsz`, Tabelle `mk_umgpbsz_v2`, Balken `mk_umgpbsz_v3`) als Visuals am selben Platz, je Fassung ein Schaltersatz und ein Lesezeichen (Sichtbarkeit); Rezept und Desktop-Schritt in navigation.md.
> Filterbereich ohne Überschrift (`zones.filter.heading: null`) — es entsteht kein `chrome_filter_title`.

## Zweiter Lauf (Delta)

Visualnamen sind stabil (`id` aus der Spec). Läuft der Bau ein zweites Mal, **nicht neu anlegen**: `pbir add visual --from-json` würde an den vorhandenen Namen scheitern. Stattdessen je Seite:

```bash
pbir batch run <out>/Ubersicht/delta-batch.json --root Test.Report
pbir batch run <out>/Ubersicht_Ansicht_2/delta-batch.json --root Test.Report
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
pbir add visual shape 'Test.Report/Übersicht.Page' -n mk_r5ps67t_slot -x 25 -y 153 -w 379 -h 169 -t 'ChartKitchen: kpi'
pbir set 'Test.Report/Übersicht.Page/mk_r5ps67t_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht.Page/mk_r5ps67t_slot.Visual.text.default.text' --value 'ChartKitchen: kpi · Umsatz'
# Übersicht · Marge (kpi → orientation cards)
pbir add visual shape 'Test.Report/Übersicht.Page' -n mk_hpt3oqw_slot -x 422 -y 153 -w 379 -h 169 -t 'ChartKitchen: kpi'
pbir set 'Test.Report/Übersicht.Page/mk_hpt3oqw_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht.Page/mk_hpt3oqw_slot.Visual.text.default.text' --value 'ChartKitchen: kpi · Marge'
# Übersicht · Kosten (kpi → orientation cards)
pbir add visual shape 'Test.Report/Übersicht.Page' -n mk_5augdjo_slot -x 819 -y 153 -w 379 -h 169 -t 'ChartKitchen: kpi'
pbir set 'Test.Report/Übersicht.Page/mk_5augdjo_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht.Page/mk_5augdjo_slot.Visual.text.default.text' --value 'ChartKitchen: kpi · Kosten'
# Übersicht · Aufträge (kpi → orientation cards)
pbir add visual shape 'Test.Report/Übersicht.Page' -n mk_xzyeqi7_slot -x 1216 -y 153 -w 379 -h 169 -t 'ChartKitchen: kpi'
pbir set 'Test.Report/Übersicht.Page/mk_xzyeqi7_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht.Page/mk_xzyeqi7_slot.Visual.text.default.text' --value 'ChartKitchen: kpi · Aufträge'
# Übersicht · Umsatz AC/FC vs PL je Monat (varint → orientation intwaterfall)
pbir add visual shape 'Test.Report/Übersicht.Page' -n mk_07s584h_slot -x 24 -y 340 -w 1036 -h 679 -t 'ChartKitchen: varint'
pbir set 'Test.Report/Übersicht.Page/mk_07s584h_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht.Page/mk_07s584h_slot.Visual.text.default.text' --value 'ChartKitchen: varint · Umsatz AC/FC vs PL je Monat'
# Übersicht ·  (bars → orientation bars)
pbir add visual shape 'Test.Report/Übersicht.Page' -n mk_07s584h_v3_slot -x 24 -y 340 -w 1036 -h 679 -t 'ChartKitchen: bars'
pbir set 'Test.Report/Übersicht.Page/mk_07s584h_v3_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht.Page/mk_07s584h_v3_slot.Visual.text.default.text' --value 'ChartKitchen: bars · '
# Übersicht · Δ PL je Produktlinie (bars → orientation bars)
pbir add visual shape 'Test.Report/Übersicht.Page' -n mk_362ldc4_slot -x 1078 -y 340 -w 518 -h 679 -t 'ChartKitchen: bars'
pbir set 'Test.Report/Übersicht.Page/mk_362ldc4_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht.Page/mk_362ldc4_slot.Visual.text.default.text' --value 'ChartKitchen: bars · Δ PL je Produktlinie'
# Übersicht · Ansicht 2 · Umsatz (kpi → orientation cards)
pbir add visual shape 'Test.Report/Übersicht · Ansicht 2.Page' -n mk_jo15zgm_slot -x 25 -y 153 -w 379 -h 169 -t 'ChartKitchen: kpi'
pbir set 'Test.Report/Übersicht · Ansicht 2.Page/mk_jo15zgm_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht · Ansicht 2.Page/mk_jo15zgm_slot.Visual.text.default.text' --value 'ChartKitchen: kpi · Umsatz'
# Übersicht · Ansicht 2 · Marge (kpi → orientation cards)
pbir add visual shape 'Test.Report/Übersicht · Ansicht 2.Page' -n mk_ea133z2_slot -x 422 -y 153 -w 379 -h 169 -t 'ChartKitchen: kpi'
pbir set 'Test.Report/Übersicht · Ansicht 2.Page/mk_ea133z2_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht · Ansicht 2.Page/mk_ea133z2_slot.Visual.text.default.text' --value 'ChartKitchen: kpi · Marge'
# Übersicht · Ansicht 2 · Kosten (kpi → orientation cards)
pbir add visual shape 'Test.Report/Übersicht · Ansicht 2.Page' -n mk_3lns1gl_slot -x 819 -y 153 -w 379 -h 169 -t 'ChartKitchen: kpi'
pbir set 'Test.Report/Übersicht · Ansicht 2.Page/mk_3lns1gl_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht · Ansicht 2.Page/mk_3lns1gl_slot.Visual.text.default.text' --value 'ChartKitchen: kpi · Kosten'
# Übersicht · Ansicht 2 · Aufträge (kpi → orientation cards)
pbir add visual shape 'Test.Report/Übersicht · Ansicht 2.Page' -n mk_szkc6vz_slot -x 1216 -y 153 -w 379 -h 169 -t 'ChartKitchen: kpi'
pbir set 'Test.Report/Übersicht · Ansicht 2.Page/mk_szkc6vz_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht · Ansicht 2.Page/mk_szkc6vz_slot.Visual.text.default.text' --value 'ChartKitchen: kpi · Aufträge'
# Übersicht · Ansicht 2 · Umsatz AC/FC vs PL je Monat (varint → orientation intwaterfall)
pbir add visual shape 'Test.Report/Übersicht · Ansicht 2.Page' -n mk_umgpbsz_slot -x 24 -y 340 -w 1036 -h 679 -t 'ChartKitchen: varint'
pbir set 'Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_slot.Visual.text.default.text' --value 'ChartKitchen: varint · Umsatz AC/FC vs PL je Monat'
# Übersicht · Ansicht 2 ·  (bars → orientation bars)
pbir add visual shape 'Test.Report/Übersicht · Ansicht 2.Page' -n mk_umgpbsz_v3_slot -x 24 -y 340 -w 1036 -h 679 -t 'ChartKitchen: bars'
pbir set 'Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_v3_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht · Ansicht 2.Page/mk_umgpbsz_v3_slot.Visual.text.default.text' --value 'ChartKitchen: bars · '
# Übersicht · Ansicht 2 · Δ PL je Produktlinie (bars → orientation bars)
pbir add visual shape 'Test.Report/Übersicht · Ansicht 2.Page' -n mk_nwws2z3_slot -x 1078 -y 340 -w 518 -h 679 -t 'ChartKitchen: bars'
pbir set 'Test.Report/Übersicht · Ansicht 2.Page/mk_nwws2z3_slot.Visual.text.show' --value true
pbir set 'Test.Report/Übersicht · Ansicht 2.Page/mk_nwws2z3_slot.Visual.text.default.text' --value 'ChartKitchen: bars · Δ PL je Produktlinie'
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
  --skip-types shape,textbox,actionButton,image,slicer --pages 'Übersicht,Übersicht · Ansicht 2'
python .claude/skills/powerbi-design-framework/scripts/render_wireframe.py Test.Report \
  --zones <out>/Ubersicht/zones.json --pages 'Übersicht,Übersicht · Ansicht 2' --html
```

Alle Seiten teilen dieselbe Inhaltszone, deshalb reicht eine `zones.json`. `--grid 0` weil MockupKitchen-Splits selten auf dem 8-px-Raster landen; `--skip-types` weil Chrome-Elemente absichtlich außerhalb der Content-Zone liegen. **`--pages` erwartet eine kommagetrennte Liste**, keine einzelnen Argumente.
