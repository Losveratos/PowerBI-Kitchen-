# MockupKitchen · Fahrplan zur Version 1.0

Stand 30.11.2026, geprüft auf main 4170802 (0.12.1). Grundlage sind vier Prüfungen: Spec-Vertrag mit echten Läufen
durch beide Ausgänge, Abgleich der Reviews vom 18.09., 25.09. und 09.10. mit dem Code, Bedienprobe mit drei Rollen
in DE und EN (Playwright, 8 Läufe), Governance, Doku und Tests. Die ausführlichen Befunde liegen außerhalb des Repos
in den Notizen der Admin-Session (`mk-10-pruefung/befund-*.md`).

## Einschätzung

1.0 ist realistisch erreichbar: der Kern trägt (45 von 45 Kacheln landen mit Toleranz 0 im Power-BI-Baustein,
Handy-Spec 10 von 10 pixelgleich in dwg, alle Suiten grün bis auf einen rechnerabhängigen Live-Test), es fehlen vor
allem ein eingefrorener Vertrag, ein paar Exportfehler, Feinschliff der Bedienung und eine Doku auf heutigem Stand.
Mit vier Wellen und zwei Abnahmeterminen bei Michael (Power BI Desktop, Fabric) ist Mitte Dezember 2026 (KW 51)
machbar. Größtes Risiko ist der Vertrag über drei Stellen (Tool, Skill, dwg), die parallel weiterwachsen und bisher
nur in Dateien, nie gemeinsam in Desktop und Fabric abgenommen wurden.

## Prüfstand je Kriterium

| Nr | Kriterium | Stand | Kern |
|---|---|---|---|
| 1 | Beide Ausgänge, Quer und Handy | gelb | Skill: Quer läuft durch, Handy bricht an `navPosition` tabs ab (in Arbeit). dwg: alle fünf Testspecs laufen, `dwg lint` 0/0/0. Desktop und Fabric nicht geprüft |
| 2 | Spec-Vertrag stabil | rot | specVersion 3, Schema offen, Felder aus 0.8 bis 0.12.1 fehlen in Schema und Doku, `pixelFree` und `chips.on` werden nicht exportiert, gespeicherte Filter gehen bei Chip-Zeile aus verloren |
| 3 | Alte Reviews | gelb | 18.09.: 43 erledigt, 14 teilweise, 11 offen. 25.09.: 44/18/0, 1 überholt. 09.10.: 20/15/20, 1 überholt, 1 unklar |
| 4 | Leichte Bedienung | gelb | Assistent klar (12 Klicks), keine Konsolenfehler. Export bleibt beim Ziel App auf Power BI, Raster aus/an nicht umkehrbar, Einfach-Modus spart wenig in Seite, Zonen, Kachelfenster |
| 5 | Design-System, Governance | gelb | Tool und Post laden nichts Fremdes. Verstoß: `mockup-live/prototype/live-ux.html` lädt Google Fonts und ist live. `datenschutz.html` nennt 4 von 13 Speicherorten. Standalone ohne Schriften und Footer |
| 6 | Doku, Außenauftritt | rot | Post, Feed, LinkedIn, Meta-Description auf 0.4; README ist Bau-Log (specVersion 2); Hilfe-Dialog Stand 0.4, Tour Stand 0.8 |
| 7 | Tests | gelb | Node-Suiten und Skill grün (7 846 + 1 254 + 88 + 56 + 48 + 37 + 30, Skill 635). Kein Sammel-Runner, keine CI, kein Ende-zu-Ende, kein Test für `export.js`/`app.js` |

## Spec-Vertrag heute

| Feld | Export | Schema | spec-format.md | Skill baut | dwg liest |
|---|---|---|---|---|---|
| Kern: meta, canvas, zones, pages, visuals mit rect, cell, roles | ja | ja | ja | ja | ja |
| `chartKitchenProps`, `customVisualProps`, `visualTemplate` (0.11) | ja | ja | ja | ja | ja (über Konverter) |
| `canvas.base`, `canvas.form`, `navPosition` tabs/burger | ja | nein | nein | nein (in Arbeit) | ja |
| `pages[].viewGroup/viewLabel/views` (0.8.0) | ja | nein | nein | nein | ja |
| `visuals[].alternatives/switchLabel/switchIndex` (0.8.1) | ja | nein | nein | nein | teils (`switchIndex` still weg) |
| `zones.chips.views` | nur mit sichtbarer Chip-Zeile | ja | ja | nur Hinweis | ja |
| `chrome.chips.on`, `page.pixelFree`, `leaf.pixelFree` (0.12.1) | nein | nein | nein | nein | nein |
| `app.shell.*` | ja | teils | teils | nein | ja |
| `interaction`, `samples` | ja | ja | ja | nur im Brief | nein |

Versionen: Export `specVersion 3`, Schema erlaubt 1 bis 3, Skill lehnt 4 ab (Fixture `v4-zukunft.json`), dwg prüft
die Version nicht selbst, `meta.version` prüft niemand. `specHash` stimmt in JS und Python überein, enthält aber
Ansichten und Visual-Wechsel nicht.

**Empfehlung:** 1.0 kommt mit **specVersion 4** und eingefrorenem Vertrag. Regeln: Schema ist die einzige Quelle und
geschlossen (`additionalProperties: false`, Erweiterungen nur unter `x-`); ein Test prüft, dass `spec-format.md` jedes
Schemafeld nennt; Skill liest 3 und 4 (Upgrade 3 nach 4) und lehnt 5 ab; dwg prüft die Version selbst; dieselben
Golden-Specs liegen im Skill und in dwg; in 4.x kommen nur optionale Felder dazu.

## Muss für 1.0

| Nr | Punkt | Aufwand | Dateien | Welle |
|---|---|---|---|---|
| M1 | Gespeicherte Filter auch bei Chip-Zeile aus exportieren (heute fällt `zones.chips` weg, `export.js:178`; Kommentar `app.js:876` sagt das Gegenteil) | klein | export.js | 1a |
| M2 | `pixelFree` je Seite und Kachel exportieren, `canvas.pixel.exact` je Seite statt global | klein | export.js | 1a |
| M3 | Export nach Ziel: beim Ziel App Prompt, Reiter, `meta.skill` und Text auf `dwg mockup import`; „Datei herunterladen“ eindeutig (heute lädt es `claude-prompt.txt`) | mittel | export.js, i18n.js, mockup-kitchen.html (Exportdialog) | 1a |
| M4 | Skill: `navPosition` tabs/burger und Handy | in Arbeit | Schema, mockup_spec.py, mockup_to_pbir.py | 0 |
| M5 | specVersion 4 mit eingefrorenem Vertrag (siehe oben): alle Felder aus der Tabelle ins Schema, Schema schließen, Hash-Kern mit viewGroup und alternatives, Upgrade 3 nach 4, Fixture `v5-zukunft`, Vertragstest per Playwright (fünf Szenarien erzeugen, gegen Schema und `--validate/--plan` prüfen) | mittel | Schema, spec-format.md, mockup_spec.py, mockup_to_pbir.py, Skill-Tests, export.js (nur `SPEC_VERSION`), neu `tests/mockup/contract.*` | 2a |
| M6 | dwg auf v4: eigene Versionsprüfung, Golden-Specs als Fixtures, Vendor (`gridcheck.js` u. a.) auf 1.0 heben, `mockup build --check` in die CI, Doku von „bis 0.9“ auf v4 | mittel | dwg-cli: mockup/lib/import.mjs, mockup/vendor, mockup/test, docs, skill/dwg | 3a |
| M7 | Pixelraster: Aus und wieder An ist umkehrbar (heute bis 9 px Versatz) oder meldet klar, was sich ändert. Entscheidung dazu: Raster als Vorgabe auch für Power BI, weil der freie Modus weiter rundet und der Check trotzdem ✓ zeigt (Review B18 bis B22, B31) | mittel | app.js, gridcheck.js | 1b |
| M8 | Vorlage auf einer Seite tauscht nach `confirm` das Demo-Modell und bricht andere Seiten (8× `FIELD_NOT_IN_MODEL`). Eigener Dialog mit Folgen, die zwei GuV-Modelle eindeutig benennen | klein | templates-visuals.js, catalog.js, demo-models-extra.js, app.js | 1b |
| M9 | Start-Assistent erzeugt keine Exportwarnungen (Textkacheln mit Platzhaltertext statt leer) | klein | setup-wizard.js | 1b |
| M10 | Kopfzeile bei 1440 px mit „Alle Optionen“ einzeilig, „Export“ nie umgebrochen | klein | appmode.js | 1b |
| M11 | Governance: `live-ux.html` ohne Google Fonts oder `mockup-live/prototype/` per `_config.yml` von Pages ausnehmen; `datenschutz.html` um alle Speicherorte ergänzen (localStorage `tour.v1`, `wizard.v1`, `vtpl.v1`, `simple.v1`, `live*`, sessionStorage, IndexedDB `mockupkitchen-live`, Schreibzugriff in `<PBIP>/mockup/`) | klein | mockup-live/prototype/live-ux.html, _config.yml, datenschutz.html | 1c |
| M12 | Standalone wirklich eigenständig: Schriften eingebettet, Footer und Favicon ohne relative Links, Titel „(Standalone)“ bleibt stehen | klein | scripts/build_mockup_standalone.py | 1c |
| M13 | Tests: Sammel-Runner für alle Suiten in einem Befehl, Playwright-Rauchtest im Repo, Versions- und DE/EN-Check, CI-Workflow für MockupKitchen | mittel | neu tests/mockup/run-all.js, smoke.test.js, scripts/mockup-check.js, .github/workflows/mockup-tests.yml | 2b |
| M14 | Doku 1.0: Nutzerdoku statt Bau-Log (Changelog in eigene Datei), Hilfe-Dialog DE/EN, Tour-Texte passend zur Oberfläche (◎ als „Tour“ beschriften, „+ teilt“ korrigieren), Panel „Über“ mit Version, Lizenz, Speicherort und Grenzen (pbir nur nicht-kommerziell, te Preview, Live nur Chromium) | mittel | assets/mockup/README.md, neu CHANGELOG.md, mockup-kitchen.html, i18n.js, tour.js | 3b |
| M15 | Außenauftritt: 1.0-Post mit Cover, Feed-Eintrag, LinkedIn-Text, Meta-Description und ld+json, `STATUS.md`, Haupt-README | mittel | mockupkitchen-post.html, assets/start/feed-data.js, assets/start/covers/, blog/mockupkitchen-linkedin.md, STATUS.md, README.md | 3c |
| M16 | Abnahme Ende zu Ende, einmal real und protokolliert: Export nach Skill nach Testbed-PBIP, `pbir validate`, Desktop öffnen, `mockup_verify.py` mit Toleranz 0; Export nach `dwg mockup import` nach App-Build und Deploy in Fabric; je Querformat und Handy | mittel | Abnahmeprotokoll `assets/mockup/ABNAHME-1.0.md` | 4 |

## Sollte

| Nr | Punkt | Aufwand | Dateien |
|---|---|---|---|
| S1 | Export-Warnungen anklickbar (springen zur Kachel), Kachel per Titel statt Typ und Koordinate nennen; Plural „{n} neue Felder“; Export-Spec öffnen meldet heute nur „kein Mockup“ | mittel | export.js, i18n.js |
| S2 | ZIP statt Einzeldownloads | mittel | export.js |
| S3 | Restliche `confirm()`/`prompt()` durch eigene Dialoge ersetzen (8 in app.js, je 1 in export.js und templates-visuals.js, 4 `prompt`) | mittel | app.js, export.js, templates-visuals.js |
| S4 | Leere gespeicherte Filter warnen | klein | export.js |
| S5 | Barrierefreiheit: ARIA-Tabs im Inspector, Labels für Feldsuche, Projektname, Demo-Auswahl, ◎ und EN, Pfeiltasten in Radiogruppen des Assistenten, Fokus nach Esc zurück, „+“-Knöpfe mit kurzen Labels | klein bis mittel | mockup-kitchen.html, setup-wizard.js, app.js |
| S6 | Einfach-Modus konsequent: Kachelfenster kürzen, Schalter „Einfach / Alle Optionen“, Pixelraster beim Ziel App auch im Einfach-Modus | mittel | app.js, appmode.js |
| S7 | Power BI: gespeicherte Filter, Ansichten, Visual-Wechsel als Lesezeichen bauen oder bewusst nur dokumentieren (Entscheidung Michael) | mittel bis groß | mockup_to_pbir.py, SKILL.md |
| S8 | Skill-Kleinigkeiten: `model-todos.md` mit te-Syntax `-p`, Formatwunsch und DAX-Kommentar (R15); Validator prüft `toPageId`, Rechtecke, Überlappung (R19); Paritätstest Slicer-Geometrie JS gegen Python | klein | mockup_to_pbir.py, mockup_spec.py |
| S9 | Kerntests für `export.js` und `app.js` (Layout, Undo, Migration alter Stände) | groß | neu export-test.js, app-core-test.js |
| S10 | Release-Skript setzt `MK_VERSION` und `?v=`-Stempel in einem Schritt | klein | neu scripts/mockup-release.* |
| S11 | Live-Teil als Beta kennzeichnen; Doctor-Test hermetisch, abgelaufenes te rot statt gelb, Suite in schnell (unter 2 min) und lang (heute 88 min) teilen | klein | mockup-live/tests/run_tests.py, mockup-live/agent/ |
| S12 | Kleinere Review-Reste: dunkler Kachelgrund im Export (R14), versteckte Felder in Liste und Suche (R11), Tabelle für neue Felder abfragen (R12), toter Dark-Mode-Schalter weg, Fußzeile ohne festes Datum (E17) | klein | export.js, app.js, mockup-kitchen.html, i18n.js |
| S13 | Sichtbarkeit: IBCS-inspired Templates im Vorlagendialog an, App-Tour direkt startbar, dwg-Hinweis im Reiter Zonen aktualisieren | klein | templates-visuals.js, tour.js, appmode.js |
| S14 | Skizzenwerte je Projekt fest (Seed), damit PNG-Export reproduzierbar ist; Dateiname `WORKSHOP-DOKU.md` in EN | klein | sketches.js, render-png.js, export.js |

## Später

| Punkt | Aufwand |
|---|---|
| Szenario als Objekt (AC/BU/PY, VP), Kennzahl-Vertrag mit festen Filtern | groß |
| Round-Trip: PBIR-Import mit Knopf statt nur über `?live=1` | mittel |
| TMDL-Import vollständig: Calculation Groups, Feldparameter, Hierarchien, Beziehungen, Anzeigeordner | mittel |
| Drill-through mit wählbarem Feld, getrennt vom Seitenwechsel | mittel |
| Vorlagenbibliothek mit Rollen-Mapping, Mockup-Bibliothek, zuletzt bearbeitete Projekte | groß |
| Stände vergleichen mit Berichtskopf, `mockup_diff.py`, Export ohne Browser | mittel |
| Befehlspalette, geführter Workshop-Modus, Abnahme-Ansicht in der Präsentation, Zustände je Kachel | groß |
| Teilen per Link, Feldliste aus dem Workspace (fab), MCP-Kapselung | mittel bis groß |
| Demo-Feldnamen auf Deutsch, Druck-Stylesheet, Filter je Seite, x/y/w/h direkt editierbar | klein bis mittel |
| Kleinkram aus der Bedienprobe: Präsentations-Toast nach Esc, Seitenreiter „Drill Drill“ | klein |

## Wellen und Sessions

Regel für alle Wellen: Sessions setzen **keinen** `?v=`-Stempel und keine `MK_VERSION`; das macht die Admin-Session
beim Mergen einmal je Welle. Sonst kollidiert jede Session in `mockup-kitchen.html` und `app.js`.

| Welle | Session | Punkte | Dateien (exklusiv in der Welle) | Voraussetzung |
|---|---|---|---|---|
| 0 | Skill tabs/burger, Handy (läuft) | M4 | Skill: Schema, spec-format.md, mockup_spec.py, mockup_to_pbir.py, Tests | keine |
| 1a | Export und Ziel | M1, M2, M3, S1, S2, S4 | export.js, i18n.js, mockup-kitchen.html | keine |
| 1b | Bedienung leicht | M7, M8, M9, M10, S5 (Assistent, app.js), S6, S13 | app.js, appmode.js, setup-wizard.js, gridcheck.js, templates-visuals.js, catalog.js, demo-models-extra.js, i18n-app.js, tour.js | keine |
| 1c | Governance und Standalone | M11, M12, S11 | mockup-live/, _config.yml, datenschutz.html, scripts/build_mockup_standalone.py | keine |
| 2a | specVersion 4 | M5, S7 (Entscheidung vorher), S8 | Skill komplett, export.js (nur Konstante), tests/mockup/contract.* | Welle 0 und 1a gemergt |
| 2b | Tests und CI | M13, S10 | tests/mockup/ (ohne contract.*), scripts/mockup-check.js, scripts/mockup-release.*, .github/workflows/mockup-tests.yml | Welle 1 gemergt |
| 3a | dwg auf v4 | M6 | nur dwg-cli-Repo | 2a gemergt |
| 3b | Doku und Hilfe | M14, S5 (HTML-Teil), S12 | README.md, CHANGELOG.md, mockup-kitchen.html, i18n.js, tour.js, app.js (nur S12) | Welle 2 gemergt |
| 3c | Außenauftritt | M15 | Post, Feed, Cover, LinkedIn, STATUS.md, Haupt-README | Funktionsumfang fest |
| 4 | Abnahme und Release | M16, dann Version 1.0.0, Stempel, Standalone, Share | Abnahmeprotokoll | alles gemergt, Michael mit Desktop und Fabric |

Sollte-Punkte ohne Welle (S3, S9, S14) laufen nach 1.0 als 1.0.x oder in Welle 3, wenn Zeit bleibt.

## Zeitplan grob

| Zeitraum | Was |
|---|---|
| 1. bis 3.12. | Welle 0 abschließen, Welle 1a, 1b, 1c parallel |
| 4. bis 8.12. | Welle 2a, 2b (5.12. Data Bash EN beachten) |
| 8. bis 11.12. | Welle 3a, 3b, 3c |
| 14. bis 16.12. | Abnahme mit Michael, Release 1.0.0 |

## Offene Entscheidungen für Michael

Entschieden am 01.12.2026 (Auswahldialog, jeweils die Empfehlung):

1. **Entschieden:** Pixelraster als Vorgabe auch für Power BI („Ja, auch für Power BI“). Umsetzung
   `PIXEL_DEFAULT.pbi = true` in `app.js` gehört zu M7 (Welle 1b), nicht zu 2a. Umgesetzt in Welle 3b.
2. **Entschieden:** Gespeicherte Filter, Ansichten und Visual-Wechsel im Power-BI-Ausgang „Als Lesezeichen bauen“.
   Der Skill baut Lesezeichen und Schaltflächen auch für Ansichten (`viewGroup`) und Visual-Wechsel (`alternatives`),
   nicht nur Hinweise (S7, Welle 2a).
3. **Entschieden:** Live-Modus „In 1.0 als Beta“ (S11).

Noch offen:

4. `te`: 0.8.1.1 ist am 31.12.2026 abgelaufen, das zusätzliche te 0.9.3 im Pfad am 31.10. Die aktuelle Preview läuft
   bis 28.02.2027 ([Doku](https://docs.tabulareditor.com/en/cli/index.html), Stand 01.01.2027). Vor der Abnahme
   aktualisieren und klären, welches te gilt.
