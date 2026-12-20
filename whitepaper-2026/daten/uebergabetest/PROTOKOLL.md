# Übergabetest · Protokoll (19.12.2026)

**Frage:** Findet ein frischer Agent ohne Vorgeschichte und ohne Ansprechpartner mit der vorhandenen
Dokumentation eine kleine, echte Aufgabe im Code und setzt sie um?

**Aufbau**

- Arbeitsbaum: eigener Git-Worktree auf `origin/main` (`cd1b332a`), Zweig `uebergabe-test-local`,
  kein Push, kein Merge.
- Agent: Claude (Unteragent der Sitzung, die dieses Papier schreibt), Modellfamilie wie die
  Entwicklungs-Agenten. Er erhielt nur die Aufgabe und den Hinweis, sich über
  `pnlByDatenWG/AGENT-GUIDE.md` (bei Bedarf `CLAUDE.md`, `README.md`, `TESTPLAN.md` im selben Ordner)
  einzuarbeiten; den Ordner `whitepaper-2026/` durfte er nicht lesen.
- Aufgabe: Punkt aus `pnlByDatenWG/BACKLOG.md`: „Sparkline-Label ‚Jan‘ (p6): der Glyph ‚J‘ steht 1 px
  vor dem SVG; `test/shot.js` duldet den Überhang am linken Rand (bis 1,5 px).“
- Zeitbudget 90 Minuten, Protokollpflicht (Zeiten, Rückfragen, Hilfreiches, Fehlendes).

**Ergebnis laut Protokoll des Agenten** (gekürzt, Wortlaut in der Sitzung)

- Zeit: 20:36:39 bis 20:39:53 UTC laut `date -u`; Laufzeit des Agenten insgesamt 3 min 32 s,
  23 Werkzeugaufrufe.
- Änderung: `src/visual.ts` (Label-x von 0 auf 1 px, mit der Schriftgröße skaliert),
  `test/shot.js` (Sonderregel −1,5 px am linken Rand entfernt, überall −0,5 px), `BACKLOG.md`
  (Punkt gestrichen), `CHANGELOG.md` (Abschnitt „Unveröffentlicht“). 4 Dateien, +14/−10.
  Patch: `fix-sparkline-jan.patch`.
- Tests bestanden: `test:render`, `test:engine` (60 Blöcke), `test:tree` (401 Prüfungen),
  `test:perf`, `test:scale` (24), `test:stage` (7), Lint. Eigener DOM-Vergleich aller 156 Teststufen
  gegen das Bundle von `main`: einzige Abweichung `x="0"` → `x="1"` in p6.
- **Wirkung nicht nachgewiesen:** Der Testumgebung fehlt die Schrift Segoe UI. Mit der Ersatzschrift
  steht „J“ schon ohne Fix bei 0,00 px; der verschärfte Test besteht auch mit dem alten Code. Der
  Nachweis ist nur rechnerisch.
- Rückfragen, die er gestellt hätte: (1) Darf der Fix einzeln rein, obwohl der Backlog ihn an eine
  Notationsrunde bindet? (2) Reicht ein rechnerischer Nachweis ohne Segoe UI? (3) Wie heißt die
  CHANGELOG-Überschrift ohne Version? (4) Gibt es ein Skript für den DOM-Vergleich?
- Zum Guide: geholfen haben „Verwandte Dateien“ und der Hinweis auf den DOM-Vergleich; die
  Test-Konvention steht in `CLAUDE.md`, nicht im Guide; es fehlen der Ort des Sparkline-Codes und der
  Hinweis auf die fehlende Schrift. Der Guide (1.421 Zeilen) richtet sich an Berichtsbauer und war für
  die Aufgabe überwiegend irrelevant. Etwa sechs Dateien bis zur richtigen Stelle; am schnellsten
  half ein Kommentar in `test/shot.js`.

**Was der Test zeigt:** Ein Agent fand eine kleine Stelle in einem lesbaren Repo ohne Hilfe und
setzte eine plausible Änderung samt Testanpassung um.

**Was er nicht zeigt:** dass der Fehler behoben ist; dass die Dokumentation eine Übergabe trägt (der
Guide spielte kaum eine Rolle); dass ein Mensch den Code übernehmen kann; wer bei Ausfall des Autors
über Releases entscheidet und in Power BI Desktop abnimmt.
