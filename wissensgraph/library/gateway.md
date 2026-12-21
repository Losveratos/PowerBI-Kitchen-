---
id: "tool:gateway"
name: "Gateway"
typ: tool
stand: "2026-12-21"
build: "20261221-1535"
zitieren_als: "Daten-WG, <Dokumenttitel>, <mm:ss>, <url>"
dokumente: 13
kernaussagen: 8
mit_kernaussagen: 6
url: "https://datenwgknowledgekitchen.com/wissensgraph/thema/gateway.html"
canonical: "https://datenwgknowledgekitchen.com/wissensgraph/thema/gateway.html"
markdown: "https://datenwgknowledgekitchen.com/wissensgraph/library/gateway.md"
json: "https://datenwgknowledgekitchen.com/wissensgraph/library/gateway.json"
aliase:
  - "Data Gateway"
  - "On-Premises Data Gateway"
---

# Gateway

Für den Zugriff auf eine On-Premises-Datenquelle wird für Fabric derselbe Gateway-Typ genutzt wie für Power BI. (Stand 2025-05) Bei Azure Data Factory heißt das Gateway-Äquivalent Integration Runtime, eine andere Software als der Gateway für Power BI und Fabric. (Stand 2025-05) Die Anbindung einer On-Premises-Datenbank an Fabric über ein Gateway soll als offener Punkt in einer Folgesession gezeigt werden. (Stand 2025-05)

## Aliase

Data Gateway, On-Premises Data Gateway

## Nachbarthemen

| Thema | Beziehung (Lesart) | Belastbarkeit | Zitat und Quelle | Gemeinsame Segmente |
| --- | --- | --- | --- | --- |
| [Microsoft Fabric](microsoft-fabric.md) | Microsoft Fabric setzt-voraus Gateway | automatisch extrahiert, Quellenstelle vorhanden | „Wie kriegen wir eine Onprem Datenbank äh über ein Gateway nach Fabric?“ (Daten-WG Deep Dive Financial Reporting, 2025-05) | 21 |
| [Azure Data Factory](azure-data-factory.md) | Azure Data Factory gegensatz Gateway | automatisch extrahiert, Quellenstelle vorhanden | „Ich glaube bei der bei der Data Factory heiß das Ding Integration Runtime.“ (Daten-WG Deep Dive Financial Reporting, 2025-05) | 0 |
| [OneLake](onelake.md) | OneLake ersetzt Gateway | automatisch extrahiert, Quellenstelle vorhanden | „ich musste auch lokal keine ähm kein Data Gateway installieren“ (Daten-WG Thinkers Talk nr.65, 2025-07) | 7 |
| [Power BI](power-bi.md) | Gateway und Power BI im selben Segment | Heuristik, gezählt |  | 13 |
| [SQL](sql.md) | Gateway und SQL im selben Segment | Heuristik, gezählt |  | 10 |
| [Workspace](workspace.md) | Gateway und Workspace im selben Segment | Heuristik, gezählt |  | 10 |
| [Reporting](reporting.md) | Gateway und Reporting im selben Segment | Heuristik, gezählt |  | 8 |
| [Dataflow](dataflow.md) | Gateway und Dataflow im selben Segment | Heuristik, gezählt |  | 7 |
| [Fabric Capacity](fabric-capacity.md) | Gateway und Fabric Capacity im selben Segment | Heuristik, gezählt |  | 7 |
| [Lakehouse](lakehouse.md) | Gateway und Lakehouse im selben Segment | Heuristik, gezählt |  | 6 |
| [Premium](premium.md) | Gateway und Premium im selben Segment | Heuristik, gezählt |  | 6 |
| [Sicherheit](sicherheit.md) | Gateway und Sicherheit im selben Segment | Heuristik, gezählt |  | 5 |
| [Data Pipeline](data-pipeline.md) | Gateway und Data Pipeline im selben Segment | Heuristik, gezählt |  | 5 |
| [Row-Level Security](row-level-security.md) | Gateway und Row-Level Security im selben Segment | Heuristik, gezählt |  | 5 |
| [Mirroring](mirroring.md) | Gateway und Mirroring im selben Segment | Heuristik, gezählt |  | 4 |

## Kernaussagen

Alle Aussagen sind automatisch aus dem Transkript extrahiert und nicht redaktionell geprüft. „Stelle“ sagt, wie genau der Sprung sitzt: auf die Sekunde (im Transkript wiedergefunden) oder Abschnittsanfang (bis zu drei Minuten vor der Aussage).

| Typ | Dokument | Stand | Zeit | Stelle | Aussage | Beleg |
| --- | --- | --- | --- | --- | --- | --- |
| Fakt | Daten-WG Life-Update \| Fabric Architekturen | 2026-08 | 06:45 | auf die Sekunde | Beim Navision-Projekt wird ein Data Gateway benoetigt, weil das On-Premises-System nicht direkt mit Power BI beziehungsweise Fabric verbunden werden kann. | [▶](https://www.youtube.com/watch?v=J-lN5JN-F5I&t=405s) |
| Meinung | Push statt Pull: So bringst du On-Prem-Daten mit SSIS nach Microsoft Fabric \| Fabric Tutorial | 2025-12 | 10:58 | auf die Sekunde | Ein Vorteil des Push-Prinzips ist, dass kein Eingriff aus der Cloud in das lokale Netzwerk über ein Data Gateway nötig ist. | [▶](https://www.youtube.com/watch?v=5HhNQZlB-1E&t=658s) |
| Fakt | Daten-WG Special: Power BI vs. Qlik -part2 | 2025-10 | 22:58 | auf die Sekunde | Qlik kann über ein Data Gateway auf einen Share Folder zugreifen; Power BI kann das nach Aussage ebenfalls, ein On-Premises-Aufbau wird aber als noch schlimmer als SharePoint empfunden. | [▶](https://www.youtube.com/watch?v=_Vh5fDfHWz4&t=1378s) |
| Fakt | Daten-WG Thinkers Talk nr.65 | 2025-07 | 26:14 | auf die Sekunde | Beim Push von Daten per Python-Skript in den OneLake werden im Gegensatz zum Zugriff über ein Data Gateway keine Fabric-CUs für das Abholen der Daten belastet. | [▶](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=1574s) |
| Fakt | Daten-WG Deep Dive Financial Reporting | 2025-05 | 43:52 | auf die Sekunde | Für den Zugriff auf eine On-Premises-Datenquelle wird für Fabric derselbe Gateway-Typ genutzt wie für Power BI. | [▶](https://www.youtube.com/watch?v=TYmKrreMO3I&t=2632s) |
| Fakt | Daten-WG Deep Dive Financial Reporting | 2025-05 | 45:06 | auf die Sekunde | Bei Azure Data Factory heißt das Gateway-Äquivalent Integration Runtime, eine andere Software als der Gateway für Power BI und Fabric. | [▶](https://www.youtube.com/watch?v=TYmKrreMO3I&t=2706s) |
| Fakt | Daten-WG Deep Dive Financial Reporting | 2025-05 | 59:05 | auf die Sekunde | Die Anbindung einer On-Premises-Datenbank an Fabric über ein Gateway soll als offener Punkt in einer Folgesession gezeigt werden. | [▶](https://www.youtube.com/watch?v=TYmKrreMO3I&t=3545s) |
| Fakt | Fabric & Power BI Quarterly \| 2025 Q2 | 2025-04 | 32:06 | auf die Sekunde | Im Bereich Data Integration wurde Support für Mirroring in Kombination mit On-Premises- und Virtual-Network-Data-Gateways ergänzt, um gesicherten Zugriff auf firewallgeschützte Quellen zu ermöglichen. | [▶](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=1926s) |

## Dokumente

| Dokument | Datum | Abdeckung | Sprungmarken |
| --- | --- | --- | --- |
| [Daten-WG Deep Dive Financial Reporting](https://www.youtube.com/watch?v=TYmKrreMO3I) | 2025-05-01 | kernaussagen+zeitstempel | [42:34](https://www.youtube.com/watch?v=TYmKrreMO3I&t=2554s) · [44:08](https://www.youtube.com/watch?v=TYmKrreMO3I&t=2648s) · [58:36](https://www.youtube.com/watch?v=TYmKrreMO3I&t=3516s) |
| [fabscan: Governance-Prüfung für Fabric Apps](https://datenwgknowledgekitchen.com/fabscan.html) | 2026-12-01 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabscan.html#:~:text=Im%20Bericht) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan.html#:~:text=Was%20fabscan%20nicht%20tut) |
| [fabscan · Governance checks for Fabric Apps](https://datenwgknowledgekitchen.com/fabscan_en.html) | 2026-12-01 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabscan_en.html#:~:text=In%20the%20report) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan_en.html#:~:text=What%20fabscan%20does%20not%20do) |
| [Push statt Pull: So bringst du On-Prem-Daten mit SSIS nach Microsoft Fabric \| Fabric Tutorial](https://www.youtube.com/watch?v=5HhNQZlB-1E) | 2025-12-01 | kernaussagen+zeitstempel | [11:02](https://www.youtube.com/watch?v=5HhNQZlB-1E&t=662s) |
| [Daten-WG Thinkers Talk nr.65](https://www.youtube.com/watch?v=Fqt4gP1xB5w) | 2025-07-01 | kernaussagen+zeitstempel | [24:40](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=1480s) · [26:13](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=1573s) |
| [Power BI von A bis Z](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html) | 2026-05-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Zwei%20Gateway-Modi%20%E2%80%94%20plus%20VNet-Variante) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Cluster%20bilden) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Updates%20einplanen) |
| [Daten-WG Life-Update \| Fabric Architekturen](https://www.youtube.com/watch?v=J-lN5JN-F5I) | 2026-08-01 | kernaussagen+zeitstempel | [06:11](https://www.youtube.com/watch?v=J-lN5JN-F5I&t=371s) |
| [Microsoft Fabric End-to-End](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Wohin%20Shortcuts%20zeigen%20k%C3%B6nnen) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Sicherheit%20%26%20Kosten) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Die%20Bausteine) |
| [Fabric & Power BI Quarterly \| 2025 Q2](https://www.youtube.com/watch?v=lAh9ajR2Nrw) | 2025-04-01 | kernaussagen+zeitstempel | [30:50](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=1850s) |
| [Fabric & Power BI Quarterly · 2026-1](https://www.youtube.com/watch?v=TYp5xCAU2AU) | 2026-01-01 | kernaussagen+zeitstempel | [15:02](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=902s) |
| [Daten-WG Special: Power BI vs. Qlik](https://www.youtube.com/watch?v=aYHk_V8n_CE) | 2025-10-01 | kernaussagen+zeitstempel | [16:01](https://www.youtube.com/watch?v=aYHk_V8n_CE&t=961s) |
| [Daten-WG Special: Power BI vs. Qlik -part2](https://www.youtube.com/watch?v=_Vh5fDfHWz4) | 2025-10-01 | kernaussagen+zeitstempel | [22:02](https://www.youtube.com/watch?v=_Vh5fDfHWz4&t=1322s) |
| [10 Jahre Power BI](https://www.youtube.com/watch?v=ZaDd1uxeLbI) | 2025-07-01 | kernaussagen+zeitstempel | [18:22](https://www.youtube.com/watch?v=ZaDd1uxeLbI&t=1102s) |

## Hinweise

Kernaussagen und Beziehungen sind maschinell erzeugt und nicht redigiert. Heuristische Kanten zählen Erwähnungen, keine Bedeutung. Bei Widersprüchen gilt das Video.

So zitieren: Daten-WG, <Dokumenttitel>, <mm:ss>, <url>

- Wiki-Ansicht: https://datenwgknowledgekitchen.com/wissensgraph/#n=tool%3Agateway
- Graph-Sicht: https://datenwgknowledgekitchen.com/wissensgraph/graph.html#n=tool%3Agateway&f=tool%3Agateway
