# ChartKitchen für Deneb

62 Business-Charts aus einer Quelle, in vier Ausgaben:

| Ausgabe | Wofür | Aufruf |
| --- | --- | --- |
| Deneb-Vorlage (`vorlagen/de`, `vorlagen/en`) | Power BI mit Deneb 2, Import über „Neue Spezifikation aus Vorlage“ | `CKD.denebTemplate(id, optionen)` |
| Vega-Lite 6 | alles, was Vega-Lite liest | `CKD.vegaLite(id, optionen, daten)` |
| Vega 6 | Hosts, die reines Vega erwarten | `CKD.vega(id, optionen, vegaLite, daten)` |
| HTML | eine Datei ohne Netzzugriff, mit eigener Laufzeit | `CKD.html(id, optionen, bibliotheken, daten)` |

Zum Ausprobieren: [`deneb-bibliothek.html`](../deneb-bibliothek.html).

## Aufbau

- `src/kern.js`: Maße, Farben, Zahlenformate, Szenariofüllungen, Klickflächen
- `src/typen/`: die Diagrammtypen; `src/typen/blatt/` enthält die Typen nach den Vorlagenblättern
- `src/ausgabe.js`: Deneb, Vega-Lite, Vega und HTML
- `src/alle.js`: Laden in Node. `CKD_NUR=datei.js` lädt nur einzelne Dateien aus `blatt/`, praktisch beim Entwickeln
- `vorlagen/`, `manifest.json`: **erzeugt** von `node deneb-bibliothek/build.js`, nicht von Hand ändern

## Regeln beim Erweitern

- Positionen immer aus `width` und `height` rechnen, nie feste Pixel. Kleinste Kachel ist 240×120.
- Gerechnete Teile (Summe, „Übrige“, Spaltenköpfe) bekommen eine Klickfläche `c.decke(…)`. Sonst wählt Deneb beim
  Klick eine beliebige Quellzeile.
- Feldnamen mit Sonderzeichen nie in `field` oder `groupby` schreiben, sondern über `c.feld(rolle)` lesen.
- Beispieldaten ohne Zeilen, in denen jede Kennzahl leer ist. Power BI entfernt solche Zeilen aus der Abfrage, außer
  „Elemente ohne Daten anzeigen“ ist am Feld eingeschaltet (`regeln` prüft das).
- Texte in Deutsch und Englisch. Notation nach dem Skill `ibcs-charts`, IBCS nur als Bezug nennen.

## Übergabe an den Chart-Builder

`src/uebergabe.js` verbindet Galerie und `business-chart-builder.html` in beide Richtungen: `zurBibliothek(cfg)` und
`zumBuilder(id, felder, optionen, zeilen)`. Die Daten stehen gepackt im Link (`#typ&d=…` und `#s=…`). Die Datei gehört
nicht zu den Vorlagen. Wer im Builder einen Diagrammtyp ergänzt oder hier einen Typ umbenennt, pflegt dort die
Zuordnung, `test/uebergabe.js` prüft Namen, Werte und Vorzeichen.

## Prüfen

```
node deneb-bibliothek/build.js
node deneb-bibliothek/test/pruefen.js schema|regeln|zahlen|formate|raender|flaechen [--typ a,b]
node deneb-bibliothek/test/klick.js [--typ a,b]
node deneb-bibliothek/test/uebergabe.js
node deneb-bibliothek/test/pbip.js ZIELORDNER [de|en]
```

Playwright wird global gesucht oder über die Umgebungsvariable `PW` angegeben. `zahlen` rechnet Beschriftungen aus
Zufallsdaten unabhängig nach, `klick` bildet Denebs Auswahlregel nach, `pbip` schreibt ein Testprojekt für Power BI Desktop.
