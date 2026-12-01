# Vertrag MockupKitchen 1.0 · specVersion 4

Gemeinsame Golden-Specs für die drei Stellen, die `mockup-spec.json` lesen oder schreiben: MockupKitchen
(`assets/mockup/export.js`), Skill `mockup-to-powerbi` (PBIP) und dwg cli (`dwg mockup import`, Fabric App).

| Datei | Zweck |
|---|---|
| `contract.fixtures/<Szenario>.mockup-spec.json` | echter Export aus dem Tool, `exportedAt` und `meta.version` fest gesetzt (zählen nicht zum Hash) |
| `contract.fixtures/<Szenario>.pbir-visuals.json` | pbir-Visuals des Tools je Seite (nur Ziel Power BI), für den Paritätstest im Skill |
| `contract.generate.js` | erzeugt die Fixtures per Playwright aus dem Tool; `--check` vergleicht nur |
| `contract.test.js` | ein Befehl: Export = Fixtures, dann `--validate` und `--plan` im Skill |

Schema und Feldverzeichnis: `.claude/skills/mockup-to-powerbi/references/mockup-spec.schema.json` und
`references/spec-format.md` (Abschnitte „specVersion 4“ und „Feldverzeichnis“).

## Szenarien

| Szenario | Ziel | Format | deckt ab |
|---|---|---|---|
| `pbi-quer-ansichten-wechsel` | Power BI | 1920 × 1080 | ohne Pixelraster (freie Verteilung), Ansichten (`viewGroup`), Visual-Wechsel (Tabelle nativ, Balken ChartKitchen), zwei Slicer, zwei gespeicherte Filter mit Chip-Zeile |
| `pbi-handy` | Power BI | 1080 × 1920 | Handy-Vorlage, Tab-Leiste, Raster |
| `app-quer-burger` | Fabric App | 1920 × 1080 | Seiten und Filter im Burger, Raster, gespeicherter Filter mit Chip-Zeile |
| `app-handy-chips-aus` | Fabric App | 1080 × 1920 | Tabs, Burger-Filter, zwei gespeicherte Filter, Chip-Zeile aus (`zones.chips.on: false`, `app.shell.chipRow: false`) |
| `pbi-raster-frei-en` | Power BI | 1920 × 1080 | Raster, Seite frei (`pages[].pixelFree`), Kachel frei (`visuals[].pixelFree`), Chip-Zeile aus, Sprache EN |

## Regeln

- Schema ist die einzige Quelle; geschlossen, eigene Schlüssel nur mit `x-`.
- Leser nehmen 3 und 4 an (3 wird auf 4 gehoben, gleiche Felder) und lehnen 5 und höher ab.
- `specHash` umfasst ab v4 auch Ansichten und Visual-Wechsel, JS und Python rechnen gleich.
- In 4.x kommen nur optionale Felder dazu: erst Schema, dann Feldverzeichnis, dann `export.js`, dann Fixtures neu
  erzeugen (`node tests/mockup/contract.generate.js`) und den Diff prüfen.

## Für dwg (Welle 3a)

Die Fixtures 1:1 nach `mockup/test` übernehmen (z. B. per `dwg mockup build`), `meta.specVersion` vor dem Konverter
selbst prüfen (3 und 4 lesen, ab 5 abbrechen) und je Fixture `mockup import` plus `lint` laufen lassen.
