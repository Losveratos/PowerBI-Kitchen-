# ChartKitchen für Deneb — Anleitung

> Markdown-Fassung von [deneb-bibliothek-doku.html](../deneb-bibliothek-doku.html) · https://datenwgknowledgekitchen.com/deneb-bibliothek-doku.html · generiert mit scripts/build_md.py — bei Abweichungen gilt die HTML-Fassung.

Werkzeug · Anleitung

62 Business-Charts als fertige Vorlagen für Power BI. Diese Anleitung zeigt den Import in Deneb, die passenden Daten, alle Einstellungen und den Weg über MockupKitchen zu ganzen Berichtsseiten.

Für · **Deneb ab 2.0** · Stand · **2027-01-01** · [Beitrag dazu](../deneb-bibliothek-post.html)

## Inhalt

1. [Was ist ChartKitchen für Deneb?](#intro)
2. [Das erste Chart in Power BI](#start)
3. [Daten vorbereiten](#daten)
4. [Die Galerie bedienen](#galerie)
5. [Einstellungen im Code](#code)
6. [Kachelgröße und Klicks](#groesse)
7. [Alle 62 Charts und ihre Felder](#typen)
8. [Vega-Lite, Vega, HTML](#formate)
9. [Ganze Seiten mit MockupKitchen](#mockup)
10. [Wenn etwas hakt](#hilfe)
11. [Grenzen und Prüfstand](#grenzen)

## 01 · Was ist ChartKitchen für Deneb?

**ChartKitchen für Deneb** ist eine Sammlung von 62 Business-Charts für das Power-BI-Visual Deneb. Du lädst eine Vorlage aus der [Galerie](../deneb-bibliothek.html), importierst sie in Deneb und ordnest deine Felder zu. Programmieren ist nicht nötig, der Code bleibt aber offen und änderbar.

![Galerie mit Filterleiste und Vorschaukarten der Charts](../doku-assets/deneb/galerie-de.webp)

*Die Galerie: oben Gruppen, Suche, Referenz, Farben und Sprache, darunter je Chart eine Karte mit Vorschau und Feldern.*

- **Was du brauchst:** Power BI Desktop und das Visual Deneb ab Version 2.0 aus AppSource. Ist AppSource in deiner Organisation gesperrt, muss die IT Deneb freigeben.
- **Was es kostet:** nichts, und es gibt keine Anmeldung.
- **Wo deine Daten bleiben:** Zahlen, die du in der Galerie einfügst, bleiben im Browser. In der Deneb-Vorlage stecken keine Daten, nur Platzhalter für deine Felder.

## 02 · Das erste Chart in Power BI

1. **Chart aussuchen.** In der [Galerie](../deneb-bibliothek.html) auf die Vorschau klicken. Der Dialog zeigt das Chart groß.
2. **Einstellen und laden.** Titel, Referenz und Einheit setzen, dann „Deneb-Template laden“. Alles lässt sich später in Power BI noch ändern.
3. **Visual anlegen.** In Power BI Desktop ein Deneb-Visual auf die Seite setzen und die Felder hineinziehen.
4. **Importieren.** Den Deneb-Editor öffnen, „Neu aus Vorlage“ wählen und die heruntergeladene Datei laden.
5. **Zuordnen.** Deneb fragt je Platzhalter nach einem Feld und zeigt dazu eine kurze Beschreibung. Bestätigen, fertig.

![Importiertes Säulenchart in Power BI Desktop neben einer Tabelle](../doku-assets/deneb/import.webp)

*Das Ergebnis in Power BI Desktop. Die Felder heißen hier „Umsatz Ist“, „Umsatz Prognose“ und „Umsatz Vorjahr“, die Namen sind also frei. Demodaten.*

## 03 · Daten vorbereiten

Die meisten Charts brauchen eine Textspalte und ein bis vier Measures. Die Kürzel stehen für das Szenario:

| Feld | Bedeutung | Darstellung |
| --- | --- | --- |
| AC | Ist. In künftigen Perioden leer. | dunkel gefüllt |
| FC | Forecast. Wird nur gezeichnet, wo AC leer ist. | schraffiert |
| PL | Plan als Referenz | weiß mit Rand |
| PY | Vorjahr als Referenz | hellgrau |

### Beispiel für die Measures

```
AC = CALCULATE ( [Umsatz], Szenario[Szenario] = "AC" )
FC = CALCULATE ( [Umsatz], Szenario[Szenario] = "FC" )
PL = CALCULATE ( [Umsatz], Szenario[Szenario] = "PL" )
PY = CALCULATE ( [AC], SAMEPERIODLASTYEAR ( 'Kalender'[Datum] ) )
```

### Worauf es ankommt

- **Kein Forecast?** Ordne AC noch einmal zu. Der Platzhalter muss belegt sein.
- **Reihenfolge:** Sie kommt aus der Sortierung des Visuals. Monate und GuV-Zeilen brauchen im Modell eine Sortierspalte („Nach Spalte sortieren“).
- **Summenzeilen:** Beginnt ein Name mit „=“, wird die Zeile zur Summe, zum Beispiel `=EBITDA`. Das Zeichen wird nicht angezeigt.
- **GuV-Tabellen und GuV-Ausblick** kennen mehr Zeichen: „+“ Ertrag, „-“ Aufwand, „=“ Summe, „%“ Marge. Was im Einzelfall gilt, steht in Deneb beim Zuordnen neben dem Feld.
- **Leere Zeilen:** Power BI entfernt Zeilen, in denen alle Measures leer sind. Soll eine Summenzeile erst vom Chart gerechnet werden, schalte am Feld „Elemente ohne Daten anzeigen“ ein.

## 04 · Die Galerie bedienen

Die Leiste oben filtert nach Gruppe und Suchbegriff und stellt Referenz, Farben und Sprache für alle Karten um. Ein Klick auf eine Vorschau öffnet den Dialog.

![Dialog mit großer Vorschau links und Einstellungen rechts](../doku-assets/deneb/dialog-de.webp)

*Der Dialog am Beispiel der GuV. Links die Größen zum Testen, rechts Ausgaben und Einstellungen.*

| Einstellung | Wirkung |
| --- | --- |
| Größe | Zeigt das Chart von 240 × 120 bis 1280 × 720. Die Ecke rechts unten lässt sich auch frei ziehen. |
| Titel, Zeile 1 bis 3 | Wer, was, wann. Zeile 2 steht fett. |
| Botschaft | Ein Satz über dem Titel, zum Beispiel „Operatives Ergebnis unter Plan“. |
| Höhere Werte sind | Gut oder schlecht. Bestimmt die Farbe der Abweichungen, wichtig bei Kosten. |
| Referenz | PY, PL, BU (Budget) oder ohne. Ändert Darstellung und Beschriftung. Eigene Daten bleiben beim Wechsel stehen. |
| Achsen, Köpfe | Nur bei Streudiagrammen und Tornado: die Beschriftung der Achsen oder der beiden Seiten. |
| Einheit, Nachkommastellen | Automatisch oder fest vorgegeben. |
| Daten | Eigene Zahlen aus Excel einfügen. Die erste Zeile enthält die Feldnamen. |

Zur Wahl stehen drei Farbpaare für gut und schlecht: Teal und Rot, Grün und Rot, Blau und Orange. Das letzte ist für Menschen mit Farbfehlsichtigkeit am besten zu unterscheiden.

### Hand in Hand mit dem Chart-Builder

Im [Chart-Builder](../business-chart-builder.html) klickst du dir ein Chart zusammen und trägst Zahlen ein. Die Bibliothek macht daraus eine Vorlage, die sich an jede Kachelgröße anpasst.

- **Vom Builder in die Bibliothek:** Unter den Diagrammtypen und im Exportdialog steht das passende Chart. Ein Klick öffnet es mit deinen Daten, Titeln, Referenz und Einheit. Der Exportdialog sagt, was nicht mitkommt, zum Beispiel Markierungen und Kommentare.
- **Von der Bibliothek in den Builder:** Im Dialog unten auf „Im Chart-Builder weiterbearbeiten“ klicken. Den Knopf gibt es bei den Charts, die auch der Builder kennt.

Die Daten stehen dabei im Link hinter dem # und gehen nicht an einen Server. Wer den Link weitergibt, gibt auch die Zahlen weiter. Sehr große Tabellen passen nicht in einen Link, die fügst du direkt ein.

## 05 · Einstellungen im Code

Nach dem Import stehen alle Einstellungen oben im Deneb-Editor unter `params`. Ändere dort den Wert hinter `value`, den Rest des Codes kannst du in Ruhe lassen. Diese gibt es in jedem Chart:

| Name | Wirkung | Vorgabe |
| --- | --- | --- |
| `ckTitel1` bis `ckTitel3` | Titelzeilen. Leer lassen blendet die Zeile aus. | aus der Galerie |
| `ckBotschaft` | Satz über dem Titel | leer |
| `ckHoeherIstBesser` | `false` dreht die Farben, etwa bei Kosten | `true` |
| `ckGut`, `ckSchlecht` | Farben der Abweichungen | `#1E8F9E`, `#D64541` |
| `ckEinheit` | Teiler, zum Beispiel `1000` oder `1000000` | `0` = automatisch |
| `ckEinheitZeigen` | Kürzel der Einheit an den Werten | `true` |
| `ckNachkomma` | Feste Nachkommastellen | `-1` = automatisch |
| `ckSchriftfaktor` | Schrift größer oder kleiner, zum Beispiel `1.2` | `1` |

Dazu kommen Einstellungen einzelner Charts, zum Beispiel `ckSortierung` bei Balken und Tabellen, `ckSchwelle` beim Pareto oder `ckStichtag` beim Projektplan. Sie stehen an derselben Stelle.

## 06 · Kachelgröße und Klicks

Jedes Chart rechnet seine Positionen aus der Größe der Kachel. Die kleinste vorgesehene Kachel hat 240 × 120 Pixel. Wird es eng, fallen zuerst Titelzeilen, Legende und Zusatzebenen weg. Beschriftungen, die sich überlappen würden, entfallen ebenfalls.

- **Tooltip** und Kontextmenü sind eingeschaltet.
- **Kreuzfilter:** Ein Klick auf einen Datenpunkt filtert die anderen Visuals der Seite, und umgekehrt. Ein Klick auf eine gerechnete Gesamtsumme hebt die Auswahl auf.
- **Viele Datenpunkte:** Die Auswahl ist auf 250 Datenpunkte eingestellt. In Deneb lässt sich die Grenze in den Einstellungen ändern.

## 07 · Alle 62 Charts und ihre Felder

Die Feldnamen sind Platzhalter. Beim Import ordnest du deine eigenen Spalten und Measures zu.

### Zeit (15)

| Chart | Wofür | Felder |
| --- | --- | --- |
| Säulen | Ist und Forecast gegen eine Referenz über die Zeit. | Periode, AC, FC, PY |
| Säulen mit Δ und Δ% | Drei Ebenen: Δ% als Nadeln, Δ als Säulen in gleicher Skala, darunter Ist und Plan. In flachen Kacheln fallen die oberen Ebenen weg. | Periode, AC, FC, PL, PY |
| Säulen und Linie | Ist als Säule, Referenz als Linie, eine gemeinsame Skala. | Periode, AC, FC, PY |
| Säulen, Δ integriert | Die Abweichung zur Referenz sitzt farbig in der Säule. | Periode, AC, FC, PL |
| Linie | Verlauf mit Referenzlinie, für viele Perioden geeignet. | Periode, AC, FC, PY |
| Δ absolut | Nur die absolute Abweichung zur Referenz. | Periode, AC, FC, PY |
| Δ in Prozent | Nur die relative Abweichung, Ausreißer werden gekappt und markiert. | Periode, AC, FC, PY |
| Wasserfall über die Zeit | Bestand, Veränderungen, Endbestand. Namen mit „=“ am Anfang sind Bestände, leere Werte werden gerechnet. | Periode, AC, FC |
| Z-Diagramm | Monatswert, kumulierter Wert und gleitende zwölf Monate auf einer Skala. Die gleitende Linie braucht zwölf Monate mit Vorjahr oder mehr als zwölf Monate Ist. | Periode, AC, FC, PY |
| Forecast mit Bandbreite | Ist, Forecast und eine Spanne aus Unter- und Obergrenze. | Periode, AC, FC, Untergrenze, Obergrenze |
| Säulen mit Δ, Δ% und Jahr | Drei Ebenen über die Monate, rechts das Jahr aus Ist und Forecast mit eigener Skala. Das blaue Band zeigt in beiden Feldern denselben Wert. | Periode, AC, FC, PL |
| Säulen mit Überleitung zum Jahr | Von der Referenz über die Abweichung jedes Monats zum Jahr aus Ist und Forecast. Alles auf einer Skala. Sind die Abweichungen dafür zu klein, wird die Überleitung vergrößert, der Faktor steht dabei und die Summen sind sichtbar unterbrochen. | Periode, AC, FC, PL, PY |
| Säulen mit kumulierten Linien | Monatswerte als Säulen, darüber Ist, Forecast und Plan kumuliert und die gleitenden zwölf Monate (R12) auf einer Skala. Rechts der Abstand heute und am Jahresende. Verglichen werden nur Perioden, die beide Seiten haben, der Rest der Referenz ist gestrichelt. | Periode, AC, FC, PL, PY |
| Bestand mit Zugang und Abgang | Bestand als Linie, Zugang über und Abgang unter der Nulllinie, oben die Veränderung. Alles auf einer Skala, Szenario je Periode. | Periode, Block, Szenario, Zugang, Abgang, Endbestand |
| Indexlinien | Jede Linie beginnt bei 100, damit sich verschieden große Reihen vergleichen lassen. Wichtige Linien sind hervorgehoben, am Ende steht der Abstand zur Basis. Reihen, deren erster Wert nicht positiv ist, werden nur gezählt. | Periode, Block, Serie, Wert |

### Struktur (21)

| Chart | Wofür | Felder |
| --- | --- | --- |
| Balken | Ist gegen Referenz je Kategorie. Was nicht passt, wird zu Übrige summiert. | Kategorie, AC, PY |
| Balken mit Δ und Δ% | Ist und Plan, daneben Δ in gleicher Skala und Δ% als Nadeln. | Kategorie, AC, PL, PY |
| Bullet | Ist als Balken, Ziel als Marke, Vorjahr als Hintergrund. | Kategorie, AC, PL, PY |
| Punktvergleich | Zwei Szenarien als Punkte, dazwischen die Abweichung. | Kategorie, AC, PY |
| Tornado | Zwei Kennzahlen links und rechts einer Mittelachse, gleiche Skala. | Kategorie, Links, Rechts |
| Pareto | Absteigend sortiert, daneben der kumulierte Anteil mit 80-%-Schwelle. | Kategorie, AC |
| GuV-Wasserfall | Rechenschema von oben nach unten. Kosten negativ liefern, Summenzeilen mit „=“ beginnen. | Kategorie, AC |
| GuV-Wasserfall mit Δ und Δ% | GuV als Wasserfall, daneben Δ in gleicher Skala und Δ% als Nadeln. | Kategorie, AC, PL |
| GuV-Wasserfall, Δ integriert | Die Abweichung zum Plan sitzt direkt im Wasserfallbalken. | Kategorie, AC, PL |
| Abweichungsbrücke | Von der Referenz zum Ist, je Kategorie ein Schritt. | Kategorie, AC, PL |
| Tabelle mit Δ-Balken | Zahlen je Szenario, Δ als Balken, Δ% als Nadeln, Summenzeile. | Kategorie, AC, PL, PY |
| Tabelle mit Gruppen | Zwei Ebenen mit Zwischensummen. Reicht die Höhe nicht, bleiben die Gruppen stehen. | Gruppe, Kategorie, AC, PL |
| Vorher-Nachher | Referenz links, Ist rechts, je Kategorie eine Linie. Beschriftungen weichen einander aus. | Kategorie, AC, PY |
| Balken mit Rest und Summe | Ist vor Referenz, Δ und Δ%, Trennlinien, Restzeile unten und Summenzeile. Sortierbar nach Wert, Δ oder Δ%. | Kategorie, AC, PL |
| Balken mit Abweichungsbrücke | Von der Summe der Referenz über die Schritte je Zeile zur Summe Ist, daneben Ist gegen Referenz und Δ%. Alles auf einer Skala. | Kategorie, AC, PY, PL |
| GuV mit zwei Kaskaden | Referenz und Ist (oder Plan) als Kaskaden nebeneinander, Δ in gleicher Skala, Δ% als Nadeln. Aufwand mit „-“ am Namen. | Kategorie, AC, PY |
| GuV-Ausblick auf das Jahr | Bisheriges Ist und Forecast für den Rest gestapelt in einer Kaskade, daneben das Vorjahr, Δ und Δ%. | Kategorie, AC, FC, PY |
| Zweiblock-Tabelle | Monat links, kumuliert rechts, Zeilennamen in der Mitte. Zahlen je Szenario mit Δ und Δ%, Zwischensummen, Rot ab einstellbarer Schwelle. | Gruppe, Kategorie, AC, PL, PY, AC kum, PL kum, PY kum |
| Zweiblock-Tabelle mit Δ-Balken | Monat links, kumuliert rechts, Zeilennamen in der Mitte. Δ als Balken und Δ% als Nadeln, in beiden Blöcken auf derselben Skala. | Gruppe, Kategorie, AC, PL, AC kum, PL kum |
| GuV-Tabelle | GuV als Zahlentabelle mit Rechenzeichen, mehreren Szenarien, Δ und Δ%. Leere Summen und Margen werden gerechnet. | Kategorie, AC, PL, PY |
| GuV-Tabelle mit Δ-Wasserfall | Zahlen je Szenario, daneben Δ als Wasserfall oder als Balken und Δ% als Nadeln. Mehrkosten laufen nach links und sind rot. | Kategorie, AC, PL |

### Serien (13)

| Chart | Wofür | Felder |
| --- | --- | --- |
| Gestapelte Säulen | Zusammensetzung über die Zeit. Ab acht Serien wird der Rest zu Übrige. | Periode, Serie, AC |
| Gestapelte Balken | Zusammensetzung je Kategorie, auf Wunsch als Anteil (ckAnteil). | Periode, Serie, AC |
| Marimekko | Breite = Größe der Kategorie, Höhe = Anteil der Serie. | Periode, Serie, AC |
| Heatmap | Werte als Farbtiefe. Mit negativen Werten zweifarbig um Null. | Periode, Serie, AC |
| Kleine Vielfache | Ein Feld je Serie, alle mit derselben Skala. | Periode, Serie, AC, FC, PY |
| Sparktabelle | Verlauf je Zeile auf gemeinsamer Skala, dazu Summe und Abweichung. ckGleicheSkala = false gibt jeder Zeile ihre eigene. | Periode, Serie, AC, FC, PY |
| Gestapelte Säulen mit Szenarien | Zusammensetzung über Ist, Forecast und Plan. Klammern zeigen Differenzen, ckAnteil macht 100-Prozent-Säulen. | Periode, Serie, AC, FC, PL |
| Gestapelte Säulen mit Zusatzsäulen | Entwicklung nach einer Gliederung, rechts dieselbe Summe nach weiteren Gliederungen auf gleicher Skala. | Sicht, Periode, Serie, AC, FC, PL |
| Gestapelte Balken mit Zwischensummen | Sortierte Zeilen je Gruppe, Restzeilen kursiv, Zwischensummen als Zahlen mit Anteil an der Gesamtsumme. | Gruppe, Kategorie, Serie, AC |
| Anteilsbalken mit Gesamtwerten | 100-Prozent-Balken je Zeile, rechts die Gesamtwerte als eigene Balken. ckSortierung: summe, serie oder daten. | Kategorie, Serie, AC |
| Marimekko waagrecht | Höhe der Zeile = Summe, Breite = Anteil der Serie. Rechts Summe und Anteil. Zu dünne Zeilen werden zu Übrige. Negative Werte zählen in der Summe (*), bekommen aber keine Fläche. | Kategorie, Serie, AC |
| Gestapelte Flächen | Zusammensetzung über viele Perioden mit Summenlinie. Forecast schraffiert. Negative Werte zählen in der Summe (*), bekommen aber keine Fläche. | Periode, Serie, AC, FC |
| Kleine Vielfache mit Durchschnitt | Alle Kacheln auf einer Skala, dazu der Durchschnitt und bei Platzmangel der Rest. Ein Ausreißer bekommt eine größere Kachel. ckAnsicht zeigt wert, absolut (ΔØ) oder prozent (ΔØ %). | Periode, Serie, AC, PL |

### KPI (4)

| Chart | Wofür | Felder |
| --- | --- | --- |
| KPI-Karte | Große Zahl mit Abweichung zu Plan und Vorjahr. Ordnet sich je nach Kachelform unter- oder nebeneinander. | AC, PL, PY |
| KPI mit Vergleichsbalken | Ist, Plan und Vorjahr als Balken auf einer Skala, daneben die Abweichungen. | AC, PL, PY |
| KPI mit Verlauf | Letzter Istwert groß, darunter der Verlauf mit Referenzmarken. Auf Wunsch kumuliert (ckKumuliert). | Periode, AC, FC, PL |
| KPI-Statusliste | Kennzahlen mit eigener Einheit je Zeile, vergleichbar über Δ%. Form und Farbe zeigen die Lage, kein Ampelpunkt. | Kennzahl, AC, PL |

### Weitere (9)

| Chart | Wofür | Felder |
| --- | --- | --- |
| Streudiagramm mit Blasen | Zwei Kennzahlen gegeneinander, Größe als dritte. Mittelwerte gestrichelt, Namen nur wo Platz ist. | Kategorie, X-Wert, Y-Wert, Größe |
| Boxplot | Verteilung je Kategorie: Median, Quartile, Spanne bis 1,5 IQR, Ausreißer. Braucht einzelne Datensätze. | Kategorie, Datensatz, Wert |
| Projektplan (Gantt) | Phasen, Vorgänge, Meilensteine und Fortschritt mit Stichtag. Überfällige Vorgänge sind rot umrandet. | Phase, Vorgang, Beginn, Ende, Fortschritt |
| Kennzahlenbaum | Gesamt, Gruppen und Kategorien als Baum mit Abweichung. Reicht der Platz nicht, entfällt die unterste Ebene. | Gruppe, Kategorie, AC, PL |
| Rechenbaum über die Jahre | Je Kennzahl eine Karte mit Zeitreihe, verbunden durch Rechenzeichen, z. B. Rendite = Marge × Umschlag. Gleiche Einheit, gleiche Skala. | Kennzahl, Übergeordnet, Rechenzeichen, Einheit, Periode, AC, PL |
| Portfolio mit Blasen | Einheiten nach zwei Kennzahlen, Größe als Fläche mit Wert, Farbe nach Gruppe. Heißt die Gruppe AC, PY, PL oder FC, gilt deren Notation, und eine Linie führt von PY (sonst PL oder BU) zu AC (sonst FC). | Einheit, Gruppe oder Szenario, X-Wert, Y-Wert, Größe |
| Marktfelder mit Kreissegment | Je Feld ein Blasendiagramm auf gemeinsamen Achsen. Der Kreis zeigt das Ganze, das Segment den eigenen Teil, der Umriss die Gesamtblase des Felds. | Feld, Einheit, X-Wert, Y-Wert, Größe, Teil |
| Punktwolke in Feldern | Hunderte Einzelwerte je Feld, z. B. Artikel nach Abweichung zu Vorjahr und Plan. Achsenkreuz bei null, Namen nur für die größten oder für eine Auswahl. | Feld, Einheit, Gruppe oder Szenario, X-Wert, Y-Wert, Größe |
| Zeitpfad mit Quotenstrahlen | Zwei Kennzahlen je Zeitpunkt, verbunden zum Pfad je Serie. Strahlen durch den Nullpunkt zeigen gleiche Quoten, Pfeile auf Wunsch die Veränderung eines Pfads. | Serie, Jahr, X-Wert, Y-Wert |

## 08 · Vega-Lite, Vega, HTML

Im Dialog der Galerie stehen neben dem Deneb-Template vier weitere Knöpfe:

| Ausgabe | Wofür | Stand |
| --- | --- | --- |
| Vega-Lite | Alles, was Vega-Lite 6 liest. Die Datei enthält die Daten aus dem Dialog unter `data.values`. | nutzbar |
| Vega | Fertig übersetzt, gedacht für das Vega-Visual von Microsoft. Laut [Roadmap](https://roadmap.fabric.microsoft.com/?product=powerbi) kommt es im ersten Quartal 2027 als Vorschau. | vorbereitet, dort noch nicht testbar |
| HTML | Eine Datei für Webseiten, iframes und Apps. Sie läuft ohne Netzzugriff. | nutzbar |
| Prompt | Beschreibt Chart, Felder und Notation als Auftrag für eine KI, die selbst HTML erzeugt. | nutzbar |

### Daten in die HTML-Datei geben

Innerhalb der Datei stehen zwei Funktionen bereit:

```
ChartKitchen.setData([
  { "Periode": "Jan", "AC": 97, "FC": null, "PY": 90 },
  { "Periode": "Feb", "AC": 102, "FC": null, "PY": 95 }
]);
ChartKitchen.setParam("ckTitel2", "Absatz in Stück");
```

Liegt die Datei in einem iframe, schickt die umgebende Seite die Zeilen so:

```
iframe.contentWindow.postMessage(
  { type: "chartkitchen-daten", rows: zeilen }, "*");
```

Mit `"*"` als Ziel empfängt jede Seite die Daten, die gerade im iframe liegt. Setze bei echten Daten die Adresse deiner eigenen Seite ein.

## 09 · Ganze Seiten mit MockupKitchen

In [MockupKitchen](../mockup-kitchen.html) stellst du die Charts zu einer Berichtsseite zusammen. Für 42 Kachelarten gibt es eine Deneb-Vorlage. Die Kachel zeigt dann das echte Chart statt einer Skizze, mit deinen Feldnamen und Beispielwerten.

1. **Modell laden:** ein Demo-Modell oder den TMDL-Ordner deines eigenen Modells.
2. **Chart wählen:** Kachel doppelklicken und ein Visual aussuchen.
3. **Auf Deneb stellen:** rechts unter „Engine“ auf „Deneb“ klicken. Steht dort kein Deneb, gibt es für diese Kachelart noch keine Vorlage.
4. **Felder zuordnen:** „Einrichten“ öffnet den Arbeitsbereich mit großer Vorschau und Rollen. Pflichtrollen tragen einen Stern.
5. **Exportieren:** „Export für Claude Code“, dann „Alles als ZIP herunterladen“.
6. **Bauen lassen:** Das ZIP im Ordner deines Power-BI-Projekts (PBIP) entpacken und Claude Code mit dem Skill [`mockup-to-powerbi`](https://github.com/Losveratos/PowerBI-Kitchen-/tree/main/.claude/skills/mockup-to-powerbi) starten. Er setzt die Charts als Deneb-Visuals in den Bericht.

![MockupKitchen mit einer Berichtsseite aus Deneb-Kacheln](../doku-assets/deneb/umsetzung-de.webp)

*Rechts die Umschaltung auf Deneb und die Deneb-Einstellungen: Titel, Farben, Einheit, Hintergrund.*

![Exportdialog mit der Datei deneb-visuals.json](../doku-assets/deneb/export-de.webp)

*Der Export enthält `deneb-visuals.json` mit der fertigen Spezifikation je Kachel.*

> Fehlt einer Kachel ein Pflichtfeld, nennt der Export es beim Namen. Die Kachel bleibt dann im Bericht ein Platzhalter. Benenne die Felder im fertigen Visual nicht um, denn das Chart liest sie über ihren Anzeigenamen.

Mehr zum Werkzeug steht in der [MockupKitchen-Dokumentation](../mockupkitchen-doku.html).

## 10 · Wenn etwas hakt

### Das Chart bleibt leer

Prüfe, ob alle Platzhalter ein Feld haben und die Measures für sich Werte liefern, am schnellsten in einer Tabelle daneben.

### Monate stehen alphabetisch

Im Modell die Monatsspalte nach der Monatsnummer sortieren und das Visual aufsteigend nach Monat sortieren.

### Eine Summenzeile fehlt

Power BI hat sie entfernt, weil alle Measures leer sind. „Elemente ohne Daten anzeigen“ am Feld einschalten oder die Summe im Modell rechnen.

### Nach dem Umbenennen eines Feldes ist das Chart kaputt

Der Code liest Felder über ihren Namen im Visual. Den alten Namen wiederherstellen oder die Vorlage neu importieren.

### Abweichungen haben die falsche Farbe

`ckHoeherIstBesser` auf `false` setzen. In den GuV-Wasserfällen zählt das Vorzeichen: Kosten als negative Werte liefern.

### Zahlen erscheinen in der falschen Größenordnung

`ckEinheit` festlegen, zum Beispiel `1000000` für Millionen, und die Einheit in Titelzeile 2 nennen.

## 11 · Grenzen und Prüfstand

- **Geprüft:** Alle 62 Typen wurden in Power BI Desktop gezeichnet. Importdialog und Kreuzfilter haben wir an zwei Vorlagen von Hand geprüft.
- **Nicht geprüft:** Power-BI-Dienst, mobile Ansicht und PDF-Export.
- **Fabric Apps:** Eine Deneb-Kachel aus MockupKitchen ist dort noch ein Platzhalter, auch im Live-Deploy.
- **MockupKitchen mit Deneb:** Small Multiples als Kacheloption und Feldparameter gehen nicht.
- **Sprache:** Vorlagen gibt es auf Deutsch und Englisch. Die Namen der Einstellungen im Code sind in beiden Fassungen deutsch.

Fehler, Wünsche und fehlende Charts bitte als [Issue auf GitHub](https://github.com/Losveratos/PowerBI-Kitchen-/issues), am besten mit Chart und Kachelgröße. Quelltext und fertige Vorlagen liegen im Ordner [deneb-bibliothek](https://github.com/Losveratos/PowerBI-Kitchen-/tree/main/deneb-bibliothek).

ChartKitchen für Deneb ist ein unabhängiges Projekt der Daten-WG. Einzelne Konzepte der Notation sind an IBCS® angelehnt, das Projekt ist nicht zertifiziert und nicht mit der IBCS Association verbunden. Microsoft, Power BI und Fabric sind Marken von Microsoft. Deneb ist ein eigenständiges Projekt und gehört nicht zur Daten-WG.

---

## Weitere Fassungen dieser Seite

- HTML (maßgeblich): https://datenwgknowledgekitchen.com/deneb-bibliothek-doku.html
- Englisch: [deneb-bibliothek-doku_en.html](../deneb-bibliothek-doku_en.html) · [deneb-bibliothek-doku_en.md](deneb-bibliothek-doku_en.md)
- Galerie: [deneb-bibliothek.html](../deneb-bibliothek.html)
