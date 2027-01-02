# fabscan · Governance-Prüfung für Fabric Apps

> Markdown-Fassung von [fabscan.html](../fabscan.html) · https://datenwgknowledgekitchen.com/fabscan.html · generiert mit scripts/build_md.py — bei Abweichungen gilt die HTML-Fassung.

Werkzeug · Version 0.8.3 · Stand 02.01.2027

Rechnet die Fabric App mit den Kennzahlen des Semantikmodells oder mit eigener Logik? Sieht jeder nur, was er sehen darf? Kommt alles aus dem Modell, und woher kommt das Modell? fabscan liest App-Code, Modelle und die tatsächlich ausgeführten Abfragen und schreibt das Ergebnis als Bericht in Klartext: Ampel je Thema, Maßnahmen mit Verantwortlichen, Trend seit dem letzten Lauf.

nur lesend · Python ab 3.10, keine Abhängigkeiten · auch ohne Admin-Rechte · CLI, Claude-Skill, Fabric-Notebook · MIT-Lizenz

**Schaubild: So arbeitet fabscan.** Vier Eingänge: das App-Repo mit Code, Abfragen, rayfin.yml und dem Modell als TMDL; Workspaces und Modelle über die Fabric-API; die ausgeführten DAX-Abfragen aus dem Workspace Monitoring; das Fabric-Notebook, das denselben Ablauf im Tenant ausführt. fabscan prüft nur lesend mit fünf Regelgruppen: rechnet die App selbst, ist der Datenweg vollständig, Identität, Zeilensicherheit und fremde Server, veränderte Filter oder Measures, nachgerechnete Werte. Dabei zählen Ausnahmen mit Begründung, fabscan.json je App, der Vorlauf für den Trend und Pseudonyme für Personen. Heraus kommen ein Bericht mit Ampel je Thema, im Tenant-Modus mit Abdeckung vorab (Eine Zahl, Zeilensicherheit, Datenweg, Abfluss, Zuordnung; Zustände geprüft, prüfen, kritisch, nicht prüfbar), eine Maßnahmenliste mit Trend und Daten als JSON, CSV und Delta-Tabelle. Danach handeln Entscheider, Governance-Team und App-Team; das App-Team behebt und prüft erneut. Dazu seit 0.8 die Herkunft der App-Modelle über Lakehouse, Dataflows und Shortcuts bis zur Quelle, als zweite Frage im Thema Datenweg, mit den Regeln LIN-SRC.

*fabscan nimmt, was es bekommt: ein App-Repo mit dem Modell als TMDL, den Workspace über die Fabric-API oder beides zusammen mit den Abfragen aus dem Workspace Monitoring. Code und Wirklichkeit laufen durch dasselbe Regelwerk. Der Bericht beantwortet fünf Fragen je App oder Client, statt eine Gesamtnote zu vergeben, und sagt im Tenant-Modus vorab, was der Lauf gesehen hat und was nicht. Ein Kasten führt zur passenden Stelle in der Doku.*

## Wenn Apps außerhalb der Berichte rechnen

Fabric Apps, Notebooks, Skripte und Agenten fragen Semantikmodelle per DAX ab, ohne den Weg über einen Power-BI-Bericht. Was sie dort tun, sieht weder ein Berichtsreview noch ein Best-Practice-Check am Modell. KI baut solche Apps in Stunden. Jemand muss prüfen, was sie laden, wie sie rechnen und worauf sie zugreifen.

### Eine Zahl bleibt eine Zahl

Überschreibt die App ein Measure, rechnet sie eine Kennzahl im Browser nach, hebt sie Filter auf? Dann zeigt sie andere Werte als der Bericht.

### Code und Wirklichkeit

Im Repo prüft fabscan, was die App tun soll. Im Tenant prüft es, welche Abfragen tatsächlich ankamen. Beides mit denselben Regeln.

### Ohne Admin-Rechte

Wer nur in den eigenen Workspaces Mitglied ist, prüft diese. Mit Fabric-Admin geht der ganze Tenant. fabscan liest in beiden Fällen nur.

### Ehrlich über Lücken

Grün heißt nur „geprüft und unauffällig“. Was nicht prüfbar war, ist grau. Im Tenant-Modus steht die Abdeckung vor den Befunden.

## Drei Leser, ein Bericht

Der Bericht hat zwei Sichten aus denselben Daten: oben für Entscheider, darunter für die Technik. Gemeinsamer Nenner: Befund, Begründung, Maßnahme, Verantwortlicher.

### Governance-Team

Tenant · Monitoring

- Welche Clients fragen welche Modelle außerhalb der Berichte ab, und wie?
- Abdeckung: Workspaces mit und ohne Monitoring, lesbare Modelle, ungeprüfte Abfragen
- Ausnahmen mit Begründung, Verantwortlichem und Ablaufdatum
- Maßnahmen je Modell, mit Workspace und Modell-Verantwortlichen

### App-Entwickler

Repo · CI

- Je App Steckbrief, Datenweg als Bild und „Das Wichtigste“
- Fundstellen mit Datei, Regel und stabiler Befund-ID
- Der Skill behebt auf Wunsch im Code, etwa Abfragen auf Measures umstellen oder Schriften lokal ausliefern, und prüft danach erneut
- `--fail-on fail` stoppt die Pipeline bei kritischen Befunden

### Entscheider

erste Seite

- Gilt die eine Zahl noch? Sieht jemand, was er nicht sehen soll?
- Ampel je Thema statt Gesamtnote
- Die drei wichtigsten Maßnahmen: was, wer, grober Aufwand
- Trend: neu, behoben, unverändert, bewusst akzeptiert

## Im Chat, auf der Kommandozeile oder im Tenant

Überall steckt dasselbe fabscan drin. Der Skill und das Notebook bringen es mit, installieren musst du dafür nichts.

### 1 · In Claude

am einfachsten

1. [fabscan-skill.zip](../downloads/fabscan-skill.zip) in claude.ai unter *Einstellungen → Skills* hochladen, Code-Ausführung muss an sein.
2. Das App-Repo als ZIP in den Chat legen.
3. Fragen: *„Prüf meine Fabric Apps“*.

In Claude Code: nach dem `pip install` aus Weg 2 einmal `fabscan skill` ausführen oder den Ordner `.claude/skills/fabscan/` ins eigene Repo kopieren, dann `/fabscan`. Andere Agenten bekommen `SKILL.md` als Anleitung.

### 2 · Kommandozeile

Repo und CI

```
pip install "git+https://github.com/Losveratos/PowerBI-Kitchen-.git#subdirectory=fabric-app-scanner"
cd mein-app-repo
fabscan
```

Prüft alle Apps (Ordner mit `rayfin/rayfin.yml`) gegen die Semantikmodelle als TMDL im selben Repo. Bericht nach `fabscan-bericht/`.

### 3 · Im Tenant

fetch oder Notebook

```
az login
fabscan fetch -w "Mein Workspace" --days 14
```

Liest Modelle über die Fabric-API und die ausgeführten Abfragen aus dem Workspace Monitoring. Ohne Admin-Rechte wechselt `fetch` von selbst in den Workspace-Modus. Ohne lokalen Zugang: das [Notebook](#download) in Fabric.

| Befehl | Was er tut |
| --- | --- |
| `fabscan [ordner] -o ausgabe` | Apps prüfen, Bericht nach `ausgabe/` (Standard `fabscan-bericht/`) |
| `fabscan --app NAME` | nur eine App |
| `fabscan --models ../modelle` | Modelle aus einem anderen Ordner oder direkt `X.SemanticModel` |
| `fabscan --fail-on fail` | Exit-Code 1 bei kritischen Befunden, für CI |
| `fabscan --vorlauf alt/befunde.json` | Trend gegen einen früheren Lauf (Standard: `befunde.json` im Ausgabeordner) |
| `fabscan --kein-vorlauf` | ohne Trend und ohne `verlauf.json` |
| `fabscan --klarnamen` | Nutzerkennungen im Klartext statt als Pseudonym |
| `fabscan --ausnahmen DATEI` | begründete Ausnahmen (Standard: `fabscan-ausnahmen.json` im Repo bzw. aktuellen Ordner) |
| `fabscan --herkunft` | Herkunft hinter dem Lakehouse nachladen: Dataflows und Shortcuts, nur lesend, Anmeldung wie bei `fetch` |
| `fabscan --config DATEI` | `fabscan.json` (Standard im geprüften Ordner, zusätzlich je App im App-Ordner) |
| `fabscan fetch -w WORKSPACE` | Workspace direkt prüfen, ohne `-w` alle aktiven |
| `fabscan fetch --ohne-admin` | gleich im Workspace-Modus, nur eigene Workspaces |
| `fabscan fetch --monitoring URI=DATENBANK` | Monitoring-Datenbank von Hand angeben statt sie suchen zu lassen |
| `fabscan fetch --herkunft-offline` | Herkunft nur aus den Modellen, ohne Dataflows und Shortcuts nachzuladen |
| `fabscan fetch --include-reports` | auch Abfragen aus Power-BI-Berichten prüfen (Standard: ausgenommen) |
| `fabscan fetch --rohdaten` | Modelle und Abfragen im Wortlaut unter `rohdaten/` speichern (Standard: nicht) |
| `fabscan --scan-result scan.json --query-log logs.csv` | mit exportierten Dateien, ganz ohne Verbindung |
| `fabscan notebook` | Fabric-Notebook für den Tenant-Scan schreiben |
| `fabscan skill` | Skill nach `~/.claude/skills/fabscan`, mit `--zip datei.zip` für claude.ai |

## Was du brauchst, was fabscan dann sieht

fabscan liest nur. Anmeldung per `az login` oder Service Principal (`AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`), im Notebook mit dem Konto, das es ausführt.

| Modus | Voraussetzung | Was fabscan sieht |
| --- | --- | --- |
| Repo | Lesezugriff auf das App-Repo, Python ab 3.10. Keine Verbindung zu Fabric, außer mit `--herkunft` (Anmeldung wie bei `fetch`). | App-Code, Abfragen, `rayfin.yml` und die Modelle als TMDL im Repo oder über `--models` und `fabscan.json`. |
| Ohne Admin | Mitglied im Workspace. Für `getDefinition` mindestens die Rolle Mitwirkender. Mit nur Leserecht braucht es das Build-Recht, dann liest fabscan Tabellen, Spalten und Measures über `INFO.VIEW`. Für die Abfragen Workspace Monitoring und Lesezugriff auf dessen KQL-Datenbank, ohne Monitoring gibt es nur die Modell-Übersicht. | Nur die eigenen Workspaces, keine Tenant-Einstellungen nötig. Mit Leserecht fehlen DAX-Ausdrücke und Rollen: Zeilensicherheit zeigt „?“. Der Bericht trägt den Hinweis „Teilscan“. Workspaces ohne Zugriff im Herkunftsweg erscheinen als „ohne Zugriff“. |
| Mit Admin | Fabric-Administrator oder ein für Admin-APIs freigegebener Service Principal. Tenant-Einstellungen *Enhance admin APIs responses with detailed metadata* und *… with DAX and mashup expressions*. Workspace Monitoring in jedem Workspace mit Modellen, am besten an ein zentrales Eventhouse. | Alle aktiven Workspaces, Modelle mit Measures und Rollen über die Scanner-API, Abfragen aus dem Monitoring, Abdeckung über den Tenant. |

> Fabric-Admin gibt keinen Datenzugriff. Für die Abfrage-Logs braucht das prüfende Konto mindestens die Rolle Mitwirkender im zentralen Monitoring-Workspace, sonst bleiben die Datenbanken unlesbar. Eine unlesbare Datenbank bricht den Lauf nicht ab, sie steht in der Abdeckung.

## Fünf Fragen statt einer Note

Je App oder Client bekommt jedes Thema einen von vier Zuständen. Ein gefundener Befund geht vor „nicht prüfbar“. Hinweise und bewusst akzeptierte Befunde färben nicht.

**Eine Zahl**

*Rechnet die App selbst oder verändert sie Kennzahlen?* Kritisch, wenn sie ein Measure überschreibt oder eine Modell-Kennzahl anders nachrechnet.

**Zeilensicherheit**

*Sieht jeder nur, was er sehen darf?* Kritisch bei App-Identität am Modell oder einem Service Principal auf einem Modell mit RLS (Rollen mit Filter), denn RLS filtert Service Principals nicht.

**Datenweg**

*Kommt alles aus dem Modell, und woher kommt das Modell?* Kritisch, wenn Felder oder Tabellen fehlen, die App mit eigener Identität am Modell vorbei liest oder das Modell aus einem persönlichen OneDrive liest. Grau, wenn die Herkunft nicht erkennbar ist.

**Abfluss**

*Gehen Daten ohne Anmeldung, an fremde Server oder in den Browser?* Kritisch bei Geheimnissen im Code oder einer anonymen Datenrolle.

**Zuordnung**

*Wie sicher ist, wer der Client ist?* Nie kritisch, im Tenant aber immer mindestens gelb, weil der Client seinen Namen selbst meldet.

✓ geprüft und unauffällig · ⚠ prüfen · ✗ kritisch · ? nicht prüfbar, etwa Modell nicht gefunden oder nur MDX

## Was fabscan im Einzelnen prüft

Jede Regel hat eine ID. Die vollständige Liste mit Stufen steht im [README](https://github.com/Losveratos/PowerBI-Kitchen-/tree/main/fabric-app-scanner#prüfregeln).

| Gruppe | Frage | Beispiele |
| --- | --- | --- |
| CALC · Berechnung | Rechnet die App selbst, statt Measures abzufragen? | Rohzeilen statt Measures, eigene Kennzahlen per `DEFINE`, Rechnen im TypeScript |
| LIN · Datenweg | Ist der Weg App, Abfrage, Modell, Quelle vollständig? | Feld oder Tabelle fehlt im Modell, Modell nicht im Repo, Lakehouse am Modell vorbei, Modell liest aus persönlichem OneDrive oder lokalen Dateien (siehe [Herkunft](#herkunft)) |
| SEC · Sicherheit | Wer greift zu, und wohin gehen Daten? | App-Identität statt Nutzer, anonyme Datenrolle, Geheimnisse, ausgeblendete Felder, fremde Server und Schriften, Browser-Speicher |
| QRY · Abfrage verändert | Werden Filter oder Measures verändert? | Measure überschrieben, `ALL` und `REMOVEFILTERS`, feste Filterwerte, Textersetzung |
| DEV · Abweichung | Weicht die App vom Modell ab? | Runden oder Bereinigen in der Abfrage, Modell-Kennzahl im Code nachgerechnet |

Feste Filter, die die App den Nutzern sichtbar anzeigt, meldet man in `fabscan.json` unter `visibleFilters`. Sie werden dann zum Hinweis und zählen nicht für die Ampel.

```json
{
  "models": ["../../Finanzmodell.SemanticModel"],
  "visibleFilters": [{"column": "'Kalender'[Jahr]", "values": [2026]}],
  "severity": {"LIN-SRC-PERSONAL": "warn"}
}
```

Geprüfte und gewollte Befunde kommen mit Begründung in `fabscan-ausnahmen.json`, per Befund-ID oder per Regel mit Platzhaltern. Ohne Begründung gilt eine Ausnahme nicht, nach dem Datum `bis` zählt der Befund wieder.

```json
{"ausnahmen": [
  {"id": "3f2a9c1b7d4e", "begruendung": "Demo-Daten, alle dürfen alles sehen",
   "verantwortlich": "Team Finance", "bis": "2027-03-31"}
]}
```

## Woher kommen die Zahlen des Modells?

Das Thema Datenweg fragt zweimal: kommt alles aus dem Modell, und woher kommt das Modell. fabscan liest dafür die Partitionen und Expressions des Modells (TMDL im Repo, getDefinition im Workspace-Modus, M-Ausdrücke der Scanner-API) und verfolgt jede Modelltabelle zurück. Geprüft werden nur Modelle, die eine App bindet oder ein Client abfragt.

```
App → Konnektor → Semantikmodell → Modelltabelle → Lakehouse- oder Warehouse-Tabelle → Dataflow oder Shortcut → Quelle
```

### Aus dem Modell allein

Ohne weiteren Abruf reicht der Weg bis zur Lakehouse-Tabelle (Direct Lake) oder bis zur Quelle, die das Modell selbst nennt (Import). Der Repo-Lauf macht dafür keinen einzigen API-Aufruf.

### Dahinter nachladen

Wer die Lakehouse-Tabelle füllt: Dataflows Gen2 und Gen1 sowie Shortcuts, bis Tiefe 4 und nur entlang gefundener Wege. Bei `fetch` von selbst (aus mit `--herkunft-offline`), im Repo mit `--herkunft`, im Notebook mit `HERKUNFT_ONLINE`. Nur GET und getDefinition.

### Im Bericht

Je App eine Spaltenansicht Quelle, Dataflow, Lakehouse, Modelltabelle, App, dazu die Wege als Tabelle. Pfade mit Nutzernamen und OneDrive-Adressen erscheinen als Pseudonym, M-Code nie.

| Regel | Vorgabe | Auslöser |
| --- | --- | --- |
| `LIN-SRC-PERSONAL` | ✗ kritisch | Quelle im persönlichen OneDrive: die Zahlen einer geteilten App hängen am Konto einer Person |
| `LIN-SRC-LOCAL` | ⚠ prüfen | lokale Dateien oder Laufwerkspfade: Gateway und Rechner im Datenweg |
| `LIN-SRC-EMBEDDED` | ⚠ prüfen | Daten im Modell selbst, etwa über „Daten eingeben“ |
| `LIN-SRC-UNKNOWN` | ℹ Hinweis | Konnektor nicht erkannt, Quelle nicht lesbar oder Workspace ohne Zugriff; grau, wenn keine Tabelle eine Herkunft hat |
| `LIN-SRC-GEN1` | ℹ Hinweis | Dataflow Gen1 im Datenweg, Hinweis für eine spätere Umstellung |
| `LIN-SRC-EXTERNAL` | ℹ Hinweis | Datenbank, Web, OData oder ADX außerhalb von Fabric (Eventhouse, OneLake und SQL-Endpunkte in Fabric zählen nicht) |

Kein Befund gibt es für Tabellen, die im Modell entstehen, etwa Kalender, berechnete oder leere Tabellen. Die Befunde hängen am Modell, nicht am Tabellennamen, und die Maßnahmenliste bündelt sie je Modell für die Modell-Verantwortlichen. Die Schwere jeder Regel lässt sich in `fabscan.json` unter `severity` ändern (`fail`, `warn`, `info`, `off`); der Bericht nennt jede Abweichung im Kopf.

## Ein Ordner je Lauf

Immer in denselben Ordner schreiben, dann vergleicht fabscan von selbst mit dem Vorlauf.

| Datei | Für wen und wofür |
| --- | --- |
| `bericht.html` | Menschen. Oben Abdeckung (im Tenant-Modus), Trend, Ampel je Thema und die drei wichtigsten Maßnahmen, darunter Gesamtbild, Maßnahmenliste, Verlauf und je App die Fundstellen und die Herkunft als Spaltenansicht. Eine Datei ohne externe Ressourcen. |
| `zusammenfassung.md` | Chat, Pull Request, Ticket |
| `befunde.json`, `befunde.csv` | Weiterverarbeitung in Power BI oder einer Fabric App. Eine Zeile je Befund mit stabiler `finding_id`, Status offen, akzeptiert oder abgelaufen, erstem Auftreten und Thema (Datenvertrag Version 4, dazu in `befunde.json` der Block `herkunft`) |
| `verlauf.json` | Die letzten 52 Läufe: je Thema rote, gelbe und graue Apps, dazu Abdeckung |
| `fabscan_findings` | Delta-Tabelle aus dem Notebook mit denselben Spalten, für einen Bericht über alle Läufe |

### Maßnahmenliste

Bündelt kritische und zu prüfende Befunde je Regel über alle Apps zu einer Zeile: was los ist, nächster Schritt, wer handelt, grober Aufwand, betroffene Apps, Status.

### Trend

„3 neu, 5 behoben, 12 unverändert, 2 bewusst akzeptiert“, dazu neue und verschwundene Apps oder Clients. Behoben zählt nur, wenn die App wieder geprüft wurde.

### Pseudonyme

Nutzerkennungen erscheinen als „Kennung-“ mit zwölf Zeichen, gebildet mit einem geheimen Salz je Installation und damit gleich über Läufe. Das gilt auch für Nutzernamen in Pfaden, persönliches OneDrive und Mailadressen in Abfragen. Es ist ein Pseudonym, keine Anonymisierung. Technische Identitäten bleiben lesbar. Klartext nur mit `--klarnamen`.

### Geheimnisse und Rohdaten

Kennwörter, Schlüssel und Token in zitierten Zeilen und Adressen ersetzt fabscan durch „‹entfernt›“, in allen Ausgabedateien. Erkannt werden übliche Namen und Formate, deshalb den Bericht vor der Weitergabe ansehen. Modelle und Abfragen im Wortlaut speichert der Tenant-Lauf nur mit `--rohdaten`, im Notebook mit `ROHDATEN = True`. Diese Dateien bleiben beim Team.

## Was fabscan nicht tut

fabscan prüft Governance in kooperativen Umgebungen. Drei Dinge lässt es mit Absicht anderen Werkzeugen.

1. ### Kein Tenant-Inventar, kein Activity-Log-Archiv Berechtigungen über alles, Freigaben, Labels, Gateways, ungenutzte Inhalte und Kapazität leisten FUAM und der Govern-Bericht, mit Admin-Rechten, die fabscan gerade nicht voraussetzen will.
2. ### Keine Modell-Prüfung nach Best Practice, keine Gesamtnote Modellqualität gehört Tabular Editor und Semantic Link Labs. Eine einzelne Zahl oder ein Reifegrad würde eine Vollständigkeit behaupten, die fabscan nicht hat.
3. ### Keine Angriffserkennung Keine Anomalie-Alarme, keine Suche nach Prompt Injection, keine Aussage, ob sich ein Client als Bericht ausgibt. Die Felder im Log kommen vom Client selbst, für Echtzeit gibt es Defender und Purview.

> FUAM zeigt, was es gibt und was geschieht. fabscan zeigt, ob außerhalb der Berichte anders gerechnet oder an der Zeilensicherheit vorbei gelesen wird.

## Befunde sind Hinweise, kein Urteil

### Grenzen

- fabscan erkennt Muster und versteht DAX und TypeScript nicht vollständig.
- Abfragen, die erst zur Laufzeit entstehen, sind nur teilweise sichtbar.
- Welche Anwendung hinter einem Log-Eintrag steckt, hängt davon ab, was der Client meldet.
- Excel und andere MDX-Clients werden gezählt, aber nicht geprüft.
- Fabric Apps sind in Preview, Regeln dazu altern schnell. Der Leser-Weg nutzt `INFO.VIEW` über `executeQueries` entgegen dem Wortlaut der REST-Referenz und kann sich ändern.
- Was Lakehouses über Notebooks, Pipelines oder Uploads befüllt, wertet fabscan nicht aus. Der Bericht sagt dann „Herkunft geprüft bis Lakehouse“.
- Den Workspace eines Fabric-SQL-Endpunkts leitet fabscan aus dem Hostnamen ab. Das ist nicht dokumentiert und wird gegen die eigene Tenant-ID geprüft.

### Abdeckung im Bericht

- Workspaces geprüft, davon mit und ohne Workspace Monitoring
- Modelle lesbar, nur mit Namen oder nicht lesbar
- Abfragen, verschiedene Texte und Clients im Zeitraum
- Nicht geprüft: MDX, abgeschnittene Abfragen (mehr als 400 verschiedene je Client), ausgenommene Berichtsabfragen
- Workspace Monitoring muss je Workspace eingeschaltet sein, gibt es nur auf Fabric- oder Premium-Kapazität und kostet Kapazität.

## Was kommt

### 0.9 · Herkunft im ganzen Tenant

geplant

fabscan soll die Herkunftstabellen lesen, die ein Lineage-Notebook im Tenant schreibt, statt den Tenant selbst abzuholen. Ein Tenant-Inventar wird fabscan damit nicht: Es bleibt bei den Modellen, die Apps und Clients tatsächlich nutzen.

### Danach, mit echten Logs

Roadmap

- Clients nach ihren Spuren im Log einordnen, mit Vertrauensstufe
- Abfragen um Nutzer, Identität, Status und Ergebniszeilen erweitern
- Wirksamkeit der Zeilensicherheit für beobachtete Modelle: wer mit Schreibrecht wird nicht gefiltert

## Version 0.8.3 holen

Beide Dateien enthalten fabscan 0.8.3 vom 02.01.2027. Keine Telemetrie, nichts wird nachgeladen. Netzzugriffe gibt es nur im Tenant-Modus und mit `--herkunft`, lesend auf die Fabric-APIs des eigenen Tenants.

### Skill für Claude

0.8.3 · ZIP · 147 KB

1. In claude.ai *Einstellungen → Skills* öffnen, Code-Ausführung einschalten.
2. `fabscan-skill.zip` hochladen.
3. App-Repo als ZIP in den Chat legen und *„Prüf meine Fabric Apps“* schreiben.

Für Claude Code: Ordner `fabscan/` aus dem ZIP nach `.claude/skills/` kopieren.

[fabscan-skill.zip 147 KB](../downloads/fabscan-skill.zip)

### Notebook für den Tenant

0.8.3 · ipynb · 200 KB

1. In einen Fabric-Workspace importieren und ein Lakehouse als Standard anhängen.
2. Parameter ausfüllen: `WORKSPACES` (leer heißt alle), `DAYS`, bei Bedarf `MONITORING`, `AUSNAHMEN` und `SEVERITY`. `HERKUNFT_ONLINE` lädt Dataflows und Shortcuts nach (Standard an).
3. *Alle ausführen*. Der Bericht landet unter `Files/fabscan`, die Befunde in der Tabelle `fabscan_findings`.

Mit Admin-Rechten über den ganzen Tenant, ohne Admin-Rechte über die eigenen Workspaces. Lässt sich wöchentlich planen.

[fabscan_tenant.ipynb 200 KB](../downloads/fabscan_tenant.ipynb)

### Kommandozeile

Python ab 3.10

```
pip install "git+https://github.com/Losveratos/PowerBI-Kitchen-.git#subdirectory=fabric-app-scanner"
fabscan --version
```

Keine weiteren Abhängigkeiten. Im Repo dazu ein Beispiel für GitHub Actions und 228 Tests.

[fabric-app-scanner auf GitHub](https://github.com/Losveratos/PowerBI-Kitchen-/tree/main/fabric-app-scanner)

fabscan ist ein Werkzeug der Daten-WG unter MIT-Lizenz und kein Produkt von Microsoft. Microsoft Fabric und Power BI sind Marken von Microsoft. Fabric Apps sind in Preview. Mehr zur Einordnung in die Kette aus MockupKitchen, dwg cli und den Visuals: [Fabric-App-Werkzeugkette](../fabric-app-werkzeugkette.html#fabscan).

---

## Weitere Fassungen dieser Seite

- HTML (maßgeblich): https://datenwgknowledgekitchen.com/fabscan.html
- Englisch: [fabscan_en.html](../fabscan_en.html) · [fabscan_en.md](fabscan_en.md)
- README mit allen Prüfregeln: [fabric-app-scanner/README.md](../fabric-app-scanner/README.md)
- Werkzeugkette: [fabric-app-werkzeugkette.md](fabric-app-werkzeugkette.md)
