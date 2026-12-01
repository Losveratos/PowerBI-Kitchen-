# 05 · Lineage in fabscan: Datenweg je App-Modell und ganzer Tenant (Plan)

Stand: 30.11.2026. Grundlage: fabscan 0.7.0 (Branch `claude/fabscan-070-bericht`, mit 0.6.3 darunter), 04-bewertung.md,
UEBERGABE-0.4.md und das Lineage-Material von Artur König (Notebook mit Stufen collect und build, Tabellenschemata,
Spezifikation und Entwurf einer interaktiven „Lineage-Galaxie“). Das Material liegt außerhalb des Repos und wird hier
nur beschrieben, nicht übernommen. Dazu ein Lesetest gegen sechs echte Workspaces (Abschnitt 5).

Kennzeichnung: **[gemessen]** = im Lesetest beobachtet. **[nicht geprüft]** = aus Doku oder Material übernommen.
**[Einschätzung]** = mein Urteil.

Noch kein Einbau. Dieses Dokument ist die Entscheidungsvorlage.

---

## 0. Kurzurteil

1. **Der Parser aus der Vorlage ist das Wertvolle und passt fast ohne Umbau.** Er ist reine Python-Standardbibliothek
   (`re`, `collections`), liest M aus Dataflows und Import-Partitionen sowie TMDL aus Direct-Lake-Modellen und hat
   im Lesetest 106 von 138 Modelltabellen mit Quell-Partition bis zur Lakehouse-Tabelle oder Quelle verfolgt
   (Lauf 1). Er hat sechs Lücken, davon drei wesentliche, die vor einem Einbau zu schließen sind (Abschnitt 5.4).
2. **Stufe A „Datenweg je App-Modell“ kostet fast nichts zusätzlich.** fabscan holt die TMDL der App-Modelle schon
   (Repo oder getDefinition), wirft Partitionen und Expressions aber heute weg. Für die Herkunft bis zum Lakehouse
   reicht es, sie zu behalten. Erst ab dem Lakehouse (Dataflows, Shortcuts) braucht es weitere, kurze GET-Aufrufe.
3. **Das Thema Datenweg bekommt eine zweite Frage**: nicht nur „kommt alles aus dem Modell“, sondern auch „woher
   kommt das Modell“. Neue Befunde sind gelb, nur persönliches OneDrive ist in der Vorgabe rot
   (einstellbar über `severity`). Lokale Dateien, persönliches OneDrive und im Modell
   eingebettete Daten sind die wertvollsten; im Lesetest kamen alle drei vor.
4. **Stufe B „ganzer Tenant“ ist ein anderes Werkzeug.** Ein Herkunftsgraph über rund 1000 Workspaces ist ein
   Katalog, und 04-bewertung schließt Tenant-Inventar ausdrücklich aus. Empfehlung: fabscan liest in Stufe B die
   Tabellen `lineage_artifacts` und `lineage` des Notebooks, statt selbst den Tenant abzuholen. Die Fortsetzungslogik
   des Notebooks ist gut und sollte dort bleiben.
5. **Die Galaxie gehört nicht in den Prüfbericht.** Für ein App-Modell reicht eine statische Spaltenansicht
   (Quelle → Lakehouse → Modell → App), die druckbar und barrierearm ist. Die Galaxie ist ein guter Explorer für
   Stufe B, als eigene Datei und auf Kitchen-Schriften umgestellt.

---

## 1. Was aus dem Material passt und was nicht

Gemessen an den Grenzen aus 04-bewertung 5.2: kein Tenant-Inventar, keine Modell-BPA, keine Gesamtnote; dazu die
fabscan-Grundsätze „nur lesend“, „ohne Admin“, „nur Standardbibliothek“.

| Baustein | Was er tut | Passt | Passt nicht | Urteil |
|---|---|---|---|---|
| **M-Parser** (`process_chunk`, `parse_mashup`, `find_params`) | Erkennt rund 40 Konnektorfunktionen, Navigation über `workspaceId`/`lakehouseId`/`Id`+`ItemKind`, Parameter, Verweise zwischen Abfragen, Datenziele von Gen2 | Standardbibliothek, deterministisch, gut testbar | Unbekannte Konnektoren und eingebettete Daten fallen still heraus (keine Logzeile); Gen2-Ziele im älteren Format werden als Eingang gelesen | **Übernehmen**, als `fabscan/herkunft.py` mit Tests, Lücken schließen |
| **TMDL-Teil** (`parse_tmdl`) | Partitionen `m`, `entity`, `calculated`, Expressions, `expressionSource` | Ergänzt `tmdl.py`, das Partitionen heute verwirft | Eigene zweite TMDL-Lesung neben `tmdl.py` | **Zusammenführen**: `tmdl.py` liest Partitionen und Expressions mit, der Herkunftsparser bekommt sie fertig |
| **Graphmodell** (`build_graph`, IDs, Typen) | Knoten je Artefakt mit `parent`, Kanten Quelle → Ziel, stabile IDs (`<Modell-ID>.table.<Name>`) | Klare, kleine Struktur; Schema dokumentiert | Lakehouses und Modelle stehen nicht in der Lineage, nur als Parent (für fabscan ist das richtig) | **Übernehmen**, IDs unverändert lassen, damit Stufe B die Notebook-Tabellen lesen kann |
| **Breitensuche** (`build_lineage`) | Alle Paare upstream/downstream mit kürzester Entfernung | Einfach | Die vollständige Tabelle wächst quadratisch; für fabscan unnötig | **Nur bei Bedarf** je Modell rechnen, nicht materialisieren |
| **Collect** (Rohdaten, Stapel, Fortsetzung, Drosselung, `CHANGE_QUERY`, `MAX_DEFINITIONS_PER_WORKSPACE`) | Holt Items, Definitionen, Shortcuts je Workspace, speichert je Stapel, setzt nach Abbruch fort | Robust, transparent (Herzschlag, Wartezeiten je Workspace) | Spark, sempy, `notebookutils`, `requests`; das ist Tenant-Betrieb | **Nicht übernehmen.** Für Stufe A reicht `fetch.Fetcher`; für Stufe B bleibt es im Notebook der Vorlage |
| **`lineage_model_dataflows`** | Gen1-Dataflows upstream je Modell | Nützlich für Migration Gen1 → Gen2 | Kein Governance-Befund im Sinn von fabscan | Höchstens als ℹ-Hinweis im Datenweg |
| **Galaxie** | Canvas-Kräftesimulation, Upstream/Downstream je Knoten, Klickpfad, Tabellenansicht | Vanilla JS, eine Datei, Daten getrennt von Logik, Tabellen als Alternative zum Canvas | Google Fonts, Serifenschrift, für 30 Knoten überdimensioniert, nicht druckbar | **Nicht im Bericht.** Optional in Stufe B als eigene Datei (Abschnitt 4) |

Herkunft und Rechte (entschieden 30.11.2026): Der Parser kommt unter MIT ins Repo, wie fabscan selbst. Artur König
wird als Contributor genannt: im Kopf von `fabscan/herkunft.py`, im README von fabric-app-scanner und im
Commit (`Co-Authored-By`, sofern er eine Adresse dafür nennt).

---

## 2. Stufe A: Datenweg je App-Modell

### 2.1 Umfang

Nur die Modelle, die eine geprüfte App oder ein beobachteter Client abfragt. Kette:

```
App (rayfin.yml) → Konnektor (workspaceId, itemId) → Semantikmodell → Modelltabelle
  → Lakehouse- oder Warehouse-Tabelle → Dataflow, der sie schreibt / Shortcut, der sie spiegelt
  → Quelle (Datenbank, Datei, SharePoint, Web, anderer Dataflow)
```

Ablauf:

1. **Modell**: TMDL ist schon da. Im Repo-Modus aus dem `*.SemanticModel`-Ordner, im Fetch-Modus aus getDefinition.
   `tmdl.py` liest künftig Partitionen (`m`, `entity`, `calculated`) und `expressions.tmdl` mit. Ohne Netz ist die
   Herkunft damit bis zur Lakehouse-Tabelle oder externen Quelle bekannt, bei Fabric-Items allerdings nur mit IDs;
   die Namen kommen aus dem Repo (Fabric-Git) oder aus einem `GET …/items` je Workspace. **[gemessen]** 57 von 61
   Direct-Lake-Tabellen bis zur Lakehouse- oder Warehouse-Tabelle aufgelöst, Tiefe 1; die übrigen 4 enden an einem
   Fabric-SQL-Endpunkt, der als externe Quelle erscheint (Lücke 3 in 5.4).
2. **Dahinter** (nur mit `fabscan fetch` oder `--herkunft`): für jeden Workspace, auf den die Modelle zeigen, Items,
   Lakehouse-Eigenschaften (SQL-Endpoint, Schemas), Dataflow-Liste, Dataflow-Definitionen und Shortcuts. Rekursiv
   höchstens bis Tiefe 4 und nur entlang gefundener Kanten.
3. **Ende des Weges**: Lakehouse-Tabellen, die weder ein Dataflow schreibt noch ein Shortcut spiegelt, werden von
   Notebooks, Pipelines oder Uploads befüllt. Das wertet die Vorlage nicht aus und fabscan auch nicht. Der Bericht
   sagt das als Abdeckung („geprüft bis Lakehouse“), nicht als Befund.

### 2.2 Neue Befunde im Thema Datenweg

Alle gelten für die Herkunft eines Modells, das eine App oder ein Client tatsächlich abfragt. Sie färben das Thema
Datenweg höchstens gelb, mit einer Ausnahme: persönliches OneDrive hinter einer App ist in der Vorgabe rot
(entschieden 30.11.2026), weil die Zahlen einer geteilten App dann am Konto einer Person hängen.

**Schwere einstellbar** (neu, gilt für alle Regeln, nicht nur Lineage): `fabscan.json` bekommt den Schlüssel
`severity`, z. B. `{"severity": {"LIN-SRC-PERSONAL": "warn"}}`; im Notebook der Parameter `SEVERITY = {}`. Erlaubt
sind `fail`, `warn`, `info`, `off`. Der Bericht nennt jede geänderte Vorgabe im Kopf („Regel X auf ⚠ gesetzt“), damit
zwei Berichte vergleichbar bleiben, und `befunde.json` führt sie unter `settings`. Damit lässt sich auch der
Fehlalarm-Punkt aus 04-bewertung 5.1 (Nr. 1) je Organisation lösen.

| Regel | Schwere | Ampel | Auslöser | Warum es zählt | Im Lesetest |
|---|---|---|---|---|---|
| `LIN-SRC-LOCAL` | ⚠ | gelb | `File.Contents`, `Folder.Files`, `Excel.Workbook` auf Laufwerkspfad (`C:\`, `\\server`) | Aktualisierung hängt an Gateway und Rechner, Zahl nicht reproduzierbar | 3 von 7 Modellen im App-Workspace (32 Tabellenwege), dazu 1 Dataflow |
| `LIN-SRC-PERSONAL` | ✗ (einstellbar) | rot | SharePoint oder OneDrive unter `-my.sharepoint.com/personal/` (auch über `Web.Contents`) | Quelle gehört einer Person, verschwindet mit ihrem Konto | 2 Dataflows |
| `LIN-SRC-EMBEDDED` | ⚠ | gelb | Tabelle aus `Binary.FromText`/`Json.Document`/`Table.FromRows` mit Daten im Code (Daten eingeben) | Zahlen ohne Herkunft, Änderung nur durch neues Veröffentlichen | 1 Modell, 15 von 15 Tabellen |
| `LIN-SRC-UNKNOWN` | ℹ | grau, wenn keine Tabelle eine Herkunft hat | Konnektor nicht erkannt (eigene Konnektoren, Erweiterungen), Fabric-Item in Workspace ohne Zugriff (über den Hostnamen als Fabric erkannt, siehe 5.4 Punkt 3) | Ehrlich: hier endet die Prüfung | 1 Modell mit eigenem Konnektor (8 Tabellen), 2 Fabric-SQL-Endpunkte ohne Zugriff, 2 Gen1-Dataflows ohne Besitzrecht |
| `LIN-SRC-EXTERNAL` | ℹ | keine | Datenbank, Web, OData, ADX außerhalb von Fabric | Kontext für „eine Zahl“: wer pflegt die Quelle | Azure Data Explorer, Azure SQL, OData, Web (Rohdateien auf GitHub) |
| `LIN-SRC-GEN1` | ℹ | keine | Dataflow Gen1 im Pfad | Migrationshinweis (aus `lineage_model_dataflows`) | 0 in App-Pfaden, 19 Gen1 im Bestand |

Kein Befund: im Modell erzeugte Tabellen (`List.Dates`, `#table` leer, berechnete Tabellen, Measure-Tabellen). Der
Parser muss sie aber erkennen, sonst landen sie als „ohne Herkunft“ in der Abdeckung **[gemessen: 9 solcher
Tabellen in Lauf 1]**.

Eigentümer in der Maßnahmenliste: Modell-Verantwortliche (bei `LIN-SRC-*` immer „Modell“, gebündelt je Modell).

### 2.3 Bericht und Datenvertrag

**`befunde.json` und `fabscan_findings`**: keine neue Spalte nötig. Die neuen Regeln laufen über `rule`, `theme = weg`
und `model`. `finding_id` braucht einen stabilen Anker: Modell plus Quell-ID (`source:<funktion>: <adresse>`),
nicht der Tabellenname, damit das Umbenennen einer Tabelle keinen neuen Befund erzeugt.

**Neuer Block `herkunft`** (Datenvertrag `SCHEMA_VERSION` 3 → 4, abwärtskompatibel, nur wenn geprüft):

```json
"herkunft": {
  "abdeckung": {"modelle": 2, "tabellen": 22, "mit_herkunft": 22, "bis_lakehouse": 22, "ohne_zugriff": 0},
  "knoten": [{"id": "...", "name": "...", "typ": "SemanticModelTable", "workspace": "...", "parent": "..."}],
  "kanten": [["<quelle-id>", "<ziel-id>"]]
}
```

Die Typen und IDs entsprechen `lineage_artifacts` des Notebooks, damit Stufe B dieselben Daten liest. Keine
`definition`-Spalte: M-Code enthält Servernamen, Pfade und Nutzernamen (siehe Datenschutz).

**HTML-Bericht**:
* Entscheidersicht: die Ampel Datenweg bekommt den Zusatz „Herkunft geprüft bis Lakehouse“ bzw. „bis zur Quelle“.
* Technikersicht: je Modell eine **Spaltenansicht** nach Grad (Quelle | Dataflow | Lakehouse-Tabelle |
  Modelltabelle | App), wie die Tabellenansicht der Galaxie, aber statisch als HTML-Tabelle mit SVG-Linien. Bei
  den App-Modellen im Lesetest sind das 7 bis 24 Wege, das passt auf eine Seite.
* **Datenschutz**: Pfade unter `C:\Users\<name>\` und OneDrive-Adressen unter `/personal/<konto>/` enthalten
  Nutzerkennungen. **[gemessen]** Beides kam im Lesetest vor. Sie laufen durch dieselbe Pseudonymisierung wie die
  Nutzerkennungen aus den Logs (`KLARNAMEN = False` als Vorgabe).

**Galaxie im Bericht?** Nein, aus vier Gründen: der fabscan-Bericht ist ein Dokument zum Weitergeben und Drucken;
eine Kräftesimulation ist für 20 Knoten nicht nötig; Canvas ist ohne Zusatzaufwand nicht barrierearm; und sie würde
den Bericht um rund 70 KB Code vergrößern. Die Spaltenansicht übernimmt das, was an der Galaxie für ein Modell
nützlich ist (Upstream nach Grad).

---

## 3. Stufe B: ganzer Tenant

### 3.1 Abgrenzung zum Tenant-Inventar

Ein Herkunftsgraph über alle Workspaces beantwortet „was hängt woran“. Das ist Katalogarbeit, wie Purview oder die
Lineage-Ansicht im Fabric-Portal, und nach 04-bewertung 5.2 nicht Aufgabe von fabscan. Was fabscan im Tenant-Lauf
braucht, ist enger: die Herkunft **der Modelle, die Clients außerhalb von Berichten abfragen** (aus den Logs) oder
die Apps nutzen. Das ist Stufe A, nur mit mehr Modellen.

Daraus zwei Wege:

| Weg | Was | Vorteil | Nachteil |
|---|---|---|---|
| **B1: fabscan liest die Notebook-Tabellen** | Wenn im Lakehouse `lineage_artifacts` und `lineage` liegen, nimmt fabscan daraus die Herkunft der beobachteten Modelle | Kein zweites Abholen; Fortsetzung, Drosselung, Änderungsabfrage bleiben, wo sie gut gelöst sind; klare Trennung Katalog ↔ Prüfung | Abhängig vom Schema des Notebooks (dokumentiert); Stand so alt wie der letzte Notebook-Lauf |
| **B2: fabscan holt selbst** | Stufe A im Tenant-Notebook über alle beobachteten Modelle | Ein Werkzeug | Doppelt gebaut; Fortsetzungslogik müsste nachgebaut werden |

**Entschieden: B1** (30.11.2026). B2 nur für beobachtete Modelle und nur, wenn die Notebook-Tabellen fehlen,
dann mit Stufe-A-Code und harten Grenzen.

### 3.2 Anschluss an Admin- und Notebook-Modus

* **Admin-Modus**: fabscan ruft getInfo heute mit `lineage=False&datasourceDetails=False&datasetExpressions=True`.
  Mit `lineage=True` und `datasourceDetails=True` liefert die Scanner-API laut Doku zusätzlich Upstream-Dataflows und
  Datenquellen je Modell, in Stapeln zu 100 Workspaces **[nicht geprüft, Admin-Aufruf im Lesetest 401]**. Für
  Import-Modelle kommen die M-Ausdrücke damit ohne getDefinition je Modell. Offen ist, ob Direct-Lake-Entity-Partitionen
  und Gen2-Dataflows (CI/CD) darin vollständig sind; Shortcuts und Gen2-Definitionen brauchen weiterhin
  Workspace-Rollen, die ein Admin nicht automatisch hat. Vor jedem Bau im echten Admin-Kontext messen. **Zurückgestellt
  (30.11.2026):** derzeit kein Tenant mit Admin-Recht für die Messung; der Admin-Weg bleibt bis dahin aus dem Plan.
* **Notebook-Modus** (`fabscan_tenant.ipynb`): neuer Parameter `LINEAGE_TABLES = ""` (leer = aus; sonst Präfix oder
  Lakehouse-Pfad der Notebook-Tabellen). Gelesen wird per Spark; der Rest läuft wie Stufe A.
* **Fortsetzung nach Abbruch**: nur für B2 nötig. Dann das Muster des Notebooks: Status je Workspace zuletzt
  schreiben, Rohdaten je Stapel, Überspringen innerhalb von `RELOAD_AFTER_HOURS`, Definitionen je Workspace
  begrenzen. Lokal als `herkunft/status.json` plus `herkunft/raw/<item-id>.json` im Ausgabeordner.

### 3.3 Mengen und Drosselung

Hochrechnung aus dem Lesetest **[Einschätzung auf Basis gemessener Werte]**:

| Größe | Lesetest | 1000 Workspaces (Annahme 10 Modelle, 2 Dataflows, 3 Lakehouses je Workspace) |
|---|---|---|
| getDefinition je Modell | Median 11,3 s (202 + Abwarten), max. 21 s | 10.000 Modelle ≈ 31 h seriell, mit 8 Threads ≈ 4 h, wenn nicht gedrosselt |
| Dataflow Gen2 getDefinition | Median 1,2 s, sofort 200 | 2.000 ≈ 40 min seriell |
| Dataflow Gen1 GET | Median 0,7 s | vernachlässigbar |
| Shortcuts je Lakehouse | ≈ 1 s | 3.000 ≈ 50 min seriell |
| API-Aufrufe | 185 für 6 Workspaces, 29 Modelle | rund 40.000 |
| Drosselung | 0 × HTTP 429 | unbekannt, im Tenant messen |
| Graph | 349 Knoten, 347 Kanten, 1048 Lineage-Zeilen für 23 Modelle; Aufbau 0,5 s | ≈ 150.000 Knoten; volle Lineage-Tabelle nicht materialisieren |

Folgerung: für einen Tenant-Lauf ist getDefinition je Modell der Engpass, nicht der Parser. Das spricht für B1
(Notebook mit Änderungsabfrage holt nur Geändertes) oder für die Scanner-API mit `datasetExpressions`.

---

## 4. Darstellung nach Kitchen-Regeln

* **Keine Google Fonts, kein CDN.** Die Galaxie lädt Space Grotesk und Source Serif 4 von `fonts.googleapis.com`.
  Für jede Verwendung ersetzen.
* **In Tools Geist, keine Serifen.** Der fabscan-Bericht nutzt heute einen Systemschriften-Stapel und lädt nichts
  nach, damit er als eine Datei weitergegeben werden kann. Die Herkunftsansicht im Bericht folgt dem. Eine
  Galaxie-Datei für Stufe B bekommt Geist und JetBrains Mono aus `assets/fonts/` als eingebettete woff2 (Subset
  latin), Fließtext ebenfalls Geist statt Source Serif 4, IDs und M-Code in JetBrains Mono statt Consolas.
* **Farben**: die Richtungsfarben der Galaxie (Amber upstream, Teal downstream) kollidieren mit der Ampel (gelb).
  In fabscan neutral: upstream Tinte, downstream Akzent; Ampelfarben nur für Befunde.
* **Barrierearm**: zu jeder Grafik die Tabelle; die Galaxie hat sie schon (Upstream/Downstream rechts), die
  Spaltenansicht ist selbst eine Tabelle.
* **Daten aus dem Code nicht roh zeigen**: keine `definition` im Bericht; in der Galaxie nur mit `KLARNAMEN = True`.

---

## 5. Lesetest

### 5.1 Aufbau

* Collect schlank nachgebaut (urllib, Token aus `az`), Parser und Graph der Vorlage **unverändert** eingelesen
  (Abschnitte 2 und 3 seiner Datei). Skript und Ausgaben nur im Scratchpad der Session, nicht im Repo.
* Nur GET plus getDefinition (POST, liest nur); im Skript erzwungen.
* Lauf 1: drei Workspaces mit den Modellen zweier Fabric Apps und einem gemischten Workspace (Lakehouses,
  Warehouses, Dataflows, KQL). Lauf 2: drei Workspaces mit Dataflows Gen2. Zusatz: Dataflow-Liste aller 59
  Workspaces mit Zugriff und alle Gen1-Definitionen. Workspace- und Quellnamen hier bewusst nicht genannt.

### 5.2 Welche Aufrufe mit Michaels Rechten gehen **[gemessen]**

| Aufruf | Ergebnis |
|---|---|
| `GET v1/workspaces`, `…/items` | 200 |
| `GET v1/workspaces/{ws}/lakehouses` (SQL-Endpoint, `defaultSchema`) | 200 |
| `GET v1/workspaces/{ws}/warehouses` | 200; **400 SkuNotSupported** in einem Workspace ohne Fabric-Kapazität |
| `GET v1/workspaces/{ws}/dataflows` (Gen2 mit CI/CD) | 200 |
| `POST …/dataflows/{id}/getDefinition` | 200 sofort (keine lang laufende Operation), 7 Dataflows |
| `GET v1.0/myorg/groups/{ws}/dataflows` (Gen1 und Gen2 ohne CI/CD) | 200 in allen 59 Workspaces; 19 Gen1, 20 Gen2 |
| `GET v1.0/myorg/groups/{ws}/dataflows/{id}` (Gen1-Export) | 200 bei 17 von 19 Gen1 und bei 2 Gen2 ohne CI/CD; **401 DataflowUnauthorizedError** bei 2 Gen1 („keine Rechte, den Dataflow zu verwalten“) |
| `POST …/semanticModels/{id}/getDefinition?format=TMDL` | 202, dann Operation, 29 von 29 Modellen |
| `GET v1/workspaces/{ws}/items/{lh}/shortcuts` | 200 bei 20 Lakehouses, 1 Shortcut gefunden |
| `GET …/datasets/upstreamDataflows`, `…/datasets/{id}/datasources` | 200 (Vergleich, ohne getDefinition) |
| `GET v1.0/myorg/admin/workspaces/modified` | **401**, kein Admin-Recht |

### 5.3 Zahlen

| | Lauf 1 | Lauf 2 |
|---|---|---|
| Workspaces / Items | 3 / 102 | 3 / 56 |
| Modelle / Dataflows / Lakehouses | 23 / 4 / 11 | 6 / 5 / 9 |
| API-Aufrufe | 124 | 61 |
| Laufzeit Collect (3 Threads) | 190 s | 61 s |
| davon längster Workspace | 175 s (14 Modelle) | 45 s |
| Drosselung | 0 | 0 |
| Aufbau Graph | 0,5 s | 1,9 s (mit einem nachgeladenen Workspace) |
| Knoten / Kanten | 349 / 347 | 137 / 85 |
| Meldungen „Nicht auflösbar“ / „Ohne Tabelle“ | 0 / 0 | 0 / 0 (1 Workspace-Fehler beim Nachladen) |

Herkunft der Modelltabellen (Lauf 1, 23 Modelle, 189 Tabellen):

| Partition | Tabellen | Herkunft erkannt |
|---|---|---|
| `entity` (Direct Lake) | 61 | 57 bis zur Lakehouse- oder Warehouse-Tabelle (App-Modelle alle, Tiefe 1); 4 an einem Fabric-SQL-Endpunkt, der als externe Quelle erscheint |
| `m` (Import, DirectQuery) | 77 | 45; ohne Herkunft: 15 eingebettete Daten, 8 eigener Konnektor, 9 erzeugte Kalender und Zeittabellen |
| `calculated` und ohne Partition | 51 | kein Quellweg erwartet |

Dataflows: 7 Gen2 aus dem Fabric-Endpunkt, davon 3 mit leerer Definition (58 Zeichen, nur Kopfzeile); 2 Gen2 ohne
CI/CD; 17 Gen1 alle mit erkannten Eingängen (34 × `Web.Contents`, 2 SQL-Tabellen, 1 × `SharePoint.Files`).
Datenziele: bei 3 Gen2 mit CI/CD richtig erkannt; bei 1 Gen2 ohne CI/CD (älteres Format) als Eingang gelesen (Lücke 2).

Die beiden App-Modelle: je 7 bzw. 15 Direct-Lake-Tabellen, jede genau eine Lakehouse-Tabelle dahinter, kein Dataflow
und kein Shortcut. Der Weg endet am Lakehouse (befüllt per Notebook und Upload). Für diese Apps wäre das Thema
Datenweg also „unauffällig, geprüft bis Lakehouse“.

### 5.4 Was der Parser nicht erkennt **[gemessen]**

Der Log des Parsers blieb leer, obwohl 32 Tabellen ohne Herkunft blieben. Das ist der wichtigste Befund des Tests:
**was nicht erkannt wird, verschwindet still.**

1. **Eingebettete Daten und eigene Konnektoren** (`Binary.FromText`, `UsageMetricsDataConnector.…`) werden weder
   verknüpft noch gemeldet. Abhilfe: jede M-Partition ohne erkannte Referenz klassifizieren (erzeugt, eingebettet,
   unbekannter Konnektor mit Funktionsnamen) und protokollieren.
2. **Gen2-Datenziele im älteren Format** (`DestinationFor…`, `Pipeline.ExecuteAction`, `TableAction.InsertRows`)
   gelten als Eingang. Ein Dataflow, der in eine Lakehouse-Tabelle schreibt, erscheint so als Leser dieser Tabelle:
   Richtung verkehrt. Abhilfe: dieses Muster als Ziel erkennen.
3. **Fabric-SQL-Endpunkte als externe Quelle**: `Sql.Database("<x>-<y>.datawarehouse.fabric.microsoft.com", …)` wird
   nur aufgelöst, wenn der Workspace schon geladen ist; sonst steht dort eine externe Datenquelle. Im Test 3 Fälle,
   davon einer im eigenen, geladenen Workspace (ein Warehouse, das über seine Item-ID statt über die Endpoint-ID
   angesprochen wird). Beobachtung: die zwei Teile des Hostnamens sind Base32 der Tenant-ID und der Workspace-ID
   (GUID in Byte-Reihenfolge little endian), bei allen drei Hosts bestätigt. **Undokumentiert**, aber damit lässt sich
   der Workspace gezielt nachladen oder als „Fabric, ohne Zugriff“ ausweisen statt als externe Quelle. **Entschieden
   (30.11.2026): nutzen**, mit Hinweis in der Technikersicht („Workspace aus dem SQL-Hostnamen abgeleitet“) und mit
   Rückfall auf „Fabric-SQL-Endpunkt, Workspace unbekannt“, falls das Format sich ändert (Prüfung: Tenant-Teil muss
   die eigene Tenant-ID ergeben).
4. **Nachladen fremder Workspaces bricht ganz ab**, wenn ein Teilaufruf scheitert (400 auf `warehouses` in einem
   Workspace ohne Kapazität): dann fehlen auch die Lakehouses, und das Item erscheint nur als ID. Abhilfe: je Aufruf
   abfangen.
5. **System-Items** (`DataflowsStagingLakehouse`, `DataflowsStagingWarehouse` und deren Standardmodelle) erscheinen als
   eigene Modelle. Für fabscan ausblenden.
6. **SharePoint über `Web.Contents`** wird als Web-Quelle geführt. Für `LIN-SRC-PERSONAL` muss die Adresse
   ausgewertet werden, nicht nur der Funktionsname.

Nicht getestet: Schema-Shortcuts mit Tabellen darunter (nur ein Tabellen-Shortcut vorhanden), Shortcuts auf ADLS oder
S3, Modelle mit `expressionSource` über mehrere Lakehouses, Gen1-Dataflows mit verknüpften Tabellen über Workspaces.

---

## 6. Vorschlag: Reihenfolge, Aufwand, Versionen

Voraussetzung: 0.6.3 (PR #76) und 0.7.0 (PR #79) sind gemergt. Lineage braucht keine Logs und kann deshalb vor den
Roadmap-Punkten 4 bis 6 kommen, die auf echte Logs warten.

| Version | Inhalt | Aufwand |
|---|---|---|
| **0.8.0** | `tmdl.py` liest Partitionen und Expressions; `herkunft.py` mit dem Parser (MIT, Contributor Artur König; Lücken 1, 2, 5, 6 geschlossen); Schlüssel `severity` in `fabscan.json` und Notebook; Stufe A **offline** (Repo- und Fetch-Modus ohne zusätzliche Aufrufe, Herkunft bis Lakehouse); Regeln `LIN-SRC-LOCAL`, `-PERSONAL`, `-EMBEDDED`, `-UNKNOWN`, `-EXTERNAL`; Block `herkunft` im Datenvertrag (Schema 4); Spaltenansicht in der Technikersicht; Pseudonyme für Pfade; Tests mit anonymisierten Ausschnitten aus dem Lesetest | mittel |
| **0.8.1** | Stufe A **online**: hinter der Lakehouse-Tabelle Dataflows (Gen1, Gen2 beide Formate) und Shortcuts, Fabric-Host-Auflösung über den Hostnamen (Lücke 3), robustes Nachladen (Lücke 4), Abdeckung „bis Lakehouse / bis Quelle / ohne Zugriff“ | klein bis mittel |
| **0.9.0** | Stufe B1: Notebook-Parameter `LINEAGE_TABLES`, fabscan liest `lineage_artifacts`/`lineage` für die beobachteten Modelle; Abgleich der IDs mit dem Notebook | klein |
| später | Galaxie als eigene Datei `herkunft.html` für B1 (Kitchen-Schriften, neutrale Farben, Daten aus den Notebook-Tabellen) | mittel |
| zurückgestellt | Scanner-API mit `lineage=True`, erst wenn ein Tenant mit Admin-Recht zum Messen da ist | offen |

### Entschieden (30.11.2026)

1. **Lizenz und Nennung**: MIT, Artur König als Contributor nennen.
2. **Schwere**: `LIN-SRC-PERSONAL` in der Vorgabe rot; jede Regel über `severity` in `fabscan.json` bzw. `SEVERITY`
   im Notebook einstellbar, Abweichungen stehen im Berichtskopf.
3. **Admin-Messung**: derzeit nicht, Admin-Weg zurückgestellt.
4. **Hostname-Auflösung**: nutzen, mit Hinweis und Rückfall.
5. **Stufe B**: B1. fabscan liest die Tabellen `lineage_artifacts` und `lineage` des Notebooks und holt den Tenant
   nicht selbst. Das Notebook bleibt ein eigenes Werkzeug; mit Artur König ist abzusprechen, dass Typen, IDs und
   Spalten stabil bleiben (oder versioniert werden).
6. **Reihenfolge**: 0.8.0 offline zuerst (Herkunft bis Lakehouse ohne neue API-Aufrufe), Online-Teil getrennt in 0.8.1.

Keine offenen Fragen mehr. Nächster Schritt: 0.8.0 bauen, sobald 0.6.3 (PR #76) und 0.7.0 (PR #79) gemergt sind.
