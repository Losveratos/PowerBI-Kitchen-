---
id: "tool:azure"
name: "Azure"
typ: tool
stand: "2026-12-22"
build: "20261222-1840"
zitieren_als: "Daten-WG, <Dokumenttitel>, <mm:ss>, <url>"
dokumente: 28
kernaussagen: 26
mit_kernaussagen: 14
url: "https://datenwgknowledgekitchen.com/wissensgraph/thema/azure.html"
canonical: "https://datenwgknowledgekitchen.com/wissensgraph/thema/azure.html"
markdown: "https://datenwgknowledgekitchen.com/wissensgraph/library/azure.md"
json: "https://datenwgknowledgekitchen.com/wissensgraph/library/azure.json"
aliase:
  - "Microsoft Azure"
---

# Azure

In der Zielarchitektur schreiben die Integration Services die Daten aus der On-Premises-Umgebung zunächst in ein Azure Storage, von wo sie ins Warehouse oder Lakehouse geladen werden können. (Stand 2025-12) Für die Zusammenarbeit von Integration Services mit Azure-Komponenten wird das Azure Feature Pack für SSIS benötigt. (Stand 2025-12) Stattdessen müssen die Daten aus SSIS in einen Azure Blob Storage bzw. ein Storage Account mit entsprechendem Container geschrieben werden. (Stand 2025-12)

## Aliase

Microsoft Azure

## Nachbarthemen

| Thema | Beziehung (Lesart) | Belastbarkeit | Zitat und Quelle | Gemeinsame Segmente |
| --- | --- | --- | --- | --- |
| [SSIS](ssis.md) | SSIS setzt-voraus Azure | automatisch extrahiert, Quellenstelle vorhanden | „wir benötigen das Aure Feature Pack für Integration Services“ (Push statt Pull: So bringst du On-Prem-Daten mit SSIS nach Microsoft Fabric \| Fabric Tutorial, 2025-12) | 6 |
| [Microsoft Fabric](microsoft-fabric.md) | Azure und Microsoft Fabric im selben Segment | Heuristik, gezählt |  | 48 |
| [SQL](sql.md) | Azure und SQL im selben Segment | Heuristik, gezählt |  | 29 |
| [Power BI](power-bi.md) | Azure und Power BI im selben Segment | Heuristik, gezählt |  | 25 |
| [Workspace](workspace.md) | Azure und Workspace im selben Segment | Heuristik, gezählt |  | 23 |
| [Warehouse](warehouse.md) | Azure und Warehouse im selben Segment | Heuristik, gezählt |  | 22 |
| [Fabric Capacity](fabric-capacity.md) | Azure und Fabric Capacity im selben Segment | Heuristik, gezählt |  | 21 |
| [Lakehouse](lakehouse.md) | Azure und Lakehouse im selben Segment | Heuristik, gezählt |  | 20 |
| [Data Pipeline](data-pipeline.md) | Azure und Data Pipeline im selben Segment | Heuristik, gezählt |  | 18 |
| [Reporting](reporting.md) | Azure und Reporting im selben Segment | Heuristik, gezählt |  | 16 |
| [OneLake](onelake.md) | Azure und OneLake im selben Segment | Heuristik, gezählt |  | 16 |
| [Dataflow](dataflow.md) | Azure und Dataflow im selben Segment | Heuristik, gezählt |  | 16 |
| [Eventhouse](eventhouse.md) | Azure und Eventhouse im selben Segment | Heuristik, gezählt |  | 12 |
| [Notebook](notebook.md) | Azure und Notebook im selben Segment | Heuristik, gezählt |  | 12 |
| [SQL Server](sql-server.md) | Azure und SQL Server im selben Segment | Heuristik, gezählt |  | 12 |

## Kernaussagen

Alle Aussagen sind automatisch aus dem Transkript extrahiert und nicht redaktionell geprüft. „Stelle“ sagt, wie genau der Sprung sitzt: auf die Sekunde (im Transkript wiedergefunden) oder Abschnittsanfang (bis zu drei Minuten vor der Aussage).

| Typ | Dokument | Stand | Zeit | Stelle | Aussage | Beleg |
| --- | --- | --- | --- | --- | --- | --- |
| Fakt | Daten-WG Life-Update \| Fabric Architekturen | 2026-08 | 01:38 | auf die Sekunde | Beim SAP-Datasphere-Projekt lagen die Delta-Dateien zunaechst in einem Azure Data Lake Gen 2 statt im OneLake, liessen sich aber gut anbinden. | [▶](https://www.youtube.com/watch?v=J-lN5JN-F5I&t=98s) |
| Fakt | BI Thinkers Talk nr.78 | 2026-06 | 26:29 | auf die Sekunde | Claude lud im Demo-Projekt selbstständig die Azure-CLI-MSI-Datei herunter und startete die Installation, die der Nutzer nur bestätigte. | [▶](https://www.youtube.com/watch?v=Ot9vSKZabVE&t=1589s) |
| Fakt | BI Thinkers Talk nr.77 | 2026-05 | 35:46 | auf die Sekunde | Im zweiten Aufbau dient ein Azure IoT Hub mit einem Device als Brücke zwischen Cloud und Roboter. | [▶](https://www.youtube.com/watch?v=eWfTt93anl4&t=2146s) |
| Fakt | Microsoft Fabric: Wo liegen meine Daten wirklich im OneLake? | 2026-03 | 00:28 | auf die Sekunde | Microsoft Fabric besteht im Kern aus zwei wesentlichen Komponenten: der Kapazität, die man in Azure bucht, und dem OneLake, in dem die Daten liegen und verwaltet werden. | [▶](https://www.youtube.com/watch?v=ZVVSPQj9dlc&t=28s) |
| Empfehlung | Microsoft Fabric: Wo liegen meine Daten wirklich im OneLake? | 2026-03 | 01:14 | auf die Sekunde | Im Azure-Portal kann die Region für die Kapazität auch manuell anders gewählt werden, wenn Daten und Rechenleistung woanders verortet werden sollen. | [▶](https://www.youtube.com/watch?v=ZVVSPQj9dlc&t=74s) |
| Fakt | Microsoft Fabric: Wo liegen meine Daten wirklich im OneLake? | 2026-03 | 01:19 | Abschnittsanfang | Eine Fabric-Kapazität kann in unterschiedlichen Azure-Regionen angelegt werden. | [▶](https://www.youtube.com/watch?v=ZVVSPQj9dlc&t=79s) |
| Fakt | Microsoft Fabric: Wo liegen meine Daten wirklich im OneLake? | 2026-03 | 02:58 | auf die Sekunde | Beim Buchen einer Kapazität im Azure-Portal ist die Region standardmäßig auf die Region des Tenants voreingestellt. | [▶](https://www.youtube.com/watch?v=ZVVSPQj9dlc&t=178s) |
| Fakt | SSIS Integration Services: Microsoft Fabric Notebook per REST API starten | 2026-02 | 01:53 | auf die Sekunde | Für die Authentifizierung wird im Tenant eine App-Registrierung mit zugehörigem Service Principal angelegt. | [▶](https://www.youtube.com/watch?v=NvtZ-ehiTrg&t=113s) |
| Fakt | SSIS Integration Services: Microsoft Fabric Notebook per REST API starten | 2026-02 | 03:23 | auf die Sekunde | Die Projektparameter im SSIS-Paket enthalten Client ID, Tenant und Client Secret des Service Principals. | [▶](https://www.youtube.com/watch?v=NvtZ-ehiTrg&t=203s) |
| Fakt | Prinzipien oder Paragrafen | 2026-02 | 05:28 | auf die Sekunde | Der Produktionsstandort ist Bestandteil der pharmazeutischen Zulassung, weshalb eine digitale Freigabe in einem Cloud-Rechenzentrum in einem anderen Land formal nicht dem zugelassenen Standort entspricht. | [▶](https://www.youtube.com/watch?v=6WhWLcuFvZE&t=328s) |
| Fakt | BI Thinkers Talk n.72 | 2026-01 | 34:23 | auf die Sekunde | Ein aktueller Fabric-Ausfall betraf offenbar nur bestimmte Azure-Regionen, da Kunden in West Europe Probleme hatten, während der eigene Tenant in North Europe nicht betroffen war. | [▶](https://www.youtube.com/watch?v=luk4S4ukKmg&t=2063s) |
| Fakt | Push statt Pull: So bringst du On-Prem-Daten mit SSIS nach Microsoft Fabric \| Fabric Tutorial | 2025-12 | 01:20 | auf die Sekunde | In der Zielarchitektur schreiben die Integration Services die Daten aus der On-Premises-Umgebung zunächst in ein Azure Storage, von wo sie ins Warehouse oder Lakehouse geladen werden können. | [▶](https://www.youtube.com/watch?v=5HhNQZlB-1E&t=80s) |
| Fakt | Push statt Pull: So bringst du On-Prem-Daten mit SSIS nach Microsoft Fabric \| Fabric Tutorial | 2025-12 | 01:45 | auf die Sekunde | Für die Zusammenarbeit von Integration Services mit Azure-Komponenten wird das Azure Feature Pack für SSIS benötigt. | [▶](https://www.youtube.com/watch?v=5HhNQZlB-1E&t=105s) |
| Empfehlung | Push statt Pull: So bringst du On-Prem-Daten mit SSIS nach Microsoft Fabric \| Fabric Tutorial | 2025-12 | 02:54 | auf die Sekunde | Für die Verbindung zu Azure-Komponenten muss die Verschlüsselung per Registry-Eintrag auf TLS 1.2 gesetzt werden. | [▶](https://www.youtube.com/watch?v=5HhNQZlB-1E&t=174s) |
| Warnung | Push statt Pull: So bringst du On-Prem-Daten mit SSIS nach Microsoft Fabric \| Fabric Tutorial | 2025-12 | 03:15 | auf die Sekunde | Fehlt der TLS-1.2-Registry-Eintrag, lässt sich die Verbindung zwar testen, die spätere Ausführung des Pakets schlägt aber mit einem Fehler fehl. | [▶](https://www.youtube.com/watch?v=5HhNQZlB-1E&t=195s) |
| Fakt | Push statt Pull: So bringst du On-Prem-Daten mit SSIS nach Microsoft Fabric \| Fabric Tutorial | 2025-12 | 05:40 | auf die Sekunde | Stattdessen müssen die Daten aus SSIS in einen Azure Blob Storage bzw. ein Storage Account mit entsprechendem Container geschrieben werden. | [▶](https://www.youtube.com/watch?v=5HhNQZlB-1E&t=340s) |
| Fakt | Push statt Pull: So bringst du On-Prem-Daten mit SSIS nach Microsoft Fabric \| Fabric Tutorial | 2025-12 | 06:58 | auf die Sekunde | Bei der Azure-Verbindung in SSIS gibt es bislang keine eigene Umgebungsoption für Fabric, sondern nur Azure Default sowie die Sonderbereiche China und US Government. | [▶](https://www.youtube.com/watch?v=5HhNQZlB-1E&t=418s) |
| Fakt | Daten-WG Thinkers Talk nr.65 | 2025-07 | 02:36 | auf die Sekunde | Eine Projektidee bestand darin, Daten aus SAP über die SAP Datasphere in einen Azure Data Lake Gen 2 zu bringen und von dort Richtung Microsoft Fabric weiterzuleiten. | [▶](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=156s) |
| Empfehlung | BI Thinkers Talk nr.64 | 2025-07 | 23:14 | auf die Sekunde | Ein Unternehmen sollte nur einen einzigen Azure-/Power-BI-Tenant betreiben, damit Login und Ressourcen zusammenpassen. | [▶](https://www.youtube.com/watch?v=4VVNDNusq4U&t=1394s) |
| Fakt | BI Thinkers Talk nr.64 | 2025-07 | 24:15 | auf die Sekunde | Die Fabric-Kapazität wird einer bestimmten Region zugeordnet, wodurch auch die zugehörigen OneLake-Daten an diese Region gekoppelt sind. | [▶](https://www.youtube.com/watch?v=4VVNDNusq4U&t=1455s) |
| Fakt | BI Thinkers Talk nr.64 | 2025-07 | 27:30 | auf die Sekunde | Bei Azure/Fabric sind die Preise regionsabhängig, während frühere Office-Lizenzen weltweit einheitliche Preise hatten. | [▶](https://www.youtube.com/watch?v=4VVNDNusq4U&t=1650s) |
| Fakt | BI Thinkers Talk nr.64 | 2025-07 | 29:00 | auf die Sekunde | Eine Fabric-Kapazität in der Region Deutschland West kostet rund 40 Euro mehr als dieselbe Kapazität in der US-Standardregion. | [▶](https://www.youtube.com/watch?v=4VVNDNusq4U&t=1740s) |
| Fakt | Daten-WG Deep Dive Financial Reporting pt.4 | 2025-05 | 03:11 | auf die Sekunde | Inzwischen sind Leerzeichen in Spaltennamen in Fabric möglich; bei einem Shortcut aus Azure funktionieren auch Sonderzeichen bis auf verbotene wie Klammern. | [▶](https://www.youtube.com/watch?v=UnW4wHhw_IY&t=191s) |
| Fakt | BI Thinkers Talk Nr.62 | 2025-05 | 09:27 | auf die Sekunde | Datenfunktionen in Fabric funktionieren im Prinzip wie Azure Functions innerhalb von Fabric. | [▶](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=567s) |
| Fakt | Starting with Microsft Fabric the Skills you need | 2024-08 | 08:22 | auf die Sekunde | Zum Zeitpunkt der Aufnahme unterstützt Mirroring in Fabric Azure SQL-Datenbanken, Snowflake und Cosmos DB. | [▶](https://www.youtube.com/watch?v=m3xNYfVih0Q&t=502s) |
| Meinung | Fabric & Power BI Quarterly · 2026-3 |  | 13:39 | auf die Sekunde | Rayfin ist nicht nur eine Bibliothek zum Anlegen von Apps, sondern ein Backend-as-a-Service, der eine Hosting-Umgebung für Webapplikationen in Fabric bereitstellt. | [▶](https://www.youtube.com/watch?v=PW6MP-SDmRk&t=819s) |

## Dokumente

| Dokument | Datum | Abdeckung | Sprungmarken |
| --- | --- | --- | --- |
| [Push statt Pull: So bringst du On-Prem-Daten mit SSIS nach Microsoft Fabric \| Fabric Tutorial](https://www.youtube.com/watch?v=5HhNQZlB-1E) | 2025-12-01 | kernaussagen+zeitstempel | [01:15](https://www.youtube.com/watch?v=5HhNQZlB-1E&t=75s) · [01:46](https://www.youtube.com/watch?v=5HhNQZlB-1E&t=106s) · [05:15](https://www.youtube.com/watch?v=5HhNQZlB-1E&t=315s) |
| [Microsoft Fabric End-to-End](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Umzug%3A%20gef%C3%BChrt%2C%20aber%20kein%20Knopfdruck) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=01%20%C2%B7%20Einordnung%20von%20%2AMicrosoft%20Fabric%2A) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Das%20Problem%20davor) |
| [Why Passion Beats Niche](https://www.youtube.com/watch?v=ihi7UiJ_TtQ) | 2025-09-01 | kernaussagen+zeitstempel | [02:04](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=124s) · [06:12](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=372s) · [15:02](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=902s) |
| [The Power of User Groups](https://www.youtube.com/watch?v=SSUpe1JON9Y) | 2025-10-01 | kernaussagen+zeitstempel | [26:45](https://www.youtube.com/watch?v=SSUpe1JON9Y&t=1605s) · [28:45](https://www.youtube.com/watch?v=SSUpe1JON9Y&t=1725s) |
| [Open Mirroring in Microsoft Fabric – Daten replizieren ohne ETL \| Fabric Tutorial](https://www.youtube.com/watch?v=7j34Ndng0Os) | 2026-01-01 | kernaussagen+zeitstempel | [05:20](https://www.youtube.com/watch?v=7j34Ndng0Os&t=320s) |
| [Daten-WG Thinkers Talk nr.65](https://www.youtube.com/watch?v=Fqt4gP1xB5w) | 2025-07-01 | kernaussagen+zeitstempel | [01:35](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=95s) · [21:31](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=1291s) · [38:01](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=2281s) |
| [Power BI: (Vertriebs-) Regionen in Azure Maps](https://www.youtube.com/watch?v=CvaOkO37HMU) | 2026-01-01 | kernaussagen+zeitstempel | [00:02](https://www.youtube.com/watch?v=CvaOkO37HMU&t=2s) · [24:49](https://www.youtube.com/watch?v=CvaOkO37HMU&t=1489s) |
| [Fabric & Power BI Quarterly · 2025 Q3](https://www.youtube.com/watch?v=lZvpCBMKASM) | — | kernaussagen+zeitstempel | [48:46](https://www.youtube.com/watch?v=lZvpCBMKASM&t=2926s) · [50:35](https://www.youtube.com/watch?v=lZvpCBMKASM&t=3035s) · [52:08](https://www.youtube.com/watch?v=lZvpCBMKASM&t=3128s) |
| [Fabric Apps on Power BI's Home Turf: Sales and Finance](https://datenwgknowledgekitchen.com/fabric-apps-controlling-post_en.html) | 2026-10-06 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric-apps-controlling-post_en.html#:~:text=What%20are%20%2AFabric%20Apps%3F%2A) |
| [Fabric Apps im Heimrevier von Power BI: Vertrieb und Finance](https://datenwgknowledgekitchen.com/fabric-apps-controlling-post.html) | 2026-10-06 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric-apps-controlling-post.html#:~:text=Was%20sind%20%2AFabric%20Apps%3F%2A) |
| [Aus 126 Folgen wird ein Wissensgraph](https://datenwgknowledgekitchen.com/wissensgraph-aus-transkripten.html) | 2026-09-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/wissensgraph-aus-transkripten.html#:~:text=Was%20das%20mit%20Microsoft%20Fabric%20zu%20tun%20hat) |
| [Starting with Microsft Fabric the Skills you need](https://www.youtube.com/watch?v=m3xNYfVih0Q) | 2024-08-01 | kernaussagen+zeitstempel | [08:08](https://www.youtube.com/watch?v=m3xNYfVih0Q&t=488s) · [14:29](https://www.youtube.com/watch?v=m3xNYfVih0Q&t=869s) |
| [Fabric & Power BI Quarterly · 2026-3](https://www.youtube.com/watch?v=PW6MP-SDmRk) | — | kernaussagen+zeitstempel | [31:49](https://www.youtube.com/watch?v=PW6MP-SDmRk&t=1909s) · [52:46](https://www.youtube.com/watch?v=PW6MP-SDmRk&t=3166s) |
| [Fabric & Power BI Quarterly \| 2025 Q2](https://www.youtube.com/watch?v=lAh9ajR2Nrw) | 2025-04-01 | kernaussagen+zeitstempel | [23:11](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=1391s) · [37:56](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=2276s) |
| [BI Thinkers Talk nr.78](https://www.youtube.com/watch?v=Ot9vSKZabVE) | 2026-06-01 | kernaussagen+zeitstempel | [16:18](https://www.youtube.com/watch?v=Ot9vSKZabVE&t=978s) · [25:56](https://www.youtube.com/watch?v=Ot9vSKZabVE&t=1556s) |
| [Databricks Explained to a Power BI Guy \| Daten-WG Podcast with Vitalija Bartusevičiūtė](https://www.youtube.com/watch?v=E9kgWtTmwdE) | 2026-09-01 | kernaussagen+zeitstempel | [05:39](https://www.youtube.com/watch?v=E9kgWtTmwdE&t=339s) |
| [Power BI von A bis Z](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html) | 2026-05-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Zwei%20Gateway-Modi%20%E2%80%94%20plus%20VNet-Variante) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Soll%20man%20von%20Power%20BI%20Premium%20auf%20Fabric%20umstellen%3F) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=03%20%C2%B7%20Deep%20Dive%3A%20%2AQuery%20Folding%2A) |
| [fabscan: Governance-Prüfung für Fabric Apps](https://datenwgknowledgekitchen.com/fabscan.html) | 2026-12-01 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabscan.html#:~:text=Was%20du%20brauchst%2C%20was%20fabscan%20dann%20sieht) |
| [fabscan · Governance checks for Fabric Apps](https://datenwgknowledgekitchen.com/fabscan_en.html) | 2026-12-01 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabscan_en.html#:~:text=What%20you%20need%20and%20what%20fabscan%20then%20sees) |
| [Daten-WG Life-Update \| Fabric Architekturen](https://www.youtube.com/watch?v=J-lN5JN-F5I) | 2026-08-01 | kernaussagen+zeitstempel | [00:34](https://www.youtube.com/watch?v=J-lN5JN-F5I&t=34s) |
| [Daten-WG Deep Dive Financial Reporting pt.4](https://www.youtube.com/watch?v=UnW4wHhw_IY) | 2025-05-01 | kernaussagen+zeitstempel | [28:07](https://www.youtube.com/watch?v=UnW4wHhw_IY&t=1687s) |
| [Fabric & Power BI Quarterly · 2026-1](https://www.youtube.com/watch?v=TYp5xCAU2AU) | 2026-01-01 | kernaussagen+zeitstempel | [25:03](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=1503s) |
| [Fabric & Power BI Quarterly · 2026-2](https://www.youtube.com/watch?v=pTTYySb0Cyg) | — | kernaussagen+zeitstempel | [49:58](https://www.youtube.com/watch?v=pTTYySb0Cyg&t=2998s) |
| [BI Thinkers Talk nr.82](https://www.youtube.com/watch?v=xVdorwCzKI8) | 2026-09-01 | kernaussagen+zeitstempel | [46:34](https://www.youtube.com/watch?v=xVdorwCzKI8&t=2794s) |
| [BI Thinkers Talk n.72](https://www.youtube.com/watch?v=luk4S4ukKmg) | 2026-01-01 | kernaussagen+zeitstempel | [48:35](https://www.youtube.com/watch?v=luk4S4ukKmg&t=2915s) |
| [Daten-WG Thinkers Talk n61](https://www.youtube.com/watch?v=KMk1k5uCLZU) | 2025-04-01 | kernaussagen+zeitstempel | [1:02:10](https://www.youtube.com/watch?v=KMk1k5uCLZU&t=3730s) |
| [Fabric & Power BI Quarterly · 2025 Q4](https://www.youtube.com/watch?v=9TsHkV8sIRo) | — | kernaussagen+zeitstempel | [54:44](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=3284s) |
| [BI Thinkers Talk Nr.62](https://www.youtube.com/watch?v=Wwvhv8WA2Qc) | 2025-05-01 | kernaussagen+zeitstempel | [08:16](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=496s) |

## Hinweise

Kernaussagen und Beziehungen sind maschinell erzeugt und nicht redigiert. Heuristische Kanten zählen Erwähnungen, keine Bedeutung. Bei Widersprüchen gilt das Video.

So zitieren: Daten-WG, <Dokumenttitel>, <mm:ss>, <url>

- Wiki-Ansicht: https://datenwgknowledgekitchen.com/wissensgraph/#n=tool%3Aazure
- Graph-Sicht: https://datenwgknowledgekitchen.com/wissensgraph/graph.html#n=tool%3Aazure&f=tool%3Aazure
