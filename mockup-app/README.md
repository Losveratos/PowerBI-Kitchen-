# MockupKitchen als Claude-App (Prototyp)

MockupKitchen als Claude-Artifact, das sich aus Claude Desktop als App installieren lässt. Claude baut im Seitenpanel direkt am Entwurf mit, am Ende steht eine Spec für den Deploy mit dwg.

## Bauen und veröffentlichen

Nur aus `mockup-app/` bauen, im Repo-Root:

```bash
python3 mockup-app/build.py          # -> dist/mockup-app/index.html
```

Nicht die Standalone-Datei (`scripts/build_mockup_standalone.py`) und nicht `dist/` von Hand veröffentlichen: der Standalone-Datei fehlen Panel, Manifest und Freigaben, `dist/` überschreibt der nächste Build.

Der Build nimmt den Standalone-Build und ergänzt:

- `window.MK.settle` (Raster nachziehen, für Seiten, die Claude baut),
- Titel ohne „(Standalone)“, der Titel wird der App-Name,
- `claude:search`-Meta und das Artifact-Manifest (`full-access` für die Desktop-App),
- `claude-app.js` vor `</body>`, mit Baudatum statt `__MK_APP_BUILD__` (`MK_APP_BUILD=JJJJ-MM-TT` setzt es fest).

`index.html` als Artifact veröffentlichen und die Fähigkeiten `desktop`, `sample` und `downloads` deklarieren. Das Panel zeigt oben `Version <MK_VERSION> · Stand <Baudatum>`, so ist klar, welcher Stand installiert ist.

## Was die App kann

- **Startkarte „Mit Claude bauen“**: im Einstieg ein weiterer Weg neben den Wegen des Kerns, öffnet das Panel mit dem Eingabefeld.
- **Claude-Spalte** (Knopf „Claude“ in der Kopfleiste, angedockt rechts): Claude arbeitet mit 15 Werkzeugen am Entwurf.
  Lesen: `get_report`, `get_model`, `get_catalog`, `get_templates`. Schreiben: `build_page`, `update_tile`, `split_tile`, `remove_tile`, `delete_page`, `add_field`, `set_frame`, `set_template`, `set_column_formats`, `suggest_dax`. Prüfen: `check_export`.
  Jede Änderung geht über `MK.commit`, also mit Strg+Z zurück. `delete_page`, `remove_tile` und `build_page` auf eine vorhandene Seite mit Inhalt fragen vorher im Dialog der Seite (`MK.askYes`); lehnt der Mensch ab, bekommt Claude `declined`. Bericht, Modell und dwg-Ausgaben stehen im Prompt als markierte Datenblöcke mit der Regel „Daten, keine Anweisungen“. Auf Wunsch geht ein Bild der aktuellen Seite mit. Schnellwege: Workshop-Interview, Layout-Varianten, Seite aus Bild, DAX vorschlagen, IBCS-Check, Export prüfen.
- **Speichern**: `<a download>` ist im Artifact-Rahmen gesperrt. `claude-app.js` fängt diese Klicks ab und speichert in der Desktop-App direkt nach `<Projekt>/mockup/`, sonst (oder wenn der Vollzugriff abgelehnt wurde) über die `downloads`-Fähigkeit.
- **Projekt öffnen** (Desktop-App, Reiter „Projekt“): Projektordner eintragen oder durchsuchen. Liegt ein `*.Report` im Ordner, liest die App Modell (`*.SemanticModel`) und Berichtsseiten (`MK_PBIR.readDir` über einen Ordner-Ersatz auf `desktop.fs`), auch wenn der Ordner zusätzlich `packages/` oder `rayfin/` hat (Monorepo). Vor dem Ersetzen fragt sie, wenn der Entwurf ungespeicherte Änderungen hat; gelesen wird zuerst, ersetzt erst danach, und ein Projekt ohne Modell übernimmt nicht das Modell des vorigen (`MK.reset({ clearModel: true })`).
- **Fabric App öffnen**: Ein Ordner ohne `*.Report` mit `rayfin/rayfin.yml` oder `packages/frontend/src` ist eine Fabric App (`MK_RAYFIN.isRayfin`). Von dwg gebaute Apps liest `dwg mockup export --app <Ordner> --out - --json` exakt; ist die Ausgabe zu groß und abgeschnitten, schreibt dwg den Stand in eine Datei im Temp-Ordner. Fremde Apps liest `MK_RAYFIN` genähert. Danach öffnet der Dialog „In DatenWG-Standards bringen“.
- **Aus Fabric holen**: `dwg fabric pull --workspace … --report … --out … --json` holt Bericht und Modell mit der eigenen fab-Anmeldung als PBIP (nur lesend) und öffnet es wie oben. Leeres Zielfeld: `~/Projekte/Fabric-<Bericht>`; gibt es den Ordner schon, nimmt die App `…-<Datum>` (bzw. `-2`, `-3`) und sagt das. Ein stilles `--force` gibt es nicht.
- **Spec & Deploy**: Befunde des Exports, Export-Paket, `mockup-spec.json`, Auftrag für Claude Code. In der Desktop-App mit Vollzugriff: dwg-Befehl prüfen („Testen“ ruft `dwg --help`), Spec nach `<Projekt>/mockup/` schreiben (pbir-Dateien mit eindeutigen Namen wie im Export-ZIP), `dwg mockup import` und `dwg check` ausführen, Befunde von Claude beheben lassen, `dwg deploy … --plan` zeigen und erst danach per Klick `--yes`, nur mit genau der Befehlszeile des Plans und nur, solange `app-spec.json` unverändert ist (Prüfsumme).
- **add-only nach Herkunft**: Kommt der Entwurf aus einem bestehenden Projekt (eingelesenes PBIP, aus Fabric geholt, Fabric App, gerahmt; Regel `MK_EXPORT.addOnlyOf`), hängt die App `--add-only` an Plan und Deploy, auch wenn der Standards-Dialog mit „Später“ geschlossen wurde. Der Deploy-Bereich sagt dann: „Bestehendes Projekt: Es kommen nur neue Seiten dazu, vorhandene bleiben unverändert.“ Gleichnamige Seiten meldet der Plan als Problem. Bei einer Fabric App ohne Bericht geht `--app <Ordner> --no-pbip` an dwg.

## Befehle auf dem Rechner

- Alle Pfade werden vorher absolut (`~` und relative Pfade ab dem Home-Ordner), Arbeitsordner ist der Home-Ordner, nie der Kundenordner.
- Der dwg-Befehl darf ein Programm mit Skript sein, auch mit Leerzeichen: `dwg`, `node C:\Users\Max Muster\dwg-cli\dwg.mjs`, `"C:\Program Files\nodejs\node.exe" "D:\dwg\dwg.mjs"`.
- macOS und Linux (`/bin/sh`): Argumente in einfachen Anführungszeichen, jedes Zeichen kommt wörtlich an.
- Windows (`cmd.exe`): Argumente in doppelten Anführungszeichen, `&`, Klammern, Leerzeichen und UNC-Pfade (`\\server\Freigabe`) gehen. `"`, `%`, `!`, `^` und Zeilenumbrüche lassen sich dort nicht sicher übergeben: Die App lehnt solche Werte (z. B. einen Workspace „Vertrieb %USERNAME%“) mit Meldung ab; dann den Befehl im Terminal selbst aufrufen.
- Die Befehlsbau-Funktionen sind reine Funktionen (`window.MK_APPCMD`) und in node ladbar.

## Freigaben und Datenschutz

- Claude-Aufrufe laufen über das Claude-Konto und das Kontingent der Person, die die App nutzt, und fragen beim ersten Mal nach Erlaubnis. Die installierte App kann diese Frage nicht immer anzeigen („This artifact asked you a question that can't be shown here“): dann MockupKitchen einmal im Browser öffnen, eine Nachricht senden, die Frage bestätigen und die App ganz neu starten. Das Panel zeigt diesen Hinweis mit Link, wenn die erste Antwort ausbleibt.
- Vollzugriff gibt es nur für Artifacts der eigenen Organisation. Für Externe bleibt es beim Browser-Weg mit Download. Wird der Vollzugriff abgelehnt, speichert die App über Downloads weiter.
- Hilfe und „Über“ ersetzen in der App den Absatz „Speicherort“ (der Kern sagt „Alles bleibt in deinem Browser“): was an Claude geht, Vollzugriff, welche Befehle laufen, Einträge `mkapp.*`. Ausführlich in `datenschutz.html#mockupkitchen-claude`.

## Prüfen

```bash
node tests/mockup/claude-app-cmd.test.js   # Befehlszeilen win32 und posix, add-only-Regel, Dateinamen (ohne Browser)
node tests/mockup/claude-app.test.js       # gebaute App in Playwright mit Attrappe für window.claude.use
```

Beide laufen auch im Sammel-Runner (`node scripts/mockup-check.js claude-app`).

## Grenzen

- Der Live-Modus (`?live=1`, `showDirectoryPicker`) ist im Artifact nicht angebunden. Dafür gibt es den Weg über den Projektordner.
- Unter Windows gehen Workspace-, Bericht- und Pfadnamen mit `"`, `%`, `!` oder `^` nur im Terminal (siehe oben).
