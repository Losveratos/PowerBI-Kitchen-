---
id: "tool:workspace"
name: "Workspace"
typ: tool
stand: "2026-12-21"
build: "20261221-1535"
zitieren_als: "Daten-WG, <Dokumenttitel>, <mm:ss>, <url>"
dokumente: 71
kernaussagen: 30
mit_kernaussagen: 16
url: "https://datenwgknowledgekitchen.com/wissensgraph/thema/workspace.html"
canonical: "https://datenwgknowledgekitchen.com/wissensgraph/thema/workspace.html"
markdown: "https://datenwgknowledgekitchen.com/wissensgraph/library/workspace.md"
json: "https://datenwgknowledgekitchen.com/wissensgraph/library/workspace.json"
aliase:
  - "Arbeitsbereich"
  - "Workspaces"
  - "Arbeitsbereiche"
---

# Workspace

Ein Arbeitsbereich wird einer Kapazität zugeordnet, und innerhalb dieses Arbeitsbereichs werden Artefakte und Daten entsprechend im OneLake abgelegt. (Stand 2026-03) Die Rechenleistung, die innerhalb eines Arbeitsbereichs zum Arbeiten mit den Daten im OneLake genutzt wird, stammt aus der zugeordneten Fabric-Kapazität. (Stand 2026-03) Workspaces können in unterschiedlichen Regionen liegen, etwa manche im US-Bereich und andere in Europa, wobei die Daten jeweils in der Region gespeichert sind, in der der Workspace angelegt wurde. (Stand 2026-03)

## Aliase

Arbeitsbereich, Workspaces, Arbeitsbereiche

## Nachbarthemen

| Thema | Beziehung (Lesart) | Belastbarkeit | Zitat und Quelle | Gemeinsame Segmente |
| --- | --- | --- | --- | --- |
| [Fabric Capacity](fabric-capacity.md) | Workspace setzt-voraus Fabric Capacity | automatisch extrahiert, Quellenstelle vorhanden | „ich habe einen Arbeitsbereich, den ordne ich einer Kapazität zu und innerhalb des Arbeitsbereichs werden dann meine Artefakte und die Daten dazu entsprechend auf den Onelake abgelegt.“ (Microsoft Fabric: Wo liegen meine Daten wirklich im OneLake?, 2026-03) | 57 |
| [Notebook](notebook.md) | Notebook teil-von Workspace | automatisch extrahiert, Quellenstelle vorhanden | „ihm eben Möglichkeiten gegeben, hier innerhalb des Arbeitsbereichs etwas Ich habe das Notebook angelegt.“ (SSIS Integration Services: Microsoft Fabric Notebook per REST API starten, 2026-02) | 48 |
| [Power BI Pro](power-bi-pro.md) | Workspace setzt-voraus Power BI Pro | automatisch extrahiert, Quellenstelle vorhanden | „eigene Workspaces, da braucht man eine Power BI Pro Lizenz“ (Daten-WG Special: Power BI vs. Qlik, 2025-10) | 6 |
| [Microsoft Fabric](microsoft-fabric.md) | Workspace und Microsoft Fabric im selben Segment | Heuristik, gezählt |  | 161 |
| [Power BI](power-bi.md) | Workspace und Power BI im selben Segment | Heuristik, gezählt |  | 97 |
| [Reporting](reporting.md) | Workspace und Reporting im selben Segment | Heuristik, gezählt |  | 71 |
| [Lakehouse](lakehouse.md) | Workspace und Lakehouse im selben Segment | Heuristik, gezählt |  | 69 |
| [Semantic Model](semantic-model.md) | Workspace und Semantic Model im selben Segment | Heuristik, gezählt |  | 45 |
| [KI](ki.md) | Workspace und KI im selben Segment | Heuristik, gezählt |  | 44 |
| [SQL](sql.md) | Workspace und SQL im selben Segment | Heuristik, gezählt |  | 40 |
| [Dataflow](dataflow.md) | Workspace und Dataflow im selben Segment | Heuristik, gezählt |  | 36 |
| [Refresh](refresh.md) | Workspace und Refresh im selben Segment | Heuristik, gezählt |  | 33 |
| [Warehouse](warehouse.md) | Workspace und Warehouse im selben Segment | Heuristik, gezählt |  | 33 |
| [Premium](premium.md) | Workspace und Premium im selben Segment | Heuristik, gezählt |  | 33 |
| [Visualisierung](visualisierung.md) | Workspace und Visualisierung im selben Segment | Heuristik, gezählt |  | 32 |

## Kernaussagen

Alle Aussagen sind automatisch aus dem Transkript extrahiert und nicht redaktionell geprüft. „Stelle“ sagt, wie genau der Sprung sitzt: auf die Sekunde (im Transkript wiedergefunden) oder Abschnittsanfang (bis zu drei Minuten vor der Aussage).

| Typ | Dokument | Stand | Zeit | Stelle | Aussage | Beleg |
| --- | --- | --- | --- | --- | --- | --- |
| Fakt | BI Thinkers Talk nr.82 | 2026-09 | 56:55 | auf die Sekunde | Ein Notebook nutzt die Scanner API und weitere Endpunkte, um die Items eines Workspace umfassend zu scannen und je Item ein JSON abzulegen. | [▶](https://www.youtube.com/watch?v=xVdorwCzKI8&t=3415s) |
| Fakt | Fabric Workload Demo mit Alexander Korn und Lukasz Obst | 2026-08 | 16:03 | auf die Sekunde | Im Agent Hub lassen sich Fabric-Items, Dateien und PDFs per Prompt referenzieren, und ueber ein Branch-Out-Feature kann bei vorhandener Git-Integration im Workspace direkt in einem eigenen Feature-Workspace gearbeitet werden. | [▶](https://www.youtube.com/watch?v=e50qKdVn-24&t=963s) |
| Fakt | Microsoft Fabric: Wo liegen meine Daten wirklich im OneLake? | 2026-03 | 00:54 | auf die Sekunde | Ein Arbeitsbereich wird einer Kapazität zugeordnet, und innerhalb dieses Arbeitsbereichs werden Artefakte und Daten entsprechend im OneLake abgelegt. | [▶](https://www.youtube.com/watch?v=ZVVSPQj9dlc&t=54s) |
| Fakt | Microsoft Fabric: Wo liegen meine Daten wirklich im OneLake? | 2026-03 | 01:01 | auf die Sekunde | Die Rechenleistung, die innerhalb eines Arbeitsbereichs zum Arbeiten mit den Daten im OneLake genutzt wird, stammt aus der zugeordneten Fabric-Kapazität. | [▶](https://www.youtube.com/watch?v=ZVVSPQj9dlc&t=61s) |
| Fakt | Microsoft Fabric: Wo liegen meine Daten wirklich im OneLake? | 2026-03 | 02:31 | auf die Sekunde | Workspaces können in unterschiedlichen Regionen liegen, etwa manche im US-Bereich und andere in Europa, wobei die Daten jeweils in der Region gespeichert sind, in der der Workspace angelegt wurde. | [▶](https://www.youtube.com/watch?v=ZVVSPQj9dlc&t=151s) |
| Fakt | Microsoft Fabric: Wo liegen meine Daten wirklich im OneLake? | 2026-03 | 03:12 | auf die Sekunde | Ordnet man einen Arbeitsbereich einer Kapazität zu, werden die zugehörigen Daten im OneLake tatsächlich in der Region gespeichert, in der die Kapazität liegt. | [▶](https://www.youtube.com/watch?v=ZVVSPQj9dlc&t=192s) |
| Warnung | Microsoft Fabric: Wo liegen meine Daten wirklich im OneLake? | 2026-03 | 03:15 | auf die Sekunde | Verschiebt man einen Arbeitsbereich zwischen Kapazitäten in unterschiedlichen Regionen, müssen die zugrunde liegenden Daten tatsächlich in die neue Region überführt werden, es ist also kein reiner Wechsel der Rechenleistung. | [▶](https://www.youtube.com/watch?v=ZVVSPQj9dlc&t=195s) |
| Fakt | SSIS Integration Services: Microsoft Fabric Notebook per REST API starten | 2026-02 | 02:19 | Abschnittsanfang | Dem Service Principal müssen im Fabric-Arbeitsbereich (Workspace) explizit Berechtigungen zugewiesen werden. | [▶](https://www.youtube.com/watch?v=NvtZ-ehiTrg&t=139s) |
| Fakt | SSIS Integration Services: Microsoft Fabric Notebook per REST API starten | 2026-02 | 02:31 | auf die Sekunde | Um das Notebook über die REST API anzusprechen, werden die Workspace-ID und die Notebook-ID benötigt. | [▶](https://www.youtube.com/watch?v=NvtZ-ehiTrg&t=151s) |
| Fakt | SSIS Integration Services: Microsoft Fabric Notebook per REST API starten | 2026-02 | 03:52 | Abschnittsanfang | Die Paketvariablen im SSIS-Paket speichern Workspace-ID und Notebook-ID für den REST-API-Aufruf. | [▶](https://www.youtube.com/watch?v=NvtZ-ehiTrg&t=232s) |
| Fakt | Open Mirroring in Microsoft Fabric – Daten replizieren ohne ETL \| Fabric Tutorial | 2026-01 | 05:40 | auf die Sekunde | Über die Kommandozeile lassen sich in Fabric Workspaces auflisten, auswählen und darin per New Item eine Mirror Database anlegen. | [▶](https://www.youtube.com/watch?v=7j34Ndng0Os&t=340s) |
| Fakt | Fabric & Power BI Quarterly · 2026-1 | 2026-01 | 17:13 | auf die Sekunde | Die Search Protection auf Workspace-Ebene kann einen Workspace automatisch pausieren, wenn er eine festgelegte Prozentzahl der Gesamtkapazität überschreitet. | [▶](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=1033s) |
| Fakt | Fabric & Power BI Quarterly · 2026-1 | 2026-01 | 17:17 | auf die Sekunde | Einzelne Workspaces lassen sich als Mission Critical markieren, damit sie von der automatischen Pausierung durch die Search Protection ausgenommen bleiben. | [▶](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=1037s) |
| Fakt | BI Thinkers Talk n.72 | 2026-01 | 40:46 | auf die Sekunde | Beim Ausführen eines Notebooks über die Pipeline mit einem Service Principal wurden deutlich weniger Workspaces zurückgegeben, weil der Service Principal nicht Mitglied in allen Workspaces ist. | [▶](https://www.youtube.com/watch?v=luk4S4ukKmg&t=2446s) |
| Fakt | Daten-WG Special: Power BI vs. Qlik | 2025-10 | 10:03 | auf die Sekunde | Eigene Workspaces im Power BI Service erfordern eine Power-BI-Pro-Lizenz; die Free-Lizenz reicht nur für den persönlichen Arbeitsbereich. | [▶](https://www.youtube.com/watch?v=aYHk_V8n_CE&t=603s) |
| Fakt | BI Thinkers Talk nr.67 | 2025-09 | 06:28 | Abschnittsanfang | Die Microsoft-eigene Fabric-Erweiterung für Visual Studio Code zeigt alle Workspaces inklusive Pro-Workspaces an, während eine alternative Community-Erweiterung nur Fabric-Workspaces anzeigt. | [▶](https://www.youtube.com/watch?v=G8s96sHUHac&t=388s) |
| Fakt | BI Thinkers Talk nr.67 | 2025-09 | 10:54 | auf die Sekunde | In einer Power-BI-Projektdatei können mehrere Report-Verzeichnisse auf dasselbe semantische Modell zeigen, und Berichte lassen sich auch in einem anderen Workspace deployen als das zugehörige Modell. | [▶](https://www.youtube.com/watch?v=G8s96sHUHac&t=654s) |
| Warnung | Daten-WG Deep Dive Financial Reporting - part 7 | 2025-09 | 23:01 | auf die Sekunde | Im Direct-Lake-Modell im Web wird die Bearbeitung für andere nicht gesperrt, sodass zwei Personen parallel am Modell arbeiten können. | [▶](https://www.youtube.com/watch?v=232JhS9vbQ0&t=1381s) |
| Fakt | Daten-WG BI Thinkers Talk nr.66 | 2025-08 | 13:50 | auf die Sekunde | Das Fabric-Notebook lädt das GitHub-Repository über eine speziell zusammengebaute URL komplett als ZIP-Datei herunter. | [▶](https://www.youtube.com/watch?v=DQENmzAkNqw&t=830s) |
| Fakt | Daten-WG BI Thinkers Talk nr.66 | 2025-08 | 14:39 | auf die Sekunde | Im Notebook muss man angeben, mit welchem Ziel-Dataset im Workspace der übertragene Bericht verbunden werden soll. | [▶](https://www.youtube.com/watch?v=DQENmzAkNqw&t=879s) |
| Empfehlung | Daten-WG Deep Dive Financial Reporting pt.4 | 2025-05 | 08:42 | auf die Sekunde | Sind dieselben Leute für Bronze und Silver zuständig, können beide im selben Workspace liegen; Gold wird ausgelagert, weil es mehr Menschen sehen. | [▶](https://www.youtube.com/watch?v=UnW4wHhw_IY&t=522s) |
| Fakt | Starting with Microsft Fabric the Skills you need | 2024-08 | 02:40 | auf die Sekunde | Im Workspace gibt es Aufgabenflüsse (Task Flows), die typische Architekturen wie die Medallion-Architektur als Vorlage darstellen. | [▶](https://www.youtube.com/watch?v=m3xNYfVih0Q&t=160s) |
| Fakt | Power BI-Teams werden Fabric-Datendienstleister |  | 02:54 | auf die Sekunde | Das Team ist in einem frei laufenden Fabric-Workspace mit Dataflows Gen2 in Fabric gestartet. | [▶](https://www.youtube.com/watch?v=YzfcMurbWNc&t=174s) |
| Fakt | Power BI-Teams werden Fabric-Datendienstleister |  | 08:53 | auf die Sekunde | Das Team strukturiert seine Fabric-Workspaces über ein Nummerierungssystem, das bis 64 hochgeht, unterteilt nach Entwicklung, Produktion und Allgemein. | [▶](https://www.youtube.com/watch?v=YzfcMurbWNc&t=533s) |
| Fakt | Power BI-Teams werden Fabric-Datendienstleister |  | 12:08 | auf die Sekunde | Das Team trennt Kapazitäten nach Zweck: reservierte F2-Kapazitäten für Produktion und nicht reservierte F16-Kapazitäten für Entwicklung, die an- und ausgeschaltet werden. | [▶](https://www.youtube.com/watch?v=YzfcMurbWNc&t=728s) |
| Fakt | Power BI-Teams werden Fabric-Datendienstleister |  | 17:06 | auf die Sekunde | Surge Protection grenzt Hintergrundlast ab, lässt sich aber noch nicht auf einzelne Workspaces oder Workloads einschränken; das wird als geplant, aber ohne Termin geschildert. | [▶](https://www.youtube.com/watch?v=YzfcMurbWNc&t=1026s) |
| Fakt | Fabric & Power BI Quarterly · 2026-3 |  | 36:45 | auf die Sekunde | Mit Delegated Shortcuts lässt sich ein Shortcut über Workspace Identity oder Service Principal anlegen, statt die Nutzeridentität durchzureichen. | [▶](https://www.youtube.com/watch?v=PW6MP-SDmRk&t=2205s) |
| Fakt | Fabric & Power BI Quarterly · 2026-3 |  | 41:40 | auf die Sekunde | Im OneLake Catalog ist jetzt eine Rollenzuweisung für mehrere Nutzer über mehrere Workspaces hinweg möglich. | [▶](https://www.youtube.com/watch?v=PW6MP-SDmRk&t=2500s) |
| Fakt | Fabric & Power BI Quarterly · 2025 Q4 |  | 52:34 | auf die Sekunde | Customer Managed Key (CMK) für Fabric-Workspaces ist bereits in Public Preview, unterstützt aber noch nicht alle Fabric-Items. | [▶](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=3154s) |
| Fakt | Fabric & Power BI Quarterly · 2025 Q4 |  | 53:13 | auf die Sekunde | Workspace-Level Outbound Access Protection für Spark ist seit Anfang Oktober GA, als erstes GA-Feature im Advanced-Security-Komplex. | [▶](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=3193s) |

## Dokumente

| Dokument | Datum | Abdeckung | Sprungmarken |
| --- | --- | --- | --- |
| [Power BI Update April 2025](https://www.youtube.com/watch?v=lT-C7fPzxj4) | 2025-04-01 | nur-zeitstempel | [03:08](https://www.youtube.com/watch?v=lT-C7fPzxj4&t=188s) · [04:42](https://www.youtube.com/watch?v=lT-C7fPzxj4&t=282s) |
| [fabscan: Governance-Prüfung für Fabric Apps](https://datenwgknowledgekitchen.com/fabscan.html) | 2026-12-01 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabscan.html#:~:text=Was%20du%20brauchst%2C%20was%20fabscan%20dann%20sieht) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan.html#:~:text=Abdeckung%20im%20Bericht) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan.html#:~:text=3%20%C2%B7%20Im%20Tenant) |
| [fabscan · Governance checks for Fabric Apps](https://datenwgknowledgekitchen.com/fabscan_en.html) | 2026-12-01 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabscan_en.html#:~:text=What%20you%20need%20and%20what%20fabscan%20then%20sees) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan_en.html#:~:text=Coverage%20in%20the%20report) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan_en.html#:~:text=3%20%C2%B7%20In%20the%20tenant) |
| [Microsoft Fabric: Wo liegen meine Daten wirklich im OneLake?](https://www.youtube.com/watch?v=ZVVSPQj9dlc) | 2026-03-01 | kernaussagen+zeitstempel | [00:26](https://www.youtube.com/watch?v=ZVVSPQj9dlc&t=26s) · [02:34](https://www.youtube.com/watch?v=ZVVSPQj9dlc&t=154s) · [03:16](https://www.youtube.com/watch?v=ZVVSPQj9dlc&t=196s) |
| [SSIS Integration Services: Microsoft Fabric Notebook per REST API starten](https://www.youtube.com/watch?v=NvtZ-ehiTrg) | 2026-02-01 | kernaussagen+zeitstempel | [01:56](https://www.youtube.com/watch?v=NvtZ-ehiTrg&t=116s) · [02:19](https://www.youtube.com/watch?v=NvtZ-ehiTrg&t=139s) · [02:32](https://www.youtube.com/watch?v=NvtZ-ehiTrg&t=152s) |
| [Fabric Workload Demo mit Alexander Korn und Lukasz Obst](https://www.youtube.com/watch?v=e50qKdVn-24) | 2026-08-01 | kernaussagen+zeitstempel | [14:36](https://www.youtube.com/watch?v=e50qKdVn-24&t=876s) · [16:22](https://www.youtube.com/watch?v=e50qKdVn-24&t=982s) · [20:43](https://www.youtube.com/watch?v=e50qKdVn-24&t=1243s) |
| [Fabric Apps im Heimrevier von Power BI: Vertrieb und Finance](https://datenwgknowledgekitchen.com/fabric-apps-controlling-post.html) | 2026-10-06 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric-apps-controlling-post.html#:~:text=Was%20sind%20%2AFabric%20Apps%3F%2A) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric-apps-controlling-post.html#:~:text=Was%20wir%20%2Agebaut%20haben%2A) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric-apps-controlling-post.html#:~:text=Git%3A%20ein%20sauberer%20Workflow%2C%20%2Aauch%20ohne%20offiziellen%20Support%2A) |
| [Fabric Apps on Power BI's Home Turf: Sales and Finance](https://datenwgknowledgekitchen.com/fabric-apps-controlling-post_en.html) | 2026-10-06 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric-apps-controlling-post_en.html#:~:text=What%20are%20%2AFabric%20Apps%3F%2A) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric-apps-controlling-post_en.html#:~:text=What%20we%20%2Abuilt%2A) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric-apps-controlling-post_en.html#:~:text=Git%3A%20a%20clean%20workflow%2C%20%2Aeven%20without%20official%20support%2A) |
| [Open Mirroring in Microsoft Fabric – Daten replizieren ohne ETL \| Fabric Tutorial](https://www.youtube.com/watch?v=7j34Ndng0Os) | 2026-01-01 | kernaussagen+zeitstempel | [04:01](https://www.youtube.com/watch?v=7j34Ndng0Os&t=241s) · [05:20](https://www.youtube.com/watch?v=7j34Ndng0Os&t=320s) · [08:39](https://www.youtube.com/watch?v=7j34Ndng0Os&t=519s) |
| [Microsoft Fabric End-to-End](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Was%20das%20konkret%20hei%C3%9Ft) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Die%20wichtigsten%20Regeln%20%28Stand%20November%202026%29) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Sicherheit%20%26%20Kosten) |
| [Power BI-Teams werden Fabric-Datendienstleister](https://www.youtube.com/watch?v=YzfcMurbWNc) | — | kernaussagen+zeitstempel | [08:08](https://www.youtube.com/watch?v=YzfcMurbWNc&t=488s) · [09:45](https://www.youtube.com/watch?v=YzfcMurbWNc&t=585s) · [13:41](https://www.youtube.com/watch?v=YzfcMurbWNc&t=821s) |
| [Zwei Zeilen, und Claude baut Bericht und App: dwg als Plugin für Claude Code](https://datenwgknowledgekitchen.com/dwg-plugin-post.html) | 2026-12-11 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/dwg-plugin-post.html#:~:text=Die%20Werkzeugkette) · [Abschnitt](https://datenwgknowledgekitchen.com/dwg-plugin-post.html#:~:text=Warum%20ein%20Plugin) |
| [So rettest du deine kaputte Power BI Theme Datei in 5 Minuten! \| Power BI Tutorial](https://www.youtube.com/watch?v=gspmWlVrNdA) | 2025-10-01 | nur-zeitstempel | [02:52](https://www.youtube.com/watch?v=gspmWlVrNdA&t=172s) · [03:46](https://www.youtube.com/watch?v=gspmWlVrNdA&t=226s) |
| [Fabric & Power BI Quarterly · 2025 Q4](https://www.youtube.com/watch?v=9TsHkV8sIRo) | — | kernaussagen+zeitstempel | [38:43](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=2323s) · [51:21](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=3081s) · [53:13](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=3193s) |
| [SharePoint direkt in Microsoft Fabric nutzen \| Lakehouse, Direct Lake & Power BI](https://www.youtube.com/watch?v=c-LWoo-O5PQ) | 2026-07-01 | nur-zeitstempel | [03:20](https://www.youtube.com/watch?v=c-LWoo-O5PQ&t=200s) · [11:20](https://www.youtube.com/watch?v=c-LWoo-O5PQ&t=680s) · [13:40](https://www.youtube.com/watch?v=c-LWoo-O5PQ&t=820s) |
| [Microsoft Fabric Time Travel erklärt: Vergangene Daten einfach abfragen](https://www.youtube.com/watch?v=_AxvdCW0ST4) | 2026-07-01 | nur-zeitstempel | [00:01](https://www.youtube.com/watch?v=_AxvdCW0ST4&t=1s) |
| [Gaming + Real-Time-Analytics in Fabric = Fun-o-Meter @ Fabric Meetup](https://www.youtube.com/watch?v=BDnwlOqRElY) | 2025-06-01 | kernaussagen+zeitstempel | [12:52](https://www.youtube.com/watch?v=BDnwlOqRElY&t=772s) · [17:35](https://www.youtube.com/watch?v=BDnwlOqRElY&t=1055s) · [20:57](https://www.youtube.com/watch?v=BDnwlOqRElY&t=1257s) |
| [KitchenCoach: Power BI lernen mit deinen eigenen Daten](https://datenwgknowledgekitchen.com/kitchencoach.html) | 2026-12-04 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/kitchencoach.html) |
| [KitchenCoach: Learn Power BI with your own data](https://datenwgknowledgekitchen.com/kitchencoach_en.html) | 2026-12-04 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/kitchencoach_en.html) |
| [Power BI Update Oktober 2025](https://www.youtube.com/watch?v=LVSttJlhrqM) | 2025-10-01 | nur-zeitstempel | [04:21](https://www.youtube.com/watch?v=LVSttJlhrqM&t=261s) |
| [A Playbook for Generating IBCS-Inspired Reproducible Fabric Apps](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de) | 2026-12-05 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de#:~:text=Gleicher%20Befehl%2C%20gleiches%20Ergebnis) · [Abschnitt](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de#:~:text=Drei%20Befehle%20nach%20Fabric%2C%20zwei%20davon%20sind%20derselbe) · [Abschnitt](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de#:~:text=Das%20Modell%20beantwortet%20die%20Fragen.%20Die%20App%20zeichnet%20sie%20nur.) |
| [BI Thinkers Talk n.73](https://www.youtube.com/watch?v=pOJpXxsfUt0) | 2026-02-01 | kernaussagen+zeitstempel | [42:10](https://www.youtube.com/watch?v=pOJpXxsfUt0&t=2530s) · [45:23](https://www.youtube.com/watch?v=pOJpXxsfUt0&t=2723s) · [47:01](https://www.youtube.com/watch?v=pOJpXxsfUt0&t=2821s) |
| [Daten-WG BI Thinkers Talk nr.66](https://www.youtube.com/watch?v=DQENmzAkNqw) | 2025-08-01 | kernaussagen+zeitstempel | [14:38](https://www.youtube.com/watch?v=DQENmzAkNqw&t=878s) · [44:23](https://www.youtube.com/watch?v=DQENmzAkNqw&t=2663s) · [53:48](https://www.youtube.com/watch?v=DQENmzAkNqw&t=3228s) |
| [BI Thinkers Talk nr.82](https://www.youtube.com/watch?v=xVdorwCzKI8) | 2026-09-01 | kernaussagen+zeitstempel | [31:40](https://www.youtube.com/watch?v=xVdorwCzKI8&t=1900s) · [34:54](https://www.youtube.com/watch?v=xVdorwCzKI8&t=2094s) · [1:00:16](https://www.youtube.com/watch?v=xVdorwCzKI8&t=3616s) |
| [BI Thinkers Talk nr.64](https://www.youtube.com/watch?v=4VVNDNusq4U) | 2025-07-01 | kernaussagen+zeitstempel | [22:16](https://www.youtube.com/watch?v=4VVNDNusq4U&t=1336s) · [25:29](https://www.youtube.com/watch?v=4VVNDNusq4U&t=1529s) · [37:15](https://www.youtube.com/watch?v=4VVNDNusq4U&t=2235s) |
| [Fabric & Power BI Quarterly · 2026-3](https://www.youtube.com/watch?v=PW6MP-SDmRk) | — | kernaussagen+zeitstempel | [09:46](https://www.youtube.com/watch?v=PW6MP-SDmRk&t=586s) · [35:11](https://www.youtube.com/watch?v=PW6MP-SDmRk&t=2111s) · [39:46](https://www.youtube.com/watch?v=PW6MP-SDmRk&t=2386s) |
| [So hackst du einen Power BI Bericht \| Power BI Tutorial](https://www.youtube.com/watch?v=GKLxM3317Xk) | 2025-09-01 | nur-zeitstempel | [00:18](https://www.youtube.com/watch?v=GKLxM3317Xk&t=18s) · [02:53](https://www.youtube.com/watch?v=GKLxM3317Xk&t=173s) |
| [Fabric-App-Werkzeugkette](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette.html) | 2026-11-27 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette.html#:~:text=Werkzeuge) |
| [Fabric App Toolchain](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette_en.html) | 2026-11-27 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette_en.html#:~:text=Tools) |
| [Power BI von A bis Z](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html) | 2026-05-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=DEV%2FTEST%2FPROD-Workspaces) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Workspace-App%20oder%20Org-App%3F%20%28Stand%20November%202026%29) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Sicherheitsgruppen%20statt%20Einzelpersonen) |
| [Fabric & Power BI Quarterly · 2026-1](https://www.youtube.com/watch?v=TYp5xCAU2AU) | 2026-01-01 | kernaussagen+zeitstempel | [16:46](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=1006s) · [18:20](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=1100s) · [20:02](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=1202s) |
| [BI Thinkers Talk nr.83](https://www.youtube.com/watch?v=sR9tv-X0Pd0) | 2026-10-01 | kernaussagen+zeitstempel | [04:50](https://www.youtube.com/watch?v=sR9tv-X0Pd0&t=290s) · [06:21](https://www.youtube.com/watch?v=sR9tv-X0Pd0&t=381s) · [11:15](https://www.youtube.com/watch?v=sR9tv-X0Pd0&t=675s) |
| [600 SQL-Tabellen in Fabric](https://www.youtube.com/watch?v=RtUiF1J5XEg) | — | kernaussagen+zeitstempel | [11:50](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=710s) · [18:22](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=1102s) · [19:55](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=1195s) |
| [Power BI Update Juli 2025](https://www.youtube.com/watch?v=TkxwcAyBGUM) | 2025-07-01 | nur-zeitstempel | [00:32](https://www.youtube.com/watch?v=TkxwcAyBGUM&t=32s) |
| [MockupKitchen byDatenWG: Dokumentation](https://datenwgknowledgekitchen.com/mockupkitchen-doku.html) | 2026-12-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-doku.html#:~:text=05%20%C2%B7%20Visuals%2C%20Felder%20und%20Modell) · [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-doku.html#:~:text=09%20%C2%B7%20Export%20und%20Bau) · [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-doku.html#:~:text=Bestehendes%20Projekt%20in%20die%20Standards%20bringen) |
| [MockupKitchen byDatenWG — Documentation](https://datenwgknowledgekitchen.com/mockupkitchen-doku_en.html) | 2026-12-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-doku_en.html#:~:text=05%20%C2%B7%20Visuals%2C%20fields%20and%20model) · [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-doku_en.html#:~:text=09%20%C2%B7%20Export%20and%20build) · [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-doku_en.html#:~:text=Bring%20an%20existing%20project%20up%20to%20the%20standards) |
| [MockupKitchen: vom Whiteboard zur Power-BI-Seite](https://datenwgknowledgekitchen.com/mockupkitchen-post.html) | 2026-09-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-post.html#:~:text=Was%20es%20%28noch%29%20nicht%20ist) |
| [BI Thinkers Talk nr.67](https://www.youtube.com/watch?v=G8s96sHUHac) | 2025-09-01 | kernaussagen+zeitstempel | [04:56](https://www.youtube.com/watch?v=G8s96sHUHac&t=296s) · [06:28](https://www.youtube.com/watch?v=G8s96sHUHac&t=388s) · [09:54](https://www.youtube.com/watch?v=G8s96sHUHac&t=594s) |
| [BI Thinkers Talk n.72](https://www.youtube.com/watch?v=luk4S4ukKmg) | 2026-01-01 | kernaussagen+zeitstempel | [37:07](https://www.youtube.com/watch?v=luk4S4ukKmg&t=2227s) · [38:43](https://www.youtube.com/watch?v=luk4S4ukKmg&t=2323s) · [40:35](https://www.youtube.com/watch?v=luk4S4ukKmg&t=2435s) |
| [Ein CRM bauen mit Fabric Apps, inklusive MCP für Claude](https://datenwgknowledgekitchen.com/talks/crm-fabric-apps/?lang=de) | 2026-12-06 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/talks/crm-fabric-apps/?lang=de) · [Abschnitt](https://datenwgknowledgekitchen.com/talks/crm-fabric-apps/?lang=de#:~:text=Erster%20Deploy%20nach%2039%20Minuten%2C%20abgesichert%20am%20Abend) |

40 von 71 angezeigt, vollständige Liste in der JSON-Datei (https://datenwgknowledgekitchen.com/wissensgraph/library/workspace.json).

## Hinweise

Kernaussagen und Beziehungen sind maschinell erzeugt und nicht redigiert. Heuristische Kanten zählen Erwähnungen, keine Bedeutung. Bei Widersprüchen gilt das Video.

So zitieren: Daten-WG, <Dokumenttitel>, <mm:ss>, <url>

- Wiki-Ansicht: https://datenwgknowledgekitchen.com/wissensgraph/#n=tool%3Aworkspace
- Graph-Sicht: https://datenwgknowledgekitchen.com/wissensgraph/graph.html#n=tool%3Aworkspace&f=tool%3Aworkspace
