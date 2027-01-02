# AGENT-GUIDE · ChartKitchen byDatenWG

**Zielgruppe: KI-Agenten** (Claude, Copilot, Cursor, GPT …), die Power-BI-Berichte
mit diesem Visual bauen, konfigurieren oder debuggen. Diese Datei macht das
Visual maschinen-konfigurierbar: exakte Property-Namen fürs PBIR-Authoring,
Datenvertrag mit Semantik, versteckte persistierte Zustände und die bekannten
Fallen. Menschen lesen besser die [Doku](../chartkitchen-doku.html); die
maschinenlesbare Quelle der Wahrheit ist [capabilities.json](capabilities.json),
Setting-Beschreibungen stehen in [src/settings.ts](src/settings.ts).
**Property-Referenz wird generiert: `npm run guide`** (Prüfung: `npm run guide:check`) — die Tabellen
im Abschnitt „Settings-Referenz“ nie von Hand ändern, sondern `settings.ts`/`capabilities.json` anpassen.

Stand: **1.63.0.0** (22.12.2026): Korrekturen aus der Prüfung 12/2026, niedrige Säulen-Panels, Abweichungsbrücke mit einseitigen Kategorien, `acFcSplit` mit negativen Werten, schnelle Matrix (siehe „Neu in 1.63“); davor **1.62.0.0** (04.12.2026): UX-Review 12/2026, genaue Zahl in Tooltip und aria-label, Leerzustand „Keine Daten für die aktuelle Auswahl“ bei gebundenen Feldern ohne Zeilen (siehe „Neu in 1.62“); davor **1.61.0.0** (29.11.2026): Welle 5 aus dem Best-in-Class-Abgleich, neutrale Abweichung und Farbpresets, Zahlen- und Zeitstil, Ausreißer-Kappung, Titel-Paket (siehe „Neu in 1.61“); davor **1.60.0.0** (28.11.2026): Welle 3 aus dem Template-Prüfstand, Skalen-Marken, gemeinsamer Maßstab, Formatstring-Dezimalen, Small Multiples, Stapel, Deckel 5.000 Kategorien, Namen ohne „IBCS“ (siehe „Neu in 1.60“); davor **1.59.0.0** (27.11.2026): Ellipse an Einzelelementen, `chart.highlightTarget` und Adressen in `chart.highlight` (siehe „Neu in 1.59“); davor **1.58.0.0** (25.11.2026): Welle 1 aus dem Template-Prüfstand, Notation und KPI-Karten (siehe „Neu in 1.58“); davor **1.57.0.0** (22.11.2026): Backlog IBCS-Templates B13 Teil 1b, B18, B19, B20, B24, B25 (siehe „Neu in 1.57“); davor 1.56 mit B10 Teil 2, B11 Teil 2, B13 Teil 2, B15, B16, B17; davor 1.55 mit B09, B10, B11 (Teil 1), B12, B13; davor 1.54 mit B01, B04, B05, B06, B14.
Bei Versionssprüngen: CHANGELOG.md zuerst lesen.

**Neu in 1.63 (Prüfung 12/2026, 22.12.2026):** keine neue Property. `makePanelScale` gibt in Säulen-Panels unter
`PANEL_MIN_PLOT` (4 px Zeichenhöhe) Beschriftungsplatz an die Marken ab, die Skala kippt nicht mehr. `buildWaterfall` und
`buildCascade` rechnen jeden Schritt über `bridgeDelta` (nur Ist = +Wert, nur Basis = −Basis). `chart.acFcSplit` rechnet
mit Vorzeichen, `fcPart` kann negativ sein (auf `!== 0` prüfen, nie auf `> 0`); verschiedene Vorzeichen von Ist und FC
ergeben eine durchgehend schraffierte Säule. Tests: `npm run test:fix` (`test/fix-cases.js`).

**Neu in 1.62 (UX-Review 12/2026, 04.12.2026):** keine neue Property. Tooltips und aria-labels nennen Werte über
`cfg.fmtTip` (`makeTipFormatter`) im Format der Measure ohne Anzeigeeinheit; die Beschriftung bleibt. Ist Actual oder
Forecast gebunden und kommen null Zeilen, zeichnet `renderNoRows` den Satz „Keine Daten für die aktuelle Auswahl“
(`Es_NoRows`, `data-icd="no-rows"`), Details unter „Hinweise zu einzelnen Properties“. Tests: Block `CKUX-E` (c1368 bis c1378).

**Neu in 1.61 (Welle 5, 29.11.2026):** nur neue Schalter und Vorlagen-Werte; alle Standards zeichnen wie 1.60.

| Property | Werte (Standard zuerst) | Wirkung |
|---|---|---|
| `chart.neutralList` | Text | Kategorien ohne Wertung; Token `neutral` (`unbewertet`, `unrated`) in `rowType` wirkt gleich. Farbe `colors.neutralColor` |
| `colors.neutralColor` | `#2F75B5` | dunkel `#6FA8DC`; Preset `blueOrange` nimmt `#7B3294`, `mono` `#949494` |
| `colors.variancePreset` | `custom` · `blueOrange` · `greenRed` · `mono` | `greenRed` = #8CB400/#FF2600 (wie P&L), `mono` = #262626/#6E6E6E plus Streifen |
| `colors.badHatch` | `false` | waagrechte Streifen (`data-stripe="bad"`, Muster `icd-stripe-bad-<id>`) über schlechten Flächen; in `mono` immer an, in Hochkontrast aus |
| `labels.numberStyle` | `locale` · `notation` | U+202F als Tausendertrenner, U+2212 als Minus (`notateNum` in `buildFormatter` und `fmtPercent`; Scatter-Achsen, Tabellen-Zeilenformate und Anteile noch nicht) |
| `labels.unitStyle` | `auto` · `short` | `short`: kEUR/mEUR/bnEUR auch deutsch |
| `labels.timeStyle` | `classic` · `notation` | ISO-Datum (Date-Kategorien der Rolle category; ändert `p.cat`, Listen müssen „2026-03“ nennen), `_<letzte Periode>` (YTD), `~<letzte Periode>` (R12), Spannen `a..b` |
| `scale.capOutliers` | `off` · `pins` · `all` | Tukey-Kappung (Säulen, Balken, Linie; nicht gestapelt, keine Serienlinien, nicht mit Jahressäule, `multiplesHeroTile`, `varianceOnly` oder Σ/Ø/Rest-Kacheln), Dreieck `data-icd="outlier"`; geclampte Skala über `capScale` (`CAP_BASE`, Steigung über `slopeOf`), K3-Marke `data-cap="1"` |
| `scale.capFactor` | `4` (1 bis 20) | Faktor k in Q3 + k × IQR, ab 8 Beträgen > 0 |
| `ibcsTitle.messagePosition` | `below` · `above` | Botschaft (`data-icd="title-message"`) vor dem Titel |
| `ibcsTitle.autoMessageStyle` | `excerpt` · `sentence` | Satz aus resjson `Msg_Above`/`Msg_Below`/`Msg_Equal`/`Msg_Drivers` |
| `ibcsTitle.sortInTitle` | `false` | „sortiert (↓)“ bei `sortMode` ≠ off/series, `stackSort` ac oder Tabellen-Kopfsortierung `_desc` |
| `ibcsTitle.benchmarkInTitle` | `false` | „, BM <Name der Benchmark-Measure>“ an den Szenarien |
| `ibcsTitle.periodAuto` | `columns` · `time` | `time`: automatischer Zeitraum nur, wenn die Kategorien Perioden sind |
| `ibcsTitle.unitLine` | Text | 1.61: `{filter}` = Text der Filter-Info-Rolle |
| `ibcsTitle.source`, `asOf`, `adjustedNote` | Text | Fußzeile „Quelle: …“, „Stand: …“, „* …“; `adjustedNote` setzt „*“ hinter den KPI-Namen |
| `chart.ratioNarrow` | `off` · `auto` · `on` | Säulen/Balken 1/3 der Kategorie; `auto` bei `%`/`‰` im Measure-Format |
| `chart.cagrArrow` | `false` | Pfeil `data-icd="cagr"` mit `data-rate` (Prozent je Periode) |
| `chart.avgMarker` | `false` | Mittelwert als Referenzlinie „⌀ Wert“, wenn `scale.refLine` leer ist; nur Säulen, Balken, Linie ohne Stapel, Serienlinien und Small Multiples; ohne Rest- und `sum`-Zeilen |

*Vorlagen.* C03 und C04 tragen `"scale.capOutliers": "pins"` (C19 bewusst nicht, Blatt 03B); C05, C06, C12, C17 tragen `multiplesSameScale: true`.
`TPL_LATER_KEYS` (global) bzw. `TPL_LATER_BY` (je Vorlage) halten Berichte, die die Vorlage vorher angewandt haben, ohne
„↺“-Chip, solange der Wert noch auf dem Standard steht. Per PBIR: wer das alte Bild der Vorlage will, setzt
`scale.capOutliers = "off"` bzw. `chart.multiplesSameScale = false` ausdrücklich. Der Merge einer Vorlagen-Anwendung
von C03/C04 enthält jetzt drei Objekte (`chart`, `labels`, `scale`).

*Chips.* `placeChipBar` setzt `data-covers="1"`, wenn Text unter der Chip-Leiste und eine Stufe darüber liegt; die Knöpfe
ruhen dann mit Opacity 0 (Hover/Fokus = 1). Ein `<style>` in der Leiste blendet sie mit `@media print` aus.

*Lesezeichen.* Power-BI-Lesezeichen speichern keine Format-Eigenschaften: `chart.highlight`, `highlightTarget`,
`template` und P&L-`reportMonthFixed` wechseln nicht mit dem Lesezeichen (Desktop-Termin 29.11.2026). Für umschaltbare
Sichten Rollen/Slicer/Measures oder zwei Visuals mit Sichtbarkeits-Lesezeichen nehmen.

Tests: Blöcke `CK161-P3`, `-P4`, `-P7`, `-P2`, `-P69`, `-CHIP`, `-P14` (c1300 bis c1355).

**Neu in 1.60 (Welle 3 aus dem Template-Prüfstand, 28.11.2026):** K3, skalierende Kommas,
K2, K1, Linien (3a bis 3c), KPI (4a, 4b), K4, Small Multiples (1a bis 1e), Stapel (2a bis 2d), Teil 3 (Zertifizierung,
B4-Deckel, Namen ohne „IBCS“, `showDocsButton`); Abschnitte unten in
dieser Reihenfolge.

*K3 · Skalenwerte am DOM.* Keine Property. Je gezeichneter Wertachse bzw. Panel ein leeres `<g data-icd="scale">`
als letztes Kind der SVG-Wurzel, geschrieben am Ende von `render()` (Wrapper um `renderDeck()`), also vor
`renderingFinished`; danach hängen `update()`-Schritte wie Ellipsen und Chips weitere Elemente an. Gleiche Namen und
Bedeutung wie im P&L-Visual (Vorgabe dwg CLI, `notation-2.5a`):

| Attribut | Bedeutung |
|---|---|
| `data-axis` | `base` (Werteinheit) oder `var` (absolute Abweichung); Δ % und andere Einheiten (100-%-Stapel, Index der Serienlinien, kumulierte % im Pareto, Linien-Measure der Kombi) bekommen keine Marke |
| `data-dir` | `v` (Wertachse senkrecht) oder `h` (waagrecht), wie gezeichnet |
| `data-min`, `data-max` | Domain wie gezeichnet, in Dateneinheiten: inklusive 2 % Kopfraum von `makePanelScale` und injiziertem `fixedMax`/`fixedVarMax`; bei Achsen, die über ein Pixelband gerechnet werden, aus dem Band zurückgerechnet (10 Stellen) |
| `data-len` | Länge der Achse in CSS-px für [min, max] |
| `data-zero` | Abstand der Nulllinie vom Achsenanfang (Ende bei `data-min`) in px, = \|min\| · px |
| `data-px` | px je Einheit wie gezeichnet (= len / (max − min)), ungerundet |
| `data-fixed` | `1` nur, wenn kein datenabhängiges Ende bleibt (Review, streng): Basis mit Maximum fest (`capOverflow`, oder `fixedMax` > 0 und Domain-Ende ohne Kopfraum = `fixedMax`) UND Minimum 0 oder = `fixedMin` (< 0); Δ mit `fixedVarMax` > 0 und beiden Enden = ±`fixedVarMax`. Im Pfad `same` ist das Δ-Panel immer `0` (px = Basis-px × Lupe), ebenso die Bezugskachel eines Δ-only-Decks auf dem px der Δ-Kacheln. Wasserfall mit Achsenschnitt: nur das Maximum zählt (`fixedMin` wirkt dort nicht). Tabelle im Pfad `own`: Δ-Spalten nach der Δ-Regel. Ein Wert der Rollen `scaleMax`/`scaleVarMax` zählt wie die Zahl. Liegen die Daten über dem Wert, gilt `0` |
| `data-path` | gewählter Layout-Pfad (Liste unten) |
| `data-cell` | Index der Small-Multiples-Kachel in der Reihenfolge der gezeichneten Kacheln (`shownGroups`, auch im Zoom auf eine Kachel); mit gebundenem Small-Multiples-Feld auch bei nur einer Gruppe `0`, sonst leer |
| `data-zoom` | Faktor gegenüber der Basisachse, wie im Diagramm genannt („×f“): Δ-Panel im Pfad `same` die Lupe (`data-px` = Basis-px × Lupe), Brücken-Panel, Jahressäule, Monatssäulen, Bezugskachel, Fluss und Netto; leer, wo es keine feste Beziehung gibt (Δ im Pfad `share` und `varonly`) |
| `data-kind` | Modus: `columns`, `bars`, `line`, `waterfall`, `intwaterfall`, `catbridge`, `table`, `pnl`, `stacked`, `area`, `stockflow`, `lineseries`, `pareto`, `dumbbell` |
| `data-panel` | `main` (Basis; für die Seitenskala diese nehmen), `abs`, `abs2` (zweite Basis), `bridge` (Brücken-Panel der Säulen), `year` (Jahressäule), `year-abs`/`year-abs2` (Jahres-Δ auf eigener Reduktion, `data-zoom` relativ zur Δ-Achse der Monate), `month` (Monatssäulen der integrierten Brücke), `total` (Summen-Panel neben 100-%-Stapelbalken), `flow`, `net` (Bestand & Fluss) |
| `data-cap` | `1` mit `capOverflow` (harte Kappung), sonst `0` |
| `data-break` | nur mit Achsenschnitt (Wasserfall `wfAxisBreak`, `bridgeBreak` der Brücken): der Schnittwert; die Marke beschreibt dann den linearen Teil jenseits des Schnitts (`data-min` = Schnitt, bei rein negativen Brücken `data-max` = −Schnitt), `data-zero` ist dort die gedachte Lage der Null |

Pfade (`data-path`): Säulen, Balken, Linie `same` (Δ-Panel auf dem Basismaßstab, `splitPanelsSameScale`), `share`
(Rückfall auf die Anteilsaufteilung, Δ mit eigenem Maßstab), `single` (kein absolutes Δ-Panel), `compact` (Kompakt-Kachel,
Δ als Beschriftung), `varonly` (Δ-only-Kachel, nur `var`-Marken), `ref` (Bezugskachel eines Δ-only-Decks, `data-zoom` =
Reduktion gegenüber dem Δ der Gruppenkacheln). Wasserfall `same` | `share` | `single` (ohne Δ-Stufe). Integrierte Brücke
`zero` | `break` | `split` | `split-break`. Kategorie-Brücke `own` | `shared` (`multiplesSameScale`) | `break`. Pareto und
Dumbbell `own` | `shared`. Tabelle `same` (Δ-Balken auf dem px der AC·PY-Balken × `tblZoom`) | `own` (ohne Balkenspalte).
Jahressäule und Jahres-Δ (`data-panel` `year`, `year-abs`, `year-abs2`): `data-path="year"`, `data-kind="columns"`.
`data-min`/`data-max` mit 12 signifikanten Stellen (auch sehr kleine Werte bleiben ablesbar; unter 1e-6 in
Exponentschreibweise wie `1.2546e-7`, mit `Number()` lesbar).
GuV-Statement, Stapel, Fläche, Bestand & Fluss, Serienlinien `same`. Mit Marke: Säulen, Balken, Linie (jede Kachel inkl.
großer Kachel und Zoom; Jahressäule eigene Marke), Wasserfall, integrierte Brücke, Kategorie-Brücken, Tabelle, GuV-Statement,
Stapel, gestapelte Fläche, Bestand & Fluss, Serienlinien, Pareto, Dumbbell. Ohne: KPI-Karten, Scatter, Slope, Matrix.

Technik: `linearScale` legt Pixelbereich und Domain in `SCALE_RANGE` (WeakMap) ab; `noteScale(scale, o)` liest sie
(abgeleitete Skalen mit `o.range`) und merkt die Achse mit `this.svg` vor, `writeScaleMarks()` schreibt nur Marken der
aktuellen SVG, Messläufe (`measureScaleK`, Große-Kachel-Abgleich) hinterlassen daher keine. `this.scaleCell` setzt
`renderCell`. `scaleFixed(axis, dom, capped)` entscheidet `data-fixed`. Achtung Tests: der Selektor `[data-zoom]` trifft
jetzt auch die Marken (c737 nimmt `:not([data-icd=scale])`). Hash aller 1124 Bestands-Stufen gleich, sobald die Marken
herausgefiltert sind (`<g data-icd="scale" …></g>`). Tests c1160 bis c1176 (Block `CK160`, Helfer über `window.__k3`):
Zählung je Modus, `data-px` gegen gezeichnete Rechtecke, `lastPanelK`, `lastScaleK` und `mult-hero data-px-per-unit`,
fixedMax über und unter den Daten, negative Werte, Kappung, fixedVarMax, Achsenschnitt, Zoom, Δ-only.

*Skalierende Kommas (Fehlerkorrektur).* Keine Property. `formatScaling(fmt)` (exportiert) liest je `;`-Abschnitt die
Kommas hinter dem letzten Ziffernplatzhalter (`0`, `#`, `?`) und (Nachtrag) eine Kommafolge direkt zwischen einem
Platzhalter und dem Dezimalpunkt (`#,##0,.00`, `0,,.0`) als Teiler 1000 je Komma; Text in `"…"` und `'…'`,
Escapes (`\x`) und `[…]` zählen nicht. Ergebnis `{ divs, stripped }` (Teiler je Abschnitt, Format ohne diese Kommas)
oder null; `formatDivisor(fmt)` gibt den Teiler des positiven Abschnitts (1 ohne). `buildFormatter` teilt den Wert
vorab (Abschnitt nach Vorzeichen: negativ → zweiter, null → dritter, sonst erster) und gibt `stripped` an
formattingutils; `capDecimals` rechnet mit dem geteilten Wert. Eine Anzeigeeinheit aus dem Formatbereich (k/M/Mrd.) gewinnt,
der Format-Teiler entfällt dann. `dispDiv(unit, fmt)` (Anzeigeeinheit, sonst Format-Teiler, sonst 1) ersetzt `unit || 1`
in `sumSafeAdjust`, Tabellen-Σ, Rundungshinweis, `bridgeLabels`, `makeVarFormatter`, Kartengenauigkeit,
Tick- und Δ-Texten im Scatter und der Konsistenzprüfung von Bestand & Fluss; `formatterParams` setzt bei solchen Formaten
die Genauigkeit nicht mehr auf 0 (die geteilten Werte sind keine ganzen Zahlen) und `formatCarriesMagnitude` erkennt sie
über `formatDivisor`. Vorher: `#,##0.0,` zeigte 81 512 als „82“ (Grafik) bzw. „81.512,0,“ (Tabelle), mit Anzeigeeinheit
„81,5K,“; `#,##0,.00` (von formattingutils selbst skaliert, aber mit der Genauigkeit des ungeteilten Werts) zeigte „82“.
Formate ohne skalierende Kommas bleiben bytegleich. Tests c1180 bis c1187 (`#,##0.0,`, `#,##0,,`, `#,##0.0,;(#,##0.0,)`,
`0.0,`, Literal `"T,€"`, Anzeigeeinheit K, Tabelle, KPI-Karten, `#,##0,.00` in Säulen und Tabelle). Nachtrag (Dezimalen,
Variante C): ohne Anzeigeeinheit des Visuals nehmen diese Formate die Dezimalen immer aus dem Format (`fmtDecimals`):
`#,##0,` → „82“, `#,##0.0,` → „81,5“, `#,##0,,` → „82“, `#,##0,.00` → „81,51“.

*Dezimalen aus dem Formatstring (`labels.decimalsFromFormat`, Befund B2, Variante C).* ToggleSwitch, Standard `false`
nur in `settings.ts` (Karte „Datenbeschriftungen“ vor `decimals`, Keys `Labels_DecimalsFromFormat`,
`Desc_Labels_DecimalsFromFormat`); `visual.ts` liest `.value` ohne Rückfallwert, die Stable-Fassung kann den Standard
per `settingsDefaults` überlagern. `formatDecimalRange(fmt)` (exportiert) zählt im positiven Abschnitt die Platzhalter
hinter dem Dezimalpunkt außerhalb von Literalen (`"…"`, `'…'`, `[…]`, Escapes): `max` = `0`, `#`, `?`, `min` = `0`,
`?` (`#` ist wahlweise), höchstens 10; null bei `%`, `‰`, Exponent (`[eE][+-]?[0#]`, also auch `0.00E00`) oder ohne
Ziffernplatzhalter. `formatDecimals(fmt)` = `max`. `buildFormatter` druckt `max` Stellen und kürzt nachlaufende Nullen
bis `min` (`trimOpt`, Dezimaltrenner des Gebietsschemas), auch im Text der gerundeten Null. `fmtDecimals(unit, fmt)`: null bei `unit > 0` (das Visual skaliert);
bei Formaten mit skalierenden Kommas immer `formatDecimals`, sonst nur mit der Option. Wo es eine Zahl liefert:
`formatterParams` gibt sie als Genauigkeit, `buildFormatter` ohne 3-Ziffern-Regel, `makeVarFormatter` und
`bridgeLabels` ohne signifikante Stellen, Summen-Genauigkeit (sumSafe), Kartengenauigkeit und Rundungshinweis ohne
Kappung; `bridgeLabels` rundet mit `labels.sumSafeRounding` weiter summensicher, mit den Format-Stellen. `labels.decimals`
ist nur ausgeblendet, wenn die Option an ist, `displayUnits` = `none` und `formatDecimals(measureFormat)` eine Zahl
liefert (sonst wirkt es weiter). Regel:

| Fall | Dezimalen der Beschriftungen |
|---|---|
| Option aus (Standard), Format ohne skalierende Kommas | wie bis 1.59: `labels.decimals` (Standard 1) mit 3-Ziffern-Regel |
| Option an, Visual skaliert nicht, Format `#,0` / `#,0.0` / `#,0.00 €` | 0 / 1 / 2, ohne 3-Ziffern-Regel, Δ gleich |
| Option an, Visual skaliert nicht, Format `#,0.##` / `#,0.0#` | bis 2, nachlaufende Nullen bis 0 bzw. 1 gekürzt |
| Option an, Visual skaliert selbst (Tsd./Mio. aus dem Formatbereich oder automatisch ab 10.000) | wie Option aus |
| Prozent, Promille, Exponent, kein Ziffernplatzhalter, kein Format | wie Option aus |
| Skalierende Kommas `#,##0,` / `#,##0.0,` / `#,##0,,` / `#,##0,.00`, ohne Anzeigeeinheit des Visuals | immer aus dem Format: 0 / 1 / 0 / 2 |
| Skalierende Kommas mit Anzeigeeinheit aus dem Formatbereich (K) | wie bisher, die Einheit gewinnt |

Tests c1240a bis c1240k1 (0, 1, 2 Dezimalen mit Option an und aus, Visual skaliert, Prozent, explizite Dezimalen, Kommas),
c1245 bis c1245k (`#` wahlweise, auch mit skalierenden Kommas), c1246 (summensichere Brücke mit `#,##0,`).
Grenze: Abschnitte mit verschiedenen Stellen (`#,0;(#,0.00)`) nehmen die Stellen des positiven Abschnitts.
1068 resjson-Keys je Sprache.

*K2 · `scale.fixedMin`.* Zahl (`NumUpDown`, Standard 0 = automatisch, Höchstwert 0), Formatbereich-Gruppe
„Skalen-Sync“ direkt nach `fixedMax` (Keys `Scale_FixedMin`, `Desc_Scale_FixedMin`). Gegenstück zu `fixedMax`: die
Wertachse reicht nach unten mindestens bis `fixedMin` (Höchst-Minimum), kleinere Datenwerte erweitern sie weiter; die
Achsen sind nullbasiert, ein positiver Wert hätte daher keine Wirkung. `fixMin()` liest den Wert (nur < 0), `fixMax()`
den von `fixedMax`. Wirkt überall, wo `fixedMax` wirkt: `domains.main` in `renderDeck` (Säulen, Balken, Linie, Wasserfall
über `sharedWfDomain`, Tabelle und Dumbbell mit gemeinsamer Skala über `cfg.mainDomain`), Domain je Seite der großen Kachel
(`domOf`), eigene Domain der Bezugskachel eines Δ-only-Decks, Stapel und gestapelte Fläche (`cfg.stackDomain`, nicht bei
100 %), Serienlinien ohne Index, Bestand & Fluss (`sfDeckOf(…, fixedMin)`). Δ-Panels bleiben symmetrisch (`fixedVarMax`),
integrierte Brücke, Kategorie-Brücke, GuV-Statement und Pareto kennen weder `fixedMax` noch `fixedMin`. K3: `data-fixed=1`,
nur zusammen mit einem festen Maximum (strenge Regel). Grenze: Wasserfall mit Achsenschnitt (`wfAxisBreak`, `bridgeBreak`)
zeichnet ab dem Schnitt, `fixedMin` wirkt dort nicht. Ohne Wert bytegleich. Damals 1017 resjson-Keys je Sprache. Tests c1190
bis c1191 (Säulen mit und ohne Wert, Daten unter dem Minimum, nur positive Werte mit fixedMin und fixedMax, Balken,
Wasserfall, Tabelle, Stapel, Serienlinien).

*K1 · Datenrollen `scaleMax` und `scaleVarMax`.* Zwei optionale Measure-Rollen am Ende von `dataRoles` („Skalen-Maximum
(Measure)“, „Abweichungs-Skalen-Maximum (Measure)“, Keys `Role_ScaleMax`, `Role_ScaleVarMax`, `RoleDesc_…`), je `max: 1`
in den Bedingungen und als letzte `bind`-Einträge der `values`; Kategorien, Fenster (1000) und die übrigen Rollen sind
unverändert, ohne Bindung ist die Abfrage dieselbe. `parseData` nimmt je Rolle den größten endlichen Wert aller Zeilen
(`roleScaleMax`, `roleScaleVarMax`; gebunden, aber leer oder ≤ 0 = 0, also automatisch: die Zahl im Formatbereich
gilt dann nicht; Reset vor dem frühen Ausstieg ohne Wertespalten). `fixMax()` und `fixVarMax()` geben ihn vor
`scale.fixedMax` bzw. `scale.fixedVarMax` zurück (Vorrang, auch wenn er kleiner ist), also wirkt die Rolle überall, wo die
Zahl wirkt, auch als Kappung mit `capOverflow` (der Schalter erscheint im Formatbereich auch ohne Zahl, sobald die Rolle
einen Wert hat). K3: `data-fixed=1` nach derselben Regel wie bei der Zahl (Domain-Ende = Rollenwert). Für ein
Minimum gibt es keine Rolle (`scale.fixedMin` bleibt die Zahl).

DAX-Beispiel (gleicher Maßstab für alle Visuals einer Seite, folgt den Slicern; Bezugsgröße mit `ALLSELECTED`):

```DAX
Skala Max Umsatz =
VAR _max =
    CALCULATE (
        MAXX (
            SUMMARIZE ( 'Umsatz', 'Region'[Region], 'Datum'[Monat], 'Datum'[Monat Sort] ),
            MAX ( MAX ( [Umsatz AC], [Umsatz PY] ), [Umsatz PL] )
        ),
        ALLSELECTED ( 'Region'[Region] ),
        ALLSELECTED ( 'Datum'[Monat], 'Datum'[Monat Sort] )
    )
RETURN
    IF ( NOT ISBLANK ( [Umsatz AC] ), _max )
```

Hinweise: Hat die Kategorie eine Sortierspalte (`sortByColumn`), muss `ALLSELECTED` beide Spalten nennen, sonst filtert
jede Visual-Zeile die Sortierspalte weiter und das Maximum gilt nur für die eigene Zeile. Das `IF ( NOT ISBLANK ( … ) )`
hält die Rolle leer, wo kein Ist steht: ein Measure, das in jeder Kombination einen Wert liefert, bringt sonst leere
Kategorien in die Abfrage (siehe DAX-Regel unter „Feld-Rollen“). Das Maximum muss über dieselbe Ebene laufen, die das
Visual zeichnet (hier Region × Monat für Small Multiples; ohne Kacheln reicht der Monat). Tests c1195 bis c1199 (Rolle wie
`fixedMax` bis aufs Byte, Vorrang über die Zahl, leere Rolle, größter Wert je Abfrage, `scaleVarMax`, Small Multiples,
Kappung, Wasserfall, Tabelle). Damals 1021 resjson-Keys je Sprache, heute 1068. Feld-Einführung (Startseite ohne Daten) und Hub nennen die
beiden Rollen bewusst nicht (Entscheidung 28.11.2026: die Seiten bleiben bytegleich).

*Vorlagen-Schlüssel.* `TPL_SINCE_158` heißt jetzt `TPL_LATER_KEYS` (gleiche Regel: ein Vorlagen-Schlüssel, der nach der
ersten Auslieferung der Vorlage dazukam, zählt nicht als Abweichung, solange er den Pane-Standard trägt; er wirkt beim
Neu-Anwenden). 1.60: C02 `stackHighlightMarks=arrowShare`, `restRowSort=rank`, `labels.restItalic=all`; C13
`varianceTagAt=zero`; C18 `multiplesSharedAxes=rowcol`; C23 `scatterPathDeltaXColor=emph`; C24 `multiplesSharedAxes=rowcol`,
`scatterTotalLayer=front`; C25 `labels.restItalic=all`.

*3a · Endspalte der Linie entzerrt (Fehlerkorrektur, Blatt 07C).* Keine Property. `declutterLineEnd()` läuft in
`renderChartBody` nach den R12-Beschriftungen und vor Kürzeln (`drawLineEndCodes`) und Abstandsmarkern: die Beschriftungen
der letzten Kategorie (AC/FC-Wert, Wert der Vergleichslinie `line-basis-label`, R12 `line-r12-label`; gesammelt in
`lnEnd`) werden in dieser Reihenfolge gegen die Marker dieser Kategorie (AC/FC-Punkt, PL-Quadrat bei Quadrat-Markern,
R12-Punkt) und gegeneinander geprüft, mit Glyphenkasten (0,72 Schrift über, 0,05 unter der Grundlinie, 1 px Abstand).
Trifft eine Beschriftung etwas, rückt sie auf ihrer Seite weiter (oben: höher, unten: tiefer), höchstens bis an den Rand
des Basis-Panels (sonst bleibt sie); eine R12-Beschriftung, die dieselbe Zahl wie die gezeichnete AC/FC-Beschriftung
trägt (Jahresende), entfällt stattdessen. Verschobene Texte tragen `data-moved="end"`, ihre Kästen in `lnLblBoxes`
werden nachgeführt, damit Kürzel und Abstandsmarker weiter ausweichen. Die R12-Beschriftungs-Funktion von `drawR12Line`
nimmt dafür einen dritten Parameter `onLabel(i, el)`. Ohne Kollision bleibt alles stehen: von allen Bestands-Stufen ändert
sich nur c762 (FC-Wert „2.077“ lag auf dem R12-Quadrat am Dez, steht jetzt darüber). Stufen c1200 (07C wie im Showcase,
1500 × 680: vorher lag „40,1“ von R12 auf dem PL-Quadrat; jetzt entfällt sie, keine Kollision mehr in der Endspalte) und
c1200b (gleiche Daten höher, nichts verschoben). Bilder `c1200-ende-vorher/nachher.png`, `c762-ende-vorher/nachher.png`.

*3b · `chart.scatterPathDeltaXColor`* (`ink` | `emph`, Standard `ink`, Gruppe „Scatter / Bubble“ nach `scatterPathDelta`,
sichtbar mit Zeitpfad und eingeschalteten Start-Ende-Abweichungen; Keys `Chart_ScatterPathDeltaXColor`,
`Desc_Chart_ScatterPathDeltaXColor`, `Enum_PathDeltaX_Ink`, `_Emph`). `emph`: Pfeil, Spitze und Zahl Δ X in
`sc.emphColor` (`chart.scatterEmphColor`, Standard #0064FF), Gruppe `scatter-path-delta` mit `data-color="emph"`; im
Hochkontrast Tinte. Δ Y unverändert. Vorlage C23 setzt `emph` (in `TPL_LATER_KEYS`). Tests c1201 (Farben, Standard,
Hochkontrast), c1201t (Vorlage schreibt den Wert), c1201b (Bestandsbericht C23 aus 1.59 ohne Chip und ohne Persist).

*3c · Kommentar am Jahres-Δ (Blätter 03A/03B).* `chart.yearComment` (Text, leer, Gruppe der Jahressäule nach
`yearColumnLabel`, sichtbar wie diese; Keys `Chart_YearComment`, `Desc_Chart_YearComment`) und im Kommentarspeicher
der Schlüssel `Gruppe¦\u0001Σ` (Steuerzeichen U+0001, `yearCommentKey(group)`; ohne Kacheln `¦\u0001Σ`). In `renderDeck` bekommt jede Jahressäule
(`cfg.yearPts`) den Text `Formatbereich · ✎ Speicher` und eine Nummer nach der höchsten Monatsnummer (bei Kacheln in
Kachelreihenfolge). `drawYearColumn` zeichnet `g[data-icd="year-comment"]` (`data-no`, `<title>` mit Nummer und Text)
mit `drawCommentMarker` im Jahres-Δ-Balken, sonst am Δ %-Pin, sonst in der Jahressäule; das Kommentar-Panel führt den
Eintrag als letzten. Im Kommentarmodus (`commentsPanel.editComments`, interaktiv) ist die Jahressäule anklickbar
(`openCommentEditor(p, e, keyOverride)`), Speichern schreibt `userComments["Gruppe¦\u0001Σ"]`. Ohne Text und ohne Eintrag
bytegleich; im Kommentarmodus trägt die Jahressäule `cursor: pointer`. Tests c1202 (Formatbereich, Nummer 2 nach Mär,
Marker im Δ-Balken, Panel), c1202s (Speicher plus Text), c1202e (Klick, Editor, Speichern). 1027 resjson-Keys je Sprache.

*4a · Kommentarnummer der KPI-Karte weicht dem Δ-Block aus (Korrektur).* Keine Property. `renderCards` merkt sich im
flachen Layout den Glyphenkasten des gezeichneten Δ-Blocks (`dBlock`: `refX` bis `refX + refLabelW + maxRefW`, erste bis
letzte Zeile). Läge die Nummer (rechts oben, `rEdge`, Grundlinie `y + pad + titleF`) darauf, rückt sie über den Block
(Grundlinie 2 px über dessen Oberkante), ohne Platz dort links neben den Block; der Text trägt dann
`data-moved="delta-block"`. Sonst unverändert. Fall: zwei flache Karten auf 800 × 96 mit Kommentar-Panel (vorher ① auf
„+2,6%“). Tests c1203 (verschoben, keine Überlappung), c1203b (560 × 96, nichts verschoben).

*4b · Titel endet vor dem Modus-Chip.* Keine Property. `drawTitleBlock` kürzt Titelzeilen (und die Botschaftszeile),
deren Glyphenoberkante über der Unterkante des Modus-Chips (Kommentar-, Struktur-, Vergleichsmodus; `modeChipLeft`,
vor dem Titel gezeichnet) liegt, bis 8 px vor den Chip; der Zeilenumbruch bleibt wie ohne Chip (die Grafik springt beim
Umschalten nicht). Ohne Chip (Lesemodus, Export ohne Interaktion) bytegleich. Gilt für alle Modi mit IBCS-Titel, nicht
nur KPI-Karten. Tests c1204 (Titelende vor dem Chip, „…“, gleiche Zeilenzahl), c1204x gegen c1204xr (Export gleich).

*K4 · `ibcsTitle.unitLine`* (Text, leer; Karte „ChartKitchen-Titel“ (bis 1.59 „IBCS-Titel“) direkt nach `show`; Keys `Title_UnitLine`,
`Desc_Title_UnitLine`). Die IBCS-Zeile „wer“ (Unternehmen, Segment, Konsolidierungskreis) über der KPI-Zeile, gleicher
Name und gleiche Rolle wie `titleBlock.unitLine` im P&L-Visual. `drawTitleBlock` zeichnet sie als
`text[data-icd="title-unit-line"]` (Schrift wie die KPI-Zeile, normal, Grundlinie `f1 + 2`) und schiebt KPI-Zeile und
Botschaft um eine Titelzeile (`round(1,25 · f1)`, bei Schrift 12: 15 px) nach unten; die Plotfläche wird entsprechend
niedriger. Die Zeile wird am Rand und vor einem Modus-Chip gekürzt, zählt für `titleRightX` mit (KPI-Knöpfe). Leer =
bytegleich. Test c1205 (Säulen, Referenz, KPI-Karten). 1029 resjson-Keys je Sprache.

*Small Multiples 1a bis 1e.* Alle Properties im Objekt `chart`, Gruppe „Small Multiples“ (1b: „Scatter / Bubble“),
Standard = wie 1.59. Enum-Listen in `localizeEnumItems` (dort fehlte in Commit b auch `scatterPathDeltaXColorItems`, jetzt
ergänzt). 1048 resjson-Keys je Sprache.
- **1a `multiplesSharedAxes`** (`off` | `rowcol`, nur Scatter im Formatbereich; Vorlagen C18 und C24 `rowcol`): das
  Raster setzt je regulärer Kachel `this.tilePos` (`firstCol`, `noneBelow`, `first`, `last`, gezählt über die Kacheln,
  die zeichnen: eine Scatter-Kachel ohne gültige Punkte zählt nicht; nicht für die große
  Kachel `multiplesHero` und nicht im Zoom). `renderScatter` zeichnet Y-Werte nur in der ersten Spalte, X-Werte nur in der
  untersten Kachel einer Spalte, den Y-Titel nur in der ersten und den X-Titel nur in der letzten Kachel; Achsenlinien und
  Tick-Striche bleiben. Der Platz der Beschriftungen bleibt reserviert: jede Kachel hat dieselbe Plotgröße und denselben
  Maßstab wie mit `off` (geprüft: alle Linien gleich). Weichen die Plotränder der Kacheln ab (große Blasen am Rand),
  zeichnet `render()` das Deck ein zweites Mal mit dem größten Rand je Seite (`scatterMg.force`, gesammelt in
  `scatterMg.seen`), nur bei einer Abweichung von mindestens 1 px (4 Kacheln, 12 Blasen: 5,6 ms ohne, 9,6 ms mit zweitem
  Lauf, `perf2\scatter-n9b.json`). Als zeichnend zählt eine Kachel nur mit einem Punkt innerhalb der Achsgrenzen
  des Decks (`sc.shared`), wie der Hinweis „keine Kategorie mit X und AC“. Marker `bg[data-shared-axes]` (`y`, `x`, `Y`, `X` = was die Kachel
  zeichnet). Offen: den reservierten Platz zurückgewinnen (gemeinsame Achsenspalte und -zeile am Rand des Rasters), und
  dasselbe für Säulen und Balken (13A).
- **1b `scatterTotalLayer`** (`back` | `front`, sichtbar mit Gesamtblase; Vorlage C24 `front`): mit `front` hängt
  `renderScatter` die Gruppe `scatter-total` nach allen Blasen ans Ende von `marks` (`data-layer="front"`,
  `pointer-events="visibleStroke"`: nur der Umriss nimmt Klick und Tooltip an). Füllung wie bisher (6 %, Segment 14 %).
- **1c `multiplesOrder`** (`rank` | `data`, sichtbar mit Top N): `data` übernimmt die Top N in Datenreihenfolge
  (`allGroups.filter`), die Rest-Kachel folgt; eine große Kachel (`multiplesHeroTile`) bleibt damit an ihrer Stelle.
- **1d `multiplesRestAgg`** (`same` | `sum` | `mean`, sichtbar mit Top N): `mRestAgg` (bei `same` = `multiplesAgg`)
  baut die Rest-Kachel; `aggOfTile(g)` liefert die Aggregation je Kachelart für die Genauigkeit (`meanTilePts`), die
  Ø-Basis der Rest-Kachel (Faktor bei Summe) und `data-agg` an `mult-tile` (Marker erscheinen auch, wenn nur
  `multiplesRestAgg` gesetzt ist).
- **1e `varianceTagAt`** (`title` | `zero`, Säulen und Linie mit Δ-Panel, Gruppe „Darstellung“; Vorlage C13 `zero`): `renderChartBody`
  reserviert rechts `varTagRoom` (breitester möglicher Text mit der größten Lupe `ΔBasis ×1000`, `ΔBasis %`, zweite Basis, Schrift 10 · k fett,
  + 8 px; in allen Kacheln gleich, auch in der Bezugskachel eines Nur-Δ-Decks (`varOnlyRef`), nicht neben der Jahressäule) und zeichnet die Kennung jedes Δ-Panels als
  `text[data-icd="var-tag"]` bei `bandEnd + 6` auf der Nulllinie statt des Paneltitels. Der Δ-Maßstab ändert sich
  nicht (K3-Marken gleich).
Die neuen Vorlagen-Schlüssel stehen in `TPL_LATER_KEYS`. **Gewollt geänderte Bestands-Stufe:** c930 (Vorlage C24 wird
in der Stufe frisch angewendet und setzt jetzt `scatterTotalLayer=front` und `multiplesSharedAxes=rowcol`; die Prüfung
erwartet die Gesamtblase jetzt vorn). Tests c1206 bis c1210.

*Stapel 2a bis 2d.*
- **2a `chart.stackHighlightMarks`** (`auto` | `arrow` | `arrowShare` | `none`, Gruppe „Darstellung“ nach
  `stackBlockShare`, sichtbar bei Balken mit Serie; Vorlage C02 `arrowShare`): `auto` = bis 1.59 (Pfeil `stack-hl-arrow`
  nur mit Blöcken und Stil Ellipse, Zeilenanteil `stack-row-share` nur mit Blockanteil). `arrow`/`arrowShare` zeichnen den
  Pfeil an hervorgehobenen Zeilen auch ohne Blöcke und in jedem Hervorhebungsstil; `arrowShare` zusätzlich den Anteil der
  Zeile an der Gesamtsumme (`rowSharesSane`: alle Zeilensummen ≥ 0, Summe > 0). `none`: weder Pfeil noch Zeilenanteil
  (Blockanteile bleiben). Grenze: unter einer längeren Nachbarzeile ist der Pfeil nur so hoch wie die Lücke; stehen die
  Zeilen enger als etwa 21 px (Lücke unter 6 px), entfällt er ohne Hinweis (gilt auch für den Pfeil am Segment).
- **2b Pfeil am Segment** (keine Property): steht eine Zeile nicht beim Namen in `chart.highlight` (`emphPlain`), aber
  eine gültige Segment-Adresse `Kategorie@Serie` (1.59) trifft sie, und Pfeile sind an (siehe 2a), zeigt der Pfeil auf das
  Ende dieses Segments, in jedem Hervorhebungsstil (außerhalb der Ellipse hebt die Adresse zusätzlich die ganze Zeile
  hervor); `segEnd`: ein negatives Segment endet links (Summe der negativen Segmente bis zu ihm). `data-series` am
  Pfeil; ohne Zeilenanteil. Wirkung auf 1.59-Berichte: Blöcke + Stil Ellipse + Segment-Adresse zeigen in `auto` jetzt
  den Segmentpfeil.
- **2c `chart.restRowSort`** (`end` | `rank`, sichtbar bei Balken mit Serie und Sortierung `ac` bzw. `series`; Vorlage C02 `rank`): `sortStackCats(…, restRank)`
  sortiert benannte Rest-Zeilen (`REST_ROW_RX`, auch die letzte Ebene im Block) auf ihren Rang; die aus Top N gebildete
  Rest-Zeile (`isRest`) bleibt unten. Nur Stapel.
- **2d `labels.restItalic`** (`all` | `name`, **Standard `all`**, Karte „Datenbeschriftungen“ nach `roundedZero`; C02 und
  C25 setzen `all` ausdrücklich): Notationskorrektur, in Stapelsäulen und -balken stehen bei Rest-Zeilen (`restRow(i)`)
  jetzt auch Segmentwerte, Zeilensumme, der Anteil in der Anteilsspalte und die Zahl im Summen-Panel kursiv (der Marimekko hatte das schon; Kommentar-
  Nummern bleiben aufrecht). `name` = wie 1.59. Andere Modi (Balken mit Top N, Tabelle) unverändert.
**Gewollt geänderte Bestands-Stufen (nur `font-style="italic"` an Zahlen der Rest-Zeile, per Token-Vergleich geprüft):**
c283, c286, c287, c288, c300, c835, c836, c837, c840, c843, c844, c846, c848, c852, c853, c960, c960L, c970, c970L, c971,
c971L, c974, c987c, c1134, c1134b, c1134c, c1151 (27 Stufen). Neue Vorlagen-Schlüssel in `TPL_LATER_KEYS`
(`stackHighlightMarks`, `restRowSort`, `labels.restItalic`). Tests c1211 bis c1214, nach dem Review c1235 bis c1239.
1062 resjson-Keys je Sprache (damals). Jahreskommentar (3c): Schlüssel `Gruppe¦\u0001Σ` (Steuerzeichen, kein
Zusammenstoß mit einer Kategorie „Σ“); bei kurzem Jahres-Δ-Balken steht der Marker auf der Gegenseite der Zahl, ragte er
dort aus dem Δ-Panel, in der Jahressäule.

*Teil 3 · Zertifizierung.* Übernommen per `cherry-pick -x` aus `claude/ck-zertifizierung-d2ddd4`: Lizenzkopf,
`rerender()` mit try/catch, Matrix-Formeln je Zeichnung gemerkt, Zeilenformat-Dezimalen ≤ 10, keine negativen/NaN-
SVG-Größen, `pctFmtCache` (Intl.NumberFormat je Gebietsschema und Dezimalen). Keine Bühne des Harness ändert sich.
Nach dem Review: `rerender()` ruft `rerenderPass()`; eine Ausnahme setzt `lastRerenderError` und
`data-icd-error="rerender"` am SVG, setzt Zoom (`zoomGroup`) und Vergleich (`compareActive`, `compareCats`) zurück und
zeichnet einmal neu; `update()` löscht beides. Der Harness prüft am Ende, dass keine Stufe die Marke trägt (Test c1231
erzwingt den Fehler). Grenze: zurückgesetzt werden nur Zoom und Vergleich; ein Fehler aus einem anderen Zustand
(Sortier-, Kumulations-Chip, Drill) scheitert auch im zweiten Lauf, die Marke bleibt. `el()`: nicht endliche Zahlen werden nur in `GEOM_ATTRS` (x, y, x1 bis y2, cx, cy, width, height,
r, rx, ry) zu 0, jedes andere Attribut entfällt dann; negative Größen (`SIZE_ATTRS`) weiter 0. `zeroKey`-Merkspeicher:
`memoOk` prüft das Format ohne Literale (Anführungszeichen, eckige Klammern, maskierte Zeichen), Exponent nur als
`E+0` bzw. `e-0`.

*B4 · Kategorien-Deckel der zeichnenden Modi.* Keine Property. `DRAW_CAT_CAP = 5000` (neben `FETCH_MAX_ROWS = 30000`).
`capDrawGroups(groups, time)` läuft in `renderDeck` direkt nach dem Block „cumulative (YTD) view“, also nach Kumulation,
R12/Periodenspalten, Σ-/Ø-/Rest-Kacheln, Ø-Basis (`applyAvgBasis`), Ausnahmefilter und Top N; nicht für Tabelle, GuV,
Scatter und Daten mit Zeilentyp. Gedeckelt wird erst ab `DRAW_CAT_CAP + 2` = 5.002 verschiedenen Kategorien über alle
Kacheln (bei 5.001 bleibt alles, kein „Rest (1)“). Eine gemeinsame Auswahl für alle Kacheln:
- Zeitachse: `capTimeAxis` aus `parseData` (die unterste Kategorie-Ebene, die `p.cat` bildet, hat `Date`-Werte oder
  `looksLikeTime` trifft die Mehrheit ihrer Beschriftungen; eine Hierarchie Jahr › Kunde ist keine Zeitachse), zusätzlich
  jede kumulierte Sicht. Die letzten 5.000 nach `capTimeKey` (Zeitstempel bei `Date`-Werten einer Ebene, sonst
  `periodKey(Ebenen mit Leerzeichen)` für alle Kategorien derselben Art: Datum, Jahr, Quartal, Monat, KW), sonst nach
  `mergeAxisOrder` (Kachel mit den meisten Kategorien, fehlende Kategorien der anderen hinter ihrem Vorgänger). Ohne
  Rest und ohne Ausnahmen für markierte Kategorien. Hinweis `Load_DrawCapTime` („Letzte {0} von {1} Perioden gezeichnet“).
- sonst: Rang je Kategorie = Σ |`value ?? pl ?? fc`| über alle Punkte und Kacheln, Gleichstand nach Datenreihenfolge.
  Reihenfolge der Auffüllung bis 5.000: (1) `isRestRow` (benannte Rest-Zeilen, Sammelzeile des Ausnahmefilters) und
  Hervorhebungen (`listWithFlag(stripEmphRays(chart.highlight), "emphasize")`, Adressen `Kat@Serie`, `Kachel|Kat`, auch
  der Blattname bei Hierarchien), (2) Kategorien mit Kommentar, (3) alle übrigen, jeweils nach Rang; auch (1) und (2)
  werden so gekappt. Eine Top-N-Rest-Zeile („Rest (n)“ mit `isRest`) nimmt den Deckel-Rest auf (eine Zeile, Zahl
  addiert). Kopf-Kategorien behalten alle Punkte in Datenreihenfolge; der Rest wird je `stackSeries` und `sfKind` mit
  `aggregateTail` zu „Rest (n)“ am Ende (n = Zahl der Kategorien). Hinweis `Load_DrawCap`.
`this.drawCap = { shown, total, time }` nur, wenn wirklich gedeckelt wurde; `drawLoadState` setzt die Zeile über eine
Lade-/Obergrenzen-Zeile (gleiche Farbe, Abstand 3 px), in jeder Ansicht. `applyTopNStacked` und `stackLayout` nutzen
Maps/Sets (vorher quadratisch: Stapel 10.000 × 3 brauchte 23 s), Ausgabe unverändert. Dazu im `buildFormatter` ein
Merkspeicher für Beschriftungen, die auf null runden (`zeroKey`). Grenzen: Zählung über die Vereinigung der Kategorien
(6 Kacheln × 5.000 bleiben ungedeckelt); mit Stapelblöcken steht die Deckel-Rest-Zeile außerhalb der Blöcke; auf der
Zeitachse rechnen Titel-Σ und Jahressäule über die gezeichneten Perioden. Messung wie `belege\03-performance.md`:
(Nachladen bis 30.000, Zeit bis zum nächsten Bild, Dateien `perf2\repro-b4n-1.json` und `-2.json`): Säulen 0,87 bis 0,91 s, Balken 0,92 bis 0,95 s, Linie 0,80 bis 0,83 s, KPI-Karten 0,81 s, Tabelle 0,53 bis 0,54 s; Stapelsäulen 10.000 × 3 0,66 bis 0,67 s und Stapelbalken 15.000 × 2 0,58 bis 0,61 s für ein `update()` bei 800 × 400 (`perf2\stack-b4n-1.out`, `-2.out`; vorher 23 bis 34 s). Auf einem belasteten Rechner lagen dieselben Läufe bis 3,6 s (`perf2\repro-capA.json`, `repro-cmp.json`); vorher 6 bis 10 s. Gewollt geändert: c211 (30.000 Zeilen, 5.000 + Rest und zwei Hinweiszeilen). Tests c1220
bis c1220s, c1223 bis c1223m (Zeitachse, Small Multiples), c1224 (Stapel 10.000 × 3 mit Zeitgrenze), c1225 (Serien),
c1226 (YTD), c1227 (Top N), c1228 (Σ-Kachel), c1229 (Betrag, feste Kategorien), c1230 (5.001), c1241 bis c1244
(versetzte Kacheln, Achsenreihenfolge, Jahr › Kunde, absteigende Daten, Kommentar überall, Flag emphasize, Top N 5.500,
`periodKey`). 1068 resjson-Keys je Sprache.

*Dichte Kategorienachse.* `labelPredicate(…, isCategory = true, hlAt)` für Säulen-Achsen, nur wenn das Band schmaler als
`textWidth("000…")` ist (alte Regel: höchstens zwei Zeichen); breitere Bänder bleiben beim 1.59-Pfad (Rand, Extremwerte,
Stufe c1250 bytegleich mit 1.59). Dann ab k > 4 Kategorien je Beschriftung
(k aus der geschätzten Textbreite und der echten Bandbreite, nicht auf 1 px geklemmt) jede k-te Beschriftung ab der
letzten, als `CatPredicate` mit `catSpan = k` (Breite an den 24 längsten Beschriftungen gemessen), die letzte Periode
immer, die Beschriftung davor `catSpanEnd` Bänder entfernt; hervorgehobene Kategorien (`hlAt`) voll, ausgedünnte Nachbarn
näher als 1,5 × die breiteste Beschriftung entfallen, die Hervorhebung selbst wird nie ausgelassen (`thinnedLabelX(…, force)`
klemmt sie bündig an den Rand); Beschriftungen höchstens so breit wie die Region (breiter: gekürzt); `drawCategoryLabel(…, span, spanEnd)` gibt ihr `step · span − 2` Platz;
`thinnedLabelX` setzt sie mittig, bündig an den Rand, den sie schneiden würde (wenn sie den Nachbarn freihält), sonst
entfällt sie. Mehrjahres-Säulen, Fläche sowie Bestand und Fluss nutzen dieselbe Hilfsfunktion. Vorher: Rand und Extremwerte, auf eine Bandbreite gekürzt.
Aufrufer: `renderChartBody` (Säulen, Linie), Stapel, Pareto, Wasserfall, Fläche, Bestand & Fluss. Der Deckel-Hinweis
bekommt eine eigene Zeile (`capRowH` in `renderDeck`, Diagramm und Fußzeile rücken hoch; mit der Zeilengrenze
`selfCapped`/`hostCapped` zwei Zeilen). Geändert: c16, c95, c101,
c103, c208, c208b, c209, c210, c210b, c211 (nur dort standen Ein-Zeichen-Beschriftungen). Tests c1250 bis c1259.
Fehlerkorrektur B1: `emphRowVal` nimmt bei einer Stapelzeile mit einem beschrifteten Segment dessen Wert auf
(eigenes Ziel mit `seg: true` neben dem Ziel der Summenbeschriftung; nicht im 100-%-Stapel, dort bleibt die Summenspalte).
Zeitachse über Ebenen: jede obere Ebene muss Zeit sein (`levelTime`) oder Quartalsnamen tragen bzw. unter einer
Zeitebene Monats- und Tagesnummern (`looseTime`); ein `Date`-Blatt liefert seinen Zeitstempel auch unter anderen Ebenen.
Tests c1260 bis c1262, c1250 mit Prüfung der vier 1.59-Beschriftungen.

*Namen ohne „IBCS“.* Nur Texte: Anzeigenamen (`Card_IbcsTitle` „ChartKitchen-Titel“, `Card_Colors` „Farben“,
`Title_Show`, `Enum_Orientation_Table`/`_Pnl`, `Chart_Template` „Chart-Vorlage“), Oberfläche (`Hub_*`, `Tour_1_B`,
`Tour_2_B`, `Tour_11_B`, `FI_Hint`, `FI_NotTitle` „Szenario-Notation“, `Start_Sub`, `Start_T2`, `ChipTip_WfBreakOn`)
und Beschreibungen, in denen IBCS als Bezeichnung stand („(IBCS)“ wird „(angelehnt an IBCS)“). Verweise auf
IBCS-Blätter bleiben. Englische Rückfalltexte in `visual.ts`, `settings.ts` (auch Platzhalter der Botschaftszeile)
und `capabilities.json` gleichgezogen. Property-, Objekt- und Key-Namen unverändert (`ibcsTitle`, `Card_IbcsTitle`).
Bühnen mit geändertem Text (nur Text, per Ersetzungsvergleich geprüft): Start-Hub, Tour, Feld-Intro, Achsenschnitt-
Chip (c149 bis c155, c203 bis c236, c263 bis c274b, c566, c610, c735, c763, c784, c867 bis c877c, c919, c990 bis c999,
c1051 bis c1053, c1084, c1097, c1121, c1143, c1165b, c1201t, c1201b, c1202e, c1204, c1204r; 66 Stufen).

*`emptyState.showDocsButton`* (bool, Standard `true` nur in `settings.ts`, Karte „Leer-Zustand“ direkt nach `mode`;
Keys `Empty_ShowDocs`, `Desc_Empty_ShowDocs`): `drawHubFooter` zeichnet die Pille `hub-docs` nur, wenn
`canLaunchDocs()` und der Schalter an ist; `visual.ts` liest `.value` ohne eigenen Rückfallwert. Die Stable-Fassung
überlagert den Standard per `tools/cert-overrides.json` › `settingsDefaults` (`showDocsButton` = `false`); das
Sync-Skript sucht `name: "showDocsButton"` und ersetzt das erste `value:` im Block, daher keinen zweiten Eintrag
dieses Namens und kein „value:“ in der Beschreibung. Tests c1222, c1222t, c1222s. 1065 resjson-Keys je Sprache.

**Neu in 1.59 (Ellipse an Einzelelementen, 27.11.2026):**

*Property.* `chart.highlightTarget` („Ellipse um“: `all` | `value` | `delta` | `deltaPct`, Standard `all`, Gruppe
„Daten & Zeit“ hinter `highlightStyle`, im Formatbereich nur bei `highlightStyle=ellipse`), `cfg.emphTarget` (null =
alle Zahlen wie 1.58). Rollen der Zahlen: Tabelle AC (`value`), Δ-Spalte der ersten Basis (`delta`), Δ%-Spalte, Δ%-Zahl
und Pin-Beschriftung (`deltaPct`), AC-Summe der Σ-Legende (`value`); Säulen, Balken und Linie Wertlabel bzw. Punktwert
(`value`), Δ-Panel und Brückenbaustein der ersten Basis (`delta`), Pin-Beschriftung der ersten Basis (`deltaPct`);
Jahressäule Wert, Jahres-Δ, Jahres-Δ %; Stapel: Stapelsumme über der Säule bzw. am Balkenende, Zeilensumme im Σ-Panel
und in der Summenspalte des Marimekko (`value`), Segmentwerte und Kanalsummen der Σ-Zeile (`value` mit `seg`);
integrierte Brücke Monatswert (`value`), Monats-Δ (`delta`), Monatspin (`deltaPct`, steht außerhalb der Monatsgruppe,
über `emphExtra`); Bestand und Fluss Bestandszahl (`value`, ohne Rückfall auf die Netto-Zahl); gestapelte Fläche
Periodensumme (`value`); Serienlinien das Δ am Linienende (`delta`); kumulierte Linie der Abstandsmarker der Kategorie
(`gap-marker`, `delta`, Blatt 07C); Scatter-Zeitpfad Δ Y der hervorgehobenen Einheit (`delta`, 07D); Differenzmarker
Δ vor der Klammer (`delta`) und Δ % in der Klammer (`deltaPct`, Teilbereich des Textes, 01A). Gibt es ein Ziel in
einem Modus nicht, entfällt die Ellipse (kein Rückfall auf alle Zahlen); Scatter-Marker (`mark`) nur mit `all`.
Nicht markiert und daher ohne Ellipse bei `value`/`delta`/`deltaPct`: zweite Basis (Δ2, Δ2 %), PY/PL-Spalten der
Tabelle, Wasserfall, Kategorie-Brücke, GuV-Statement, Matrix, Pareto, Dumbbell, Slope, KPI-Karten.

*Technik.* `tagEmph(el, role, seg?, sub?)` legt die Rolle in `emphTags` (WeakMap, kein DOM-Attribut); `ellipseTargets`
tragen optional `role`, `seg`, `texts`, `strict` und `addr`, `pushEmphTarget()` legt solche Ziele an. `drawEmphEllipses`
nimmt bei gefilterten Zielen nur Texte mit passender Rolle (Segmentziele nur `seg`, Rollenziele nur nicht-`seg`;
`strict` ohne Rolle: jede markierte Zahl), mit `sub` nur den Zeichenbereich (`getExtentOfChar`). Gefilterte Ellipsen
tragen `data-target` (Rolle oder `all`) und bei Adressen `data-addr` (`seg`, `tile`, `sum`, `ray`). Der Weg „Name
gelistet und `all`“ ist unverändert: gleiche Attribute, gleiche Reihenfolge, SVG bytegleich zu 1.58.
`drawEndLabel`/`drawEndLabelAt` geben jetzt den Text zurück.

*Adressen in `chart.highlight`.* `parseEmphAddr(raw, bekannt, Σ-Namen)` (exportiert), `cfg.emphAddr`. Einträge wie bisher
mit Komma getrennt; ein Komma zwischen Ziffern nach `Strahl:`/`ray:` ist das Dezimalkomma. Ein Eintrag, der eine
Kategorie, einen Ebenennamen, eine Serie oder eine Kachel der Daten exakt benennt, bleibt ein Name (Kategorie „A@B“
oder „Σ“ wie bisher). `cfg.highlight` ist bis auf die `Strahl:`-Einträge unverändert: `stripEmphRays()` nimmt sie vor
`listWithFlag` heraus (vorher wäre „Strahl:0,70“ als „strahl:0“ und „70“ gelistet). `splitEmphList()` schützt ein
Komma zwischen Ziffern hinter `Strahl:`; `emphRayValues()` liest „0,70“, „0.70“, „70%“, „1.250,5“; eine einzelne
Dreiergruppe („1.250“) gilt in beiden Lesarten, die Anzeigegenauigkeit entscheidet; sonst unbekannt.
- `Kategorie@Serie` (genau ein `@`): nur das Stapelsegment (`emphSegHit`, in `attachInteraction` über
  `p.stackSeries`); auch Differenzmarker mit `@Serie`. `emphAddrOf` behält nur Adressen, deren Kategorie (voller Name der Stapelzeile) und Serie in den Daten zusammen vorkommen; andere entfallen still.
- `Kachel|Kategorie`: nur in der Kachel, deren Name (lower case) `this.emphTile` trägt; `renderCell` setzt den Wert
  je Kachel (Wrapper um `renderCellRaw`), also auch Σ-, Ø- und Rest-Kachel über ihren Titel. Mit `all` alle Zahlen wie
  1.58, nur mit `data-target`/`data-addr` (Bestand und Fluss, gestapelte Fläche: dieselbe Zahl wie 1.58 über den markierten Weg).
- `Σ`, der Text von `chart.yearColumnLabel` oder (Entscheidung 27.11.2026) von `chart.stackTotalLabel`: Jahressäule (`drawYearColumn`), Σ-Zeile der Tabelle, Σ-Zeile der
  Stapelbalken samt Gesamtsumme im Σ-Panel bzw. in der Marimekko-Summenspalte (die Gesamtsumme „= 3.733“ ohne „= “),
  integrierte Brücke: Jahressumme (`value`), Netto-Callout (`delta`), Jahrespin (`deltaPct`).
- `Strahl:0,70` bzw. `ray:0.70`: Beschriftung des Quotenstrahls, Vergleich über `scatterRatioText(k, "")`; zählt als
  `value` (mit `delta`/`deltaPct` keine Ellipse).
`isEmph` kennt die Kategorien der Adressen: `Süd|Jun` → Jun nur in Süd (beide Stile), eine gültige Segment-Adresse
`Dez@Software` → Dez nur im Stil band (Band und fett wie „Dez“); im Stil Ellipse bleibt die Kategorie unmarkiert und nur
das Segment wird umkreist. Fläche, Bestand & Fluss, Abstandsmarker und Differenzmarker fragen `emphPlain` bzw.
`emphTileHit` (kein Rückfall auf die Kategorie einer Segment-Adresse; die Fläche hat kein Segmentziel). Der
Scatter-Zeitpfad umkreist Δ Y nur für eine gelistete Einheit; ein einzelner Pfad ohne Serienfeld nur, wenn eine
seiner Perioden gelistet ist. `Σ` und `Strahl:` wirken nur mit Ellipse. Unbekannte Adressen entfallen still.
**Verhaltensänderung für Bestandsberichte:** bisher wirkungslose Texte (`Σ`, Text von `yearColumnLabel` oder
`stackTotalLabel`, `Kachel|Kategorie`, gültiges `Kategorie@Serie`, `Strahl:`) wirken jetzt (mit Ellipse bzw. band, wie
oben). Namenslisten unverändert.

*Ellipsen-Geometrie (nur gefilterte Ziele).* Pro Zahl (und Teilbereich) höchstens eine Ellipse, sobald ein gefiltertes
Ziel beteiligt ist (Tabelle „Σ Total, Σ“: drei statt sechs; zusätzlich lässt die Tabelle das Σ-Ziel aus, wenn die
Σ-Zeile schon per Name gelistet ist); Paare rein alter Ziele bleiben wie 1.58. Die Ellipse rückt in den Viewport
(`viewW`/`viewH`, 1 px Rand), etwa Δ % am rechten Tabellenrand oder ein Strahl-Label an der Kante. Das Netto-Callout
der integrierten Brücke trägt `emphCapsule` (Pille), `capsuleEllipse()` legt die Ellipse mit 4 px Abstand um die Pille.
Kompakt-Kachel: das farbige zweite Label ist `deltaPct` (ohne Δ % `delta`).

*Grenzen.* `Kachel|Σ` und `Kachel|Kategorie@Serie` nicht unterstützt (ohne Wirkung). Zweite Basis ohne Rolle
(Backlog). Hierarchische Kategorien im Stapel: die Segment-Adresse nennt den vollen Kategorienamen der Stapelzeile (`p.cat`), ein Ebenenname allein gilt nicht.
`splitEmphList` schützt jedes Komma zwischen Ziffern hinter `Strahl:`: „Strahl:0,70,2025“ ist eine Zahl, beide Einträge
bleiben ohne Wirkung. Agenten schreiben deshalb `Strahl:0,70, 2025` (Leerzeichen), `ray:0.70` oder den Strahl zuletzt.
Kategorien, deren Name mit `Strahl:`/`ray:` beginnt, sind per Name nicht hervorhebbar (Ausnahme vom Namensvorrang).
Name und Segment-Adresse derselben Kategorie (`Dez, Dez@Software`): der Name gilt, mit `value` also nur die Summe.
Ränder: läuft eine Beschriftung schon über den Rand (sehr schmale Balken), rückt ihre Ellipse bis zu ~20 px nach innen
und kann einen Nachbarwert schneiden.

*Vorlagen.* C14 `highlightTarget: "delta"`, C15 `"deltaPct"`, C16 `"value"` (wirkt mit `highlightStyle=ellipse`).
`highlightTarget` steht in `TPL_SINCE_158` (Bestandsberichte mit angewandter Vorlage bekommen keinen ↺-Chip, solange
der Wert `all` ist); ein Vorlagenwechsel setzt es über `templateDefault` auf `all` zurück.

Tests c1123 bis c1154 (Block `CK159`), Export-Parität `ELLIPSE_CASES` in `test/export-cases.js` (Tabelle, Stapel-Σ,
Jahressäule, Kachel; Export und interaktiv umkreisen dieselben Zahlen). 1015 resjson-Keys je Sprache
(`Chart_HighlightTarget`, `Desc_Chart_HighlightTarget`, `Enum_HlTarget_All`, `_Value`, `_Delta`, `_DeltaPct`;
`Desc_Chart_Highlight` nennt die Adressen). Hash aller 1044 Bestands-Stufen gleich.

**Neu in 1.58 (Welle 1 aus dem Template-Prüfstand: Notation und KPI-Karten, 25.11.2026):**

*1/2 · Pinköpfe szenariocodiert.* `pinHeadScen(cfg, "ac" | "fc" | "pl")` liefert die Kopf-Attribute: AC `fill = cfg.ink`,
FC `fcMarkFill(cfg)` mit Tintenrand 1, PL `cfg.paper` mit Tintenrand 1,2; jeweils `data-pin` = Szenario. Die
Abweichungsfarbe (gut, schlecht, unwesentlich grau) steht nur noch am Stiel, Stielbreite `PIN_STEM_W` = 2 (wie die
Tabelle; Wasserfall-Stufe `max(2, 1,4 · k)`). `pinHeadR(r, Länge)` kappt den Kopf auf `max(2, min(r, Länge − 3))`,
damit kurze Pins mindestens 3 px farbigen Stiel zeigen. Bleibt weniger (Länge < Kopf + 3), färbt `pinLabelInk(cfg,
Länge, Kopf, Stielfarbe, Text)` die Δ%-Beschriftung des Pins in der Abweichungsfarbe (nicht bei grauem Stiel, nicht im
Hochkontrast, nicht mit `variance`, nicht wenn der gedruckte Text null liest, `Visual.zeroText`); die Beschriftung ist
das nächste Element hinter dem Kopf (Prüfung `colourShown` in c1063 bis c1065).
Runde 3: `chart.pinHeadColor` (`scenario` | `variance`, Standard `scenario`, Gruppe „Darstellung“ hinter `pinStyle`,
nicht bei Scatter, Bestand & Fluss und Serienlinien), `cfg.pinHeadVar`. `pinScen(cfg)` = weder Hochkontrast noch
`variance`: nur dann Kopf gekappt, Stiel 2 px, farbige Kurz-Pin-Beschriftung. `pinHeadScen(cfg, scen, Farbe, Strich,
ac?)` gibt mit `variance` den farbigen Kopf (FC über `fineHatch(cfg, Farbe)`), sonst die Szenario-Kennung; `ac` hält
einen bisher dunklen AC-Kopf bytegleich (Tabelle, Brücken, GuV). Aufrufer zusätzlich: Integrierte Brücke, Kategorie-Brücke
(waagerecht und senkrecht, FC-Zeilen jetzt schraffiert), GuV-Statement (Stil `hatched` fein schraffiert); alle mit
unverändertem Hochkontrast-Zweig. `fineHatch(cfg, Farbe)`: feines Muster je Farbe (`cfg.patMark` + Farbcode, AC-Farbe
= `cfg.patMark`), `fcMarkFill(cfg)` ist `fineHatch` in AC-Farbe; die FC-Marken der Serienlinien (C22) nutzen es in
Serienfarbe. Aufrufer: rel- und rel2-Pins in `renderChartBody` (Säulen,
Balken, Linie; Plan gegen Plan behält `data-icd="var-plan"`), Δ%-Stufe des Wasserfalls (`tierPts[i].isFc`),
Jahressäule (`anyFc` = `isFc` oder `fcPart`), Δ%-Kopf der Tabelle (FC fein schraffiert, AC bytegleich, Kopf gekappt).
Alles über `pinHead(…, cfg.pinStyle, …)`, also für runde und eckige Köpfe gleich (`chart.pinStyle`, Standard `auto`,
unverändert). Hochkontrast bleibt in allen Zweigen wie bisher (gut gefüllt, schlecht und FC hohl, Stiel 1,6 px, Kopf
ungekappt), weil gut und schlecht dort dieselbe Farbe haben; dort gibt es kein `data-pin`.
`fcMarkFill(cfg)` legt das feine Muster `cfg.patMark` (`icd-hatch-<id>-m`, Periode 2,4 px, Strich 1,3 in
`colors.ac` auf `cfg.paper`) beim ersten Gebrauch in `defs` an (Charts ohne FC bleiben SVG-gleich, ein Muster je
Render auch in Small Multiples). Das Säulenmuster `patId` (5 px) ließ Köpfe mit r 2,5 bis 4,5 leer oder als „⊘“
erscheinen. FC-Punkte von Linie, R12-Linie, Dumbbell und Slope nutzen dasselbe Muster, auch im Hochkontrast. Die
Quadrate von `lineMarkerShape=square` waren schon richtig (`lineSquare`). Der FC-Referenzpunkt der KPI-Trendlinie
nutzt ebenfalls `fcMarkFill` (c1066). Bekannt und alt (1.57 gleich): in sehr
flachen Small-Multiples-Kacheln kehrt sich die Δ%-Skala um, positive Pins zeigen nach unten (Backlog).

*3 · Δ-Achsen der Tabelle.* `renderTable` zeichnet die Achsen von `dbar`, `pct` und `d2bar` über
`varAxis(x, basis, avg, overBars)`: PY oder Ø-Basis wie bisher als graues 2-px-Rechteck (bytegleich), sonst
`drawBaseline(…, "bars")` in einer Gruppe `data-icd="table-var-axis"` mit `data-basis` (`plan` Doppellinie, `fcrev`
gestrichelte Doppellinie), alle im Hintergrund. Runde 3: an einer Doppellinie setzen die Δ-Balken mit `dOff`/`d2Off` =
2,2 px an (sonst 1 px wie bisher), negative mit `max(Länge, 1)`; der Papierstreifen über den Balken entfällt. Ein Δ
von genau null zeichnet an der Doppellinie keinen Balken. `fineHatch(cfg, Farbe, Periode)`: Periode 1,8 (Suffix `f`) für
Serienmarken bis 5 px; C22-FC-Marken im Hochkontrast hohl. `d2bar` folgt `this.basis2Mode`, auch unter der Ø-Basis (wie die Säulen-Panels;
unter Ø ist die zweite Abweichung heute ohnehin aus). Die Matrix (Mini-Δ-Balken je Block) ist unverändert.

*4 · Scatter.* `chart.scatterTypeTitle` und `chart.scatterScenarioTag` (bool, Standard aus, Gruppe „Scatter / Bubble“
nach `scatterTrendR2`, nur bei Scatter im Pane). Aus: kein Titelteil „Scatter · AC × X“, kein „(AC)“ hinter dem
Measure-Namen der Y-Achse (ohne Namen bleibt das Kürzel allein) und kein Szenario im automatischen IBCS-Titel
(`titleScenarios` gibt für Scatter dann leer zurück). Ist kein Paneltitelteil übrig, entfällt der Text; die Zeile
behält `titleH`, die Plotfläche ist gleich (c1016 gegen c1017). Standard aus gilt für alle Berichte (Entscheidung
24.11.2026); C09, C10, C18, C23, C24 setzen beide ausdrücklich `false`.

*5 · Technische Paneltitel.* `chart.panelTypeTitles` (bool, Standard aus, Gruppe „Darstellung“, sichtbar bei
`columns`, `bars`, `intwaterfall`), gelesen über `panelTypeTitlesOn()`. Aus: `renderStacked` ohne „AC · stacked“ und ohne
`Title_StackMekko`; bei gemischten Szenarien bleibt die Kürzel-Liste, bei 100 % (ohne Marimekko) „shares in %“.
`renderStackedArea` ebenso. Integrierte Brücke: „PY → AC/FC“ ohne `WfBridge_Title`, Faktor und Achsenschnitt bleiben.
Leerer Titel wird nicht gezeichnet, der Platz bleibt (Geometrie gleich, c1020 gegen c1021, c1024 gegen c1025).
Nicht betroffen: Pareto, Dumbbell (bewusst graue Kennung der Nicht-Kern-Typen), Wasserfall-Titel „PY → AC“,
Linien-Serien. Standard aus für alle Berichte; C01, C02, C05, C07, C25 setzen `false`.

*10 · Gerundete Null.* `labels.roundedZero` (`signed` | `plain`, Standard `signed`, nach `financeFormat`). Exportiert
`deltaSign(v, body, plain)` (Vorzeichen eines Δ-Texts aus dem unsignierten Text in Beschriftungsgenauigkeit; signed
gibt dasselbe wie die bisherigen Ternaries) und `Visual.roundedZeroPlain()`. Wirkt in `fmtSigned` (gibt bei plain die
Null aus `zeroAt` ohne Vorzeichen und ohne Finanzklammer zurück), `fmtPercent`, `ppText` von Tabelle und Matrix, dem
gerundeten Δ der Tabelle (`rf`), `ppT` und ganzzahligem Δ % von `renderPnlStatement` (mit plain auch ohne „±“), dem
Index-Δ von `renderLineSeries` und den Pp-Labels der Differenzmarker. Die KPI-Karten laufen über `fmtSigned`/
`fmtPercent` mit, wandeln das Ergebnis aber über `Visual.unsignZero` (gerundete Null immer ohne Vorzeichen,
unabhängig von `labels.roundedZero`); `deltaSign` und `roundedZeroPlain()` sind für eigene Texte exportiert, die Karten
nutzen sie nicht. **Alle Vorlagen** setzen
`"labels.roundedZero": "plain"` (eigener Merge-Eintrag `labels`; C18 schreibt damit drei Einträge: chart, scale, labels).
`TPL_SINCE_158` (`panelTypeTitles`, `scatterTypeTitle`, `scatterScenarioTag`, `labels.roundedZero`): in
`templateDeviation()` keine Abweichung, solange der Schlüssel den Pane-Standard trägt, damit Berichte mit schon
angewandter Vorlage keinen „↺ Zum Template zurück“-Chip bekommen. Achtung Tests: ein Host-Echo muss jetzt auch das
Objekt `labels` enthalten, sonst endet der Echo-Guard erst über die TTL.

Tests c1000 bis c1033 (Block `WELLE1`, Helfer über `window.__w1`) und c1040 bis c1062 (Block `WELLE1-REVIEW`):
Pixelprobe in `test/shot.js` für c1040/c1041 (Stufen-SVG 4-fach im Browser gerastert, jeder FC-Kopf braucht dunkle
Pixel; mit dem alten 5-px-Muster schlägt sie fehl), beide Kopfformen, kurze Pins, Dunkelmodus, Small Multiples mit
Re-Render, Export, Bestandsberichte ohne Chip, GuV-Statement, negative und Finanz-Null, Pp. Prüfungen an c600, c701.
Angepasst c278c, c829, c976 (schalten `panelTypeTitles` an), c959 (Paneltitel über „○“), `test/notation-cases.js`
Punkt 7, c262 (drei Merge-Einträge), c195, c222, c223, c229 (Echo mit `labels`). Runde 3: c1070 bis c1084, c868 und
c1010 angepasst. 1009 resjson-Keys je Sprache (`Chart_PinHeadColor`, `Desc_Chart_PinHeadColor`,
`Enum_PinHeadColor_Scenario`, `Enum_PinHeadColor_Variance`).

*KPI-Karten (1.58).* Keine neue Property. `renderCards` rechnet Texte und Zeilen aller Karten vorab (`cardModel`:
`fmtV`, `refText`, `readsZero`, `deltas`/`vals` je Label). Zeilenraster: `valKeys`/`deltaKeys` = Zeilen, die irgendeine
Karte hat (Werte zuerst; Δ in der Folge Basis, Basis 2, BM, mit Status-Basis Benchmark BM vorn); je Karte `rows` als
`CardRow` (`kind` `delta` · `plain` · `na` = „PY n.a.“ ohne Δ für eine fehlende Basis · `blank` = freier Platz, wenn
die Basis schon in der Wertzeile als n.a. steht). Flaches Layout (`flatLay`): eine Δ-Spalte für das ganze Band,
`refDx = pad + colW + 20k`, `colW` = breitester Titel (≤ 170k) oder Wert, gedeckelt auf die Breite, bei der jeder
Δ-Block passt, mindestens der breiteste Wert (`blockW` mit 5k Reserve). Ohne Brücke, Trend und Bullet (`rightFree`)
rückt der Block auf `min(w/2, w − pad − blockMax, base + 120k)`, nie links von `base`. Runde 3 (Stand B Punkt 8 und
Review M2): die Knöpfe haben eine eigene Zeile, entschieden in `renderCards` vor dem Raster: Titelzeile (`chipTop` =
`cardChipRowY` = 6, gesetzt in `render()` nur bei einem Band ohne Small Multiples, mit Titel und ohne aktiven
Modus-Chip), wenn `titleRightX` (rechtes Ende von Titel- und Botschaftszeile, aus `drawTitleBlock`) + 8k vor dem linken
Rand beider Knöpfe endet und die Zeile über der ersten Kartenreihe liegt. Runde 3b: Small Multiples setzen
`this.tileHead` je Kachel; `tile` = kompakte Knöpfe (14k, Schrift 9k) im Kachelkopf links vom ⤢, gezeichnet über
`pendingTileChips` erst in `drawTileHeader` (über der Klickfläche), `tileChipReserve` kürzt den Kacheltitel, die
Klickfläche ist `h − 1` hoch. Sonst eigene Kopfzeile (`strip`, `region` rückt um 18k + 4k), aber nur wenn
`cardHFor(h − strip) ≥ needH` (flach `max(52k, Titel + Wert + 16k)`, gestapelt `pad + Titel + Wert + Δ-Zeile + 17k`),
sonst `card`: kompakte Knöpfe in der Ecke der letzten Karte der ersten Reihe, `chipLeftNow()`/`chipEnd` wie bis Runde 2,
`rEdge` begrenzt rechts Brücke, Trend, Kommentarnummer, „+n Δ“ und den gestapelten Titel, `flatLay.clear` falsch →
`chipIcons` („↕“, „⚠“). `modeChipLeft` (aus `drawModeChip`) schiebt die Knöpfe links vom Modus-Chip, wenn sie auf
seiner Höhe liegen. Runde 3c: `cardFit(h, lead)` liefert `vF`, Abstand und `tight`/`noTitle` (Standard, eng mit 1 px,
Wert allein), flach vor `mkFlatLay` (`vFlat`, auch für `valueW`), gestapelt je Karte. `mkFlatLay(shortRel)`: `blockUnder`
nur über die Karten unter den Knöpfen (`underAt`), nach `chipIcons` erneut geprüft, dann `shortRel` (Δ ohne Δ %, `<title>`
mit vollem Text). Gestapelt in `card`: reicht der Wert an die Knöpfe, erst `chipIcons`, dann ohne Ausnahmeknopf.
`render()`: `cardModeBand` (KPI-Karten ohne Titel mit Modus-Chip) erhöht `topOffset` um 6 + 18k + 4k und setzt
`cardChipRowY = 6` → Platz `band`. `tileChipReserve` wird nach dem Ausweichen vor dem Modus-Chip gerechnet. „+n Δ“:
neben dem Block, wenn oben kein Platz ist oder die Knöpfe dort liegen; ohne Platz entfällt die Marke.
Marker `card-chip-row` (`data-place` = `title` | `band` | `tile` | `strip` | `card`, `data-icons`). Verdeckte Zeilen
(Stand B Punkt 12): `shownRows` je Karte, „+n Δ“ (`card-more`, `data-n`, `<title>` mit den Zeilen, getrennt durch „; “,
`aria-label`, interaktiv `tabindex`) über dem Δ-Block (flach, nie über dem Kartenrand) bzw. oben rechts (gestapelt);
`blank` zählt nicht, mit verdeckten Wertzeilen (`plain`) heißt die Marke „+n“. `refLabelW` gilt für alle
Karten; zwei Zeilen (`twoRows`) liegen in allen Karten auf `yMid − 2k` und `yMid + refF + 4k`. Gerundete Null:
`cardSigned`/`cardPercent` über `Visual.unsignZero` immer ohne Vorzeichen und ohne Finanz-Klammer (Produktentscheidung, keine Option); `Visual.zeroText` prüft nur die erste Ziffernfolge (Einheiten wie „tCO2“). Farbe, Pfeil,
Streifen und Tönung vom ungerundeten Δ wie bisher; `readsZero` macht eine Zeile nur neutral, wenn Δ und Δ% (fehlt,
n.a. oder 0,0 %) null lesen. Diagramm- und Tabellenlabels folgen `labels.roundedZero` (Standard `signed`, alle Vorlagen
`plain`), die Karten nicht. `cardMinus(t, v)`: nur
bei v < 0 ein Bindestrich am Anfang oder hinter einem Währungszeichen vor der Ziffer wird U+2212 (Kartenwert,
Referenzwerte, Trend-Beschriftung). Tests kpi58a bis kpi58r, Export-Zwillinge kpi58fx, kpi58lx, kpi58mx. Offen:
`fmtSigned` mit Ziffer in der Einheit (Altbestand).

**Neu in 1.57 (Backlog IBCS-Templates Teil 4, 22.11.2026):**

*B24 · Feste Spaltenzahl für Small Multiples (Blatt 10G).* `chart.multiplesColumns` (numeric, Standard 0, Bereich
0 bis 24, Gruppe „Small Multiples“ nach `multiplesTopN`, Keys `Chart_MultiplesColumns`/`Desc_Chart_MultiplesColumns`;
Pane: `visible = paneHasMultiples`, also auch bei Scatter). `multColumnsFixed(s)` rundet, ≤ 0 oder NaN = 0
(automatisch). Rasterzweig in `render()` (nach `heroOn`): mit fester Zahl `cols = clamp(fix, 1, rn)` statt
`ceil(sqrt(rn))` mit 220-px-Deckel; `cellW`/`cellH` folgen, damit auch `scatter.shared.refCell` (Blasenradius), der
Zoom (`kGrid` misst die feste Zelle), Bezugs- und Rest-Kachel. `rn` ist neben `multiplesHero` das Raster rechts der
großen Kachel. `heroSpanLayout`: mit fester Zahl einziger Kandidat `c = clamp(fix, spanCols ? 2 : 1, n)` (keine
Seitenverhältnis-Sperre, die Δ-only-Sperre bleibt und gibt dann null = bisheriges Raster mit fester Zahl); n + 1
Plätze bei c ≤ n heißt bei Säulen/Linie immer ≥ 2 Zeilen, Balken brauchen 2 Spalten (1 → 2). Marker `mult-grid`
(`data-cols`, `data-rows`, `data-fixed`, `data-span`) nur mit fester Zahl, sonst SVG-gleich. Rezept 10G:
`multiplesColumns=6`, `scatterMaxRadius=50`, 1920 × 1080. 994 resjson-Keys je Sprache. Tests c555 bis c561
(Helfer der B19-Stufen über `window.__b19`).

*B25 · Kein Zoom-Knopf in nicht interaktiver Ausgabe.* `drawTileHeader` zeichnet bei `!this.allowInteractions`
(`hostCapabilities.allowInteractions === false`, einmal im Konstruktor gelesen: Dashboard-Kacheln, nach Annahme des
Projekts PDF-/PowerPoint-Export und Abo-Snapshots, `test/export-cases.js`; nicht der Browserdruck) nur den Titel als
`<text data-icd="mult-title">` (gleiche x/y/Schrift, gekürzt auf `w − 12`), ohne `g[role=button]`, `tabindex`, ⤢,
Zeiger und Listener; vor dem Zoom-Zweig setzt `render()` dort `zoomGroup = null`. Interaktiv bytegleich.
`drawScatterLegend`: `tailW` (Breite von Hervorhebung, Teil und Σ) geht nur dann in `reserve`, wenn der Rest der Zeile
samt Tail nicht passt; bei „+n“ folgt der Tail (vorher fehlte er dort, schmale Kacheln liefen über den Rand).
`export-cases.js`: Blatt `bubblesMult` (`tiles`-Liste, prüft die Kacheltitel), `inspectExport` liefert `zoomBtn` und
`tileTitles`, Prüfung „kein Zoom-Knopf ⤢“ für jeden Export, gekürzte Texte je Kachel einmal erlaubt. Tests c562 bis
c564; Hash aller 867 Bestands-Stufen gleich.

*B24/B25 Review-Stand.* Weiche Untergrenze `MULT_MIN_COL_W = 110`: im Rasterzweig `cols = min(clamp(fix, 1, rn),
max(1, ⌊gridW / 110⌋))`, in `heroSpanLayout` `cFrom = min(wantC, max(minC, ⌊width / 110⌋))`; greift sie, liefert der
Zweig bzw. `span.floor` ein `MultColsFloor` (`fix`, `want`, `shown`, `w`), `drawColsFloorHint` zeichnet
`mult-cols-hint` (`data-want`, `data-shown`, Key `Hint_MultColumnsFloor` mit `{0}` Zahl, `{1}` px, `{2}` gezeigt) unten
rechts über der Fußzeile, nur mit `allowInteractions` und `viewMode !== 0` (wie der Marimekko-Hinweis), nicht im Zoom.
Große Kachel: `wantC = max(minC, min(fix, spanCols ? n + 1 : ⌈(n + 1) / 2⌉))`, `minC` 2 bei Balken sonst 1. Marker
`mult-grid` erst nach dem Zoom-Zweig, mit `data-floor` (gewünschte Zahl), wenn die Untergrenze greift.
`multColumnsFixed` steht jetzt vor `drawColsFloorHint`, das JSDoc wieder an `heroSpanLayout`. Legende: Gruppen rücken um
`textWidth(t.textContent)` vor (gekürzter Name), `fitTxt` kürzt Hervorhebung, Teil und Σ (auch die Szenario-Einträge
über `extra`) auf `width − 6 − x − 2r − 4`, unter 30 px entfällt der Eintrag; passende Zeilen unverändert. Tests c565
bis c575 (c574 mit 18 Legenden-Stufen `c574a` bis `c574f`, Zusatz `l` langer Name, `m` lange Measures); c558b erwartet
8 × 2. 995 resjson-Keys je Sprache. Offen und alt (nicht geändert): Zurück-Chip „← Alle Gruppen“ und sein
`aria-label` sind fest deutsch (`drawZoomBackChip`), Lokalisierung würde die Zoom-Stufen ändern; gemeinsame Achsen je
Zeile und Spalte für 10G (eigener Backlog-Punkt); einmal einen echten PDF-Export aus dem Service ansehen und hier
festhalten, ob ⤢ dort entfällt. Die erzeugte Tabellenzeile `multiplesColumns` trägt den Gedankenstrich des Generators
(Muster aller Zeilen, n5).

*B13 Teil 1b · Frei wählbare große Kachel (Blatt 13B, große Berlin-Kachel von 13C/13D).* `chart.multiplesHeroTile`
(Text, Standard leer, Gruppe „Small Multiples“, Key `Chart_MultiplesHeroTile`; Pane nur bei `columns`, `bars`, `line`
ohne Stack-Series, `waterfallStyle` und Serienlinien, auch unter `varianceOnly`). Unabhängig von `multiplesHero`;
Name trim + toLowerCase gegen `shown[].name` (Bezugs- und Rest-Kachel über ihren Titel). `heroSpanLayout()` (vor
dem Zoom-Zweig im Raster von `render`) liefert null (bisheriges Layout, SVG-gleich) bei leerem/unbekanntem Namen,
anderen Modi oder wenn eine Rasterkachel unter `varianceOnly` nicht Δ-only zeichnet (`varOnlyDrawn`); dann gilt
`heroOn` wie bisher (unter `varianceOnly` aus). Raster über n + 1 Plätze (Spaltenwahl im Review-Stand), große Kachel
in Spalte `hi % cols`, Zeile `min(⌊hi/cols⌋, rows − 2)` (Balken: zwei Spalten, Review-Stand), zwei Plätze belegt; übrige der Reihe nach in die freien
Plätze, Bezugskachel bei `multiplesTotalPos=last` auf den letzten freien. Domains je Kachel als Override:
`renderCell(grp, region, dom)` → `renderChart(…, { ...domains, ...dom })`; `domOf(gs)` rechnet `main` wie das Deck
(value/py/pl/fc/bm, B15-Linienspalten, `fixedMax`/`capMax`, `refLine`) und Δ-Domains (dual vereinigt, `fixedVarMax`).
Normal: große Kachel `main`/`abs`/`rel`/`abs2`/`rel2` aus eigenen Punkten, Raster aus allen anderen Gruppen. Δ-only: nur `abs`/`rel`, Raster über `shown` ohne große Kachel
und ohne `kind === "total"`; ist die große Kachel die Bezugskachel, kein Override. Angleich: `measure()` per
`measureScaleK` liest `this.lastPanelK` ({main, abs, rel}, gesetzt in `renderChartBody` nach dem `refOwn`-Block);
die Seite mit größerem k wird um f gestreckt (Verfahren und Prüfung im Review-Stand). Peer = erste Gruppen-Kachel ohne `kind`. `heroPeer` (Closure in `render`): die
Bezugskachel einer Δ-only-Ansicht misst ihren Peer (nicht die große Kachel) in `peerRegion` auf der Raster-Domain;
im Zoom ist `heroPeer` null (Peer auf der Zoomfläche wie bisher). Zoom: `kGrid` in eigenem Platz, Zoom auf der ungestreckten
Domain (`nat`, `regNat`). Testmarker `mult-hero` je Kachel (`data-role` hero/peer/tile, `data-group`, `data-kind`, `data-px-per-unit`
(Δ-only: Δ, sonst Werte), `data-px-per-unit-abs`, `data-px-per-unit-rel`, `data-col`, `data-row`, `data-rows`,
`data-x/y/w/h`). Rezept 13B: Rezept 13A ohne Top N, Gruppen in Blattreihenfolge + `multiplesHeroTile=Berlin`;
13C/13D zusätzlich `multiplesBasis=avg` + `varianceOnly`. Tests c533 bis c545 (Hash aller 756 Bestands-Stufen gleich).
967 resjson-Keys je Sprache (+2: `Chart_MultiplesHeroTile`, `Desc_Chart_MultiplesHeroTile`).
Offen: Top N sortiert nach Größe, die große Kachel landet dann vorn (freie Position nur über die Datenreihenfolge).
**Review-Stand (B13 Teil 1b):** `heroSpanLayout(…, orient, …)`. Spaltenwahl: `c` von 1 bis `⌊width/220⌋`, Zeilen
`⌈(n+1)/c⌉` (≥ 2, Balken `c` ≥ 2), Seitenverhältnis der Zelle 0,5 bis 4 (alte Regel `oldC` immer zulässig), unter
`varianceOnly` nur Zellen, die Δ-only zeichnen (Säulen Region ≥ 110 px hoch, Balken ≥ 240 px breit); Wertung
[leere Plätze, |c − oldC|, −c]. Balken: große Kachel `hero: 1 Zeile × 2 Spalten`, Spalte `min(hi % cols, cols − 2)`.
Domains je Seite für `main`, `abs`, `rel`, `abs2`, `rel2` (Δ-only `abs`, `rel`), `hNat`/`rNat` ungestreckt. Nulllinie
(m4): `aligned` = `main` (normal) bzw. `abs`/`rel` (Δ-only), wenn die große Kachel nach unten in die kleine passt;
gestreckt wird dann nur oben, die untere Grenze so, dass |lo| + 2 % der Spanne der kleinen gleicht (`makePanelScale`);
braucht die große Kachel selbst mehr Platz, fällt `aligned` weg. Fits normal: `main` (streckt `main`, `abs`, `abs2`
gemeinsam), `abs` (`abs`, `abs2`), `rel` (`rel`, `rel2`); Δ-only: `abs`, `rel`. Je Fit Klammersuche auf dem gemessenen k
(Sekante auf 1/k in der Klammer, sonst Bisektion, jeder dritte Schritt Bisektion, bis 16 Schritte, Toleranz 2e-4),
gesetzt wird das beste gemessene f. Bis zu vier Durchgänge; je Durchgang `deckZoom` = kleinerer der natürlichen
Δ-Zooms beider Seiten (`lastPanelK.zoom`, nur bei Gleichmaßstab-Aufteilung, `sameUsed`), als `this.spanZoom` an
`splitPanelsSameScale(…, forceZoom)` → `sameScaleSplit(…, forceZoom)` für alle Kacheln. `measure(side, dom)` mit
Cache (Seite + JSON der Domains + Zoom). Schlussprüfung: Werte, Δ, Δ % beider Seiten (wo beide zeichnen) auf 1e-3,
sonst `null` (bisheriges Raster); als große Bezugskachel im Δ-only entfällt der Vergleich. `mult-hero` zusätzlich mit
`data-cols`. Tests c546 bis c554 (Repro A bis D, m1 bis m6), unabhängige Messung über `hbIndep` (Säule, Balken,
Δ-Balken, Pin, Linie; ΔØ exakt aus den Daten). Fuzz des Reviews 1488 Fälle: 0 ungleich, 1 Rückfall (Δ-only-Balken mit Δ und Δ %, 14 Gruppen, 1100 × 560). Nicht
umgesetzt (n5, außerhalb des Auftrags): Jahre an jeder zweiten Kategorie, Kachelrahmen, Führungslinien nur an
beschrifteten Kategorien, „ΔØ“ rechts an der Nulllinie.

*B20 · Marimekko (nach IBCS-Blatt 02F).* Objekt `chart`, Gruppe „Darstellung“: `stackThickness` (`equal` | `total`, Standard `equal`, Keys `Chart_StackThickness_Equal`/`_Total`) und `stackShareColumn` (bool, Standard false), beide im Formatbereich nur bei `orientation=bars` mit `stackNormalize=pct100`. Wirkung: `cfg.stackMekko` nur bei gestapelten Balken mit wirksamem 100 % (`stackNormOk`, keine negative Zelle) und `total`; `cfg.stackShareCol` bei 100-%-Balken. Beide bleiben ohne Option ungesetzt (kein neuer Zweig, SVG-gleich). Keine neue Rolle, Summen, Anteile und Dicken rechnet `renderStacked` je Kachel. Geometrie: `layout()` liefert `slotY(s)`, `slotH(s)`, `barW(i)`, `rowH(i)`; bei `equal` exakt `bandStart + s * step`, `step`, `slotW` (Hash aller 701 Stufen gleich, Commit 089e8f4). Bei `total`: `H = n · step` wird nach `rawPos` verteilt, Mindestdicke 3 px (Hochkontrast 5) per Wasserfüllung (`mkClamped`), `mkTooMany` wenn `n · min > H` (dann gleich verteilt und Hinweis `stack-mekko-hint`, `Hint_MekkoTooManyRows`, nur Bearbeitung). Σ-Zeile, Zwischensummen und Blockabstand behalten `step`; Zeilenbalken `h − 1` ab `slotY + 0,5` (Haarlinie). Zeilen mit Summe ≤ 0 werden vorab entfernt. Segmente und Σ-Mix zeigen `cfg.fmt` der Werte (3-Ziffern-Regel) mit `data-v`, nur bei Zeilenhöhe ≥ `lf + 2` und Breite ≥ Textmaß + 4, sonst `stack-mekko-skip` (`data-kind="seg"`); Tooltip-Zeile `Tooltip_ShareOfTotal`. Namen (`mkNames`) und Spaltenzahlen (`mkNums`) per `mkPlace(font)`: Σ-Zeile und Zwischensummen vorab belegt, dann Hervorhebung, Rest, dickste Zeile, dann von oben; Abstand ≥ 1,15 · Schrift. Seriennamen im Marimekko über `directNames` mit `ci = 0` in der Schlüsselzeile. Pfeil und `stack-row-share` (B10 Teil 2) im Marimekko aus. Spalten: `sideBase` = bisheriges Panel (`kSide` nur daraus), `shColW`/`totColW` aus Textmaß; Marimekko ersetzt das Panel durch `stack-total-col` (Kopf `panelHead`, `stack-total-num`, `stack-block-grand`, `stack-total-grand` mit `data-total`), die Anteilsspalte `stack-share-col` (`stack-share` mit `data-share`/`data-i`, `stack-share-block`, `stack-share-grand` „100 %“) entfällt zuerst, wenn beide mehr als 30 % der Breite brauchen; mit Anteilsspalte keine Block-Ellipsen im Panel. Wurzel `data-thickness="total"`, Zeilenmarker `stack-mekko-row` (`data-cat`, `data-total`, `data-h`, `data-clamped`). Vorlage C25 (02F, Gruppe `structure` nach C02, braucht `series`, Miniatur `mekko`): orientation=bars · stackNormalize=pct100 · stackThickness=total · stackShareColumn · showTotal · stackTotalRow · sortMode=ac · stackLegendDirect · showAbs/showRel/dualVariance=false; `applyChartTemplate` setzt `sortModeStored`, wenn die Vorlage `sortMode` enthält. 942 resjson-Keys je Sprache. Tests c960 bis c985 (c222/c230: 22 Vorlagen). Offen: Säulen-Marimekko, gemeinsame Dickenskala bei `multiplesSameScale`, dwg-Katalog und Showcase für C25. Review-Stand: `mkPlace` ist ersetzt durch eine gemeinsame Platzierung `mkLabelY` (Zeile → Beschriftungslinie) mit Schrift `max(cf, lf)`, Abstand 1,15 · Schrift; Reihenfolge Hervorhebung, Rest-Zeile, dann `mkH` absteigend (Index bei Gleichstand). Ist die Mitte belegt und `barW ≥ Schrift`, rutscht die Linie innerhalb `[pos + Schrift/2, pos + barW − Schrift/2]` auf den nächsten freien Punkt (Kandidaten: Rand, belegte Linie ± Abstand). `rowY(i)` liefert die Linie (ohne Label die Mitte) für Name (`drawCategoryLabel`), Segmentwerte, `stack-total-num`, `stack-share`; ohne Marimekko ist `rowY(i)` exakt `pos(i) + barW(i) / 2`. `syncChartTemplate`: im Pending-Zweig ohne Echo setzt eine Vorlage mit `sortMode` `sortModeStored = true` (C25 übersteht ein Update ohne Echo). Blockanteil ohne Anteilsspalte: `mkBlkShW` (Textmaß „100 %“ + 18) verbreitert `sideW`, solange ≤ 30 % der Breite, Ellipsen `stack-block-share` in `stack-total-col` hinter `stack-block-grand`/`stack-total-grand`; reicht der Platz nicht, entfällt der Anteil (ohne Spalten wie bisher am Balkenende). Referenzlinie und Gruppentrenner gehen im Marimekko in die Ebene `stack-mekko-over` (nur angelegt, wenn eines davon gezeichnet wird), die direkt hinter `marks` gehängt wird; Trenner dort in `cfg.ink` ohne `stroke-opacity`. Differenzmarker: `DiffMarkerDraw.labelY` (Balken) setzt die Label-Grundlinie; im Marimekko `rowY(ti) + lf · 0,35`, wenn `rowH(ti) ≥ lf + 4`. `totalRow` ist im Marimekko bei gemischten Szenarien aus (kein leerer Σ-Slot). Panel-Titel im Marimekko `Title_StackMekko` (966 resjson-Keys je Sprache). `labels.show=false`: Segment- und Mix-Werte aus, Spalten bleiben (bewusst). `emphBand` klemmt die Höhe schon auf ≥ 1 px (n4 ohne Änderung). Tests c986 bis c989 (+ b/c), Prüfungen in c967 und c976; Hash: geändert nur B20-Stufen (Titel überall, c967/c977 Beschriftung, c973 ohne leeren Σ-Slot, c982 Differenzlabel).

*B18 · Scatter-Zeitpfad mit Quotenstrahlen (Blätter 07D, 07E, Vorlage C23).* Keine neue Rolle: Vertrag des Play-Modus,
`category` = Periode (Reihenfolge wie geliefert), `series` = Einheit, `actual` = Y, `xValue` = X; `multiples` gibt Pfade
je Kachel, `bubbleSize` bleibt möglich, `fcFlag`/`forecast` kennzeichnen FC-Perioden. Objekt `chart`, Gruppe
„Scatter / Bubble“: `scatterPath` (`off` | `line`, Standard `off`), `scatterPathLabels` (`auto` | `ends` | `all` | `off`,
Standard `auto`), `scatterPathArrow` (bool), `scatterPathDelta` (bool); die drei letzten nur bei `scatterPath=line` im
Pane, `scatterArrows` dann ausgeblendet. Objekt `scale`, Gruppe „Scatter-Achsen“: `ratioRays` (Text, `;`-Liste, je Eintrag
`parseRefValue`, Werte ≤ 0 und Dubletten fallen weg) und `ratioRayUnit` (Text, nur mit Strahlen im Pane).
`scatterConfig` liefert `sc.path`, `sc.pathLabels`, `sc.pathArrow`, `sc.pathDelta`, `sc.rays`, `sc.rayUnit`; mit
`sc.path` sind `sc.arrows` und `sc.pyBubbles` falsch. Alle Zweige hängen an `sc.path` bzw. `sc.rays.length > 0`.
Aufbau in `renderScatter` an festen Stellen, die Arbeit in eigenen Methoden (B19 baut im selben Renderer weiter):
`scatterPathUnits(points, vis, frames)` (Einheit = `stackSeries`, Knoten `null` = Lücke, fehlende Zeile = durchverbunden),
`scatterPathDeltas`, `scatterExtraMargins` (Ränder oben/rechts für Strahl-Labels, unten/rechts für Δ, im `mg` vor dem
Überlauf-Durchlauf; `shrunk` zählt nur den Überlauf), `drawScatterRays` (nach `placed`/`halo`, in `bg`, Labels
reserviert), `drawScatterPaths` (vor der Punktlabel-Schleife; Linien in `scatter-paths` unter `marks`, Labels in
`scatter-path-labels`, nach den Marken nach oben gehängt; Punktnamen entfallen im Pfadmodus). Kontext über
`ScatterPlotCtx` (Skalen, Plotkanten, `placed`, `hitsMark`, `markOf`). `scatterAxisDomain(..., rays)` zieht bei
Strahlen die 0 in lineare Achsen und rundet eine automatische Obergrenze auf den `niceTicks`-Schritt; der Austritt
(`scatterRaySpan`) liegt auf dem aufgelösten Achsenbereich, nicht auf dem Pixelrand. Kacheln: `ScatterShared.tileBox`
(nur mit Strahlen gesetzt) entscheidet über die Labels (oben erste Zeile, rechts letzte Spalte, Zoom alle).
Play: `scatterAnim.paths` (Knoten je Frame, `undefined` = keine Zeile) wächst über `scatterPathD`, `pathLabels` werden
beim Start ausgeblendet, das Ende rendert neu. Tooltip: `attachInteraction(..., { extra })` mit `Tip_Ratio`, nur mit
Strahlen. Δ X neutral (Tinte), Δ Y nach `cfg.isGood`. `data-icd`: `scatter-paths`, `scatter-path` (`data-series`,
`data-n`), `scatter-path-head`, `scatter-path-labels`, `scatter-path-label` (`data-cat`, `data-series`),
`scatter-path-name`, `scatter-path-guides`, `scatter-path-delta` (`data-axis`, `data-v`), `scatter-path-delta-head`,
`scatter-rays`, `scatter-ray` (`data-k`), `scatter-ray-end` (`data-x`, `data-y`), `scatter-ray-origin`,
`scatter-ray-label`, `scatter-hint-path`. Vorlage C23 (Galerie Zeitverlauf, braucht `xValue`, Mini `scatterpath`).
Tests c900 bis c917; Galerie-Tests c222 und c230 kennen C23. Standard SVG-gleich (Hash aller 701 Bestands-Stufen,
geändert nur Galerie c222b, c222d, c229, c230, c230b). 953 resjson-Keys je Sprache (965 nach dem Merge mit B20).
**Review-Stand:** Ränder deckweit (M1): `prepareScatterDeck` legt `ScatterShared.deltaTys` (Δ-Y-Texte je Kachel) ab,
`scatterExtraMargins` rechnet im Deck (nicht gezoomt) alle Strahl-Labels unabhängig von `scatterRayLabelOn` und die
breiteste Δ-Spalte, dazu die größte Δ-Zahl für den unteren Rand; jede Kachel hat damit dieselbe Plotfläche.
`ScatterPlotCtx` hat neu `rayLabelRight` (rechte Kante der rechten Strahl-Labels, gesetzt in `drawScatterRays`),
`markG` (Marke je Punkt, gefüllt beim Zeichnen) und `trim` (Blasen: Segmente enden am Rand). Δ-Spalte ab
`max(right + 6, rayLabelRight + 4)`, Pfeil- und Textboxen in `ctx.placed`, Labels nur bis vor die Δ-Spalte (m2).
`drawScatterRays` probiert je Label über dem Kreis, oben links/rechts bzw. rechts unter dem Kreis, dann ohne Einheit,
sonst `data-dropped` an `scatter-rays` (m3). `scatterRatioText` unter 0,1 mit `maximumSignificantDigits: 2` (m4).
Hinweis „zwei Perioden“ prüft im Play die ungekürzten Einheiten (m1); `scatterPathUnsorted` (Jahreszahlen, nicht
aufsteigend) gibt `scatter-hint-path` mit `data-kind="order"` (`Hint_ScatterPathOrder`, m5). Periodenlabels und Namen
meiden alle Segmente (Liang-Barsky gegen die Labelbox, erst ohne Treffer, erzwungene Labels danach ohne die Segmentprüfung);
`labels.show` aus heißt `pathLabels = off`. `selHooks`: eine Einheit, deren Marken alle `opacity 0.35` tragen, dimmt
alle Elemente mit ihrem `data-series` in `scatter-paths` und `scatter-path-labels`; beide Gruppen `pointer-events="none"`.
`scatterPathD(nodes, t, X, Y, rOf?)` kürzt mit Blasen jedes Segment um beide Radien (`scatterAnim.pathTrim`, Knoten mit
`s` = Größe). `scatterAxisDomain` rundet mit Strahlen, wenn Log nicht greifen kann (`logPossible`), nicht nur ohne
Log-Wunsch. Hochkontrast auf dem Pfad: AC gefüllt, FC hohl. Ab zwei Δ-Einheiten hängt `scatterPathDeltas` den
Einheitennamen an `tx`/`ty`. Tests c918 bis c929, c903 korrigiert, `scale.html` RAY07E/RAY07Esm, `export-cases.js` Blatt
`path`. Offen gelassen (Gestaltungsfrage): Gruppenfarben ab der 7. Einheit, gleichfarbige Pfade im Hochkontrast.

*B19 · Blasen mit Kreissegmenten und Gesamtblase (Blätter 10E, 10G, Vorlage C24).* Neue Rolle `bubbleShare`
(„Blasenanteil (optional)“, Measure, max 1, nach `bubbleSizePrevious` in `dataRoles`, im einzigen `conditions`-Satz und
im `values.select`); gelesen nach Rollenname (`byRole["bubbleShare"]`, `this.shareName`), `DataPoint.shareVal` nur
gesetzt, wenn gebunden. `aggregateHierarchy`-Zusammenfassung: Wert summiert, Quote größengewichtet gemittelt. Objekt
`chart`, Gruppe „Scatter / Bubble“ nach `scatterBubbleOpacity`: `scatterShareAs` (`value` | `ratio`, Standard `value`,
Pane nur mit Blasengröße und Rolle), `scatterTotalBubble` (bool, Pane mit Blasengröße), `scatterTotalColor` (Farbe,
Standard #404040, Pane nur mit Gesamtblase; der unveränderte Standard wird im dunklen Modus #D9D9D9,
`scatterTotalCol`). `scatterConfig` liefert `sc.share` (Rolle + Blasengröße + Daten, nicht `playBlocks`, nicht
`scatterShapes`), `sc.shareAs`, `sc.shareName`, `sc.shareRoleIdle` (Rolle ohne Blasengröße), `sc.totalBubble` (nicht
Play, nicht `sc.path`), `sc.totalColor`; `fmtSize` umfasst auch die größte Summe je Kachel. Helfer im Abschnitt
„1.57 (B19)“ vor den B18-Helfern: `scatterShareRaw` (Quote bzw. Teil ÷ Größe, ungekappt, null ohne positive Größe),
`scatterTotalOf` (Σ Größe, gewichtete Lage, Σ Teile, n über die sichtbaren Blasen), `scatterTint`, `scatterSectorD`
(ab 12 Uhr im Uhrzeigersinn), `drawScatterPie`, `scatterTotalGeo` (Labelplätze, als Kollisionsboxen in `placed`),
`drawScatterTotal` (erstes Kind von `marks`, also hinter allen Blasen und im Clip), `scatterShareTip`, `attachPlainTip`.
Größenskala: `prepareScatterDeck` nimmt die Summe jeder Kachel in `sMax` auf, `renderScatter` ohne Kacheln ebenso;
`fitMarks` enthält die Gesamtblase (Überlaufregel B12). Segment entfällt unter 6 px Radius (`data-small`). Hinweise
über `editHints` mit `data-kind`: `scatter-hint-share` `roles` (`Hint_ScatterShareRoles`) und `range`
(`Hint_ScatterShareRange`). Legende `scatter-legend-share`, `scatter-legend-total` hinter Gruppen und Hervorhebung.
Tooltip: Blase `Tip_Share` (Anteil in %) und Teil, Gesamtblase `Tip_Total` (Anzahl), Σ Größe, Σ Teil, Anteil, Ø X,
Ø Y. Vorlage C24 (Galerie Korrelation nach C10, braucht `bubbleSize`, Mini `bubblepie`). `data-icd`: `scatter-pie`
(`data-share`, `data-small`), `scatter-pie-rim`, `scatter-pie-sector`, `scatter-total` (`data-v`, `data-part`,
`data-x`, `data-y`, `data-n`), `scatter-total-sector`, `scatter-total-value`, `scatter-total-part`. Tests c930 bis
c946 (c203: 21 Rollen; c222 blättert drei Seiten, c222/c230: 24 Vorlagen). Standard SVG-gleich (Hash aller 756
Bestands-Stufen, geändert nur Feld-Intro c203/c206/c227/c236 und Galerie c221e/c222d/c230). 983 resjson-Keys je
Sprache. Offen: dwg-Katalog und Showcase für C24, gemeinsame Kachelhöhe für 10G (Plot zu flach für große Blasen).
**Review-Stand:** Mit `sc.share` ist jede AC-Blase mit positiver Größe eine Torte (`pieOn`); `drawScatterPie(…, raw: null)`
zeichnet die Tönung ohne Segment, `data-share=""`. Radius: `sRef` = größte Einzelblase (auch `ScatterShared.sRef`),
`sMax` = mit Gesamtblasen; `rMax` (automatisch oder `scatterMaxRadius`) gilt für `sRef`, `rTop = min(rMax · √(sMax/sRef),
max(rMax, 0,4 · min(0,8 · Breite, Plothöhe)))`, `rOfV` und Größenlegende rechnen mit `rTop` (ohne Gesamtblase
`rTop = rMax`, bytegleich). Paneltitel „max“ = `sRef`. C24 setzt `scatterMaxRadius=100`. `scatterTotalOf` erst ab zwei
Blasen (`n < 2` → null), Teil = Σ gekappter Anteil × Größe. Eigener Formatierer `sc.fmtShare` aus `this.shareFormat`
über Teile und Teilsummen je Kachel (Tooltip und Gesamtteil; bei `ratio` steht der Gesamtteil in `fmtSize`).
Summe und Teil der Gesamtblase in `scatter-total-labels` (nach den Marken, `pointer-events="none"`), der Teil prüft
`scatterTotalGeo(…, obstacles)` gegen `placed` und die Wertboxen der Blasen. Hinweise `scatter-hint-share` mit
`data-kind` `off` (`sc.shareOff`, `Hint_ScatterShareOff`), `total-off` (`sc.totalOff`, `Hint_ScatterTotalOff`) und
bei Quote über 1 der Text `Hint_ScatterShareRatio` (`data-kind="range"`). Formatbereich: `scatterShareAs` nicht bei
`scatterPlay` oder sichtbarer, aktiver `scatterShapes`; `scatterTotalBubble`/`scatterTotalColor` nicht bei
`scatterPlay` oder `scatterPath=line`. Werte in Torten über `drawValue(…, haloCol)` mit Halo in der Tönung bzw. Papier.
`scatterSectorFull(f, r)` (Vollkreis, wenn der Bogen unter 0,02 px fehlt), `scatterHatch(cfg, col)` (FC-Schraffur in
der Punktfarbe). `aria-label` der Torten mit Größe und Anteil. Rezept 10G: 1920 × 1080, `scatterMaxRadius=40`, sonst
wie 10E (24 Kacheln als 5 × 5); seit B24 `multiplesColumns=6` (4 × 6) mit `scatterMaxRadius=50`. Tests c947 bis c959, angepasst c930, c933, c937, c939, c945; `scale.html` BUB10E,
`export-cases.js` Blatt `bubbles`. 987 resjson-Keys je Sprache.

*Demo-Galerie (1.57).* `drawGallery` (Leer-Zustand `emptyState.mode=demo` und Hub-Seite „Demo ansehen“) zeigt Modi,
keine Varianten: die Liste `modes` in `drawGallery` hat je `chart.orientation` einen Eintrag (Wert, Enum-Key, Nutzen
`Demo_Use_*`, Felder `Demo_F_*`), die Miniatur kommt aus `drawModeMini` (schematisch, keine Daten). `stockflow` steht
als 14. Eintrag am Ende (Miniatur `stockflow` wie C20), damit die 13 älteren Kacheln in allen Stufen (Liste, Raster,
Hero) ihren Platz behalten. Ein neuer Modus braucht einen Eintrag am Ende dieser Liste, eine Miniatur in `drawModeMini`
und eine Beschriftung in `hubMiniCaption`; Vorlagen gehören in `TEMPLATE_MINI`/`TEMPLATE_GROUPS` der Vorlagen-Galerie
(dort stehen C07, C21, C22, C23, C25; Platz für C24 aus B19 ist die Gruppe dort, nicht die Demo-Galerie). Zahlen in
`Hub_DemoDesc`, `Tour_1_T` bis `Tour_4_T` (Modi = Einträge von `chart.orientation`) und `Tour_11_B` (Vorlagen aus
`TEMPLATE_GROUPS` mit Eintrag in `CHART_TEMPLATES`) zählt `hubCount`, die Texte tragen `{0}`. Tour-Karte 1 zeigt die
Miniatur Bestand & Fluss. 967 resjson-Keys je Sprache. Tests c990 bis c999, c227b zählt 14 Kacheln; geändert nur
Hub- und Tour-Stufen durch die Zahlen (13 → 14, 17 → 23) und die Tour-Karte 1.

**Neu in 1.56 (Backlog IBCS-Templates Teil 3, 22.11.2026):**

*B13 Teil 2 · Nur Abweichungs-Panel (Blätter 13C, 13D).* `chart.varianceOnly` (bool, Standard false, Gruppe „Small
Multiples“; Pane nur bei Säulen und Balken ohne Stack-Series und ohne `waterfallStyle`). Wirkt nur mit Small Multiples
(`multOrig`), Säulen oder Balken, ohne Stapel und Brücke, und wenn `showAbs` oder `showRel` aktiv ist
(`cfg.varianceOnly`); dann ist `showDual` aus und die Jahressäule wird nicht gebaut. Basis: `multiplesBasis=avg` (ΔØ)
oder Szenario (ΔPY/ΔPL). `domains.abs`/`rel` kommen aus `shownGroups` ohne `kind === "total"` (plus `fixedVarMax`).
`renderChartBody`: Δ-Kachel (`varOnly`, ab 110 px Höhe bei Säulen, 240 px Breite bei Balken, sonst
`var-only-fallback` und normale Ansicht) teilt die Plotfläche mit `splitVarOnly` (Δ % über Δ bei Säulen, Δ links von
Δ % bei Balken, `panels.main` als Streifen der Größe 0 unten bzw. links); keine Grundlinie, kein Titel, keine Balken
und Werte des Basis-Panels, kein Σ-Kopf, keine Referenzlinie, kein gleitender Durchschnitt, keine Kombi-Linie. Balken:
Label-Platz aus den deckweiten Δ-Extremen (gleicher px je Einheit). Deckweit aus (`voDeck`, auch in der
Bezugskachel): Kommentar-Marken, Hervorhebungsband, Differenzmarker. `lastScaleK` = px je Einheit des
absoluten Δ-Panels (sonst Δ %), `varOnlyAbsK` sagt, ob es das absolute war. `pl-boundary` beginnt oben im Δ-Panel.
Bezugskachel: `renderCell` misst per `measureScaleK` eine Gruppen-Kachel gleicher Größe (nur mit `showAbs`) und
zeichnet die Bezugskachel mit einer cfg-Kopie ohne Δ (`varOnlyRef`): eigene Domain (Ausdehnung der eigenen Werte samt
`refLine`, gekappt bei `capMax`), px je Einheit = kDelta × `sameScaleFactor(kDelta, kFit, max, 0)`, Faktor ≠ 1 als
„×f“ im Titel. Testmarker: `var-only` (`data-px-per-unit`, `data-panels`), `var-only-fallback`, `var-only-ref`
(`data-px-per-unit`, `data-factor`, `data-k-delta`, leer ohne absolutes Δ), `var-only-guides`/`var-only-guide`
(Hilfslinien nur bei Säulen, Deckkraft 0,3, Hochkontrast 0,6). Rezept 13C: Rezept 13A + `multiplesBasis=avg` +
`showAbsoluteVariance` + `varianceOnly`; 13D dasselbe mit `showRelativeVariance` statt absolut. Nicht abgebildet: die
doppelt hohe Kachel (ab 1.57 mit `multiplesHeroTile`, B13 Teil 1b), „ΔØ“ rechts an der Nulllinie. Tests c700 bis c710.
838 resjson-Keys je Sprache.
**Review-Stand:** Heldenlayout unter `cfg.varianceOnly` aus (`heroOn`), damit misst `renderCell` den Peer immer
in einer Gitterzelle gleicher Größe bzw. auf der Zoomfläche (M1, m1). Der Bezugszweig greift nur, wenn der
Peer-Trockenlauf wirklich Δ-only gezeichnet hat (`varOnlyDrawn`, nicht `varOnlyAbsK`); sonst zeichnet die Bezugskachel
normal mit `refTileNoDelta` und Deck-Domain. Im Rückfall (`varOnlyWant && !varOnly`) nutzt `renderChartBody` die
normalen Δ-Domains (`varOnlyNormal`, vor dem Δ-only-Override gesichert), `voDeck` gilt nur für echte Δ-Kacheln und
die Bezugskachel; Jahressäule und Doppelabweichung bleiben auf cfg-Ebene aus, zeigen im Rückfall aber ohnehin nicht
(kompakte Kachel). Hochkontrast-Plan-Δ: `stroke-dasharray="3 2"`, Balken günstig gefüllt mit Papier-Strichen,
ungünstig hohl; Pins mit gestricheltem Stiel, Kopf gefüllt bzw. hohl nach günstig. `fmtPercent(v, whole)` und
`relText(p, second, whole)`: ganzzahlig in Δ-Kacheln (auch der Label-Platz bei Balken). Hilfslinien nur bei
`showCatAt(i)` oder Hervorhebung. Bezugskachel: `scale.fixedMax` erweitert ihre Domain (mit `capOverflow` hartes
Ende), `showTotal` aus bei `multiplesAgg=mean`. Ellipsen-Hervorhebung (`emph-ellipse`) bleibt, nur das Band entfällt.
Pane: Schalter nur mit `showAbsoluteVariance` oder `showRelativeVariance`; aktiv mit Small Multiples blendet er
`multiplesHero` und `dualVariance` aus. Tests c711 bis c725 (c718 prüft die Nulllinie an c700).

*B10 Teil 2 · Stapel-Blöcke mit Zwischensummen (nach IBCS-Blatt 02A).* Objekt `chart`, Gruppe „Darstellung“, nur gestapelte Balken mit Kategorie-Hierarchie (Formatbereich zeigt die Optionen nur dann). `stackBlocks` („Stapel-Blöcke“: `off` | `gap` | `subtotals` | `subtotalsButLast`, Standard `off`): Blockquelle ist Kategorie-Ebene 0 (`catLevels[0]`), angezeigt wird der Rest des Pfads („Switzerland“, bei drei Ebenen „DACH · Switzerland“); `p.cat` bleibt der volle Pfad und Schlüssel. Keine neue Rolle, Zwischensummen rechnet das Visual. Layout über die Slot-Tabelle `rowSlot` in `renderStacked` (ohne Blöcke `rowSlot[i] === i`): je Block seine Zeilen, bei `subtotals` ein Slot Zwischensumme (bei `subtotalsButLast` nicht am letzten Block; nicht bei gemischten Szenarien im Block), zwischen zwei Blöcken 0,5 Slot. Σ-Zeile und Zwischensumme teilen `drawStackSumRow` (Werte: Legendenzeile, ganz oder nur Summe; 100 %: Mix-Balken). In `render()` werden die Zeilen je Block zusammengelegt (`stackBlockSplit`), Top N wirkt je Block (`applyTopNStacked(..., block)`, „Rest (n)“ erbt den Block), Sortierung je Block (`sortStackCats(..., block)`, Rest-Erkennung am Blattnamen), die Blöcke nach Blocksumme absteigend, ohne `sortMode` in Datenreihenfolge. Mit Blöcken aus: `stackShareBracket`, `groupEvery`. `stackBlockShare` (bool, Standard aus, nur mit `subtotals*`): Blockanteil in einer Ellipse hinter der Blocksumme, „100 %“ an der Σ-Zeile, Zeilenanteil über hervorgehobenen Zeilen; bei 100 % mit Summen-Panel stehen Blocksumme und Anteil im Panel. Mit Blöcken: `highlightStyle=ellipse` zeichnet einen Pfeil ▼ auf das Balkenende hervorgehobener Zeilen (ohne Blöcke nicht, wie 1.55); `highlight` trifft auch den Blattnamen. Marker (`data-icd`): Wurzelgruppe `data-blocks="2"`, `stack-block` (`data-block`, enthält die Zeilen), `stack-block-total` (`data-block`, `data-total`) mit `stack-total-seg` und `stack-block-grand`, `stack-block-share` (`data-share`, auch an der Σ-Zeile und im Panel), `stack-row-share`, `stack-hl-arrow`. Rezept Blatt 02A: `orientation=bars`, `sortMode=ac`, `stackBlocks=subtotalsButLast`, `stackBlockShare=true`, `stackTotalRow=true`, `stackTotalLabel=World`, `highlight=Switzerland, USA`, `highlightStyle=ellipse`. Abweichungen: Summenlinie volle Breite, Rest-Zahlen aufrecht, Blocksumme mit „=“, keine Segment-Ellipse, keine Blöcke bei Säulen. Tests c830 bis c849c; bestehende Stufen SVG-identisch (Hash aller 485 Stufen). Review-Stand: `maybeAutoExpand` fragt `autoExpandWanted(orient, stackBlocks, stackShape, axisGroups, hasSeries)` (exportiert): Tabelle und GuV wie bisher, Balken nur mit Serie und `stackBlocks` ≠ `off`, Säulen nur mit Serie, `stackShape=area` und `axisGroups` ≠ `off`; gleiche Signatur-Sperre (einmal je Feld-Konstellation), nackte Stapel nie. `paneHasCatLevels` ist auch bei drillbarer Kategorie wahr (`drillableRoles.category`), damit `stackBlocks` vor dem ersten Aufklappen im Formatbereich steht. Der Schalter `autoExpandHierarchy` liegt weiter nur in der Tabellen-Gruppe. Desktop-Drill im Harness nicht simulierbar, geprüft über einen Spion auf `host.drill` (c851, c824); Desktop-Verifikation offen. Zeilenanteil und Pfeil (`stack-row-share`, `stack-hl-arrow`): ist die Zeile darüber Nachbar im selben Block (`rowSlot[i-1] === rowSlot[i] - 1`) und reicht sie samt Summenlabel über den Pfeil bzw. die Ellipse, steht die Ellipse rechts der eigenen Summe auf Zeilenmitte und der Pfeil ist höchstens `step - slotW - 1` hoch (unter 6 px keiner). Anteile nur, wenn alle Blocksummen ≥ 0 und die Gesamtsumme > 0 sind, Zeilenanteil nur bei Zeilensumme ≥ 0. Pfeil nur mit aktiven Blöcken. Stapel-Rampe über `stackRampRgb` (hell zu Grau 200, dunkel zu Grau 90) und Textfarbe über `stackRampText` (hell: Luminanz-Regel bzw. in `renderStacked` weiter die Index-Regel, dunkel: höherer WCAG-Kontrast), geteilt mit `renderStackedArea`. Rest-Zeilen bei drei Ebenen am letzten Level (`sortStackCats` mit Block, Kursiv-Regel). Tests c851 bis c856; geändert nur c846 (Rest-Zeile kursiv am Blockende). Schlussrunde: `getFormattingModel` hängt den einen Slice `autoExpandHierarchy` je Modus in genau eine Gruppe: Balken mit sichtbarem `stackBlocks` ≠ `off` → `displayGroup` direkt nach `stackBlocks`, Fläche (`isArea`) mit `axisGroups` ≠ `off` → `stockFlowGroup` nach `axisGroups`, sonst `tableGroup` nach `valueColumns` (wie bisher; die Gruppe ist nur bei `table` sichtbar). Ein Slice darf nicht in zwei Gruppen stehen (doppelte uid). Test c857 (Gruppen-uid im fertigen Formatmodell).

*B11 · Bestand-Fluss-Modus, Teil 2 (Aggregation über die Zeit, YTD, Fluss-Zoom; Blätter 08E bis 08H).* `chart.timeAggregation`
(`sum` | `last`, Standard `sum`, „Aggregation über die Zeit“, Gruppe „Daten & Zeit“, sichtbar in `columns`, `line`, `table`,
`cards`, `stockflow`): mit `last` fassen alle Stellen, die über die Zeit zusammenfassen, als letzter Wert zusammen:
`cumulate` (YTD/QTD/R12 reichen durch, YTD-Chip gesperrt mit `Lock_YtdLast`), `buildYearPoint` (Jahressäule, Beschriftung
`Label_LastValue` „Ende“ statt „Σ“, sofern `yearColumnLabel` leer), Tabellenbaum, Σ-Zeile und Matrix (`aggregateTime`
statt `aggregateHierarchy`; über mehrere Spaltenblöcke, also Matrix-Σ und Zellen über Unterspalten, nur mit `last`,
nicht automatisch für `stock`), `mergeColPoints` (nur Kinder, die sich allein in der Trend-Periode unterscheiden; Spaltengruppen
bleiben Summe), Karten-Trend (`cardTrendValue = sum` wirkt dann wie `last`) und `drawTotalHeader` (nur Säulen/Linie,
„Ende 263“, Text trägt `data-agg="last"`). Referenz ist `lastKid`: die letzte Periode mit Ist oder Forecast, sonst die letzte
mit Plan oder Vorjahr; ihre Basis und ihr Δ gelten unverändert. **Zeilen mit dem Token `stock` aggregieren über die Zeit
immer so** (`timeLast`: alle Kinder `sfKind = stock`), auch bei `sum`; über Kacheln (Σ/Ø/Rest), Spaltengruppen, Regionen
und Dubletten bleibt ein Bestand eine Summe. Im Modus `stockflow` ist YTD frei (`cumulative` sichtbar, Chip nicht mehr
gesperrt): `cumulateSeries` kumuliert je Serie und Token, die Zelle `value ?? pl` läuft durch (Ist, danach Plan angehängt),
`stock`-Zeilen und `lineVal` bleiben; Rücksetzen bei Monatsnamen im Blatt-Label (`catLevels` letzte Ebene) am
Fiskaljahresbeginn, sonst beim Wechsel der obersten Ebene; gesperrt nur bei reinen Bestandszeilen (`Lock_YtdStockFlow`,
Text angepasst). `chart.sfFlowZoom` (bool, Standard false, Gruppe „Bestand & Fluss“): `sfDeckOf` wählt deckweit den
größten Faktor f aus `ZOOM_FACTORS` mit f · max(Fluss, Netto) ≤ Bestand / 3 (kein Faktor, wenn keiner passt); Flüsse
(`YF`) und Netto (`YN`) zeichnen mit kpx · f, Bestand mit kpx. Marker: Wurzel `stockflow` mit `data-zoom`, `scale-zoom`
(`data-factor`, `data-band`) im Hauptpanel (Band im Bestands- und im Fluss-Maßstab), „×f“ an `sf-net-title`,
`sf-name-in`, `sf-name-out` (je `data-zoom`). Konsistenzhinweis im Bearbeitungsmodus: `[data-icd="sf-hint"][data-kind="consistency"]`
(`data-n` = Zahl der Perioden, `Hint_StockFlowConsistency` mit `{list}`), wenn Bestand[t] − Bestand[t−1] − Netto[t] größer
als eine halbe Einheit der Beschriftung ist; nicht bei YTD, nicht in synthetischen Kacheln (`renderStockFlow(…, synthetic)`),
nicht in Perioden mit `flowsDropped` und nur, wenn kein Hinweis `mixed` steht. Verhaltensänderung: `stock`-Zeilen in
Jahressäule, Tabelle, Trend-Rolle und Karten zeigen den letzten Wert; c610 prüft den freien YTD-Knopf, c626 liefert den
Bestand in der zweiten Trend-Periode vollständig. 845 resjson-Keys je Sprache. Tests c730 bis c743. Noch offen (Teil 3):
Jahreszeile aus einer einzelnen Datumsspalte, `axisGroups` in Säulen und Linie, ΔBestand gegen PL/PY.
Review-Stand: `aggregateTime(key, kids, time)` verlangt die Zeitlage der Kinder: `null` = keine Zeitebene darunter, immer
Summe (auch für `stock` und `last`); `"each"` = jedes Kind eine Periode (Σ-Zeile bei Zeit als oberster Ebene,
`mergeColPoints`); eine Funktion = Zeitschlüssel je Kind, Kinder mit gleichem Schlüssel (Struktur) werden zuerst
summiert, dann gilt `lastKid` über die Perioden. Zeitebenen erkennt `isPeriodLabel` (ganzes Label: Jahr, FY/GJ,
Quartal, H1/H2, Monatsname mit optionalem Jahr, KW/W/CW, Datum, ein- bis zweistellige Zahl; strenger als `monthOf`)
über `periodLevels` je Ebene (alle Labels der Ebene müssen passen); `rowPeriodLevels`/`colPeriodLevels` liefern `[]`,
solange weder `timeAggregation = last` noch eine `stock`-Zeile vorliegt (keine Kosten). `timeKeyOf(rowTime, d, colTime,
colFrom)` baut den Schlüssel aus den Zeilenebenen unter Tiefe `d` und den Spaltenebenen ab `colFrom`. Aufrufer:
Tabellenbaum (`TNode.d`), Σ-Zeile (`rowTime[0] ? "each" : null`), Matrix `aggFor` (`RNode.d`, Spaltenebenen ab 0, Quartale
als Spalten = Zeit), `cellFor` (Tiefe = gemeinsames Pfad-Präfix, Unterspalten ab Ebene 1 bei zugeklapptem Block),
`totalCellAt` und Matrix-Σ wie die Σ-Zeile. Verhaltensänderung: `last` über reine Strukturebenen summiert wieder.
`cumulateSeries` ruft zuerst `sfFillPeriods`: Periodenachse = eindeutige `catLevels`-Pfade in Lieferreihenfolge; hat eine
Fluss-Serie ab ihrem ersten Auftreten eine Lücke, werden die Zeilen nach Periode gruppiert und je fehlender Periode eine
Zeile mit 0 im Szenario der Periode (Wert, PL, PY wie die anderen Zeilen der Periode, `sel` null) eingefügt; nach der
Kumulierung entfallen eingefügte Zeilen mit laufendem Wert 0. Ohne Lücke bleibt die Liste unverändert (SVG-gleich).
Jahressäulen-Tooltip: reiner FC-Wert heißt „FC“. Tests c744 bis c751 (c744 bis c749 und c751 Aggregation, c750 YTD mit
lückenhaften Abgängen).

*B16 · Gestapelte Fläche (Blatt 08A).* Properties im Objekt `chart`, Formatbereich-Gruppe „Darstellung“: `stackShape` („Stapel-Form“: `columns` = „Säulen“, Standard | `area` = „Fläche“; sichtbar bei `orientation=columns`), `areaTotalLine` („Summenlinie“, bool, Standard an) und `areaValueLabels` („Werte in den Flächen“: `auto` | `ends` | `off`, Standard `auto`), beide sichtbar nur bei `stackShape=area`; `axisGroups` (B11, Gruppe „Bestand & Fluss“) gilt auch für die Fläche, die Gruppe zeigt dann nur diese Option. Keine neue Rolle und keine neue Orientierung: Mit gebundener Rolle `series` und `stackShape=area` verzweigt der Säulen-Stapel auf `renderStackedArea` (gleiche Datenstrecke wie `renderStacked`: `stackLayout`, `cfg.stackDomain` über alle Kacheln, 100 % über `stackNormalize`, Serienreihenfolge wie geliefert, erste Serie unten und am dunkelsten). Ohne Serie bleibt der Schalter wirkungslos (einfache Säulen, im Bearbeitungsmodus Hinweis). Geometrie: ein Punkt je Periode in der Bandmitte (Abweichung vom Blatt, das die Monatsgrenze nimmt), je Serie und Lauf gleichen Szenarios ein Polygon; das Stück zwischen zwei Punkten trägt das Szenario des rechten Punkts (AC Ton, FC `stackHatch`, PL 28 % Ton mit Umriss in PL-Farbe), Grenzstrich am letzten Punkt davor. Eine Periode, in der keine Zelle einen Wert trägt, unterbricht Flächen und Summenlinie; eine einzelne Periode zwischen Lücken wird als 4 px breiter Splitter gezeichnet; eine fehlende Zelle zählt 0. Durchgehend negative Serien stapeln unter null; wechselt eine Serie das Vorzeichen, zeichnet `renderStacked` (Säulen) plus Hinweis. Seriennamen rechts neben der letzten Periode auf halber Bandhöhe mit Verdrängung (`stackLegendPos=start`: links), sonst Legendenzeile; bei Small Multiples immer Legendenzeile. Blatt-Reihenfolge (Priority 1 oben): Serienspalte im Modell absteigend sortieren (Sortierspalte), die Töne folgen der Lieferreihenfolge. Interaktion: je Periode und Serie eine unsichtbare Zelle (`area-cell`, Polygon in Papierfarbe mit `fill-opacity` 0; Auswahl und Cross-Highlight setzen 0,65 statt der Gruppen-Opacity, `catGroups[].veil`), Tooltip mit Anteil (`Tooltip_Share`) und Periodensumme (`attachInteraction` Option `extra`). Testmarker (`data-icd`): `stack-area` (Wurzel, `data-n`, `data-norm`), `area-seg` (`data-series`, `data-si`, `data-scen`), `area-sep`, `area-sliver`, `area-total-line`, `area-total-pt` (`data-scen`, `data-v`, `data-i`), `area-total-label`, `area-value` (`data-series`, `data-v`, `data-i`), `area-direct-label`, `area-100`, `area-axis`, `area-cell`, `area-hint` (`data-kind` `sign` | `series` | `space`), `stack-legend`; wiederverwendet `fc-boundary`, `pl-boundary`, `scen-label`, `axis-group`, `axis-group-sep`, `emph-ellipse`, `stack-comment`, `stack-refline`, `group-sep`. Vorlage C07 (siehe Mapping). Nicht in Teil 1: `diffMarkers`, YTD, liegende Variante, Seriennamen nur in der letzten Kachel einer Small-Multiples-Zeile. 854 resjson-Keys je Sprache. Tests c800 bis c823 (Harness) und AREA08A (`test/scale.html`); bestehende Stufen SVG-identisch, geändert nur die Vorlagen-Galerie (neue Kachel C07). Review-Stand: Fläche mit Serie und `axisGroups` ≠ `off` klappt eine drillbare Kategorie selbst auf (`autoExpandWanted`, siehe B10 Teil 2). `cfg.capMax` ist bei `stackAreaWanted` null (auch im Vorzeichen-Rückfall auf Säulen), `fixedMax` erweitert die Skala; `capOverflow` im Formatbereich bei `isArea` verborgen. Rampe und Textfarbe aus `stackRampRgb`/`stackRampText` (dunkel zu Grau 90, Text mit dem höheren Kontrast). `area-sep` nur über AC- und FC-Stücken (Stück i−1 → i trägt `scen[i]`; PL ausgelassen, Pfad mit neuem `M`). Seriennamen rechts bei `X(lastP) + 8`. Hervorhebung: `emphAt(i)` trifft `cats[i]` oder `leaf[i]`; Ellipse ohne Summenlabel (`areaTotalLine` aus oder keine Labels) zeichnet das Band (`emphBand` mit `highlightEllipse: false`). Werte (`area-value`) entfallen in Perioden mit negativem Anteil, wenn sie Summenlabel oder Summenpunkt (`totBox`, 2 px Luft seitlich, 4 px oben und unten seit der Schlussrunde, c807/c858) berühren. Alle Serien negativ (`domain[1] <= 0`): die Skala beginnt `titleH` tiefer. Kommentar-Marker liegen in der Label-Gruppe über `hitG`. Tests c824 bis c829 (c826 prüft den Kontrast in c817); geändert c805, c807, c817, c821.

*B15 · Kumulierte Linie YTD mit R12, Monatssäulen und Abstandsmarkern (nach IBCS-Blatt 07C).* Kein neuer `orientation`-Wert: Optionen auf `line` im Objekt `chart`, Formatbereich-Gruppe „Linie“ (`chartLine`, nur im Modus Linie sichtbar), alle Standard aus. Allgemein in der Linie: `lineMarkerShape` (`circle` Standard | `square`: Quadrate AC gefüllt, FC schraffiert, PL hohl, auf dünnen Linien ohne FC-Strichelung und ohne hohlen PL-Kern) und `lineBasisLabels` (bool: Werte der Vergleichslinie PL bzw. PY beschriften, Seite weg von der Ist-Linie). Nur mit `cumulative` und `cumulativeKind` = `ytd` (sonst im Pane ausgeblendet und ohne Wirkung): `lineR12` (bool), `lineR12Label` (Text, leer = „R12“, Blatt „MAT“), `linePeriodColumns` (`off` | `same`), `lineGapMarkers` (`off` | `actual` | `end` | `both`). `scenarioLabels` ist jetzt auch in `line` sichtbar und wirkt dort (Kürzel-Zeile unter der Achse, Kürzel am Ende jeder Linie und an den Periodensäulen). **R12-Quelle** je Kachel in dieser Reihenfolge: (A) Rolle `lineMeasure` gebunden (irgendeine Kachel), Werte unverändert; (B) genau 12 Perioden, beginnend im Fiskalstartmonat (falls die Monate erkennbar sind), PY in jeder Periode: R12(m) = Σ PY − PY_YTD(m) + YTD(m) mit YTD aus AC/FC; (C) mindestens 13 Perioden: Fenster über die Werte, Linie ab Index 11, eine Lücke im Fenster gibt null; sonst keine Linie und `Hint_R12NoSource` im Bearbeitungsmodus. **Implizite Regel:** Bei Quelle B, Basis Plan und ohne `dualVariance` wird PY vor der Kumulierung entfernt (keine PY-Linie, kein ΔPY, nicht im Titel). Rechnung in `render()` vor `cumulate` (`r12Values`, Felder `DataPoint.perVal`, `perPy`, `perPl`, `r12`, Quelle je Kachel in `lineR12Src`); Optionen als `cfg.lineOpts` (`LineOpts`, null bei lauter Standardwerten, damit die Linie bytegleich bleibt). Skala: R12 und Periodensäulen gehen in die gemeinsame Hauptdomain (eine Nulllinie, wie auf dem Blatt gemessen). Periodensäulen nutzen die Säulengeometrie (PY-Säule bzw. Dreieck, PL-Umriss versetzt, AC davor), entfallen unter 4 px (`Hint_PeriodColsSpace`) und in kompakten Kacheln (Höhe < 190), ebenso die Abstandsmarker; Linienbeschriftungen, deren Kasten in die Säulenzone samt Säulenlabel reicht, entfallen. Ist-Beschriftung mit Linienoptionen: am eigenen Punkt, Seite weg von der Vergleichslinie. R12-Beschriftung jede zweite Periode plus die letzte (zu eng: normale Ausdünnung), immer oberhalb, entfällt, wo schon ein AC/FC-Label steht. Abstandsmarker: Balken rechts neben den Linienkürzeln (`diffBarW`), zweite Spur nur bei Überlappung, Δ absolut mit `fmtDiff`, Ende schraffiert bei FC, Platz rechts deckweit aus dem größten |Δ|. Testmarker (`data-icd`): `line-pt` (`data-shape`, `data-scen` ac/fc/pl, `data-v`), `line-ac`, `line-pl`, `line-py` (Pfade, nur mit Optionen), `line-r12` (`data-src` = `measure` | `py` | `window`), `line-r12-pt` (`data-v`, `data-scen`), `line-r12-name`, `line-r12-label`, `line-basis-label`, `line-end-code` (`data-scen`), `period-cols`, `period-col` (`data-v`, `data-scen`), `period-col-pl`, `period-col-py`, `period-col-label`, `period-col-code`, `gap-marker` (`data-at` = `actual` | `end`, `data-v`, `data-track`) mit `gap-bar`, `gap-label`, Niveaulinien `gap-guide` im Hintergrund, `line-hint` (`data-kind` = `r12` | `cols`). Tooltip: „Periode“ (Periodenwert) und der R12-Name. Vorlage C21 (07C, Gruppe `time`, braucht PL): orientation=line · comparisonMode=plan · cumulative=true · cumulativeKind=ytd · lineR12 · linePeriodColumns=same · lineGapMarkers=both · lineBasisLabels · lineMarkerShape=square · scenarioLabels · showAbs/showRel/dualVariance=false · showTotal=false. Für B17 (Serienlinien) ist `LineOpts` die Stelle für eigene Felder; die Linienzeichnung mit Optionen liegt in `drawLinePathsB15`, R12 in `drawR12Line`, Kürzel in `drawLineEndCodes`, Marker in `drawLineGapMarkers`. 864 resjson-Keys je Sprache. Tests c760 bis c774 (c766 entfällt: `own` nicht gebaut).
Review-Stand: Die B15-Vorrechnung (`perVal`/`perPy`/`perPl`/`r12`, PY-Ausblendung) läuft in `render()` an den
Datenkacheln **vor** dem Bau der Rest- und Bezugskacheln; `aggregateGroups` und `meanGroups` führen die Felder über
`carryLineYtd` mit (Summe bzw. Mittel über die Kacheln mit Wert, auch für Dubletten in einer Kachel), die Quelle der
synthetischen Kachel setzt `r12SrcTile` (erste bekannte Quelle der Glieder). Kacheln aus lauter `stock`-Zeilen
(`timeLast`) bekommen weder R12 noch Periodenwerte noch Eintrag in `lineR12Src` (kein Hinweis). `Hint_PeriodColsSpace`
nur, wenn es Periodenwerte gab. `r12Values` Quelle B nur bei zwölf erkannten, verschiedenen Monaten ab `fiscalStart`.
`drawPeriodColumns` liefert `{ sky, floor, codeBoxes }`: `floor` = Unterkante der Zone (negative Säulen samt Label,
sonst Nulllinie); Linien- und Basis-Labels entfallen, wenn ihr Kasten in [sky, floor] reicht (`lnInCols`).
`drawLineEndCodes(…, codes, extra, avoid)` liefert `{ right, boxes }`: zusätzliche Namen am Linienende (`extra`, z. B.
`line-r12-name`, wenn die R12-Linie nicht in der ersten Periode beginnt; dann Platz rechts statt links in `lnRoom`),
Kürzel rücken rechts neben Wert-Labels (`lnLblBoxes`, AC/FC- und Basis-Labels mit x-Ausdehnung). `drawLineGapMarkers`
nimmt Basis-Getter und Basisnamen (unter `avgRows` die gezeichnete Vergleichslinie `lnBasisOf`, `data-v` auf 1e-9
gerundet) und weicht mit dem Label den Kästen der Kürzel aus (`period-col-code`, `line-end-code`). Kommentar-Marke mit
Linienoptionen über dem Punkt, wenn das Ist-Label darunter steht (`lnLblUp`). Formatbereich: `lineR12`,
`linePeriodColumns`, `lineGapMarkers`, `cumulativeKind` (und damit `fiscalStart`) ausgeblendet bei `timeAggregation =
last`. Tests c775 bis c785; geändert c772 (Name R12 am Linienende).
Schlussrunde: `cumulate` setzt `DataPoint.ytdReset` an jedem Neustart (YTD/QTD, nicht R12), `carryLineYtd` reicht ihn an
synthetische Kacheln weiter; `drawLinePaths` und `drawLinePathsB15` beginnen dort einen neuen Pfadabschnitt (`prev = null`).
R12 (`drawR12Line`) läuft durch. Tests c786 bis c789; geändert c772, c783.

*B17 · Serienlinien mit Index (nach IBCS-Blatt 07A).* Kein neuer `orientation`-Wert: Optionen auf `line` im Objekt `chart`, Formatbereich-Gruppe „Linie“, alle Standard aus. `lineSeries` (bool, ausdrücklicher Schalter: eine gebundene Rolle `series` allein ändert die Linie nicht, Bytegleichheit), `lineIndex` (`off` | `base100`), `lineIndexBase` (Text, Kategorie oder unterste Ebene, ohne Groß-/Kleinschreibung; leer = erste Kategorie mit Werten aller Serien, sonst die erste mit irgendeinem Wert), `lineSeriesColor` (`tones` | `palette`), `lineSeriesLabels` (`ends` | `groups` | `all` | `none`), `lineEndDelta` (Text, Komma/Semikolon, `*` = alle). Sichtbar nur mit `lineSeries`; dann sind `lineR12`, `lineR12Label`, `linePeriodColumns`, `lineGapMarkers` und `lineBasisLabels` ausgeblendet, und die Gruppe „Bestand & Fluss“ zeigt `axisGroups`. Wirkung nur mit `orientation=line` und gebundener Rolle `series` (`lineSeriesOn`); dann ist `cumulativeOn` aus (YTD-Chip gesperrt mit `Lock_YtdSeries`). Optionen in `LineOpts.series` (`LineSeriesOpts`, mit deckweiter `domain`: nullbasiert, mit Index bis mindestens 100, sonst `fixedMax`/`refLine`); `cfg.lineOpts` wird mit `lineSeries` auch ohne B15-Optionen gebaut. `renderCell` verzweigt vor `renderChart` auf `renderLineSeries` (`renderChartBody` unverändert). Daten: `lineSeriesLayout(pts, index, base)` gruppiert je Kachel nach Kategorie (Reihenfolge des ersten Auftretens) und Serie, Zellwert `p.value` mit `isFc`; Index nach der Aggregation (Σ-Kachel = Index der Summen). Zeichnung: ein Pfad je Serie und Szenario (Stück trägt das Szenario des rechten Punkts, FC `4,3`), Marken (`lineMarkerShape`) nur an beschrifteten Stellen und am Ende; Labelpunkte bei `groups` mit Hierarchie = Anfänge der innersten Achsengruppe (`areaAxisGroups`, nach Platz ausgedünnt), sonst jeder `every`-te Punkt; gleiche Texte auf gleicher Höhe einmal; `declutterLabels`. Rechte Spalte: Endbeschriftung „Wert Name“ und Δ-Labels der Marker gemeinsam senkrecht entzerrt; Platz rechts aus der breitesten Beschriftung (höchstens 32 % der Kachel) plus Markerspuren. Start-Ende-Marker eigener Zeichner (nicht `drawDiffMarkers`: dessen Label ist an `DiffMarkerSpec` und die Kategorie-Slots gebunden), Balkenbreite `diffBarW`, Δ % mit Index ganzzahlig. Mit Hierarchie entfallen die Blattlabels der Achse, sobald sie ausgedünnt würden. Interaktion: je Kategorie und Serie eine unsichtbare Zelle (senkrechter Streifen bis zur Mitte zur Nachbarlinie), Tooltip mit allen Serien (`extra`). Testmarker (`data-icd`): `series-lines` (Wurzel, `data-n`, `data-m`, `data-index`, `data-base`), `line-series` (`data-series`, `data-n`), `series-path` (`data-scen` ac/fc), `series-pt` (`data-series`, `data-i`, `data-v`, `data-scen`, `data-shape`), `series-value` (`data-i`, `data-series` mit `|`), `series-end-label` (`data-series`, `data-v`), `line-index-base`, `series-group-line` (`data-i`), `end-delta` (`data-series`, `data-v`) mit `end-delta-bar`, `end-delta-label`, `end-delta-guide`, `series-axis`, `series-cell`, `line-hint` (`data-kind` `index` | `series` | `space`); wiederverwendet `axis-group`, `axis-group-sep`. Vorlage C22 (07A, Gruppe `time`, braucht `series`): orientation=line · lineSeries · lineIndex=base100 · lineSeriesLabels=groups · lineSeriesColor=tones · lineMarkerShape=square · showAbs/showRel/dualVariance=false · cumulative=false · showTotal=false; Galerie-Miniatur `lineseries`. Achtung Tests: eine Vorlage überschreibt bei jedem Rendern ihre eigenen Schlüssel, Varianten (z. B. `lineSeriesLabels`) daher mit direkt gesetzten Properties testen. 929 resjson-Keys je Sprache. Tests c860 bis c874 (c230/c222 angepasst: 21 Vorlagen, Zeitverlauf mit Fortsetzungszeile).
**Review-Stand:** `lineSeriesLayout(pts, index, baseName, autoBase)` liefert zusätzlich `baseMissing`; Basis in dieser Reihenfolge: genannte Kategorie oder Blattname, dann ein Gruppenname irgendeiner Ebene (erster Punkt der Gruppe), dann `LineSeriesOpts.autoBase` (im Domain-Durchlauf einmal über `shownGroups` bestimmt: erste Kategorie der ersten Kachel, die in jeder Kachel in allen Serien > 0 ist; nur mit Index und mehr als einer Kachel), dann erste Kategorie mit allen Serien > 0, erst danach die alten Rückfälle. Basiswert ≤ 0 = `noBase` (Serie ohne Werte). Seriennamen `p.stackSeries ?? "(leer)"`. Hinweise (`line-hint`) in der Titelzeile rechtsbündig bei `X(n − 1)` mit Papierrand: `data-kind="index"` (fehlende Serie, jede Ansicht) bzw. `base` (Basis nicht gefunden, nur Bearbeitung), beide Texte mit „ · “ in einem Element; `lineSeriesHint` dient nur noch `series` und `space`. Σ/Ø/Rest: `aggregateGroups` und `meanGroups` übernehmen `catLevels` auch unter `this.lineSeriesRun` (in `render()` gesetzt). Rechte Spalte: `colItems` tragen `si` und `delta`; passt `(k − 1) · gap` nicht in die Höhe, werden Δ-Labels entfernt (Balken bleiben), dann `gap` bis `lf + 1` gestaucht, dann Endbeschriftungen mit höchstem `si` außer `lead` entfernt. `HC_DASH` mit sieben Mustern, Nicht-Leitserien `HC_DASH[1 + rank % 6]` (drei Serien zeichnen wie vorher). Neue Testmarker: `series-end-guide` (`data-series`, Serie endet vor der letzten Kategorie, ohne eigenen Marker), `series-veils`/`series-veil` (`data-i`, erst bei der ersten Abblendung angelegt). Abblendung über `selHooks` (Liste von Rückrufen, am Ende von `applySelectionOpacity`, je Render geleert): Kategorie, deren Zellen alle `opacity 0.35` tragen, bekommt `fill-opacity 0.65`; Serie mit lauter abgeblendeten Zellen setzt `opacity 0.35` auf `line-series`, `series-pt`, `series-end-label`, `end-delta` (sonst Attribut entfernt, SVG ohne Auswahl unverändert). Ellipse: `highlightEllipse` und hervorgehobene Serie legen die `end-delta`-Gruppe in `ellipseTargets` (Ellipse um das Δ-Label). Δ ohne Index ab `firstOf[si]`. `titleScenarios` gibt mit `cfg.lineOpts.series` nur das Wert-Szenario zurück. Formatbereich: `seriesLineOn` (Schalter an und Rolle `series` gebunden) blendet `showAbsoluteVariance`, `showRelativeVariance`, `dualVariance`, `cumulative` (damit `cumulativeKind`, `fiscalStart`), `movingAverage`, `groupEvery`, `pinStyle`, `deltaIcons`, `scenarioLabels`, `fixedVarMax` aus. 930 resjson-Keys je Sprache (`Hint_IndexBaseMissing`). Tests c875 bis c892; geändert c867 (Basis „Jan“ ausdrücklich, Hinweis oben).

**Neu in 1.55 (Backlog IBCS-Templates Teil 2, 21.11.2026):**

*B10 · Stapel-Struktur (Blätter 01D, 01E, 02B bis 02E).* Alle Properties im Objekt `chart`, Formatbereich-Gruppe „Darstellung“. `stackNormalize` („Stapel-Skala“: `off` = „Werte“ | `pct100` = „100 % (Anteile)“, Standard `off`): gestapelte Säulen und Balken als 100 % je Kategorie, Beschriftungen sind Anteile mit einer Nachkommastelle, Panel-Titel mit Zusatz „Anteile in %“. 100 % gilt nur, wenn nichts Negatives gestapelt ist (nach Top N), sonst bleibt der Stapel bei Werten. „100 %“-Marke: bei Säulen über der äußeren Säule (Seite der Seriennamen), bei Balken eine dünne Linie bei 100 % durch alle Zeilen einschließlich der Σ-Zeile mit „▲ 100 %“ darunter. Eine Referenzlinie wird bei 100 % als Anteil gelesen (0 bis 100, größere Werte werden nicht gezeichnet); `fixedMax`/`capOverflow` gelten nicht für Anteile. Bei 100 %-Balken zeigt `showTotal` („Summen-Kopfzeile (Σ)“, Standard an) ein Summen-Panel rechts mit eigener Skala, nur ab 280 px Kachelbreite; bei Small Multiples teilen sich alle Kacheln einen Pixelwert je Einheit, Forecast-Kategorien sind dort schraffiert, Plan-Kategorien umrandet, der Kopf nennt die Szenarien („Σ AC · PL“, „(↓)“ bei Sortierung nach Summe). `stackTotalRow` („Σ-Zeile im Stapel“, bool, Standard aus, nur Balken): Σ-Zeile unten; bei Werten Legendenzeile mit Summe je Serie und Gesamtsumme („= 3.733“; die Serien-Summen ganz oder gar nicht, passen sie nicht, nur die Gesamtsumme; kein Summenbalken, die Summe passt nicht auf die Zeilenskala), bei 100 % ein 100 %-Balken mit dem Gesamtmix. Die Σ-Zeile summiert nur ein Szenario: Bei gemischten AC-, FC- und PL-Kategorien entfällt sie. `stackTotalLabel` („Beschriftung der Σ-Zeile“, Text, leer = „Σ“, z. B. „World“). `stackLegendPos` („Seriennamen (Säulen)“: `end` = „Rechts neben der letzten Säule“, Standard | `start` = „Links neben der ersten Säule“, Blatt 01E). `sortMode` kennt neu `series` („Nach erster Serie (Stapel)“); in Stapelbalken sortiert `ac` nach Stapelsumme, `series` nach der ersten Serie (bei 100 % nach deren Anteil, Blatt 02E); „(↓)“ markiert die sortierte Serie in der Legende; Rest-Kategorien (Rest, Others, Sonstige, „Rest of …“, Top-N-Rest) bleiben am Ende und kursiv. Die Serienreihenfolge eines Stapels bleibt wie geliefert: Sortierung und Top N ändern weder Farbtöne noch Legendenreihenfolge noch, welche Serie die „erste“ ist. Zwei Verhaltensänderungen: (1) `chart.topN` bei Stapelbalken reiht jetzt ganze Kategorien nach Stapelsumme, behält alle Serien-Zellen der Top N und fasst den Rest je Serie zu „Rest (n)“ zusammen (vorher einzelne Zellen und eine Serie „(leer)“). (2) Ein 1.54-Bericht mit Stapelbalken und gespeichertem `sortMode` `ac` („Nach AC“) wird jetzt nach Stapelsumme sortiert (vorher ohne Wirkung auf Stapel). Testmarker (`data-icd`): `stack-100` (100 %-Marke), `stack-total-row` (Σ-Zeile), `stack-total-seg` (Segment der Σ-Zeile, mit `data-series`), `stack-total-grand` (Gesamtsumme), `stack-total-panel` (Summen-Panel, mit `data-px-per-unit`), `sort-mark` (Sortiermarke „(↓)“), `stack-rest` (Rest-Kategorie); die Wurzelgruppe trägt `data-norm="pct100"`, wenn 100 % aktiv ist. Mit den neuen Optionen aus zeichnen Stapel unverändert (SVG-Hash der 364 Harness-Stufen). Nicht abgebildet: 02A (Blöcke mit Zwischensummen), Klammer mit kumuliertem Anteil (02C), Pfeile, Ellipse um ein Segment; Rest-Zeilen behalten in 02B/02D/02E ihren Rang (nur „Rest of world“ zuletzt), ChartKitchen setzt alle Rest-Zeilen ans Ende (B04-Regel), und auf den Blättern sind bei Rest-Zeilen auch die Zahlen kursiv, hier nur der Name. Tests c283 bis c289 und c295 bis c299b.

*B09 · Differenzmarker und zweite Überleitung (Blätter 01A, 01B, 05X).* `chart.diffMarkers` (Text, Formatbereich Chart → „Daten & Zeit“, „Differenzmarker“, unter „Kategorien hervorheben“): gespeicherte Differenzmarker zwischen zwei Kategorien, mit „;“ getrennt. Grammatik: `A > B` (oder `A → B`) zeichnet neben B, auf der Seite weg von A (Säulen rechts oder links, Balken darunter oder darüber), eine dünne Niveaulinie vom Ende von A, einen dicken Differenzbalken (gut/schlecht-Farbe, bei Forecast schraffiert) und Δ plus Δ % (`+12,2 (+12,0%)`). `A > B@Serie` gilt für eine Serie im Stapel (Niveaulinie nur bei der untersten Serie). Ein `!` am Ende lässt Δ % weg (`2025 > 2031!` gibt `−7,0`). Regeln: höchstens 4 Marker, unbekannte Namen werden still übersprungen; bei 100 %-Stapeln nur Serienmarker (Prozentpunkte); Summenmarker nur ohne negative Segmente; ein reiner Plan-Monat vergleicht auf seinem Planwert; zielt ein Marker auf die letzte Spalte, wird rechts Platz reserviert (Stapel-Säulen setzen die Seriennamen dann links neben die erste Säule). `bridgeSecondNet` (bool, Standard aus, „Zweite Überleitung“, Gruppe Brücke, nur bei integrierter Brücke): mit gebundenem Vorjahr und Plan ein zweiter Balken neben dem Netto-Callout mit der Abweichung der Summe zur anderen Basis (Beschriftung z. B. `+4 PY`) und dünner Niveaulinie der anderen Basis; nur wenn die andere Basis jeden Monat mit einem Wert abdeckt. Marker im DOM (`data-icd`): `diff-marker` (`data-from`, `data-to`, `data-series`, `data-delta`) mit Kindern `diff-bar`, `diff-label` (Niveaulinien `diff-guide` und `diff-guide-to` liegen im Hintergrund-Layer, siehe Review-Stand); `bridge-net2` (`data-delta`) mit `bridge-ref2-line`. Tests c290 bis c294; bestehende Stufen SVG-identisch. Dazu `chart.stackShareBracket` (Zahl 0 bis 20, Standard 0; nur gestapelte Balken, nicht bei 100 %, nicht wenn eine Rest-Zeile unter den ersten N steht): Klammer unter Zeile N bis zum Ende der Bezugsgröße (erste Serie bei `sortMode=series`, sonst Stapelsumme), schräg hoch zu Zeile 1, Anteil in einer Ellipse links der Namen (`data-icd="stack-share-bracket"`, `data-n`, `data-share`; Blatt 02C; Test c300). Noch nicht: Vergleichsklick-Paar als Marker im Bericht festschreiben. Review-Stand: Pfeile `>`, `->`, `=>`, `→`; `@Serie` nur hinter dem Pfeil, ohne Stapel oder ohne passende Serie zählt der ganze Text als Kategorie (`DiffMarkerSpec.toFull`); Dubletten entfallen, `DIFF_MARKER_MAX` (4) gilt nach dem Auflösen, bei doppelten Kategorienamen der erste. `diffPlan` legt je Marker Seite (weg von From), Randlage und Versatz fest (Zähler je Lücke zwischen zwei Kategorien, beide Richtungen teilen ihn; `kN` = Marker in der Lücke; Texte am Rand starten hinter dem äußersten Balken, bei Balken eine Textzeile je Lücke, über einer Säule in der Mitte nur so viele Marker, wie Textzeilen bis zur Panel-Oberkante passen, der Rest entfällt; Randplatz höchstens 20 % der Breite, sonst Text über dem Balken; negative Werte: Text unter bzw. links vom Balken; Format wächst bis zu einer Ziffer ungleich null); `diffRooms` reserviert Platz an beiden Bandenden (Säulen: Balken und Text, Balken: nur der Balken; Small Multiples aus der deckweiten Spanne, damit alle Kacheln gleich breit bleiben); mit Jahressäule kein Randplatz, der Text steht dann über dem Balken. Text in der Mitte: über dem Balken und über der „Skyline“ (Säulen samt Wertlabel) unter ihm; Balken: hinter dem Wertlabel der Zielzeile (`clearW`), rechts am Visual geklemmt. Niveaulinien (`diff-guide`, zweite kurze Linie `diff-guide-to`, beide mit `data-from`/`data-to`) liegen im Hintergrund-Layer, nicht mehr im `diff-marker`-Element. Format `cfg.fmtDiff` (Nachkommastellen der Werte, mehr nur bei Rundung auf null); 100 %-Stapel: Prozentpunkte (`Label_PctPoints`), kein Δ %; Δ % entfällt bei n.a. Kein Marker bei `lineMode` und Wasserfall-Stil. `bridgeSecondNet`: Platz nur, wenn gezeichnet (`second`), Breite aus dem Text, Balken 6 px, durchgezogene Linie. Tests c301 bis c310.

*B11 · Bestand-Fluss-Modus, Teil 1 (Blätter 08E, 08F, 08G, 08H).* Neuer Wert `chart.orientation = stockflow`
(„Bestand & Fluss (Zeit)“), eigener Renderer `renderStockFlow` (Layout `stockFlowLayout`). Oben das Netto-Panel (Netto =
Σ Zuflüsse − Σ Abflüsse je Periode, im Visual gerechnet, neutral grau, Beschriftung mit Vorzeichen), darunter im selben
px je Einheit die Zuflüsse über und die Abflüsse unter der Nulllinie (Abfluss AC-Farbe, Zufluss heller, weitere Arten je
Seite als Tönungsrampe, Seitensumme ohne Vorzeichen außen) und der Bestand als Linie mit Fläche bis null; Punkte am
Periodenende, der abgeleitete Anfangsbestand (`stock[0] − net[0]`) am Beginn der ersten Periode. Ein Szenario je Periode
wie B06 (`ac` wenn eine Zeile ein Ist trägt, sonst `fc`, sonst `pl`; Zellwert `value ?? pl` nur in Plan-Perioden): AC
solide, FC schraffiert (Säulen über `stackHatch`, Punkte, Flächenstück), PL als Umriss (Zufluss fast hohl, Abfluss
getönt), Plan-Punkte hohl, Plan-Fläche heller; Flächenstücke unter null in der Schlecht-Farbe mit 14 % Deckkraft
(Nulldurchgang linear geteilt). Domain: `[min(0, Abflüsse, Bestand, Anfang), max(Zuflüsse, Bestand, Anfang, fixedMax,
refLine)]` und Netto-Domain einmal über alle gezeichneten Kacheln (`cfg.sfDeck`); `capOverflow` gilt im Modus nicht.
**Datenvertrag** (keine neue Rolle, Langformat): `category` = Zeit (Hierarchie Jahr › Woche › Tag liefert die Achsengruppen,
`p.cat` ist der Pfad „2025 · W48 · 24“ und bleibt Schlüssel, angezeigt wird die unterste Ebene); `series` = Flussarten und
Bestandsgröße als Mitglieder einer Spalte; `rowType` = neue Flag-Token `stock` (Aliasse `bestand`, `balance`), `inflow`
(`zufluss`), `outflow` (`abfluss`), keine Kurzformen `in`/`out`/`level` (ein Bericht könnte sie heute als Freitext tragen);
`inflow`/`outflow` erzwingen die Seite (`+|v|` / `−|v|`), ohne Token entscheidet das Vorzeichen; `actual`/`forecast`/`plan`
und `fcFlag` gelten für Fluss- und Bestandszeilen. Ohne `stock`-Zeile ist die Linien-Measure der Bestand (erster Wert je
Periode). Die Token wandern als `DataPoint.sfKind` mit der Zeile (nicht als Namensmenge wie die übrigen Flags); als reine
Flags lassen sie `rowType` `null`, andere Modi zeichnen unverändert. Mehrere `stock`-Zeilen einer Periode werden summiert
(Einheiten, Regionen), die Σ-Kachel der Small Multiples ebenso. **DAX:** Die Bestands-Measure muss selbst semi-additiv
sein (`LASTNONBLANKVALUE`, `CLOSINGBALANCEMONTH` o. ä.), sonst stimmt schon der Wochen- oder Monatswert nicht; Perioden
ohne Flüsse brauchen trotzdem eine Bestandszeile, sonst reißt die Linie; Wächter-Muster gegen Geisterzeilen gilt auch hier.
Properties im Objekt `chart`, Gruppe „Bestand & Fluss“ (nur im Modus sichtbar): `sfNet` (bool, true), `sfNetLabel` (Text,
leer = „Netto“), `sfArea` (bool, true), `sfNegTint` (bool, true), `sfOpening` (bool, true), `sfStockAt` (`end` | `center`,
Standard `end`), `axisGroups` (`auto` | `off`, Standard `auto`: höchstens zwei Gruppenzeilen aus den Ebenen über der
untersten, Beschriftung unter dem ersten Mitglied, Trennlinien durch alle Panels, die äußere Zeile kräftig, an einer
Szenariogrenze nur die äußere Zeile). Ohne Hierarchie wirkt `groupEvery` wie gewohnt. Wirkt außerdem: `scenarioLabels` (Kürzel-Zeile unter
den Gruppen), `highlight` + `highlightStyle` (Ellipse um die Bestandszahl der Periode bzw. um eine Achsengruppe wie „W01“
oder „2026“; Stil `band` = Band über Periode oder Gruppe), `showTotal` (Kopf „Σ Zufluss · Σ Abfluss · Netto · Endbestand“,
Endbestand = letzter Bestand in Achsenfolge), `labelDensity`, `refLine`, `fixedMax`. Ausgeblendet bzw. ohne Wirkung:
Δ-Panels, `previousYear`, `benchmark`, `prevForecast`, `acFcSplit`, kumulierte Sicht (YTD-Chip gesperrt,
`Lock_YtdStockFlow`; ab 1.56 frei, siehe B11 Teil 2). Direktbeschriftung rechts: Netto-Name an der Netto-Nulllinie, Zufluss-Namen über und Abfluss-Namen unter
der Nulllinie, Bestandsname auf Höhe des letzten Bestands. Tooltip je Periode (Zufluss, Abfluss, Netto, Anfangsbestand,
Bestand, Kommentare); Klick wählt alle Zeilen der Periode. Hinweise im Bearbeitungsmodus: `Hint_StockFlowNoStock`,
`Hint_StockFlowNoFlow`; zu wenig Platz: `Hint_StockFlowSpace` (alle `data-icd="sf-hint"`). Testmarker (`data-icd`):
`stockflow` (Wurzel je Kachel, `data-n`), `sf-seg-in`/`sf-seg-out` (`data-scen`, `data-v` mit Vorzeichen, `data-series`),
`sf-net` (`data-v`, `data-scen`), `sf-net-title`, `sf-stock-line`, `sf-stock-pt` und `sf-opening` (`data-scen`, `data-v`),
`sf-area` (`data-scen`), `sf-area-neg`, `sf-zero` (`data-panel` = `net` | `main`), `sf-label-in|out|net`, `sf-stock-label`
(`data-i`, −1 = Anfang), `sf-direct-label` mit `sf-name-in|out|stock`, `sf-total` (`data-closing`), `axis-group`
(`data-level` 1 = innere Zeile, `data-label`), `axis-group-sep`, `sf-axis`; wiederverwendet `fc-boundary`, `pl-boundary`,
`scen-label`, `group-sep`, `stack-comment`, `emph-ellipse`. Vorlage C20 siehe Tabelle unter „Neu in 1.49“. Tests c600 bis
c613 (Blätter 08E bis 08H mit den Kontrollketten aus dem Abgleich, Vertrag `outflow` positiv = negativ ohne Token,
Linien-Measure, Aliasse, ohne Bestand, Small Multiples, Summenkopf, Optionen, YTD-Sperre, Auswahl, Hochkontrast).
Noch offen (Teil 2 und 3; `timeAggregation` und `sfFlowZoom` ab 1.56): Jahreszeile aus einer einzelnen Datumsspalte, `axisGroups` in Säulen und
Linie, ΔBestand gegen PL/PY, Parität in der dwg-App und in `dwg pbip`, Demo-Galerie-Eintrag.
Review-Stand: `aggregateHierarchy` führt `sfKind` mit, wenn alle Kinder dieselbe Rolle tragen (damit erben Σ-, Ø- und
Rest-Kachel, `mergeColPoints` und Dubletten die Rolle); im Modus (`sfModeOn()`) setzen `aggregateGroups` und
`meanGroups` `catLevels` der ersten Kachel und `lineVal` aus `sfLineStock` (je Kachel und Kategorie der erste
Nicht-Null-Wert; Σ/Rest = Summe, Ø = Mittel über die Kacheln mit Bestand), `mergeColPoints` behält den ersten
`lineVal`. Ø im Modus: `meanZero = "series"` für die Flüsse (fehlendes Segment einer Periode = 0), Bestandszeilen
ohne Nullregel (Niveau). `multiplesTopN` reiht ohne `stock`-Zeilen, `sfDeck` über `shownGroups`. `acFcSplit` gilt in
`parseData` im Modus als `off`. PL-Säulen deckend (Zufluss `cfg.paper`, Abfluss Ton zu 16 % auf Papier), Hochkontrast:
AC-Abfluss `cfg.ink`, Zufluss Mittelton. Die äußere Gruppenzeile zeichnet ihre Trennlinie auch auf einer
Szenariogrenze, die Grenze liegt dann in Tinte darüber; Grenzen ohne Strichelung (`stroke-opacity` 0,6). Labels:
Flussbreite nur aus Zu- und Abfluss, alle ab `step >= 6 · Breite`, sonst jede k-te Periode (k = ⌈6 · Breite / step⌉,
mindestens 2, Priorität 30); Bestand alle ab 3,5 ·, lokale Extreme ab 3 · Breite; Labels unter Priorität 82 entfallen
auf Markern und auf der Bestandslinie; Ellipsen-Label 4 px weiter vom Marker. Nur die Periodengruppe hat `tabindex`,
`role="option"` und `aria-label` (Markergruppe nur Maus). Titel im Modus: die Szenarien der gezeichneten Perioden
(`titleScenarios`, „AC, FC, PL“). `SfPeriod.flowsDropped` (Plan-Fluss in einer AC/FC-Periode) gibt im
Bearbeitungsmodus `Hint_StockFlowMixed` (`[data-icd="sf-hint"][data-kind="mixed"]`, Platzhalter `{list}`).
Platzhinweis, sobald weniger als 40 px für die Werte bleiben; ein Szenario-Kürzel, das nicht in seinen Block passt,
entfällt. Tooltip „Szenario“ über `Tooltip_Scenario`. Die Flag-Token `hide`, `exclude` und Ausnahme-Listen wirken im
Modus nicht (jede Zeile zählt in Netto und Bestand). 836 resjson-Keys je Sprache. Tests c620 bis c632.

*B12 · Portfolio-Blasen (Blätter 10A, 10B, 10D).* Neue Properties im Objekt `chart` (Gruppe „Scatter / Bubble“, alle
standardmäßig ohne Wirkung): `scatterValueLabels` (bool, false) schreibt den Wert der Blasengröße in die Blase
(`[data-icd="scatter-value"]`, `data-scen="ac"|"py"`, Text #FFFFFF oder #000000 nach Kontrast gegen die mit dem Papier
gemischte Füllung); passt er nicht (Textbreite > 92 % des Durchmessers), hängt er am Namenslabel („V12 1,1“); die
Namen probieren dann zuerst „über der Blase“. `scatterMaxRadius` (Zahl, 0 = automatisch 22 px · Schriftfaktor; sonst
Wert · Schriftfaktor; der Radius ist gedeckelt auf ein Fünftel von min(0,8 · Breite, Plothöhe), bei Small Multiples
der Rasterzelle); der Achsen-Einzug bleibt dann beim automatischen Radius, große Blasen ragen über den Plotrand, aber
nie aus dem Visual. `scatterBubbleOpacity` (Zahl 10 bis 100, Standard 55; hervorgehoben mindestens
90). `scatterGroupColor1` bis `scatterGroupColor6` (Farbe, Standard = `SCATTER_GROUP_LIGHT`): Position = Reihenfolge des
ersten Auftretens; ein Wert ungleich dem hellen Standard gilt in hellem und dunklem Modus, ein Standardwert folgt
dem Modus (wer im Dark Mode ausdrücklich #404040 will, bekommt #D9D9D9). `scatterEmphFill` (bool) füllt
hervorgehobene Punkte (`chart.highlight` bzw. Token `emphasize`) mit `scatterEmphColor` (Standard #0064FF) statt des
Rings (`[data-icd="scatter-emph-fill"]`, nicht im Hochkontrast); `scatterEmphLabel` (Text) ergänzt die Legende.
Neue Rolle `bubbleSizePrevious` („Blasengröße VJ (optional)“, Measure, max 1): mit `previousYear` (Y-Lage) und
optional `xPrevious` (X-Lage, sonst X von AC) je Kategorie eine PY-Blase (`g.icd-cat[data-icd="scatter-py"]`, Füllung
`colors.previousYearColor` mit derselben Deckkraft, Hochkontrast gestrichelter Umriss), immer hinter allen AC-Blasen,
eigene Größe auf derselben Skala (`sMax` über AC und PY, bei Small Multiples deckweit), Achsen schließen die PY-Lagen
ein, Rechteck-Auswahl zählt nur AC; ein PY-Wert, der unter einer AC-Blase läge, steht am PY-Namen („VAB 32,0“). Nicht im Play-Modus. Legende `scatter-legend-py|ac|emph` (● PY ● AC nur ohne
Gruppenfarben und ohne Statusfarbe). Mit `scatterArrows` startet der Pfeil am Rand der PY-Blase, ohne Startpunkt. Pane: Wert, Radius,
Deckkraft nur mit gebundener Blasengröße; Gruppenfarben nur bei `scatterColorBy=group`; Farbe und Legendentext nur
bei `scatterEmphFill`. Kein Template geändert (C10 unverändert). Blatt-Rezepte: 10A = C10 + `series` + `scatterColorBy=group` +
`scatterQuadrant=off` + `scatterSizeLegend=false` (C10 setzt die Größenlegende an, die Werte stehen in den Blasen) +
`scale.xMin/xMax/yMin/yMax` 0/1/0/1,25 + `scale.xRefLine=0.5` (Mittellinie) + `scatterValueLabels` + `scatterMaxRadius=85` +
`scatterBubbleOpacity=100` + Gruppenfarbe 2 #FF6600; 10B wie 10A mit Deckkraft 60; 10D = Rollen `previousYear`,
`xPrevious`, `bubbleSizePrevious` + `scatterColorBy=single` + `scatterSizeLegend=false` + `scale.xRefLine=0.5` +
`highlight` „VAA, RFA“ + `scatterEmphFill` + Deckkraft 85.
Feld-Intro: 20 Rollen. 779 resjson-Keys je Sprache (mit B10 und B09). Tests c400 bis c406 (c400n: ausdrücklich gesetzte Standardwerte
zeichnen SVG-gleich wie keine Angabe). Review-Stand: Ein Flag `sc.pyBubbles` (Rolle gebunden, Daten da, nicht im
Play-Modus) steuert Achsen, Legende, Größenformat und Zeichnen; in die Größenskala zählen nur PY-Blasen innerhalb der
Achsen (`scatterPyPos`). Jede Blase bleibt im Visual: Würde eine Blase (AC oder PY, im Play-Modus alle Perioden) das
Panel verlassen (Visualbreite, unter der Achsentitel-Zeile bis zum unteren Rand), schrumpft die Plotbox auf dieser Seite,
der Achsenursprung bleibt; mit eigenem Radius liegt die Marken-Gruppe zusätzlich in einem clipPath
(`[data-icd="scatter-marks"]`). Ohne Überlauf bleibt das Layout unverändert. Werte verschwinden nicht: FC-Blasen tragen
den Wert auf der Schraffur (Tinte mit Papier-Rand), bei langen Namen wird nur der Name gekürzt, ohne Namenslabel
(Beschriftung aus, Dichte, kein Platz) steht der Wert allein neben der Blase (`[data-icd="scatter-value-beside"]`,
`data-scen`). Hochkontrast mit Statusfarbe: Wert in Papierfarbe auf gefüllten Blasen. PY-Gruppen haben keinen
Tab-Stopp und kein Ellipsenziel, `aria-label` „Name, PY, X VJ …, Wert, Größe VJ …“; `highlightStyle=ellipse` zeichnet
im Scatter eine Ellipse um die AC-Marke statt des Rings. Statusfarbe mit PY-Blasen: unwesentliche AC-Blasen mit
Tinten-Umriss, Legende ohne AC. Bearbeitungsmodus-Hinweis `Hint_ScatterPyBubbleRoles`
(`[data-icd="scatter-hint-py"]`), wenn `bubbleSizePrevious` ohne `previousYear` oder ohne `bubbleSize` gebunden ist.
Tests c410 bis c422 (Viewport-Prüfung für 10A bei 1280×640 und 640×360).

*B13 · Small Multiples gegen Durchschnitt (Blatt 13A, Teil von 13C).* Neue Properties im Objekt `chart`, Gruppe
„Small Multiples“, alle standardmäßig ohne Wirkung: `multiplesAgg` (`sum` Standard | `mean`) gilt für die Bezugskachel
(`multiplesTotal`) und die Top-N-Rest-Kachel. `mean`: je Kategorie (+ Stapelserie) und Feld (ac, py, pl, fc, value,
basis, fcPrev, bm, Trendreihe) geteilt durch die Zahl der Kacheln mit Wert in diesem Feld (null ist nicht 0); varAbs =
Mittel von (value − basis) über die Kacheln mit beidem, varRel = varAbs / Mittel der Basis derselben Kacheln (Δ2
genauso); `isFc` nur, wenn alle Kacheln FC sind; die Bezugskachel rechnet immer aus allen Originalgruppen, nie aus
der Rest-Kachel. Ein Ø ändert die Nachkommastellen nicht (Formatter-Präzision ohne die Ø-Kacheln). `multiplesTotalPos`
(`first` | `last`; zuletzt bleibt die Kachel auch über 24 Kacheln hinaus sichtbar, „+n weitere“ hängt dann an der
letzten Gruppe), `multiplesTotalShade` (bool, `cfg.band` über die ganze Zelle samt Kopf, Hochkontrast Rahmen),
`multiplesTotalLabel` und `multiplesRestLabel` (Text, `{n}` = Zahl aller Gruppen bzw. der zusammengefassten; leer =
„Σ Total“/„Ø Average (n)“ bzw. „Other (n)“, lokalisiert über `Label_Total`, `Label_Average`, `Label_Rest`).
`multiplesBasis` (`scenario` Standard | `avg`; nur `columns`, `bars`, `line` ohne Stapel und ohne `waterfallStyle`):
nach Top N, Kumulierung und vor dem Sortieren wird je Kategorie m = Mittel über alle Originalgruppen von `value ?? pl`
gebildet; jede Kachel außer der Bezugskachel bekommt basis = m (summierte Rest-Kachel: m × Zahl ihrer Gruppen mit
Wert), varAbs = (value ?? pl) − m, varRel = varAbs / m, var2 = null (doppelte Abweichung aus), `varPlan` = true, wo
value null ist (Δ-Balken umrandet mit Füllung 12 %, Pin-Kopf hohl). Die Bezugskachel hat keine Δ (Panels bleiben leer,
gleiche Skala). Basis-Label „Ø“, Panels „ΔØ“ und „ΔØ %“, Δ-Achse als einfache Linie (`cfg.basisAvg`), Δ-Präzision
wie die Werte. Gruppen tragen `kind` (`total` | `rest`). Testmarker (`data-icd`, nur wenn eine B13-Option gesetzt
ist, sonst SVG byte-gleich): `mult-tile` je Kachel (`data-group`, `data-kind` = `group`|`total`|`rest`, `data-agg`
an Bezugs- und Rest-Kachel, `data-x/y/w/h` = Zelle), `mult-ref-bg` (Hinterlegung), `mult-basis` (`data-basis="avg"`),
`var-plan` (Plan-Δ-Balken und Pin-Kopf). Rezept 13A: `multiplesTotal` + `multiplesAgg=mean` + `multiplesTotalPos=last`
+ `multiplesTotalShade` + `multiplesTopN` + beide Titel + `scenarioLabels`, Δ-Panels aus. 13C zusätzlich
`multiplesBasis=avg` und `showAbsoluteVariance` (zeigt die Säulen unter dem Δ-Panel; nur das Δ-Panel mit
`varianceOnly` ab 1.56, siehe oben; die freie große Kachel 13B ab 1.57, siehe dort). Tests c500 bis c504, c510 bis c514. 797 resjson-Keys je Sprache. Review-Stand: Ohne Kumulierung läuft der
Ø-Durchlauf vor Ausnahmefilter und Top N je Kachel (Kumulierung: nach `cumulate`, dort sind beide aus);
Sammelzeilen aus `aggregateTail` summieren unter `avgRows` die Basis der Mitglieder gleicher Ebene (mit Wert, sonst
nur Plan) und rechnen Δ neu, ohne Δ2, `varPlan` bei reinen Planzeilen. Σ-Kopf (`drawTotalHeader`) und Kernaussage
(`buildAutoMessage`) überspringen `varPlan`. `meanGroups(…, zero)`: `series` (Stapel) teilt durch die Kacheln mit
der Kategorie, fehlendes Segment = 0; `all` (Balken) teilt durch die Kacheln mit dem Feld, fehlende Kategorie = 0;
`none` (Säulen, Linie, Tabelle) wie bisher. Die Basis Ø nutzt bei Balken dieselbe Regel. Mit `cumulative` und
`mean` entstehen Bezugs- und Rest-Kachel aus kumulierten Kopien (`preCum`, nicht noch einmal kumuliert).
Summierte Rest-Kachel: Faktor = Zahl der versteckten Mitglieder derselben Ebene (Balken: alle mit Daten).
Ganzzahlige ΔØ-Labels nur ab max |Δ| ≥ 10. Bezugskachel unter Basis Ø (`refTileNoDelta`): Δ-Panels ohne Titel,
Achse, Skalenband, kompakt ohne Δ-Hinweis. Deckweite Skalen (Stapel, Brücken, Scatter, Achsenbruch) nutzen
`shownGroups` (Zellgrenze samt zuletzt stehender Bezugskachel). `multiplesBasis` im Pane nur ohne Stack-Series
und ohne `waterfallStyle` (Säulen/Balken). Zoom-Schlüssel: synthetische Kacheln über `kind` (Präfix U+0001 plus `total`
bzw. `rest`), sonst Name; „(+n weitere)“ = `Label_MoreTiles` mit `{n}`. **Verhaltensänderung:** In
`renderChartBody` tragen reine Planperioden (`value == null`, `pl != null`, nicht Linie) ihren Planwert als Label
(Thinning mit `labelLevel`), mit `scenarioLabels` steht `scenL.pl` unter der ersten Planperiode und bei einem
Plan-Ende ein Trennstrich `[data-icd="pl-boundary"]` (Achse bis Unterkante). Ø-ΔPY in der Ø-Kachel mittelt nur
Paare (Kachel mit Wert und Vorjahr); Ø mischt AC, FC und Plan je Periode (`value ?? pl`). Tests c520 bis c532.
800 resjson-Keys je Sprache.

**Neu in 1.54 (Backlog IBCS-Templates, Abgleich 19.11.2026):**

*B01 · Vorlagen C14 bis C18 für Blätter, die schon konfigurierbar waren.* C07 und C11 bleiben
reserviert (Fläche, Boxplot). Zuordnung Vorlage → IBCS-Blatt:

| Vorlage | IBCS-Blatt | Properties (Objekt `chart`, sonst mit Objektpräfix) |
| --- | --- | --- |
| C14 Balkentabelle nach ΔPL | 04A | orientation=table · comparisonMode=plan · showAbs/showRel=true · dualVariance=false · showTotal=true · totalRowPosition=bottom · tableTotalLegend=true · tableSort=`dabs_desc` · gridLines=none · cumulative=false · topN=0 |
| C15 Balkentabelle nach ΔPL % | 04B | wie C14 mit tableSort=`drel_desc` |
| C16 Balkentabelle nach AC | 04C | wie C14 mit tableSort=`ac_desc` |
| C17 Kategorie-Brücke waagerecht | 06E (06F/06G/06H mit `sortMode` signed/pct/ac) | orientation=catbridge · bridgeOrientation=bars · comparisonMode=py · showAbs/showRel=true · dualVariance=false · pyTriangle=false · groupEvery=4 · driverNote=false |
| C18 Abweichungs-Scatter | 10F | orientation=scatter · comparisonMode=auto · scatterQuadrant=off · scatterColorBy=group · scatterSizeLegend=true · scatterTrend=off · scatterArrows/scatterShapes=false · `scale.refLine`=0 · `scale.xRefLine`=0 · scatterTypeTitle=false · scatterScenarioTag=false (ab 1.58) · multiplesSharedAxes=rowcol (ab 1.60) |
| C19 Säulen gegen Plan + Jahressäule | 03B (03A mit comparisonMode=py) | siehe B05 unten |

Datenvertrag C18: `actual` = ΔPL %-Measure, `xValue` = ΔPY %-Measure, `series` = Produktlinie,
`bubbleSize` optional (Umsatz), `multiples` optional (Region). Neu im Vorlagen-Mechanismus:
Schlüssel `objekt.property` (C18) landen im selben `persistProperties`-Aufruf als eigener
Merge-Eintrag je Objekt (`merge[0]` bleibt `chart` mit `templateApplied`); `tableSort` ist Teil der
Vorlage, obwohl keine Pane-Property (zählt für „↺ Zum Template zurück“ mit, ein Klick auf einen
Spaltenkopf weicht also ab). **Vorlagenwechsel räumt auf:** Schlüssel der zuletzt angewandten Vorlage, die die neue
nicht setzt, gehen im selben Merge auf ihren Pane-Standard zurück (`tableSort` auf leer); „Aus“ schreibt weiterhin nur
`templateApplied`. Neue Property `chart.tableTotalLegend` (bool, Standard false): Die
berechnete Σ-Zeile der Tabelle zeigt in der Balkenspalte ■ AC □ PL (grau PY) mit den Summen statt
eines Balkens (`data-icd="table-total-legend"`) und zählt nicht zur Balkenskala; Δ-Balken und
Δ%-Pin bleiben, die Σ-Abweichung bleibt in den Δ-Skalen. Gilt nur für die synthetische Σ-Zeile
(nicht für `sum`-Zeilen aus den Daten, nicht in der Matrix). Reihenfolge der Legende AC · PL · PY; was nicht passt,
entfällt (Tooltip nennt alle); der AC-Wert steht dann nur in der Legende, nicht zusätzlich in der AC-Spalte. Galerie: neue Gruppe `ranking` (C14 bis C16), C17 unter
`structure`, C18 unter `correlation`. Tests c258 bis c266. Test-Marker: `group-sep` (Trennlinien der Brücken), `py-triangle`, `sort-<spalte>` (Tabellenkopf).

*B05 · Jahressäule mit eigener Skala (Blätter 03A, 03B).* Neue Properties `chart.yearColumn` (bool, Standard
false), `chart.yearColumnLabel` (Text, leer = „Σ“), `chart.scenarioLabels` (bool, Standard false). Wirkt nur in
`orientation=columns` ohne Stapel (`series`), ohne `waterfallStyle`, ohne kumulierte Sicht, ohne `rowType` und nicht
in kompakten Kacheln (Höhe < 190 px) oder bei zu schmalen Slots; dann ist das SVG identisch zu „aus“. Daten: Σ über
alle Monate mit Wert; fehlt die Basis für einzelne Monate, nur über die gepaarten Monate (`data-partial="1"`). AC als
Sockel, FC schraffiert darauf (`fcPart`), dahinter PY (Säule oder Dreieck wie die Monate) bzw. PL-Umriss. Skala:
Monats-px-je-Einheit × runder Faktor aus `REDUCE_FACTORS` (`data-factor` an `[data-icd="year-column"]`), über alle
Small-Multiples-Kacheln gleich. Band: `[data-icd="scale-zoom-year"]` (`data-band` = Zehnerpotenz unter dem
Monatsmaximum, `rect[data-tier="months"|"year"]`), Faktortext `[data-icd="year-zoom"]`. Δ und Δ% der Jahressumme
laufen auf den Monats-Δ-Skalen (Domains vereinigt, nur in Kacheln, die die Säule zeichnen; wie im Blatt); ist das
Jahres-Δ größer als 4× das größte Monats-Δ, läuft es mit dem Faktor der Jahressäule (`[data-icd="year-delta-zoom"]`).
Gemeinsame Nulllinie von Monaten und Jahr (Skala an `mainScale(0)` verankert, passt in beide Richtungen); passt die
Säule gar nicht, bleibt der Slot leer. Teilsumme: Beschriftung „Label (n/m)“ + Tooltip; PY/PL hinter der Säule nur,
wenn sie alle verwendeten Monate abdecken; ΔBasis2 über die eigenen Paare. Bandwert: größtes 1·2·5×10ⁿ ≤ halbes
Monatsmaximum. Die Jahressäule filtert nicht (kein Klick, kein Kommentar, kein Vergleich), nur Tooltip/aria. In
Small Multiples ist der Slot in jeder Kachel reserviert; die Σ-Kopfzeile entfällt, sobald der Slot gezeichnet wird. Szenario-Kürzel:
`[data-icd="scen-label"]`. Vorlage C19 (03B): orientation=columns · comparisonMode=plan · showAbs/showRel=true ·
dualVariance=false · waterfallStyle=false · cumulative=false · yearColumn=true · scenarioLabels=true · pinStyle=square (03A: dieselbe
mit comparisonMode=py). Tests: `test:scale` YC03A/YC03B (Pixelmessung), YCneg/YCnegPos (Nulllinie), YCpart, YCdual, YCbigD, YCsm +
Rückfälle YCcum/YCwf/YCbars/YCcompact/YCnarrow/YCcumPy,
`test:render` c267.

*B04 · Sortierung mit fester Rest-Zeile (Blätter 06F, 06G, 06H; 04A bis 04C).* Neue Property `chart.sortMode`
(Enum `off` · `abs` |Δ| absteigend · `signed` Δ mit Vorzeichen absteigend, ohne Wertung gut/schlecht (06F) · `pct` Δ %
absteigend, n.a. ans Ende (06G) · `ac` AC absteigend (06H)). Wirkt in Kategorie-Brücke, Wasserfall-Brücke
(`waterfallStyle`) und neu in Balken ohne Stapel; Small Multiples sortieren je Kachel. **Kompatibilität:**
`chart.sortByImpact` bleibt ein (im Pane ausgeblendeter) Bool. Solange `sortMode` nicht gespeichert ist, gilt
`sortByImpact=true` als `abs`, und zwar nur in den Brücken wie bis 1.53 (Tests c273 bis c273d, SVG-gleich); ein
gespeichertes `sortMode` hat Vorrang. Der ⇅-Knopf schreibt `sortMode` (`"abs"` bzw. `"off"`) und ist bei aktiver
Sortierung nie gesperrt. Rest-Zeilen bleiben am Ende, in Datenfolge, kursiv (nur solange sortiert wird): die
Top-N-Rest-Zeile, „Unauffällig (n)“ und Namen, die eine Rest-Bezeichnung SIND (`REST_ROW_RX` in `src/visual.ts`:
Other(s), Sonstige(s), Übrige(s/r), Rest, Resto, Otros/Otras, その他, je optional mit „(n)“; „Rest of/der/des …“,
„Rest-…“; „Other/Übrige/Sonstige countries/regions/Länder/Regionen …“). „Sonstige betriebliche Erträge“ oder
„Other income“ bleiben Konten (enger als die P&L-Regel `^(other|…|resto)`). Dieselbe Regel gilt für die
Spaltensortierung der Tabelle/Matrix (`tableSort`), daher C14 bis C16 ohne Restpunkt; Top N nimmt benannte
Rest-Zeilen in die Rest-Zeile auf. Zuordnung: 06F = C17 + `sortMode=signed`, 06G = C17 + `pct`, 06H = C17 + `ac`.
Tests c268 bis c274d.

*B06 · Szenario-Notation im Stapel (Blatt 01C; Basis für 01A, 01B, 01D, 01E).* Keine neue Property. `renderStacked`
bestimmt je Kategorie ein Szenario: `ac` (eine Zelle hat ein Ist), sonst `fc` (Forecast-Measure oder `fcFlag`), sonst
`pl` (nur Plan gebunden); Stapelwert `value ?? (pl in Plan-Kategorien)`, daraus Summen, `stackDomain` und die
Direktlegende. FC-Segmente: Schraffur je Serie (`<patId>-s<n>`, Tönung der Serie, dunkle Linien), `data-icd="stack-seg-fc"`;
PL-Segmente: Serienfarbe mit 28 % Deckkraft + PL-Umriss, `stack-seg-pl`; Stapel ohne FC, ohne Plan für Monate ohne Ist, ohne `scale.refLine`, ohne `chart.groupEvery`
und ohne Kommentar-Measure bleiben SVG-gleich (alle 345 Bestands-Stages per Hash geprüft). Verhaltensänderung für Bestandsberichte:
gebundener Plan für Monate ohne Ist erscheint jetzt als Plan-Umriss (Skala wächst ggf., Direktlegende an der letzten Plan-Säule);
bisher wirkungslose `refLine`/`groupEvery` und gebundene Kommentar-Measures werden jetzt gezeichnet. Gruppen-Trennlinien entfallen
an Szenario-Grenzen; Titel ohne „AC“ bei reinem Plan/Forecast. `acFcSplit` teilt eine AC-Zelle in Sockel + schraffierten Teil. Trennlinien
`fc-boundary`/`pl-boundary` nur Säulen, nur bei Blockfolge AC* FC* PL*. Neu im Stapel: `scale.refLine`
(`stack-refline`, Domain eingeschlossen), `chart.groupEvery` (`group-sep`), Kommentar-Marker (`stack-comment`, am Segment
außen), `chart.scenarioLabels` (Kürzel je Block unter der Achse), Titel nennt die vorkommenden Szenarien. Kein PL-Umriss
hinter Ist-Monaten. Bekannt: ein Kommentar je Kategorie erscheint bei Kommentar-Measures auf Kategorie-Ebene je Serie.
Tests c275 bis c280, c278b bis c278d.

*B14 · Kleinteile.* Neue Property `chart.highlightStyle` (`band` Standard · `ellipse`): bei `ellipse` kein Band, sondern
nach dem Zeichnen je hervorgehobener Kategorie eine Ellipse um jede Zahl ihrer Gruppe (`data-icd="emph-ellipse"`,
Kategoriename ausgenommen; Tests c281/c281b). Gerundete Null: Werte zeigen „0“ (seit 1.52.1), Margen-Werte der Tabelle
jetzt „0,0 %“ statt „−0,0 %“ (c282); Δ, Δ % und Δ in Pp behalten bewusst ihr Vorzeichen (Richtung, Konvention 1.52.2).

**Neu in 1.53 (rowType-Token, keine neue Property, keine neue Rolle):** Die Rolle `rowType`
(„Waterfall-Typ“) ist der Datenvertrag für die Zeilenstruktur — Token je Zeile statt Zeilennamen in
sieben Komma-Listen. Tabelle, Semantik und Vereinigungsregel: Abschnitt „rowType-Token“ unten;
Falle 12. 694 resjson-Keys je Sprache. Tests c248–c257.

**Neu in 1.52.1:** Der Titel nennt die Einheit einmal in Langform („Nettoumsatz in Mio. EUR je Kanal“), kein
Szenario-Suffix, wenn `ibcsTitle.period` schon AC/PY/PL/BU/FC nennt; „AC&FC“ bei Forecast-Anteil. Zahlen in Grafiken
höchstens 3 Ziffern („162K“), Null als „0“, KPI-Karten Wert und Δ mit gleichen Dezimalen, C05-Stufen in echter Höhe,
C08 alle absoluten Linien gleich dick (PL hohl, FC gestrichelt). Neue Properties: `labels.unitSuffix` (bool,
Standard true), `chart.bridgeBreak` (bool, Standard false), `chart.stackLegendDirect` (bool, Standard true).
Test: `npm run test:notation`.

**Neu in 1.52 (Standardverhalten, keine neue Property):** Skalierung nach IBCS 2.0 /
ISO 24896. Absolute Δ-Panels (ΔBasis, ΔBasis2, ΔPY-Stufe im GuV-Wasserfall) haben
den px-je-Einheit-Maßstab der Basis; ihre Höhe folgt der Δ-Spanne, `fixedVarMax`
wirkt weiter als Untergrenze der Δ-Spanne. Zu kleine Abweichungen werden um einen
runden Faktor vergrößert und ausgewiesen (Titel „ΔPY ×4“, Skalenband,
`data-icd="scale-zoom"` mit `data-factor`). C05: Monatssäulen auf der Ankerskala
(sonst „Monatssäulen ×f“), alle Breiten 2/3. C12: Basis-Anker nach Basis gefüllt.
Slots für absolute Werte 2/3 statt 0,62. Δ-Zahlen höchstens 3 Ziffern, keine
signierte Null, echtes Minus. Scatter: Bruchzeichen `axis-break-x|y`, wenn eine
Achse die Null nicht enthält. Tabelle (Δ-Balken), GuV-Statement (Δ-Spalte) und das
Brücken-Panel (`waterfallStyle`) laufen ebenfalls im Basismaßstab, ein Faktor ≠ 1
steht im Spaltenkopf bzw. Titel (`scale-zoom-table`, `scale-zoom-pnl`,
`scale-zoom-bridge`); der ⤢-Zoom einer Kachel nennt seine Skala gegenüber der
Übersicht (`zoom-scale`). C05: PY-Dreieck nur bei AC + PY + PL. Neue Property
`chart.chipMenu` (bool, Standard false): In-Chart-Bedienelemente
(`[data-ck-ctl]`) hinter ☰ (`data-icd="chip-menu"`, Sitzungszustand). 686
resjson-Keys je Sprache (Stand 1.52.0; 1.52.4 + Brücken-Arbeit: 691; mit den rowType-Token: 694). Geometrie-Test: `npm run test:scale`.

## Steckbrief

| | |
| --- | --- |
| GUID | `chartKitchenByDatenWGD9DE0F7AD44D41058672C6FBF6F5A18D` |
| visual.json `visualType` | GUID wie oben (Import ersetzt ältere Version automatisch) |
| Aktuelles Paket | `dist/*.pbiviz` · stabiler Download: `https://datenwgknowledgekitchen.com/downloads/chartkitchen-byDatenWG-latest.pbiviz` |
| Datenlimit | `dataReductionAlgorithm window 1000` + `fetchMoreData` (ab 1.49): weitere Segmente werden nachgeladen, Sicherheitsgrenze 30.000 Kategoriezeilen; Kappung wird im Chart gemeldet |
| Lizenz | Apache-2.0 (`LICENSE` + `NOTICE`) · keine externen Calls, kein Storage, keine Telemetrie |

## Feld-Rollen (Datenvertrag)

Interne Rollennamen für PBIR (`projections`) — Reihenfolge egal, Semantik nicht:

| Rolle (intern) | Kind | Semantik + Fallstricke |
| --- | --- | --- |
| `category` | Grouping | Achse/Struktur. Hierarchie erlaubt (mehrere Spalten → Drill + Tabellen-Baum). Bei Datum: „Mär 26"-Format automatisch. **Optional ab 1.41**: ohne Kategorie rendert das Visual eine einzelne Kachel/Säule, überschrieben mit dem Namen der AC-Measure (KPI-Karte „eine große Zahl") |
| `actual` | Measure | AC. Pflicht (oder `forecast`) |
| `previousYear` | Measure | PY |
| `plan` | Measure | PL |
| `forecast` | Measure | FC — schraffiert. Nur gezeigt, wo AC fehlt, AUSSER `chart.acFcSplit` ≠ `off` (dann Splitsäule AC-Sockel + FC-Aufsatz) |
| `fcFlag` | Grouping | Alternative zur FC-Measure: `1`/true = AC-Wert ist Forecast · `2`/„vorläufig"/„prelim" = vorläufiges Ist (solide + dünne Überlager-Schraffur) · `0`/leer = Ist |
| `prevForecast` | Measure | FC des Vorzyklus — aktiviert Basis `fcrev` (ΔFC Vm) |
| `benchmark` | Measure | BM-Marker (Strich) + Karten-Bullet |
| `lineMeasure` | Measure | Kombi-Linie über Säulen, eigene Skala (nur `columns`) |
| `series` | Grouping | Stacking — schaltet Columns/Bars auf gestapelt um |
| `colgroup` | Grouping | Matrix-Spaltengruppen (max. 2 Ebenen) — macht aus `table` die Matrix |
| `multiples` | Grouping | Small Multiples (Kacheln, gleiche Skala) |
| `rowType` | Grouping | Zeilentyp (Pane: „Waterfall-Typ“). Struktur: `sum`/`total` = Zwischensumme/Anker · `delta` = Bewegung · `pct` = Margenzeile (%-Anzeige, Δ in Pp). Ab 1.53 zusätzlich kombinierbare Flag-Token je Zeile (`exclude` · `hide` · `davon` · `invert` · `emphasize` · `graphic`), vereinigt mit den Komma-Listen — siehe „rowType-Token“ |
| `xValue` | Measure | X-Achse im Scatter/Bubble (Y = `actual`); Pflicht für `orientation = scatter` |
| `xPrevious` | Measure | X-Achse VJ (Scatter, optional): macht die PY-Pfeile zu 2D-Bewegungen (`scatterArrows`) |
| `bubbleSize` | Measure | Blasengröße im Scatter (optional) — macht daraus ein Bubble-Chart (Vorlage C10) |
| `bubbleSizePrevious` | Measure | Blasengröße VJ (Scatter, optional, ab 1.55): mit `previousYear` (Y) und optional `xPrevious` (X) eine PY-Blase je Kategorie mit eigener Größe hinter der AC-Blase (Blatt 10D) |
| `bubbleShare` | Measure | Blasenanteil (Scatter, optional, ab 1.57): Teil jeder Blase als Kreissegment ab 12 Uhr; Wert in der Einheit der Blasengröße oder Quote 0 bis 1 (`scatterShareAs`); braucht `bubbleSize` (Blätter 10E, 10G, Vorlage C24) |
| `trend` | Grouping | Zeitachse je Karte: macht KPI-Karten zu Zeitreihen (`cardTrendChart`), wirkt NUR im `cards`-Modus |
| `comments` | Measure (Text) | nummerierte Marker ①② + Fußnoten-Panel |
| `filterInfo` | Measure (Text) | Filterkontext-Text für die Fußzeile |
| `scaleMax` | Measure | ab 1.60: Skalen-Maximum für das ganze Visual (größter Wert der Abfrage), wirkt wie `scale.fixedMax` mit Vorrang; DAX mit `ALLSELECTED`, siehe „Neu in 1.60“ |
| `scaleVarMax` | Measure | ab 1.60: dasselbe für die absoluten Abweichungs-Panels (wie `scale.fixedVarMax`) |

**DAX-Regel (wichtigste Falle überhaupt):** Ein Measure, das für nicht
existierende Kategorie-Kombinationen non-blank liefert (`COALESCE(x, 0)`,
`+0`), zwingt Power BI, diese Kombinationen ins DataView zu schicken →
Geisterzeilen/Kreuzprodukte. Wächter-Muster:
`IF(COUNTROWS('Fakt') > 0, COALESCE(MAX('Fakt'[x]), 0))`.

### rowType-Token (ab 1.53)

Namen sind kein Datenvertrag: Wer Zeilen über die Komma-Listen steuert, verliert die Wirkung bei
Umbenennung, Übersetzung oder Mehrsprachigkeit. Die Rolle `rowType` trägt dieselbe Information
datengetrieben. Eine Zelle enthält ein oder mehrere Token, getrennt durch Komma, Semikolon,
Leerzeichen oder `|`; Groß-/Kleinschreibung egal (Beispiel: `total; graphic`, `davon | exclude`).

| Token (kanonisch) | Aliasse | Wirkung = Komma-Liste | Art |
| --- | --- | --- | --- |
| `total` | `sum` (und jedes Token, das mit `sum` beginnt), `subtotal`, `summe`, `ergebnis`, `zwischensumme`, `result`, `formula`, `formel` | Ergebniszeile wie `resultList` — technisch der bisherige rowType `sum` (fett, Trennlinie, Anker, nicht im Σ; wirkt dadurch auch im GuV-Statement) | Struktur |
| `pct` | jedes Token, das mit `pct` beginnt, `percent`, `prozent`, `margin`, `marge`, `kpi`, `ratio`, `quote`, `kennzahl` | Margenzeile (bisheriger rowType `pct`) — keine Liste | Struktur |
| `detail` | `normal`, `delta`, `account`, `konto`, `separator`, `+`, `-`, `−`, leere Zelle | nichts — normale Bewegungszeile | Struktur |
| `exclude` | `memo`, `nachrichtlich`, `ausnehmen` | `skipList` (nicht in Σ, Skalen, Kaskade; kursiv) | Flag |
| `hide` | `ausblenden`, `versteckt` | `hideList` (ausgeblendet, Σ rechnet weiter) | Flag |
| `davon` | `of-which`, `ofwhich`, `thereof` | `indentList` (eingerückt, dezent) | Flag |
| `invert` | `invertieren`, `kosten`, `cost`, `costs` | `invertList` (Wertung umgekehrt) | Flag |
| `emphasize` | `highlight`, `hervorheben` | `highlight` (IBCS EMPHASIZE) | Flag |
| `graphic` | `chart`, `grafik` | `chartList` (wenn mind. eine Zeile/Liste es trägt: nur diese Zeilen zeigen Grafiken) | Flag |
| `stock` | `bestand`, `balance` | keine Liste: Bestandszeile im Modus `stockflow` (ab 1.55, B11) | Flag (je Zeile) |
| `inflow` | `zufluss` | keine Liste: Zufluss, Wert als `+abs(v)` (Modus `stockflow`) | Flag (je Zeile) |
| `outflow` | `abfluss` | keine Liste: Abfluss, Wert als `−abs(v)` (Modus `stockflow`) | Flag (je Zeile) |

Die Aliasse decken die RowType-Werte des P&L-Visuals ab (`Subtotal`, `Formula`, `KPI`, `Account`,
`Separator`), damit dieselbe Spalte `DimKonto[RowType]` beide Visuals speisen kann.

Regeln (Code: `parseRowTypeCell` und `listWithFlag` in `src/visual.ts`):

- **Alte Werte unverändert:** Beginnt der ganze Zellwert mit `sum` oder `pct`, bleibt er wie bis 1.52.4
  der rowType. Jeder andere nicht-leere Wert (auch leerer Text `""`) bleibt eine GuV-Bewegungszeile —
  `sum`/`delta`/`pct`-Berichte zeichnen pixelgleich (SVG-Vergleich aller Bestandsfälle).
- **Wirksame Menge = Rolle ∪ Liste.** Die Listen bleiben als Override für Modelle ohne Rollen-Spalte;
  doppelte Angabe wirkt einfach. Abgeglichen wird wie bei den Listen über den Zeilennamen: gleichnamige
  Zeilen (andere Small-Multiples-Kachel, gleiches Blatt unter anderem Elternknoten) teilen ein Flag.
- **Ebene:** Token gelten für die DataView-Zeile, die den Wert trägt — bei Hierarchien das Blatt
  (abgeglichen über den Pfad „A · B“ und das Blatt-Label). Elternknoten erben wie bisher nur die
  Struktur des ersten Kinds (`sum`/`pct`), keine Flags.
- **Nur-Flag-Zellen** (z. B. nur `invert`) machen keine Strukturaussage: rowType bleibt `null`. Trägt
  die Rolle ausschließlich solche Zellen, gilt das Modell nicht als GuV (kein „GuV-Wasserfall?“-
  Vorschlag, YTD bleibt möglich, der Wasserfall bleibt Varianz-Brücke).
- **Unbekannte Token** werden ignoriert und im Bearbeitungsmodus unten rechts gemeldet
  (`data-icd="rowtype-note"`, resjson `Note_RowTypeUnknown`, max. drei Token + „+n“); Leser und
  Exporte sehen nichts.
- **Struktur-Menü** (`chart.structureEdit`): per Token gesetzte Eigenschaften erscheinen angehakt und
  gesperrt (`label[data-icd-role="1"]`, Tooltip `Struct_FromRole`) — abschalten geht nur im Modell.

## Modus-Wahl (chart.orientation)

| Aufgabe | orientation | Minimal nötig |
| --- | --- | --- |
| Zeitreihe (Monate) | `columns` | category + actual |
| Struktur-Vergleich | `bars` | category + actual |
| Lange Zeitreihe (>24 Punkte) | `line` | category + actual |
| GuV-Wasserfall | `waterfall` | + rowType (`sum`/`delta`) |
| Monats-Brücke PY/PL→AC | `intwaterfall` | + previousYear oder plan |
| Treiber-Brücke je Kategorie | `catbridge` | + previousYear oder plan |
| Kennzahlen-Tabelle / Matrix | `table` | (+ colgroup für Matrix) |
| P&L-Statement mit Kaskade | `pnl` | + rowType empfohlen |
| KPI-Kacheln | `cards` | category + actual |
| Pareto / Dumbbell / Slope | `pareto` / `dumbbell` / `slope` | category + actual (+ Basis) |
| Bestand und Fluss über die Zeit | `stockflow` | category (Zeit, gern Hierarchie) + actual + series + rowType `stock`/`inflow`/`outflow` |

## Neuerungen je Version (handgeschrieben, neueste zuerst)

**Neu in 1.51:** Hub-Polish, keine neuen Properties. (1) Hub-Start: oben der
Akzent-Knopf **„🚀 Loslegen“** (`hub-start`, Checkliste ① Felder ② Template
③ Feinschliff, ✓ live aus den gebundenen Rollen, persistiert NICHTS), darunter
die vier Knöpfe wie in 1.50. (2) **Vorlagen-Galerie nach Zweck**: Gruppen
`time` (C01 C03 C05 C08) · `structure` (C02 C04 C06) · `correlation` (C09
C10) · `bridges` (C12 C13), Überschriften `data-icd="hub-tpl-group-<id>"`,
Kacheln weiter `hub-tpl-<Code>` mit Finance-Titel + Nutzen-Zeile + C-Badge;
Klick schreibt unverändert EINEN Merge. (3) **Fußleiste jeder Hub-Seite**
(`hub-foot`): zuerst HD · Full HD · UHD (`hub-size-compact|fullhd|presentation`
= `labels.fontPreset`, Klick = ein Merge `labels.fontPreset`, Echo-Guard TTL 5,
Klick auf das aktive Preset schreibt nichts), dann „📖 Doku öffnen“
(`hub-docs`, `host.launchUrl` → `chartkitchen-doku.html` bei `de*`-Locale,
sonst `chartkitchen-doku_en.html`; fehlt `launchUrl`, entfällt der Knopf).
(4) **Feld-Intro** (Hub-Seite und Modus `fields`): alle 19 Rollen mit ✓
(`data-fi`/`data-on`), Prämissen-Boxen `fi-notation` und `fi-axis`,
Seiten `fi-prev`/`fi-next` (transient). (5) **„☰ Start“** ist im
Bearbeitungsmodus dauerhaft sichtbar (Opacity 0,5, Hover/Fokus 1); verdeckt
die Chip-Leiste an `bottom: 4px` Text des Charts, sitzt sie eine Stufe höher
(`data-lift="1"`). (6) Letzte Tour-Karte: `hub-tour-done` = zurück zum Start.
677 resjson-Keys je Sprache. Tests c230–c236.

**Neu in 1.50:** Start-Hub. (1) `emptyState.mode` hat den neuen Wert und
Default **`hub`**: Leer-Zustand im Bearbeitungsmodus = vier Knöpfe „Was kann
das Visual?“ (Feature-Tour, 11 Karten) · „Templates“ (Vorlagen-Galerie C01–C13
mit Mini-Vorschau) · „Demo ansehen“ (die bisherige Galerie) · „Felder
erklären“ (Feld-Intro); Unterseiten mit „← Zurück“/Esc. Navigation ist
Sitzungszustand und persistiert NICHTS. `demo` (= Verhalten bis 1.49),
`fields`, `message` unverändert; Leser (`viewMode` 0) und Exporte
(`allowInteractions` false) sehen nie den Hub. Für PBIR: wer die alte
Galerie will, setzt `emptyState.mode = "demo"`. (2) **Galerie-Klick** schreibt
in EINEM Merge `chart.template` + `templateApplied` + das Preset (wie das
Dropdown; `template` ist im Echo-Guard mitgeführt, ein stale Update mit altem
Dropdown-Wert kippt nichts) — auch für die bereits aktive Vorlage
(= Re-Apply). Ohne Felder wird gespeichert und greift beim Binden. (3) Mit
gebundenen Daten im Bearbeitungsmodus (`viewMode` ≥ 1, interaktiv) liegt
unten links eine HTML-Chip-Leiste (`data-icd="chip-bar"`): **„☰ Start“**
(`hub-chip`, ab 1.51 dauerhaft dezent sichtbar) öffnet den Hub als Overlay-SVG
(`hub-overlay`) über dem nur verborgenen Chart; Schließen zeigt ihn
unverändert, außer im Overlay wurde etwas umgestellt (dann ein Re-Render).
**„↺ Zum Template zurück“** (`tpl-reset`) erscheint, wenn `chart.template`
gesetzt ist und eine Preset-Property abweicht; Klick = ein Merge mit Preset +
`templateApplied`. Ohne gemeldeten `viewMode` keine Chips. 601 resjson-Keys
je Sprache. Tests c220–c229.

**Neu in 1.49:** Sechs Muster aus dem P&L-Visual. (1) **IBCS-Chart-Vorlagen**
`chart.template` (erste Position der Chart-Karte; `off` · `C01`…`C06` ·
`C08`…`C10` · `C12` · `C13`) + versteckt `chart.templateApplied` (text):
Eine Vorlage, die von `templateApplied` abweicht, setzt ihre Properties
lokal UND in EINEM persistProperties-Merge (inkl. `templateApplied`);
Echo-Guard TTL 5 + Session-Guard (kein Re-Apply-Loop bei verlorenem Echo);
danach alles frei änderbar. `off` schreibt nur `templateApplied: "off"`;
Default (Vorlage aus, nichts angewandt) schreibt nie. Für PBIR: entweder
die Einzel-Properties direkt setzen ODER `template` + `templateApplied`
gleich setzen (dann wird nichts angewandt) — nur `template` ohne
`templateApplied` wendet die Vorlage beim ersten Rendern an. Mapping:

| Vorlage | Properties (Objekt `chart`) |
| --- | --- |
| C01 Gestapelte Säulen | orientation=columns · comparisonMode=auto · showAbs/showRel=false · dualVariance=false · waterfallStyle=false (Stapel über Rolle `series`) · panelTypeTitles=false (ab 1.58) |
| C02 Gestapelte Balken | wie C01 mit orientation=bars · stackHighlightMarks=arrowShare · restRowSort=rank · `labels.restItalic`=all (ab 1.60) |
| C03 Säulen + Varianzen | orientation=columns · comparisonMode=py · showAbs/showRel=true · dualVariance=false · waterfallStyle=false |
| C04 Balken + Varianzen | orientation=bars · comparisonMode=plan · showAbs/showRel=true · dualVariance=false · waterfallStyle=false |
| C05 Integrierte Brücke | orientation=intwaterfall · comparisonMode=py · showAbs/showRel=true · dualVariance=false · panelTypeTitles=false (ab 1.58) |
| C06 Kategorie-Brücke vertikal | orientation=catbridge · bridgeOrientation=columns · comparisonMode=py · showAbs/showRel=true · dualVariance=false |
| C07 Gestapelte Fläche (08A, ab 1.56) | orientation=columns · comparisonMode=auto · showAbs/showRel=false · dualVariance=false · waterfallStyle=false · stackShape=area · areaTotalLine=true · areaValueLabels=auto · stackLegendDirect=true · stackLegendPos=end · showTotal=false · scenarioLabels=true (Rolle `series` binden, siehe B16) · panelTypeTitles=false (ab 1.58) |
| C08 Linie | orientation=line · comparisonMode=auto · showAbs=true · showRel=false · dualVariance=false |
| C09 Scatter | orientation=scatter · comparisonMode=auto · scatterQuadrant=mean · scatterColorBy=single · scatterTypeTitle=false · scatterScenarioTag=false (ab 1.58) |
| C10 Bubble | wie C09 + scatterSizeLegend=true (Rolle `bubbleSize` binden) |
| C12 Waterfall | orientation=waterfall · comparisonMode=auto · showAbs/showRel=true · dualVariance=false |
| C13 Small Multiples | multiplesTotal=true · multiplesSameScale=true (orientation bleibt; Rolle `multiples` binden) · varianceTagAt=zero (ab 1.60) |
| C14 bis C19 | ab 1.54, siehe „Neu in 1.54“ (Zuordnung zu den IBCS-Blättern 04A, 04B, 04C, 06E, 10F, 03B) |
| C20 Bestand und Fluss (08E bis 08H, ab 1.55) | orientation=stockflow · sfNet=true · sfArea=true · scenarioLabels=true · showTotal=false · highlightStyle=ellipse (Rollen `series` + `rowType` mit `stock`/`inflow`/`outflow`, siehe B11) |
| C21 Kumulierte Linie mit R12 und Monatssäulen (07C, ab 1.56) | orientation=line · comparisonMode=plan · cumulative=true · cumulativeKind=ytd · lineR12=true · linePeriodColumns=same · lineGapMarkers=both · lineBasisLabels=true · lineMarkerShape=square · scenarioLabels=true · showAbs/showRel=false · dualVariance=false · showTotal=false (PL binden, siehe B15) |
| C22 Serienlinien mit Index (07A, ab 1.56) | orientation=line · lineSeries=true · lineIndex=base100 · lineSeriesLabels=groups · lineSeriesColor=tones · lineMarkerShape=square · showAbs/showRel=false · dualVariance=false · cumulative=false · showTotal=false (Rolle `series` binden, siehe B17) |
| C23 Scatter-Zeitpfad (07D, 07E, ab 1.57) | orientation=scatter · comparisonMode=auto · scatterPath=line · scatterPathLabels=auto · scatterColorBy=group · scatterQuadrant=off · scatterTrend=off · scatterArrows=false · scatterPlay=false (Rolle `xValue` binden, Quotenstrahlen über `scale.ratioRays`, siehe B18) · scatterTypeTitle=false · scatterScenarioTag=false (ab 1.58) · scatterPathDeltaXColor=emph (ab 1.60) |
| C24 Blasen mit Anteil (10E, 10G, ab 1.57) | orientation=scatter · comparisonMode=auto · scatterQuadrant=off · scatterColorBy=group · scatterSizeLegend=false · scatterValueLabels=true · scatterBubbleOpacity=100 · scatterTotalBubble=true · scatterMaxRadius=100 · scatterTrend=off · scatterArrows=false · scatterPath=off · scatterPlay=false · scale.xRefLine=1 (Rollen `bubbleSize` und `bubbleShare` binden) · scatterTypeTitle=false · scatterScenarioTag=false (ab 1.58) · multiplesSharedAxes=rowcol · scatterTotalLayer=front (ab 1.60) |
| C25 Marimekko (02F, ab 1.57) | orientation=bars · comparisonMode=auto · showAbs/showRel=false · dualVariance=false · waterfallStyle=false · stackNormalize=pct100 · stackThickness=total · stackShareColumn=true · showTotal=true · stackTotalRow=true · sortMode=ac · stackLegendDirect=true (Rolle `series` binden) · panelTypeTitles=false (ab 1.58) · `labels.restItalic`=all (ab 1.60) |
| Alle Vorlagen (ab 1.58) | zusätzlich `labels.roundedZero=plain` (eigener Merge-Eintrag `labels`), siehe „Neu in 1.58“ |

**Nicht enthalten:** C11 (Verteilung/Boxplot), die Darstellungsform gibt es
im Visual nicht (siehe BACKLOG). C07 (Fläche) gibt es ab 1.56 (B16).
(2) **fetchMoreData** — siehe Falle 7. (3) **Lesezeichen:**
`registerOnSelectCallback` übernimmt die vom Host wiederhergestellte
Auswahl (Dimmen wie nach Klick, `[]` hebt auf). (4) **Gesperrte Chips:**
wirkungslose In-Chart-Knöpfe tragen `data-icd-locked="1"`,
`aria-disabled`, Opacity 0.4 und den Grund im Tooltip; Klick persistiert
nichts (YTD auf rowType/1 Periode, ⇅ bei identischer Wirkungs-Reihenfolge,
⚠ ohne verdichtbare Zeile, Karten-Sortierung ohne Vergleichswert/1 Karte,
Brücken-Toolbar im Hinweis-Zustand — den gibt es seit den negativen Brücken nur noch ohne
Vergleichsbasis PY/PL bzw. bei zu wenig Platz in der Integrierten Brücke; rein negative Werte
zeichnen eine Brücke). (5) **Leer-Zustand:**
`emptyState.mode` (`demo` Default = bisherige Galerie · `fields` Feld-Intro ·
`message` eigene Nachricht) wirkt nur im Bearbeitungsmodus mit
Interaktion; Umschalt-Knöpfe persistieren `emptyState.mode` (Echo-Guard
TTL 5); Leser/Export unverändert. (6) **Hochkontrast:** Host-Palette mit
Fallback, `foregroundSelected` für EMPHASIZE-Rahmen/Hover, Status als
Muster (gut gefüllt · schlecht hohl · unwesentlich gestrichelt) auch in
KPI-Karten und Scatter-Status, PY-Linie gestrichelt. 548 resjson-Keys je
Sprache. Tests c184–c219.


**Neu in 1.48:** Scatter-Ausbau. Small Multiples sind echte Scatter-Kacheln
mit gemeinsamer Skala (Quadranten/refLines/Blasengröße deckweit; Σ- und
Top-N-Rest-Kachel im Scatter aus). `chart.scatterColorBy` += `group`
(6 gedeckte Farben ohne Rot/Grün, Legende mit „+n weitere"). Neue Rolle
`xPrevious` („X-Achse VJ (Scatter)", Measure, max 1) für 2D-Bewegungspfeile.
Neue chart-Settings (Reihenfolge = Pane-Reihenfolge): `scatterShapes`,
`scatterArrows`, `scatterTrend` (off|linear), `scatterTrendR2`,
`scatterSizeLegend` (Default an), `scatterQuadLabelTR/TL/BL/BR` (Text),
`scatterPlay` (Rosling-Animation: category = Frame-Achse, je Frame ein
Punkt pro Serie, statisch letzte Periode; Laufzustand transient, KEIN
persistProperties). Neue scale-Gruppe „Scatter-Achsen": `xMin/xMax/yMin/
yMax` (Text, parseRefValue: leer=auto, 0 gültig, k/M/B) + `xLogScale`/
`yLogScale` (nur wenn alles > 0, sonst linear + Edit-Hinweis; bei SM eine
deckweite Entscheidung; mean/median im Datenraum). Rechteck-Auswahl =
Marquee auf leerer Plotfläche → EIN selectionManager.select(ids, false).
Pane-Gates: Formen nur bei group, Pfeile nur mit PY, R² nur bei Trend,
Größen-Legende nur mit bubbleSize, Ecklabels nur bei aktiven Quadranten.
Tests c175–c183. 503 resjson-Keys je Sprache.

**Neu in 1.47:** 13. Chart-Modus `scatter` (Scatter/Bubble: Y = AC, X = neue
Measure-Rolle `xValue`, optionale Rolle `bubbleSize`, Quadranten
`chart.scatterQuadrant` off/mean/median, Färbung `chart.scatterColorBy`
single/status, `scale.xRefLine`); neue Grouping-Rolle `trend` (Zeit) macht
KPI-Karten zu Zeitreihen (`chart.cardTrendChart` off/sparkline/columns,
`chart.cardTrendValue` last/sum — wirkt NUR im cards-Modus, andere Modi
aggregieren die Trend-Zeilen weg); Kategorie-Brücke mit
`chart.bridgeOrientation` auto/bars/columns (columns = vertikale
Säulen-Kaskade); `chart.autoExpandHierarchy` (Default an) klappt bei
Mehrfeld-Kategorie in Tabelle/GuV die Drill-Hierarchie automatisch auf
(host.drill, je Feld-Konstellation einmal — manuelles Hochklappen bleibt).

**Panel-Umbau 1.45 (nur Anzeige, alle Property-Namen unverändert):** Karten-
Reihenfolge jetzt Chart → IBCS-Titel → Datenbeschriftungen → Kategorienachse →
IBCS-Farben → Skala → Kommentare → Leer-Zustand. `chart.orientation` heißt im
Pane „Chart-Typ". Die Chart-Karte ist neu gruppiert: Chart-Typ · Vergleich &
Abweichung · Daten & Zeit · Interaktion im Bericht · Darstellung · Small
Multiples · Brücke · Tabelle · KPI-Karten. Modus-Chips (✎/⚙/⇄) beenden ihren
Modus per Klick (persistiert). Δ% zeigt „n.a." bei Basis 0 oder
Vorzeichenwechsel; Werte und Varianzen teilen EINEN Einheitenmaßstab.

## Settings-Referenz

PBIR: `visual.json → objects.<objekt>.properties.<property>`. Enums als String, Farben als
`{"solid":{"color":"#RRGGBB"}}`. Die Tabellen zwischen den Markern sind **generiert**
(`npm run guide`; Prüfung `npm run guide:check`) — Erfahrungswissen dazu steht danach unter
„Hinweise zu einzelnen Properties“ und „Persistierte Zustände“.

<!-- gen:properties:start -->
Generiert von `test/gen-agent-guide.js` (`npm run guide`) aus `capabilities.json` und
`src/settings.ts`, Paketstand **1.63.0.0**. Nicht von Hand ändern — Korrekturen gehören in
`settings.ts`/`capabilities.json` (bzw. in die handgeschriebenen Abschnitte außerhalb dieses Blocks).
Beschreibungen sind die deutschen Pane-Tooltips, in Tabellen auf ganze Sätze bis ca. 220 Zeichen
gekürzt (`…` = gekürzt, Volltext in `src/settings.ts`). Enum-Labels stammen aus der
deutschen Oberfläche. „Standard“ ist der Wert, der ohne Eintrag in `visual.json` gilt.

### Rollen-Index

`projections`-Namen aus `capabilities.json`; Semantik und Fallstricke siehe „Feld-Rollen (Datenvertrag)“.

| Rolle | Kind | Anzeigename (DE) | Max. | Datentyp |
| --- | --- | --- | --- | --- |
| `category` | Grouping | Kategorie | 1 | beliebig |
| `actual` | Measure | Ist (AC) | 1 | numeric / integer |
| `previousYear` | Measure | Vorjahr (PY) | 1 | numeric / integer |
| `plan` | Measure | Plan / Budget (PL) | 1 | numeric / integer |
| `forecast` | Measure | Forecast (FC) | 1 | numeric / integer |
| `benchmark` | Measure | Benchmark (BM) | 1 | numeric / integer |
| `prevForecast` | Measure | FC Vormonat (Revision) | 1 | numeric / integer |
| `lineMeasure` | Measure | Linie (Kombi) | 1 | numeric / integer |
| `xValue` | Measure | X-Achse (Scatter) | 1 | numeric / integer |
| `xPrevious` | Measure | X-Achse VJ (Scatter, optional) | 1 | numeric / integer |
| `bubbleSize` | Measure | Blasengröße (optional) | 1 | numeric / integer |
| `bubbleSizePrevious` | Measure | Blasengröße VJ (optional) | 1 | numeric / integer |
| `bubbleShare` | Measure | Blasenanteil (optional) | 1 | numeric / integer |
| `series` | Grouping | Stack-Serie (Gestapelt) | 1 | beliebig |
| `colgroup` | Grouping | Spalten (Matrix) | 2 | beliebig |
| `filterInfo` | Measure | Filter-Info (Fußzeile) | 1 | text |
| `comments` | Measure | Kommentare | 1 | beliebig |
| `multiples` | Grouping | Small Multiples | 1 | beliebig |
| `rowType` | Grouping | Waterfall-Typ (sum/delta) | 1 | beliebig |
| `trend` | Grouping | Trend (Zeit) | 1 | beliebig |
| `fcFlag` | Grouping | Forecast-Flag (0=Ist · 1=FC · 2=vorläufig) | 1 | beliebig |
| `scaleMax` | Measure | Skalen-Maximum (Measure) | 1 | numeric / integer |
| `scaleVarMax` | Measure | Abweichungs-Skalen-Maximum (Measure) | 1 | numeric / integer |

### Objekt `chart` (Karte „Chart“)

**Chart-Typ**

| Property | Typ | Standard | Werte / Beschreibung |
| --- | --- | --- | --- |
| `template` | enum | `off` | `off` · `C01` · `C02` · `C03` · `C04` · `C05` · `C06` · `C07` · `C08` · `C09` · `C10` · `C12` · `C13` · `C14` · `C15` · `C16` · `C17` · `C18` · `C19` · `C20` · `C21` · `C22` · `C23` · `C24` · `C25` — Startpunkt nach den IBCS-Chart-Templates: setzt Chart-Typ … |
| `orientation` | enum | `columns` | `columns` · `bars` · `line` · `waterfall` · `intwaterfall` · `catbridge` · `table` · `pareto` · `dumbbell` · `slope` · `scatter` · `cards` · `pnl` · `stockflow` |
| `smartStart` | bool | `true` | Zeigt einen dezenten Vorschlags-Chip oben links im Chart, wenn die gebundenen Felder eindeutig auf einen passenderen Modus hindeuten (z. B. Datum + AC + PL → Säulen mit ΔPL) … |

**Vergleich & Abweichung**

| Property | Typ | Standard | Werte / Beschreibung |
| --- | --- | --- | --- |
| `comparisonMode` | enum | `auto` | `auto` · `py` · `plan` · `fcrev` — Basis für die Abweichungs-Panels. Auto: PL wenn vorhanden, sonst PY. |
| `showAbsoluteVariance` | bool | `true` | – |
| `showRelativeVariance` | bool | `true` | – |
| `dualVariance` | bool | `false` | Zeigt zusätzlich die Abweichungs-Panels zur zweiten Basis — ΔPL und ΔPY gleichzeitig (benötigt PY und PL). |
| `pyTriangle` | bool | `true` | Notation bei drei Szenarien (angelehnt an IBCS): Sind AC, PY und PL gebunden, wird das Vorjahr als graues Dreieck (▶) am Säulen-/Balkenrand auf PY-Höhe gezeigt statt als dritte Säule, das ist weniger überladen … |
| `invert` | bool | `false` | Für Kosten-KPIs: Mehrwert ist schlecht (rot), Minderwert ist gut (grün). |
| `invertList` | text | leer | Kommagetrennte Kategorien, deren Wertung umgekehrt wird (z. B. Kosten-Zeilen neben Umsatz-Zeilen in KPI-Karten oder der GuV-Tabelle). Wirkt zusätzlich zum globalen Invert-Schalter … |
| `neutralList` | text | leer | Kommagetrennte Kategorien, deren Abweichung nicht gewertet wird (weder gut noch schlecht, z. B. Umbuchungen oder Bestände). Sie erscheinen in der Farbe „Neutrale Abweichung“ (Standard Blau) … |
| `materialityAbs` | numeric | `0` | Minimum 0 — Wesentlichkeits-Schwelle: Abweichungen unter diesem absoluten Betrag werden grau statt rot/grün dargestellt (Panels, Wasserfall-Stufen, Tabelle). 0 = aus. |
| `materialityPct` | numeric | `0` | Bereich 0–100 — Wesentlichkeits-Schwelle in Prozent: Abweichungen unter diesem Δ % werden grau dargestellt. Sind beide Schwellen gesetzt, muss eine Abweichung beide überschreiten, um farbig zu sein. 0 = aus. |
| `exceptionOnly` | bool | `false` | Exception-Reporting: Zeigt nur Kategorien, deren Abweichung die Wesentlichkeits-Schwelle überschreitet; alle übrigen werden zu EINER Sammelzeile „Unauffällig (n)" verdichtet — deren Werte werden aufsummiert, die Σ-Kopfzeile bleibt also unverändert … |

**Daten & Zeit**

| Property | Typ | Standard | Werte / Beschreibung |
| --- | --- | --- | --- |
| `cumulative` | bool | `false` | Schaltet alle Panels auf kumulierte Sicht: Säulen, ΔBasis und ΔBasis % zeigen Year-to-Date-Werte. |
| `cumulativeKind` | enum | `ytd` | `ytd` · `qtd` · `r12` — YTD setzt am Fiskaljahres-Beginn zurück, QTD an jedem Quartalsstart, R12 summiert rollierend die letzten 12 Perioden. Monats-Erkennung über die Kategorie-Labels (Jan…Dez, 01…12). |
| `fiscalStart` | numeric | `1` | Bereich 1–12 — 1 = Januar … 12 = Dezember. Bestimmt, wo YTD/QTD zurücksetzen (z. B. 4 für ein Fiskaljahr ab April). |
| `timeAggregation` | enum | `sum` | `sum` · `last` — Wie Werte über die Zeit zusammengefasst werden (YTD, Jahressäule, Tabellenbaum, zusammengeführte Perioden, Karten-Trend, Σ-Kopf): Summe oder letzter Wert (Stichtag, z. B. Bestand, Headcount) … |
| `acFcSplit` | enum | `off` | `off` · `full` · `rest` — Ein teilweise abgeschlossener Monat liefert AC UND FC: „Vollmonatsprognose" zeigt den AC-Sockel solide und stockt schraffiert bis zum FC-Wert auf (Säule = max(AC, FC)); „Restmonat" addiert den FC-Wert oben auf AC (Säule = AC + FC) … |
| `topN` | numeric | `0` | Bereich 0–50 — Struktur-Modi (Bars, Kategorie-Brücke, Tabelle, Dumbbell, KPI-Karten): zeigt die N größten Kategorien, der Rest wird aggregiert. 0 = alle. |
| `showTotal` | bool | `true` | Zeigt Summe und Gesamtabweichung als Kopfzeile. |
| `yearColumn` | bool | `false` | Nur Säulen: rechts neben den Monaten eine Σ-Säule (AC + FC gegen PY bzw. PL) mit eigener Skala auf derselben Nulllinie … |
| `yearColumnLabel` | text | leer | Beschriftung der Jahressäule unter der Achse, z. B. „2025“. Leer = „Σ“. |
| `yearComment` | text | leer | Kommentar zur Jahressäule: nummerierter Marker am Jahres-Δ (Nummer nach den Monaten) und Fußnote im Kommentar-Panel. Gilt für jede Jahressäule; ein im Kommentarmodus an der Jahressäule erfasster Text kommt dazu … |
| `hideBlankCat` | bool | `false` | Blendet Zeilen ohne Kategoriewert aus — sie erscheinen sonst als „(blank)"-Balken, -Zeile oder -KPI-Karte. Standard aus, damit keine Daten unbemerkt verschwinden (Beta-Feedback). |
| `movingAverage` | numeric | `0` | Bereich 0–24 — Dünne Overlay-Linie mit gleitendem Durchschnitt über N Perioden (Columns/Line). 0 = aus. |
| `highlight` | text | leer | Kommagetrennte Kategorie-Namen, die hervorgehoben werden (angelehnt an IBCS EMPHASIZE), z. B. der aktuelle Monat. Oder datengetrieben per Feld „Waterfall-Typ“ (Zeilentyp): Token „emphasize“; Feld und Liste ergänzen sich … |
| `highlightStyle` | enum | `band` | `band` · `ellipse` — Wie hervorgehobene Kategorien markiert werden: als dezentes Band hinter der Kategorie (Standard) oder als Ellipse um ihre Zahlen, wie die Kreise in den IBCS-Blättern. |
| `highlightTarget` | enum | `all` | `all` · `value` · `delta` · `deltaPct` — Nur mit Stil Ellipse: welche Zahl der hervorgehobenen Kategorie umkreist wird … |
| `diffMarkers` | text | leer | Differenzmarker zwischen zwei Kategorien, mit Semikolon getrennt: „2025 > 2026“ zeigt neben der zweiten Säule einen Strich mit Δ und Δ %, „2025 > 2026@Software“ dasselbe für eine Serie im Stapel, ein „!“ am Ende lässt Δ % weg … |
| `groupEvery` | numeric | `0` | Bereich 0–50 — Zeichnet eine dünne Trennlinie nach jeweils N Kategorien, quer durch alle Panels — für Struktur-Vergleiche mit natürlichen Untergruppen (z. B. Regionen). 0 = aus. |

**Interaktion im Bericht**

| Property | Typ | Standard | Werte / Beschreibung |
| --- | --- | --- | --- |
| `chartButtons` | bool | `true` | Integrierte/Kategorie-Brücke: zeigt klickbare Buttons oben rechts im Chart — ΔPY/ΔPL-Referenz-Umschalter, ⇅ Sortierung und ▶ Aufbau-Animation … |
| `cumulativeButton` | bool | `false` | Zeigt einen klickbaren „YTD"-Button oben rechts im Chart (Columns/Line) — der Enduser schaltet die kumulierte Sicht direkt im Bericht um; die Wahl wird persistiert. Standard aus. |
| `compareClick` | bool | `false` | Nur Columns/Bars: zwei Säulen/Balken anklicken zeigt die Differenz (absolut + %) als Overlay — Klicks filtern dann nicht mehr quer. Klick ins Leere setzt zurück. Standard aus. |
| `chipMenu` | bool | `false` | Klappt die Bedienleisten im Chart (Sortieren, YTD, Achsenschnitt, ΔPY/ΔPL, ⇅, ▶, Ausnahme-Chip) hinter ein kleines ☰ oben rechts. Ein Klick klappt sie auf, ein zweiter wieder zu; nichts wird gespeichert … |

**Darstellung**

| Property | Typ | Standard | Werte / Beschreibung |
| --- | --- | --- | --- |
| `ratioNarrow` | enum | `off` | `off` · `auto` · `on` — Verhältniszahlen (Quoten, Margen, Anteile) zeichnet die IBCS-angelehnte Notation halb so breit wie absolute Werte: Säulen und Balken nehmen dann 1/3 statt 2/3 der Kategorie … |
| `cagrArrow` | bool | `false` | Säulen und Linie über die Zeit: Pfeil vom ersten zum letzten positiven Wert mit der durchschnittlichen Wachstumsrate je Periode („CAGR +4,3 %“). Für Jahresreihen gedacht; bei Monaten ist es die Rate je Monat … |
| `avgMarker` | bool | `false` | Zeichnet den Durchschnitt der Werte als Referenzlinie mit „⌀ Wert“ (Rest-Zeilen zählen nicht mit), solange keine eigene Referenzlinie gesetzt ist. Standard aus. |
| `pinStyle` | enum | `auto` | `auto` · `round` · `square` — Form des Lollipop-Kopfes der Δ%-Pins. „Automatisch" behält den bisherigen Stil je Modus (Säulen/Balken/Wasserfall rund, Brücken und Tabelle quadratisch); „Rund" oder „Quadratisch" vereinheitlichen alle Modi. |
| `pinHeadColor` | enum | `scenario` | `scenario` · `variance` — Füllung des Kopfes der Δ%-Pins … |
| `deltaIcons` | bool | `false` | Stellt den Δ-Werten in Tabelle und KPI-Karten Richtungspfeile voran: ▲ Anstieg, ▼ Rückgang, ● unwesentlich (unter der Materialitätsschwelle) … |
| `driverNote` | bool | `true` | Kategorie-Brücke: kursive Notiz am größten Treiber („größter Treiber · n % der Gesamtabweichung“) — überlagert den Zeilenbereich, hier abschaltbar. |
| `stackShape` | enum | `columns` | `columns` · `area` — Gestapelte Säulen (Feld „Stack-Serie“): als Säulen (Standard) oder als gestapelte Fläche über die Zeit mit Summenlinie, Punkten je Periode und Seriennamen am Ende. Ohne Serie und bei Balken ohne Wirkung. |
| `areaTotalLine` | bool | `true` | Gestapelte Fläche: Linie mit Punkt und Summe je Periode über dem Stapel. Bei 100 % nie. Standard an. |
| `areaValueLabels` | enum | `auto` | `auto` · `ends` · `off` — Gestapelte Fläche: Werte in den Flächen, nach Platz ausgedünnt (Standard), nur in der ersten und letzten Periode oder keine. Ein Wert steht nur, wenn die Fläche dort hoch genug ist. |
| `stackLegendDirect` | bool | `true` | Gestapelte Säulen und Balken: Die Seriennamen stehen direkt am Stapel (Säulen: rechts neben der letzten Säule, Balken: über dem ersten Balken) statt als Schlüssel oben. Passen sie nicht, bleibt der Schlüssel … |
| `stackLegendPos` | enum | `end` | `end` · `start` — Gestapelte Säulen mit Seriennamen am Stapel: rechts neben der letzten Säule (Standard) oder links neben der ersten. |
| `stackNormalize` | enum | `off` | `off` · `pct100` — Gestapelte Säulen und Balken: Werte oder 100 % je Kategorie (Anteile der Serien, Marke „100 %“). Bei 100 % zeigt ein Balkendiagramm rechts die absoluten Summen auf eigener Skala, solange „Summen-Kopfzeile (Σ)“ an ist … |
| `stackThickness` | enum | `equal` | `equal` · `total` — Gestapelte Balken mit 100 %: gleiche Zeilenhöhe (Standard) oder Dicke nach Zeilensumme (Marimekko, Blatt 02F) … |
| `stackShareColumn` | bool | `false` | Gestapelte Balken mit 100 % und Summen (Σ): eine Spalte „Anteil“ rechts mit dem Anteil jeder Zeile an der Gesamtsumme (eine Nachkommastelle), „100 %“ an der Σ-Zeile, der Blockanteil an der Zwischensumme … |
| `stackTotalRow` | bool | `false` | Gestapelte Balken: eine Σ-Zeile unten mit der Summe je Serie und der Gesamtsumme; bei 100 % als Balken mit dem Gesamtmix. Standard aus. |
| `stackTotalLabel` | text | leer | Beschriftung der Σ-Zeile, z. B. „Welt“. Leer = „Σ“. |
| `stackShareBracket` | numeric | `0` | Bereich 0–20 — Gestapelte Balken: eine Klammer um die ersten N Zeilen mit ihrem Anteil an der Gesamtsumme, z. B. „38 %“. Bezug ist die erste Serie, wenn nach ihr sortiert wird, sonst die Stapelsumme … |
| `stackBlocks` | enum | `off` | `off` · `gap` · `subtotals` · `subtotalsButLast` — Gestapelte Balken mit Kategorie-Hierarchie: die erste Ebene bildet Blöcke (z. B. Region), die Zeilen zeigen nur die unteren Ebenen. Abstand: halbe Zeile zwischen den Blöcken … |
| `stackBlockShare` | bool | `false` | Mit Zwischensummen: der Anteil des Blocks an der Gesamtsumme in einer Ellipse hinter der Blocksumme, „100 %“ an der Σ-Zeile und der Anteil hervorgehobener Zeilen über ihrer Summe (unter einer längeren Nachbarzeile rechts daneben) … |
| `stackHighlightMarks` | enum | `auto` | `auto` · `arrow` · `arrowShare` · `none` — Gestapelte Balken: was an hervorgehobenen Zeilen steht. Automatisch (Standard, wie bisher): Pfeil auf das Balkenende nur mit Blöcken und Stil Ellipse, Anteil nur mit Blockanteil … |
| `restRowSort` | enum | `end` | `end` · `rank` — Sortierte Stapel: benannte Rest-Zeilen („Sonstige“, „Rest of …“) am Ende (Standard, wie bisher) oder auf ihrem Rang wie jede andere Zeile. Die aus Top N gebildete Rest-Zeile bleibt immer unten. |
| `scenarioLabels` | bool | `false` | Säulen, Linie, Bestand & Fluss: schreibt die Szenario-Kürzel an: AC unter den ersten Ist-Monat, FC unter den ersten Forecast-Monat, AC und FC neben die Teile der Jahressäule; in der Linie zusätzlich das Kürzel am Ende jeder Linie (FC, PL) … |
| `panelTypeTitles` | bool | `false` | Graue Paneltitel, die nur den Charttyp nennen: „gestapelt“ über gestapelten Säulen, Balken und Flächen (bei AC allein entfällt der Titel ganz), „Brücke + Monatssäulen“ in der Integrierten Brücke und die Leseanleitung des Marimekko … |
| `varianceTagAt` | enum | `title` | `title` · `zero` — Säulen: wo die Kennung der Abweichungs-Panels steht (z. B. „ΔPL“, „ΔØ“): als Paneltitel oben links (Standard) oder rechts an der Nulllinie des Panels. Dafür bleibt rechts ein schmaler Rand frei, in allen Kacheln gleich. |
| `exportExpandAll` | bool | `true` | PDF-/PowerPoint-Export und Abo-Mails rendern Tabelle, Matrix und GuV-Statement mit allen Zeilen- und Spalten-Ebenen aufgeklappt — der Ausdruck zeigt alles, unabhängig vom Klapp-Zustand am Bildschirm … |

**Bestand & Fluss**

| Property | Typ | Standard | Werte / Beschreibung |
| --- | --- | --- | --- |
| `sfNet` | bool | `true` | Bestand & Fluss: oberes Panel mit dem Netto-Fluss je Periode (Zufluss minus Abfluss), im selben Maßstab wie die Flüsse. Standard an. |
| `sfNetLabel` | text | leer | Bestand & Fluss: Name des Netto-Panels rechts neben der Nulllinie, z. B. „Netto-Cashflow“ oder „Fluktuation“. Leer = „Netto“. |
| `sfArea` | bool | `true` | Bestand & Fluss: Fläche zwischen Bestandslinie und Nulllinie, je Periode in der Szenario-Notation (Ist getönt, Forecast schraffiert, Plan heller). Standard an. |
| `sfNegTint` | bool | `true` | Bestand & Fluss: Flächenstücke unter null in der Farbe für Schlecht, leicht getönt. Standard an. |
| `sfOpening` | bool | `true` | Bestand & Fluss: zusätzlicher Punkt am Anfang der ersten Periode mit dem abgeleiteten Anfangsbestand (Bestand der ersten Periode minus ihr Netto-Fluss). Standard an. |
| `sfStockAt` | enum | `end` | `end` · `center` — Bestand & Fluss: Lage der Bestandspunkte, am Ende der Periode (Stichtag, wie auf den IBCS-Blättern) oder in ihrer Mitte. |
| `axisGroups` | enum | `auto` | `auto` · `off` — Bestand & Fluss, gestapelte Fläche und Serienlinien: bei einer Kategorie-Hierarchie (z. B. Jahr, Woche, Tag) höchstens zwei Gruppenzeilen unter der Achse mit Trennlinien; die unterste Ebene beschriftet die Perioden … |
| `sfFlowZoom` | bool | `false` | Bestand & Fluss: Flüsse und Netto mit einem runden Faktor vergrößert, wenn sie neben einem großen Bestand nur wenige Pixel hoch wären (Blatt 08G) … |

**Linie**

| Property | Typ | Standard | Werte / Beschreibung |
| --- | --- | --- | --- |
| `lineMarkerShape` | enum | `circle` | `circle` · `square` — Linie: Form der Punktmarken. Quadrate zeigen das Szenario an der Marke (AC gefüllt, FC schraffiert, PL hohl) auf dünnen Linien, wie im IBCS-Blatt 07C. Standard Kreise. |
| `lineBasisLabels` | bool | `false` | Linie: beschriftet auch die Werte der Vergleichslinie (PL oder PY), auf der Seite weg von der Ist-Linie. Standard aus. |
| `lineR12` | bool | `false` | Linie mit kumulierter Sicht YTD: zusätzlich die gleitende Jahressumme der letzten 12 Perioden auf derselben Skala … |
| `lineR12Label` | text | leer | Name der R12-Linie an ihrem Anfang, z. B. „MAT“. Leer = „R12“. |
| `linePeriodColumns` | enum | `off` | `off` · `same` — Linie mit kumulierter Sicht YTD: die Werte der einzelnen Perioden als Säulen hinter den Linien, auf derselben Skala und Nulllinie (AC solide, FC schraffiert, PL als Umriss) … |
| `lineGapMarkers` | enum | `off` | `off` · `actual` · `end` · `both` — Linie mit kumulierter Sicht YTD: Abstand der Ist-Linie zur Vergleichslinie als Balken mit Δ am rechten Rand, am letzten Ist-Monat (AC gegen Basis) und am Jahresende (AC und FC gegen Basis, schraffiert) … |
| `lineSeries` | bool | `false` | Linie: eine Linie je Mitglied des Felds „Stack-Serie“ (z. B. drei Aktien über die Tage), Serienname mit letztem Wert am Linienende, wie im IBCS-Blatt 07A … |
| `lineIndex` | enum | `off` | `off` · `base100` — Serienlinien: Werte je Serie als Index, Basiswert = 100 (Wert ÷ Basiswert × 100), nullbasierte Achse mit einer dünnen Linie bei 100 … |
| `lineIndexBase` | text | leer | Name der Kategorie, deren Werte 100 sind (z. B. „02.01.“); ein Gruppenname (z. B. „Feb“ bei Monat › Tag) meint den ersten Punkt der Gruppe … |
| `lineSeriesColor` | enum | `tones` | `tones` · `palette` — Serienlinien: Grautöne (erste bzw. hervorgehobene Serie in der AC-Farbe, die übrigen abgestuft grau) oder die Gruppenpalette (ab vier Serien besser unterscheidbar, verlässt aber die Szenariofarben). Standard Grautöne. |
| `lineSeriesLabels` | enum | `ends` | `ends` · `groups` · `all` · `none` — Serienlinien: welche Werte beschriftet werden … |
| `lineEndDelta` | text | leer | Serienlinien: Serien mit einem Balken vom Basisniveau (mit Index 100, ohne Index der erste Wert der Serie) zum Endwert am rechten Rand, in Gut- bzw. Schlecht-Farbe, mit Index als Δ % (z. B. −93 %), sonst Δ und Δ % … |

**Small Multiples**

| Property | Typ | Standard | Werte / Beschreibung |
| --- | --- | --- | --- |
| `multiplesTotal` | bool | `false` | Stellt eine „Σ Gesamt"-Kachel voran: Summe über alle Gruppen, auf derselben Skala (angelehnt an IBCS). |
| `multiplesTopN` | numeric | `0` | Bereich 0–24 — Zeigt nur die N größten Gruppen (nach Summe AC) als Kacheln — die übrigen werden zu einer „Rest"-Kachel aggregiert. 0 = alle. |
| `multiplesOrder` | enum | `rank` | `rank` · `data` — Reihenfolge der Kacheln bei Top N: nach Größe (Standard) oder wie in den Daten geliefert (Sortierung im Modell). Mit „wie in den Daten“ bleibt eine große Kachel an ihrer Stelle … |
| `multiplesColumns` | numeric | `0` | Bereich 0–24 — Feste Spaltenzahl des Kachelrasters, z. B. 6 für 24 Kacheln in 4 Zeilen wie auf dem IBCS-Blatt 10G. 0 = automatisch (bisheriges Verhalten). Begrenzt auf 1 bis zur Zahl der Kacheln … |
| `multiplesSharedAxes` | enum | `off` | `off` · `rowcol` — Nur Scatter mit Small Multiples: je Kachel eigene Achsenbeschriftung (Standard) oder gemeinsam je Zeile und Spalte … |
| `multiplesHero` | bool | `false` | Gibt der ersten Kachel (z. B. „Σ Gesamt" oder der größten Gruppe) mehr Platz; alle Kacheln behalten dieselbe Skala (nach IBCS CT 13) … |
| `multiplesHeroTile` | text | leer | Name der Gruppe, die groß gezeigt wird (Groß-/Kleinschreibung egal, auch der Titel der Bezugs- oder Rest-Kachel), unabhängig vom Schalter „Erste Kachel groß“ … |
| `multiplesSameScale` | bool | `false` | Skaliert auch die Brücken-Modi (Integrierte Brücke, Kategorie-Brücke) über alle Kacheln identisch (angelehnt an IBCS). Standard: aus, jede Brücken-Kachel skaliert für sich … |
| `multiplesAgg` | enum | `sum` | `sum` · `mean` — Was die Bezugskachel und die Rest-Kachel zeigen: die Summe der Gruppen (Standard) oder ihren Durchschnitt … |
| `multiplesRestAgg` | enum | `same` | `same` · `sum` · `mean` — Was die Rest-Kachel (Top N) zeigt: wie die Bezugskachel (Standard, Einstellung darüber), die Summe oder den Durchschnitt der übrigen Gruppen. So zeigt etwa die Ø-Kachel den Durchschnitt und die Rest-Kachel die Summe. |
| `multiplesTotalPos` | enum | `first` | `first` · `last` — Wo die Bezugskachel (Σ bzw. Ø) steht: als erste Kachel (Standard) oder als letzte, unten rechts wie auf dem IBCS-Blatt 13A. |
| `multiplesTotalShade` | bool | `false` | Hinterlegt die Bezugskachel grau, damit sie sich von den Gruppen abhebt. Im Hochkontrast ein Rahmen statt der Fläche. |
| `multiplesTotalLabel` | text | leer | Eigener Titel der Bezugskachel, {n} steht für die Zahl der Gruppen, z. B. „Durchschnitt {n} Standorte“. Leer = „Σ Gesamt“ bzw. „Ø Durchschnitt (n)“. |
| `multiplesRestLabel` | text | leer | Eigener Titel der Rest-Kachel bei „Top N Kacheln“, {n} steht für die Zahl der zusammengefassten Gruppen, z. B. „{n} weitere kleine Standorte“. Leer = „Rest (n)“. |
| `multiplesBasis` | enum | `scenario` | `scenario` · `avg` — Szenario (Standard): jede Kachel vergleicht mit PY bzw. PL. „Durchschnitt aller Kacheln (Ø)“: jede Kachel vergleicht je Kategorie mit dem Durchschnitt aller Gruppen, ohne Hilfs-Measure (Panel „ΔØ“) … |
| `varianceOnly` | bool | `false` | Small Multiples mit Säulen oder Balken: jede Kachel zeigt nur ihr Abweichungs-Panel (ΔØ bzw. ΔPY/ΔPL, Balken oder Pins) auf einer gemeinsamen Δ-Skala, Kategorie- und Szenario-Beschriftung stehen unten … |

**Brücke**

| Property | Typ | Standard | Werte / Beschreibung |
| --- | --- | --- | --- |
| `waterfallStyle` | bool | `false` | Nur Säulen/Balken: zeigt die Kategorien als Wasserfall-Brücke von der Basis (PY/PL) zu AC mit Verbindungslinien, statt als einzelne Balken … |
| `sortMode` | enum | `off` | `off` · `abs` · `signed` · `pct` · `ac` · `series` — Kategorie-Brücke, Wasserfall-Brücke und Balken: ordnet die Kategorien nach \|Δ\| (größter Treiber zuerst), nach Δ mit Vorzeichen (größtes Plus zuerst, unabhängig von gut oder schlecht), nach Δ % oder nach AC … |
| `sortByImpact` | bool | `false` | Nur bei Waterfall bridge: sortiert die Kategorien nach Abweichungsgröße (größter Treiber zuerst). Eine Top-N-Rest-Zeile bleibt am Ende. Auch per Klick auf das ⇅-Symbol im Chart umschaltbar. |
| `bridgeOrientation` | enum | `auto` | `auto` · `bars` · `columns` — Nur Kategorie-Brücke: „Balken (horizontal)" zeigt die Kaskade zeilenweise wie bisher (Kategorien untereinander, Δ%-Pins rechts) … |
| `bridgeBreak` | bool | `false` | Integrierte Brücke, Kategorie-Brücke (Säulen) und Wasserfall: Die Summen-Anker (z. B. PY und AC+FC) werden mit sichtbarem Achsenbruch ⫽ gekürzt, damit die Brückenstufen in echter Höhe lesbar werden … |
| `bridgeSecondNet` | bool | `false` | Integrierte Brücke mit Vorjahr und Plan: neben der Abweichung zur Basis ein zweiter Strich mit der Abweichung der Summe zur anderen Basis (z. B. PL-Brücke mit „+4“ zum Vorjahr) … |

**Tabelle**

| Property | Typ | Standard | Werte / Beschreibung |
| --- | --- | --- | --- |
| `valueColumns` | enum | `ac` | `ac` · `basis` · `all` — Zusätzliche Zahlenspalten neben AC: die Varianzbasis (PY oder PL, je nach Abweichungsbasis) oder beide Referenzszenarien — für druck- und boardtaugliche Tabellen ohne Balken-Interpretation. |
| `autoExpandHierarchy` | bool | `true` | Liegen mehrere Felder in „Kategorie“, klappt das Visual die Drill-Hierarchie automatisch auf: der klickbare Zeilenbaum erscheint sofort beim Hineinziehen, ohne die Drill-Knöpfe im Visual-Kopf … |
| `structureEdit` | bool | `false` | Bearbeitungsmodus: Klick auf eine Zeile öffnet ein kleines Menü mit „Invertieren“, „Ergebniszeile“ und „Aus Summen ausnehmen“ — die Ein-Klick-GuV ohne Datenmodell-Änderung … |
| `resultList` | text | leer | Kommagetrennte Zeilennamen, die als Ergebniszeilen formatiert werden (fett, Trennlinie, vom Σ ausgenommen; im Wasserfall als Anker) … |
| `skipList` | text | leer | Kommagetrennte Zeilennamen, die nicht in Σ-Zeile, Skalen und Wasserfall-Kaskade einfließen (z. B. nachrichtliche Positionen). Die Zeile bleibt sichtbar, wird aber dezent dargestellt … |
| `hideList` | text | leer | Kommagetrennte Zeilennamen, die nur ausgeblendet werden — Σ-Zeile, Skalen und Formeln rechnen weiter mit ihnen (anders als „Aus Summen ausnehmen“). Auch per Klick im Struktur-Modus setzbar … |
| `chartList` | text | leer | Kommagetrennte Zeilennamen: Wenn befüllt, zeigen nur diese Zeilen die Balken-/Pin-Grafiken — alle anderen bleiben reine Zahlenzeilen. Leer = Grafiken überall. Die Σ-Zeile behält ihre Grafik immer … |
| `indentList` | text | leer | Kommagetrennte Zeilennamen, die als „davon:“-Positionen eingerückt und dezent dargestellt werden — ohne Hierarchie-Feld. Meist kombiniert mit „Aus Summen ausnehmen“ … |
| `rowFormats` | text | leer | Zahlenformat pro Zeile, mit Semikolon getrennt: „Marge = 0.0 %; Menge = #,0“. Prozent multipliziert mit 100; Werte erscheinen unskaliert (keine T€-Teilung) — für gemischte €-, %- und Stück-Zeilen. |
| `matrixCompare` | enum | `none` | `none` · `prevcol` — Vergleich innerhalb der Matrix-Spalten: „Δ vs. Vorspalte“ ersetzt das ΔBasis je Block durch die Veränderung zur vorherigen Spalte (Periodenvergleich Q2 vs. Q1, Mär vs. Feb …). |
| `formulaRows` | text | leer | Berechnete Zeilen, mit Semikolon getrennt: „EBIT = Umsatz - Kosten“ ergänzt eine Summenzeile, „Marge = EBIT / Umsatz“ eine %-Zeile. Operanden sind Zeilennamen; Operatoren bitte mit Leerzeichen umgeben … |
| `totalRowPosition` | enum | `bottom` | `bottom` · `top` — Wo die Σ-Gesamtzeile steht: „Unten“ (Standard, deutsche GuV-Lesart) unter allen Zeilen, „Oben“ direkt unter dem Kopf (angelehnt an IBCS). Bleibt beim Scrollen fixiert. |
| `tableTotalLegend` | bool | `false` | Die berechnete Σ-Zeile zeigt in der Balkenspalte die Szenario-Legende mit den Summen (■ AC, □ PL, grau PY) statt eines Balkens und zählt nicht zur Balkenskala: Die Zeilenbalken nutzen die volle Spaltenbreite. Δ-Balken und Δ%-Pin der Σ-Zeile bleiben … |
| `zebraStripes` | bool | `false` | Legt jede zweite Datenzeile mit einem sehr dezenten Hintergrund an — leichtere Zeilenverfolgung in breiten Tabellen. Im Hochkontrast-Modus aus. Standard aus. |
| `rowDensity` | enum | `normal` | `compact` · `normal` · `airy` — Zeilenhöhe: „Kompakt“ für dichte Tabellen, „Normal“ (Standard) wie bisher, „Luftig“ für mehr Weißraum (Präsentation). Skaliert nur die Obergrenze; sehr hohe Visuals bleiben gedeckelt. |
| `gridLines` | enum | `horizontal` | `horizontal` · `none` · `both` — Trennlinien-Stil: „Horizontal“ (Standard) nur Zeilenlinien wie bisher, „Keine“ für ein ruhiges Bild, „Horizontal + vertikal“ ergänzt dezente Spalten-/Blocktrenner. |
| `cellLayout` | enum | `columns` | `columns` · `stacked` — Nur Matrix: „Spalten“ (Standard) zeigt Wert und ΔBasis nebeneinander. „Zwei Zeilen“ setzt den Wert groß nach oben und die kleinere Δ-Zahl direkt darunter in dieselbe Zelle — die Matrix wird etwa halb so breit … |

**KPI-Karten**

| Property | Typ | Standard | Werte / Beschreibung |
| --- | --- | --- | --- |
| `cardStatusBasis` | enum | `basis` | `basis` · `benchmark` — Wogegen Streifen und Hintergrund-Ampel bewerten: gegen die Abweichungsbasis (ΔPL bzw. ΔPY) oder gegen die gebundene Benchmark-Measure — für Monitoring gegen Zielwerte/Schwellen. |
| `cardHighlight` | enum | `both` | `both` · `bad` · `good` — Welche Richtung farbig hervorgehoben wird: beide (Ampel), nur schlechte (Problem-Monitoring — Positives bleibt neutral) oder nur gute (Erfolgs-Board). Gilt für Streifen, Hintergrund, Δ-Zeilen und Bullet. |
| `cardRefValues` | enum | `off` | `off` · `basis` · `all` — Zeigt neben der Abweichung auch den Referenzwert selbst auf der Karte: „Basiswert“ blendet die Vergleichsbasis ein (VJ bzw. Plan), „Alle gebundenen Szenarien“ zusätzlich die übrigen gebundenen Measures (VJ, Plan, Prognose … |
| `cardSort` | enum | `none` | `none` · `deviation` · `worst` · `best` — Ordnet die Karten nach der farbrelevanten Abweichung (Benchmark bzw. ΔPL/ΔPY, je nach Status-Basis): größte Abweichung oben-links — für maximalen Fokus. „Datenreihenfolge“ lässt sie wie im Modell. |
| `cardBars` | bool | `true` | Zeigt die kleine Balken-Brücke Basis → Δ → AC unten auf der Karte. Aus: reine Zahlen-Karte (großer Wert + Δ-Zeilen), ruhiger für dichte KPI-Wände. |
| `cardSameScale` | bool | `false` | Alle Mini-Brücken teilen einen Maßstab: gleiche Beträge ergeben gleich hohe Balken (angelehnt an IBCS: identische Skalen). Für Karten derselben Kennzahl je Kategorie (z. B. Umsatz je Kanal) … |
| `cardTrendChart` | enum | `sparkline` | `off` · `sparkline` · `columns` — Nur mit gebundenem „Trend (Zeit)"-Feld: zeigt die Zeitreihe je Karte unten auf der Karte — als Sparkline (AC-Linie, PY dünn grau dahinter, letzter Punkt markiert und beschriftet, FC gestrichelt) oder als Mini-Säulen … |
| `cardTrendValue` | enum | `last` | `last` · `sum` — Nur mit gebundenem „Trend (Zeit)"-Feld: welche Zahl die Karte groß zeigt … |
| `cardTint` | bool | `false` | Färbt den Karten-Hintergrund dezent: leicht grün wenn besser, leicht rot wenn schlechter als die Status-Basis — neutral (unterhalb der Wesentlichkeit) bleibt ohne Farbe. Für Monitoring-Wände; im Hochkontrast-Modus aus. |
| `cardTintStrength` | numeric | `12` | Bereich 4–40 — Deckkraft der Hintergrund-Färbung in Prozent (4–40). Standard 12 — kräftiger für Kontrollraum-Monitore, dezenter für Board-Reports. |
| `cardBullet` | bool | `false` | Kleines Bullet-Chart auf der Karte: AC-Balken auf hellem Band, Benchmark als Tick — unter der Zahl (Stapel-Layout) bzw. neben den Δ-Zeilen (flaches Layout). Braucht die Benchmark-Rolle. |
| `cardBulletZoom` | bool | `false` | Spreizt das Bullet auf den Bereich um AC und Benchmark statt bei Null zu starten — KPIs nahe am Ziel (97 vs. 99) werden unterscheidbar. Der Achsenbruch am linken Balkenende kennzeichnet die gekappte Skala. |

**Scatter / Bubble**

| Property | Typ | Standard | Werte / Beschreibung |
| --- | --- | --- | --- |
| `scatterQuadrant` | enum | `mean` | `off` · `mean` · `median` — Scatter: gestrichelte Mittellinien teilen die Punktwolke in vier Quadranten — beim Mittelwert (Ø, Standard) oder Median von X und Y. Eine Referenzlinie (Skala-Karte: Y-Wert bzw. X-Wert) ersetzt die jeweilige Mittellinie … |
| `scatterColorBy` | enum | `single` | `single` · `status` · `group` — Scatter: „Einfarbig" zeigt alle Punkte in der AC-Farbe (Standard) … |
| `scatterShapes` | bool | `false` | Nur bei Punktfarbe „Nach Gruppe/Serie": jede Gruppe bekommt zusätzlich eine eigene Form (Kreis · Quadrat · Dreieck · Raute, dann von vorn) — lesbar im Schwarzweiß-Druck und bei Farbfehlsicht; die Legende zeigt die Formen mit … |
| `scatterArrows` | bool | `false` | Nur mit Vorjahr (PY): jeder Punkt bekommt einen dünnen Pfeil vom kleinen grauen PY-Punkt zur AC-Position. Y = PY-Wert; X bleibt gleich, außer das Feld „X-Achse VJ (Scatter)" ist gebunden — dann volle 2D-Bewegung … |
| `scatterTrend` | enum | `off` | `off` · `linear` — Lineare Regression über die sichtbaren Punkte (bei Small Multiples je Kachel) als dünne gepunktete Linie über die Plotbreite. Bei Log-Achsen im logarithmischen Raum gerechnet (Gerade bleibt gerade). Mindestens 3 Punkte. |
| `scatterTrendR2` | bool | `false` | Beschriftet das Ende der Trendlinie mit dem Bestimmtheitsmaß („R² = 0,87"). |
| `scatterTypeTitle` | bool | `false` | Scatter und Bubble: der graue Paneltitel beginnt mit „Scatter · AC × X-Name“. Die übrigen Teile (○ Blasengröße, Farbe = Δ, Punkte außerhalb der Achsen) bleiben immer. Standard aus. |
| `scatterScenarioTag` | bool | `false` | Scatter und Bubble: hängt das Szenario-Kürzel an den Titel der Y-Achse („Umsatz (AC)“) und an den automatischen Diagrammtitel („Umsatz · AC“) … |
| `scatterSizeLegend` | bool | `true` | Nur mit gebundener Blasengröße: drei Referenzkreise (klein · mittel · groß, auf runde Werte gerundet) kompakt in einer freien Ecke des Plots. Bei Small Multiples einmal in der ersten Kachel. |
| `scatterValueLabels` | bool | `false` | Nur mit gebundener Blasengröße: schreibt den Wert der Blasengröße in die Blase (Schrift hell auf dunkler Blase, dunkel auf heller). Passt die Zahl nicht hinein, steht sie hinter dem Namen … |
| `scatterMaxRadius` | numeric | `0` | Bereich 0–200 — Nur mit gebundener Blasengröße: Radius der größten Blase in Pixeln (bei Schrift-Presets mitskaliert). 0 = automatisch (höchstens 22 px) … |
| `scatterBubbleOpacity` | numeric | `55` | Bereich 10–100 — Nur mit gebundener Blasengröße: Deckkraft der Blasen in Prozent (10 bis 100). Standard 55, damit Überlappungen lesbar bleiben; 100 = deckend wie im Portfolio-Blatt 10A. |
| `scatterShareAs` | enum | `value` | `value` · `ratio` — Nur mit gebundenem Feld „Blasenanteil“: Wert = Teil in der Einheit der Blasengröße (Anteil = Teil ÷ Größe, z. B. 23 von 199), Quote = Anteil 0 bis 1 … |
| `scatterTotalBubble` | bool | `false` | Nur mit gebundener Blasengröße: eine Gesamtblase je Kachel bzw. je Diagramm, Fläche = Summe der Blasen, Lage = größengewichtetes Mittel von X und Y, Kreissegment = Summe der Anteile (Feld „Blasenanteil“) … |
| `scatterTotalLayer` | enum | `back` | `back` · `front` — Gesamtblase hinter den Blasen (Standard) oder halbtransparent davor, wie im IBCS-Blatt 10E. Davor nimmt nur ihr Umriss Klicks und Tooltips an, die Blasen darunter bleiben bedienbar. |
| `scatterTotalColor` | color | `#404040` | Umriss, Kreissegment und Schrift der Gesamtblase. Standard Dunkelgrau; das Blatt zeichnet Rot, das in ChartKitchen sonst für ungünstige Abweichungen steht. |
| `scatterEmphFill` | bool | `false` | Hervorgehobene Punkte (Liste „Kategorien hervorheben“ bzw. Token emphasize) bekommen die Hervorhebungsfarbe als Füllung statt eines Rings, etwa für Zukäufe. Im Hochkontrast-Modus bleibt die Füllung in Vordergrundfarbe. |
| `scatterEmphColor` | color | `#0064FF` | Füllfarbe der hervorgehobenen Punkte, wenn „Hervorhebung als Farbe“ an ist. |
| `scatterEmphLabel` | text | leer | Legendeneintrag für die Hervorhebungsfarbe (z. B. „Zukäufe 12/25“). Leer = kein Eintrag. |
| `scatterGroupColor1` | color | `#404040` | Nur bei Punktfarbe „Nach Gruppe/Serie“: Farbe der Gruppe in dieser Position (Reihenfolge des ersten Auftretens). Der Standard ist die gedeckte Palette; ab der 7. Gruppe grau … |
| `scatterGroupColor2` | color | `#3D78B2` | Nur bei Punktfarbe „Nach Gruppe/Serie“: Farbe der Gruppe in dieser Position (Reihenfolge des ersten Auftretens). Der Standard ist die gedeckte Palette; ab der 7. Gruppe grau … |
| `scatterGroupColor3` | color | `#B0702A` | Nur bei Punktfarbe „Nach Gruppe/Serie“: Farbe der Gruppe in dieser Position (Reihenfolge des ersten Auftretens). Der Standard ist die gedeckte Palette; ab der 7. Gruppe grau … |
| `scatterGroupColor4` | color | `#93B5D8` | Nur bei Punktfarbe „Nach Gruppe/Serie“: Farbe der Gruppe in dieser Position (Reihenfolge des ersten Auftretens). Der Standard ist die gedeckte Palette; ab der 7. Gruppe grau … |
| `scatterGroupColor5` | color | `#C2B04E` | Nur bei Punktfarbe „Nach Gruppe/Serie“: Farbe der Gruppe in dieser Position (Reihenfolge des ersten Auftretens). Der Standard ist die gedeckte Palette; ab der 7. Gruppe grau … |
| `scatterGroupColor6` | color | `#9F5989` | Nur bei Punktfarbe „Nach Gruppe/Serie“: Farbe der Gruppe in dieser Position (Reihenfolge des ersten Auftretens). Der Standard ist die gedeckte Palette; ab der 7. Gruppe grau … |
| `scatterQuadLabelTR` | text | leer | Dezente Beschriftung der Quadranten-Ecke (z. B. „Stars" oben rechts). Leer = aus. Nur bei aktiven Quadranten-Linien; weicht Punkten nach Möglichkeit aus. |
| `scatterQuadLabelTL` | text | leer | Dezente Beschriftung der Quadranten-Ecke. Leer = aus. Nur bei aktiven Quadranten-Linien; weicht Punkten nach Möglichkeit aus. |
| `scatterQuadLabelBL` | text | leer | Dezente Beschriftung der Quadranten-Ecke. Leer = aus. Nur bei aktiven Quadranten-Linien; weicht Punkten nach Möglichkeit aus. |
| `scatterQuadLabelBR` | text | leer | Dezente Beschriftung der Quadranten-Ecke. Leer = aus. Nur bei aktiven Quadranten-Linien; weicht Punkten nach Möglichkeit aus. |
| `scatterPath` | enum | `off` | `off` · `line` — Verbindet je Einheit (Feld „Stack-Serie“, ohne Serie ein einziger Pfad) die Punkte in der Reihenfolge der Kategorie, die hier die Periode ist (z. B. Jahre 2017 bis 2025), mit einer dünnen Linie in der Farbe der Einheit, wie in den … |
| `scatterPathLabels` | enum | `auto` | `auto` · `ends` · `all` · `off` — Zeitpfad: Periodenlabels an den Punkten (Jahreszahlen werden zu „'17“ verkürzt) … |
| `scatterPathArrow` | bool | `false` | Zeitpfad: Pfeilspitze am letzten Segment jeder Einheit, zeigt die Richtung der jüngsten Bewegung. Die IBCS-Blätter zeichnen ohne. Standard aus. |
| `scatterPathDelta` | bool | `false` | Zeitpfad: für die hervorgehobenen Einheiten (Liste „Kategorien hervorheben“) dünne Hilfslinien vom ersten und letzten Punkt zu den Achsen, Δ X als Pfeil unter der X-Achse und Δ Y als Pfeil rechts neben dem Plot, Δ Y in … |
| `scatterPathDeltaXColor` | enum | `ink` | `ink` · `emph` — Zeitpfad mit Start-Ende-Abweichungen: Farbe von Pfeil und Zahl Δ X unter der X-Achse. Neutral in Tinte (Standard) oder in der Hervorhebungsfarbe des Scatters, wie im IBCS-Blatt 07D. Im Hochkontrast immer Tinte. |
| `scatterPlay` | bool | `false` | Blendet einen ▶-Button ein (Rosling-Modus): die Kategorie wird zur Zeitachse — je Periode ein Bild, die Punkte (je Wert des Felds „Serie") gleiten von Periode zu Periode, die Periode steht groß im Hintergrund … |

**Persistierte Zustände** (nicht im Format-Pane; das Visual schreibt sie per `persistProperties`, ein Agent kann sie
vorkonfigurieren — Formate siehe „Persistierte Zustände“ außerhalb dieses Blocks):

- text: `templateApplied`; `smartStartDismissed`; `pnlView`; `tableExpanded`; `tableSort`; `tableColExpanded`;
  `tableNameWidth`; `tableColWidths`; `cardSortSel`

Enum-Labels:

- `template`: `off` = Aus (keine Vorlage); `C01` = C01 · Gestapelte Säulen (Serie);
  `C02` = C02 · Gestapelte Balken (Serie); `C03` = C03 · Säulen + Varianzen (PY);
  `C04` = C04 · Balken + Varianzen (PL); `C05` = C05 · Integrierte Brücke (Zeit);
  `C06` = C06 · Kategorie-Brücke vertikal; `C07` = C07 · Gestapelte Fläche (08A);
  `C08` = C08 · Linie (lange Zeitreihe); `C09` = C09 · Scatter; `C10` = C10 · Bubble (Scatter + Größe);
  `C12` = C12 · Waterfall / Brücke; `C13` = C13 · Small Multiples; `C14` = C14 · Balkentabelle nach ΔPL (04A);
  `C15` = C15 · Balkentabelle nach ΔPL % (04B); `C16` = C16 · Balkentabelle nach AC (04C);
  `C17` = C17 · Kategorie-Brücke waagerecht (06E); `C18` = C18 · Abweichungs-Scatter ΔPY % × ΔPL % (10F);
  `C19` = C19 · Säulen gegen Plan + Jahressäule (03B); `C20` = C20 · Bestand und Fluss (08E bis 08H);
  `C21` = C21 · Kumulierte Linie mit R12 und Monatssäulen (07C); `C22` = C22 · Serienlinien mit Index (07A);
  `C23` = C23 · Scatter-Zeitpfad (07D, 07E); `C24` = C24 · Blasen mit Anteil (10E, 10G);
  `C25` = C25 · Marimekko (02F)
- `orientation`: `columns` = Säulen (Zeit); `bars` = Balken (Struktur); `line` = Linie (lange Zeitreihe);
  `waterfall` = Waterfall / Brücke; `intwaterfall` = Integrierte Brücke (Zeit);
  `catbridge` = Kategorie-Brücke (Struktur); `table` = Tabelle; `pareto` = Pareto (Struktur);
  `dumbbell` = Dumbbell · Vorher/Nachher (Struktur); `slope` = Slope · Vorher/Nachher;
  `scatter` = Scatter / Bubble (Korrelation); `cards` = KPI-Karten (Kacheln); `pnl` = GuV-Statement;
  `stockflow` = Bestand & Fluss (Zeit)
- `comparisonMode`: `auto` = Auto; `py` = Vorjahr (PY); `plan` = Plan (PL); `fcrev` = FC Vormonat (Revision)
- `cumulativeKind`: `ytd` = YTD (Jahr kumuliert); `qtd` = QTD (Quartal kumuliert);
  `r12` = R12 (rollierende 12 Perioden)
- `timeAggregation`: `sum` = Summe; `last` = Letzter Wert
- `acFcSplit`: `off` = Aus (FC nur, wo AC fehlt); `full` = FC = Vollmonatsprognose (Aufstockung);
  `rest` = FC = Restmonat (additiv)
- `highlightStyle`: `band` = Band hinter der Kategorie; `ellipse` = Ellipse um die Werte
- `highlightTarget`: `all` = Alle Zahlen der Kategorie; `value` = Wert; `delta` = Abweichung Δ;
  `deltaPct` = Abweichung Δ %
- `ratioNarrow`: `off` = Aus; `auto` = Automatisch (Format mit %); `on` = Immer
- `pinStyle`: `auto` = Automatisch (je Modus); `round` = Rund; `square` = Quadratisch
- `pinHeadColor`: `scenario` = Szenario (AC massiv, FC schraffiert, PL hohl);
  `variance` = Abweichungsfarbe (alle Modi, auch Tabelle und Brücken)
- `stackShape`: `columns` = Säulen; `area` = Fläche
- `areaValueLabels`: `auto` = Automatisch (ausdünnen); `ends` = Erste und letzte Periode; `off` = Aus
- `stackLegendPos`: `end` = Rechts neben der letzten Säule; `start` = Links neben der ersten Säule
- `stackNormalize`: `off` = Werte; `pct100` = 100 % (Anteile)
- `stackThickness`: `equal` = Gleich; `total` = Nach Zeilensumme (Marimekko)
- `stackBlocks`: `off` = Aus; `gap` = Abstand zwischen Blöcken; `subtotals` = Zwischensumme je Block;
  `subtotalsButLast` = Zwischensummen außer letztem Block
- `stackHighlightMarks`: `auto` = Automatisch; `arrow` = Pfeil; `arrowShare` = Pfeil und Anteil;
  `none` = Keine
- `restRowSort`: `end` = Am Ende; `rank` = Auf ihrem Rang
- `varianceTagAt`: `title` = Paneltitel; `zero` = An der Nulllinie
- `sfStockAt`: `end` = Ende der Periode; `center` = Mitte der Periode
- `axisGroups`: `auto` = Aus der Hierarchie; `off` = Aus
- `lineMarkerShape`: `circle` = Kreise; `square` = Quadrate (AC gefüllt, FC schraffiert, PL hohl)
- `linePeriodColumns`: `off` = Aus; `same` = Gleiche Skala (hinter den Linien)
- `lineGapMarkers`: `off` = Aus; `actual` = Am letzten Ist-Monat; `end` = Am Jahresende; `both` = Beide
- `lineIndex`: `off` = Aus (Werte); `base100` = Index (Basis = 100)
- `lineSeriesColor`: `tones` = Grautöne; `palette` = Gruppenpalette
- `lineSeriesLabels`: `ends` = Endwerte; `groups` = Gruppenanfänge und Ende; `all` = Alle Punkte;
  `none` = Keine
- `multiplesOrder`: `rank` = Nach Größe; `data` = Wie in den Daten
- `multiplesSharedAxes`: `off` = Je Kachel; `rowcol` = Gemeinsam je Zeile und Spalte
- `multiplesAgg`: `sum` = Summe; `mean` = Durchschnitt
- `multiplesRestAgg`: `same` = Wie die Bezugskachel; `sum` = Summe; `mean` = Durchschnitt
- `multiplesTotalPos`: `first` = Erste Kachel; `last` = Letzte Kachel
- `multiplesBasis`: `scenario` = Szenario (PY / PL); `avg` = Durchschnitt aller Kacheln (Ø)
- `sortMode`: `off` = Aus (Datenreihenfolge); `abs` = Nach Wirkung |Δ|;
  `signed` = Nach Δ (größtes Plus zuerst); `pct` = Nach Δ %; `ac` = Nach AC;
  `series` = Nach erster Serie (Stapel)
- `bridgeOrientation`: `auto` = Automatisch; `bars` = Balken (horizontal); `columns` = Säulen (vertikal)
- `valueColumns`: `ac` = Nur AC; `basis` = AC + Varianzbasis; `all` = AC · PY · PL
- `matrixCompare`: `none` = Aus (Δ zur Basis); `prevcol` = Δ zur Vorspalte
- `totalRowPosition`: `bottom` = Unten (unter den Zeilen); `top` = Oben (unter dem Kopf)
- `rowDensity`: `compact` = Kompakt; `normal` = Normal; `airy` = Luftig
- `gridLines`: `horizontal` = Horizontal; `none` = Keine; `both` = Horizontal + vertikal
- `cellLayout`: `columns` = Spalten (Wert · Δ nebeneinander); `stacked` = Zwei Zeilen: Wert oben, Δ darunter
- `cardStatusBasis`: `basis` = Abweichungsbasis (ΔPL/ΔPY); `benchmark` = Benchmark (BM)
- `cardHighlight`: `both` = Gut & schlecht; `bad` = Nur schlechte; `good` = Nur gute
- `cardRefValues`: `off` = Nur Abweichungen (Δ); `basis` = Basiswert (VJ oder Plan);
  `all` = Alle gebundenen Szenarien
- `cardSort`: `none` = Datenreihenfolge; `deviation` = Größte Abweichung zuerst;
  `worst` = Schlechteste zuerst (oben); `best` = Beste zuerst (oben)
- `cardTrendChart`: `off` = Aus (Mini-Brücke wie bisher); `sparkline` = Sparkline; `columns` = Säulen
- `cardTrendValue`: `last` = Letzter Wert (aktuelle Periode); `sum` = Summe über alle Perioden
- `scatterQuadrant`: `off` = Aus; `mean` = Mittelwert (Ø); `median` = Median
- `scatterColorBy`: `single` = Einfarbig (AC); `status` = Status ΔPY/ΔPL (gut · schlecht · grau);
  `group` = Nach Gruppe/Serie (Legende)
- `scatterTrend`: `off` = Aus; `linear` = Linear
- `scatterShareAs`: `value` = Wert (Teil der Blasengröße); `ratio` = Quote (0 bis 1)
- `scatterTotalLayer`: `back` = Hinter den Blasen; `front` = Davor, halbtransparent
- `scatterPath`: `off` = Aus; `line` = Linie durch die Perioden
- `scatterPathLabels`: `auto` = Auto (wo Platz ist); `ends` = Start und Ende; `all` = Alle Perioden;
  `off` = Aus
- `scatterPathDeltaXColor`: `ink` = Neutral (Tinte); `emph` = Hervorhebungsfarbe

### Objekt `ibcsTitle` (Karte „ChartKitchen-Titel“)

| Property | Typ | Standard | Werte / Beschreibung |
| --- | --- | --- | --- |
| `show` | bool | `true` | Standardisierter Titel angelehnt an IBCS: KPI · Einheit · Zeitraum: Szenarien. |
| `unitLine` | text | leer | Zeile über dem KPI-Namen: wer berichtet, z. B. Unternehmen, Segment oder Konsolidierungskreis. Leer = keine Zeile. |
| `kpi` | text | leer | – |
| `period` | text | leer | – |
| `message` | text | leer | – |
| `autoMessage` | bool | `false` | Erzeugt die Botschafts-Zeile (Treiber-Text) automatisch aus Gesamtabweichung und größten Treibern, wenn keine eigene Botschaft eingegeben ist. Standard aus. |
| `messagePosition` | enum | `below` | `below` · `above` — Unter dem Titel (Standard, wie bisher) oder darüber: die Botschaft zuerst, angelehnt an die IBCS-Regel „Botschaft vor dem Titel“. |
| `autoMessageStyle` | enum | `excerpt` | `excerpt` · `sentence` — Datenauszug (Standard, wie bisher: „ΔPL +171 (+1,4 %) · stärkster Treiber: …“) oder ganzer Satz in der Sprache des Berichts (Deutsch, Englisch, Spanisch, Japanisch): „Umsatz liegt 171 (1,4 %) über PL; stärkster Treiber Jul … |
| `sortInTitle` | bool | `false` | Hängt „sortiert (↓)“ an den Titel, wenn die Kategorien absteigend sortiert sind (Sortierung nach Wirkung, Wert oder Kopfsortierung der Tabelle). Standard aus. |
| `benchmarkInTitle` | bool | `false` | Nennt den gebundenen Benchmark (Rolle „Benchmark“) mit seinem Namen im Titel, z. B. „AC vs. PY, BM Markt“. Standard aus. |
| `periodAuto` | enum | `columns` | `columns` · `time` — Ohne eigenen Zeitraum schreibt der Titel bei Säulen „erste bis letzte Kategorie“. Wie bisher (Standard): bei allen Säulen … |
| `footer` | text | leer | Fußzeile unten links — z. B. Datenstand und Quelle: „Ist per Jun 2026 · Stand 05.07. · Quelle: SAP FI". |
| `source` | text | leer | Quelle der Daten für die Fußzeile („Quelle: SAP FI“). Leer = keine Angabe. |
| `asOf` | text | leer | Datenstand für die Fußzeile („Stand: 05.07.2026“). Leer = keine Angabe. |
| `adjustedNote` | text | leer | Kennzeichnet eine bereinigte Kennzahl: der KPI-Name im Titel bekommt ein „*“, die Fußzeile erklärt es („* bereinigt um Währungseffekte“). Leer = keine Kennung. |
| `filterFooter` | bool | `false` | Zweite Fußzeile mit dem Filterkontext: zeigt die gebundene „Filter-Info“-Text-Measure (Report-Filter sind für Custom Visuals nicht per API sichtbar) plus den Anzeige-Zustand des Visuals selbst — YTD, Top-N, In-Chart-Sortierung, Σ-Ausschlüsse, Vergleich. |

Enum-Labels:

- `messagePosition`: `below` = Unter dem Titel; `above` = Über dem Titel
- `autoMessageStyle`: `excerpt` = Datenauszug; `sentence` = Ganzer Satz
- `periodAuto`: `columns` = Bei allen Säulen; `time` = Nur Zeitachsen

### Objekt `labels` (Karte „Datenbeschriftungen“)

| Property | Typ | Standard | Werte / Beschreibung |
| --- | --- | --- | --- |
| `show` | bool | `true` | – |
| `labelDensity` | enum | `auto` | `auto` · `all` · `ends` — Steuert die Ausdünnung der Wertbeschriftungen: „Automatisch" blendet bei Platzmangel aus (bisheriges Verhalten), „Alle" beschriftet jeden Punkt (kann überlappen), „Anfang · Ende · Extrema" zeigt nur ersten/letzten Wert sowie … |
| `fontPreset` | enum | `compact` | `compact` · `fullhd` · `presentation` — Skaliert alle Schriften im Visual auf einmal: HD ×1 (Standard) · Full HD ×1,5 (empfohlen für 1080p-Berichte) · UHD ×2. |
| `fontScale` | numeric | `100` | Bereich 50–300 — Vergrößert bzw. verkleinert ALLE Beschriftungen zusätzlich zum Preset um einen freien Faktor (50–300 %). 100 = neutral. Preset × Faktor ergibt die effektive Schriftgröße. |
| `decimalsFromFormat` | bool | `false` | An = die Beschriftungen zeigen die Nachkommastellen aus dem Formatstring des Measures, wie Tooltips und die Standard-Visuals: 0 sind feste Stellen, # wahlweise (#,0.## zeigt 12,5 und 12), ohne die Regel „höchstens 3 … |
| `decimals` | numeric | `1` | Bereich 0–3 |
| `displayUnits` | enum | `auto` | `auto` · `none` · `k` · `m` · `b` |
| `financeFormat` | bool | `false` | Finanzkonvention für Zahlen: negative Werte in Klammern statt Minuszeichen — (1.234) — und Null als „–". Gilt für Wert- und Δ-Beschriftungen inkl. Δ %. |
| `roundedZero` | enum | `signed` | `signed` · `plain` — Eine Abweichung, die nicht null ist, aber auf null rundet: Vorzeichen behalten („+0,0“, die Richtung bleibt neben Pin oder Balken lesbar) oder ohne Vorzeichen wie in den Referenzblättern („0,0“). Gilt für Δ, Δ % und Pp … |
| `numberStyle` | enum | `locale` | `locale` · `notation` — Gebietsschema (Standard): Tausendertrenner und Minus wie in den Ländereinstellungen … |
| `unitStyle` | enum | `auto` | `auto` · `short` — Nach Sprache (Standard): deutsch „Mio. EUR“, „Tsd. EUR“, sonst „mEUR“, „kEUR“. Immer kurz: „kEUR“, „mEUR“, „bnEUR“ auch auf Deutsch (Titel, Achsentitel, Legenden). |
| `timeStyle` | enum | `classic` | `classic` · `notation` — Klassisch (Standard): Datumsachsen „Mär 26“, „YTD“, „R12“, Zeiträume „Jan – Mär“. Notation: ISO-Datum („2026-03“, mit Tagen „2026-03-05“), kumuliert bis zum letzten Monat „_Jun“, gleitend „~Jun“, Zeiträume „Jan..Mär“. |
| `restItalic` | enum | `all` | `all` · `name` — Gestapelte Säulen und Balken: Rest-Zeilen („Sonstige“, Top-N-Rest) kursiv. Alles (Standard ab 1.60): Name und Zahlen der Zeile (Segmentwerte, Summe, Anteil, Summen-Panel); nur Name: wie bis 1.59. |
| `sumSafeRounding` | bool | `false` | Rundet die Wertbeschriftungen nach dem Restwertverfahren so, dass sie exakt auf die Σ-Kopfzeile aufaddieren — keine Rundungsdifferenz-Nachfragen mehr … |
| `unitSuffix` | bool | `true` | An = jede Beschriftung trägt Größenordnung und Einheit („18,5M“). Aus = nur die Zahl („18,5“), die Einheit steht einmal im Titel („Nettoumsatz in Mio. EUR“), angelehnt an IBCS. |
| `labelAc` | text | leer | Eigener Begriff für AC in Titeln, Spaltenköpfen und Legenden (z. B. „Ist"). Leer = AC. |
| `labelPy` | text | leer | Eigener Begriff für PY, auch in ΔPY-Überschriften (z. B. „VJ"). Leer = PY. |
| `labelPl` | text | leer | Eigener Begriff für PL, auch in ΔPL-Überschriften (z. B. „Budget"). Leer = PL. |
| `labelFc` | text | leer | Eigener Begriff für FC (z. B. „Prognose"). Leer = FC. |
| `fontSize` | fontSize (pt) | `10` | Bereich 6–24 — Feinjustierung: Basis-Schriftgröße der Beschriftungen in pt. Wird mit Preset und Skalierungs-Faktor multipliziert — im Normalfall genügen Preset und „Alle Beschriftungen skalieren %". |

Enum-Labels:

- `labelDensity`: `auto` = Automatisch (ausdünnen); `all` = Alle; `ends` = Anfang · Ende · Extrema
- `fontPreset`: `compact` = HD (Dashboard-Kachel); `fullhd` = Full HD (1080p);
  `presentation` = UHD (4K / Beamer)
- `displayUnits`: `auto` = Auto; `none` = Keine; `k` = Tausend (k); `m` = Millionen (M); `b` = Milliarden (B)
- `roundedZero`: `signed` = Vorzeichen behalten (+0,0); `plain` = Ohne Vorzeichen (0,0)
- `numberStyle`: `locale` = Wie Gebietsschema (1.234 · -5);
  `notation` = Schmales Leerzeichen, echtes Minus (1 234 · −5)
- `unitStyle`: `auto` = Nach Sprache (Mio. EUR · mEUR); `short` = Immer kurz (kEUR · mEUR)
- `timeStyle`: `classic` = Klassisch (Mär 26 · YTD · Jan – Mär);
  `notation` = Notation (2026-03 · _Jun · ~Jun · Jan..Mär)
- `restItalic`: `all` = Name und Zahlen; `name` = Nur Name

### Objekt `categoryAxis` (Karte „Kategorienachse“)

| Property | Typ | Standard | Werte / Beschreibung |
| --- | --- | --- | --- |
| `fontSize` | fontSize (pt) | `10` | Bereich 6–24 |

### Objekt `colors` (Karte „Farben“)

| Property | Typ | Standard | Werte / Beschreibung |
| --- | --- | --- | --- |
| `appearance` | enum | `auto` | `auto` · `light` · `dark` — „Auto" erkennt dunkle Berichts-Themes an der Hintergrundfarbe und stellt Schrift, Achsen und Flächen auf helle Töne um. Bei manuell dunkel eingefärbten Seiten (ohne dunkles Theme) „Dunkel" wählen. |
| `variancePreset` | enum | `custom` | `custom` · `blueOrange` · `greenRed` · `mono` — „Blau/Orange" setzt Gut/Schlecht auf das ColorBrewer-Paar #2C7BB6/#E66101, über die Helligkeit auch bei Farbenblindheit unterscheidbar; weil Blau in der IBCS-angelehnten Notation „neutral" bedeutet … |
| `useTheme` | bool | `false` | Übernimmt Good/Bad und Neutralfarben aus dem Berichtsdesign (Theme) statt der Farbwähler unten. |
| `actualColor` | color | `#404040` | – |
| `previousYearColor` | color | `#B3B3B3` | – |
| `planColor` | color | `#404040` | – |
| `goodColor` | color | `#1E8F9E` | Standard ist das DatenWG-Teal (#1E8F9E) statt klassischem Grün — durch den Blauanteil bleibt „gut“ auch bei Rot-Grün-Schwäche klar vom Rot unterscheidbar. Hier übersteuerbar. |
| `badColor` | color | `#D64541` | – |
| `neutralColor` | color | `#2F75B5` | Farbe für Abweichungen ohne Wertung (Kategorien in „Neutral je Kategorie“ oder mit Zeilentyp „neutral“). Standard Blau #2F75B5 wie in der IBCS-angelehnten Notation. |
| `badHatch` | bool | `false` | Zeichnet schlechte Abweichungen zusätzlich waagrecht gestreift, damit sie auch ohne Farbe (Graustufendruck, Farbsehschwäche) erkennbar sind. Die diagonale Schraffur bleibt der Prognose (FC) vorbehalten … |

Enum-Labels:

- `appearance`: `auto` = Auto (Theme erkennen); `light` = Hell; `dark` = Dunkel
- `variancePreset`: `custom` = Farbwähler unten (Teal/Rot); `blueOrange` = Blau/Orange (ColorBrewer);
  `greenRed` = Grün/Rot (klassisch); `mono` = S/W-Druck (Graustufen, Schraffur)

### Objekt `scale` (Karte „Skala & Referenzlinie“)

**Skalen-Sync**

| Property | Typ | Standard | Werte / Beschreibung |
| --- | --- | --- | --- |
| `fixedMax` | numeric | `0` | Minimum 0 — Skaliert das Basis-Chart mindestens bis zu diesem Wert, für identische Skalen über mehrere Visuals (angelehnt an IBCS). 0 = automatisch. Größere Datenwerte erweitern die Skala weiterhin. |
| `fixedMin` | numeric | `0` | Maximum 0 — Skaliert das Basis-Chart nach unten mindestens bis zu diesem negativen Wert, als Gegenstück zum Mindest-Maximum für gleiche Skalen mit negativen Werten. 0 = automatisch. Kleinere Datenwerte erweitern die Skala weiterhin. |
| `fixedVarMax` | numeric | `0` | Minimum 0 — Wie oben, für das absolute Abweichungs-Panel (symmetrisch ±). 0 = automatisch. |
| `capOverflow` | bool | `false` | Macht das Skalen-Maximum hart: größere Werte werden gekappt und mit Doppelstrich markiert (Label zeigt den echten Wert). Nicht bei der gestapelten Fläche. |
| `capOutliers` | enum | `off` | `off` · `pins` · `all` — Kappt einzelne Abweichungen, die weit über den übrigen liegen (Tukey: über Q3 + Faktor × Interquartilsabstand, ab 8 Werten) … |
| `capFactor` | numeric | `4` | Bereich 1–20 — Ab welchem Abstand eine Abweichung als Ausreißer gilt: Q3 + dieser Faktor × Interquartilsabstand der Beträge. Kleiner = mehr Kappungen. Standard 4 wie im P&L Statement byDatenWG. |

**Scatter-Achsen**

| Property | Typ | Standard | Werte / Beschreibung |
| --- | --- | --- | --- |
| `xMin` | text | leer | Nur Scatter: fixiert die Achsengrenze (z. B. 0 oder 0.25; k/M/B-Suffixe wie bei der Referenzlinie). Leer = automatisch. Für identische Achsen über mehrere Scatter einer Seite … |
| `xMax` | text | leer | Nur Scatter: fixiert die Achsengrenze. Leer = automatisch. |
| `yMin` | text | leer | Nur Scatter: fixiert die Achsengrenze. Leer = automatisch. |
| `yMax` | text | leer | Nur Scatter: fixiert die Achsengrenze. Leer = automatisch. |
| `xLogScale` | bool | `false` | Nur Scatter: logarithmische X-Achse (Ticks als Dekaden bzw. 1-2-5-Schritte) … |
| `yLogScale` | bool | `false` | Nur Scatter: logarithmische Y-Achse (AC). Greift nur, wenn alle Y-Werte größer 0 sind — sonst linear mit Hinweis im Bearbeiten-Modus. |
| `ratioRays` | text | leer | Nur Scatter: Strahlen durch den Ursprung für feste Quoten Y ÷ X (z. B. Umsatz je Mitarbeiter), Liste mit Semikolon getrennt, z. B. „1; 0,7; 0,35“ (k/M/B-Suffixe wie bei der Referenzlinie) … |
| `ratioRayUnit` | text | leer | Zusatz hinter der Quote an den Strahlen und im Tooltip, z. B. „mEUR/Rep“. Leer = nur die Zahl. |

**Referenzlinie**

| Property | Typ | Standard | Werte / Beschreibung |
| --- | --- | --- | --- |
| `refLine` | text | leer | Zeichnet eine Ziel-/Schwellenlinie bei diesem Wert quer durch das Basis-Chart. Leer = aus. |
| `refLineLabel` | text | leer | – |
| `xRefLine` | text | leer | Nur Scatter: senkrechte Ziel-/Schwellenlinie bei diesem X-Wert (z. B. 0.15 für 15 % Marge). Ersetzt die X-Quadrantenlinie; die Y-Referenzlinie oben ersetzt die Y-Quadrantenlinie. Leer = aus. |

**Wasserfall-Achse**

| Property | Typ | Standard | Werte / Beschreibung |
| --- | --- | --- | --- |
| `wfAxisBreak` | enum | `off` | `off` · `auto` · `on` — Achsenschnitt (angelehnt an IBCS UN 5.3) für Wasserfälle mit großem Sockel: Anker und Zwischensummen werden mit ⫽ gekürzt, die Abweichungen darüber werden lesbar. Aus = immer nullbasiert, kein Chip … |
| `wfBreakAt` | numeric | `0` | Minimum 0 — Wert, bis zu dem die Achse gestaucht wird. 0 = automatisch (runder Wert unterhalb des niedrigsten Stands). Liegt ein Anker oder eine Abweichung darunter, wird nicht geschnitten. |

Enum-Labels:

- `capOutliers`: `off` = Aus; `pins` = Δ-%-Pins; `all` = Pins und Δ-Balken
- `wfAxisBreak`: `off` = Aus (nullbasiert); `auto` = Auto (Leser entscheidet per Chip);
  `on` = An (Achse geschnitten)

### Objekt `commentsPanel` (Karte „Kommentare“)

| Property | Typ | Standard | Werte / Beschreibung |
| --- | --- | --- | --- |
| `showPanel` | bool | `true` | Zeigt die Kommentare als nummerierte Liste rechts neben dem Chart — bleibt auch im PDF/PowerPoint-Export sichtbar. |
| `commentFontSize` | numeric | `10` | Bereich 8–24 — Schriftgröße der Kommentar-Liste in pt (8–24). Wird zusätzlich mit dem Schrift-Preset und dem Skalierungs-Faktor multipliziert, skaliert also mit dem Rest des Visuals mit. |
| `editComments` | bool | `false` | Kommentar-Modus: Klick auf eine Kategorie öffnet ein Eingabefeld — der Kommentar wird im Bericht gespeichert (bookmark-fähig, wandert mit der PBIX). Solange der Modus an ist, filtern Klicks nicht quer. Standard aus. |

**Persistierte Zustände** (nicht im Format-Pane; das Visual schreibt sie per `persistProperties`, ein Agent kann sie
vorkonfigurieren — Formate siehe „Persistierte Zustände“ außerhalb dieses Blocks):

- text: `userComments`

### Objekt `emptyState` (Karte „Leer-Zustand“)

| Property | Typ | Standard | Werte / Beschreibung |
| --- | --- | --- | --- |
| `mode` | enum | `hub` | `hub` · `demo` · `fields` · `message` — Was der Bericht-Autor im Bearbeitungsmodus sieht, solange keine Daten dargestellt werden: der Start-Hub (Standard: Checkliste „Loslegen“, Feature-Tour, Chart-Vorlagen nach Zweck, Demo-Galerie, Feld-Intro mit allen … |
| `showDocsButton` | bool | `true` | Zeigt in der Leiste des Start-Hubs (auch über „☰ Start“) den Knopf „📖 Doku öffnen“, der die ChartKitchen-Dokumentation im Browser öffnet. Aus = kein Knopf, das Visual öffnet keine Webseite … |
| `title` | text | leer | Ersetzt die Überschrift „ChartKitchen byDatenWG", wenn keine Daten dargestellt werden (Felder leer oder Auswahl ohne Zeilen). Im Lesemodus erscheint dann nur Titel + Text statt der Modus-Galerie. |
| `body` | text | leer | Textkörper unter dem Titel im Leer-Zustand — z. B. ein Hinweis, welche Filter der Leser prüfen soll. |

Enum-Labels:

- `mode`: `hub` = Start-Hub (Loslegen, Tour, Vorlagen, Demo, Felder);
  `demo` = Demo-Galerie (Chart-Typ wählen); `fields` = Feld-Intro (welches Feld wohin);
  `message` = Eigene Nachricht (Titel / Text unten)
<!-- gen:properties:end -->

### Hinweise zu einzelnen Properties (handgeschrieben)

Das Wichtigste, was die gekürzten Tabellenbeschreibungen oben nicht tragen:

- **`emptyState` bei Auswahl ohne Zeilen (ab 1.62):** Ist Actual oder Forecast
  gebunden (laut `metadata.columns` oder Wertspalten) und kommen null Zeilen, zeichnet `renderNoRows` nur den Satz
  „Keine Daten für die aktuelle Auswahl“ (`Es_NoRows`, `data-icd="no-rows"`), in Lese- und Bearbeitungsmodus, ohne
  Hub und Galerie; `emptyState.mode` wirkt dann nicht. `title`/`body` gewinnen (Leser-Karte ohne Vorschauen). Ohne
  Wert-Measure bleibt der Start-Hub bzw. die Leser-Karte. Tooltips und aria-labels nennen Werte über `cfg.fmtTip` im
  Format der Measure ohne Anzeigeeinheit; Tests im Harness dürfen dort keine gerundeten Texte („0,8M“) erwarten.

- **`chart.template`:** Mapping Vorlage → Properties und die PBIR-Regeln (`template` ± `templateApplied`)
  stehen unter „Neu in 1.49“ und in Falle 9. Re-Apply per Hub-Galerie (ab 1.50) oder ↺-Chip.
- **`chart.acFcSplit`:** `full` = Säule max(AC, FC), bei Kosten das betragsgrößere (ab 1.63), `rest` = AC + FC. Die falsche Wahl zählt den
  angebrochenen Monat doppelt — muss zur FC-Measure-Definition passen (Falle 4).
- **`chart.topN`:** wirkt in allen Struktur-Modi (Bars, Kategorie-Brücke, Tabelle, Dumbbell, KPI-Karten),
  nicht nur in `bars`.
- **`chart.exceptionOnly`:** braucht eine Wesentlichkeits-Schwelle (`materialityAbs`/`materialityPct`);
  wirkt nur in `bars`, `cards` und flacher Tabelle (nicht in Matrix/Hierarchie, Zeitachsen oder Kaskaden);
  Σ bleibt treu, ⚠-Chip im Chart.
- **`chart.highlight`:** ab 1.42 in allen Modi inkl. Pareto, Waterfall, Brücken und Stacked.
- **`chart.cardTint` / `cardTintStrength`:** Strength in Prozent Deckkraft (4–40), Standard 12.
- **`chart.cumulative*`, `fiscalStart`:** Monats-Erkennung über die Kategorie-Labels (Jan…Dez, 01…12);
  `fiscalStart` = Startmonat des Fiskaljahres (1–12).
- **`chart.multiples*`:** Small-Multiples-Paket (Σ-Kachel, Top-N, Hero-Kachel, gleiche Skala für Brücken);
  Rolle `multiples` binden.
- **`scale.fixedMax` / `fixedVarMax`:** Skalen-Sync über mehrere Instanzen, ab 1.45 auch im Wasserfall;
  `capOverflow` kappt ab 1.45 an allen gekappten Elementen (⫽-Marker).
- **`scale.wfAxisBreak`:** `auto` hebt nur den „⫽ Achse“-Chip hervor, geschnitten wird erst per Klick.
  Zulässig nur, wenn alle Anker und Deltas über dem Schnitt liegen; Small Multiples teilen EINEN Schnitt;
  die Fußzeile weist den Schnitt in Exporten aus. `wfBreakAt` = manueller Schnittwert (0 = niceFloor).
- **`scale.xMin/xMax/yMin/yMax`:** Text, `parseRefValue`-Syntax: leer = auto, `0` gültig, Suffixe k/M/B.
- **`colors.appearance`:** `auto` erkennt dunkle Themes an der Hintergrund-Luminanz < 0,35. Dark stellt
  Tinte, Achsen und Flächen auf helle Töne; Picker, die noch auf dem hellen Default stehen, werden
  automatisch ersetzt (AC/PL #404040 → #D9D9D9, PY #B3B3B3 → #8A8A8A, Gut #1E8F9E → #3FB3C2,
  Schlecht #D64541 → #E4635F); eigene Farben bleiben. `variancePreset = blueOrange` übersteuert die Picker
  (#2C7BB6/#E66101, im Dark Mode #5BA3DC/#F0821E).
- **`labels.fontPreset`:** Standard ist `compact` (HD); Full HD = Empfehlung für 1080p-Berichte. Im Start-Hub
  heißen die Stufen HD · Full HD · UHD (ab 1.51), die gespeicherten Werte bleiben `compact`/`fullhd`/
  `presentation`.
- **`labels.labelAc/Py/Pl/Fc`:** Hausbegriffe wirken auf Titel, Köpfe, Brücken, Legenden und Tooltips.
- **`emptyState.*`:** Der Hub (`mode = hub`) erscheint nur im Bearbeitungsmodus mit Interaktion; Leser und
  Exporte sehen nie den Hub. Ist `body` gesetzt und der Bericht im Lesemodus, erscheint NUR Titel + Text;
  im Bearbeitungsmodus bleibt die Galerie mit den eigenen Texten als Kopf.
- **Tooltip:** Im Dark Mode (`colors.appearance`) zeichnet das Visual den Hover-Tooltip selbst (dunkler
  Kasten, Kategorie als Kopf); im hellen Modus bleibt der native `tooltipService`.

### Persistierte Zustände (handgeschrieben)

Properties ohne Format-Pane-Eintrag, die das Visual selbst per `persistProperties` schreibt. Ein Agent
kann sie **vorkonfigurieren**, statt sie den Nutzer zusammenklicken zu lassen. Der Generator verlangt,
dass jede solche Property in `capabilities.json` hier mit ihrem Namen vorkommt.

| Objekt | Property | Format |
| --- | --- | --- |
| `chart` | `templateApplied` | zuletzt angewandte Vorlage (Echo-Guard); `off` = keine |
| `chart` | `smartStartDismissed` | Signatur der verworfenen Smart-Start-Konstellation |
| `chart` | `pnlView` | GuV-Sicht: `ac` · `acfc` · `pl` |
| `chart` | `tableExpanded` | JSON-Array aufgeklappter Zeilen-Keys |
| `chart` | `tableSort` | `<spalte>_desc` / `<spalte>_asc`; Spalten `ac`, `dabs`, `drel`, `d2abs` |
| `chart` | `tableColExpanded` | JSON-Array `["col¦<label>", …]` |
| `chart` | `tableNameWidth` | px der Namensspalte |
| `chart` | `tableColWidths` | JSON `{"val":64,"dval":60,"mxBlock":150,"mxSum":120}` |
| `chart` | `cardSortSel` | Chip-Override von `cardSort` (gleiche Werte) |
| `commentsPanel` | `userComments` | JSON der im Bericht erfassten Kommentare |

## Text-Syntaxen

- **Listen** (`invertList`, `resultList`, `skipList`, `hideList`, `chartList`,
  `indentList`, `highlight`): kommagetrennt, case-insensitive, exakter
  Kategoriename. Beispiel: `"Opex, Materialaufwand"`. Ab 1.53 datengetriebene
  Alternative über die Rolle `rowType` (Token, siehe „rowType-Token“); beide wirken vereinigt.
- **`formulaRows`**: Einträge per `;` oder Zeilenumbruch.
  `Label = A + B - C` (Summenzeile) · `Marge = X / Y` (%-Zeile, Δ in Pp).
  **Operatoren brauchen Leerzeichen drumherum** („E-Commerce" bleibt so ein
  Name). Formeln dürfen auf frühere Formeln verweisen. Unauflösbar →
  sichtbare `Label = ?`-Zeile (ab 1.39).
- **`rowFormats`**: `Headcount=#,0;Quote=0.0 %` — Zeilen mit eigenem Format
  fliegen aus den gemeinsamen €-Skalen.

## PBIR-Beispielkonfiguration (Columns, ΔPL, YTD-Button, Hausbegriffe)

```json
"objects": {
  "chart": {
    "orientation": "columns",
    "comparisonMode": "plan",
    "showAbsoluteVariance": true,
    "showRelativeVariance": true,
    "cumulativeButton": true,
    "acFcSplit": "full"
  },
  "labels": { "fontPreset": "fullhd", "labelPl": "Budget" },
  "ibcsTitle": { "autoMessage": true }
}
```

Persistierte Zustände (Sortierung, aufgeklappte Zeilen, Spaltenbreiten,
GuV-Sicht) sind normale Properties — ein Agent kann sie **vorkonfigurieren**,
statt sie den Nutzer zusammenklicken zu lassen. Formate siehe Tabelle oben.

## Bekannte Fallen (Stand 1.53)

1. **Import bei gleicher GUID:** Nach „Visual aus Datei importieren" kann die
   laufende Sandbox-Instanz eingefroren weiterlaufen (reagiert nicht auf
   Filter). Fix: Seite wechseln und zurück, oder Visual minimal resizen.
2. **Zeilenmenge (ab 1.49 entschärft):** Über 1000 Kategoriezeilen lädt das
   Visual nach (Falle 7). Grenzen: Host-Limit (~100 MB) und die eigene
   Sicherheitsgrenze 30.000 Zeilen — beide werden im Chart gemeldet. Für
   lesbare Charts trotzdem vorfiltern oder aggregieren.
3. **Non-blank-Measures** erzeugen Geisterzeilen (siehe DAX-Regel oben).
4. **`acFcSplit`:** `full` vs. `rest` MUSS zur FC-Measure passen, sonst wird
   der angebrochene Monat doppelt gezählt.
5. **`sumSafeRounding` aus + sichtbare Rundungsdifferenz** → automatischer
   Hinweis im Chart (Columns oben rechts, Bars unten rechts).
6. **Export/Abo** rendert ohne In-Chart-Buttons und (Default) alles
   aufgeklappt — Bildschirm-Screenshots und PDF können sich absichtlich
   unterscheiden.
7. **`fetchMoreData` (ab 1.49):** `dataReductionAlgorithm window 1000`. Liefert
   der Host `metadata.segment`, fordert das Visual `fetchMoreData(true)` an
   (Append-Updates tragen den AKKUMULIERTEN DataView). Zwischen-Segmente
   aktualisieren nur die Fortschrittszeile „⏳ n Zeilen geladen …“ unten
   rechts; gezeichnet wird das erste Fenster und einmal der vollständige
   Bestand (Memoisierung — 30 Voll-Renders würden den Bericht blockieren).
   Verweigert der Host (Rückgabe false) → Hinweis „Zeilenlimit erreicht …
   unvollständig“; ab 30.000 Zeilen keine weitere Anfrage + Hinweis. Ohne
   `segment` (≤ 1000 Zeilen) exakt das Verhalten vor 1.49. Bis 1.48 stand hier
   `top 1000` mit stiller Kappung.
8. **Cross-Interaktion = Filtern (ab 1.46,** `supportsHighlight: false`**):**
   Eine Auswahl in einem anderen Visual **filtert** dieses Visual immer —
   Power BI bietet die Wechselwirkung „Hervorheben" dafür gar nicht mehr an.
   Hintergrund: Von 1.41 bis 1.45 stand `supportsHighlight: true`, wodurch
   Power BI standardmäßig „Hervorheben" wählte; dabei kamen nur Dimm-Signale
   statt gefilterter Daten an, und in Tabelle/Wasserfall/GuV wirkte das
   Visual wie unbeteiligt (Kundenbefund). Σ-Kopf und Skalen beziehen sich
   jetzt bei Cross-Interaktion auf den gefilterten Bestand — konsistent in
   allen 12 Modi. Der Dim-Codepfad (`DataPoint.dim` aus highlights-Arrays)
   bleibt im Code für den Harness erhalten, erhält von Power BI aber keine
   Daten mehr. Die EIGENE Selektion im Visual (Klick auf Balken) dimmt
   weiterhin lokal (selectionManager, unabhängig von dieser Einstellung).
9. **Dieselbe Vorlage im Dropdown erneut wählen (ab 1.50 entschärft):** Ein
   natives Dropdown meldet die Wahl des schon gewählten Eintrags nicht — das
   Visual bekommt kein Update. Re-Apply daher über die Hub-Galerie (Klick auf
   die aktive Kachel) oder den Chip „↺ Zum Template zurück“. Per PBIR:
   `templateApplied` entfernen (oder ≠ `template` setzen) — dann wird
   `template` beim nächsten Rendern einmal angewandt.
10. **Start-Hub im Harness/Agent-Screenshot:** Ohne `viewMode` behandelt der
   Leer-Zustand den Host als Bearbeitungsmodus (Hub sichtbar), die Chips über
   gebundenen Charts erscheinen dagegen nur bei gemeldetem `viewMode` ≥ 1.
   Ab 1.51 ist „☰ Start“ dort dauerhaft (abgeschwächt) sichtbar — Screenshots
   aus dem Bearbeitungsmodus zeigen ihn unten links; Leseansicht und Export
   nicht.
11. **Hub-Preset-Leiste schreibt `labels.fontPreset`** (ab 1.51): Ein Klick auf
   HD · Full HD · UHD im Hub ändert die Schriftgröße des ganzen Visuals — wer
   per PBIR eine Größe vorgibt, setzt `labels.fontPreset` direkt.
12. **Komma-Listen sind Override, die Rolle ist der Vertrag (ab 1.53):** Für neue
   Berichte die Zeilenstruktur als Token in eine Modell-Spalte legen (`rowType`),
   nicht in `resultList`/`skipList`/… — Namen brechen bei Umbenennung und
   Übersetzung. Beide Quellen werden vereinigt; eine Liste kann ein Token also
   nicht aufheben (dafür das Modell ändern). Unbekannte Token (Tippfehler,
   freie Texte wie „Erlös“) melden sich im Bearbeitungsmodus unten rechts im
   Chart — wer eine Spalte mit beliebigen Texten in `rowType` legt, sieht dort
   einen Hinweis. Werte, die mit `sum`/`pct` beginnen, gelten wie bisher als
   Ganzes (Präfix-Regel bis 1.52).

## Verwandte Dateien

- `capabilities.json` — maschinenlesbare Rollen/Properties (Quelle der generierten Tabellen)
- `src/settings.ts` — Standardwerte und Beschreibungstexte je Setting (deutsch; Quelle der generierten Tabellen)
- `CHANGELOG.md` / `BACKLOG.md` — was sich geändert hat / was fehlt
- `.claude/skills/chartkitchen-report/` — Claude-Skill mit Report-Blaupausen
  (Monitoring · Monatsreport · Sales-Analyse) und Referenz-Instanz-Workflow
- `test/test.html` — 361 Render-Stages (Nummern c1 bis c282, inkl. Varianten wie `c248L`) als
  lebende Beispiele jeder Funktion; `npm run test:render` (Checks + Fehler). Weitere Suiten:
  `test:scale` (Skalierungs-Geometrie), `test:notation` (Notation), `test:export` (PDF/PPT-Layouts).
  c45, c90 und c92 waren bis 1.52.4 Hinweis-Fälle („rein negativ“) und zeichnen seit den negativen
  Brücken eine Brücke mit Nulllinie (Split-Layout); ein Hinweis erscheint nur noch ohne Vergleichsbasis
  (bzw. bei zu wenig Platz in der Integrierten Brücke).
  rowType-Token: c248–c257 (Listen-Referenzen `…L`, SVG-Gleichheit als Nachweis)
- `test/gen-agent-guide.js` — erzeugt die Property-Referenz dieser Datei (`npm run guide` / `guide:check`)
