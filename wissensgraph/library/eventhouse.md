---
id: "tool:eventhouse"
name: "Eventhouse"
typ: tool
stand: "2026-12-21"
build: "20261221-1811"
zitieren_als: "Daten-WG, <Dokumenttitel>, <mm:ss>, <url>"
dokumente: 13
kernaussagen: 19
mit_kernaussagen: 6
url: "https://datenwgknowledgekitchen.com/wissensgraph/thema/eventhouse.html"
canonical: "https://datenwgknowledgekitchen.com/wissensgraph/thema/eventhouse.html"
markdown: "https://datenwgknowledgekitchen.com/wissensgraph/library/eventhouse.md"
json: "https://datenwgknowledgekitchen.com/wissensgraph/library/eventhouse.json"
aliase:
  - "KQL"
  - "Kusto"
  - "Real-Time Intelligence"
  - "Eventstream"
  - "Realtime Intelligence"
---

# Eventhouse

Aus einer Kusto-Abfrage im Eventhaus laesst sich mit wenigen Klicks direkt ein Power-BI-Report generieren, inklusive der dafuer noetigen Abfrage und Connection Strings. (Stand 2025-06) Die Kusto-Sprache ist deklarativ aufgebaut: Man beginnt mit dem Tabellennamen und teilt der Engine anschließend mit, was damit geschehen soll, anders als in SQL. (Stand 2025-09) Die Real-Time-Intelligence-Suite in Fabric umfasst unter anderem Event Stream, KQL-Datenbank, Eventhouse, Activator, Echtzeit-Dashboards und KQL-Abfragesätze. (Stand 2025-09)

## Aliase

KQL, Kusto, Real-Time Intelligence, Eventstream, Realtime Intelligence

## Nachbarthemen

| Thema | Beziehung (Lesart) | Belastbarkeit | Zitat und Quelle | Gemeinsame Segmente |
| --- | --- | --- | --- | --- |
| [Semantic Model](semantic-model.md) | Eventhouse gegensatz Semantic Model | automatisch extrahiert, Quellenstelle vorhanden | „die Abfrage wird dem Eventhaus zugerechnet und nicht dem Dataset“ (BI Thinkers Talk nr.64, 2025-07) | 0 |
| [Microsoft Fabric](microsoft-fabric.md) | Eventhouse teil-von Microsoft Fabric | automatisch extrahiert, Quellenstelle vorhanden | „das ist ein Eventhaus in Fabric“ (Gaming + Real-Time-Analytics in Fabric = Fun-o-Meter @ Fabric Meetup, 2025-06) | 35 |
| [Echtzeit](echtzeit.md) | Eventhouse und Echtzeit im selben Segment | Heuristik, gezählt |  | 26 |
| [Power BI](power-bi.md) | Eventhouse und Power BI im selben Segment | Heuristik, gezählt |  | 20 |
| [Warehouse](warehouse.md) | Eventhouse und Warehouse im selben Segment | Heuristik, gezählt |  | 20 |
| [SQL](sql.md) | Eventhouse und SQL im selben Segment | Heuristik, gezählt |  | 20 |
| [Lakehouse](lakehouse.md) | Eventhouse und Lakehouse im selben Segment | Heuristik, gezählt |  | 19 |
| [Dataflow](dataflow.md) | Eventhouse und Dataflow im selben Segment | Heuristik, gezählt |  | 17 |
| [OneLake](onelake.md) | Eventhouse und OneLake im selben Segment | Heuristik, gezählt |  | 14 |
| [Data Pipeline](data-pipeline.md) | Eventhouse und Data Pipeline im selben Segment | Heuristik, gezählt |  | 14 |
| [Workspace](workspace.md) | Eventhouse und Workspace im selben Segment | Heuristik, gezählt |  | 13 |
| [Notebook](notebook.md) | Eventhouse und Notebook im selben Segment | Heuristik, gezählt |  | 12 |
| [Azure](azure.md) | Eventhouse und Azure im selben Segment | Heuristik, gezählt |  | 12 |
| [Spark](spark.md) | Eventhouse und Spark im selben Segment | Heuristik, gezählt |  | 11 |
| [Mirroring](mirroring.md) | Eventhouse und Mirroring im selben Segment | Heuristik, gezählt |  | 10 |

## Kernaussagen

Alle Aussagen sind automatisch aus dem Transkript extrahiert und nicht redaktionell geprüft. „Stelle“ sagt, wie genau der Sprung sitzt: auf die Sekunde (im Transkript wiedergefunden) oder Abschnittsanfang (bis zu drei Minuten vor der Aussage).

| Typ | Dokument | Stand | Zeit | Stelle | Aussage | Beleg |
| --- | --- | --- | --- | --- | --- | --- |
| Fakt | BI Thinkers Talk nr.77 | 2026-05 | 29:37 | auf die Sekunde | Logs und Notifications des Roboters werden zusätzlich per Agent zurückgespielt und mit einer Kusto-Abfrage ausgewertet. | [▶](https://www.youtube.com/watch?v=eWfTt93anl4&t=1777s) |
| Fakt | BI Thinkers Talk nr.77 | 2026-05 | 39:36 | auf die Sekunde | Der Roboter sendet Sensordaten wie Batterie und Temperatur alle 5 Sekunden als Telemetrie. | [▶](https://www.youtube.com/watch?v=eWfTt93anl4&t=2376s) |
| Fakt | BI Thinkers Talk nr.77 | 2026-05 | 47:35 | auf die Sekunde | Telemetrie läuft über Eventstream und KQL in ein semantisches Modell und einen Report, Befehle gehen über User Data Functions zurück an das Gerät. | [▶](https://www.youtube.com/watch?v=eWfTt93anl4&t=2855s) |
| Fakt | Why Passion Beats Niche | 2025-09 | 02:30 | auf die Sekunde | Die Kusto-Sprache ist deklarativ aufgebaut: Man beginnt mit dem Tabellennamen und teilt der Engine anschließend mit, was damit geschehen soll, anders als in SQL. | [▶](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=150s) |
| Meinung | Why Passion Beats Niche | 2025-09 | 03:27 | auf die Sekunde | Laut Brian Bønk ermöglicht die Kusto-Engine mit wenigen Codezeilen Auswertungen, die im SQL Server ohne Add-ons nicht möglich waren, etwa multivariate Aggregationen und Ausreißererkennung. | [▶](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=207s) |
| Fakt | Why Passion Beats Niche | 2025-09 | 15:54 | auf die Sekunde | Die Real-Time-Intelligence-Suite in Fabric umfasst unter anderem Event Stream, KQL-Datenbank, Eventhouse, Activator, Echtzeit-Dashboards und KQL-Abfragesätze. | [▶](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=954s) |
| Fakt | Why Passion Beats Niche | 2025-09 | 18:15 | auf die Sekunde | Mit Kusto lassen sich Anomalieerkennung und Vorhersage in ein bis zwei Codezeilen umsetzen, auch über Billionen Zeilen mit Antwortzeiten unter einer Sekunde. | [▶](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=1095s) |
| Fakt | Why Passion Beats Niche | 2025-09 | 20:26 | auf die Sekunde | Die Kusto-Datenbank skaliert automatisch hoch und wieder herunter und pausiert, wenn sie nicht genutzt wird, sodass nur der tatsächliche Verbrauch bezahlt wird. | [▶](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=1226s) |
| Empfehlung | Why Passion Beats Niche | 2025-09 | 22:36 | auf die Sekunde | Bei DirectQuery auf Streaming-Daten sollte das Abfragefenster klein gehalten werden: Wer nur fünf Minuten anzeigt, soll auch nur fünf Minuten abfragen statt der letzten sieben Tage. | [▶](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=1356s) |
| Fakt | Why Passion Beats Niche | 2025-09 | 24:55 | auf die Sekunde | In der Kusto-Engine braucht man keine Datenmodellierung und kein Sternschema; sie ist auf sehr breite Tabellen ohne Joins ausgelegt, während Power BI für die beste Leistung ein Sternschema benötigt. | [▶](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=1495s) |
| Fakt | Why Passion Beats Niche | 2025-09 | 26:10 | auf die Sekunde | Die Kosten pro Gigabyte Verarbeitung liegen bei der Kusto-Datenbank höher als bei Lakehouse und Warehouse. | [▶](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=1570s) |
| Empfehlung | Why Passion Beats Niche | 2025-09 | 27:20 | auf die Sekunde | Empfohlen wird ein Hybridmodell: Nur die zeitkritischen Daten, etwa die letzten sieben Tage, bleiben im Eventhouse, ältere Daten wandern nach OneLake. | [▶](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=1640s) |
| Fakt | Why Passion Beats Niche | 2025-09 | 29:39 | auf die Sekunde | Ausgelagerte Daten lassen sich per Verknüpfung (Shortcut) weiter gemeinsam mit den Live-Daten abfragen, sodass man sich nicht zwischen beiden Welten entscheiden muss. | [▶](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=1779s) |
| Meinung | Why Passion Beats Niche | 2025-09 | 31:50 | auf die Sekunde | Als Funktionswunsch nennt Brian Bønk materialisierte Sichten ohne die derzeit nötige Gruppierung oder Aggregation. | [▶](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=1910s) |
| Empfehlung | BI Thinkers Talk nr.64 | 2025-07 | 35:32 | auf die Sekunde | Wird das Zeitfenster einer DirectQuery-Abfrage auf eine Kusto-/Eventhouse-Datenbank deutlich verkleinert, hält die Fabric-Kapazität im Langzeittest spürbar länger durch. | [▶](https://www.youtube.com/watch?v=4VVNDNusq4U&t=2132s) |
| Meinung | Gaming + Real-Time-Analytics in Fabric = Fun-o-Meter @ Fabric Meetup | 2025-06 | 16:55 | auf die Sekunde | Das Eventhaus (Eventhouse) in Fabric war fuer Arthur neu, da er den Vorgaenger HDX vorher nicht bewusst wahrgenommen hatte. | [▶](https://www.youtube.com/watch?v=BDnwlOqRElY&t=1015s) |
| Fakt | Gaming + Real-Time-Analytics in Fabric = Fun-o-Meter @ Fabric Meetup | 2025-06 | 21:25 | auf die Sekunde | Aus einer Kusto-Abfrage im Eventhaus laesst sich mit wenigen Klicks direkt ein Power-BI-Report generieren, inklusive der dafuer noetigen Abfrage und Connection Strings. | [▶](https://www.youtube.com/watch?v=BDnwlOqRElY&t=1285s) |
| Empfehlung | Starting with Microsft Fabric the Skills you need | 2024-08 | 31:55 | auf die Sekunde | Für Echtzeitanalysen mit Daten, die in Echtzeit gesehen werden sollen, ist das Eventhouse die richtige Wahl. | [▶](https://www.youtube.com/watch?v=m3xNYfVih0Q&t=1915s) |
| Fakt | Fabric & Power BI Quarterly · 2026-3 |  | 42:52 | auf die Sekunde | In Real-Time Intelligence gibt es jetzt Business Events und Mirroring von Change Data Capture aus gespiegelten Datenbanken. | [▶](https://www.youtube.com/watch?v=PW6MP-SDmRk&t=2572s) |

## Dokumente

| Dokument | Datum | Abdeckung | Sprungmarken |
| --- | --- | --- | --- |
| [Gaming + Real-Time-Analytics in Fabric = Fun-o-Meter @ Fabric Meetup](https://www.youtube.com/watch?v=BDnwlOqRElY) | 2025-06-01 | kernaussagen+zeitstempel | [24:07](https://www.youtube.com/watch?v=BDnwlOqRElY&t=1447s) · [25:58](https://www.youtube.com/watch?v=BDnwlOqRElY&t=1558s) · [29:14](https://www.youtube.com/watch?v=BDnwlOqRElY&t=1754s) |
| [Why Passion Beats Niche](https://www.youtube.com/watch?v=ihi7UiJ_TtQ) | 2025-09-01 | kernaussagen+zeitstempel | [15:02](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=902s) · [19:47](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=1187s) · [29:29](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=1769s) |
| [Microsoft Fabric End-to-End](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Wer%20geht%20wo%20auf%3F) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Die%20Workload-Landkarte%20%28Stand%20November%202026%29) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Die%20Real-Time-Kette) |
| [BI Thinkers Talk nr.64](https://www.youtube.com/watch?v=4VVNDNusq4U) | 2025-07-01 | kernaussagen+zeitstempel | [32:06](https://www.youtube.com/watch?v=4VVNDNusq4U&t=1926s) · [33:57](https://www.youtube.com/watch?v=4VVNDNusq4U&t=2037s) · [37:15](https://www.youtube.com/watch?v=4VVNDNusq4U&t=2235s) |
| [fabscan: Governance-Prüfung für Fabric Apps](https://datenwgknowledgekitchen.com/fabscan.html) | 2026-12-01 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabscan.html#:~:text=Was%20du%20brauchst%2C%20was%20fabscan%20dann%20sieht) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan.html#:~:text=Im%20Bericht) |
| [fabscan · Governance checks for Fabric Apps](https://datenwgknowledgekitchen.com/fabscan_en.html) | 2026-12-01 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabscan_en.html#:~:text=What%20you%20need%20and%20what%20fabscan%20then%20sees) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan_en.html#:~:text=In%20the%20report) |
| [Fabric & Power BI Quarterly \| 2025 Q2](https://www.youtube.com/watch?v=lAh9ajR2Nrw) | 2025-04-01 | kernaussagen+zeitstempel | [37:56](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=2276s) · [42:49](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=2569s) |
| [Fabric & Power BI Quarterly · 2026-3](https://www.youtube.com/watch?v=PW6MP-SDmRk) | — | kernaussagen+zeitstempel | [42:42](https://www.youtube.com/watch?v=PW6MP-SDmRk&t=2562s) |
| [Fabric & Power BI Quarterly · 2026-1](https://www.youtube.com/watch?v=TYp5xCAU2AU) | 2026-01-01 | kernaussagen+zeitstempel | [28:14](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=1694s) |
| [BI Thinkers Talk nr.77](https://www.youtube.com/watch?v=eWfTt93anl4) | 2026-05-01 | kernaussagen+zeitstempel | [48:24](https://www.youtube.com/watch?v=eWfTt93anl4&t=2904s) |
| [Daten-WG Thinkers Talk n61](https://www.youtube.com/watch?v=KMk1k5uCLZU) | 2025-04-01 | kernaussagen+zeitstempel | [04:40](https://www.youtube.com/watch?v=KMk1k5uCLZU&t=280s) |
| [Daten-WG Deep Dive Financial Reporting - part 6](https://www.youtube.com/watch?v=bt81POE-9Ig) | 2025-08-01 | kernaussagen+zeitstempel | [26:22](https://www.youtube.com/watch?v=bt81POE-9Ig&t=1582s) |
| [Power BI von A bis Z](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html) | 2026-05-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Refresh-Performance%20verbessern) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Microsoft%20Fabric%20%26%20OneLake) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Fabric-Bausteine) |

## Hinweise

Kernaussagen und Beziehungen sind maschinell erzeugt und nicht redigiert. Heuristische Kanten zählen Erwähnungen, keine Bedeutung. Bei Widersprüchen gilt das Video.

So zitieren: Daten-WG, <Dokumenttitel>, <mm:ss>, <url>

- Wiki-Ansicht: https://datenwgknowledgekitchen.com/wissensgraph/#n=tool%3Aeventhouse
- Graph-Sicht: https://datenwgknowledgekitchen.com/wissensgraph/graph.html#n=tool%3Aeventhouse&f=tool%3Aeventhouse
