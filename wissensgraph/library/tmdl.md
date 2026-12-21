---
id: "tool:tmdl"
name: "TMDL"
typ: tool
stand: "2026-12-21"
build: "20261221-1535"
zitieren_als: "Daten-WG, <Dokumenttitel>, <mm:ss>, <url>"
dokumente: 28
kernaussagen: 34
mit_kernaussagen: 14
url: "https://datenwgknowledgekitchen.com/wissensgraph/thema/tmdl.html"
canonical: "https://datenwgknowledgekitchen.com/wissensgraph/thema/tmdl.html"
markdown: "https://datenwgknowledgekitchen.com/wissensgraph/library/tmdl.md"
json: "https://datenwgknowledgekitchen.com/wissensgraph/library/tmdl.json"
aliase:
  - "Tabular Model Definition Language"
---

# TMDL

Der MCP Modeling Server für Power BI kann momentan alles bearbeiten, was über TMDL abgebildet ist, also Power Query, Datenmodell, Beziehungen und DAX-Measures. (Stand 2025-12) Das Frontend bzw. die Report-Seiten von Power BI lassen sich mit dem MCP Modeling Server momentan noch nicht bearbeiten. (Stand 2025-12) Bevor Microsoft einen offiziellen MCP Modeling Server bereitstellte, hatte sich Code Buller mit verschiedensten Hilfsmitteln eine eigene Schnittstelle zum Power-BI-Modell selbst gebaut. (Stand 2025-12)

## Aliase

Tabular Model Definition Language

## Nachbarthemen

| Thema | Beziehung (Lesart) | Belastbarkeit | Zitat und Quelle | Gemeinsame Segmente |
| --- | --- | --- | --- | --- |
| [Semantic Model](semantic-model.md) | TMDL teil-von Semantic Model | automatisch extrahiert, Quellenstelle vorhanden | „um die äh Anprogrammierbarkeit von semantischen Modellen an der Stelle zu verbessern“ (Fabric & Power BI Quarterly · 2025 Q3) | 18 |
| [Power Query](power-query.md) | TMDL gegensatz Power Query | automatisch extrahiert, Quellenstelle vorhanden | „weil du ja in Tindel keine Power Query laden kannst“ (Daten-WG Thinkers Talk n61, 2025-04) | 9 |
| [Copilot](copilot.md) | Copilot setzt-voraus TMDL | automatisch extrahiert, Quellenstelle vorhanden | „Du kannst halt alles nur verändern, was irgendwo im TMDL Model steht (Segment 30)“ (BI Thinkers Talk nr.71, 2025-12) | 9 |
| [Power Query](power-query.md) | Power Query teil-von TMDL | automatisch extrahiert, Quellenstelle vorhanden | „alles im was Power Query, Datenmodell, Beziehung, DAX Measures, alles das, was darin embettet ist“ (Unboxing MCP Server for Power BI Modelling, 2025-12) | 9 |
| [DAX](dax.md) | DAX teil-von TMDL | automatisch extrahiert, Quellenstelle vorhanden | „alles im was Power Query, Datenmodell, Beziehung, DAX Measures, alles das, was darin embettet ist“ (Unboxing MCP Server for Power BI Modelling, 2025-12) | 32 |
| [Power BI](power-bi.md) | TMDL und Power BI im selben Segment | Heuristik, gezählt |  | 40 |
| [Reporting](reporting.md) | TMDL und Reporting im selben Segment | Heuristik, gezählt |  | 35 |
| [Microsoft Fabric](microsoft-fabric.md) | TMDL und Microsoft Fabric im selben Segment | Heuristik, gezählt |  | 29 |
| [Visualisierung](visualisierung.md) | TMDL und Visualisierung im selben Segment | Heuristik, gezählt |  | 25 |
| [KI](ki.md) | TMDL und KI im selben Segment | Heuristik, gezählt |  | 20 |
| [PBIP](pbip.md) | TMDL und PBIP im selben Segment | Heuristik, gezählt |  | 20 |
| [Workspace](workspace.md) | TMDL und Workspace im selben Segment | Heuristik, gezählt |  | 19 |
| [Power BI Desktop](power-bi-desktop.md) | TMDL und Power BI Desktop im selben Segment | Heuristik, gezählt |  | 16 |
| [Sicherheit](sicherheit.md) | TMDL und Sicherheit im selben Segment | Heuristik, gezählt |  | 13 |
| [Git](git.md) | TMDL und Git im selben Segment | Heuristik, gezählt |  | 12 |

## Kernaussagen

Alle Aussagen sind automatisch aus dem Transkript extrahiert und nicht redaktionell geprüft. „Stelle“ sagt, wie genau der Sprung sitzt: auf die Sekunde (im Transkript wiedergefunden) oder Abschnittsanfang (bis zu drei Minuten vor der Aussage).

| Typ | Dokument | Stand | Zeit | Stelle | Aussage | Beleg |
| --- | --- | --- | --- | --- | --- | --- |
| Fakt | Power BI Update Dezember 2026 | 2026-12 | 04:25 | auf die Sekunde | Die TMDL-Ansicht für Datenmodelle ist im Dezember 2026 allgemein verfügbar; das TMDL-Format selbst war es schon länger. | [▶](https://www.youtube.com/watch?v=J5icBryGz8w&t=265s) |
| Meinung | Power BI Update Dezember 2026 | 2026-12 | 04:38 | auf die Sekunde | Tenner nutzt TMDL häufig für Code-First-Arbeit und den Austausch mit KI-Tools, mit denen er sich nicht direkt verbinden darf. | [▶](https://www.youtube.com/watch?v=J5icBryGz8w&t=278s) |
| Fakt | Fabric Workload Demo mit Alexander Korn und Lukasz Obst | 2026-08 | 07:46 | auf die Sekunde | Fuer Berichtsdesign gibt es in Power BI Desktop bislang keine TMDL-artige Ansicht; im Developer Hub wurde deshalb eine neue Report View analog zur TMDL-View gebaut. | [▶](https://www.youtube.com/watch?v=e50qKdVn-24&t=466s) |
| Fakt | Power BI Update März 2026 | 2026-03 | 05:57 | Abschnittsanfang | Vor der neuen GUI-Unterstützung konnten benutzerdefinierte DAX-Funktionen nur über die DAX Query View oder über TMDL angelegt werden. | [▶](https://www.youtube.com/watch?v=ASwcPvbMRZc&t=357s) |
| Fakt | Power BI Update März 2026 | 2026-03 | 06:21 | Abschnittsanfang | TMDL ist jetzt auch im Web-Modeling von Power BI verfügbar. | [▶](https://www.youtube.com/watch?v=ASwcPvbMRZc&t=381s) |
| Fakt | Unboxing MCP Server for Power BI Modelling | 2025-12 | 04:45 | auf die Sekunde | Der MCP Modeling Server für Power BI kann momentan alles bearbeiten, was über TMDL abgebildet ist, also Power Query, Datenmodell, Beziehungen und DAX-Measures. | [▶](https://www.youtube.com/watch?v=iinfiHxznOU&t=285s) |
| Fakt | Unboxing MCP Server for Power BI Modelling | 2025-12 | 04:53 | auf die Sekunde | Das Frontend bzw. die Report-Seiten von Power BI lassen sich mit dem MCP Modeling Server momentan noch nicht bearbeiten. | [▶](https://www.youtube.com/watch?v=iinfiHxznOU&t=293s) |
| Fakt | Unboxing MCP Server for Power BI Modelling | 2025-12 | 06:53 | auf die Sekunde | Bevor Microsoft einen offiziellen MCP Modeling Server bereitstellte, hatte sich Code Buller mit verschiedensten Hilfsmitteln eine eigene Schnittstelle zum Power-BI-Modell selbst gebaut. | [▶](https://www.youtube.com/watch?v=iinfiHxznOU&t=413s) |
| Fakt | Unboxing MCP Server for Power BI Modelling | 2025-12 | 11:06 | auf die Sekunde | Der MCP Server muss angewiesen werden, die lokale Power-BI-Datei zu nutzen, und fragt danach vor jeder Aktion um Erlaubnis. | [▶](https://www.youtube.com/watch?v=iinfiHxznOU&t=666s) |
| Fakt | Unboxing MCP Server for Power BI Modelling | 2025-12 | 24:19 | auf die Sekunde | Bei Änderungen am Modell fragt der MCP Server jedes Mal nach einer expliziten Bestätigung, bevor die Operation ausgeführt wird. | [▶](https://www.youtube.com/watch?v=iinfiHxznOU&t=1459s) |
| Meinung | Unboxing MCP Server for Power BI Modelling | 2025-12 | 29:04 | auf die Sekunde | Bei komplexeren Aufgaben wie dem Aufbau eines Sternschemas wird vermutet, dass mehr Instructions dem MCP-Assistenten helfen würden, das gewünschte Ergebnis zuverlässiger zu erzielen. | [▶](https://www.youtube.com/watch?v=iinfiHxznOU&t=1744s) |
| Fakt | BI Thinkers Talk nr.71 | 2025-12 | 31:56 | Abschnittsanfang | Spaltenbeschreibungen lassen sich in Power BI sowohl in der Modellansicht als auch in der TMDL-Ansicht hinterlegen. | [▶](https://www.youtube.com/watch?v=LUrL8A5lNgI&t=1916s) |
| Fakt | Unboxing MCP Server for Power BI Modelling | 2025-12 | 41:03 | auf die Sekunde | Bei einem Kundenprojekt ließ sich ein komplett großgeschriebenes Snake-Case-Datenbankschema mithilfe von KI und TMDL sehr schnell in lesbare Namen übersetzen. | [▶](https://www.youtube.com/watch?v=iinfiHxznOU&t=2463s) |
| Warnung | Unboxing MCP Server for Power BI Modelling | 2025-12 | 41:44 | auf die Sekunde | TMDL reagiert sehr unverzeihend, wenn die Einrückung nicht korrekt gesetzt wird. | [▶](https://www.youtube.com/watch?v=iinfiHxznOU&t=2504s) |
| Warnung | BI Thinkers Talk nr.71 | 2025-12 | 48:16 | Abschnittsanfang | Ein per MCP an ein Power-BI-Modell angebundener KI-Assistent kann laut den Sprechern nur Elemente verändern, die im TMDL-Modell abgebildet sind, nicht jedoch Inhalte im Report-Frontend. | [▶](https://www.youtube.com/watch?v=LUrL8A5lNgI&t=2896s) |
| Fakt | BI Thinkers Talk nr.71 | 2025-12 | 59:05 | auf die Sekunde | TMDL steht für "Tabular Model Definition Language". | [▶](https://www.youtube.com/watch?v=LUrL8A5lNgI&t=3545s) |
| Warnung | Unboxing MCP Server for Power BI Modelling | 2025-12 | 1:05:37 | auf die Sekunde | Im Laufe der Demo wurde die Power-BI-Datei durch die Interaktion mit dem MCP Server korrupt, sodass sie sich nicht mehr öffnen ließ. | [▶](https://www.youtube.com/watch?v=iinfiHxznOU&t=3937s) |
| Fakt | Power BI Deep Dive: DAX UDF + TMDL | 2025-10 | 26:22 | auf die Sekunde | Funktionen lassen sich in der Funktionsansicht des Modells kopieren und per Einfügen in einen anderen Bericht übernehmen, was die Wiederverwendung sehr einfach macht. | [▶](https://www.youtube.com/watch?v=0FPA1k5YiTs&t=1582s) |
| Warnung | BI Thinkers Talk nr.68 | 2025-10 | 27:08 | auf die Sekunde | Ein per TMDL duplizierter zweiter Field Parameter in derselben Parametertabelle funktionierte nicht, weil die Extended Properties offenbar nur auf einer Spalte zulässig sind. | [▶](https://www.youtube.com/watch?v=VD1N68Fhoco&t=1628s) |
| Fakt | BI Thinkers Talk nr.67 | 2025-09 | 13:12 | auf die Sekunde | Power BI Desktop wurde so gehärtet, dass es Codesegmente von Drittanbieter-Tools, die es selbst nicht versteht, ignoriert, statt wie früher etwa bei manuellen Partitionsdefinitionen mit einem Fehler abzubrechen. | [▶](https://www.youtube.com/watch?v=G8s96sHUHac&t=792s) |
| Fakt | BI Thinkers Talk nr.67 | 2025-09 | 1:02:12 | Abschnittsanfang | Neue wiederverwendbare DAX-Funktionen lassen sich derzeit nicht direkt in der Power-BI-Desktop-Oberfläche erstellen oder bearbeiten, sondern nur im DAX-Abfrageeditor oder über die TMDL-Ansicht, während Desktop sie nur lesend als vorhandene Funktionen mit Lösch- und Umbenennen-Option anzeigt. | [▶](https://www.youtube.com/watch?v=G8s96sHUHac&t=3732s) |
| Fakt | Daten-WG Deep Dive Financial Reporting - part 6 | 2025-08 | 20:54 | auf die Sekunde | Ein Kalender lässt sich per Power Query aufbauen und zusätzlich über TMDL mit Formaten, Sortierungen und Hierarchien anreichern. | [▶](https://www.youtube.com/watch?v=bt81POE-9Ig&t=1254s) |
| Meinung | 10 Jahre Power BI | 2025-07 | 46:50 | auf die Sekunde | Der Power BI Project Mode mit TMDL und PBIR erlaubt es, Berichte programmatisch über Textdateien zu ändern, was laut einem Sprecher die Bearbeitung durch KI erheblich erleichtert. | [▶](https://www.youtube.com/watch?v=ZaDd1uxeLbI&t=2810s) |
| Fakt | Daten-WG Thinkers Talk n61 | 2025-04 | 31:15 | auf die Sekunde | Auf der Community-Plattform FabSnippets veröffentlichen Leute fertige TMDL-Snippets zum Copypasten, etwa Martin Bubenheimers Calculation-Group-Measure für gleitende Durchschnitte. | [▶](https://www.youtube.com/watch?v=KMk1k5uCLZU&t=1875s) |
| Fakt | Daten-WG Thinkers Talk n61 | 2025-04 | 32:51 | auf die Sekunde | Die TMDL-View verfügt nun über ein neues Vorschau-Feature, das eine Änderung anzeigt, bevor sie tatsächlich übernommen und am bestehenden Modell verändert wird. | [▶](https://www.youtube.com/watch?v=KMk1k5uCLZU&t=1971s) |
| Fakt | Daten-WG Thinkers Talk n61 | 2025-04 | 33:02 | auf die Sekunde | Die TMDL-Vorschau meldet einen Fehler, wenn eine semantisch ungültige Änderung eingefügt wird, etwa eine nicht existierende Data Category. | [▶](https://www.youtube.com/watch?v=KMk1k5uCLZU&t=1982s) |
| Meinung | Daten-WG Thinkers Talk n61 | 2025-04 | 38:49 | auf die Sekunde | Auch mit den neuen TMDL-Kalendermöglichkeiten wird es weiterhin als einfacher angesehen, einen Feiertag schnell in Power Query zu ergänzen statt in DAX. | [▶](https://www.youtube.com/watch?v=KMk1k5uCLZU&t=2329s) |
| Empfehlung | Daten-WG Thinkers Talk n61 | 2025-04 | 43:00 | auf die Sekunde | Feiertagslogik sollte nicht Teil des TMDL-/Kalenderthemas sein, sondern eher als eine Art Offset separat behandelt werden. | [▶](https://www.youtube.com/watch?v=KMk1k5uCLZU&t=2580s) |
| Fakt | Daten-WG Thinkers Talk n61 | 2025-04 | 50:41 | auf die Sekunde | Über den XML-Endpoint lässt sich in TMDL kein Power Query laden, weshalb ein in Power Query gebauter Arbeitstage-Offset wie der von Lars Schreiber nicht einfach eins zu eins in TMDL nachgebaut werden kann. | [▶](https://www.youtube.com/watch?v=KMk1k5uCLZU&t=3041s) |
| Empfehlung | Daten-WG Thinkers Talk n61 | 2025-04 | 51:35 | auf die Sekunde | Vordefinierte Hilfsdaten wie eine Feiertagstabelle gehören ins Backend, also nach Power Query oder woanders, statt nur deshalb in TMDL eingefügt zu werden, weil sich das dort einfach per Copy-Paste einfügen lässt. | [▶](https://www.youtube.com/watch?v=KMk1k5uCLZU&t=3095s) |
| Meinung | Fabric & Power BI Quarterly · 2026-2 |  | 07:00 | auf die Sekunde | Strukturierter, klar lesbarer Code wie TMDL ist notwendig, damit KI-Tools und Copilot Power-BI-Modelle gut nutzen und automatisiert bearbeiten können. | [▶](https://www.youtube.com/watch?v=pTTYySb0Cyg&t=420s) |
| Fakt | Fabric & Power BI Quarterly · 2025 Q4 |  | 09:55 | auf die Sekunde | DAX User Defined Functions lassen sich aktuell nur über die DAX Query View oder über TMDL definieren, nicht über die GUI. | [▶](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=595s) |
| Fakt | Fabric & Power BI Quarterly · 2025 Q3 |  | 13:35 | auf die Sekunde | TMDL ist als Community-Projekt von Matthias Terbach entstanden und hat in Rekordzeit den Weg zu einem offiziell unterstuetzten Bestandteil des Produkts inklusive TMDL View geschafft. | [▶](https://www.youtube.com/watch?v=lZvpCBMKASM&t=815s) |
| Fakt | Fabric & Power BI Quarterly · 2025 Q3 |  | 36:54 | auf die Sekunde | Mit dem Tabular Editor bzw. im TMDL-Code lassen sich schon inoffiziell Composite Models aus Import- und Direct-Lake-Tabellen bauen, bevor das offiziell in Power BI Desktop verfuegbar ist. | [▶](https://www.youtube.com/watch?v=lZvpCBMKASM&t=2214s) |

## Dokumente

| Dokument | Datum | Abdeckung | Sprungmarken |
| --- | --- | --- | --- |
| [MockupKitchen: vom Whiteboard zur Power-BI-Seite](https://datenwgknowledgekitchen.com/mockupkitchen-post.html) | 2026-09-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-post.html#:~:text=Was%20wir%20gebaut%20haben) · [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-post.html#:~:text=Neu%20in%20v0.15.0) · [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-post.html#:~:text=Ausprobieren%20und%20widersprechen) |
| [Daten-WG Life-Update \| Fabric Architekturen](https://www.youtube.com/watch?v=J-lN5JN-F5I) | 2026-08-01 | kernaussagen+zeitstempel | [25:07](https://www.youtube.com/watch?v=J-lN5JN-F5I&t=1507s) · [43:40](https://www.youtube.com/watch?v=J-lN5JN-F5I&t=2620s) · [45:13](https://www.youtube.com/watch?v=J-lN5JN-F5I&t=2713s) |
| [A Playbook for Generating IBCS-Inspired Reproducible Fabric Apps](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de) | 2026-12-05 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de#:~:text=Gleicher%20Befehl%2C%20gleiches%20Ergebnis) · [Abschnitt](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de#:~:text=Sechs%20Fragen%2C%20dann%20Felder%20aus%20dem%20Modell%20auf%20ein%20Template) · [Abschnitt](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de#:~:text=Das%20Modell%20beantwortet%20die%20Fragen.%20Die%20App%20zeichnet%20sie%20nur.) |
| [fabscan: Governance-Prüfung für Fabric Apps](https://datenwgknowledgekitchen.com/fabscan.html) | 2026-12-01 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabscan.html) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan.html) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan.html#:~:text=1%20%C2%B7%20In%20Claude) |
| [fabscan · Governance checks for Fabric Apps](https://datenwgknowledgekitchen.com/fabscan_en.html) | 2026-12-01 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabscan_en.html) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan_en.html) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan_en.html#:~:text=1%20%C2%B7%20In%20Claude) |
| [dwg cli: Fabric App und Power-BI-Bericht aus einer App-Spec](https://datenwgknowledgekitchen.com/dwg-cli.html) | 2026-12-09 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/dwg-cli.html) · [Abschnitt](https://datenwgknowledgekitchen.com/dwg-cli.html#:~:text=Was%20Claude%20mit%20dem%20Plugin%20kann) |
| [dwg cli · A Fabric App and a Power BI report from one app spec](https://datenwgknowledgekitchen.com/dwg-cli_en.html) | 2026-12-09 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/dwg-cli_en.html) · [Abschnitt](https://datenwgknowledgekitchen.com/dwg-cli_en.html#:~:text=What%20Claude%20can%20do%20with%20the%20plugin) |
| [MockupKitchen](https://datenwgknowledgekitchen.com/mockup-kitchen.html) | 2026-09-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/mockup-kitchen.html#:~:text=Kennzahlen-Steckbrief) · [Abschnitt](https://datenwgknowledgekitchen.com/mockup-kitchen.html#:~:text=Datenmodell) |
| [Fabric-App-Werkzeugkette](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette.html) | 2026-11-27 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette.html#:~:text=Werkzeuge) |
| [Fabric App Toolchain](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette_en.html) | 2026-11-27 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette_en.html#:~:text=Tools) |
| [Power BI on Claude](https://datenwgknowledgekitchen.com/power-bi-on-claude.html) | 2026-08-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/power-bi-on-claude.html#:~:text=%C3%9Cbergeben) · [Abschnitt](https://datenwgknowledgekitchen.com/power-bi-on-claude.html#:~:text=DataViz%20World%20Champs%2C%20ohne%20Power%20BI%20Desktop) · [Abschnitt](https://datenwgknowledgekitchen.com/power-bi-on-claude.html#:~:text=Modell%20als%20Text) |
| [Zwei Zeilen, und Claude baut Bericht und App: dwg als Plugin für Claude Code](https://datenwgknowledgekitchen.com/dwg-plugin-post.html) | 2026-12-11 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/dwg-plugin-post.html#:~:text=Die%20Werkzeugkette) |
| [Unboxing MCP Server for Power BI Modelling](https://www.youtube.com/watch?v=iinfiHxznOU) | 2025-12-01 | kernaussagen+zeitstempel | [04:39](https://www.youtube.com/watch?v=iinfiHxznOU&t=279s) · [28:36](https://www.youtube.com/watch?v=iinfiHxznOU&t=1716s) · [41:19](https://www.youtube.com/watch?v=iinfiHxznOU&t=2479s) |
| [MockupKitchen byDatenWG: Dokumentation](https://datenwgknowledgekitchen.com/mockupkitchen-doku.html) | 2026-12-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-doku.html#:~:text=05%20%C2%B7%20Visuals%2C%20Felder%20und%20Modell) · [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-doku.html#:~:text=Einfach%20oder%20alle%20Optionen) |
| [Power BI Update Dezember 2026](https://www.youtube.com/watch?v=J5icBryGz8w) | 2026-12-01 | kernaussagen+zeitstempel | [04:22](https://www.youtube.com/watch?v=J5icBryGz8w&t=262s) |
| [MockupKitchen byDatenWG — Documentation](https://datenwgknowledgekitchen.com/mockupkitchen-doku_en.html) | 2026-12-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-doku_en.html#:~:text=05%20%C2%B7%20Visuals%2C%20fields%20and%20model) · [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-doku_en.html#:~:text=Simple%20or%20all%20options) |
| [BI Thinkers Talk nr.71](https://www.youtube.com/watch?v=LUrL8A5lNgI) | 2025-12-01 | kernaussagen+zeitstempel | [31:56](https://www.youtube.com/watch?v=LUrL8A5lNgI&t=1916s) · [48:16](https://www.youtube.com/watch?v=LUrL8A5lNgI&t=2896s) · [57:54](https://www.youtube.com/watch?v=LUrL8A5lNgI&t=3474s) |
| [Power BI von A bis Z](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html) | 2026-05-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Aus%20dem%20Kanal%20%C2%B7%20DAX-Konzepte%20am%20Beispiel) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=10%20%C2%B7%20Erweitert%20%26%20%2AExterne%20Tools%2A) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Was%20wo%20entsteht) |
| [Finance Reporting in Power BI: One Model, Three Visual Stacks Compared](https://datenwgknowledgekitchen.com/talks/budapest-bi26/) | 2026-11-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/talks/budapest-bi26/#:~:text=A%20generated%20group%2C%20reconciled%20to%20the%20cent) · [Abschnitt](https://datenwgknowledgekitchen.com/talks/budapest-bi26/#:~:text=Six%20measures%20carry%20the%20whole%20statement) |
| [Daten-WG Thinkers Talk n61](https://www.youtube.com/watch?v=KMk1k5uCLZU) | 2025-04-01 | kernaussagen+zeitstempel | [41:32](https://www.youtube.com/watch?v=KMk1k5uCLZU&t=2492s) · [43:13](https://www.youtube.com/watch?v=KMk1k5uCLZU&t=2593s) |
| [Fabric & Power BI Quarterly · 2026-1](https://www.youtube.com/watch?v=TYp5xCAU2AU) | 2026-01-01 | kernaussagen+zeitstempel | [09:01](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=541s) |
| [Microsoft Fabric End-to-End](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Measures%20schreiben) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Einstellungen%20pr%C3%BCfen) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Die%20Konsum-Wege) |
| [Dein erstes Dashboard](https://datenwgknowledgekitchen.com/powerbi_praxis_pfad.html) | 2026-09-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/powerbi_praxis_pfad.html#:~:text=So%20geht%27s) |
| [Visual-Standards-Rechner: Paid, Flexibel oder MacGyver?](https://datenwgknowledgekitchen.com/visual-standards-rechner.html) | 2026-09-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/visual-standards-rechner.html#:~:text=Voreinstellungen%20%28Auswahl%2C%20min%20%C2%B7%20wahrscheinlich%20%C2%B7%20max%29) |
| [3 Jahre Fabric und 11 Dinge, die ich gelernt habe \| Daten-WG Podcast mit Artur König](https://www.youtube.com/watch?v=WoL_n4zHoF8) | 2026-12-01 | nur-metadaten | — |
| [Power BI Update Juli 2026](https://www.youtube.com/watch?v=7xYgX6lWhuQ) | 2026-07-01 | nur-zeitstempel | — |
| [Power BI Deep Dive: DAX UDF + TMDL](https://www.youtube.com/watch?v=0FPA1k5YiTs) | 2025-10-01 | kernaussagen+zeitstempel | — |
| [TMDL Magie: Multi Parameter Tabelle - Feldparameter Next Level! \| Power BI Tutorial](https://www.youtube.com/watch?v=sShNdgnHjr4) | 2025-10-01 | nur-zeitstempel | — |

## Hinweise

Kernaussagen und Beziehungen sind maschinell erzeugt und nicht redigiert. Heuristische Kanten zählen Erwähnungen, keine Bedeutung. Bei Widersprüchen gilt das Video.

So zitieren: Daten-WG, <Dokumenttitel>, <mm:ss>, <url>

- Wiki-Ansicht: https://datenwgknowledgekitchen.com/wissensgraph/#n=tool%3Atmdl
- Graph-Sicht: https://datenwgknowledgekitchen.com/wissensgraph/graph.html#n=tool%3Atmdl&f=tool%3Atmdl
