# MockupKitchen · Prüfungen

Ein Befehl prüft alles, lokal und in GitHub Actions (`.github/workflows/mockup-tests.yml`):

```bash
node scripts/mockup-check.js            # Standard: alle Stufen außer den langen
node scripts/mockup-check.js --ci       # wie in der CI: Skill schnell (sobald es --fast gibt), Live --fast, ohne pbir
node scripts/mockup-check.js --full     # zusätzlich mockup-live lang (Testbed, rund 90 min) und model_ops
node scripts/mockup-check.js --group node      # nur node, python oder browser (auch kommagetrennt)
node scripts/mockup-check.js smoke e2e  # nur Stufen mit diesem Namensteil
node scripts/mockup-check.js --list     # Stufen zeigen
```

`node tests/mockup/run-all.js` ist derselbe Runner. Exit-Code 0 nur, wenn jede Stufe grün ist. Die Zusammenfassung
steht zusätzlich in `tests/mockup/.artifacts/check-summary.json`.

## Stufen

| Gruppe | Stufe | Inhalt | Dauer lokal |
|---|---|---|---|
| node | `version` | `MK_VERSION`, alle `?v=`-Stempel gleich, Abschnitt zur Version mit Text (CHANGELOG.md oder README), DE/EN-Schlüssel und Platzhalter gleich, jeder `data-i18n`-Schlüssel vorhanden | unter 1 s |
| node | `release` | `scripts/mockup-release.js` an einer Kopie (Probelauf, Stempel, README-Kopf, „Unveröffentlicht“ und Gerüst im CHANGELOG, Fehler) | 1 s |
| node | je `assets/mockup/*-test.js` | Einheiten der Module | je unter 1 s |
| python | `skill` | `.claude/skills/mockup-to-powerbi/tests/run_tests.py` | 1 bis 3 min |
| python | `live --fast`, `live page_order` | `mockup-live/tests/` ohne pbir und Testbed | 1 bis 2 min |
| browser | `smoke` | Einstieg, Assistent bis Anlegen, Export Power BI (DE) und App (EN, Handy), ZIP, Einstieg direkt, Weiterarbeiten, Sprachwechsel; keine Konsolenfehler, keine 404, nichts von fremden Servern, keine rohen i18n-Schlüssel | rund 1 min |
| browser | `e2e-pbir` | Export aus dem Browser, dann `mockup_to_pbir.py --validate` und `--plan`: Dateien vollständig, Hash gleich, jede Kachel im Sollbild mit identischem Rechteck; mit pbir im PATH zusätzlich `pbir batch validate` | rund 2 min |
| browser | `tmdl-import` | TMDL-Ordner und TMDL-Skript als Einzeldatei (Dateiauswahl und Ablagefläche) aus `tmdl.fixtures/`: dasselbe Modell, Beschreibungen, mehrzeilige DAX, DAX in Dreifach-Backticks, `formatStringDefinition`, Modellname und Nachfrage | 5 s |
| browser | `dwg-bridge` | Rundlauf mit der dwg cli (`dwg-bridge.js`, dwg-Server per `page.route`): ohne `?dwg=` unverändert; mit Parameter Stand laden, kein Einstieg, Token aus der Adresszeile, Knopf DE/EN, Neuladen ohne zweiten Abruf, POST mit Spec und Arbeitsdatei, Toast; live: Entwurf an dwg, Stand des Agenten übernommen und rückgängig; fremde Adressen und kurzes Token abgelehnt; dwg beendet | rund 15 s |
| browser | `standards` | „Bestehendes Projekt“ und „In DatenWG-Standards bringen“ am Testprojekt Altbericht und an Fabric Apps; scheitert das Übernehmen, bleibt der Entwurf | rund 5 s |
| browser | `load-safety` | Laden kaputter oder feindlicher Stände (Arbeitsdatei, dwg-Stand, Autosave): heilen, ablehnen, kein Skript aus Kundentexten | rund 10 s |
| browser | `contract` | add-only-Vertrag Ende zu Ende: Export, Skill und dwg legen nur neue Seiten an, der Bestand bleibt | rund 1 min |
| browser | `csp` | Content Security Policy der Seite, des Standalone-Builds und der Claude-App: keine Verstöße in allen Dialogen | rund 15 s |
| browser | `perf` | Rückgängig, Ziehen, Autosave und Einlesen großer Dateien in Grenzen | rund 15 s |
| browser | `ui-hooks` | Haken für die Claude-App (`data-mk-priv`, Tour, `mk:select`), Live schreibt `meta.addOnly` richtig | rund 10 s |
| browser | `standalone` | `build_mockup_standalone.py`, dann offline über `file://`: keine Anfrage, Schriften, Titel, Version | 15 s |
| browser | `claude-app` | Claude-App mit nachgebautem `window.claude`: Projekt öffnen, Plan, Deploy, Fabric holen, Rechte, Datenschutz | rund 30 s |

Jede Suite läuft auch allein, z. B. `node tests/mockup/smoke.test.js` (`--headed` zeigt den Browser).
Exporte und Bilder landen unter `tests/mockup/.artifacts/` (gitignoriert, in der CI als Artefakt).

## Voraussetzungen

Node ab 18, Python 3 (`PYTHON` setzen, falls nicht im PATH), für den Browser Playwright mit Chromium
(`npm i -g playwright && npx playwright install chromium`; gesucht wird wie in `tests/rechner/lib/harness.js`).
Optional `jsonschema` und `pillow` für Python, `pbir` für die Batch-Prüfung.

## Release

```bash
node scripts/mockup-release.js 0.14.0 --dry-run   # zeigen
node scripts/mockup-release.js 0.14.0             # MK_VERSION, alle Stempel, README-Kopf, dann Runner
```

Stempel: heutiges Datum plus nächster Buchstabe (`20261201q` wird `20261201r`, neuer Tag beginnt bei `a`).
Fehlt der README-Abschnitt zur Version, fügt das Skript ein Gerüst ein und endet mit Exit 3; die Stufe
`version` bleibt rot, bis der Text drinsteht.
