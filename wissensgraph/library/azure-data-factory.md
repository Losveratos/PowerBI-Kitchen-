---
id: "tool:azure-data-factory"
name: "Azure Data Factory"
typ: tool
stand: "2026-12-22"
build: "20261222-1840"
zitieren_als: "Daten-WG, <Dokumenttitel>, <mm:ss>, <url>"
dokumente: 3
kernaussagen: 3
mit_kernaussagen: 2
url: "https://datenwgknowledgekitchen.com/wissensgraph/thema/azure-data-factory.html"
canonical: "https://datenwgknowledgekitchen.com/wissensgraph/thema/azure-data-factory.html"
markdown: "https://datenwgknowledgekitchen.com/wissensgraph/library/azure-data-factory.md"
json: "https://datenwgknowledgekitchen.com/wissensgraph/library/azure-data-factory.json"
aliase:
  - "ADF"
---

# Azure Data Factory

Weder Synapse mit Data Factory noch Fabric ersetzen automatisch Sonderzeichen in Spaltennamen, um Parquet-kompatible Namen zu erzeugen. (Stand 2025-05) Bei Azure Data Factory heißt das Gateway-Äquivalent Integration Runtime, eine andere Software als der Gateway für Power BI und Fabric. (Stand 2025-05) Vorerfahrung mit Azure, insbesondere Azure Data Factory, ist ein großer Vorteil für die Arbeit mit Fabric-Pipelines. (Stand 2024-08)

## Aliase

ADF

## Nachbarthemen

| Thema | Beziehung (Lesart) | Belastbarkeit | Zitat und Quelle | Gemeinsame Segmente |
| --- | --- | --- | --- | --- |
| [Gateway](gateway.md) | Azure Data Factory gegensatz Gateway | automatisch extrahiert, Quellenstelle vorhanden | „Ich glaube bei der bei der Data Factory heiß das Ding Integration Runtime.“ (Daten-WG Deep Dive Financial Reporting, 2025-05) | 0 |
| [Azure](azure.md) | Azure Data Factory und Azure im selben Segment | Heuristik, gezählt |  | 11 |
| [Data Pipeline](data-pipeline.md) | Azure Data Factory und Data Pipeline im selben Segment | Heuristik, gezählt |  | 10 |
| [Microsoft Fabric](microsoft-fabric.md) | Azure Data Factory und Microsoft Fabric im selben Segment | Heuristik, gezählt |  | 9 |
| [Synapse](synapse.md) | Azure Data Factory und Synapse im selben Segment | Heuristik, gezählt |  | 8 |
| [Warehouse](warehouse.md) | Azure Data Factory und Warehouse im selben Segment | Heuristik, gezählt |  | 8 |
| [SQL](sql.md) | Azure Data Factory und SQL im selben Segment | Heuristik, gezählt |  | 7 |
| [Dataflow](dataflow.md) | Azure Data Factory und Dataflow im selben Segment | Heuristik, gezählt |  | 7 |
| [Lakehouse](lakehouse.md) | Azure Data Factory und Lakehouse im selben Segment | Heuristik, gezählt |  | 5 |
| [Power BI](power-bi.md) | Azure Data Factory und Power BI im selben Segment | Heuristik, gezählt |  | 5 |
| [Notebook](notebook.md) | Azure Data Factory und Notebook im selben Segment | Heuristik, gezählt |  | 5 |
| [Fabric Capacity](fabric-capacity.md) | Azure Data Factory und Fabric Capacity im selben Segment | Heuristik, gezählt |  | 4 |
| [OneLake](onelake.md) | Azure Data Factory und OneLake im selben Segment | Heuristik, gezählt |  | 4 |
| [Spark](spark.md) | Azure Data Factory und Spark im selben Segment | Heuristik, gezählt |  | 4 |
| [Workspace](workspace.md) | Azure Data Factory und Workspace im selben Segment | Heuristik, gezählt |  | 4 |

## Kernaussagen

Alle Aussagen sind automatisch aus dem Transkript extrahiert und nicht redaktionell geprüft. „Stelle“ sagt, wie genau der Sprung sitzt: auf die Sekunde (im Transkript wiedergefunden) oder Abschnittsanfang (bis zu drei Minuten vor der Aussage).

| Typ | Dokument | Stand | Zeit | Stelle | Aussage | Beleg |
| --- | --- | --- | --- | --- | --- | --- |
| Fakt | Daten-WG Deep Dive Financial Reporting | 2025-05 | 29:27 | auf die Sekunde | Weder Synapse mit Data Factory noch Fabric ersetzen automatisch Sonderzeichen in Spaltennamen, um Parquet-kompatible Namen zu erzeugen. | [▶](https://www.youtube.com/watch?v=TYmKrreMO3I&t=1767s) |
| Fakt | Daten-WG Deep Dive Financial Reporting | 2025-05 | 45:06 | auf die Sekunde | Bei Azure Data Factory heißt das Gateway-Äquivalent Integration Runtime, eine andere Software als der Gateway für Power BI und Fabric. | [▶](https://www.youtube.com/watch?v=TYmKrreMO3I&t=2706s) |
| Meinung | Starting with Microsft Fabric the Skills you need | 2024-08 | 15:01 | auf die Sekunde | Vorerfahrung mit Azure, insbesondere Azure Data Factory, ist ein großer Vorteil für die Arbeit mit Fabric-Pipelines. | [▶](https://www.youtube.com/watch?v=m3xNYfVih0Q&t=901s) |

## Dokumente

| Dokument | Datum | Abdeckung | Sprungmarken |
| --- | --- | --- | --- |
| [Microsoft Fabric End-to-End](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Umzug%3A%20gef%C3%BChrt%2C%20aber%20kein%20Knopfdruck) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Gen2%20vs.%20Gen1%20%28Power-BI-Dataflows%29) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Die%20Fabric-Antwort) |
| [Databricks Explained to a Power BI Guy \| Daten-WG Podcast with Vitalija Bartusevičiūtė](https://www.youtube.com/watch?v=E9kgWtTmwdE) | 2026-09-01 | kernaussagen+zeitstempel | [05:39](https://www.youtube.com/watch?v=E9kgWtTmwdE&t=339s) |
| [Starting with Microsft Fabric the Skills you need](https://www.youtube.com/watch?v=m3xNYfVih0Q) | 2024-08-01 | kernaussagen+zeitstempel | [14:29](https://www.youtube.com/watch?v=m3xNYfVih0Q&t=869s) |

## Hinweise

Kernaussagen und Beziehungen sind maschinell erzeugt und nicht redigiert. Heuristische Kanten zählen Erwähnungen, keine Bedeutung. Bei Widersprüchen gilt das Video.

So zitieren: Daten-WG, <Dokumenttitel>, <mm:ss>, <url>

- Wiki-Ansicht: https://datenwgknowledgekitchen.com/wissensgraph/#n=tool%3Aazure-data-factory
- Graph-Sicht: https://datenwgknowledgekitchen.com/wissensgraph/graph.html#n=tool%3Aazure-data-factory&f=tool%3Aazure-data-factory
