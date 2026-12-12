---
name: fabscan
description: >
  Governance-Prüfung für Microsoft Fabric Apps (Rayfin) und für den Fabric-Tenant: findet, wo eine App
  selbst rechnet statt Measures des Semantikmodells zu nutzen, Lineage-Brüche, Sicherheitsrisiken
  (App-Identität, fehlende RLS, ausgeblendete Felder, fremde Server, Geheimnisse), veränderte Abfragen
  (feste Filter, ALL/REMOVEFILTERS, überschriebene Measures) und Abweichungen zum Modell. Liefert einen
  HTML-Bericht in Klartext, eine Markdown-Zusammenfassung und Daten (JSON/CSV), und kann Befunde beheben.
  Auslösen, wenn der Nutzer sinngemäß sagt „prüf meine Fabric App(s)“, „Governance-Check“, „rechnet die
  App selbst?“, „wo weicht die App vom Modell ab“, „Sicherheitscheck für die App“, „fabscan“,
  „Tenant scannen“, „welche Apps fragen unsere Modelle ab“, „Notebook für den Tenant-Scan“,
  oder bevor eine neu gebaute Fabric App als fertig gemeldet wird.
---

# fabscan · Governance-Prüfung für Fabric Apps

fabscan liest Code und Abfragen und führt nichts aus. Im Repository braucht es keine Verbindung zu Fabric; nur
`fetch`, `--herkunft` und das Notebook lesen aus Fabric, ausschließlich lesend. Es kommt mit der
Python-Standardbibliothek aus (Python ≥ 3.10).

**Exit-Codes:** 0 unter der Schwelle, 1 Befunde ab `--fail-on`, 2 Aufruffehler (angegebene Datei fehlt), 3 Abbruch
(Eingabe nicht lesbar oder interner Fehler, eine Zeile auf stderr). Bei 3 die Zeile dem Nutzer in Klartext erklären;
für Details `FABSCAN_DEBUG=1` setzen.

**Aufruf:** `python3 <SKILL_DIR>/run.py …`. `<SKILL_DIR>` ist der Ordner dieser SKILL.md. Ist fabscan
installiert (`fabscan --version` funktioniert), geht auch `fabscan …`.

## 1 · Apps im Repository prüfen (Standardfall)

```bash
python3 <SKILL_DIR>/run.py <repo-ordner> -o fabscan-bericht
```

- Gefunden wird jede App mit `rayfin/rayfin.yml`, dazu die Semantikmodelle als TMDL (`*.SemanticModel`) im selben Repo.
  Liegt ein Modell woanders: `--models <ordner>` (Ordner mit Modellen oder direkt ein `X.SemanticModel`-Ordner).
- `fabscan.json` im Scan-Ordner und je App im App-Ordner (Pfade relativ zur Datei, App-Werte gehen vor): `models`,
  `connectors`, `visibleFilters` (feste Filter, die die App den Nutzern sichtbar anzeigt; sie werden zu ℹ) und
  `severity` (Schwere je Regel ändern, z. B. `{"LIN-SRC-PERSONAL": "warn"}`; der Bericht nennt das im Kopf).
- Hinweise auf stderr lesen und dem Nutzer weitergeben: unbekannte Schlüssel in `fabscan.json` (etwa `modells`),
  unbekannte Regel-IDs unter `severity` und Pfade unter `models`, die es nicht gibt, kommen mit Vorschlag („gemeint
  ist wohl …“) und wirken nicht. Fehlt eine ausdrücklich angegebene Datei oder ein Ordner (`--config`, `--models`),
  endet der Lauf mit Exit-Code 2 und einer Zeile auf stderr: Pfad mit dem Nutzer klären, nicht einfach weglassen.
- Herkunft: fabscan liest die Partitionen der Modelle und verfolgt jede Tabelle bis zur Lakehouse-Tabelle oder zur
  Quelle (Regeln `LIN-SRC-*` im Thema Datenweg). Pfade mit Nutzernamen erscheinen als Pseudonym. Mit `--herkunft`
  (Anmeldung wie bei `fetch`) lädt fabscan dahinter Dataflows und Shortcuts nach, nur lesend.
- Ergebnis im Ausgabeordner: `bericht.html` (Klartext, Datenweg, Fundstellen), `zusammenfassung.md`,
  `befunde.json`, `befunde.csv`.
- Gibt es einen Ordner für Ausgabedateien (z. B. `/mnt/user-data/outputs` in claude.ai), dorthin schreiben, damit der
  Nutzer den Bericht öffnen kann.

**Danach antworten:** `zusammenfassung.md` lesen (der Zählsatz ganz oben, dann der Abschnitt „Auf einen Blick“) und dem
Nutzer in Klartext sagen:
1. die Ampel je Thema (Eine Zahl, Zeilensicherheit, Datenweg, Abfluss, Zuordnung) in zwei, drei Sätzen; „nicht
   prüfbar“ (?) ausdrücklich nennen, es ist nicht dasselbe wie unauffällig,
2. die drei wichtigsten Maßnahmen mit App-Namen, wer handelt und grobem Aufwand,
3. falls vorhanden die Veränderung seit dem letzten Lauf (neu, behoben, neue oder verschwundene Apps),
4. falls vorhanden abgelaufene Ausnahmen und Ausnahmen ohne Treffer (Abschnitt „Ausnahmen“, auch auf stderr),
5. wo der Bericht liegt.

Der Zählsatz zählt je App die schlechteste Themenfarbe. Keine Gesamtnote und kein Freigabe-Urteil daraus machen.

Für den Trend denselben Ausgabeordner wiederverwenden (fabscan vergleicht mit der `befunde.json` darin und führt
`verlauf.json` fort) oder `--vorlauf <alte befunde.json>`. Nutzerkennungen bleiben Pseudonyme (HMAC mit Salz je Installation,
`~/.fabscan/pseudonym-salz` oder `FABSCAN_PSEUDONYM_SALZ`); `--klarnamen` nur, wenn der Nutzer es ausdrücklich will.
Geheimnisse (Passwörter, Schlüssel, Query-Strings) maskiert fabscan immer als `***`, auch mit `--klarnamen`.

Keine Regel-IDs und keine Code-Schnipsel in der Antwort, außer der Nutzer fragt danach.

## 2 · Befunde beheben (nur auf Wunsch oder nach Rückfrage)

Je Befund im App-Code. Danach immer erneut prüfen und sagen, was sich geändert hat.

| Regel | Was tun |
| --- | --- |
| `CALC-RAW`, `CALC-TS` | Abfragen auf `SUMMARIZECOLUMNS` mit den Measures des Modells umstellen; Summen, Quoten und Δ im TypeScript entfernen. Fehlt ein Measure, eine DAX-Definition vorschlagen, nicht selbst ins Modell schreiben. |
| `CALC-PROJ`, `CALC-DEFINE` | Ausdruck als Measure vorschlagen; in der Abfrage das Measure verwenden. |
| `DEV-NAME` | Das gleichnamige Measure abfragen statt nachrechnen. |
| `DEV-TRANSFORM` | `ROUND`/`FORMAT` aus der Abfrage entfernen und in der Anzeige formatieren; `TRIM` als Hinweis für die Datenaufbereitung. |
| `QRY-HARDCODED` | Feste Werte (Jahr, Szenario, Stichtag) als sichtbare Auswahl oder Parameter der App. Zeigt die App den Filter schon an (z. B. als Chip), ihn in `fabscan.json` unter `visibleFilters` eintragen. |
| `QRY-SHADOW` | `DEFINE MEASURE` mit Modell-Namen entfernen und das Modell-Measure nutzen. |
| `QRY-OVERRIDE` | Prüfen, ob gewollt; sonst `ALL`/`REMOVEFILTERS` entfernen oder in der App kennzeichnen. |
| `SEC-CDN` | Schriften lokal ausliefern (woff2 ins Bundle, `@font-face`), `<link>` zu fonts.googleapis.com entfernen. |
| `SEC-AUTH` | In `rayfin/rayfin.yml` `auth.type: delegated`. Nur ändern, wenn der Nutzer zustimmt. Bei `application` darauf hinweisen, dass die App-Identität der Besitzer des App-Items ist. |
| `SEC-ANON` | `@role('anonymous', …)` an der Entität entfernen, wenn die Daten nicht öffentlich sein dürfen; sonst nur `read` oder `create` und Felder per `include`/`exclude` begrenzen. Nur mit Zustimmung ändern. |
| `SEC-BUILD` | Nur berichten: Build für alle App-Nutzer ist bei delegiertem Modell-Connector nötig; Vergabe und Entzug gehören zum Modell-Owner. |
| `SEC-STORAGE` | Nur UI-Zustand speichern, keine Abfrageergebnisse. |
| `SEC-SECRET`, `SEC-TRACKED` | Sofort melden. Nicht im Chat zitieren; Schlüssel austauschen lassen. |
| `LIN-NO-MODEL` | Erklären, dass das Modell per Fabric-Git ins Repo gehört, oder `--models` nutzen. |
| `LIN-SRC-PERSONAL`, `LIN-SRC-LOCAL` | Nur berichten: die Quelle des Modells gehört in eine Teamseite oder ein Lakehouse; das ändert der Modell-Owner. Pfade nicht im Klartext zitieren. |
| `LIN-SRC-EMBEDDED` | Nur berichten: eingegebene Daten im Modell; echte Zahlen in eine gepflegte Quelle auslagern. |
| `LIN-SRC-UNKNOWN`, `LIN-SRC-EXTERNAL` | Hinweise: Herkunft nicht erkennbar bzw. Quelle außerhalb von Fabric. |
| `SEC-NO-RLS`, `SEC-HIDDEN` | Nur berichten: Änderungen am Modell (RLS, OLS) gehören zum Modell-Owner. |
| `LIN-MISSING-TABLE`, `LIN-MISSING-FIELD`, `LIN-UNKNOWN-REF` | Feld oder Tabelle im Modell suchen (umbenannt?) und die Abfrage anpassen; fehlt es wirklich, mit dem Nutzer klären. |
| `LIN-OTHER-SOURCE`, `LIN-FULL-TABLE`, `LIN-LOCAL-DATA` | Nur berichten: Datenweg am Modell vorbei, ganze Tabellen im Browser, Zahlen aus mitgelieferten Dateien. |
| `QRY-REPLACE`, `QRY-RUNTIME` | Werte nur über klar benannte Parameter einsetzen und escapen. Verweise mit `${…}` prüft fabscan nicht. |
| `SEC-EXTERNAL`, `SEC-HTML`, `SEC-CLIENT-RLS` | Fremde Abrufe entfernen oder dokumentieren; Inhalte escapen statt als HTML einfügen; Zeilensicherheit ins Modell. |
| `SEC-PASSWORD`, `SEC-NOAUTH`, `SEC-ASSETS`, `SEC-REDIRECT` | In `rayfin/rayfin.yml` nur mit Zustimmung ändern: Passwort-Anmeldung aus, Anmeldung an, `assetAccess: protected`, localhost-Redirects getrennt halten. |
| `SEC-FETCH`, `SEC-DATAFILE`, `LIN-SRC-GEN1` | Hinweise: berechnete Abrufadresse, Datendatei im Repo, Dataflow Gen1 im Weg. |
| `LIN-NO-RAYFIN`, `LIN-NO-QUERY`, `LIN-MDX`, `LIN-CALCGROUP` | Hinweise: keine `rayfin.yml`, keine statischen Abfragen, MDX nicht geprüft, Berechnungsgruppe in der Abfrage. |
| `CALC-DEFINE-COLUMN`, `CALC-DEFINE-TABLE`, `QRY-TREATAS`, `QRY-TRUNC` | Hinweise: eigene Spalte oder Tabelle in der Abfrage, TREATAS-Filter der App, TOPN/SAMPLE schneidet ab. |

Nie deployen (`rayfin up`), nie Fabric-Items oder Modelle ändern, keine Geheimnisse ins Repo schreiben.

## 3 · Den ganzen Tenant prüfen

Für Admins: Welche Anwendungen fragen die Modelle außerhalb von Power-BI-Berichten ab, und wie?

- **Direkt aus dem CLI (am schnellsten):**
  `python3 <SKILL_DIR>/run.py fetch -w "<Workspace>" --days 14 -o fabscan-tenant`
  - Liest die Modelle über die Admin-Scanner-API und die Abfragen aus dem Workspace Monitoring.
  - Findet die Monitoring-Datenbank selbst. Sonst mit `--monitoring <Abfrage-URI>=<KQL-Datenbank>` angeben.
  - Ohne `-w` prüft es alle aktiven Workspaces.
  - Anmeldung: `az login` vorher, oder ein Service Principal über `AZURE_TENANT_ID`, `AZURE_CLIENT_ID` und
    `AZURE_CLIENT_SECRET`.
  - Rohdaten (Scan, Abfragen) nur mit `--rohdaten`, dann maskiert.
  - Nur Lesezugriffe. Für den ganzen Tenant braucht es Fabric-Admin-Rechte bzw. einen Service Principal, der für
    Admin-APIs freigegeben ist.
  - **Ohne Admin-Rechte** wechselt `fetch` bei 401/403 von selbst in den Workspace-Modus (oder gleich mit
    `--ohne-admin`): nur Workspaces, in denen das Konto Mitglied ist, Modelle per getDefinition (mindestens Rolle
    Mitwirkender; mit nur Leserecht Namen über INFO.VIEW, ohne Ausdrücke und Rollen). Dem Nutzer dann sagen, dass es
    ein Teilscan ist und welche Modelle ohne Zugriff oder nur mit Leserecht gelesen wurden.
  - Workspace Monitoring sucht `fetch` selbst (Monitoring-Item, auch mit zentralem Eventhouse). Meldet es
    ausgeschaltete Datensammlung oder keine Datenbank, das dem Nutzer so weitergeben.
  - Für den ganzen Tenant: Fabric-Admin (oder freigegebener Service Principal), Monitoring in allen Workspaces mit
    Weiterleitung an ein zentrales Eventhouse, und das Konto mindestens Mitwirkender im zentralen
    Monitoring-Workspace. Fabric-Admin allein gibt keinen Zugriff auf die Log-Datenbanken.
  - Bei Abbruch die Meldung in Klartext erklären, zum Beispiel Tenant-Einstellungen, Monitoring aus, kein Zugriff
    auf den Workspace oder keine Verbindung.

- **Notebook erzeugen:** `python3 <SKILL_DIR>/run.py notebook -o fabscan_tenant.ipynb`.
  Dem Nutzer erklären: In einen Fabric-Workspace importieren, ein Lakehouse anhängen, in der Parameter-Zelle die
  Workspaces eintragen (Monitoring sucht das Notebook ohne Admin-Rechte selbst), alle ausführen. Voraussetzungen stehen in der ersten Zelle (Fabric-Admin,
  zwei Tenant-Einstellungen für detaillierte Metadaten, Workspace Monitoring).
- **Exportierte Dateien auswerten:** Hat der Nutzer eine Scanner-API-Antwort und einen Log-Export:
  `python3 <SKILL_DIR>/run.py --scan-result scan.json --query-log logs.csv -o tenant-bericht`.

## Ausnahmen

Ist ein Befund geprüft und gewollt, nicht den Code ändern, sondern mit dem Nutzer eine Ausnahme anlegen:
`fabscan-ausnahmen.json` im Repo (bzw. `--ausnahmen DATEI`) mit `id` (aus dem Bericht oder `befunde.csv`) oder
`regel` plus `client`/`modell`, immer mit `begruendung`, möglichst mit `verantwortlich` und `bis`. Die Begründung
kommt vom Nutzer, nie selbst ausdenken. Akzeptierte Befunde stehen im Bericht unter „Bewusst akzeptiert“ und zählen
nicht für `--fail-on`. Der Schlüssel heißt `ausnahmen`, nicht `exceptions`; unbekannte Schlüssel meldet fabscan als
Hinweis. Abgelaufene Ausnahmen und solche ohne Treffer stehen nach dem Lauf in einer Zeile auf stderr und in
`zusammenfassung.md`: dem Nutzer vorschlagen, sie zu verlängern (mit neuer Begründung) oder zu löschen.

## 4 · Ausgaben für später

`befunde.json` und `befunde.csv` folgen einem festen Datenvertrag (`schema_version` 5, eine Zeile je Befund:
run_id, run_date, source, scope, client, workspace, model, category, severity, rule, headline, why, todo, …).
Das Notebook schreibt dieselben Spalten in die Tabelle `fabscan_findings`. Damit kann ein Power-BI-Bericht
oder eine Fabric App die Läufe über die Zeit zeigen. Alle Texte darin sind maskiert (Geheimnisse, Pseudonyme);
`befunde.json` beschreibt das im Block `datenschutz`.

## Grenzen

fabscan erkennt Muster in DAX und TypeScript, es versteht den Code nicht vollständig. Befunde sind Hinweise
zum Prüfen. Abfragen, die erst zur Laufzeit entstehen, sind nur teilweise sichtbar. Kennzahlen mit sehr kurzen
Namen (z. B. „FC“) erkennt die Namensprüfung nicht.
