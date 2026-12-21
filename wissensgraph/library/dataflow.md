---
id: "tool:dataflow"
name: "Dataflow"
typ: tool
stand: "2026-12-21"
build: "20261221-1811"
zitieren_als: "Daten-WG, <Dokumenttitel>, <mm:ss>, <url>"
dokumente: 39
kernaussagen: 52
mit_kernaussagen: 22
url: "https://datenwgknowledgekitchen.com/wissensgraph/thema/dataflow.html"
canonical: "https://datenwgknowledgekitchen.com/wissensgraph/thema/dataflow.html"
markdown: "https://datenwgknowledgekitchen.com/wissensgraph/library/dataflow.md"
json: "https://datenwgknowledgekitchen.com/wissensgraph/library/dataflow.json"
aliase:
  - "Dataflows"
  - "Dataflow Gen2"
  - "Gen2"
  - "Datenfluss"
---

# Dataflow

Das Team ist in einem frei laufenden Fabric-Workspace mit Dataflows Gen2 in Fabric gestartet. Dataflows Gen2 können nach Genz deutlich mehr als Gen1, selbst wenn sie nur als SQL-Import und weitere Datenquelle genutzt werden. Excel-Quellen werden im Team von Genz nicht mehr direkt ans Modell gehängt, sondern über einen Dataflow geladen, damit ein Fehler nicht das ganze Datenmodell trifft.

## Aliase

Dataflows, Dataflow Gen2, Gen2, Datenfluss

## Nachbarthemen

| Thema | Beziehung (Lesart) | Belastbarkeit | Zitat und Quelle | Gemeinsame Segmente |
| --- | --- | --- | --- | --- |
| [Data Pipeline](data-pipeline.md) | Dataflow setzt-voraus Data Pipeline | automatisch extrahiert, Quellenstelle vorhanden | „so eine Datenpipeline zu nehmen und die zwei Dataflows hintereinander zu hängen“ (Microsoft Fabric — braucht das wirklich jemand?) | 31 |
| [Data Pipeline](data-pipeline.md) | Dataflow gegensatz Data Pipeline | automatisch extrahiert, Quellenstelle vorhanden | „Bei Dataflus geht's garantiert.“ (Daten-WG Deep Dive Financial Reporting, 2025-05) | 31 |
| [Data Pipeline](data-pipeline.md) | Dataflow teil-von Data Pipeline | automatisch extrahiert, Quellenstelle vorhanden | „ich kann Dataflow nehmen und in der Pipeline einbauen“ (600 SQL-Tabellen in Fabric) | 31 |
| [Power Query](power-query.md) | Dataflow setzt-voraus Power Query | automatisch extrahiert, Quellenstelle vorhanden | „Data Flows Gen 2 basiert auf derselben Technologie“ (Starting with Microsft Fabric the Skills you need, 2024-08) | 36 |
| [Notebook](notebook.md) | Dataflow empfiehlt Notebook | automatisch extrahiert, Quellenstelle vorhanden | „benutze ich Dataflows, um die Daten in meinem meinem Bronze zu stagen und von da aus dann die Weiterverarbeitung mit dem Notebook zu machen“ (BI Thinkers Talk n.74, 2026-03) | 66 |
| [Notebook](notebook.md) | Dataflow gegensatz Notebook | automatisch extrahiert, Quellenstelle vorhanden | „einfach auch wartbar im Gegensatz zu Notebooks“ (BI Thinkers Talk nr.67, 2025-09) | 66 |
| [Notebook](notebook.md) | Notebook gegensatz Dataflow | automatisch extrahiert, Quellenstelle vorhanden | „deutlich effizienter als Dataflows“ (Daten-WG 2026 Lineup, 2026-05) | 66 |
| [Microsoft Fabric](microsoft-fabric.md) | Dataflow und Microsoft Fabric im selben Segment | Heuristik, gezählt |  | 77 |
| [Lakehouse](lakehouse.md) | Dataflow und Lakehouse im selben Segment | Heuristik, gezählt |  | 60 |
| [Power BI](power-bi.md) | Dataflow und Power BI im selben Segment | Heuristik, gezählt |  | 55 |
| [Workspace](workspace.md) | Dataflow und Workspace im selben Segment | Heuristik, gezählt |  | 36 |
| [SQL](sql.md) | Dataflow und SQL im selben Segment | Heuristik, gezählt |  | 35 |
| [Warehouse](warehouse.md) | Dataflow und Warehouse im selben Segment | Heuristik, gezählt |  | 34 |
| [Performance](performance.md) | Dataflow und Performance im selben Segment | Heuristik, gezählt |  | 28 |
| [KI](ki.md) | Dataflow und KI im selben Segment | Heuristik, gezählt |  | 23 |

## Kernaussagen

Alle Aussagen sind automatisch aus dem Transkript extrahiert und nicht redaktionell geprüft. „Stelle“ sagt, wie genau der Sprung sitzt: auf die Sekunde (im Transkript wiedergefunden) oder Abschnittsanfang (bis zu drei Minuten vor der Aussage).

| Typ | Dokument | Stand | Zeit | Stelle | Aussage | Beleg |
| --- | --- | --- | --- | --- | --- | --- |
| Meinung | Daten-WG Life-Update \| Fabric Architekturen | 2026-08 | 13:58 | auf die Sekunde | Dataflows eignen sich weiterhin gut fuer Citizen Developer, weil Fachbereiche dadurch ueber Tabellen, Quellen und Transformationen mit dem Datenteam kommunizieren lernen. | [▶](https://www.youtube.com/watch?v=J-lN5JN-F5I&t=838s) |
| Meinung | Daten-WG 2026 Lineup | 2026-05 | 03:27 | auf die Sekunde | Notebooks gelten als effizienter Weg, um aus kleinen Fabric-Kapazitäten möglichst viel herauszuholen, und deutlich effizienter als Dataflows. | [▶](https://www.youtube.com/watch?v=AX7b8_aNekw&t=207s) |
| Fakt | BI Thinkers Talk nr.77 | 2026-05 | 1:01:58 | auf die Sekunde | Bei Dataflows lässt sich das Datenziel im erweiterten Editor parametrisieren und mit Variablen bestücken. | [▶](https://www.youtube.com/watch?v=eWfTt93anl4&t=3718s) |
| Meinung | BI Thinkers Talk nr.77 | 2026-05 | 1:02:05 | auf die Sekunde | Damit ist laut Gespräch erstmals CI/CD-Tauglichkeit bei Dataflows gegeben, bislang aber nur ohne Oberfläche und nicht intuitiv zugänglich. | [▶](https://www.youtube.com/watch?v=eWfTt93anl4&t=3725s) |
| Meinung | BI Thinkers Talk nr.77 | 2026-05 | 1:04:14 | auf die Sekunde | Das Standard-Datenziel in Dataflows gilt als wenig flexibel, weil die Schreibart nicht änderbar ist. | [▶](https://www.youtube.com/watch?v=eWfTt93anl4&t=3854s) |
| Empfehlung | BI Thinkers Talk n.74 | 2026-03 | 39:25 | auf die Sekunde | Ein Dataflow lässt sich als Wrapper nutzen, um über dessen Connections APIs wie die Power BI Scanner API anzusprechen, ohne im Notebook einen Service Principal hinterlegen zu müssen. | [▶](https://www.youtube.com/watch?v=rWE0gMx7v7I&t=2365s) |
| Fakt | BI Thinkers Talk n.74 | 2026-03 | 39:26 | auf die Sekunde | Aus einem Fabric-Notebook lässt sich per API ein Dataflow ansteuern und darüber Power-Query-Code (M-Code) ausführen. | [▶](https://www.youtube.com/watch?v=rWE0gMx7v7I&t=2366s) |
| Empfehlung | BI Thinkers Talk n.74 | 2026-03 | 41:51 | auf die Sekunde | Für kleinere Datenmengen und einfache Transformationen wie Entpivotieren eignet sich ein Dataflow, während stark verschachteltes JSON, etwa aus der Scanner API, eher in einem Notebook verarbeitet werden sollte. | [▶](https://www.youtube.com/watch?v=rWE0gMx7v7I&t=2511s) |
| Fakt | BI Thinkers Talk n.72 | 2026-01 | 32:17 | Abschnittsanfang | Über die Fabric-Service-Status-Seite lässt sich nachvollziehen, wenn Dienste wie SQL-Endpunkte oder Dataflows gestört sind, auch wenn der Status dort nicht immer eindeutig kommuniziert wird. | [▶](https://www.youtube.com/watch?v=luk4S4ukKmg&t=1937s) |
| Fakt | BI Thinkers Talk n.72 | 2026-01 | 54:25 | auf die Sekunde | Deployment Pipelines unterstützen Dataflows, Lakehouses und Direct Lake nicht zuverlässig, sodass danach oft manuell mit VS Code nachgearbeitet werden muss. | [▶](https://www.youtube.com/watch?v=luk4S4ukKmg&t=3265s) |
| Fakt | More than PBIX | 2025-12 | 18:29 | auf die Sekunde | Manche Kunden bleiben auch in der Fabric-Welt bei Dataflows, weil sie die Wartung selbst übernehmen wollen, obwohl Notebooks effizienter sind. | [▶](https://www.youtube.com/watch?v=c90oD4zR1Aw&t=1109s) |
| Meinung | Daten-WG Deep Dive Financial Reporting - part 7 | 2025-09 | 24:56 | auf die Sekunde | Dataflows behalten laut Aussage ihre Berechtigung für die Datenaufbereitung, auch wenn Notebooks performanter sind und Dataflows mehr Kapazität verbrauchen. | [▶](https://www.youtube.com/watch?v=232JhS9vbQ0&t=1496s) |
| Empfehlung | BI Thinkers Talk nr.67 | 2025-09 | 41:23 | auf die Sekunde | Bei neueren Dataflow-Generationen sind Datenverbindungen an die erstellende Person gebunden, weshalb empfohlen wird, Connections konsequent freizugeben und nach Möglichkeit einen Service Principal für die Verbindung zu nutzen. | [▶](https://www.youtube.com/watch?v=G8s96sHUHac&t=2483s) |
| Fakt | BI Thinkers Talk nr.67 | 2025-09 | 43:22 | auf die Sekunde | Für Business Central existiert kein direkter Connector für Fabric-Pipelines, weshalb der Zugriff stattdessen über einen OData-basierten Dataflow mit Service Principal erfolgen muss. | [▶](https://www.youtube.com/watch?v=G8s96sHUHac&t=2602s) |
| Warnung | Daten-WG Deep Dive Financial Reporting - part 6 | 2025-08 | 35:36 | auf die Sekunde | Im Warehouse ist beim Dataflow-Ziel nur der Modus Append wählbar und nicht mehr umkehrbar, während im Lakehouse nur Replace zur Verfügung steht. | [▶](https://www.youtube.com/watch?v=bt81POE-9Ig&t=2136s) |
| Meinung | Daten-WG Deep Dive Financial Reporting - part 5 | 2025-07 | 08:10 | auf die Sekunde | Für die komplexe Transformation würde einer der beiden einen Dataflow statt sofort ein Notebook nutzen, weil er dort die Ausgabe besser sieht; das sei auch Gewohnheit. | [▶](https://www.youtube.com/watch?v=iymmxuXHh44&t=490s) |
| Fakt | Daten-WG Deep Dive Financial Reporting - part 5 | 2025-07 | 34:29 | auf die Sekunde | Ein Dataflow ist für eine reine Anreicherung nicht der effizienteste Weg; im Notebook wäre der Kapazitätsverbrauch (CU) geringer. | [▶](https://www.youtube.com/watch?v=iymmxuXHh44&t=2069s) |
| Warnung | Daten-WG Deep Dive Financial Reporting - part 5 | 2025-07 | 36:26 | auf die Sekunde | Ein Dataflow hat keine Transaktionssicherheit; bei einem Abbruch ist unklar, welche Tabellen schon geschrieben wurden, außer bei Full Load mit Überschreiben. | [▶](https://www.youtube.com/watch?v=iymmxuXHh44&t=2186s) |
| Fakt | Daten-WG Deep Dive Financial Reporting - part 5 | 2025-07 | 38:47 | auf die Sekunde | Mit Power Query lässt sich einfach eine Indexspalte als ganzzahliger Surrogate Key ergänzen. | [▶](https://www.youtube.com/watch?v=iymmxuXHh44&t=2327s) |
| Warnung | Daten-WG Thinkers Talk nr.65 | 2025-07 | 49:20 | auf die Sekunde | Ein Power-BI-Desktop-Update im Sommer soll dazu geführt haben, dass Dataflow-Konnektoren für Fabric und die Power Platform nicht mehr funktionierten; als Workaround wurde die Umstellung auf Legacy Data Flows genannt. | [▶](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=2960s) |
| Meinung | 10 Jahre Power BI | 2025-07 | 50:58 | auf die Sekunde | Dataflows werden als der Beginn davon beschrieben, dass Power BI von einem reinen Datei- bzw. Modellformat zu einer echten Datenplattform wurde. | [▶](https://www.youtube.com/watch?v=ZaDd1uxeLbI&t=3058s) |
| Empfehlung | Daten-WG Thinkers Talk nr.65 | 2025-07 | 51:32 | auf die Sekunde | Dataflow Gen2 mit Git-Integration wird gegenüber Gen1 grundsätzlich empfohlen, weil er inzwischen aus Pipelines nutzbar ist und neue Features bekommt. | [▶](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=3092s) |
| Empfehlung | Daten-WG Deep Dive Financial Reporting - part 5 | 2025-07 | 52:06 | auf die Sekunde | Bei riesigen Daten würde einer der beiden den Dataflow prototypisch bauen und dann per KI nach Python übersetzen lassen. | [▶](https://www.youtube.com/watch?v=iymmxuXHh44&t=3126s) |
| Warnung | Daten-WG Thinkers Talk nr.65 | 2025-07 | 59:31 | auf die Sekunde | Bei Dataflow Gen2 ist die Change-Detection-Einstellung für Incremental Refresh anders als bei Gen1 nicht optional, sondern muss zwingend angegeben werden. | [▶](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=3571s) |
| Fakt | Daten-WG Thinkers Talk nr.65 | 2025-07 | 1:04:43 | auf die Sekunde | Bei Dataflow Gen1 lag die komplette Speicherschicht in der Hand des Dataflows selbst, während man bei Gen2 sein eigenes Ziel wie Warehouse oder Lakehouse selbst verwalten muss. | [▶](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=3883s) |
| Meinung | Daten-WG Deep Dive Financial Reporting - part 5 | 2025-07 | 1:06:00 | auf die Sekunde | Dataflows eignen sich zum schnellen Prototyping; die Übersetzung von Power Query nach Python per KI klappt bei zu komplexen, vielschichtigen Abfragen schlechter und sollte in Stücken erfolgen. | [▶](https://www.youtube.com/watch?v=iymmxuXHh44&t=3960s) |
| Fakt | Daten-WG Deep Dive Financial Reporting pt.4 | 2025-05 | 02:30 | auf die Sekunde | CSV-Dateien lassen sich wegen der Spaltenköpfe nicht direkt als Tabellen laden; üblicherweise ist ein Notebook oder Dataflow der erste Schritt. | [▶](https://www.youtube.com/watch?v=UnW4wHhw_IY&t=150s) |
| Meinung | Daten-WG Deep Dive Financial Reporting pt.4 | 2025-05 | 04:23 | auf die Sekunde | Michael wählt das Notebook statt Dataflow, weil es für ihn persönlich der einfachste Weg zum Laden von Dateien aus dem Lakehouse ist. | [▶](https://www.youtube.com/watch?v=UnW4wHhw_IY&t=263s) |
| Empfehlung | Daten-WG Deep Dive Financial Reporting | 2025-05 | 57:26 | auf die Sekunde | Für das inkrementelle Laden der Buchungsdaten wird ein Dataflow gegenüber der Pipeline bevorzugt, weil inkrementelles Laden dort garantiert funktioniert. | [▶](https://www.youtube.com/watch?v=TYmKrreMO3I&t=3446s) |
| Fakt | Fabric & Power BI Quarterly \| 2025 Q2 | 2025-04 | 03:08 | auf die Sekunde | Dataflow Gen2 lässt sich inzwischen einfach speichern, ohne dass dabei automatisch ein Lauf gestartet wird. | [▶](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=188s) |
| Fakt | Fabric & Power BI Quarterly \| 2025 Q2 | 2025-04 | 30:09 | auf die Sekunde | Die neue Variable Library kann sowohl in Dataflows bzw. Data Pipelines als auch im CI/CD-Kontext genutzt werden, um workspace-spezifische Zielwerte für Variablen abzulegen. | [▶](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=1809s) |
| Fakt | Starting with Microsft Fabric the Skills you need | 2024-08 | 07:31 | auf die Sekunde | Dataflows Gen2 basieren auf derselben Technologie wie Power Query; wer Power Query kennt, kann sie weitgehend direkt nutzen. | [▶](https://www.youtube.com/watch?v=m3xNYfVih0Q&t=451s) |
| Fakt | Power BI-Teams werden Fabric-Datendienstleister |  | 02:54 | auf die Sekunde | Das Team ist in einem frei laufenden Fabric-Workspace mit Dataflows Gen2 in Fabric gestartet. | [▶](https://www.youtube.com/watch?v=YzfcMurbWNc&t=174s) |
| Fakt | Power BI-Teams werden Fabric-Datendienstleister |  | 02:59 | auf die Sekunde | Dataflows Gen2 können nach Genz deutlich mehr als Gen1, selbst wenn sie nur als SQL-Import und weitere Datenquelle genutzt werden. | [▶](https://www.youtube.com/watch?v=YzfcMurbWNc&t=179s) |
| Fakt | Fabric & Power BI Quarterly · 2025 Q3 |  | 03:33 | auf die Sekunde | Microsoft hat sich entschieden, DataMarts abzuloesen, weil deren Mehrwert gegenueber Fabric mit Warehouse und Dataflows Gen 2 in der Community zunehmend infrage gestellt wurde. | [▶](https://www.youtube.com/watch?v=lZvpCBMKASM&t=213s) |
| Empfehlung | Power BI-Teams werden Fabric-Datendienstleister |  | 07:50 | auf die Sekunde | Kuratierte Tabellen müssen von schnell selbst gebauten Dataflow-Tabellen anderer Abteilungen erkennbar unterschieden werden. | [▶](https://www.youtube.com/watch?v=YzfcMurbWNc&t=470s) |
| Fakt | Fabric & Power BI Quarterly · 2026-2 |  | 12:08 | auf die Sekunde | Dataflow Gen 1 wechselt in einen Legacy- beziehungsweise Wartungsstatus ohne neue Features. | [▶](https://www.youtube.com/watch?v=pTTYySb0Cyg&t=728s) |
| Meinung | Fabric & Power BI Quarterly · 2026-2 |  | 13:37 | auf die Sekunde | In Dataflow Gen 2 sind deutlich mehr Investitionen und Integrationsmöglichkeiten geflossen, als für Dataflow Gen 1 je möglich waren. | [▶](https://www.youtube.com/watch?v=pTTYySb0Cyg&t=817s) |
| Fakt | Fabric & Power BI Quarterly · 2026-2 |  | 15:37 | auf die Sekunde | Der Migration Accelerator in der Fabric Toolbox macht Abhängigkeiten von Dataflow Gen 1 sichtbar, migriert sie aber nicht automatisch. | [▶](https://www.youtube.com/watch?v=pTTYySb0Cyg&t=937s) |
| Warnung | Power BI-Teams werden Fabric-Datendienstleister |  | 16:26 | auf die Sekunde | Zum Aufnahmezeitpunkt lassen sich Workloads innerhalb einer Kapazität nicht trennen, sodass Self-Service-Dataflows, Kusto-Abfragen oder Copilot die Kapazität schnell leerziehen können. | [▶](https://www.youtube.com/watch?v=YzfcMurbWNc&t=986s) |
| Meinung | 600 SQL-Tabellen in Fabric |  | 17:13 | auf die Sekunde | Bei der Verarbeitung von hunderten Tabellen muss man in Dataflows jede Tabelle einzeln managen, was als schmerzhaft beschrieben wird. | [▶](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=1033s) |
| Meinung | 600 SQL-Tabellen in Fabric |  | 18:46 | auf die Sekunde | Dataflows werden weiterhin als gutes Werkzeug für komplexe ("tricky") Transformationen wie Pivot/Unpivot beschrieben. | [▶](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=1126s) |
| Meinung | Microsoft Fabric — braucht das wirklich jemand? |  | 19:44 | auf die Sekunde | Dataflows lassen sich laut Martin nicht gut orchestrieren. | [▶](https://www.youtube.com/watch?v=mTVeZzshLzE&t=1184s) |
| Warnung | Microsoft Fabric — braucht das wirklich jemand? |  | 19:51 | auf die Sekunde | Werden zwei Dataflows über ein Lakehouse verkettet, stehen am Folgetag keine neuen Daten bereit, weil der SQL-Endpoint des Lakehouse nicht sofort aktualisiert wird. | [▶](https://www.youtube.com/watch?v=mTVeZzshLzE&t=1191s) |
| Empfehlung | Fabric & Power BI Quarterly · 2026-2 |  | 20:12 | auf die Sekunde | Es wird empfohlen, keine neuen Dataflows Gen 1 mehr anzulegen. | [▶](https://www.youtube.com/watch?v=pTTYySb0Cyg&t=1212s) |
| Fakt | Power BI-Teams werden Fabric-Datendienstleister |  | 24:28 | auf die Sekunde | Excel-Quellen werden im Team von Genz nicht mehr direkt ans Modell gehängt, sondern über einen Dataflow geladen, damit ein Fehler nicht das ganze Datenmodell trifft. | [▶](https://www.youtube.com/watch?v=YzfcMurbWNc&t=1468s) |
| Fakt | Fabric & Power BI Quarterly · 2025 Q4 |  | 28:33 | auf die Sekunde | Dataflows Gen2 wurden überarbeitet und bringen vor allem bei Dataflows, die länger als 10 Minuten laufen, eine deutliche Verbesserung bei Performance und CU-Verbrauch. | [▶](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=1713s) |
| Fakt | Fabric & Power BI Quarterly · 2025 Q4 |  | 29:50 | auf die Sekunde | Ein neuer, nur für Entwickler sichtbarer Filter erlaubt es, Dataflows während der Entwicklung auf einen kleinen Zeitraum zu beschränken, während der produktive Lauf trotzdem den vollen Zeitraum verarbeitet. | [▶](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=1790s) |
| Empfehlung | Power BI-Teams werden Fabric-Datendienstleister |  | 30:50 | auf die Sekunde | Als Einstiegsempfehlung gilt, mit einer kleinen F2-Kapazität und Dataflows Gen2 zu starten und Quick Wins mitzunehmen, ohne alles Alte sofort zu ersetzen. | [▶](https://www.youtube.com/watch?v=YzfcMurbWNc&t=1850s) |
| Fakt | Fabric & Power BI Quarterly · 2025 Q3 |  | 32:02 | auf die Sekunde | Dataflows sind mittlerweile vollwertig in Pipelines nutzbar und ihre Ziele lassen sich parametrisieren, sodass Parameter und Variablen aus Pipelines an Dataflows uebergeben werden koennen. | [▶](https://www.youtube.com/watch?v=lZvpCBMKASM&t=1922s) |
| Fakt | Fabric & Power BI Quarterly · 2025 Q4 |  | 32:18 | auf die Sekunde | Variable Libraries sind jetzt GA und ermöglichen parametrisierte, dynamische Designansätze über verschiedene Fabric-Objekte hinweg, unter anderem in Dataflows. | [▶](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=1938s) |
| Fakt | Microsoft Fabric — braucht das wirklich jemand? |  | 40:06 | auf die Sekunde | Copilot kann Fachanwendern helfen, bestehende Power-Query-Dataflows automatisiert in schnelleren Code zu übersetzen. | [▶](https://www.youtube.com/watch?v=mTVeZzshLzE&t=2406s) |

## Dokumente

| Dokument | Datum | Abdeckung | Sprungmarken |
| --- | --- | --- | --- |
| [Microsoft Fabric Dataflow Gen2 Kosten verstehen - CU-Verbrauch einfach erklärt](https://www.youtube.com/watch?v=z51gWRc0zVc) | 2026-07-01 | nur-zeitstempel | [01:34](https://www.youtube.com/watch?v=z51gWRc0zVc&t=94s) · [03:05](https://www.youtube.com/watch?v=z51gWRc0zVc&t=185s) · [04:37](https://www.youtube.com/watch?v=z51gWRc0zVc&t=277s) |
| [Power BI-Teams werden Fabric-Datendienstleister](https://www.youtube.com/watch?v=YzfcMurbWNc) | — | kernaussagen+zeitstempel | [02:40](https://www.youtube.com/watch?v=YzfcMurbWNc&t=160s) · [06:35](https://www.youtube.com/watch?v=YzfcMurbWNc&t=395s) · [25:00](https://www.youtube.com/watch?v=YzfcMurbWNc&t=1500s) |
| [Daten-WG Deep Dive Financial Reporting - part 5](https://www.youtube.com/watch?v=iymmxuXHh44) | 2025-07-01 | kernaussagen+zeitstempel | [32:28](https://www.youtube.com/watch?v=iymmxuXHh44&t=1948s) · [35:47](https://www.youtube.com/watch?v=iymmxuXHh44&t=2147s) · [50:56](https://www.youtube.com/watch?v=iymmxuXHh44&t=3056s) |
| [Power BI Update August 2025](https://www.youtube.com/watch?v=jTXo4aEr07o) | 2025-08-01 | nur-zeitstempel | [01:21](https://www.youtube.com/watch?v=jTXo4aEr07o&t=81s) · [03:53](https://www.youtube.com/watch?v=jTXo4aEr07o&t=233s) |
| [Power BI Update April 2025](https://www.youtube.com/watch?v=lT-C7fPzxj4) | 2025-04-01 | nur-zeitstempel | [03:08](https://www.youtube.com/watch?v=lT-C7fPzxj4&t=188s) |
| [ChartKitchen byDatenWG: Schnellstart](https://datenwgknowledgekitchen.com/chartkitchen-schnellstart.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/chartkitchen-schnellstart.html#:~:text=02%20%C2%B7%20Weiter%20in%20der%20Dokumentation) |
| [Microsoft Fabric End-to-End](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Weg%20C%20%C2%B7%20Shortcut%2C%20wenn%20Daten%20schon%20existieren) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Gen2%20vs.%20Gen1%20%28Power-BI-Dataflows%29) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Gen2%20vs.%20Gen1%20%28Power-BI-Dataflows%29) |
| [Daten-WG Life-Update \| Fabric Architekturen](https://www.youtube.com/watch?v=J-lN5JN-F5I) | 2026-08-01 | kernaussagen+zeitstempel | [12:15](https://www.youtube.com/watch?v=J-lN5JN-F5I&t=735s) · [13:57](https://www.youtube.com/watch?v=J-lN5JN-F5I&t=837s) · [33:36](https://www.youtube.com/watch?v=J-lN5JN-F5I&t=2016s) |
| [BI Thinkers Talk n.74](https://www.youtube.com/watch?v=rWE0gMx7v7I) | 2026-03-01 | kernaussagen+zeitstempel | [35:51](https://www.youtube.com/watch?v=rWE0gMx7v7I&t=2151s) · [39:06](https://www.youtube.com/watch?v=rWE0gMx7v7I&t=2346s) · [41:00](https://www.youtube.com/watch?v=rWE0gMx7v7I&t=2460s) |
| [BI Thinkers Talk nr.67](https://www.youtube.com/watch?v=G8s96sHUHac) | 2025-09-01 | kernaussagen+zeitstempel | [29:33](https://www.youtube.com/watch?v=G8s96sHUHac&t=1773s) · [31:14](https://www.youtube.com/watch?v=G8s96sHUHac&t=1874s) · [47:47](https://www.youtube.com/watch?v=G8s96sHUHac&t=2867s) |
| [Microsoft Fabric — braucht das wirklich jemand?](https://www.youtube.com/watch?v=mTVeZzshLzE) | — | kernaussagen+zeitstempel | [07:26](https://www.youtube.com/watch?v=mTVeZzshLzE&t=446s) · [19:45](https://www.youtube.com/watch?v=mTVeZzshLzE&t=1185s) · [21:24](https://www.youtube.com/watch?v=mTVeZzshLzE&t=1284s) |
| [fabscan · Governance checks for Fabric Apps](https://datenwgknowledgekitchen.com/fabscan_en.html) | 2026-12-01 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabscan_en.html#:~:text=Loading%20what%20lies%20behind) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan_en.html#:~:text=In%20the%20report) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan_en.html#:~:text=3%20%C2%B7%20In%20the%20tenant) |
| [fabscan: Governance-Prüfung für Fabric Apps](https://datenwgknowledgekitchen.com/fabscan.html) | 2026-12-01 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabscan.html#:~:text=Dahinter%20nachladen) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan.html#:~:text=Im%20Bericht) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan.html#:~:text=3%20%C2%B7%20Im%20Tenant) |
| [Fabric & Power BI Quarterly · 2025 Q4](https://www.youtube.com/watch?v=9TsHkV8sIRo) | — | kernaussagen+zeitstempel | [27:23](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=1643s) · [29:00](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=1740s) · [34:05](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=2045s) |
| [600 SQL-Tabellen in Fabric](https://www.youtube.com/watch?v=RtUiF1J5XEg) | — | kernaussagen+zeitstempel | [13:37](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=817s) · [16:07](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=967s) · [18:22](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=1102s) |
| [Power BI Update Oktober 2025](https://www.youtube.com/watch?v=LVSttJlhrqM) | 2025-10-01 | nur-zeitstempel | [04:21](https://www.youtube.com/watch?v=LVSttJlhrqM&t=261s) |
| [Starting with Microsft Fabric the Skills you need](https://www.youtube.com/watch?v=m3xNYfVih0Q) | 2024-08-01 | kernaussagen+zeitstempel | [06:28](https://www.youtube.com/watch?v=m3xNYfVih0Q&t=388s) · [17:44](https://www.youtube.com/watch?v=m3xNYfVih0Q&t=1064s) · [19:15](https://www.youtube.com/watch?v=m3xNYfVih0Q&t=1155s) |
| [Fabric App Toolchain](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette_en.html) | 2026-11-27 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette_en.html#:~:text=Tools) |
| [Fabric-App-Werkzeugkette](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette.html) | 2026-11-27 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette.html#:~:text=Werkzeuge) |
| [Daten-WG Thinkers Talk nr.65](https://www.youtube.com/watch?v=Fqt4gP1xB5w) | 2025-07-01 | kernaussagen+zeitstempel | [04:49](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=289s) · [47:42](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=2862s) · [1:00:37](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=3637s) |
| [Daten-WG Deep Dive Financial Reporting pt.4](https://www.youtube.com/watch?v=UnW4wHhw_IY) | 2025-05-01 | kernaussagen+zeitstempel | [01:38](https://www.youtube.com/watch?v=UnW4wHhw_IY&t=98s) · [04:48](https://www.youtube.com/watch?v=UnW4wHhw_IY&t=288s) · [44:27](https://www.youtube.com/watch?v=UnW4wHhw_IY&t=2667s) |
| [Fabric & Power BI Quarterly · 2026-2](https://www.youtube.com/watch?v=pTTYySb0Cyg) | — | kernaussagen+zeitstempel | [11:00](https://www.youtube.com/watch?v=pTTYySb0Cyg&t=660s) · [12:50](https://www.youtube.com/watch?v=pTTYySb0Cyg&t=770s) · [14:21](https://www.youtube.com/watch?v=pTTYySb0Cyg&t=861s) |
| [Daten-WG Deep Dive Financial Reporting - part 6](https://www.youtube.com/watch?v=bt81POE-9Ig) | 2025-08-01 | kernaussagen+zeitstempel | [06:51](https://www.youtube.com/watch?v=bt81POE-9Ig&t=411s) · [21:19](https://www.youtube.com/watch?v=bt81POE-9Ig&t=1279s) · [26:22](https://www.youtube.com/watch?v=bt81POE-9Ig&t=1582s) |
| [More than PBIX](https://www.youtube.com/watch?v=c90oD4zR1Aw) | 2025-12-01 | kernaussagen+zeitstempel | [17:40](https://www.youtube.com/watch?v=c90oD4zR1Aw&t=1060s) · [22:31](https://www.youtube.com/watch?v=c90oD4zR1Aw&t=1351s) |
| [Fabric & Power BI Quarterly \| 2025 Q2](https://www.youtube.com/watch?v=lAh9ajR2Nrw) | 2025-04-01 | kernaussagen+zeitstempel | [02:30](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=150s) · [29:17](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=1757s) · [30:50](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=1850s) |
| [BI Thinkers Talk nr.77](https://www.youtube.com/watch?v=eWfTt93anl4) | 2026-05-01 | kernaussagen+zeitstempel | [50:00](https://www.youtube.com/watch?v=eWfTt93anl4&t=3000s) · [56:49](https://www.youtube.com/watch?v=eWfTt93anl4&t=3409s) · [1:04:41](https://www.youtube.com/watch?v=eWfTt93anl4&t=3881s) |
| [Fabric & Power BI Quarterly · 2025 Q3](https://www.youtube.com/watch?v=lZvpCBMKASM) | — | kernaussagen+zeitstempel | [03:02](https://www.youtube.com/watch?v=lZvpCBMKASM&t=182s) · [32:02](https://www.youtube.com/watch?v=lZvpCBMKASM&t=1922s) |
| [Push statt Pull: So bringst du On-Prem-Daten mit SSIS nach Microsoft Fabric \| Fabric Tutorial](https://www.youtube.com/watch?v=5HhNQZlB-1E) | 2025-12-01 | kernaussagen+zeitstempel | [07:20](https://www.youtube.com/watch?v=5HhNQZlB-1E&t=440s) |
| [Fabric & Power BI Quarterly · 2026-1](https://www.youtube.com/watch?v=TYp5xCAU2AU) | 2026-01-01 | kernaussagen+zeitstempel | [28:14](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=1694s) · [31:33](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=1893s) |
| [Daten-WG Deep Dive Financial Reporting - part 7](https://www.youtube.com/watch?v=232JhS9vbQ0) | 2025-09-01 | kernaussagen+zeitstempel | [23:26](https://www.youtube.com/watch?v=232JhS9vbQ0&t=1406s) · [25:30](https://www.youtube.com/watch?v=232JhS9vbQ0&t=1530s) |
| [BI Thinkers Talk n.72](https://www.youtube.com/watch?v=luk4S4ukKmg) | 2026-01-01 | kernaussagen+zeitstempel | [32:17](https://www.youtube.com/watch?v=luk4S4ukKmg&t=1937s) · [47:00](https://www.youtube.com/watch?v=luk4S4ukKmg&t=2820s) |
| [BI Thinkers Talk nr.81](https://www.youtube.com/watch?v=QzpefiJPU08) | 2026-09-01 | kernaussagen+zeitstempel | [1:03:46](https://www.youtube.com/watch?v=QzpefiJPU08&t=3826s) · [1:08:28](https://www.youtube.com/watch?v=QzpefiJPU08&t=4108s) |
| [Power BI von A bis Z](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html) | 2026-05-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Wann%20lohnt%20sich%20ein%20Dataflow%3F) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Dataflow%20Gen1%20vs.%20Gen2%20%28Stand%20November%202026%29) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Weiter%20vertiefen%20%C2%B7%20Power%20Query%20aus%20dem%20Kanal) |
| [Ein Jahr KI-gestützte Entwicklung: Was belegbar ist](https://datenwgknowledgekitchen.com/whitepaper-ki-entwicklung-2026.html) | 2026-12-20 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/whitepaper-ki-entwicklung-2026.html#:~:text=6.4%20Governance%20und%20Sicherheit) · [Abschnitt](https://datenwgknowledgekitchen.com/whitepaper-ki-entwicklung-2026.html#:~:text=6.4%20Governance%20und%20Sicherheit) |
| [Fabric & Power BI Quarterly · 2026-3](https://www.youtube.com/watch?v=PW6MP-SDmRk) | — | kernaussagen+zeitstempel | [51:13](https://www.youtube.com/watch?v=PW6MP-SDmRk&t=3073s) |
| [Daten-WG Deep Dive Financial Reporting](https://www.youtube.com/watch?v=TYmKrreMO3I) | 2025-05-01 | kernaussagen+zeitstempel | [57:04](https://www.youtube.com/watch?v=TYmKrreMO3I&t=3424s) |
| [Daten-WG 2026 Lineup](https://www.youtube.com/watch?v=AX7b8_aNekw) | 2026-05-01 | kernaussagen+zeitstempel | [02:51](https://www.youtube.com/watch?v=AX7b8_aNekw&t=171s) |
| [Daten-WG Thinkers Talk n61](https://www.youtube.com/watch?v=KMk1k5uCLZU) | 2025-04-01 | kernaussagen+zeitstempel | [49:35](https://www.youtube.com/watch?v=KMk1k5uCLZU&t=2975s) |
| [BI Thinkers Talk nr.69](https://www.youtube.com/watch?v=r416vanitYw) | 2025-11-01 | kernaussagen+zeitstempel | [54:04](https://www.youtube.com/watch?v=r416vanitYw&t=3244s) |

## Hinweise

Kernaussagen und Beziehungen sind maschinell erzeugt und nicht redigiert. Heuristische Kanten zählen Erwähnungen, keine Bedeutung. Bei Widersprüchen gilt das Video.

So zitieren: Daten-WG, <Dokumenttitel>, <mm:ss>, <url>

- Wiki-Ansicht: https://datenwgknowledgekitchen.com/wissensgraph/#n=tool%3Adataflow
- Graph-Sicht: https://datenwgknowledgekitchen.com/wissensgraph/graph.html#n=tool%3Adataflow&f=tool%3Adataflow
