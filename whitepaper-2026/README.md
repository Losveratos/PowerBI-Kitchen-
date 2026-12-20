# Whitepaper 2026 · Ein Jahr KI-gestützte Entwicklung

Neues Whitepaper (kein Update des Thesenpapiers vom Juli): Jahresbilanz 2026 mit Output, Aufwand,
Qualität, den Thesen vom Juli im Test und dem Abgleich mit der Forschung.

- `whitepaper-ki-entwicklung-2026.md` · Text, Version 1.0 (nach zwei Review-Runden und einem Gegencheck; seit v0.4: Lehren mit Beleg und Grenze, Belegregister, Anleitung zum Nachmessen)
- `daten/git_kennzahlen.py` · wertet die Git-Historie je Fall aus, inklusive Repo dwg-cli
  (`python3 -I whitepaper-2026/daten/git_kennzahlen.py . --dwg <Klon von Losveratos/dwg-cli> > whitepaper-2026/daten/git_kennzahlen.json`)
- `daten/git_kennzahlen.json` · Ergebnis zum Stand 19.12.2026 (PowerBI-Kitchen- decf4a52, dwg-cli 737fa01)
- `daten/hebel.py` → `daten/hebel.json` · Kostenhebel, gleiche Methode für Juli und Portfolio, Sensitivität
- `daten/validiere_heuristik.py` → `daten/validierung.txt` · zieht die Stichprobe nach (Seeds 2026/2027) und prüft die Commit-Typ-Heuristik gegen `daten/stichprobe_wartung.csv`
- `daten/nacharbeit.py` → `daten/nacharbeit.json` · Umschlag, Haltbarkeit des frühen Codes (git blame, streng und tolerant), Rücknahmen; braucht einen vollständigen Klon und läuft einige Minuten
- `daten/zweige.py` → `daten/zweige.txt` · nicht gemergte Zweige nach Pull-Request-Stand (`daten/pull_requests_zweige.tsv` aus der GitHub-API)
- `daten/pull_requests.tsv` · Pull Requests aus der GitHub-API
- `daten/uebergabetest/` · Patch und Protokoll des Übergabetests
- `build.py` · baut die Grafiken in `abb/`, `whitepaper-ki-entwicklung-2026.html` und mit `--pdf` das PDF im Wurzelordner

Veröffentlicht am 20.12.2026 als Version 1.0 (beitraege.html, Startseite, llms.txt). Offen: englische Fassung.
