# Peer-Review · Zweite Erde, Version 1 (02.12.2026)

Fünf Gutachten aus unterschiedlichen Rollen, jeweils unabhängig auf dem Stand vom 01.12.2026 (Story mit Shortlist),
dazu eine eigene Nachrechnung des Autors. Personas nur als Rollen, keine realen Personen. Jede Rolle bekam die
Dateien, nicht die Schlussfolgerungen. Die tragenden Zahlen der Gutachten sind gegen `data/bewertung.csv`
nachgerechnet. Ziel: ein ehrlicher Blick auf Ergebnisse, Methodik, Didaktik, Darstellung und Bedienung, und ein Plan,
wie sich die Befunde einbauen lassen.

## Gutachten (verdichtet)

| Rolle | Note | Kern der Kritik |
|---|---|---|
| Exoplanetenforschung | 3+ | „Sicher“ meint nur Messfehler, die Grenzen selbst gelten als exakt (gebundene Planeten roter Zwerge vertragen laut Literatur mehr Licht). Die Probe am Sonnensystem ist zirkulär, ihr einziges echtes Ergebnis ein Fehlschlag: Mars läge auf Platz 3. Gesteins-Einstufung lässt K2-18 b (44 %) und LHS 1140 b (fast 100 %, Wasserwelt diskutiert) durch. Rangliste hängt an einem Preprint. Sachfehler: „Venus in ihrer Frühzeit“, „Wasserdampf bei K2-18 b“, TOI-700 d „mitten in der Zone“. |
| Statistik und Methodik | 3 | Hero-These zur Schwerkraft folgt aus der Definition: Gestein endet bei 25 Erdmassen, auf der Gesteinslinie sind das 3,6 g. Die „Chance“ ist bei den Spitzenkandidaten fast nur die angenommene Gesteinskurve; Kandidatenzahl 23 bis 52 je nach Kurve, 32 bis 34 je nach Startwert. Robustheitsanalyse zu eng und mit anderer Formel gerechnet. Rechengenauigkeit geschönt (0,04 statt 0,75 Prozentpunkte bei den strittigen Planeten). Katalogwerte widersprechen sich stärker als ihre Fehlerbalken (Kepler-1649 c). Eine Venus mit Exoplaneten-Messfehlern wäre nicht sicher ausgeschlossen. |
| Datenjournalismus, Faktencheck | 3 | Rund 86 von 95 nachgerechneten Angaben stimmen genau. Falsch oder überzogen: „kein einziger Gesteinsplanet“ (TOI-2322 c und Kepler-350 b liegen im Mittel über 4 g), „2.582: Gestein, passende Größe“ (nur 736 wahrscheinlich Gestein), „139 wahrscheinlich kein Gestein“ (119), „171 ohne sicheren Ausschluss“ (320 mit den nicht bewertbaren), 91 % statt 90 %, „Stand 15. November“ ohne Abrufdatum, Fazit „TOI-700 d vorn“ ohne Vorbehalt. |
| Didaktik, Wissenschaftskommunikation | 3 | Für Laien zu dicht und zu spät erklärt. „Sicher“, „Fassung“, „Kandidat“ kommen vor ihrer Erklärung. „Chance“ wird als Chance auf Bewohnbarkeit gelesen, „Erwartungswert“ als Fachwort nicht verstanden. Akt 3 erklärt die Schwerkraft so, dass „schwerer heißt weniger Schwerkraft“ hängen bleibt. Logarithmische Achsen bleiben unerwähnt. Akt 2 Schritt 3 und Akt 4 Schritt 1 tragen je sechs neue Begriffe. „Besteht“ beim Mars. |
| Dataviz, UX, Barrierefreiheit | 3+ | Akt 1 und 2 zeichnen 1.225 geschätzte Radien wie Messungen; das waagerechte Band ist ein Abdruck der Schätzformel. Akt 5 Schritt 3: Balkenlänge passt nicht zum Untertitel. Auf dem Handy verdeckt die Textkarte in Akt 1 bis 4 immer die waagerechte Achse. Shortlist filtert auf Mittelwerte, deren Spanne die Karte erst danach zeigt. Atlas-Suche scheitert an „Kepler 452“, Spaltenköpfe nicht per Tastatur bedienbar. Kein `main`, keine Tabellenbeschriftung, keine Diagrammbeschreibung je Schritt. |

## Was trägt (übereinstimmend)

- **Rund 95 % sicher ausgeschlossen, meist zu heiß oder ohne festen Boden.** Robust gegen Schwelle (6.005 bis 6.192
  bei 90 bis 99,9 %), Standardfehler (6.132 bis 6.164) und Startwert.
- **Der Code.** Deterministisch, exakt reproduzierbar, keine Vorzeichen- oder Indexfehler gefunden; Archivschätzungen
  gelten nie als Messung; fehlende Kernangaben landen in „nicht bewertbar“.
- **Die offene Atmosphärenfrage wird gezeigt.** TRAPPIST-1 e auf Platz 1 ohne Atmosphärennote ist in allen Läufen stabil.
- **Akt 3** als stärkste Grafik (nur Messwerte), die Sieb-Erzählung, die berühmten Fälle in Akt 4, die Grenzen-Karten
  und Belegstufen, Platzhalter mit Abbruch, keine fremden Server, 794 KB.

## Synthese und Entscheidungen

Status: **korrigiert** = am 02.12.2026 im Text oder Skript behoben (Welle 0) · **offen** = Vorschlag, noch nicht gebaut.

| Befund (Anzahl Gutachten) | Entscheidung oder Vorschlag | Status |
|---|---|---|
| Hero-These „kein einziger Gesteinsplanet scheitert an der Schwerkraft“ folgt großteils aus der Definition und gilt nur bei doppelter 95-%-Schwelle (3 + eigene Rechnung) | Wortlaut: „fast nie der Grund“; Akt 3 nennt die 25 Erdmassen, 3,6 g auf der Gesteinslinie, die zwei Gegenbeispiele und dass nur 192 von 1.302 gemessen sind | korrigiert (Wortlaut) · offen: These aus dem Hero nehmen |
| Akt 3: „Schwerkraft sinkt mit dem Quadrat des Radius“ führt in die Irre (1) | „steigt mit der Masse, aber viel langsamer als die Masse selbst“ | korrigiert |
| „Venus in ihrer Frühzeit“ falsch (1) | „vor rund einer Milliarde Jahren“ | korrigiert |
| „K2-18 b, Wasserdampf gefunden“ veraltet (2) | Aussage gestrichen, 44 % als „eher zu hoch gegriffen“ benannt | korrigiert (Text) · offen: Einstufung im Modell |
| „2.582: Gestein, passende Größe“ falsch (2) | „einziger Grund, den wir als sicher einstufen“, davon 736 wahrscheinlich Gestein | korrigiert |
| „139 wahrscheinlich kein Gestein“ (1) | „weniger als 50 % Chance, meist weil…“; ebenso im ESI-Absatz | korrigiert |
| „171 ohne sicheren Ausschluss“ (1) | „171 bewertbare Planeten ohne sicheren Ausschluss“ | korrigiert |
| Akt 1: 91 %, 2,9 Erdradien, 68-fach über verschiedene Grundgesamtheiten (1) | alle drei über die 6.093 eingezeichneten: 90 %, 2,8, 69-fach | korrigiert |
| Akt 2 Schritt 3: 364 − 28 − 8 ergibt nicht 320 (2) | die 8 „nur in der Summe“ auf der Karte genannt | korrigiert |
| Akt 5 Schritt 3: Balken zeigen Erwartungswert, Untertitel sagt Anteil (2) | Balken zeigen in Schritt 3 den Anteil, neutrale Farbe | korrigiert |
| „Wer oben steht, steht dort nicht wegen einer Gewichtung“ widerspricht Schritt 2 (3) | „gilt für Gewichte in der Nähe unserer Wahl; ohne eine Teilnote kippt die Spitze“ | korrigiert (Text) · offen: Analyse verbreitern |
| Fazit „TOI-700 d vorn“ ohne Vorbehalt (3) | „führt, solange man der Atmosphärennote folgt; ohne sie führt TRAPPIST-1 e“ | korrigiert |
| Probe ist zirkulär, „Das passt“; Mars läge auf Platz 3; „ab Jupiter“ (4) | als Funktionstest benannt, Platz 3 genannt, „jenseits des Mars“ | korrigiert (Text) · offen: Probe mit Messfehlern |
| „Sicher“ meint nur Messfehler; gebundene Planeten roter Zwerge (3 + eigene Rechnung: 34 Planeten unter dem Doppelten der Grenze) | neue Grenzen-Karte „Grenzen sind nicht exakt“ mit Zahl und Beispielen | korrigiert (Hinweis) · offen: Grenze im Modell als Spanne |
| „Stand 15. November“, „sicher nicht leben“, „TOI-700 d so groß wie die Erde, mitten in der Zone“, „Spanne 0,8 bis 1,6 g“, „kleine, kühle Planeten sind selten“ (je 1 bis 2) | Wortlaut berichtigt | korrigiert |
| Akt 1 und 2 zeigen geschätzte Radien wie Messungen (2 + eigene Rechnung) | Satz in Akt 1 Schritt 2 mit der Zahl 1.225 | korrigiert (Hinweis) · offen: geschätzte Punkte als Ring zeichnen, Legende |
| Mobil verdeckt die Karte die Achse und die erklärten Elemente (2) | Karte unter die Grafik, Grafik auf rund 55 % der Höhe | offen |
| Shortlist filtert Schwerkraft auf Mittelwerte; nur 2 von 32 Kandidaten liegen mit der ganzen Spanne in 0,8 bis 1,2 g (2 + eigene Rechnung) | Filter „ganze Spanne im Bereich“, Zahl der gesicherten Treffer neben dem Filter | offen |
| Rangliste ohne Spanne und ohne Gleichstände; Ränge schwanken mit dem Startwert (2) | 20.000 Ziehungen für Planeten im Rennen; `rang_bester`, `rang_schlechtester`, Grenzfall-Kennzeichen | umgesetzt (Dataset) · offen: Story |
| „Eher nicht“ reicht von 49 % bis unter 1 %; 84 von 171 unter 5 % (eigene Rechnung) | dritte Stufe „praktisch ausgeschlossen“ oder Regler-Voreinstellung erklären | offen |
| Drei Kandidaten führt das Archiv als umstritten (Kepler-186 f, GJ 667 C e und f); 17 nur mit Mindestmasse (1 + eigene Rechnung) | `umstritten` und `datenhinweise`; umstrittene nie in Stufe A | umgesetzt (Dataset) · offen: Story |
| „Chance“ ist bei den meisten die angenommene Gesteinskurve; Kandidaten 23 bis 52 (1) | drei Gesteinsannahmen mit denselben Zufallszahlen; Kandidaten 23, 33, 51; Story nennt die Spanne | umgesetzt (Dataset, 02.12.) |
| Gesteins-Einstufung bei gemessener Dichte zu großzügig (K2-18 b, LHS 1140 b) (2) | erdähnliche Linie, engere Toleranz; „fester Untergrund wahrscheinlich“ statt „Gestein“ | offen |
| Atmosphärennote aus Preprint mit Gewicht 0,25 und Untergrenze 0,01 (3) | Untergrenze 0,2 oder Gewicht 0,1; beide Ranglisten gleichrangig | offen |
| Katalogwert und L/a² widersprechen sich bei 7 % der Planeten über die Fehler hinaus (1) | Kennzeichen `einstrahlung_widerspruch`, betroffene nie in Stufe A (Kepler-1649 c, Kepler-1229 b) | umgesetzt (Kennzeichen) · offen: Mischung im Modell |
| Robustheit: enge Streuung, andere Formel als der Erwartungswert (1) | je Ziehung mit derselben Formel, Schärfe 10 statt 30; Gesteinsannahme als Szenario | umgesetzt (Dataset, 02.12.) |
| Kennzahlen uneinheitlich: Qualität ist Median, „Chance × Qualität“ gilt nur ungefähr; Qualität aus unter 40 Ziehungen bei 53 Planeten (1) | `qualitaet_mittel` ergänzt (Chance × Mittel = Erwartungswert, geprüft); Kennzeichen `qualitaet_belastbar` | umgesetzt (Dataset) · offen: Story |
| „Unbekannt“ wird zu „bestanden“: fehlende Exzentrizität gilt als 0 (2) | Verteilung ziehen; betrifft 6 Kandidaten | offen |
| Begriffe vor der Erklärung; „Chance“, „Erwartungswert“ missverständlich; Karten überladen; log-Achsen unerklärt (1) | siehe Welle 2 | offen |
| Atlas: Suche, leeres Ergebnis, Tastatur, klebender Kopf, unplausible Werte oben (1) | siehe Welle 1 | offen |
| Screenreader: `main`, Sprunglink, `caption`, Beschreibung je Diagramm, Überschriftenstufen (1) | siehe Welle 1 | offen |
| Ohne JavaScript leere Flächen; Schrift in px (1) | Probe und Rangliste beim Bau als HTML, `noscript`, rem | offen |

## Einbauplan

**Welle 0 · Fehler raus (erledigt am 02.12.2026).** Alle Zeilen mit „korrigiert“. Kein Eingriff ins Modell, keine
Zahl der Bewertung ändert sich. Neue Platzhalter und Absicherungen in `build_story.py`.

**Welle 1 · Ehrliche Bilder und Bedienung (ohne Modelländerung, rund ein Arbeitstag).**
1. Geschätzte Werte sichtbar machen: in Akt 1, 2 und 4 Ring statt Punkt für geschätzten Radius, Legende mit Anzahl.
   Eine Zeichensprache für die ganze Seite: voll = gemessen, Ring = geschätzt, gestrichelt = unsere Festlegung.
2. Handy: Karte unter die Grafik, Achse und erklärte Elemente bleiben frei; Legenden und Achsentitel umbrechen.
3. Akt 5: Spannen-Strich je Zeile, Ränge als Bereich („5. bis 8.“), Kennzeichen für umstrittene Planeten.
4. Shortlist: Schwerkraft-Filter mit „ganze Spanne im Bereich“; Filter „ohne umstrittene“; größtes Risiko nach oben;
   Legende für die Säulen; Planeten unter 5 % Chance als eigene Stufe.
5. Atlas: Suche ohne Bindestrich und Leerzeichen, Hinweis bei null Treffern, Köpfe als Schaltflächen, klebender
   Kopf, unplausible Werte ans Ende, „≈“ vor geschätzten Werten.
6. Barrierefreiheit: `main`, Sprunglinks, `caption` und `scope`, Beschreibung je Diagramm, Überschriftenstufen,
   Tooltip auch per Tastatur oder Verweis auf Atlas.

**Welle 2 · Didaktik (ohne Modelländerung, rund ein halber Tag).**
1. Kasten „Was sicher heißt“ vor Akt 2, mit Bild: ein Planet, vier Fassungen, drei verletzen die Grenze.
2. Begriffe: „Chance“ wird „Bestehensquote“ oder bleibt mit festem Zusatz („sagt nichts über Leben“);
   „Erwartungswert“ wird „Gesamtnote“. Glossarzeile bei der ersten Verwendung für rund 15 Begriffe.
3. Akt 1: ein Satz zu den gestauchten Achsen. Akt 2 Schritt 3 und Akt 4 Schritt 1 je in zwei Karten teilen.
4. Mars schon in Akt 4 als Warnbeispiel markieren („Voraussetzung, nicht Zustand“).
5. Hero ohne Schwerkraft-These: die tragende Aussage ist „95 % scheiden aus, 32 bleiben offen, und so sicher ist das“.

**Welle 3 · Modell (ändert Zahlen, braucht eine Entscheidung).**
1. Strukturunsicherheit der Grenzen: innere Grenze für gebundene Planeten kühler Sterne als Spanne ziehen.
2. Gesteinskurven als Spanne (Radiusmitte 1,5 bis 1,8, Massenmitte 3 bis 8); Kandidatenzahl als Bereich.
3. Strengere Einstufung bei gemessener Dichte; Literaturwerte für bekannte Ausreißer der Sammeltabelle.
4. Atmosphärennote entschärfen, beide Ranglisten gleichrangig.
5. Widersprüchliche Katalogwerte als Mischung; fehlende Exzentrizität als Verteilung.
6. 20.000 Ziehungen, Grenzfälle auch an der 50-%-Schwelle, einheitliche Formel für Erwartungswert und Robustheit.
7. **Neue Probe als Bild:** Venus, Erde und Mars mit den Messfehlern eines typischen Exoplaneten. Erste Rechnung des
   Statistik-Gutachtens: Eine Venus wäre nur zu 63 bis 75 % ausgeschlossen, also nicht „sicher“; ein Mars-Zwilling
   stünde auf Platz 3 bis 8. Das wäre der ehrlichste Akt der Story („Akt 6 · Wie sicher ist das?“).

## Nachtrag 02.12.2026 · Analyse-Dataset

`data/analyse/` (siehe README) setzt die Statistik-Befunde um, die sich ohne neue Fachannahmen lösen ließen: höhere
Rechengenauigkeit, Szenarien statt einer Gesteinsannahme, einheitliche Formeln, Herkunft und Spanne je Wert,
Datenwarnungen, Entfernung in Lichtjahren mit Fehler. Mit 20.000 Ziehungen sind es 33 statt 32 Kandidaten. Offen aus
Welle 3 bleiben die Fachfragen: Grenze für gebundene Planeten, strengere Einstufung bei gemessener Dichte,
Atmosphärennote, fehlende Exzentrizität, neue Probe mit Messfehlern.

## Offene Entscheidungen

1. Bleibt die Schwerkraft als Leitmotiv (dann als ehrliche Frage mit dem Ergebnis „folgt aus der Größe von
   Gesteinsplaneten“) oder wird die Unsicherheit das Leitmotiv?
2. Welle 3 vor oder nach der Abgabe der Challenge? Sie verschiebt Kandidatenzahl und Rangliste.
3. Umbenennung von „Chance“ und „Erwartungswert“: betrifft Text, Achsen, Shortlist, Atlas, CSV und README.

## Nicht geprüft

Echte Screenreader und Geräte, Firefox und Safari; die Literaturwerte selbst (Kopparapu, Otegi, Preprint) über die
Quellenprüfung vom 01.12. hinaus; mehrere Parameter zugleich verändert; die Datei der Veranstalter und die Regeln
der Challenge. Literaturangaben des Fachgutachtens ohne geöffnete Quelle (unter anderem zu LHS 1140 b und K2-18 b)
sind vor einem Einbau gegenzuprüfen.
