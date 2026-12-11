# dwg cli kurz erklärt: einmal skizzieren, Bericht und App bekommen

> Markdown-Fassung von [dwg-cli-einstieg.html](../dwg-cli-einstieg.html) · https://datenwgknowledgekitchen.com/dwg-cli-einstieg.html · generiert mit scripts/build_md.py — bei Abweichungen gilt die HTML-Fassung.

Kurzvorstellung · dwg cli · Stand 09.12.2026

dwg cli baut aus einer Beschreibung deiner Seiten einen Power-BI-Bericht und eine Fabric App: mit denselben Kennzahlen, demselben Layout und denselben Visuals. Skizziert wird im Browser, gemeinsam mit Claude. Geprüft wird, bevor gebaut wird.

Power-BI-Bericht und Fabric App · Kennzahlen aus dem Semantikmodell · 47 Vorlagen · Open Source, MIT-Lizenz

## Heute entsteht jede Seite zweimal

Wer einen Bericht und eine App anbietet, baut dieselbe Seite im Bericht und noch einmal in der App. Fabric Apps haben keine Berichtsoberfläche, ohne Werkzeug ist dort jede Seite Handarbeit in React.

### Ohne dwg

heute

- Die Seite im Bericht bauen, dann in der App nachbauen
- Kennzahlen und Layout laufen mit der Zeit auseinander
- Abstimmung über Screenshots und Mails
- Jede Änderung kostet doppelt

### Mit dwg

eine Beschreibung

- Eine Beschreibung der Seite, zwei Ergebnisse
- Alle Zahlen kommen aus den Measures des Semantikmodells
- Abstimmung an der Skizze, bevor gebaut wird
- Einmal ändern, Bericht und App ziehen nach

## Drei Schritte von der Idee zur fertigen Seite

Die Skizze ist kein eigener Datenbestand. Sie ist dieselbe Beschreibung, nur mit Oberfläche.

**MockupKitchen** · Skizze im Browser, Oberfläche hier englisch, Demodaten

![MockupKitchen: Skizze einer Berichtsseite mit zwei Kacheln](../talks/dwg-cli/assets/mk-sketch-en.webp)

01 · Skizzieren

### Im Browser, zusammen mit Claude

Du schiebst Kacheln und wählst Vorlagen, Claude ändert mit. Die Felder kommen aus deinem Datenmodell.

02 · Prüfen

### Vor dem Bau, nicht danach

dwg prüft Aufbau und Felder gegen das Semantikmodell. Was nicht passt, steht in Klartext da.

03 · Bauen

### Bericht und App aus derselben Datei

Ein Befehl schreibt die Seiten in das Power-BI-Projekt, ein zweiter in die Fabric App.

## Gleiche Zahlen, gleiches Bild

Dieselbe GuV mit Abweichungen, einmal in der Fabric App und einmal in Power BI. Beide Seiten stammen aus derselben Beschreibung.

**Fabric App** · GuV mit Abweichungen, Demodaten

![GuV mit Abweichungen in der Fabric App](../talks/dwg-cli/assets/app-t04b-crop.webp)

**Power BI** · dieselbe Seite als Bericht

![Dieselbe GuV als Power-BI-Bericht](../talks/dwg-cli/assets/pbi-t04b-crop.webp)

### Visuals

ChartKitchen und P&L Statement. In der App läuft derselbe Code wie in Power BI.

### Kennzahlen

Sie kommen aus dem Semantikmodell. Die App rechnet nicht selbst.

### Vorlagen

47 Seiten als Startpunkt, von Zeitreihe bis GuV und Cashflow.

### Notation

Ist, Vorjahr, Plan und Abweichung einheitlich, von IBCS inspiriert.

## Einmal beschreiben. Zweimal liefern.

Drei Wege, je nachdem, wie tief du einsteigen willst.

### Ansehen

Werkzeugseite

Schaubild, Ausgaben nach der Installation und der erste Einsatz in vier Schritten.

[Zur Werkzeugseite dwg cli](../dwg-cli.html)

### Ausprobieren

zwei Zeilen

In einer Sitzung von Claude Code, ein Klon ist nicht nötig:

```
/plugin marketplace add Losveratos/dwg-cli
/plugin install dwg@dwg-cli
```

### Einordnen

Kette

Wie Skizze, Prüfung, Bau und Governance zusammenspielen.

[Zur Fabric-App-Werkzeugkette](../fabric-app-werkzeugkette.html)

Diese Seite gibt es auch als [fünf Folien zum Durchblättern](../talks/dwg-cli/?lang=de).

dwg cli ist ein Werkzeug der Daten-WG unter MIT-Lizenz, Version 0.1.1, frühe Vorschau, und kein Produkt von Microsoft oder Anthropic. Die Visuals sind von IBCS inspiriert, nicht zertifiziert. Microsoft Fabric und Power BI sind Marken von Microsoft, Claude ist eine Marke von Anthropic, IBCS® ist eine Marke der IBCS Association. Fabric Apps sind in Preview.

---

## Weitere Fassungen dieser Seite

- HTML (maßgeblich): https://datenwgknowledgekitchen.com/dwg-cli-einstieg.html
- Englisch: [dwg-cli-einstieg_en.html](../dwg-cli-einstieg_en.html) · [dwg-cli-einstieg_en.md](dwg-cli-einstieg_en.md)
- Als Folien: https://datenwgknowledgekitchen.com/talks/dwg-cli/?lang=de
- Werkzeugseite: [dwg-cli.md](dwg-cli.md)
