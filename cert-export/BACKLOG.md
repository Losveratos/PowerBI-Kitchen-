# Backlog · ChartKitchen byDatenWG

Ideen-Sammlung: bewusst **nicht** sofort gebaut, aber nicht vergessen.
Aufwand: S (< ½ Tag) · M (½–1 Tag) · L (mehrere Tage) · XL (Architektur).
Neue Ideen bitte als GitHub-Issue anlegen oder hier ergänzen.

## Abgrenzung: ChartKitchen ↔ P&L Statement byDatenWG

Mit **P&L Statement byDatenWG** (`../pnlByDatenWG/`, aktueller Stand auf Branch
`claude/visual-chartkitchen-git-link-rvi81z`) gibt es ein eigenständiges
Schwester-Visual für GuV-/P&L-Statements. Die Arbeitsteilung ist bewusst — es
ist keine Doppelung, sondern eine andere Problemklasse:

- **ChartKitchen = Breite.** Viele Diagrammtypen über beliebige Kategorien aus
  einer flachen Faktentabelle; die GuV-Modi (Waterfall, GuV-Statement, Tabelle)
  decken den schnellen Fall ab.
- **P&L Statement = Tiefe für genau ein Artefakt.** Kontenhierarchie aus einer
  Dimensionstabelle (Sternschema `L1..Ln` primär, Parent-Child alternativ),
  `RowType`/`FormulaDef` mit Formel-auf-Formel und Zirkelbezug-Erkennung,
  dreiteilige Vorzeichenlogik (`SignConvention` · `DisplayInvert` ·
  `VarianceInvert`), Rechenkern ohne Power-BI-Abhängigkeit isoliert getestet.
  Dort sind Reconciliation-Fehler Vertrauens-Killer, nicht Schönheitsfehler.

Der strukturelle Unterschied: ChartKitchen konfiguriert solche Sonderfälle über
**Listen im Formatbereich**, das P&L liest sie **datengetrieben aus der
Kontendimension**. Für Ad-hoc-Tabellen ist Ersteres richtig, für einen echten
Kontenrahmen Letzteres.

**Konsequenz für dieses Backlog:** Mehrere Punkte im Block „Fachliche
Korrektheit" sind im P&L bereits gelöst (unten markiert). Vor dem Bau hier bitte
prüfen: Braucht ChartKitchen wirklich eine Light-Version für Ad-hoc-Fälle — oder
gehört der Punkt ins P&L und kann hier entfallen? Sonst droht Parallelentwicklung
derselben Anforderung auf zwei Architektur-Ebenen.

## Welle 5 (Best-in-Class-Abgleich 27.11.2026) · Stand 1.61

Erledigt in 1.61: Punkt 3 (neutrale Abweichung, Grün/Rot, S/W-Druck, Streifen), Punkt 4 (Zahlen-, Einheiten-,
Zeitstil), Punkt 7 (Tukey-Kappung, Brücken-Multiples per Vorlage), Punkt 2 (Titel-Paket), Punkt 6 (schmale
Verhältniszahlen), Punkt 9 (CAGR-Pfeil, ⌀-Linie), Punkt 12 für CK (alle Formatbereich-Texte und die Auto-Botschaft
in vier Sprachen), Punkt 14 (Quelle, Stand, Bereinigung), Chips im Desktop-PDF.

Offen (S bis M, je mit Test):
- **Punkt 1 Hinweis bei abweichender Skala:** Rollen `scaleMax`/`scaleVarMax` gibt es seit 1.60; ein sichtbarer
  Hinweis, wenn zwei Visuals einer Seite verschiedene px je Einheit zeichnen, fehlt (braucht dwg oder ein Measure).
- **Punkt 5 Barrierefreiheit:** `role=option` ohne `listbox`, Fokus nach Neuaufbau, Pointer-Events für Touch,
  Kontextmenü der Tabellenzeilen in Desktop prüfen; danach WCAG-Selbstprüfung veröffentlichen.
- **Punkt 6 Rest:** dünne Linien für Verhältniszahlen im Linienmodus; Erkennung über eine Rolle statt nur Format.
- **Punkt 7 Rest:** Kappung in Wasserfall, Brücken, Tabelle und KPI-Karten (heute Säulen, Balken, Linie).
- **Punkt 8 Kommentar-Paket:** Marker in allen Modi, Metadaten (Autor, Datum, Status), Zellkommentare in der Matrix.
- **Punkt 9 Rest:** ⌀ je Kachel in Small Multiples (heute ein Wert für das Deck), CAGR auch in Balken über Jahre.
- **Punkt 13 Notations-Selbsttest im Prüfstand** über `data-icd`-Marken.
- **neutralList:** Σ-Kopf und Summenzeilen werten weiter gut/schlecht (eine Summe aus neutralen und gewerteten
  Kategorien hat keine eindeutige Wertung); prüfen, ob ein „nur neutrale Kategorien“-Fall grau/blau sein soll.
- **Aus dem Fable-Review 1.61 (mittel/niedrig, nicht behoben):** Zahlenstil Notation auch in Scatter-Achsen,
  Tabellen-Zeilenformaten, Anteilen und Pp-Texten; indische Gruppierung (12,34,567) nur am letzten Trenner;
  `fmtPercent` nimmt Intl, der Trenner kommt aus valueFormatter (en-DE ab 1.000 %). Formatbereich: `capOutliers`,
  `ratioNarrow` und `avgMarker` auch bei gestapelten Säulen und Serienlinien sichtbar, wirken dort nicht. Auto-Satz
  einzeilig, unter etwa 480 px gekürzt. Tests für Zahlenstil mit Finanzformat, Dezimalen, Währung, en-US/fr-FR/de-CH.
- **Σ über Verhältniszahlen:** bei Prozent-Measures zeigt der Σ-Kopf die Summe der Quoten (fachlich sinnlos);
  bei `ratioNarrow` aktiv besser Ø oder ausblenden.

## Beta-Feedback (extern) — Kandidaten für die nächste Version

### Alexander Korn (Juli 2026)

Erster externer End-to-End-Test: 4 Instanzen (Columns · Bars · Tabelle ·
KPI-Karten) auf einer Seite, Destatis-Hochschuldaten (~17,4 M Studierende,
2019–2024), Desktop **und** Service (PBIR + gebündeltes Visual via Fabric
REST API). Befund: rendert identisch, keine Konsolenfehler. Fünf Punkte:

- [x] **Bug: Rundungshinweis überlagert ΔPY-%-Spaltenkopf** (S) — erledigt in 1.39.0.0. — im
      Bars-Modus mit vielen Kategorien (17) kollidiert „Summe weicht
      rundungsbedingt ab" mit der Panel-Überschrift; Hinweis versetzen
      oder bei Platzmangel unter den Σ-Header ziehen (Screenshot ①).
- [x] **Schalter „Leerkategorie ausblenden"** (S) — erledigt in 1.39.0.0 (Chart → Layout, Standard aus). — `(blank)`-Kategorien
      erscheinen als eigene Zeile/Balken/KPI-Karte; Opt-out-Toggle
      (Standard: anzeigen, damit nichts still verschwindet) für alle Modi
      inkl. Karten (Screenshot ②).
- [x] **Tabelle: gemeinsame Nullachse für ΔPY-Balken und ΔPY-%-Pins** (S–M) — erledigt in 1.39.0.0 (geteilte Nullachsen-Position nach Neg-/Pos-Anteilen, inkl. Δ2). —
      die beiden Varianz-Grafikspalten nutzen unterschiedliche
      Nullachsen-Positionen, wirkt unruhig; Nulllinien vertikal alignen
      oder zumindest optisch koppeln (Screenshot ③).
- [x] **KPI-Karten: Sortieren-Button vom Panel-Rand lösen** (S) — erledigt in 1.39.0.0. — Chip
      klebt an der Kachelkante; Innenabstand analog zu den
      Brücken-Buttons.
- [ ] **Erstlade-Performance bei mehreren Instanzen im Service messen** (M) —
      4 Instanzen/Seite verlängern die Erstladung spürbar. Analyse:
      Data-Reduction-Fenster (top 1000) vs. Render-Zeit profilen
      (Performance Analyzer + `renderingFinished`-Telemetrie), dann
      entscheiden: Lazy-Render, kleinere Erst-Fetches oder Doku-Hinweis.

### Beta-Tester (Juli 2026, EN — Name nachtragen)

Gesamturteil „the tool is amazing", ein inhaltlicher Wunsch — und zwar ein
klassischer, den jedes Monatsreporting hat:

- [x] **AC und FC im selben Monat als Split-Säule** (M) — erledigt in 1.40.0.0 (Setting „AC + FC in the same period", Modi Vollmonatsprognose/Restmonat, Columns + Bars, Composite in Σ/Δ/Labels, Tooltip zeigt beide Anteile; Testfall c121). — Zitat: *„if on the
      category axis I've month, is there a way to manage data that can be
      either FC and AC in a certain month? It would be great if in the month
      that contains both FC and AC data, the chosen graph could represent
      both of them."* Der laufende Monat ist typischerweise halb geschlossen:
      AC bis Stichtag, FC für den Rest. **Heute:** entweder/oder — FC wird nur
      gezeigt, wenn AC fehlt.
      **Gewünscht:** eine Säule mit solidem AC-Sockel + schraffiertem
      FC-Aufsatz (IBCS-konform).
      *Teile davon existieren schon* — nicht neu erfinden, sondern
      übernehmen: die Integrierte Brücke hat die gestapelte AC+FC-Totalsäule,
      das GuV-Statement die Szenario-Sicht „AC&FC (Split schraffiert)", und
      das FC-Flag `2` („vorläufig") kann eine Säule solide + überlagert
      schraffiert zeichnen. Was fehlt, ist der **echte Split je Kategorie im
      Standard-Columns/Bars-Modus**.
      **Vor dem Bau zu klären** (der eigentliche Knackpunkt): Wenn AC und FC
      für denselben Monat geliefert werden — ist FC die *Vollmonatsprognose*
      (dann Säule = AC + max(0, FC − AC)) oder nur der *Restmonat* (dann
      Säule = AC + FC)? Braucht eine Konvention oder ein Setting; falsch
      geraten ergibt doppelt gezählte Monate. Mitzudenken: Δ rechnet gegen
      das Composite, das Label zeigt die Summe (Einzelteile im Tooltip), die
      AC|FC-Trennlinie liegt dann *innerhalb* einer Säule statt zwischen
      zweien, und YTD/kumuliert muss entscheiden, ob der FC-Anteil mitzählt.

### Beta-Feedback KPI-Karten (August 2026)

Zwei Punkte aus der Praxis, beide in 1.41.0.0 gebaut:

- [x] **Karten ohne Kategoriefeld** (S–M) — erledigt in 1.41.0.0. — „nur AC
      und PY oder FC füllen, ohne Kategorie" war nicht möglich: ohne
      Kategorie-Rolle lief das Visual in die Landing Page. Jetzt genügen die
      Measures, der Kartentitel kommt aus dem Namen der AC-Measure
      (Testfall c122).
- [x] **Referenzwert statt nur Abweichung auf der Karte** (S–M) — erledigt in
      1.41.0.0 (Setting „Referenzwerte anzeigen": Basiswert bzw. alle
      gebundenen Szenarien als eigene Wertzeilen über den Δ-Zeilen;
      Testfall c123).

## Barrierefreiheit

- [ ] **Schraffur-Redundanz für „schlecht"** (M) — optionaler Schalter:
      schlechte Varianzen zusätzlich schraffiert (Muster + Farbe = doppelter
      Kanal; hilft auch beim S/W-Druck). Stärkster nächster A11y-Schritt.
- [x] **Blau/Orange-Farbpreset** (S) — erledigt in 1.39.0.0 (Dropdown in IBCS colors).
- [x] **▲/▼-Symbole auf KPI-Karten** (S) — erledigt in 1.34.0.0 („Trend-Icons
      ▲▼●" in der Analyse-Gruppe, Tabelle + Karten).
- [ ] **Fokusverlust nach In-Chart-Rerender** (M) — Zoom/Aufklappen/Sort per
      Enter wirft Tastaturnutzer aus dem Visual; Fokus wiederherstellen.
- [ ] **ARIA-Semantik aufräumen** (M) — role=option ohne listbox, Chart-Label,
      Tab-Stop-Flut bei vielen Kategorien (Fund aus Ideation-Review).
- [x] **Grautöne auf WCAG-Kontrast anheben** (S) — erledigt in 1.39.0.0 (Textfarben; UI-Rahmen bewusst belassen, 3:1 genügt).

## Tabelle & Matrix

Konsolidiert aus 4 Ideation-Runden (Juli 2026) + Altbestand, dedupliziert.

### Bedienung & Layout

- [x] **Alle Spaltenbreiten per Drag + Auto-Fit** (M) — erledigt in 1.38.0.0
      (Wertspalte + Δ-Spalte der flachen Tabelle, einheitliche Blockbreite +
      Σ-Block der Matrix; persistierte Breiten-Map `tableColWidths`, Doppelklick
      = Auto-Fit auf den Inhalt; Persist-/Echo-/Drag-Schutz wie Namensspalte).
- [x] **Horizontales Scrollen statt „… +n"-Cut** (L) — erledigt in 1.36.0.0
      (Blockstreifen horizontal scrollbar mit fixierter Namensspalte und
      fixiertem Σ-Block; Shift-Wheel/Scrollbalken/Tastatur; Export behält den
      „… +n"-Cut).
- [x] **Aufklapp-Steuerung ±Alle / „bis Ebene N"** (S–M) — erledigt in 1.37.0.0
      (Zeilen-Doppelchevron auf/zu bestand bereits; neu: ⊞/⊟-Knopf für alle
      Matrix-Spaltengruppen. Ebenen-Regler bewusst ausgelassen).
- [x] **Zeilen-Layoutpaket** (S–M) — erledigt in 1.37.0.0 (Zebra-Streifen,
      Zeilenhöhe kompakt/normal/luftig, Gitterlinien horizontal/keine/beide).
- [x] **Zeilenumbruch für lange Positionsnamen** (S) — erledigt in 1.37.0.0
      (automatischer 2-Zeilen-Umbruch statt Truncate, Tabelle + Matrix).
- [x] **Hover-Highlight** (S) — erledigt in 1.37.0.0 (Zeile, Matrix zusätzlich
      Spalte/Block unterm Cursor; transient, hc-Modus als Rahmen).
- [ ] **Zeilen-Pinning** (S–M) — pinList: markierte Zeilen (EBIT, Cash) beim
      Scrollen fixiert über der Σ-Zeile halten.
- [x] **Zwei-Zeilen-Kompaktmodus** (M) — erledigt in 1.38.0.0 (Setting
      „Zellen-Layout (Matrix)": Wert groß, Δ/Δ % klein darunter in derselben
      Zelle; halbiert die Matrix-Breite. Minibalken entfällt, Referenzspalten
      bleiben eigene Spalten; Σ-Block gleich behandelt).
- [ ] **Teilbaum-Zoom mit Breadcrumb** (M) — ⤢ an Hierarchie-Zeile zeigt nur
      diesen Teilbaum, Breadcrumb „Gesamt › DACH › DE" zurück (Mechanik wie
      Small-Multiples-Zoom).
- [ ] **Matrix transponieren** (M) — Schalter Zeilen ↔ Spalten ohne Feld-Umbau.
- [ ] **Audit-/Abstimm-Modus** (S) — Preset: Zeilennummern, Vollgitter, keine
      Balken/Pins, Werte unverkürzt (WP-Abstimmung, Excel-Abgleich, Druck).
- [x] **Σ-Zeile wahlweise oben oder unten** (S) — erledigt in 1.37.0.0
      (Setting „Position der Σ-Zeile", oben/unten, beim Scrollen fixiert).
- [ ] **Zeilen-Reihenfolge per Drag** (L) — manuelles Umsortieren, persistiert;
      Verzahnung mit Sort/Hierarchie klären.
- [x] **Export-Ansicht „alles aufgeklappt"** (S) — erledigt in 1.39.0.0 (Chart → Table, Standard an; auch GuV-Statement).

### Spalten & Skalierung

- [ ] **Spalten-Baukasten** (M–L) — freie Auswahl + Reihenfolge der Spalten
      (AC, PY, PL, FC, Δ, Δ %, Δ-Balken, Grafik) statt fester Presets.
- [ ] **Szenario-Spalten je Matrix-Block** (L) — pro Periode wählbar: nur AC ·
      AC+Δ · AC+PY+Δ · +Δ % (Baukasten-Gedanke für die Matrix).
- [ ] **3. Spalten-Ebene + Gruppen-Zwischensummen** (L) — Jahr → Quartal →
      Monat, Σ-Spalte je aufgeklappter Gruppe.
- [ ] **Automatische YTD-/Σ-Spalte neben Monatsblöcken** (M) — kumulierte
      Spalte („YTD Jun") bzw. Jahres-Σ rechts der Perioden.
- [x] **Spalten-Labels umbenennen** (S) — erledigt in 1.39.0.0 (4 Textfelder in Data labels, wirkt auf Titel/Köpfe/Legenden/Tooltips).
- [ ] **ΔBM-Spalten** (S–M) — Benchmark als echte Wertspalten (ΔBM, ΔBM %)
      statt nur Strich-Marker im Balken.
- [ ] **Sparklines in der Zeile** (M) — Mini-Trendlinie pro Zeile (letzte N
      Perioden aus Matrix-Spalten oder eigener Perioden-Rolle).
- [ ] **Saisonalitäts-/Range-Spalte** (M) — min–max-Strich über die Perioden
      mit Punkt für den aktuellen Monat (Korridor-Check).
- [ ] **Kommentar-Spalte** (S–M) — Kommentartext sichtbar als eigene Spalte
      rechts (statt nur nummerierter Marker), mit Truncate/Umbruch.
- [ ] **Status-Rolle aus dem Modell** (M) — optionale Feld-Rolle: Measure
      liefert Text/Symbol je Zeile (eigene Ampel-Logik in DAX), Visual rendert
      als Spalte.

### Analytik

- [x] **Abweichungs-Filter „nur Auffälligkeiten"** (S–M) — erledigt in
      1.42.0.0 (Setting `exceptionOnly` + ⚠-Chip; Sammelzeile über die
      Top-N-Aggregationsmechanik, Σ-treu; nur Bars/Karten/flache Tabelle,
      Fußzeilen-Hinweis; Testfälle c128–c129).
- [ ] **Zielerreichungs-Spalte** (S–M) — AC/PL in % mit Mini-Balken und
      100 %-Marke (Bullet-Logik der Karten wiederverwenden).
- [ ] **Common-Size-/%-vom-Total-Spalte** (S) — Anteil je Zeile an Σ oder an
      einer Referenzzeile („Umsatz = 100 %"), GuV-Strukturanalyse.
- [ ] **Rang-Spalte mit Bewegung** (S) — #1–#n nach AC plus ↑2/↓1 vs. PY.
- [ ] **Varianz-Brücke als Spalte** (M) — Δ-Spalte als kumulierte Kaskade von
      oben nach unten; unten steht die Gesamtabweichung (Treiber-Sicht).
- [ ] **Mix-Shift-Spalte** (M) — Anteil am Total in % + Anteils-Änderung vs.
      PY in Prozentpunkten (Portfolio-Verschiebung).
- [ ] **Ausreißer-Radar** (M) — z-Score je Zeile über die Perioden; Zellen
      außerhalb ±2σ dezent umrahmt.
- [ ] **Heatmap-/Ampel-Zellen** (M) — Zellhintergrund nach Wert oder Δ
      (Zwei-Farb-Skala an Teal/Rot + Materialitätsschwellen gekoppelt).
- [ ] **Vorjahresmonat-Vergleich in der Matrix** (M) — „vs. Jan PY" statt
      „vs. Dez" (Vorspalte), sobald 13+ Perioden vorhanden.

### Fachliche Korrektheit

Abgleich mit dem P&L-Visual siehe Abschnitt „Abgrenzung" oben — `↔ P&L`
markiert Punkte, die dort bereits (oder besser) gelöst sind.

- [ ] **Σ-Aggregation Summe / Ø / letzter Wert** (M) — Bestandsgrößen
      (Headcount, Cash) dürfen nicht summiert werden; Wahl pro Zeile analog
      zur pct-Logik. *(in beiden Visuals offen — gemeinsame Lösung überlegen)*
- [ ] **Vorzeichen-Liste** (S) — signList: positiv gelieferte Kosten als
      Abzug anzeigen (−4.200), korrekt in Σ und Formeln.
      **↔ P&L:** dort als `SignConvention` + `DisplayInvert` + `VarianceInvert`
      aus der Kontendimension gelöst. Hier nur bauen, wenn Ad-hoc-Tabellen ohne
      Dimensionstabelle das wirklich brauchen.
- [ ] **Abschnitts-Überschriften & Leerzeilen** (S) — sectionList:
      Zwischenüberschriften ohne Werte + Trennlinien (GuV-Gliederung).
      **↔ P&L:** dort `RowType = Separator` — datengetrieben statt Liste.
- [ ] **Plausibilitäts-Wächter** (S–M) — Formelzeile vs. gleichnamige
      gelieferte Zeile vergleichen, Differenzen mit ⚠ markieren (fängt
      kaputte Measures). **↔ P&L:** teilweise — dort Zirkelbezug-Erkennung und
      Fehleranzeige an der Zeile; der Abgleich Formel vs. geliefert fehlt noch
      in beiden.
- [ ] **FC-Zeilen-Liste** (S) — fcList: Zeilen als Forecast/vorläufig
      markieren → Schraffur + kursiv wie die FC-Notation der Charts.
      *(im P&L ist FC ein Szenario-Slot, keine Zeilen-Markierung — anderer
      Anwendungsfall, hier eigenständig sinnvoll)*
- [x] **Formelzeilen: Feedback bei Fehler** (S) — erledigt in 1.39.0.0 („Label = ?"-Zeile in Tabelle und Matrix).
      **↔ P&L:** dort bereits gelöst (Fehleranzeige an der Zeile) — Muster von
      dort übernehmen statt neu erfinden.

### Interaktion & Integration

- [ ] **Zell-Crossfilter in der Matrix** (M–L) — Klick auf Zelle filtert die
      Seite auf Kategorie × Periode (SelectionIds je Zelle); größter
      „verhält sich wie Power BI"-Gewinn.
- [ ] **Zellen-Kommentare in der Matrix** (M–L) — Kommentar-Modus auf
      Zellebene (Zeile × Monat) mit Marker ¹ + Fußnote.
- [ ] **Review-Häkchen** (M) — Zeilen im Meeting abhaken (✓/⚑), persistiert
      wie Kommentare; offene Punkte bleiben sichtbar.

### Technik

- [x] **fetchMoreData** — erledigt in 1.49.0.0 (window 1000 + Nachladen,
      Fortschrittszeile, Host-/Sicherheitsgrenze 30.000 sichtbar gemeldet).
      Offen: Sicherheitsgrenze konfigurierbar machen; virtualisiertes Rendern
      für Tabellen > 30k Zeilen (P&L-Muster „windowed rendering").
- [ ] **Vertikales Scrolling im Export** (—/Doku) — bewusst deaktiviert;
      dokumentieren statt bauen.

## KPI-Karten

- [ ] **Schwellen-Bänder im Bullet** (M) — Ampelzonen (z. B. rot < 95 %,
      gelb 95–100 %, neutral darüber) als Hintergrundbänder; Grenzen per
      Setting oder Measures.
- [ ] **Karten-Layout-Presets** (M) — kompakt/Standard/groß erzwingen statt
      nur auto (flat vs. stacked).

## Charts & Brücken

### IBCS-Template-Abgleich (Oktober 2026, gegen C01–C13 / T01–T05)

Seit 1.49.0.0 als Vorlagen-Dropdown `chart.template` wählbar (C01–C06,
C08–C10, C12, C13). C07 (Fläche) und C11 fehlen weiterhin als
Darstellungsform — sobald gebaut, auch als Vorlage ergänzen.

Abgleich der offiziellen IBCS-Template-Bibliothek gegen 1.48: ~14 von 18
Templates voll erfüllt (C03–C06, C08–C10, C12, C13, T01–T04). Offene Lücken:

- [ ] **100 %-Stapelung** (S–M) — C01/C02-Anteilsanalysen; Grund-Stapelung
      über die Serie-Rolle existiert, es fehlt nur die Prozent-Normierung
      als Option im Stapel-Panel.
- [ ] **Area-Chart (Flächen)** (M) — C07; kumulierte Anteile über Zeit,
      als Variante des Linien-Modus (gestapelte Flächen, Szenario-Notation).
- [ ] **Boxplot / Verteilungen** (L) — EX-1.1-Katalog (vermutlich C11);
      für Controlling-Zielgruppe nachrangig.
- [ ] **Varianz-Maßstab-Option / Skalierungsindikatoren** (M) — aus dem
      IBCS-Audit 2026-10; hängt mit „Skalierungsbänder" (unten) zusammen.
- [ ] **Achsenschnitt für die übrigen Brücken** (M) — wfAxisBreak gilt
      bisher nur im Wasserfall (Audit 2026-10).
- [ ] **Preset „IBCS-Standard" / „S/W-Druck"** (M) — siehe auch
      „Design-Presets + fx-Farben" im Builder-UX-Block.

- [ ] **Best-/Worst-Case-Korridor am Forecast-Ende** (M) — Bandbreite um FC.
- [ ] **Index-Darstellung (PY = 100)** (M) — Zusatzmodus für Zeitreihen.
- [ ] **Skalierungsbänder / Scale Bands** (M) — bei bewusst abweichenden
      Skalen (IBCS CH-Regelgruppe).
- [ ] **Automatische Ausreißer-Kennzeichnung** (M) — statt nur manuellem Cap.
- [x] **Highlight (EMPHASIZE) in allen Modi** (M) — erledigt in 1.42.0.0
      (Pareto, Waterfall, IntWf, CatBridge, Stacked; gemeinsame
      Band-Hilfsfunktion, hc-Modus als Rahmen; Testfälle c125–c127).
- [ ] **refLine / fixedMax in allen Modi** (M–L) — wirken bisher nur in
      columns/bars/line; überall respektieren oder Pane-Optionen ausblenden.
- [ ] **YTD-Reset bei Wochen-Labels** (S) — Kumulierung erkennt Jahreswechsel
      bei KW-Achsen nicht (dokumentierter Altfund).
- [ ] **Kombi-Linie: Legendenname + deklarierte zweite Skala** (S).

## Kommentare & Zusammenarbeit

- [ ] **Kommentar-Metadaten** (M) — Autor, Zeitstempel, Status offen/erledigt.
- [ ] **Kommentar-Marker in allen Modi** (M) — fehlen in mehreren Modi,
      obwohl das Fußnoten-Panel nummeriert.

## Lokalisierung & Format

- [ ] **descriptionKeys für alle Beschreibungstexte** (M) — ~30 Descriptions
      sind hart deutsch; über resjson in alle 4 Sprachen (Formatbereich wird
      dann vollständig einsprachig).
- [ ] **Weitere Sprachen** (S je Sprache) — FR, IT als nächste Kandidaten.
- [ ] **Zahlenformat-Ausbau** (M) — Dezimalen für abs/rel getrennt,
      Basispunkte, Modell-Formatstrings übernehmen.

## Interaktion & Technik

- [ ] **Touch-/Mobile-Support** (M) — Pointer-Events statt reiner Maus-Events
      (Scroll-Thumb, Drag, Chips).
- [ ] **Interaction-Settings-Karte** (M) — In-Chart-Buttons/Chips einzeln
      an-/abschaltbar für Report-Autoren.
- [ ] **Viewer-Layout-Umschalter** (M) — Chart-Slider-Äquivalent: Betrachter
      wechselt zwischen Modi ohne Formatbereich.
- [x] **Highlight-Data-API unterstützen** (M) — erledigt in 1.41.0.0
      (`supportsHighlight`, nicht hervorgehobene Kategorien rendern gedimmt über
      dieselbe Gruppen-Mechanik wie die eigene Selektion; Testfall c124). Offene
      Ausbaustufe: echte Teilfüllung der Säule bei anteiliger Hervorhebung statt
      Dimmen der ganzen Kategorie.
- [ ] **Adversariale Prüf-Runde 1.25+** (M) — die letzten großen Pakete
      (Matrix-Vollausbau, Formel-pro-Zelle) sind nur selbst-verifiziert;
      volle Agenten-Runde nachholen, sobald Kapazität da ist.

## Ease of Use (Ideation Juli 2026 — Auswahl 5/6/9 gebaut in 1.34.0.0)

- [x] **Smart-Start: Modus-Vorschlag nach Feldern** (S) — erledigt in
      1.42.0.0 (Vorschlags-Chip im Edit-Modus: Struktur→Bars,
      rowType→Waterfall, colgroup→Matrix, lange Zeitreihe→Line; ✕ verwirft
      je Konstellation, global abschaltbar; Testfall c130).
- [ ] **Drillthrough & Rechtsklick-Kontextmenü** (M) — natives Power-BI-
      Kontextmenü (selectionManager.showContextMenu) auf Balken, Brücken-
      Segmenten und Tabellenzeilen; größtes „verhält sich nicht wie
      Power BI"-Loch.
- [ ] **Report-Page-Tooltips + reicher Standard-Tooltip** (M) — Hover zeigt
      alle Szenarien (AC/PY/PL/FC + Δ + Δ%); Unterstützung für
      Berichtsseiten-Tooltips (canvas tooltips).
- [ ] **Design-Presets + fx-Farben** (M) — Stil-Dropdown (IBCS klassisch /
      Corporate hell / Dark / Kompakt) setzt Farben+Schriften+Labels als
      Paket; gut/schlecht-Farben per bedingter Formatierung (fx) aus dem
      Modell steuerbar. *Teil erledigt in 1.43: Dark Mode als
      Erscheinungsbild (Auto/Hell/Dunkel) mit Theme-Auto-Erkennung —
      offen bleiben die Stil-Pakete und fx-Farben.*
- [ ] **Measure-Umschalter-Chip** (M) — mehrere Kennzahlen im AC-Feld, im
      Chart per Chip durchschaltbar (Field Parameters light), persistiert
      und bookmarkfähig.
- [ ] **Zeitintelligenz ohne DAX** (L) — Datumsfeld + AC reicht: Visual
      berechnet PY/Vormonat/YTD selbst („PY automatisch"). Größter
      Ease-of-Use-Hebel, strategische Abgrenzung zu marktüblichen Matrix-Visuals.
- [ ] **Persona-Vorlagen mit Share-Code** (M) — Ein-Klick-Pakete
      („Monats-Reporting", „Forecast-Review", „GuV-Analyse",
      „Kosten-Monitoring") + Einstellungen als Code exportieren/importieren
      (wie im CO₂-Simulator), damit Teams ihre Hauskonfiguration teilen.

## Builder-UX (Ideation Juli 2026 — für den Report-Ersteller)

Ergänzend zahlen aus „Ease of Use" auch Smart-Start, Design-Presets und
Persona-Vorlagen/Share-Code auf die Builder-UX ein.

- [ ] **Diagnose-Leiste im Bearbeitungsmodus** (S–M) — Chip-Zeile nur im
      Edit-Modus: gebundene Rollen (AC ✓ · PY ✓ · PL —), Modus, aktive
      Sonderoptionen + Warnungen („Basis=PL, aber PL nicht gebunden");
      im Lesemodus unsichtbar.
- [x] **Feldrollen-Tooltips** (S) — erledigt in 1.42.0.0 (description +
      descriptionKey je Datenrolle, lokalisiert in allen vier Sprachen;
      die alten teils deutschen Hardcode-Texte ersetzt).
- [ ] **Struktur-Editor als Übersicht** (M) — Overlay mit allen Zeilen als
      Matrix (Σ/Formel/Skip/Hide/Grafik/Einrücken/Invertieren),
      Mehrfachauswahl per Shift-Klick statt Zeile-für-Zeile-Menü.
- [ ] **Formel-Editor mit Autocomplete** (M) — Zeilennamen-Vorschläge beim
      Tippen + Live-Validierung („'Umsazt' nicht gefunden — meintest du
      'Umsatz'?") statt freiem Textfeld.
- [ ] **Demo-Daten im gewählten Modus** (S–M) — Landing-Klick rendert
      Beispieldaten im Zielmodus (Wasserzeichen „Beispieldaten"), bis echte
      Felder gebunden sind; Format konfigurierbar vor den Measures.
- [ ] **Direktmanipulation der Panels** (M–L) — Panel-Titel-Klick toggelt
      Δ/Δ%-Panels, Höhenverhältnis per Drag an der Trennlinie (persistiert).
- [ ] **Aktive Gruppe nach oben** (S) — Formatpanel sortiert kontextabhängig
      (Tabellen-Gruppe oben im Tabellen-Modus etc.), ergänzend zur
      vorhandenen Sichtbarkeits-Logik.
- [ ] **A/B-Konfigurations-Slots** (M) — zwei Einstellungs-Schnappschüsse
      speichern und umschalten (Abstimmung mit dem Fachbereich), Mechanik
      wie die Szenario-Slots im CO₂-Simulator.
- [ ] **Hilfe-Anker je Modus** (S) — ?-Symbol nur im Edit-Modus, verlinkt
      auf den Doku-Abschnitt des aktiven Modus inkl. Pflichtfeldern
      (voraussetzt: Doku-Seite steht).
- [ ] **„Alle Kennzahlen"-Schnellrolle** (L, experimentell) — Sammelrolle
      mit Namens-Auto-Zuordnung (Plan/Budget→PL, VJ→PY, Forecast→FC),
      Zuordnung im Panel korrigierbar; Opt-in wegen Fehlzuordnungs-Risiko.

## Doku & Launch (Tasks, keine Features)

- [ ] **Vollständige Doku mit Settings-Referenz** — Musterseite → Skalierung;
      Pane-Nachbau oder echte Desktop-Screenshots (Entscheidung offen).
- [ ] **Sample-PBIX** für AppSource (braucht Power BI Desktop).
- [ ] **AppSource-Einreichung** — wartet auf Partner-Center-Konto (Artur);
      Kit liegt unter `appsource/`.
- [ ] **Zertifizierung** (optional, nach Listing) — Vorarbeiten erledigt.
- [ ] **IBCS-Markenrichtlinien gegenlesen** — Disclaimer steht in NOTICE;
      vor größerer Sichtbarkeit einmal prüfen (lassen).

## Offen aus 1.51 (Hub-Polish)

- [ ] **Feld-Intro in schmalen Spalten** (S) — Zweck-Texte werden bei drei
      Spalten und langen Rollennamen gekürzt (voller Text im Tooltip); eine
      zweizeilige Variante bräuchte Seiten auch bei 960 × 380.
- [ ] **☰-Kollisionsprüfung** (S) — prüft nur Text-Elemente und rückt genau
      eine Stufe; Marken (Säulen, Dreiecke) dürfen weiter darunter liegen.
- [ ] **Doku-Link je Kapitel** (S) — „📖 Doku öffnen“ springt auf die
      Startseite der Doku; Anker je Hub-Seite (Vorlagen, Felder) wären
      hilfreicher.

## Offen aus 1.50 (Start-Hub)

- [ ] **Demo-Galerie im Hochkontrast** (S) — die Hub-Seiten (Start, Tour,
      Vorlagen, ab 1.51 auch Loslegen und Feld-Intro) zeichnen mit der
      Host-Palette; die Galerie-Unterseite bleibt bewusst unverändert (feste
      Markenfarben bzw. Dark).
- [ ] **Vorschauen mit dem echten Render-Pfad** (M) — Tour- und
      Vorlagen-Kacheln nutzen die schematischen Minis der Galerie
      (`drawModeMini`). Echte Mini-Charts aus Demo-Datenpunkten über
      `render()` wären originalgetreuer, brauchen aber eine eigene
      Render-Oberfläche (render() leert das Haupt-SVG und setzt Zustand).
- [ ] **„AC fehlt"-Hinweis lokalisieren** (S) — `missingHint` ist seit
      jeher deutsch fest verdrahtet; erscheint auch im Hub-Untertitel.
- [ ] **Dropdown-Re-Apply** — ein natives Dropdown meldet die erneute Wahl
      des aktiven Eintrags nicht; Re-Apply läuft über Hub-Galerie und
      „↺ Zum Template zurück“. Nur lösbar, falls der Host künftig ein
      Aktions-Slice (Button) im Formatbereich anbietet.

## Offen aus 1.49 (P&L-Muster-Übernahme)

- [ ] **Hochkontrast vollständig** (M) — 1.49 deckt Säulen/Balken/Linie/
      Wasserfall/Tabelle/Karten/Scatter mit Mustern ab (gut gefüllt ·
      schlecht hohl · unwesentlich gestrichelt · PY gestrichelt · FC
      schraffiert). Noch nicht umgestellt: aktive In-Chart-Chips nutzen
      Vordergrund statt `foregroundSelected`; Landing-Galerie und Feld-Intro
      zeichnen mit festen Markenfarben (kein HC-Pfad);
      eigene Auswahl dimmt per Opacity statt Rahmen in `foregroundSelected`;
      gestapelte Serien (Stack) unterscheiden sich im HC nur über Umrisse
      (Muster je Serie fehlen); Pareto/Dumbbell/Slope/GuV-Statement/
      Integrierte und Kategorie-Brücke laufen über den bisherigen HC-Pfad
      (schlecht hohl ist dort schon umgesetzt, `foregroundSelected` nicht);
      selbst gezeichneter Dark-Tooltip ist im HC aus (nativer Tooltip).
- [x] **Leer-Zustand-Umschalter in der Demo-Galerie** (S) — erledigt in 1.50
      über den Start-Hub (Default): Demo und Feld-Intro sind dort Unterseiten
      mit „← Zurück“. Der Modus `demo` bleibt bewusst die unveränderte Galerie.
- [ ] **ΔPY|ΔPL-Chip sperren statt ausblenden** (S) — der Brücken-Umschalter
      erscheint nur, wenn PY UND PL gebunden sind; eine gesperrte Hälfte mit
      Grund („PL nicht gebunden") wäre selbsterklärender, ändert aber
      Bestandsbilder.

## Nach 1.63 (Prüfung 22.12.2026)

Erledigt in 1.63: C1, C5, C7, L1 (siehe CHANGELOG). Offen, in vorgeschlagener Reihenfolge:

- [ ] **C2 YTD und QTD ohne Neustart** (M): Der Monat kommt aus dem Beschriftungstext. „Mrz 26“, „2025 · Q1“ und
      Datumsfelder auf Spanisch und Japanisch schalten den Neustart ab, Tagesachsen starten an jedem Januartag neu.
- [ ] **C3 Datumswerte unter Monatsebene fallen zusammen** (M): Vier Wochen im Januar werden eine Säule, der Stapel
      behält je Reihe nur den ersten Wert. Mit C2 lösen: Schlüssel und Beschriftung trennen.
- [ ] **C6 GuV-Modus schneidet Zeilen ab** (M), ohne Scrollen und ohne Hinweis.
- [ ] **C4 Zwei Regeln für ΔΣ** (M): Der Kopf summiert nur Paare, die Tabelle rechnet Σ Ist minus Σ Basis. Entscheidung offen.
- [ ] **C8 bis C12** (S bis M): Forecast in Summenkacheln als Ist, Tooltip von Margenzeilen, Kommentar geht beim
      Neuzeichnen verloren, Klick auf ein Stapelsegment filtert die ganze Säule, Lesezeichen ohne Rückmeldung.
- [ ] **L2 bis L6**: Balken zeichnen auch unlesbare Zeilen, jedes Update liest alle Daten neu, Kulturdaten sind die
      Hälfte des Codes, 1.000er-Datenfenster, kein Performance-Test.
