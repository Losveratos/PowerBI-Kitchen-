# Changelog — P&L Statement byDatenWG

## 1.13.0.0 (2026-12-22): Rechnen mit leeren Konten, FY-Ausblick, Verluste in % vom Umsatz

Korrekturen aus der Prüfung vom 22.12.2026. Keine neue Eigenschaft, keine neue Rolle. Die Zahlen ändern sich nur
dort, wo sie bisher falsch waren oder fehlten.

- **Umbuchung ohne neue Summe (P1):** Eine Umbuchung zwischen zwei Konten oder ein umbenanntes Konto mitten in der
  Liste ließ die alte GuV stehen, weil der Fingerabdruck nur Summen, ersten und letzten Wert verglich. Er liest jetzt
  jeden Wert an seiner Stelle (`columnHash`).
  Das kostet bei 60.000 Datenzeilen rund 60 bis 80 ms je Update, vorher meist unter 20 ms.
- **Formeln mit leeren Konten (P2):** Bei `+` und `−` zählt ein leerer Summand als 0, wie in einer Zwischensumme. Ein
  Konto, das nur im Februar gebucht ist, nahm bisher Januar und März aus dem EBIT: aus 630 wurde 230. Sind beide Seiten
  leer, bleibt das Ergebnis leer. Kennzahlen, Divisionen und Bestände gelten nicht als 0, `1 − [Quote]` bleibt ohne
  Quote leer.
- **FY-Ausblick mit Spalten-Kategorie (P3):** Der Skalar zählt je Kategorie einmal und wird darüber summiert: DE 1.200
  und AT 300 ergeben 1.500, bisher stand dort 1.200. Sind die Kategorien selbst Monate oder Jahre, zählt er weiter
  einmal.
- **% vom Umsatz mit Vorzeichen (P6):** EBIT −200 bei Umsatz 1.000 steht als −20 %, bisher 20 %. Gilt für klassische
  Tabelle, Mega-Table und Sankey. Kostenzeilen mit Rechenvorzeichen −1 und Summen daraus zeigen weiter einen positiven
  Anteil. Ohne Rechenvorzeichen folgt der Anteil dem gezeigten Vorzeichen (`shareOfBase`, `costSide`).
- **Konto ohne Daten in Spalten-Kategorie, Slicer oder Markierung (P7):** Eine Formel liest es als leer statt
  „unknown reference“. Das Visual merkt sich dafür die Konten früherer Auswahlen (`BuildOptions.knownRefs`). Namen, die
  es nie gab, bleiben ein Fehler. Fehlt das Konto schon beim ersten Laden, kann das Visual das nicht unterscheiden.
- **Klick auf eine Summe (P9):** Eine Kennzahl unter „Opex“ (Personal ÷ Umsatz) nahm den Umsatz mit in den
  Seitenfilter. Gewählt werden nur noch die Zeilen, aus denen die Summe besteht; ein Klick auf die Kennzahl selbst wählt
  weiter ihre Operanden.
- Kontaktadresse im Paket ist jetzt die der Website.
- `i18n-test.js` und `gen-stock.js --check` vergleichen ohne Zeilenenden und laufen damit auch unter Windows durch (T2).
- Tests: fünf Blöcke in `engine-test.js`, `npm run test:fix` (14 Prüfungen im Browser, 11 davon gegen 1.12 rot), neuer
  Workflow `pnl-build.yml`. DOM-Vergleich gegen 1.12: 11 von 180 Stufen anders, überall nur das Minus an negativen
  Anteilen vom Umsatz (Finanzergebnis −16,8 → −1,0 %).

Paket `dist/pnlByDatenWG3F9A7D2C51E64B08A1C4E7F0B92D6358.1.13.0.0.pbiviz`, 260 578 Byte,
SHA-256 `af6ab8c692698a67a15d353728f544f9f93de676c30aeee06c0564e8bf29c871`. Paketprüfung: `privileges` und `externalJS` leer, keine der zwölf
Netzwerk- und Speicher-Funktionen im Bundle. In Power BI Desktop an einem Demo-Cockpit geprüft: lädt, gleiche
Zahlen wie 1.12. Die Korrekturfälle selbst sind im Browser-Harness geprüft.

## 1.12.0.0 (2026-12-04): Hinweis ohne Rechenvorzeichen, Leerzustand für Leser

UX-Review vom 03.12.2026, Auftrag F (PL-2), in Power BI Desktop abgenommen. Keine neue Eigenschaft, keine neue
Rolle. Mit gebundenem Rechenvorzeichen und mit Daten rendert ein Bericht wie 1.11 (DOM-Vergleich aller 150
Stufen von `test/test.html` gegen das Bundle von main: keine Abweichung).

- **Hinweisstreifen ohne Rechenvorzeichen:** Ist die Rolle `signConvention` nicht gebunden, zeigt der
  Bearbeitungsmodus (`viewMode` ≥ 1, Interaktionen erlaubt) über dem Titel einen schmalen Streifen: „Kein
  Rechenvorzeichen gebunden: alle Zeilen zählen als Ertrag. Kostenzeilen brauchen das Feld Rechenvorzeichen
  (±1).“ Der Knopf „🚀 Loslegen öffnen“ öffnet den Start als Ebene auf der Seite 🚀 Loslegen, ✕ schließt den
  Streifen für dieses Visual (lokaler Zustand, nichts wird gespeichert). Leser, Export, Abos, die Demo, die
  Minis des Hubs und Hosts ohne gemeldeten View-Mode (Test-Harness) sehen ihn nie. Die Färbung bleibt
  unverändert. Texte in de, en, es, ja (`UI_SignHint`, `UI_SignHintGo`, `UI_SignHintGoTip`, `UI_SignHintClose`).
- **Leerzustand für Leser:** Sind AC und Ebenen oder Konto-ID gebunden und kommen null Zeilen, zeigt das
  Visual in Lese- und Bearbeitungsmodus „Keine Daten für die aktuelle Auswahl“ (`data-pnl="no-data"`), ohne
  Hub, ohne Landing-Karte. Bis 1.11 galt das nur, wenn der Host die Spalten leer mitschickte; fehlten die
  Measure-Spalten oder die Kategorien ganz, erschien im Bearbeitungsmodus der Start-Hub und für Leser die
  Karte „noch keine Daten“. Eine offene Start-Ebene schließt sich dabei. Ohne gebundene Rollen bleibt alles
  wie bisher, `emptyState.title` und `body` haben weiter Vorrang.
- **Wortlaut ohne Schlusspunkt:** `UI_NoData` heißt jetzt in allen Sprachen wie in ChartKitchen und der
  dwg-App „Keine Daten für die aktuelle Auswahl“ / „No data for the current selection“ (es, ja ebenso ohne
  Satzzeichen am Ende). Das betrifft auch den Standardtext unter einem eigenen Leer-Titel.
- Tests: `npm run test:signhint` (42 Prüfungen, vorher 25 bzw. 11 rot). `hub-interact` S und F erreichen
  Checkliste und Feld-Intro jetzt über „☰ Start“ auf echten Zeilen, weil gebundene Pflichtrollen ohne Zeilen
  den Leerzustand zeigen.

Paket `dist/pnlByDatenWG3F9A7D2C51E64B08A1C4E7F0B92D6358.1.12.0.0.pbiviz`, 259 526 Byte, SHA-256 `d1a72b22142f94d574412619db9a1c67c214538ddb036e4bed10a9f9f0df3243` (gebaut aus einer LF-Arbeitskopie dieses Stands). Paketprüfung: 0 Treffer der Sicherheitsmuster in Quelle und Bundle, `privileges` und `externalJS` leer, `npm audit --omit=dev` ohne Befund.

## 1.11.0.0 (2026-11-29): Tabellentypen, neutrale Abweichung, Schwarzweiß-Druck, Kommentare im Bericht

Welle 5 aus dem Best-in-Class-Abgleich (Punkte 10, 3 und der P&L-Anteil an 5, 8 und 14). IBCS dient nur als
Bezug. Alle neuen Funktionen hängen an neuen Eigenschaften, Zeilentyp-Token oder einer Rolle, die bisher
nichts bedeutete: Ohne sie rendert ein Bericht wie 1.10 (DOM-Vergleich aller 166 Teststufen gegen das
Bundle von main 9a6248f: keine Abweichung).

- **„davon“-Zeilen** (Punkt 10): Zeilentyp-Token `davon` (Aliasse `thereof`, `ofwhich`, `of-which`,
  `darunter`, `うち`, z. B. `Account davon`) oder die neue Eigenschaft `columns.thereofList` (Zeilennamen
  oder IDs, kommagetrennt). Eine davon-Zeile ist ein Teil ihrer Elternzeile: Sie geht in keine Summe,
  keine Gesamtzeile, keine Formel über die Elternzeile, keine Kaskade (Wasserfall, 12A, T04), keinen Baum
  und keinen Sankey ein und rundet bei Σ-treuer Rundung für sich. Darstellung: klassische Tabelle und
  Mega-Tabelle kleiner und in weicher Tinte, Name mit „davon …“ (in der Berichtssprache), solange er nicht
  schon so beginnt. In der Mega-Tabelle steht sie unter ihrer Summe, eine Stufe eingerückt, ohne
  Vorzeichen, und wandert beim Sortieren mit ihrer Elternzeile. Eine Elternzeile, deren Kinder nur
  davon-Zeilen sind, behält ihren eigenen Wert und bleibt eine Detailzeile (nicht fett). Im Ebenen-Modus
  mit gebundener Konto-ID hängt das Visual davon-Zeilen an das gleichnamige Konto (bis 1.10 hätte eine
  leere Platzhalterzeile gleichen Namens sie aufgenommen).
- **Top N mit Rest** (Punkt 10): `columns.topN` (0 bis 50, Standard 0 = aus) und `columns.topNLabel`
  (leer = „Übrige (n)“, `{0}` = Anzahl). Jede Liste von Detailzeilen (Zeilen ohne Kinder unter einer
  Elternzeile) behält ihre N größten Zeilen nach dem Betrag des analysierten Szenarios im gezeigten Fenster
  (YTD bis zum Berichtsmonat, in der Mega-Tabelle sonst der Block), der Rest wird zu einer Zeile am Ende der
  Liste (die Rangfolge folgt dem Betrag, nicht der Sortierung der Tabelle; Zeilen mit Schwellen-Rot können im
  Rest landen); eine Ausnahme von ⚡ „Nur Ausnahmen“ bleibt immer stehen; eine „Other / Sonstige“-Zeile der Daten zählt nie zu den N, sondern geht
  in den Rest. Ein Rest aus nur einer Zeile entsteht nicht. Summen bleiben exakt. Klassische Tabelle,
  Mega-Tabelle (die Restzeile bleibt beim Sortieren unten) und Wasserfall; Baum, Sankey und Balken
  behalten jede Zeile. Tooltip der Restzeile: „Zusammengefasst: …“. Mit Spalten-Kategorie füllt die
  Restzeile auch die Kategorie-Spalten der klassischen Tabelle.
- **Spalten-Kategorie in der Mega-Tabelle** (Punkt 10): neuer Schalter `columns.megaCategory` (Gruppe
  Mega-Table, Standard aus). Mit gebundener Rolle `colCategory` wiederholt sich der YTD-Block (sonst der
  letzte Block) je Kategoriewert, danach folgen die Gesamt-Blöcke („Gesamt · …“); die Zeilenbeschriftung
  steht vorn. Jede Kategorie liest ihr eigenes Modell (Formeln, Margen, Bestände im eigenen Fenster),
  alle Blöcke teilen eine Skala, die Sortierung folgt dem Gesamt-Block. Ohne den Schalter ignoriert die
  Mega-Tabelle das Feld wie bisher.
- **Neutrale Abweichung** (Punkt 3): Zeilentyp-Token `neutral` oder `style.neutralList`. Δ-Balken, Pins,
  Wasserfallstufen und Baumkarten dieser Zeilen stehen in der neutralen Farbe (Standard Blau `#3A6FB0`,
  Wähler `style.neutralColor`), nie rot oder grün, nie Schwellen-Rot, nie das Muster für „ungünstig“;
  die Auto-Botschaft nennt sie nicht als Treiber. Die Legende zeigt „neutrale Δ“, sobald eine solche
  Zeile vorkommt.
- **Preset „Schwarzweiß-Druck“** (Punkt 3): `style.variancePreset = bw`. Günstig dunkelgrau, ungünstig
  schwarz mit Kreuzschraffur als zweitem Kanal (Δ-Balken, Wasserfallstufen; Pin-Köpfe und Ausreißer-Pfeile
  als Ring), neutral mittelgrau, Schwellen-Zahlen unterstrichen. Legende mit kreuzschraffiertem Kästchen,
  Hinweis- und Fußzeile nennen die dokumentierte Abweichung. Ein eigener Wähler für „ungünstig“ schaltet
  die Kreuzschraffur ab. Hoher Kontrast hat Vorrang (dort bleibt „ungünstig“ hohl). Baum und Sankey
  übernehmen nur die Grautöne. Beschreibung von Blau / Orange korrigiert: unterscheidbar bei
  Rot-Grün-Sehschwäche, im Schwarzweiß-Druck nicht.
- **Kommentare im Bericht** (Punkt 8, wie ChartKitchen `editComments`): neue Karte „Kommentare“ mit
  `commentsPanel.editComments` (Standard aus) und dem versteckten Speicher `commentsPanel.userComments`
  (JSON nach Zeilen-ID). Im Bearbeitungsmodus öffnet ein Klick auf eine Zeilenbeschriftung (klassische
  Tabelle und Mega-Tabelle) ein kleines Eingabefeld (Speichern mit Strg+Enter, Esc bricht ab, Löschen);
  der Text erscheint mit „✎“ hinter dem Kommentar des Kommentarfelds, mit Marker und Fußnote in allen
  Ansichten und im Export. Eine Hinweiszeile über dem Titel nennt den Modus, Leser sehen nie den Editor.
- **Quellenzeile und Bereinigung** (Punkt 14): `titleBlock.source` und `titleBlock.asOf` drucken unter
  dem Statement „Quelle: … · Stand: …“, `titleBlock.adjusted` setzt ein Sternchen hinter die
  Kennzahlzeile des Titels und druckt „* …“ als Fußnote (z. B. währungsbereinigt).
- **Platzhalter in den Titeltexten** (Desktop-Termin, Unterzeile): `{month}` (Berichtsmonat wie im
  Monatsblock, „Juni“), `{mon}` („Jun“), `{ytd}` („Jan..Jun“), `{year}` sowie `{monat}`, `{jahr}` in
  Zeile 1 bis 3, Botschaft, Fußzeile und Quellenzeile. So nennt eine eigene Unterzeile den Monat, den
  Slicer oder Rolle Berichtsmonat gerade zeigen. Texte ohne geschweifte Klammern bleiben, wie sie sind.
- **Fokus nach Neuaufbau** (Punkt 5): Klappt ein Leser eine Zeile per Tastatur oder drückt einen Knopf
  der Toolbar, bleibt der Fokus nach dem Neuzeichnen auf demselben Bedienelement.
- **Doku aus dem Desktop-Termin:** Lesezeichen schalten den festen Berichtsmonat (Formatbereich) nicht um,
  für Lesezeichen die Rolle Berichtsmonat mit einem Slicer nutzen; T01D setzt beim Anwenden
  `numbers.decimals = 0` (wie jede Vorlage ihre Dezimalen), danach eigene Dezimalen setzen.

Nach dem Fable-Review (freigabereif mit Nacharbeit, Bericht `pnl-111-review-fable.md`): eine davon-Zeile geht
nie in „übrige (n)“ von ⚡ ausblenden und ist auch auf oberster Ebene keine Wasserfallstufe, die Gesamtzeile
eines Kategorie-Blocks bewertet wie die des Ganzen (Abweichung drehen), Top N rangiert im gezeigten Fenster und
faltet keine Ausnahme weg, Restzeilen bieten keinen Kommentar-Editor an, Legende und Fußzeile nennen die
Kreuzschraffur nur, solange sie gezeichnet wird, Kopf „Gesamt“ statt „Gesamt · Gesamt“, Präfix „うち“
ohne Wortgrenze erkannt, Esc schließt den Editor aus jedem Knopf, Hinweiszeile des Kommentarmodus in Tabelle, Balken und Wasserfall
(nicht in Baum und Sankey, dort öffnet kein Editor). Fable-Nachprüfung: freigabereif.

Neue Texte: `UI_LgNeutral`, `UI_LgBw`, `UI_FooterDevBw`, `UI_TopNRest`, `UI_TopNRestTip`, `UI_ThereofRow`,
`UI_FootSource`, `UI_FootAsOf`, `UI_CmtTitle`, `UI_CmtDelete`, `UI_CmtCancel`, `UI_CmtSave`, `UI_CmtMode`
und die Formatbereich-Texte der neuen Eigenschaften (vier Sprachen). Tests: `npm run test:w5` (neue Stufen
r1 bis r10), Engine- und Layout-Tests für davon-Zeilen, Spalten-Kategorie und Sortierung.

Paket `dist/pnlByDatenWG3F9A7D2C51E64B08A1C4E7F0B92D6358.1.11.0.0.pbiviz`, 258 508 Byte, SHA-256
`f047f5839469d1fed9bd9627e1b8c23668276ef96db361ad22e58994bcd6eae2` (gebaut aus einer LF-Arbeitskopie dieses Stands).
Paketprüfung: 0 Treffer der Sicherheitsmuster in Quelle und Bundle, `privileges` und `externalJS` leer,
`npm audit --omit=dev` ohne Befund.

## 1.10.0.0 (2026-11-28): ROI-Baum 11A füllt die Kachel, Ellipse am Knoten, Skalenwerte am DOM

Ziel ist das Blatt 11A (ROI-Baum) und die Skalen-Schnittstelle der dwg CLI. Laut Template-Prüfstand
belegte der Baum in der Blatt-Kachel (1 566 × 742 px) nur etwa 690 px, Werte und Jahre standen bei 7 bis
9 px, die Ellipse um „19,2 bei 2026 PL“ fehlte, die FC-Zahl lag auf der PL-Kontur und der Tag „AC&FC“
unter dem ersten Jahr ragte aus der Karte. IBCS dient nur als Bezug.

- **Neue Eigenschaft `columns.treeFill`** (Gruppe Werttreiberbaum, nach `treeAllLabels`, Standard aus):
  die Karten wachsen in der Breite, bis der Baum die Kachelbreite füllt, und in der Höhe bis zur
  Kachelhöhe (die Abstände wachsen mit); die Schrift wächst mit der kleineren der beiden Reserven,
  höchstens ×1,6. Werte und Perioden auf den Karten bleiben mindestens 10 px groß, der Rest der Karte
  passt sich an, aber nur, wo das passt: würde ein Jahr gekürzt, eine Zahl breiter als ihr Platz oder
  eine Zahl der Mini-Brücke aus der Karte laufen, zeichnet der Baum ohne Untergrenze (in schmalen
  Kacheln wie 600 × 742 oder 640 × 360 die kompakten Karten wie ohne `treeFill`). Die Vorlage 11A
  (Galerie, Report-Ansichten) schreibt `treeFill = true`; sie ist kein Mega-Template, eine eigene
  Schalterliste braucht es nicht. Die Kachel-Ansicht (Zoom auf eine Karte) und das Hover-Panel zeichnen
  ohne Untergrenze, auch nach einem gefüllten Baum.
  Mit `layout.maximize` und `treeFill` gilt `treeFill`. Gemessen (Stufe q2): Baum 1 534 statt 596 px
  breit, 549 statt 466 px hoch, Werte und Jahre 10 px.
- **Notationskorrektur Zahl an der Plan-Kontur (ändert bestehende Bäume):** die Zahl einer Säule mit
  PL-Kontur dahinter (FC-Säule, auch eine AC-Säule eines Monats mit Plan) steht jetzt immer über der
  höheren von Säule und Kontur. Bis 1.9 saß sie auf der Säule und überdeckte eine höhere Kontur. Gilt in
  jedem Baum mit PL als Referenz, mit und ohne `treeAllLabels`; Bild ändert sich nur, wo die Kontur höher
  ist als die Säule.
- **Notationskorrektur Szenario-Tags (ändert Bäume mit `treeAllLabels`):** „AC“ unter dem ersten
  Ist-Jahr, „FC“ unter dem ersten Prognose-Jahr, „PL“ unter dem ersten reinen Planjahr; bis 1.9 stand
  unter dem ersten Jahr der Code der ganzen Reihe („AC&FC“). Die Trennlinie steht vor dem ersten Planjahr
  wie in 1.8.3, ohne Planjahre vor dem ersten Prognose-Jahr. Der zweizeilige Tag bleibt in der Karte
  (die Diagrammfläche gibt dafür etwa 3 px ab); zentrierte Tags rücken an den Kartenrand, statt
  überzulaufen.
- **Neue Eigenschaft `columns.highlightTarget`** (`auto` Standard, `all`, `value`, `delta`, `deltaPct`;
  Anzeigenamen wie ChartKitchen `chart.highlightTarget`, sichtbar mit Stil Ellipse oder Band und Ellipse):
  welche Zahl einer hervorgehobenen Zeile die Ellipse umkreist. `auto` ist das Verhalten von 1.8.2
  (Mega-Tabelle: Δ-Zahl der ersten Δ-Balken- oder Wasserfallspalte des letzten Blocks). Mega-Tabelle:
  `value` die Wertspalte des analysierten Szenarios im letzten Block (sonst seine Wert-Kaskade),
  `delta` die erste Δ-Zahlenspalte (sonst die erste Δ-Balken- oder Wasserfallspalte), `deltaPct` die
  erste Δ%-Spalte (sonst die Pins), `all` jede Zahl der Zeile. Werttreiberbaum (neu, bis 1.9 wirkte die
  Hervorhebung dort nicht): `value` der zuletzt gedruckte Wert der Karte, `delta` das letzte gedruckte Δ
  (Δ-Säulen, Δ-Zeile der Mini-Brücke), `deltaPct` das Δ% im Kartenkopf (mit Status-Indikator), `auto` Δ,
  sonst Δ%. Der Ring misst nur die gedruckte Zahl (ohne Tooltip, ohne Einheit) und bleibt in seiner
  Karte, auch auf kompakten Karten.
- **Adressen in `columns.highlight`:** `Zeile@Periode[@Szenario]`, z. B. `ROI@2026` oder `ROI@2026@PL`
  (Szenario AC, FC, PL oder PY), umkreist im Baum den gedruckten Säulenwert dieser Periode (steht eine
  FC-Säule vor der PL-Kontur, ist die gedruckte Zahl die FC-Zahl: dann `@FC` oder ohne Szenario, `@PL`
  trifft nichts). Ein Text, der eine Zeile
  exakt trifft, ist immer eine Zeile; unbekannte Adressen werden still übersprungen; mit Stil Band und in
  Tabellen gilt die Adresse für ihre Zeile. Blatt 11A: `highlight = ROI@2026`,
  `highlightStyle = ellipse`.
- **K3 Skalenwerte am DOM** (keine Eigenschaft): je Wertachse ein leeres `<g data-icd="scale">` als
  letztes Kind der SVG-Wurzel, mit den Attributen und Bedeutungen von ChartKitchen 1.60 (`data-axis`,
  `data-dir`, `data-min`, `data-max`, `data-len`, `data-zero`, `data-px`, `data-fixed`, `data-path`,
  `data-cell`, `data-zoom`, `data-kind`, `data-panel`, `data-cap`). Mega-Tabelle: jede Diagrammspalte
  eines Betrags (Δ-Balken `bar`/`delta`, Δ-Wasserfall `waterfall`/`bridge`, Wert-Kaskade
  `cascade`/`main` bzw. `ref`), Marken am Ende des Body-SVG, auch nach dem Nachzeichnen eines
  Zeilenfensters. Balken- und Wasserfall-Ansicht: Wertbalken (`main`), Wasserfall (`bridge`) und
  Δ-Balken (`delta`) in einem eigenen SVG ohne Größe nach der Tabelle (die Zellen zeichnen je Zeile ein
  SVG). Keine Marke für Pins (Δ%), KPI-Zeilen und den Baum. Domain wie gezeichnet in Dateneinheiten
  (Platz für Beschriftungen eingeschlossen), `data-px` = `data-len` / (`data-max` − `data-min`),
  `data-path` `combined` (eine Skala je Einheit über alle Blöcke) oder `reduced` (Δ mit Lupe, `data-zoom`
  = Faktor). `data-fixed` = 1, wenn ein fester Wert den Maßstab der Einheit bestimmt (Wert-Kaskaden und
  Δ-Spalten teilen ihn, dann alle Marken der Einheit) oder eine Ausreißerzone kappt. Das Bild bleibt
  gleich.
- **K2 `numbers.fixedMin`** (Text in Dateneinheiten wie `fixedMax`, k / m / b, nach `fixedMax`; `-500k`
  und `500k` bedeuten beide −500 000): Wert-Kaskaden der Mega-Tabelle, Wertbalken und Wasserfall der
  klassischen Ansichten reichen nach unten mindestens bis dorthin; kleinere Daten erweitern weiter.
  Δ-Achsen bleiben symmetrisch (kein `fixedVarMin`, wie ChartKitchen). „Skala fixiert“ nennt den Wert
  (`UI_ScaleFixedMin`). Wie `fixedMax` reserviert der Wert Platz für seine Zahl (links der Achse): knapp
  unter null kostet er auch ohne negative Daten etwas Maßstab; ohne Wirkung bleibt er nur, wenn die Daten
  schon weiter links reichen.
- **K1 Datenrollen `scaleMax` und `scaleVarMax`** (Measure, numerisch, je max. 1, nach dem
  Berichtsmonat): gebunden mit einem Wert über 0 gewinnt der größte Wert der Abfrage vor `fixedMax` bzw.
  `fixedVarMax`, auch wenn er kleiner ist; leer oder ≤ 0 ohne Wirkung. Wie `reportMonth` nicht im
  Fingerprint: ein Slicer, der den Wert ändert, zeichnet neu, ohne das Modell neu zu bauen. Feld-Intro des
  Hubs nennt beide Rollen.
- **Wirkung auf bestehende Berichte:** keine, bis auf die zwei Notationskorrekturen im Baum. DOM-Vergleich
  aller 138 Bestands-Stufen gegen 1.9.0.0 (Marken herausgefiltert): abweichend nur t11c (ROI-Baum mit
  allen Perioden: die Diagrammfläche gibt Platz für die zweite Tag-Zeile ab), p24 (Tour-Mini Baum mit PL,
  Zahl über der Kontur) und p23 (Galerie: die Vorschau der Vorlage 11A zeigt die gefüllte Kachel).
  Eine hervorgehobene Adresse mit „@“, die bis 1.9 nichts traf, hebt jetzt ihre Zeile hervor. Ein Bericht
  mit `columns.highlight` und Stil Ellipse oder Band und Ellipse (etwa 12G, 12H) zeichnet in der
  Baum-Ansicht jetzt Ringe (`auto`: Δ, sonst Δ % im Kartenkopf); bis 1.9 wirkte die Hervorhebung im Baum
  nicht. Mega-Tabelle mit `auto` unverändert.
- **Tests:** `test/mega-shot.js` Stufen q1 bis q22 (11A ohne und mit `treeFill`, FC vor PL, Ellipse je
  Ziel in Baum und Mega-Tabelle, hoher Kontrast, K3 gegen die gezeichneten Balken und Kaskaden, K2, K1),
  `test/tree-interact.js` (`treeFill` bei 1 566 und 1 200 px, Mindestschrift, Kontur, Tags, Maximieren),
  `test/hub-test.js` (Rollen, Eigenschaften, Vorlage 11A), `test/ease-interact.js` (Rollenreihenfolge).
  Nach dem Review: Stufen q23 bis q28 (kompakte Karten mit Ringen, 11A in 600 × 742, 640 × 360 und
  800 × 742, ganzer P&L-Baum mit Mini-Brücken und `treeFill`, Berichtsmonat zusammen mit `scaleVarMax`)
  mit Prüfung der Ringbreite gegen die Zahl (höchstens 8 px Rand je Seite, nur die eigene Zahl, in der
  Karte), gekürzter Tags und überdeckter Zahlen, Kachel-Ansicht nach Baum gleich direkt geöffnet, Δ-Balken
  der Balken-Ansicht gegen ihre Marke. `test/shot.js` (`test:render`): ein Label ab x = 0 darf den
  Überhang seines ersten Glyphs haben (bis 1,5 px; „Jan“ der Sparkline in p6, „J“ in Segoe UI: −1,0 px,
  seit jeher), alle anderen weiter 0,5 px; der ganzseitige Screenshot bekommt 120 s.

## 1.9.0.0 (2026-11-27): wählbarer Berichtsmonat

Die Blätter T01D, T02E und T02F zeigen „November FC“, obwohl das Ist nur bis August reicht. Bis 1.8.5
hing der Berichtsmonat (Monatsblock, Ende des _YTD-Fensters, Kopfmarke „_Nov“, Stichtag der Bestände,
Kreuzhervorhebung) immer am letzten Monat mit AC-Daten; der FC-Monatsblock stand dann auf August.

- **Neue Eigenschaft `columns.reportMonth`** (Karte Spalten & Mega-Table, Gruppe Tabelle nach der
  Perioden-Sortierung, sichtbar mit gebundener Periode): `ac` letzter Monat mit AC-Daten (Standard, wie
  bisher), `minuend` letzter Monat des analysierten Szenarios (FC zählt die AC-Monate mit, AC&FC; PL die
  PL-Monate; die klassischen Ansichten analysieren AC), `period` letzter Monat der Periode (gedacht für
  eine per Slicer gekürzte Periode), `fixed` mit dem Textfeld **`columns.reportMonthFixed`**
  (Periodenschlüssel `2026-11`, Monatsname auch in der Berichtssprache, Nummer 1 bis 12; bei zwei Jahren
  der spätere Monat).
- **Neue Daten-Rolle „Berichtsmonat“ (`reportMonth`)**: Measure mit Text oder Zahl (`2026-11`, `Nov`, `11`, `202611`; ein Datum als Text oder Zahl liefern),
  etwa `SELECTEDVALUE` einer eigenen, nicht verbundenen Monatstabelle. Gebunden und nicht leer gewinnt sie
  vor der Eigenschaft; die Periodenachse behält alle Monate (FY-Blöcke, 12G). Ein Slicer-Wechsel baut das
  Modell nicht neu auf und lässt die Auswahl stehen.
- **Kein Treffer oder leerer fester Monat:** der Standard-Berichtsmonat und ein Hinweis in den Fußnoten
  (`UI_RmMiss`, `UI_RmEmpty`).
- **Nur der Monat wandert** (Wertebildung unverändert): Monatsblock = Wert des Szenarios im Berichtsmonat,
  _YTD = Januar bis Berichtsmonat je Szenario. Weicht der Berichtsmonat vom Standard ab, lesen auch Balken,
  Wasserfall-YTD, Baum (Mini-Brücke, Karten, Kachel-Raster), % vom Umsatz und die KPI-Zeilen dasselbe
  Fenster (Marge aus den Fensterwerten, `engine.windowValue(…, kpiWindow)`; in Spalten-Kategorien im
  Modell der jeweiligen Kategorie). FY-Block und FY-Logik der
  Engine bleiben unverändert. Ein FC-Measure, das selbst AC&FC liefert, ergibt das Blatt.
- **Templates:** T01D, T02E, T02F, T03B, T04D und T04E schreiben beim (Neu-)Anwenden
  `reportMonth = minuend`, alle anderen Templates `ac`, „off“ lässt die Eigenschaft stehen. Ein geänderter,
  gespeicherter Wert bietet „↺ Zum Template zurück“ an.
- **Wirkung auf bestehende Berichte: keine.** Ohne Eigenschaft und Rolle gilt `ac`, Berichte rendern wie
  1.8.5 (DOM-Vergleich aller Bestands-Stufen gegen 1.8.5). Berichte mit schon angewendetem FC-Template
  bleiben beim Standard, bis das Template neu angewendet oder die Eigenschaft gesetzt wird; es gibt keine
  Migration. Die Zahl am Wasserfall-Balken im Monatsblock liest unter dem Standard weiter den letzten
  Periodenmonat (Backlog).
- **Hinweis für PBIR und dwg:** beim Vorkonfigurieren `template` und `templateApplied` immer zusammen
  schreiben, bei den FC-Templates zusätzlich `reportMonth: 'minuend'`. Ohne `templateApplied` wendet das
  Visual das Template beim ersten Rendern an und überschreibt die geschriebenen Schalter.
- **Tests:** `test/engine-test.js` (Index je Modus, Monatsauflösung, Rolle vor Eigenschaft, KPI-Fenster),
  `test/hub-test.js` und `test/hub-interact.js` (Template-Schalter), Mega-Shot-Stufen m87 bis m100 und
  p31 bis p35 (T01D, T02E, T02F je mit und ohne AC-Daten, Berichtsmonat vor dem letzten Ist in Tabelle,
  Mega-Tabelle, Balken, Wasserfall, Baum und mit Spalten-Kategorie) sowie Interaktion (Rollenwechsel, Leser-Szenario,
  „↺ Zum Template zurück“, Rolle ohne Treffer).

## 1.8.5.0 (2026-11-27): fixierter Spaltenkopf bei breiter Tabelle

- **Der fixierte Spaltenkopf der klassischen Tabelle steht wieder über seinen Spalten**
  (`buildFloatHead`). Ist die Tabelle breiter als die Kachel (`columns.fitWidth` aus, Standard, oder an,
  wenn die Tabelle sich nicht weit genug stauchen lässt) und der fixierte Kopf an (`style.stickyHeader`,
  Standard), wurde der überlagerte Kopf auf den Platz rechts seines linken Rands gestaucht: bei 1400 px
  Kachelbreite 1386 statt 1520 px, die Kopfzellen standen bis zu 134 px links ihrer Spalten, „ΔPL%“ im
  FY-Block und „FY 2026 · Ausblick (FC)“ etwa 95 px zu früh, schon ohne Scrollen und an jeder
  Scrollposition. Der Kopf bekommt jetzt die Breite der Tabelle. Der Fehler bestand seit 0.13.1.0
  (überlagerter Kopf); die Mega-Tabelle war nicht betroffen.
- **Der Kopf folgt gefensterten Zeilen** (`refreshFloatHead`). Bei mehr als 300 sichtbaren Zeilen rendert die
  Tabelle nur ein Zeilenfenster; bringt das Fenster beim Scrollen einen längeren Kontonamen oder eine
  breitere Zahl, verschieben sich die Spalten. Der Kopf behielt bisher die Breiten vom ersten Aufbau
  (Beispiel 420 Zeilen, langer Name in Zeile 400: Tabelle 1064 statt 872 px, Kopf bis 204 px daneben).
  Er wird jetzt neu gebaut, sobald sich Tabellen- oder Spaltenbreite ändern; ohne Änderung kostet das
  je Fensterwechsel eine Messung pro Kopfzelle.
- **Wirkung auf bestehende Berichte:** nur das Bild des Kopfs bei breiten oder langen Tabellen, Werte
  und Spalten bleiben gleich. Neue Tests in `test/tree-interact.js`: 21b (Kopf so breit wie die
  Tabelle, jede Kopfzelle über ihrer Spalte ungescrollt, ganz rechts gescrollt und nach neuem Aufbau
  in dieser Lage), 21c (420 Zeilen, Kopf folgt dem Fenster nach unten und zurück, ohne zusätzlichen
  Scrollweg).

## 1.8.4.0 (2026-11-25): Notationskorrekturen Welle 1

Korrekturen aus dem Template-Prüfstand vom 24.11.2026 (Welle 1, Punkte 6 bis 10), dazu flache Listen,
der Maximieren-Fix und ⚡ auf dem gedruckten Wert aus einer parallelen Linie übernommen. IBCS dient nur
als Bezug. Neue Eigenschaften stehen per Standard so, dass ein Bericht wie 1.8.3 rendert; die übrigen
Punkte sind Notationskorrekturen und ändern das Bild bestehender Berichte gezielt an der fehlerhaften Stelle.

- **Δ% bei Vorzeichenwechsel ist n.a.** (`engine.relDelta`). Regel: Δ% = Δ / |Referenz|. „n.a.“
  ist Δ%, wenn die Referenz 0 ist (bis 1.8.3 eine Leerstelle) oder Wert und Referenz verschiedene Vorzeichen tragen:
  Finanzergebnis −15 → +69,6 las +564 %, ein Working-Capital-Fluss −6 → +10 las +267 % (Blätter T05B,
  T03A zeigten so +352,3 %). Beide negativ bleibt eine Zahl: Kostenzeilen rechnen mit SignConvention −1
  negativ gegen eine negative Referenz, über den Betrag der Referenz liest Δ% richtig (Kosten 100 → 110
  ergibt +10 %, ein halbierter Verlust +50 %). Ein Wert von 0 ist kein Wechsel (−100 % bzw. +100 %);
  Gleitkomma-Rauschen um null (0,3 − 0,1 − 0,2 = −5,6e−17, gedruckt 0,0) zählt als 0, eine Referenz in
  dieser Größe als Referenz 0 (Toleranz 1e−9 des größeren Betrags). **Bewusste Abweichung von der
  ChartKitchen-Karte:** die Karte setzt n.a. schon bei Basis ≤ 0, weil sie Anzeigewerte liest; P&L rechnet
  mit dem rechnerischen Vorzeichen, dort wäre jede Kostenzeile (SignConvention −1) n.a., deshalb zählt hier
  nur der Vorzeichenwechsel. **Darstellung „n.a.“** (wie die
  ChartKitchen-Karte), für Vorzeichenwechsel und Referenz 0 gleich: dezent kursiv in Grau in der Δ%-Zelle
  der Mega-Tabelle, an der Achse einer Pin-Spalte (Mega-Tabelle und klassische Tabelle, ohne Pin), im
  Tooltip, im Szenario-Raster (grau und kursiv, nie in der Abweichungsfarbe), im Kopf von Baumkarte,
  Hover-Panel, Kachel und Mikrokarte; ohne Diagrammbeschriftung reserviert die Pin-Spalte keinen Platz und
  druckt nichts; bis 1.8.3 blieb
  die Stelle bei Referenz 0 leer. Δ selbst und seine Farbe bleiben. Neuer Text `UI_RelNa` (de-DE und en-US
  „n.a.“, es-ES „n.d.“, ja-JP „N/A“).
  ⚡ zählt ein n.a. wie eine Referenz 0 als Ausnahme, sobald die Prozent-Schwelle an ist; die
  Wesentlichkeit in % greift dort nicht; `sort = pct` stellt die Zeile hinter alle Zahlen. Gilt auch für
  Margenzeilen (`numbers.marginRel`): die Korrektur aus 1.8.2 (Marge −2 % → +3 % = +250 %) ist jetzt n.a.
  **Wirkung auf bestehende Berichte:** Zeilen, deren Wert die Null kreuzt (Cashflows, Finanz- und
  Ergebniszeilen um null), zeigen „n.a.“ statt einer Prozentzahl; Zeilen mit Referenz 0 zeigen „n.a.“
  statt einer Leerstelle (auch 0 gegen 0); alle anderen Zahlen bleiben gleich.
- **Schwellen-Rot prüft die gedruckte Zahl** (`megatable.ts`, `megaRound`). „Δ rot unter Schwelle“ vergleicht
  die auf die Dezimalen gerundete Δ bzw. Δ% statt des Rohwerts: USA −34,6 und China −35,4 drucken beide
  −35 und tragen bei Schwelle −35 dieselbe Farbe (vorher China rot); −10,02 % druckt −10,0 % und ist bei
  −10 % nicht rot. **Wirkung:** nur Berichte mit `columns.thresholds`; eine Zahl, die gedruckt genau auf der
  Schwelle steht, ist nicht mehr rot. Hat die Schwelle mehr Stellen als die Anzeige, entscheidet die
  gedruckte Zahl (Schwelle −20,5 bei 0 Dezimalen: −20,5 druckt −21 und ist rot).
- **Gekappter Pin behält seine Kopf-Kennung.** Ein Δ%-Pin in der Ausreißerzone endet jetzt mit seinem Kopf
  (AC voll, FC schraffiert, PL hohl), die Pfeilspitze folgt als Kappungsmarke; bis 1.8.3 ersetzte die
  Spitze den Kopf und die Plan- bzw. FC-Kennung ging verloren (T04A, T04B, T04D, 12H, T02D). Die Spalte
  wird dafür nicht breiter. Neue Eigenschaften: `columns.capPins` (Ausreißer-Pfeile für Pins, Standard an)
  und `columns.capFactor` (Ausreißer-Schwelle Q3 + Faktor × IQR, Standard 4, 1 bis 20; gilt für Pins und
  mit `capBars` für die Δ-Balken). **Wirkung:** Mega-Tabellen mit gekappten Pins zeigen zusätzlich den Kopf;
  sonst unverändert. Auch die klassische Tabelle (feste Kappung bei ±40 %) behält am gekappten Pin den
  Kopf direkt vor dem Dreieck; ihre Geometrie bleibt gleich.
- **FY-Kopf AC&FC der klassischen Tabelle nach Blatt 12G.** Die Pin-Köpfe des FY-Ausblicks (AC&FC) waren ein
  leerer Ring und lasen sich wie Plan. Vorlage ist das Referenzblatt 12G: dort sind die FY-Köpfe dunkel
  umrandet und in Tinte schraffiert, nur der Stiel trägt die Abweichungsfarbe. So zeichnet das Visual sie
  jetzt, in der runden Form der klassischen Tabelle und wie die FC-Köpfe der Mega-Tabelle: Rand und Schraffur
  in Tinte (hell #404040, dunkel #D9D9D9), feine Schraffur (Periode 2,0, Strich 0,9; bei Radius 2,8 zwei
  Streifen), ein gemeinsames Muster je Tabelle; gekappt und ungekappt, hell und dunkel, mit jedem
  Abweichungsfarben-Preset (blau-orange: nur der Stiel). Die klassische Tabelle hat keinen
  Hochkontrast-Pfad (nur Mega-Tabelle und Sankey), dort ändert sich nichts. **Wirkung:** klassische
  Tabellen mit FY-Block zeigen schraffierte Tinten-Köpfe statt leerer Ringe in Abweichungsfarbe. Das Muster
  trägt die Kennung des Visuals: ein verstecktes zweites Visual davor auf derselben Seite leiht ihm nicht
  mehr sein Muster (sonst wurden die Köpfe zu leeren Ringen, also zur Plan-Notation).
- **Zahlen folgen einem Sprachwechsel des Hosts zur Laufzeit.** Das Visual las `host.locale` nur im
  Konstruktor; wechselte der Host die Sprache danach, zogen nur die Texte nach, die Zahlen blieben im
  alten Format. Jetzt übernimmt jedes Update die aktuelle Sprache des Hosts; alle Zahlen nutzen weiter
  denselben Formatierer (`Intl.NumberFormat` mit dieser Sprache), der Formatierer-Speicher der
  Mega-Tabelle merkt sich die Sprache mit. **Wirkung:** keine für Berichte ohne Sprachwechsel. Der
  Prüfstand-Befund „4.28“ im ROI-Baum (11A) war ein Lesefehler: Power BI und App zeigen dort 4,28 mit
  Komma, der dwg-Host liefert die Sprache schon im Konstruktor.
- **Flache Listen ohne Leerzeilen** (übernommen). Strukturdaten ohne Hierarchie unter der Gesamtzeile
  (T02B, T02C auf einer Kundenliste) zeichnen ihre Zeilen dicht (24 statt 36 px je Zeile), die Leerzeile
  steht nur vor der Gesamtzeile. Mit Hierarchie gilt die Blockregel von 1.5.1 unverändert. Ob eine Liste
  flach ist, liest das Visual aus dem Modell (jedes Element der obersten Ebene ein Blatt), nicht aus den
  sichtbaren Zeilen: ⚡ ausblenden oder ausgeblendete Nullzeilen kippen die Darstellung nicht; eine Liste
  aus Einkind-Gruppen und eine Mischliste behalten ihre Blöcke. **Wirkung:**
  flache Strukturlisten werden kürzer.
- **Fläche maximieren: geprüfte Suche statt Regelschleife.** Bis 1.8.3 näherte sich `layout.maximize` dem
  Schriftfaktor in einer Schleife, die zwischen Stufen pendelte (Zeilen runden auf ganze Pixel) und auf einem
  ungeprüften Wachstumsschritt enden konnte: m15 (12A) in 1320 × 700 ragte 34 px unter die Kachel, T02C mit
  dichten Listen in 1400 × 742 px 119 px über den rechten Rand, und der Faktor sprang beim Ändern der Breite
  um wenige Pixel (1392 → 1,13, 1396 → 1,42). Jetzt baut das Visual jeden Kandidaten auf und prüft ihn: Höhe
  passt UND Breite passt (bei Faktor ≤ 1 zählt nur die Höhe, eine Tabelle, die schon bei ×1 breiter ist,
  scrollt wie bisher) UND keine Diagrammspalte der Mega-Tabelle fällt unter 70 % ihrer Breite bei ×1: die
  Schrift wächst vor den Diagrammen, aber halbiert sie nicht (m40 in 1400 × 742: Kaskaden bei 75 % ihrer
  Breite). Ein kleiner Breitenüberstand kommt zuerst aus den Diagrammspalten, wie im Erstaufbau, und kostet
  keine Schrift mehr (bis dahin bis zu 27 % in m40). Jeder Kandidat bestimmt diesen Abzug neu ab 0 und nur so
  weit, wie er gebraucht wird, zusammen höchstens 40 px; der Abzug des Erstaufbaus, der oft nur vom
  senkrechten Rollbalken kam, wird nicht übernommen (m82 in 1566 × 742: 0 statt 42 px, kein leerer Streifen
  rechts). Der Faktor liegt auf einem Raster von 0,02; die Suche klammert den größten passenden Schritt ein
  und halbiert, bis passender und gescheiterter Schritt Nachbarn sind. Ergebnis ist immer ein geprüfter
  Schritt. Je Update braucht das im Mittel 5 bis 9 Aufbauten, in einzelnen Größen bis etwa 35 (Abgabe von
  Diagrammplatz eingerechnet).
  Abnahme-Messreihe 900 bis 1900 × 250 bis 1100 px in 50-px-Schritten über zwölf Bühnen (12A, T05B, T02A,
  T02C, flache Liste, 12G, T04A, T04B, T03A, T01B, zwei klassische Tabellen): kein Überlauf, der Faktor fällt
  in keiner Bühne mit mehr Breite oder Höhe; im Mittel 70 bis 100 ms je Update, einzelne Größen bis etwa 570 ms.
  **Wirkung:** Berichte mit `maximize` laufen nie mehr über die Kachel und nutzen sie meist größer.
- **⚡ Nur Ausnahmen auf dem gedruckten Wert** (übernommen). Die Schwellen von ⚡ prüfen das gedruckte Δ
  (Einheit und Dezimalen der Tabelle), Δ% (Δ%-Dezimalen) und die pp der Margen mit deren eigenen Dezimalen
  (Mega-Tabelle in Blattnotation mindestens eine Stelle), wie das Schwellen-Rot: −9,96 % druckt −10,0 % und
  ist bei 10 % eine Ausnahme. Sind beide Schwellen 0, zählt eine Δ, die als 0 gedruckt wird, nicht als
  Ausnahme, auch wenn ihr Δ% sichtbar von 0 abweicht (Δ 0,04 bei 0 Dezimalen druckt 0, die Zeile ist keine
  Ausnahme). Nicht umgesetzt: bei Σ-treuer Rundung (`numbers.sumSafeRounding`) prüft ⚡ weiter die gerundete
  Rohdifferenz, nicht die Differenz der gedruckten Werte (das bräuchte die Rundung des ganzen Baums vor ⚡).
  **Wirkung:** Zeilen genau an der Schwelle können ihre Einstufung wechseln.
- **Gerundete Null ohne Vorzeichen in allen Templates** (wie ChartKitchen). Jedes Template schreibt beim
  Anwenden `numbers.roundedZero = plain` (wie die Dezimalen, in derselben Schreibaktion und unter demselben
  Echo-Schutz); damit hängt das Ergebnis nicht mehr vom vorher angewandten Template ab. „Aus“ (klassische
  Tabelle) schreibt kein Zahlenformat. Der Standard der Eigenschaft bleibt `signed`. Die Einstellung zählt
  nicht als Abweichung vom Template: ein vor 1.8.4 angewendetes Template (nichts gespeichert, also
  `signed`) oder ein von Hand gesetztes `signed` zeigt kein „↺ Zum Template zurück“. **Wirkung:** nur beim
  nächsten Anwenden eines Templates (Galerie, Dropdown, „↺ Zum Template zurück“, PBIR mit `template`, aber
  ohne `templateApplied`); Berichte mit gespeichertem `templateApplied` behalten ihre Einstellung.

**Tests:** engine-test „1.8.4 relDelta“ (neu), Margen-Erwartung −2 % → +3 % von +250 % auf n.a. angepasst;
megatable-test „Schwellen-Rot auf der gedruckten Zahl“, „Pin-Kappung: Schalter und Faktor“, „n.a. in Zelle und
Pin-Spalte“, „roundedZero in allen Presets“ (neu); hub-test: Template-Zahlen mit `roundedZero` (vier Erwartungen
angepasst, ein Block neu); hub-interact: kein ↺ wegen `roundedZero`, ↺ schreibt `plain` (neu); mega-shot m72
bis m80 (neu: Vorzeichenwechsel mit n.a. und gerundete Null T03A, Schwelle T01A, Kopf gekappter Pins T04D und
12H, Kappung aus, n.a. in der Pin-Spalte T04A, Gleitkomma-Rauschen ist kein Vorzeichenwechsel, negativer
gekappter Pin mit Kopf, Kopf im hohen Kontrast), m47 angepasst (T01C druckt jetzt 0.0%), m34 (gespeichertes
Template behält +0.0%) und m8/m10/m11 (Templates plain, ohne Template mit Vorzeichen) neu; mega-interact:
Template-Schreibvorgang mit `roundedZero`, Echo-Schutz hält `plain` über ein veraltetes Update (neu), Echos
der Tests tragen `roundedZero` (auch finance-test F9); scale-views p1 (Kopf gekappter Pins der klassischen
Tabelle) und p30 (n.a. statt Pin) neu; engine-test „Rauschen ist kein Vorzeichenwechsel“ (neu); tree-interact
„Zahlen folgen einem Sprachwechsel des Hosts zur Laufzeit“ und „Mikrokarte n.a.“ (neu). Runde 3: mega-shot m81
(flache Liste), m82 (Maximieren 1566 und 1400 × 742), m83 (⚡ gedruckt), m80 geschärft (Köpfe an derselben
Stelle wie m74); engine-test ⚡ mit `rd`/`rp`; scale-views p1 (FY-Kopf schraffiert, Kopf vor dem Dreieck) und
p30 geschärft (n.a. auf der Zeile, kursiv, grau); tree-interact n.a. in Baumkarte, Hover-Panel, Raster,
Kachel, Tooltip und Mega-Tooltip sowie es-ES „n.d.“ und ja-JP „N/A“. Nachbesserung: mega-shot Messreihe
Maximieren (m15, m40, m82, m5 über 900 bis 1900 × 250 bis 1100: kein Überlauf, Faktor monoton), m84 bis m86
(Einkind-Gruppen und Mischliste behalten Blöcke, flache Liste unter ⚡ ausblenden bleibt dicht); scale-views
p1/p13 und blau-orange (FY-Kopf in Tinte, Stiel in Abweichungsfarbe, ein Muster je Tabelle, kein leerer Ring
auch auf dunklem Papier); engine-test ⚡ mit pp-Dezimalen und gedruckter Null. Letzte Runde: scale-views
verstecktes Zwillings-Visual (Muster mit Instanzkennung); toolbar-interact und ease-interact vergleichen das
Markup zweier Visuals ohne die Musterkennung. Angepasst: tree-interact „⚡ hide, Sankey“ bündelt jetzt
bei 6 % statt 5 % (mit dem gedruckten Δ% zählt ein Strom mit +4,96 % bei 5 % als Ausnahme, das letzte Paar
ruhiger Geschwister fiel weg).

## 1.8.3.0 (2026-11-22): Blatt-Notation 11A, 12G und 12H

- **12G: Margenwerte in der Wertkaskade.** Eine Margenzeile zeigt ihren Wert kursiv in jeder
  Wertkaskaden-Spalte, rechtsbündig vor der Kaskadenhöhe darüber (36 % unter PY, 31 % unter AC&FC wie
  das Blatt). Liegt die Zahl auf der Nulllinie, bekommt sie einen Papierkasten. KPI-Zeilen im Format
  Faktor oder Betrag bleiben draußen. **Verhaltensänderung:** gilt überall, wo Wert-Kaskaden,
  Margen-/%-Zeilen (`columns.showPctRows`) und Diagrammbeschriftung an sind (12G, T05B, eigene
  Kombinationen); dort erscheinen neue kursive Zahlen und die Spalte reserviert Platz dafür.
- **11A: Trennlinie zwischen Ist und Plan.** Bei allen beschrifteten Perioden trennt eine dünne Linie
  die letzte Ist-Periode vom reinen Plan-Ende (wie das Blatt); sie erscheint nur, wenn nach dem letzten
  Ist ausschließlich Plan- oder Forecast-Werte folgen, und steht am selben Index wie das Tag „PL“.
- **11A: Jahreszahlen frei vom Kartenknopf.** Bei allen beschrifteten Perioden lassen alle Karten den
  Platz des Knopfs frei, die Jahre stehen auf Eltern- und Blattkarten im selben Raster.

- **11A wie im Blatt** (bei „Jede Periode beschriften“): einheitliche Nachkommastellen je Karte (eine,
  keine ab 100, zwei unter 1; 5,0 statt 5,00 an den Säulen); negative Ist-Werte mittelgrau und
  Planperioden hell gefüllt, nicht im hohen Kontrast, nicht gegen PY-Säulen und nicht bei eigener
  Kartenfarbe. Die Legende zeigt PL weiter als Kontur. **Verhaltensänderung** für Berichte mit diesem
  Schalter (seit 1.8.0).
- **Notation wie im Referenzblatt** (`numbers.sheetPctDecimals`, bisher „Δ%-Dezimalen wie im
  Referenzblatt“) erweitert: eine gestapelte FY-Kaskade heißt „YTD“ und „Jahr“ statt „AC&FC“ (12G); ein
  einzelner FY-Block trägt sein Jahr im Kopf der Minuend-Spalte statt im Titel („PL 2026“ wie 12H,
  „AC&FC 2025“); 12G-Margen ganzzahlig (36 %), solange die Δ%-Dezimalen des Templates gelten, ihre pp
  behalten eine Stelle. **Verhaltensänderung** für Berichte mit diesem Schalter und einem FY-Block.

**Tests:** mega-shot m27 (36,0 % und 30,8 % kursiv), m67 (Margenwert auf der Nulllinie mit
Papierkasten), m68 (12G in Blattnotation), m69 („PL 2026“), t11c (Trennlinien, Kartenknöpfe frei, eine
Nachkommastelle, Blattfarben); m28-Botschaft +111. mega-shot 427, tree 382, toolbar 388, hub 135,
start-dark 102, finance 95, mega-interact 42, ease 47, scale 17, stage-scale 7, tile 16 grün.

## 1.8.2.0 (2026-11-22): Blatt-Optionen 12G/T03/T04, Hervorhebung schneller

Abgleich der Blätter, die die P&L-Familie noch nicht genau traf (Backlog vom 19.11.2026, Bildvergleich
gegen 12G, T03A und T04C). Alle neuen Schalter stehen per Standard so, dass ein bestehender Bericht wie
1.8.1 rendert. IBCS dient nur als Bezug.

- **Art der Hervorhebung** (`columns.highlightStyle`: Band | Ellipse | beides). Die Ellipse umschließt die
  Δ-Zahl der hervorgehobenen Zeilen in der ersten Δ-Balken- oder Wasserfallspalte des letzten Blocks, wie
  12G „+885“ und „+142“ markiert. Die Zahl rückt 4 px nach außen, damit der Ring den Balken nicht schneidet.
  Zeilen ohne Ring (keine solche Spalte, Beschriftung aus, Margenzeile, kein Δ) behalten das Band.
- **Relative Änderung der Margen** (`numbers.marginRel`). Margenzeilen zeigen im Δ%-Feld die relative
  Änderung (T03A: Rohertragsmarge +8,6 %p und +23 %).
- **Margen-Δ an der Achse abschaltbar** (`numbers.marginAxisPp`, Standard an). Aus: wie die Blätter T04 nur
  die Margenwerte, ohne Punktdifferenz an der Achse.
- **Korrektur:** Δ% einer Margenzeile mit negativer Referenz trägt jetzt das richtige Vorzeichen
  (−2 % → +3 % ergibt +250 %, vorher −250 %; gerechnet über den Betrag der Referenz wie bei Wertzeilen).
- **Schneller bei Hervorhebung aus anderen Visuals.** Das Sankey-Paar aus Ganzem und markiertem Teil
  entsteht erst, wenn der Sankey es braucht; die Bestandsklassifikation entfällt ohne Bestands-Token; der
  Parse legt keine Zwischenobjekte je Zeile mehr an; Zahlformate werden zwischengespeichert. Tabelle mit
  Hervorhebung unter Windows 884 bis 1 072 ms statt 1 711 bis 2 367 ms (Budget 1 500 ms unverändert).

**Vorher / Nachher.**

| Thema | 1.8.1 | 1.8.2 |
|---|---|---|
| Hervorhebung einer Zeile | Band | Band, Ellipse um die Δ-Zahl oder beides |
| Margenzeile im Δ%-Feld | leer | leer, auf Wunsch relative Änderung |
| Margen-Δ an der Achse (T04) | immer | abschaltbar |
| Δ% einer Marge mit negativer Referenz | falsches Vorzeichen | richtiges Vorzeichen |

**Tests:** mega-shot m61 bis m66 (12G Ellipse um +885 und +144 frei vom Balken, T03A +23 %, T04C ohne
Achsen-pp, T04C Ellipse im Wasserfall, T03A ohne Diagrammspalte mit Band) und m27 prüft die YTD-Regel in
beide Richtungen unabhängig von der Schrift; tree-interact: Markierung in der Tabelle, danach Sankey per
Toolbar; Engine: Marge mit negativer Referenz. Sicherheits-Audit des Pakets 1.8.2.0 vom 22.11.2026 ohne
Auffälligkeiten (Sicherheitsseite aktualisiert).

## 1.8.1.0 (2026-11-20): ROI-Baum wie im Blatt 11A

Feinschliff des ROI-Baums nach dem Bildvergleich mit dem IBCS-Blatt 11A. IBCS dient nur als Bezug.

- **Operator „:" für Quotienten.** Werttreiberbaum und Mikrokarten im Karten-Zoom zeichnen eine Division als
  „:" wie das Blatt (vorher „÷"). Die Formel selbst und alle Berechnungen bleiben unverändert.
- **Geteilte Operanden einmal.** Steht dieselbe Zeile als letzte Karte eines Astes und als erste Karte des
  nächsten (DuPont: Nettoumsatz im Nenner der Umsatzrendite und im Zähler des Kapitalumschlags), zeichnet
  der Baum sie einmal, mit zwei getrennten Verbindungen hinein, wie das Blatt. Gilt für Karten ohne eigene
  Äste derselben Ebene, wenn beide Eltern einen einheitlichen Operator haben (DuPont).
- **Galerie-Vorschau ROI-Baum.** Die Kachel 11A zeigt jetzt einen echten DuPont-Baum mit den Zahlen des
  Blatts (2021 bis 2027, Plan ab 2026, Kapitalumschlag als Faktor) statt des Demo-Baums.

**Vorher / Nachher.**

| Thema | 1.8.0 | 1.8.1 |
|---|---|---|
| Operator einer Division im Baum | ÷ | : |
| Gemeinsamer Operand zweier benachbarter Äste | zwei Karten | eine Karte mit zwei Verbindungen |
| Vorschau der Kachel 11A | Demo-Baum der GuV | DuPont-Baum mit den Blattzahlen |

**Tests:** mega-shot t11c (eine Karte Nettoumsatz, Operator „:"), m60 (T02D mit den _November-Zahlen des
Blatts: Rest of World China, Japan, Australia, Other wie im Blatt); tree-interact liest „:" als „÷".

## 1.8.0.0 (2026-11-19): IBCS-Blätter T01C, T01D, T02D und 11A, Gesamtzeile, Sortierung nach Δ%, Blattnotation

Abgleich aller IBCS-Template-Blätter (Fassungen Juli und November 2026) gegen das Visual; umgesetzt sind
die P&L-Punkte des Backlogs nach Nutzen je Aufwand. Ohne die neuen Schalter rendert ein bestehender Bericht
wie 1.7.1; Ausnahmen sind unten unter „Vorher / Nachher" genannt. IBCS dient nur als Bezug.

**Neue Templates.**
- **T01C** · T01B je Block nach ΔPY des _YTD-Blocks sortiert („ΔPY(↓)").
- **T01D** · T01B mit FC als analysiertem Szenario, je Block nach ΔPY% des Monats sortiert („ΔPY%(↓)").
- **T02D** · T02A nach ΔPL% des _YTD-Blocks sortiert, Pfeil am Pin-Kopf („ΔPL%(↓)").
- **11A ROI-Baum** (Galerie, Report-Ansichten): Werttreiberbaum über Jahre, alle Perioden beschriftet,
  ohne Statusfarbe; schreibt die Karten-Schalter und die Ansicht Baum, kein Mega-Template.
- Galerie jetzt 24 Kacheln (22 Templates, ROI-Baum, klassische Tabelle).

**Gesamtzeile über mehrere Wurzeln** (`columns.structureTotal`, Name `structureTotalLabel`). Strukturdaten
ohne gemeinsame oberste Ebene bekommen die fette Zeile „World" der Blätter T01 und T02: alle Werte,
Δ-Zahlen, Balken und Pins, Anker in Kaskaden, bleibt bei jeder Sortierung unten, nur Tooltip (keine
Auswahl). Nie bei GuV-Daten. T01A ohne Zwischensummen zeigt Blätter plus Gesamtzeile; „% vom Umsatz"
nimmt die Gesamtzeile als Basis.

**Sortierung nach Δ%** (`columns.sort = pct`) und **Blockreihenfolge** (`columns.keepBlockOrder`). Δ% der
Sortier-Referenz, Zeilen ohne Basis hinter allen Zahlen und vor „Sonstige". Mit `keepBlockOrder` bleiben
die Regionsblöcke in Kategoriereihenfolge wie in den Blättern; Einzelzeilen dazwischen werden weiter
gereiht. Alle sortierenden Templates setzen den Schalter.

**KPI-Zahlformat und Jahre.** RowType-Token `factor` (Kapitalumschlag 1,3) und `amount` (skaliert, mit
Einheit) für KPI-Zeilen, in jeder Ansicht und im Tooltip; ⚡ prüft Faktoren über Δ%, Beträge wie Beträge.
Vierstellige Jahre (1900 bis 2200) als Periode, chronologisch sortiert, ohne Jahres-Präfix im Kopf.
Neuer Schalter „Alle Perioden der Karten beschriften" (`columns.treeAllLabels`).

**Blattnotation** (Karte Zahlen): „Einheit der Margen-Δ" pp oder %p (`numbers.ppUnit`), „Δ%-Dezimalen wie
im Referenzblatt" beim Anwenden eines Templates (`numbers.sheetPctDecimals`: T03 und 12er ganzzahlig,
T04B bis T04E zwei Stellen), „Gerundete Null" mit oder ohne Vorzeichen (`numbers.roundedZero`).

**Doku.** Blattfehler-Liste auf die Fassungen vom 17./18.11.2026 (TEMPLATE-GUIDE §5.2): behoben T03A, 12H,
T04C/T04E Financial income, T01A/T01B Dezimalen; offen T03B ΔPY Group result, T01A „+770" und Schwelle,
„Gross margin" als operative Marge, T04E Pin-Kopf, T01C/T01D Mischdezimalen, 11A.

**Vorher / Nachher.**

| Thema | bis 1.7.1 | ab 1.8 |
|---|---|---|
| Regionen ohne gemeinsame Wurzel | keine Gesamtzeile | mit `structureTotal` (Template T01x/T02x) fette Gesamtzeile |
| Sortierung | AC, Δ | zusätzlich Δ% |
| Blöcke bei Sortierung | immer mitsortiert (1.5.2) | neu angewendete Templates halten die Kategoriereihenfolge; gespeicherte Berichte unverändert |
| T01C-Blockfolge | Europe, Americas, RoW nur dank der Rest-Regel | durch `keepBlockOrder` gesichert |
| Kapitalumschlag als KPI | 130 % | mit `KPI factor` 1,3 |
| Jahre „2021" als Periode | Datenreihenfolge | chronologisch |
| Wert, der auf null rundet, in klassischer Tabelle und Baum | „−0,00" | „0,00" wie im Mega-Table |
| Spalten-Kategorie mit vierstelligen Codes | Datenreihenfolge | unverändert Datenreihenfolge |
| RowType „Ratio %", „Summe Betrag" | Account | KPI bzw. Subtotal (Format-Token wird gelesen) |

**Tests:** megatable 52, engine 50, hub 15 Einheitstests; mega-shot neue Fälle m47 bis m59, t11a bis t11c
(Blattzahlen T01C, T01D, T02D, 11A); hub-interact, toolbar-interact, finance-test nachgezogen.

## 1.7.1.0 (2026-11-01): Kachel-Zoom maßstabsgetreu, Ist = 0 in ungebuchten Monaten, Bestände in der Kachel

Drei Korrekturen aus dem Praxistest der Kachel-Ansicht (Drill auf ein Konto mit Monatsverlauf).

**Abweichungen in der Kachel maßstabsgetreu.** Bis 1.7.0 stand die Δ-Brücke auf der Werteskala in Höhe
der Referenzsumme, jede Stufe mindestens 3,5 px hoch — bei kleinen Konten wurden alle Monatsabweichungen
gleich hohe Klötze (Merchandise: −1,31 und −5,88 gleich hoch). Jetzt haben die Abweichungen eine eigene
Zone zwischen Δ%-Pins und Säulen, mit einer Skala für jedes Δ der Kachel und ohne Mindesthöhe (höchstens
eine Haarlinie). Vergrößert diese Skala die Werteskala, trägt die Zone den IBCS-Skalierungshinweis
„ΔPL ×n“ (Faktoren 1 · 2 · 5 · 10 · 20 · 50 · 100, Tooltip erklärt). Sind alle Δ null, bleibt ×1. Das
Gesamt-Δ steht als Balken unter der Gesamtsäule, die Plakette am Ende der Zone. Anker, Monatssäulen und
Gesamtsäule teilen weiter eine Werteskala; die Stauchung der Monatssäulen entfällt.

**Ist = 0 statt leer in ungebuchten Monaten.** Liefert das Ist-Measure für Monate ohne Buchung 0 statt
BLANK, galt der Monat als Ist: der Forecast verschwand (Kachel, 12G, YTD bis Dezember), die Kachel zeigte
−100 % und eine falsche Summe. Jetzt gelten nachlaufende Monate, in denen das Ist in jeder Zeile 0 ist
und der Forecast einen Wert hat, als nicht gebucht — für das ganze Modell und alle Teilmodelle
(Spalten-Kategorie, Cross-Highlight). Monate vor dem letzten gebuchten Ist und Monate ohne Forecast
bleiben unverändert. Im Bearbeitungsmodus nennt die Fußzeile die Monate und den Fix im Modell
(Ist-Measure für ungebuchte Monate BLANK liefern). Rechenkern: `unpostedActualMonths`, `dropActuals`.

**Bestände in der Kachel.** Die Kachel summierte bei Bestandszeilen die Monatsstände (Kasse und Bank:
6 910 statt 498). Jetzt zeigt sie Stände: Monatssäulen = Stand je Monat, Gesamtsäule = Stand am Ende der
AC&FC-Reihe (Anfangsbestand: am Anfang, schraffiert, wenn der Monat ein Forecast ist), Δ je Monat = Stand
gegen Stand derselben Referenz, nie kumuliert; Überschrift „Stände + Δ je Monat“.

Ohne Kachel-Zoom und mit BLANK-Ist rendert jeder Bericht wie 1.7.0.

**Tests:** neu `npm run test:tile` (16 Prüfungen: Δ-Skala, Werteskala, Skalierungshinweis, Ist = 0,
Autorenhinweis, Bestände); engine 49 (+1).

## 1.7.0.0 (2026-10-29): Bestand & Fluss, Nur Ausnahmen, ganze Kachel, Toolbar-Farben, Cross-Highlight im Sankey

Vier Themen aus dem Nutzertest und der Bewertung „GuV · Cashflow · Bilanz". Ohne die neuen Schalter rendert
jeder bestehende Bericht byte-identisch (SVG-Vergleich über 374 Stages).

**Bestandsgrößen (Stock vs. Flow).**
- Zeilentyp-Token `stock` (auch `bestand`, `balance`, `stichtag`, `point`) und `opening` (`anfangsbestand`,
  `eröffnung`), z. B. `Account stock`. Bestände werden in YTD und FY nicht summiert, sondern als Stand zum
  Stichtag gezeigt (Anfangsbestand: Stand zu Beginn); FY = Endstand der Vorschau bzw. das gebundene FY-Feld
  direkt. Δ vergleicht Stände desselben Stichtags. Zellen ohne Token verhalten sich unverändert.
- Vererbung: Summen sind Bestand, wenn alle Kinder Bestand sind; Formeln und KPIs aus Beständen ebenso,
  gemischte Formeln folgen dem ersten Operanden; ohne Token zeigt der Bearbeitungsmodus einen Hinweis bei
  Mischungen. Neue Formatkarte „Bestand & Fluss": Auto (Token) · Alle Zeilen Bestand (Bilanz) · Alle Zeilen
  Fluss (wie vor 1.7).
- Templates **T05A · Bilanz** (PY · AC zum Stichtag, ΔPY, ΔPY%; setzt bei Daten ohne Token „Alle Zeilen
  Bestand") und **T05B · Cashflow** (Anfangsbestand → Flüsse → Endbestand, Kaskaden, Monat | YTD) in der
  neuen Galerie-Gruppe „Bilanz & Cashflow" und im Template-Dropdown.
- Ansichten: Mega-Table mit Stichtags-Blöcken, „="-Ketten und Doppellinie unter Bestands-Summen; 12G zeigt
  Bestände als schraffierten FC-Balken; Zeilen-Waterfall mit Beständen als Anker; Sankey zeigt Bestände als
  graue Anker. Σ-treue Rundung addiert keine Bestände.
- Beispieldaten `demoData/bilanz-*.csv` und `demoData/cashflow-*.csv` (Daten-WG Brauerei 2026, kEUR);
  `validate_model.py` des Skills finance-data-model kennt Bestandszeilen.

**⚡ Nur Ausnahmen — farbig ist, was zählt.**
- Neue Toolbar-Gruppe „Ausnahmen" (zuklappbar; Darstellung & Toolbar → „Gruppe: Ausnahmen"): Ausnahme ist
  |Δ%| ≥ Schwelle (Standard 5 %, Stepper 1 … 100 %) oder |Δ| ≥ absolute Schwelle (aus „Wesentlichkeit ab
  (absolut)") — eins reicht; Margenzeilen in Prozentpunkten; ein sichtbarer Perioden-Block genügt.
- Referenz Auto (folgt der Δ-Referenz der Ansicht) · PY · PL · FC; Richtung ▲ darüber · ▼ darunter · ▲▼ beide
  nach dem Vorzeichen von Δ; die Bewertung günstig/ungünstig behält ihre Farben. Bestände vergleichen Stand
  gegen Stand.
- Grau nutzt die Mechanik der Wesentlichkeit. **Ausblenden wirkt in jeder Ansicht:** Tabelle, Mega-Table und
  Balken nehmen ruhige Detailzeilen heraus (auch zugeklappte Gruppen ohne Ausnahme darunter), Wasserfall und
  Kaskaden-Templates (T04B–E, 12A/G/H) fassen ruhige Schritte je Abschnitt zu „übrige (n)" zusammen — die
  Kaskade bleibt geschlossen —, der Baum klappt ruhige Äste zu einer grauen „+n"-Karte ein, der Sankey bündelt
  ruhige Ströme zu einem grauen Band. Eine Fußzeile zählt je Ansicht, auch im Export.
- Leser bedienen ⚡ selbst; der Zustand ist lesezeichenfähig und in die neue Formatkarte „Ausnahmen"
  (`exceptions.*`) gespiegelt. Hochkontrast: Nicht-Ausnahmen gestrichelt statt grau. Mit ⚡ aus rendert jeder
  Bericht wie bisher.

**Fläche → Ganze Kachel nutzen (`layout.maximize`, Standard aus).** Schmale Ränder, kompakte Toolbar
(Gruppennamen neben den Knöpfen), kompakter Kopf und Fuß; Tabelle, Mega-Table, Balken und Wasserfall
skalieren auf die Kachelhöhe (×1,6 bis 9 px, danach Scroll); Baum und Sankey füllen die Kachel.

**Toolbar-Farben.** Neue Formatkarte (Knopf-Hintergrund, Knopf-Text, aktiver Knopf Hintergrund/Text, Rahmen);
leer = automatisch inkl. Dunkelmodus; Hochkontrast ignoriert sie; der Start-Hub bleibt im Familien-Look.

**Cross-Highlight (`supportsHighlight: true`).** Markiert ein Leser einen Teil der Daten in einem anderen
Visual, zeigt nur der Sankey die Auswahl im Gesamt: das Ganze grau, der markierte Teil als farbige Innen-Bänder
(„923 von 1 685"), Hochkontrast mit Mustern. Alle anderen Ansichten verhalten sich wie gefiltert. Ohne
Markierung rendert jeder Bericht unverändert. Hinweis für Autoren: Die Standard-Interaktion anderer Visuals auf
die GuV wird damit „Hervorheben"; wer ausdrücklich Filtern will, stellt es unter „Interaktionen bearbeiten" am
auslösenden Visual um — sichtbar ist der Unterschied nur im Sankey.

**Tests:** engine 48, mega-shot 320, tree/Sankey 380, toolbar 388, finance 95, hub 14 + 130, start/dark 102,
i18n 13 (898 Schlüssel je Sprache); Perf im Budget (Erstrender ≈ 450–600 ms / 1500, Sankey ≈ 165 ms / 1000).

## 1.6.0.0 (2026-10-28): Sankey — die GuV als Fluss, und der Autor bestimmt, welche Ansichten es gibt

Fünfte Ansicht „Sankey": die GuV als Fluss von links nach rechts über dem Graphen des
Werttreiberbaums. Umsatz-Komponenten fließen grau in den Umsatz, der Gewinn-Strang (Gross profit →
EBITDA → EBIT → EBT → Net income) läuft in der günstigen Farbe nach rechts, Kosten zweigen in der
ungünstigen Farbe nach rechts unten in eigene Endknoten ab. Balken- und Bandhöhe sind proportional zum
periodengerechten AC-YTD, auf einer gemeinsamen Skala. Portiert aus einem Zweig auf 0.17-Basis
(Commit da1fb89) auf den 1.5-Stand.

- **Fluss-Regel:** Beiträge mit dem Vorzeichen des Knotens fließen von links zu. Gegenbeiträge (Kosten)
  stehen in seiner Spalte darunter und werden aus demselben Zufluss gespeist. Eine gestapelte Zuordnung je
  Knoten sorgt dafür, dass sich die Bänder eines Anschlusses zur Knotenhöhe addieren. Ein graues Band
  „Sonstige" erscheint nur bei inkonsistenten Daten.
- **Gleicher Graph wie der Baum:** Formel- und Hierarchie-Zweige, virtuelle Gesamt-Wurzel, Format-Pane-
  Wurzel, Klapp-Zustand, Ebenen-Buttons und ⌂ wirken unverändert (gemeinsame Funktionen `buildTreeCtx`,
  `treeToggle`). Eine KPI-Wurzel (Net margin) gibt den Fluss an ihren ersten Wert-Operanden ab.
- **Labels** stehen außen am Knoten mit Name, Wert und % vom Umsatz (Umsatz-Basiszeile, sonst die
  Fluss-Wurzel). Der Platz ist im Layout reserviert, nichts wird abgeschnitten. Der Tooltip nennt Wert,
  Anteil und Δ zur Referenz (in Hausbegriffen).
- **Bedienung:** Klick auf Knoten oder Label öffnet den Kachel-Zoom, der Knopf führt zurück „← Zurück zum
  Sankey". Hover zeigt das IBCS-Detail-Panel und blendet fremde Bänder ab. Rechtsklick öffnet das
  Kontextmenü mit Selektion und Drillthrough. ▾/▸ am Label klappt Äste, mit Shift den ganzen Ast.
- **Toolbar im Sankey:** Ansicht, Δ-Referenz, Einheit, Dichte, Bis Ebene.
- **Dark Mode und Hochkontrast:** Im Dark Mode sinken die Bänder ins dunkle Papier. Im Hochkontrast
  tragen Muster statt Farben die Aussage (Gewinn gefüllt, Kosten umrandet/schraffiert, Zuflüsse
  gestrichelt). Vier Sprachen, Hub-Tour Karte 8 mit Mini-Vorschau.
- **Bewusst außerhalb der IBCS-Notation:** Der Footer sagt das im Sankey. Die Kachel-Ansicht, in die man
  aus dem Sankey springt, bleibt IBCS.

**Ansichten anbieten:** fünf neue Schalter unter Darstellung & Toolbar (`viewTable … viewSankey`,
Standard an). Nur angebotene Knöpfe erscheinen, bei einer einzigen Ansicht entfällt die Gruppe. Zeigt ein
gespeicherter Zustand oder ein Lesezeichen auf eine abgeschaltete Ansicht, wird still die erste
angebotene gezeigt, ohne den Zustand zu überschreiben. Ein Kachel-Zoom öffnet nur mit aktiver
Trägeransicht. Sind alle aus, bleibt die Tabelle. Die Mega-Table bleibt ein Template der Tabelle.

**Tests:** Interaktion Baum/Sankey 341 Checks (+79), Toolbar 338 (+13), Hub 118, Start/Dark 99. Der
Körper der Render-Fälle ist pixelgleich zu 1.5.3, nur der neue Toolbar-Knopf ändert die Toolbar-Zeile.
Perf im Budget (Erstrender 448 ms / 1500 ms, Expand 86 ms / 300 ms, Sankey-Wechsel 162 ms / 1000 ms).

## 1.5.3.0 (2026-10-23): Spaltenkopf auf skalierter Bühne, niedrige Kacheln

Keine neue Property, keine neue Rolle, capabilities.json unverändert. Beide
Fehler zeigten sich in der Fabric App (Showcase, T03A bis T04E, 12A/G/H); in
Power BI Desktop und im Dienst ist die Bühne nicht skaliert, dort ändert sich
nichts.

- **Spaltenkopf mitten in der Tabelle.** Die App zeichnet ihre Seiten auf einer
  skalierten Bühne (CSS-Transform, 1,25× bis 2×). Das Visual maß die Höhe des
  Titelblocks mit `getBoundingClientRect`, also in Bildschirmpixeln, und setzte
  sie als Haftabstand in Layoutpixeln. Der haftende Spaltenkopf (PY, PL, AC, ΔPY,
  ΔPL) saß dadurch um den Faktor zu tief, verdeckte Zeilen und ließ darüber eine
  Lücke. Alle Messungen, die als Stil zurückgeschrieben werden (Haftabstand,
  schwebender Kopf der klassischen Tabelle, Fenster des virtualisierten
  Mega-Table, Kachelansicht, Tooltip, Einpassen der Fußnoten), rechnen jetzt in
  Layoutpixeln.
- **Niedrige Kacheln.** Haftender Titelblock, Spaltenkopf und haftende Fußnoten
  belegten zusammen die ganze Kachel; zu sehen waren nur Titel und Kommentare.
  Die Fußnoten haften jetzt nur, solange darüber mindestens fünf Zeilen oder
  30 % der Kachel frei bleiben; sonst stehen sie am Ende der Tabelle.
- **Notationszeile im Fußnotenblock.** Wandert die IBCS-Notationszeile in den
  mehrspaltigen Fußnotenblock, läuft sie über alle Spalten und wird nicht mehr
  in Spaltenstücke zerrissen.
- Test `npm run test:stage` (skalierte Bühne 1,5×, niedrige Kachel mit drei
  Kommentaren, Fußzeile über alle Spalten).

## 1.5.2.0 (2026-10-20): kosmetische Restpunkte der Showcase-Messung

Keine neue Property, keine neue Rolle, capabilities.json unverändert. Die
Skalierung nach IBCS 2.0 / ISO 24896 war nach 1.5.1 sauber; diese Punkte aus
derselben Messung bleiben.

- **Fußzeile mit Kommentarblock (T03A/B, T04A bis E, 12A/G/H).** Die
  IBCS-Notationszeile zählt jetzt zum Block, der in die Kachel passen muss;
  1.5.1 rechnete nur die Fußnoten und schnitt die Zeile darunter ab. Reicht
  der Platz auch mit engeren Zeilen nicht, wandert sie in den haftenden
  Fußnotenblock. Neuer Marker `data-pnl="footer"`.
- **Markenhinweis.** „IBCS® ist eine eingetragene Marke des IBCS Institute",
  wie in der App und der Kitchen-Doku (vorher HICHERT+FAISST GmbH). Vier
  Sprachen, Doku und Schnellstart nachgezogen.
- **12G-Headline.** Ein Jahresausblick mit Minuend AC vergleicht AC&FC; das
  Subjekt sagt es: „EBIT liegt im Forecast 0,69 Mio. EUR unter Vorjahr".
- **12G YTD-Werte.** Passt die YTD-Zahl nicht in den vollen Teil des Balkens,
  steht sie vor dem Balkenanfang („1,94 ▓▒ 2,73"); 1.5.1 ließ sie weg (10 von
  19 Zeilen). Das Layout hält dafür Platz frei. Marker `data-pos="out"`.
- **Tooltip Mega-Table.** Margenzeilen nennen die Differenz in „pp", nicht „%p".
- **Sortierung (T02E, T02F, auch T02B/C).** Blöcke der obersten Ebene
  (Region, Einkindgruppe „Deutschland · Sachsen", Region ohne Länder) werden in
  derselben Richtung sortiert wie die Zeilen darin, nach ihrer Summenzeile.
  Gesamtsumme bleibt unten, „Rest …"/„Sonstige …" nach den sortierten Blöcken.
- **Δ-Wasserfall (T04B/C/E).** Verbindungslinien werden an Zahlen unterbrochen
  (Δ-Labels und pp der Margenzeilen); vorher liefen sie durch „−0,25".
- **Nullwerte neben Pins.** Ein Δ, das nicht null ist, aber auf null rundet,
  behält sein Vorzeichen: „+0,00", „−0,0". Eine exakte Null bleibt „0".

## 1.5.1.0 (2026-10-20): Restpunkte der Skalen-Messung (Showcase, 17 Templates)

Keine neue Property, keine neue Rolle, capabilities.json unverändert. Grundlage
war eine Pixelmessung der Showcase-App nach IBCS 2.0 / ISO 24896 („gleiche
Einheit, gleiche Skala"); die Skalierung stimmte fast überall, diese Punkte
nicht. Bestehende Berichte ändern ihr Bild an den genannten Stellen.

- **Kein Faktor zwischen Blöcken (T02B).** Monat, YTD und FY einer Tabelle
  teilen immer eine Δ-Skala und eine Pin-Skala. 1.5 zeichnete den Monat in T02B
  mit „ΔPL ×2" (Showcase 629 gegen 303 px/Mio.), T02C bei fast gleichem
  Verhältnis nicht. Jetzt: Harness T02A/T02B Monat = YTD (Verhältnis 1,00), kein
  ×n im Kopf, kein Skalenhinweis. Den markierten Faktor gibt es nur noch für Δ
  gegenüber der Wert-Kaskade (12A, 12G, 12H) und dann einen je Tabelle für alle
  Δ-Spalten aller Blöcke. Spalten, die für ein eigenes, größeres Maß gewachsen
  waren, schrumpfen auf den Bedarf beim Tabellenmaß zurück.
- **Headline-Automatik (12G, 12H).** Treiber mit dem Δ, das die Tabelle zeigt,
  samt Vorzeichen und Wirkung in Worten: „größte Belastung ist Logistik mit
  +0,81 Mio. EUR Mehrkosten" (1.5: „mit −0,81"). Wirkung: Mehrertrag,
  Einsparung, Mehrkosten, Minderertrag; die Reihenfolge der Treiber richtet sich
  weiter nach der Ergebniswirkung. Einheit auch vor einem Komma oder einer
  Klammer („GuV in Mio. EUR, Jahresausblick gegen Vorjahr" → „Mio. EUR"); ohne
  erkennbare Einheit aus Skalierung + `numbers.unitText` („Mio. EUR",
  „Tsd. EUR", nie „mEUR"); Zahl und Einheit brechen nicht um. Ist der Minuend
  nicht AC, steht das Szenario im Subjekt („EBIT liegt im Plan … über Vorjahr",
  „im Forecast"; Hausbegriffe gewinnen). Prozent mit echtem Minus und schmalem
  Leerzeichen: „(−28,5 %)". Vier Sprachen.
- **Margen- und Quotenzeilen (T03A, T03B, T04A bis E).** Kein relatives Δ%
  mehr (1.5: „+23%" als Prozent eines Prozents); Margen mit
  `numbers.pctDecimals` statt der Wert-Dezimalen (52,2 % statt 52,24 %); Δ in
  Prozentpunkten „+8,6 pp" statt „+8,6%p". T04 zeigt dieselbe pp-Zahl an der
  Achse der Δ-Balken bzw. des Δ-Wasserfalls (ohne Balken); `columns.showPctRows`
  steuert T03 und T04 gleich.
- **Schwellen-Standard bei Mio. (T01A, T01B).** −20 / −220 sind Tausender; bei
  Skalierung m (oder b, auch per Auto) werden die Standardwerte umgerechnet
  (−0,02 / −0,22 Mio.), damit wieder rot wird, was rot sein soll. Ohne
  Skalierung und bei k bleibt es bei −20 / −220. Ein gesetzter Wert gilt wie
  eingetippt.
- **Lücken und Einkindgruppen (T01B, T02A, T02E).** Leerzeile nach jedem
  Element der obersten sichtbaren Ebene, auch zwischen zwei Einzelzeilen (Polen
  und Slowakei standen ohne Lücke). Eine Gruppe mit genau einem gezeigten Kind
  bekommt keine Zwischensumme mehr, die nur das Kind wiederholt: eine Zeile
  „Deutschland · Sachsen", mit Lücke wie die anderen.
- **Kommentar-Fußnoten immer sichtbar (12A ③, 12G ② ③, 12H ③).** Enden die
  Fußnoten unter der Kachel, setzt das Visual sie mehrspaltig, verringert dann
  die Zeilenhöhe des Mega-Tables (bis 1,3 × Schriftgröße, Skalen unverändert)
  und lässt den Block zuletzt am unteren Rand stehen, während die Tabelle
  dahinter scrollt. Exporte drucken wie bisher alles im Fluss.
- **12G: lesbare YTD-Zahlen.** Im vollen YTD-Teil steht die Zahl in Papierton
  oder Textfarbe, je nachdem was mehr Kontrast hat; Kostenzeilen auf hellem
  Grau (#8A8886) jetzt dunkel (5,0:1 statt 3,5:1). Unter 4,5:1 keine Zahl im
  Balken.
- **12H: Δ-Balken umrandet.** Bei Minuend PL sind Δ-Balken rot/grün umrandet
  auf Papier, passend zu den hohlen Pins und der umrandeten PL-Kaskade (1.1 bis
  1.5: blass getönt, verwechselbar mit „unter Wesentlichkeit"). Hochkontrast
  voll. Minuend FC bleibt schraffiert (geprüft).
- **Minuszeichen „−" (U+2212)** in allen Zahlen (Werte, Δ, Δ%, Pins, Baum,
  Schwellen-Fußzeile) und in der Vorzeichen-Spalte, wie im ChartKitchen.
- **Feste Skala über Seiten (`fixedMax` / `fixedVarMax`), geprüft, nicht
  geändert.** Beide sind Mindest-Maxima in Dateneinheiten; `fixedMax` hält die
  Wert-Kaskaden bei [0, max], `fixedVarMax` Δ-Balken und Δ-Wasserfälle bei ±max,
  Pins nie. Harness 1566 × 742: 12A/12G/12H mit beiden Werten gleich
  0,0836 px je Einheit (Kaskade und Δ), T04B bis T04E mit `fixedVarMax` 40 gleich
  2,309 px; nur `fixedMax` reicht in den 12ern nicht (12H „ΔPY ×5", 12A/12G ×1).
  Details in AGENT-GUIDE „Bekannte Fallen" 6.
- **Tests:** `megatable-test.js` 46 Blöcke (neu: ein Δ-Faktor je Tabelle über
  zwei Blöcke, Margen pp/pctDecimals/T04-Achse, Kontrast der YTD-Zahl, rowK;
  angepasst: kein Faktor zwischen Blöcken, Notation PL umrandet, Minus „−");
  `mega-shot.js` 271 Prüfungen (neu m34 Schwellen in Mio., m35 Fußnoten in fester
  Kachel, m36/m37 deutsche Headline mit Einheit, m38 T02B; m32 mit Einkindgruppe
  Ungarn · Budapest); `mega-interact` 42, `finance-test` 59, `scale-views` 17,
  `i18n` 12 (neue Schlüssel in vier Sprachen).

## 1.5.0.0 (2026-10-20): Skalierung nach IBCS 2.0 / ISO 24896 als Standard

**Bestehende Berichte ändern ihr Bild.** Die Skalierung im Mega-Table folgt
jetzt der Regel „gleiche Einheit, gleiche Skala" (IBCS 2.0, ISO 24896) als
Standard, nicht als Option, in allen Ansichten (Mega-Table, Tabelle, Balken,
Wasserfall, Werttreiberbaum). Keine neue Rolle; neu sind nur die zwei
Properties der einklappbaren Bedienleisten (`toolbar.foldable`,
`toolbar.startFolded`, Standard aus). Grundlage war eine Pixelmessung an der
Showcase-App (T02A bis T02C, T04A, 12A, 12G, 12H); die Zahlen unten stammen aus
dem Test-Harness (1320 px breit, Referenzdaten der IBCS-Blätter). IBCS bleibt
Referenz, das Visual ist nicht zertifiziert.

- **Eine Δ-Skala über alle Perioden-Blöcke.** Bis 1.4 hatte jeder Block
  (Monat, YTD, FY) seine eigene Skala, ohne Hinweis: im T02A-Harness zeichnete
  der Monat 0,795 kEUR/px, das YTD 7,867 kEUR/px (Faktor 9,9), in der Showcase
  wirkte −75 im Monat größer als −342 im YTD. Jetzt teilen alle Δ-Balken und
  Δ-Wasserfälle aller Blöcke einen Maßstab, alle Δ%-Pins einen zweiten. Wird
  ein Block dadurch unlesbar (seine Datenfläche fiele unter die
  Mindest-Datenfläche 3·fs), zeichnet er vergrößert mit einem runden Faktor
  (2, 5, 10, 20 …) und sagt es: der Spaltenkopf trägt den Faktor („ΔPL ×5"),
  über der Tabelle steht ein Skalenhinweis. Nie still umskaliert (IBCS UN 5.2,
  CH 4.3). Harness T02A nachher: YTD 7,867 kEUR/px, Monat genau 1/5 davon
  (1,573), Kopf „ΔPL ×5"; Pins vorher 0,238 / 0,237, nachher 0,294 / 0,295
  %-Pkt/px (eine Skala).
- **Δ in der Skala der Basiswerte (12A, 12G, 12H).** Wert-Kaskaden und Δ-Balken
  hatten je ein eigenes k (Showcase 12A 8,6×, 12G 8,9×, 12H 5,6×). Jetzt sind
  sie eine Einheit: absolute Abweichungen zeichnen in der Skala der Kaskaden.
  Werden sie dort zu klein, gilt derselbe Skalierungshinweis am Δ-Kopf
  („ΔPY ×5"). Harness: 12A Kaskaden 3,84 und ΔPY 1,891 kEUR/px vorher, nachher
  beide 3,84; 12H 3,634 gegen 1,508 vorher, nachher beide 3,634; 12G 6,145
  gegen 6,201 vorher, nachher beide 6,201. T04-Beträge (±10 neben 900) im
  12A-Layout zeichnen „ΔPY ×20".
- **Gekappte Ausreißer sichtbar über das Maximum hinaus.** Bis 1.4 endete ein
  gekappter Balken oder Pin genau dort, wo der größte reguläre Wert endet
  (+32,2 % so lang wie +6,0 %, die Zahl auf dem Balken). Jetzt reserviert jede
  Chart-Spalte eine Ausreißerzone (12 % der Spalte, mindestens zwei
  Dreieckslängen): das gekappte Element läuft über das reguläre Maximum in die
  Zone, ein Bruchzeichen (zwei schräge Striche im Papierton) trennt es, ein
  Dreieck zeigt in Wuchsrichtung, die Zahl steht außen hinter der Spitze
  (IBCS UN 5.3). Die Kappungsgrenze ist eine für die ganze Tabelle: Tukey
  entscheidet je Block, was dort ein Ausreißer ist, die gemeinsame Grenze ist
  der größte reguläre Wert aller Blöcke. Harness T02A: Japan +65,5 % und China
  +24,6 % waren vorher beide 104 px lang, jetzt China 84 px und Japan 110 px
  mit Bruchzeichen, danach das Dreieck. `columns.capBars` (Kappung auch für Δ-Balken) ist damit sinnvoll
  nutzbar (Bühne m33: gekappter Balken 146 px, längster regulärer 113 px).
- **Skalenhinweis auch im Mega-Table.** Über der Tabelle, rechtsbündig, nur wenn
  etwas von der einen Skala abweicht: „Eine Skala je Einheit über alle Blöcke ·
  vergrößert (Skalierungshinweis): ΔPL November ×5". Fixierte Skalen
  (`fixedMax` / `fixedVarMax`) nennt er Lesern und im Export („Skala fixiert:
  …"); im Bearbeitungsmodus steht das wie bisher in der Autoren-Notiz unter der
  Tabelle.
- **Auto-Headline als ganzer Satz (12G, 12H, autoMessage).** Statt der
  Stichwortliste „EBIT ΔPY −691 kEUR (−29%) · stärkster Treiber: … ·
  schwächster: Logistik (+813)" jetzt: „EBIT liegt 691 Tsd. EUR (−29 %) unter
  Vorjahr; stärkster Treiber ist Lizenzen mit +120, größte Belastung ist
  Logistik mit −813." Die Treiber tragen das Vorzeichen ihrer Ergebniswirkung
  (eine Kostenüberschreitung ist −813, nicht +813). Die Einheit kommt aus der
  zweiten Titelzeile, wenn sie auf „in …" endet („… in Tsd. EUR"), sonst aus
  Skalierung + `numbers.unitText`. Referenz als Wort (Vorjahr, Plan);
  Hausbegriffe gewinnen. Vier Sprachen.
- **Δ%-Nachkommastellen einheitlich.** Jedes Template schreibt jetzt
  `numbers.pctDecimals = 1` (bis 1.4: T03A/B und 12A/12G/12H 0, T04B bis E 2,
  sonst 1); dieselbe Abweichung liest sich nicht mehr von Template zu Template
  anders. Gespeicherte Berichte behalten ihren Wert, bis das Template erneut
  angewendet wird; bis dahin erscheint im Bearbeitungsmodus „↺ Zum Template
  zurück".
- **Blocklücke bei zusammengefassten Einzelknoten (T01B, T02A).** Eine Region
  ohne eigene Länder (Level 2 = Level 1, z. B. Slowakei) steht als einzelne
  Zeile; bis 1.4 klebte sie ohne Lücke am nächsten Block und wirkte
  zugehörig. Jetzt trennt eine Leerzeile Zeilen verschiedener Eltern, und die
  Gesamtsumme steht auch nach einer solchen Zeile abgesetzt. Gilt nur für
  Strukturdaten mit Zwischensummen-Blöcken; GuV-Statements unverändert.
- **Fußnote:** „Notation nach den IBCS®-Standards 2.0 (ISO 24896) der IBCS
  Association" statt 1.2; der Satz „nicht zertifiziert" bleibt.

**Dieselbe Regel in allen Ansichten** (Prüfung im Harness, `test/scale-views.js`,
px je Einheit Δ zu Basis bzw. Karte zu Karte):

| Ansicht | vorher | nachher |
|---|---|---|
| Mega-Table T02A, Δ Monat zu YTD | 9,9× ohne Hinweis | ×5, im Kopf „ΔPL ×5" und im Skalenhinweis |
| Mega-Table 12A / 12H / 12G, Δ zu Kaskade | 2,0× / 2,4× / 0,99× | 1,00× / 1,00× / 1,00× |
| Tabelle (klassisch), Δ-Balken über Blöcke | eine Skala | unverändert eine Skala |
| Tabelle, Δ%-Pins über ±40 % | Nadel endet bei 40 %, „▸" an der Zahl | Ausreißerzone, Bruchzeichen, Dreieck |
| Balken-Ansicht, Δ-Balken zu Wertbalken | 6,85× ohne Hinweis | ×5, Kopf „ΔPL ×5" und Skalenhinweis |
| Wasserfall-Ansicht, Δ-Balken zu Kaskade | 5,37× ohne Hinweis | ×5, Kopf „ΔPL ×5" und Skalenhinweis |
| Baum, Karten „Monate" | jede Karte eigene Skala (0,19 bis 4,87 px je Einheit, 25×) | eine Skala (0,19), kleine Karten ×2 / ×10 / ×20 markiert |
| Baum, Karten „Δ" | 1,86 bis 280 px je Einheit (150×) | eine Skala (1,86), ×5 / ×100 markiert |
| Baum, Kachel-Zoom (Mikrokarten einer Spalte) | je Karte eigene Skala | eine Skala je Einheit, ×n markiert |
| Baum, Kachel-Zoom und Hover-Lupe (Hauptchart) | eigene Skala ohne Hinweis | eigene Skala, als „Lupe" gekennzeichnet |

- **Balken- und Wasserfall-Ansicht:** Neben Wertbalken oder Kaskaden zeichnen
  die Δ-Balken in deren Skala. Reichen sie über die Spalte, wird die Spalte
  breiter; blieben sie unter einer halben Spalte, gilt ein runder Faktor, den
  Spaltenkopf („ΔPL ×5") und Skalenhinweis nennen. Die Tabellen-Ansicht ohne
  Wertbalken behält die eine Δ-Skala ±max über alle Blöcke.
- **Δ%-Pins der klassischen Tabelle:** Gibt es in der Tabelle einen Pin über
  ±40 %, nehmen ±40 % die inneren 80 % der Spur ein; der Ausreißer läuft in die
  äußere Zone, ein Bruchzeichen trennt ihn, ein Dreieck zeigt in Wuchsrichtung.
- **Werttreiberbaum:** Alle Karten derselben Einheit (Beträge; Prozent-Kennzahlen
  getrennt) zeichnen in einem Maßstab; ein Messdurchgang ermittelt ihn vor dem
  Zeichnen. Bedeckte eine Karte damit weniger als ein Viertel ihrer Fläche,
  zeichnet sie mit rundem Faktor vergrößert und trägt „×5" oben rechts (Tooltip
  erklärt es); die Hinweiszeile nennt die Regel. Gilt für Monats-, Δ- und
  Brücken-Karten und für die Mikrokarten der Kachel. Die Hover-Lupe und das
  Hauptchart der Kachel bleiben bewusst eigene Skala und sagen das („Lupe: Diese
  Detailansicht hat ihre eigene Skala.").

**Bedienleisten einklappbar (neu, Standard aus).** `toolbar.foldable`
(„Bedienleisten einklappbar (☰)") und `toolbar.startFolded` („Startzustand
eingeklappt", Standard an, sichtbar mit foldable): Toolbar, Legende und
Hinweiszeilen (Skalenhinweis, Baum-Hinweis) klappen hinter einen kleinen
☰-Knopf. Eingeklappt bleibt eine Zeile (Harness 640 × 360: 27 px statt
210 px Bedienfläche); aufgeklappt führt ☰ die Toolbar an. Die Wahl des Lesers
gilt zur Laufzeit und wird nicht gespeichert. Exporte drucken die Legende wie
bisher. Titel, Spaltenköpfe mit Skalierungsfaktor und die ×n-Marken der Karten
bleiben auch eingeklappt sichtbar. Neue Properties in capabilities.json, vier
Sprachen.

- **Tests (Nachtrag):** neu `test/scale-views.js` (`npm run test:scale`, 17
  Prüfungen: px je Einheit Δ zu Wertbalken in p2/p7/p16, eine Δ-Skala und
  Pin-Ausreißerzone in p1, eine Kartenskala × Marke in p8/p10);
  `toolbar-interact.js` Block K (7 Prüfungen ☰).
- **Tests:** `megatable-test.js` 42 Blöcke (neu: runde Faktoren, gleiche px je
  Einheit über Blöcke, Lupe statt stiller Umskalierung, Kaskade gegen Δ,
  gemeinsame Kappung, Ausreißerzone); `mega-shot.js` 247 Prüfungen (neu: m32
  Einzelknoten-Regionen, m33 Ausreißerzone der Δ-Balken, Messung Monat = 5 ×
  YTD in m5, Δ in Kaskadenskala in m15, Satz-Headline, Fußnote 2.0).

## 1.4.2.0 (2026-10-18) — Korrektur: GuV-Reihenfolge im Ebenen-Modus

Bugfix ohne neue Property oder Rolle; capabilities.json und persistierte Werte
unverändert.

- **Reihenfolge der Blöcke im Ebenen-Modus (L1…Ln) mit gebundener
  Sortierspalte:** Erzeugte Zwischenebenen gaben ihren Platzhalter-Index
  (Position der ersten Datenzeile, 0…n) als Sortierwert an die Wurzel weiter.
  Liegt die Sortierspalte auf einer anderen Skala (z. B. `SortOrder` = 6 ×
  Zeilenposition) und kommen die Zeilen nicht in Sortierreihenfolge an (Power BI
  und Abfragen ordnen nach dem ersten Gruppierungsfeld, meist der Konto-ID),
  sprangen alle Blöcke mit Zwischenebenen vor die Formelzeilen: „Other operating
  result" vor „Cost of goods sold", „Gross profit" hinter die Abschreibungen.
  Jetzt erbt eine erzeugte Ebene nur die kleinste Sortierung ihrer Kinder. Ohne
  Sortierspalte entscheidet wie bisher die Datenreihenfolge.
- **Test:** `engine-test.js` prüft die Wurzelreihenfolge über erzeugte
  Zwischenebenen (scheitert gegen 1.4.1.0) und die Datenreihenfolge ohne
  Sortierspalte.

## 1.4.1.0 (2026-10-18) — Familien-Hub: ein Look mit ChartKitchen

Der Start-Hub fühlt sich wie im Schwester-Visual ChartKitchen an (eine
Produktfamilie, gemeinsame Spezifikation). Keine neue Property, keine neue
Rolle, capabilities.json und persistierte Werte unverändert; Werttreiberbaum
unangetastet. Pixel-Regression aller 58 Harness-Bühnen gegen 1.4.0.0:
52 byte-identisch, gewollte Abweichungen nur auf den Hub-Bühnen p12, p21–p24,
p26 (Leiste, Titelzeile, Kacheln, Galerie-Überschriften, ← Zurück, Loslegen);
die Mega-Shots m1–m31 und alle übrigen Test-PNGs unverändert.

- **Untere Leiste (jede Hub-Seite):** „Aa" + drei Pillen **HD · Full HD ·
  UHD** (Radius = Höhe/2, aktiv Teal #0E8585 mit weißer Schrift, Dark
  #3FB3C2 mit dunkler Schrift, Hochkontrast mit foregroundSelected-Rahmen,
  6 px Abstand), danach der gedämpfte Hinweis „Schriftgröße — HD für Laptops ·
  Full HD für Monitore · UHD für Beamer & 4K" (bei Platzmangel fällt nur er
  weg), rechts „📖 Doku öffnen" als Outline-Pille. Paddings 8 px · 12 px,
  1-px-Trennlinie in 10 % Tinte, 38 px hoch (HD); darunter mittig die
  Signatur „made by Daten-WG" (9 px, 60 % Deckkraft).
- **Labels umbenannt:** Formatmenü „Schriftgrößen-Preset" zeigt jetzt **HD ·
  Full HD · UHD** (statt „HD (kompakt)" / „UHD / Präsentation"), vier
  Sprachen. Gespeicherte Werte (`hd` · `fullhd` · `uhd`) bleiben — Berichte
  ändern sich nicht.
- **Familien-Werte im Hub:** Titelzeile Produktname fett (700) + Untertitel in
  ink-soft; Einstiegs-Kacheln mit 10 px Ecken und dem Hover-Lift der Galerie
  (−2 px); „🚀 Loslegen" in Teal über die volle Breite des Kachelblocks;
  „← Zurück" als Outline-Pille links oben; Galerie-Gruppen als
  GROSSBUCHSTABEN-Eyebrow in ink-soft (11 px·k).
- **Lesemodus ohne Daten:** Leser und Exporte sehen statt des Feld-Hinweistexts
  eine ruhige Landing-Karte — Produktname fett, „Dieses Visual hat noch keine
  Daten — Felder werden im Bearbeitungsmodus gebunden." (der emptyState-Text
  des Autors gewinnt weiterhin) und eine statische Reihe aus drei
  Chart-Schemata. Keine Buttons, keine Pillen, kein Doku-Link. Der
  Bearbeitungsmodus (Hub, kleine Visuals) bleibt wie in 1.4.

## 1.4.0.0 (2026-10-18) — Hub-Polish: Self-Service für Controller

Der Einstieg soll für Controller und Finance ohne Sackgassen funktionieren —
dasselbe Bedienkonzept wie im Schwester-Visual ChartKitchen. Lese- und
Export-Pfade sind unverändert: Pixel-Regression aller 58 Harness-Bühnen
(p1–p27, m1–m31) gegen 1.3 — 50 byte-identisch. Abweichungen nur auf Hub-/
Leerzustand-Bühnen (p12, p21–p24, p26: neue Galerie, Leiste, Loslegen-Knopf)
und dem Toolbar-Start-Knopf (p20, p27: Unterschied nur in der Toolbar-Zeile,
y 79–116 bzw. 61–98 px; die Tabelle darunter pixelgleich). p19 (Feld-Intro im
Modus `fields`) und p25 (Modus `demo`) bleiben byte-identisch. Keine neue
Property, keine neue Rolle, capabilities.json unverändert; Werttreiberbaum
unangetastet.

### Template-Galerie nach Zweck

- **Vier Gruppen** statt der T-Nummern-Liste: *Struktur-Vergleich* (T01A/B,
  T02A–C) · *Forecast* (T02E/F, T03B, T04D/E) · *GuV-Statement* (T03A,
  T04A–C) · *Report-Ansichten* (12A, 12G, 12H, klassische Tabelle). Jede Gruppe
  mit einem Satz Zweck.
- **Kacheln:** Finance-Titel („Regionen mit Plan-Abweichung", „GuV mit
  Δ-Wasserfall"), T-Nummer als kleines Badge auf der Vorschau, eine
  Nutzen-Zeile, größere Vorschau (Mindestbreite 240 statt 210 px). Hover hebt
  die Kachel an (Akzentrahmen, Schatten), die aktive Kachel trägt 2-px-Akzent-
  rahmen, getönten Grund und die Pille „✓ aktiv". Klick-Verhalten wie in 1.3
  (ein Speichervorgang, Echo-Guard, Wiederanwenden).

### Untere Leiste auf jeder Hub-Seite

- **HD · Full HD · UHD** als erstes Element einer festen (sticky) Leiste am
  unteren Rand aller Hub-Seiten — Startseite, Tour, Galerie, Felder, Loslegen,
  die Demo-Seite und alle Seiten im Overlay. Das ist das bestehende Setting
  `style.fontPreset`; das aktive Preset ist markiert, ein Klick speichert mit
  Echo-Guard (TTL 5, Muster `emptyState.mode`) und zeichnet sofort neu — im
  Overlay auch die GuV darunter.
- **„📖 Doku öffnen"** rechts in der Leiste (nur Bearbeitungsmodus):
  `IVisualHost.launchUrl` auf https://datenwgknowledgekitchen.com/pnl-doku.html
  (deutsche Locale) bzw. `pnl-doku_en.html` (alle anderen). Keine Privilegien
  nötig, nichts gespeichert.

### Feld-Intro: alle Rollen, zwei Prämissen

- **Alle 20 Datenrollen** mit je einem Satz Zweck und ✓ bei gebunden, in vier
  Gruppen: *Pflicht* (Ebenen, Konto-ID, Parent, AC) · *Szenarien und Zeit*
  (PY, PL, FC, Periode, FC/PL Gesamtjahr) · *Statement-Logik* (Zeilentyp,
  Formel, Vorzeichen, Anzeige-/Abweichungs-Invertierung, Sortierung) ·
  *Extras* (Kontoname, Kommentar, Spalten-Kategorie, Filter-Info).
- **Prämisse IBCS-Notation:** AC voll · PY grau · PL Rahmen/Doppellinie ·
  FC schraffiert, Regel „Minuend → Füllung, Referenz → Achse".
- **Prämisse Struktur vs. Zeit:** Konten/Struktur vertikal in Zeilen, Zeit
  horizontal in Blöcken (Monat | _YTD | FY), mit Mini-Piktogramm.
- Das 1.2-Feld-Intro des Modus `emptyState.mode = fields` bleibt unverändert.

### „🚀 Loslegen" — die ersten 3 Minuten

- Breiter Akzent-Knopf über den vier Kacheln der Startseite. Die Seite ist eine
  geführte Checkliste: **① Felder binden** (live ✓ je Pflicht-/Empfehlungsrolle,
  der schnelle Weg mit Ebenen-Spalten zuerst; Sprung „Alle Felder erklärt"),
  **② Template wählen** (Stand + Sprung in die Galerie), **③ Feinschliff**
  (Hausbegriffe, Schwellen/Wesentlichkeit, Dezimalen — mit Ort im
  Formatbereich, ✓ sobald gesetzt). Der Zustand wird nie gespeichert.

### Durchgängig zurück, Zugang einfacher

- „← Zurück" auf jeder Unterseite und Ebene (auch Loslegen → Galerie/Felder),
  Esc wie gehabt eine Ebene zurück, der Fokus kehrt auf die Kachel bzw. den
  Loslegen-Knopf zurück.
- **„☰ Start"** ist jetzt das **erste** Element der Toolbar (vor der
  Template-Auswahl), mit Akzentrahmen und fetter Schrift, beim Hover gefüllt
  (bisher leise am Ende der Toolbar).

### Tests

- `test/hub-test.js`: Galerie-Gruppen (Reihenfolge, jedes Template genau
  einmal), Feld-Rollen = capabilities-Rollen, Checklisten-Ticks, Preset-Reihen-
  folge, Doku-URL je Locale.
- `test/hub-interact.js` (109 Checks): neue Abschnitte Q (Galerie-Kacheln),
  P (Preset-Leiste persist + Echo-Guard, Doku über den `launchUrl`-Logger des
  Harness-Hosts), S (Loslegen live), F (Feld-Intro), B (Zurück überall).
- `test/i18n-test.js` liest auch die Schlüssel aus `src/hub.ts`. 107 neue
  Texte in vier Sprachen (712 Schlüssel je Sprache).

## 1.3.0.0 (2026-10-18) — Start-Hub: erst entdecken, dann Felder binden

Ziel ist leichtere Bedienung: Wer das Visual ohne Daten auf die Seite zieht,
sieht jetzt vier große Knöpfe statt einer Demo-Tabelle. Lese- und Export-Pfade
sind unverändert. Die 51 Harness-Bühnen von 1.2 (p1–p20, m1–m31) rendern
byte-identisch, mit genau zwei begründeten Ausnahmen: p12 (Leerzustand im
Bearbeitungsmodus ist jetzt der Hub) und p20 (Bearbeitungsmodus mit Daten: der
neue „☰ Start"-Knopf rechts in der Toolbar, 162 Pixel in einem 36 × 9-px-Feld).
Der Werttreiberbaum und seine Logik sind unangetastet.

### Der Start-Hub (`emptyState.mode = hub`, neuer Standard)

- **Vier Knöpfe:** *Was kann das Visual?* (Feature-Tour) · *Templates*
  (Galerie) · *Demo ansehen* (die bisherige Demo-GuV, unverändert) · *Felder
  erklären* (das 1.2-Feld-Intro). Navigation Hub ↔ Unterseite mit „← Zurück",
  Esc geht eine Ebene zurück, die Ziffern 1–4 öffnen die Knöpfe, ‹ › und die
  Pfeiltasten blättern die Tour. Alles sind native Buttons (Tab · Enter ·
  Leertaste), der Fokus folgt der Navigation. Vier Sprachen, Dark und
  Hochkontrast.
- **Tour:** sieben Karten (GuV-Tabelle, Mega-Table mit IBCS-Templates,
  Werttreiberbaum, Struktur-Balken, Zeilen-Waterfall, Kacheln, Dark Mode) mit
  1–2 Sätzen und einem **echten Mini-Rendering**: eine verschachtelte,
  nicht-interaktive Instanz des Visuals über der eingebauten Demo (dieselbe
  Pipeline wie Smart Start), per Transform verkleinert. Keine Bitmaps.
- **Templates:** Galerie mit **18 Kacheln** (klassische Tabelle + T01A–12H),
  jede mit Mini-Vorschau. Ein Klick schreibt dasselbe wie das Toolbar-Dropdown
  (`template`, `templateApplied`, alle Schalter, Dezimalstellen und ggf. Headline
  in **einem** Speichervorgang, Echo-Guard inklusive). Ohne gebundene Felder
  steht der Hinweis „Gespeichert … wird aktiv, sobald Felder gebunden sind",
  die Wahl greift beim Binden. Templates, die FC analysieren, zeigen eine
  Vorschau mit simuliertem FC (am Hinweis erkennbar).
- **Mit gebundenen Daten:** ein quieter **„☰ Start"**-Knopf am Ende der Toolbar
  (nur Bearbeitungsmodus) öffnet den Hub als **Overlay** über der GuV. Schließen
  (✕, Esc) entfernt die Schicht; die Ansicht darunter ist Byte für Byte wie
  zuvor (DOM und Scroll-Position), der Fokus kehrt auf den Knopf zurück. Ein
  Klick in der Galerie wendet das Template an, stellt die Ansicht Tabelle
  ein (auch aus Balken/Waterfall/Baum, wird als Leser-Zustand gespeichert) und
  schließt das Overlay auf dem Ergebnis. Demo und Feld-Intro laufen im Overlay
  als Unterseiten.
- **Nie für Leser und Export:** Lesemodus, `allowInteractions = false` und zu
  kleine Visuals (< 300 × 220) behalten den Landing-Text bzw. die eigene
  Nachricht. Das Overlay schließt sich, wenn der Host in die Leseansicht
  wechselt. Navigation im Hub ist lokaler Zustand, nichts davon wird gespeichert.
- **`emptyState.mode`** hat `hub` als ersten Eintrag und Standard. `demo`,
  `fields` und `message` bleiben wählbar und verhalten sich wie in 1.2 (Demo
  pixelgleich zu 1.2, belegt durch Bühne p25 gegen p12 von 1.2). Berichte, die
  `demo` oder `fields` gespeichert haben, ändern sich nicht.
- Seitenfüller: Der Hub zeichnet seine Minis in Päckchen (die Galerie nach dem
  ersten Paint, Tour/Demo sofort), ein unverändertes Update zeichnet nichts neu.

### Template-Bedienung

- **Erneut anwenden:** Dasselbe Template noch einmal anwenden wirkt jetzt. Ein
  natives Dropdown kann den bereits gewählten Eintrag nicht noch einmal wählen
  (der Altfall „erneute Wahl tut nichts"). Deshalb gibt es drei Wege, die alle
  unbedingt schreiben: ein Klick auf die aktive Kachel der Galerie, der
  Zurück-Knopf unten und ein change-Ereignis des Dropdowns. Der Echo-Guard
  (`megaPending`, TTL) hält die Werte, bis Power BI sie bestätigt.
- **„↺ Zum Template zurück":** neben dem Template-Dropdown, nur im
  Bearbeitungsmodus und der Tabellen-Ansicht, nur wenn ein Template gesetzt ist
  **und** mindestens ein Template-Schalter (Spalten, Headline) abweicht. Ein
  Klick stellt den Template-Stand wieder her (alle Schalter und
  Dezimalstellen). Dezimalstellen allein gelten nicht als Abweichung.

### Technik

- Neu: `src/hub.ts` (rein, ohne Power-BI-Import: `templateSwitches`, Tour-Karten,
  `miniObjects`); `applyMegaTemplate` liest jetzt `templateSwitches` (Schreibweise
  unverändert, Test gegen die 1.2-Logik). `showStart` baut das Demo-Modell über
  `installDemoModel` (Smart Start, Hub-Demo und Minis teilen es).
- `capabilities.json`: nur eine neue Aufzählung `hub` in `emptyState.mode`.
- Sprachdateien: 42 neue Schlüssel in allen vier Sprachen (Hub, Tour, Galerie,
  ↺-Knopf, Enum), paritätisch.
- Tests: `test/hub-test.js` (rein, 7), `test/hub-interact.js` (80 Prüfungen:
  Hub, Tour, Galerie mit Persist und Re-Apply, Navigation, Overlay, ↺, Sprachen,
  Dark, Paletten-Sicherheit). Neue Bühnen p21–p27 in `test/test.html`. Die
  Smart-Start- und Leer-Zustand-Tests der Version 1.2 prüfen die Demo jetzt über
  den expliziten Modus `demo`.

### Dokumentation

- AGENT-GUIDE und TEMPLATE-GUIDE: Kostenzeilen-Trio berichtigt
  (`SignConvention -1 · DisplayInvert true · VarianceInvert false`; `-1` plus
  Drehen färbt eine Überschreitung fälschlich günstig) und die Headline-Angabe
  berichtigt (nur 12G und 12H schalten sie ein, nicht 12A).

## 1.2.0.0 (2026-10-17) — Leichter bedienen: freie Szenarien, Template in der Toolbar, Feld-Intro, Spalten-Kategorie

1.2 sammelt die kleinen Sachen, die beim Testen in Power BI aufgefallen sind.
Alles Neue steht per Default aus oder verhält sich wie bisher: die 45
Harness-Bühnen von 1.1 (p1–p14, m1–m31) rendern byte-identisch (PNG und DOM).
Sichtbar anders sind nur zwei Listen, die kein Bild verändern: die Reihenfolge
im Formatbereich und die der Feldrollen. Der Werttreiberbaum ist unverändert.

### Szenarien frei kombinieren (Wertspalten-Schalter)

- **Neues Preset „Eigene Auswahl"** (`columns.preset = custom`) mit den
  Schaltern `colAc`, `colPy`, `colPl`, `colFc` und `colDelta`: jede Kombination
  der Wertspalten, zum Beispiel AC + PL + FC, dazu Δ-Balken und Δ%-Pin gegen
  die Δ-Referenz. Die Δ-Referenz bleibt eine eigene Wahl. Der MTD-Block folgt
  denselben Schaltern, der FY-Block auch (AC/FC → AC&FC, PL → PL FY).
- **Toolbar-Gruppe „Wertspalten"** (`toolbar.showValues`, Standard aus):
  AC · PY · PL · FC · ΔRef als unabhängige Knöpfe. Ein Klick macht aus dem
  aktuellen Spaltensatz die eigene Auswahl und kippt genau einen Schalter. Die
  Presets bleiben Schnellwahl und setzen die Knöpfe wieder. Aus „AC·PY·ΔPY" und
  „AC·PL·ΔPL" heraus bleibt die Referenz erhalten. Ungebundene Szenarien
  bekommen keinen Knopf. Ein Knopf, der nichts ändern würde (die letzte
  Spalte, Δ ohne Referenzfeld), ist gesperrt wie seit 1.0.1.
- **Im Mega-Table** zeigt dieselbe Gruppe das analysierte Szenario, PY und
  PL als Leser-Schalter über den Pane-Schaltern. Die letzte Spalte ist
  gesperrt, damit der Mega-Table nie per Klick in die klassische Tabelle
  zurückfällt. Ändert der Autor die Wertspalten im Pane, endet die Leser-Wahl.

### Templates finden

- Die **Mega-Table-Gruppe mit dem Template-Dropdown ist jetzt die erste
  Gruppe** der Karte „Spalten & Mega-Table" (vorher unter den klassischen
  Schaltern).
- **Template-Auswahl in der Toolbar** (`toolbar.showTemplate`, Standard an):
  ein kompaktes Dropdown am Anfang der Toolbar, **nur im
  Bearbeitungsmodus** und in der Tabellen-Ansicht. Leser und Export sehen es
  nie. Eine Auswahl schreibt `template`, `templateApplied` und alle Schalter in
  **einem** Speichervorgang. Der Echo-Guard des Templates hält die Wahl, bis
  Power BI sie bestätigt.

### Leerzustand

- **Neuer Modus** `emptyState.mode`: **Demo** (wie bisher, Standard) ·
  **Feld-Intro** · **Eigene Nachricht** (Titel/Text der Karte). Das Feld-Intro
  erklärt kompakt, welches Feld wohin gehört, minimal (Ebenen, AC) und im
  Ausbau (PY, PL, FC, Periode, Zeilentyp + Formel, Vorzeichen,
  Spalten-Kategorie). Gebundene Rollen tragen ein ✓, fehlende Pflichtrollen
  stehen oben. Vier Sprachen, im Stil des Smart Start.
- **Umschalt-Knöpfe im Leerzustand** (nur Bearbeitungsmodus): „Felder
  erklären" im Demo-Banner, „Demo ansehen" im Feld-Intro, beide bei der
  eigenen Nachricht. Sie speichern den Modus, ohne dass man in den Pane muss
  (mit Echo-Guard). Leser und Export sehen wie bisher den Standardtext oder
  die eigene Nachricht.

### Datenrollen in gewohnter Reihenfolge

Die Feldliste folgt jetzt der Logik des Visuals: Ebenen → Konto-ID →
Kontoname → Parent → **AC → PY → PL → FC** → Periode → Spalten-Kategorie →
Zeilentyp, Formel, Vorzeichen-Trio, Sortierung, Kommentar, Filter-Info,
FY-Rollen. Nur die Reihenfolge hat sich geändert, die Rollennamen nicht.
Gespeicherte Berichte und PBIR-Projektionen bleiben gültig.

### Balken-Ansicht wie ChartKitchen

- `columns.barOverlap`: Szenario-Balken **überlappt**. AC liegt vorn in voller
  Stärke, die Referenz gleich hoch dahinter und versetzt (PY grau, PL
  umrandet, FC schraffiert). Bisher lag ein schmaler AC-Balken in einem
  vollen Referenzband.
- `columns.barTriangles`: **Dreieck-Marker** für die weiteren gebundenen
  Szenarien am jeweiligen Wert über dem Balken: PY grau gefüllt, PL hohl
  umrandet, FC schraffiert. Die Notation hängt an der Form, nicht nur an der
  Farbe. Die Marker gehen in den Wertmaßstab ein und werden nie abgeschnitten.
- Beide Schalter stehen per Default aus, die Balken-Ansicht bleibt dann
  pixelgleich. Dark Mode funktioniert. Hochkontrast: die klassischen Ansichten
  behalten wie in 1.1 ihre Palette, der Muster-Pfad gilt im Mega-Table.

### Spalten-Kategorie (klassische Tabelle)

- **Neue Rolle `colCategory`** („Spalten-Kategorie", max. 1): Der
  Spaltensatz des YTD-Blocks (sonst des ersten Blocks) wiederholt sich je
  Kategoriewert, etwa je Segment oder Quartal, unter einer Gruppen-Kopfzeile.
  Danach folgt der bisherige Block als „Gesamt". Jede Kategorie rechnet
  vollständig, auch Formeln und Margen. Die Monate werden auf den Kalender des
  Gesamtmodells gelegt, YTD-Fenster und Monatsblock sprechen also über
  dieselbe Periode. Ein **einheitlicher Δ-Maßstab** gilt über alle Blöcke,
  bei vielen Werten scrollt die Tabelle horizontal. Periodenartige Werte
  werden kalendarisch sortiert, alles andere bleibt in Datenreihenfolge.
  Höchstens 24 Kategorien, der Rest wird in den Fußnoten genannt.
- Bewusst v1: „% vom Umsatz" und Σ-treue Rundung bleiben im Gesamt-Block. Der
  Zeilen-Tooltip zeigt die Gesamtwerte. **Mega-Table, Balken und Waterfall
  ignorieren die Rolle**, im Bearbeitungsmodus steht dann ein Hinweis unter
  der Tabelle.

### Neue Properties (Überblick)

`columns`: `preset` += `custom`, `colAc`, `colPy`, `colPl`, `colFc`,
`colDelta`, `barOverlap`, `barTriangles`. `toolbar`: `showValues`,
`showTemplate`. `emptyState`: `mode` (`demo` · `fields` · `message`). Rolle
`colCategory`. `state.uiState` += `vals`, `megaVals`. Referenz:
[`AGENT-GUIDE.md`](AGENT-GUIDE.md).

### Tests

- `test:toolbar` (318 Checks): neue Abschnitte H (Wertspalten-Sweep: 56
  Schalter in 14 Zuständen, freie Kombination, Pane-Vorgaben, Echo-Guard),
  I (Template-Auswahl: nur Bearbeitungsmodus, ein Merge, Echo-Guard) und J
  (Mega-Wertspalten). Der Treffer-Test G deckt die neuen Knöpfe in vier
  Sprachen ab.
- Neu: `npm run test:ease` (`test/ease-interact.js`, 47 Checks):
  Pane-Reihenfolge und Gates, Rollen-Reihenfolge und Mapping (vertauschte
  Spaltenfolge ergibt dasselbe Statement), Leerzustand-Modi in vier Sprachen
  mit Umschaltern und Echo-Guard, Balken-Notation, Spalten-Kategorie (Summen,
  Maßstab, Mega-Hinweis, Kappung).
- `test.html`: Bühnen p15–p20. `test:i18n`: **563 Keys** je Sprache, vier
  Sprachen paritätisch.

## 1.1.0.0 (2026-10-17) — IBCS-12er-Serie komplett, Finance-Handwerk aus ChartKitchen, lange Statements flüssig

1.1 bündelt drei Pakete. **A** bringt den Mega-Table näher an die
IBCS-Referenzblätter, **B** holt das Finance-Handwerk von ChartKitchen ins
P&L-Visual, **C** schließt die 12er-Serie (12G, 12H, Headline) ab und macht
lange Statements schnell. Alles Neue steht per Default aus oder verhält sich
wie bisher: die 40 Harness-Bühnen von 1.0.1 (p1–p14, m1–m26) rendern
byte-identisch (PNG und DOM). Der Werttreiberbaum ist unverändert.

### Paket C — 12G, 12H, Headline, Skalen-Sync, Blau/Orange, Virtualisierung

- **12G · YTD und Restjahr in einem Balken.** Im FY-Ausblick (Block-Art FY mit
  dem Feld „FC Gesamtjahr") stapelt die AC&FC-Wert-Kaskade das Ist bis heute
  (voll, Zahl innen in Papierfarbe) und den Rest des Jahres (schraffiert,
  Jahreszahl außen): „637 ▓ 1 698" wie im Referenzblatt. Die Spalte trägt zwei
  Köpfe, „YTD" und „AC&FC". PY ist im FY-Block jetzt das ganze Vorjahr (wie in
  der klassischen Tabelle), damit beziehen sich ΔPY und ΔPY% aufs Jahr. Weil
  AC&FC überwiegend Forecast ist, sind die Δ-Elemente des FY-Blocks schraffiert;
  die Legende nennt dann FC.
- **12H · Planrechnung.** Das analysierte Szenario kann jetzt PL sein
  (`columns.minuend = pl`): PL-Kaskade umrandet, Kostenzeilen auf blassem Grund,
  Δ-Balken in blasser Tönung von Teal/Rot mit dünner Kontur, im Dark Mode die
  dunklen Pendants. Ein ΔPL gegen sich selbst gibt es nicht. Umgesetzt als
  dritte Füllregel der Notations-Engine (AC voll · FC schraffiert · PL getönt),
  nicht als Sonderfall im Zeichner.
- **Headline-Slot** (`titleBlock.headline`): die Botschaft groß neben dem Titel,
  mit Linie darunter, wie in der 12er-Serie. Ohne eigene Botschaft schreibt der
  Generator aus Paket B die Zeile; im FY-Layout spricht er über das Jahr.
- **Templates 12G und 12H** im Template-Menü. Beide schalten den Headline-Slot
  im selben Speichervorgang an; 12G setzt den FY-Block.
- **Skalen-Sync** (`numbers.fixedMax`, `numbers.fixedVarMax`, Text mit k/m/b):
  gleiche Beträge, gleiche Längen über mehrere Visuals. Wie in ChartKitchen ein
  Mindest-Maximum — größere Daten weiten die Skala weiter. Wirkt auf
  Wert-Kaskaden und Δ-Balken/-Wasserfälle des Mega-Tables, auf den
  einheitlichen Δ-Maßstab der klassischen Tabelle und auf die Wertbalken der
  Balken- und Waterfall-Ansicht. Im Bearbeitungsmodus steht „Skala fixiert"
  unter der Tabelle.
- **Blau/Orange** (`style.variancePreset`): das ColorBrewer-Paar #2C7BB6 /
  #E66101 (dunkel #5BA3DC / #F0821E) wie in ChartKitchen — auch ohne Farbsehen
  und im Schwarzweiß-Druck unterscheidbar. „Auto" (Default) folgt dem bisherigen
  Schalter Teal/IBCS, gespeicherte Berichte behalten ihre Farben. Legende und
  Fußzeile benennen die Abweichung passend.
- **Lange Statements:** Ab 150 Zeilen zeichnet der Mega-Table nur, was im Bild
  ist (plus Puffer) und malt beim Scrollen nach. 2 000 Konten: erstes Bild in
  unter 200 ms, Nachzeichnen beim Scrollen rund 50 ms. Selektion, Falten,
  Tastatur und Tooltips funktionieren auf nachgezeichneten Zeilen; der Export
  zeichnet weiterhin alles.

### Paket B — Finance-Handwerk (Namen wie in ChartKitchen)

- **Tooltips** in Tabelle, Balken, Waterfall und Mega-Table: Szenarien, Δ je
  Referenz, Wesentlichkeit, Kommentar; im Dark Mode ein eigener dunkler Kasten.
- **Σ-treue Rundung** (`numbers.sumSafeRounding`): gedruckte Kinder ergeben die
  gedruckte Summe (Restwertverfahren entlang der Hierarchie).
- **Klammern statt Minus** (`numbers.financeFormat`), **Mrd.** (`scaling = b`),
  **Hausbegriffe** (Karte „Szenario-Namen": Ist, VJ, Budget …).
- **Titelblock:** Auto-Botschaft, Fußzeile für Datenstand/Quelle, Filter-Fußzeile
  mit der neuen Textrolle „Filter-Info".
- **Hervorheben** von Zeilen, **Wesentlichkeit** (Δ unter der Schwelle grau),
  Toolbar-Gruppe **Szenario** für Leser (AC/FC, ΔPY · ΔPL · beide),
  eigener **Leer-Zustand**, **Tastatur** (Toolbar und Aufklappen per Tab/Enter).

### Paket A — Mega-Table näher an den Referenzblättern

- Margen-Δ% mit %-Zeichen (T03A „+23%"), `%p` nur an der Punktdifferenz.
- Kopf-Schriftgröße wirkt auf Mega-Köpfe; Legende zeigt nur die Szenarien der
  Spalten; Sortier-Indikator wandert an den Kategorie-Kopf, wenn seine Spalte
  aus ist; Mindest-Datenfläche hält auch beim gemeinsamen Maßstab;
  Schwellen-Fußzeile mit den Dezimalen der Schwelle.
- Hochkontrast-Pfad (Muster statt Farbe), Export ohne Toolbar und aufgeklappt
  (`columns.exportExpandAll`).
- Block-Arten Monat · YTD · FY-Ausblick (`columns.blockKind`,
  `columns.leftBlockKind`) und „% vom Umsatz" im Mega-Modus.

### Neue Properties (Überblick)

`columns`: `blockKind`, `leftBlockKind`, `pctOfRevenue`, `exportExpandAll`,
`highlight`, `materialityAbs`, `materialityPct`; `minuend` += `pl`; `template` +=
`12G`, `12H`. `numbers`: `financeFormat`, `sumSafeRounding`, `fixedMax`,
`fixedVarMax`; `scaling` += `b`. `style.variancePreset`. `titleBlock`:
`autoMessage`, `headline`, `footer`, `filterFooter`. `toolbar.showScenario`.
Karten `labels` und `emptyState`. Rolle `filterInfo`. Vollständige Referenz für
Agenten: [`AGENT-GUIDE.md`](AGENT-GUIDE.md) (neu).

### Verhaltensänderungen, die man sehen kann

- Die umrandete PL-Wert-Kaskade legt Kostenzeilen auf blassen Grund (#F2F2F2)
  statt Weiß — wie 12H.
- Im FY-Block heißt PY jetzt Vorjahr gesamt statt „leer".

### Tests

- Neu: `npm run test:megaperf` (`test/mega-perf.js`): 2 000 Konten im
  Mega-Table, Zeitbudgets, Fenster oben/unten, Selektion/Falten/Tooltip nach dem
  Scrollen, Identität „Fenster über alle Zeilen = ohne Fenster".
- `test:mega`: Bühnen m17–m31 (A: Export, Hochkontrast, Blöcke, % vom Umsatz …;
  C: 12G, 12H, 12H dunkel + Blau/Orange, Skalen-Sync, Virtualisierung),
  Template-Schritt 11 (12G/12H inkl. Headline und Echo-Guard), Layout-Unit-Tests.
- `test:finance` (F1–F11), `test:start` (Pane-Gates aller neuen Schalter),
  `test:i18n`: **511 Keys** je Sprache, vier Sprachen paritätisch.

## 1.0.1.0 (2026-10-17) — Die Toolbar-Knöpfe wirken wieder in jeder Ansicht

Nutzer-Befund nach dem Test der 1.0 in Power BI: „die AC etc buttons gehen
nicht so ganz". Die Knöpfe der Toolbar wurden für jede Ansicht systematisch
durchgeklickt (Tabelle klassisch, Tabelle mit Mega-Template, Balken,
Waterfall, Baum, Kachel). Gefunden wurden fünf Ursachen.

### Fixes

- **Ein Mega-Template übernahm auch Balken und Waterfall** (neu in 1.0). Die
  Entscheidung „Mega-Tabelle zeichnen" prüfte nur die Mega-Schalter, nicht die
  Ansicht. Mit gewähltem Template (T01–T04, 12A) zeigten „Balken" und
  „Waterfall" deshalb weiter die Mega-Tabelle. Die Toolbar dieser Ansichten
  bot aber die klassischen Gruppen an (Spalten-Preset „AC·PY·PL·FC",
  „AC vs Ref" …, Δ-Referenz, Perioden), und kein Klick darauf veränderte
  etwas. Jetzt gilt das Template nur in der Tabellen-Ansicht. Balken und
  Waterfall zeigen ihre eigenen Spalten, Titelzeile und Δ-Skalenhinweis
  passen dazu.
- **Spalten-Preset und „% vom Umsatz" in Balken/Waterfall ohne Wirkung**
  (Bestand). Diese Ansichten bauen ihre Spalten nur aus Δ-Referenz und
  Perioden. Die beiden Knöpfe erscheinen jetzt nur noch in der
  Tabellen-Ansicht.
- **Knöpfe, die im aktuellen Zustand nichts ändern, sahen aktiv aus**
  (Bestand). Ein Beispiel ist die Δ-Referenz PY/PL im Preset „AC·PY·PL·FC",
  das seine Referenzen fest zeigt. Weitere Fälle: der FY-Block außerhalb der
  Presets, die ihn tragen, „% vom Umsatz" bei ausgeblendetem YTD-Block und
  das Abschalten des letzten sichtbaren Perioden-Blocks. Solche Knöpfe sind
  jetzt **gesperrt**: gedimmt, ohne Hover, mit Tooltip, der sagt, wo sie
  wirken. Ein Klick darauf speichert nichts. Ob ein Knopf wirkt, prüft die
  Toolbar gegen die tatsächlich erzeugten Spalten. Die Perioden-Knöpfe
  zeigen, was auf dem Bildschirm steht: ein erzwungener YTD-Block liest sich
  als „an".
- **YTD-Schalter der klassischen Tabelle ohne Wirkung** (Bestand). Der
  YTD-Block wurde immer gezeichnet. Jetzt blendet YTD ihn aus, sobald ein
  anderer Block (MTD, FY) sichtbar bleibt. Der einheitliche Δ-Maßstab wird
  aus den tatsächlich gezeigten Δ-Spalten berechnet, nicht aus einer
  zweiten, parallel gepflegten Liste.
- **Formatbereich-Vorgaben wirkten nach dem ersten Rendern nicht mehr**
  (Bestand). Spalten-Preset, Δ-Referenz, Skalierung, Dichte, % vom Umsatz,
  Nullzeilen, Einpassen, Standard-Ebene, Baumkarten und Status wurden nur
  einmal je Sitzung aus dem Formatbereich übernommen, nach dem ersten
  Toolbar-Klick nie wieder. Eine im Formatbereich **geänderte** Vorgabe gewinnt
  jetzt (nur diese eine; die übrigen Leser-Entscheidungen bleiben) und wird in
  den gespeicherten Toolbar-Zustand geschrieben.
- **Echo-Guard für den Toolbar-Zustand.** Kam zwischen einem Klick und
  dessen Echo ein Update mit dem alten Zustand (Größenänderung, zwei schnelle
  Klicks), sprang die Ansicht bis zum Echo zurück. Jetzt hält der Klick, bis
  das eigene Echo kommt oder nach 5 Updates (Schreibvorgang verloren).
  Gehalten werden nur Zustände, die das Visual selbst überschrieben hat. Ein
  Lesezeichen mit einem fremden Zustand wirkt sofort.

### Mega-Table

- **Zahl auf der Achse (integrierter Δ-Wasserfall T04B–E):** Ein schwebendes
  Segment direkt neben der Nulllinie setzte seine Beschriftung auf das
  Achsenband, z. B. T04B „+5.79" oder T04D „+8.52". Die PL-Doppellinie
  schnitt dann durch die Ziffern (die Referenzblätter tun dasselbe). Genau
  diese Zahlen bekommen jetzt den Papier-Halo der Ausreißer-Zahlen. Die Achse
  setzt hinter der Zahl aus, alle anderen Beschriftungen bleiben unverändert.

### Tests

- Neu: `npm run test:toolbar` (`test/toolbar-interact.js`, 177 Checks) gegen
  einen Power-BI-artigen Host mit steuerbarer Echo-Warteschlange:
  - Template plus Balken/Waterfall.
  - Gruppen je Ansicht.
  - Sweep über 20 Toolbar-Zustände: jeder ungesperrte Knopf ändert die
    Spalten, jeder gesperrte ändert und speichert nichts.
  - YTD-Schalter und Δ-Maßstab.
  - Formatbereich-Vorgaben.
  - Echo-Guard und Lesezeichen.
  - Trefferflächen aller Knöpfe in vier Sprachen, drei Breiten, gescrollt und
    ungescrollt.

  Gegen das 1.0.0-Bundle schlagen 86 dieser Checks fehl.
- `test:mega`: Halo-Prüfung für T04B–E (m11–m14); Minuend AC ↔ FC über den
  Formatbereich (T04D, Schritt 10 in `mega-interact.js`).
- Pixel-Regression gegen 1.0.0 (alle 30 Harness-Bühnen):
  - **Die Tabellen- und Diagrammkörper sind identisch.** Unterschiede gibt es
    nur in der Toolbar: gesperrte Knöpfe sowie die Preset-Gruppe, die in
    Balken/Waterfall entfällt. Dadurch rückt p7 (Balken) um eine
    Toolbar-Zeile nach oben.
  - Dazu kommen gewollt die Halo-Stellen in m11–m14, m16 und p14.

## 1.0.0.0 (2026-10-17) — Mega-Table, vier Sprachen, Smart Start, Dark Mode: das P&L-Visual verlässt die Beta

Mit 1.0 fühlt sich das P&L Statement an wie sein Schwester-Visual ChartKitchen:
dieselbe Handschrift im Formatmenü, dieselben vier Sprachen, derselbe
Dunkelmodus und ein Visual, das schon beim Hineinziehen zeigt, was es kann.
Inhaltlich ist der große Schritt der **Mega-Table** — die Tabellen-Ansicht
spricht jetzt die IBCS-Templates T01–T04 und 12A (Abschnitt unten).

### Vier Sprachen: Deutsch, Englisch, Spanisch, Japanisch

- **Alle Nutzertexte** kommen aus `stringResources/<locale>/resources.resjson`
  (de-DE · en-US · es-ES · ja-JP, je **414 Keys**): Feldrollen samt
  Beschreibungen, jede Karte, Gruppe, jeder Schalter mit Beschreibung,
  Dropdown-Einträge (auch die Template-Namen) und Platzhalter, die Toolbar mit
  Tooltips, Legende, Blockköpfe, Skalen-Hinweis, Baum- und Kachel-Texte,
  Fußnoten und Fußzeile, Lade- und Leerzustände, die Smart-Start-Demo — und die
  **Formelfehler und Datenqualitäts-Signale** des Rechenkerns (der Kern bleibt
  englisch und host-frei, übersetzt wird an der Anzeige).
- **Format wie ChartKitchen:** Ordner je Locale statt der alten
  `stringResources/de-DE.json` (die bisher nur Rollennamen trug und das
  Formatmenü gar nicht erreichte — der FormattingSettingsService lief ohne
  Localization-Manager). `pbiviz.json` listet keine Einzeldateien mehr;
  `pbiviz package` sammelt die Ordner selbst ein, Power BI fällt für andere
  Locales auf en-US zurück.
- **Fachbegriffe wie im ChartKitchen-resjson:** „Vorjahr (PY)" / „Previous
  Year (PY)" / „Año anterior (PY)" / „前年 (PY)", 実績 · 計画 · 予測, 差異,
  ウォーターフォール, ブリッジ; ein Test hält die Szenario- und
  Erscheinungsbild-Begriffe deckungsgleich mit ChartKitchen.
- **Zahlen und Monate folgen der Locale** (Intl): Dezimalkomma in de/es,
  Monatsnamen „Juni" / „junio" / „6月", IBCS-Kürzel (AC, PY, PL, FC, ΔPY%)
  bleiben in allen Sprachen.
- **Paritäts-Test** `npm run test:i18n`: identische Key-Mengen, keine leeren
  Werte, gleiche Platzhalter, jeder Key aus Code, Formatmenü und
  capabilities.json existiert, kein ungenutzter UI-Key, kein Deutsch in
  en/es/ja, Japanisch und Spanisch überall dort übersetzt, wo Englisch Wörter
  hat. `npm run test:start` rendert die Mega-Tabelle je Locale
  (`test/i18n-<locale>.png`) und legt den Formatmenü-Dump daneben
  (`test/i18n-pane-<locale>.json`).

### Smart Start: die Demo-GuV beim Hineinziehen

- Ohne gebundene Felder zeigt das Visual im **Bearbeitungsmodus** eine
  vollständige Beispiel-GuV (Pharma-Demo, mEUR, sechs Monate, FY-Ausblick) —
  in der Sprache des Berichts, **Zeilennamen und Formeln übersetzt** (die
  Formeln referenzieren die übersetzten Namen, EBITDA rechnet in allen vier
  Sprachen auf 571,2). Alle Ansichten, Toolbar und Formatmenü funktionieren
  darauf; ein im Formatmenü gewähltes Mega-Template wirkt sofort auf die Demo.
- Ein dezenter **„Demo"-Hinweis** über dem Titel nennt die zu befüllenden
  Rollen; ist schon etwas gebunden, sagt eine Zeile, was noch fehlt („Noch
  offen: AC (Ist)").
- **Exportsicher:** Lesemodus, PDF-/PowerPoint-Export und Abo-Mails
  (`allowInteractions = false`) zeigen nie Demo-Zahlen, sondern den bisherigen
  Text-Hinweis; zu kleine Visuals ebenso. Die Demo schreibt **nichts** in den
  Bericht (kein `persistProperties`, keine Selektion, kein Kontextmenü).
- Kommen echte Daten, verschwindet die Demo restlos — der gespeicherte
  Toolbar-Zustand des Berichts greift wie gewohnt.

### Formatmenü: nach Wichtigkeit geordnet, mit Sichtbarkeits-Gates

- **Reihenfolge:** Spalten & Mega-Table → Darstellung & Toolbar → Zahlen →
  Stil → Titelblock → Hierarchie. Die Spalten-Karte gliedert sich in
  *Tabelle* · *Mega-Table (IBCS-Templates)* · *Werttreiberbaum*, die Stil-Karte
  in *Farben & Erscheinungsbild* · *Schrift & Zeilen* · *Verhalten*. **Alle
  Property-Namen bleiben** — bestehende Berichte und PBIR-Definitionen laufen
  unverändert.
- **Gates** (verstecken nur, ändern nie, was gerendert wird): Mega-Table-Schalter
  nur in der Tabellen-Ansicht, Baum-Start nur in der Baum-Ansicht; ΔPY-/ΔPL-
  Schalter nur mit gebundenem PY/PL, das analysierte Szenario nur mit FC-Feld,
  zweiter Perioden-Block nur mit Periode; Schwellen-Schalter nur mit einer
  Δ-Zahlenspalte, Schwellen-Felder nur bei „an", YTD-Schwellen nur mit dem
  zweiten Block; Wert-Kaskade nur mit einer Wertspalte, Beschriftungen und
  Ausreißer-Pfeile nur mit Diagrammspalten; Zwischensummen-Blöcke und Sortierung
  nur bei Strukturdaten, Margen-Zeilen nur bei GuV-Daten; Toolbar-Gruppen und
  Titelzeilen nur mit ihrem Hauptschalter. Ohne Daten (und in der Demo) bleibt
  alles offen.
- **Beschreibungen im ChartKitchen-Ton:** jeder Schalter erklärt sich in einem
  Satz und nennt seinen Standard („… Standard: an").

### Dark Mode: Auto · Hell · Dunkel

- Neue Einstellung **Stil → Erscheinungsbild** (`style.appearance`, die einzige
  neue Property von 1.0). **Auto** (Standard) erkennt dunkle Berichtsthemen an
  der Hintergrund-Luminanz < 0,35 — dieselbe Regel wie ChartKitchens
  `resolveDarkMode`; Hoher Kontrast bleibt auf dem hellen Pfad.
- Eine Palette für alles: Tabelle, Mega-Table, Zeilen-Waterfall, Struktur-Bars,
  Werttreiberbaum, Kachel-Ansicht, Hover-Panel, Toolbar und Demo. Tinte
  #D9D9D9, PY #8A8A8A, Text #E0E0E0, Teal/Rot im **ChartKitchen-Dark-Paar
  #3FB3C2 / #E4635F**; das Papier ist der dunkle Theme-Hintergrund selbst.
- Farbwähler auf ihrem hellen Standard (Seite/Karten weiß, Akzent #404040)
  wechseln mit; eigene Farben bleiben, wie sie sind.
- **Im hellen Bericht ändert sich nichts:** „Auto" rendert byte-identisch zu
  „Hell" (Test für Tabelle, Mega-Table, Baum, Kachel, Wasserfall).

### Logo

`assets/icon.png` ist jetzt das Kochmützen-Statement-Logo (vorher
`icon-new.png`); `icon-source.svg` bleibt die Quelle.

### Mega-Table (Phase 1–4): IBCS-Tabellen T01–T04E und 12A in der Tabellen-Ansicht

Die Tabellen-Ansicht kann jetzt die IBCS-Templates T01A/B, T02A–F, T03A/B und
T04A–E sowie 12A darstellen — als Zuschaltung, die klassische Tabelle bleibt
der Default und rendert unverändert. Details: `SPEC-MEGATABLE.md`, Abschnitt
„Umsetzungsstand im Visual".

- **Spalten frei kombinierbar** (Formatbereich → Spalten → Mega-Table): PY | PL |
  AC oder FC | ΔPY | ΔPY% | ΔPL | ΔPL%, jede Δ-Spalte als Zahl, Balken oder
  Pins einzeln schaltbar. Szenario-Unterstreichungen im Kopf und unter der
  Schlusszeile (AC voll, PY grau, PL doppelt, FC schraffiert).
- **Margen-Zeilen** (Zeilentyp KPI) mit Δ in %p und relativer Änderung, kursiv.
- **„Δ in red if"**: Schwellen je Block (absolut + %) mit Fußzeile; Kosten
  über die vorhandene Vorzeichen-/VarianceInvert-Logik.
- **Zweiter Perioden-Block** Monat | _YTD aus der Perioden-Rolle, eigener
  Maßstab je Block; Sortierung Kategorie / AC↓ / Δ↓ je Struktur-Block mit
  „(↓)" im sortierenden Kopf, „Other …" bleibt unten.
- **Strukturmodus** (Regionen o. Ä.): Zwischensummen-Blöcke mit Leerzeile (T01B)
  oder nur Blätter + Gesamtsumme (T01A).
- **Zell-Charts**: Δ-Balken und Δ%-Pins mit EINER Nulllinie und EINEM Maßstab
  je Block, Achse nach Referenz (PY grau 3 px, PL Doppellinie), Füllung nach
  Minuend (AC voll, FC schraffiert), Zahlen außen mit „+", Ausreißer-Pfeile
  (Q3 + 4 × IQR). Teal/Rot bzw. IBCS-Grün über den vorhandenen Farbmodus.
- **Template-Dropdown** setzt alle Schalter auf die Preset-Defaults
  (persistProperties mit Echo-Guard), danach ist jeder Schalter frei.
- Neue Tests: `npm run test:mega`.

#### Phase 3 — integrierter Δ-Wasserfall (T04B–E) und Wert-Kaskaden (12A)

- **Δ als integrierter Wasserfall** (neue Schalter „ΔPY/ΔPL als integrierter
  Wasserfall"): jeder Δ-Balken beginnt am Ende des vorigen, „="-Zeilen setzen
  an der Nulllinie neu an, Summen spannen über ihre Kinder, dünne
  Verbindungslinien. Kombinierbar mit Δ-Balken, Δ-Zahl und Δ%-Pins; Notation
  nach Minuend (AC voll, FC schraffiert) × Referenz (PY graue Achse, PL
  Doppellinie).
- **Wertspalten als Wert-Kaskaden** (Schalter „Wertspalten als Wert-Kaskaden
  (12A)"): je Szenario eine Kaskaden-Spalte mit gemeinsamem Maßstab,
  Kostenzeilen hell abgesetzt.
- **Template-Dropdown** um T04B, T04C, T04D, T04E und 12A erweitert.
- Die Kaskaden-Geometrie ist jetzt EINE Funktion (`cascade()` in
  `waterfall.ts`) für Zeilen-Waterfall-Ansicht, Säulen-Brücke und Mega-Table —
  die bestehende Waterfall-Ansicht rendert pixelgleich.
- Tests: Render-Fälle m11–m16, Kaskaden-Paritätstest, `npm run test:waterfall`
  läuft jetzt in `npm test` mit.

### Fixes

- **Demo-Banner und fixierter Kopf:** ein oberer Außenabstand des ersten
  Kopf-Elements kollabiert durch den Kopf hindurch — der Kopf misst dann 10 px
  zu kurz und die schwebende Spaltenkopfzeile rutscht darunter. Der Banner
  trägt seinen Abstand deshalb als Innenabstand eines Wrappers.
- **Δ%-Pins (Bestand, Tabellen-/Balken-/Waterfall-Ansicht):** Die Beschriftungsspur
der Δ%-Pins wurde für den auf ±40 % gekappten Wert bemessen („+40.0%▸"),
gedruckt wird aber der ungekappte Wert mit Überlauf-Marke („+220.0%▸") — bei
|Δ%| ≥ 100 % konnte die Zahl am SVG-Rand abgeschnitten werden (Testfall p2,
`npm run test:render`). Die Spur misst jetzt den tatsächlich gedruckten Text;
Pin-Spalten mit dreistelligen Δ% werden dadurch um eine Zeichenbreite breiter,
alle anderen bleiben pixelgleich.

### Kompatibilität

- Alle Property-Namen, Datenrollen und der gespeicherte Toolbar-Zustand
  (`state.uiState`) sind unverändert; `capabilities.json` bekommt nur
  Beschreibungs-Keys der Rollen und die Property `style.appearance`.
- Die deutsche Oberfläche ist jetzt durchgehend deutsch: Toolbar-Knöpfe
  („Tabelle", „Balken", „Einpassen"), Legende („AC Ist", „PY Vorjahr") und die
  %-Spalte („% Ums.") waren in 0.17 englisch.

### Tests

- Neu: `npm run test:i18n` (12 Prüfungen zu den Sprachdateien, inkl.
  Generator-Abgleich der Demo) und `npm run test:start` (90 Checks: Smart Start,
  Dark Mode, Formatmenü-Reihenfolge und -Gates, Sprachen im Bild). Render-Fälle
  p12 (Demo, de-DE), p13/p14 (Dunkel: Tabelle, T04B).
- Pixel-Regression gegen 0.17 (Stage-Screenshots p1–p11, m1–m16 über den
  Harness des Vorgänger-Commits): **alle identisch** bis auf p4 (de-DE) — dort
  ändern sich gewollt nur die bisher englischen Toolbar- und Legendentexte; die
  Tabelle selbst ist pixelgleich.
- Alle bisherigen Suiten unverändert grün (Engine 30, Mega-Layout 19 + 140 +
  31, Baum/Selektion 262, Wasserfall, Performance im Budget).

### Bewusst auf 1.1 verschoben

- **12G / 12H** (YTD + Restjahr-Stapel, Plan-Tönung) und der **Headline-Slot**
  der Mega-Table (Phase 5).
- **Virtualisierung** sehr langer Mega-Tabellen (heute ein SVG für alle
  sichtbaren Zeilen; die klassische Tabelle rendert bereits gefenstert).
- Eigener Hover-Tooltip im Dunkelmodus (ChartKitchen-Muster) — das Visual nutzt
  weiter Browser-Titel und das eigene Hover-Panel des Baums (dieses ist dunkel).
- Spaltenköpfe der klassischen Tabelle stehen bei schmalen Viewports mit
  Querscrollen leicht versetzt zur schwebenden Kopfzeile (Bestand aus 0.17,
  in 1.0 unverändert).

## 0.17.0.0 (2026-08-26) — Selektion, Cross-Filtering und natives Kontextmenü: das Statement wird zum Einstieg in den Drillthrough

Bisher war das Visual eine reine Lesefläche: es zeigte die GuV, filterte aber
nichts und beantwortete keinen Rechtsklick. Wer aus einer auffälligen Zeile in
die Belegdetails wollte, musste die Kontonummer ablesen und auf einer anderen
Seite von Hand filtern. 0.17 schließt diese Lücke — mit den Bordmitteln, die
Power BI dafür vorsieht, ohne eigene Filterlogik.

### Was jetzt geht

- **Linksklick auf eine Wertspalte** einer Tabellen-, Balken- oder
  Waterfall-Zeile setzt die **Power-BI-Selektion** dieser Zeile. Damit filtert
  das Visual die übrige Berichtsseite (Cross-Filtering) — und die **nativen
  Drillthrough-Schaltflächen** der Seite werden mit genau diesem Kontext scharf.
  Ein zweiter Klick auf dieselbe Zeile hebt die Selektion wieder auf, ein Klick
  auf freie Fläche ebenfalls.
- **Rechtsklick** auf eine Zeile, eine Baum-Karte, eine Mikro-Karte oder die
  große Kachel öffnet das **native Kontextmenü** des Hosts an der Zeigerposition.
  Power BI hängt dort selbst die Drillthrough-Ziele der Seite an — das Visual
  baut kein eigenes Menü und pflegt keine eigene Zielliste.
- **„↗ Drill" in der Kachel-Ansicht**: neben „← Zurück zum Baum" steht ein
  zweiter Knopf in derselben Formensprache, akzentfarben umrandet statt gefüllt.
  Ein Klick setzt die Selektion des gezoomten Knotens **und** öffnet direkt
  unter dem Knopf das Kontextmenü — ein Griff, die Ziele stehen sichtbar da.
  Der Knopf erscheint nur, wenn Interaktionen erlaubt sind und der Knoten
  wirklich eine Selektion hat.
- **Die Belegung der Maus bleibt kollisionsfrei.** Der Linksklick einer
  Baum-Karte gehört weiter der Kachel-Ansicht, das Chevron klappt weiter auf und
  zu, der 12M-Chip schaltet weiter die Sparkline, der Name klappt weiter die
  Hierarchie — selektiert wird über die **Wert- und Diagrammspalten** der
  Tabellenansichten und über den **Kopf der Kachel**. Der Rechtsklick liegt
  überall. Die Hinweiszeile über dem Baum sagt das jetzt auch.

### Wie die Selektion gebaut wird

- Eine Power-BI-Selektions-ID gehört zu **einer Quellzeile des DataViews**. Bei
  Monats-Granularität steht ein Konto aber für zwölf Quellzeilen. Das Visual
  merkt sich deshalb beim Einlesen **alle** Zeilenindizes je Konto
  (`InputRow.srcIdx`) und selektiert das ganze Bündel auf einmal.
- Für einen **Subtotal**, einen generierten Ebenen-Knoten oder die virtuelle
  Gesamt-Wurzel ist die Selektion die **Vereinigung aller Blätter darunter**;
  für eine **Formel-/KPI-Zeile** die Vereinigung der Blätter ihrer Operanden
  (über den Formelgraphen, Diamanten zählen einmal). Findet sich nichts, gibt es
  keine Selektion — dann bietet das Visual dort auch nichts an.
- Gebaut wird über die **Konto-Spalte**, sofern gebunden, sonst über die erste
  **Ebenen-Spalte** — immer über das Original-Spaltenobjekt aus dem aktuellen
  DataView, weil der Host Identitäten über die Referenz vergleicht.
- **Performance-Deckel bei 2.000 Quellzeilen** je Knoten (`SEL_MAX_ROWS`):
  ein Segment über 5.000 Konten × 12 Monate wären 60.000 Identitäten auf einen
  Klick. Wo der Deckel greift, sagt es der Tooltip der Zeile bzw. des Knopfes.
  Gebaut werden die IDs außerdem **erst beim Klick**, nie beim Rendern — die
  Tabelle fragt pro Zeile nur die (billige) Indexliste ab.

### Rückmeldung an den Leser

- Die selektierte **Zeile** bekommt einen blassen Akzent-Waschton plus einen
  2 px starken Akzent-Unterstrich; der Waschton unterscheidet sie eindeutig von
  den 1 px Summenstrichen, die über einer Subtotal-Zeile sitzen.
- Die selektierte **Baum-Karte** bekommt eine 2 px starke Akzent-Kante, die
  **Mikro-Karte** einen Akzent-Ring, der **Kachel-Kopf** einen Unterstrich.
- **Andere Zeilen werden nicht abgedunkelt.** Ein halbtransparentes Statement
  wäre unruhig und würde die IBCS-Datenfarben verfälschen — die Markierung sitzt
  ausschließlich auf dem gewählten Element.
- `registerOnSelectCallback`: holt ein Lesezeichen einen Zustand **ohne**
  Selektion zurück, verschwindet auch die optische Markierung. Ein Lesezeichen
  *mit* Selektion stellt den Filter über den Host wieder her; die Markierung im
  Visual wird dabei bewusst nicht nachgezeichnet (die Identität wäre nur über
  einen vollständigen ID-Vergleich je Zeile zu finden — das kostet mehr, als es
  optisch bringt).

### Schalter und Fähigkeiten

- **Neue Format-Einstellung „Selektion & Kontextmenü aktiv"** (Stil), Standard
  **an**. Aus = exakt der Stand vor 0.17: keine Selektion, kein Kontextmenü,
  kein „↗ Drill"-Knopf, keine Klick-Handler an den Zellen.
- **`supportsMultiVisualSelection: true`** in den Capabilities — das Visual
  spielt im Cross-Highlight-Ökosystem der Seite mit. **Keine neuen Datenrollen.**
- **Defensiv gegenüber dem Host**: fehlt `createSelectionManager` oder
  `createSelectionIdBuilder` (ältere Hosts, Test-Shims), oder meldet der Host
  `hostCapabilities.allowInteractions === false` (statischer Export,
  E-Mail-Abo), verhält sich das Visual wie vor 0.17 — ohne Fehler, ohne Knopf.

### Kurzanleitung: Zielseite für den Drillthrough

1. Neue Seite anlegen, z. B. `Konto-Detail`.
2. Unter **Visualisierungen → Seite auf Detailsuche filtern** genau die Spalte
   einziehen, die im Visual als **Konto-ID (Key)** gebunden ist (Pharma-Demo:
   `pharma-dim-konten[AccountID]`). Ohne gebundene Konto-ID ist es die erste
   **Ebenen-Spalte** (`L1`) — dann muss auch dort dieselbe Spalte stehen.
3. Detail-Visuals auf der Zielseite platzieren.
4. Auf der Quellseite **Einfügen → Schaltflächen → Leer**, dann
   **Aktion → Ein**, **Typ = Detailsuche**, **Ziel = Konto-Detail**.
5. Im Visual eine Zeile anklicken → der Knopf wird aktiv. Oder gleich
   rechtsklicken bzw. in der Kachel-Ansicht „↗ Drill" drücken.

Ausführlich mit Abnahme-Checkliste in `TESTPLAN.md`, Abschnitt
**6a · Drillthrough einrichten**.

### Tests

- Engine: 28 Blöcke unverändert grün.
- Render: **p1–p7 sind Pixel für Pixel identisch** zu 0.16 (per Stage-Screenshot
  gegen den Vorgänger-Commit verglichen); p8–p11 ändern sich gewollt um die
  Hinweiszeile und den „↗ Drill"-Knopf.
- Interaktion: **262 Checks** (240 aus 0.16 unverändert + 22 neue). Die neuen
  prüfen gegen einen protokollierenden Host-Mock: Linksklick selektiert alle
  Monatszeilen des Kontos über die Konto-Spalte, zweiter Klick löscht,
  Rechtsklick öffnet das Menü mit Selektions-ID an der Zeigerposition und
  unterdrückt das Browser-Menü, ein Subtotal liefert die Vereinigung der
  Blatt-Indizes, die Kachel zeigt „↗ Drill" und löst damit Selektion **und**
  Menü aus, `interactions = false` bindet nichts und feuert nichts,
  `allowInteractions = false` ebenso, und ein Host ganz **ohne**
  Selektionsmanager rendert fehlerfrei ohne Knopf.
- Performance: unverändert im Budget (60.000 Datenzeilen, First Render ~440 ms
  bei 1.500 ms Budget, Expand-Rerender ~100 ms bei 300 ms Budget).

## 0.16.0.0 (2026-08-26) — Monatsnamen als Periode: die Reihenfolge stimmt wieder, und das Schrift-Preset gilt für alles

Nutzer-Befund am echten Modell: als Periode war eine **Monatsnamen-Spalte**
gebunden („Month Name": Dez, Jan, Feb, …, deutsche Kurznamen, **kein Jahr**).
Der Kombi-Chart reihte die Monate Apr · Aug · Dez · Feb · Jan … auf und das
Grid titelte „YTD \_Sep" — sichtbar falsch. Ursache: die Engine sortierte die
Perioden **lexikografisch** (`[...new Set(months)].sort()`). Für „JJJJ-MM" ist
das zufällig identisch mit chronologisch, für Monatsnamen ist es Alphabet.

### Perioden-Sortierung

- **Ein Parser für alles, was als Periode ankommt** (`parsePeriod` in der
  Engine): „JJJJ-MM", „JJJJ-MM-TT", ISO-Zeitstempel, „JJJJ/MM"; deutsche und
  englische Monatsnamen, lang und kurz, mit und ohne Punkt, unabhängig von
  Groß-/Kleinschreibung und Umlaut („Dez", „Dez.", „Dezember", „Dec",
  „March", „Mär", „Mrz", „Sept."); Kombinationen mit Jahr („Mär 2026",
  „2026 Mar"); reine Zahlen 1–12 als Kalenderposition sowie Epoch-Zeitstempel
  in Millisekunden. Was er **nicht** lesen kann („P07", „KW 12", Fiskal-Labels),
  meldet er als nicht lesbar — statt zu raten.
- **Date-Spalten werden beim Einlesen normalisiert**: liefert der Host ein
  `Date`-Objekt statt Text, wird daraus im Visual ein stabiler „JJJJ-MM-TT"-
  Schlüssel. Alles andere — Monatsnamen, Fiskal-Labels, Zahlen — bleibt
  unverändert der Text, den der Autor geschrieben hat, und ist damit auch das
  angezeigte Label.
- **Die Ordnung entsteht an genau einer Stelle** (`sortMonths`). Sie liefert
  `PnlModel.months`, und **jeder** Verbraucher liest nur noch diese Liste:
  Serien-Indizes, MTD-Index, YTD-Fenster, Kombi-Chart samt Brücke und Δ%-Pins,
  Mini-Charts der Karten, Sparklines, Tooltips, MTD-Label und der
  „\_Aug"-Statusmarker. Kein Verbraucher sortiert mehr selbst.
- **Neue Format-Einstellung „Perioden-Sortierung"** (Spalten):
  - **Automatisch** (Standard) — Kalenderreihenfolge, sobald *jedes* Label
    lesbar ist (Jahr zählt vor Monat), sonst Datenreihenfolge;
  - **Datenreihenfolge (Fiskaljahr)** — die Reihenfolge des ersten Auftretens
    im DataView bleibt, für Fiskaljahre und Modelle mit eigener Sortierspalte;
  - **Kalenderjahr** — erzwungen Jan..Dez; nicht lesbare Labels behalten ihre
    Datenreihenfolge und stehen hinten.
  Die Einstellung geht in den Model-Fingerprint ein, ein Umschalten baut das
  Modell also wirklich neu auf.
- **Labels ohne Jahr erfinden keines mehr**: wo bisher `months[0].slice(0,4)`
  ein Jahr aus dem Schlüssel schnitt (Titelzeile, YTD-/FY-Blockköpfe,
  Perioden-Tag der Kacheln), steht jetzt entweder das echte Jahr oder gar
  nichts — „Jan..Dez (\_Jul)" statt „Dez Dez..Nov (\_Nov)".
- **Der `_`-Marker der Titelzeile nennt jetzt denselben Monat** wie Blockkopf
  und Szenario-Grid: den letzten Monat mit Ist-Daten, nicht den letzten
  gebundenen. Bei Ist bis zum Periodenende ändert sich dadurch nichts.
- **Der bisherige „JJJJ-MM"-Pfad ist byte-identisch**: chronologisch und
  lexikografisch fallen dort zusammen, der Standard-Render ist Pixel für Pixel
  derselbe wie in 0.15.

### Schrift-Preset für wirklich alle Beschriftungen

- **Das Schriftgrößen-Preset (HD · Full HD · UHD) galt bisher nur für Baum und
  Kachel-Zoom.** Jetzt zieht es durch die ganze Seite: Titelblock,
  Toolbar-Buttons und Gruppen-Labels, Legende samt Szenario-Chips, Hinweis- und
  Skalenzeile, **Tabellen-Kopfzeilen und -Zeilen** (inklusive Zeilenhöhen,
  Wertspalten, Δ-Balken- und Δ%-Pin-Spuren, Trennspalten), Konten-IDs,
  Kommentarmarken, Sparkline-Chips und Sparklines, Fußnoten, Footer,
  Szenario-Grid, Hover-Panel, Mikro-Karten, Breadcrumb, Zurück-Button und die
  Ladeanzeige.
- **Neue Feinskalierung „Schrift-Feinskalierung (%)"** (Stil): 80–160 %,
  Standard 100 %, multipliziert das Preset. **Das Produkt ist bei 2,2 gedeckelt**
  (UHD × 160 % wären 2,56): darüber frisst die Zeilenbeschriftung den Viewport,
  die Diagramm-Spalten verlieren ihre Balken und jeder Stauch-Mechanismus läuft
  in seinen Boden. Der Deckel steht als `FONT_SCALE_MAX` im Code und ist dort
  begründet.
- **Die Anti-Clipping-Mechanik kennt die Skala**: die Label-Spuren der Δ- und
  Δ%-Spalten sind gegen die Standard-Schriftgröße kalibriert, in der das
  gezeichnete Label feste 1,5 px unter der Spurgröße liegt. Dieser feste Abzug
  verliert mit wachsender Schrift seinen Anteil — deshalb folgen jetzt **beide**
  Hälften der Kalibrierung der Skala. Bei Skala 1 werden beide Terme null, es
  bewegt sich nichts.
- **Das virtuelle Scrolling rechnet mit den skalierten Höhen** (Zeilenhöhe,
  Trennzeilen-Zuschlag, offene Sparkline-Zeile), der fixierte Kopf-Klon misst
  wie bisher nach dem Layout und übernimmt die Größen automatisch.
- **Standard (HD, 100 %) bleibt pixel-identisch.** Verifiziert: die
  Render-Suite p1–p7 erzeugt ein byte-gleiches PNG wie vor der Änderung.

### Tests

- Engine: drei neue Blöcke (→ **28**) — Parsing-Matrix über alle Formen
  inklusive Müllwerten, die drei Sortier-Modi samt Stabilität der
  Datenreihenfolge, und die Kopplung „Monatsreihen folgen der Periodenordnung".
- Interaktion: zwei neue Blöcke (→ **240** Checks) — eine Bühne mit deutschen
  Monatskurznamen in Datenreihenfolge Dez · Jan · … · Nov (AC bis Jul, FC ab
  Aug) prüft die Achsenbeschriftung des Kombi-Charts unter *auto*, *data* und
  *calendar*, den AC|FC-Trenner, den „\_Jul"-Marker und die jahresfreien
  Blockköpfe; eine zweite Bühne prüft mit UHD × 160 % die Schriftgrößen von
  Tabellenzelle, Kopfzeile, Toolbar, Legende, Szenario-Grid und Zurück-Button,
  den 2,2-Deckel, die Pixel-Identität des Standards und Clipping-Freiheit in
  Tabelle, Kachelseite und Baum.

## 0.15.0.0 (2026-08-26) — Treiberbaum ohne Formelzeilen: jede Dimensions-Hierarchie wird zum Baum

Nutzer-Befund am echten Modell: gebunden waren nur zwei Ebenen-Spalten
(Kategorie, Produktlinie), die Measures AC/PY/PL/FC und die Periode — **kein
Zeilentyp, keine Formeldefinition**. Tabelle, Struktur-Balken und Waterfall
liefen; die Tree-Ansicht zeigte nur den Hinweis „Der Treiberbaum braucht eine
Formel- oder KPI-Zeile…". Ursache: die Auto-Wurzel suchte ausschließlich nach
der letzten Formel-/KPI-Zeile mit Operanden — fand keine und brach ab, obwohl
der Hierarchie-Drill im Baum längst existierte.

- **Der Baum wächst jetzt auch aus einer reinen Hierarchie.** Findet sich keine
  Formel-/KPI-Zeile, startet er am Modell selbst:
  - **genau eine Wurzel** → diese Wurzel ist die Baum-Wurzel, der Drill läuft
    ab dort durch die Ebenen;
  - **mehrere Wurzeln** → eine **virtuelle Gesamt-Wurzel** („Gesamt" / „Total")
    trägt sie als Kinder.
  Für P&L-Modelle mit Formelzeilen ändert sich **nichts** — gleiche Wurzel,
  gleiche Bäume, gleiche Kanten.
- **Die Gesamt-Wurzel rechnet wie eine Zwischensumme der Engine**, nicht wie
  eine zweite Wahrheit: neuer Engine-Helfer `syntheticTotal(model)` aggregiert
  je Szenario die vorzeichengewichtete Summe der beitragenden Wurzeln — Werte
  **und** Monatsreihen. Die Subtotal-Semantik ist dafür einmal als
  `aggregateSubtotal()` herausgezogen und wird vom Roll-up der Engine und von
  der Gesamt-Wurzel **geteilt** (keine Kopie, kein Auseinanderlaufen).
  Quoten-/Trenn-Zeilen zählen wie überall nicht mit, FY-Skalare rollen genau
  wie in jeder anderen Zwischensumme hoch.
- **Alles am Baum funktioniert damit unverändert**: Auf-/Zuklappen per Chevron
  (auch Shift für den ganzen Ast), die Ebenen-Buttons, ⌂, das ⌖-Re-Root auf
  eine Kategorie, Breadcrumb und Zurück-Button, die drei Karten-Modi
  (Monate · Δ · Brücke), die Status-Kanten, das Hover-Detail-Panel, die
  Kompakt-Karten und der **Kachel-Zoom** mit Kombi-Chart, Szenario-Grid,
  „Zahlt ein auf" (für Kinder der virtuellen Wurzel ist das die Wurzel selbst)
  und „Getrieben von". Die Kanten tragen wie im Hierarchie-Drill das
  Rechenvorzeichen: **„+" bei +1, „−" bei −1**.
- **Bookmarks und persistierter Zustand halten**: die ID der virtuellen Wurzel
  überlebt den Abgleich gegen das Modell, Re-Root, Fold-Listen und ein
  Kachel-Zoom auf ihr laden sauber wieder; ⌂ landet naturgemäß wieder auf ihr.
- **Der Hinweistext erscheint nur noch, wenn wirklich nichts gebunden ist**,
  und sagt jetzt beide Wege: Konten-/Dimensions-Hierarchie **oder**
  Formel-Graph. Die Format-Pane-Wurzel („Wurzelzeile Treiberbaum") funktioniert
  weiter und startet den Baum auf Wunsch direkt an einer Kategorie.
- Tests: drei neue Engine-Blöcke zu `syntheticTotal` (Summe, Vorzeichen,
  Quoten-Wurzeln, Ein-Wurzel-Fall, Monatsreihen, Leermodell → 25 Blöcke) und
  ein neuer Interaktions-Block auf einem synthetischen Dimensions-DataView
  ohne Zeilentyp und Formel (217 statt 181 Checks): Baum, Werte-Summe,
  Chevron/Ebenen/⌂, ⌖ + Breadcrumb, Kachel-Zoom mit Auf- und Abwärts-Navigation,
  Bookmark auf der virtuellen Wurzel und der Ein-Wurzel-Fall.

## 0.14.0.0 (2026-08-25) — Periodengerechte YTD: Δ-Kennzahlen passen jetzt zur Brücke

Nutzer-Befund am echten Modell (AC gebucht bis August, PL/PY/FC fürs volle
Jahr gebunden): die Brücke zeigte lauter günstige Monats-Schritte und ein
teal Gesamt-Badge (+48 937 / +13,7 %), während Headline und Szenario-Grid
rote −11,5 % / −26,6 % / −35,5 % meldeten. Ursache: die Grid-/Headline-Werte
verglichen **8 Monate AC gegen 12 Monate Referenz** — mathematisch korrekt,
inhaltlich Äpfel gegen Birnen.

- **YTD ist jetzt überall periodengerecht**: Referenz-Szenarien (PY, PL, FC)
  werden bis zum letzten Monat mit Ist-Daten im Modell summiert — dasselbe
  Fenster für jede Zeile. Gilt konsistent für die Δ%-Headline der Kacheln,
  die Status-Kanten und Δ% der Baum-/Mikro-Karten, das Szenario-Grid in Zoom
  und Hover-Panel, die Mini-Brücke sowie **Wert-, Δ- und Δ%-Spalten des
  YTD-Blocks der Tabelle** (auch Bars/Waterfall).
- **Die Beschriftung sagt es dazu** (IBCS-Statusmarker): das Grid titelt
  „YTD _Aug", der YTD-Block der Tabelle markiert „(_Aug)" statt „(_Dez)".
- Laufen die Ist-Daten bis zum letzten gebundenen Monat, ist alles
  byte-identisch zu vorher. Quoten-/KPI-Zeilen behalten bewusst den
  Engine-Wert (intensive Größen, keine Monatssummen). Der FY-Ausblick
  (FC FY vs. PL FY) bleibt unverändert ein Ganzjahres-Vergleich.
- Neue Regressionstests am Lücken-Datensatz: Grid liest „YTD _Aug",
  ΔPL = +8,0 / +0,6 % passend zur Brücke, kein −776-Geist (181 Checks).

## 0.13.1.0 (2026-08-25) — Fixierter Kopf: Durchbluten der Body-Zeilen behoben

- Beim Scrollen konnten Fragmente der Body-Zeilen (Zahlen, Δ-Balken) durch die
  fixierten Spalten-Kopfzeilen durchscheinen. Ursache ist ein
  Chromium-Rendering-Fehler: `position:sticky` auf Tabellen-Zellen wird beim
  Malen hinter später gezeichnetem Inhalt einsortiert, obwohl die z-Ordnung
  stimmt. Die Kopfzeilen in der Tabelle treiben jetzt nur noch die
  Spaltenbreiten (unsichtbar); sichtbar ist ein **schwebender Klon**, der auf
  jedem Scroll-Frame exakt unter dem Kopfbereich nachgeführt wird — als
  normales Element mit korrekter Malreihenfolge, inklusive Naht-Versiegelung
  gegen Subpixel-Fugen. Verhalten (vertikal fixiert, horizontal scrollt er mit
  den Spalten) unverändert.

## 0.13.0.0 (2026-08-25) — Fixierter Kopfbereich, selbstskalierender Kachel-Zoom, lesbare Treiber-Karten, Referenzsäulen je Monat, ehrlicher Umgang mit fehlenden Monaten

Diese Version kommt komplett aus echter Power-BI-Nutzung: fixierbarer Kopf,
eine Zoom-Seite, die sich in den Viewport einpasst, deutlich lesbarere
Treiber-Karten, die fehlende Referenz-Säule in der Monatszone — und der
wichtigste Datenfix: Monate ohne Ist-Werte sind keine Null-Monate mehr.

- **Neu: Kopfbereich fixieren** (`Stil → Kopfbereich fixieren`, Standard **an**).
  Titelblock, Toolbar, Legende und der Skalen-Hinweis liegen jetzt in **einem
  Kopf-Wrapper**, der beim vertikalen Scrollen oben stehen bleibt — in der
  Tabelle, in den Struktur-Balken, im Waterfall und im Baum.
  - Die **beiden Spalten-Kopfzeilen** (Block-Header und Spalten-Header) bleiben
    mit einem eigenen Top-Offset direkt darunter stehen. Sie sitzen weiter
    *innerhalb* der Tabelle, also **scrollen sie beim Querscrollen mit ihren
    Spalten mit** — Kopf und Spalte laufen nie auseinander. Mit dem Virtual
    Scrolling großer Modelle vertragen sie sich unverändert.
  - **Elegante Trennlinie**: 1 px in `#EDEBE9` plus ein sehr dezenter Schatten,
    beides **nur wenn wirklich gescrollt ist** (`scrollTop > 0`), eingeblendet
    über 120 ms. In Ruhe trägt der Kopf keine Linie.
  - Ausschalten gibt Kopf und Kopfzeilen wieder frei — exakt das Verhalten von
    v0.12.
- **Der Kachel-Zoom passt sich dynamisch in den Viewport ein.** Die Seite
  rechnet sich die verfügbare Höhe aus (Viewport minus Kopfbereich) und
  verteilt sie auf Chart, Grid und Treiber-Spalten:
  - Das **integrierte Diagramm ist das elastische Element**: es schrumpft
    zuerst (Minimum ~260 px, darunter bleibt Scrollen als Notausgang) und
    **wächst in ungenutzte Höhe hinein** (bis ~760 px), statt eine halbleere
    Seite stehen zu lassen.
  - Die **Schriftgrößen des Charts skalieren moderat mit** (Faktor auf
    0,8–1,0 geklemmt). Labels werden nie geclippt — die vorhandene
    Ausdünnungs-Logik greift weiter.
  - Bei knapper Höhe wird das **Szenario-Grid kompakter** (9 px, engere Zeilen)
    statt zu verschwinden.
  - Auch die **Zurück-Button-Zeile mit Breadcrumb bleibt stehen** und bekommt
    dieselbe Trennlinien-Sprache — der Weg zurück geht nie verloren.
- **Treiber-/Mikro-Karten: deutlich lesbarer.**
  - Kartenhöhe rauf auf ~100 px, Mini-Chart-Streifen 66 px statt 56 px,
    **Name 11 px**, **Δ% 11 px fett** mit Tabellenziffern, und — die Priorität
    aus dem Nutzerfeedback — die **Zahlen im Mini-Chart deutlich größer**
    (Chart-Maßstab 0,85 → 1,15, Wert-Labels damit ~8,6 px statt ~6,4 px).
  - **Status-Akzent wie im Baum**: 3 px farbige Kante an der **linken**
    Kartenseite, günstig/ungünstig nach der Abweichung gegen die gewählte
    Referenz, mit `VarianceInvert` und dem Toolbar-Schalter „Status". Die
    **große Kachel** trägt dieselbe Kante, dezent. Der Hover färbt nur die drei
    ruhigen Seiten um, die Status-Kante behält ihre Farbe.
  - **Überlauf sauber gelöst**: passen mehr Treiber in die Spalte, als die Höhe
    hergibt, wird die Spalte intern scrollbar und bekommt sichtbare Blätter-
    Knöpfe — unten „▼ N weitere", oben „▲". Geblättert wird **auf
    Kartenkanten**, und die Spalte wird auf ganze Karten zugeschnitten: es gibt
    **keinen abgeschnittenen Kartenstumpf** mehr. Statt hart bei 3 bzw. 8 Karten
    abzuschneiden, baut die Spalte jetzt bis zu 40 Treiber und macht sie alle
    erreichbar.
- **Monatszone des Kombi-Charts zeigt endlich das IBCS-Paar.** Je Monat steht
  nun — genau wie in den Karten-Mini-Charts — die **Referenz-Säule versetzt
  hinter der AC-Säule** (PY grau gefüllt, PL outlined, FC schraffiert; folgt der
  Toolbar-Referenz), AC solide davor, das Dreieck des zweiten Szenarios bleibt
  rechts daneben. Slotbreite und Label-Ausdünnung sind entsprechend
  nachgezogen; die gemeinsame Skala bleibt unverändert.
- **Fehlende Monate werden sauber behandelt (der wichtigste Datenfix).** Läuft
  der gebundene Zeitraum bis Dezember, sind aber nur Ist-Werte bis August
  gebucht (und kein monatlicher FC gebunden), erzeugte v0.12 Geisterwerte:
  „0,00"-Säulen, rote Brückenschritte und „−100,0 %"-Pins für September bis
  Dezember, dazu eine MTD-Spalte auf einem leeren Dezember. Jetzt gilt
  durchgehend: **ein Monat ohne AC- und ohne FC-Wert ist kein Null-Monat.**
  - Im Kombi-Chart: **keine Monatssäule, kein Brückenschritt, kein Δ%-Pin**;
    nur die **blasse Referenz-Säule** bleibt stehen, damit sichtbar ist, dass
    dort ein Plan lag und kein Ist. Der Konnektor der Brücke **überspringt**
    solche Monate, die Brücke endet beim letzten Monat mit Daten.
  - **Anker und Badge rechnen mit denselben Monaten wie die Brücke.** Der
    Referenz-Anker summiert nur die Monate, die auch einen Schritt tragen — die
    Brücke stimmt damit wieder auf den Cent, statt eine Lücke gegen einen
    vollen Jahresplan auszuweisen. Eine Hinweiszeile unter dem Chart nennt die
    Zahl der ausgelassenen Monate.
  - **Tabellen-MTD-Block**: „MTD" liest nicht mehr blind den letzten Monat des
    Zeitraums, sondern den **letzten Monat mit Ist-Daten** — ein gemeinsamer
    Index über alle Zeilen des Modells (Fallback: letzter Monat). Die
    Block-Überschrift nennt ihn („MTD Aug" statt „MTD Dez"); Δ und Δ% erscheinen
    nur, wenn beide Seiten vorhanden sind, sonst „·". Der MTD-Waterfall folgt
    demselben Index.
  - **Mini-/Mikro-Charts und Hover-Panel** ziehen die Serien-Nulls
    unverändert durch: keine −100 %-Artefakte, und die Wert-Labels der
    Monatskarten setzen ihr „letztes" Label auf den letzten Monat **mit** Wert.
  - Die Engine bleibt unangetastet — die Serien tragen die Nulls bereits, der
    Fix sitzt vollständig in der Darstellungsschicht.
- **Anzeige-Format je Inhalt.** KPI-/Quotenzeilen sprechen im Zoom durchgehend
  Prozent: das Szenario-Grid überschreibt seine absolute Δ-Spalte mit
  **„Δ pp"** und gibt den Wert in **Prozentpunkten** aus (ohne %-Zeichen und
  ohne Einheit), Werte bleiben in Prozent, und die Einheit „mEUR" taucht auf
  einer Quotenzeile nirgends auf. Wertzeilen behalten „Δ AC" und ihre Einheit;
  ein Wechsel kEUR/mEUR formatiert Kachel, Karten und Grid konsistent um.
- **Alignment der Zoom-Seite.** Die Außenkanten bilden jetzt eine Linie: linke
  Kante des Zurück-Buttons = linke Kante der linken Treiber-Spalte, rechte
  Kante der rechten Spalte = rechte Kante des Kopfbereichs, und linke Spalte,
  große Kachel und rechte Spalte teilen sich **eine Oberkante und eine
  Unterkante** (die Spalten übernehmen nach dem Layout exakt die Kachelhöhe).
  Die vertikalen Abstände liegen auf dem 8er-Raster. Ein Geometrie-Test prüft
  das auf 1 px genau.
- **Neu: Hintergrundfarben** (`Stil`): **Hintergrund Seite** (`pageBackground`)
  färbt die Fläche hinter den Kacheln der Zoom-Seite, den Baum-Hintergrund und
  den fixierten Kopf; **Hintergrund Kacheln** (`cardBackground`) füllt
  Baum-Karten, Mikro-Karten, die große Kachel und das Hover-Panel. Beide
  Standard weiß — ein unveränderter Bericht sieht exakt aus wie vorher.
  Kartenkanten und Trennlinien bleiben sichtbar, damit auch dunkle
  Hintergründe die Struktur nicht verschlucken.

### Tests

- `npm run test:tree` umfasst jetzt **179 Checks** (vorher 138). Neu sind
  eigene Stages für: fixierten Kopf (Kopf bleibt an der Containerkante,
  Kopfzeilen sticky mit korrektem Offset, Trennlinie/Schatten erst bei
  `scrollTop > 0`, Abschalten gibt alles frei), Zoom ohne vertikales Scrollen
  (Standard- und kurzer Viewport), Alignment-Geometrie auf 1 px, Status-Kante
  und Typo-Größen der Mikro-Karten, Blätter-Pager bei elf Treibern (inkl.
  „kein Stumpf"), Referenz-Säule je Monat (versetzt, breiter, dahinter),
  Prozentpunkt-Grid der Quotenzeilen sowie ein synthetischer Datensatz
  „AC Jan–Aug, PL/PY Jan–Dez, kein FC" mit acht Brückenschritten, neun Pins,
  vier blassen Referenz-Säulen, ohne −100 %-Label und mit „MTD Aug" in der
  Tabelle. `test:engine`, `test:render` und `test:perf` laufen unverändert
  (Budgets 1500 / 300 ms eingehalten).

## 0.12.0.0 (2026-08-25) — Ein integriertes ChartKitchen-Diagramm im Kachel-Zoom, schlanker Zoom-Kopf, Design-Pass, Akzentfarbe

- **Neu: der Kachel-Zoom zeigt EIN integriertes Diagramm statt zweier.** Der
  bisherige Doppel-Chart (großer Monats-Chart + separate Brücke) weicht dem
  „integrierten Waterfall" nach dem Vorbild des ChartKitchen-Visuals — alles auf
  **einer gemeinsamen Nulllinie über die volle Breite** und mit **einer
  Werteskala**:
  - **Links zwei Anker-Säulen in voller Höhe**: das zweite Vergleichsszenario
    außen (PY grau gefüllt) und direkt neben dem Monatsband die gewählte
    Referenz (PL outlined, FC schraffiert), jeweils mit Wert-Label oben und
    Szenario-Kürzel unter der Achse. Fehlt PY, steht dort nur der
    Referenz-Anker.
  - **Untere Zone**: je Monat eine Säule — AC-Monate solide in IBCS-Dunkelgrau,
    **Forecast-Monate** (FC-Serie hat Werte, AC nicht) **schraffiert** —,
    daneben das Dreieck des zweiten Szenarios (UN 4.1) und Wert-Labels mit drei
    signifikanten Stellen. Die Labels dünnen sich automatisch aus, bis sie in
    ihren Slot passen; der letzte Monat ist immer beschriftet.
  - **Obere Zone**: die **kumulierte Δ-Brücke**. Sie startet exakt auf dem
    Niveau des Referenz-Ankers und läuft je Monat einen schwebenden Schritt
    weiter (Δ = Monatswert AC bzw. FC minus Monats-Referenz) — günstig teal,
    ungünstig rot, in Forecast-Monaten in der Δ-Farbe schraffiert, verbunden
    durch dünne Konnektorlinien, Labels mit explizitem Vorzeichen.
  - **Darüber die Δ%-Pin-Zeile** derselben Monate plus der Gesamtabweichung,
    mit eigener Achse und dem Zonen-Label „ΔPL%" (bzw. der gewählten Referenz)
    am linken Rand.
  - **Senkrechte Trennlinie** zwischen dem letzten AC- und dem ersten
    FC-Monat, darunter das Label „FC". Ohne Forecast-Monate entfällt sie.
  - **Rechts die Gesamt-Säule „AC+FC"**: AC solide gestapelt unter dem
    schraffierten FC-Anteil, Labels im Segment, Gesamtwert oben — daneben ein
    **Badge** mit der Gesamtabweichung zur Referenz in Teal/Rot als outlined
    Pille. Ohne Forecast-Monate ist die Säule schlicht AC YTD.
  - **Kopfzeile im Chart**: „PL → AC/FC · Brücke + Monatssäulen", folgt der
    Toolbar-Referenz und der Sprache. Höhe ~420 px, skaliert mit dem
    Schrift-Preset, volle Kachelbreite.
  - **Alle vollen Säulen und die Brücke teilen sich eine Skala.** Die
    Monatssäulen behalten genau diese Skala, solange sie in die untere Zone
    passen — bei einer normalen Monatsreihe immer. Nur eine entartete Reihe
    (ein, zwei Monate, die fast den ganzen Gesamtwert ausmachen) staucht sie,
    damit die beiden Zonen nie ineinander laufen.
  - **KPI-/Quotenzeilen** bekommen weiterhin den Monats-Chart plus Grid und
    eine Hinweiszeile: Prozente sind nicht additiv, deshalb gibt es dort weder
    Brücke noch AC+FC-Stapel.
  - Das Szenario-Grid (AC · PY · PL · FC YTD, Δ absolut und in %, FY-Zeile)
    steht unverändert darunter.
- **Zoom-Kopf entschlackt.** Im Kachel-Zoom blendet die Toolbar alle Gruppen
  aus, die dort nichts bewirken — Ansicht, Spalten-Preset, Perioden, Dichte,
  Karten, Bis-Ebene, Optionen. Sichtbar bleiben nur **Δ-Referenz** und
  **Einheit** (beide wirken auf den Zoom-Chart) sowie die Legende.
- **Der Zurück-Button ist jetzt das dominante Element oben links**: 13 px,
  kräftiges Padding, Akzentfarbe als Füllung mit weißer Schrift, abgerundet,
  Hover-Aufhellung, Label „← Zurück zum Baum". Der Breadcrumb sitzt vertikal
  zentriert daneben.
- **Design-Pass „modern & crisp"** — rein visuell, ohne Verhaltensänderung; die
  IBCS-Regeln bleiben unangetastet (Datenfarben weiterhin nur AC-Dunkelgrau,
  PY-Grau, PL-outlined, FC-Schraffur, Teal und Rot):
  - **Toolbar**: 4-px-Radien, ruhigere Rahmen (`#DEDCD7`), Hover als leichte
    Tönung, aktive Buttons in der Akzentfarbe, Gruppen-Labels als saubere
    Caps-Labels (8,5 px, Letterspacing) — derselbe Typo-Stil trägt jetzt auch
    die Abschnittstitel „Zahlt ein auf" / „Getrieben von" im Zoom. Übergänge
    120 ms.
  - **Baum-Karten**: feinere Kartenkante (`#E3E1DC`), sehr dezenter Schatten,
    beim Hover dunklere Kante und ein Hauch mehr Schatten; die Kante wird
    pixelgenau gerendert, Chevron-Hitareas und die ⌖-Marke treten optisch
    zurück, die Operator-Kreise und der Bus liegen auf dem Pixelraster und
    stehen damit haarscharf.
  - **Mikro-Karten im Zoom**: einheitliche Innenabstände, gemeinsame Oberkante
    mit der großen Kachel, Hover-Kante als Klick-Affordanz, Δ% mit
    Tabellenziffern.
  - **Große Kachel**: Innenabstände auf dem 8er-Raster, klare Kopf-Hierarchie
    (Name > Formel > Zeitraum), Grid mit Trennlinie in `gridSoft`.
  - **Hover-Detail-Panel**: gleiche Kartensprache wie die neuen Karten
    (Radius 6 px, leichterer Schatten).
- **Neu: Akzentfarbe der Bedienelemente** (Format → Stil → „Akzentfarbe
  Bedienelemente", Standard `#404040`). Sie färbt aktive Toolbar-Buttons, den
  Zurück-Button und den Breadcrumb-Hover — **nie Datenmarken, Achsen oder die
  AC-Säulenfarbe**. Der Standardwert entspricht exakt dem bisherigen Verhalten.
- **Tests**: 138 Interaktions-Checks (vorher 100). Neu sind der integrierte
  Zoom-Chart (PY/PL-Anker, ein Brückenschritt und eine Monatssäule je Monat,
  Δ%-Pins, Gesamt-Säule und Badge, Quotenzeile ohne Brücke), die reduzierte
  Zoom-Toolbar samt Zurück-Button, die Akzentfarbe (Override färbt den aktiven
  Button, lässt die AC-Füllung in Ruhe) und — über einen synthetischen
  Datensatz mit AC Jan..Jun und FC Jul..Sep — die komplette Forecast-Zone mit
  schraffierten Monaten, schraffierten Brückenschritten, FC-Trennlinie und
  AC+FC-Stapel. Die Demo-Daten binden keine monatliche FC-Rolle, deshalb der
  eigene Datensatz. Neue Referenz-Bühne `p11` in `test/test.html`.

## 0.11.0.0 (2026-08-25) — Kachel-Zoom im Baum, Fit-Breite, PY·PL·FC nebeneinander, Kopfzeilen-Schrift

- **Neu: Kachel-Ansicht im Treiberbaum (Klick auf das Karten-Diagramm)** — ein
  Klick auf die Diagrammfläche einer Baum-Karte (nicht auf ▾, nicht auf ⌖, nicht
  auf den Kopf) blendet den Baum aus und zeigt den Knoten als ganze Seite. Der
  Zustand (`treeZoom`) wird gespeichert, Lesezeichen stellen ihn wieder her.
  - **Kopfzeile**: Button „← Zurück zum Baum" plus Breadcrumb von der
    Baum-Wurzel bis zum Knoten — jedes Segment springt direkt dorthin.
  - **Mitte, große Kachel** (~60 % der Breite): Name, Einheit und Δ% in der
    Statusfarbe, darunter Konto-ID bzw. Formel und Zeitraum; ein **großer
    Monats-Chart** (AC solide, Referenz versetzt dahinter, Dreiecke fürs zweite
    Szenario, Wert-Labels) und darunter die **große Brücke im
    ChartKitchen-Stil**: Anker REF-YTD → ein Δ-Schritt je Monat (Teal/Rot nach
    Günstig-Logik, schraffiert wenn die Referenz ein Forecast ist) → Anker
    AC-YTD, mit Konnektorlinien, Monats-Labels unter der Achse, Werte-Labels
    außen mit explizitem „+" und referenz-kodierter Achse (grau = PY,
    Doppellinie = PL, gestrichelt = FC). Abgeschlossen vom Szenario-Grid
    (AC · PY · PL · FC YTD, Δ absolut und in %, FY-Outlook-Zeile).
  - **Links „Zahlt ein auf"**: die KPI(s)/Zwischensummen, in die der Knoten
    einfließt — aus der umgekehrten Nachbarschaft des Graphen, also auch
    mehrere; bis zu 3, der Rest als „+N weitere". Ist der Knoten die Wurzel,
    steht dort ein Hinweis statt einer leeren Spalte.
  - **Rechts „Getrieben von"**: die Operanden bzw. Hierarchie-Kinder mit ihrem
    Operator (÷ × + −) am linken Rand; bis zu 8, der Rest als „+N weitere".
  - Alle Nachbar-Karten sind Mikro-Karten mit kleinem Monats-Chart und Δ% und
    **navigieren per Klick** eine Stufe nach oben oder unten; der Hover-Detail-
    Zoom aus 0.10 bleibt auf ihnen erhalten.
  - Zeigt ein gespeicherter Zustand auf eine Zeile, die es nicht mehr gibt
    (Modellwechsel), fällt die Ansicht still auf den Baum zurück.
- **Neu: „Fit" — Tabelle ohne Querscrollen.** Neuer Toolbar-Button in der Gruppe
  Optionen (nur Tabellen-Ansichten) und ein Standard im Formatbereich
  (Spalten → „Tabelle auf Breite einpassen"). Ist Fit an und die Tabelle breiter
  als das Visual, werden die **Diagramm-Spalten** (Δ-Balken, Δ%-Pins,
  Struktur- und Waterfall-Balken) proportional gestaucht und die Zellen-
  Innenabstände reduziert, bis es passt. Die Label-Spuren schrumpfen nur wenig
  und ihre Schrift schrumpft mit — **eine Zahl wird nie abgeschnitten**. Die
  Breite der Zeilenbeschriftung wird gemessen, nicht geschätzt, deshalb sitzt
  die Tabelle nach ein bis zwei Korrekturrunden exakt im Rahmen. Sind die
  Mindestbreiten erreicht, bleibt die Tabelle so eng wie möglich und der Rest
  scrollt weiter — nichts wird kaputt gequetscht. Die einheitliche Δ-Skala
  bleibt unverändert, nur der Pixel-Maßstab ändert sich.
- **Neu: Spalten-Preset „AC vs PY·PL·FC"** — AC-Wert und dann je verfügbarer
  Referenz ein Δ-Balken plus Δ%-Pin nebeneinander, also PY, PL und FC in einem
  Blick statt in drei Presets. Die Achsen-Kodierung trennt sie sauber
  (grau = PY, Doppellinie = PL, gestrichelt = FC), und alle drei Kombinationen
  gehen in die einheitliche Δ-Skala ein. Als Toolbar-Button und als Standard im
  Formatbereich verfügbar; Bars/Waterfall bleiben bei ihrem eigenen Spaltensatz.
- **Neu: Kopfzeilen-Schrift einstellbar** (Formatbereich → Stil):
  „Schriftgröße Kopfzeilen" (0 = automatisch, sonst 7–20 px, skaliert Block-
  Titel MTD/YTD/FY und Spaltenbeschriftungen gemeinsam) und „Schriftfarbe
  Kopfzeilen" als Überschreibung. Auf automatisch bleibt das Rendering
  pixelgenau wie bisher.
- 28 neue Regressionstests (100 Tree-/Interaktions-Checks gesamt): Kachel-Zoom
  öffnen, nach unten navigieren, zurück zum Baum, unbekanntes Zoom-Ziel;
  Fit-Breite mit und ohne Clipping-Prüfung; alle sechs Δ-Spalten des neuen
  Presets samt Achsen-Kodierung; automatische und überschriebene Kopfzeilen-
  Schrift. Die Tabellen-Geometrie von p1–p7 wurde gegen 0.10 verglichen und ist
  identisch.

## 0.10.0.0 (2026-08-24) — Baum: feines Aufklappen + IBCS-Detail-Zoom beim Hover

- **Aufklappen wieder knotenweise**: der Chevron ▸ öffnet jetzt **genau diesen
  Knoten** (eine Ebene) — die Kinder behalten ihren eigenen gemerkten
  Falt-Zustand. Wer weiterhin den ganzen Ast auf einmal will: **Shift-Klick**
  auf den Chevron fächert den kompletten Teilbaum bis zu den Blättern auf.
  Tooltip und Hinweiszeile erklären beides.
- **Neu: IBCS-Detail-Zoom beim Hover** — kurz auf einer Karte verweilen
  (~0,25 s) öffnet ein Detail-Panel neben der Karte mit allem, was der Knoten
  hergibt:
  - Kopf: Name (+ Kommentar-Ziffer), Einheit, Δ% zur gewählten Referenz in der
    Statusfarbe; darunter Konto-ID bzw. Formel und der Berichtszeitraum.
  - **Szenario-Tabelle**: YTD-Wert je Szenario (AC · PY · PL · FC), Δ zu AC
    absolut und in %, Teal/Rot nach Günstig-Logik (VarianceInvert wird
    respektiert); bei FY-Daten zusätzlich die Outlook-Zeile FC FY vs. PL FY.
  - **Drei Charts in lesbarer Größe**: Monatssäulen (AC solide, Referenz
    versetzt dahinter, Dreiecke fürs zweite Szenario), Δ-Säulen je Monat in
    Teal/Rot und die Brücke Referenz → Δ → AC.
  - Fußnote mit dem Kommentartext und ggf. der Fehlerhinweis der Zeile.
  - Das Panel klemmt sich neben die Karte, weicht am rechten Rand nach links
    aus, bleibt im Sichtbereich, fängt keine Mausereignisse (kein Flackern)
    und schließt beim Verlassen der Karte oder beim Scrollen.
- 4 neue Regressionstests: Ein-Ebenen-Klick, Shift-Ast, Zoom öffnet mit drei
  Charts + Szenario-Grid, Zoom schließt wieder (72 Tree-Checks gesamt).

## 0.9.2.0 (2026-08-24) — Alt-Zustand-Migration + ⌂-Heimat-Button

Nach dem Update auf ≥ 0.9.1 blieb der Baum trotzdem zu, wenn im Report noch
ein **gespeicherter Zustand der alten Version** lag (Falt-Liste nach alter
„eine Ebene pro Klick"-Semantik, ggf. plus einer tief gesetzten ⌖-Wurzel wie
`… › EMEA › DWG Automation UK Ltd.`). Zwei Fixes:

- **Automatische Migration**: der gespeicherte UI-Zustand trägt jetzt eine
  Baum-Schema-Version (`treeV`). Zustände aus Versionen vor 0.9.1 werden beim
  Laden erkannt und ihre Baum-Felder (`treeRoot`, `treeCollapsed`) verworfen —
  der Baum startet frisch: oberste Wurzel, ganz aufgeklappt. Alle anderen
  gemerkten Einstellungen (Ansicht, Referenz, Einheit …) bleiben erhalten.
- **Neuer ⌂-Button** in der Gruppe „Bis Ebene" (nur Tree-Ansicht): ein Klick
  springt aus jeder ⌖-Um-Wurzelung zurück zur obersten Wurzel und öffnet den
  ganzen Baum. Die Gruppe erscheint jetzt auch, wenn der aktuelle (um-gewurzelte)
  Baum nur 1 Ebene tief ist — vorher fehlte dort genau der Ausweg.
- Neuer Regressionstest: alter Zustand ohne `treeV` (Re-Root + Falt-Liste) wird
  beim Laden verworfen und rendert identisch zum frischen Standard (68 Checks).

## 0.9.1.0 (2026-08-24) — Treiberbaum klappt jetzt wirklich ganz auf

Behebt „der Baum zeigt immer nur 2 Ebenen": drei Ursachen, drei Fixes.

- **Standard = ganzer Baum**: ohne Nutzer-Eingriff öffnet der Treiberbaum jetzt
  **alle Ebenen** (begrenzt nur durch das Kartenbudget), nicht mehr fix Ebene 2.
  Wer flacher starten will, setzt im Formatbereich **Spalten → „Start-Tiefe
  Treiberbaum"** (neu, 0 = ganzer Baum, 1–8 = feste Start-Ebene) — die
  Leser-Interaktion (Chevrons, Ebenen-Buttons) überstimmt das wie gehabt und
  bleibt per Bookmark/Speichern erhalten.
- **Aufklappen öffnet den ganzen Ast**: der Chevron ▸ einer zugeklappten Karte
  entfernt jetzt **alle** gemerkten Falt-Zustände unterhalb dieser Karte — ein
  Klick fächert den kompletten Ast bis zu den Blättern auf. Vorher erschien
  jede neu sichtbare Ebene wieder zugeklappt (Erbe des Ebene-2-Standards, der
  beim ersten Klick als Falt-Liste materialisiert wurde) — genau das fühlte
  sich wie „immer nur 2 Ebenen" an. Zuklappen faltet weiterhin nur genau
  diesen Teilbaum.
- **Kartenbudget jetzt ebenenweise (Breadth-First)**: die 400-Karten-Grenze
  wurde bisher **Tiefe-zuerst** verbraucht — bei echten, großen Modellen fraß
  der erste Ast das ganze Budget, spätere Äste bekamen **stumme Chevrons ohne
  Kinder** (Klick ohne Wirkung). Jetzt wird das Budget in Ebenen-Reihenfolge
  vergeben: ein zu großer Baum verliert gleichmäßig nur die tiefste Ebene.
  Nicht gebaute Zweige zeigen statt eines toten Chevrons ein **„+N"** mit
  Tooltip-Hinweis, den Ast per ⌖ als eigenen Baum (mit frischem Budget) zu
  öffnen.
- Ebenen-Buttons zählen nur noch tatsächlich gebaute Verzweigungen; Chevron
  erscheint nur, wenn wirklich Kinder da sind (oder die Karte zugeklappt ist).
- Neue Regressionstests: Standard-Aufklappung des ganzen Baums, Autoren-Tiefe 2,
  Ein-Klick-Aufklappen eines kompletten Asts (jetzt 67 Tree-Checks).

## 0.9.0.0 (2026-08-24) — Treiberbaum: echtes Tidy-Tree-Layout, Eltern-Bus, Operatoren am richtigen Ort, Kompakt-Karten

- **Echtes mehrstufiges Baum-Layout (Reingold–Tilford, vereinfacht)**: die
  Karten werden im **Post-Order** platziert — die Blätter eines Teilbaums
  bekommen fortlaufende Y-Slots, jeder Elternknoten sitzt danach **exakt auf der
  vertikalen Mitte seines eigenen Kinder-Blocks**, die X-Position ist die
  **Ebenen-Spalte** (Kartenbreite + fester Spaltenabstand 64 px). Damit fächern
  mehrere gleichzeitig geöffnete Ebenen als Baum auf, statt in einer Spalte zu
  verschmelzen. Beispiel Pharma-Demo mit drei offenen Ebenen:
  `Net margin ÷ (Net income | Net revenue) + (Pharmaceuticals · Consumer Health
  · Contract manufacturing)`.
- **Geschwister-Gap 10 px, Teilbaum-Gap 18 px**: zwei benachbarte Blätter stehen
  eng beieinander, sobald einer der beiden Nachbarn selbst verzweigt, trennt der
  **größere Teilbaum-Abstand** die beiden Äste — ein aufgeklappter Ast liest als
  gruppierter Block, zwei Äste stoßen nie aneinander.
- **Verbindungen als Eltern-Bus (DuPont-Vorbild)**: pro Elternkarte gibt es
  **einen** kurzen waagerechten Stich von der Kartenmitte nach rechts zu einem
  **senkrechten Bus**, von dort läuft je ein orthogonaler Ellbogen in die Mitte
  jeder Kind-Karte. Der Bus liegt bei 62 % des Spaltenabstands, also **im Spalt
  zwischen zwei Ebenen-Spalten** — er kreuzt nie eine fremde Karte.
- **Operatoren an der richtigen Stelle**: tragen **alle** Kanten eines Elternteils
  denselben Operator (reine Summe, reines Produkt, Division mit zwei Operanden),
  steht **ein** Kreis (r = 10 px, weiß, Rand `#404040`, Operator fett) auf dem
  Stich zwischen Karte und Bus — „÷" damit klassisch am Eltern-Stich. Nur bei
  **gemischten** Operatoren (z. B. „+" und „−" im Hierarchie-Drill von
  *Other operating result* oder *Financial result*) wird je Kante beschriftet:
  ein **kleiner Kreis (r = 8 px) auf dem Kinder-Ellbogen kurz vor der Kind-Karte**.
  **Keine Operator-Kreise mehr zwischen den Geschwistern auf der Stange** — das
  war der Grund, warum der Baum wie eine Liste wirkte.
- **Automatische Kompakt-Karten bei tiefen Bäumen**: ab **Baum-Ebene 4** (oder
  wenn die Gesamthöhe des Layouts sonst mehr als das **Dreifache der
  Stage-Höhe** wäre) zeichnet die Karte nur noch **Titel · AC-Wert · Δ%-Label**
  ohne Mini-Chart, Höhe ~44 px statt 104 px. Das ist **Format-Pane-unabhängig
  und automatisch**; die Kartengröße folgt weiterhin `fontScale`/Dichte.
  Chevron ▸/▾, Fadenkreuz ⌖ und der farbige Status-Rand bleiben auch auf
  Kompakt-Karten, und ein `<title>`-Tooltip nennt die **Monatswerte**, die das
  Mini-Chart sonst gezeigt hätte (inkl. FC-Kennzeichnung).
- **Sauberkeit**: Karten unterschiedlicher Höhe verschieben ihren Kinder-Block
  nach unten statt nach oben, wenn eine Elternkarte höher ist als ihr Block —
  ein Ast wächst nie in den Ast darüber. Breadcrumb- und Hinweiszeilen-Abstände
  bleiben unverändert (fester 10-px-Abstand zur ersten Kartenreihe).
- **Interaktionstest erweitert** (`test/tree-interact.js`, jetzt 63 Checks): die
  gezeichnete Geometrie wird aus den SVG-Linien zurückgerechnet (Bus, Stich,
  Ellbogen) und geprüft auf gleichmäßige Ebenen-Spalten, **genau einen Bus je
  verzweigender Karte**, **Bus im Spalt zwischen den Spalten**, **kein
  Operator-Kreis auf dem Bus**, „ein Operator am Stich bei einheitlichem Zweig /
  einer je Kante bei gemischtem Zweig", **Blatt-Gap unter Geschwistern vs.
  Teilbaum-Gap zwischen Kindern verschiedener Eltern**, Überlappungsfreiheit in
  beide Richtungen sowie die Kompakt-Karten (Höhe, Chevron/⌖/Status-Rand,
  Monats-Tooltip).
- Nur die Baum-Ansicht ist betroffen: die Karten-Renderer (`months`, `delta`,
  `bridge`) sind unverändert, Tabelle, Struktur-Balken und Waterfall rendern
  pixelidentisch zu 0.8.0.0 (per Stage-Screenshot-Hash verifiziert).

## 0.8.0.0 (2026-08-24) — Treiberbaum: Versatz-Säulen mit Szenario-Dreiecken, Hierarchie-Drill, ruhigeres Layout

- **Monats-Karten in klassischer IBCS-Versatz-Notation (UN 4.1)**: die
  Referenz-Säule steht nicht mehr konzentrisch hinter der AC-Säule, sondern
  **dahinter und um 40 % einer Säulenbreite nach rechts versetzt**, dabei ein
  Viertel breiter — AC solide `#404040` im Vordergrund links, die Referenz
  dahinter rechts. Die Füllung der Referenz folgt dem Szenario: **PL weiß mit
  Rand, PY grau gefüllt, FC schraffiert**. FC-Monate bleiben die schraffierte
  AC&FC-Front-Säule. Die Referenz ist jetzt die **Toolbar-Referenz** und nicht
  mehr fest PL.
- **Szenario-Dreiecke für den zweiten Vergleich (UN 4.1)**: ist neben der
  Haupt-Referenz noch ein weiteres Szenario gebunden (z. B. PY bei Ref = PL),
  bekommt jede Säule rechts daneben ein **kleines Dreieck auf Werthöhe**, das
  auf die Säule zeigt und die Szenario-Füllung trägt — mit `<title>`-Tooltip
  („PY 245"). Statt einer dritten Säule pro Monat bleibt die Karte damit
  lesbar. Die Dreiecke bekommen einen eigenen Streifen am rechten Chartrand,
  damit das letzte Dreieck nicht auf seine Säule zurückgedrängt wird.
  Die Label-Disziplin bleibt: **max. drei Werte-Labels** je Karte.
- **Fallback ohne Monatsdaten** zeigt statt drei getrennten Szenario-Säulen
  **eine Versatz-Gruppe** AC · Referenz · Dreieck über den ganzen Zeitraum.
- **Hierarchie-Drill im Baum**: der Baum verzweigt nicht mehr nur entlang der
  Formel-Operanden. Karten **ohne** Formel (Subtotals, bebuchbare Konten) tragen
  jetzt ebenfalls einen **Chevron ▸/▾** und klappen ihre **Kontenhierarchie**
  als Karten auf. Operator am Verzweigungskreis ist die **Vorzeichen-Konvention
  des Kindes** — „+" für Ertragszeilen, **„−" für Kostenzeilen** (`sign === -1`),
  sodass die Verzweigung als „Umsatz − Kosten" lesbar bleibt. Eine Karte hat
  immer nur **eine** Art Kinder: Formel-Operanden **oder** Hierarchie-Kinder.
  Beispiel-Pfad: `Net margin ÷ Net income + EBT + EBIT + EBITDA + Gross profit
  → Cost of goods sold → Materials · Production · Other cost of sales` (−).
- **Ebenen-Buttons, `treeCollapsed` und das Karten-Budget (400) gelten für beide
  Verzweigungsarten**; die Karten-Reihenfolge ist die Hierarchie-Sortierung.
- **Re-Root auf Hierarchie-Karten**: das Fadenkreuz ⌖ sitzt jetzt auf **jeder**
  verzweigenden Karte, also auch auf Subtotals. Die Breadcrumb-Zeile ist
  generisch und führt von der Standard-Wurzel bis zur gewählten Karte zurück
  (z. B. „Net margin › Net income › EBT › EBIT › EBITDA › Gross profit").
- **Ruhigeres Layout**: die Eltern-Karte sitzt **exakt auf der vertikalen Mitte
  ihres Kinder-Blocks**; zwischen zwei Geschwister-**Teilbäumen** liegt ein
  zusätzlicher Abstand (14 px), damit ein aufgeklappter Ast als Block liest
  statt in die Spalte darüber zu verschmelzen; unter Breadcrumb und
  Hinweiszeile steht ein **fester Abstand von 10 px** zur ersten Kartenreihe.
  Die Ellbogen-Linien bleiben orthogonal (Eltern-Mitte → Verzweigungskreis →
  Kind-Mitten); beim Auf- und Zuklappen überlappt keine Karte eine andere.
- **Neuer Interaktionstest `test/tree-interact.js`** (`npm run test:tree`, auch
  Teil von `npm test`): fährt Chevrons auf Formel- **und** Hierarchie-Karten,
  die Ebenen-Buttons, das ⌖ auf einer Subtotal-Karte, die Breadcrumb, alle drei
  Karten-Modi, den Status-Toggle und den Referenz-Wechsel PL ↔ PY durch und
  prüft danach jeweils den Baumzustand — inklusive **Versatz** (Ref-Rect x ≠
  AC-Rect x, Ref breiter, Ref zuerst gezeichnet), **Dreiecke** samt Tooltip,
  Label-Disziplin, exakter Eltern-Zentrierung, Überlappungsfreiheit und
  Clipping. 37 Checks.
- **Tests**: `p8` zeigt jetzt Versatz-Säulen mit PY-Dreiecken **und** den
  aufgeklappten Net-revenue-Hierarchiezweig, `p9` das Re-Root auf Gross profit
  mit Breadcrumb und dem COGS-Drill („−"), `p10` unverändert die Δ-Säulen gegen
  PY. `p1–p7` rendern **pixelidentisch** zu 0.7.0.0 (per Screenshot-Vergleich je
  Stage verifiziert).

## 0.7.0.0 (2026-08-24) — Treiberbaum: echtes Auf- und Zuklappen, drei Karten-Diagramme, Status-Indikator

- **Echtes Expand/Collapse statt fester Tiefe 4**: jede Karte mit Formel-Operanden
  trägt unten rechts einen **Chevron ▸/▾** in einem kleinen Rahmen (klare
  Klick-Affordanz, Tooltip „Aufklappen"/„Zuklappen"). Der Klick klappt **nur
  diesen Teilbaum** auf oder zu, der Zustand landet als `treeCollapsed` im
  persistierten UI-State (bookmark-fähig), und das Layout fließt nach — ein
  zugeklappter Teilbaum zeigt weder Ellbogen-Linien noch Operator-Kreise.
  Voreinstellung: **bis Ebene 2 offen** (Wurzel + direkte Operanden), tiefere
  Ebenen zu. Eine harte Tiefenbegrenzung gibt es nicht mehr; breite Bäume
  scrollen horizontal (Sicherheitsbudget: 400 Karten gegen entartete
  Formel-Graphen).
- **Ebenen-Buttons wieder in der Tree-Ansicht**: die Toolbar-Gruppe „Bis Ebene"
  (1 · 2 · 3 … · Alle) steuert jetzt auch die **Baum-Tiefe** über den
  Formel-Graphen — das Gegenstück zu `collapseToLevel` in der Tabelle.
- **Re-Root vom Klappen getrennt**: der Kartenkörper re-rootet nicht mehr.
  Stattdessen sitzt oben rechts in jeder Formel-Karte ein gezeichnetes
  **Fadenkreuz ⌖** („Als Wurzel anzeigen"). Bei aktivem Re-Root steht über dem
  Baum eine **Breadcrumb-Zeile** („Net margin › Net income › EBT") mit
  klickbaren Segmenten zurück bis zur Standard-Wurzel — das alte „↩" entfällt.
- **Neue Toolbar-Gruppe „Karten"** (nur im Tree, `treeCard`, Format-Pane-Default
  unter *Spalten*) mit drei Diagrammtypen je Karte:
  - **Monate** (überarbeitet, strenger IBCS): AC solide `#404040`, PL als
    **breitere outlined Säule dahinter** (Überlappungs-Notation wie in der
    Bars-Ansicht), FC-Monate schraffiert (AC&FC-Composite). Gegen die
    Gedrängtheit: Werte-Labels **nur an erster Säule, letzter Säule und dem
    betragsmäßigen Extremum** (max. 3 Labels, drei signifikante Stellen),
    Perioden-Labels nur am ersten und letzten Monat, Säulenbreite aus der
    Kartenbreite berechnet (**Lücke ≥ 40 % der Säulenbreite**), durchgezogene
    Nulllinie, keine Gridlines. Ohne Monatsdaten: zwei bis drei
    Szenario-Säulen AC · PL · PY mit Labels.
  - **Δ (neu)**: IBCS-**Varianzsäulen je Monat**, Δ = AC − Referenz (Toolbar-
    Referenz; die Gruppe „Δ Referenz" ist im Tree wieder eingeblendet). Säulen
    in good/bad-Farbe unter Beachtung von `VarianceInvert`, die **Achse kodiert
    die Referenz** (grau = PY, Doppellinie = PL, gestrichelt = FC), Labels nur
    an den ein bis zwei größten Ausschlägen (nie an zwei Nachbarn), „+" bei
    positiven Abweichungen, `pp` bei Kennzahlen-Zeilen.
  - **Brücke (neu)**: **horizontale Mini-Brücke** in der Optik der IBCS KPI
    Card — Referenz-Balken (PY grau / PL outlined / FC schraffiert) → schwebendes
    **Δ-Segment** in good/bad-Farbe → AC-Balken solide, mit Zeilen-Labels REF ·
    Δ · AC und Werten (YTD, `computed`). Kein Achsenkreuz, keine Gridlines, nur
    der Null-Anker. Fehlt die Referenz, bleibt der AC-Balken allein.
- **Indikator-Farbe der Karten** (`treeStatus`, Standard an, Toggle „Status" in
  der Karten-Gruppe): die Karte bekommt einen **3 px breiten linken Rand** in
  good/bad-Farbe und im Kopf rechts neben der Einheit ein kleines **Δ%-Label**
  in derselben Farbe („+" explizit). Ohne Referenz oder ohne Δ bleibt die Karte
  neutral — ohne Rand, ohne Label. Die Kartenfläche bleibt **weiß** (IBCS),
  Farbe trägt ausschließlich die Abweichung.
- **Vorzeichen-Logik der Karten vereinheitlicht**: Geometrie und Zahl folgen dem
  **angezeigten** Wert (eine Kostenzeile mit `DisplayInvert` steigt, wenn ihr Δ
  steigt), die **Bewertung good/bad** bleibt die rohe aus `variance()` wie in der
  Tabelle. Damit steht nie mehr „+10,3" neben „−9,4 %" auf derselben Karte.
- **Tests**: `test/test.html` bekommt **p9** (Tree · Mini-Brücke · Status an ·
  Teilbaum EBT über `uiState.treeCollapsed` zugeklappt) und **p10** (Tree ·
  Δ-Säulen gegen PY · Teilbaum EBIT zugeklappt); **p8** zeigt jetzt Chevrons,
  Status-Ränder und die Default-Tiefe 2. Der Clipping-Check von `test/shot.js`
  deckt die neuen Karten mit ab. Die Fälle **p1–p7 rendern pixelidentisch** zu
  0.6.0.0 (per Screenshot-Vergleich je Stage verifiziert).

## 0.6.0.0 (2026-08-13) — Treiberbaum-Ansicht (DuPont)

- **Vierte Ansicht „Tree" — IBCS-Werttreiberbaum**: neben Table, Bars und
  Waterfall zeichnet das Visual jetzt den **Formel-Graphen** als DuPont-Baum.
  Die Wurzel ist eine Formel-/KPI-Zeile, ihre `FormulaDef`-Operanden verzweigen
  nach rechts, und der **Operator sitzt als Kreis am Verzweigungspunkt**
  (× ÷ + −). Der Baum wird nicht modelliert, sondern **aus den vorhandenen
  Formeln abgeleitet** — wer `[Net income]/[Net revenue]` schon für die
  Netto-Marge geschrieben hat, bekommt den Treiberbaum ohne ein einziges
  zusätzliches Feld.
- **Neuer Engine-Baustein** `formulaOperands(node, resolve)`: parst
  `FormulaDef` mit dem bestehenden Parser und liefert die referenzierten Zeilen
  in Lesereihenfolge samt verbindendem Operator — rein multiplikativ ⇒ `×`,
  Division ⇒ `÷`, Summen ⇒ `+`, Subtrahend ⇒ `−`, gemischte Formeln je Kante
  (`[a]*[b]+[c]` ⇒ `×`,`×`,`+`). Referenzen lösen wie im Rechenkern per Id und
  danach per **eindeutigem Zeilennamen** auf (`nodeResolver`), unauflösbare
  Referenzen fallen still heraus statt den Baum zu sprengen.
- **Karten wie im IBCS-Vorbild**: weiße Karte (1 px `#D8D6D1`, 4 px Radius),
  Titel fett links, Einheit grau rechts, darin ein **Mini-Säulenchart der
  Monatsreihe** — AC solide `#404040`, PL als breitere **outlined**-Säule
  dahinter (IBCS-Vergleichsnotation), durchgezogene Nulllinie, Werte-Labels
  außerhalb der Säule (bei negativen Werten **unter** der Nulllinie), erste und
  letzte Periode beschriftet (`Jan AC` … `Jun AC·PL`), keine Gridlines.
  Zahlen im Chart mit maximal **drei Stellen** (IBCS UN 1). Liegen keine
  Monatsdaten an, zeigt die Karte stattdessen **AC · PL · PY** als zwei bis drei
  Säulen aus den berechneten Werten (PY grau `#9A9A9A`). KPI-Zeilen erscheinen
  in %, Formelfehler stehen rot in der Karte.
- **Navigation im Baum**: Klick auf eine Formel-Karte macht sie zur neuen
  Wurzel (Zustand `treeRoot` wird wie alle Toolbar-Zustände persistiert und ist
  bookmark-fähig); ein kleines **„↩"** in der Wurzelkarte führt zum
  Standard-Root zurück. Es werden vier Ebenen gleichzeitig gezeigt — tiefer
  geht es per Re-Root. Verbindungen sind Ellbogen-Linien in `#B4B4B4`.
- **Standard-Wurzel**: die letzte Formel-/KPI-Zeile in P&L-Reihenfolge, die
  überhaupt Operanden hat — in der Pharma-Demo also `Net margin`
  (= `Net income` ÷ `Net revenue`). Autoren können im Format-Pane unter
  *Spalten* eine **Wurzelzeile** (Id oder eindeutiger Name) fest vorgeben.
- **Toolbar folgt der Ansicht**: im Tree blendet die Toolbar die für ihn
  bedeutungslosen Gruppen (Spalten-Presets, Δ-Referenz, Perioden, Ebenen,
  Optionen) aus; Ansicht, Einheit und Dichte bleiben. Titelblock, Legende,
  Kommentar-Fußnoten und der IBCS-Footer bleiben unverändert — Kommentare der
  im Baum gezeigten Zeilen werden weiterhin durchnummeriert (①).
- **Tests**: neuer Engine-Testblock für `formulaOperands` (DuPont-Kette
  `ROI = ROS × CT`, `ROS = Ret ÷ Sales`, gemischte und kaputte Formeln,
  Namensauflösung im Sternschema) und neuer Render-Fall **p8** (Tree-Ansicht
  auf den Pharma-Demodaten) in `test/test.html`; der Clipping-Check von
  `test/shot.js` deckt damit auch die Kartenbeschriftungen ab. Die bestehenden
  Fälle rendern unverändert — bis auf den zusätzlichen Toolbar-Knopf „Tree".

## 0.5.0.0 (2026-08-02) — Performance-Paket: Segment-Laden, Fenster-Rendering, Memoisierung

- **Segmentiertes Laden statt harter 30k-Kappung**: die Kategorien nutzen jetzt
  `dataReductionAlgorithm: window` (30.000 Zeilen je Segment) und
  `host.fetchMoreData(true)`. Jedes Segment wird **sofort gerendert**, das
  nächste direkt angefordert — die ersten Ebenen stehen nach dem ersten
  Segment, statt auf den vollständigen Kontenplan zu warten.
- **Ehrliche Lade-Anzeige** (Governance-Kernprinzip: nie stillschweigend
  falsche Zwischensummen): solange Segmente ausstehen, zeigt eine Statuszeile
  „⏳ n Zeilen geladen … Zwischensummen noch unvollständig", jede Summen-,
  Formel- und KPI-Zeile trägt ein „≈" mit Tooltip, und die Fußnoten-Sektion
  führt den Hinweis mit. Sind alle Segmente da, verschwindet der Marker
  rückstandsfrei. Der Zeilenlimit-Warnhinweis erscheint nur noch, wenn der
  Host die Gesamtmenge tatsächlich kappt (`fetchMoreData` abgelehnt).
- **Fenster-Rendering der Tabelle**: ab 300 sichtbaren Zeilen landen nur die
  Zeilen im Scroll-Viewport (+30 Puffer) im DOM, oben und unten tragen zwei
  Platzhalter-Zeilen die Resthöhe; der Scroll-Handler ist per
  `requestAnimationFrame` gedrosselt. Auf-/Zuklappen, Toolbar, Sparklines und
  die Scroll-Position bleiben erhalten; **Kommentar-Fußnoten werden weiterhin
  über alle sichtbaren Zeilen nummeriert**, nicht nur über die gerenderten.
- **Memoisierung**: `parseRows` + `buildModel` laufen nur noch, wenn sich die
  Daten wirklich geändert haben (Fingerprint aus Spalten-Identität, Zeilenzahl,
  erstem/letztem Kategorienwert und Measure-Prüfsummen). Die teuren
  O(Zeilen)-Scans in `render()` (Δ-Maxima, Label-Breiten, Kaskaden-Segmente,
  Balken-Extrema) liegen in zwei Caches, die bei neuem Modell bzw. bei
  Wechsel von Ansicht/Preset/Referenz/Perioden/Einheit/Format invalidieren.
  Toolbar-Klicks parsen weiterhin nie neu.
- **Neuer Perf-Testfall** `npm run test:perf` (`test/perf.js`): 5.000 Konten ×
  12 Monate (Level-Modus, 4 Ebenen, deterministische Werte), misst per
  Playwright Erst-Render und Expand-Rerender und schlägt oberhalb von
  1500 ms / 300 ms fehl; prüft zusätzlich, dass das Fenster-Rendering aktiv
  ist und das Scrollen bis zur letzten Zeile trägt.

Messwerte (5.000 Konten × 12 Monate = 60.000 Zeilen, alle Ebenen aufgeklappt,
`test/perf.js`, Median aus 3 Läufen auf der Build-Maschine):

| Messung                          | 0.4.1.0 | 0.5.0.0 | Faktor |
| -------------------------------- | ------- | ------- | ------ |
| Erst-Render (bis erster Paint)   | 2723 ms |  385 ms |  ~7×   |
| Expand-Rerender                  | 2298 ms |   82 ms |  ~28×  |
| Update mit unveränderten Daten   | 3382 ms |   64 ms |  ~53×  |
| Zeilen im DOM                    |    5032 |      64 |        |

Der allererste (kalte) Lauf vor der Änderung lag bei 5675 ms Erst-Render und
5579 ms Expand — genau das Verhalten aus dem Nutzer-Report.


## 0.4.1.0 (2026-08-02) — Konsistente Blöcke, Toolbar-Kuration, Schrift-Presets, Farben

- **MTD-Block jetzt auch in der Tabelle** (AC · REF · Δ · Δ% aus dem letzten
  Monat der Auswahl) — Perioden-Toggles wirken konsistent über Table,
  Waterfall und Bars (Bars: YTD/FY)
- **Toolbar-Kuration im Format-Pane**: jede Gruppe (Ansicht, Presets,
  Δ-Referenz, Perioden, Einheit, Dichte, Ebenen, Optionen) einzeln
  ein-/ausblendbar — Autoren bestimmen, was Leser umschalten dürfen
- **Schriftgrößen-Presets** HD (kompakt) / Full HD / UHD-Präsentation
  (skaliert Zeilenhöhen, Schrift und Balkengeometrie)
- **Farb-Overrides** für günstige/ungünstige Δ (Color Picker) zusätzlich zu
  den beiden Modi Teal/IBCS-Grün — Corporate-Farben mit dokumentierter
  Abweichung möglich


## 0.4.0.0 (2026-08-02) — Perioden-Blöcke MTD | YTD | FY mit AC&FC-Outlook

- Neue Toolbar-Gruppe **„Perioden"**: MTD, YTD und FY als zu-/abschaltbare
  Blöcke — im Waterfall bis zu **drei Kaskaden-Paare nebeneinander**
  (MTD aus dem letzten Monat der Auswahl, YTD, FY-Ausblick), jeweils mit
  eigenen Δ-Balken und Δ%-Pins
- **FY-Ausblick als AC&FC-Composite** (IBCS: „outlined füllt sich beim
  Materialisieren"): realisierter AC-Anteil solide, FC-Rest schraffiert,
  verglichen gegen PL Gesamtjahr
- MTD-Varianzen rechnen aus der Monatsserie (letzter Monat des Filters);
  PL hat jetzt ebenfalls eine Monatsserie
- Eine gemeinsame Skala über alle Kaskaden-Blöcke (IBCS UN 5.2: gleiche
  Einheit = gleiche Skala) und eine gemeinsame Δ-Skala über alle Blöcke
- FY-Block in Tabelle und Bars respektiert den Perioden-Toggle


## 0.3.2.0 (2026-08-02) — Zeilen-Waterfall als dritte Ansicht

- Neue Ansicht **Waterfall** (klassische IBCS-GuV-Kaskade, zusätzlich zu
  Table und Bars): Referenz-Spalte und AC-Spalte als horizontale
  Zeilen-Wasserfälle — Beiträge floaten auf der laufenden Summe,
  Formelzeilen (Gross profit, EBITDA, …) ankern als volle Balken an der
  Achse und setzen die Kaskade zurück; Kinder kaskadieren innerhalb des
  Eltern-Segments (Aufklappen funktioniert). Daneben Δ-Balken und Δ%-Pins
  gegen die Toolbar-Referenz.
- Szenario-Notation in der Kaskade: AC solide, PY grau, PL outlined,
  FC schraffiert; Assisting Line an der Laufkante; Labels außen
  (Zuwachs rechts, Abnahme links), Summen fett; eine gemeinsame Skala
  für beide Kaskaden-Spalten.


## 0.3.1.0 (2026-08-02) — Struktur-Balken statt Waterfall (CFO-Feedback)

- Die Waterfall-Ansicht ist durch eine **Struktur-Balken-Ansicht** ersetzt
  (IBCS UN 3.4: Struktur auf der vertikalen Achse): je Zeile ein horizontaler
  AC-Balken mit der Referenz (PL outlined / PY grau) dahinter, daneben
  Δ-Balken und Δ%-Pin gegen die Toolbar-Referenz; FY-Block mit schraffierten
  FC-Balken vs. PL. Nutzt dieselbe Hierarchie inkl. Aufklappen/Ebenen-Buttons,
  eine gemeinsame Balken-Skala über alle Zeilen (IBCS: gleiche Einheit =
  gleiche Skala), Werte-Labels außen.
- Persistierter Zustand `view: "waterfall"` migriert automatisch zu `"bars"`.
- Das Waterfall-Modul bleibt im Quellbaum (src/waterfall.ts, ungenutzt) für
  eine mögliche spätere Verdichtungs-Ansicht.


## 0.3.0.0 (2026-08-02) — Sample-Parität: Toolbar, FY-Block, Waterfall, Sparklines

Kompletter Rendering-Neubau nach dem Konzept-Demo (HTML-Sample), Rechenkern
erweitert. Sternschema (L1..Ln) ist der primäre Modus.

- **In-Visual-Toolbar für Report-Leser** (per Format-Pane abschaltbar, Zustand
  bookmark-fähig persistiert): Ansicht Table/Waterfall · Spalten-Presets
  (AC·PY·PL·FC, AC vs Ref, AC·PY·ΔPY, AC·PL·ΔPL, ΔPY%·ΔPL%) · Δ-Referenz ·
  Einheit k/m · Dichte Normal/Compact · Ebenen-Buttons · % vom Umsatz ·
  Nullzeilen ausblenden
- **Zwei Periodenblöcke**: YTD (AC·PY·PL) + FY-Outlook (FC vs PL) mit neuen
  Measure-Slots `FC Gesamtjahr`/`PL Gesamtjahr` (Skalare, first-wins);
  FY-Δ-Balken schraffiert (Minuend FC), Pin-Köpfe outlined — IBCS-Notation
- **Monats-Grain**: neue Rolle „Periode (Monat)" — Werte werden zu YTD
  aggregiert, je Zeile 12M-Sparkline (AC solide, PY dünn grau, FC gestrichelt)
  inkl. Subtotal-Rollup und Formel-Auswertung pro Monat
- **Δ-Achsen kodieren die Referenz** (IBCS): grau = PY, Doppellinie = PL,
  gestrichelt = FC; einheitliche Δ-Skala über alle Zeilen mit Skalen-Hinweis
- **Teal-Abweichung als Default** (#0E8585/#E02B1D, Rot-Grün-sicher) mit
  dokumentiertem Deviation-Hinweis in Legende und Footer; klassisches
  IBCS-Grün per Format-Pane
- **Kommentare**: neue Rolle „Kommentar" → nummerierte Marker ①② an der Zeile
  + Fußnoten-Sektion; Datenqualitäts-Signale (Waisen, Zyklen, Formelfehler)
  erscheinen dort ebenfalls
- **%-vom-Umsatz-Spalte** (Basiszeile automatisch = erste Wurzelzeile,
  per Format-Pane überschreibbar), Konten-IDs klein vor dem Namen,
  Margen-/KPI-Zeilen kursiv mit pp-Deltas
- **Waterfall-Ansicht** derselben Daten (Umsatz → Jahresüberschuss,
  Formelzeilen als Anker, Assisting Lines, IBCS-Szenario-Fills)
- 3 neue Engine-Testblöcke (20 gesamt), Waterfall-Modultest mit
  Geometrie-Checks, neue Render-Testfälle mit Pharma-Demodatensatz


## 0.2.0.0 (2026-08-01) — Sternschema-Modus (Level-Spalten L1..Ln)

Zweiter Eingabemodus für die Hierarchie, wie er im Sternschema üblich ist:

- Neues Field Well **„Ebenen-Spalten (L1..Ln)"** (bis 8 Spalten, Reihenfolge =
  Ziehreihenfolge) als Alternative zu AccountID/ParentID — Parent-Child bleibt
  voll unterstützt und gewinnt, wenn Parent-ID gebunden ist
- Ragged-Regeln (beide): leere tiefere Level → letzte gefüllte Ebene ist das
  Blatt; wiederholter Inhalt (L2 = L1) → Hierarchie endet dort
- Zeilen mit gleichem Pfad werden aggregiert (feineres Fact-Grain); eine
  Aggregat-Zeile (z. B. PY nur auf L1) wirkt als per-Szenario-Fallback
- Formelzeilen referenzieren per eindeutigem **Zeilennamen**
  (`[Umsatzerlöse]+[Betriebsaufwand]`) — funktioniert auch im
  Parent-Child-Modus zusätzlich zur ID
- Synthetische Zwischensummen erben `DisplayInvert`/`VarianceInvert`, wenn
  alle Kinder einheitlich sind (Kostenblock bleibt positiv angezeigt)
- IBCS-Notation unverändert in beiden Modi
- Neue Demo `demoData/guv-demo-levels.csv`, 4 neue Engine-Testblöcke
  (17 gesamt), Render-Testfall p10


## 0.1.1.0 (2026-08-01) — Review-Fixes

Befunde aus einem unabhängigen Code-Review umgesetzt:

- **Rechenkern**
  - Zeilen in Parent-Child-Zyklen (x→y→x) landen jetzt sichtbar im
    Waisen-Bucket statt still zu verschwinden (+ Warnung)
  - Summenzeilen: Eigenwert als **per-Szenario-Fallback**, wenn Kinder für
    ein Szenario keine Daten liefern (z. B. PY nur auf Aggregatsebene)
  - `SignConvention` wirkt jetzt auch auf Subtotals mit Kindern
  - Teilbäume unter Separator-/Formel-Zeilen erzeugen eine Warnung statt
    still aus Summen zu fallen
  - Formel-Fehler propagieren sichtbar zu konsumierenden Formeln
    (`ref [id]: …` statt stilles Leer)
  - Deutsche Zeilentyp-Synonyme (Zwischensumme, Kennzahl, Marge, Trennzeile),
    tolerantere Sign-/Bool-Erkennung („-", „negativ", „wahr", „j")
- **Rendering**
  - Δ-/Δ%-Spaltenbreiten passen sich der breitesten Beschriftung an —
    keine abgeschnittenen Zahlen mehr (Geometrie-Check im Render-Test)
  - k/m-Skalierung und Δ-Balken-Skala über **alle** Zeilen statt nur
    sichtbare — stabil beim Auf-/Zuklappen
  - „Keine Daten für die aktuelle Auswahl" statt Landing Page, wenn Filter
    alles entfernen; Warnungen aggregiert mit Tooltip
- **State**: per Bookmark hereingereichter Expand-Zustand wird übernommen;
  Format-Pane-Änderung der Standard-Ebene greift wieder; Persist-Mechanik
  verklemmt nicht mehr in Read-only-Hosts; State wird gegen das Modell bereinigt
- **Parsing**: String-Measures (DirectQuery), `trim()` auf Schlüsseln,
  NaN-sichere Sortierung, Hinweis bei 30k-Zeilenlimit
- Tests: 6 neue Engine-Testblöcke, Worst-Case-Rendertest (EUR-Rohwerte,
  Skalierung none), SVG-Clipping-Assertion im Screenshot-Harness


## 0.1.0.0 (2026-08-01) — MVP / Phase 1

Erste Version nach Anforderungsdokument „Best-in-Class P&L Standalone Visual",
Umfang F1–F4, F7, F9 + IBCS-Basisnotation + Landing Page.

- Rechenkern (`src/engine.ts`, PBI-frei, unit-getestet):
  - unbalancierte Parent-Child-Hierarchie, Waisen → sichtbarer
    „Nicht zugeordnet"-Bucket
  - Subtotals mit SignConvention, bebuchbare Zwischenknoten
    (eigener Wert + Kinder)
  - Formel-Engine für `FormulaDef` (`[Ref]`, `+ - * /`, Klammern, unäres Minus,
    Dezimalkomma), Formel-auf-Formel, Zirkelbezug- und Parse-Fehler je Zeile,
    Division durch 0 → leer statt Crash
  - Formel-/KPI-Zeilen fließen nie in Eltern-Summen (kein Doppelzählen)
  - Δ/Δ% gegen wählbare Referenz, VarianceInvert, DisplayInvert
- Rendering:
  - IBCS-Tabelle: Szenario-Chips (AC solide, PY grau, PL Rahmen, FC Schraffur),
    fette Summenzeilen mit Ergebnislinie, Einrückung je Ebene
  - Δ-Balken (absolut) und Δ%-Pins mit einer gemeinsamen Skala je Spalte,
    Überlauf-Marker, Labels außerhalb mit explizitem `+`
  - KPI-/Margen-Zeilen in %, Δ in Prozentpunkten, vom EUR-Maßstab entkoppelt
  - Expand/Collapse je Zeile + Ebenen-Buttons, Zustand persistiert
    (bookmark-fähig, übersteht Cross-Filter)
  - 3-zeiliger Titelblock + Message-Zeile, Skalierung Auto/k/m,
    de/en-Zahlenformat aus der Host-Locale, Landing Page, Kontextmenü
- Tooling: Engine-Unit-Tests, Headless-Render-Harness (8 Fälle inkl.
  Datenqualitäts-Edge-Cases), eslint, `pbiviz package`

Bekannte Grenzen (bewusst, siehe README-Roadmap): kein Virtual Scrolling,
kein `fetchMoreData` (Top-30k-Reduktion), Icon ist Platzhalter der KPI Card.
