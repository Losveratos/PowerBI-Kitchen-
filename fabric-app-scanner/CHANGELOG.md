# Änderungen an fabscan

## Unveröffentlicht

Aus dem UX-Review vom 03.12.2026 (Paket 1). Version und Website bleiben bei 0.8.1, bis die Freigabe kommt.

### Achtung: geändertes Verhalten

- **Exit-Code 2 bei fehlenden Pfaden.** `fabscan --config DATEI` und `fabscan --models ORDNER` brechen jetzt mit
  einer Zeile auf stderr und Exit-Code 2 ab, wenn die Datei oder der Ordner fehlt. Bisher lief der Scan still ohne
  sie weiter, mit Exit-Code 0, und Themen erschienen als „nicht prüfbar“, ohne dass ein Hinweis den Grund nannte.
  Wer solche Aufrufe in CI hat, sieht den Lauf jetzt rot. Das gilt auch für `fabscan fetch --config`.
- **Unbekannte Regel-IDs unter `severity` wirken nicht mehr** und stehen nicht mehr unter `settings` in
  `befunde.json` und im Kopf des Berichts. Bisher wurden sie still übernommen, ohne je zu greifen.
- **Kopf des Berichts und erste Zeile von `zusammenfassung.md`.** Die Kacheln „kritisch“ und „zu prüfen“ zählten
  Befunde nach Schwere, die Ampel zählt Themen; so stand „0 kritisch“ über einem roten Kreuz. Kacheln und Zählsatz
  zählen jetzt wie die Ampel: je App die schlechteste Themenfarbe. Wer die Zeile „N Apps geprüft · N kritisch · …“
  aus `zusammenfassung.md` ausgewertet hat, nimmt stattdessen `themes` aus `befunde.json`.

### Neu

- Unter dem Titel ein Zählsatz je Themenfarbe, etwa „2 von 7 Apps haben mindestens ein rotes Thema (✗), 4 weitere
  haben ein gelbes (⚠), 1 weitere ist in mindestens einem Thema nicht prüfbar (?), 0 sind in allen Themen
  unauffällig (✓)“, dazu die Zahl akzeptierter und abgelaufener Ausnahmen. Keine Gesamtnote, kein Freigabe-Urteil.
- Abgelaufene Ausnahmen und Ausnahmen ohne Treffer: eine Zeile auf stderr nach dem Lauf (auch mit `-q`) und ein
  Abschnitt „Ausnahmen“ in `zusammenfassung.md`, jeweils mit IDs bzw. Regeln. `befunde.json` führt die abgelaufenen
  zusätzlich unter `ausnahmen.abgelaufene`.
- Hinweise mit Vorschlag für unbekannte Schlüssel in der Ausnahmen-Datei (etwa `exceptions` statt `ausnahmen`,
  `reason` statt `begruendung`) und in `fabscan.json` (etwa `modells`), für unbekannte Regel-IDs unter `severity`
  (geprüft gegen die Regelliste `texts.RULE_IDS`) und für Pfade unter `models`, die es nicht gibt.

### Behoben

- Code-Links im Bericht führten bei Läufen unter Windows auf 404, weil Rückstriche als `%5C` in der Adresse standen.
  Pfade werden vor dem Verlinken und in der Anzeige auf Schrägstriche gebracht.
