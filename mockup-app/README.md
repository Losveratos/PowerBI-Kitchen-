# MockupKitchen als Claude-App (Prototyp)

MockupKitchen als Claude-Artifact, das sich aus Claude Desktop als App installieren lässt. Claude baut im Seitenpanel direkt am Entwurf mit, am Ende steht eine Spec für den Deploy mit dwg.

## Bauen und veröffentlichen

```bash
python3 mockup-app/build.py          # -> dist/mockup-app/index.html
```

Der Build nimmt den Standalone-Build (`scripts/build_mockup_standalone.py`) und ergänzt:

- `window.MK.settle` (Raster nachziehen, für Seiten, die Claude baut),
- Titel ohne „(Standalone)“, der Titel wird der App-Name,
- `claude:search`-Meta und das Artifact-Manifest (`full-access` für die Desktop-App),
- `claude-app.js` vor `</body>`.

`index.html` als Artifact veröffentlichen und die Fähigkeiten `desktop`, `sample` und `downloads` deklarieren.

## Was die App kann

- **Claude-Spalte** (Knopf „Claude“ in der Kopfleiste, angedockt rechts, Startweg „Mit Claude bauen“ im Einstieg): Claude arbeitet mit Werkzeugen am Entwurf: `get_report`, `get_model`, `get_catalog`, `build_page`, `update_tile`, `split_tile`, `remove_tile`, `delete_page`, `add_field`, `set_frame`, `check_export`. Jede Änderung geht über `MK.commit`, also mit Strg+Z zurück. Auf Wunsch geht ein Bild der aktuellen Seite mit.
- **Speichern**: `<a download>` ist im Artifact-Rahmen gesperrt. `claude-app.js` fängt diese Klicks ab und speichert über die `downloads`-Fähigkeit, in der Desktop-App direkt in `<Projekt>/mockup/`.
- **Projekt öffnen** (Desktop-App): Projektordner eintragen oder durchsuchen, dann liest die App das Modell aus `*.SemanticModel` und die Berichtsseiten aus `*.Report` (über `MK_PBIR.readDir` mit einem Ordner-Ersatz auf `desktop.fs`).
- **Spec & Deploy**: Befunde des Exports, Export-Paket, `mockup-spec.json`, Auftrag für Claude Code. In der Desktop-App mit Vollzugriff: Modell aus dem `*.SemanticModel` des Projekts laden, Spec nach `<Projekt>/mockup/` schreiben, `dwg mockup import` und `dwg check` ausführen, Befunde von Claude beheben lassen, `dwg deploy --plan` zeigen und erst danach per Klick `--yes`.

## Grenzen

- Claude-Aufrufe laufen auf dem Kontingent der Person, die die App nutzt, und fragen beim ersten Mal nach Erlaubnis.
- Vollzugriff gibt es nur für Artifacts der eigenen Organisation. Für Externe bleibt es beim Browser-Weg mit Download.
- Der Live-Modus (`?live=1`, `showDirectoryPicker`) ist im Artifact nicht angebunden. Dafür gibt es den Weg über den Projektordner.
