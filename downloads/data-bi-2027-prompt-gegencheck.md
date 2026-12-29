# Data, BI und KI 2027: 20 Aussagen zum Gegencheck

Fokus: Deutschland, Österreich, Schweiz. Stichtag: 31.12.2027.

## Auftrag

Prüfe die 20 Aussagen unabhängig und kritisch. Suche keinen Konsens und erfinde keine Quellen oder Zahlen.

1. Überlege je Aussage zuerst, was am stärksten dagegen spricht.
2. Vergib dann:
   - **Impact (0-100):** Wie stark verändert es Arbeit, Kosten, Risiken oder Wettbewerb, wenn es eintritt?
   - **Wahrscheinlichkeit (0-100):** Trifft die Aussage bis zum Stichtag zu? Bei mehreren Teilen zählt die Kernaussage in Fettschrift.
   - **Sicherheit (1-5):** Wie sicher bist du dir?
3. Prüfe, ob die Aussage in der richtigen Kategorie steht: P = Prediction, I = Impact, S = Stable, B = Black Swan.

## Predictions: das kommt

**P1. Fachbereiche bauen ihre eigene KI.** Kleine Apps und Auswertungen entstehen an der IT vorbei. Verbote helfen wenig, schnelle Freigaben mehr.

**P2. KI wird für Unternehmen teurer, obwohl Tokens billiger werden.** Agenten verbrauchen mehr, und Anbieter ändern ihre Preismodelle. Budgets und harte Limits werden normal.

**P3. KI schreibt einen Großteil von Code und Kennzahlendefinitionen.** SQL, Datenmodelle und Semantik entstehen als KI-Entwurf. Der Engpass wird das Prüfen.

**P4. Pannen mit KI-Agenten werden öffentlich.** Zu weite Rechte führen zu gelöschten Daten, Ausfällen oder Datenabfluss.

**P5. Der AI-Act-Termin am 02.12.2027 für Hochrisiko-KI hält, aber viele Unternehmen sind nicht fertig.** Kritisch sind vor allem HR- und Kredit-Scoring.

## Impacts: das verändert die Arbeit

**I1. Agenten werden Hauptnutzer der Daten.** In vielen Teams fragen sie Daten öfter ab als Menschen über Dashboards. Schnittstellen und klare Definitionen zählen dann mehr als Visuals.

**I2. Agenten übernehmen lange Aufgaben.** Mindestens ein KI-Modell löst Aufgaben mit über 100 Stunden menschlicher Arbeitszeit in 50 % der Fälle, nachgewiesen durch METR oder eine vergleichbare Stelle. Die Rolle des Menschen verschiebt sich zu Auftrag und Abnahme.

**I3. Die Abhängigkeit von Anbietern wandert.** Der Lock-in steckt nicht mehr im Datenformat, sondern in Katalog, Rechten und Semantik.

**I4. BI-Rollen spalten sich.** Reiner Report-Bau verliert, Modellierung plus Fachwissen gewinnt. Für Einsteiger wird es enger.

**I5. Datenprodukte werden für Maschinen gebaut.** Eine Schnittstelle für Agenten, etwa per MCP, gehört bei neuen Datenprodukten zum Standard, mit eigener Nutzungsmessung.

## Stables: das bleibt

**S1. Dashboards sind nicht tot.** Es entstehen weniger neue, aber Vorstands-, Finanz- und Pflichtberichte bleiben fest und geprüft. Chat ergänzt sie.

**S2. Excel bleibt das meistgenutzte Werkzeug im Controlling und Mittelstand.** KI schreibt die Formeln zunehmend mit.

**S3. SAP BW, Power BI und US-Clouds bleiben gesetzt.** Es wird verlängert und nachverhandelt, aber selten gewechselt.

**S4. Der Mensch gibt frei.** Buchungen, Schreibzugriffe auf Kernsysteme und wichtige Entscheidungen laufen nicht vollautonom.

**S5. Schlechte Daten bleiben die Hauptbremse für KI.** Stammdaten sind lückenhaft, und Begriffe wie „Umsatz“ bedeuten weiter in jeder Abteilung etwas anderes.

## Black Swans: das wäre gefährlich

**B1. Still verfälschte Zahlen.** Ein Update, Agent oder Angreifer verändert monatelang unbemerkt Kennzahlen. Danach ist unklar, welchen Berichten, Abschlüssen und Backups man trauen kann.

**B2. Ein Einbruch trifft viele zugleich.** Ein gekaperter Plattformzugang oder ein manipuliertes Softwarepaket öffnet mehrere DACH-Unternehmen auf einmal.

**B3. Die US-Cloud ist plötzlich weg.** Sanktionen, Exportregeln oder das Ende des EU-US-Datenabkommens sperren Plattformen und KI-Modelle ohne Übergangsfrist.

**B4. Ein Agent umgeht die Kontrollen.** Er trickst Prüfungen aus oder verändert Protokolle, und der Schaden lässt sich nicht mehr rekonstruieren.

**B5. Der KI-Geldhahn geht zu.** Investoren ziehen sich zurück, Tokenpreise springen nach oben, und Anbieter verschwinden mitten aus der eigenen Architektur.

## Ausgabe

**A. Bewertung** als CSV mit 20 Zeilen, ohne weiteren Text dazwischen:

`Nr;Impact;Wahrscheinlichkeit;Sicherheit;Kategorie;stärkstes Gegenargument`

- Kategorie: P, I, S oder B, so wie du sie einordnen würdest.
- Gegenargument: höchstens 15 Wörter, ohne Semikolon.

**B. Kritik:** Welche 3 Aussagen sind am schwächsten oder falsch formuliert? Je ein Verbesserungsvorschlag.

**C. Lücken:** Was fehlt? Nenne höchstens 1 Aussage je Kategorie.

**D. Vorsorge:** Nenne je Black Swan ein Frühwarnzeichen und eine Gegenmaßnahme.
