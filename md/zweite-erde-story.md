# Zweite Erde gesucht: 6.470 Planeten im Test

> 6.470 bestätigte Exoplaneten aus dem NASA Exoplanet Archive, geprüft an sechs Ausschlussgrenzen. Ein Monte-Carlo-Modell zeigt, wie sicher jedes Urteil ist: 6.152 Planeten sind sicher ausgeschlossen, 33 sind nicht ausgeschlossen. Zu hohe Schwerkraft ist fast nie der Grund.

- **Quelle:** https://datenwgknowledgekitchen.com/zweite-erde-story.html
- **Autor:** Michael Tenner · Daten-WG Knowledge Kitchen
- **Extrahiert aus:** `zweite-erde-story.html` (Text aus `zweite-erde/story_template.html`, Zahlen aus `zweite-erde/data/story_data.json`) · Stand 2026-12
- **Zitierhinweis:** Michael Tenner, Daten-WG Knowledge Kitchen, https://datenwgknowledgekitchen.com/zweite-erde-story.html. Abruf mit Datum angeben. Weiterverwendung mit Quellenangabe erwünscht.
- **Hinweis für Agenten:** Diese Markdown-Fassung fasst die Story zusammen. Das Planeten-Sieb (jeder Planet ein Punkt, sortierbar in Fächer, bis zur Liste), die Shortlist als Karten, der Planeten-Atlas und alle Grafiken gibt es nur in der HTML-Fassung. Das Sieb steht auch als eigene Seite unter https://datenwgknowledgekitchen.com/zweite-erde-analyse.html.
- **Datengrundlage:** NASA Exoplanet Archive, Tabelle „Planetary Systems Composite Parameters“ (DOI 10.26133/NEA13), Stichtag 15. November 2026, abgerufen am 01.12.2026. Das Archiv führte an diesem Tag 6.473 Planeten, 3 davon sind erst nach dem Stichtag erschienen und bleiben außen vor.
- **Anlass:** Runde 2 der Power BI Dataviz World Champs 2027 mit dem Thema „Find Us a Second Earth!“. Die Datei der Veranstalter lag nicht vor; dieselbe Quelle wurde selbst abgerufen, einzelne Werte können abweichen.

## Kennzahlen

| Kennzahl | Wert |
|---|---|
| Bestätigte Planeten im Test | 6.470 |
| sicher ausgeschlossen | 6.152 |
| eher nicht | 138 |
| nicht bewertbar | 147 |
| nicht ausgeschlossen (Kandidaten) | 33 |
| Shortlist | 13 |
| Ziehungen im Unsicherheitsmodell | 4.000 |
| nächster Kandidat | 4,2 Lichtjahre entfernt |

„Sicher ausgeschlossen“ bezieht sich auf den Messfehler, nicht auf die Grenzen selbst: Auch bei Fehlern in den Messwerten bleibt der Planet draußen. Ein Kandidat ist „nicht ausgeschlossen“, nicht „bewohnbar“. Die „Chance“ im Modell ist der Anteil der Fassungen ohne Ausschluss, keine Wahrscheinlichkeit für Bewohnbarkeit.

## Die sechs Ausschlussgrenzen

| Kriterium | Grenze | sicher verletzt | einziger Grund |
|---|---|---|---|
| zu heiß | mittlere Einstrahlung über der Grenze „Recent Venus“ | 5.343 | 2.582 |
| kein fester Boden | über 3 Erdradien, über 25 Erdmassen oder bei gemessener Dichte unter 2,8 g/cm³ und über 1,8 Erdradien | 2.514 | 145 |
| Schwerkraft | über 4 g | 530 | 0 |
| Stern | Pulsar, Weißer Zwerg, Riese oder Unterriese; Sterntemperatur über 7200 K oder unter 2300 K | 420 | 7 |
| zu kalt | mittlere Einstrahlung unter der Grenze „Early Mars“ | 358 | 20 |
| luftlos | Einstrahlung über dem Zehnfachen der „Cosmic Shoreline“ | 271 | 0 |

Ein Planet kann mehrere Grenzen verletzen. „Einziger Grund“ heißt: dieses Kriterium ist sicher verletzt, jedes andere zu weniger als 50 %.

## Was die Story zeigt

- **Das Sieb.** Von den Planeten, die sich ins Bild zeichnen lassen, bleiben nach „zu heiß“ 1.127 übrig, nach „kein fester Boden“ 364, nach allen Grenzen 318. Im Sieb zählt jeder Planet nur einmal, bei der ersten Grenze in der Reihenfolge zu heiß, kein fester Boden, zu kalt, Stern, Schwerkraft, luftlos.
- **Schwerkraft ist fast nie der Grund.** Von den 530 Planeten mit sicher mehr als 4 g sind fast alle Gasriesen oder Braune Zwerge. Kein einziger Planet scheitert allein an der Schwerkraft. Kein Planet, der sicher Gestein ist, liegt sicher über 4 g.
- **Was der Katalog sieht.** Transit- und Radialgeschwindigkeitsmessungen finden bevorzugt große, heiße, sternnahe Planeten. Der hohe Anteil „zu heiß“ beschreibt den Katalog, nicht die Milchstraße.
- **33 Kandidaten.** Fast alle kreisen um rote Zwerge. Nur 5 haben gemessenen Radius und gemessene Masse, bei den übrigen ist die Schwerkraft eine Schätzung mit breiter Spanne.
- **Rangliste.** Eine Bewertung aus fünf Teilnoten (Klima, Atmosphäre, Schwerkraft, Bahn, Stern) als gewichtetes geometrisches Mittel. Vorn liegen TOI-700 d, LHS 1140 b, Wolf 1069 b, GJ 1061 d und GJ 1002 c. Eine offene Frage, die Atmosphärennote, stützt sich auf einen Preprint (Belegstufe C); deshalb gibt es die Rangliste auch ohne sie.
- **Shortlist.** Die Karten zeigen Chance, Qualität mit Spanne und die fünf Teilnoten. Voreingestellt ist der Vorschlag, bei dem das Sieb endet: Stufe A und ein Erwartungswert von mindestens 50 auch in der ungünstigsten der sechs Rechnungen, das sind 13 Planeten.

## Grenzen der Analyse

- Die Auswahl im Katalog ist verzerrt, sie bildet nicht die Galaxis ab.
- Die 95-%-Schwelle, die Gewichte und die Kurven sind Festlegungen und stehen offen in den Annahmen.
- Unplausible Katalogwerte (Dichte über 20 g/cm³ bei unter 100 Erdmassen) bleiben aus den Schwerkraft-Auswertungen heraus.
- Es wurde keine zweite Erde gefunden. Die Story sagt, wo Menschen sicher nicht leben können und was nicht ausgeschlossen ist.

## Reproduzierbarkeit

Pipeline und Annahmen liegen im Repo unter [zweite-erde/](https://github.com/Losveratos/PowerBI-Kitchen-/tree/main/zweite-erde). Der Power-BI-Bericht zur Story (fünf Seiten, nur eingebaute Visuals) liegt dort unter `powerbi/`.
