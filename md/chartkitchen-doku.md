# ChartKitchen byDatenWG — Dokumentation

> Markdown-Fassung von [chartkitchen-doku.html](../chartkitchen-doku.html) · https://datenwgknowledgekitchen.com/chartkitchen-doku.html · generiert mit scripts/build_md.py — bei Abweichungen gilt die HTML-Fassung.

Power-BI-Visual · Enddokumentation

Ein IBCS-inspiriertes Chart-Deck für Power BI: 14 Diagramm-Modi in einem einzigen Visual, mit einheitlicher Szenario-Notation (AC ausgefüllt, PY grau, PL umrandet, FC schraffiert) und mitgedachten Varianzen. Diese Dokumentation führt vom Import über die 14 Modi und die wichtigsten Funktionen bis zur vollständigen Einstellungs-Referenz.

Version · **1.63.0.0** · Stand · **2026-12-22** · IBCS-inspired

## Inhalt

1. [Was ist ChartKitchen?](#intro)
2. [Die Produktfamilie](#family)
3. [Der Start-Hub](#hub)
4. [Schnellstart](#quickstart)
5. [Die 14 Modi](#modes)
6. [ChartKitchen im Einsatz](#inaction)
7. [Funktionen im Detail](#features)
8. [Einstellungs-Referenz](#settings)
9. [FAQ & Troubleshooting](#faq)

## 01 · Was ist ChartKitchen?

**ChartKitchen byDatenWG** ist ein einzelnes Power-BI-Custom-Visual, das 14 Diagramm-Modi vereint — von Säulen, Balken und Linien über Wasserfall- und Brücken-Darstellungen bis zu IBCS-Tabelle (mit Matrix-Variante), KPI-Karten, einem vollständigen GuV-Statement und einem Scatter/Bubble-Plot für Korrelationen. Statt für jede Fragestellung ein eigenes Visual zu wählen, stellst du die Ausrichtung um und behältst dieselbe Notation, Farbwelt und Skalenlogik bei. Für die GuV in der Tiefe gibt es das Schwester-Visual [P&L Statement byDatenWG](../pnl-doku.html) — gleiche Notation, gleicher Start-Hub; wie beide zusammenspielen, zeigt Kapitel 02 „Die Produktfamilie“.

Die Gestaltung ist von den **IBCS®-Prinzipien** (International Business Communication Standards) inspiriert: eine einheitliche Szenario-Notation — **AC** (Ist) ausgefüllt, **PY** (Vorjahr) grau, **PL** (Plan) umrandet, **FC** (Forecast) schraffiert — und Abweichungen, die immer mitgedacht sind: absolute und relative Varianz-Panels stehen automatisch neben oder über dem Basis-Chart. So liest sich jede Grafik nach denselben Regeln, egal welcher Modus.

Diese Anleitung beschreibt den Stand der Version **1.63.0.0**. Gezählt wird wie im Visual selbst: 14 Chart-Typen (seit 1.55 mit „Bestand & Fluss“) — die Matrix ist dabei kein eigener Typ, sondern die Tabelle mit gefüllter Spalten-Rolle; sie bekommt in Kapitel 05 trotzdem eine eigene Karte. Neu seit 1.48: der Start-Hub für den Einstieg (Kapitel 03), die Chart-Vorlagen C01–C13, das Nachladen bis 30.000 Zeilen, Lesezeichen, die die Auswahl wiederherstellen, gesperrte statt stummer Chips, wählbare Leer-Zustände und echter Hochkontrast (Kapitel 07). Seit 1.52 skaliert das Visual nach IBCS 2.0 / ISO 24896 (Kapitel 07, „Skalierung nach IBCS 2.0 / ISO 24896“). Neu in 1.53: die Zeilenstruktur als Datenvertrag über [rowType-Token](#rowtype), negative Werte in beiden Brücken (Kapitel 05) und ein geprüftes [Export-Layout](#export) mit ehrlichen Grenzen im Power-BI-Service (Kapitel 07). Neu in 1.54: sechs weitere Chart-Vorlagen C14 bis C19 (Balkentabellen gegen Plan, waagerechte Kategorie-Brücke, Abweichungs-Scatter, Säulen mit Jahressäule), die Jahressäule mit eigener Skala, Sortierung nach |Δ|, Δ, Δ % oder AC mit fester Rest-Zeile, die Szenario-Notation im Stapel und die Hervorhebung als Ellipse (Kapitel 07). Neu in 1.55: der Chart-Typ [„Bestand & Fluss (Zeit)“](#stockflow) mit der Vorlage C20 für Kasse, Personal und Lager (Kapitel 07). Neu in 1.56: [Stapel-Blöcke mit Zwischensummen](#stackblocks), das [Abweichungs-Panel allein in Small Multiples](#varianceonly), Aggregation über die Zeit und YTD für [Bestand und Fluss](#stockflow), die gestapelte Fläche mit der Vorlage C07, die [kumulierte Linie mit gleitender Jahressumme, Monatssäulen und Abstandsmarkern](#cumline) mit der Vorlage C21 und die [Serienlinien mit Index](#serieslines) mit der Vorlage C22 (Kapitel 07). Neu in 1.57: das [Marimekko](#marimekko) mit der Vorlage C25 und der [Scatter-Zeitpfad mit Quotenstrahlen](#scatterpath) mit der Vorlage C23 und die [Blasen mit Kreissegment und Gesamtblase](#bubbleshare) mit der Vorlage C24 (Kapitel 07). Neu in 1.58: [Pinköpfe in Szenario-Notation](#pinheads) mit feiner FC-Schraffur, die [Abweichungsachse der Tabelle nach Basis](#tableaxis), [schlankere Titel](#paneltitles) bei Scatter und gestapelten Charts, die [gerundete Null](#roundedzero) ohne Vorzeichen in allen Vorlagen und ein ruhiges Raster für die [KPI-Karten](#cards158) (Kapitel 07). Neu in 1.59: die [Ellipse an Einzelelementen](#ellipsetarget) mit der Einstellung „Ellipse um“ und Adressen wie „Dez@Software“, „Süd|Jun“ oder „Σ“ (Kapitel 07). Neu in 1.60: ein gemeinsamer Maßstab mit [Skalen-Höchst-Minimum und Skalen-Measure](#scalesync), [skalierende Kommas im Formatstring und „Dezimalstellen wie Format“](#formatcommas), der [Deckel bei 5.000 Kategorien](#drawcap), neue Optionen für [Small Multiples](#multiples160), [Stapel](#stack160) sowie [Linie, Scatter-Zeitpfad und Jahressäule](#lines160), die Titelzeile „wer“ ([Berichtseinheit](#titlefoot)) und [ruhigere KPI-Karten](#cards160). Karten und Chart-Typen tragen IBCS nicht mehr im Namen ([Kapitel 08](#names160)). Neu in 1.61: [Farben für neutral, Grün/Rot und S/W-Druck, Zahlen- und Zeitstil, Ausreißer kappen, ein Titel-Paket, schmale Verhältniszahlen, CAGR-Pfeil, Durchschnittslinie sowie Quelle und Bereinigung](#welle161). Neu in 1.63: Die Δ-Nadeln zeigen auch in kleinen Kacheln in die richtige Richtung, die Abweichungsbrücke geht mit neuen und entfallenen Kategorien auf, Ist und Forecast im selben Monat stimmen auch bei Kosten, und große Matrizen mit Σ-Zeile zeichnen deutlich schneller. Neu in 1.62: Tooltips nennen die genaue Zahl im Format der Measure, und eine Auswahl ohne Zeilen zeigt [„Keine Daten für die aktuelle Auswahl“](#hub).

## 02 · Die Produktfamilie

ChartKitchen und P&L Statement sind zwei Visuals aus einer Küche: dieselbe Szenario-Notation, dieselbe Bedienung, derselbe Start-Hub. Sie konkurrieren nicht, sie ergänzen sich — ChartKitchen deckt die **Breite** der Diagrammformen ab, P&L Statement die **Tiefe** der Ergebnisrechnung.

### Wofür welches Visual?

Breite · 14 Chart-Modi

#### ChartKitchen byDatenWG

Ein Visual für jede Frage nach Verlauf, Struktur und Zusammenhang — „Wie entwickelt sich …?“, „Wer treibt …?“.

- **Zeitreihen:** Säulen und Linie, die integrierte Brücke PY → AC über die Monate, Forecast schraffiert, YTD per Klick.
- **Strukturen:** Balken, Kategorie-Brücke, Pareto, Dumbbell und Slope, dazu IBCS-Tabelle und Matrix.
- **Scatter & Bubble:** zwei Kennzahlen gegeneinander, mit Quadranten, Trendlinie, Bewegungspfeilen und Play-Modus.
- **KPI-Karten:** Monitoring-Kacheln mit Ampel, Bullet gegen Benchmark und Trend-Sparkline.
- **Small Multiples:** eine Kachel je Region oder Produkt, alle auf derselben Skala, mit Σ- und Top-N-Kachel.

✓ Diese Dokumentation

Tiefe · Tabellen & Statements

#### P&L Statement byDatenWG

Die Ergebnisrechnung Zeile für Zeile — „Was steht in der GuV, und warum weicht sie ab?“.

- **Mega-Table:** die IBCS-Tabellen-Templates T01–T04 sowie 12A, 12G und 12H — Wert-Kaskaden, Δ-Wasserfälle, Pins, Schwellen.
- **Formel-Engine:** Hierarchie, Zwischensummen, Formel- und Margenzeilen direkt aus der Kontendimension (Ebenen-Spalten oder Parent-Child).
- **Werttreiberbaum:** der Formel-Graph als DuPont-Baum mit Mini-Charts auf jeder Karte und Kachel-Zoom je Knoten.
- **Perioden-Blöcke:** Monat · YTD · FY-Ausblick nebeneinander; Leser schalten Spalten, Referenz und Einheit in der Toolbar.
- **Struktur-Bars & Zeilen-Waterfall:** dieselben GuV-Zeilen als Größenbalken oder als Kaskade mit Ergebnisankern.

[Zur P&L-Doku →](../pnl-doku.html#family)

> **Die typische Berichtsseite nutzt beide nebeneinander** — links die GuV aus P&L Statement, rechts ChartKitchen mit Monatsverlauf, Treiber-Brücke oder KPI-Karten. Mit `fixedMax` teilen sie den Maßstab: denselben Betrag in ChartKitchen unter *Skala & Referenzlinie → Skalen-Mindest-Maximum* und im P&L Statement unter *Zahlen → Skalen-Mindestmaximum (Werte)* eintragen — gleiche Beträge ergeben dann gleich lange Balken (IBCS: identische Skalen).

### Gemeinsame Bedienung

Wer eines der beiden Visuals bedienen kann, kann auch das andere: Einstieg, Vorlagen und Darstellung folgen einer gemeinsamen Spezifikation. Die Tabelle nennt, was gleich ist, und wo es im jeweiligen Visual sitzt.

| Gemeinsam | ChartKitchen | P&L Statement |
| --- | --- | --- |
| **Start-Hub** 🚀 Loslegen plus vier Knöpfe: Tour · Vorlagen-Galerie · Demo · Felder erklären — nur im Bearbeitungsmodus. | Tour mit 11 Karten, Demo = Galerie der 14 Chart-Typen, Feld-Intro mit allen 21 Rollen. | Tour mit 7 Karten (echte Mini-Renderings), Demo = Beispiel-GuV, Feld-Intro mit allen 20 Rollen. |
| **Vorlagen als Presets** Galerie nach Zweck; ein Klick setzt alle Schalter, danach ist alles frei. „↺ Zum Template zurück“ stellt den Vorlagen-Stand wieder her. | 24 Chart-Vorlagen C01 bis C25 (ohne C11) in fünf Gruppen; ↺ unten links im Chart. | 19 Templates T01A–12H plus T05A Bilanz/T05B Cashflow und klassische Tabelle in fünf Gruppen; ↺ neben dem Template-Dropdown. |
| **Schriftgröße HD · Full HD · UHD** Leiste unten auf jeder Hub-Seite, rechts daneben „📖 Doku öffnen“. | Speichert *Datenbeschriftungen → Größen-Preset* (im Formatbereich HD · Full HD · UHD; ×1 · ×1,5 · ×2). | Speichert *Stil → Schriftgrößen-Preset* (HD · Full HD · UHD; ×1 · ×1,25 · ×1,6). |
| **Szenario-Notation, Teal als Standard** AC voll, PY grau, PL Rahmen, FC schraffiert; günstige Abweichungen Teal statt Grün — lesbar bei Rot-Grün-Schwäche. | Teal #1E8F9E · Rot #D64541; Farbpreset Blau/Orange. | Teal #0E8585 · Rot #E02B1D; Presets IBCS-Grün und Blau/Orange. |
| **Vier Sprachen** Deutsch, Englisch, Spanisch, Japanisch — folgt der Berichtssprache, auch im Hub. | Formatbereich, Chart-Texte und Hub. | Formatbereich, Toolbar, Statement und Hub. |
| **Dark Mode & Hochkontrast** „Auto“ erkennt dunkle Berichts-Themes; im Hochkontrast tragen Muster statt Farben die Aussage. | *Farben → Erscheinungsbild*. | *Stil → Erscheinungsbild*. |
| **Tastatur** Alle Knöpfe per Tab, Enter oder Leertaste lösen aus, Esc geht eine Ebene zurück bzw. schließt. | Tour: ‹ ›, Pfeiltasten, Pos1/Ende. | Hub: Ziffern 1–4 öffnen die Knöpfe; Tour: ‹ › und Pfeiltasten. |
| **Leser-Landing** Ohne Daten sehen Leser und Exporte eine ruhige Karte ohne Knöpfe; der eigene Leer-Zustand-Text gewinnt. | Seit 1.51.1. | Seit 1.4.1. |

## 03 · Der Start-Hub

Wer ChartKitchen leer auf die Berichtsseite zieht, landet nicht vor einer Fehlermeldung, sondern im **Start-Hub** (seit 1.50, für den Self-Service von Controllern poliert in 1.51 und 1.51.1). Er ist ein Werkzeug für Autoren: Er erscheint nur im Bearbeitungsmodus, solange keine Daten dargestellt werden — oder auf Knopfdruck über ☰ Start. Leser und Exporte sehen ihn nie, und nichts von der Navigation im Hub wird im Bericht gespeichert.

### Die Startseite: Loslegen und vier Knöpfe

Oben stehen der Produktname und die Zeile „Start — womit möchtest du beginnen?“, darunter über die volle Breite der Teal-Knopf **🚀 Loslegen** und vier große Einstiegs-Kacheln:

- **Was kann das Visual?** — eine Feature-Tour in 11 Karten mit Mini-Vorschau: die 14 Chart-Modi in vier Gruppen (Zeitreihen, Struktur, Brücken & GuV, Analyse), Varianz-Panels, Small Multiples, Kommentare, Dark Mode & Hochkontrast, Play & Animation, YTD/Wesentlichkeit/Exceptions sowie Vorlagen & Smart-Start. Blättern mit ‹ ›, den Pfeiltasten oder Pos1/Ende; „Vorlagen öffnen →“ springt in die Galerie, die letzte Karte führt mit „← Zurück zum Start“ heim.
- **Templates** — die Vorlagen-Galerie nach Zweck (siehe unten).
- **Demo ansehen** — die Galerie aller 14 Chart-Typen mit Mini-Vorschau und den je Modus benötigten Feldern; ein Klick wählt den Modus. Bis 1.49 war das die Startseite.
- **Felder erklären** — alle 21 Datenrollen in vier Abschnitten (Pflicht & Achse · Szenarien · Gliederung · Spezial), je mit kurzem Zweck und ✓, sobald gebunden. Dazu zwei Prämissen-Boxen: *Szenario-Notation* (AC voll · PY grau · PL Rahmen · FC schraffiert, gut/schlecht) und *Zeit vs. Struktur* („Zeit läuft horizontal, Struktur vertikal“). Was nicht auf eine Seite passt, blättert mit ‹ n / N ›.

Jede Unterseite trägt oben links die Pille **„← Zurück“**; Esc führt ebenfalls zurück. Alle Knöpfe sind per Tab erreichbar und lösen mit Enter oder Leertaste aus. Dark Mode und Hochkontrast gelten auch im Hub.

### Die Vorlagen-Galerie nach Zweck

Die 19 Chart-Vorlagen (Kapitel 07) stehen als Kacheln mit Vorschau in fünf Gruppen. Jede Kachel nennt den Zweck in Finance-Sprache, darunter eine Nutzen-Zeile; die C-Nummer steht als kleines Badge in der Vorschau. Gruppen, die nebeneinander passen, teilen sich eine Reihe; bei wenig Platz blättert die Galerie reihenweise.

| Gruppe | Vorlage | Kachel-Titel | Nutzen-Zeile |
| --- | --- | --- | --- |
| **Zeitverlauf** | C01 | Säulen gestapelt nach Segment | Umsatzmix je Monat |
|  | C07 | Gestapelte Fläche über die Zeit | Mix der Segmente mit Summenlinie |
|  | C03 | Säulen mit Vorjahres-Abweichung | Monatsbericht AC vs. PY |
|  | C19 | Säulen gegen Plan mit Jahr | Monate AC/FC gegen PL, Jahr eigene Skala |
|  | C05 | Integrierte Jahresbrücke | PY → AC/FC über die Monate |
|  | C08 | Linie für lange Reihen | Wochen- oder Tagestrend vs. PY |
|  | C20 | Bestand und Fluss | Kasse, Personal oder Lager im Verlauf |
| **Struktur** | C02 | Balken gestapelt nach Segment | Kostenstruktur je Bereich |
|  | C04 | Balken mit Plan-Abweichung | Regionen oder Produkte AC vs. PL |
|  | C06 | Treiber-Brücke je Kategorie | Welche Bereiche erklären ΔPY? |
|  | C17 | Treiber-Brücke waagerecht | Viele Einheiten: PY → AC je Zeile |
| **Rangfolgen gegen Plan** | C14 | Balkentabelle nach ΔPL | Wer liegt am weitesten über Plan? |
|  | C15 | Balkentabelle nach ΔPL % | Relative Rangfolge gegen Plan |
|  | C16 | Balkentabelle nach AC | Größte Einheiten, Plan daneben |
| **Korrelation** | C09 | Streudiagramm mit Quadranten | Umsatz vs. Marge je Kunde |
|  | C10 | Blasendiagramm | Plus Volumen als Blasengröße |
|  | C18 | Abweichungs-Scatter | ΔPY % gegen ΔPL % je Produkt |
| **Brücken & Mehrfach** | C12 | Wasserfall / GuV-Brücke | Umsatz → EBIT in Stufen |
|  | C13 | Small Multiples | Ein Chart je Region, gleiche Skala |

- **Klick = anwenden.** Die Kachel schreibt dasselbe wie das Dropdown im Formatbereich — die Vorlage und alle ihre Einstellungen in einem Speichervorgang. Die aktive Vorlage trägt „✓ aktiv“ und einen kräftigen Rahmen; ein erneuter Klick darauf wendet sie noch einmal an.
- **Ohne Felder** wird die Wahl gespeichert („✓ C03 gespeichert — wird aktiv, sobald Felder gebunden sind“) und greift beim Binden. Braucht eine Vorlage ein weiteres Feld (Stack-Serie, Blasengröße, Small Multiples), nennt die Kachel es.
- **Im Overlay** (über ☰ Start) wendet ein Klick die Vorlage an und schließt das Overlay, damit du das Ergebnis sofort siehst.

### 🚀 Loslegen — die ersten drei Minuten

Der hervorgehobene Knopf öffnet eine geführte Checkliste. Die Häkchen gehen live mit, gespeichert wird davon nichts.

1. **Felder binden** — ✓ je Rolle: Ist (AC) ist Pflicht, Kategorie, Vorjahr (PY) und Plan (PL) sind empfohlen; ein Hinweis zeigt, wo die Feldbereiche sitzen.
2. **Template wählen** — Sprung in die Vorlagen-Galerie; ✓, sobald eine Vorlage gesetzt ist.
3. **Feinschliff** — Vergleich & Abweichung, ChartKitchen-Titel und Größen-Preset.

### Die untere Leiste: Schriftgröße und Doku

Jede Hub-Seite — Start, Loslegen, Tour, Vorlagen, Demo, Felder — endet in derselben Leiste:

- **Aa · HD · Full HD · UHD** — drei Pillen, die aktive Teal gefüllt, daneben der Hinweis „Schriftgröße — HD für Laptops · Full HD für Monitore · UHD für Beamer & 4K“. Ein Klick speichert sofort das Größen-Preset (HD ×1, Full HD ×1,5, UHD ×2) und zeichnet den Hub in der neuen Größe; im Overlay erscheint der Chart beim Schließen in der neuen Größe.
- **📖 Doku öffnen** — rechts als umrandete Pille: öffnet diese Seite im Browser, bei deutscher Berichtssprache die deutsche, sonst die englische Fassung. Seit 1.60 lässt sich der Knopf in der Karte Leer-Zustand mit „Doku-Knopf im Start-Hub“ ausblenden.
- Darunter steht mittig die Signatur „made by Daten-WG“.

### Mit Daten: ☰ Start und ↺ Zum Template zurück

- **☰ Start** sitzt im Bearbeitungsmodus unten links über dem fertigen Chart — dezent halb transparent, beim Überfahren oder per Tab-Fokus voll sichtbar. Liegt dort Text des Charts (etwa die erste Achsenbeschriftung), rückt die Chip-Leiste eine Stufe nach oben. Der Knopf öffnet denselben Hub als Overlay; der Chart wird darunter nur verborgen, „✕ Schließen“ oder Esc zeigt ihn exakt wie vorher.
- **↺ Zum Template zurück** erscheint daneben, sobald eine Vorlage gesetzt ist und eine ihrer Einstellungen davon abweicht. Ein Klick stellt den Vorlagen-Stand wieder her, alle anderen Einstellungen bleiben. Wer die Änderungen behalten will, stellt die Vorlage im Formatbereich auf „Aus“.

### Was Leser sehen

Leser im Lesemodus und Exporte (PDF, PowerPoint, Abos) sehen weder Hub noch Chips noch Leiste. Hat das Visual für sie keine Daten, zeigt es seit 1.51.1 eine **ruhige Landing-Karte**: den Produktnamen, darunter „Dieses Visual hat noch keine Daten — Felder werden im Bearbeitungsmodus gebunden.“ und drei statische Mini-Schemata — keine Knöpfe, keine Pillen, kein Doku-Link. Hast du in der Karte *Leer-Zustand* einen eigenen Titel oder Text hinterlegt, stehen diese an ihrer Stelle (dann ohne Schemata). Dieselbe Regel gilt im Schwester-Visual P&L Statement.

Sind Felder gebunden, liefert die Auswahl aber keine Zeilen (ein Filter oder Slicer ohne Treffer), zeigt das Visual seit 1.62 im Lese- und im Bearbeitungsmodus nur den Satz **„Keine Daten für die aktuelle Auswahl“**, ohne Hub, ohne Galerie und ohne Schemata. Ein eigener Titel oder Text aus der Karte *Leer-Zustand* hat auch hier Vorrang. Tooltips und Screenreader nennen seit 1.62 die Werte im Format der Measure, ohne die Einheit der Beschriftung: aus zweimal „0,8M“ werden 820.000 und 771.000.

> Es geht auch ohne Hub: *Leer-Zustand → Leer-Zustand im Bearbeitungsmodus* bietet die Demo-Galerie (Verhalten bis 1.49), das Feld-Intro oder eine eigene Nachricht (Kapitel 07, „Leer-Zustand“). Visuals unter 300 × 220 px zeigen auch beim Bearbeiten die Demo-Galerie statt des Hubs. Für PBIR-Autoren: `emptyState.mode = "demo"` stellt die alte Galerie wieder her.

## 04 · Schnellstart

### 1 · Visual importieren

1. Lade die Datei [`chartkitchen-byDatenWG-latest.pbiviz`](../downloads/chartkitchen-byDatenWG-latest.pbiviz) herunter (Endung `.pbiviz`); der Link liefert immer die aktuelle Version, derzeit 1.63.0.0.
2. In Power BI Desktop: im Bereich *Visualisierungen* auf *… (Weitere Optionen)* → *Visual aus Datei importieren* klicken und die `.pbiviz` auswählen.
3. Das ChartKitchen-Icon erscheint im Visualisierungsbereich. Ziehe es auf die Berichtsseite.

### 2 · Minimal-Setup

1. Weise der Rolle **Kategorie** deine Achse zu — eine Zeitachse (Monate, Quartale) oder eine Struktur (Regionen, Produkte, Konten).
2. Weise der Rolle **Ist (AC)** deine Hauptkennzahl zu. Mit nur diesen beiden Feldern zeichnet das Visual bereits Säulen mit Beschriftung, Titel und Σ-Kopfzeile.
3. Solange Felder fehlen, zeigt ChartKitchen im Bearbeitungsmodus den **Start-Hub** (Kapitel 03): „🚀 Loslegen“ führt mit Häkchen durch Felder, Vorlage und Feinschliff, „Templates“ setzt eine Chart-Vorlage mit einem Klick, „Demo ansehen“ zeigt die Kachel-Galerie aller Modi mit den je Modus benötigten Feldern.

### Feldrollen

| Feldrolle | Typ | Wofür |
| --- | --- | --- |
| Kategorie | Gruppierung | Zeitachse (Monate) oder Struktur (z. B. Länder, Produkte). Eine zweite Kategorie bildet eine Hierarchie in der Tabelle — seit 1.47 klappt sie dort automatisch zum Zeilenbaum auf. Seit 1.41 optional: ohne Kategorie rendert das Visual eine einzelne KPI-Kachel mit dem Namen der AC-Measure. |
| Ist (AC) | Kennzahl | Ist-Wert — die Hauptkennzahl, ausgefüllt gezeichnet. Pflichtfeld. |
| Vorjahr (PY) | Kennzahl | Vorjahreswert, grau gezeichnet. Basis für die ΔPY-Varianz-Panels. |
| Plan / Budget (PL) | Kennzahl | Plan- oder Budgetwert, als Umriss gezeichnet. Basis für die ΔPL-Varianz-Panels. |
| Forecast (FC) | Kennzahl | Forecast-Wert — wird automatisch schraffiert dargestellt. |
| Benchmark (BM) | Kennzahl | Vergleichswert je Kategorie (z. B. Marktdurchschnitt, Ziel) — als Querstrich-Marker; Basis für die KPI-Karten-Ampel und das Bullet. |
| FC Vormonat (Revision) | Kennzahl | Forecast des vorherigen Zyklus — als Abweichungsbasis wählbar (FC-Revision: was hat sich seit dem letzten Forecast verschoben?). |
| Linie (Kombi) | Kennzahl | Zweite Kennzahl als Linie über den Säulen (z. B. Marge %) mit eigener Skala rechts. Nur im Columns-Modus. |
| Stack-Serie (Gestapelt) | Gruppierung | Feld gefüllt = Säulen/Balken stapeln sich nach dieser Serie (AC je Serie, mit Legende und Summen-Label). |
| Spalten (Matrix) | Gruppierung | Nur Tabelle: pivotiert die Werte in Spaltengruppen (z. B. Quartal → Monat, max. 2 Ebenen) — mit klappbarer Spalten-Hierarchie wie in der Power-BI-Matrix. |
| Filter-Info (Fußzeile) | Kennzahl | Text-Measure mit dem aktuellen Filterkontext (z. B. via CONCATENATEX/SELECTEDVALUE) — erscheint als zweite Fußzeile, wenn die Filter-Fußzeile aktiv ist. |
| Kommentare | Kennzahl | Text-Measure: Kategorien mit Kommentar bekommen einen nummerierten Marker, der Text steht im Tooltip und in der Kommentarliste. |
| Small Multiples | Gruppierung | Teilt das Chart in kleine Kacheln pro Gruppe — mit identischer Skalierung (IBCS Small Multiples). |
| Waterfall-Typ (rowType) | Gruppierung | Zeilenstruktur als Token je Zeile (Wasserfall, GuV-Statement, Tabelle): Ergebniszeile (`total`, früher „sum“), Bewegung („delta“), Margenzeile (`pct`) und Flags wie `exclude`, `hide`, `davon`, `invert`, `emphasize`, `graphic` — kombinierbar, z. B. `davon \| exclude`. Seit 1.55 dazu `stock`, `inflow`, `outflow` für den [Bestand-Fluss-Modus](#stockflow). Dieselbe Spalte speist das [P&L Statement](../pnl-doku.html). Token-Tabelle: [Kapitel 07](#rowtype). |
| Forecast-Flag (0=Ist · 1=FC · 2=vorläufig) | Gruppierung | Alternative zur FC-Measure: eine 1/0-Spalte — Zeilen mit 1 werden als Forecast (schraffiert) dargestellt, die AC-Measure läuft durch. |
| X-Achse (Scatter) | Kennzahl | Nur Scatter/Bubble (seit 1.47): Kennzahl für die X-Achse — die Y-Achse bleibt AC. |
| X-Achse VJ (Scatter) | Kennzahl | Nur Scatter/Bubble, optional (seit 1.48, max. 1 Feld): Vorjahreswert zur X-Achse. Mit Vorjahr (PY) und aktivierten Bewegungspfeilen zeigen die Pfeile echte 2D-Bewegungen von (X-VJ, PY) zur AC-Position — ohne dieses Feld bewegt sich nur die Y-Achse. |
| Blasengröße | Kennzahl | Nur Scatter/Bubble, optional: skaliert die Punktfläche proportional zum Wert (3–22 px) — aus dem Scatter wird ein Bubble-Chart. |
| Blasengröße VJ | Kennzahl | Nur Scatter/Bubble, optional (seit 1.55, max. 1 Feld): Vorjahreswert der Blasengröße. Mit Vorjahr (PY, Y-Lage) und optional „X-Achse VJ“ bekommt jede Kategorie eine eigene PY-Blase in PY-Grau mit eigener Größe hinter der AC-Blase (Portfolio-Blatt 10D); beide Jahre teilen eine Größenskala. |
| Blasenanteil | Kennzahl | Nur Scatter/Bubble mit Blasengröße, optional (seit 1.57, max. 1 Feld): unser Teil jeder Blase, gezeichnet als Kreissegment ab 12 Uhr im Uhrzeigersinn (Blätter 10E, 10G); als Wert in der Einheit der Blasengröße oder als Quote 0 bis 1 („Blasenanteil als“). |
| Trend (Zeit) | Gruppierung | Nur KPI-Karten (seit 1.47): ein Zeitfeld macht jede Karte zur Zeitreihe mit Mini-Chart (Sparkline oder Säulen). Andere Modi ignorieren die Rolle und aggregieren die Zeilen. |
| Skalen-Maximum (Measure) | Kennzahl | Optional, seit 1.60: ein Wert für das ganze Visual (es gilt der größte Wert der Abfrage), etwa der größte Wert aller Visuals der Seite über `ALLSELECTED`. Wirkt wie das Skalen-Mindest-Maximum und hat Vorrang vor der Zahl im Formatbereich; die Skala folgt dann den Slicern. Gebunden, aber leer oder nicht positiv = automatisch. Siehe [Gemeinsamer Maßstab](#scalesync). |
| Abweichungs-Skalen-Maximum (Measure) | Kennzahl | Optional, seit 1.60: wie Skalen-Maximum, für die absoluten Abweichungs-Panels; wirkt wie das Abweichungs-Mindest-Maximum und hat Vorrang vor dieser Zahl. |

![Demo-Galerie (im Start-Hub unter „Demo ansehen“, bis 1.49 die Startseite): Kachel-Übersicht aller Modi mit den je Modus benötigten Feldern — ein Klick wählt den Modus.](../doku-assets/feature-landing.png)

### 3 · Erster Vergleich mit PY

1. Füge der Rolle **Vorjahr (PY)** die entsprechende Kennzahl hinzu. Sofort erscheinen über dem Basis-Chart die Varianz-Panels *ΔPY absolut* und *ΔPY %* — grün, wenn besser, rot, wenn schlechter.
2. Für einen Plan-Vergleich bindest du zusätzlich **Plan / Budget (PL)**; über *Chart → Abweichungsbasis* wählst du, wogegen die Panels rechnen (Auto nimmt PL, sonst PY).
3. Von hier aus änderst du über *Chart → Chart-Typ* den Modus — seit 1.45 ist die Chart-Karte die erste Karte im Formatbereich. Alle folgenden Kapitel bauen darauf auf.
4. Abkürzung: Eine Chart-Vorlage setzt Modus, Basis und Panels in einem Schritt — etwa *C03 · Säulen + Varianzen (PY)* unter Chart → Chart-Vorlage oder per Klick in der Vorlagen-Galerie des Start-Hubs.

## 05 · Die 14 Modi

ChartKitchen zählt 14 Chart-Typen. Die Demo-Galerie im Start-Hub zeigt die folgenden 13; der vierzehnte, „Bestand & Fluss (Zeit)“ (seit 1.55), steht im Abschnitt [Bestand und Fluss über die Zeit](#stockflow). Die Matrix ist dabei kein eigener Typ, sondern die Tabellen-Variante mit gefüllter Spalten-Rolle; sie wird hier als Karte 07b beschrieben.

### 01 · Säulen

![Säulen (Zeitreihe): AC gegen PY als überlagerte Säulen, darüber die Varianz-Panels ΔPY absolut und ΔPY in Prozent.](../doku-assets/mode-columns.png)

![So sieht es in Power BI Desktop aus: Säulen-Modus mit vier gestapelten Varianz-Panels — ΔPL %, ΔPL, ΔPY % und ΔPY — über den AC-Säulen; die Forecast-Monate ab Juli sind schraffiert. Aufnahme vor 1.58.](../doku-assets/pbi/pbi-columns.png)

Der Standard für Zeitreihen: Monate oder Quartale als Säulen, AC ausgefüllt, PY grau (oder als Dreieck, wenn zusätzlich PL gebunden ist). Über den Säulen liegen die Varianz-Panels ΔPY absolut und in Prozent. Nimm diesen Modus, wenn die Zeitachse überschaubar ist (bis etwa 24 Punkte) und die Abweichung je Periode zählt.

### 02 · Balken

![Balken (Struktur): Produkte nach AC absteigend, mit seitlichen ΔPY- und ΔPY-%-Panels zur Abweichungslesung.](../doku-assets/mode-bars.png)

Für Strukturvergleiche ohne Zeitbezug — Produkte, Regionen, Konten. Die Kategorien stehen als waagerechte Balken untereinander, standardmäßig nach AC absteigend, mit seitlichen ΔPY- und ΔPY-%-Panels. Ideal, wenn Kategorienamen lang sind oder es viele Ausprägungen gibt.

### 03 · Linie

![Linie (viele Datenpunkte): AC solide, PY dünn und grau, plus gleitender 6-Perioden-Durchschnitt für den Trend.](../doku-assets/mode-line.png)

![So sieht es in Power BI Desktop aus: Linien-Modus über das Geschäftsjahr: AC durchgezogen, PL gestrichelt und der Forecast-Abschnitt abgesetzt, darüber die Panels ΔPL und ΔPL % je Monat. Aufnahme vor 1.58.](../doku-assets/pbi/pbi-line.png)

Für lange Zeitreihen mit vielen Datenpunkten (Wochen, Tage), bei denen Säulen zu dicht würden. Alle absoluten Linien haben dieselbe Stärke: AC dunkel, PY hellgrau, PL hohl, nur FC gestrichelt; optional ein gleitender Durchschnitt über N Perioden für den Trend. Der Fokus liegt auf Verlauf und Wendepunkten, nicht auf der Einzelperiode.

### 04 · Wasserfall

![Wasserfall: GuV-Kaskade von Umsatz zu EBIT, Summenzeilen als volle Säulen, Delta-Zeilen als schwebende Brückenglieder.](../doku-assets/mode-waterfall.png)

Die klassische GuV-Kaskade: über die Rolle „Waterfall-Typ“ (sum/delta) werden Zwischensummen als volle Säulen und Bewegungen als schwebende Brückenglieder gezeichnet — von Umsatz bis EBIT. Auch als reine Basis→AC-Brücke nutzbar. Nimm ihn, wenn sich ein Ergebnis additiv aus Beiträgen zusammensetzt.

### 05 · Integrierte Brücke

![Integrierte Brücke: PY-Totalsäule links, ΔPY-Kaskade mit Monatssäulen, gestapelte AC+FC-Totalsäule rechts.](../doku-assets/mode-intwaterfall.png)

Die Jahresbrücke: links die PY-Totalsäule, in der Mitte die ΔPY-Kaskade über die Monate, rechts die gestapelte AC+FC-Totalsäule. Sie beantwortet „Wie kommen wir vom Vorjahr zum aktuellen Stand?“ über die Zeit. Braucht PY oder PL als Basis. **Negative Werte (seit 1.53):** Verlustmonate hängen unter der Nulllinie. Liegt ein Anker oder ein Kaskadenstand unter null (Vorjahresverlust → Gewinn, Kostenreihe als negative Beträge), bekommt die Kaskade eine eigene sichtbare Nulllinie: die Anker stehen als volle Balken nach oben oder unten, die Stufen schweben in echter Höhe — auch eine Stufe, die die Null kreuzt (+2 → −5 → −3). Die Monatssäulen stehen dann in einem eigenen Streifen darunter (Split-Layout). „Anker kürzen“ schneidet nie über die Null hinweg; bei rein negativen Brücken wird der Schnitt unter die Nulllinie gespiegelt.

### 06 · Kategorie-Brücke

![Kategorie-Brücke: PY-Zeile oben, je Treiber ein AC-PY-Balken plus Kaskadenglied und ΔPY-%-Pin, AC-Zeile als Überleitung unten.](../doku-assets/mode-catbridge.png)

![So sieht es in Power BI Desktop aus: Struktur-Brücke nach Ländern: PL- und PY-Referenzzeile oben, ein AC-Balken je Land, rechts die ΔPL-Kaskade mit ΔPL-%-Pins und die AC-Summe unten.](../doku-assets/pbi/pbi-bridge-structure.png)

Die Treiber-Brücke über Kategorien: PY-Zeile oben, je Treiber ein AC-PY-Balken plus Kaskadenglied und ΔPY-%-Pin, AC-Zeile als Überleitung unten. So sieht man auf einen Blick, welche Kategorie die Gesamtabweichung treibt. Der größte Treiber wird automatisch mit einer Notiz markiert. Seit 1.47 ist die Ausrichtung wählbar (Chart → Brücke): „Automatisch“, „Balken“ (wie bisher) oder „Säulen“ — eine vertikale Säulen-Kaskade vom PY-Anker über die Treiber zu AC, mit Δ%-Pins oben. **Negative Werte (seit 1.53):** Bei rein negativen Summen (etwa einer Kostenreihe als negative Beträge) liegt die Nulllinie rechts (Balken) bzw. oben (Säulen), die Beschriftungen stehen außen, die Färbung folgt der Vorzeichen-Logik, und „Invertieren“ wirkt wie gewohnt. Läuft die Kaskade durch die eigenen Balken einer Zeile, zeigt diese Zeile Balken oben und Stufe unten statt übermalter Balken. Mit Small Multiples und „Gleiche Skala“ bestimmt eine negative Kachel die gemeinsame Nulllinie aller Kacheln.

### 07 · Tabelle

![Tabelle: flache Wertetabelle mit AC-PY-Balken, ΔPL-Balkenspalte, ΔPL-%-Pins und Σ-Total-Zeile.](../doku-assets/mode-table.png)

![So sieht es in Power BI Desktop aus: Tabelle nach Ländern: AC-PY-PL-Balken je Zeile, eine eigene ΔPL-Balkenspalte, ΔPL-%-Pins und die Σ-Gesamt-Zeile unten. Aufnahme vor 1.58.](../doku-assets/pbi/pbi-table.png)

Die flache IBCS-Wertetabelle: je Zeile der AC-PY-Balken, eine ΔBasis-Balkenspalte, ΔBasis-%-Pins und eine Σ-Gesamtzeile. Sie verbindet Zahlengenauigkeit mit IBCS-Grafik in der Zelle und ist die Grundlage für Hierarchien, Ergebnis-/Skip-Zeilen und die Matrix. Ideal für board- und drucktaugliche Kennzahlenblätter. Mehrere Kategorie-Felder klappen seit 1.47 automatisch als Zeilenbaum auf (Schalter „Hierarchie automatisch aufklappen“, Standard an).

### 07b · Matrix

![Matrix: Zeilen-Kategorien gegen die Spaltenhierarchie Quartal→Monat, zugeklappt zu Quartals-Blöcken mit Σ, ΔPY und ΔPY-% rechts.](../doku-assets/mode-matrix.png)

![So sieht es in Power BI Desktop aus: Matrix mit der Hierarchie Kategorie→Produkt und gleich vier Abweichungsspalten — ΔPL, ΔPL %, ΔPY und ΔPY % — je mit Balken bzw. Pins, plus Σ-Gesamt.](../doku-assets/pbi/pbi-matrix-ytd.png)

Die Tabellen-Variante mit gefüllter Spalten-Rolle (kein eigener Chart-Typ): Zeilen-Kategorien gegen eine Spaltenhierarchie (z. B. Quartal → Monat, max. 2 Ebenen), je Block Wert und ΔBasis, rechts ein fixierter Σ-Block. Spaltengruppen lassen sich auf- und zuklappen, breite Matrizen horizontal scrollen. Für Kennzahlen über zwei Dimensionen gleichzeitig.

### 08 · Pareto

![Pareto: AC-Säulen absteigend mit kumulierter Prozentlinie und 80-%-Referenzmarke für die ABC-Analyse.](../doku-assets/mode-pareto.png)

Die ABC-Analyse: AC-Säulen absteigend mit kumulierter Prozentlinie und 80-%-Referenzmarke. Man erkennt sofort, welche wenigen Kategorien den Großteil ausmachen. Nimm ihn für Sortiments-, Kunden- oder Fehlerursachen-Analysen.

### 09 · Dumbbell

![Dumbbell: je Kategorie PY- und AC-Punkt, der farbige Verbinder zeigt Richtung und Größe der Veränderung.](../doku-assets/mode-dumbbell.png)

![So sieht es in Power BI Desktop aus: Dumbbell als Small Multiples je Land: je Produkt ein PL- und ein AC-Punkt, der Verbinder zeigt die Veränderung PL→AC.](../doku-assets/pbi/pbi-dumbbell.png)

Vorher/Nachher je Kategorie als Punktpaar: ein PY- und ein AC-Punkt, der farbige Verbinder zeigt Richtung und Größe der Veränderung. Ruhiger als zwei Balkenreihen, wenn nur zwei Szenarien verglichen werden. Braucht AC und PY/PL je Kategorie.

### 10 · Slope

![Slope: Rangwechsel zwischen zwei Zeitpunkten, PY links und AC rechts, Steigung und Farbe je Kategorie.](../doku-assets/mode-slope.png)

![So sieht es in Power BI Desktop aus: Slope-Modus je Produkt: PY links, AC rechts, jede Linie ein Land — Steigung und Farbe zeigen Auf- und Absteiger auf einen Blick.](../doku-assets/pbi/pbi-slope.png)

Rangwechsel zwischen zwei Zeitpunkten: PY links, AC rechts, je Kategorie eine Linie — Steigung und Farbe zeigen Auf- und Absteiger. Ideal, um Positionsverschiebungen in einem Ranking zu erzählen. Braucht AC und PY/PL je Kategorie.

### 11 · KPI-Karten

![KPI-Karten: je Kennzahl eine Kachel mit AC-Wert, ΔPL- und ΔPY-Zeilen sowie einer Mini-Brücke PL→Δ→AC.](../doku-assets/mode-cards.png)

KPI-Kacheln fürs Monitoring: je Kennzahl eine Karte mit großem AC-Wert, ΔPL- und ΔPY-Zeilen und einer Mini-Brücke PL→Δ→AC. Optional mit Status-Ampel, Hintergrund-Färbung und Bullet gegen die Benchmark. Für Überblicks-Seiten und Kontrollraum-Wände. Mit einem Zeitfeld in der Rolle „Trend (Zeit)“ wird jede Karte zur Zeitreihe — Sparkline mit PY-Geisterlinie oder nullbasierte Säulen, Kartenwert „Letzter Wert“ oder „Summe“ (seit 1.47).

### 12 · GuV-Statement

![GuV-Statement: Ergebnisrechnung mit Summen-, Delta- und Margen-Zeilen, PY-/AC-Kaskadenspalten und ΔPY plus ΔPY-%-Pins.](../doku-assets/mode-pnl.png)

![So sieht es in Power BI Desktop aus: GuV-Statement für zwei Gesellschaften nebeneinander: Zeilentypen Summe, Delta und Marge (Pp), die AC&FC-Kaskadenspalte sowie ΔPY und ΔPY %.](../doku-assets/pbi/pbi-pnl.png)

Das vollständige GuV-Statement: Ergebnisrechnung mit Summen-, Delta- und Margen-Zeilen, PY-/AC-Kaskadenspalten und ΔPY plus ΔPY-%-Pins. Ebenen (nur Zwischensummen / alle Positionen) und Ansichten (AC / AC+FC / PL) sind per Button umschaltbar. Der Abschluss-Modus für die formale Berichterstattung. Braucht PY (oder PL) als Referenz.

### 13 · Scatter / Bubble (Korrelation)

Der Korrelations-Modus (neu in 1.47): jede Kategorie als Punkt, Y-Achse = AC, X-Achse = die neue Rolle „X-Achse (Scatter)“; mit gefüllter Rolle „Blasengröße“ wird daraus ein Bubble-Chart (Punktfläche proportional, 3–22 px). Quadranten-Linien lassen sich auf Mittelwert oder Median legen — gesetzte Referenzlinien (auch die neue X-Referenzlinie) übersteuern sie. Die Achsen zeigen maximal 5 runde Ticks mit der Einheit im Achsentitel; Labels weichen Kollisionen automatisch aus (hervorgehobene Kategorien vor größten Blasen vor Extrempunkten). Optional färbt eine Status-Färbung die Punkte nach ΔPY/ΔPL inklusive Wesentlichkeitsschwelle. Hervorhebung (EMPHASIZE), FC-Schraffur, Kommentare, Crossfilter, Dark Mode und Hochkontrast funktionieren wie in den übrigen Modi.

Seit 1.48 ist der Modus deutlich ausgebaut: Ein Feld in der Small-Multiples-Rolle erzeugt jetzt echte Scatter-Kacheln mit gemeinsamer X/Y-Skala — Quadranten-Linien, Referenzlinien und Blasenskala gelten für alle Kacheln gleich; die Σ- und die Top-N-Rest-Kachel sind im Scatter bewusst aus (keine Summen über Quoten). Die Punkt-Färbung „Nach Gruppe/Serie“ nutzt sechs gedeckte Farben ohne Rot und Grün (die bleiben für gut/schlecht reserviert) und zeigt eine Legende oben — ab der 7. Gruppe mit „+n weitere“. Die neue Rolle „X-Achse VJ (Scatter)“ macht aus den PY→AC-Bewegungspfeilen echte 2D-Bewegungen. Und der Play-Modus (Rosling-Animation) macht die Kategorie zur Zeitachse: je Frame ein Punkt pro Serie, die laufende Periode steht als großes Wasserzeichen im Hintergrund, ohne Abspielen zeigt der Chart die letzte Periode — nur für die einzelne Punktwolke, nicht bei Kacheln. Dazu kommen Trendlinie mit R²-Label, Größen-Legende, Punktformen je Gruppe, Quadranten-Ecklabels, fixierbare Achsen und Log-Skalen (Einstellungs-Referenz, Kapitel 08).

Seit 1.55 trägt der Modus die Portfolio-Blätter 10A, 10B und 10D: Der Wert der Blasengröße steht auf Wunsch in der Blase (Schrift hell oder dunkel nach Kontrast; passt er nicht, steht er hinter dem Namen, die Namen rücken über die Blase; ohne Namen steht er allein neben der Blase). Der größte Radius ist frei wählbar (statt fest 22 px, gedeckelt auf ein Fünftel der kleineren Plotkante), die Deckkraft der Blasen ebenso (100 % = deckend wie in 10A). Große Blasen dürfen über die Achse ragen, bleiben aber im Visual: Wo eine Blase hinausragen würde, rückt die Plotfläche ein. Die sechs Gruppenfarben lassen sich einzeln setzen, etwa Orange für neue Geschäftseinheiten. Die neue Rolle „Blasengröße VJ“ zeichnet zum Vorjahr eine eigene graue Blase mit eigener Größe hinter die AC-Blase, Legende ● PY ● AC. „Hervorhebung als Farbe“ füllt hervorgehobene Einheiten (z. B. Zukäufe) in einer wählbaren Farbe statt eines Rings, mit eigenem Legendeneintrag. Rezept für 10A: Vorlage C10, Serie = Geschäftsart, Punktfarbe „Nach Gruppe/Serie“, Quadranten aus, Größenlegende aus, Achsen X 0 bis 1 und Y 0 bis 1,25, X-Referenzlinie 0,5 (Mittellinie), Wert der Blasengröße an, max. Radius 85, Deckkraft 100, Gruppenfarbe 2 Orange; 10B ebenso mit Deckkraft 60; 10D mit Vorjahr, X-Achse VJ und Blasengröße VJ, Punktfarbe einfarbig, Größenlegende aus, X-Referenzlinie 0,5, Hervorhebung als Farbe und Deckkraft 85.

## 06 · ChartKitchen im Einsatz

Die folgenden Aufnahmen stammen direkt aus Power BI Desktop, mit Beispieldaten aus einem echten Bericht. Die übrigen Abbildungen dieser Dokumentation sind mit demselben Renderer erzeugt — hier siehst du das Visual so, wie es im Berichtsalltag zusammenspielt.

![Eine komplette Berichtsseite: KPI-Karten, eine AC/FC-Monatsbrücke und eine YTD-Brücke nach Produkt — alle Kacheln aus demselben Visual, mit einheitlicher Szenario-Notation. Aufnahme vor 1.58.](../doku-assets/pbi/pbi-demo-report.png)

![Integrierte Brücken je Kategorie oben, darunter dieselbe Brücke als Small Multiples je Land — so wird der Beitrag jeder Region zur Gesamtabweichung vergleichbar. Aufnahme vor 1.58.](../doku-assets/pbi/pbi-bridges-multiples.png)

![Frei gewählte Farbpalette: dieselbe integrierte Brücke mit Monatssäulen in Blau statt der IBCS-Graustufen — Szenario-Logik und Forecast-Schraffur bleiben erhalten.](../doku-assets/pbi/pbi-custom-color.png)

![Balken-Vergleich: per Klick werden zwei Länder markiert und direkt gegenübergestellt, während die ΔPL- und ΔPL-%-Panels rechts die Abweichung mitführen.](../doku-assets/pbi/pbi-compare.png)

![Top N mit Sammelposten: je Land eine KPI-Karten-Brücke, die kleineren Treiber zu „Rest (4)“ zusammengefasst — die Summe bleibt vollständig.](../doku-assets/pbi/pbi-topn.png)

![Year-to-go-Sicht: Restjahres-Bedarf je Land gegen Plan und Benchmark, rechts die PL→AC-Kaskade mit dem stärksten und schwächsten Treiber in der Botschaftszeile.](../doku-assets/pbi/pbi-ytg.png)

## 07 · Funktionen im Detail

### Chart-Vorlagen C01 bis C25

Seit 1.49 bringt ChartKitchen Chart-Vorlagen nach den IBCS-Chart-Templates als **Presets** mit — dasselbe Muster wie die Tabellen-Templates im Schwester-Visual P&L Statement. Eine Vorlage ist nur ein Startpunkt: Sie setzt Chart-Typ, Vergleichsbasis, Abweichungs-Panels und die passenden Schalter in einem Speichervorgang, danach ist jede Einstellung frei änderbar.

1. Formatbereich → *Chart* → Gruppe *Chart-Typ* → *Chart-Vorlage* (erste Position der Chart-Karte, Standard „Aus“) — oder ein Klick auf eine Kachel der Vorlagen-Galerie im Start-Hub (Kapitel 03).
2. Weicht danach eine Einstellung der Vorlage ab, erscheint im Bearbeitungsmodus unten links **„↺ Zum Template zurück“**: Ein Klick stellt den Vorlagen-Stand wieder her, alle übrigen Einstellungen bleiben.
3. Dieselbe Vorlage erneut anwenden: in der Galerie die aktive Kachel klicken — das Dropdown im Formatbereich kann einen bereits gewählten Eintrag nicht noch einmal melden.
4. C11 (Verteilung) gibt es im Visual nicht; sie fehlt deshalb in der Liste. C07 (gestapelte Fläche), C21 (kumulierte Linie mit R12), C22 (Serienlinien mit Index), C23 (Scatter-Zeitpfad), C24 (Blasen mit Anteil) und C25 (Marimekko) sind neu seit 1.56 bzw. 1.57.

| Vorlage | Was sie setzt | Dazu binden |
| --- | --- | --- |
| C01 · Gestapelte Säulen | Säulen, Abweichungsbasis Auto, ohne Abweichungs-Panels | Stack-Serie |
| C02 · Gestapelte Balken | wie C01, als Balken | Stack-Serie |
| C03 · Säulen + Varianzen (PY) | Säulen, Basis Vorjahr, Abweichung absolut und in % | Vorjahr (PY) |
| C04 · Balken + Varianzen (PL) | Balken, Basis Plan, Abweichung absolut und in % | Plan (PL) |
| C05 · Integrierte Brücke | Integrierte Brücke, Basis Vorjahr, Abweichung absolut und in % | Vorjahr (PY) |
| C06 · Kategorie-Brücke vertikal | Kategorie-Brücke als Säulen-Kaskade, Basis Vorjahr | Vorjahr (PY) |
| C07 · Gestapelte Fläche (08A, seit 1.56) | Säulen-Stapel als Fläche mit Summenlinie, Werten in den Flächen und Seriennamen rechts, Szenario-Kürzel | Stack-Serie |
| C08 · Linie | Linie, Basis Auto, Abweichung absolut | — |
| C09 · Scatter | Scatter, Quadranten am Mittelwert, einfarbig | X-Achse (Scatter) |
| C10 · Bubble | wie C09, dazu die Größen-Legende | X-Achse + Blasengröße |
| C12 · Waterfall / Brücke | Wasserfall, Basis Auto, Abweichung absolut und in % | Waterfall-Typ empfohlen |
| C13 · Small Multiples | Σ-Gesamt-Kachel und gleiche Skala; der Chart-Typ bleibt | Small Multiples |
| C14 · Balkentabelle nach ΔPL (Blatt 04A) | Tabelle gegen Plan, Abweichung absolut und in %, sortiert nach ΔPL absteigend, Σ-Zeile unten als Szenario-Legende (■ AC □ PL) mit ΔPL-Balken und Pin, ohne Zeilenlinien | Plan (PL) |
| C15 · Balkentabelle nach ΔPL % (Blatt 04B) | wie C14, sortiert nach ΔPL % absteigend | Plan (PL) |
| C16 · Balkentabelle nach AC (Blatt 04C) | wie C14, sortiert nach AC absteigend (Rangfolge) | Plan (PL) |
| C17 · Kategorie-Brücke waagerecht (Blatt 06E) | Kategorie-Brücke als Balken-Kaskade, Basis Vorjahr, PY als grauer Balken hinter AC statt Dreieck, Trennlinie alle 4 Zeilen, ohne Treiber-Notiz | Vorjahr (PY), Plan optional |
| C18 · Abweichungs-Scatter (Blatt 10F) | Scatter ohne Mittelwert-Quadranten, Achsenkreuz bei 0 (Referenzlinien X und Y), Farbe je Gruppe, Größen-Legende | Ist (AC) = ΔPL %-Measure, X-Achse = ΔPY %-Measure, Serie, Blasengröße optional |
| C19 · Säulen gegen Plan mit Jahressäule (Blatt 03B) | Säulen, Basis Plan, Abweichung absolut und in %, Jahressäule AC + FC mit eigener Skala und Skalenband, Szenario-Kürzel an den Säulen | Plan (PL), Forecast empfohlen |
| C20 · Bestand und Fluss (Blätter 08E bis 08H, seit 1.55) | Chart-Typ „Bestand & Fluss (Zeit)“ mit Netto-Panel und Fläche unter dem Bestand, Szenario-Kürzel, ohne Summenkopf, Hervorhebung als Ellipse | Stack-Serie + Waterfall-Typ mit stock / inflow / outflow |
| C21 · Kumulierte Linie mit R12 und Monatssäulen (Blatt 07C, seit 1.56) | Linie, Basis Plan, kumuliert YTD, gleitende Jahressumme (R12), Monatssäulen auf derselben Skala, Abstandsmarker am letzten Ist-Monat und am Jahresende, quadratische Marken, Werte der Planlinie, Szenario-Kürzel, ohne Δ-Panels und Summenkopf | Plan (PL); Vorjahr (PY) oder eine R12-Measure im Feld „Linie“ für die R12-Linie |
| C22 · Serienlinien mit Index (Blatt 07A, seit 1.56) | Linie mit einer Linie je Serie, Index (Basis = 100), Werte an Gruppenanfängen, Grautöne, quadratische Marken; ohne Δ-Panels, Summenkopf und kumulierte Sicht | Stack-Serie |
| C23 · Scatter-Zeitpfad (Blätter 07D und 07E, seit 1.57) | Scatter mit Zeitpfad durch die Perioden je Einheit, Periodenlabels automatisch, Farbe je Gruppe, ohne Quadranten, Trend, Bewegungspfeile und Play; Start-Ende-Abweichungen und Quotenstrahlen sind Zusatzschalter | X-Achse (Scatter), Stack-Serie |
| C24 · Blasen mit Anteil (Blätter 10E, 10G, seit 1.57) | Scatter mit Blasen in heller Tönung und Kreissegment für den Teil, Gesamtblase je Kachel, Farbe je Gruppe, Werte in den Blasen, deckend, größte Blase bis 100 px, X-Referenz bei 1 | X-Achse, Blasengröße, Blasenanteil |
| C25 · Marimekko (Blatt 02F, seit 1.57) | 100-%-Balken mit Zeilendicke nach Zeilensumme, Werte in den Segmenten, Summen- und Anteilsspalte, Σ-Zeile, sortiert nach Summe, Seriennamen am Stapel | Stack-Serie |

Seit 1.54 räumt ein Vorlagenwechsel auf: Was die vorherige Vorlage gesetzt hat und die neue nicht nennt, geht auf den Standard zurück (etwa die Referenzlinien von C18, wenn danach C09 gewählt wird). „Aus“ ändert weiterhin nichts. Ein Klick auf einen Spaltenkopf in C14 bis C16 gilt als Abweichung, „↺ Zum Template zurück“ stellt die Sortierung der Vorlage wieder her.

> **Vorlagen, die sich beim Neu-Anwenden ändern (ab 1.61):** C03 und C04 setzen „Ausreißer kappen“ auf „Δ-%-Pins“. C05, C06, C12 und C17 setzen „Gleiche Skala für Brücken“ in Small Multiples. Ein Bericht, der die Vorlage schon vor 1.61 angewandt hat, behält seine Werte und bekommt deswegen keinen „↺ Zum Template zurück“-Chip; die neuen Werte wirken erst nach dem erneuten Anwenden.

> **Vorlagen, die sich beim Neu-Anwenden ändern (ab 1.60):** C02 setzt „Marken hervorgehobener Zeilen“ auf „Pfeil und Anteil“, „Rest-Zeilen beim Sortieren“ auf „Auf ihrem Rang“ und „Rest-Zeilen kursiv“ auf „Name und Zahlen“. C13 setzt „Kennung der Abweichung“ auf „An der Nulllinie“. C18 setzt „Achsen der Kacheln“ auf „Gemeinsam je Zeile und Spalte“. C23 setzt „Farbe von Δ X“ auf „Hervorhebungsfarbe“. C24 setzt gemeinsame Achsen und die Gesamtblase „Davor, halbtransparent“. C25 setzt „Rest-Zeilen kursiv“ auf „Name und Zahlen“. Ein Bericht, der die Vorlage schon vor 1.60 angewandt hat, behält seine Werte und bekommt deswegen keinen „↺ Zum Template zurück“-Chip; die neuen Werte wirken, sobald du die Vorlage erneut anwendest (in der Galerie die aktive Kachel klicken).

Für PBIR-Autoren: `chart.template` und die versteckte Property `chart.templateApplied` auf denselben Wert setzen — sonst wendet das Visual die Vorlage beim ersten Rendern an (Details im [AGENT-GUIDE](https://github.com/Losveratos/PowerBI-Kitchen-/blob/main/ibcsInspiredChartDeck/AGENT-GUIDE.md)).

### Szenarien, Forecast-Schraffur & Benchmark

![Vier Szenarien: AC, PY, PL und FC in einem Chart, Forecast schraffiert, Benchmark-Marker als Dreieck und Ziel-Referenzlinie.](../doku-assets/feature-scenarios.png)

1. Binde AC, PY, PL und FC in die jeweiligen Feldrollen — alle vier erscheinen in einem Chart.
2. FC wird automatisch schraffiert gezeichnet. Alternativ zur FC-Measure kannst du eine 1/0-Spalte in die Rolle „Forecast-Flag“ binden.
3. Bei drei Szenarien (AC + PY + PL) zeigt IBCS PY als graues Dreieck an der Säule. Über Chart → „PY als Dreieck“ schaltest du das aus. In der Integrierten Brücke (C05) ist PY bei nur zwei Szenarien (AC&FC + PY) eine graue Säule.
4. Für einen Zielwert je Kategorie füllst du die Benchmark-Rolle — sie erscheint als Querstrich-Marker (Dreieck).
5. Eine feste Ziel- oder Schwellenlinie ziehst du stattdessen über Skala → Referenzlinie (Wert + Beschriftung).

### Ellipse an Einzelelementen (seit 1.59)

Mit der Art der Hervorhebung „Ellipse um die Werte“ umkreist ChartKitchen bisher jede Zahl einer hervorgehobenen Kategorie. Seit 1.59 wählst du, welche Zahl gemeint ist, und kannst einzelne Elemente direkt ansprechen: ein Stapelsegment, eine Kachel, die Jahressäule oder einen Quotenstrahl, wie die Kreise in den IBCS-Blättern.

![Balkentabelle C14 mit Ellipsen nur um ΔPL](../doku-assets/feature-ellipse-target.png)

*Vorlage C14 (nach IBCS-Blatt 04A) mit „California, Texas“ und Stil Ellipse: umkreist wird nur ΔPL (+34, −4), nicht AC und ΔPL %.*

1. **Ellipse um** (Chart → Daten & Zeit, `chart.highlightTarget`, nur beim Stil Ellipse sichtbar): „Alle Zahlen der Kategorie“ (Standard, wie bisher), „Wert“, „Abweichung Δ“ oder „Abweichung Δ %“. Wert ist in der Tabelle die AC-Spalte, bei Säulen und Balken das Wertlabel, im Stapel die Stapelsumme, in der Linie der Punktwert, bei Bestand und Fluss die Bestandszahl. Δ ist die Δ-Spalte bzw. das Δ-Panel der ersten Basis, der Abstandsmarker der kumulierten Linie (07C) und Δ Y am Scatter-Zeitpfad (07D). Δ % ist die Δ%-Spalte bzw. der Pin und am Differenzmarker nur die Prozentzahl in der Klammer (01A). Gibt es die gewählte Zahl im Diagramm nicht, entfällt die Ellipse.
2. **Adressen in „Kategorien hervorheben“** (zusätzlich zu Kategorienamen, mit Komma getrennt): `Dez@Software` umkreist nur das Segment Software im Dez (Stapelsäulen und -balken; gilt nur, wenn es diese Kombination in den Daten gibt); `Süd|Jun` hebt Jun nur in der Kachel Süd hervor (auch Gesamt-, Ø- und Rest-Kachel über ihren Titel); `Σ` oder der Text der Jahressäule bzw. der Σ-Zeile im Stapel (z. B. „World“) meint Jahressäule, Σ-Zeile von Tabelle und Stapelbalken und bei der integrierten Brücke Jahressumme, Netto und Jahrespin; `Strahl:0,70` (auch `ray:0.70` oder `Strahl:70%`) umkreist die Beschriftung des Quotenstrahls 0,7 im Scatter.
3. **Beides zusammen:** „Ellipse um“ wirkt innerhalb der Adresse. `Σ` mit „Abweichung Δ“ ist das Jahres-Δ, `Σ` mit „Abweichung Δ %“ der Jahrespin der integrierten Brücke (nach IBCS-Blatt 05X).
4. **Vorlagen:** C14, C15 und C16 setzen „Ellipse um“ auf Δ, Δ % bzw. Wert. Das wirkt mit dem Stil Ellipse und hervorgehobenen Kategorien (Blätter 04A bis 04C). Ein Bericht, der die Vorlage schon vor 1.59 angewandt hat, bleibt bei „Alle Zahlen“, bis du die Vorlage erneut anwendest oder „Ellipse um“ selbst setzt.
5. **Regeln:** Ein gleichnamiger Kategoriename geht immer vor (eine Kategorie „A@B“ oder „Σ“ wird wie bisher hervorgehoben). Unbekannte Adressen bleiben ohne Wirkung. Im Stil band fällt eine gültige Segment-Adresse auf das Band ihrer Kategorie zurück, eine Kachel-Adresse auf das Band der Kategorie in dieser Kachel; `Σ` und `Strahl:` wirken nur mit dem Stil Ellipse. Jede Zahl bekommt höchstens eine Ellipse; am Rand rückt die Ellipse ins Visual. Hochkontrast, dunkles Theme und Export zeichnen dieselben Ellipsen.
6. **Grenzen:** `Süd|Σ` und `Süd|Dez@Software` werden nicht unterstützt. Die zweite Basis (Δ2, Δ2 %), PY- und PL-Spalten der Tabelle, Wasserfall, Kategorie-Brücke, GuV-Statement, Matrix, Pareto, Dumbbell, Slope und KPI-Karten haben kein Ziel für Wert, Δ oder Δ %, ebenso der Endwert der Serienlinien. Scatter-Marker werden nur mit „Alle Zahlen“ umkreist, der Quotenstrahl zählt als Wert. Stehen Name und Segment-Adresse derselben Kategorie in der Liste (`Dez, Dez@Software`), gilt der Name. Nach `Strahl:` mit Dezimalkomma braucht der nächste Eintrag ein Leerzeichen (`Strahl:0,70, 2025`) oder du schreibst `ray:0.70`.

![Gestapelte Säulen mit Ellipse um ein Segment](../doku-assets/feature-ellipse-segment.png)

*Gestapelte Säulen mit der Adresse „Dez@Software“: umkreist wird nur der Wert des Segments Software im Dezember.*

> **Bestehende Berichte:** Namenslisten wirken wie bisher, mit dem Standard „Alle Zahlen“ ändert sich kein Bild. Neu wirken Einträge, die bisher ohne Wirkung waren: `Σ`, der Text der Jahressäule oder der Σ-Zeile, `Kachel|Kategorie` und `Strahl:…` mit dem Stil Ellipse, `Kachel|Kategorie` und gültiges `Kategorie@Serie` auch mit dem Stil band. Einträge mit `Strahl:` oder `ray:` gelten nie als Kategoriename; eine Kategorie, deren Name so beginnt, lässt sich nicht per Name hervorheben.

### Pinköpfe in Szenario-Notation (seit 1.58)

Der Kopf eines Δ%-Pins zeigt seit 1.58, gegen welches Szenario verglichen wird; die Bewertung gut oder schlecht trägt der Stiel. Säulen, Balken, Linie, Wasserfall und Jahressäule lesen sich damit wie Tabelle und Brücken.

![Säulen mit ΔPL- und ΔPY-Pins in Szenario-Notation](../doku-assets/feature-pin-heads.png)

*Säulen mit ΔPL und ΔPY: AC-Köpfe dunkel, FC-Köpfe fein schraffiert, die Stiele in Abweichungsfarbe. Kurze Pins (+2,0 %, −2,0 %) tragen ihre Farbe an der Beschriftung.*

1. **Kopf nach Szenario:** AC dunkel gefüllt, FC fein schraffiert, Plan gegen Plan hohl mit dunklem Rand. Der Stiel ist grün, rot oder bei unwesentlicher Abweichung grau und jetzt 2 px breit wie in der Tabelle.
2. **Kurze Pins:** Der Kopf wird kleiner, damit mindestens 3 px farbiger Stiel sichtbar bleiben. Reicht auch das nicht, trägt die Δ%-Beschriftung des Pins die Abweichungsfarbe. Eine Beschriftung, die null liest („0,0%“), bleibt in Tinte.
3. **Kopfform:** „Δ%-Pin-Form“ (`chart.pinStyle`) wählt wie bisher Automatisch, Rund oder Quadratisch; die Notation gilt für beide Formen.
4. **Anzeige bis 1.57:** „Kopf der Δ%-Pins“ (`chart.pinHeadColor`, Chart → Darstellung) auf „Abweichungsfarbe“ stellt den farbigen Kopf wieder her (FC in der Abweichungsfarbe schraffiert, Stiel 1,6 px, Kopf nicht verkleinert) und färbt dann auch die Köpfe in Tabelle, Brücken und GuV-Statement. Keine Vorlage setzt diese Einstellung.
5. **Feine FC-Schraffur:** FC-Köpfe und FC-Punkte nutzen ein feineres Muster als die Säulen, damit auch kleine Köpfe schraffiert erscheinen und nicht leer wie Plan. Das gilt auch für die Punkte von Linie, R12-Linie, Dumbbell und Slope, die FC-Marken der Serienlinien (C22, in der Farbe ihrer Serie), den FC-Referenzpunkt der KPI-Trendlinie und die FC-Köpfe von Integrierter Brücke, Kategorie-Brücke und GuV-Statement.
6. **Hochkontrast** bleibt wie bisher: Dort trägt der Kopf gut (gefüllt) oder schlecht (hohl), weil beide dieselbe Farbe haben. Die FC-Punkte von Linie, R12, Dumbbell und Slope sind auch im Hochkontrast fein schraffiert.

> **Bestehende Berichte:** Alle Δ%-Pins in Säulen, Balken, Linie, Wasserfall und Jahressäule zeigen nach dem Update dunkle Köpfe und breitere Stiele, FC-Köpfe und FC-Punkte sind fein schraffiert statt hohl. Das ist eine Notationskorrektur; wer die alte Anzeige braucht, stellt „Kopf der Δ%-Pins“ auf „Abweichungsfarbe“.

### Abweichungsachse der Tabelle nach Basis (seit 1.58)

Die Achsen der Spalten Δ, Δ % und der zweiten Δ-Spalte zeigen jetzt wie die Δ-Panels der Säulen, wogegen verglichen wird (z. B. Vorlagen C14 bis C16).

![Tabelle gegen Plan mit Doppellinie als Abweichungsachse](../doku-assets/feature-table-axis.png)

*Vorlage C14 gegen Plan: Doppellinie als Achse der ΔPL- und ΔPL-%-Spalte, die Δ-Balken setzen an ihrer Außenkante an.*

1. Basis PL: Doppellinie. Basis FC Vormonat: gestrichelte Doppellinie. Basis PY und Ø-Basis: graue Linie wie bisher.
2. Die zweite Δ-Spalte folgt der zweiten Basis, wie bei den Säulen.
3. An einer Doppellinie beginnen die Δ-Balken an ihrer Außenkante: Ein positiver Balken verdeckt die Linie nicht, kleine Balken bleiben sichtbar. Ein Δ von genau null zeichnet dort keinen Balken.
4. Gilt auch im Hochkontrast (Doppellinie in der Hochkontrastfarbe). Die Mini-Δ-Balken der Matrix sind unverändert.

> **Bestehende Berichte:** Tabellen gegen Plan oder FC zeigen die Doppellinie (Notationskorrektur), gegen PY ändert sich nichts.

### Small Multiples

![Small Multiples: eine Kachel je Region auf gemeinsamer Achse, jede mit eigenen Varianz-Panels und Zoom-Symbol.](../doku-assets/feature-multiples.png)

![So sieht es in Power BI Desktop aus: Trellis nach Regionen (Americas · EMEA · APAC): je Region die Top-Länder als KPI-Karten mit Bullet-Balken, der Rest zu „Rest (N)“ gebündelt, jede Gruppe eigenständig sortierbar.](../doku-assets/pbi/pbi-trellis-topn.png)

1. Ziehe ein Gruppierungsfeld (z. B. Region) in die Rolle „Small Multiples“. Das Visual zerlegt sich in eine Kachel je Gruppe auf gemeinsamer Skala (IBCS).
2. Unter Chart → Small Multiples steuerst du eine vorangestellte „Σ Gesamt“-Kachel, Top-N-Kacheln (der Rest wird zu „Rest“ aggregiert) und eine größere erste Kachel. Seit 1.57 machst du mit „Große Kachel (Gruppenname)“ eine beliebige Kachel groß: sie bleibt an ihrem Platz und reicht über zwei Zeilen, bei Balken über zwei Spalten (nach IBCS-Blatt 13B), alle Kacheln zeigen dieselben Pixel je Einheit. Mit „Spalten“ legst du die Spaltenzahl des Rasters fest, etwa 6 Spalten für 24 Länder wie auf IBCS-Blatt 10G; 0 lässt das Visual wählen. Wird das Visual kleiner, behält jede Kachel mindestens 110 px Breite; im Bearbeitungsmodus sagt ein Hinweis, wie viele Spalten gezeigt werden.
3. Für die Brücken-Modi (Integrierte/Kategorie-Brücke) erzwingst du mit „Brücken: gleiche Skala für alle Kacheln“ eine identische Skala; Säulen, Balken und Wasserfall teilen sie ohnehin.
4. Ein Klick auf das Zoom-Symbol einer Kachel vergrößert sie temporär. Seit 1.52 steht neben dem Gruppennamen, wie stark die Skala gegenüber der Übersicht vergrößert ist („Skala ×3,5 zur Übersicht“). Wo der Host keine Interaktion erlaubt (Dashboard-Kacheln, PDF- und PowerPoint-Export), tragen die Kacheln seit 1.57 nur ihren Titel, ohne Zoom-Symbol; der Browserdruck eines geöffneten Berichts zeigt das Symbol weiter.

### Nur Abweichungs-Panel in Small Multiples (seit 1.56)

Kacheln gegen den Durchschnitt zeigen unter dem ΔØ-Panel normalerweise auch ihre Säulen. Wer nur die Abweichung vergleichen will, blendet die Säulen aus: je Kachel bleibt das Panel, alle auf einer gemeinsamen Δ-Skala (nach den IBCS-Blättern 13C und 13D).

![Blatt 13C: nur ΔØ je Standort auf gemeinsamer Skala, Kategorie- und Szenario-Beschriftung unten, Hilfslinien zu den Marken, Planjahre umrandet; die Ø-Kachel behält ihre Säulen.](../doku-assets/feature-variance-only.png)

1. **Felder:** Kategorie = Zeit, „Ist (AC)“, „Small Multiples“ = die Gruppe (z. B. Standort). Säulen oder Balken, ohne Stapel und ohne Wasserfall-Stil.
2. Chart → Small Multiples → „Abweichungsbasis der Kacheln“ = „Durchschnitt aller Kacheln (Ø)“, dazu „Absolute Abweichung“ (Blatt 13C), „Relative Abweichung“ (Blatt 13D, Pins) oder beide.
3. **„Nur Abweichungs-Panel“** (`chart.varianceOnly`) einschalten. Auch mit der Szenario-Basis (ΔPY, ΔPL) wirksam.
4. **Bezugskachel:** Die Ø- bzw. Σ-Kachel behält ihre Säulen, im selben Maßstab wie die ΔØ-Balken, sonst mit rundem Faktor im Titel („AC · PL ×0,5“).
5. **Grenzen:** Kacheln unter 110 px Höhe (Säulen) bzw. 240 px Breite (Balken) fallen auf die normale Ansicht zurück. In dieser Ansicht sind Kommentar-Marken, Hervorhebungsband, Differenzmarker, Jahressäule, Σ-Kopf, Referenzlinie und gleitender Durchschnitt aus.

### Small Multiples: gemeinsame Achsen, Gesamtblase, Reihenfolge und Kennung (seit 1.60)

![Vier Scatter-Kacheln mit gemeinsamen Achsen und Gesamtblase davor](../doku-assets/feature-multiples-shared-axes.png)

*Scatter je Region mit „Achsen der Kacheln“ gemeinsam: Y-Werte nur in der ersten Spalte, X-Werte nur unten, die Achsentitel einmal. Die Gesamtblase steht halbtransparent vor den Blasen.*

Die neuen Einstellungen stehen unter Chart → Small Multiples, die Ebene der Gesamtblase unter Scatter / Bubble und die Kennung unter Darstellung. Der Standard ist jeweils wie bisher.

1. **Achsen der Kacheln** (`chart.multiplesSharedAxes`, nur Scatter): „Je Kachel“ (Standard) oder „Gemeinsam je Zeile und Spalte“. Gemeinsam heißt: Y-Werte nur in der ersten Spalte, X-Werte nur in der untersten Kachel jeder Spalte, der Y-Titel oben links und der X-Titel unten rechts (Blätter 10F, 10G). Achsenlinien und Striche bleiben, alle Kacheln behalten dieselbe Plotgröße und denselben Maßstab. Große Blasen am Rand einer Kachel verkleinern alle Kacheln gleich; eine Kachel ohne gültige Punkte nimmt ihrer Zeile und Spalte nicht die Achsenwerte.
2. **Ebene der Gesamtblase** (`chart.scatterTotalLayer`, mit Gesamtblase): „Hinter den Blasen“ (Standard) oder „Davor, halbtransparent“ (Blatt 10E). Davor nimmt nur der Umriss Klick und Tooltip an, die Blasen darunter bleiben auswählbar.
3. **Reihenfolge der Top-N-Kacheln** (`chart.multiplesOrder`, mit Top N Kacheln): „Nach Größe“ (Standard) oder „Wie in den Daten“. Die Rest-Kachel folgt, eine große Kachel bleibt an ihrer Stelle (Blatt 13B).
4. **Rest-Kachel** (`chart.multiplesRestAgg`, mit Top N Kacheln): „Wie die Bezugskachel“ (Standard), „Summe“ oder „Durchschnitt“. So zeigt etwa die Ø-Kachel den Durchschnitt und die Rest-Kachel die Summe (Blatt 13A).
5. **Kennung der Abweichung** (`chart.varianceTagAt`, Säulen und Linie mit Abweichungs-Panel): „Paneltitel“ (Standard) oder „An der Nulllinie“. Die Kennung wie „ΔØ“ oder „ΔPL“ steht dann rechts an der Nulllinie jedes Δ-Panels statt darüber (Blätter 13C, 13D). Das geht auch im Einzeldiagramm und in Säulen-Brücken im Wasserfall-Stil, die integrierte Brücke kennt die Kennung nicht. Der Rand rechts reicht für die größte Lupe (×1000) und ist in allen Kacheln gleich breit, auch in der Bezugskachel eines Nur-Δ-Decks; der Δ-Maßstab ändert sich nicht.
6. **Grenzen:** Der Platz der Achsenbeschriftungen bleibt in jeder Kachel reserviert, auch wo die Werte entfallen. Gemeinsame Achsen gibt es nur im Scatter, nicht in Säulen und Balken.

### Matrix: Spaltengruppen, Drill & horizontales Scrollen

![Breite Matrix im schmalen Visual: der Blockstreifen wird horizontal scrollbar, Namensspalte links und Σ-Block rechts bleiben fixiert.](../doku-assets/feature-matrix-scroll.png)

![So sieht es in Power BI Desktop aus: Breite Matrix in Aktion: AC nach Monat gegen die Spaltengruppen Kategorie→Land; Namensspalte links und Σ-Spalte rechts bleiben fixiert, der Blockstreifen scrollt horizontal.](../doku-assets/pbi/pbi-matrix-ac.png)

1. Fülle zusätzlich zur Kategorie die Rolle „Spalten (Matrix)“ mit bis zu zwei Ebenen (z. B. Quartal, Monat).
2. Spaltengruppen klappst du per Klick auf die Kopfzeile auf und zu; mit dem ⊞/⊟-Knopf im Kopf öffnest oder schließt du alle Spaltengruppen auf einmal, mit dem Doppelchevron alle Zeilen.
3. Wird die Matrix breiter als die Kachel, wird der Blockstreifen horizontal scrollbar (Shift + Mausrad oder der Scrollbalken unten). Namensspalte links und Σ-Block rechts bleiben fixiert.
4. Spaltenbreiten ziehst du am Griff an der rechten Kante; ein Doppelklick passt die Spalte an den längsten sichtbaren Inhalt an (Auto-Fit). Die Breiten werden im Bericht gespeichert.
5. Beim Export/Druck bleibt es beim „… +n“-Hinweis, da ein Standbild nicht scrollbar ist.

### Zwei-Zeilen-Kompaktmodus

![Zwei-Zeilen-Kompaktmodus (cellLayout stacked): Wert oben, kleiner ΔPY darunter — so passen mehr Spalten ohne Scrollen.](../doku-assets/feature-matrix-stacked.png)

1. Unter Chart → Tabelle → „Zellen-Layout (Matrix)“ wählst du „Zwei Zeilen“: der Wert steht groß oben, die kleinere Δ-Zahl direkt darunter in derselben Zelle.
2. Die Matrix wird dadurch etwa halb so breit und passt oft ohne horizontales Scrollen.
3. Der Δ-Minibalken entfällt in diesem Layout; Werte-Spalten (AC · PY · PL) bleiben als eigene Spalten neben dem Wert erhalten.

### Werte-Spalten

![Werte-Spalten „all“: je Block die bezifferten Referenzwerte AC · PY · PL neben der ΔPL-Balkenspalte und dem Σ-Block.](../doku-assets/feature-valuecols.png)

1. Unter Chart → Tabelle → „Werte-Spalten“ schaltest du zwischen „Nur AC“, „AC + Varianzbasis“ und „AC · PY · PL“.
2. Die bezifferten Referenzwerte stehen dann neben der ΔBasis-Balkenspalte und dem Σ-Block — für druck- und boardtaugliche Tabellen ohne Balken-Interpretation.

### Szenarien im Stapel

![Gestapelte Säulen über 15 Monate: Ist voll, Forecast schraffiert in der Tönung der Serie, Plan als getönter Umriss mit eigener Stapelsumme, gestrichelte Trennlinien zwischen den Szenarien und die Kürzel AC, FC und PL unter der Achse (IBCS-Blatt 01C).](../doku-assets/feature-stack-scenarios.png)

1. Seit 1.54 folgen gestapelte Säulen und Balken der Szenario-Notation, ohne neue Einstellung: Jede Kategorie bekommt ein Szenario. Hat eine Serie dort ein Ist, ist es AC; sonst FC, wenn ein Forecast vorliegt (Measure „Forecast“ oder Forecast-Flag); sonst PL, wenn nur der Plan gebunden ist.
2. Forecast-Segmente sind schraffiert, in der Tönung ihrer Serie, damit die Serien unterscheidbar bleiben. Plan-Monate stapeln die Planwerte als Umriss mit leichter Tönung; Summe und Seriennamen beziehen sich dann auf den Plan.
3. Zwischen AC, FC und PL steht eine gestrichelte Trennlinie (nur Säulen und nur, wenn die Szenarien in Blöcken aufeinander folgen). „Szenario-Kürzel an den Säulen“ schreibt AC, FC und PL unter den ersten Monat jedes Blocks.
4. Im Stapel wirken jetzt auch die Referenzlinie (Skala-Karte), „Trennlinie alle N Kategorien“ und die Kommentar-Marker (am Segment, außen an der Säule). Stapel ohne Forecast, ohne Plan für Monate ohne Ist, ohne Referenzlinie, ohne „Trennlinie alle N Kategorien“ und ohne Kommentar-Measure zeichnen genau wie bisher. Bei bestehenden Berichten ändert sich: Ein Plan für zukünftige Monate erscheint jetzt als Plan-Umriss, und eine bisher wirkungslose Referenzlinie, Trennlinie oder ein gebundenes Kommentar-Measure wird jetzt gezeichnet.
5. Neben einem Ist-Monat wird kein Plan-Umriss gezeichnet, wie in den IBCS-Blättern 01A bis 01C.

### Stapel: 100 %, Σ-Zeile und Sortierung

![Gestapelte Balken nach Stapelsumme sortiert, Rest-Zeilen kursiv am Ende und eine Σ-Zeile „World“ unten (Vorlage: IBCS-Blatt 02B).](../doku-assets/feature-stack-sorted-total.png)

![Dieselben Balken als 100 %-Stapel, mit Summen-Panel rechts auf eigener Skala (Vorlage: IBCS-Blatt 02D).](../doku-assets/feature-stack-100.png)

1. Seit 1.55: Chart → Darstellung → „Stapel-Skala“ → „100 % (Anteile)“ (`chart.stackNormalize`, Standard „Werte“). Säulen und Balken zeigen dann je Kategorie 100 %, die Beschriftungen sind Anteile mit einer Nachkommastelle, der Panel-Titel erhält den Zusatz „Anteile in %“. Die „100 %“-Marke steht bei Säulen über der äußeren Säule (auf der Seite der Seriennamen); bei Balken läuft eine dünne Linie bei 100 % durch alle Zeilen einschließlich der Σ-Zeile, mit „▲ 100 %“ darunter. 100 % gilt nur, wenn nichts Negatives gestapelt ist (nach Top N), sonst bleibt der Stapel bei Werten. Eine Referenzlinie wird bei 100 % als Anteil gelesen (0 bis 100, größere Werte werden nicht gezeichnet); `fixedMax` und `capOverflow` gelten für Anteile nicht.
2. Bei 100 %-Balken zeigt „Summen-Kopfzeile (Σ)“ ein Summen-Panel rechts: die absolute Stapelsumme je Balken, auf eigener Skala. Es erscheint nur, wenn die Kachel mindestens 280 px breit und der Schalter an ist, und teilt sich bei Small Multiples einen Pixelwert je Einheit über alle Kacheln. Forecast-Kategorien sind dort schraffiert, Plan-Kategorien umrandet, der Kopf nennt die Szenarien (z. B. „Σ AC · PL“), bei Sortierung nach Summe zusätzlich „(↓)“.
3. „Σ-Zeile im Stapel“ (`chart.stackTotalRow`, nur Balken) hängt unten eine Summenzeile an. Bei Werten ist es eine Legendenzeile mit der Summe je Serie (mit Farbfeld) und der Gesamtsumme als „= 3.733“, ohne Summenbalken, weil die Summe nicht auf die Zeilenskala passt. Die Serien-Summen erscheinen ganz oder gar nicht; passen sie nicht, bleibt nur die Gesamtsumme. Bei 100 % ist es ein 100 %-Balken mit dem Gesamtmix. „Beschriftung der Σ-Zeile“ ersetzt das Σ durch einen eigenen Namen, z. B. „World“. Die Σ-Zeile summiert nur ein Szenario: Sind AC-, FC- und PL-Kategorien gemischt, entfällt sie.
4. „Sortierung“ kennt neu „Nach erster Serie (Stapel)“. In Stapelbalken ordnet „Nach AC“ nach der Stapelsumme, „Nach erster Serie (Stapel)“ nach der ersten Serie (bei 100 % nach deren Anteil). Ein „(↓)“ in der Legende markiert die sortierte Serie; Rest-Zeilen bleiben kursiv am Ende. Die Serienreihenfolge eines Stapels bleibt wie geliefert: Sortierung und Top N ändern weder Farbtöne noch Legendenreihenfolge noch, welche Serie die „erste“ ist.
5. „Seriennamen (Säulen)“ → „Links neben der ersten Säule“ (`chart.stackLegendPos`, Standard „Rechts neben der letzten Säule“) setzt die Seriennamen links neben die erste Säule (IBCS-Blatt 01E).
6. Verhaltensänderung bei Top N: Bei Stapelbalken wählt `chart.topN` jetzt ganze Kategorien nach Stapelsumme, behält alle Serien-Zellen und fasst den Rest je Serie zu „Rest (n)“ zusammen. Vorher wurden einzelne Zellen gereiht, und es entstand eine Serie „(leer)“.
7. Zweite Verhaltensänderung: Ein Bericht aus 1.54 mit Stapelbalken und gespeicherter „Sortierung“ = „Nach AC“ wird jetzt nach der Stapelsumme sortiert (vorher ohne Wirkung auf Stapel). Stapel mit den neuen Optionen aus zeichnen wie bisher.
8. Stapel-Blöcke mit Zwischensummen (seit 1.56) und das Marimekko mit „Zeilendicke“ (seit 1.57) stehen in den beiden nächsten Abschnitten.

### Stapel-Blöcke mit Zwischensummen (seit 1.56)

Gestapelte Balken mit einer Hierarchie wie Region › Land lassen sich in Blöcke gliedern: je Region eine Gruppe von Ländern mit eigener Zwischensumme, am Ende die Σ-Zeile (nach IBCS-Blatt 02A).

![Stapel-Blöcke nach Blatt 02A: Zwischensumme je Region mit Blockanteil, Pfeile und Zeilenanteil an den hervorgehobenen Ländern Schweiz und USA, Σ-Zeile „World“.](../doku-assets/feature-stack-blocks.png)

1. **Felder:** Kategorie = zwei Ebenen (Region, Land), „Stack-Serie“ = die Stapelglieder, „Ist (AC)“ = der Wert. Die Darstellung „Balken“ und die „Sortierung“ = „Nach AC“ sind sinnvoll.
2. **Chart → Darstellung → „Stapel-Blöcke“** (`chart.stackBlocks`) wählen: „Abstand zwischen Blöcken“, „Zwischensumme je Block“ oder „Zwischensummen außer letztem Block“ (wie auf dem Blatt, dort folgt die Σ-Zeile).
3. **„Blockanteil“** schreibt den Anteil des Blocks in eine Ellipse hinter die Blocksumme. „Σ-Zeile im Stapel“ mit der Beschriftung „World“ ergänzt die Gesamtsumme; „Hervorhebung“ (z. B. „Switzerland, USA“) als Ellipse setzt einen Pfeil auf das Balkenende.
4. **Details und Grenzen:** „Stapel-Blöcke“ (`chart.stackBlocks`) gliedert gestapelte Balken mit Kategorie-Hierarchie (z. B. Region › Land) in Blöcke nach der ersten Ebene; die Zeilen heißen dann nur noch „Switzerland“ statt „Europe · Switzerland“. „Zwischensumme je Block“ setzt unter jeden Block eine fette Zeile mit Blockname, Summe je Serie und Blocksumme („Europe 1.120 · 1.107 · 871 = 3.098“), „Zwischensummen außer letztem Block“ lässt sie am letzten Block weg, damit die Σ-Zeile folgt (IBCS-Blatt 02A). Zwischen den Blöcken bleibt eine halbe Zeile frei. Sortierung und Top N wirken je Block (Top N zählt je Block), mit Sortierung folgen die Blöcke der Blocksumme, sonst der Datenreihenfolge. Die Kategorie braucht zwei Felder (z. B. Region und Land); das Visual klappt die Ebenen selbst auf, sobald „Stapel-Blöcke“ gesetzt ist. „Blockanteil“ (`chart.stackBlockShare`) schreibt den Anteil des Blocks in eine Ellipse hinter die Blocksumme („83 %“), „100 %“ hinter die Σ-Zeile und den Anteil hervorgehobener Zeilen über deren Summe (liegt die Zeile unter einer längeren, rechts neben ihrer Summe). Ist ein Block oder die Gesamtsumme negativ, entfallen die Anteile. Mit „Hervorhebung“ als Ellipse zeigt ein Pfeil ▼ auf das Balkenende hervorgehobener Zeilen.

### Marimekko: Zeilendicke nach Summe (seit 1.57)

Ein 100-%-Balken zeigt den Mix je Zeile, aber nicht, wie groß die Zeile ist. Im Marimekko ist jede Zeile so dick wie ihre Summe, die Fläche eines Segments ist sein Wert (nach IBCS-Blatt 02F).

![Marimekko nach Blatt 02F (Vorlage C25): Umsatz je Land und Kanal, Zeilen nach Summe sortiert, Rest of world zuletzt, rechts Summen- und Anteilsspalte, unten die Σ-Zeile „World“.](../doku-assets/feature-marimekko.png)

1. **Felder:** wie bei einem gestapelten Balken: Kategorie, „Stack-Serie“, „Ist (AC)“.
2. **Vorlage C25 · Marimekko** wählen (Galerie, Gruppe Struktur). Von Hand: Chart → Darstellung → „Stapel-Skala“ = „100 % (Anteile)“, dann „Zeilendicke“ = „Nach Zeilensumme (Marimekko)“ (`chart.stackThickness`).
3. **„Anteilsspalte“** (`chart.stackShareColumn`) ergänzt den Anteil jeder Zeile an der Gesamtsumme; die Summenspalte kommt mit „Summen-Kopfzeile (Σ)“.
4. Sortierung, Top N mit „Rest (n)“, Stapel-Blöcke, Small Multiples, Forecast-Schraffur, Differenzmarker, Dunkel und Hochkontrast bleiben nutzbar.
5. **Details und Grenzen:** „Zeilendicke“ (`chart.stackThickness`) macht aus 100-%-Balken ein Marimekko nach IBCS-Blatt 02F: Mit „Nach Zeilensumme“ ist jede Zeile so dick wie ihre Summe, die Fläche eines Segments ist sein Wert. Die Segmente zeigen dann die Werte statt der Anteile, rechts steht die Summe als Zahlenspalte, die Zeilen stoßen mit einer Haarlinie aneinander. Σ-Zeile und Zwischensummen behalten die normale Höhe, sehr dünne Zeilen bekommen eine Mindestdicke (3 px, Hochkontrast 5 px). Name, Segmentwerte, Summe und Anteil einer Zeile stehen auf einer Linie; in Zeilen, die dicker als die Schrift sind, rutscht sie, bis sie frei steht, sonst entfallen die Beschriftungen und stehen im Tooltip (Vorrang: Hervorhebung, Rest-Zeile, dann die dicksten Zeilen). Referenzlinie und Gruppentrenner liegen über den Zeilen. „Anteilsspalte“ (`chart.stackShareColumn`) ergänzt den Anteil jeder Zeile an der Gesamtsumme, auch ohne Marimekko hinter dem Summenbalken. Ohne Anteilsspalte steht ein Blockanteil hinter der Zwischensumme der Zahlenspalte. Mit „Beschriftungen anzeigen“ aus entfallen nur die Segmentwerte. Ohne Wirkung bei Werten, bei Säulen und sobald eine Zelle negativ ist. Vorlage C25.

### Stapel: Pfeil und Anteil, Rest-Zeilen auf ihrem Rang (seit 1.60)

![Gestapelte Balken mit Pfeil und Anteil an Frankreich, Sonstige auf ihrem Rang und kursiv](../doku-assets/feature-stack-arrow-share.png)

*Gestapelte Balken nach AC sortiert: „Frankreich“ hervorgehoben mit Pfeil auf das Balkenende und Anteil an der Gesamtsumme (21 %), „Sonstige“ auf ihrem Rang, Name und Zahlen kursiv.*

1. **Marken hervorgehobener Zeilen** (Chart → Darstellung, `chart.stackHighlightMarks`, gestapelte Balken): „Automatisch“ (Standard, wie bisher: Pfeil nur mit Stapel-Blöcken und Stil Ellipse, Anteil nur mit Blockanteil), „Pfeil“, „Pfeil und Anteil“ oder „Keine“. Pfeil und Anteil erscheinen dann auch ohne Blöcke und in jedem Hervorhebungsstil; der Anteil ist der Anteil der Zeile an der Gesamtsumme in einer Ellipse (Blätter 02B bis 02E). Bei „Keine“ entfallen Pfeil und Zeilenanteil, Blockanteile bleiben.
2. **Pfeil am Segment:** Trifft eine Segment-Adresse wie `Frankreich@Linie B` (seit 1.59, siehe [Ellipse an Einzelelementen](#ellipsetarget)) eine Zeile, zeigt der Pfeil auf das Ende dieses Segments (Blatt 02C), bei einem negativen Segment auf sein negatives Ende. Am Segment steht kein Zeilenanteil.
3. **Rest-Zeilen beim Sortieren** (`chart.restRowSort`, nur bei sortiertem Stapel): „Am Ende“ (Standard) oder „Auf ihrem Rang“. Benannte Rest-Zeilen wie „Sonstige“ sortieren dann mit, die aus Top N gebildete Rest-Zeile bleibt unten.
4. **Rest-Zeilen kursiv** (Datenbeschriftungen, `labels.restItalic`, Notationskorrektur): Standard seit 1.60 „Name und Zahlen“. In gestapelten Säulen und Balken stehen bei Rest-Zeilen („Sonstige“, Top-N-Rest) jetzt auch Segmentwerte, Summe, der Anteil in der Anteilsspalte und die Zahl im Summen-Panel kursiv. „Nur Name“ zeichnet wie bis 1.59. Kommentarnummern bleiben aufrecht, andere Modi sind unverändert.
5. **Grenzen:** Unter einer längeren Nachbarzeile ist der Pfeil nur so hoch wie die Lücke. Stehen die Zeilen enger als etwa 21 px und reicht die Zeile darüber über das Pfeilende, entfällt der Pfeil ohne Hinweis; das gilt auch für den Pfeil am Segment.

> **Bestehende Berichte:** Stapel mit Rest-Zeile zeigen die Zahlen dieser Zeile jetzt kursiv (zurück mit „Nur Name“). Ein Bericht aus 1.59 mit Stapel-Blöcken, Stil Ellipse und einer Segment-Adresse `Kategorie@Serie` zeigt in „Automatisch“ jetzt einen Pfeil am Segmentende.

### Differenzmarker und zweite Überleitung

![Differenzmarker neben den Säulen: Niveaulinie, Differenzbalken und Δ samt Δ % (Vorlage: IBCS-Blatt 01A).](../doku-assets/feature-diff-markers.png)

![Zweite Überleitung: neben dem Netto-Callout die Abweichung zur anderen Basis mit dünner Niveaulinie (Vorlage: IBCS-Blatt 05X).](../doku-assets/feature-bridge-second-net.png)

1. Seit 1.55: Chart → „Daten & Zeit“ → „Differenzmarker“ (`chart.diffMarkers`). „2025 > 2026“ (auch „->“, „=>“ oder „→“) zeichnet neben der zweiten Kategorie, auf der Seite weg von der ersten (Säulen rechts oder links, Balken darunter oder darüber), eine dünne Niveaulinie, einen dicken Differenzbalken in Gut/Schlecht-Farbe (bei Forecast schraffiert) und Δ mit Δ % („+12,2 (+12,0%)“).
2. Die Namen müssen so geschrieben sein, wie die Achse sie zeigt (Datumswerte im angezeigten Format); bei doppelten Namen gilt der erste. Mehrere Marker mit „;“ trennen, höchstens 4 werden gezeichnet; unbekannte Namen und doppelte Marker werden still übersprungen. Δ hat die Einheit und Nachkommastellen der Werte, bei sehr kleinem Δ mehr Stellen („−0,04M“). Ein „!“ am Ende lässt Δ % weg: „2025 > 2031!“ zeigt nur „−7,0“ (Blatt 01B).
3. Im Stapel: „2025 > 2026@Software“ misst eine Serie (Niveaulinie nur bei der untersten Serie). „@Serie“ steht immer hinter dem Pfeil; ohne Stapel oder ohne passende Serie gehört der ganze Text zur Kategorie (eine Kategorie „a@b“ funktioniert). Bei 100 %-Stapeln gibt es nur Serienmarker, beschriftet in Prozentpunkten („+3,8 PP“, ohne Δ %), Summenmarker nur ohne negative Segmente; ein reiner Plan-Monat vergleicht auf seinem Planwert.
4. Zielt ein Marker auf die letzte (oder, rückwärts, die erste) Spalte, bleibt am Rand Platz für Balken und Text; Stapel-Säulen setzen die Seriennamen dann links neben die erste Säule wie auf Blatt 01A. Bei Zielen in der Mitte und neben der Jahressäule steht der Text über dem Balken und über den Säulen darunter, bei Balken hinter dem Wert der Zeile. Mehrere Marker auf dieselbe Kategorie stehen nebeneinander; über einer Säule in der Mitte nur so viele, wie Textzeilen darüber passen. Bei negativen Werten steht der Text unter bzw. links vom Balken. In Small Multiples reservieren alle Kacheln denselben Platz. Bei Linien und beim Wasserfall-Stil gibt es keine Marker.
5. Zweite Überleitung: Bei integrierter Brücke mit gebundenem Vorjahr und Plan schaltet „Zweite Überleitung“ (`chart.bridgeSecondNet`, Standard Aus) neben dem Netto-Callout einen zweiten Balken ein, z. B. „+4 PY“, mit dünner Niveaulinie der anderen Basis. Er erscheint nur, wenn die andere Basis jeden Monat mit einem Wert abdeckt; nur dann wird auch Platz dafür reserviert.

### Gestapelte Fläche (seit 1.56)

Ein Mix über viele Perioden, etwa Vorfälle je Priorität über 24 Monate: Gestapelte Säulen werden bei so vielen Perioden unruhig, eine gestapelte Fläche zeigt Struktur und Summe auf einen Blick (nach IBCS-Blatt 08A). Die Fläche ist kein eigener Chart-Typ, sondern eine Form des Säulen-Stapels: gleiche Felder, gleiche Skala, gleiche Reihenfolge.

![Gestapelte Fläche nach IBCS-Blatt 08A: 24 Monate, sechs Prioritäten, Summenlinie mit Punkten, Werte in den Flächen, Seriennamen am rechten Rand (Vorlage C07).](../doku-assets/feature-stacked-area.png)

1. Felder wie bei gestapelten Säulen: Kategorie = Zeit (am besten die Hierarchie Jahr › Monat), Stack-Serie = die Stapelglieder, Ist (und bei Bedarf Forecast oder Plan).
2. Chart → Darstellung → **„Stapel-Form“** → „Fläche“ (`chart.stackShape = area`), oder die Vorlage **C07 · Gestapelte Fläche**.
3. **„Summenlinie“** (`chart.areaTotalLine`, Standard an) zeichnet über dem Stapel eine Linie mit einem Punkt und der Summe je Periode. **„Werte in den Flächen“** (`chart.areaValueLabels`): automatisch nach Platz ausgedünnt, nur erste und letzte Periode, oder aus. Ein Wert steht nur, wo die Fläche hoch genug ist.
4. Die Seriennamen stehen rechts neben der letzten Periode auf Höhe ihres Bandes (mit „Seriennamen (Säulen)“ = links neben der ersten). Bei Small Multiples und wenn sie nicht passen, steht oben eine Legende.

- **Reihenfolge:** wie geliefert, die erste Serie liegt unten und ist am dunkelsten. Soll wie auf dem Blatt Priority 1 oben liegen, sortiert man die Serienspalte im Modell absteigend (Sortierspalte).
- **Punkte in der Periodenmitte:** Das Blatt setzt die Punkte auf die Monatsgrenze. ChartKitchen ordnet Stromgrößen wie Vorfälle oder Umsatz ihrer Periode zu und setzt den Punkt deshalb in die Mitte, genau über die Monatsbeschriftung.
- **Szenarien:** Das Stück zwischen zwei Punkten trägt das Szenario des rechten Punkts: Ist im Ton der Serie, Forecast schraffiert, Plan hell mit Umriss; ein Strich am letzten Punkt davor trennt die Blöcke, darunter die Kürzel AC, FC und PL.
- **100 %:** „Stapel-Skala“ = „100 % (Anteile)“ zeigt Anteile mit einer Nachkommastelle, ohne Summenlinie, mit der Marke „100 %“.
- **Sonderfälle:** Eine Periode ohne Werte unterbricht Flächen und Linie, eine einzelne Periode zwischen Lücken wird als schmaler Stapel gezeichnet, eine fehlende Zelle zählt 0. Durchgehend negative Serien liegen unter der Nulllinie, die Summenlinie zeigt dann das Netto. Wechselt eine Serie das Vorzeichen, bleibt es bei gestapelten Säulen, im Bearbeitungsmodus mit Hinweis. „Ausreißer kappen“ wirkt nicht auf die Fläche (eine gekappte Fläche wäre nicht lesbar), ein Skalen-Maximum erweitert die Skala weiter. Mit der Hierarchie Jahr › Monat klappt das Visual die Ebenen selbst auf (solange „Achsengruppen“ nicht aus ist).
- **Interaktion:** Der Tooltip nennt Serie, Wert, Anteil und Periodensumme; Klick und Cross-Highlight blenden die übrigen Zellen ab. Hervorhebung als Band oder als Ellipse um die Summe (ohne Summenlinie als Band); eine Periode findet man über den vollen Namen („2024 · Jul“) oder den Monat („Jul“ trifft jedes Jahr). Kommentar-Marker über dem Summenpunkt.

### Bestand und Fluss über die Zeit (seit 1.55)

Kasse, Personal oder Lager: ein Bestand, der sich durch Zu- und Abflüsse verändert. Der Chart-Typ **„Bestand & Fluss (Zeit)“** (`chart.orientation = stockflow`, Vorlage C20) zeigt alles in einer Grafik und auf einer Skala, nach den IBCS-Blättern 08E bis 08H: oben der Netto-Fluss je Periode, darunter die Zuflüsse über und die Abflüsse unter der Nulllinie und der Bestand als Linie mit Fläche bis null.

![Bestand und Fluss mit „Flüsse vergrößern“ (Blatt 08G): Zu- und Abflüsse und Netto im Faktor ×5, ein Skalenband zeigt denselben Wert in beiden Maßstäben.](../doku-assets/feature-stockflow-zoom.png)

1. **Daten im Langformat:** Kategorie = Zeit (am besten eine Hierarchie wie Jahr › Woche › Tag, alle Ebenen aufgeklappt), „Ist (AC)“ = der Wert, „Stack-Serie“ = die Art der Zeile („Cash in“, „Cash out“, „Cash at hand“), „Waterfall-Typ“ = ein Token je Zeile: `stock` (auch `bestand`, `balance`) für den Bestand, `inflow` (`zufluss`) und `outflow` (`abfluss`) für die Flüsse. Abflüsse dürfen positiv geliefert werden, `outflow` zeichnet sie unter null; ohne Token entscheidet das Vorzeichen. Mehrere Arten je Seite werden gestapelt. Forecast und Plan wie gewohnt über die Measures „Forecast“ und „Plan“ oder das Forecast-Flag.
2. **Bestand ohne Token:** Liefert keine Zeile `stock`, nimmt das Visual die Linien-Measure („Linie (Kombi)“) als Bestand. Das Netto rechnet das Visual selbst (Zuflüsse minus Abflüsse), den Anfangsbestand leitet es ab: Bestand der ersten Periode minus ihr Netto.
3. **DAX-Hinweis:** Ein Bestand ist über die Zeit nicht additiv. Die Bestands-Measure muss deshalb selbst den Stichtagswert liefern (z. B. mit `LASTNONBLANKVALUE` oder `CLOSINGBALANCEMONTH`), sonst stimmt schon der Wochen- oder Monatswert nicht. Perioden ohne Bewegung brauchen trotzdem eine Bestandszeile, sonst reißt die Linie. Über Einheiten oder Regionen darf summiert werden; die Σ-Kachel der Small Multiples tut das (Bestand als Summe, Flüsse und gruppierte Zeitachse bleiben). Die Ø-Kachel mittelt den Bestand über die Kacheln mit einem Bestand; ein fehlender Fluss zählt dort als 0.
4. **Notation:** Ist solide, Forecast schraffiert, Plan hohl bzw. hell, für Säulen, Bestandspunkte und Fläche. Die Punkte sitzen am Periodenende (Stichtag), der Anfangsbestand am Beginn der ersten Periode; negative Bestände sind rosa hinterlegt. Netto und Flüsse stehen im selben Maßstab wie der Bestand, auch wenn die Flüsse dann klein bleiben (Blatt 08G).
5. **Zeitachse:** Aus einer Hierarchie entstehen bis zu zwei Gruppenzeilen (z. B. Woche und Jahr) mit Trennlinien durch alle Panels; die Beschriftung steht unter dem ersten Mitglied. An der Grenze AC | FC | PL steht die gestrichelte Szenario-Linie, mit „Szenario-Kürzel an den Säulen“ darunter AC, FC und PL.
6. **Optionen** (Chart → „Bestand & Fluss“, nur in diesem Modus sichtbar): Netto-Panel und seine Beschriftung (z. B. „Netto-Cashflow“), Fläche, Negativtönung, Anfangsbestand, Lage der Punkte (Ende oder Mitte der Periode) und Achsengruppen. „Kategorien hervorheben“ kreist mit der Vorlage C20 die Bestandszahl einer Periode („2026 · Dec“) oder eine Achsengruppe („W01“, „2026“) ein. Der Summenkopf nennt Σ Zufluss, Σ Abfluss, Netto und den Endbestand, nie eine Summe der Bestände.
7. **YTD, letzter Wert und vergrößerte Flüsse (seit 1.56):** „Kumuliert (YTD)“ bzw. der YTD-Knopf summiert die Flüsse je Art auf (nach dem Ist laufen die Planperioden weiter), der Bestand bleibt wie geliefert; zurückgesetzt wird am Fiskaljahresbeginn, ohne Monatsnamen beim Wechsel des Jahres in der Hierarchie. „Aggregation über die Zeit“ (Chart → Daten & Zeit, `chart.timeAggregation`) legt fest, ob Jahressäule, Tabellenbaum, Trend-Perioden, Kartenwert „Summe“ und Σ-Kopf summieren oder den letzten Wert zeigen (z. B. „Ende 263“); Zeilen mit dem Token `stock` nehmen immer den letzten Wert, über Kacheln und Regionen bleibt der Bestand eine Summe. Der letzte Wert gilt nur über Ebenen, deren Beschriftungen Perioden sind (Jahr, Quartal, Monat, Woche, Datum), in Zeilen wie in Matrix-Spalten; Konten, Regionen und Werke summieren, auch mit „Letzter Wert“. YTD läuft je Flussart über alle Perioden der Kachel, auch wenn in einem Monat die Zeile der Art fehlt. „Flüsse vergrößern“ (`chart.sfFlowZoom`) zieht Flüsse und Netto mit einem runden Faktor auf, wenn sie neben einem großen Bestand nur wenige Pixel hoch wären (Blatt 08G); der Faktor steht als „×5“ an den Namen, ein blaues Skalenband zeigt denselben Wert in beiden Maßstäben. Passt eine Bestandsänderung nicht zum Netto der Periode (Bestand[t] − Bestand[t−1] ≠ Netto[t]), nennt ein Hinweis im Bearbeitungsmodus die Perioden; meist ist die Bestands-Measure nicht semi-additiv oder eine Flussart fehlt.
8. **Noch nicht enthalten:** Jahreszeile aus einer einzelnen Datumsspalte, Achsengruppen in Säulen und Linie, Abweichung des Bestands gegen Plan oder Vorjahr, der Modus in der Demo-Galerie und in der dwg-App.

### Kumulierte Linie mit R12, Monatssäulen und Abstandsmarkern (seit 1.56)

Wo steht das Jahr gegen Plan, und wie entwickelt sich das gleitende Jahr? Die Vorlage **C21** zeigt beides in einer Grafik, nach dem IBCS-Blatt 07C: die kumulierten Linien AC, FC und PL, darüber die gleitende Jahressumme (R12, auf dem Blatt „MAT“), unten die Monatswerte als Säulen, alles auf einer Skala und einer Nulllinie.

![Vorlage C21 (Blatt 07C): kumuliertes Jahr gegen Plan, gleitende Jahressumme (R12), Monatssäulen auf derselben Skala und Abstandsmarker am letzten Ist-Monat und am Jahresende.](../doku-assets/feature-cumulated-r12.png)

1. **Felder:** Kategorie = Monate eines Geschäftsjahrs, „Ist (AC)“, „Forecast (FC)“ oder FC-Kennzeichen, „Plan (PL)“. Für die R12-Linie entweder eine fertige R12-Measure im Feld „Linie“ oder das Vorjahr (PY) für alle zwölf Monate; mit mindestens 13 sichtbaren Perioden rechnet ChartKitchen das Fenster selbst.
2. **Vorlage C21** wählen (Galerie, Gruppe Zeitverlauf): Linie, Basis Plan, kumuliert YTD, R12, Monatssäulen, Abstandsmarker, quadratische Marken (AC gefüllt, FC schraffiert, PL hohl), Werte der Planlinie und Szenario-Kürzel; Δ-Panels und Summenkopf aus.
3. **Abstandsmarker** am rechten Rand: am letzten Ist-Monat AC gegen Plan (Blatt: −192), am Jahresende AC und FC gegen Plan schraffiert (Blatt: +87), mit dünnen Niveaulinien von den Punkten.
4. Dient das Vorjahr nur als Quelle der R12-Linie und ist die Basis Plan, zeichnet ChartKitchen keine Vorjahreslinie. Mit Basis Vorjahr bleibt sie, und die Marker messen gegen PY.
5. Kleine Kacheln (Small Multiples unter 190 px Höhe) zeigen nur die Linien, ohne Säulen und Marker; alle Kacheln teilen eine Skala.
6. Über mehrere Geschäftsjahre (z. B. 24 Monate) bricht jede kumulierte Linie am Neustart der laufenden Summe: kein Strich vom Dezember zum Januar, bei QTD an jedem Quartalsanfang. Die R12-Linie läuft durch.
7. **Noch nicht enthalten:** Monatssäulen auf eigener Skala. Serienlinien je Mitglied stehen im nächsten Abschnitt (C22).

### Serienlinien mit Index (seit 1.56)

Wie haben sich drei Aktien, Werke oder Produkte seit Jahresbeginn entwickelt, unabhängig von ihrem Niveau? Die Vorlage **C22** zeichnet eine Linie je Mitglied des Felds „Stack-Serie“ und setzt alle am Basistag auf 100, nach dem IBCS-Blatt 07A: Werte an den Monatsanfängen, Serienname mit letztem Wert am Linienende, ein Balken für den Verlust von Gamma (−93%).

![Vorlage C22 (Blatt 07A): Kursentwicklung je Aktie, alle Serien am ersten Handelstag auf 100, Werte an den Monatsanfängen, Start-Ende-Balken mit dem Verlust von Gamma (−93 %).](../doku-assets/feature-series-index.png)

1. **Felder:** Kategorie = Zeit, gern als Hierarchie Monat › Tag; „Ist (AC)“ = Wert (Kurs, Menge); „Stack-Serie“ = die Linien (z. B. Aktie). Forecast-Werte zeichnen das Stück zum FC-Punkt gestrichelt. Vorjahr, Plan, Benchmark und die Δ-Panels wirken hier nicht.
2. **Vorlage C22** wählen (Galerie, Gruppe Zeitverlauf): Linie, Serienlinien an, Index (Basis = 100), Werte an Gruppenanfängen, Grautöne, quadratische Marken; Δ-Panels, Summenkopf und kumulierte Sicht aus. Ohne Vorlage: Chart → Linie → „Serienlinien“ einschalten. Der Schalter ist ausdrücklich, eine gebundene Serie allein ändert die Linie nicht.
3. **Index:** Wert ÷ Basiswert × 100 je Serie. Basis ist die unter „Basis-Kategorie des Index“ genannte Kategorie (auch ein Gruppenname wie „Feb“ bei Monat › Tag, dann der erste Tag der Gruppe), sonst die erste Kategorie, in der alle Serien einen Wert über 0 haben, in allen Kacheln dieselbe. Wird die genannte Basis nicht gefunden, nimmt das Visual die automatische und sagt es im Bearbeitungsmodus. Die Achse beginnt bei 0, eine dünne Linie steht bei 100, der Panel-Titel nennt die Basis („Index, 02.01. = 100“). Eine Serie ohne Basiswert (leer, 0 oder negativ: ein negativer Basiswert drehte den Index um) fehlt; ein Hinweis über dem Plot nennt sie in jeder Ansicht. Mit Index wirken Referenzlinie und festes Maximum der Skala nicht.
4. **Werte und Marken:** „Serienwerte“ wählt Endwerte, Gruppenanfänge und Ende (mit Hierarchie jeder Monatsanfang, mit senkrechter Linie bis zum höchsten Punkt; ohne Hierarchie jeder Punkt nach Platz), alle Punkte oder keine. Marken stehen nur an beschrifteten Stellen und am Linienende; gleiche Werte am Basistag stehen einmal.
5. **Start-Ende-Marker:** „Start-Ende-Marker“ nennt Serien (Komma-Liste, * = alle). Am rechten Rand steht ein Balken vom Basisniveau zum Endwert in Gut- oder Schlecht-Farbe, mit Index als Δ % (Blatt: −93%), sonst Δ und Δ % ab dem ersten Wert der Serie. Hervorhebung als Ellipse auf der Serie (z. B. „Gamma Corp.“) umkreist ihren Δ-Wert wie auf dem Blatt. Bei vielen Serien entfallen zuerst die Δ-Beschriftungen (die Balken bleiben), dann rücken die Namen zusammen, zuletzt fallen Namen späterer Serien weg. Endet eine Serie früher, führt eine dünne Linie vom Endpunkt zur Beschriftung.
6. **Farben:** Grautöne (erste oder hervorgehobene Serie in der AC-Farbe, die übrigen abgestuft grau) oder die Gruppenpalette; im Hochkontrast Strichmuster je Serie (sieben Muster). Small Multiples teilen eine Skala, eine Σ-, Ø- oder Rest-Kachel indexiert die Summen bzw. Mittel (nicht die Indizes) und behält die Monatszeile. Kreuzhervorhebung und Auswahl blenden ab: eine Serie, deren Punkte alle abgeblendet sind, wird blass, eine Kategorie ohne hervorgehobenen Punkt liegt hinter einem Schleier. Die Kategorien folgen dem ersten Auftreten in den Zeilen; nach der Kategorie sortieren, sonst beginnt die Achse mit der Kategorie der ersten Zeile.
7. **Noch nicht enthalten:** Kommentar-Marken an Serienpunkten. Im Formatbereich sind mit gebundener Serie die Δ-Schalter, die kumulierte Sicht, der gleitende Durchschnitt, die Gruppentrenner, Pin-Form, Δ-Symbole und Szenario-Kürzel ausgeblendet, der Titel nennt kein „vs.“.

### Scatter-Zeitpfad mit Quotenstrahlen (seit 1.57)

Wie haben sich Umsatz und Vertriebsmannschaft je Sparte über neun Jahre zusammen entwickelt? Die Vorlage **C23** verbindet je Einheit die Punkte der Jahre zu einem dünnen Pfad, nach den IBCS-Blättern 07D und 07E: Jahreslabels an den Punkten, Spartenname am Endpunkt, auf Wunsch Strahlen für feste Quoten wie „Umsatz je Mitarbeiter“.

![Vorlage C23 (Blatt 07D): je Sparte ein Pfad über neun Jahre, Jahreslabels, Spartenname am Endpunkt; für Trucks zeigen Hilfslinien die Start-Ende-Abweichungen Δ X und Δ Y.](../doku-assets/feature-scatter-path-delta.png)

![Quotenstrahlen (Blatt 07E): Strahlen für feste Quoten wie „Umsatz je Mitarbeiter“, hohler Kreis und Beschriftung am Austritt, dazu die Pfade zweier Länder.](../doku-assets/feature-scatter-ratio-rays.png)

1. **Felder:** Kategorie = Periode (Jahre in der gewünschten Reihenfolge, wie beim Play-Button); „Ist (AC)“ = Y (z. B. Umsatz); „X-Achse (Scatter)“ = X (z. B. Vertriebsmitarbeiter); „Stack-Serie“ = Einheit (Sparte, Land). Ohne Serie entsteht ein einziger Pfad. Small Multiples geben Pfade je Kachel, Forecast-Werte (Flag oder FC-Measure) kennzeichnen Prognose-Perioden. Die Sortierung des Visuals auf der Periode lassen: nach einem Measure sortiert entsteht ein Zickzack, bei Jahreszahlen steht dann im Bearbeitungsmodus ein Hinweis.
2. **Vorlage C23** wählen (Galerie, Gruppe Zeitverlauf): Scatter, Zeitpfad als Linie, Periodenlabels auto, Farbe je Gruppe, Quadranten, Trend, Bewegungspfeile und Play aus. Ohne Vorlage: Scatter / Bubble → „Zeitpfad“ auf „Linie durch die Perioden“.
3. **Pfad:** dünne Linie in der Farbe der Einheit unter den Punkten. Fehlt X oder Y in einem Jahr (oder liegt der Punkt außerhalb fixierter Achsen), bricht der Pfad dort; ein Jahr ohne Zeile wird durchverbunden. Segmente in ein Prognose-Jahr sind gestrichelt, Prognose-Punkte hohl. Der Name der Einheit steht am Endpunkt, die Legende entfällt. Der Pfad ersetzt die Bewegungspfeile und die Vorjahres-Blasen.
4. **Periodenlabels:** Auto beschriftet erstes und letztes Jahr jeder Einheit immer und die übrigen, wo Platz ist; dazu „Start und Ende“, „Alle Perioden“ und „Aus“. Vierstellige Jahre werden zu „'17“ verkürzt. Ist „Datenbeschriftungen anzeigen“ aus, entfallen die Periodenlabels, die Namen am Endpunkt bleiben. Labels meiden die Pfadsegmente. „Pfeil am Pfadende“ setzt eine Spitze auf das letzte Segment.
5. **Start-Ende-Abweichungen** (wie bei Trucks in 07D): Einheit in „Kategorien hervorheben“ eintragen und den Schalter einschalten. Hilfslinien führen vom ersten und letzten Punkt zu den Achsen, Δ X steht als Pfeil unter der X-Achse, Δ Y als Pfeil rechts neben dem Plot in Gut- oder Schlecht-Farbe. Der Pfad der hervorgehobenen Einheit wird kräftiger.
6. **Quotenstrahlen** (wie in 07E): Skala & Referenzlinie → Scatter-Achsen → „Quotenstrahlen (Scatter)“, z. B. „1; 0,7; 0,35“, dazu die Einheit „mEUR/Rep“. Jeder Strahl Y = k · X läuft vom Ursprung bis zum Achsenende, dort stehen ein hohler Kreis und die Quote. Die Strahlen ziehen die 0 in beide Achsen; für das Blatt die Achsen auf 0 bis 20 und 0 bis 14 fixieren. Der Tooltip nennt dann die Quote jedes Punkts. Die Quote gilt in den Einheiten der Daten, nicht der Achsenanzeige: liegt Y in EUR und zeigt die Achse Mio., lautet die Eingabe „1M“. Liegen zwei Labels zu dicht, weicht eines zur Seite aus, steht nur als Zahl oder entfällt (die Quote bleibt im Tooltip). In Kacheln stehen die Labels oben nur in der ersten Zeile und rechts nur in der letzten Spalte; den Platz dafür und für die Δ-Marker reserviert jede Kachel, damit alle dieselbe Skala in Pixeln behalten.
7. **Play-Button:** Mit Zeitpfad wächst der Pfad beim Abspielen bis zum gezeigten Jahr; die Periodenlabels kommen am Ende zurück. Exporte zeigen den ganzen Pfad.
8. **Abweichungen vom Blatt:** Y-Ticks in Fünferschritten, die Achsen reichen um den Markerrand über das Achsenende hinaus (die Strahlen enden genau dort), Δ X neutral statt blau.

### Blasen mit Kreissegment und Gesamtblase (seit 1.57)

Wie groß ist jeder Markt, und welchen Teil davon haben wir? Die Vorlage **C24** zeichnet nach den IBCS-Blättern 10E und 10G jede Blase in einer hellen Tönung ihrer Farbe und darauf unseren Teil als Kreissegment ab 12 Uhr im Uhrzeigersinn; eine Gesamtblase je Kachel zeigt die Summe.

1. **Felder:** Kategorie = Einheit (z. B. Branche); „Ist (AC)“ = Y (Marktwachstum); „X-Achse (Scatter)“ = X (relativer Marktanteil); „Blasengröße“ = Marktvolumen; neu **„Blasenanteil (optional)“** = unser Teil. Für Farben je Branche dieselbe Spalte in „Stack-Serie“, für ein Land je Kachel „Small Multiples“.
2. **Vorlage C24** wählen (Galerie, Gruppe Korrelation): Farbe je Gruppe, Werte in den Blasen, deckend, Gesamtblase an, größte Einzelblase bis 100 px (die Kachelgröße deckelt), X-Referenzlinie bei 1, Quadranten und Größenlegende aus.
3. **Blasenanteil als:** „Wert“ liest den Teil in der Einheit der Blasengröße (23 von 199), „Quote“ einen Anteil von 0 bis 1. Anteil 1 füllt die Blase ganz, 0 zeigt nur den Kreis; Werte außerhalb werden begrenzt, im Bearbeitungsmodus steht ein Hinweis (bei einer Quote über 1: „0 bis 1 erwartet“). Ein leerer Anteil zeigt die helle Blase ohne Segment. Unter 6 px Radius entfällt das Segment. Der Teil steht im Format seines Measures im Tooltip, dazu der Anteil in %. Nicht im Play-Modus und nicht mit „Form je Gruppe“ (Hinweis im Bearbeitungsmodus).
4. **Gesamtblase:** Fläche = Summe aller Blasen der Kachel, Lage = größengewichtetes Mittel (Frankreich im Blatt: 1,08 und 5,32), Segment = Summe der Teile. Sie erscheint erst ab zwei Blasen in der Kachel. Kreis und Segment liegen hinter den Blasen, Summe und Teil darüber. Sie ist nicht auswählbar und rechnet auch bei einer Auswahl über alle sichtbaren Blasen. „Max. Blasenradius“ gilt für die größte Einzelblase, die Gesamtblase wird flächentreu größer (höchstens 40 % der kürzeren Plotkante). Nicht im Play-Modus und nicht auf dem Zeitpfad. „Farbe der Gesamtblase“ ist neutral grau, für das Blatt Rot wählen.
5. **Legende:** hinter den Branchen ein Segment-Symbol mit dem Namen des Teils und „Σ“ mit dem Namen der Größe. Hochkontrast: Papierkreis mit Umriss, Segment in Vordergrundfarbe, Gesamtblase gestrichelt.
6. **Abweichungen vom Blatt:** Gesamtblase hinter statt über den Blasen, Standardfarbe grau statt Rot. Für 10G mit 24 Ländern: auf 1920 × 1080 „Spalten“ 6 (4 Zeilen × 6 Spalten wie das Blatt) und „Max. Blasenradius“ 50, sonst wie 10E; ohne feste Spaltenzahl ordnet das Visual 24 Kacheln als 5 × 5 an (dann Radius 40), Kacheltitel und Achsentitel kosten Höhe, sehr kleine Blasen (unter 6 px) zeigen kein Segment.

### Linie, Scatter-Zeitpfad und Jahressäule (seit 1.60)

1. **Endspalte der Linie entzerrt** (Fehlerkorrektur, Blatt 07C): In der kumulierten Linie mit Optionen weichen die Werte der letzten Kategorie (Ist bzw. Forecast, Vergleichslinie, gleitendes Jahr R12) den Markern und einander aus, nach oben bzw. unten bis an den Rand des Panels. Das gleitende Jahr entfällt am Jahresende, wenn es dieselbe Zahl wie Ist bzw. Forecast zeigt und sonst auf einem Marker läge. Kürzel und Abstandsmarker folgen. Es ändern sich nur Diagramme, in denen dort etwas übereinanderlag.
2. **Farbe von Δ X** (Chart → Scatter / Bubble, `chart.scatterPathDeltaXColor`, mit Zeitpfad und Start-Ende-Abweichungen): „Neutral (Tinte)“ (Standard) oder „Hervorhebungsfarbe“. Pfeil, Spitze und Zahl Δ X stehen dann in der Hervorhebungsfarbe des Scatters (Blatt 07D), im Hochkontrast in Tinte. Δ Y bleibt unverändert.
3. **Kommentar am Jahres-Δ** (Blätter 03A, 03B): Die Jahressäule nimmt einen Kommentar auf, über „Kommentar zur Jahressäule“ (Chart → Daten & Zeit, `chart.yearComment`) oder im Kommentarmodus per Klick auf die Jahressäule. Der nummerierte Marker sitzt im Jahres-Δ-Balken (sonst am Δ %-Pin oder in der Jahressäule), die Nummer folgt auf die Monatskommentare, die Fußnote steht zuletzt im Kommentar-Panel. Ohne Kommentar bleibt alles wie bisher.

### Jahressäule mit eigener Skala

![Monate gegen Plan, rechts die Jahressäule AC + FC auf eigener Skala (×0,1). Das blaue Band steht in beiden Skalen beim selben Wert, die schräge Linie verbindet die beiden Bänder; ΔPL und ΔPL % der Jahressumme stehen in den Abweichungs-Panels (IBCS-Blätter 03A und 03B).](../doku-assets/feature-year-column.png)

1. Seit 1.54: Chart → Daten & Zeit → „Jahressäule (eigene Skala)“ einschalten (nur Säulen). Die Vorlage C19 „Säulen gegen Plan mit Jahr“ setzt das zusammen mit Basis Plan und den Szenario-Kürzeln.
2. Die Jahressäule summiert alle Monate mit Wert: AC als voller Sockel, FC schraffiert darauf, dahinter PY bzw. PL. Fehlt die Vergleichsbasis für einzelne Monate, rechnet die Säule nur über die Monate mit Basis, damit die Abweichung Gleiches mit Gleichem vergleicht, und sagt das in der Beschriftung, z. B. „2025 (9/12)“. Vorläufige Monate zählen wie Ist.
3. Die eigene Skala ist immer ein runder Bruchteil der Monatsskala (z. B. ×0,1) auf derselben Nulllinie und wird ausgewiesen: der Faktor in der Lücke an der Nulllinie, derselbe Wert als blaues Band in Monaten und Jahressäule. Die Abweichungen der Jahressumme laufen auf der Skala der Monats-Abweichungen, wie im Blatt. Ist die Jahresabweichung mehr als viermal so groß wie die größte Monatsabweichung, bekommt sie denselben Faktor wie die Jahressäule, ausgewiesen neben dem Balken.
4. „Beschriftung der Jahressäule“ setzt den Text unter der Achse (z. B. 2025, leer = Σ). Die Σ-Kopfzeile entfällt, die Jahressäule ersetzt sie.
5. Wirkt nicht bei kumulierter Sicht (YTD ist dort schon die letzte Säule), Wasserfall-Brücke, Stapeln, GuV-Zeilen und in sehr kleinen Kacheln. Small Multiples teilen eine Jahresskala.
6. „Szenario-Kürzel an den Säulen“ (Gruppe Darstellung) schreibt AC unter den ersten Ist-Monat, FC unter den ersten Forecast-Monat und AC/FC neben die Teile der Jahressäule.

### Position der Σ-Zeile

![Σ-Zeile oben (totalRowPosition top): die Summe steht unter dem Kopf, die Einzelzeilen folgen darunter.](../doku-assets/feature-total-top.png)

1. Unter Chart → Tabelle → „Position der Σ-Zeile“ wählst du „Oben“ (direkt unter dem Kopf, IBCS) oder „Unten“ (Standard, deutsche GuV-Lesart).
2. In beiden Fällen bleibt die Σ-Zeile beim vertikalen Scrollen fixiert.
3. Seit 1.54 zeigt „Σ-Zeile als Szenario-Legende“ in der Balkenspalte nur die Summen mit ihren Szenario-Zeichen (■ AC, □ PL) statt eines langen Summenbalkens. Die Zeilenbalken behalten so die volle Spaltenbreite, wie in den IBCS-Blättern 04A bis 04C.

### Tabellen-Komfort: Zebra, Gitter, Dichte, Suche, Sortierung

![Lesekomfort: Zebra-Streifen und Gitterlinien plus aufgeklappte Hierarchie Region→Land mit Einrückung und Chevrons.](../doku-assets/feature-table-comfort.png)

1. Unter Chart → Tabelle stellst du Zebra-Streifen, Zeilenhöhe (kompakt/normal/luftig) und Gitterlinien (horizontal/keine/beide) ein.
2. Mit einem zweiten Kategorie-Feld entsteht eine Hierarchie (z. B. Region → Land): per Chevron klappst du einzelne Zeilen auf, mit dem Doppelchevron ⇕ im Kopf alle.
3. Über das Lupen-Symbol durchsuchst du die Zeilennamen; ein Klick auf eine Spaltenüberschrift sortiert nach dieser Spalte (erneut: aufsteigend / aus).

### GuV-Statement & Zeilentypen

1. Im Modus „GuV-Statement“ (oder Wasserfall) legst du über die Rolle „Waterfall-Typ“ (rowType) je Zeile fest, was sie ist: Ergebniszeile (Zwischensumme, Anker), Bewegung oder Margenzeile. Seit 1.53 geschieht das über Token, die auch Flags wie „nachrichtlich“ oder „davon“ tragen — siehe den nächsten Abschnitt.
2. Ohne diese Rolle (oder zusätzlich als Override) strukturierst du per Listen in Chart → Tabelle: Ergebniszeilen (fett, Anker), Zeilen aus Summen ausnehmen, ausblenden, einrücken (davon), Grafik nur für gelistete Zeilen.
3. Formelzeilen (z. B. „Marge = EBIT / Umsatz“) und Zahlenformate pro Zeile (z. B. „Marge = 0,0 %“) ergänzen berechnete bzw. gemischte €-/%-/Stück-Zeilen.
4. Der Struktur-Modus (Chart → Tabelle → „Zeilen-Struktur bearbeiten“) setzt diese Eigenschaften per Klick auf eine Zeile; die Wahl wird in den Listen persistiert. Eigenschaften, die per Token aus den Daten kommen, erscheinen dort angehakt und gesperrt — sie lassen sich nur im Modell ändern.

### Zeilenstruktur per Token: die Rolle „Waterfall-Typ“ (rowType, seit 1.53)

Zeilennamen sind kein stabiler Datenvertrag: Wer eine Zeile umbenennt oder übersetzt, verliert die Wirkung der Namenslisten. Seit 1.53 trägt deshalb die Rolle „Waterfall-Typ“ (technisch `rowType`) die Struktur datengetrieben — eine Spalte in der Kontendimension, je Zeile ein oder mehrere Token. Umbenennen, Übersetzen und Mehrsprachigkeit brechen nichts mehr.

| Token | Aliasse (Auswahl) | P&L-Wert | Wirkung · entspricht der Liste |
| --- | --- | --- | --- |
| total | summe, ergebnis, zwischensumme, sum, subtotal, result, formel | Subtotal, Formula | Ergebniszeile: fett, Trennlinie, Anker im Wasserfall, nicht in Σ · „Ergebniszeilen“ |
| pct | prozent, marge, quote, kennzahl, margin, ratio, kpi | KPI | Margenzeile: %-Anzeige, Δ in Prozentpunkten · keine Liste |
| exclude | nachrichtlich, ausnehmen, memo | — | nicht in Σ, Skalen und Kaskade, dezent dargestellt · „Aus Summen ausnehmen“ |
| hide | ausblenden, versteckt | — | ausgeblendet, Σ rechnet weiter · „Zeilen ausblenden“ |
| davon | of-which, thereof | — | eingerückt und dezent · „Zeilen einrücken (davon)“ |
| invert | invertieren, kosten, cost | — | Wertung umgekehrt (Mehrkosten sind schlecht) · „Invertieren je Kategorie“ |
| emphasize | hervorheben, highlight | — | IBCS-Hervorhebung (EMPHASIZE) · „Kategorien hervorheben“ |
| graphic | grafik, chart | — | nur Zeilen mit diesem Token zeigen Balken-/Pin-Grafiken · „Grafik nur für diese Zeilen“ |
| stock · inflow · outflow | bestand, balance · zufluss · abfluss | — | seit 1.55, nur im Chart-Typ „Bestand & Fluss“: Bestandszeile, Zufluss, Abfluss · keine Liste |
| detail | normal, delta, konto, leer | Account, Separator | normale Bewegungszeile · nichts |

1. **Trenner:** Mehrere Token pro Zelle trennst du mit Komma, Semikolon, Leerzeichen oder `|`; Groß-/Kleinschreibung ist egal — z. B. `total; graphic` oder `davon | exclude`.
2. **Vereinigung mit den Listen:** Wirksam ist die Vereinigung aus Rolle und Liste. Die Listen in Chart → Tabelle bleiben als Override für Modelle ohne Rollen-Spalte; doppelte Angaben schaden nicht, eine Liste hebt aber kein Token auf — dafür das Modell ändern.
3. **Bestehende Berichte:** Zellen mit den bisherigen Werten `sum`, `delta` und `pct` verhalten sich unverändert. Eine Zelle nur mit Flags (z. B. nur `invert`) trifft keine Strukturaussage; trägt die Spalte ausschließlich solche Zellen, gilt das Modell nicht als GuV.
4. **Hierarchien:** Token gelten für das Blatt, das den Wert trägt; Elternknoten erben nur die Struktur des ersten Kindes, keine Flags.
5. **Unbekannte Token** (Tippfehler, freie Texte wie „Erlös“) werden ignoriert. Nur im Bearbeitungsmodus nennt ein Hinweis unten rechts im Chart bis zu drei davon (plus „+n“); Leser und Exporte sehen nichts.

**Beispiel:** eine Spalte `DimKonto[RowType]` neben dem Kontonamen, der als Kategorie gebunden ist:

| Konto (Kategorie) | Zelle in rowType | Ergebnis |
| --- | --- | --- |
| Umsatzerlöse | `Account` | normale Zeile |
| davon Export | `davon \| exclude` | eingerückt, nicht in Σ |
| Materialaufwand | `Account; invert` | normale Zeile, Wertung umgekehrt (Kosten) |
| Rohertrag | `Subtotal` | Ergebniszeile (fett, Anker) |

**Eine Spalte für beide Visuals:** Dieselbe Spalte speist das [P&L Statement byDatenWG](../pnl-doku.html#data) (Rolle „Zeilentyp“: Account · Subtotal · Formula · KPI · Separator). ChartKitchen versteht diese Werte direkt, ein übersetzendes Hilfs-Measure ist nicht mehr nötig. Das P&L Statement liest aus der Zelle nur seine eigenen Werte; Zusatz-Token wie `davon` oder `invert` stören es nicht, wirken dort aber auch nicht. Schreibe in der gemeinsamen Spalte daher `Subtotal` statt `total` — nur ersteres kennt auch das P&L Statement.

### Kommentare

![Kommentare: nummerierte Marker ① ② an den betroffenen Säulen und die zugehörige Kommentarliste rechts neben dem Chart.](../doku-assets/feature-comments.png)

![So sieht es in Power BI Desktop aus: Kommentar-Modus: nummerierte Marker ①–④ sitzen an den betroffenen Balken, die zugehörigen Notizen stehen als Liste rechts neben dem Chart.](../doku-assets/pbi/pbi-comments.png)

1. Binde eine Text-Measure in die Rolle „Kommentare“ — Kategorien mit Text bekommen einen nummerierten Marker ① ②, die Liste steht rechts neben dem Chart und bleibt im Export sichtbar.
2. Alternativ aktivierst du unter Kommentare → „Kommentare im Chart erfassen“ den Kommentar-Modus: ein Klick auf eine Kategorie öffnet ein Eingabefeld, der Text wird im Bericht gespeichert (bookmark-fähig, wandert mit der PBIX).
3. Kommentarliste ein-/ausblenden und die Schriftgröße stellst du in derselben Karte „Kommentare“ ein.

### Finance-Format

![Finanz-Format: Negativwerte in Klammern statt mit Minus, kombiniert mit den GuV-Zeilentypen Summe, Delta und Marge.](../doku-assets/feature-finance.png)

1. Unter Datenbeschriftungen → „Finance-Format (Klammern)“ werden negative Werte in Klammern statt mit Minuszeichen dargestellt — (1.234) — und Null als „–“.
2. Das gilt für Wert- und Δ-Beschriftungen inklusive Δ % und passt zu den GuV-Zeilentypen Summe, Delta und Marge.

### Formatstring: skalierende Kommas und Dezimalstellen wie Format (seit 1.60)

![Säulen AC gegen PY mit Format #,##0.0, und Berichtseinheit über dem Titel](../doku-assets/feature-format-commas.png)

*Format „#,##0.0,“ am Measure: 81.512 steht als „81,5“, die Abweichungen mit derselben Nachkommastelle. Darüber die Titelzeile „wer“ aus „Berichtseinheit (Zeile darüber)“.*

1. **Skalierende Kommas** (Fehlerkorrektur, keine Einstellung): Ein Komma direkt hinter dem letzten Ziffernplatzhalter teilt durch 1.000, zwei Kommas teilen durch 1 Mio., wie in Excel und Power BI. Bis 1.59 zeigte ChartKitchen 81.512 mit `#,##0.0,` als „82“ in der Grafik und als „81.512,0,“ in der Tabelle. Seit 1.60: `#,##0,` → „82“, `#,##0.0,` → „81,5“, `#,##0,,` zeigt 81.512.345 als „82“, `#,##0,.00` → „81,51“. Die Nachkommastellen kommen bei diesen Formaten immer aus dem Format, Abweichungen zeigen dieselben Stellen, ohne die Regel „höchstens drei Ziffern“. Abschnitte für negative Werte (`#,##0.0,;(#,##0.0,)`) und Formate ohne Tausendertrennzeichen (`0.0,`) gehen ebenso.
2. Ist unter Datenbeschriftungen → Einheiten eine Anzeigeeinheit (Tausend, Millionen …) gewählt, gilt sie, und das Format teilt nicht zusätzlich. Ein Komma in Anführungszeichen (`"T,€"`) bleibt Text. Es ändern sich nur Berichte mit solchen Formaten.
3. **Dezimalstellen wie Format** (Datenbeschriftungen, `labels.decimalsFromFormat`, Standard aus): Ist die Option an, zeigen die Beschriftungen die Nachkommastellen aus dem Formatstring des Measures, wie Tooltips und die Standard-Visuals: `#,0` → 0, `#,0.0` → 1, `#,0.00 €` → 2; `#` ist wahlweise (`#,0.##` zeigt „12,5“ und „12“). Es gilt nicht die Regel „höchstens drei Ziffern“, Abweichungen zeigen dieselben Stellen. „Dezimalstellen“ wird ausgeblendet, wenn die Option an ist, die Anzeigeeinheit „Keine“ ist und das Format Stellen nennt; sonst gilt es weiter.
4. **Grenzen:** Die Option wirkt nur, solange das Visual nicht selbst skaliert (Anzeigeeinheit Tsd. oder Mio. im Formatbereich oder automatisch ab 10.000); dann bleibt es bei der Regel des Visuals. Prozent, Promille, Exponent und Formate ohne Ziffernplatzhalter behalten ebenfalls die Regel des Visuals. Abschnitte mit verschiedenen Stellen (`#,0;(#,0.00)`) nehmen die Stellen des positiven Abschnitts. Bestehende Berichte zeichnen unverändert, solange die Option aus ist.

### Gerundete Null mit oder ohne Vorzeichen (seit 1.58)

Eine Abweichung, die nicht null ist, aber auf null rundet, druckt standardmäßig mit Vorzeichen („+0,00M“, „−0,0%“): Die Richtung bleibt neben Pin oder Balken lesbar. Die Referenzblätter schreiben sie ohne Vorzeichen.

1. „Gerundete Null“ (`labels.roundedZero`, Datenbeschriftungen) wählt „Vorzeichen behalten (+0,0)“ (Standard) oder „Ohne Vorzeichen (0,0)“. Ohne Vorzeichen entfallen auch die Finanzklammer und das „±“ des GuV-Statements: „0,00M“, „0,0%“, „0,0Pp“.
2. Gilt für alle Δ-, Δ %- und Netto-Beschriftungen, die Pp-Texte von Tabelle und Matrix, das GuV-Statement, das Index-Δ der Serienlinien und die Pp-Labels der Differenzmarker. Exakte Nullen tragen nie ein Vorzeichen.
3. Alle Vorlagen C01 bis C25 setzen „Ohne Vorzeichen“. Ein Bericht, der eine Vorlage schon vor 1.58 angewandt hat, behält seine Anzeige, bis die Vorlage erneut angewandt wird; der Chip „↺ Zum Template zurück“ erscheint dadurch nicht.
4. KPI-Karten drucken eine gerundete Null immer ohne Vorzeichen, unabhängig von dieser Einstellung.

### ChartKitchen-Titel, Fußzeilen & Beschriftungen

![ChartKitchen-Titel und Fußzeilen: „KPI · Einheit · Zeitraum: Szenarien“ mit Botschaftszeile oben, Filterkontext und Datenstand als Fußzeilen unten.](../doku-assets/feature-title.png)

1. Der Titel („KPI · Einheit · Zeitraum: Szenarien“) entsteht automatisch; KPI-Name und Zeitraum überschreibst du in der Karte „ChartKitchen-Titel“. Seit 1.52.1 nennt er die Einheit einmal in Langform („in Mio. EUR“) und hängt kein Szenario-Suffix an, wenn der Zeitraum schon Szenariokürzel nennt (Abschnitt „Skalierung nach IBCS 2.0 / ISO 24896“).
2. **Berichtseinheit (Zeile darüber)** (seit 1.60, `ibcsTitle.unitLine`): die Titelzeile „wer“ über dem KPI-Namen, also Unternehmen, Segment oder Konsolidierungskreis, wie im P&L Statement. Leer = keine Zeile. Mit Zeile rücken KPI-Zeile und Botschaft eine Zeile tiefer, die Plotfläche wird entsprechend niedriger (Beispiel im Bild unter [Formatstring](#formatcommas)).
3. Eine Botschaftszeile (IBCS: SAY) trägst du oben ein oder lässt sie über „Automatische Botschaft“ aus Gesamtabweichung und größten Treibern erzeugen.
4. Zwei Fußzeilen sind möglich: „Fußzeile (Datenstand · Quelle)“ unten links und die Filter-Fußzeile mit der gebundenen Filter-Info-Measure plus dem Anzeige-Zustand (YTD, Top-N, Sortierung …).
5. Alle Schriften skalierst du zentral über Datenbeschriftungen → Größen-Preset (HD/Full HD/UHD — identisch zur Start-Hub-Leiste) und den Faktor „Alle Beschriftungen skalieren %“; die Beschriftungs-Dichte steuert das Ausdünnen.

### Schlankere Titel: Scatter und technische Paneltitel (seit 1.58)

Graue Untertitel, die nur den Charttyp oder ein womöglich falsches Szenario nennen, sind seit 1.58 standardmäßig aus. Der Platz der Titelzeile bleibt, keine Skala verschiebt sich.

1. **Scatter und Bubble:** kein „Scatter · AC × X-Name“ mehr im Paneltitel, kein „(AC)“ am Titel der Y-Achse und kein „· AC“ im automatischen Diagrammtitel. Bei einer Abweichungsachse (etwa ΔPL % als Measure wie in C18) wäre „AC“ falsch. Die übrigen Titelteile (○ Blasengröße, Farbe = Δ, Punkte außerhalb) bleiben. Zurückholen lässt sich beides mit „Charttyp im Paneltitel“ (`chart.scatterTypeTitle`) und „Szenario am Titel der Y-Achse“ (`chart.scatterScenarioTag`) unter Chart → Scatter / Bubble.
2. **Technische Paneltitel:** kein „AC · gestapelt“ über gestapelten Säulen, Balken und Flächen, keine Leseanleitung im Marimekko, „PY → AC/FC“ ohne „Brücke + Monatssäulen“ in der Integrierten Brücke. Szenario- und Abweichungstitel (AC · FC, ΔPY, ΔPL %), „Anteile in %“, Faktor und Achsenschnitt bleiben immer. Zurückholen: „Charttyp in Paneltiteln“ (`chart.panelTypeTitles`, Chart → Darstellung). Pareto, Dumbbell und der Wasserfall sind nicht betroffen.
3. Die Vorlagen C09, C10, C18, C23 und C24 setzen beide Scatter-Schalter, die Vorlagen C01, C02, C05, C07 und C25 die Paneltitel ausdrücklich aus.

> **Bestehende Berichte:** Der Standard „aus“ gilt für alle Berichte ohne gesetzte Einstellung: Scatter und Bubble verlieren den Typ-Titel und das „AC“, gestapelte Charts, Marimekko und Integrierte Brücke ihre technischen Untertitel. Mit den Schaltern an sieht alles aus wie in 1.57.

### Monitoring-Karten (Ampel & Bullet)

![Monitoring-Karten: Statusstreifen und Hintergrund-Ampel bewerten AC gegen den Benchmark, ΔBM-Zeile und Bullet-Mikrografik je Kachel.](../doku-assets/feature-cards-status.png)

![So sieht es in Power BI Desktop aus: Monitoring-Karten je Land: der farbige Statusstreifen links bewertet AC gegen den Benchmark, darunter der ΔPY-Wert absolut und in Prozent.](../doku-assets/pbi/pbi-monitoring.png)

1. Im KPI-Karten-Modus steuerst du unter Chart → KPI-Karten die Status-Basis: gegen die Abweichungsbasis (ΔPL/ΔPY) oder gegen die gebundene Benchmark-Measure.
2. Die Hintergrund-Färbung (Ampel) samt Intensität und die Highlight-Richtung (beide / nur schlecht / nur gut) bewerten AC gegen diese Basis.
3. Das Bullet gegen die Benchmark (optional mit Zoom auf den Zielbereich) und die Mini-Brücke zeigst du je nach Bedarf; mit „Karten: gleiche Skala“ teilen alle Mini-Brücken einen Maßstab; sortieren kannst du nach Abweichung (größte oben-links).
4. Für die Benchmark-Bewertung muss die Benchmark-Rolle gefüllt sein.

### Trend-Karten: KPI-Karten mit Zeitreihe

1. Ziehe zusätzlich zur Kategorie ein Zeitfeld in die Rolle „Trend (Zeit)“ — jede KPI-Karte wird zur Serie (seit 1.47).
2. Unter Chart → KPI-Karten wählst du das Mini-Chart: Sparkline (mit PY-Geisterlinie, FC gestrichelt, letzter Ist-Punkt beschriftet) oder nullbasierte Säulen (Negative unter der Nulllinie, FC schraffiert) — oder Aus.
3. Der Kartenwert zeigt „Letzter Wert“ (Standard — Δ-Zeilen und Ampel beziehen sich konsistent auf dieselbe Periode) oder „Summe“.
4. Ohne Trend-Feld bleibt alles exakt wie bisher; andere Modi ignorieren die Rolle (die Zeilen werden re-aggregiert).

### KPI-Karten: ruhiges Raster, fehlende Basis und verdeckte Zeilen (seit 1.58)

Ein Kartenband liest sich seit 1.58 wie eine Tabelle: gleiche Positionen, gleiche Zeilen, gleiche Schreibweise. Eine neue Einstellung gibt es dafür nicht.

![Drei Kartenbänder mit Sortierknopf, Markierung +1 Δ und PY n.a.](../doku-assets/feature-cards-158.png)

*Oben: Sortierknopf in der Titelzeile, Δ-Blöcke aller Karten an derselben Stelle, typografisches Minus. Mitte: „+1 Δ“ über dem Δ-Block meldet eine verdeckte Zeile. Unten: Der ersten Jahreskarte fehlt das Vorjahr, sie zeigt „PY n.a.“.*

1. **Δ-Block an fester Position:** Im flachen Layout beginnt der Δ-Block aller Karten an derselben Stelle, hinter der breitesten Titel- oder Wertspalte; die Δ-Werte stehen untereinander. Ist rechts nichts zu zeichnen (keine Mini-Brücke, kein Trend, kein Bullet), rückt der Block Richtung Kartenmitte, höchstens bis zur Mitte.
2. **Ein Zeilenraster für alle Karten:** Alle Karten teilen die Zeilen, die irgendeine Karte zeigt (Referenzwerte zuerst, dann ΔPL, ΔPY, ΔBM in fester Reihenfolge). Fehlt einer Karte die Basis, steht an ihrem Platz grau „PY n.a.“ bzw. „PL n.a.“.
3. **Typografisches Minus:** Kartenwert, Referenzwert-Zeilen und Trend-Beschriftung schreiben negative Werte mit „−“ wie die Δ-Zeilen. Textpräfixe und Einheiten bleiben unverändert.
4. **Gerundete Null ohne Vorzeichen:** Ein Wert, der auf null rundet, steht in den Karten immer ohne Vorzeichen und ohne Klammer („0,0M€ · +0,1%“), unabhängig von `labels.roundedZero`. Farbe, Pfeil und Statusstreifen folgen weiter dem ungerundeten Δ; grau wird eine Zeile nur, wenn Δ und Δ% beide null lesen.
5. **Verdeckte Zeilen werden gezählt:** Passt eine Δ-Zeile nicht auf die Karte, erscheint „+n Δ“ (mit Referenzwert-Zeilen neutral „+n“). Der Tooltip nennt die verdeckten Zeilen; die Marke ist per Tastatur erreichbar und im Export sichtbar.
6. **Sortier- und Ausnahmeknopf mit eigenem Platz:** Die Knöpfe ↕ und ⚠ liegen nicht mehr über der letzten Karte. Sie stehen rechts in der Titelzeile des Visuals, bei Small Multiples kompakt im Kachelkopf, sonst in einer eigenen Kopfzeile oder, wenn dafür die Höhe fehlt, kompakt in der Ecke der letzten Karte der ersten Reihe. Ohne Titel und mit aktivem Modus-Chip (Kommentar, Struktur, Vergleich) reserviert das Visual oben ein Band für Chip und Knöpfe. Der Export zeichnet keine Knöpfe.
7. **Niedrige Karten:** Reicht die Höhe nicht, wird zuerst der Wert kleiner, dann rücken Titel und Wert zusammen, zuletzt steht der Wert allein (der Titel bleibt im Tooltip). Kartentext ragt nicht mehr unter den Rand.

> **Bestehende Berichte:** Im flachen Layout steht der Δ-Block an neuer Position, bei ausgeschalteten Balken weiter rechts. Gerundete Nullen verlieren Vorzeichen und Finanzklammer, negative Kartenwerte zeigen „−“, Karten ohne eine Basis zeigen „PY n.a.“ bzw. „PL n.a.“. Im Stapel-Layout ändern sich nur die Breite der Label-Spalte und die n.a.-Zeilen.

### Neu in 1.61: Notation und Bedienung (Welle 5)

Alle Punkte sind neue Schalter oder Vorlagen-Werte. Bestehende Berichte zeichnen unverändert, bis du einen Schalter setzt oder eine Vorlage neu anwendest.

1. **Neutrale Abweichung:** „Neutral je Kategorie“ (Chart › Vergleich & Abweichung, `chart.neutralList`) oder der Zeilentyp-Token `neutral` zeichnet Abweichungen ohne Wertung in Blau (Farben › „Neutrale Abweichung“, Standard #2F75B5), auch in FC-Schraffur.
2. **Farbpresets:** Farben › „Abweichungsfarben-Preset“ kennt neben Teal/Rot und Blau/Orange jetzt „Grün/Rot (klassisch)“ (#8CB400/#FF2600 wie im P&L Statement) und „S/W-Druck“: Gut dunkelgrau, Schlecht mittelgrau mit waagrechten Streifen, Neutral hellgrau. Blau/Orange zeigt Neutral violett, weil Blau dort „gut“ ist. „Streifen für schlechte Abweichung“ legt die Streifen in jedem Preset als zweiten Kanal über schlechte Flächen; die diagonale Schraffur bleibt der Prognose vorbehalten. Hochkontrast bleibt bei Vordergrund und Hintergrund.
3. **Zahlen-, Einheiten- und Zeitstil** (Datenbeschriftungen): „Zahlenstil“ Notation schreibt 1 234 mit schmalem Leerzeichen (U+202F) und echtem Minus (Beschriftungen, Abweichungen, Δ % und Summen; Scatter-Achsen und Zeilenformate der Tabelle noch nicht). „Einheitenstil“ Immer kurz schreibt kEUR und mEUR auch auf Deutsch. „Zeitstil“ Notation schreibt Datumskategorien als ISO-Datum (2026-03 bzw. 2026-03-05), die kumulierte Sicht als „_Dez“, die gleitende als „~Dez“ (bis zur letzten gezeichneten Periode) und Zeiträume als „Jan..Mär“. Weil sich dabei die Kategorienamen ändern, nennen Listen wie „Kategorien hervorheben“ dann „2026-03“ statt „Mär 26“.
4. **Ausreißer kappen** (Skala › Skalen-Sync, `scale.capOutliers`): in Säulen, Balken und Linie endet eine Abweichung, die weit über den übrigen liegt (Tukey: über Q3 + Faktor × Interquartilsabstand, ab 8 Werten, Faktor Standard 4 wie im P&L Statement), an der größten regulären Abweichung, mit Doppelstrich und Dreieck in Wachstumsrichtung; die Beschriftung zeigt den echten Wert. „Δ-%-Pins“ oder „Pins und Δ-Balken“; eine feste Δ-Skala hat Vorrang vor der Kappung der Balken. Nicht gekappt wird mit Jahressäule, großer Kachel, Nur-Abweichungs-Kacheln und Σ-, Ø- oder Rest-Kacheln.
5. **Titel-Paket** (ChartKitchen-Titel): „Position der Botschaft“ Über dem Titel; „Stil der Auto-Botschaft“ Ganzer Satz in der Berichtssprache („Umsatz liegt 175 (14,6 %) über PY; stärkster Treiber Dez (+160), schwächster Sep (−3).“); „Sortierung im Titel“ hängt „sortiert (↓)“ an; „Benchmark im Titel“ nennt „BM“ mit dem Namen der Benchmark-Measure; „Automatischer Zeitraum“ Nur Zeitachsen lässt Strukturdiagramme ohne Zeitraum; in der Zeile Berichtseinheit setzt `{filter}` den Text der Filter-Info-Rolle ein.
6. **Verhältniszahlen schmal** (Chart › Darstellung): Automatisch zeichnet Measures mit %- oder ‰-Format halb so breit (1/3 der Kategorie), Immer jede Measure.
7. **Trendpfeil mit CAGR** und **Durchschnitt markieren (⌀)**: der Pfeil verbindet den ersten und letzten positiven Wert und nennt die Rate je Periode; die ⌀-Linie nutzt die Referenzlinie, solange keine eigene gesetzt ist (Säulen, Balken und Linie ohne Stapel und Small Multiples; Rest- und Summenzeilen zählen nicht).
8. **Quelle, Datenstand, Bereinigung** (ChartKitchen-Titel): ergänzen die Fußzeile um „Quelle: …“ und „Stand: …“; ein Bereinigungshinweis setzt „*“ hinter den KPI-Namen und erklärt ihn in der Fußzeile.
9. **Chips im Bearbeitungsmodus:** Liegt Text unter „☰ Start“ und „↺ Zum Template zurück“ und auch eine Stufe darüber (Tabelle, dichte Charts), ruhen die Chips unsichtbar und erscheinen bei Hover oder Tastaturfokus. Ein PDF-Export aus der Bearbeitungsansicht verdeckt so keine Datenzeile mehr; beim Drucken sind die Chips immer ausgeblendet.

### KPI-Karten und Titel im Bearbeitungsmodus (seit 1.60)

1. **Kommentarnummer der KPI-Karte:** In schmalen flachen Karten lag die Nummer auf dem Δ-Text. Sie steht jetzt über dem Δ-Block; nur Karten mit dieser Überlappung ändern sich.
2. **Titel vor dem Modus-Chip:** Im Kommentar-, Struktur- und Vergleichsmodus endet ein langer Titel mit „…“ vor dem Chip, statt unter ihm weiterzulaufen. Der Zeilenumbruch bleibt wie ohne Chip, die Grafik springt beim Umschalten nicht. Bei geschlossenem Chip-Menü läuft der Titel durch, Lesemodus und Export bleiben unverändert. Das gilt für alle Modi mit Titel, nicht nur für KPI-Karten.

### Dark Mode (Erscheinungsbild)

1. Unter Farben → „Erscheinungsbild“ wählst du Auto · Hell · Dunkel (seit 1.43). „Auto“ erkennt dunkle Berichts-Themes an der Luminanz der Theme-Hintergrundfarbe; für manuell dunkel eingefärbte Seiten ohne dunkles Theme gibt es „Dunkel“ als expliziten Schalter.
2. Im Dark Mode wechseln Tinte, Papier und Sekundärgrau auf helle Töne; Halos und hohle Marker füllen mit dem dunklen Seitenhintergrund, damit sie mit der Seite verschmelzen.
3. Farbwähler, die noch auf ihrem hellen Standard stehen (AC/PL, PY, Gut, Schlecht), werden automatisch durch die helle Entsprechung ersetzt — selbst gewählte Farben bleiben unangetastet. Auch das Blau/Orange-Preset hellt analog auf.
4. Start-Hub, Demo-Galerie und HTML-Overlays (Zeilensuche, Struktur-Menü, Kommentar-Editor) folgen dem Erscheinungsbild; der Hochkontrast-Modus bleibt ein eigener Pfad.
5. Seit 1.44 zeichnet das Visual im Dark Mode auch den Hover-Tooltip selbst: dunkler Kasten, helle Schrift, Kategorie als Header — im hellen Modus bleibt der native Power-BI-Tooltip.

### Große Datenmengen: Nachladen bis 30.000 Zeilen

1. Power BI liefert einem Visual die Daten in Fenstern zu 1.000 Kategoriezeilen. Bis 1.48 blieb es still beim ersten Fenster; seit 1.49 lädt ChartKitchen die weiteren Segmente nach.
2. Während des Ladens steht unten rechts dezent „⏳ n Zeilen geladen …“. Gezeichnet wird zuerst das erste Fenster und, sobald alles da ist, einmal der vollständige Bestand.
3. Verweigert Power BI weitere Segmente (Speichergrenze des Hosts, rund 100 MB) oder greift die Sicherheitsgrenze von 30.000 Kategoriezeilen, sagt ein Hinweis im Chart, dass die Daten unvollständig sind — eine stille Kappung gibt es nicht mehr.
4. Seit 1.60 zeichnen Säulen, Balken, Linie und die anderen zeichnenden Modi höchstens 5.000 Kategorien (siehe [nächsten Abschnitt](#drawcap)); die Tabelle zeigt weiter bis 30.000 Zeilen.
5. Bis 1.000 Zeilen ändert sich nichts.

### Höchstens 5.000 Kategorien je Zeichnung (seit 1.60)

![Säulen über 6.000 Tage, gezeichnet die letzten 5.000, Datumsachse in Abständen beschriftet, Hinweis darunter](../doku-assets/feature-draw-cap.png)

*6.000 Tageswerte als Säulen: Auf der Zeitachse zeichnet das Visual die letzten 5.000 Perioden ohne Rest. Die dichte Achse zeigt volle Datumsbeschriftungen in Abständen, der Hinweis „Letzte 5.000 von 6.000 Perioden gezeichnet“ steht in einer eigenen Zeile darunter.*

1. Säulen, Balken, Linie, Stapel, KPI-Karten und die anderen zeichnenden Modi zeichnen ab 5.002 Kategorien (gezählt über alle Kacheln) höchstens 5.000; bis 5.001 bleibt alles gleich. So bleiben auch sehr lange Achsen bedienbar: Stapel mit 10.000 × 3 Werten zeichnen in rund einer Sekunde statt in 23 bis 34 s.
2. **Ohne Zeitachse** bleiben die 5.000 Kategorien mit dem größten Betrag (Summe von |AC bzw. PL bzw. FC| über alle ihre Punkte), große Verluste und reine Planperioden also auch. Sie stehen mit allen Serien in der Reihenfolge der Daten, der Rest wird am Ende zu „Rest (n)“ zusammengefasst, je Serie eine Rest-Zeile; eine Rest-Zeile aus Top N nimmt den Deckel-Rest mit auf. Hinweis in einer eigenen Zeile unter dem Diagramm: „5.000 von N Kategorien gezeichnet, Rest zusammengefasst“.
3. **Auf einer Zeitachse** (jede Kategorie-Ebene ist Zeit: Datumswerte oder überwiegend Zeitbeschriftungen wie Monat, Quartal, KW, Jahr, Datum, etwa Jahr › Quartal › Datum; Kunde › Monat ist keine Zeitachse) und bei kumulierter Sicht bleiben die letzten 5.000 Perioden, ohne Rest: nach Datum bzw. nach der erkannten Periode (auch bei absteigend sortierten Daten die neuesten), sonst in der Achsenreihenfolge der Kacheln. Eine Hierarchie Jahr › Kunde gilt nicht als Zeitachse. Hinweis: „Letzte 5.000 von N Perioden gezeichnet“.
4. **Zuerst gezeichnet** (ohne Zeitachse; sie zählen zu den 5.000 und werden bei mehr als 5.000 selbst nach Rang gekappt): Rest-Zeilen der Daten („Sonstige“) und hervorgehobene Kategorien („Kategorien hervorheben“, Zeilentyp-Flag `emphasize`, Ellipsen-Adressen, Blattnamen einer Hierarchie); danach Kategorien mit Kommentar, solange Platz ist.
5. Der Deckel greift erst nach YTD, QTD und R12, Top N, Ausnahmefilter, Σ- und Ø-Kacheln und Ø-Basis, die damit alle Daten sehen; kürzt Top N oder der Filter ohnehin, gibt es keinen Deckel. In Small Multiples zeigen alle Kacheln dieselbe Auswahl und denselben Rest. Der Hinweis steht auch in der Leseansicht und verdeckt keine Achsenbeschriftung; greift zusätzlich die Obergrenze von 30.000 Zeilen, stehen beide Zeilen übereinander.
6. **Dichte Kategorienachsen:** Ist ein Band schmaler als etwa drei Zeichen (etwa tausende Tage), zeigt die Achse seit 1.60 jede n-te Beschriftung in voller Länge, statt nur Rand und Extremwerte auf ein bis zwei Zeichen gekürzt („2“). Die letzte Periode ist beschriftet, eine hervorgehobene Kategorie steht fett in voller Länge; eine Beschriftung, die über den Rand ihrer Kachel reichen würde, entfällt. Breitere Bänder (etwa 12 Säulen mit langen Namen) zeichnen wie bisher. Das gilt in Säulen und Linie sowie in Stapel, Pareto, Wasserfall, Fläche und Bestand und Fluss, auch ohne Deckel.
7. **Ohne Deckel:** Tabelle (bis 30.000 Zeilen), Scatter, GuV-Statement und Daten mit Zeilentyp.
8. **Grenzen:** Auf der Zeitachse gibt es keine Ausnahmen, die Achse bleibt lückenlos. Kommentare und Hervorhebungen älterer Perioden entfallen dann (die Kommentarnummern zählen weiter ab der ersten Periode der Daten), Titel-Σ und Jahressäule rechnen über die gezeichneten Perioden, kumulierte Werte über alle. Gezählt wird die Vereinigung der Kategorien, nicht die Marken: 6 Kacheln mit denselben 5.000 Kategorien bleiben ungedeckelt, 4 Kacheln mit je 2.000 eigenen werden gedeckelt. Mit Stapel-Blöcken steht die Deckel-Rest-Zeile außerhalb der Blöcke.

> **Bestehende Berichte:** Bis 5.001 Kategorien bleibt alles gleich. Mit mehr Kategorien in einem zeichnenden Modus ändert sich das Bild sichtbar: eine Rest-Kategorie mit großem Wert, Skala und Beschriftungen danach; auf Zeitachsen fehlen die ältesten Perioden.

### Gesperrte statt stummer Chips

1. Knöpfe im Chart, die im aktuellen Zustand nichts bewirken würden, sind seit 1.49 gedimmt und nicht klickbar; der Tooltip nennt den Grund. Ein Klick darauf speichert nichts.
2. Typische Fälle: YTD auf GuV-Zeilen oder bei nur einer Periode · ⇅, wenn die Reihenfolge schon der Wirkungs-Sortierung entspricht · ⚠, wenn nichts zu verdichten ist (z. B. Benchmark-Karten ohne ΔPY/ΔPL) · die Karten-Sortierung ohne Vergleichswert · ▶, ⇅ und ΔPY|ΔPL einer Brücke, die nur ihren Hinweis zeigt.
3. Das P&L Statement sperrt seine Toolbar-Knöpfe nach derselben Regel.

### Hochkontrast: Muster statt Farbe

1. Im Windows-Hochkontrastmodus übernimmt ChartKitchen seit 1.49 die Farben der Host-Palette — Vordergrund, Hintergrund und `foregroundSelected` für Hervorhebung und Hover.
2. Der Status steckt dann im Muster statt in der Farbe: gut gefüllt, schlecht hohl, unwesentlich gestrichelt — auch in den KPI-Karten (Statusstreifen, Mini-Brücke) und im Scatter-Status. Die PY-Linie im Linienmodus ist gestrichelt.
3. Start-Hub und Feld-Intro nutzen dieselbe Palette. Ohne Hochkontrast bleibt alles unverändert.

### Leer-Zustand: Start-Hub, Demo, Feld-Intro oder eigene Nachricht

1. In der Karte *Leer-Zustand* legt „Leer-Zustand im Bearbeitungsmodus“ fest, was du als Autor siehst, solange keine Daten dargestellt werden: **Start-Hub** (Standard seit 1.50, Kapitel 03) · **Demo-Galerie** (Chart-Typ wählen, das Verhalten bis 1.49) · **Feld-Intro** (welches Feld wohin, ✓ an gebundenen Rollen) · **Eigene Nachricht** (Titel und Text darunter).
2. Feld-Intro und eigene Nachricht tragen Umschalt-Knöpfe, darunter „☰ Start-Hub“; ein Klick darauf speichert den gewählten Modus.
3. Eigener Titel und eigener Text (seit 1.44) ersetzen das „ChartKitchen byDatenWG“-Branding, wenn keine Daten dargestellt werden (Felder leer oder Auswahl ohne Zeilen).
4. Leser und Exporte sehen nie Hub, Galerie oder Knöpfe, sondern seit 1.51.1 die ruhige Landing-Karte — mit deinem Titel und Text, falls gesetzt.
5. Seit 1.60 blendet „Doku-Knopf im Start-Hub“ (`emptyState.showDocsButton`, Standard an) den Knopf „📖 Doku öffnen“ in der Leiste des Start-Hubs aus; dann öffnet das Visual keine Webseite.

### Skalierung nach IBCS 2.0 / ISO 24896

Seit 1.52 skaliert ChartKitchen in allen Chart-Typen nach IBCS 2.0 / ISO 24896: eine Einheit, eine Skala über alle Panels einer Grafik, sonst ein sichtbarer Faktor. IBCS dient dabei als Bezug, das Visual ist nicht zertifiziert.

> **Bestehende Berichte ändern ihr Bild.** Das ist gewollt und nicht abschaltbar: Δ-Panels werden flacher, weil sie die wahre Größe der Abweichung zeigen, Säulen und Balken etwas breiter, Δ-Zahlen kürzer. Seiten mit festen Erwartungen an Panel-Höhen (Screenshots, Abo-PDFs) nach dem Update neu ansehen.

1. **Δ in der Skala der Basis.** Absolute Δ-Panels (ΔPY, ΔPL, Doppel-Varianz, die ΔPY-Stufe über dem GuV-Wasserfall) zeichnen im selben Maßstab (px je Einheit) wie das Basis-Chart. Ihre Höhe bei Säulen bzw. Breite bei Balken ergibt sich aus der Δ-Spanne plus Platz für die Beschriftung; feste Höhenanteile gibt es nicht mehr. Ebenso laufen die Δ-Balken der Tabelle im Maßstab der AC·PY-Balkenspalte und die Δ-Spalte des GuV-Statements im Maßstab der Kaskade. Δ%-Pins behalten eine eigene Skala, weil sie eine andere Einheit zeigen.
2. **Lupe statt stiller Vergrößerung.** Wäre die größte Abweichung im Basismaßstab zu klein zum Lesen, vergrößert das Visual das Δ-Panel um einen runden Faktor (2, 4, 5, 10, 20 …) und weist ihn aus: Titel „ΔPY ×4“ und ein hellblaues Skalenband auf derselben Zahl in Basis- und Δ-Panel. Tabelle und GuV-Statement nennen einen Faktor im Spaltenkopf („×0,5“, „×4“), das Brücken-Panel von Säulen/Balken mit Wasserfall-Brücke im Titel („PL → AC ×0,025“). Unmarkiert wird nichts vergrößert.
3. **Breiten.** Säulen und Balken für absolute Werte nehmen 2/3 der Kategorie ein, in allen Modi mit Slots (Säulen, Balken, Brücken-Panel, Wasserfall, Kategorie-Brücke senkrecht, Pareto, gestapelt). Δ-Säulen unter einer Linie sind so breit wie der Slot.
4. **Höchstens drei Ziffern.** Zahlen in Grafiken haben höchstens drei Ziffern, gezählt nach dem Runden („161,8K“ wird „162K“, „99,96“ wird „100“). Die größte Abweichung bestimmt die Nachkommastellen der Δ-Beschriftungen; kleine Werte, die sonst auf null fielen, bekommen Stellen dazu („+0,04M“). Werte unter der Darstellungsgrenze zeigen „0“ ohne Einheit und Vorzeichen; ein Δ, das nicht null ist und trotzdem auf null rundet, behält sein Vorzeichen („+0,0“, seit 1.52.2), negative Δ das echte Minus. KPI-Karten derselben Einheit geben Wert und Δ dieselben Dezimalen, ohne Zusatzstellen beim Δ (seit 1.52.2). Scatter und Bubble nennen die Einheit in Langform im Achsentitel („in Tsd.“), Ø-Linie und Größenangabe stehen ohne K/M. Tabelle und GuV-Statement behalten ihre Dezimalen. Mit „Σ-treue Rundung der Beschriftungen“ gilt eine Präzision für Beschriftungen und Σ, damit die Summe aufgeht.
5. **Gleiche Skala über Small Multiples und Karten.** Small Multiples teilen Wertebereich und Lupenfaktor. Der ⤢-Zoom einer Kachel nennt neben dem Gruppennamen seinen Maßstab gegenüber der Übersicht („Skala ×3,5 zur Übersicht“), die Δ-Panels folgen der vergrößerten Basis. Für KPI-Karten schaltet Chart → KPI-Karten → „Karten: gleiche Skala“ (`chart.cardSameScale`, seit 1.51.2, Standard aus) einen gemeinsamen Maßstab für alle Mini-Brücken ein: gleiche Beträge ergeben gleich hohe Balken. Gedacht für Karten derselben Kennzahl je Kategorie, bei verschiedenen Einheiten aus lassen.
6. **Integrierte Brücke (C05).** Anker, Brückensteine und Monatspaare sind gleich breit (2/3 der Kategorie), die Monatssäulen stehen auf der Ankerskala. Nur wenn sie in die Kaskade ragen oder unlesbar klein wären, bekommen sie einen runden Faktor, ausgewiesen als „Monatssäulen ×0,5“ in der Überschrift plus Skalenband. Die Brückenstufen zeichnen in echter Höhe mit einer 1-px-Haarlinie darunter, eine Mindesthöhe gibt es nicht mehr. Bei AC&FC und PY (zwei Szenarien) ist PY eine graue, versetzte Säule wie in C03; das PY-Dreieck erscheint nur beim dritten Szenario (AC + PY + PL).
7. **Gekürzte Brückenanker.** Chart → Brücke → „Anker kürzen (Achsenbruch)“ (`chart.bridgeBreak`, Standard aus) kürzt die Summen-Anker mit sichtbarem ⫽, die Stufen laufen darüber in einer linearen Skala und werden lesbar hoch. C05: Monatssäulen im unteren Band mit ausgewiesenem Faktor, der Schnitt steht im Titel („Achse ab 45,0M geschnitten“). C06 senkrecht: Anker PY, PL und AC mit ⫽. C12: schaltet den Achsenschnitt unter Skala → Wasserfall-Achse ein, solange dieser auf „Aus“ steht. Gekürzt wird nur, wenn alle Stände über dem Schnitt liegen; Small Multiples mit gleicher Skala bleiben nullbasiert.
8. **Einheit einmal im Titel.** Der Titel nennt Größenordnung und Einheit in Langform („Nettoumsatz in Mio. EUR je Kanal“, „in Tsd. hl“), nie „M“ oder „K“. Steht keine Einheit im Kennzahlnamen, ergänzt das Visual sie aus dem Formatstring. Scatter und Bubble tragen die Einheiten an den Achsentiteln. Schaltest du Datenbeschriftungen → „Einheit an jeder Beschriftung“ aus (`labels.unitSuffix`, Standard an), zeigen die Beschriftungen nur die Zahl („18,5“), und KPI-Karten nehmen eine gemeinsame Einheit für alle Karten. Die Abkürzung bleibt „K“ wie in Power BI.
9. **Szenario-Suffix ohne Dopplung.** Nennt der Zeitraum in der Karte ChartKitchen-Titel schon Szenariokürzel (AC, PY, PL, BU, FC), hängt das Visual nichts an. Sonst bildet es den Suffix aus Abweichungsbasis und gebundenen Rollen; der Ist-Wert heißt „AC&FC“, wenn ein Forecast-Anteil gezeigt wird. Wasserfall, Kategorie-Brücke, Pareto, Dumbbell und Slope nennen nur die Basis.
10. **Linien-Notation (C08).** Alle absoluten Linien haben dieselbe Stärke: AC dunkel durchgezogen, PY hellgrau durchgezogen, PL hohl (Rand mit hellem Kern), nur FC gestrichelt. Die AC-Beschriftung steht über dem Punkt, wenn AC oben liegt, und darunter, wenn AC unten liegt.
11. **Stapellegende am Stapel.** Bei gestapelten Säulen und Balken (C01/C02) stehen die Seriennamen direkt am Stapel: bei Säulen rechts neben der letzten Säule, bei Balken jede Serie über ihrem breitesten Segment (seit 1.52.2 auch, wenn der erste Balken nicht alle Serien trägt). Passen sie nicht (Überlappung, negative Segmente, Small Multiples), bleibt der Schlüssel oben. Schalter: Chart → Darstellung → „Stapellegende am Stapel“ (`chart.stackLegendDirect`, Standard an). Ein Stapel aus nur einem beschrifteten Segment zeigt den Wert einmal.
12. **Bedienmenü ☰.** Chart → Interaktion im Bericht → „Bedienleisten einklappen (☰)“ (`chart.chipMenu`, Standard aus) legt die Bedienelemente im Chart (Sortieren ⇅, YTD, ⫽ Achse, ΔPY|ΔPL, ▶, Ausnahme-Chip, Modus-Chips, Karten-Sortierung, Scatter-Play, GuV-Ansicht) hinter ein kleines ☰ oben rechts. Ein Klick klappt sie auf, ✕ wieder zu; gespeichert wird nichts. Aus: alles wie bisher sichtbar.

### Skalierungs-Garantien & Achsenschnitt (Wasserfall)

1. Seit 1.45 gelten harte Skalen-Garantien: ΔPY- und ΔPL-Panels teilen EINE Skala (absolut und %), Brücken nehmen alle Kaskaden-Zwischenstände in die Skala, gestapelte Small Multiples teilen eine gemeinsame Skala, und Werte wie Varianzen nutzen EINEN Einheitenmaßstab — kein „K€ neben T€“ mehr. Formate mit eigenem Präfix („#,0 T€“, „Mio €“) schalten die Auto-Einheit ab.
2. „Skalen-Mindest-Maximum“ und die Ausreißer-Kappung wirken jetzt auch im Wasserfall; der ⫽-Marker sitzt an jedem gekappten Element (PY, PL, BM, Linie).
3. Δ% zeigt „n.a.“ bei Basis 0 oder Vorzeichenwechsel zwischen Basis und Ist — statt irreführender Werte wie „−250 %“. GuV-Kostenzeilen mit durchgängig negativer Basis behalten ihre Prozente.
4. Achsenschnitt im Wasserfall (IBCS UN 5.3, seit 1.45): Unter Skala → „Wasserfall-Achse“ stellst du den Schnitt auf Aus · Auto · An; geschnitten wird nur, wenn alle Anker und Deltas vollständig über dem Schnitt liegen. Anker werden zu Stummeln mit ⫽ über die volle Balkenbreite; Titel-Suffix und Export-Fußzeile weisen den Schnitt aus, Small Multiples teilen EINEN Schnitt. Für Integrierte Brücke und senkrechte Kategorie-Brücke gibt es seit 1.52.1 „Anker kürzen (Achsenbruch)“ unter Chart → Brücke; seit 1.53 wird der Schnitt bei rein negativen Brücken gespiegelt unter die Nulllinie gelegt, über die Null hinweg nie.
5. Alternativ klickst du den In-Chart-Chip „⫽ Achse“: Er schaltet den Schnitt an/aus, hebt sich bei Auto-Vorschlag hervor und ist bei unzulässigem Schnitt deaktiviert — der Tooltip nennt den Grund bzw. die blockierende Kachel.

### Gemeinsamer Maßstab: Höchst-Minimum und Skalen-Measure (seit 1.60)

Gleiche Beträge sollen auf einer Berichtsseite gleich lang sein. Dafür gab es bisher das Skalen-Mindest-Maximum als feste Zahl. Seit 1.60 kommen zwei Wege dazu: ein Gegenstück für negative Werte und ein Measure, das den Maßstab mit den Slicern mitführt.

1. **Skalen-Höchst-Minimum** (Skala & Referenzlinie → Skalen-Sync, `scale.fixedMin`, direkt nach dem Mindest-Maximum): Die Wertachse reicht nach unten mindestens bis zu diesem negativen Wert, kleinere Datenwerte erweitern sie weiter. So haben Kacheln und Visuals mit und ohne Verluste denselben Maßstab. Standard 0 = automatisch; ein positiver Wert hat keine Wirkung, weil die Achsen bei null beginnen. Wirkt in Säulen, Balken, Linie, Wasserfall, Tabelle, Stapel, gestapelter Fläche, Serienlinien, Bestand & Fluss und Dumbbell mit gemeinsamer Skala; die Abweichungs-Panels bleiben symmetrisch.
2. **Feldrollen „Skalen-Maximum (Measure)“ und „Abweichungs-Skalen-Maximum (Measure)“** (`scaleMax`, `scaleVarMax`): Ein Measure legt das Skalen-Mindest-Maximum bzw. das Abweichungs-Mindest-Maximum fest und hat Vorrang vor der Zahl im Formatbereich, auch wenn es kleiner ist. Es gilt der größte Wert der Abfrage. Ist das Feld gebunden, aber leer oder nicht positiv, skaliert das Visual automatisch, die Zahl im Formatbereich gilt dann nicht. Mit „Ausreißer am Maximum kappen“ wirkt der Wert auch als harte Kappung; der Schalter erscheint, sobald die Rolle einen Wert liefert.
3. **Typisches Measure:** der größte Wert aller Visuals der Seite über `ALLSELECTED`, damit der Maßstab den Slicern folgt.

```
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

1. Hat die Kategorie eine Sortierspalte, muss `ALLSELECTED` beide Spalten nennen (hier Monat und Monat Sort). Sonst filtert jede Zeile des Visuals die Sortierspalte weiter, und das Maximum gilt nur für die eigene Zeile.
2. Das `IF ( NOT ISBLANK ( … ) )` hält die Rolle leer, wo kein Ist steht. Ein Measure, das in jeder Kombination einen Wert liefert, bringt sonst leere Kategorien in die Abfrage.
3. Das Maximum läuft über dieselbe Ebene, die das Visual zeichnet: hier Region × Monat für Small Multiples, ohne Kacheln reicht der Monat.
4. **Grenzen:** Für ein Minimum gibt es keine Rolle, das Höchst-Minimum bleibt eine Zahl. Ein Wasserfall mit Achsenschnitt zeichnet ab dem Schnitt, dort wirkt das Höchst-Minimum nicht. Integrierte Brücke, Kategorie-Brücke, GuV-Statement und Pareto kennen weder Mindest-Maximum noch Höchst-Minimum. Ohne gebundenes Feld bleibt alles wie bisher (gleiche Abfrage, gleiche Zeichnung).

### Cross-Filter, Tooltips & Bookmarks

1. Ein Klick auf eine Kategorie filtert die übrigen Visuals der Seite (Cross-Filter). Ausnahmen: solange Kommentar-, Vergleich- oder Struktur-Modus aktiv sind, filtern Klicks nicht quer.
2. In der Gegenrichtung gilt seit 1.46: Eine Auswahl in einem anderen Visual **filtert** ChartKitchen immer — die Wechselwirkung „Hervorheben“ bietet Power BI für dieses Visual gar nicht mehr an. Σ-Kopf und Skalen rechnen damit bei Cross-Interaktion konsistent auf dem gefilterten Datenbestand; die eigene Selektion im Visual (Klick, Strg = Mehrfachauswahl) dimmt weiterhin lokal.
3. Im Scatter/Bubble-Modus gibt es seit 1.48 zusätzlich die Rechteck-Auswahl: Ziehst du auf leerer Plotfläche ein Rechteck auf, werden alle enthaltenen Punkte als EINE Mehrfachauswahl selektiert und filtern die übrigen Visuals (Crossfilter). Ein Klick auf leere Fläche setzt die Auswahl wie bisher zurück.
4. Beim Überfahren zeigen Standard- und Canvas-Tooltips Werte, Abweichungen, Serie und Kommentar; Canvas-Tooltips (Report-Page-Tooltips) werden unterstützt. Im Dark Mode zeichnet das Visual den Hover-Tooltip selbst (dunkler Kasten mit Kategorie-Header).
5. Interaktive Zustände sind bookmark-fähig: die Varianz-Basis, die YTD-Sicht, die In-Chart-Sortierung, aufgeklappte Zeilen/Spalten, erfasste Kommentare und Spaltenbreiten wandern mit dem Bericht bzw. dem Lesezeichen.
6. **Lesezeichen schalten keine Format-Eigenschaften um:** Power BI speichert in einem Lesezeichen Filter, Slicer, Auswahl und Sichtbarkeit, nicht die Einstellungen des Formatbereichs. „Ellipse um“, „Hervorheben“, ein fester Berichtsmonat oder eine Vorlage wechseln deshalb nicht mit dem Lesezeichen. Für umschaltbare Sichten die Werte über Daten steuern (Rolle, Slicer, Measure) oder zwei Visuals mit Lesezeichen für die Sichtbarkeit nutzen. Was das Visual selbst speichert (Auswahl, YTD-Chip, Sortierung, Spaltenbreiten), wandert dagegen mit.
7. Seit 1.49 stellen Lesezeichen auch die **Auswahl** wieder her: Ein Lesezeichen mit ausgewählten Kategorien (ebenso eine Auswahl, die ein anderes Visual setzt) dimmt die übrigen Marken wie nach einem Klick; ein Lesezeichen ohne Auswahl hebt die Dimmung auf.

### Export: Desktop-PDF, Druck und die Grenze im Power-BI-Service

1. **Was im Export-Kontext passiert:** Das Visual zeigt ein ruhiges Standbild — keine Knöpfe und Leisten, Datenmarken sind nicht mehr fokussierbar, zu lange Titel brechen auf eine zweite Zeile um, Balken-Panels reservieren Platz für die breiteste Beschriftung. Der Export schreibt nichts in den Bericht zurück (keine Lesezeichen- oder Spaltenbreiten-Änderung, keine Kommentare).
2. **Alles aufgeklappt:** Mit dem Schalter Chart → Darstellung → „Export: alle Ebenen aufklappen“ (Standard an) rendern Tabelle, Matrix und GuV-Statement alle Zeilen- und Spalten-Ebenen aufgeklappt; die Aufklapp-Pfeile entfallen. Aus = der Export zeigt den aktuellen Zustand.
3. **Matrix:** Passen die aufgeklappten Monate nicht in die Kachel, fällt der Export erst auf den Aufklappzustand des Berichts und dann auf zugeklappte Quartalsblöcke zurück, statt Quartale abzuschneiden; der Hinweis „… +n“ steht im Kopf der Namensspalte.
4. **Geprüft** ist das Layout für Monatssäulen mit Δ, Struktur-Balken, Kategorie-Brücke, GuV-Wasserfall und Matrix mit YTD-Spalte, je als A4-quer-Kachel (1100×620), halbe Seite (540×620) und PowerPoint-Kachel (960×540), in HD und Full HD.
5. **Die ehrliche Grenze:** PDF-/PowerPoint-Export und Abo-Mails im Power-BI-Service rendern laut Microsoft nur *zertifizierte* Visuals; ChartKitchen ist bis zur AppSource-Zertifizierung nicht zertifiziert (die Einreichung ist in Vorbereitung, ein Termin lässt sich nicht zusagen). Dort ist die Export-Option ausgegraut oder das Visual fehlt, in Abo-Mails erscheint ein Fehlersymbol. **Bis dahin** funktioniert der Export über **Power BI Desktop** (Datei → Exportieren → PDF) und über den **Browser-Druck**. Hintergrund, Quellen und Admin-Checkliste: [Sicherheit & Betrieb](../visuals-sicherheit.html#deployment).

## 08 · Einstellungs-Referenz

Die folgenden Darstellungen zeigen Aufbau und Reihenfolge des Formatbereichs (Schema — Benennung wie in Power BI). Jede Karte und Untergruppe erscheint als schematische Skizze neben ihrer Einstellungstabelle, sodass du Schalter und Auswahlfelder direkt im Pane wiederfindest.

Seit 1.45 führt der Formatbereich nach Arbeitslogik: Die Chart-Karte steht an Position 1, „Ausrichtung“ heißt jetzt „Chart-Typ“, und die Kartenreihenfolge ist Chart → ChartKitchen-Titel → Datenbeschriftungen → Kategorienachse → Farben → Skala & Referenzlinie → Kommentare → Leer-Zustand. Die Skizzen zeigen die Karten schematisch (Stand vor dem Panel-Umbau); alle Einstellungsnamen und -wirkungen sind unverändert.

![Schema: Formatbereich: die acht Karten des Visuals (zugeklappt). Pane-Reihenfolge seit 1.45: Chart, ChartKitchen-Titel, Datenbeschriftungen, Kategorienachse, Farben, Skala & Referenzlinie, Kommentare, Leer-Zustand (Skizze: Anordnung vor 1.45, Kartennamen bis 1.59).](../doku-assets/pane/pane-overview.png)

> Die folgenden Tabellen listen alle Einstellungen des Formatbereichs, gegliedert nach Karten und Gruppen. Seit 1.45 ist die Chart-Karte neu gruppiert (Chart-Typ · Vergleich & Abweichung · Daten & Zeit · Interaktion im Bericht · Darstellung · Small Multiples · Brücke · Tabelle · KPI-Karten) — eine reine Anzeige-Umsortierung, Namen und Wirkung der Einstellungen sind unverändert. Die Karte „Chart“ bündelt die meisten Einstellungen; viele wirken nur in bestimmten Modi (z. B. die Gruppen „Tabelle“, „Small Multiples“, „Brücke“, „KPI-Karten“).

> **Namen seit 1.60:** Formatbereich und Oberfläche nennen IBCS nicht mehr als Bezeichnung. Die Karte „IBCS-Titel“ heißt „ChartKitchen-Titel“ (Schalter „Titel anzeigen“), „IBCS-Farben“ heißt „Farben“, „IBCS-Chart-Vorlage“ heißt „Chart-Vorlage“, die Chart-Typen „Tabelle (IBCS)“ und „GuV-Statement (IBCS)“ heißen „Tabelle“ und „GuV-Statement“. Start-Hub, Tour und Feld-Intro sprechen von „Chart-Vorlagen“ und „Szenario-Notation“. Property- und Objektnamen bleiben (`ibcsTitle`, `colors`, `chart.template`), bestehende Berichte laden unverändert. Die Skizzen des Formatbereichs zeigen noch die alten Namen.

### Chart

#### Layout

![Schema: Formatbereich → Chart: Chart-Typ (vormals „Ausrichtung“), Abweichungsbasis und die Abweichungs-Optionen (Skizze: Stand vor 1.45). Stand vor 1.58: Die seit 1.58 neuen Einstellungen fehlen im Bild, die Tabelle nennt sie.](../doku-assets/pane/pane-chart-layout.png)

| Einstellung | Beschreibung | Optionen / Standard |
| --- | --- | --- |
| Chart-Vorlage | Seit 1.49, erste Position der Chart-Karte (Gruppe Chart-Typ): Startpunkt nach den IBCS-Chart-Templates — setzt Chart-Typ, Vergleichsbasis, Abweichungs-Panels und die passenden Schalter in einem Schritt, danach ist jede Einstellung frei änderbar. C01/C02 stapeln über das Feld „Stack-Serie“, C10 braucht zusätzlich „Blasengröße“, C13 behält den Chart-Typ und braucht „Small Multiples“. C14 bis C16 sind Balkentabellen gegen Plan (sortiert nach ΔPL, ΔPL % bzw. AC), C17 die waagerechte Kategorie-Brücke, C18 der Abweichungs-Scatter, C19 Säulen gegen Plan mit Jahressäule, C20 Bestand und Fluss über die Zeit, C07 die gestapelte Fläche über die Zeit mit Summenlinie, C21 die kumulierte Linie mit R12 und Monatssäulen, C22 die Serienlinien mit Index, C23 der Scatter-Zeitpfad (07D, 07E), C24 die Blasen mit Anteil als Kreissegment und Gesamtblase (10E, 10G), C25 der Marimekko (02F). Nicht enthalten: C11. | Optionen: Aus (keine Vorlage) \| C01 · Gestapelte Säulen (Serie) \| C02 · Gestapelte Balken (Serie) \| C03 · Säulen + Varianzen (PY) \| C04 · Balken + Varianzen (PL) \| C05 · Integrierte Brücke (Zeit) \| C06 · Kategorie-Brücke vertikal \| C07 · Gestapelte Fläche (08A) \| C08 · Linie (lange Zeitreihe) \| C09 · Scatter \| C10 · Bubble (Scatter + Größe) \| C12 · Waterfall / Brücke \| C13 · Small Multiples \| C14 · Balkentabelle nach ΔPL (04A) \| C15 · Balkentabelle nach ΔPL % (04B) \| C16 · Balkentabelle nach AC (04C) \| C17 · Kategorie-Brücke waagerecht (06E) \| C18 · Abweichungs-Scatter ΔPY % × ΔPL % (10F) \| C19 · Säulen gegen Plan + Jahressäule (03B) \| C20 · Bestand und Fluss (08E bis 08H) \| C21 · Kumulierte Linie mit R12 und Monatssäulen (07C) \| C22 · Serienlinien mit Index (07A) \| C23 · Scatter-Zeitpfad (07D, 07E) \| C24 · Blasen mit Anteil (10E, 10G) \| C25 · Marimekko (02F) · Standard „Aus (keine Vorlage)“ |
| Chart-Typ | Der Diagramm-Modus — hieß bis 1.45 „Ausrichtung“ und steht seitdem ganz oben in der ersten Karte des Formatbereichs. | Optionen: Columns (Zeit) \| Bars (Struktur) \| Line (Zeit, viele Punkte) \| Waterfall / Brücke \| Integrierte Brücke (Zeit) \| Kategorie-Brücke (Struktur) \| Tabelle \| Pareto (Struktur) \| Dumbbell (Struktur) \| Slope · Vorher/Nachher \| KPI-Karten (Kacheln) \| GuV-Statement \| Scatter / Bubble (Korrelation) \| Bestand & Fluss (Zeit), seit 1.55 · Standard „Columns (Zeit)“ |
| Smart-Start-Vorschläge | Zeigt einen dezenten Vorschlags-Chip oben links im Chart, wenn die gebundenen Felder eindeutig auf einen passenderen Modus hindeuten (z. B. Datum + AC + PL → Säulen mit ΔPL). Nur im Bearbeitungsmodus sichtbar, nie in der Leseansicht oder in Exporten. | An / Aus · Standard An |
| Abweichungsbasis | Basis für die Abweichungs-Panels. Auto: PL wenn vorhanden, sonst PY. | Optionen: Auto \| Vorjahr (PY) \| Plan (PL) \| FC Vormonat (Revision) · Standard „Auto“ |
| Absolute Abweichung (ΔAC) | — | An / Aus · Standard An |
| Relative Abweichung (ΔAC %) | — | An / Aus · Standard An |
| Doppelte Abweichung (PL + PY) | Zeigt zusätzlich die Abweichungs-Panels zur zweiten Basis — ΔPL und ΔPY gleichzeitig (benötigt PY und PL). | An / Aus · Standard Aus |
| PY als Dreieck (bei AC + PY + PL) | Notation nach IBCS bei drei Szenarien: Sind AC, PY und PL gebunden, wird das Vorjahr als graues Dreieck (▶) am Säulen-/Balkenrand auf PY-Höhe gezeigt statt als dritte Säule — weniger überladen. Aus = PY wieder als graue Säule. In der Integrierten Brücke (C05) erscheint das Dreieck seit 1.52 nur beim dritten Szenario; bei AC&FC + PY ist PY eine graue, versetzte Säule. | An / Aus · Standard An |
| Summen-Kopfzeile (Σ) | Zeigt Summe und Gesamtabweichung als Kopfzeile. | An / Aus · Standard An |
| Jahressäule (eigene Skala) | Seit 1.54 (Property `chart.yearColumn`), nur Säulen: rechts neben den Monaten eine Σ-Säule (AC + FC gegen PY bzw. PL) mit eigener Skala. Ein blaues Skalenband beim selben Wert in Monaten und Jahressäule zeigt den Unterschied der Skalen; ΔBasis und ΔBasis % der Jahressumme stehen in den Abweichungs-Panels. Ersetzt die Σ-Kopfzeile. Nicht bei kumulierter Sicht, Wasserfall-Brücke oder Stapel. | An / Aus · Standard Aus |
| Beschriftung der Jahressäule | Seit 1.54 (`chart.yearColumnLabel`): Text unter der Jahressäule, z. B. „2025“. Leer = „Σ“. | Freitext · Standard leer |
| Kommentar zur Jahressäule | Seit 1.60 (`chart.yearComment`), mit Jahressäule: nummerierter Marker am Jahres-Δ (Nummer nach den Monaten) und Fußnote im Kommentar-Panel. Gilt für jede Jahressäule; ein im Kommentarmodus an der Jahressäule erfasster Text kommt dazu. Leer = kein Kommentar. Siehe [Linie, Scatter-Zeitpfad und Jahressäule](#lines160). | Freitext · Standard leer |
| Trennlinie alle N Kategorien | Zeichnet eine dünne Trennlinie nach jeweils N Kategorien, quer durch alle Panels — für Struktur-Vergleiche mit natürlichen Untergruppen (z. B. Regionen). 0 = aus. | 0–50 · Standard 0 |

#### Analyse

![Schema: Formatbereich → Chart → Analyse: Kumulierung (YTD), gleitender Durchschnitt, Top N, Hervorhebung, Invertierung, Wesentlichkeit und Pin-Form. Stand vor 1.58: Die seit 1.58 neuen Einstellungen fehlen im Bild, die Tabelle nennt sie.](../doku-assets/pane/pane-chart-analyse.png)

| Einstellung | Beschreibung | Optionen / Standard |
| --- | --- | --- |
| Kumuliert (YTD) | Schaltet alle Panels auf kumulierte Sicht: Säulen, ΔBasis und ΔBasis % zeigen Year-to-Date-Werte. | An / Aus · Standard Aus |
| Kumulierungs-Art | YTD setzt am Fiskaljahres-Beginn zurück, QTD an jedem Quartalsstart, R12 summiert rollierend die letzten 12 Perioden. Monats-Erkennung über die Kategorie-Labels (Jan…Dez, 01…12). | Optionen: YTD (Jahr kumuliert) \| QTD (Quartal kumuliert) \| R12 (rollierende 12 Perioden) · Standard „YTD (Jahr kumuliert)“ |
| Fiskaljahr beginnt im Monat | 1 = Januar … 12 = Dezember. Bestimmt, wo YTD/QTD zurücksetzen (z. B. 4 für ein Fiskaljahr ab April). | 1–12 · Standard 1 |
| Aggregation über die Zeit | Seit 1.56 (`chart.timeAggregation`): wie YTD, Jahressäule, Tabellenbaum, Trend-Perioden, Karten-Trend und Σ-Kopf über die Zeit zusammenfassen, als Summe oder als letzter Wert (Stichtag, z. B. Bestand, Headcount; Jahressäule und Σ-Kopf heißen dann „Ende“, YTD ist wirkungslos). Zeilen mit dem Token `stock` nehmen immer den letzten Wert. Der letzte Wert gilt nur über Zeitebenen (Perioden als Beschriftung); Konten, Regionen und Werke summieren. | Summe \| Letzter Wert · Standard Summe |
| YTD-Button im Chart | Zeigt einen klickbaren „YTD"-Button oben rechts im Chart (Columns/Line) — der Enduser schaltet die kumulierte Sicht direkt im Bericht um; die Wahl wird persistiert. Standard aus. | An / Aus · Standard Aus |
| Gleitender Durchschnitt (Perioden) | Dünne Overlay-Linie mit gleitendem Durchschnitt über N Perioden (Columns/Line). 0 = aus. | 0–24 · Standard 0 |
| Top N (Balken) | Struktur-Modi (Bars, Kategorie-Brücke, Tabelle, Dumbbell, KPI-Karten): zeigt die N größten Kategorien, der Rest wird aggregiert. 0 = alle. | 0–50 · Standard 0 |
| Kategorien hervorheben | Kommagetrennte Kategorie-Namen, die hervorgehoben werden (IBCS EMPHASIZE), z. B. der aktuelle Monat. Seit 1.53 alternativ als Token `emphasize` in der Rolle „Waterfall-Typ“ (rowType, [Token-Tabelle](#rowtype)) — wirksam ist die Vereinigung aus Rolle und Liste. Seit 1.59 zusätzlich Adressen wie `Dez@Software`, `Süd\|Jun`, `Σ` und `Strahl:0,70` (siehe [Ellipse an Einzelelementen](#ellipsetarget)). | Freitext · z. B. Jul, Aug |
| Art der Hervorhebung | Seit 1.54 (`chart.highlightStyle`): hervorgehobene Kategorien als dezentes Band hinter der Kategorie (Standard) oder als Ellipse um ihre Zahlen (Wert, Δ, Δ %), wie die Kreise in den IBCS-Blättern 04A und 06E. Der Kategoriename wird nicht umkreist. | Optionen: Band hinter der Kategorie \| Ellipse um die Werte · Standard Band |
| Ellipse um | Seit 1.59 (`chart.highlightTarget`, nur beim Stil Ellipse): welche Zahl einer hervorgehobenen Kategorie umkreist wird, siehe [Ellipse an Einzelelementen](#ellipsetarget). Gibt es die Zahl im Diagramm nicht, entfällt die Ellipse. Die Vorlagen C14, C15 und C16 setzen Δ, Δ % bzw. Wert. | Optionen: Alle Zahlen der Kategorie \| Wert \| Abweichung Δ \| Abweichung Δ % · Standard „Alle Zahlen der Kategorie“ |
| Differenzmarker | Seit 1.55 (`chart.diffMarkers`): gespeicherte Differenzen zwischen zwei Kategorien, mit „;“ getrennt, höchstens 4. „2025 > 2026“ zeichnet Niveaulinie, Differenzbalken und Δ mit Δ % neben der zweiten Kategorie; „@Serie“ misst eine Serie im Stapel, ein „!“ am Ende lässt Δ % weg. Unbekannte Namen werden übersprungen. | Freitext · z. B. 2025 > 2026 |
| Invertieren (mehr ist schlecht) | Für Kosten-KPIs: Mehrwert ist schlecht (rot), Minderwert ist gut (grün). | An / Aus · Standard Aus |
| Invertieren je Kategorie | Kommagetrennte Kategorien, deren Wertung umgekehrt wird (z. B. Kosten-Zeilen neben Umsatz-Zeilen in KPI-Karten oder der GuV-Tabelle). Wirkt zusätzlich zum globalen Invert-Schalter. Seit 1.53 alternativ als Token `invert` in der Rolle „Waterfall-Typ“ (rowType, [Token-Tabelle](#rowtype)) — wirksam ist die Vereinigung aus Rolle und Liste. | Freitext · z. B. Opex, Materialaufwand |
| Neutral je Kategorie | Seit 1.61 (`chart.neutralList`): Kommagetrennte Kategorien, deren Abweichung nicht gewertet wird; sie erscheinen in der Farbe „Neutrale Abweichung“. Oder per Zeilentyp-Token `neutral`. | Text · Standard leer |
| Vergleich per Klick | Nur Columns/Bars: zwei Säulen/Balken anklicken zeigt die Differenz (absolut + %) als Overlay — Klicks filtern dann nicht mehr quer. Klick ins Leere setzt zurück. Standard aus. | An / Aus · Standard Aus |
| Wesentlichkeit ab (absolut) | Wesentlichkeits-Schwelle: Abweichungen unter diesem absoluten Betrag werden grau statt rot/grün dargestellt (Panels, Wasserfall-Stufen, Tabelle). 0 = aus. | ab 0 · Standard 0 |
| Wesentlichkeit ab (%) | Wesentlichkeits-Schwelle in Prozent: Abweichungen unter diesem Δ % werden grau dargestellt. Sind beide Schwellen gesetzt, muss eine Abweichung beide überschreiten, um farbig zu sein. 0 = aus. | 0–100 · Standard 0 |
| Δ%-Pin-Form | Form des Lollipop-Kopfes der Δ%-Pins. „Automatisch" behält den bisherigen Stil je Modus (Säulen/Balken/Wasserfall rund, Brücken und Tabelle quadratisch); „Rund" oder „Quadratisch" vereinheitlichen alle Modi. | Optionen: Automatisch (je Modus) \| Rund \| Quadratisch · Standard „Automatisch (je Modus)“ |
| Verhältniszahlen schmal | Seit 1.61 (`chart.ratioNarrow`): Säulen und Balken 1/3 statt 2/3 der Kategorie; Automatisch bei %- oder ‰-Format. | Aus \| Automatisch \| Immer · Standard Aus |
| Trendpfeil mit CAGR | Seit 1.61 (`chart.cagrArrow`), Säulen und Linie: Pfeil vom ersten zum letzten positiven Wert mit der Rate je Periode. | An / Aus · Standard Aus |
| Durchschnitt markieren (⌀) | Seit 1.61 (`chart.avgMarker`): Mittelwert als Referenzlinie mit „⌀ Wert“, solange keine eigene gesetzt ist. | An / Aus · Standard Aus |
| Kopf der Δ%-Pins | Seit 1.58 (`chart.pinHeadColor`): „Szenario“ zeichnet den Kopf in der Notation des verglichenen Szenarios (AC dunkel, FC fein schraffiert, PL hohl), nur der Stiel trägt die Abweichungsfarbe, bei sehr kurzen Pins auch die Beschriftung. „Abweichungsfarbe“ füllt den Kopf grün oder rot wie bis 1.57 (FC in der Abweichungsfarbe schraffiert, PL hohl), und zwar in allen Modi, auch in Tabelle, Brücken und GuV-Statement. Die Form wählt „Δ%-Pin-Form“. Im Hochkontrast bleibt gefüllt = gut, hohl = schlecht. | Optionen: Szenario (AC massiv, FC schraffiert, PL hohl) \| Abweichungsfarbe (alle Modi, auch Tabelle und Brücken) · Standard „Szenario“ |
| Trend-Icons ▲▼● | Stellt den Δ-Werten in Tabelle und KPI-Karten Richtungspfeile voran: ▲ Anstieg, ▼ Rückgang, ● unwesentlich (unter der Materialitätsschwelle). Lesbar auch in Schwarzweiß-Druck und für Farbenblinde — die Farbe bewertet weiterhin gut/schlecht. | An / Aus · Standard Aus |
| Stapellegende am Stapel | Gruppe Darstellung, seit 1.52.1 (Property `chart.stackLegendDirect`): Gestapelte Säulen und Balken zeigen die Seriennamen direkt am Stapel (Säulen: rechts neben der letzten Säule, Balken: über dem breitesten Segment jeder Serie) statt als Schlüssel oben. Passen sie nicht, bleibt der Schlüssel. Aus = immer Schlüssel oben. | An / Aus · Standard An |
| Stapel-Skala | Gruppe Darstellung, seit 1.55 (`chart.stackNormalize`): Gestapelte Säulen und Balken als Werte oder als 100 % je Kategorie. Bei 100 % sind die Beschriftungen Anteile mit einer Nachkommastelle, der Panel-Titel lautet „Anteile in %“, eine „100 %“-Marke steht am Stapel. Bei einer negativen Zelle bleibt der Stapel bei Werten. Bei 100 %-Balken zeigt „Summen-Kopfzeile (Σ)“ ein Summen-Panel rechts auf eigener Skala. | Optionen: Werte \| 100 % (Anteile) · Standard Werte |
| Σ-Zeile im Stapel | Seit 1.55 (`chart.stackTotalRow`), nur Balken: Summenzeile unten. Bei Werten eine Legendenzeile mit Summe je Serie und Gesamtsumme (ohne Summenbalken), bei 100 % ein 100 %-Balken mit dem Gesamtmix. | An / Aus · Standard Aus |
| Beschriftung der Σ-Zeile | Seit 1.55 (`chart.stackTotalLabel`): Name der Σ-Zeile, z. B. „World“. Leer = „Σ“. | Text · Standard leer |
| Anteils-Klammer (erste Zeilen) | Seit 1.55 (`chart.stackShareBracket`), nur gestapelte Balken: eine Klammer um die ersten N Zeilen mit ihrem Anteil an der Gesamtsumme, z. B. „38 %“ links der Namen (IBCS-Blatt 02C). Bezug ist die erste Serie, wenn nach ihr sortiert wird, sonst die Stapelsumme. Rest- und Σ-Zeile zählen nie dazu; nicht bei 100 %. | 0 bis 20 · Standard 0 (aus) |
| Stapel-Blöcke | Seit 1.56 (`chart.stackBlocks`), nur gestapelte Balken mit Kategorie-Hierarchie: die erste Ebene (z. B. Region) bildet Blöcke, die Zeilen zeigen nur die unteren Ebenen. Abstand: halbe Zeile zwischen den Blöcken. Zwischensumme: je Block eine fette Summenzeile mit der Summe je Serie und der Blocksumme, bei 100 % ein Balken mit dem Blockmix (nach IBCS-Blatt 02A). Sortierung und Top N wirken je Block (Top N zählt je Block), mit Sortierung folgen die Blöcke der Blocksumme. Zwei Felder in „Kategorie“, die Ebenen klappt das Visual selbst auf. | Optionen: Aus \| Abstand zwischen Blöcken \| Zwischensumme je Block \| Zwischensummen außer letztem Block · Standard Aus |
| Blockanteil | Seit 1.56 (`chart.stackBlockShare`), nur mit Zwischensummen: der Anteil des Blocks an der Gesamtsumme in einer Ellipse hinter der Blocksumme, „100 %“ an der Σ-Zeile und über hervorgehobenen Zeilen deren Anteil. | An / Aus · Standard Aus |
| Marken hervorgehobener Zeilen | Seit 1.60 (`chart.stackHighlightMarks`), gestapelte Balken: was an hervorgehobenen Zeilen steht. Automatisch: Pfeil auf das Balkenende nur mit Blöcken und Stil Ellipse, Anteil nur mit Blockanteil (wie bis 1.59). Pfeil: auch ohne Blöcke. Pfeil und Anteil: zusätzlich der Anteil der Zeile an der Gesamtsumme in einer Ellipse. Keine: weder Pfeil noch Anteil. Eine Segment-Adresse (Kategorie@Serie) setzt den Pfeil an das Ende des Segments. Vorlage C02: Pfeil und Anteil. Siehe [Stapel](#stack160). | Optionen: Automatisch \| Pfeil \| Pfeil und Anteil \| Keine · Standard „Automatisch“ |
| Rest-Zeilen beim Sortieren | Seit 1.60 (`chart.restRowSort`), nur bei sortiertem Stapel: benannte Rest-Zeilen wie „Sonstige“ am Ende oder auf ihrem Rang; die aus Top N gebildete Rest-Zeile bleibt unten. Vorlage C02: auf ihrem Rang. | Optionen: Am Ende \| Auf ihrem Rang · Standard „Am Ende“ |
| Zeilendicke | Seit 1.57 (`chart.stackThickness`), nur Balken mit 100 %: gleiche Zeilenhöhe oder Dicke nach Zeilensumme (Marimekko, Blatt 02F) mit Werten in den Segmenten und Summen als Zahlenspalte. | Gleich / Nach Zeilensumme (Marimekko) · Standard Gleich |
| Anteilsspalte | Seit 1.57 (`chart.stackShareColumn`), nur Balken mit 100 % und Σ: Spalte „Anteil“ mit dem Anteil jeder Zeile an der Gesamtsumme, „100 %“ an der Σ-Zeile, Blockanteil an der Zwischensumme. | An / Aus · Standard Aus |
| Stapel-Form | Seit 1.56 (`chart.stackShape`), nur Säulen mit Feld „Stack-Serie“: als Säulen oder als gestapelte Fläche über die Zeit mit Summenlinie, Punkten je Periode und Seriennamen am Ende (IBCS-Blatt 08A). | Optionen: Säulen \| Fläche · Standard Säulen |
| Summenlinie | Seit 1.56 (`chart.areaTotalLine`), nur gestapelte Fläche: Linie mit Punkt und Summe je Periode über dem Stapel, bei 100 % nie. | An \| Aus · Standard An |
| Werte in den Flächen | Seit 1.56 (`chart.areaValueLabels`), nur gestapelte Fläche: Werte in den Flächen, nach Platz ausgedünnt, nur in der ersten und letzten Periode oder keine. | Optionen: Automatisch (ausdünnen) \| Erste und letzte Periode \| Aus · Standard Automatisch |
| Seriennamen (Säulen) | Seit 1.55 (`chart.stackLegendPos`): Position der Seriennamen am Stapel. Rechts neben der letzten Säule (Standard) oder links neben der ersten Säule (IBCS-Blatt 01E). | Optionen: Rechts neben der letzten Säule \| Links neben der ersten Säule · Standard Rechts |
| Szenario-Kürzel an den Säulen | Seit 1.54 (`chart.scenarioLabels`), nur Säulen: AC unter den ersten Ist-Monat, FC unter den ersten Forecast-Monat, AC und FC neben die Teile der Jahressäule. Seit 1.55 auch im Chart-Typ „Bestand & Fluss“ (Zeile unter den Achsengruppen). Seit 1.56 auch in der Linie: Kürzel-Zeile unter der Achse und das Kürzel am Ende jeder Linie (FC, PL, PY); ein Linienbericht mit gespeichertem Wert zeigt sie jetzt (Verhaltensänderung). Seit 1.55 auch PL unter die erste reine Planperiode, mit einem dünnen Trennstrich AC \| PL unter der Achse, wenn die Planperioden am Ende stehen (IBCS-Blatt 13A). Reine Planperioden tragen seit 1.55 immer ihren Planwert als Beschriftung über dem Umriss, auch ohne Szenario-Kürzel (Verhaltensänderung). | An / Aus · Standard Aus |
| Charttyp in Paneltiteln | Seit 1.58 (`chart.panelTypeTitles`), sichtbar bei Säulen, Balken und Integrierter Brücke: graue Paneltitel, die nur den Charttyp nennen („gestapelt“ über gestapelten Säulen, Balken und Flächen, „Brücke + Monatssäulen“ in der Integrierten Brücke, die Leseanleitung des Marimekko). Szenario- und Abweichungstitel (AC · FC, ΔPY, ΔPL %), „Anteile in %“, Faktor und Achsenschnitt bleiben. Bis 1.57 immer sichtbar. | An / Aus · Standard Aus |

#### Bestand & Fluss

| Einstellung | Beschreibung | Optionen / Standard |
| --- | --- | --- |
| Netto-Panel | Seit 1.55 (`chart.sfNet`): oberes Panel mit dem Netto-Fluss je Periode, im selben Maßstab wie die Flüsse. | An / Aus · Standard An |
| Beschriftung Netto-Panel | `chart.sfNetLabel`: Name rechts neben der Netto-Nulllinie, z. B. „Netto-Cashflow“ oder „Fluktuation“. | Freitext · leer = „Netto“ |
| Fläche unter dem Bestand | `chart.sfArea`: Fläche zwischen Bestandslinie und Nulllinie, je Periode in der Szenario-Notation. | An / Aus · Standard An |
| Negativen Bestand tönen | `chart.sfNegTint`: Flächenstücke unter null leicht in der Farbe für Schlecht. | An / Aus · Standard An |
| Anfangsbestand | `chart.sfOpening`: zusätzlicher Punkt am Anfang der ersten Periode (Bestand der ersten Periode minus ihr Netto). | An / Aus · Standard An |
| Bestandspunkt | `chart.sfStockAt`: Lage der Bestandspunkte. | Ende der Periode \| Mitte der Periode · Standard Ende |
| Achsengruppen | `chart.axisGroups`: bis zu zwei Gruppenzeilen aus der Kategorie-Hierarchie mit Trennlinien. Seit 1.56 auch für die gestapelte Fläche. | Aus der Hierarchie \| Aus · Standard Aus der Hierarchie |
| Flüsse vergrößern | Seit 1.56 (`chart.sfFlowZoom`): Flüsse und Netto mit einem runden Faktor (2, 4, 5, 10 …) vergrößert, wenn sie neben einem großen Bestand nur wenige Pixel hoch wären (Blatt 08G); „×f“ an den Namen, Skalenband in beiden Maßstäben, ein Faktor für alle Kacheln. | An / Aus · Standard Aus |

#### Linie

| Einstellung | Beschreibung | Optionen / Standard |
| --- | --- | --- |
| Punktmarken | Seit 1.56 (`chart.lineMarkerShape`), nur Linie: Kreise oder Quadrate. Quadrate zeigen das Szenario an der Marke (AC gefüllt, FC schraffiert, PL hohl) auf dünnen Linien ohne Strichelung, wie im IBCS-Blatt 07C. | Kreise \| Quadrate · Standard Kreise |
| Vergleichslinie beschriften | `chart.lineBasisLabels`: auch die Werte der Vergleichslinie (PL oder PY), auf der Seite weg von der Ist-Linie. | An / Aus · Standard Aus |
| Gleitende Jahressumme (R12) | `chart.lineR12`, nur mit kumulierter Sicht YTD: die Summe der letzten 12 Perioden auf derselben Skala. Quelle: Feld „Linie“ (fertige R12-Measure), sonst das Vorjahr für ein volles Jahr (zwölf Monatsnamen ab Geschäftsjahresbeginn), sonst mindestens 13 sichtbare Perioden; ohne Quelle ein Hinweis im Bearbeitungsmodus. Bei Basis Plan entfällt eine Vorjahreslinie, die nur als Quelle dient. | An / Aus · Standard Aus |
| Name der R12-Linie | `chart.lineR12Label`: Name am Linienanfang, z. B. „MAT“. | Freitext · leer = „R12“ |
| Periodensäulen | `chart.linePeriodColumns`, nur mit kumulierter Sicht YTD: die Werte der einzelnen Perioden als Säulen hinter den Linien, auf derselben Skala und Nulllinie. | Aus \| Gleiche Skala (hinter den Linien) · Standard Aus |
| Abstandsmarker | `chart.lineGapMarkers`, nur mit kumulierter Sicht YTD: Abstand der Ist-Linie zur Vergleichslinie als Balken mit Δ am rechten Rand, am letzten Ist-Monat und am Jahresende (schraffiert). | Aus \| Am letzten Ist-Monat \| Am Jahresende \| Beide · Standard Aus |
| Serienlinien | Seit 1.56 (`chart.lineSeries`), nur Linie: eine Linie je Mitglied des Felds „Stack-Serie“, Serienname mit letztem Wert am Linienende (IBCS-Blatt 07A). Schließt die kumulierte Sicht und die R12-Optionen aus; die Gruppe „Bestand & Fluss“ zeigt dann „Achsengruppen“ für die Hierarchie. | An / Aus · Standard Aus |
| Index | `chart.lineIndex`: Werte je Serie als Index (Basiswert = 100), nullbasierte Achse mit einer dünnen Linie bei 100. | Aus (Werte) \| Index (Basis = 100) · Standard Aus |
| Basis-Kategorie des Index | `chart.lineIndexBase`: Name der Kategorie, deren Werte 100 sind (Kategorie, unterste Ebene oder Gruppenname = erster Punkt der Gruppe, ohne Groß- und Kleinschreibung). Nicht gefunden: automatische Basis, Hinweis im Bearbeitungsmodus. | Freitext · leer = erste Kategorie mit Werten über 0 in allen Serien (in allen Kacheln dieselbe) |
| Serienfarben | `chart.lineSeriesColor`: Grautöne mit der ersten oder hervorgehobenen Serie in der AC-Farbe, oder die Gruppenpalette. | Grautöne \| Gruppenpalette · Standard Grautöne |
| Serienwerte | `chart.lineSeriesLabels`: welche Werte beschriftet werden; Marken nur an beschrifteten Stellen. | Endwerte \| Gruppenanfänge und Ende \| Alle Punkte \| Keine · Standard Endwerte |
| Start-Ende-Marker | `chart.lineEndDelta`: Serien (Komma-Liste, * = alle) mit einem Balken vom Basisniveau zum Endwert am rechten Rand, mit Index als Δ %, sonst Δ und Δ % ab dem ersten Wert der Serie. | Freitext · leer = keine |

#### Small Multiples

![Schema: Formatbereich → Chart → Small Multiples: Gesamt-Kachel, Top N Kacheln, erste Kachel groß und gemeinsame Brücken-Skala.](../doku-assets/pane/pane-chart-multiples.png)

| Einstellung | Beschreibung | Optionen / Standard |
| --- | --- | --- |
| Gesamt-Kachel (Σ) | Stellt eine „Σ Gesamt"-Kachel voran — Summe über alle Gruppen, auf derselben Skala (IBCS). | An / Aus · Standard Aus |
| Top N Kacheln | Zeigt nur die N größten Gruppen (nach Summe AC) als Kacheln — die übrigen werden zu einer „Rest"-Kachel aggregiert. 0 = alle. | 0–24 · Standard 0 |
| Reihenfolge der Top-N-Kacheln | Seit 1.60 (`chart.multiplesOrder`), mit Top N Kacheln: nach Größe oder wie in den Daten; die Rest-Kachel folgt, eine große Kachel bleibt an ihrer Stelle (Blatt 13B). | Optionen: Nach Größe \| Wie in den Daten · Standard „Nach Größe“ |
| Spalten | Seit 1.57: feste Spaltenzahl des Kachelrasters, z. B. 6 für 24 Kacheln in 4 Zeilen wie auf dem IBCS-Blatt 10G. 0 = automatisch (bisheriges Verhalten). Begrenzt auf 1 bis zur Zahl der Kacheln. Wären die Kacheln schmaler als 110 px (kleineres Visual, Fokusmodus aus, Dashboard), zeigt das Visual weniger Spalten und im Bearbeitungsmodus einen Hinweis. Gilt in allen Kachel-Modi (auch Streu- und Blasendiagramm, Bezugs-, Rest- und Zoom-Kachel); neben „Erste Kachel groß“ für das Raster rechts davon, wenige Spalten stauchen dort die Höhe der kleinen Kacheln. Mit einer großen Kachel (Gruppenname) zählt diese wie zwei Plätze: Säulen und Linie zeigen höchstens so viele Spalten, dass zwei Zeilen gefüllt sind, Balken höchstens eine Zeile und mindestens 2 Spalten (eine 1 wird zu 2). Alle Kacheln behalten dieselbe Skala. | 0–24 · Standard 0 |
| Achsen der Kacheln | Seit 1.60 (`chart.multiplesSharedAxes`), nur Scatter mit Small Multiples: Achsenbeschriftung je Kachel oder gemeinsam je Zeile und Spalte (Y-Werte nur in der ersten Spalte, X-Werte nur in der untersten Kachel jeder Spalte, Achsentitel einmal). Alle Kacheln behalten dieselbe Plotgröße und denselben Maßstab. Vorlagen C18 und C24: gemeinsam. Siehe [Small Multiples (seit 1.60)](#multiples160). | Optionen: Je Kachel \| Gemeinsam je Zeile und Spalte · Standard „Je Kachel“ |
| Erste Kachel groß | Gibt der ersten Kachel (z. B. „Σ Gesamt" oder der größten Gruppe) mehr Platz — alle Kacheln behalten dieselbe Skala (IBCS CT 13). | An / Aus · Standard Aus |
| Große Kachel (Gruppenname) | Seit 1.57: Name der Gruppe, die groß gezeigt wird (Groß- und Kleinschreibung egal, auch der Titel der Bezugs- oder Rest-Kachel), unabhängig von „Erste Kachel groß“; mit einem gefundenen Namen wirkt dieser Schalter nicht. Die Kachel bleibt an ihrem Platz und reicht bei Säulen und Linie über zwei Zeilen, bei Balken über zwei Spalten (dort ist die Werteachse waagrecht, die doppelte Breite gibt ihr die Länge). Die übrigen Kacheln füllen die freien Plätze, eine Bezugskachel „zuletzt“ steht unten rechts (nach IBCS-Blatt 13B: Berlin oben rechts über zwei Zeilen, Durchschnitt unten rechts). Das Raster nimmt unter den Spaltenzahlen mit mindestens 220 px breiten Kacheln die mit den wenigsten leeren Plätzen (sechs Gruppen: 4 × 2 statt 3 × 3). Große und kleine Kacheln zeichnen dieselben Pixel je Einheit, in den Werten und in allen Abweichungs-Panels: die große Kachel skaliert auf ihre eigenen Werte und Abweichungen, die kleinen auf die übrigen, und die Seite mit mehr Platz je Einheit bekommt eine längere Achse, bis beide gleich sind. Ein Ausreißer wie Berlin staucht so die kleinen Kacheln nicht mehr, auch nicht über sein Δ-Panel. Ein vergrößertes Δ-Panel (Faktor „×2“) gilt dann für alle Kacheln gleich. Lässt sich der Maßstab nicht angleichen, bleibt das bisherige Raster. Die Nulllinie der großen Kachel liegt, wo ihre Werte es zulassen, auf der Nulllinie der Zeile bzw. Spalte daneben (Blätter 13C und 13D). Mit „Nur Abweichungs-Panel“ gilt eine Δ-Skala für große und kleine Kacheln (13C und 13D mit doppelt hoher Berlin-Kachel); ist die Bezugskachel selbst groß, misst sie die Δ-Skala an einer Kachel des Rasters. Der Zoom zeigt eine Kachel auf ihrer eigenen Achse, der Faktor neben dem Namen bezieht sich auf ihre Größe im Raster. Zu beachten: Ist die große Kachel hoch genug für Abweichungs-Panels, die kleinen aber nicht, zeigen die kleinen die kompakte Ansicht (Δ als Beschriftung). Mit „Überlauf kappen“ endet auch die große Kachel an der festen Obergrenze und nutzt dann nur einen Teil ihrer Höhe. Nur Säulen, Balken und Linie ohne Stapel, Serienlinien und Wasserfall-Stil; sonst und bei unbekanntem Namen bleibt alles wie bisher. | Freitext · leer = aus |
| Brücken: gleiche Skala für alle Kacheln | Skaliert auch die Brücken-Modi (Integrierte Brücke, Kategorie-Brücke) über alle Kacheln identisch (IBCS). Standard: aus — jede Brücken-Kachel skaliert für sich. Säulen, Balken und Wasserfall teilen sich die Skala immer. | An / Aus · Standard Aus |
| Bezugs- und Rest-Kachel | Was die Bezugskachel (Σ) und die Rest-Kachel von „Top N Kacheln“ zeigen (seit 1.55): die Summe der Gruppen oder ihren Durchschnitt. Der Durchschnitt teilt je Kategorie durch die Zahl der Kacheln mit Wert (ein fehlender Zeitraum zählt nicht als 0) und rechnet immer über alle Gruppen, nie aus der Rest-Kachel. Bei Balken (Strukturachse) zählt eine Kachel ohne die Kategorie als 0, bei Stapeln ein fehlendes Segment, solange die Kachel die Kategorie hat; der Ø-Stapel ist so der Durchschnitt der Stapelsummen. Mit YTD/QTD/R12 ist die Kachel der Durchschnitt der kumulierten Gruppen. Ein „Σ“ im Kopf der Ø-Kachel (Summen-Kopfzeile, Jahressäule) summiert die gezeigten Durchschnittswerte. AC, FC und reine Planwerte werden je Periode gemeinsam gemittelt; Ø-ΔPY nutzt nur Kacheln mit Wert und Vorjahr. So bleibt die Bezugskachel im Wertebereich der Kacheln und staucht die gemeinsame Skala nicht (nach IBCS-Blatt 13A). Bei Quoten ist es ein ungewichteter Mittelwert. | Summe / Durchschnitt · Standard Summe |
| Rest-Kachel | Seit 1.60 (`chart.multiplesRestAgg`), mit Top N Kacheln: was die Rest-Kachel zeigt, wie die Bezugskachel (Einstellung darüber), die Summe oder den Durchschnitt der übrigen Gruppen. So zeigt etwa die Ø-Kachel den Durchschnitt und die Rest-Kachel die Summe (Blatt 13A). | Optionen: Wie die Bezugskachel \| Summe \| Durchschnitt · Standard „Wie die Bezugskachel“ |
| Position der Bezugskachel | Erste Kachel oder letzte Kachel, unten rechts wie auf Blatt 13A (seit 1.55). Zuletzt bleibt die Kachel auch bei mehr als 24 Kacheln sichtbar. | Erste / Letzte Kachel · Standard Erste |
| Bezugskachel hinterlegen | Hinterlegt die Bezugskachel grau (seit 1.55), im Hochkontrast ein Rahmen statt der Fläche. | An / Aus · Standard Aus |
| Titel der Bezugskachel | Eigener Titel, {n} = Zahl der Gruppen, z. B. „Durchschnitt {n} Standorte“ (seit 1.55). | Text · leer = „Σ Gesamt“ bzw. „Ø Durchschnitt (n)“ |
| Titel der Rest-Kachel | Eigener Titel der Rest-Kachel, {n} = Zahl der zusammengefassten Gruppen, z. B. „{n} weitere kleine Standorte“ (seit 1.55). | Text · leer = „Rest (n)“ |
| Abweichungsbasis der Kacheln | Seit 1.55: „Durchschnitt aller Kacheln (Ø)“ vergleicht jede Kachel je Kategorie mit dem Durchschnitt aller Gruppen, ohne Hilfs-Measure (Panels „ΔØ“, „ΔØ %“). Reine Planjahre vergleichen den Plan mit dem Durchschnitt der Pläne und stehen in Plan-Notation (umrandet, Pin hohl). Die Bezugskachel zeigt keine Abweichung (ihre Δ-Panels bleiben als Platz ohne Titel und Achse), die doppelte Abweichung ist aus. Top N je Kachel und „Nur Auffälliges“ arbeiten mit ΔØ: Der Ø kommt aus allen Kategorien, eine Sammelzeile vergleicht mit der Summe der Ø ihrer Mitglieder. Die Summen-Kopfzeile nennt ΔØ nur über Ist und Forecast. Bei Balken zählt eine Kachel ohne die Kategorie als 0. Nur Säulen, Balken und Linie ohne Stapel und Brücke, bei Stapeln und Brücke ist die Option ausgeblendet (nach IBCS-Blatt 13C; die Ansicht nur mit dem Abweichungs-Panel steht in der nächsten Zeile). | Szenario (PY / PL) / Durchschnitt aller Kacheln (Ø) · Standard Szenario |
| Nur Abweichungs-Panel | Seit 1.56: Jede Gruppen-Kachel zeigt nur ihr Abweichungs-Panel, mit absoluter Abweichung die ΔØ-Balken (IBCS-Blatt 13C), mit relativer Abweichung die ΔØ %-Pins (Blatt 13D), alle auf einer gemeinsamen Δ-Skala. Kategorie- und Szenario-Kürzel stehen unten, helle Hilfslinien führen von jeder Marke zur Kategoriezeile, Planjahre bleiben umrandet bzw. mit hohlem Pin-Kopf. Die Bezugskachel (Σ bzw. Ø) behält ihre Säulen bzw. Balken, im selben px-Wert je Einheit wie die ΔØ-Balken, wenn ihre Werte hineinpassen, sonst mit rundem Faktor im Titel (z. B. „AC · PL ×0,5“); nur mit Δ % skaliert sie für sich, ein festes Maximum der Werteachse gilt auch in ihr. Δ % steht ganzzahlig wie auf Blatt 13D. Im Hochkontrast tragen Plan-Δ einen gestrichelten Rand (Balken) bzw. Stiel (Pins), günstige bleiben gefüllt. Wirkt auch mit der Szenario-Basis (ΔPY, ΔPL). Kommentar-Marken, Hervorhebungsband, Differenzmarker, Jahressäule, „Erste Kachel groß“ und doppelte Abweichung entfallen in dieser Ansicht, die Hervorhebung als Ellipse bleibt; eine benannte große Kachel (seit 1.57) bleibt auf derselben Δ-Skala. Kacheln unter 110 px Höhe (Balken: 240 px Breite) zeigen samt Bezugskachel die normale Ansicht mit Kommentaren, Band und Markern, nur die Heldenkachel bleibt aus. Nur Säulen und Balken ohne Stapel und ohne Wasserfall-Stil, nur mit Small Multiples. | Ein / Aus · Standard Aus |
| Kennung der Abweichung | Seit 1.60 (`chart.varianceTagAt`, im Formatbereich in der Gruppe Darstellung), Säulen und Linie mit Abweichungs-Panel: die Kennung wie „ΔØ“ oder „ΔPL“ als Paneltitel oder rechts an der Nulllinie (Blätter 13C, 13D). Der Δ-Maßstab bleibt gleich. Vorlage C13: an der Nulllinie. | Optionen: Paneltitel \| An der Nulllinie · Standard „Paneltitel“ |

#### Brücke

![Schema: Formatbereich → Chart → Brücke: Wasserfall-Brücke, Sortierung nach Wirkung, In-Chart-Buttons und Treiber-Notiz.](../doku-assets/pane/pane-chart-bruecke.png)

| Einstellung | Beschreibung | Optionen / Standard |
| --- | --- | --- |
| Wasserfall-Brücke | Nur Columns/Bars: zeigt die Kategorien als Wasserfall-Brücke von der Basis (PY/PL) zu AC mit Verbindungslinien, statt als einzelne Balken. Optional — Standard ist aus. | An / Aus · Standard Aus |
| Sortierung | Seit 1.54 eine Auswahl statt eines Schalters (neue Property `chart.sortMode`). Berichte bis 1.53 behalten ihr gespeichertes „Nach Wirkung sortieren“ (`chart.sortByImpact`, im Formatbereich ausgeblendet): Es gilt als „Nach Wirkung \|Δ\|“ und wirkt wie bisher nur in den Brücken, bis „Sortierung“ einmal gesetzt wird. Kategorie-Brücke, Wasserfall-Brücke und Balken: ordnet die Kategorien nach \|Δ\| (größter Treiber zuerst), nach Δ mit Vorzeichen (größtes Plus zuerst, unabhängig von gut oder schlecht, IBCS-Blatt 06F), nach Δ % (06G) oder nach AC (06H), jeweils absteigend. Rest-Zeilen (Rest, Other, Others, Sonstige, Übrige, „Rest of …“ und die Top-N-Rest-Zeile; dieselbe Regel wie im P&L Statement) bleiben kursiv am Ende; ein Name muss dafür eine Rest-Bezeichnung sein („Sonstige betriebliche Erträge“ bleibt ein Konto), und Top N nimmt benannte Rest-Zeilen in die Rest-Zeile auf. Das ⇅-Symbol im Chart schaltet zwischen Aus und \|Δ\|. Auch die Spaltensortierung der Tabelle hält Rest-Zeilen am Ende. Small Multiples sortieren jede Kachel für sich. In Stapelbalken ordnet „Nach AC“ nach der Stapelsumme, „Nach erster Serie (Stapel)“ nach der ersten Serie (bei 100 % nach deren Anteil), „(↓)“ markiert sie in der Legende. | Optionen: Aus (Datenreihenfolge) \| Nach Wirkung \|Δ\| \| Nach Δ (größtes Plus zuerst) \| Nach Δ % \| Nach AC \| Nach erster Serie (Stapel) · Standard Aus |
| Zweite Überleitung | Seit 1.55 (`chart.bridgeSecondNet`, Gruppe Brücke, bei integrierter Brücke): Mit gebundenem Vorjahr und Plan ein zweiter Balken neben dem Netto-Callout mit der Abweichung der Summe zur anderen Basis (z. B. „+4 PY“) und gestrichelter Niveaulinie. Nur, wenn die andere Basis jeden Monat mit einem Wert abdeckt. | An / Aus · Standard Aus |
| In-Chart-Buttons | Integrierte/Kategorie-Brücke: zeigt klickbare Buttons oben rechts im Chart — ΔPY/ΔPL-Referenz-Umschalter, ⇅ Sortierung und ▶ Aufbau-Animation. Der Enduser kann die Varianz-Basis direkt im Bericht wechseln; die Wahl wird persistiert. | An / Aus · Standard An |
| Bedienleisten einklappen (☰) | Gruppe Interaktion im Bericht, seit 1.52 (Property `chart.chipMenu`): Klappt die Bedienelemente im Chart (Sortieren ⇅, YTD, ⫽ Achse, ΔPY\|ΔPL, ▶, Ausnahme-Chip, Modus-Chips, Karten-Sortierung, Scatter-Play, GuV-Ansicht) hinter ein kleines ☰ oben rechts. Ein Klick klappt sie auf, ✕ wieder zu; gespeichert wird nichts. Aus: wie bisher immer sichtbar. | An / Aus · Standard Aus |
| Treiber-Notiz im Chart | Kategorie-Brücke: kursive Notiz am größten Treiber („größter Treiber · n % der Gesamtabweichung“) — überlagert den Zeilenbereich, hier abschaltbar. | An / Aus · Standard An |
| Brücke: Ausrichtung | Kategorie-Brücke (seit 1.47): „Automatisch“ wählt wie bisher, „Balken“ erzwingt die horizontale Brücke, „Säulen“ die vertikale Säulen-Kaskade (PY-Anker → Treiber → AC mit ΔBasis-Überleitung, Δ%-Pins oben). Hervorhebung, Treiber-Notiz, n.a.-Regel und Small-Multiples-Skala gelten auch dort. | Optionen: Automatisch \| Balken \| Säulen · Standard „Automatisch“ |
| Anker kürzen (Achsenbruch) | Seit 1.52.1 (Property `chart.bridgeBreak`): Integrierte Brücke, Kategorie-Brücke (Säulen) und Wasserfall kürzen die Summen-Anker mit sichtbarem ⫽, damit die Brückenstufen in echter Höhe lesbar werden; alle Stufen bleiben in einer linearen Skala. Gekürzt wird nur, wenn alle Stände über dem Schnitt liegen. Im Wasserfall schaltet die Option den Achsenschnitt (Skala → Wasserfall-Achse) ein, solange dieser auf „Aus“ steht. | An / Aus · Standard Aus |

#### Tabelle

![Schema: Formatbereich → Chart → Tabelle: Werte-Spalten, Struktur-Listen (Ergebnis-, Skip-, Ausblend-, Grafik-, Einrück-Zeilen), Formelzeilen sowie Zell-Layout, Σ-Position, Zebra, Zeilenhöhe und Gitterlinien.](../doku-assets/pane/pane-chart-tabelle.png)

| Einstellung | Beschreibung | Optionen / Standard |
| --- | --- | --- |
| Werte-Spalten | Zusätzliche Zahlenspalten neben AC: die Varianzbasis (PY oder PL, je nach Abweichungsbasis) oder beide Referenzszenarien — für druck- und boardtaugliche Tabellen ohne Balken-Interpretation. | Optionen: Nur AC \| AC + Varianzbasis \| AC · PY · PL · Standard „Nur AC“ |
| Zeilen-Struktur bearbeiten (Klick) | Bearbeitungsmodus: Klick auf eine Zeile öffnet ein kleines Menü mit „Invertieren“, „Ergebniszeile“ und „Aus Summen ausnehmen“ — die Ein-Klick-GuV ohne Datenmodell-Änderung. Die Wahl wird in den Listen unten persistiert; zum Berichten wieder ausschalten. Eigenschaften, die per rowType-Token aus den Daten kommen, erscheinen angehakt und gesperrt. | An / Aus · Standard Aus |
| Ergebniszeilen | Kommagetrennte Zeilennamen, die als Ergebniszeilen formatiert werden (fett, Trennlinie, vom Σ ausgenommen; im Wasserfall als Anker) — Alternative zur Waterfall-Typ-Rolle. Seit 1.53 alternativ als Token `total` in der Rolle „Waterfall-Typ“ (rowType, [Token-Tabelle](#rowtype)) — wirksam ist die Vereinigung aus Rolle und Liste. | Freitext · z. B. EBIT, Rohertrag |
| Zeilen aus Summen ausnehmen | Kommagetrennte Zeilennamen, die nicht in Σ-Zeile, Skalen und Wasserfall-Kaskade einfließen (z. B. nachrichtliche Positionen). Die Zeile bleibt sichtbar, wird aber dezent dargestellt. Seit 1.53 alternativ als Token `exclude` in der Rolle „Waterfall-Typ“ (rowType, [Token-Tabelle](#rowtype)) — wirksam ist die Vereinigung aus Rolle und Liste. | Freitext · z. B. Davon-Positionen |
| Zeilen ausblenden | Kommagetrennte Zeilennamen, die nur ausgeblendet werden — Σ-Zeile, Skalen und Formeln rechnen weiter mit ihnen (anders als „Aus Summen ausnehmen“). Auch per Klick im Struktur-Modus setzbar. Seit 1.53 alternativ als Token `hide` in der Rolle „Waterfall-Typ“ (rowType, [Token-Tabelle](#rowtype)) — wirksam ist die Vereinigung aus Rolle und Liste. | Freitext · z. B. Sonstige, Intern |
| Grafik nur für diese Zeilen | Kommagetrennte Zeilennamen: Wenn befüllt, zeigen nur diese Zeilen die Balken-/Pin-Grafiken — alle anderen bleiben reine Zahlenzeilen. Leer = Grafiken überall. Die Σ-Zeile behält ihre Grafik immer. Seit 1.53 alternativ als Token `graphic` in der Rolle „Waterfall-Typ“ (rowType, [Token-Tabelle](#rowtype)) — wirksam ist die Vereinigung aus Rolle und Liste. | Freitext · z. B. Umsatz, EBIT |
| Zeilen einrücken (davon) | Kommagetrennte Zeilennamen, die als „davon:“-Positionen eingerückt und dezent dargestellt werden — ohne Hierarchie-Feld. Meist kombiniert mit „Aus Summen ausnehmen“. Seit 1.53 alternativ als Token `davon` in der Rolle „Waterfall-Typ“ (rowType, [Token-Tabelle](#rowtype)) — wirksam ist die Vereinigung aus Rolle und Liste. | Freitext · z. B. davon Export |
| Zahlenformat pro Zeile | Zahlenformat pro Zeile, mit Semikolon getrennt: „Marge = 0.0 %; Menge = #,0“. Prozent multipliziert mit 100; Werte erscheinen unskaliert (keine T€-Teilung) — für gemischte €-, %- und Stück-Zeilen. | Freitext · z. B. Marge = 0.0 % |
| Matrix: Spaltenvergleich | Vergleich innerhalb der Matrix-Spalten: „Δ vs. Vorspalte“ ersetzt das ΔBasis je Block durch die Veränderung zur vorherigen Spalte (Periodenvergleich Q2 vs. Q1, Mär vs. Feb …). | Optionen: Aus (Δ zur Basis) \| Δ zur Vorspalte · Standard „Aus (Δ zur Basis)“ |
| Formelzeilen | Berechnete Zeilen, mit Semikolon getrennt: „EBIT = Umsatz - Kosten“ ergänzt eine Summenzeile, „Marge = EBIT / Umsatz“ eine %-Zeile. Operanden sind Zeilennamen; Operatoren bitte mit Leerzeichen umgeben. Formelzeilen fließen nicht in die Σ-Zeile ein. | Freitext · z. B. Marge = EBIT / Umsatz |
| Position der Σ-Zeile | Wo die Σ-Gesamtzeile steht: „Unten“ (Standard, deutsche GuV-Lesart) unter allen Zeilen, „Oben“ direkt unter dem Kopf (IBCS). Bleibt beim Scrollen fixiert. | Optionen: Unten (unter den Zeilen) \| Oben (unter dem Kopf) · Standard „Unten (unter den Zeilen)“ |
| Σ-Zeile als Szenario-Legende | Seit 1.54: Die berechnete Σ-Zeile zeigt in der Balkenspalte die Szenario-Legende mit den Summen (■ AC, □ PL, grau PY) statt eines Balkens und zählt nicht zur Balkenskala: Die Zeilenbalken nutzen die volle Spaltenbreite. Δ-Balken und Δ%-Pin der Σ-Zeile bleiben. Wirkt nicht in der Matrix und nicht bei Summenzeilen aus den Daten. Setzen die Vorlagen C14 bis C16. | Ein/Aus · Standard Aus |
| Zebra-Streifen | Legt jede zweite Datenzeile mit einem sehr dezenten Hintergrund an — leichtere Zeilenverfolgung in breiten Tabellen. Im Hochkontrast-Modus aus. Standard aus. | An / Aus · Standard Aus |
| Zeilenhöhe | Zeilenhöhe: „Kompakt“ für dichte Tabellen, „Normal“ (Standard) wie bisher, „Luftig“ für mehr Weißraum. Skaliert nur die Obergrenze; sehr hohe Visuals bleiben gedeckelt. | Optionen: Kompakt \| Normal \| Luftig · Standard „Kompakt“ |
| Gitterlinien | Trennlinien-Stil: „Horizontal“ (Standard) nur Zeilenlinien, „Keine“ für ein ruhiges Bild, „Horizontal + vertikal“ ergänzt dezente Spalten-/Blocktrenner. | Optionen: Horizontal \| Keine \| Horizontal + vertikal · Standard „Horizontal“ |
| Zellen-Layout (Matrix) | Nur Matrix: „Spalten“ (Standard) zeigt Wert und ΔBasis nebeneinander. „Zwei Zeilen“ setzt den Wert groß nach oben und die kleinere Δ-Zahl direkt darunter in dieselbe Zelle — die Matrix wird etwa halb so breit. Der Δ-Minibalken entfällt dabei; Referenzspalten bleiben eigene Spalten neben dem Wert. | Optionen: Spalten (Wert · Δ nebeneinander) \| Zwei Zeilen: Wert oben, Δ darunter · Standard „Spalten (Wert · Δ nebeneinander)“ |
| Hierarchie automatisch aufklappen | Mehrere Felder in der Kategorie-Rolle (Tabelle/GuV): Das Visual klappt die Drill-Hierarchie automatisch zum klickbaren Zeilenbaum auf — je Feld-Konstellation einmal; manuelles Zuklappen bleibt erhalten. Seit 1.47. Seit 1.56 auch für gestapelte Balken mit Stapel-Blöcken (der Schalter steht dann in der Gruppe Darstellung nach „Stapel-Blöcke“) und für die gestapelte Fläche mit Achsengruppen (Gruppe Bestand & Fluss). | An / Aus · Standard An |
| Export: alle Ebenen aufklappen | Nur Tabelle, Matrix und GuV-Statement (Gruppe Darstellung): PDF-/PowerPoint-Export und Abo-Mails rendern alle Zeilen- und Spalten-Ebenen aufgeklappt — der Ausdruck zeigt alles, unabhängig vom Klapp-Zustand am Bildschirm. Aus = Export zeigt den aktuellen Zustand. Siehe [Export](#export). | An / Aus · Standard An |

#### KPI-Karten

![Schema: Formatbereich → Chart → KPI-Karten: Status-Basis, Highlight-Status, Sortierung, Mini-Brücke, Hintergrund-Ampel und Bullet-Optionen.](../doku-assets/pane/pane-chart-karten.png)

| Einstellung | Beschreibung | Optionen / Standard |
| --- | --- | --- |
| Status-Basis (Streifen & Hintergrund) | Wogegen Streifen und Hintergrund-Ampel bewerten: gegen die Abweichungsbasis (ΔPL bzw. ΔPY) oder gegen die gebundene Benchmark-Measure — für Monitoring gegen Zielwerte/Schwellen. | Optionen: Abweichungsbasis (ΔPL/ΔPY) \| Benchmark (BM) · Standard „Abweichungsbasis (ΔPL/ΔPY)“ |
| Highlight-Status | Welche Richtung farbig hervorgehoben wird: beide (Ampel), nur schlechte (Problem-Monitoring — Positives bleibt neutral) oder nur gute (Erfolgs-Board). Gilt für Streifen, Hintergrund, Δ-Zeilen und Bullet. | Optionen: Gut & schlecht \| Nur schlechte \| Nur gute · Standard „Gut & schlecht“ |
| Nach Abweichung sortieren | Ordnet die Karten nach der farbrelevanten Abweichung (Benchmark bzw. ΔPL/ΔPY, je nach Status-Basis): größte Abweichung oben-links — für maximalen Fokus. „Datenreihenfolge“ lässt sie wie im Modell. | Optionen: Datenreihenfolge \| Größte Abweichung zuerst \| Schlechteste zuerst (oben) \| Beste zuerst (oben) · Standard „Datenreihenfolge“ |
| Mini-Brücke zeigen (AC/PY-Balken) | Zeigt die kleine Balken-Brücke Basis → Δ → AC unten auf der Karte. Aus: reine Zahlen-Karte (großer Wert + Δ-Zeilen), ruhiger für dichte KPI-Wände. | An / Aus · Standard An |
| Karten: gleiche Skala | Seit 1.51.2 (Property `chart.cardSameScale`): Alle Mini-Brücken teilen einen Maßstab über alle Karten, gleiche Beträge ergeben gleich hohe Balken (IBCS: identische Skalen). Für Karten derselben Kennzahl je Kategorie (z. B. Umsatz je Kanal). Aus: jede Karte skaliert für sich, nötig bei Karten mit verschiedenen Einheiten. | An / Aus · Standard Aus |
| Hintergrund einfärben (Ampel) | Färbt den Karten-Hintergrund dezent: leicht grün wenn besser, leicht rot wenn schlechter als die Status-Basis — neutral (unterhalb der Wesentlichkeit) bleibt ohne Farbe. Für Monitoring-Wände; im Hochkontrast-Modus aus. | An / Aus · Standard Aus |
| Färbe-Intensität % | Deckkraft der Hintergrund-Färbung in Prozent (4–40). Standard 12 — kräftiger für Kontrollraum-Monitore, dezenter für Board-Reports. | 4–40 · Standard 12 |
| Bullet vs. Benchmark | Kleines Bullet-Chart auf der Karte: AC-Balken auf hellem Band, Benchmark als Tick — unter der Zahl (Stapel-Layout) bzw. neben den Δ-Zeilen (flaches Layout). Braucht die Benchmark-Rolle. | An / Aus · Standard Aus |
| Bullet: Zoom auf Zielbereich | Spreizt das Bullet auf den Bereich um AC und Benchmark statt bei Null zu starten — KPIs nahe am Ziel (97 vs. 99) werden unterscheidbar. Der Achsenbruch am linken Balkenende kennzeichnet die gekappte Skala. | An / Aus · Standard Aus |
| Referenzwerte anzeigen | Zeigt zusätzlich zu den Δ-Zeilen die Vergleichswerte selbst: „Basiswert“ blendet die Vergleichsbasis als eigene Zeile ein, „Alle gebundenen Szenarien“ zusätzlich VJ, Plan, Prognose und Benchmark — in Tinte über den farbigen Δ-Zeilen, die Abweichung behält das optische Gewicht. Seit 1.41. | Optionen: Nur Abweichungen \| Basiswert \| Alle gebundenen Szenarien · Standard „Nur Abweichungen“ |
| Mini-Chart (Trend) | Nur mit Zeitfeld in der Rolle „Trend (Zeit)“ (seit 1.47): Mini-Chart je Karte — Sparkline mit PY-Geisterlinie, FC gestrichelt und beschriftetem letzten Ist-Punkt, oder nullbasierte Säulen (Negative unter der Nulllinie, FC schraffiert). | Optionen: Aus \| Sparkline \| Säulen |
| Kartenwert (mit Trend) | „Letzter Wert“ zeigt den jüngsten Wert der Serie — Δ-Zeilen und Ampel beziehen sich konsistent auf dieselbe Periode. „Summe“ aggregiert die Serie. | Optionen: Letzter Wert \| Summe · Standard „Letzter Wert“ |

#### Scatter / Bubble

| Einstellung | Beschreibung | Optionen / Standard |
| --- | --- | --- |
| Quadranten-Linien | Scatter/Bubble (seit 1.47): legt Quadranten-Linien auf Mittelwert oder Median beider Achsen. Gesetzte Referenzlinien (Skala) übersteuern die Quadranten. | Optionen: Aus \| Mittelwert \| Median · Standard „Mittelwert“ |
| Punkt-Färbung | „Status“ färbt die Punkte nach der Abweichungsbasis (ΔPY/ΔPL) gut/schlecht, inklusive Wesentlichkeitsschwelle. „Nach Gruppe/Serie“ (seit 1.48) färbt je Wert des Serie-Felds — sechs gedeckte Farben ohne Rot/Grün (bleiben für gut/schlecht reserviert), Legende oben mit „+n weitere“ ab der 7. Gruppe; ohne Serie-Feld einfarbig, im Hochkontrast ohne Wirkung. | Optionen: Einfarbig (AC) \| Status (ΔBasis) \| Nach Gruppe/Serie · Standard „Einfarbig“ |
| Form je Gruppe | Nur bei Punkt-Färbung „Nach Gruppe/Serie“ (seit 1.48): jede Gruppe bekommt zusätzlich eine eigene Punktform (Kreis · Quadrat · Dreieck · Raute, flächen-angeglichen) — auch in der Legende. Lesbar im Schwarzweiß-Druck und bei Farbfehlsicht; im Hochkontrast als Umriss-Formen. | An / Aus · Standard Aus |
| Bewegungspfeile PY → AC | Nur mit Vorjahr (PY), seit 1.48: dünner Pfeil vom kleinen grauen PY-Startpunkt zur AC-Markerkante jedes Punkts. Mit der Rolle „X-Achse VJ (Scatter)“ echte 2D-Bewegung, sonst bewegt sich nur Y; der Tooltip nennt Δ je Achse, die Achsen schließen die PY-Positionen mit ein. | An / Aus · Standard Aus |
| Trendlinie | Lineare Regression über die sichtbaren Punkte (seit 1.48) als dünne gepunktete Linie über die Plotbreite, bei Small Multiples je Kachel; bei Log-Achsen im logarithmischen Raum gerechnet — die Gerade bleibt gerade. Mindestens 3 Punkte. | Optionen: Aus \| Linear · Standard „Aus“ |
| R² anzeigen | Nur bei aktiver Trendlinie: beschriftet das Linienende mit dem Bestimmtheitsmaß („R² = 0,87“). | An / Aus · Standard Aus |
| Charttyp im Paneltitel | Seit 1.58 (`chart.scatterTypeTitle`): Der graue Paneltitel von Scatter und Bubble beginnt mit „Scatter · AC × X-Name“. Die übrigen Teile (○ Blasengröße, Farbe = Δ, Punkte außerhalb der Achsen) bleiben immer. Bis 1.57 immer sichtbar. | An / Aus · Standard Aus |
| Szenario am Titel der Y-Achse | Seit 1.58 (`chart.scatterScenarioTag`): hängt das Szenario-Kürzel an den Titel der Y-Achse („Umsatz (AC)“) und an den automatischen Diagrammtitel („Umsatz · AC“). Falsch, wenn die Achse eine Abweichung zeigt (ΔPL % als Measure); ohne Measure-Namen steht das Kürzel an der Y-Achse weiterhin allein. Bis 1.57 immer sichtbar. | An / Aus · Standard Aus |
| Größen-Legende | Nur bei gebundener Blasengröße: drei genestete Referenzkreise (klein · mittel · groß, auf runde Werte gerundet) kompakt in der ersten freien Plot-Ecke; bei Small Multiples genau einmal. | An / Aus · Standard An |
| Wert der Blasengröße | Nur bei gebundener Blasengröße (seit 1.55): Wert der Blasengröße in der Blase, Schrift hell oder dunkel nach Kontrast. Passt die Zahl nicht hinein, steht sie hinter dem Namen; die Namen stehen dann bevorzugt über der Blase. | An / Aus · Standard Aus |
| Max. Blasenradius (px) | Nur bei gebundener Blasengröße (seit 1.55): Radius der größten Blase, mit dem Schrift-Preset skaliert und auf ein Fünftel der kleineren Plotkante gedeckelt (Plothöhe oder 0,8 × Breite). Große Blasen dürfen über den Achsenrand ragen, bleiben aber im Visual. | Zahl 0 bis 200 · Standard 0 = automatisch (höchstens 22 px) |
| Deckkraft der Blasen % | Nur bei gebundener Blasengröße (seit 1.55): Deckkraft von AC- und PY-Blasen; hervorgehobene Blasen mindestens 90 %. | Zahl 10 bis 100 · Standard 55 |
| Hervorhebung als Farbe | Seit 1.55: hervorgehobene Punkte (Liste „Hervorheben“ oder Token emphasize) werden mit der Hervorhebungsfarbe gefüllt statt mit einem Ring markiert. Hochkontrast bleibt beim Ring. | An / Aus · Standard Aus |
| Hervorhebungsfarbe | Nur bei „Hervorhebung als Farbe“: Füllfarbe der hervorgehobenen Punkte. | Farbe · Standard #0064FF |
| Legendentext Hervorhebung | Nur bei „Hervorhebung als Farbe“: Eintrag in der Legende, z. B. „Zukäufe 12/25“. | Freitext · leer = kein Eintrag |
| Gruppenfarbe 1 bis 6 | Nur bei Punktfarbe „Nach Gruppe/Serie“ (seit 1.55): Farbe je Gruppe in der Reihenfolge des ersten Auftretens. Ein geänderter Wert gilt auch im dunklen Modus. | Farbe · Standard gedeckte Palette |
| Quadranten-Text oben rechts | Nur bei aktiven Quadranten-Linien (seit 1.48): dezente Ecklabel-Beschriftung (z. B. „Stars“ oben rechts), weicht Punkten nach Möglichkeit aus. Leer = aus. | Freitext · leer = aus |
| Quadranten-Text oben links | — | Freitext · leer = aus |
| Quadranten-Text unten links | — | Freitext · leer = aus |
| Quadranten-Text unten rechts | — | Freitext · leer = aus |
| Play-Button (Animation) | Nur Scatter ohne Small Multiples (seit 1.48): blendet einen ▶-Button ein (Rosling-Modus) — die Kategorie wird zur Zeitachse, je Frame ein Punkt pro Serie, die Periode steht als großes Wasserzeichen im Hintergrund (Klick = zurück zum Anfang). Achsen, Quadranten und Blasenskala bleiben über alle Frames fix; ohne Abspielen zeigt der Chart die letzte Periode, Exporte rendern die volle Punktwolke. Der Laufzustand wird nicht gespeichert. | An / Aus · Standard Aus |
| Zeitpfad | Seit 1.57 (`chart.scatterPath`), nur Scatter: verbindet je Einheit (Feld „Stack-Serie“) die Punkte in der Reihenfolge der Kategorie (Periode) mit einer dünnen Linie, Name am Endpunkt, Legende entfällt (IBCS-Blätter 07D, 07E). Fehlendes X oder Y bricht den Pfad, Prognose gestrichelt und hohl. Schaltet Bewegungspfeile und Vorjahres-Blasen ab; mit Play-Button wächst der Pfad mit. | Aus \| Linie durch die Perioden · Standard Aus |
| Periodenlabels | `chart.scatterPathLabels`, nur mit Zeitpfad: Start und Ende jeder Einheit immer, die übrigen nach Platz (Auto) oder alle; Jahre als „'17“. | Auto (wo Platz ist) \| Start und Ende \| Alle Perioden \| Aus · Standard Auto |
| Pfeil am Pfadende | `chart.scatterPathArrow`, nur mit Zeitpfad: Pfeilspitze am letzten Segment jeder Einheit. | An / Aus · Standard Aus |
| Start-Ende-Abweichungen | `chart.scatterPathDelta`, nur mit Zeitpfad: für hervorgehobene Einheiten Hilfslinien zu den Achsen, Δ X unter der X-Achse, Δ Y rechts neben dem Plot in Gut- bzw. Schlecht-Farbe. | An / Aus · Standard Aus |
| Farbe von Δ X | Seit 1.60 (`chart.scatterPathDeltaXColor`), mit Zeitpfad und Start-Ende-Abweichungen: Pfeil, Spitze und Zahl Δ X neutral oder in der Hervorhebungsfarbe (Blatt 07D). Vorlage C23: Hervorhebungsfarbe. | Optionen: Neutral (Tinte) \| Hervorhebungsfarbe · Standard „Neutral (Tinte)“ |
| Blasenanteil als | `chart.scatterShareAs`, nur mit Feld „Blasenanteil“: Wert = Teil in der Einheit der Blasengröße (Anteil = Teil ÷ Größe), Quote = Anteil 0 bis 1; gezeichnet als Kreissegment ab 12 Uhr. | Wert (Teil der Blasengröße) \| Quote (0 bis 1) · Standard Wert |
| Gesamtblase | `chart.scatterTotalBubble`, nur mit Blasengröße: je Kachel ab zwei Blasen eine Blase mit Fläche = Summe, Lage = größengewichtetes Mittel, Segment = Summe der Teile; hinter allen Blasen, Summe und Teil darüber, wächst über den Radius der größten Einzelblase hinaus, nicht auswählbar; nicht im Play-Modus und nicht auf dem Zeitpfad. Seit 1.60 wahlweise vor den Blasen (Ebene der Gesamtblase). | An / Aus · Standard Aus |
| Ebene der Gesamtblase | Seit 1.60 (`chart.scatterTotalLayer`), mit Gesamtblase: hinter den Blasen oder davor, halbtransparent; davor nimmt nur der Umriss Klick und Tooltip an (Blatt 10E). Vorlage C24: davor. | Optionen: Hinter den Blasen \| Davor, halbtransparent · Standard „Hinter den Blasen“ |
| Farbe der Gesamtblase | `chart.scatterTotalColor`, nur mit Gesamtblase: Umriss, Segment und Schrift (Blatt: Rot). | Farbe · Standard #404040 (dunkel #D9D9D9) |

### ChartKitchen-Titel

![Schema: Formatbereich → ChartKitchen-Titel: Titel-Anzeige, KPI-Name, Zeitraum, Botschafts-Zeile, automatische Botschaft, Fußzeile und Filter-Fußzeile. Skizze mit den Namen bis 1.59; die seit 1.60 neue Berichtseinheit fehlt im Bild, die Tabelle nennt sie.](../doku-assets/pane/pane-ibcs-titel.png)

| Einstellung | Beschreibung | Optionen / Standard |
| --- | --- | --- |
| Titel anzeigen | — | An / Aus · Standard An |
| Berichtseinheit (Zeile darüber) | Seit 1.60 (`ibcsTitle.unitLine`): Zeile über dem KPI-Namen, wer berichtet, z. B. Unternehmen, Segment oder Konsolidierungskreis. Leer = keine Zeile. | Freitext · Standard leer |
| KPI-Name (leer = automatisch) | — | Freitext · z. B. Umsatz |
| Zeitraum (leer = automatisch) | — | Freitext · z. B. 2026 |
| Botschafts-Zeile | — | Freitext · Kernbotschaft der Grafik (IBCS: SAY) |
| Automatische Botschaft | Erzeugt die Botschafts-Zeile (Treiber-Text) automatisch aus Gesamtabweichung und größten Treibern, wenn keine eigene Botschaft eingegeben ist. Standard aus. | An / Aus · Standard Aus |
| Position der Botschaft | Seit 1.61 (`ibcsTitle.messagePosition`): Botschaft unter oder über dem Titel. | Unter dem Titel \| Über dem Titel · Standard „Unter dem Titel“ |
| Stil der Auto-Botschaft | Seit 1.61 (`ibcsTitle.autoMessageStyle`): Datenauszug wie bisher oder ganzer Satz in der Berichtssprache (vier Sprachen). | Datenauszug \| Ganzer Satz · Standard „Datenauszug“ |
| Sortierung im Titel | Seit 1.61 (`ibcsTitle.sortInTitle`): „sortiert (↓)“ bei absteigender Sortierung. | An / Aus · Standard Aus |
| Benchmark im Titel | Seit 1.61 (`ibcsTitle.benchmarkInTitle`): „BM“ mit dem Namen der Benchmark-Measure im Titel. | An / Aus · Standard Aus |
| Automatischer Zeitraum | Seit 1.61 (`ibcsTitle.periodAuto`): „erste bis letzte Kategorie“ bei allen Säulen oder nur auf Zeitachsen. | Bei allen Säulen \| Nur Zeitachsen · Standard „Bei allen Säulen“ |
| Fußzeile (Datenstand · Quelle) | Fußzeile unten links — z. B. Datenstand und Quelle: „Ist per Jun 2026 · Stand 05.07. · Quelle: SAP FI". | Freitext · z. B. Ist per Jun 2026 · Stand 05.07. |
| Quelle | Seit 1.61 (`ibcsTitle.source`): „Quelle: …“ in der Fußzeile. | Text · Standard leer |
| Datenstand | Seit 1.61 (`ibcsTitle.asOf`): „Stand: …“ in der Fußzeile. | Text · Standard leer |
| Bereinigungshinweis | Seit 1.61 (`ibcsTitle.adjustedNote`): „*“ hinter dem KPI-Namen und „* Text“ in der Fußzeile. | Text · Standard leer |
| Filter-Fußzeile anzeigen | Zweite Fußzeile mit dem Filterkontext: zeigt die gebundene „Filter-Info“-Text-Measure (Report-Filter sind für Custom Visuals nicht per API sichtbar) plus den Anzeige-Zustand des Visuals selbst — YTD, Top-N, In-Chart-Sortierung, Σ-Ausschlüsse, Vergleich. | An / Aus · Standard Aus |

### Datenbeschriftungen

![Schema: Formatbereich → Datenbeschriftungen: Anzeige, Dichte, Größen-Preset, Skalierung, Textgröße, Dezimalstellen, Einheiten, Finance-Format und Σ-treue Rundung. Stand vor 1.58: Die seit 1.58 neuen Einstellungen fehlen im Bild, die Tabelle nennt sie.](../doku-assets/pane/pane-beschriftungen.png)

| Einstellung | Beschreibung | Optionen / Standard |
| --- | --- | --- |
| Beschriftungen anzeigen | — | An / Aus · Standard An |
| Beschriftungs-Dichte | Steuert die Ausdünnung der Wertbeschriftungen: „Automatisch" blendet bei Platzmangel aus (bisheriges Verhalten), „Alle" beschriftet jeden Punkt (kann überlappen), „Anfang · Ende · Extrema" zeigt nur ersten/letzten Wert sowie Minimum und Maximum. | Optionen: Automatisch (ausdünnen) \| Alle \| Anfang · Ende · Extrema · Standard „Automatisch (ausdünnen)“ |
| Größen-Preset | Skaliert alle Schriften im Visual auf einmal: HD ×1 (Standard) · Full HD ×1,5 (empfohlen für 1080p-Berichte) · UHD ×2. Im Start-Hub steht dieselbe Einstellung als Leiste HD · Full HD · UHD. | Optionen: HD (Dashboard-Kachel) \| Full HD (1080p) \| UHD (4K / Beamer) · Standard „HD (Dashboard-Kachel)“ |
| Alle Beschriftungen skalieren % | Vergrößert bzw. verkleinert ALLE Beschriftungen zusätzlich zum Preset um einen freien Faktor (50–300 %). 100 = neutral. Preset × Faktor ergibt die effektive Schriftgröße. | 50–300 · Standard 100 |
| Textgröße | — | 6–24 · Standard 10 |
| Dezimalstellen wie Format | Seit 1.60 (`labels.decimalsFromFormat`): Die Beschriftungen zeigen die Nachkommastellen aus dem Formatstring des Measures, wie Tooltips und die Standard-Visuals, ohne die Regel „höchstens drei Ziffern“; Abweichungen mit denselben Stellen. Gilt nur, solange das Visual nicht selbst in Tsd. oder Mio. skaliert; Prozent- und Promilleformate behalten die Regel des Visuals; `#` ist eine wahlweise Stelle. „Dezimalstellen“ wird ausgeblendet, wenn die Option an ist, die Anzeigeeinheit „Keine“ ist und das Format Stellen nennt. Formate mit skalierenden Kommas (`#,##0.0,`) nehmen ihre Stellen immer aus dem Format, siehe [Formatstring](#formatcommas). | An / Aus · Standard Aus |
| Dezimalstellen | Gilt unverändert für Tabelle und GuV-Statement. In Grafiken hat jede Zahl seit 1.52.1 höchstens drei Ziffern: ab 10 der Anzeige-Einheit höchstens eine Nachkommastelle, ab 100 keine. Seit 1.60 ausgeblendet, wenn „Dezimalstellen wie Format“ an ist, die Anzeigeeinheit „Keine“ ist und das Format Stellen nennt. | 0–3 · Standard 1 |
| Einheiten | — | Optionen: Auto \| Keine \| Tausend (k) \| Millionen (M) \| Milliarden (B) · Standard „Auto“ |
| Finance-Format (Klammern) | Finanzkonvention für Zahlen: negative Werte in Klammern statt Minuszeichen — (1.234) — und Null als „–". Gilt für Wert- und Δ-Beschriftungen inkl. Δ %. | An / Aus · Standard Aus |
| Gerundete Null | Seit 1.58 (`labels.roundedZero`): Eine Abweichung, die nicht null ist, aber auf null rundet, behält ihr Vorzeichen („+0,0“, die Richtung bleibt neben Pin oder Balken lesbar) oder steht ohne Vorzeichen wie in den Referenzblättern („0,0“). Gilt für Δ, Δ % und Pp. Exakte Nullen tragen nie ein Vorzeichen. Alle Vorlagen setzen „Ohne Vorzeichen“; KPI-Karten drucken eine gerundete Null immer ohne Vorzeichen. | Optionen: Vorzeichen behalten (+0,0) \| Ohne Vorzeichen (0,0) · Standard „Vorzeichen behalten (+0,0)“ |
| Zahlenstil | Seit 1.61 (`labels.numberStyle`): Notation schreibt Tausender mit schmalem Leerzeichen (U+202F) und negative Zahlen mit echtem Minus. | Wie Gebietsschema \| Schmales Leerzeichen, echtes Minus · Standard „Wie Gebietsschema“ |
| Einheitenstil | Seit 1.61 (`labels.unitStyle`): Immer kurz schreibt kEUR, mEUR, bnEUR auch auf Deutsch (Titel, Achsentitel, Legenden). | Nach Sprache \| Immer kurz · Standard „Nach Sprache“ |
| Zeitstil | Seit 1.61 (`labels.timeStyle`): Notation schreibt Datumskategorien als ISO-Datum, kumuliert „_Dez“, gleitend „~Dez“ und Zeiträume „Jan..Mär“. | Klassisch \| Notation · Standard „Klassisch“ |
| Rest-Zeilen kursiv | Seit 1.60 (`labels.restItalic`), gestapelte Säulen und Balken: Rest-Zeilen („Sonstige“, Top-N-Rest) kursiv. „Name und Zahlen“: Name, Segmentwerte, Summe, Anteil und Zahl im Summen-Panel; „Nur Name“: wie bis 1.59. Die Vorlagen C02 und C25 setzen „Name und Zahlen“. | Optionen: Name und Zahlen \| Nur Name · Standard „Name und Zahlen“ |
| Σ-treue Rundung der Beschriftungen | Rundet die Wertbeschriftungen nach dem Restwertverfahren so, dass sie exakt auf die Σ-Kopfzeile aufaddieren — keine Rundungsdifferenz-Nachfragen mehr. Aus = mathematisch exakte Einzelrundung, dafür erscheint bei Abweichung ein Rundungshinweis unter der Σ-Zeile. Seit 1.52.1 gilt mit der Option eine Präzision für Beschriftungen und Σ, gesetzt von der größten Zahl; ohne die Option vergleicht der Rundungshinweis die gedruckten Zahlen. | An / Aus · Standard Aus |
| Einheit an jeder Beschriftung | Seit 1.52.1 (Property `labels.unitSuffix`): An = jede Beschriftung trägt Größenordnung und Einheit („18,5M“). Aus = nur die Zahl („18,5“), die Einheit steht einmal im Titel („Nettoumsatz in Mio. EUR“), wie es IBCS empfiehlt; KPI-Karten nehmen dann eine gemeinsame Einheit. Die Abkürzung bleibt „K“ wie in Power BI. | An / Aus · Standard An |

### Kategorienachse

![Schema: Formatbereich → Kategorienachse: Textgröße der Achsenbeschriftung.](../doku-assets/pane/pane-kategorienachse.png)

| Einstellung | Beschreibung | Optionen / Standard |
| --- | --- | --- |
| Textgröße | — | 6–24 · Standard 10 |

### Farben

![Schema: Formatbereich → Farben (Skizze mit dem Namen bis 1.59): Theme-Übernahme sowie die Szenario-Farben – Ist (AC) dunkelgrau, Vorjahr (PY) hellgrau, Plan (PL) als Umriss, gute Abweichung Teal, schlechte Abweichung Rot.](../doku-assets/pane/pane-ibcs-farben.png)

| Einstellung | Beschreibung | Optionen / Standard |
| --- | --- | --- |
| Theme-Farben des Berichts verwenden | Übernimmt Good/Bad und Neutralfarben aus dem Berichtsdesign (Theme) statt der Farbwähler unten. | An / Aus · Standard Aus |
| Erscheinungsbild | Seit 1.43: „Auto“ erkennt dunkle Berichts-Themes an der Luminanz der Theme-Hintergrundfarbe und stellt Tinte, Achsen und Flächen auf helle Töne um; „Dunkel“ erzwingt das für manuell dunkel eingefärbte Seiten. Farbwähler auf hellem Standard werden automatisch durch die helle Entsprechung ersetzt, eigene Farben bleiben. Im Dark Mode zeichnet das Visual auch den Hover-Tooltip selbst (seit 1.44). | Optionen: Auto \| Hell \| Dunkel · Standard „Auto“ |
| Farbpreset | „Blau/Orange“ (ColorBrewer #2C7BB6/#E66101) übersteuert die Good/Bad-Farbwähler — auch bei Achromatopsie und im S/W-Druck über die Helligkeit unterscheidbar; im Dark Mode automatisch aufgehellt. | Optionen: Eigene Farben \| Blau/Orange \| Grün/Rot (klassisch) \| S/W-Druck · Standard „Eigene Farben“ |
| Ist (AC) | — | Standard #404040 |
| Vorjahr (PY) | — | Standard #B3B3B3 |
| Plan-Umriss (PL) | — | Standard #404040 |
| Gute Abweichung | Standard ist das DatenWG-Teal (#1E8F9E) statt klassischem Grün — durch den Blauanteil bleibt „gut“ auch bei Rot-Grün-Schwäche klar vom Rot unterscheidbar. Hier übersteuerbar. | Standard #1E8F9E |
| Schlechte Abweichung | — | Standard #D64541 |
| Neutrale Abweichung | Seit 1.61 (`colors.neutralColor`): Farbe der Abweichungen ohne Wertung. Blau/Orange nimmt Violett, S/W-Druck Hellgrau. | Standard #2F75B5 |
| Streifen für schlechte Abweichung | Seit 1.61 (`colors.badHatch`): waagrechte Streifen über schlechten Flächen als zweiter Kanal ohne Farbe; die diagonale Schraffur bleibt FC. Im Preset S/W-Druck immer an, im Hochkontrast aus. | An / Aus · Standard Aus |

### Skala & Referenzlinie

#### Skalen-Sync

![Schema: Formatbereich → Skala & Referenzlinie: Untergruppe Skalen-Sync (Mindest-Maxima, Ausreißer kappen; das Höchst-Minimum seit 1.60 fehlt im Bild) und Untergruppe Referenzlinie (Wert & Beschriftung).](../doku-assets/pane/pane-skala.png)

| Einstellung | Beschreibung | Optionen / Standard |
| --- | --- | --- |
| Skalen-Mindest-Maximum | Skaliert das Basis-Chart mindestens bis zu diesem Wert — für identische Skalen über mehrere Visuals (IBCS). 0 = automatisch. Größere Datenwerte erweitern die Skala weiterhin. Wirkt seit 1.45 auch im Wasserfall. Seit 1.60 hat ein Measure in der Rolle „Skalen-Maximum (Measure)“ Vorrang vor dieser Zahl ([Gemeinsamer Maßstab](#scalesync)). | ab 0 · Standard 0 |
| Skalen-Höchst-Minimum | Seit 1.60 (`scale.fixedMin`): Skaliert das Basis-Chart nach unten mindestens bis zu diesem negativen Wert, als Gegenstück zum Mindest-Maximum für gleiche Skalen mit negativen Werten. 0 = automatisch, kleinere Datenwerte erweitern die Skala weiterhin. Ohne Wirkung im Wasserfall mit Achsenschnitt, in integrierter Brücke, Kategorie-Brücke, GuV-Statement und Pareto. Siehe [Gemeinsamer Maßstab](#scalesync). | bis 0 · Standard 0 |
| Abweichungs-Mindest-Maximum | Wie oben, für die Abweichungs-Panels (symmetrisch ±). 0 = automatisch. Seit 1.45 teilen ΔPY- und ΔPL-Panel EINE Skala — der Wert wirkt auf beide. Seit 1.52 laufen die Δ-Panels im Maßstab der Basis; der Wert wirkt als Untergrenze der Δ-Spanne. Seit 1.60 hat ein Measure in der Rolle „Abweichungs-Skalen-Maximum (Measure)“ Vorrang vor dieser Zahl. | ab 0 · Standard 0 |
| Ausreißer am Maximum kappen | Macht das Skalen-Maximum hart: größere Werte werden gekappt und mit ⫽-Doppelstrich markiert (Label zeigt den echten Wert). Seit 1.45 trägt jedes gekappte Element den Marker (auch PY, PL, BM und Linien); eine Ziellinie über dem Cap dehnt die Achse nicht mehr. | An / Aus · Standard Aus |
| Ausreißer kappen (Abweichungen) | Seit 1.61 (`scale.capOutliers`), Säulen, Balken, Linie: Tukey-Kappung der Δ-%-Pins bzw. auch der Δ-Balken an der größten regulären Abweichung, mit Doppelstrich und Dreieck; die Beschriftung zeigt den echten Wert. Vorlagen C03 und C04 setzen „Δ-%-Pins“. | Aus \| Δ-%-Pins \| Pins und Δ-Balken · Standard Aus |
| Ausreißer-Schwelle (× IQR) | Seit 1.61 (`scale.capFactor`): Ausreißer ab Q3 + Faktor × Interquartilsabstand, ab 8 Werten. Kleiner = mehr Kappungen. | 1–20 · Standard 4 |

#### Scatter-Achsen

| Einstellung | Beschreibung | Optionen / Standard |
| --- | --- | --- |
| X-Achse Minimum | Nur Scatter-Modus (seit 1.48): fixiert die Achsengrenze — für identische Achsen über mehrere Scatter-Visuals einer Seite. Leer = automatisch, 0 ist ein gültiger Wert, k/M/B-Suffixe wie bei der Referenzlinie (z. B. „50k“). Punkte außerhalb der fixierten Grenzen werden nicht gezeichnet, sondern gezählt („n außerhalb der Achsen“). | Freitext · leer = automatisch |
| X-Achse Maximum | Wie oben — fixiert die obere X-Grenze. | Freitext · leer = automatisch |
| Y-Achse Minimum | Wie oben, für die Y-Achse (AC). | Freitext · leer = automatisch |
| Y-Achse Maximum | Wie oben, für die Y-Achse (AC). | Freitext · leer = automatisch |
| X-Achse logarithmisch | Nur Scatter-Modus (seit 1.48): logarithmische X-Achse mit Dekaden-Ticks (1-2-5-Schritte bei enger Spanne). Greift nur, wenn alle X-Werte inklusive Referenzlinie und fixierter Grenzen größer 0 sind — sonst bleibt die Achse linear, mit Hinweis im Bearbeitungsmodus. Bei Small Multiples eine deckweite Entscheidung; die Trendlinie regressiert im Log-Raum. | An / Aus · Standard Aus |
| Y-Achse logarithmisch | Wie oben, für die Y-Achse (AC): nur wenn alle Y-Werte größer 0 sind, sonst linear mit Hinweis. | An / Aus · Standard Aus |
| Quotenstrahlen (Scatter) | Seit 1.57 (`scale.ratioRays`): Strahlen Y = k · X durch den Ursprung, Liste mit Semikolon („1; 0,7; 0,35“), hohler Kreis und Quote am Austritt. Zieht die 0 in beide Achsen, Quoten ≤ 0 werden ignoriert; der Tooltip nennt die Quote jedes Punkts. | Freitext · leer = aus |
| Einheit der Quotenstrahlen | `scale.ratioRayUnit`: Zusatz hinter der Quote (z. B. „mEUR/Rep“), nur mit Strahlen sichtbar. | Freitext · leer = nur die Zahl |

#### Referenzlinie

| Einstellung | Beschreibung | Optionen / Standard |
| --- | --- | --- |
| Referenzlinie (Wert) | Zeichnet eine Ziel-/Schwellenlinie bei diesem Wert quer durch das Basis-Chart. Leer = aus. | Freitext · z. B. 1200000 |
| Referenzlinie (Beschriftung) | — | Freitext · z. B. Ziel |
| X-Referenzlinie (Scatter) | Vertikale Referenzlinie auf der X-Achse im Scatter/Bubble-Modus (seit 1.47); übersteuert zusammen mit der Referenzlinie die Quadranten-Linien. | Freitext · leer = aus |

#### Wasserfall-Achse

| Einstellung | Beschreibung | Optionen / Standard |
| --- | --- | --- |
| Achsenschnitt | IBCS-Achsenschnitt im Wasserfall (seit 1.45): Anker werden zu Stummeln mit ⫽ über die volle Balkenbreite. Geschnitten wird nur, wenn alle Anker und Deltas vollständig über dem Schnitt liegen; Titel-Suffix und Export-Fußzeile weisen den Schnitt aus, Small Multiples teilen EINEN Schnitt. „Auto“ hebt den In-Chart-Chip „⫽ Achse“ hervor — geschnitten wird erst per Klick. „Anker kürzen (Achsenbruch)“ unter Chart → Brücke schaltet den Schnitt ein, solange er auf „Aus“ steht. | Optionen: Aus \| Auto \| An · Standard „Aus“ |
| Schnitt bei Wert | Manueller Schnittwert; 0 = automatisch (runder Wert unter dem tiefsten Kaskaden-Stand). | ab 0 · Standard 0 |

### Kommentare

![Schema: Formatbereich → Kommentare: Kommentarliste anzeigen, Kommentar-Schriftgröße und Kommentar-Erfassung im Chart.](../doku-assets/pane/pane-kommentare.png)

| Einstellung | Beschreibung | Optionen / Standard |
| --- | --- | --- |
| Kommentarliste anzeigen | Zeigt die Kommentare als nummerierte Liste rechts neben dem Chart — bleibt auch im PDF/PowerPoint-Export sichtbar. | An / Aus · Standard An |
| Kommentar-Schriftgröße | Schriftgröße der Kommentar-Liste in pt (8–24). Wird zusätzlich mit dem Schrift-Preset und dem Skalierungs-Faktor multipliziert, skaliert also mit dem Rest des Visuals mit. | 8–24 · Standard 10 |
| Kommentare im Chart erfassen | Kommentar-Modus: Klick auf eine Kategorie öffnet ein Eingabefeld — der Kommentar wird im Bericht gespeichert (bookmark-fähig, wandert mit der PBIX). Solange der Modus an ist, filtern Klicks nicht quer. Standard aus. | An / Aus · Standard Aus |

### Leer-Zustand

| Einstellung | Beschreibung | Optionen / Standard |
| --- | --- | --- |
| Leer-Zustand im Bearbeitungsmodus | Was der Bericht-Autor sieht, solange keine Daten dargestellt werden: der Start-Hub (Checkliste „Loslegen“, Feature-Tour, Chart-Vorlagen nach Zweck, Demo-Galerie, Feld-Intro mit allen Rollen; unten HD · Full HD · UHD und die Doku), nur die Demo-Galerie zur Chart-Typ-Wahl (Verhalten bis 1.49), das Feld-Intro oder die eigene Nachricht aus Titel/Text darunter. Seit 1.49, Start-Hub seit 1.50. Leser und Exporte sehen unabhängig davon die ruhige Landing-Karte. | Optionen: Start-Hub (Loslegen, Tour, Vorlagen, Demo, Felder) \| Demo-Galerie (Chart-Typ wählen) \| Feld-Intro (welches Feld wohin) \| Eigene Nachricht (Titel / Text unten) · Standard „Start-Hub (Loslegen, Tour, Vorlagen, Demo, Felder)“ |
| Doku-Knopf im Start-Hub | Seit 1.60 (`emptyState.showDocsButton`): Zeigt in der Leiste des Start-Hubs (auch über „☰ Start“) den Knopf „📖 Doku öffnen“, der diese Dokumentation im Browser öffnet. Aus = kein Knopf, das Visual öffnet keine Webseite. Leser sehen den Hub ohnehin nicht. | An / Aus · Standard An |
| Eigener Titel | Ersetzt im Leer-Zustand (keine Felder gebunden oder Auswahl ohne Zeilen) die Überschrift „ChartKitchen byDatenWG“ — für Leser und Exporte auf der ruhigen Landing-Karte (seit 1.51.1), beim Bearbeiten im Modus „Eigene Nachricht“. Seit 1.44. | Freitext · leer = Standard |
| Eigener Text | Eigener Text unter dem Titel — z. B. ein Hinweis, welche Felder zu binden sind oder warum die Auswahl leer ist. | Freitext · leer = Standard |

## 09 · FAQ & Troubleshooting

### Das Visual zeigt nur einen Hinweis wie „benötigt PY oder PL“.

Die Modi Integrierte Brücke, Kategorie-Brücke, GuV-Statement, Dumbbell und Slope brauchen eine Vergleichsbasis. Binde eine Kennzahl in die Rolle Vorjahr (PY) oder Plan (PL).

### Warum gibt es keine Laufsumme (YTD) in der Matrix?

Die Kumulierung ist in der Matrix bewusst deaktiviert: sie würde über die flache Zeilenliste kumulieren und die Spaltengruppen (z. B. Quartale) doppelt zählen. Nutze YTD im Columns- oder Line-Modus, oder rechne die Laufsumme als Measure im Datenmodell.

### Wie sieht die Brücke bei negativen Werten oder Verlusten aus?

Seit 1.53 zeichnen Integrierte und Kategorie-Brücke negative Werte, statt auf einen Hinweis auszuweichen (bis 1.52.4 stand dort „unterstützt keine rein negativen Summen“). Verlustmonate hängen unter einer Nulllinie, Anker unter null werden zu Balken nach unten, und rein negative Kategorie-Brücken liegen gespiegelt (Nulllinie rechts bzw. oben). Details und Sonderfälle stehen bei den Modi „Integrierte Brücke“ und „Kategorie-Brücke“ in Kapitel 05. Zeigt die Brücke weiterhin nur einen Hinweis, fehlt die Vergleichsbasis PY/PL oder in der Integrierten Brücke der Platz.

### Die Zahlen erscheinen in K€ statt T€.

Die Anzeigeeinheiten stehen auf Auto oder Tausend (k). Stelle Datenbeschriftungen → Einheiten auf die gewünschte Stufe; die Einheit erscheint im Titel. Für gemischte €-/%-/Stück-Zeilen nutzt du „Zahlenformat pro Zeile“ in der Tabelle.

### Beim PDF-/PowerPoint-Export fehlt das horizontale Scrollen der Matrix.

Ein Standbild ist nicht scrollbar, daher greift im Export der „… +n“-Hinweis (seit 1.53 im Kopf der Namensspalte). Passen die aufgeklappten Monate nicht in die Kachel, fällt der Export erst auf den Aufklappzustand des Berichts und dann auf zugeklappte Quartalsblöcke zurück, statt Quartale abzuschneiden. Verschmälere die Matrix vorher: Zwei-Zeilen-Kompaktmodus, Werte-Spalten reduzieren, Spaltenbreiten anpassen oder Spaltengruppen zuklappen.

### Im Power-BI-Service ist „Als PDF/PowerPoint exportieren“ ausgegraut oder das Visual fehlt in der Abo-Mail.

Das ist keine Einstellung im Visual: PDF-/PowerPoint-Export und Abo-Mails im Service rendern nur **zertifizierte** Visuals, und ChartKitchen ist bis zur AppSource-Zertifizierung nicht zertifiziert. Bis dahin exportierst du über Power BI Desktop (Datei → Exportieren → PDF) oder per Browser-Druck — Einzelheiten und Link zur Sicherheitsseite im Abschnitt [„Export“](#export) in Kapitel 07.

### PY erscheint als Dreieck statt als Säule.

Bei drei gebundenen Szenarien (AC + PY + PL) zeigt das Visual PY nach IBCS als graues Dreieck, um die Säule nicht zu überladen. Abschalten über Chart → „PY als Dreieck“.

### Die Farben „gut/schlecht“ passen nicht zu meiner KPI (z. B. Kosten).

Für Kosten ist ein höherer Wert schlecht. Aktiviere Chart → „Invertieren“ global oder „Invertieren je Kategorie“ für einzelne Zeilen (z. B. Aufwandspositionen neben Umsatz).

### Der Filterkontext steht nicht in der Fußzeile.

Report-Filter sind für Custom Visuals nicht per API sichtbar. Binde eine Text-Measure (z. B. via SELECTEDVALUE/CONCATENATEX) in die Rolle „Filter-Info“ und aktiviere die Filter-Fußzeile in der Karte „ChartKitchen-Titel“.

### Unter der Σ-Zeile erscheint ein Rundungshinweis.

Aktiviere Datenbeschriftungen → „Σ-treue Rundung der Beschriftungen“. Dann werden die Einzelbeschriftungen nach dem Restwertverfahren so gerundet, dass sie exakt auf die Σ-Kopfzeile aufaddieren.

### Δ% zeigt „n.a.“ — warum?

Seit 1.45 bewusst so: Bei Basis 0 oder einem Vorzeichenwechsel zwischen Basis und Ist wäre jede Prozentzahl irreführend (z. B. „−250 %“ bei einer Verbesserung). Das Visual zeigt dann „n.a.“ — überall: Labels, Pins, Tooltips, Tabelle, Karten, Σ-Kopf und GuV-Statement. GuV-Kostenzeilen mit durchgängig negativer Basis behalten ihre Prozente.

### Seit dem Update sind die Köpfe der Δ%-Pins dunkel statt grün oder rot.

Seit 1.58 zeigt der Kopf das verglichene Szenario (AC dunkel, FC fein schraffiert, PL hohl), die Bewertung trägt der Stiel; bei sehr kurzen Pins färbt sich die Beschriftung. Die Anzeige bis 1.57 bekommst du mit Chart → Darstellung → „Kopf der Δ%-Pins“ = „Abweichungsfarbe“ zurück (siehe [Pinköpfe in Szenario-Notation](#pinheads)).

### Über dem Scatter fehlt „Scatter · AC × …“, an der Y-Achse das „(AC)“.

Seit 1.58 standardmäßig aus, weil das Kürzel bei einer Abweichungsachse falsch wäre. Unter Chart → Scatter / Bubble holen „Charttyp im Paneltitel“ und „Szenario am Titel der Y-Achse“ beides zurück; „Charttyp in Paneltiteln“ unter Chart → Darstellung gilt für gestapelte Charts, Marimekko und Integrierte Brücke (siehe [Schlankere Titel](#paneltitles)).

### Ein Klick in einem anderen Visual filtert ChartKitchen, statt hervorzuheben.

Gewollt (seit 1.46): Die Visual-Wechselwirkung steht für ChartKitchen immer auf „Filtern“ — Power BI bietet „Hervorheben“ für dieses Visual gar nicht mehr an. So arbeiten Σ-Kopf, Skalen und alle Modi bei Cross-Interaktion konsistent auf dem gefilterten Datenbestand. Die eigene Selektion im Visual (Klick auf Balken/Zeile/Karte, Strg = Mehrfachauswahl) dimmt weiterhin lokal.

### Auf dunklen Berichtsseiten ist die Schrift kaum lesbar.

Stelle Farben → „Erscheinungsbild“ auf „Auto“ (erkennt dunkle Themes an der Hintergrund-Luminanz) oder explizit auf „Dunkel“ — Tinte, Achsen, Flächen und seit 1.44 auch der Hover-Tooltip wechseln dann auf dunkle Darstellung mit heller Schrift.

### Statt der Modus-Galerie erscheint ein Start-Hub mit großen Knöpfen.

Seit 1.50 der Standard für Autoren (Kapitel 03). Die bisherige Galerie steckt hinter „Demo ansehen“; wer sie direkt sehen will, stellt Leer-Zustand → „Leer-Zustand im Bearbeitungsmodus“ auf „Demo-Galerie“. Leser sehen den Hub nie.

### Unten rechts steht „⏳ n Zeilen geladen …“ oder ein Hinweis auf unvollständige Daten.

Das Visual lädt seit 1.49 mehr als 1.000 Kategoriezeilen nach. Der Hinweis auf unvollständige Daten erscheint, wenn Power BI keine weiteren Segmente liefert oder die Grenze von 30.000 Zeilen greift — dann die Kategorie verdichten oder die Seite filtern.

### Unter dem Diagramm steht „5.000 von N Kategorien gezeichnet“ oder „Letzte 5.000 von N Perioden gezeichnet“.

Seit 1.60 zeichnen Säulen, Balken, Linie, Stapel, KPI-Karten und die anderen zeichnenden Modi höchstens 5.000 Kategorien ([Kapitel 07](#drawcap)). Sollen alle sichtbar sein, die Kategorie verdichten (Woche statt Tag), die Seite filtern oder die Tabelle nutzen, die bis 30.000 Zeilen zeigt.

### Seit dem Update zeigt ein Measure „81,5“ statt „82“.

Das Format des Measures enthält skalierende Kommas, etwa `#,##0.0,`. Seit 1.60 liest ChartKitchen sie wie Power BI: Teiler 1.000 je Komma, Nachkommastellen aus dem Format ([Kapitel 07](#formatcommas)). Bis 1.59 rundete das Visual in diesem Fall falsch.

### Ein Knopf im Chart ist grau und reagiert nicht.

Er ist gesperrt, weil er im aktuellen Zustand nichts bewirken würde; der Tooltip nennt den Grund (Kapitel 07, „Gesperrte statt stummer Chips“).

### Unten links steht „↺ Zum Template zurück“.

Eine Chart-Vorlage ist gesetzt, und mindestens eine ihrer Einstellungen wurde geändert. Ein Klick stellt den Vorlagen-Stand wieder her; wer die Änderungen behalten will, stellt Chart → Chart-Vorlage auf „Aus“. Leser und Exporte sehen den Chip nie.

**ChartKitchen byDatenWG** · Version 1.63.0.0

Download: [chartkitchen-byDatenWG-latest.pbiviz](../downloads/chartkitchen-byDatenWG-latest.pbiviz) (immer die aktuelle Version) · Schwester-Visual: [P&L Statement byDatenWG – Dokumentation](../pnl-doku.html) · Für IT & Admins: [Sicherheit & Betrieb](../visuals-sicherheit.html)

Kontakt: Michael Tenner · [michael.tenner84@gmail.com](mailto:michael.tenner84@gmail.com)

Ein Änderungsprotokoll (Changelog) liegt der Visual-Auslieferung bei.

> IBCS® ist eine eingetragene Marke der IBCS Association. Dieses Visual ist von den IBCS-Prinzipien inspiriert und steht in keiner Verbindung zur IBCS Association.

---

## Weitere Fassungen dieser Seite

- HTML (maßgeblich): https://datenwgknowledgekitchen.com/chartkitchen-doku.html
- PDF: [chartkitchen-doku.pdf](../chartkitchen-doku.pdf)
- Englisch: [chartkitchen-doku_en.html](../chartkitchen-doku_en.html) · [chartkitchen-doku_en.md](chartkitchen-doku_en.md)
- Schnellstart: [chartkitchen-schnellstart.html](../chartkitchen-schnellstart.html) · [chartkitchen-schnellstart.md](chartkitchen-schnellstart.md)
- Referenz für KI-Agenten (Datenvertrag, alle Format-Properties): [ibcsInspiredChartDeck/AGENT-GUIDE.md](../ibcsInspiredChartDeck/AGENT-GUIDE.md)
