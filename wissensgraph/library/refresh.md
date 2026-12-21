---
id: "topic:refresh"
name: "Refresh"
typ: thema
stand: "2026-12-21"
build: "20261221-1811"
zitieren_als: "Daten-WG, <Dokumenttitel>, <mm:ss>, <url>"
dokumente: 57
kernaussagen: 12
mit_kernaussagen: 8
url: "https://datenwgknowledgekitchen.com/wissensgraph/thema/refresh.html"
canonical: "https://datenwgknowledgekitchen.com/wissensgraph/thema/refresh.html"
markdown: "https://datenwgknowledgekitchen.com/wissensgraph/library/refresh.md"
json: "https://datenwgknowledgekitchen.com/wissensgraph/library/refresh.json"
aliase:
  - "Aktualisierung"
  - "Scheduled Refresh"
  - "aktualisieren"
---

# Refresh

Parameter in Web-API-URLs funktionieren nach einem Test auch im Power BI Service; Aktualisierung mit anonymem Zugriff läuft mit dem Modell. (Stand 2026-12) Früher musste man bei dynamischen Zeichenketten in Web-Abfragen Umgehungslösungen mit Parametern bauen, damit die geplante Aktualisierung im Service eingestellt werden konnte. (Stand 2026-12) Beim Auslösen der Datenfunktion liest das semantische Modell offenbar alle Tabellen neu, nicht nur die betroffene, unabhängig vom Speichermodus. (Stand 2025-05)

## Aliase

Aktualisierung, Scheduled Refresh, aktualisieren

## Nachbarthemen

| Thema | Beziehung (Lesart) | Belastbarkeit | Zitat und Quelle | Gemeinsame Segmente |
| --- | --- | --- | --- | --- |
| [Power BI](power-bi.md) | Refresh und Power BI im selben Segment | Heuristik, gezählt |  | 57 |
| [Microsoft Fabric](microsoft-fabric.md) | Refresh und Microsoft Fabric im selben Segment | Heuristik, gezählt |  | 57 |
| [Performance](performance.md) | Refresh und Performance im selben Segment | Heuristik, gezählt |  | 37 |
| [Direct Lake](direct-lake.md) | Refresh und Direct Lake im selben Segment | Heuristik, gezählt |  | 36 |
| [Workspace](workspace.md) | Refresh und Workspace im selben Segment | Heuristik, gezählt |  | 33 |
| [Power Query](power-query.md) | Refresh und Power Query im selben Segment | Heuristik, gezählt |  | 31 |
| [Reporting](reporting.md) | Refresh und Reporting im selben Segment | Heuristik, gezählt |  | 31 |
| [Lakehouse](lakehouse.md) | Refresh und Lakehouse im selben Segment | Heuristik, gezählt |  | 31 |
| [Fabric Capacity](fabric-capacity.md) | Refresh und Fabric Capacity im selben Segment | Heuristik, gezählt |  | 28 |
| [SQL](sql.md) | Refresh und SQL im selben Segment | Heuristik, gezählt |  | 26 |
| [DirectQuery](directquery.md) | Refresh und DirectQuery im selben Segment | Heuristik, gezählt |  | 26 |
| [Visualisierung](visualisierung.md) | Refresh und Visualisierung im selben Segment | Heuristik, gezählt |  | 24 |
| [DAX](dax.md) | Refresh und DAX im selben Segment | Heuristik, gezählt |  | 22 |
| [Power BI Desktop](power-bi-desktop.md) | Refresh und Power BI Desktop im selben Segment | Heuristik, gezählt |  | 21 |
| [Warehouse](warehouse.md) | Refresh und Warehouse im selben Segment | Heuristik, gezählt |  | 20 |

## Kernaussagen

Alle Aussagen sind automatisch aus dem Transkript extrahiert und nicht redaktionell geprüft. „Stelle“ sagt, wie genau der Sprung sitzt: auf die Sekunde (im Transkript wiedergefunden) oder Abschnittsanfang (bis zu drei Minuten vor der Aussage).

| Typ | Dokument | Stand | Zeit | Stelle | Aussage | Beleg |
| --- | --- | --- | --- | --- | --- | --- |
| Fakt | Power BI Update Dezember 2026 | 2026-12 | 03:25 | auf die Sekunde | Parameter in Web-API-URLs funktionieren nach einem Test auch im Power BI Service; Aktualisierung mit anonymem Zugriff läuft mit dem Modell. | [▶](https://www.youtube.com/watch?v=J5icBryGz8w&t=205s) |
| Fakt | Power BI Update Dezember 2026 | 2026-12 | 03:59 | auf die Sekunde | Früher musste man bei dynamischen Zeichenketten in Web-Abfragen Umgehungslösungen mit Parametern bauen, damit die geplante Aktualisierung im Service eingestellt werden konnte. | [▶](https://www.youtube.com/watch?v=J5icBryGz8w&t=239s) |
| Warnung | 27 Jahre in 10 Minuten - Peter Gluchowski beim Daten-WG Offsite | 2026-05 | 02:32 | auf die Sekunde | Executive Information Systems der späten 1980er-Jahre boten zwar bunte, innovative Oberflächen, hatten aber keinen Mechanismus zur laufenden Datenaktualisierung, wodurch die Daten nach drei bis fünf Wochen veraltet waren. | [▶](https://www.youtube.com/watch?v=dKA-38gRD8Q&t=152s) |
| Fakt | BI Thinkers Talk nr.75 | 2026-04 | 45:13 | auf die Sekunde | Der Fixer erlaubt es, einzelne Tabellen oder Partitionen eines Semantic Models gezielt zu aktualisieren, statt das gesamte Modell neu zu laden. | [▶](https://www.youtube.com/watch?v=BQdSo6ZnmKY&t=2713s) |
| Meinung | BI Thinkers Talk nr.69 | 2025-11 | 48:10 | auf die Sekunde | Ein Refresh-Button mit Translytical Task Flows ist für den Sprecher der wichtigste Use Case und wird als sauberer als Power Automate empfunden, auch aus Lizenzgründen. | [▶](https://www.youtube.com/watch?v=r416vanitYw&t=2890s) |
| Fakt | BI Thinkers Talk nr.69 | 2025-11 | 51:51 | auf die Sekunde | Der Refresh-Button aktualisiert in Power BI Desktop Modell und Report, nach der Veröffentlichung im Service dagegen nur den Report. | [▶](https://www.youtube.com/watch?v=r416vanitYw&t=3111s) |
| Fakt | BI Thinkers Talk nr.69 | 2025-11 | 52:39 | auf die Sekunde | Im Service muss der Modell-Refresh im Task Flow per Python-Funktion eingebaut werden, weil eine leere Funktion nur in Desktop funktioniert. | [▶](https://www.youtube.com/watch?v=r416vanitYw&t=3159s) |
| Empfehlung | Daten-WG Special: Power BI vs. Qlik -part2 | 2025-10 | 15:56 | auf die Sekunde | Für den Regelbetrieb lohnt sich das Laden des ganzen Ordners, auch wenn Kopieren und Umbenennen je Jahr in diesem Einzelfall schneller wäre. | [▶](https://www.youtube.com/watch?v=_Vh5fDfHWz4&t=956s) |
| Fakt | BI Thinkers Talk nr.67 | 2025-09 | 05:09 | auf die Sekunde | Beim separaten Hochladen des semantischen Modells über die Fabric-Erweiterung werden die Daten nicht mitübertragen, sodass der Refresh anschließend im Power-BI-Service erfolgen muss. | [▶](https://www.youtube.com/watch?v=G8s96sHUHac&t=309s) |
| Fakt | BI Thinkers Talk Nr.62 | 2025-05 | 1:01:23 | auf die Sekunde | Beim Auslösen der Datenfunktion liest das semantische Modell offenbar alle Tabellen neu, nicht nur die betroffene, unabhängig vom Speichermodus. | [▶](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=3683s) |
| Meinung | BI Thinkers Talk Nr.62 | 2025-05 | 1:02:31 | auf die Sekunde | Bei Direct Lake fällt die Aktualisierung des semantischen Modells nach dem Schreiben kaum auf, weil kein spürbarer Refresh-Vorgang nötig ist. | [▶](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=3751s) |
| Warnung | Fabric & Power BI Quarterly · 2025 Q3 |  | 38:17 | auf die Sekunde | Bei Translytical-Writeback in ein grosses Import-Modell mit aktiviertem Haken fuer automatische Aktualisierung nach dem Schreiben kann der Refresh eine Viertelstunde dauern. | [▶](https://www.youtube.com/watch?v=lZvpCBMKASM&t=2297s) |

## Dokumente

| Dokument | Datum | Abdeckung | Sprungmarken |
| --- | --- | --- | --- |
| [#010 · Import vs. DirectQuery vs. Direct Lake — was ist schneller?](https://www.youtube.com/watch?v=9u9YbdMUU-s) | 2026-09-01 | nur-zeitstempel | [00:00](https://www.youtube.com/watch?v=9u9YbdMUU-s&t=0s) |
| [Power BI Update Dezember 2026](https://www.youtube.com/watch?v=J5icBryGz8w) | 2026-12-01 | kernaussagen+zeitstempel | [03:21](https://www.youtube.com/watch?v=J5icBryGz8w&t=201s) · [05:31](https://www.youtube.com/watch?v=J5icBryGz8w&t=331s) · [07:09](https://www.youtube.com/watch?v=J5icBryGz8w&t=429s) |
| [Microsoft Fabric Shortcut Transformation erklärt: Updates im Praxistest](https://www.youtube.com/watch?v=Z6RZjkn_6lY) | 2026-07-01 | nur-zeitstempel | [03:04](https://www.youtube.com/watch?v=Z6RZjkn_6lY&t=184s) · [04:09](https://www.youtube.com/watch?v=Z6RZjkn_6lY&t=249s) |
| [Daten-WG Thinkers Talk nr.65](https://www.youtube.com/watch?v=Fqt4gP1xB5w) | 2025-07-01 | kernaussagen+zeitstempel | [23:04](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=1384s) · [49:14](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=2954s) · [57:10](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=3430s) |
| [Power BI Update Juni 2025](https://www.youtube.com/watch?v=LnNoXBIG7Lc) | 2025-06-01 | nur-zeitstempel | [01:45](https://www.youtube.com/watch?v=LnNoXBIG7Lc&t=105s) |
| [BI Thinkers Talk Nr.62](https://www.youtube.com/watch?v=Wwvhv8WA2Qc) | 2025-05-01 | kernaussagen+zeitstempel | [46:07](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=2767s) · [1:00:53](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=3653s) · [1:02:29](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=3749s) |
| [Aus 126 Folgen wird ein Wissensgraph](https://datenwgknowledgekitchen.com/wissensgraph-aus-transkripten.html) | 2026-09-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/wissensgraph-aus-transkripten.html#:~:text=Was%20die%20Heuristik%20schon%20kann%2C%20bevor%20ein%20Modell%20dran%20ist) · [Abschnitt](https://datenwgknowledgekitchen.com/wissensgraph-aus-transkripten.html#:~:text=Und%20wo%20das%20Modell%20dazukommt) |
| [Power BI Update September 2025](https://www.youtube.com/watch?v=6gQiIbyhWEc) | 2025-09-01 | nur-zeitstempel | [03:49](https://www.youtube.com/watch?v=6gQiIbyhWEc&t=229s) · [04:48](https://www.youtube.com/watch?v=6gQiIbyhWEc&t=288s) |
| [KitchenCoach: Power BI lernen mit deinen eigenen Daten](https://datenwgknowledgekitchen.com/kitchencoach.html) | 2026-12-04 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/kitchencoach.html) |
| [KitchenCoach: Learn Power BI with your own data](https://datenwgknowledgekitchen.com/kitchencoach_en.html) | 2026-12-04 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/kitchencoach_en.html) |
| [dwg cli: Fabric App und Power-BI-Bericht aus einer App-Spec](https://datenwgknowledgekitchen.com/dwg-cli.html) | 2026-12-09 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/dwg-cli.html#:~:text=1%20%C2%B7%20Plugin%20f%C3%BCr%20Claude%20Code) · [Abschnitt](https://datenwgknowledgekitchen.com/dwg-cli.html#:~:text=F%C3%BCnf%20h%C3%A4ufige%20F%C3%A4lle) |
| [Fabric App Toolchain](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette_en.html) | 2026-11-27 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette_en.html#:~:text=Tools) |
| [Fabric-App-Werkzeugkette](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette.html) | 2026-11-27 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette.html#:~:text=Werkzeuge) |
| [Power BI Update August 2025](https://www.youtube.com/watch?v=jTXo4aEr07o) | 2025-08-01 | nur-zeitstempel | [03:53](https://www.youtube.com/watch?v=jTXo4aEr07o&t=233s) |
| [Power BI von A bis Z](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html) | 2026-05-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Was%20nur%20im%20Service%20geht) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Refresh-Zeiten) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Publish%20und%20ersten%20Refresh%20abwarten) |
| [SharePoint direkt in Microsoft Fabric nutzen \| Lakehouse, Direct Lake & Power BI](https://www.youtube.com/watch?v=c-LWoo-O5PQ) | 2026-07-01 | nur-zeitstempel | [08:20](https://www.youtube.com/watch?v=c-LWoo-O5PQ&t=500s) · [16:12](https://www.youtube.com/watch?v=c-LWoo-O5PQ&t=972s) |
| [Microsoft Fabric End-to-End](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Aktualit%C3%A4t%20verifizieren) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=03%20%C2%B7%20Semantische%20Modelle%20%26%20%2ADirect%20Lake%2A) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Was%20den%20Fallback%20ausl%C3%B6st%20%28nur%20Direct%20Lake%20on%20SQL%29) |
| [Gaming + Real-Time-Analytics in Fabric = Fun-o-Meter @ Fabric Meetup](https://www.youtube.com/watch?v=BDnwlOqRElY) | 2025-06-01 | kernaussagen+zeitstempel | [22:30](https://www.youtube.com/watch?v=BDnwlOqRElY&t=1350s) · [24:07](https://www.youtube.com/watch?v=BDnwlOqRElY&t=1447s) · [35:52](https://www.youtube.com/watch?v=BDnwlOqRElY&t=2152s) |
| [BI Thinkers Talk nr.75](https://www.youtube.com/watch?v=BQdSo6ZnmKY) | 2026-04-01 | kernaussagen+zeitstempel | [25:18](https://www.youtube.com/watch?v=BQdSo6ZnmKY&t=1518s) · [26:50](https://www.youtube.com/watch?v=BQdSo6ZnmKY&t=1610s) · [44:31](https://www.youtube.com/watch?v=BQdSo6ZnmKY&t=2671s) |
| [Microsoft Fabric — braucht das wirklich jemand?](https://www.youtube.com/watch?v=mTVeZzshLzE) | — | kernaussagen+zeitstempel | [10:01](https://www.youtube.com/watch?v=mTVeZzshLzE&t=601s) · [13:17](https://www.youtube.com/watch?v=mTVeZzshLzE&t=797s) · [21:24](https://www.youtube.com/watch?v=mTVeZzshLzE&t=1284s) |
| [Fabric & Power BI Quarterly \| 2025 Q2](https://www.youtube.com/watch?v=lAh9ajR2Nrw) | 2025-04-01 | kernaussagen+zeitstempel | [10:33](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=633s) · [12:06](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=726s) · [19:44](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=1184s) |
| [Zwei Zeilen, und Claude baut Bericht und App: dwg als Plugin für Claude Code](https://datenwgknowledgekitchen.com/dwg-plugin-post.html) | 2026-12-11 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/dwg-plugin-post.html#:~:text=Die%20Werkzeugkette) |
| [Open Mirroring in Microsoft Fabric – Daten replizieren ohne ETL \| Fabric Tutorial](https://www.youtube.com/watch?v=7j34Ndng0Os) | 2026-01-01 | kernaussagen+zeitstempel | [00:51](https://www.youtube.com/watch?v=7j34Ndng0Os&t=51s) |
| [TMDL Magie: Multi Parameter Tabelle - Feldparameter Next Level! \| Power BI Tutorial](https://www.youtube.com/watch?v=sShNdgnHjr4) | 2025-10-01 | nur-zeitstempel | [06:42](https://www.youtube.com/watch?v=sShNdgnHjr4&t=402s) |
| [Fabric & Power BI Quarterly · 2025 Q4](https://www.youtube.com/watch?v=9TsHkV8sIRo) | — | kernaussagen+zeitstempel | [12:22](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=742s) · [17:15](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=1035s) · [29:00](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=1740s) |
| [BI Thinkers Talk nr.69](https://www.youtube.com/watch?v=r416vanitYw) | 2025-11-01 | kernaussagen+zeitstempel | [47:43](https://www.youtube.com/watch?v=r416vanitYw&t=2863s) · [50:55](https://www.youtube.com/watch?v=r416vanitYw&t=3055s) · [52:27](https://www.youtube.com/watch?v=r416vanitYw&t=3147s) |
| [Power BI Update März 2026](https://www.youtube.com/watch?v=ASwcPvbMRZc) | 2026-03-01 | kernaussagen+zeitstempel | [00:42](https://www.youtube.com/watch?v=ASwcPvbMRZc&t=42s) |
| [Daten-WG Deep Dive Financial Reporting](https://www.youtube.com/watch?v=TYmKrreMO3I) | 2025-05-01 | kernaussagen+zeitstempel | [30:38](https://www.youtube.com/watch?v=TYmKrreMO3I&t=1838s) · [52:11](https://www.youtube.com/watch?v=TYmKrreMO3I&t=3131s) · [55:24](https://www.youtube.com/watch?v=TYmKrreMO3I&t=3324s) |
| [Daten-WG BI Thinkers Talk nr.66](https://www.youtube.com/watch?v=DQENmzAkNqw) | 2025-08-01 | kernaussagen+zeitstempel | [52:17](https://www.youtube.com/watch?v=DQENmzAkNqw&t=3137s) · [53:48](https://www.youtube.com/watch?v=DQENmzAkNqw&t=3228s) · [55:34](https://www.youtube.com/watch?v=DQENmzAkNqw&t=3334s) |
| [MockupKitchen](https://datenwgknowledgekitchen.com/mockup-kitchen.html) | 2026-09-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/mockup-kitchen.html#:~:text=Datenmodell) |
| [IBCS-Berichte in Power BI: Standard statt Bauchgefühl](https://datenwgknowledgekitchen.com/blog/ibcs-reporting-power-bi.md) | 2026-09-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/blog/ibcs-reporting-power-bi.md#:~:text=Die%20Extras%2C%20die%20den%20Berichtsalltag%20tragen) |
| [Power BI Update Mai 2025](https://www.youtube.com/watch?v=zkfdfc5fo-E) | 2025-05-01 | nur-zeitstempel | [09:19](https://www.youtube.com/watch?v=zkfdfc5fo-E&t=559s) |
| [How I started to build custom visuals](https://datenwgknowledgekitchen.com/sessions/how-i-started-to-build-custom-visuals.html) | 2026-09-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/sessions/how-i-started-to-build-custom-visuals.html#:~:text=Ein%20Chart%2C%20komplette%20Abweichungs-Story) |
| [Fabric & Power BI Quarterly · 2025 Q3](https://www.youtube.com/watch?v=lZvpCBMKASM) | — | kernaussagen+zeitstempel | [36:51](https://www.youtube.com/watch?v=lZvpCBMKASM&t=2211s) · [40:30](https://www.youtube.com/watch?v=lZvpCBMKASM&t=2430s) |
| [Fabric & Power BI Quarterly · 2026-1](https://www.youtube.com/watch?v=TYp5xCAU2AU) | 2026-01-01 | kernaussagen+zeitstempel | [18:20](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=1100s) · [22:30](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=1350s) |
| [The Day After Tomorrow – Nach der Einführung geht es erst richtig los \| Power BI Summit 2023](https://www.youtube.com/watch?v=KwySyTxW_EI) | 2023-03-01 | kernaussagen+zeitstempel | [42:08](https://www.youtube.com/watch?v=KwySyTxW_EI&t=2528s) |
| [Daten-WG Special: Power BI vs. Qlik -part2](https://www.youtube.com/watch?v=_Vh5fDfHWz4) | 2025-10-01 | kernaussagen+zeitstempel | [13:48](https://www.youtube.com/watch?v=_Vh5fDfHWz4&t=828s) · [54:26](https://www.youtube.com/watch?v=_Vh5fDfHWz4&t=3266s) |
| [BI Thinkers Talk nr.67](https://www.youtube.com/watch?v=G8s96sHUHac) | 2025-09-01 | kernaussagen+zeitstempel | [04:56](https://www.youtube.com/watch?v=G8s96sHUHac&t=296s) · [49:24](https://www.youtube.com/watch?v=G8s96sHUHac&t=2964s) |
| [Data Binning and Lorenz Curve in DAX \| Alberto Ferrari & Michael Tenner, Berlin Power BI User Group](https://www.youtube.com/watch?v=183uLZ3GYDo) | 2023-01-01 | kernaussagen+zeitstempel | [10:02](https://www.youtube.com/watch?v=183uLZ3GYDo&t=602s) · [11:33](https://www.youtube.com/watch?v=183uLZ3GYDo&t=693s) |
| [Denken in Tabellen](https://www.youtube.com/watch?v=hbUYMyqb6r8) | 2026-01-01 | kernaussagen+zeitstempel | [10:21](https://www.youtube.com/watch?v=hbUYMyqb6r8&t=621s) |

40 von 57 angezeigt, vollständige Liste in der JSON-Datei (https://datenwgknowledgekitchen.com/wissensgraph/library/refresh.json).

## Hinweise

Kernaussagen und Beziehungen sind maschinell erzeugt und nicht redigiert. Heuristische Kanten zählen Erwähnungen, keine Bedeutung. Bei Widersprüchen gilt das Video.

So zitieren: Daten-WG, <Dokumenttitel>, <mm:ss>, <url>

- Wiki-Ansicht: https://datenwgknowledgekitchen.com/wissensgraph/#n=topic%3Arefresh
- Graph-Sicht: https://datenwgknowledgekitchen.com/wissensgraph/graph.html#n=topic%3Arefresh&f=topic%3Arefresh
