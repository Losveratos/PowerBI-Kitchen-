# Backlog · P&L Statement byDatenWG

Gesammelt aus Reviews und Nutzertests. Bewusst **nicht** in 1.7 umgesetzt — Entscheidung des
Produktverantwortlichen (29.10.2026): Farbsemantik des Sankey bleibt vorerst, wie sie ist.

## Sankey · Farben und Legende (Review Data-Viz / Controlling, 29.10.2026)
- **Legende je Modus:** Ohne ⚡ sind Teal/Rot Familienfarben (Gewinnstrang/Kosten), die Legende sagt
  aber „günstige/ungünstige Δ"; mit ⚡ bedeuten sie Bewertung, bei Markierung „markiert/gesamt".
  Vorschlag: Legende je Zustand — „grau Umsatz · teal Ergebnisstrang · rot Kosten" / „günstig ·
  ungünstig" / „markiert · gesamt"; PY/FC/Δ-Achsen-Hinweise nur zeigen, wenn im Bild vorhanden.
- **⚡-Labels im Sankey zeigen kein Δ:** Farbe zeigt Richtung, Labels weiter AC und % vom Umsatz;
  Vorschlag: bei ⚡ Δ und Δ% im Label (oder Tooltip-Zeile prominenter).
- **Markierte Bänder** (Cross-Highlight) teils 1 px dünn, markierte Zuflüsse dunkelgrau auf hellgrau —
  Mindestbreite und Kontrast prüfen.
- **Ein-Kind-Knoten** (Finanzergebnis → Zinsaufwand) bekommt eine eigene Spalte → langes Band ohne
  Information; Vorschlag: Ketten mit einem Kind zusammenziehen.
- **Bänder laufen durch Labels** (Abschreibungen Sudhaus/Anlagen) — Label-Reserve je Spalte.
- **Alternativ-Idee:** ohne ⚡ Kosten neutral (grau) und nur den Gewinnstrang betonen, damit Teal/Rot
  der Bewertung vorbehalten bleiben (IBCS-näher).

## Mega-Table · Kleinigkeiten (Review Data-Viz, 29.10.2026)
- **T04B-Preset:** zwei Dezimalen in TEUR („7 536,00") täuschen Genauigkeit vor — Preset auf 0/1 prüfen.
- **ΔPL-Balken vs. ΔPL%-Pins:** Balken nach Ergebniswirkung, Pins nach Kontovorzeichen → bei Malz
  zeigen Balken und Pin in verschiedene Richtungen; Konsistenz klären.
- **„−0,7 pp"** der Margenzeile steht links neben der Achse verloren.
- **T05B:** Legende „günstig/ungünstig" wird im Cashflow-Template nicht genutzt; ΔPY nur als Zahl
  (anders als T04B); Monatsblock auf gemeinsamer Skala fast unsichtbar.

## ⚡ Nur Ausnahmen (Review Controlling, 29.10.2026)
- **„übrige (n)" saldiert** gegenläufige Schritte (88 TEUR Mehrkosten gegen 37 TEUR Ersparnis =
  +51). Vorschlag: Sammelschritt wahlweise getrennt nach Vorzeichen („übrige +" / „übrige −") oder
  Tooltip mit Einzelposten.
- **Mechanische Ausnahmen** (Steuern folgen dem Ergebnis, mengengetriebene Kosten): Option, Zeilen
  per Token von der Ausnahmenprüfung auszunehmen (z. B. `noexception`).

## Funktional (Review Controlling / CFO, 29.10.2026)
- Abstimmungs-Hinweis (Σ-treue Rundung) sichtbar machen; Excel-Export mit Hierarchie prüfen.
- Monatsspalte des Abschlussmonats neben YTD in T04B-Preset anbieten.
- Cashflow-Demo (`demoData/cashflow-*.csv`) auf die GuV-Demo abstimmen (JÜ 1 246, AfA 1 127).
- Zertifizierung → Service-Export (PDF/PPT/Abo): liegt organisatorisch bei Artur.

## Berichtsmonat (1.9, Review 27.11.2026)
- **Wasserfall-Zahl im Monatsblock unter `ac`:** das Segment liest den Berichtsmonat
  (`mtdIndex`), die Zahl daneben den letzten Periodenmonat (seit jeher so). Endet AC vor dem
  Periodenende, passt die Zahl nicht zum Balken. In 1.9 bewusst nicht geändert (Wirkung auf
  bestehende Berichte); nur ein verschobener Berichtsmonat liest beides aus demselben Monat.
- **KPI-Zeilen im YTD unter dem Standard:** sie zeigen den Engine-Wert über alle Monate, ein
  verschobener Berichtsmonat dagegen die Marge des Fensters (`windowValue(…, kpiWindow)`).
  Beim Wechsel zwischen verschobenem Monat und Standard springt die Marge (Beispiel PY-Marge
  Jul 56,0 % → Aug 63,3 %). Später KPI-Zeilen immer über das Fenster rechnen.
- **Bestände in Spalten-Kategorien:** `ytdRawSum`/`ytdVariance` lösen Formeln über Bestände
  mit `windowValue` im Hauptmodell auf, nicht im Kategorie-Modell (seit 1.7). Für KPI-Zeilen
  in 1.9 behoben (eigenes Kategorie-Modell), für Bestandsformeln offen.

## Nach 1.10 (ROI-Baum 11A, Ellipse, Skalen, 28.11.2026)
- **Einheit im Baum:** die Karten nennen „mEUR“ bzw. „kEUR“ (Skalierung + `unitText`), der Titel
  „Mio. EUR“. Konzeptpunkt 7, in 1.10 nicht nötig (lag nicht im Weg).
- **Wurzelkarte größer wie im Blatt 11A:** `treeFill` vergrößert alle Karten gleich; das Blatt
  zeichnet die ROI-Karte größer als die Treiber.
- **Schwellen nach Blockart statt Blockposition** (T01D-Nebenpunkt: ein einzelner YTD-Block erbt die
  Monatsschwelle). Konzeptpunkt 7, offen.
- **K4 `titleBlock.unitLine`:** Abgleich von Name, Leer-Verhalten und Position mit ChartKitchen 1.60,
  sobald deren Konzept steht.
- **K6 Zahlen ohne Gebietsschema-Falle** (Punkt als Dezimaltrenner in `fixedMax` und Co.): nicht in
  dieser Runde (Entscheidung 28.11.2026).
- **K3 im Baum, im Sankey und in der Kachel-Ansicht:** bewusst ohne Marke (kein Seitenmaßstab); bei
  Bedarf für die Kachel-Kombigrafik nachziehen.
- **Ellipse im Baum bei hohem Kontrast:** der Baum behält seine Farben (Falle 17), der Ring nimmt die
  Tinte der Karten; die Mega-Tabelle zeichnet ihn in der Vordergrundfarbe.
- **`data-fixed` und dwg CLI (Review 28.11.2026):** seit dem Review heißt 1 „ein fester Wert bestimmt
  den Maßstab der Einheit“ (alle Marken einer Mega-Tabelle). Mit der CLI abstimmen, ob sie das so liest.
- **Sparkline-Label „Jan“ (p6):** der Glyph „J“ steht 1 px vor dem SVG; `test/shot.js` duldet den
  Überhang am linken Rand (bis 1,5 px). Ein echter Fix (Label 1 px einrücken) ändert jede Stufe mit
  Sparkline und wartet auf eine Runde mit Notationskorrekturen.
- **Mindestschrift im Baum:** die Prüfung, ob 10 px passen, ist eine Schätzung (0,56 × Schriftgröße je
  Zeichen); eine Messung am eingehängten SVG wäre genauer.
- **Ring in engen Karten:** In der kompakten 11A-Karte (600 × 742) streift der Ring um 19,2 die
  Nachbarzahlen, der Ring um Δ % im Kartenkopf berührt die Einheit „EUR“ (Fable-Nachprüfung und
  Prüfstand 1.10, beide niedrig). Die Grenze der Mindestschrift liegt bei 11A bei etwa 900 px, die
  Schätzung 0,56 × Schrift ist eher vorsichtig; zwischen etwa 820 und 950 px hätten 10 px gepasst.

## Nach 1.11 (Welle 5, 29.11.2026)
- **Blau / Orange-Texte im Bild:** Legende `UI_LgBlueOrange` und Fußzeile `UI_FooterDevBo` sagen weiter
  „auch ohne Farbsehen lesbar“ bzw. „im Schwarzweiß-Druck“. In 1.11 nur die Beschreibung im Formatbereich
  korrigiert (Bestandsschutz: die Texte stehen im Bild bestehender Berichte); in einer Runde mit
  Notationskorrekturen mitziehen.
- **Schwarzweiß-Druck im Baum und Sankey:** dort nur Grautöne, keine Kreuzschraffur. FC-Elemente verlieren
  bei „ungünstig“ ihre einfache Schraffur (Kreuzschraffur gewinnt); prüfen, ob eine eigene Kombination
  besser liest.
- **Top N:** Balken-Ansicht, Baum und Sankey ohne Top N; Restzeile ohne Aufklappen ihrer Mitglieder; im
  ⚡-Modus „grau“ ist die Restzeile immer grau; Listen mit KPI-Zeile oder Mitglied mit Kindern falten ohne
  Hinweis nicht (Fable-Review 14, 15).
- **Spalten-Kategorie:** Balken und Wasserfall ignorieren sie weiter; in der Mega-Tabelle wiederholt sich
  nur ein Block (YTD), nicht Monat und YTD zusammen.
- **Kommentare (Punkt 8, Rest):** Editor nur per Maus (Tastatur offen), in der Mega-Tabelle klappt im
  Kommentarmodus keine Zeile; Metadaten (Autor, Datum, Status) und Kommentare je Zelle (Periode) fehlen;
  Kommentare an Kategorie-Blöcken und im Cross-Highlight-Zwilling nicht.
- **Aus dem Fable-Review 1.11 (niedrig, offen):** neutral (#8C8C8C) und günstig (#6E6E6E) sind im
  Schwarzweiß-Druck kaum zu trennen (zweiter Kanal für neutral fehlt), im hohen Kontrast der Mega-Tabelle
  neutral nicht von günstig; der Kommentar-Editor schließt bei jedem Neuaufbau des Hosts samt Text; `{ytd}`
  über zwei Jahre nennt nur Monate („Jan..Mar“ für 15 Monate); eine davon-Zeile zeigt im Wasserfall nur Δ;
  Σ-treue Rundung fehlt in Kategorie-Blöcken (nur im AGENT-GUIDE genannt).
- **Neutrale Abweichung in ChartKitchen:** Namen `neutralList`, `neutralColor`, Preset `bw` mit CK 1.61
  abgleichen (dieselben Werte und Farben).
- **Abgleich Punkte 1, 12, 13:** sichtbarer Hinweis bei abweichender Skala über die Seite (Punkt 1),
  FR/IT-Übersetzung (Punkt 12; der Formatbereich des P&L ist schon vollständig in vier Sprachen),
  Notations-Selbsttest im Prüfstand (Punkt 13) offen.

## Nach 1.13 (Prüfung 22.12.2026)
Erledigt in 1.13: P1, P2, P3, P6, P7, P9, dazu T2 (`i18n-test.js` vergleicht ohne Zeilenenden; siehe CHANGELOG). Offen, in vorgeschlagener Reihenfolge:
- **P4 Perioden falsch sortiert:** `202601`, `01.2026`, `01/2026` und `Jan-25` liest die Achse nicht, der Berichtsmonat
  zum Teil schon. Ein Periodenleser für beide, dazu ein Hinweis bei unlesbaren Werten.
- **P5 Tagesdaten:** Der Monatsblock zeigt nur den letzten Tag (YTD stimmt).
- **P8 Gleiche Konto-ID in zwei Pfaden** wird ohne Warnung zusammengelegt, Zwischensummen falsch.
- **P11 Δ in Prozentpunkten ignoriert `displayInvert`:** zusammen mit PL-3 entscheiden.
- **P10, P12:** Rechtsklick übergibt nur die erste Datenzeile; Auswahl in Visual und Power BI laufen auseinander. Beides
  in Power BI prüfen.
- **P13, P14 (niedrig):** eingeklappte Zeilen gehen unter einem Filter verloren; ⚡ im Formatbereich wirkt nicht mehr,
  wenn die Leiste denselben Zustand vorher geschrieben hat.

## Nach 1.12 (UX-Review 03.12.2026)
- **PL-1 Mindestschrift bei „Ganze Kachel nutzen“:** GuV-Templates in schmalen App-Kacheln mit 10 px Zahlen und
  8,5 px Margenzeilen; Grundschrift 12 px anheben, darunter scrollen, freie Breite nutzen (Paket 2).
- **PL-3 Eine Vorzeichenregel:** Kostenabweichung hat in der klassischen Tabelle und der Mega-Tabelle
  verschiedene Vorzeichen; Entscheidung offen (Ergebniswirkung oder Ist minus Vergleich), Regel in der Legende nennen.
- **PL-4 Werkzeugleiste:** unter einer Höhenschwelle eingeklappt starten? Ändert bestehende Berichte, Entscheidung offen.
- **PL-5 bis PL-8 (niedrig):** Höchstbreite der Namensspalte, Hochkontrast auch in Tabelle, Balken und Baum,
  Wasserfall-Beschriftungen auf der Planachse, gut/schlecht-Töne mit ChartKitchen angleichen.
- **Hinweisstreifen (1.12):** Der Streifen merkt sich ✕ nur bis zum Neuladen (nichts gespeichert), bei Bedarf als `uiState` nachziehen.
