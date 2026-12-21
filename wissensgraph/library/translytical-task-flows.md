---
id: "tool:translytical-task-flows"
name: "Translytical Task Flows"
typ: tool
stand: "2026-12-21"
build: "20261221-1811"
zitieren_als: "Daten-WG, <Dokumenttitel>, <mm:ss>, <url>"
dokumente: 19
kernaussagen: 34
mit_kernaussagen: 16
url: "https://datenwgknowledgekitchen.com/wissensgraph/thema/translytical-task-flows.html"
canonical: "https://datenwgknowledgekitchen.com/wissensgraph/thema/translytical-task-flows.html"
markdown: "https://datenwgknowledgekitchen.com/wissensgraph/library/translytical-task-flows.md"
json: "https://datenwgknowledgekitchen.com/wissensgraph/library/translytical-task-flows.json"
aliase:
  - "Writeback"
  - "Write-back"
  - "Task Flows"
  - "Rückschreiben"
---

# Translytical Task Flows

Translytical Task Flows sind jetzt allgemein verfügbar (Generally Available) und nicht mehr nur als Vorschau. (Stand 2026-03) Die Anbindung von User Data Functions an Translytical Task Flows für native Writeback-Logik in Power BI wurde auf der FABCON selbst nicht explizit erwähnt, steht aber weiterhin für Q2 auf der Fabric-Roadmap. (Stand 2025-04) Translytical Task Flows sind jetzt allgemein verfügbar (GA) und bauen auf den vorherigen GA-Schritten von SQL in Fabric, User Data Functions und Input Slicer auf.

## Aliase

Writeback, Write-back, Task Flows, Rückschreiben

## Nachbarthemen

| Thema | Beziehung (Lesart) | Belastbarkeit | Zitat und Quelle | Gemeinsame Segmente |
| --- | --- | --- | --- | --- |
| [SQL](sql.md) | Translytical Task Flows setzt-voraus SQL | automatisch extrahiert, Quellenstelle vorhanden | „auch da ein gewisser Vorlauf mit erst Sequel in Fabric GA, dann User Data Functions GA, dann Input Slicer GA und jetzt transitas, das auf all diesen Bausteinen aufbaut“ (Fabric & Power BI Quarterly · 2026-2) | 5 |
| [Planung](planung.md) | Translytical Task Flows gegensatz Planung | automatisch extrahiert, Quellenstelle vorhanden | „Da sind einfach zwei verschiedene Sachen, was es eben nicht gab in Power BI ... in Transluttical ist halt eine Inputtabelle und die gibt es jetzt mit dem Planning.“ (Fabric & Power BI Quarterly · 2026-2) | 8 |
| [Warehouse](warehouse.md) | Translytical Task Flows setzt-voraus Warehouse | automatisch extrahiert, Quellenstelle vorhanden | „Wobei ich schreib z.B. in Warehouse, weil das G ist“ (Fabric & Power BI Quarterly · 2025 Q4) | 0 |
| [Power Automate](power-automate.md) | Translytical Task Flows gegensatz Power Automate | automatisch extrahiert, Quellenstelle vorhanden | „Ich find es auch sauberer als Power Automate“ (BI Thinkers Talk nr.69, 2025-11) | 4 |
| [Power Automate](power-automate.md) | Translytical Task Flows ersetzt Power Automate | automatisch extrahiert, Quellenstelle vorhanden | „dann hat Power Automate ja explizit über ein Power BI Connector den Refresh triggern müssen. Jetzt ist das alles in einem“ (BI Thinkers Talk Nr.62, 2025-05) | 4 |
| [Fabric Capacity](fabric-capacity.md) | Translytical Task Flows setzt-voraus Fabric Capacity | automatisch extrahiert, Quellenstelle vorhanden | „seit wir da am Bauen sind, quasi seit 4:20 Uhr, dass das so hochgeschossen ist, das ist jetzt kein Zufall“ (BI Thinkers Talk Nr.62, 2025-05) | 0 |
| [Power BI](power-bi.md) | Translytical Task Flows teil-von Power BI | automatisch extrahiert, Quellenstelle vorhanden | „schreibe ich über Power BI und Translutical die Jobs“ (BI Thinkers Talk nr.77, 2026-05) | 11 |
| [Microsoft Fabric](microsoft-fabric.md) | Translytical Task Flows setzt-voraus Microsoft Fabric | automatisch extrahiert, Quellenstelle vorhanden | „wäre das ohne Fabric nicht möglich gewesen“ (More than PBIX, 2025-12) | 9 |
| [Reporting](reporting.md) | Translytical Task Flows und Reporting im selben Segment | Heuristik, gezählt |  | 13 |
| [Visualisierung](visualisierung.md) | Translytical Task Flows und Visualisierung im selben Segment | Heuristik, gezählt |  | 8 |
| [Bookmarks](bookmarks.md) | Translytical Task Flows und Bookmarks im selben Segment | Heuristik, gezählt |  | 8 |
| [Lizenzen](lizenzen.md) | Translytical Task Flows und Lizenzen im selben Segment | Heuristik, gezählt |  | 6 |
| [Sicherheit](sicherheit.md) | Translytical Task Flows und Sicherheit im selben Segment | Heuristik, gezählt |  | 4 |
| [Lakehouse](lakehouse.md) | Translytical Task Flows und Lakehouse im selben Segment | Heuristik, gezählt |  | 4 |
| [KI](ki.md) | Translytical Task Flows und KI im selben Segment | Heuristik, gezählt |  | 4 |

## Kernaussagen

Alle Aussagen sind automatisch aus dem Transkript extrahiert und nicht redaktionell geprüft. „Stelle“ sagt, wie genau der Sprung sitzt: auf die Sekunde (im Transkript wiedergefunden) oder Abschnittsanfang (bis zu drei Minuten vor der Aussage).

| Typ | Dokument | Stand | Zeit | Stelle | Aussage | Beleg |
| --- | --- | --- | --- | --- | --- | --- |
| Fakt | #015 · Daten in Power BI eingeben und speichern? So geht Writeback! | 2026-10 | 00:04 | auf die Sekunde | Daten lassen sich nicht direkt in Power BI zurückschreiben, dafür ist zusätzliche Hilfe nötig. | [▶](https://www.youtube.com/watch?v=d1RaD9wZRCM&t=4s) |
| Fakt | BI Thinkers Talk nr.77 | 2026-05 | 20:36 | auf die Sekunde | Die Jobs werden aus Power BI über Translytical Task Flows (Data Functions) in die Datenbank geschrieben, und der Agent holt sie ab. | [▶](https://www.youtube.com/watch?v=eWfTt93anl4&t=1236s) |
| Fakt | BI Thinkers Talk nr.77 | 2026-05 | 47:35 | auf die Sekunde | Telemetrie läuft über Eventstream und KQL in ein semantisches Modell und einen Report, Befehle gehen über User Data Functions zurück an das Gerät. | [▶](https://www.youtube.com/watch?v=eWfTt93anl4&t=2855s) |
| Fakt | Power BI Update März 2026 | 2026-03 | 00:15 | auf die Sekunde | Translytical Task Flows sind jetzt allgemein verfügbar (Generally Available) und nicht mehr nur als Vorschau. | [▶](https://www.youtube.com/watch?v=ASwcPvbMRZc&t=15s) |
| Warnung | BI Thinkers Talk n.74 | 2026-03 | 50:07 | auf die Sekunde | Das Einbinden der Variable Library als Connection und das Auslesen ihrer Werte kann die Ausführung eines Translytical-Task-Flow-Prozesses stark verlangsamen. | [▶](https://www.youtube.com/watch?v=rWE0gMx7v7I&t=3007s) |
| Fakt | Power BI Update Februar 2026 | 2026-02 | 01:52 | auf die Sekunde | Der Input Slicer kann weiterhin als Parameter innerhalb von Translytical Task Flows genutzt werden. | [▶](https://www.youtube.com/watch?v=u-lgbDfIlLg&t=112s) |
| Meinung | Fabric & Power BI Quarterly · 2026-1 | 2026-01 | 49:12 | Abschnittsanfang | Arthur wünscht sich für Translytical Task Flows eine bessere Eingabemöglichkeit als den aktuellen Text-Slicer, etwa mit Zeilenumbrüchen und Kommentarfunktion. | [▶](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=2952s) |
| Fakt | More than PBIX | 2025-12 | 14:01 | auf die Sekunde | Benutzerdatenfunktionen (Translytical Task Flows) wären ohne Fabric nicht möglich gewesen; vorher hätte man zusätzlich Power Apps mit eigener Lizenz benötigt. | [▶](https://www.youtube.com/watch?v=c90oD4zR1Aw&t=841s) |
| Warnung | More than PBIX | 2025-12 | 14:58 | auf die Sekunde | Das Zurückschreiben von Kommentaren aus dem Bericht ist ein Vorteil gegenüber Power-Automate-Workarounds, befindet sich aber noch in der Vorschau und soll nicht in produktiven Projekten verwendet werden. | [▶](https://www.youtube.com/watch?v=c90oD4zR1Aw&t=898s) |
| Meinung | BI Thinkers Talk nr.69 | 2025-11 | 48:10 | auf die Sekunde | Ein Refresh-Button mit Translytical Task Flows ist für den Sprecher der wichtigste Use Case und wird als sauberer als Power Automate empfunden, auch aus Lizenzgründen. | [▶](https://www.youtube.com/watch?v=r416vanitYw&t=2890s) |
| Fakt | BI Thinkers Talk nr.69 | 2025-11 | 51:51 | auf die Sekunde | Der Refresh-Button aktualisiert in Power BI Desktop Modell und Report, nach der Veröffentlichung im Service dagegen nur den Report. | [▶](https://www.youtube.com/watch?v=r416vanitYw&t=3111s) |
| Fakt | BI Thinkers Talk nr.69 | 2025-11 | 52:39 | auf die Sekunde | Im Service muss der Modell-Refresh im Task Flow per Python-Funktion eingebaut werden, weil eine leere Funktion nur in Desktop funktioniert. | [▶](https://www.youtube.com/watch?v=r416vanitYw&t=3159s) |
| Warnung | BI Thinkers Talk nr.69 | 2025-11 | 52:56 | auf die Sekunde | Translytical Task Flows sind laut Gespräch noch deutlich unfertig, unter anderem fehlen Ausführungslogs. | [▶](https://www.youtube.com/watch?v=r416vanitYw&t=3176s) |
| Fakt | BI Thinkers Talk nr.68 | 2025-10 | 19:35 | auf die Sekunde | Translytical Task Flows können nach den bisherigen Versuchen Semantic Link nicht ausführen; ein Versuch mit Service Principal steht aus. | [▶](https://www.youtube.com/watch?v=VD1N68Fhoco&t=1175s) |
| Fakt | Daten-WG Deep Dive Financial Reporting - part 6 | 2025-08 | 27:10 | auf die Sekunde | Mit einer Fabric-F2-Kapazität lassen sich Realtime Intelligence, Translytical Task Flows und Copilot bereits gut nutzen, solange die traditionellen Batch-Workloads nicht zu intensiv sind. | [▶](https://www.youtube.com/watch?v=bt81POE-9Ig&t=1630s) |
| Meinung | BI Thinkers Talk nr.64 | 2025-07 | 38:17 | auf die Sekunde | DirectQuery gilt als sehr teuer im Kapazitätsverbrauch, was sich auch bei Translytical Task Flows gezeigt hat. | [▶](https://www.youtube.com/watch?v=4VVNDNusq4U&t=2297s) |
| Meinung | BI Thinkers Talk Nr.62 | 2025-05 | 06:30 | Abschnittsanfang | Das persönliche Highlight der auf der Microsoft Build vorgestellten Neuerungen war für den Sprecher das native Writeback in Power BI. | [▶](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=390s) |
| Fakt | BI Thinkers Talk Nr.62 | 2025-05 | 16:47 | auf die Sekunde | Die Writeback-Funktion wird als User Defined Function in der Fabric-SQL-Datenbank mit einer SQL-Update-Query umgesetzt. | [▶](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=1007s) |
| Meinung | BI Thinkers Talk Nr.62 | 2025-05 | 29:34 | auf die Sekunde | Aus Sicht eines der Sprecher sind Datenfunktionen zum Zurückschreiben noch nicht vollständig self-service-tauglich, weil Modell, Datenhaltung und Funktion aktuell nicht an Fachbereiche übergeben werden sollten. | [▶](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=1774s) |
| Fakt | BI Thinkers Talk Nr.62 | 2025-05 | 40:55 | auf die Sekunde | Aktuell können nur bestimmte neue Slicer-Visuals als Eingabe für eine per Button ausgelöste Datenfunktion dienen. | [▶](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=2455s) |
| Warnung | BI Thinkers Talk Nr.62 | 2025-05 | 41:23 | Abschnittsanfang | Kreuzfilterung wird derzeit nicht als Eingabemethode für Datenfunktionen unterstützt. | [▶](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=2483s) |
| Empfehlung | BI Thinkers Talk Nr.62 | 2025-05 | 43:08 | auf die Sekunde | Microsoft empfiehlt den Textdatenschnitt als Workaround, um Freitext für eine Datenfunktion einzugeben. | [▶](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=2588s) |
| Warnung | BI Thinkers Talk Nr.62 | 2025-05 | 48:55 | auf die Sekunde | Direkt in ein Fabric-Warehouse zu schreiben gilt laut einem der Sprecher nicht als Best Practice. | [▶](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=2935s) |
| Meinung | BI Thinkers Talk Nr.62 | 2025-05 | 50:14 | auf die Sekunde | Aus Anwendersicht ist der Power-BI-Teil der Writeback-Lösung self-service-tauglich, weil Business User nur vordefinierte Funktionen auswählen, ohne Modell oder Zielort zu kennen. | [▶](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=3014s) |
| Warnung | BI Thinkers Talk Nr.62 | 2025-05 | 56:29 | auf die Sekunde | Die neuen Slicer unterstützen aktuell keine Hierarchien als Auswahlbedingung für eine Datenfunktion, auch nicht der Hierarchy Slicer. | [▶](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=3389s) |
| Fakt | BI Thinkers Talk Nr.62 | 2025-05 | 1:01:23 | auf die Sekunde | Beim Auslösen der Datenfunktion liest das semantische Modell offenbar alle Tabellen neu, nicht nur die betroffene, unabhängig vom Speichermodus. | [▶](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=3683s) |
| Fakt | Fabric & Power BI Quarterly \| 2025 Q2 | 2025-04 | 22:06 | auf die Sekunde | Die Anbindung von User Data Functions an Translytical Task Flows für native Writeback-Logik in Power BI wurde auf der FABCON selbst nicht explizit erwähnt, steht aber weiterhin für Q2 auf der Fabric-Roadmap. | [▶](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=1326s) |
| Fakt | Fabric & Power BI Quarterly · 2026-2 |  | 08:36 | auf die Sekunde | Translytical Task Flows sind jetzt allgemein verfügbar (GA) und bauen auf den vorherigen GA-Schritten von SQL in Fabric, User Data Functions und Input Slicer auf. | [▶](https://www.youtube.com/watch?v=pTTYySb0Cyg&t=516s) |
| Fakt | Fabric & Power BI Quarterly · 2025 Q4 |  | 12:21 | auf die Sekunde | Translytical User Defined Functions sind in Microsoft Fabric bereits GA, aus Power-BI-Sicht aber noch ein Preview-Feature. | [▶](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=741s) |
| Fakt | Fabric & Power BI Quarterly · 2025 Q4 |  | 13:20 | auf die Sekunde | Translytical Task Flows ermöglichen inzwischen auch Freitexteingaben als DAX-Writeback, aktuell noch in Preview. | [▶](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=800s) |
| Fakt | Fabric & Power BI Quarterly · 2025 Q3 |  | 27:06 | auf die Sekunde | Translytical Task Flows sind mittlerweile ein Fabric-internes statt eines reinen Power-BI-internen Features und bringen fertige, per Knopfdruck nutzbare Rueckschreibfunktionen. | [▶](https://www.youtube.com/watch?v=lZvpCBMKASM&t=1626s) |
| Fakt | Fabric & Power BI Quarterly · 2025 Q3 |  | 29:07 | auf die Sekunde | Translytical Task Flows sind bewusst auf einen ueberschaubaren Scope wie das Zurueckschreiben von Einzelwerten und Kommentierungen begrenzt und nicht fuer komplexes Splashing gedacht. | [▶](https://www.youtube.com/watch?v=lZvpCBMKASM&t=1747s) |
| Warnung | Fabric & Power BI Quarterly · 2025 Q3 |  | 29:53 | auf die Sekunde | Beim Translytical-Writeback-Feature wird das aktuell genutzte Eingabefeld eigentlich ein zweckentfremdeter Filter, weshalb Nutzer keine Zeilenumbrueche fuer Kommentare eingeben koennen. | [▶](https://www.youtube.com/watch?v=lZvpCBMKASM&t=1793s) |
| Warnung | Fabric & Power BI Quarterly · 2025 Q3 |  | 38:17 | auf die Sekunde | Bei Translytical-Writeback in ein grosses Import-Modell mit aktiviertem Haken fuer automatische Aktualisierung nach dem Schreiben kann der Refresh eine Viertelstunde dauern. | [▶](https://www.youtube.com/watch?v=lZvpCBMKASM&t=2297s) |

## Dokumente

| Dokument | Datum | Abdeckung | Sprungmarken |
| --- | --- | --- | --- |
| [Sankey trifft IBCS-Wasserfall](https://datenwgknowledgekitchen.com/sankey-wasserfall-post.html) | 2026-10-29 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/sankey-wasserfall-post.html#:~:text=Warum%20das%20im%20Controlling%20%2Aeine%20echte%20Alternative%2A%20ist) · [Abschnitt](https://datenwgknowledgekitchen.com/sankey-wasserfall-post.html#:~:text=Warum%20das%20im%20Controlling%20%2Aeine%20echte%20Alternative%2A%20ist) |
| [Aus 126 Folgen wird ein Wissensgraph](https://datenwgknowledgekitchen.com/wissensgraph-aus-transkripten.html) | 2026-09-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/wissensgraph-aus-transkripten.html#:~:text=Kernaussagen%20und%20belegte%20Beziehungen%20LLM) · [Abschnitt](https://datenwgknowledgekitchen.com/wissensgraph-aus-transkripten.html#:~:text=Und%20wo%20das%20Modell%20dazukommt) |
| [Sankey meets the IBCS waterfall](https://datenwgknowledgekitchen.com/sankey-wasserfall-post_en.html) | 2026-10-29 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/sankey-wasserfall-post_en.html#:~:text=Why%20this%20is%20%2Aa%20real%20alternative%2A%20in%20controlling) · [Abschnitt](https://datenwgknowledgekitchen.com/sankey-wasserfall-post_en.html#:~:text=Why%20this%20is%20%2Aa%20real%20alternative%2A%20in%20controlling) |
| [Power BI Update März 2026](https://www.youtube.com/watch?v=ASwcPvbMRZc) | 2026-03-01 | kernaussagen+zeitstempel | [00:00](https://www.youtube.com/watch?v=ASwcPvbMRZc&t=0s) |
| [Power BI Update Mai 2025](https://www.youtube.com/watch?v=zkfdfc5fo-E) | 2025-05-01 | nur-zeitstempel | [05:56](https://www.youtube.com/watch?v=zkfdfc5fo-E&t=356s) |
| [Fabric & Power BI Quarterly \| 2025 Q2](https://www.youtube.com/watch?v=lAh9ajR2Nrw) | 2025-04-01 | kernaussagen+zeitstempel | [21:39](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=1299s) |
| [Fabric & Power BI Quarterly · 2026-2](https://www.youtube.com/watch?v=pTTYySb0Cyg) | — | kernaussagen+zeitstempel | [53:23](https://www.youtube.com/watch?v=pTTYySb0Cyg&t=3203s) |
| [BI Thinkers Talk nr.82](https://www.youtube.com/watch?v=xVdorwCzKI8) | 2026-09-01 | kernaussagen+zeitstempel | [41:32](https://www.youtube.com/watch?v=xVdorwCzKI8&t=2492s) |
| [A Playbook for Generating IBCS-Inspired Reproducible Fabric Apps](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de) | 2026-12-05 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de#:~:text=Fabric%20Apps%20gl%C3%A4nzen.%20Finance%20braucht%20ein%20Arbeitspferd.) |
| [Zehn Tage bis zum marktfähigen Stand (Langfassung)](https://datenwgknowledgekitchen.com/whitepaper-ki-entwicklung-roi.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/whitepaper-ki-entwicklung-roi.html#:~:text=12%20%C2%B7%20Was%20das%20f%C3%BCr%20Unternehmen%20bedeuten%20kann) |
| [BI Thinkers Talk Nr.62](https://www.youtube.com/watch?v=Wwvhv8WA2Qc) | 2025-05-01 | kernaussagen+zeitstempel | [12:58](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=778s) |
| [Microsoft Fabric End-to-End](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Die%20Workload-Landkarte%20%28Stand%20November%202026%29) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Microsoft%20Learn%20%C2%B7%20KI%2C%20Agents%20%26%20MCP) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Neu%3A%20Fabric%20Apps) |
| [Fabric Planning unboxing](https://www.youtube.com/watch?v=xCzKEIB4W5I) | 2026-03-01 | kernaussagen+zeitstempel | [17:15](https://www.youtube.com/watch?v=xCzKEIB4W5I&t=1035s) |
| [Power BI von A bis Z](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html) | 2026-05-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Die%20Button-Aktionen) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Slicer%3A%20was%20sich%20im%20November%202026%20ge%C3%A4ndert%20hat) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Aus%20dem%20Kanal%20%C2%B7%20Interaktivit%C3%A4t%20konkret) |
| [#015 · Daten in Power BI eingeben und speichern? So geht Writeback!](https://www.youtube.com/watch?v=d1RaD9wZRCM) | 2026-10-01 | kernaussagen+zeitstempel | — |
| [Power BI Update September 2026](https://www.youtube.com/watch?v=3V9DQwfm0GA) | 2026-10-01 | nur-metadaten | — |
| [Power BI Update Mai 2026](https://www.youtube.com/watch?v=psLPsI32sAs) | 2026-05-01 | nur-zeitstempel | — |
| [How to Write Back](https://www.youtube.com/watch?v=HQaLWjA-E2E) | 2025-12-01 | nur-metadaten | — |
| [Introducing Fabric Workloads and PowerTable for Fabric Data Apps with Live Writeback](https://www.youtube.com/watch?v=BIKk_8H_Pqw) | 2025-07-01 | nur-metadaten | — |

## Hinweise

Kernaussagen und Beziehungen sind maschinell erzeugt und nicht redigiert. Heuristische Kanten zählen Erwähnungen, keine Bedeutung. Bei Widersprüchen gilt das Video.

So zitieren: Daten-WG, <Dokumenttitel>, <mm:ss>, <url>

- Wiki-Ansicht: https://datenwgknowledgekitchen.com/wissensgraph/#n=tool%3Atranslytical-task-flows
- Graph-Sicht: https://datenwgknowledgekitchen.com/wissensgraph/graph.html#n=tool%3Atranslytical-task-flows&f=tool%3Atranslytical-task-flows
