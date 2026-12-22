---
id: "tool:sql"
name: "SQL"
typ: tool
stand: "2026-12-22"
build: "20261222-1840"
zitieren_als: "Daten-WG, <Dokumenttitel>, <mm:ss>, <url>"
dokumente: 67
kernaussagen: 34
mit_kernaussagen: 17
url: "https://datenwgknowledgekitchen.com/wissensgraph/thema/sql.html"
canonical: "https://datenwgknowledgekitchen.com/wissensgraph/thema/sql.html"
markdown: "https://datenwgknowledgekitchen.com/wissensgraph/library/sql.md"
json: "https://datenwgknowledgekitchen.com/wissensgraph/library/sql.json"
aliase:
  - "SQL-Abfrage"
  - "SQL-Abfragen"
---

# SQL

Die Kusto-Sprache ist deklarativ aufgebaut: Man beginnt mit dem Tabellennamen und teilt der Engine anschließend mit, was damit geschehen soll, anders als in SQL. (Stand 2025-09) Die Replikation der Tabelle selbst erzeugt keine zusätzlichen Fabric-Kapazitätskosten, erst der Datenzugriff über SQL, Power BI oder Spark wird nach den regulären Tarifen berechnet. (Stand 2026-01) Nach Abschluss der Replikation lassen sich die gespiegelten Daten direkt per SQL-Abfrage in Fabric auslesen. (Stand 2026-01)

## Aliase

SQL-Abfrage, SQL-Abfragen

## Nachbarthemen

| Thema | Beziehung (Lesart) | Belastbarkeit | Zitat und Quelle | Gemeinsame Segmente |
| --- | --- | --- | --- | --- |
| [Translytical Task Flows](translytical-task-flows.md) | Translytical Task Flows setzt-voraus SQL | automatisch extrahiert, Quellenstelle vorhanden | „auch da ein gewisser Vorlauf mit erst Sequel in Fabric GA, dann User Data Functions GA, dann Input Slicer GA und jetzt transitas, das auf all diesen Bausteinen aufbaut“ (Fabric & Power BI Quarterly · 2026-2) | 5 |
| [Microsoft Fabric](microsoft-fabric.md) | SQL und Microsoft Fabric im selben Segment | Heuristik, gezählt |  | 118 |
| [Power BI](power-bi.md) | SQL und Power BI im selben Segment | Heuristik, gezählt |  | 97 |
| [Lakehouse](lakehouse.md) | SQL und Lakehouse im selben Segment | Heuristik, gezählt |  | 64 |
| [Warehouse](warehouse.md) | SQL und Warehouse im selben Segment | Heuristik, gezählt |  | 59 |
| [SQL Server](sql-server.md) | SQL und SQL Server im selben Segment | Heuristik, gezählt |  | 53 |
| [Direct Lake](direct-lake.md) | SQL und Direct Lake im selben Segment | Heuristik, gezählt |  | 51 |
| [OneLake](onelake.md) | SQL und OneLake im selben Segment | Heuristik, gezählt |  | 49 |
| [KI](ki.md) | SQL und KI im selben Segment | Heuristik, gezählt |  | 42 |
| [Workspace](workspace.md) | SQL und Workspace im selben Segment | Heuristik, gezählt |  | 41 |
| [Fabric Capacity](fabric-capacity.md) | SQL und Fabric Capacity im selben Segment | Heuristik, gezählt |  | 37 |
| [Performance](performance.md) | SQL und Performance im selben Segment | Heuristik, gezählt |  | 36 |
| [Spark](spark.md) | SQL und Spark im selben Segment | Heuristik, gezählt |  | 35 |
| [Dataflow](dataflow.md) | SQL und Dataflow im selben Segment | Heuristik, gezählt |  | 35 |
| [Reporting](reporting.md) | SQL und Reporting im selben Segment | Heuristik, gezählt |  | 34 |

## Kernaussagen

Alle Aussagen sind automatisch aus dem Transkript extrahiert und nicht redaktionell geprüft. „Stelle“ sagt, wie genau der Sprung sitzt: auf die Sekunde (im Transkript wiedergefunden) oder Abschnittsanfang (bis zu drei Minuten vor der Aussage).

| Typ | Dokument | Stand | Zeit | Stelle | Aussage | Beleg |
| --- | --- | --- | --- | --- | --- | --- |
| Empfehlung | Databricks Explained to a Power BI Guy \| Daten-WG Podcast with Vitalija Bartusevičiūtė | 2026-09 | 15:58 | auf die Sekunde | Ein Genie Space sollte mindestens 10 Benchmarks mit korrekten SQL-Anweisungen enthalten, wobei eine Trefferquote über 80 % als gut gilt. | [▶](https://www.youtube.com/watch?v=E9kgWtTmwdE&t=958s) |
| Warnung | Databricks Explained to a Power BI Guy \| Daten-WG Podcast with Vitalija Bartusevičiūtė | 2026-09 | 20:01 | auf die Sekunde | Das Fabric Warehouse nutzt einen anderen SQL-Dialekt als SQL Server, sodass selbst einfache Anweisungen dort scheitern können. | [▶](https://www.youtube.com/watch?v=E9kgWtTmwdE&t=1201s) |
| Meinung | Databricks Explained to a Power BI Guy \| Daten-WG Podcast with Vitalija Bartusevičiūtė | 2026-09 | 24:36 | auf die Sekunde | Metric Views sind nicht in allen Fällen ausreichend, aber für Vitalija Bartusevičiūtė deutlich besser als reines SQL in einfachen Oberflächen. | [▶](https://www.youtube.com/watch?v=E9kgWtTmwdE&t=1476s) |
| Empfehlung | BI Thinkers Talk nr.82 | 2026-09 | 42:48 | auf die Sekunde | Powertable wird als nützliches Excel-Frontend für SQL empfohlen, bei dem möglichst wenig Logik auf Anwendungsebene liegen sollte. | [▶](https://www.youtube.com/watch?v=xVdorwCzKI8&t=2568s) |
| Empfehlung | BI Thinkers Talk nr.82 | 2026-09 | 44:07 | auf die Sekunde | Bei Planungs-Frontends sollte der eigentliche Wert in der Datenbank liegen, damit das Frontend jederzeit austauschbar bleibt. | [▶](https://www.youtube.com/watch?v=xVdorwCzKI8&t=2647s) |
| Fakt | BI Thinkers Talk nr.81 | 2026-09 | 55:11 | auf die Sekunde | Power Table in Fabric Planning ist eine Excel-Oberfläche für eine SQL-Datenbank, mit der sich zum Beispiel Mapping-Tabellen für Obergruppen pflegen lassen. | [▶](https://www.youtube.com/watch?v=QzpefiJPU08&t=3311s) |
| Fakt | BI Thinkers Talk nr.81 | 2026-09 | 1:00:07 | auf die Sekunde | Power Table erzwingt im Beispiel einen eindeutigen Primärschlüssel, hier die Kategorie, damit klar ist, welche Zeile überschrieben wird. | [▶](https://www.youtube.com/watch?v=QzpefiJPU08&t=3607s) |
| Meinung | BI Thinkers Talk nr.78 | 2026-06 | 24:25 | auf die Sekunde | Mit einer SQL-Datenbank in Fabric ist auch eine Planungs-App als Fabric App wahrscheinlich möglich. | [▶](https://www.youtube.com/watch?v=Ot9vSKZabVE&t=1465s) |
| Fakt | Daten-WG 2026 Lineup | 2026-05 | 02:05 | auf die Sekunde | Planning in Microsoft Fabric ermöglicht mit Power Table sehr niedrigschwelliges Datenmanagement direkt in Fabric, vergleichbar mit einem Excel-Frontend für die SQL-Datenbank. | [▶](https://www.youtube.com/watch?v=AX7b8_aNekw&t=125s) |
| Fakt | BI Thinkers Talk nr.77 | 2026-05 | 17:40 | auf die Sekunde | Der Agent liest aus einer SQL-Datenbank einen Backlog an Jobs, statt direkt Python-Code aufzurufen. | [▶](https://www.youtube.com/watch?v=eWfTt93anl4&t=1060s) |
| Fakt | BI Thinkers Talk nr.77 | 2026-05 | 19:30 | auf die Sekunde | Der Agent prüft die Jobtabelle in kurzem Takt, laut Bestätigung im Gespräch alle 5 Sekunden, und bricht bei einem neuen Job das laufende Programm ab. | [▶](https://www.youtube.com/watch?v=eWfTt93anl4&t=1170s) |
| Fakt | BI Thinkers Talk nr.77 | 2026-05 | 20:36 | auf die Sekunde | Die Jobs werden aus Power BI über Translytical Task Flows (Data Functions) in die Datenbank geschrieben, und der Agent holt sie ab. | [▶](https://www.youtube.com/watch?v=eWfTt93anl4&t=1236s) |
| Fakt | BI Thinkers Talk nr.75 | 2026-04 | 50:25 | auf die Sekunde | Intelligence Sheets von Lumel sind in Fabric aktuell auf SQL-Datenbank-Verbindungen beschränkt. | [▶](https://www.youtube.com/watch?v=BQdSo6ZnmKY&t=3025s) |
| Warnung | Fabric Planning unboxing | 2026-03 | 09:22 | Abschnittsanfang | Eine einzelne SQL-Datenbank kann bereits eine F2-Kapazität stark auslasten, wie ein interner Vorfall zeigte. | [▶](https://www.youtube.com/watch?v=xCzKEIB4W5I&t=562s) |
| Fakt | Fabric Planning unboxing | 2026-03 | 09:46 | auf die Sekunde | Beim Anlegen eines Planning-Objekts wird automatisch eine Fabric SQL-Datenbank erstellt. | [▶](https://www.youtube.com/watch?v=xCzKEIB4W5I&t=586s) |
| Empfehlung | Fabric Planning unboxing | 2026-03 | 17:22 | auf die Sekunde | Für Rückschreibungen mit Power Table wird empfohlen, eine eigene Datenbank anzulegen statt die automatisch erstellte Metadaten-Datenbank zu verwenden. | [▶](https://www.youtube.com/watch?v=xCzKEIB4W5I&t=1042s) |
| Fakt | Fabric Planning unboxing | 2026-03 | 34:04 | Abschnittsanfang | Als Datenquelle für Planning-Objekte ist aktuell nur eine SQL-Datenbank wählbar, während Inforiver zusätzlich Lakehouse und Warehouse unterstützte. | [▶](https://www.youtube.com/watch?v=xCzKEIB4W5I&t=2044s) |
| Warnung | Fabric Planning unboxing | 2026-03 | 51:00 | auf die Sekunde | Das Zurückschreiben ist derzeit auf SQL-Datenbanken beschränkt, während Inforiver zusätzlich nach Snowflake oder SAP schreiben konnte. | [▶](https://www.youtube.com/watch?v=xCzKEIB4W5I&t=3060s) |
| Empfehlung | BI Thinkers Talk n.73 | 2026-02 | 54:58 | auf die Sekunde | Als Workaround definiert einer der Sprecher View-Definitionen stattdessen in TSQL-Notebooks, damit sie über die Deployment Pipeline mit transportiert werden. | [▶](https://www.youtube.com/watch?v=pOJpXxsfUt0&t=3298s) |
| Fakt | Open Mirroring in Microsoft Fabric – Daten replizieren ohne ETL \| Fabric Tutorial | 2026-01 | 03:39 | auf die Sekunde | Die Replikation der Tabelle selbst erzeugt keine zusätzlichen Fabric-Kapazitätskosten, erst der Datenzugriff über SQL, Power BI oder Spark wird nach den regulären Tarifen berechnet. | [▶](https://www.youtube.com/watch?v=7j34Ndng0Os&t=219s) |
| Fakt | Open Mirroring in Microsoft Fabric – Daten replizieren ohne ETL \| Fabric Tutorial | 2026-01 | 08:39 | Abschnittsanfang | Nach Abschluss der Replikation lassen sich die gespiegelten Daten direkt per SQL-Abfrage in Fabric auslesen. | [▶](https://www.youtube.com/watch?v=7j34Ndng0Os&t=519s) |
| Fakt | Push statt Pull: So bringst du On-Prem-Daten mit SSIS nach Microsoft Fabric \| Fabric Tutorial | 2025-12 | 00:48 | auf die Sekunde | Die SQL-Schnittstellen in Fabric sind auf Massendaten ausgelegt und nicht dafür gedacht, einzelne Datensätze zu schreiben. | [▶](https://www.youtube.com/watch?v=5HhNQZlB-1E&t=48s) |
| Meinung | More than PBIX | 2025-12 | 26:11 | auf die Sekunde | Ob DAX oder SQL leichter zu lernen ist, hängt von den Personen ab; wer Excel-Formeln kennt, findet DAX oft vertraut. | [▶](https://www.youtube.com/watch?v=c90oD4zR1Aw&t=1571s) |
| Meinung | More than PBIX | 2025-12 | 28:12 | auf die Sekunde | DAX gilt als komplizierter als SQL, weil man das gesamte Modell mit Beziehungen und Filterrichtungen im Kopf haben muss. | [▶](https://www.youtube.com/watch?v=c90oD4zR1Aw&t=1692s) |
| Fakt | Why Passion Beats Niche | 2025-09 | 02:30 | auf die Sekunde | Die Kusto-Sprache ist deklarativ aufgebaut: Man beginnt mit dem Tabellennamen und teilt der Engine anschließend mit, was damit geschehen soll, anders als in SQL. | [▶](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=150s) |
| Fakt | BI Thinkers Talk nr.67 | 2025-09 | 20:36 | auf die Sekunde | Weil eine zu restriktive Firewall-Security den SQL-Zugriff auf Lakehouse-Tabellen blockierte, baute der Kunde stattdessen ein semantisches Direct-Lake-Modell direkt im Web auf. | [▶](https://www.youtube.com/watch?v=G8s96sHUHac&t=1236s) |
| Empfehlung | BI Thinkers Talk Nr.62 | 2025-05 | 16:35 | auf die Sekunde | Für das Zurückschreiben aus Power BI wird eine SQL-Datenbank in Fabric statt eines Lakehouse verwendet. | [▶](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=995s) |
| Fakt | BI Thinkers Talk Nr.62 | 2025-05 | 16:47 | auf die Sekunde | Die Writeback-Funktion wird als User Defined Function in der Fabric-SQL-Datenbank mit einer SQL-Update-Query umgesetzt. | [▶](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=1007s) |
| Warnung | BI Thinkers Talk Nr.62 | 2025-05 | 23:50 | Abschnittsanfang | Beim Aufbau der SQL-Query sollten Parameter beziehungsweise Platzhalter statt direkt eingefügter Werte verwendet werden, um SQL-Injection zu vermeiden. | [▶](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=1430s) |
| Fakt | BI Thinkers Talk Nr.62 | 2025-05 | 25:22 | Abschnittsanfang | In der Update-Query muss der Tabellenname mit dem Schema-Präfix SalesLT angegeben werden, sonst schlägt die Ausführung mit einem Invalid-Object-Name-Fehler fehl. | [▶](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=1522s) |
| Meinung | Starting with Microsft Fabric the Skills you need | 2024-08 | 32:20 | auf die Sekunde | Michael Tenner bevorzugt das Lakehouse gegenüber dem Warehouse wegen der Flexibilität, weil dort SQL und Python möglich sind. | [▶](https://www.youtube.com/watch?v=m3xNYfVih0Q&t=1940s) |
| Fakt | Starting with Microsft Fabric the Skills you need | 2024-08 | 32:41 | auf die Sekunde | Beim Data Warehouse in Fabric ist man auf SQL beschränkt; die Wahl hängt daher auch von den eigenen Fähigkeiten ab. | [▶](https://www.youtube.com/watch?v=m3xNYfVih0Q&t=1961s) |
| Fakt | Starting with Microsft Fabric the Skills you need | 2024-08 | 34:37 | auf die Sekunde | Der SQL-Endpunkt eines Lakehouse erlaubt Standard-T-SQL auf den Daten, ähnlich wie man es aus dem Management Studio kennt. | [▶](https://www.youtube.com/watch?v=m3xNYfVih0Q&t=2077s) |
| Fakt | Power BI-Teams werden Fabric-Datendienstleister |  | 02:59 | auf die Sekunde | Dataflows Gen2 können nach Genz deutlich mehr als Gen1, selbst wenn sie nur als SQL-Import und weitere Datenquelle genutzt werden. | [▶](https://www.youtube.com/watch?v=YzfcMurbWNc&t=179s) |

## Dokumente

| Dokument | Datum | Abdeckung | Sprungmarken |
| --- | --- | --- | --- |
| [Brian Bønks Rat an kleine Konferenzen – und warum wir ihn ernst nehmen](https://www.youtube.com/watch?v=QyhnWfGih_o) | 2026-05-01 | kernaussagen+zeitstempel | [00:00](https://www.youtube.com/watch?v=QyhnWfGih_o&t=0s) |
| [Microsoft Fabric End-to-End](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Typische%20Nutzung) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Snippet%20%C2%B7%20Gold-Tabelle%20per%20CTAS%20aus%20dem%20Lakehouse) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Snippet%20%C2%B7%20View%20f%C3%BCr%20Ad-hoc-Analysen) |
| [Databricks Explained to a Power BI Guy \| Daten-WG Podcast with Vitalija Bartusevičiūtė](https://www.youtube.com/watch?v=E9kgWtTmwdE) | 2026-09-01 | kernaussagen+zeitstempel | [15:46](https://www.youtube.com/watch?v=E9kgWtTmwdE&t=946s) · [19:44](https://www.youtube.com/watch?v=E9kgWtTmwdE&t=1184s) · [21:24](https://www.youtube.com/watch?v=E9kgWtTmwdE&t=1284s) |
| [Daten-WG Life-Update \| Fabric Architekturen](https://www.youtube.com/watch?v=J-lN5JN-F5I) | 2026-08-01 | kernaussagen+zeitstempel | [00:34](https://www.youtube.com/watch?v=J-lN5JN-F5I&t=34s) · [30:19](https://www.youtube.com/watch?v=J-lN5JN-F5I&t=1819s) · [33:36](https://www.youtube.com/watch?v=J-lN5JN-F5I&t=2016s) |
| [Daten-WG Deep Dive: AI on top of BI](https://www.youtube.com/watch?v=HXAP16trRc8) | 2025-07-01 | nur-text | [Abschnitt](https://www.youtube.com/watch?v=HXAP16trRc8) · [Abschnitt](https://www.youtube.com/watch?v=HXAP16trRc8) · [Abschnitt](https://www.youtube.com/watch?v=HXAP16trRc8) |
| [Why Passion Beats Niche](https://www.youtube.com/watch?v=ihi7UiJ_TtQ) | 2025-09-01 | kernaussagen+zeitstempel | [00:00](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=0s) · [02:04](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=124s) · [25:05](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=1505s) |
| [Alle 71 Sekunden ein Blitz: Was ein Jahr Kölner Blitzerdaten zeigt](https://datenwgknowledgekitchen.com/koelner-raser-post.html) | 2026-09-26 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/koelner-raser-post.html#:~:text=Selbst%20bauen) · [Abschnitt](https://datenwgknowledgekitchen.com/koelner-raser-post.html#:~:text=Selbst%20bauen) · [Abschnitt](https://datenwgknowledgekitchen.com/koelner-raser-post.html#:~:text=Hinter%20den%20Kulissen%3A%20Aus%20%E2%80%9ELat.%20177%E2%80%9C%20wird%20ein%20Punkt) |
| [Open Mirroring in Microsoft Fabric – Daten replizieren ohne ETL \| Fabric Tutorial](https://www.youtube.com/watch?v=7j34Ndng0Os) | 2026-01-01 | kernaussagen+zeitstempel | [02:40](https://www.youtube.com/watch?v=7j34Ndng0Os&t=160s) · [04:01](https://www.youtube.com/watch?v=7j34Ndng0Os&t=241s) · [08:39](https://www.youtube.com/watch?v=7j34Ndng0Os&t=519s) |
| [Push statt Pull: So bringst du On-Prem-Daten mit SSIS nach Microsoft Fabric \| Fabric Tutorial](https://www.youtube.com/watch?v=5HhNQZlB-1E) | 2025-12-01 | kernaussagen+zeitstempel | [00:41](https://www.youtube.com/watch?v=5HhNQZlB-1E&t=41s) · [01:15](https://www.youtube.com/watch?v=5HhNQZlB-1E&t=75s) · [04:13](https://www.youtube.com/watch?v=5HhNQZlB-1E&t=253s) |
| [BI Thinkers Talk Nr.62](https://www.youtube.com/watch?v=Wwvhv8WA2Qc) | 2025-05-01 | kernaussagen+zeitstempel | [12:58](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=778s) · [23:50](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=1430s) · [31:47](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=1907s) |
| [More than PBIX](https://www.youtube.com/watch?v=c90oD4zR1Aw) | 2025-12-01 | kernaussagen+zeitstempel | [24:18](https://www.youtube.com/watch?v=c90oD4zR1Aw&t=1458s) · [25:49](https://www.youtube.com/watch?v=c90oD4zR1Aw&t=1549s) · [30:34](https://www.youtube.com/watch?v=c90oD4zR1Aw&t=1834s) |
| [Ein CRM bauen mit Fabric Apps, inklusive MCP für Claude](https://datenwgknowledgekitchen.com/talks/crm-fabric-apps/?lang=de) | 2026-12-06 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/talks/crm-fabric-apps/?lang=de) · [Abschnitt](https://datenwgknowledgekitchen.com/talks/crm-fabric-apps/?lang=de#:~:text=Das%20Team%20arbeitet%20in%20der%20App) · [Abschnitt](https://datenwgknowledgekitchen.com/talks/crm-fabric-apps/?lang=de#:~:text=Die%20Daten%20liegen%20in%20Fabric) |
| [Metadaten als Superkraft](https://www.youtube.com/watch?v=UUlPoJOhco8) | — | kernaussagen+zeitstempel | [01:34](https://www.youtube.com/watch?v=UUlPoJOhco8&t=94s) · [03:41](https://www.youtube.com/watch?v=UUlPoJOhco8&t=221s) · [08:50](https://www.youtube.com/watch?v=UUlPoJOhco8&t=530s) |
| [Microsoft Fabric Time Travel erklärt: Vergangene Daten einfach abfragen](https://www.youtube.com/watch?v=_AxvdCW0ST4) | 2026-07-01 | nur-zeitstempel | [02:10](https://www.youtube.com/watch?v=_AxvdCW0ST4&t=130s) |
| [Starting with Microsft Fabric the Skills you need](https://www.youtube.com/watch?v=m3xNYfVih0Q) | 2024-08-01 | kernaussagen+zeitstempel | [06:28](https://www.youtube.com/watch?v=m3xNYfVih0Q&t=388s) · [32:03](https://www.youtube.com/watch?v=m3xNYfVih0Q&t=1923s) · [33:34](https://www.youtube.com/watch?v=m3xNYfVih0Q&t=2014s) |
| [600 SQL-Tabellen in Fabric](https://www.youtube.com/watch?v=RtUiF1J5XEg) | — | kernaussagen+zeitstempel | [07:50](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=470s) · [16:07](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=967s) · [19:55](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=1195s) |
| [Realtalk zu Self Service mit Power BI](https://www.youtube.com/watch?v=27rC2zefFOU) | 2024-02-01 | kernaussagen+zeitstempel | [20:05](https://www.youtube.com/watch?v=27rC2zefFOU&t=1205s) · [29:05](https://www.youtube.com/watch?v=27rC2zefFOU&t=1745s) |
| [Daten-WG Thinkers Talk nr.65](https://www.youtube.com/watch?v=Fqt4gP1xB5w) | 2025-07-01 | kernaussagen+zeitstempel | [11:32](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=692s) · [21:31](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=1291s) · [23:04](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=1384s) |
| [SharePoint direkt in Microsoft Fabric nutzen \| Lakehouse, Direct Lake & Power BI](https://www.youtube.com/watch?v=c-LWoo-O5PQ) | 2026-07-01 | nur-zeitstempel | [08:20](https://www.youtube.com/watch?v=c-LWoo-O5PQ&t=500s) · [09:20](https://www.youtube.com/watch?v=c-LWoo-O5PQ&t=560s) |
| [10 Jahre BI für alle? Was Power BI wirklich verändert hat](https://www.youtube.com/watch?v=9wl_PLvgvyc) | 2025-08-01 | kernaussagen+zeitstempel | [09:06](https://www.youtube.com/watch?v=9wl_PLvgvyc&t=546s) · [11:07](https://www.youtube.com/watch?v=9wl_PLvgvyc&t=667s) · [33:13](https://www.youtube.com/watch?v=9wl_PLvgvyc&t=1993s) |
| [Fabric Planning unboxing](https://www.youtube.com/watch?v=xCzKEIB4W5I) | 2026-03-01 | kernaussagen+zeitstempel | [09:22](https://www.youtube.com/watch?v=xCzKEIB4W5I&t=562s) · [17:15](https://www.youtube.com/watch?v=xCzKEIB4W5I&t=1035s) · [50:19](https://www.youtube.com/watch?v=xCzKEIB4W5I&t=3019s) |
| [Power BI Update Juli 2025](https://www.youtube.com/watch?v=TkxwcAyBGUM) | 2025-07-01 | nur-zeitstempel | [06:09](https://www.youtube.com/watch?v=TkxwcAyBGUM&t=369s) |
| [Microsoft Fabric Shortcut Transformation erklärt: Updates im Praxistest](https://www.youtube.com/watch?v=Z6RZjkn_6lY) | 2026-07-01 | nur-zeitstempel | [00:28](https://www.youtube.com/watch?v=Z6RZjkn_6lY&t=28s) |
| [Fabric & Power BI Quarterly · 2026-1](https://www.youtube.com/watch?v=TYp5xCAU2AU) | 2026-01-01 | kernaussagen+zeitstempel | [09:01](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=541s) · [20:50](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=1250s) · [22:30](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=1350s) |
| [BI Thinkers Talk nr.82](https://www.youtube.com/watch?v=xVdorwCzKI8) | 2026-09-01 | kernaussagen+zeitstempel | [18:38](https://www.youtube.com/watch?v=xVdorwCzKI8&t=1118s) · [41:32](https://www.youtube.com/watch?v=xVdorwCzKI8&t=2492s) · [1:02:20](https://www.youtube.com/watch?v=xVdorwCzKI8&t=3740s) |
| [The Power of User Groups](https://www.youtube.com/watch?v=SSUpe1JON9Y) | 2025-10-01 | kernaussagen+zeitstempel | [08:10](https://www.youtube.com/watch?v=SSUpe1JON9Y&t=490s) · [10:04](https://www.youtube.com/watch?v=SSUpe1JON9Y&t=604s) |
| [Power BI von A bis Z](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html) | 2026-05-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Direct%20Lake%20%28Fabric%29%20%E2%80%94%20zwei%20Varianten) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Datenbank-Quellen%20%C2%B7%20der%20Folding-Hebel) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Strategie%204%3A%20Native%20Query%20%E2%80%94%20aber%20foldbar) |
| [BI Thinkers Talk nr.77](https://www.youtube.com/watch?v=eWfTt93anl4) | 2026-05-01 | kernaussagen+zeitstempel | [17:34](https://www.youtube.com/watch?v=eWfTt93anl4&t=1054s) · [30:19](https://www.youtube.com/watch?v=eWfTt93anl4&t=1819s) · [41:47](https://www.youtube.com/watch?v=eWfTt93anl4&t=2507s) |
| [From Oracle to Empathy](https://www.youtube.com/watch?v=1yuQVABBrNs) | 2025-09-01 | kernaussagen+zeitstempel | [10:59](https://www.youtube.com/watch?v=1yuQVABBrNs&t=659s) · [17:11](https://www.youtube.com/watch?v=1yuQVABBrNs&t=1031s) · [20:36](https://www.youtube.com/watch?v=1yuQVABBrNs&t=1236s) |
| [Daten-WG Life-Update \| State of Power BI, Fabric & AI-Tools](https://www.youtube.com/watch?v=d3HdhRe_nK8) | 2026-06-01 | kernaussagen+zeitstempel | [02:10](https://www.youtube.com/watch?v=d3HdhRe_nK8&t=130s) · [13:36](https://www.youtube.com/watch?v=d3HdhRe_nK8&t=816s) · [22:14](https://www.youtube.com/watch?v=d3HdhRe_nK8&t=1334s) |
| [Aus 126 Folgen wird ein Wissensgraph](https://datenwgknowledgekitchen.com/wissensgraph-aus-transkripten.html) | 2026-09-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/wissensgraph-aus-transkripten.html#:~:text=Und%20wo%20das%20Modell%20dazukommt) |
| [BI Thinkers Talk n.73](https://www.youtube.com/watch?v=pOJpXxsfUt0) | 2026-02-01 | kernaussagen+zeitstempel | [09:44](https://www.youtube.com/watch?v=pOJpXxsfUt0&t=584s) · [53:40](https://www.youtube.com/watch?v=pOJpXxsfUt0&t=3220s) · [57:27](https://www.youtube.com/watch?v=pOJpXxsfUt0&t=3447s) |
| [BI Thinkers Talk nr.83](https://www.youtube.com/watch?v=sR9tv-X0Pd0) | 2026-10-01 | kernaussagen+zeitstempel | [18:11](https://www.youtube.com/watch?v=sR9tv-X0Pd0&t=1091s) · [21:19](https://www.youtube.com/watch?v=sR9tv-X0Pd0&t=1279s) · [59:00](https://www.youtube.com/watch?v=sR9tv-X0Pd0&t=3540s) |
| [Denken in Tabellen](https://www.youtube.com/watch?v=hbUYMyqb6r8) | 2026-01-01 | kernaussagen+zeitstempel | [13:46](https://www.youtube.com/watch?v=hbUYMyqb6r8&t=826s) · [31:45](https://www.youtube.com/watch?v=hbUYMyqb6r8&t=1905s) |
| [Köln blitzt. 445.483 Mal.](https://datenwgknowledgekitchen.com/koelner-raser-story.html) | 2026-09-25 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/koelner-raser-story.html) |
| [Daten-WG 2026 Lineup](https://www.youtube.com/watch?v=AX7b8_aNekw) | 2026-05-01 | kernaussagen+zeitstempel | [01:43](https://www.youtube.com/watch?v=AX7b8_aNekw&t=103s) · [15:33](https://www.youtube.com/watch?v=AX7b8_aNekw&t=933s) · [17:05](https://www.youtube.com/watch?v=AX7b8_aNekw&t=1025s) |
| [BI Thinkers Talk nr.81](https://www.youtube.com/watch?v=QzpefiJPU08) | 2026-09-01 | kernaussagen+zeitstempel | [50:53](https://www.youtube.com/watch?v=QzpefiJPU08&t=3053s) · [54:19](https://www.youtube.com/watch?v=QzpefiJPU08&t=3259s) · [1:06:52](https://www.youtube.com/watch?v=QzpefiJPU08&t=4012s) |
| [fabscan: Governance-Prüfung für Fabric Apps](https://datenwgknowledgekitchen.com/fabscan.html) | 2026-12-01 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabscan.html#:~:text=Im%20Bericht) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan.html#:~:text=Grenzen) |
| [fabscan · Governance checks for Fabric Apps](https://datenwgknowledgekitchen.com/fabscan_en.html) | 2026-12-01 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabscan_en.html#:~:text=In%20the%20report) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan_en.html#:~:text=Limits) |
| [Power BI Update August 2026](https://www.youtube.com/watch?v=GWCHNmLs72M) | 2026-08-01 | nur-zeitstempel | [07:35](https://www.youtube.com/watch?v=GWCHNmLs72M&t=455s) |

40 von 67 angezeigt, vollständige Liste in der JSON-Datei (https://datenwgknowledgekitchen.com/wissensgraph/library/sql.json).

## Hinweise

Kernaussagen und Beziehungen sind maschinell erzeugt und nicht redigiert. Heuristische Kanten zählen Erwähnungen, keine Bedeutung. Bei Widersprüchen gilt das Video.

So zitieren: Daten-WG, <Dokumenttitel>, <mm:ss>, <url>

- Wiki-Ansicht: https://datenwgknowledgekitchen.com/wissensgraph/#n=tool%3Asql
- Graph-Sicht: https://datenwgknowledgekitchen.com/wissensgraph/graph.html#n=tool%3Asql&f=tool%3Asql
