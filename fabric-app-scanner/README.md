# fabscan · Governance-Prüfung für Fabric Apps

Rechnet deine Fabric App mit den Kennzahlen des Semantikmodells oder mit eigener Logik? Ist der Datenweg
nachvollziehbar, und sieht jeder nur, was er sehen darf? fabscan beantwortet fünf Fragen und schreibt das Ergebnis
als Bericht in Klartext:

| Bereich | Frage |
| --- | --- |
| **Berechnungen in der App** | Rechnet die App selbst, statt Measures des Modells abzufragen? |
| **Lineage-Brüche** | Ist der Weg App → Abfrage → Modell → Quelle vollständig? |
| **Sicherheitsrisiken** | App-Identität statt Nutzer, fehlende RLS, ausgeblendete Felder, fremde Server, Geheimnisse? |
| **Veränderte Abfragen** | Feste Filter, aufgehobene Filter, überschriebene Measures? |
| **Abweichungen zum Modell** | Gerundete oder bereinigte Werte, nachgerechnete Kennzahlen? |

fabscan liest nur, führt nichts aus und braucht keine Verbindung zu Fabric. Es läuft mit Python ab 3.10 und hat
keine weiteren Abhängigkeiten.

**Stand 0.8.3** (02.01.2027): Abruf auch ohne Admin-Rechte, Workspace Monitoring über das Monitoring-Item, Lauf über
den ganzen Tenant, Ausnahmen mit Begründung, Abdeckung im Bericht, weniger Fehlalarme, `fabscan.json` je App,
sichtbare feste Filter, Rayfin-Regeln und ein Bericht für Entscheider: Ampel je Thema, Maßnahmenliste, Trend gegen
den Vorlauf und Pseudonyme für Nutzerkennungen. Was sich je Version
geändert hat, steht im [CHANGELOG.md](CHANGELOG.md) und in [UEBERGABE-0.4.md](UEBERGABE-0.4.md); Recherche und Roadmap
liegen unter [recherche/](recherche/00-ueberblick.md).

## Drei Wege, es zu nutzen

### 1 · In Claude (am einfachsten)

- **claude.ai:** [`fabscan-skill.zip`](../downloads/fabscan-skill.zip) herunterladen und unter *Einstellungen →
  Skills* hochladen (Code-Ausführung muss an sein). Dann das App-Repo als ZIP in den Chat legen und fragen:
  *„Prüf meine Fabric Apps“*.
- **Claude Code im Kitchen-Repo:** Der Skill liegt schon unter `.claude/skills/fabscan/`.
- **Claude Code in deinem eigenen Repo:** einmal `fabscan skill` ausführen (siehe Weg 2), oder den Ordner
  `.claude/skills/fabscan/` in dein Repo kopieren. Dann *„Prüf meine Fabric Apps“* oder `/fabscan`.

Der Skill bringt fabscan mit, installieren musst du dafür nichts. Er fasst die Befunde in Klartext zusammen und
behebt sie auf Wunsch im App-Code, etwa Abfragen auf Measures umstellen oder Schriften lokal ausliefern.
Danach prüft er erneut.

Andere Agenten (Copilot, Cursor, Codex …): `SKILL.md` als Anleitung geben, fabscan selbst läuft überall mit Python.

### 2 · Kommandozeile

```bash
pip install "git+https://github.com/Losveratos/PowerBI-Kitchen-.git#subdirectory=fabric-app-scanner"
cd mein-app-repo
fabscan
```

`fabscan` prüft alle Apps (Ordner mit `rayfin/rayfin.yml`) und die Semantikmodelle als TMDL im selben Repo.
Weitere Befehle:

| Befehl | Was er tut |
| --- | --- |
| `fabscan [ordner] -o ausgabe` | Apps prüfen, Bericht nach `ausgabe/` (Standard: `fabscan-bericht/`) |
| `fabscan --app NAME` | nur eine App |
| `fabscan --models ../modelle` | Modelle aus einem anderen Ordner (oder direkt `../modelle/X.SemanticModel`). Fehlt der Pfad, bricht der Lauf mit Exit-Code 2 ab |
| `fabscan --config DATEI` | andere `fabscan.json`. Fehlt die Datei, bricht der Lauf mit Exit-Code 2 ab (auch bei `fetch`) |
| `fabscan --fail-on fail` | Exit-Code 1 bei kritischen Befunden (für CI); `warn` schließt ⚠ ein. Wurde gar nichts geprüft, endet der Lauf dann mit Exit-Code 2 |
| `fabscan --fail-on-unchecked` | Exit-Code 1 auch, wenn ein Thema nicht prüfbar war (graues „?“, etwa Modell nicht gefunden oder Datei nicht lesbar). Für CI zusammen mit `--fail-on` |
| `fabscan --vorlauf alt/befunde.json` | Trend gegen einen früheren Lauf (Standard: `befunde.json` im Ausgabeordner) |
| `fabscan --kein-vorlauf` | ohne Trend und ohne `verlauf.json` |
| `fabscan --klarnamen` | Nutzerkennungen im Klartext statt als Pseudonym (auch bei `fetch`) |
| `fabscan fetch -w WORKSPACE` | Tenant direkt prüfen (Admin-Scanner-API + Workspace Monitoring), ohne Admin-Rechte die eigenen Workspaces |
| `fabscan fetch --ohne-admin` | gleich im Workspace-Modus prüfen (normale Fabric-API, Modelle per getDefinition) |
| `fabscan fetch --rohdaten` | Modelle und Abfragen im Wortlaut unter `rohdaten/` speichern (Standard: nicht) |
| `fabscan notebook` | Fabric-Notebook für den Tenant-Scan schreiben |
| `fabscan skill` | Skill nach `~/.claude/skills/fabscan` installieren, `--zip datei.zip` für claude.ai |

### 3 · Den ganzen Tenant prüfen

Welche Anwendungen fragen die Semantikmodelle außerhalb von Power-BI-Berichten ab, und wie?

**Direkt vom eigenen Rechner:**

```bash
az login                                  # oder Service Principal: AZURE_TENANT_ID / AZURE_CLIENT_ID / AZURE_CLIENT_SECRET
fabscan fetch -w "Mein Workspace" --days 14
```

**Exit-Codes:** 0 unter der Schwelle, 1 Befunde ab der Schwelle (`--fail-on`) oder ein nicht prüfbares Thema
(`--fail-on-unchecked`), 2 Aufruf- oder Dateifehler oder nichts geprüft, 3 interner Fehler (mit `FABSCAN_DEBUG=1`
erscheint die Fehlerspur).

`fabscan fetch` liest die Modelle über die Admin-Scanner-API und die tatsächlich ausgeführten Abfragen aus dem
Workspace Monitoring. Die Monitoring-Datenbank findet es selbst, alternativ `--monitoring <Abfrage-URI>=<Datenbank>`.
Ohne `-w` prüft es alle aktiven Workspaces. Ergebnis wie immer in `fabscan-tenant/`. Nur Lesezugriffe.

Modelle und Abfragen im Wortlaut speichert `fetch` nicht, der Bericht zitiert nur einzelne Fundstellen. Wer sie zum
Nachprüfen braucht, nimmt `--rohdaten`: Dann entsteht `rohdaten/` mit `scan.json` (Modelle samt DAX und M-Code) und
`abfragen.json`. Ausführende Nutzer stehen dort nur als Pseudonym, außer mit `--klarnamen`; Namen und Mailadressen im
Text einer Abfrage bleiben stehen. Den Ordner nicht mit dem Bericht weitergeben. Liegt er noch aus einem früheren Lauf
da, löscht `fetch` ihn nicht, sondern weist darauf hin.

Findet der Lauf keine Abfragen, steht im Bericht „Nichts geprüft“ statt eines grünen Hakens, und die Hinweise des
Abrufs (Teilscan, fehlendes Monitoring, Workspaces ohne Zugriff) stehen im Bericht, in `zusammenfassung.md` und in
`befunde.json` unter „Abdeckung“ (`coverage.notes`). „Abfluss“ und „Zuordnung“ sind aus Logs bei keinem Client
prüfbar; das steht einmal unter „Abdeckung“ und zählt nicht in den Kacheln.

**Ohne Fabric-Admin-Rechte** antwortet die Admin-API mit 401 oder 403. `fetch` wechselt dann von selbst in den
Workspace-Modus (oder gleich mit `--ohne-admin`):

- Workspaces aus der normalen Fabric-API, also nur die, in denen das eigene Konto Mitglied ist.
- Modelle per `getDefinition` als TMDL. Dafür braucht es mindestens die Rolle *Mitwirkender*.
- Mit nur Leserecht (getDefinition 403) liest `fetch` Tabellen, Spalten und Measures über `executeQueries` mit
  `INFO.VIEW.TABLES/COLUMNS/MEASURES` (braucht das Build-Recht). Dann fehlen die DAX-Ausdrücke und die Rollen: Die
  Spalte RLS zeigt „?“, „Modell hat keine RLS“ wird nicht gemeldet. Modelle ganz ohne Zugriff stehen mit Fehler in
  der Modell-Übersicht.
- Abfragen wie gehabt aus dem Workspace Monitoring. Keine Tenant-Einstellungen für Admin-APIs nötig.
- Der Bericht heißt dann „Prüfbericht Fabric Apps (Workspaces mit eigenem Zugriff)“ und zeigt den Hinweis, dass es
  ein Teilscan ist.

**Oder als Fabric-Notebook,** falls lokal kein Zugang zu den Admin-APIs besteht:
[`fabscan_tenant.ipynb`](../downloads/fabscan_tenant.ipynb) herunterladen (oder `fabscan notebook`),
in einen Workspace importieren, ein Lakehouse anhängen, Parameter ausfüllen, alle ausführen. fabscan ist darin
eingebettet. Modelle und Abfragen im Wortlaut speichert auch das Notebook nur auf Wunsch (`ROHDATEN = True`).

- **Grundlagen:** die Modelle aus der Admin-Scanner-API und die tatsächlich ausgeführten DAX-Abfragen aus dem
  Workspace Monitoring.
- **Voraussetzungen für den ganzen Tenant (für beide Wege):** Fabric-Admin oder ein für Admin-APIs freigegebener Service Principal, die zwei
  Tenant-Einstellungen *Enhance admin APIs responses with detailed metadata* und *… with DAX and mashup expressions*,
  Workspace Monitoring in den Workspaces mit den Modellen.

**Wo fabscan das Workspace Monitoring findet:** Neues Monitoring legt ein Item vom Typ `Monitoring` an. fabscan
fragt `GET /v1/workspaces/{id}/monitoringItems` (Rückweg `items?type=Monitoring`), meldet ausgeschaltete
Datensammlung und nimmt die KQL-Datenbank `<Workspace>_<Item>_Database`. Liegt sie im zentralen Eventhouse eines
anderen Monitoring-Items, sucht fabscan in den übrigen Workspaces mit eigenem Zugriff. Ohne Monitoring-Item greift
das alte Muster (KQL-Datenbank mit „Monitoring“ im Namen). Die Log-Abfrage braucht nur `Timestamp`,
`OperationName`, `EventText` und `ItemId`; heißt die Tabelle nicht `SemanticModelLogs`, sucht fabscan sie per
`.show tables`.

**Für den ganzen Tenant einrichten**

| Was | Wozu |
| --- | --- |
| Rolle Fabric-Administrator oder ein Service Principal, der für Admin-APIs freigegeben ist | Workspaces, Scanner-API und die Item-Listen `GET /v1/admin/items?type=Monitoring` bzw. `?type=KQLDatabase` |
| Tenant-Einstellungen *Enhance admin APIs responses with detailed metadata* und *… with DAX and mashup expressions* | Tabellen und Measures im Scan |
| Workspace Monitoring in jedem Workspace mit Modellen, am besten als Monitoring-Item mit Weiterleitung an **ein zentrales Eventhouse** (Microsoft empfiehlt dafür einen eigenen Workspace auf eigener Kapazität) | Abfrage-Logs |
| Das prüfende Konto mindestens **Mitwirkender im zentralen Monitoring-Workspace** | Fabric-Admin gibt keinen Datenzugriff; ohne die Rolle bleiben die Datenbanken unlesbar |

Im Admin-Modus holt fabscan die Monitoring-Items und KQL-Datenbanken des ganzen Tenants mit zwei Aufrufen der
Admin-API (statt mehrerer Aufrufe je Workspace) und fragt Datenbanken auf demselben Eventhouse per
`union isfuzzy=true` ab, 25 je Abfrage. Der Bericht nennt Workspaces ohne Monitoring und Datenbanken ohne
Lesezugriff. Eine unlesbare Datenbank bricht den Lauf nicht ab. Ohne Admin-Liste (kein Admin) sucht fabscan je
Workspace wie im Workspace-Modus.

Mit exportierten Dateien geht es auch lokal: `fabscan --scan-result scan.json --query-log logs.csv`.

## Konfiguration: fabscan.json

fabscan liest `fabscan.json` im geprüften Ordner (oder `--config DATEI`) und zusätzlich je gefundener App eine
`fabscan.json` im App-Ordner (neben `rayfin/`). Pfade darin gelten relativ zum Ordner der Datei. Die Werte einer
App-Datei gelten nur für diese App und gehen den Werten der Wurzel vor. So kann ein App-Generator wie dwg je App eine
Datei schreiben, und `fabscan apps/` über mehrere Apps sieht sie alle.

```json
{
  "models": ["../../Finanzmodell.SemanticModel"],
  "connectors": {"meine-app:finanzen": "Finanzmodell"},
  "visibleFilters": [
    {"column": "'Calender'[Year]", "values": [2026]},
    {"column": "'Calender'[Month]", "values": [1, 2, 3, 4, 5, 6, 7, 8], "file": "*/pages/guv-*.dax"},
    "'Kalender'[Ist] = TRUE"
  ],
  "severity": {"LIN-SRC-PERSONAL": "warn", "SEC-NO-RLS": "off"}
}
```

| Feld | Bedeutung |
| --- | --- |
| `models` | Ordner mit `*.SemanticModel`-Ordnern oder direkt ein `X.SemanticModel`-Ordner |
| `connectors` | Zuordnung `"<App-Ordner>:<Konnektor>"` oder `"<itemId>"` → Modellname (`displayName` aus `.platform`) |
| `severity` | Schwere je Regel anders als die Vorgabe: `fail`, `warn`, `info` oder `off` (nicht melden). Gilt für alle Regeln. Der Bericht nennt jede Abweichung im Kopf („Regel X auf ⚠ gesetzt“), `befunde.json` unter `settings`, damit zwei Berichte vergleichbar bleiben. Im Notebook der Parameter `SEVERITY`, bei `fetch` die `fabscan.json` im aktuellen Ordner oder `--config` |
| `visibleFilters` | Feste Filter, die die App den Nutzern sichtbar anzeigt (z. B. als Chip). Je Eintrag `column` als `'Tabelle'[Spalte]` (oder `table` und `column`), `values` (optional, ohne: jeder feste Wert dieser Spalte), `file` (optional, Dateimuster relativ zur App, Text oder Liste), oder ein DAX-Ausdruck als Text (`"'T'[S] = 1"`, `"'T'[S] IN {1, 2}"`, `"TREATAS({2026}, 'T'[Jahr])"`) |

Ein fester Filter in einer Abfrage (`QRY-HARDCODED`), der zu `visibleFilters` passt, wird zum Hinweis ℹ „Fester
Filter, für Nutzer sichtbar“ und zählt nicht für Ampel, Gesamtbild und `--fail-on`. Verglichen werden Tabelle, Spalte
und die Menge der Werte, ohne Rücksicht auf Leerzeichen, Anführungszeichen und Groß/Klein (`TRUE()` = `true`,
`"2026"` = `2026`). Bei mehreren Bedingungen (`&&`) braucht jede einen Eintrag. Nicht gelistete feste Filter bleiben
⚠. Nicht lesbare Einträge nennt fabscan als Hinweis, eine kaputte Datei bricht den Lauf mit Exit-Code 2 ab.

Unbekannte Schlüssel (etwa `modells`), unbekannte Regel-IDs unter `severity` (etwa `SEC-NORLS`) und Pfade unter
`models`, die es nicht gibt, meldet fabscan als Hinweis auf stderr, mit Vorschlag („gemeint ist wohl „models““).
Unbekannte Regeln wirken nicht und stehen deshalb auch nicht unter `settings`. Schlüssel, die mit `$`, `_`, `//`
oder `#` beginnen, gelten als Kommentar. Ausdrücklich angegebene Pfade (`--config`, `--models`) müssen existieren,
sonst endet der Lauf mit einer Zeile auf stderr und Exit-Code 2.

## Was herauskommt

Jeder Lauf schreibt einen Ordner:

| Datei | Für wen |
| --- | --- |
| `bericht.html` | Menschen. Unter dem Titel ein Zählsatz je Themenfarbe („2 von 7 Apps haben mindestens ein rotes Thema, 4 weitere haben ein gelbes …“) und die Zahl akzeptierter und abgelaufener Ausnahmen; die Kacheln zählen genauso, je App die schlechteste Themenfarbe, nicht Befunde nach Schwere. Darunter für Entscheider: Abdeckung, Trend seit dem letzten Lauf, Ampel je Thema, die drei wichtigsten Maßnahmen. Darunter Gesamtbild, Maßnahmenliste, Verlauf und für Entwickler je App Steckbrief, Datenweg als Bild, „Das Wichtigste“ und die eingeklappten Fundstellen. Eine Datei, ohne externe Ressourcen. |
| `zusammenfassung.md` | Chat, Pull Request, Ticket. Beginnt mit demselben Zählsatz; abgelaufene Ausnahmen und Ausnahmen ohne Treffer stehen im Abschnitt „Ausnahmen“ |
| `befunde.json`, `befunde.csv` | Weiterverarbeitung: Power BI, Fabric App, Verlauf über die Zeit. `befunde.json` enthält zusätzlich `trend` und `themes` (Ampel je App) |
| `verlauf.json` | Zeitreihe der letzten 52 Läufe: je Thema, wie viele Apps oder Clients rot, gelb oder grau waren, dazu Abdeckung |

**Datenvertrag** (`schema_version` 4): eine Zeile je Befund mit den Spalten `run_id, run_date, source, scope,
client, client_path, workspace, model, category, category_label, severity, rule, title, headline, why, todo,
occurrences, runs, users, scanner_version, finding_id, status, exception_reason, exception_owner, exception_until,
first_seen, theme`. `first_seen` ist der erste Lauf mit diesem Befund (aus dem Vorlauf übernommen, gleich `run_date`
heißt neu), `theme` das Thema der Ampel.
`finding_id` bleibt über Läufe gleich, `status` ist `offen`, `akzeptiert` oder `abgelaufen`. Das Notebook schreibt
dieselben Spalten in die Tabelle `fabscan_findings` (neue Spalten per `mergeSchema`). So kann ein Bericht oder eine
Fabric App alle Läufe zeigen und „behoben“ von „akzeptiert“ unterscheiden.
Seit Version 4 (fabscan 0.8) enthält `befunde.json`, wenn die Herkunft geprüft wurde, den Block `herkunft`
(`abdeckung`, `knoten`, `kanten`) und bei geänderter Schwere `settings`; die Spalten bleiben gleich.

**Abdeckung:** Im Tenant-Modus steht vor den Befunden, was der Lauf gesehen hat und was nicht: Workspaces mit und
ohne Workspace Monitoring, Modelle (lesbar, nur mit Namen, nicht lesbar), Abfragen und Clients im Zeitraum, dazu
ungeprüfte MDX-Abfragen, abgeschnittene Abfragen (mehr als 400 verschiedene je Client) und die ausgenommenen
Berichtsabfragen.

## Herkunft der Modelle (Lineage)

Woher kommen die Zahlen des Modells, das eine App oder ein Client abfragt? fabscan liest dafür die Partitionen und
Expressions des Modells (TMDL im Repo, getDefinition im Workspace-Modus, M-Ausdrücke der Scanner-API) und verfolgt
jede Modelltabelle zurück:

```
App → Konnektor → Semantikmodell → Modelltabelle → Lakehouse- oder Warehouse-Tabelle → Quelle
```

Ohne weitere Abrufe reicht der Weg bis zur Lakehouse-Tabelle (Direct Lake) oder bis zur Quelle, die das Modell
selbst nennt (Import). **Dahinter** (seit 0.8.1) lädt fabscan nach, wer die Lakehouse-Tabelle füllt: Dataflows Gen2
(mit und ohne CI/CD, beide Zielformate), Dataflows Gen1 und Shortcuts, rekursiv bis Tiefe 4 und nur entlang gefundener
Kanten. Das passiert bei `fabscan fetch` von selbst (abschalten mit `--herkunft-offline`), im Repo-Lauf mit
`--herkunft` (Anmeldung wie bei `fetch`), im Notebook mit `HERKUNFT_ONLINE = True`. Nur GET und getDefinition; ein
Fehler bei einem Objekt (z. B. 400 auf `warehouses` ohne Kapazität, 401 auf einen Gen1-Export) wird zum Hinweis und
hält den Rest nicht auf; 429 wird wie bei `fetch` mit Retry-After wiederholt. Workspaces ohne Zugriff erscheinen als
„Fabric, ohne Zugriff“ (`LIN-SRC-UNKNOWN`), ein Dataflow Gen1 im Weg als `LIN-SRC-GEN1` ℹ. Fabric-SQL-Endpunkte erkennt fabscan am Hostnamen und leitet den Workspace daraus ab (nicht
dokumentiert; geprüft gegen die eigene Tenant-ID, sonst Rückfall „Workspace unbekannt“). Was Lakehouses über
Notebooks, Pipelines oder Uploads befüllt, wertet fabscan nicht aus; der Bericht sagt dann „Herkunft geprüft bis
Lakehouse“.

| Regel | Vorgabe | Auslöser |
| --- | --- | --- |
| `LIN-SRC-PERSONAL` | ✗ | Quelle im persönlichen OneDrive (`…-my.sharepoint.com/personal/…`, auch über `Web.Contents`): die Zahlen einer geteilten App hängen am Konto einer Person |
| `LIN-SRC-LOCAL` | ⚠ | `File.Contents`, `Folder.Files` oder ein Laufwerkspfad (`C:\`, `\\server`): Gateway und Rechner im Datenweg |
| `LIN-SRC-EMBEDDED` | ⚠ | Daten im Modell selbst („Daten eingeben“, `Binary.FromText`, `#table` mit Zeilen) |
| `LIN-SRC-UNKNOWN` | ℹ | Konnektor nicht erkannt (eigene Konnektoren), Quelle nicht lesbar; grau, wenn keine Tabelle eine Herkunft hat |
| `LIN-SRC-GEN1` | ℹ | Dataflow Gen1 im Datenweg (nur mit Nachladen): Hinweis für eine spätere Umstellung |
| `LIN-SRC-EXTERNAL` | ℹ | Datenbank, Web, OData, ADX außerhalb von Fabric (Eventhouse, OneLake und SQL-Endpunkte in Fabric zählen nicht) |

Kein Befund: im Modell erzeugte Tabellen (Kalender aus `List.Dates`, leere Tabellen, berechnete Tabellen,
Kennzahlen-Tabellen). Die Befunde hängen am Modell, nicht am Tabellennamen (stabile Befund-ID), und die
Maßnahmenliste bündelt sie je Modell für die Modell-Verantwortlichen. Die Schwere lässt sich je Regel über
`severity` ändern.

Im Bericht steht je App eine **Spaltenansicht** Quelle | Dataflow | Lakehouse | Modelltabelle | App, dazu die Wege als
Tabelle. Pfade unter `C:\Users\<name>\` und OneDrive-Adressen unter `/personal/<konto>/` erscheinen als Pseudonym wie
Nutzerkennungen aus den Logs (Klartext nur mit `--klarnamen`). M-Code selbst steht nie im Bericht. Im Tenant-Bericht
zeigt die Modell-Übersicht zusätzlich eine Kurzform der Herkunft je Modell; Befunde gibt es nur für Modelle, die
Clients abfragen.

Der Parser für M und TMDL stammt aus dem Lineage-Notebook „Lineage: Dataflows (Gen1/Gen2), Semantikmodelle und
Shortcuts“ von **Artur König** (Contributor, MIT-Lizenz) und ist für fabscan angepasst (`fabscan/herkunft.py`).

## Ampel je Thema, Maßnahmen und Trend

Statt einer Gesamtnote beantwortet der Bericht fünf Fragen je App oder Client:

| Thema | Frage | ✗ kritisch, wenn | ? nicht prüfbar, wenn |
| --- | --- | --- | --- |
| Eine Zahl | Rechnet die App selbst oder verändert sie Kennzahlen? | Measure überschrieben, Modell-Kennzahl anders nachgerechnet | Modell nicht gefunden, nur MDX |
| Zeilensicherheit | Sieht jeder nur, was er sehen darf? | App-Identität am Modell, Service Principal auf RLS-Modell | Modell nicht gefunden, Rollen nicht lesbar |
| Datenweg | Kommt alles aus dem Modell, und woher kommt das Modell? | Feld oder Tabelle fehlt, Quelle am Modell vorbei mit App-Identität, Modell liest aus persönlichem OneDrive | kein Modell zugeordnet, Herkunft des Modells nicht erkennbar |
| Abfluss | Gehen Daten ohne Anmeldung, an fremde Server, in den Browser? | Geheimnis im Code, anonyme Datenrolle | Tenant: das Log kennt keine Ergebnismengen |
| Zuordnung | Wie sicher ist, wer der Client ist? | entfällt | Client ohne Anwendungsnamen; im Tenant immer mindestens ⚠ (Name kommt vom Client) |

✓ heißt nur „geprüft und unauffällig“. Ein gefundener Befund geht vor „nicht prüfbar“. Hinweise (ℹ) und bewusst
akzeptierte Befunde färben nicht.

Die **Maßnahmenliste** bündelt ✗ und ⚠ je Regel über alle Apps (bei Modell-Themen je Modell) zu einer Zeile: was los
ist, nächster Schritt, wer handelt (App-Team, Modell-Verantwortliche, im Tenant mit Workspace), grober Aufwand,
betroffene Apps und Status (neu, offen seit, Ausnahme abgelaufen).

Der **Trend** vergleicht über die stabile Befund-ID mit dem Vorlauf: „3 neu, 5 behoben, 12 unverändert,
2 bewusst akzeptiert“, dazu neue und verschwundene Apps oder Clients. Behoben zählt nur, wenn die App wieder geprüft
wurde. Standard ist die `befunde.json` im Ausgabeordner, also einfach immer in denselben Ordner schreiben; das Notebook
nimmt den jüngsten Lauf unter `OUTPUT_DIR` und führt `verlauf.json` dort fort (Parameter `TREND`).

**Nutzerkennungen** erscheinen nur als Pseudonym „Kennung-<12 Zeichen>“ (HMAC-SHA-256 mit einem geheimen Salz),
auch in Pfaden (`C:\Users\<name>\`, `/Users/<name>/`, `\\server\home$\<name>\`), bei persönlichem OneDrive
(`/personal/<konto>/`, `cid=…`) und bei Mailadressen in Quelladressen und Abfragetexten. Das gilt für Titel, Erklärung und
Belege jeder Regel. Befund-IDs hängen nicht vom Salz ab.
Das Salz entsteht beim ersten Lauf zufällig in `~/.config/fabscan/pseudonym-salz` (anderer Ort:
`FABSCAN_PSEUDONYM_SALZ_DATEI`; das Notebook legt es unter `OUTPUT_DIR/.pseudonym-salz` ab). Kennungen sind damit
über Läufe gleich, solange das Salz dasselbe ist; in CI das Salz als Geheimnis in `FABSCAN_PSEUDONYM_SALZ` setzen.
Es ist ein Pseudonym, keine Anonymisierung: wer das Salz kennt, kann Kennungen zuordnen. Technische Identitäten
(App-IDs, `app@…`) bleiben lesbar. Klartext nur mit `--klarnamen` bzw. im Notebook `KLARNAMEN = True`.

**Geheimnisse** (Schlüssel, Token, Kennwörter in Adressen, Headern und Verbindungszeichenfolgen) ersetzt fabscan in
jedem Titel, jeder zitierten Zeile und Quelladresse durch „‹entfernt›“, in allen vier Ausgabedateien. Bei Skripten von
fremden Servern (`SEC-CDN`) fallen alle Werte in der Adresse weg, außer üblichen wie `family` oder `v`. Erkannt werden
Muster: Ein Kennwort unter einem unüblichen Namen bleibt stehen, den Bericht vor der Weitergabe ansehen.
`befunde.csv` ist UTF-8 mit BOM; Zellen, die Excel als Formel lesen würde, beginnen mit `'`.

## Ausnahmen: Befunde bewusst akzeptieren

Ein Befund, der geprüft und gewollt ist, kommt mit Begründung in `fabscan-ausnahmen.json` (im Repo bzw. im
aktuellen Ordner, oder `--ausnahmen DATEI`, im Notebook Parameter `AUSNAHMEN`):

```json
{"ausnahmen": [
  {"id": "3f2a9c1b7d4e-a81c03", "begruendung": "Demo-Daten, alle dürfen alles sehen",
   "verantwortlich": "Team Finance", "bis": "2027-03-31"},
  {"regel": "SEC-AUTH", "client": "Pipeline*", "modell": "Finanzmodell",
   "begruendung": "Nächtlicher Export, nur für das Data-Team", "verantwortlich": "Data Platform"}
]}
```

Die ID steht im Bericht bei jedem Befund (Abschnitt für Entwickler) und in `befunde.json` (`exception_id`). Sie
besteht aus der Befund-ID und, bei Befunden mit Fundstellen, dem Stand der Fundstellen (`<id>-<stand>`). Kommt eine
Fundstelle dazu oder ändert sich eine, gilt die Ausnahme nicht mehr; fabscan nennt dann die neue ID, damit der
Befund neu angesehen wird. Ein `bis`, das kein Datum der Form `JJJJ-MM-TT` ist, macht die Ausnahme ungültig. Statt einer ID geht auch
eine Regel, eingeschränkt auf `client`, `modell` und `workspace` (Platzhalter `*`). Ohne Begründung gilt eine
Ausnahme nicht. Akzeptierte Befunde zählen nicht für Ampel, Gesamtbild und `--fail-on`, stehen aber im Abschnitt
„Bewusst akzeptiert“ und in den Daten. Nach dem Datum `bis` zählen sie wieder, mit Vermerk. Abgelaufene Ausnahmen
und Ausnahmen ohne Treffer nennt fabscan nach dem Lauf in einer Zeile auf stderr (auch mit `-q`), in
`zusammenfassung.md` und im Bericht, damit veraltete auffallen; `befunde.json` führt sie unter `ausnahmen.abgelaufene`
und `ausnahmen.unbenutzt`. Unbekannte Schlüssel in der Datei, etwa `exceptions` statt `ausnahmen` oder `reason`
statt `begruendung`, meldet fabscan als Hinweis mit Vorschlag; sie wirken nicht.

## In CI

```yaml
- run: pip install "git+https://github.com/Losveratos/PowerBI-Kitchen-.git#subdirectory=fabric-app-scanner"
- run: fabscan . -o fabscan-bericht --fail-on fail --fail-on-unchecked
- uses: actions/upload-artifact@v4
  if: always()
  with: { name: fabscan-bericht, path: fabscan-bericht }
```

## Prüfregeln

| Regel | Stufe | Bedeutung |
| --- | --- | --- |
| `CALC-RAW` | ⚠ | Abfragen liefern nur Rohzeilen, kein Measure des Modells |
| `CALC-DEFINE`, `CALC-PROJ` | ⚠ | eigene Kennzahlen bzw. Ausdrücke in der Abfrage |
| `CALC-TS` | ⚠/ℹ | Code rechnet mit Abfragefeldern. ⚠ bei Summen, Quoten und Differenzen aus Abfragefeldern oder wenn die Abfragen nur Rohzeilen liefern; ℹ bei Formatierung, Skalierung und Layout |
| `LIN-MISSING-TABLE`, `LIN-MISSING-FIELD` | ✗ | Verweis existiert im Modell nicht |
| `LIN-NO-MODEL`, `LIN-OTHER-SOURCE` | ⚠ | Modell nicht im Repo, Datenweg am Modell vorbei |
| `LIN-UNREADABLE` | ⚠ | `rayfin.yml`, Modell-Datei oder Quelldatei nicht lesbar (Schreibweise, Kodierung, Binärdatei, Verweis aus dem Repo heraus). Die betroffenen Themen sind „nicht prüfbar“ statt grün |
| `LIN-SRC-PERSONAL` | ✗ | Modell liest aus persönlichem OneDrive (einstellbar über `severity`) |
| `LIN-SRC-LOCAL`, `LIN-SRC-EMBEDDED` | ⚠ | Modell liest lokale Dateien bzw. enthält eingegebene Daten |
| `LIN-SRC-UNKNOWN`, `LIN-SRC-EXTERNAL`, `LIN-SRC-GEN1` | ℹ | Herkunft nicht erkennbar (auch: Workspace ohne Zugriff), Quelle außerhalb von Fabric, Dataflow Gen1 im Weg |
| `SEC-AUTH` | ✗/⚠/ℹ | Repo: App-Identität statt angemeldeter Nutzer; bei `application` ist das der Besitzer des App-Items. Tenant: Service Principal, ⚠ nur auf einem Modell mit RLS (mindestens eine Rolle mit Filterausdruck; RLS filtert Service Principals nicht), sonst ℹ |
| `SEC-ANON` | ✗/⚠ | `@role('anonymous', …)` an einer Entität: Daten ohne Anmeldung erreichbar. ✗ an einer Konnektor-Entität (Daten aus Fabric), sonst ⚠ (eigener Titel bei update, delete, `*`). Wirkt nur mit dem Tenant-Schalter für anonymen Zugriff, den fabscan im Repo nicht sieht |
| `SEC-BUILD` | ℹ | Delegierter Semantikmodell-Connector: jeder App-Nutzer braucht Build, und Build gilt auch für Excel, XMLA und REST |
| `SEC-SECRET`, `SEC-TRACKED` | ✗ | Geheimnis im Code, `.env` o. Ä. im Repo |
| `SEC-HIDDEN` | ⚠/ℹ | ausgeblendetes Feld abgefragt (⚠ bei vertraulich klingendem Namen); Sortier- und Schlüsselspalten zählen nicht |
| `SEC-NO-RLS` | ℹ | Modell ohne Rollen oder nur mit Rollen ohne Filterausdruck |
| `SEC-CDN`, `SEC-EXTERNAL`, `SEC-STORAGE`, `SEC-HTML`, `SEC-CLIENT-RLS` | ⚠ | fremde Server, Browser-Speicher, HTML-Injektion, Nutzerfilter im Browser |
| `QRY-SHADOW` | ✗ | `DEFINE MEASURE` überschreibt ein Modell-Measure |
| `QRY-OVERRIDE`, `QRY-HARDCODED`, `QRY-REPLACE` | ⚠ | Filter aufgehoben (`ALL`, `REMOVEFILTERS` …, nicht `KEEPFILTERS`), feste Filterwerte, Textersetzung in Abfragen. `QRY-HARDCODED` ist ℹ, wenn der Filter in `fabscan.json` als sichtbar gemeldet ist |
| `DEV-TRANSFORM`, `DEV-NAME` | ⚠ | Runden/Bereinigen in der Abfrage, Modell-Kennzahl nachgerechnet |

## Grenzen

fabscan erkennt Muster und versteht DAX und TypeScript nicht vollständig. Befunde sind Hinweise zum Prüfen,
kein Urteil. Abfragen, die erst zur Laufzeit entstehen, sind nur teilweise sichtbar. Welche Anwendung hinter einem
Eintrag in den Tenant-Logs steckt, hängt davon ab, was der Client meldet.

## Entwicklung

```bash
cd fabric-app-scanner
python3 -m unittest discover -s tests          # 228 Tests
python3 -m fabscan skill --ziel ../.claude/skills/fabscan   # Skill im Repo aktualisieren
python3 -m fabscan skill --zip ../downloads/fabscan-skill.zip
python3 -m fabscan notebook -o ../downloads/fabscan_tenant.ipynb
```

Die Testdaten unter `tests/fixtures/` haben absichtlich kein `.platform`, damit eine Fabric-Git-Integration sie nicht
als Item übernimmt; die Tests legen eine Kopie mit den richtigen Namen an.

Lizenz: MIT · Daten-WG Knowledge Kitchen. Contributor: Artur König (Parser für die Herkunft, `fabscan/herkunft.py`).
