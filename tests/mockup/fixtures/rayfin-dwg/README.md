# Test-App „Vertrieb dwg“

Rayfin-App, deren Seiten `dwg app page` aus `app-spec.json` gebaut hat (Modell `Vertrieb.SemanticModel` des Altberichts).
Gespeichert sind nur die Dateien, die der Einstieg liest: `rayfin/rayfin.yml` und `packages/frontend/src/dwg/apps` und
`pages`. Neu bauen (im dwg-cli-Ordner): Minimal-App aus `app/test/minimal-app.mjs` mit Konnektor `vertrieb` und
`--model`, danach diese Ordner kopieren. Erfundene Kennzahlen, keine Kundendaten.
