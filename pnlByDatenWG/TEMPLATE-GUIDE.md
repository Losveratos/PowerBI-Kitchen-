# IBCS-Templates mit „P&L Statement byDatenWG" nachstellen · Kurzanleitung

Stand: **Visual 1.10.0.0** (28.11.2026), dazu die Bestands-Templates T05A/T05B
(1.7, in Arbeit). Für die lokale Arbeit in Power BI Desktop —
alles Nötige, um die offiziellen IBCS-Templates (T01A–T04E, 12A, 12G, 12H)
nachzubauen, plus Bilanz (T05A) und Cashflow-Brücke (T05B). Referenzbilder liegen in `prototype/refs/`, der interaktive
HTML-Prototyp in `prototype/megatable.html` (im Browser öffnen, Referenz-Dropdown
stellt jedes Blatt 1:1 nach — gut zum Vergleichen neben Power BI).

## 1 · Visual besorgen

- Download: https://datenwgknowledgekitchen.com/pnl-schnellstart.html (Button „.pbiviz laden")
- oder GitHub: https://github.com/Losveratos/power-bi-custom-visuals-bydatenwg → `pnl-statement/`
- Import in Power BI Desktop: Visualisierungen → … → *Visual aus Datei importieren*.

## 2 · Datenmodell (Minimum für die Templates)

**Struktur-Templates (T01/T02):** eine Dimensionstabelle mit Regionen
(Land → Region → World) auf den Rollen **Level-Spalten (L1..Ln)** oder
**Parent/Account-ID**, dazu Faktentabelle mit **Periode (Monat)** und den
Measures **AC, PY, PL** (für T02E/F zusätzlich **FC**).

**Statement-Templates (T03/T04/12er):** Kontendimension mit
**RowType** (`+`/`-`-Zeilen, `sum`, `formula`, `margin`), optional
**FormulaDef** (EBITDA etc.), **SignConvention/DisplayInvert/VarianceInvert**
für Kostenzeilen, dazu AC/PY/PL(/FC); für 12G zusätzlich **FC** und sinnvoll
**PL FY/FC FY**. Beispiel-Daten mit allen Zahlen der Referenzblätter:
`demoData/` bzw. eingebettet im Prototyp.

**Bilanz und Cashflow (T05A/T05B, 1.7):** Bestände (Bilanzposten, Kasse) als
**Monatsstände** (ultimo, nie kumuliert) und im **RowType** das Token `stock`
(`Account stock`), der Anfangsbestand einer Cashflow-Brücke `opening`, der
Endbestand als Formel `Formula stock` = `[Anfangsbestand]+[Operativ]+[Investiv]+[Finanzierung]`.
Eine Bilanz ohne RowType-Spalte geht auch: T05A setzt dann
`statement.stockMode = allStock` (Karte „Bestand & Fluss"). Passiva aus einer
Saldenliste (Haben-Salden negativ) mit `SignConvention -1`, `DisplayInvert
false`; `VarianceInvert` nach Fachlogik (Verbindlichkeiten, Rückstellungen:
true). Beispiel: `demoData/bilanz-*.csv`, `demoData/cashflow-*.csv`.

**Gesamtzeile (1.8):** Hat die Struktur keine gemeinsame oberste Ebene (Regionen
sind die Wurzeln), bildet der Schalter **Gesamtzeile über mehrere Wurzeln**
(`structureTotal`, die T01/T02-Templates setzen ihn an) die fette Zeile „World"
am Ende; ihr Name steht in **Name der Gesamtzeile**. Mit einer echten obersten
Ebene „World" in den Daten ist das nicht nötig.

**Wichtig:** Kostenzeilen bekommen das Trio `SignConvention = -1` ·
`DisplayInvert = true` · `VarianceInvert = false` (mehr Kosten = rot). **Nicht**
`-1` zusammen mit `VarianceInvert = true` setzen: das dreht die Bewertung doppelt
und färbt eine Kostenüberschreitung fälschlich günstig. Die Vorzeichenlogik läuft
über die Dimension — nichts im Visual „verbiegen".

## 3 · Template wählen — eine Einstellung

Drei Wege, dasselbe Ergebnis:

- **Start-Hub (1.3, am anschaulichsten):** Ohne gebundene Felder zeigt das Visual
  im Bearbeitungsmodus den Hub, Knopf **Templates** öffnet die Galerie: 18 Kacheln (1.7: 20, 1.8: 23)
  mit Mini-Vorschau auf Demo-Daten, seit 1.4 **nach Zweck gruppiert** — siehe
  Tabelle unten — mit Finance-Titel, T-Nummer als Badge und einer Nutzen-Zeile.
  Ein Klick wendet das Template an. Ohne Felder wird die Wahl gespeichert und
  greift beim Binden. Mit gebundenen Daten steht als erstes Element der Toolbar
  (nur Bearbeitung) **☰ Start**: das Overlay hat dieselbe Galerie, ein Klick
  wendet an, stellt die Ansicht *Tabelle* ein und schließt. Neu in 1.4:
  **🚀 Loslegen** führt in drei Schritten (Felder → Template → Feinschliff)
  zur fertigen Tabelle; die Leiste unten schaltet **HD · Full HD · UHD**.

  | Galerie-Gruppe (1.4) | Templates | Finance-Titel der Kacheln |
  |---|---|---|
  | Struktur-Vergleich | T01A, T01B, T01C, T02A, T02B, T02C, T02D | Regionen mit Plan-Abweichung · Regionen mit Zwischensummen · Zwischensummen-Ranking nach Vorjahres-Abweichung (YTD) · Plan-Abweichung als Balken · Ranking nach Ist (YTD) · Ranking nach Abweichung (Monat) · Ranking nach Abweichung in % (YTD) |
  | Forecast | T01D, T02E, T02F, T03B, T04D, T04E | Forecast-Ranking nach Abweichung in % (Monat) · Forecast gegen Vorjahr · Forecast gegen Plan · Forecast-GuV mit Δ zu Vorjahr und Plan · Forecast-GuV mit Plan-Wasserfall · Forecast-GuV mit Vorjahres-Wasserfall |
  | GuV-Statement | T03A, T04A, T04B, T04C | GuV mit Abweichung zu Vorjahr und Plan · GuV mit Plan-Abweichungsbalken · GuV mit Δ-Wasserfall · GuV mit Vorjahres-Wasserfall |
  | Bilanz & Cashflow (1.7) | T05A, T05B | Bilanz zum Stichtag · Cashflow-Brücke |
  | Report-Ansichten | 12A, 12G, 12H, klassisch | Wert-Kaskaden Vorjahr und Ist · Jahresausblick (FY) · Planrechnung gegen Vorjahr · Klassische GuV-Tabelle |

- **Toolbar (1.2, am schnellsten):** Im Bearbeitungsmodus steht ganz links in
  der Toolbar das Dropdown **Template** (nur Ansicht *Tabelle*). Auswählen,
  fertig — es schreibt dieselben Einstellungen wie der Formatbereich. Leser
  sehen das Dropdown nie. Abschalten: Darstellung & Toolbar →
  „Template-Auswahl im Bearbeitungsmodus".
- **Formatbereich:** Karte **Spalten & Mega-Table** → erste Gruppe
  **Mega-Table** → Dropdown **Template** (seit 1.2 die erste Gruppe der Karte).

**Bestandsregel (1.7, alle Templates):** Bestände zeigen im Monatsblock den
Monatsstand, im YTD-Block den Stand der letzten Periode, im FY-Block den
FC-Endstand; Δ vergleicht Stände zum selben Stichtag. Jedes andere Template
nimmt ein „Alle Zeilen Bestand" (von T05A) beim Anwenden zurück auf „Auto";
„↺ Zum Template zurück" erscheint auch, wenn der Bestandsmodus vom Template
abweicht.

Jedes Template ist nur ein Preset: Es setzt alle Schalter
(Spalten, Balken/Pins/Wasserfall, Blöcke, Dezimalen) und danach kannst du
**jedes Element einzeln** ein-/ausblenden. Übersicht:

| Template | Was es zeigt | Daten-Voraussetzung |
|---|---|---|
| **T01A** | Struktur flach, PY·PL·AC + ΔPY/ΔPY%/ΔPL/ΔPL% als Zahlen, Monat \| _YTD, Schwellen-Rot + Fußzeile | Struktur + Periode + AC/PY/PL |
| **T01B** | wie T01A mit Zwischensummen-Blöcken (Europe/Americas/RoW) | Hierarchie-Ebenen |
| **T01C** (1.8) | wie T01B, je Block nach ΔPY des _YTD-Blocks absteigend sortiert („ΔPY(↓)"; ohne PY-Rolle nach ΔPL), „Other" bleibt unten, Blöcke in Kategoriereihenfolge | wie T01B |
| **T01D** (1.8) | wie T01B mit FC als analysiertem Szenario, je Block nach ΔPY% des Monats sortiert („ΔPY%(↓)"); 1.9: Berichtsmonat = letzter AC&FC-Monat; reicht die Prognose bis Dezember, steht dort Dezember, für den November des Blatts festen Monat oder Rolle nehmen (siehe unten) | wie T01B + FC (Measure liefert AC&FC) |
| **T02A** | PL·AC + ΔPL-Balken + ΔPL%-Pins, zwei Blöcke | AC/PL |
| **T02B/C/D** | wie T02A, sortiert nach AC↓, ΔPL↓ bzw. (1.8) ΔPL%↓ („(↓)" im Kopf, bei D am Pin-Kopf); Blöcke seit 1.8 in Kategoriereihenfolge; 1.8.4: auf einer flachen Liste (Kunden, Biere ohne Hierarchie) dichte Zeilen ohne Leerzeilen, Leerzeile nur vor Gesamt | — |
| **T02E/F** | FC statt AC (schraffierte Balken), Referenz PY bzw. PL (graue bzw. Doppellinien-Achse); 1.9: Berichtsmonat = letzter AC&FC-Monat; reicht die Prognose bis Dezember, steht dort Dezember, für den November des Blatts festen Monat oder Rolle nehmen (siehe unten) | FC (Measure liefert AC&FC) + PY bzw. PL |
| **T03A/B** | GuV-Statement: +/−/=-Zeilen, PY·PL·AC(bzw. FC) + Δ-Zahlenspalten, Margen-Zeile in pp | Kontendimension mit RowType |
| **T04A–E** | Statement mit **integriertem Δ-Wasserfall** (kaskadierende Balken, =-Anker) + Δ%-Pins; A/B = vs. PL, C = vs. PY, D/E = FC | wie T03 |
| **12A** | PY- und AC-**Wert-Kaskaden** als eigene Spalten + ΔPY-Balken/Pins (Headline bleibt aus; nur 12G und 12H schalten sie ein) | wie T03 |
| **12G** | FY-Block: YTD voll + Restjahr **schraffiert im selben Balken**, Δ aufs Jahr | FC (+ FY-Werte) |
| **12H** | Plan-Kaskade umrandet, Varianzbalken **rot/grün umrandet** | PL als Minuend |
| **11A** (1.8, Baum) | **ROI-Baum (DuPont):** Werttreiberbaum ROI = Umsatzrendite × Kapitalumschlag, je Karte Säulen über die Jahre (AC voll, PL umrandet), ohne Statusfarbe. Galerie-Kachel unter Report-Ansichten, setzt die Ansicht Baum. Kapitalumschlag als Faktor (1,3) über RowType `KPI factor`. 1.10: die Vorlage schaltet `treeFill` an (Karten füllen die Kachel), Ellipse über `highlight = ROI@2026` (Rezept unten) | Return, Net sales, Invested capital (`Account stock`), KPI-Formeln; Periode = Jahr (`2021`), PL nur für Planjahre |
| **T05A** (1.7) | **Bilanz zum Stichtag:** PY (Vorjahresstichtag) · AC · ΔPY · ΔPY%, ein Block mit dem Stichtag-Monat als Titel; Aktiva- und Passiva-Block als „="-Summen mit **Doppelstrich**. PL bei Bedarf per `showPL` / `dPlAbs` dazu. Setzt `statement.stockMode = allStock`, wenn die Daten keine Token tragen (sonst `auto`) | Monatsstände, Periode, AC/PY (PL optional) |
| **T05B** (1.7) | **Cashflow-Brücke:** Anfangsbestand → operativ · investiv · finanziell → Endbestand als **PY- und AC-Wert-Kaskaden** (Bestände ankern auf der Nulllinie, Flüsse floaten), ΔPY · ΔPY%, Monat \| _YTD; FY-Ausblick über `blockKind = fy` (ohne FY-Measures: FC-Endstand). Setzt `statement.stockMode = auto` | Token `opening` / `stock`, Periode, AC/PY (FC für FY) |

**Szenario-Logik (eine Regel):** Minuend bestimmt die Füllung (AC voll ·
FC schraffiert · PL umrandet), Referenz bestimmt die Achse
(PY = grau · PL = Doppellinie). Minuend AC/FC/PL: Karte Spalten →
**Analysiertes Szenario**; für Leser optional als Toolbar-Buttons
(Karte Toolbar → **Szenario-Gruppe**, Standard aus).

### Berichtsmonat (1.9) · T01D, T02E, T02F und die übrigen FC-Templates

Die Blätter T01D, T02E und T02F zeigen „November FC“, obwohl das Ist nur bis August
reicht. Bis 1.8 nahm das Visual für Monatsblock, _YTD-Fenster und die Marke „_Nov“
immer den letzten Monat mit AC-Daten, der FC-Monatsblock stand dann auf August. Seit
1.9 gibt es dafür **Spalten & Mega-Table → Tabelle → Berichtsmonat**:

| Einstellung | Monat |
|---|---|
| Letzter Monat mit AC-Daten (Standard) | wie bisher; ohne AC-Daten der letzte Monat der Periode |
| Letzter Monat des analysierten Szenarios | bei FC der letzte Monat mit AC- oder FC-Daten, bei PL der letzte PL-Monat; die klassische Tabelle analysiert AC |
| Letzter Monat der Periode | der letzte Monat der gebundenen Periode; gedacht für eine per Slicer gekürzte Periode. Auf einer vollen Achse mit AC als analysiertem Szenario stehen nach dem letzten Ist sonst leere AC-Werte gegen volle Vergleichswerte |
| Fester Monat | Textfeld **Fester Berichtsmonat**: `2026-11`, `Nov`, `November` oder `11`; bei zwei Jahren auf der Achse der spätere |

- **Templates:** T01D, T02E, T02F, T03B, T04D und T04E setzen beim Anwenden „Letzter
  Monat des analysierten Szenarios“, alle anderen Templates „Letzter Monat mit
  AC-Daten“. **Dezember-Falle:** dieser Modus nimmt den letzten Monat mit AC- oder
  FC-Daten. Reicht die Prognose bis Dezember (der übliche Fall), zeigt ein frisch
  angewendetes FC-Template Dezember. Für den Berichtsmonat des Blatts (November)
  dann „Fester Monat“ oder die Rolle Berichtsmonat nehmen. Ein Bericht, in dem eines davon schon vor 1.9 angewendet wurde, bleibt
  beim Standard; Template erneut anwenden oder die Einstellung selbst setzen.
- **Was wandert:** nur der Monat. Der Monatsblock zeigt die Werte jedes Szenarios in
  diesem Monat, der _YTD-Block die Summe Januar bis Berichtsmonat (PY, PL und FC
  werden gekürzt), dazu die Kopfmarke „_Nov“ und der Stichtag der Bestände. Weicht der
  Berichtsmonat vom Standard ab, lesen auch Balken, Wasserfall, Baum und die
  Margen-Zeilen (KPI) dasselbe Fenster, zum Beispiel die Marge Januar bis Juni.
  Über den Berichtsmonat hinaus lesen nur der FY-Block (Jahreswerte), die
  Kachel-Kombigrafik des Baums (ganze Achse) und die Auto-Skalierung k/m/b, die sich nach
  den Gesamtsummen richtet; unter dem Standard zeigen Margen-Zeilen wie bisher den
  Wert über alle Monate.
- **AC bleibt Pflicht:** Die Rolle AC muss gebunden sein. Für eine reine Plan- oder
  Forecast-Tabelle genügt ein leeres AC-Measure, dann entscheidet FC bzw. PL.
- **FC-Measure liefert AC&FC:** Das Visual setzt Ist und Forecast nicht selbst
  zusammen. Das FC-Measure muss in den Ist-Monaten das Ist liefern und danach den
  Forecast, dann ist FC _November = Ist Januar bis August + Forecast September bis
  November wie im Blatt. Ein reines Forecast-Measure ohne Ist-Monate ergibt im
  _YTD-Block nur die Forecast-Summe.
  ```DAX
  FC (AC&FC) =
  VAR LetzterIstTag =
      CALCULATE ( MAX ( 'Fakten'[Datum] ), REMOVEFILTERS (), NOT ISBLANK ( 'Fakten'[Ist] ) )
  RETURN
      SUMX (
          VALUES ( 'Kalender'[Monatsschlüssel] ),   -- mit Jahr, z. B. "2026-11"
          IF ( CALCULATE ( MIN ( 'Kalender'[Datum] ) ) <= LetzterIstTag, [AC], [FC Prognose] )
      )
  ```
  `SUMX` über den Monatsschlüssel (mit Jahr, sonst fallen gleiche Monate zweier Jahre
  zusammen) hält das Measure auch in Summen über mehrere Monate richtig; `MIN` nimmt den
  ersten Tag des Monats, ein Monat mit Ist bis zum 15. zählt also noch als Ist-Monat.
- **Titeltexte:** Die Autotexte (Blockköpfe, „_Nov“, Periodenzeile ohne eigenen Text)
  folgen dem Berichtsmonat, auch per Rolle. Ein fester Titeltext wie „November 2026 FC“
  in Titelblock → Periodenzeile wandert nicht mit; seit 1.11 setzt `{month}` den Monat
  ein („{month} 2026 FC“ wird „Juni 2026 FC“), dazu `{mon}` („Jun“), `{ytd}`
  („Jan..Jun“) und `{year}`. Ohne geschweifte Klammern bleibt ein Text, wie er ist.
- **Lesezeichen:** Ein Power-BI-Lesezeichen speichert Filter, Slicer und Sichtbarkeit,
  aber keine Einstellungen des Formatbereichs. Ein fester Berichtsmonat (Textfeld)
  wechselt mit einem Lesezeichen deshalb nicht (Desktop-Test 29.11.2026). Für
  Lesezeichen die Rolle Berichtsmonat mit einem eigenen Slicer nutzen (unten).
- **T01D und Dezimalen:** Jede Vorlage schreibt beim Anwenden ihre Dezimalen, T01D
  `Dezimalstellen (Werte) = 0` wie das Blatt (ganze Tausend). Bei Werten in Mio. EUR
  werden Monatswerte dann zu 0 oder 1: nach dem Anwenden die Dezimalen selbst setzen.
- **Hinweis unter der Tabelle:** Findet das Visual den festen Monat nicht auf der
  Periodenachse (oder das Feld ist leer), zeigt es den Standard-Berichtsmonat und
  nennt das in den Fußnoten.
- **Vorkonfigurieren (PBIR, dwg):** `template` und `templateApplied` immer zusammen
  schreiben und bei den FC-Templates `reportMonth: 'minuend'` dazu. Ohne
  `templateApplied` wendet das Visual das Template beim ersten Rendern an und
  überschreibt die geschriebenen Schalter, auch `reportMonth`.

**Getrennter Slicer für den Berichtsmonat.** Ein Slicer direkt auf der Periode
kürzt die Achse: FY-Blöcke und 12G verlieren dann die Monate nach der Auswahl. Besser
eine eigene, nicht verbundene Monatstabelle als Slicer und ein Measure in der Rolle
**Berichtsmonat** (Feldliste unter Filter-Info). Die Rolle gewinnt vor der Einstellung,
die Periodenachse behält alle Monate, Lesezeichen merken sich den Slicer.

```DAX
Berichtsmonat Auswahl =
    DATATABLE ( "Monat", STRING, { { "2026-01" }, { "2026-02" }, { "2026-03" }, { "2026-04" },
        { "2026-05" }, { "2026-06" }, { "2026-07" }, { "2026-08" }, { "2026-09" },
        { "2026-10" }, { "2026-11" }, { "2026-12" } } )

Berichtsmonat =
    IF (
        NOT ISEMPTY ( 'Fakten' ),
        SELECTEDVALUE ( 'Berichtsmonat Auswahl'[Monat] )
    )
```

- Die Tabelle `Berichtsmonat Auswahl` hat **keine Beziehung** zum Modell; Slicer auf
  `'Berichtsmonat Auswahl'[Monat]` (Einfachauswahl). Statt `DATATABLE` geht jede
  berechnete Tabelle mit denselben Schlüsseln wie die Periode, z. B. `2026-11`.
  Monatsnamen (`Nov`) und Nummern (`11`, `202611`) versteht das Visual auch; ein
  Datum als Text oder Zahl liefern (`FORMAT ( …, "yyyy-MM" )`), die Rolle nimmt keine Datums-Measures an.
- Der Wächter `NOT ISEMPTY ( 'Fakten' )` ist Pflicht: Ein Measure, das für jede
  Kombination aus Konto und Periode einen Wert liefert, holt sonst Geisterzeilen und
  Perioden ohne Daten in die Tabelle (dieselbe Regel wie bei Filter-Info).
- Mehrfachauswahl oder kein Slicer: das Measure ist leer, dann gilt die Einstellung
  Berichtsmonat.

### ROI-Baum 11A wie im Blatt (1.10)

Das Blatt 11A füllt die Seite mit sechs Karten, beschriftet jede Säule mit Wert und Jahr,
setzt „AC“ unter das erste Ist-Jahr und „PL“ unter das erste Planjahr (mit Trennlinie) und
umkreist die Zahl der Botschaft (19,2 bei 2026 PL in der ROI-Karte). Rezept:

1. Galerie → Report-Ansichten → **ROI-Baum (DuPont)** (Blatt 11A) anklicken. Die Vorlage schreibt die Ansicht
   Baum, `treeCard = months`, `treeStatus = false`, `treeLevel = 0`, `treeAllLabels = true` und seit
   1.10 **`treeFill = true`** (Spalten & Mega-Table → Werttreiberbaum → **Karten füllen die Kachel**).
   Die Karten wachsen dann in Breite und Höhe bis zum Kachelrand, Werte und Jahre bleiben mindestens
   10 px groß, wo das passt. In schmalen Kacheln (bei der 11A-Demo unter etwa 900 px Breite) fällt die Untergrenze weg,
   damit kein Jahr gekürzt und keine Zahl verdeckt wird; dort bleiben die Karten kompakt. Ein Bericht, in dem 11A vor 1.10 angewendet wurde, bleibt kompakt, bis die Vorlage
   neu angeklickt oder der Schalter gesetzt wird.
2. **Zeilen hervorheben** (Gruppe Tabelle) = `ROI@2026`, **Art der Hervorhebung** = Ellipse. Die
   Adresse `Zeile@Periode` meint den gedruckten Säulenwert dieser Periode. Die Adresse trifft nur eine
   gedruckte Zahl: ohne FC (wie im Blatt) ist das die PL-Zahl, `ROI@2026` und `ROI@2026@PL` treffen sie;
   steht eine FC-Säule vor der PL-Kontur, druckt die Karte nur die FC-Zahl, dann `ROI@2026` oder
   `ROI@2026@FC` schreiben (`@PL` trifft nichts und wird übersprungen). Ein Zeilenname geht immer vor (heißt eine Zeile wirklich
   „ROI@2026“, ist sie gemeint), eine Adresse, die nichts trifft, wird übersprungen.
3. Botschaft als eigener Text im Titelblock (`titleBlock.message`), Einheit im Kartenkopf.

PBIR: `columns` = `{ treeCard: 'months', treeStatus: false, treeLevel: 0, treeAllLabels: true,
treeFill: true, highlight: 'ROI@2026', highlightStyle: 'ellipse' }` plus `state.uiState` mit
`"view":"tree"`. Ohne `highlightTarget` gilt `auto`; für eine Zeile statt einer Adresse umkreist
`value` den letzten Wert der Karte, `delta` das letzte Δ, `deltaPct` das Δ % im Kartenkopf (nur mit
Status-Indikator).

Seit 1.10 steht die Zahl einer Säule mit PL-Kontur dahinter (FC-Säule im Planjahr) immer über der
höheren von Säule und Kontur, und der Tag unter dem ersten Jahr heißt „AC“ (bis 1.9 „AC&FC“).

### Tabellentypen, Farben und Kommentare (1.11)

Keine Vorlage schaltet diese Funktionen ein; sie ergänzen jede Vorlage und die klassische Tabelle.

- **„davon“-Zeilen:** in der Zeilentyp-Spalte `davon` (oder `Account davon`) oder die Namen in
  Tabelle → **„davon“-Zeilen** eintragen. Die Zeile steht unter ihrer Summe, kleiner und eingerückt,
  und geht in keine Summe, Kaskade und keinen Baum ein. Im Ebenen-Modus mit Konto-ID ein Pfad unter das
  Konto legen (z. B. `Personalaufwand / Sozialabgaben`), das Visual hängt die Zeile an das Konto.
- **Top N mit Rest:** Tabelle → **Top N mit Rest** = 5 behält in jeder Liste von Detailzeilen (Kunden,
  Produkte, Länder) die fünf größten Zeilen, der Rest samt einer „Other“-Zeile der Daten wird „Übrige (n)“
  (Name in **Name der Restzeile**, `{0}` = Anzahl). Gesamtsummen ändern sich nicht. Passt zu T01, T02 und
  der klassischen Tabelle, im Wasserfall ebenso. Die Rangfolge folgt dem Betrag des analysierten Szenarios im
  gezeigten Fenster, nicht der Sortierung der Tabelle (die ordnet nur die verbleibenden Zeilen). Zeilen mit
  Schwellen-Rot können im Rest landen; geschützt sind nur die Ausnahmen von ⚡ „Nur Ausnahmen“.
- **Spalten-Kategorie in der Mega-Tabelle:** Feld **Spalten-Kategorie** binden und Mega-Table →
  **Spalten-Kategorie: ein Block je Wert** einschalten. Der YTD-Block wiederholt sich je Segment, danach
  der Gesamt-Block; ab drei Segmenten wird die Kachel breit (Querscrollen).
- **Neutrale Abweichung:** Stil → **Neutrale Abweichungen (Zeilen)** oder Token `neutral` für Zeilen ohne
  Bewertung (Mitarbeitende, Währungseffekt): blau statt rot oder grün.
- **Schwarzweiß-Druck:** Stil → Abweichungsfarben-Preset **Schwarzweiß-Druck**: günstig grau, ungünstig
  kreuzschraffiert, auch ohne Farbe lesbar.
- **Kommentare im Bericht:** Karte **Kommentare** → **Kommentarmodus**; im Bearbeitungsmodus auf eine
  Zeilenbeschriftung klicken, Text eingeben, Strg+Enter. Der Kommentar steht als Fußnote mit „✎“ im
  Bericht und im Export.
- **Quelle und Bereinigung:** Titelblock → **Quelle**, **Datenstand** und **Bereinigung (Fußnote mit *)**.

## 4 · Die wichtigsten Einstellungen (1.1 bis 1.5.1)

- **Spalten** einzeln: PY/PL/AC(FC) · je Referenz getrennt Δ-Zahl, Δ-Balken,
  Δ-Wasserfall, Δ%-Zahl, Δ%-Pins · Wert-Kaskade · % vom Umsatz · Margen-Zeilen
- **Blöcke:** 1 oder 2; Block-Art je Seite: **Monat / YTD / FY** (FY = AC&FC vs. PL FY)
- **Schwellen:** „Δ in red if" absolut + % je Block, Fußzeile zeigt sie an.
  Standard −20 / −220 meint Tausender; bei Mio.- und Mrd.-Skalierung rechnet das
  Visual ihn um (−0,02 / −0,22 Mio., 1.5.1), ein gesetzter Wert gilt wie eingetippt
- **Zahlen:** Dezimalen, k/m/**b**, **Σ-treue Rundung**, **Klammern-Negativ**
- **Beschriftungen:** Hausbegriffe (z. B. PL → „Budget")
- **Titelblock:** 3-Zeilen-Titel, **Auto-Message**, große **Headline**,
  Quellen-Fußzeile, **Filter-Fußzeile** (Rolle „Filter-Info" binden)
- **Hervorheben** (Zeilennamen-Liste) und **Wesentlichkeit** (Δ unter Schwelle grau)
- **Skalen-Sync:** Zahlen → fixedMax/fixedVarMax (leer = auto, k/m/b-Suffixe) —
  gleiche Skala über mehrere Instanzen, auch neben ChartKitchen. Beide sind
  Mindest-Maxima in Dateneinheiten vor der Skalierung: `fixedMax` hält die
  Wert-Kaskaden bei [0, max], `fixedVarMax` Δ-Balken und Δ-Wasserfälle bei ±max,
  Pins bleiben automatisch. In 12A/12G/12H beide setzen, sonst kann ein Reiter
  „ΔPY ×5" bekommen und ein anderer nicht. Gleiche Pixel je Betrag über Reiter
  gibt es bei gleich großen Kacheln, gleichem Template und gleicher Schriftgröße
- **Skalierung (1.5, nach IBCS 2.0 / ISO 24896):** eine Skala je Einheit über
  alle Perioden-Blöcke, kein Faktor zwischen Monat, YTD und FY (1.5.1). Nur Δ
  gegenüber den Wert-Kaskaden (12A/12G/12H) bekommt bei Bedarf einen runden
  Faktor, im Kopf („ΔPY ×5") und im Skalenhinweis über der Tabelle genannt.
  Gekappte Ausreißer laufen in eine Ausreißerzone mit Bruchzeichen und Dreieck.
  Jedes Template schreibt Δ%-Dezimalen = 1; mit **Zahlen → Δ%-Dezimalen wie im
  Referenzblatt** (1.8) stattdessen die des Blatts (T03 und 12er ganzzahlig, T04B bis T04E zwei Stellen;
  Margen behalten eine Stelle). Wirkt beim nächsten Anwenden: Template in der Galerie erneut anklicken
- **Margen-Zeilen (1.5.1):** Δ in pp („+8,6 pp"), kein relatives Δ%, Margen
  mit den Δ%-Dezimalen; T04 zeigt die pp-Zahl an der Achse. 1.8: **Zahlen →
  Einheit der Margen-Δ** schaltet auf „%p" wie in den T03-Blättern
- **Bedienleisten einklappbar (1.5):** Darstellung & Toolbar → „Bedienleisten
  einklappbar (☰)" und „Startzustand eingeklappt": Toolbar, Legende und
  Hinweiszeilen klappen hinter ☰, gut für kleine Kacheln (Standard aus)
- **Farben:** Teal = Standard (farbfehlsicher), Presets ibcs-Grün und Blau/Orange;
  Dark Mode Auto/Hell/Dunkel
- **Wertspalten für Leser (1.2):** Darstellung & Toolbar → „Gruppe: Wertspalten"
  an → im Mega-Table schalten Leser analysiertes Szenario · PY · PL einzeln zu
  (die letzte Spalte bleibt gesperrt). In der klassischen Tabelle: AC · PY · PL ·
  FC · Δ frei kombinierbar, Preset „Eigene Auswahl"
- **Leerzustand (1.2):** Leer-Zustand → Modus *Demo* · *Feld-Intro* · *Eigene
  Nachricht*; im Bearbeitungsmodus per Knopf „Felder erklären" / „Demo ansehen"

## 5 · Abweichungen von den Referenzblättern und Fehler der Blätter

(Vollständig in `SPEC-MEGATABLE.md` → „Bewusst offen / Abweichungen")

### 5.1 · Notation und Regeln, die wir bewusst anders machen

1. **T02F:** Das Original kappt Pins schon bei 1,35× Sprung; unsere
   Tukey-Regel (Q3 + Faktor × IQR, Standard 4) kappt dort nicht. Seit 1.8.4 ist der
   Faktor einstellbar (`columns.capFactor`, 1 bis 20, kleiner = mehr Pfeile) und die
   Pin-Kappung abschaltbar (`columns.capPins`); eine feste, manuelle Kappungsgrenze
   gibt es nicht. Eine Regel, die genau den Sprung des Blatts träfe, würde in T02A
   fälschlich kappen.
2. **12A, 12G:** Die Blätter staffeln die Pfeilspitzen gekappter Werte nach
   Überlauf (12A +983 drei, 12G +1 633 zwei, +685 eine Spitze); die Regel ist
   nicht dokumentiert, 12A im Abgleich nicht am Bild geprüft. Bei uns immer eine
   Spitze, der Wert steht als Zahl daneben.
3. **11A (ROI-Baum):** Das Blatt beschriftet jede Säule mit dem Jahr (bis auf
   2022 und 2023, siehe 5.2). Die Karten des Werttreiberbaums beschriften
   ohne `treeAllLabels` bewusst nur die erste und letzte Periode; die Vorlage
   11A schaltet alle Perioden an (1.8). Das Blatt hat eine größere Wurzelkarte,
   `treeFill` (1.10) vergrößert alle Karten gleich.

### 5.1a · Sortierung (1.8)

- **Blockreihenfolge:** Die Blätter sortieren nur die Zeilen innerhalb einer
  Region, die Regionen bleiben in Kategoriereihenfolge. Seit 1.5.2 sortierte das
  Visual die Blöcke mit. 1.8 bringt den Schalter **Blockreihenfolge
  beibehalten** (`keepBlockOrder`); alle sortierenden Templates setzen ihn an.
  Ein Bericht, der ein Template schon mit 1.7 angewendet hat, behält die alte
  Blocksortierung, bis das Template neu angewendet oder der Schalter gesetzt wird.
- **Gerundete Nullen:** Eine Δ, die nicht genau null ist, behält ihr Vorzeichen
  (World ΔPY% `+0.0%` bei +0,02 %, Blatt `0.0%`); seit 1.5.2 so gewollt, weil die
  Richtung neben Balken und Pins lesbar bleibt. 1.8: **Zahlen → Gerundete Null →
  Ohne Vorzeichen** druckt `0.0%` wie das Blatt. Werte tragen bei null nie ein
  Vorzeichen, jetzt in jeder Ansicht gleich (die klassische Tabelle und der Baum
  druckten bis 1.7 `−0,00`). 1.8.4: jedes Template schreibt beim Anwenden **Ohne
  Vorzeichen** wie die Blätter. Der Standard der Eigenschaft bleibt „mit Vorzeichen“.

### 5.2 · Fehler in den Referenzblättern (Stand Abgleich 19.11.2026)

Das Visual rechnet alle Summen, Δ und Δ% selbst und baut Druckfehler der
Blätter nicht nach. Die Liste nennt je Eintrag die Blattfassung (Datum in der
Fußzeile des Blatts). Nachgerechnet im Abgleich vom 19.11.2026 und gegengelesen;
aufgenommen sind nur bestätigte Befunde. Belege mit Bildausschnitten: interne
Präsentation „IBCS-Templates Befunde in den Originalblättern 2026-11".

**Weiter offen bzw. neu**

| Blatt (Fassung) | Befund im Blatt | Visual |
|---|---|---|
| T03B (24.07.2026) | ΔPY Group result druckt den ΔPL-Wert: +169.7 / +72 % (429.6 − 259.9). Richtig 429.6 − 236.1 = **+193.5 / +82 %** | rechnet +193.5 / +82 % |
| T01A (18.11.2026) | _November ΔPY Japan druckt **+770**, richtig 144 − 67 = **+77** (ΔPY% +114,9 % passt zu 77, T01B druckt +77) | druckt +77 |
| T01A (18.11.2026) | Schwellen-Fußzeile _November ΔPY nennt **<-2**, gefärbt sind nur −274 und −386 (−47, −45, −161, −158, −167 schwarz). Gemeint ist <-220 wie in T01B | Fußzeile und Färbung aus derselben Schwelle |
| T01C, T01D (beide 24.07.2026) | Mischdezimalen: _November ΔPY mit einer Dezimale (T01C +431.0, −274.0; T01D +348.0, −243.0) neben ganzzahligem ΔPL im selben Block | eine Dezimalregel je Tabelle, druckt +431 |
| T03A (17.11.2026), T03B (24.07.2026), T04C, T04E (18.11.2026), 12G (02.09.2025) | Zeile **„Gross margin"** ist Operating result / Sales revenue (T03A 302.1 / 822.3 = 36,7 %, T04C 100.94 / 918.60 = 10,99 %, T04E 101.10 / 923.78 = 10,94 %, 12G 293 / 813 = 36 %), also eine operative Marge, keine Bruttomarge | Name kommt aus den Daten; in eigenen Berichten passend benennen |
| T04E (18.11.2026) | Pin-Kopf von „Financial income, net" voll gefüllt (AC-Notation), alle anderen Köpfe schraffiert (FC) | alle Köpfe schraffiert bei Minuend FC |
| 11A (02.09.2025) | Botschaft nennt 2024, die umkringelte 19,2 ist PL 2026 (4,7 / 24,5); 2024 AC ist 14,7. Achsenbeschriftung 2022 und 2023 fehlt in allen sechs Diagrammen, die übrigen Jahre stehen da | Botschaft ist eigener Text (Titelblock); Periodentags siehe 5.1 |

**In den aktuellen Fassungen behoben** (die Doku bis 1.7.1 nannte sie noch)

| Blatt (Fassung) | früher | jetzt |
|---|---|---|
| T03A (17.11.2026) | ΔPY Group result = ΔPL-Wert (+162.5) | +186.2 / +79 % richtig |
| 12H (18.11.2026) | Operating result ohne Other op. income (248 / 329, Group result +139 / +97 %) | Operating result 293 / 346, Group result +111 / +59 % richtig |
| T04C, T04E (18.11.2026) | Financial income Δ% +9.59 grün nach rechts | −9.59 rot nach links |
| T01A, T01B (18.11.2026) | Mischdezimalen im _November-Block (+431.0) | ganzzahlig |

## 6 · Troubleshooting lokal

- **Buttons wirken „tot":** Seit 1.0.1 sind wirkungslose Buttons gedimmt +
  Tooltip sagt warum (z. B. Δ-Referenz unter Vollpreset). Template wirkt nur
  in der **Tabellen-Ansicht**.
- **ΔPL-Spalten leer:** PL-Rolle nicht gebunden (Pane blendet die Schalter
  dann aus). FC-Minuend braucht die FC-Rolle.
- **FC-Template zeigt August statt November (1.9):** Template vor 1.9 angewendet,
  der Berichtsmonat steht auf dem Standard. Template neu anwenden oder Tabelle →
  Berichtsmonat auf „Letzter Monat des analysierten Szenarios“ stellen. Endet auch das
  FC-Measure im August, liefert es kein AC&FC (siehe Berichtsmonat in Abschnitt 3).
- **Schwellen färben nicht:** Schwellen gelten in **Anzeige-Einheiten**
  (nach k/m-Skalierung). Die Standardwerte rechnet das Visual seit 1.5.1 bei
  Mio./Mrd. um; ein selbst gesetztes −20 heißt bei Mio. −20 Mio.
- **„ΔPY ×5" im Spaltenkopf:** Skalierungshinweis (1.5). Die Δ-Balken zeichnen
  in der Skala der Wert-Kaskaden und wären dort zu klein. Für gleiche Reiter
  `fixedMax` und `fixedVarMax` setzen.
- **Template erneut anwenden** (z. B. nach Schalter-Änderungen): Seit 1.3 reicht
  ein Klick auf die aktive Kachel der Galerie oder auf **↺ Zum Template zurück**
  neben dem Dropdown (erscheint, sobald Schalter vom Template abweichen). Das
  native Dropdown kann den schon gewählten Eintrag nicht noch einmal wählen — der
  Umweg „kurz anderes Template und zurück" ist nicht mehr nötig.
- **Kein Template-Dropdown in der Toolbar:** nur im Bearbeitungsmodus und in der
  Ansicht *Tabelle*; Schalter „Template-Auswahl im Bearbeitungsmodus" prüfen.
- **Bilanz zeigt neunfache Werte / Summe der Monate:** Bestände ohne Token und
  `statement.stockMode` auf Auto — T05A erneut anwenden oder Token `stock` in
  die RowType-Spalte (`Account stock`).
- **Hinweis „Bestand und Fluss gemischt" unter der Tabelle (Bearbeitung):**
  eine Formel oder Summe mischt Bestände und Flüsse ohne Token — mit `Formula
  stock` bzw. `flow` festlegen (der Endbestand einer Cashflow-Brücke: `Formula stock`).
- **Spalten-Kategorie gebunden, aber keine Blöcke:** Der Mega-Table ignoriert
  sie (Hinweis unter der Tabelle im Bearbeitungsmodus). Sie wirkt in der
  klassischen Tabelle, also Template „Aus".
- **Export/PDF:** druckt ohne Toolbar und voll aufgeklappt (Schalter
  „Export klappt alles auf").

## 7 · Weiterführend

- `SPEC-MEGATABLE.md` — Spezifikation, Maße, Schalter-Liste, Umsetzungsstand
- `AGENT-GUIDE.md` — Property-Referenz, persistierte Zustände, Fallen (für Agenten/Skills)
- `prototype/megatable.html` + `prototype/refs/` — Soll-Bilder und 1:1-Vergleich
- `CHANGELOG.md` — was 1.0 → 1.0.1 → 1.1 → 1.2 … 1.5.1 jeweils kam
- Skill `.claude/skills/pnl-report` — baut GuV-Seiten in PBIP-Projekten auf
