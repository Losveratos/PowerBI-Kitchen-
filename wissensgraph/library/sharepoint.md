---
id: "tool:sharepoint"
name: "SharePoint"
typ: tool
stand: "2026-12-22"
build: "20261222-1840"
zitieren_als: "Daten-WG, <Dokumenttitel>, <mm:ss>, <url>"
dokumente: 28
kernaussagen: 21
mit_kernaussagen: 10
url: "https://datenwgknowledgekitchen.com/wissensgraph/thema/sharepoint.html"
canonical: "https://datenwgknowledgekitchen.com/wissensgraph/thema/sharepoint.html"
markdown: "https://datenwgknowledgekitchen.com/wissensgraph/library/sharepoint.md"
json: "https://datenwgknowledgekitchen.com/wissensgraph/library/sharepoint.json"
aliase:
  - "Share Point"
---

# SharePoint

Die eingegebenen Daten werden in der Demo in einer vorbereiteten SharePoint-Liste gespeichert. (Stand 2026-10) Über den SharePoint-Listenconnector können die zurückgeschriebenen Daten wieder in Power BI importiert werden. (Stand 2026-10) Copilot prueft automatisch, ob die noetigen Zugaenge zu SharePoint und Teams fuer den vorgeschlagenen Flow vorhanden sind. (Stand 2025-08)

## Aliase

Share Point

## Nachbarthemen

| Thema | Beziehung (Lesart) | Belastbarkeit | Zitat und Quelle | Gemeinsame Segmente |
| --- | --- | --- | --- | --- |
| [Excel](excel.md) | SharePoint ersetzt Excel | automatisch extrahiert, Quellenstelle vorhanden | „Wir haben es da tatsächlich erstmal, weil es schneller ging mit Excel gelöst, aber ziel ist auch da Richtung SharePoint Liste zu gehen“ (Metadaten als Superkraft) | 24 |
| [Power Automate](power-automate.md) | Power Automate setzt-voraus SharePoint | automatisch extrahiert, Quellenstelle vorhanden | „ob ich Zugang sowohl zu SharePoint als auch Teams habe“ (Forms + Sharepoint + Powerautomate, 2025-08) | 7 |
| [Microsoft Fabric](microsoft-fabric.md) | SharePoint und Microsoft Fabric im selben Segment | Heuristik, gezählt |  | 36 |
| [Power BI](power-bi.md) | SharePoint und Power BI im selben Segment | Heuristik, gezählt |  | 26 |
| [Workspace](workspace.md) | SharePoint und Workspace im selben Segment | Heuristik, gezählt |  | 12 |
| [Teams](teams.md) | SharePoint und Teams im selben Segment | Heuristik, gezählt |  | 12 |
| [Lakehouse](lakehouse.md) | SharePoint und Lakehouse im selben Segment | Heuristik, gezählt |  | 12 |
| [Snowflake](snowflake.md) | SharePoint und Snowflake im selben Segment | Heuristik, gezählt |  | 9 |
| [Dataflow](dataflow.md) | SharePoint und Dataflow im selben Segment | Heuristik, gezählt |  | 9 |
| [SQL](sql.md) | SharePoint und SQL im selben Segment | Heuristik, gezählt |  | 8 |
| [Refresh](refresh.md) | SharePoint und Refresh im selben Segment | Heuristik, gezählt |  | 8 |
| [Power Query](power-query.md) | SharePoint und Power Query im selben Segment | Heuristik, gezählt |  | 8 |
| [Mirroring](mirroring.md) | SharePoint und Mirroring im selben Segment | Heuristik, gezählt |  | 7 |
| [Notebook](notebook.md) | SharePoint und Notebook im selben Segment | Heuristik, gezählt |  | 7 |
| [KI](ki.md) | SharePoint und KI im selben Segment | Heuristik, gezählt |  | 7 |

## Kernaussagen

Alle Aussagen sind automatisch aus dem Transkript extrahiert und nicht redaktionell geprüft. „Stelle“ sagt, wie genau der Sprung sitzt: auf die Sekunde (im Transkript wiedergefunden) oder Abschnittsanfang (bis zu drei Minuten vor der Aussage).

| Typ | Dokument | Stand | Zeit | Stelle | Aussage | Beleg |
| --- | --- | --- | --- | --- | --- | --- |
| Fakt | #015 · Daten in Power BI eingeben und speichern? So geht Writeback! | 2026-10 | 00:59 | auf die Sekunde | Die eingegebenen Daten werden in der Demo in einer vorbereiteten SharePoint-Liste gespeichert. | [▶](https://www.youtube.com/watch?v=d1RaD9wZRCM&t=59s) |
| Fakt | #015 · Daten in Power BI eingeben und speichern? So geht Writeback! | 2026-10 | 01:07 | auf die Sekunde | Über den SharePoint-Listenconnector können die zurückgeschriebenen Daten wieder in Power BI importiert werden. | [▶](https://www.youtube.com/watch?v=d1RaD9wZRCM&t=67s) |
| Fakt | BI Thinkers Talk n.72 | 2026-01 | 51:03 | auf die Sekunde | SharePoint-Listen lassen sich derzeit nicht direkt aus einem Notebook heraus anbinden, weshalb stattdessen Mirroring oder ein Umweg über Power Automate nötig ist. | [▶](https://www.youtube.com/watch?v=luk4S4ukKmg&t=3063s) |
| Fakt | Daten-WG Special: Power BI vs. Qlik -part3 | 2025-11 | 12:05 | auf die Sekunde | Die Bearbeitung des Datenmodells im Web wird im Power-BI-Teil als noch nicht stabil und noch Preview beschrieben; die Fehlermeldungen stammten von SharePoint-Zugangsdaten und Datenschutzoptionen. | [▶](https://www.youtube.com/watch?v=iTK3xUd8V5I&t=725s) |
| Meinung | Daten-WG Special: Power BI vs. Qlik -part2 | 2025-10 | 11:17 | auf die Sekunde | In Power BI muss man laut dem Qlik-Vertreter vorher gut wissen, wohin man will, weil für das Laden eines ganzen Ordners eine neue Connection statt der Excel-Quelle nötig wird. | [▶](https://www.youtube.com/watch?v=_Vh5fDfHWz4&t=677s) |
| Empfehlung | Daten-WG Special: Power BI vs. Qlik -part2 | 2025-10 | 13:49 | auf die Sekunde | Beim Laden aus einem SharePoint-Ordner mit fremden Dateien braucht es einen separaten Unterordner oder ein eindeutigeres Namensschema. | [▶](https://www.youtube.com/watch?v=_Vh5fDfHWz4&t=829s) |
| Fakt | Daten-WG Special: Power BI vs. Qlik -part2 | 2025-10 | 22:58 | auf die Sekunde | Qlik kann über ein Data Gateway auf einen Share Folder zugreifen; Power BI kann das nach Aussage ebenfalls, ein On-Premises-Aufbau wird aber als noch schlimmer als SharePoint empfunden. | [▶](https://www.youtube.com/watch?v=_Vh5fDfHWz4&t=1378s) |
| Meinung | Daten-WG Special: Power BI vs. Qlik -part2 | 2025-10 | 1:06:44 | auf die Sekunde | Mit Fabric ließe sich die Dateiverwaltung besser lösen, etwa über ein Lakehouse mit Open Mirroring zu SharePoint, was aber Zeit kosten würde. | [▶](https://www.youtube.com/watch?v=_Vh5fDfHWz4&t=4004s) |
| Warnung | Forms + Sharepoint + Powerautomate | 2025-08 | 00:24 | auf die Sekunde | Die neuen Kundeneintraege landen auf einer gewoehnlichen SharePoint-Liste, auf die theoretisch jede Person Zugriff haben kann. | [▶](https://www.youtube.com/watch?v=kP8YNW1XN_E&t=24s) |
| Fakt | Forms + Sharepoint + Powerautomate | 2025-08 | 01:50 | auf die Sekunde | Copilot prueft automatisch, ob die noetigen Zugaenge zu SharePoint und Teams fuer den vorgeschlagenen Flow vorhanden sind. | [▶](https://www.youtube.com/watch?v=kP8YNW1XN_E&t=110s) |
| Fakt | Forms + Sharepoint + Powerautomate | 2025-08 | 03:39 | auf die Sekunde | Die Genehmigungsspalte in der SharePoint-Liste wurde als Auswahlliste mit den Optionen Submitted, Approved und Denied angelegt. | [▶](https://www.youtube.com/watch?v=kP8YNW1XN_E&t=219s) |
| Empfehlung | Forms + Sharepoint + Powerautomate | 2025-08 | 04:39 | auf die Sekunde | Im Genehmigungsschritt lassen sich unter Details zusaetzliche Parameter wie Vorname, Nachname oder eine ID-Nummer der Kundin oder des Kunden hinzufuegen. | [▶](https://www.youtube.com/watch?v=kP8YNW1XN_E&t=279s) |
| Fakt | Forms + Sharepoint + Powerautomate | 2025-08 | 05:08 | auf die Sekunde | Ueber das Feld 'Link zu Element' laesst sich im Genehmigungsschritt direkt auf den betroffenen SharePoint-Eintrag verlinken. | [▶](https://www.youtube.com/watch?v=kP8YNW1XN_E&t=308s) |
| Fakt | Forms + Sharepoint + Powerautomate | 2025-08 | 06:46 | auf die Sekunde | Im True-Zweig der Bedingung wird der Genehmigungswert per SharePoint-Aktion 'Update Items' zurueck in die Liste geschrieben. | [▶](https://www.youtube.com/watch?v=kP8YNW1XN_E&t=406s) |
| Fakt | Forms + Sharepoint + Powerautomate | 2025-08 | 07:36 | auf die Sekunde | Auch im False-Zweig der Bedingung muss die SharePoint-Aktion 'Update Items' mit Liste und ID separat definiert werden. | [▶](https://www.youtube.com/watch?v=kP8YNW1XN_E&t=456s) |
| Fakt | Forms + Sharepoint + Powerautomate | 2025-08 | 08:14 | auf die Sekunde | Im False-Zweig wird beim Genehmigungswert nicht 'approved', sondern 'denied' in die SharePoint-Liste geschrieben. | [▶](https://www.youtube.com/watch?v=kP8YNW1XN_E&t=494s) |
| Empfehlung | BI Thinkers Talk nr.64 | 2025-07 | 49:27 | auf die Sekunde | Für kleinere und mittelständische Unternehmen wird empfohlen, eine Fabric-F2-Kapazität zu kaufen, da sie besser sei als eine reine Excel- oder SharePoint-Lösung. | [▶](https://www.youtube.com/watch?v=4VVNDNusq4U&t=2967s) |
| Empfehlung | Realtalk zu Self Service mit Power BI | 2024-02 | 15:24 | auf die Sekunde | Kontinuierlicher Content, etwa über eine interne SharePoint-Seite mit Videos und Neuigkeiten, zeigt, dass das Thema wichtig ist. | [▶](https://www.youtube.com/watch?v=27rC2zefFOU&t=924s) |
| Empfehlung | Metadaten als Superkraft |  | 09:03 | auf die Sekunde | Für den Einstieg reicht eine einfache SharePoint-Liste als minimalistischer Datenkatalog völlig aus, anstatt lange über das perfekte Tool zu diskutieren. | [▶](https://www.youtube.com/watch?v=UUlPoJOhco8&t=543s) |
| Warnung | Microsoft Fabric — braucht das wirklich jemand? |  | 15:19 | auf die Sekunde | Eine Datei über den direkten Cloud-Link statt über die lokal synchronisierte SharePoint-Kopie einzubinden gilt laut Martin als schlecht gelöst und ist eine häufige Fehlerquelle. | [▶](https://www.youtube.com/watch?v=mTVeZzshLzE&t=919s) |
| Fakt | Fabric & Power BI Quarterly · 2026-3 |  | 35:21 | auf die Sekunde | SharePoint-Shortcuts sind in Fabric jetzt GA. | [▶](https://www.youtube.com/watch?v=PW6MP-SDmRk&t=2121s) |

## Dokumente

| Dokument | Datum | Abdeckung | Sprungmarken |
| --- | --- | --- | --- |
| [#015 · Daten in Power BI eingeben und speichern? So geht Writeback!](https://www.youtube.com/watch?v=d1RaD9wZRCM) | 2026-10-01 | kernaussagen+zeitstempel | [00:01](https://www.youtube.com/watch?v=d1RaD9wZRCM&t=1s) |
| [Forms + Sharepoint + Powerautomate](https://www.youtube.com/watch?v=kP8YNW1XN_E) | 2025-08-01 | kernaussagen+zeitstempel | [00:00](https://www.youtube.com/watch?v=kP8YNW1XN_E&t=0s) · [01:36](https://www.youtube.com/watch?v=kP8YNW1XN_E&t=96s) · [06:24](https://www.youtube.com/watch?v=kP8YNW1XN_E&t=384s) |
| [Copilot + Power Automate = Gamechanger](https://www.youtube.com/watch?v=_MfM3rhJx58) | 2025-08-01 | nur-zeitstempel | [00:00](https://www.youtube.com/watch?v=_MfM3rhJx58&t=0s) · [01:43](https://www.youtube.com/watch?v=_MfM3rhJx58&t=103s) · [03:16](https://www.youtube.com/watch?v=_MfM3rhJx58&t=196s) |
| [SharePoint direkt in Microsoft Fabric nutzen \| Lakehouse, Direct Lake & Power BI](https://www.youtube.com/watch?v=c-LWoo-O5PQ) | 2026-07-01 | nur-zeitstempel | [00:02](https://www.youtube.com/watch?v=c-LWoo-O5PQ&t=2s) · [02:05](https://www.youtube.com/watch?v=c-LWoo-O5PQ&t=125s) · [15:14](https://www.youtube.com/watch?v=c-LWoo-O5PQ&t=914s) |
| [Excel mit Microsoft Fabric Shortcut Transformation nutzen (inkl. Schema-Mismatch erklärt)](https://www.youtube.com/watch?v=lp8xNX81R2w) | 2026-07-01 | nur-zeitstempel | [00:01](https://www.youtube.com/watch?v=lp8xNX81R2w&t=1s) · [02:02](https://www.youtube.com/watch?v=lp8xNX81R2w&t=122s) · [04:11](https://www.youtube.com/watch?v=lp8xNX81R2w&t=251s) |
| [Microsoft Fabric Time Travel erklärt: Vergangene Daten einfach abfragen](https://www.youtube.com/watch?v=_AxvdCW0ST4) | 2026-07-01 | nur-zeitstempel | [00:01](https://www.youtube.com/watch?v=_AxvdCW0ST4&t=1s) · [02:10](https://www.youtube.com/watch?v=_AxvdCW0ST4&t=130s) |
| [Microsoft Fabric — braucht das wirklich jemand?](https://www.youtube.com/watch?v=mTVeZzshLzE) | — | kernaussagen+zeitstempel | [07:26](https://www.youtube.com/watch?v=mTVeZzshLzE&t=446s) · [08:27](https://www.youtube.com/watch?v=mTVeZzshLzE&t=507s) · [36:01](https://www.youtube.com/watch?v=mTVeZzshLzE&t=2161s) |
| [Microsoft Fabric Shortcut Transformation erklärt: Updates im Praxistest](https://www.youtube.com/watch?v=Z6RZjkn_6lY) | 2026-07-01 | nur-zeitstempel | [00:01](https://www.youtube.com/watch?v=Z6RZjkn_6lY&t=1s) · [02:02](https://www.youtube.com/watch?v=Z6RZjkn_6lY&t=122s) |
| [Daten-WG Special: Power BI vs. Qlik -part2](https://www.youtube.com/watch?v=_Vh5fDfHWz4) | 2025-10-01 | kernaussagen+zeitstempel | [10:27](https://www.youtube.com/watch?v=_Vh5fDfHWz4&t=627s) · [12:08](https://www.youtube.com/watch?v=_Vh5fDfHWz4&t=728s) · [22:02](https://www.youtube.com/watch?v=_Vh5fDfHWz4&t=1322s) |
| [600 SQL-Tabellen in Fabric](https://www.youtube.com/watch?v=RtUiF1J5XEg) | — | kernaussagen+zeitstempel | [02:39](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=159s) · [04:14](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=254s) · [30:51](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=1851s) |
| [Fabric & Power BI Quarterly · 2026-1](https://www.youtube.com/watch?v=TYp5xCAU2AU) | 2026-01-01 | kernaussagen+zeitstempel | [26:42](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=1602s) · [28:14](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=1694s) · [39:14](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=2354s) |
| [Realtalk zu Self Service mit Power BI](https://www.youtube.com/watch?v=27rC2zefFOU) | 2024-02-01 | kernaussagen+zeitstempel | [14:04](https://www.youtube.com/watch?v=27rC2zefFOU&t=844s) |
| [Microsoft Power BI Einführung \| Florian Wiefel \| Hans-Ulrik Harnisch \| M365 Summit Mai 2022](https://www.youtube.com/watch?v=Z8vpSSOmG24) | 2022-06-01 | kernaussagen+zeitstempel | [09:04](https://www.youtube.com/watch?v=Z8vpSSOmG24&t=544s) |
| [Metadaten als Superkraft](https://www.youtube.com/watch?v=UUlPoJOhco8) | — | kernaussagen+zeitstempel | [11:57](https://www.youtube.com/watch?v=UUlPoJOhco8&t=717s) |
| [From Oracle to Empathy](https://www.youtube.com/watch?v=1yuQVABBrNs) | 2025-09-01 | kernaussagen+zeitstempel | [26:42](https://www.youtube.com/watch?v=1yuQVABBrNs&t=1602s) · [42:00](https://www.youtube.com/watch?v=1yuQVABBrNs&t=2520s) |
| [Daten-WG Life-Update \| State of Power BI, Fabric & AI-Tools](https://www.youtube.com/watch?v=d3HdhRe_nK8) | 2026-06-01 | kernaussagen+zeitstempel | [04:47](https://www.youtube.com/watch?v=d3HdhRe_nK8&t=287s) · [08:14](https://www.youtube.com/watch?v=d3HdhRe_nK8&t=494s) |
| [Fabric & Power BI Quarterly · 2026-3](https://www.youtube.com/watch?v=PW6MP-SDmRk) | — | kernaussagen+zeitstempel | [35:11](https://www.youtube.com/watch?v=PW6MP-SDmRk&t=2111s) · [36:35](https://www.youtube.com/watch?v=PW6MP-SDmRk&t=2195s) |
| [Fabric & Power BI Quarterly · 2025 Q3](https://www.youtube.com/watch?v=lZvpCBMKASM) | — | kernaussagen+zeitstempel | [02:08](https://www.youtube.com/watch?v=lZvpCBMKASM&t=128s) · [32:02](https://www.youtube.com/watch?v=lZvpCBMKASM&t=1922s) |
| [Power BI vs. Qlik](https://www.youtube.com/watch?v=vd1r02bj9Qk) | 2026-01-01 | kernaussagen+zeitstempel | [07:12](https://www.youtube.com/watch?v=vd1r02bj9Qk&t=432s) |
| [Daten-WG Thinkers Talk nr.65](https://www.youtube.com/watch?v=Fqt4gP1xB5w) | 2025-07-01 | kernaussagen+zeitstempel | [13:25](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=805s) · [16:45](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=1005s) |
| [BI Thinkers Talk n.74](https://www.youtube.com/watch?v=rWE0gMx7v7I) | 2026-03-01 | kernaussagen+zeitstempel | [55:47](https://www.youtube.com/watch?v=rWE0gMx7v7I&t=3347s) · [1:16:34](https://www.youtube.com/watch?v=rWE0gMx7v7I&t=4594s) |
| [Microsoft Fabric End-to-End](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Aktualit%C3%A4t%20verifizieren) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Wohin%20Shortcuts%20zeigen%20k%C3%B6nnen) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Shortcut-Transformationen%3A%20aus%20Dateien%20werden%20Tabellen) |
| [Power BI von A bis Z](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html) | 2026-05-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Externe%20Tools%20aktivieren) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Was%20nur%20im%20Service%20geht) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Datei-Quellen%20%C2%B7%20CSV%20%C2%B7%20Excel%20%C2%B7%20JSON%20%C2%B7%20Parquet) |
| [BI Thinkers Talk n.72](https://www.youtube.com/watch?v=luk4S4ukKmg) | 2026-01-01 | kernaussagen+zeitstempel | [50:30](https://www.youtube.com/watch?v=luk4S4ukKmg&t=3030s) |
| [Daten-WG Special: Power BI vs. Qlik -part3](https://www.youtube.com/watch?v=iTK3xUd8V5I) | 2025-11-01 | kernaussagen+zeitstempel | [11:37](https://www.youtube.com/watch?v=iTK3xUd8V5I&t=697s) |
| [BI Thinkers Talk nr.64](https://www.youtube.com/watch?v=4VVNDNusq4U) | 2025-07-01 | kernaussagen+zeitstempel | [48:17](https://www.youtube.com/watch?v=4VVNDNusq4U&t=2897s) |
| [Dein erstes Dashboard](https://datenwgknowledgekitchen.com/powerbi_praxis_pfad.html) | 2026-09-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/powerbi_praxis_pfad.html#:~:text=So%20geht%27s) |
| [Power BI Update November 2026](https://www.youtube.com/watch?v=pCtvleKEMxA) | 2026-11-01 | nur-metadaten | — |

## Hinweise

Kernaussagen und Beziehungen sind maschinell erzeugt und nicht redigiert. Heuristische Kanten zählen Erwähnungen, keine Bedeutung. Bei Widersprüchen gilt das Video.

So zitieren: Daten-WG, <Dokumenttitel>, <mm:ss>, <url>

- Wiki-Ansicht: https://datenwgknowledgekitchen.com/wissensgraph/#n=tool%3Asharepoint
- Graph-Sicht: https://datenwgknowledgekitchen.com/wissensgraph/graph.html#n=tool%3Asharepoint&f=tool%3Asharepoint
