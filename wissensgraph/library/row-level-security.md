---
id: "topic:row-level-security"
name: "Row-Level Security"
typ: thema
stand: "2026-12-22"
build: "20261222-1840"
zitieren_als: "Daten-WG, <Dokumenttitel>, <mm:ss>, <url>"
dokumente: 21
kernaussagen: 19
mit_kernaussagen: 9
url: "https://datenwgknowledgekitchen.com/wissensgraph/thema/row-level-security.html"
canonical: "https://datenwgknowledgekitchen.com/wissensgraph/thema/row-level-security.html"
markdown: "https://datenwgknowledgekitchen.com/wissensgraph/library/row-level-security.md"
json: "https://datenwgknowledgekitchen.com/wissensgraph/library/row-level-security.json"
aliase:
  - "RLS"
  - "Zeilenebene"
  - "Row Level Security"
  - "Berechtigungen"
---

# Row-Level Security

OneLake Security soll als zentrale Policy Engine Spalten-, Row-Level- und dynamische Tabellenebenen-Sicherheit über Lakehouse, Warehouse und Power BI hinweg abdecken. (Stand 2025-04) Row-Level Security wird sowohl von Copilot als auch vom Explore-Feature respektiert, im Unterschied zu einer reinen Security-by-Obscurity durch versteckte Tabellen. (Stand 2026-03) Object Level Security erlaubt neben Row Level Security, ganze Tabellen auszublenden. (Stand 2025-06)

## Aliase

RLS, Zeilenebene, Row Level Security, Berechtigungen

## Nachbarthemen

| Thema | Beziehung (Lesart) | Belastbarkeit | Zitat und Quelle | Gemeinsame Segmente |
| --- | --- | --- | --- | --- |
| [Direct Lake](direct-lake.md) | Row-Level Security gegensatz Direct Lake | automatisch extrahiert, Quellenstelle vorhanden | „dann sag mal tschüss zu Direct Lake. Das ist gerade aus dem Fenster“ (600 SQL-Tabellen in Fabric) | 19 |
| [Field Parameters](field-parameters.md) | Row-Level Security setzt-voraus Field Parameters | automatisch extrahiert, Quellenstelle vorhanden | „nutzt dann hier die Field Parameter, um das ganze Thema zu umgehen“ (BI Thinkers Talk nr.64, 2025-07) | 0 |
| [Sicherheit](sicherheit.md) | Row-Level Security und Sicherheit im selben Segment | Heuristik, gezählt |  | 46 |
| [Reporting](reporting.md) | Row-Level Security und Reporting im selben Segment | Heuristik, gezählt |  | 41 |
| [Microsoft Fabric](microsoft-fabric.md) | Row-Level Security und Microsoft Fabric im selben Segment | Heuristik, gezählt |  | 38 |
| [Power BI](power-bi.md) | Row-Level Security und Power BI im selben Segment | Heuristik, gezählt |  | 35 |
| [Workspace](workspace.md) | Row-Level Security und Workspace im selben Segment | Heuristik, gezählt |  | 25 |
| [OneLake](onelake.md) | Row-Level Security und OneLake im selben Segment | Heuristik, gezählt |  | 21 |
| [DAX](dax.md) | Row-Level Security und DAX im selben Segment | Heuristik, gezählt |  | 20 |
| [Performance](performance.md) | Row-Level Security und Performance im selben Segment | Heuristik, gezählt |  | 19 |
| [Lakehouse](lakehouse.md) | Row-Level Security und Lakehouse im selben Segment | Heuristik, gezählt |  | 18 |
| [Visualisierung](visualisierung.md) | Row-Level Security und Visualisierung im selben Segment | Heuristik, gezählt |  | 17 |
| [Governance](governance.md) | Row-Level Security und Governance im selben Segment | Heuristik, gezählt |  | 17 |
| [SQL](sql.md) | Row-Level Security und SQL im selben Segment | Heuristik, gezählt |  | 16 |
| [Lizenzen](lizenzen.md) | Row-Level Security und Lizenzen im selben Segment | Heuristik, gezählt |  | 16 |

## Kernaussagen

Alle Aussagen sind automatisch aus dem Transkript extrahiert und nicht redaktionell geprüft. „Stelle“ sagt, wie genau der Sprung sitzt: auf die Sekunde (im Transkript wiedergefunden) oder Abschnittsanfang (bis zu drei Minuten vor der Aussage).

| Typ | Dokument | Stand | Zeit | Stelle | Aussage | Beleg |
| --- | --- | --- | --- | --- | --- | --- |
| Warnung | BI Thinkers Talk nr.75 | 2026-04 | 42:46 | auf die Sekunde | Perspektiven in Analysis Services und Power BI bilden keine echte Sicherheitsgrenze ab, sodass Nutzer trotz eingeschränkter Perspektive weiterhin das komplette zugrunde liegende Modell nutzen können. | [▶](https://www.youtube.com/watch?v=BQdSo6ZnmKY&t=2566s) |
| Fakt | Fabric Planning unboxing | 2026-03 | 21:51 | auf die Sekunde | Row-Level Security für Planning-Objekte greift über das zugrunde liegende Semantic Model, das für den Zugriff genutzt wird. | [▶](https://www.youtube.com/watch?v=xCzKEIB4W5I&t=1311s) |
| Warnung | BI Thinkers Talk n.74 | 2026-03 | 25:38 | auf die Sekunde | Das Explore-Feature ist nicht an die Build-Permission gekoppelt, sodass darüber Inhalte aus dem semantischen Modell zugänglich sein können, die im Bericht selbst nicht sichtbar sind. | [▶](https://www.youtube.com/watch?v=rWE0gMx7v7I&t=1538s) |
| Fakt | BI Thinkers Talk n.74 | 2026-03 | 26:43 | auf die Sekunde | Row-Level Security wird sowohl von Copilot als auch vom Explore-Feature respektiert, im Unterschied zu einer reinen Security-by-Obscurity durch versteckte Tabellen. | [▶](https://www.youtube.com/watch?v=rWE0gMx7v7I&t=1603s) |
| Fakt | Fabric & Power BI Quarterly · 2026-1 | 2026-01 | 21:50 | auf die Sekunde | Row-Level Security und Column-Level Security funktionieren inzwischen auch für gespiegelte (mirrored) Objekte. | [▶](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=1310s) |
| Warnung | Daten-WG BI Thinkers Talk nr.66 | 2025-08 | 19:07 | auf die Sekunde | Werden Platzhalternamen im Referenzmodell nicht sorgfältig gewählt, besteht das Risiko einer Art Power-BI-Code-Injection über eingeschleuste JSON- oder RLS-Inhalte. | [▶](https://www.youtube.com/watch?v=DQENmzAkNqw&t=1147s) |
| Fakt | Daten-WG BI Thinkers Talk nr.66 | 2025-08 | 19:28 | auf die Sekunde | Die Manipulation über die Berichtsdatei betrifft nur das Frontend und kann nur sichtbar machen, was im Modell bereits vorhanden, aber schlecht verborgen ist. | [▶](https://www.youtube.com/watch?v=DQENmzAkNqw&t=1168s) |
| Fakt | BI Thinkers Talk nr.63 | 2025-06 | 43:08 | auf die Sekunde | Object Level Security erlaubt neben Row Level Security, ganze Tabellen auszublenden. | [▶](https://www.youtube.com/watch?v=9VX4-lLa0EI&t=2588s) |
| Fakt | BI Thinkers Talk nr.63 | 2025-06 | 43:48 | auf die Sekunde | Für Object Level Security gibt es in Power BI Desktop keine Oberfläche, deshalb wird der Tabular Editor genutzt. | [▶](https://www.youtube.com/watch?v=9VX4-lLa0EI&t=2628s) |
| Fakt | BI Thinkers Talk nr.63 | 2025-06 | 45:04 | auf die Sekunde | Die OLS-Tabellenberechtigung lässt sich für Tabellen und Spalten setzen, für Measures findet man diese Einstellung nicht. | [▶](https://www.youtube.com/watch?v=9VX4-lLa0EI&t=2704s) |
| Fakt | BI Thinkers Talk nr.63 | 2025-06 | 47:08 | auf die Sekunde | Verweist ein Measure auf eine per OLS ausgeblendete Tabelle, erscheint in der Rollenansicht eine Fehlermeldung, dass das Measure nicht gefunden wird. | [▶](https://www.youtube.com/watch?v=9VX4-lLa0EI&t=2828s) |
| Fakt | BI Thinkers Talk nr.63 | 2025-06 | 51:47 | auf die Sekunde | OLS nimmt nicht Zeilen, sondern Struktur wie Tabellen oder Spalten aus dem Modell. | [▶](https://www.youtube.com/watch?v=9VX4-lLa0EI&t=3107s) |
| Empfehlung | BI Thinkers Talk nr.63 | 2025-06 | 56:09 | auf die Sekunde | Ein Eintrag im Feldparameter lässt sich per Rollenfilter ausblenden, was als eleganter Fallback für OLS dient. | [▶](https://www.youtube.com/watch?v=9VX4-lLa0EI&t=3369s) |
| Meinung | Fabric & Power BI Quarterly \| 2025 Q2 | 2025-04 | 11:02 | auf die Sekunde | Der aktuelle Preview-Stand der Composite Models über mehrere Lakehäuser verhält sich eher wie ein Import Mode ohne lange Ladezeiten, weil eigene Measures, Beziehungen und Row-Level Security noch fehlen. | [▶](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=662s) |
| Meinung | Fabric & Power BI Quarterly \| 2025 Q2 | 2025-04 | 12:05 | auf die Sekunde | Echte Composite Models werden erst mit der angekündigten OneLake Security möglich, weil dann Berechtigungen aus verschiedenen Quellen mitgezogen werden können. | [▶](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=725s) |
| Fakt | Fabric & Power BI Quarterly \| 2025 Q2 | 2025-04 | 18:44 | auf die Sekunde | OneLake Security soll als zentrale Policy Engine Spalten-, Row-Level- und dynamische Tabellenebenen-Sicherheit über Lakehouse, Warehouse und Power BI hinweg abdecken. | [▶](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=1124s) |
| Fakt | 600 SQL-Tabellen in Fabric |  | 22:42 | auf die Sekunde | Für Row-Level-Security-Anforderungen im Import Mode wurden Warehouse-Views statt vollem Lake-House-Zugriff verwendet, was sich als performanter erwies als eine Notebook-Kopie. | [▶](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=1362s) |
| Warnung | 600 SQL-Tabellen in Fabric |  | 24:57 | auf die Sekunde | Wenn Views im Warehouse oder Predicate Functions für Security genutzt werden, ist Direct Lake danach nicht mehr nutzbar. | [▶](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=1497s) |
| Warnung | Fabric & Power BI Quarterly · 2026-2 |  | 32:14 | auf die Sekunde | Komplexere Sicherheitsszenarien wie dynamische Row-Level Security und Dynamic Data Masking fehlen in OneLake Security noch und stehen auf der Roadmap. | [▶](https://www.youtube.com/watch?v=pTTYySb0Cyg&t=1934s) |

## Dokumente

| Dokument | Datum | Abdeckung | Sprungmarken |
| --- | --- | --- | --- |
| [Microsoft Fabric End-to-End](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Grenzen%2C%20die%20man%20kennen%20muss) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Governance-Perspektive) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Snippet%20%C2%B7%20View%20f%C3%BCr%20Ad-hoc-Analysen) |
| [fabscan · Governance checks for Fabric Apps](https://datenwgknowledgekitchen.com/fabscan_en.html) | 2026-12-01 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabscan_en.html) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan_en.html#:~:text=Five%20questions%20instead%20of%20one%20score) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan_en.html#:~:text=What%20fabscan%20does%20not%20do) |
| [Power BI von A bis Z](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html) | 2026-05-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=09%20%C2%B7%20Row-Level%20Security%20%2A%C2%B7%20RLS%2A) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=3.%20Bidirektional%20sparsam) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Weiter%20vertiefen%20%C2%B7%20Sicherheit%20im%20Bericht%20vs.%20im%20Modell) |
| [Power BI Update Juli 2025](https://www.youtube.com/watch?v=TkxwcAyBGUM) | 2025-07-01 | nur-zeitstempel | [02:07](https://www.youtube.com/watch?v=TkxwcAyBGUM&t=127s) |
| [Fabric & Power BI Quarterly \| 2025 Q2](https://www.youtube.com/watch?v=lAh9ajR2Nrw) | 2025-04-01 | kernaussagen+zeitstempel | [10:33](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=633s) · [12:06](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=726s) · [15:50](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=950s) |
| [Sankey trifft IBCS-Wasserfall](https://datenwgknowledgekitchen.com/sankey-wasserfall-post.html) | 2026-10-29 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/sankey-wasserfall-post.html#:~:text=Warum%20das%20im%20Controlling%20%2Aeine%20echte%20Alternative%2A%20ist) |
| [Sankey meets the IBCS waterfall](https://datenwgknowledgekitchen.com/sankey-wasserfall-post_en.html) | 2026-10-29 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/sankey-wasserfall-post_en.html#:~:text=Why%20this%20is%20%2Aa%20real%20alternative%2A%20in%20controlling) |
| [So hackst du einen Power BI Bericht \| Power BI Tutorial](https://www.youtube.com/watch?v=GKLxM3317Xk) | 2025-09-01 | nur-zeitstempel | [02:17](https://www.youtube.com/watch?v=GKLxM3317Xk&t=137s) |
| [A Playbook for Generating IBCS-Inspired Reproducible Fabric Apps](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de) | 2026-12-05 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de#:~:text=Wochen%2C%20nicht%20Tage) · [Abschnitt](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de#:~:text=Der%20Pr%C3%BCfer%20%C3%BCber%20den%20Code%2C%20der%20zehn%20Minuten%20alt%20ist) · [Abschnitt](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de#:~:text=Das%20Modell%20beantwortet%20die%20Fragen.%20Die%20App%20zeichnet%20sie%20nur.) |
| [fabscan: Governance-Prüfung für Fabric Apps](https://datenwgknowledgekitchen.com/fabscan.html) | 2026-12-01 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabscan.html#:~:text=F%C3%BCnf%20Fragen%20statt%20einer%20Note) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan.html#:~:text=Was%20fabscan%20nicht%20tut) |
| [BI Thinkers Talk n.74](https://www.youtube.com/watch?v=rWE0gMx7v7I) | 2026-03-01 | kernaussagen+zeitstempel | [24:19](https://www.youtube.com/watch?v=rWE0gMx7v7I&t=1459s) · [25:56](https://www.youtube.com/watch?v=rWE0gMx7v7I&t=1556s) · [27:27](https://www.youtube.com/watch?v=rWE0gMx7v7I&t=1647s) |
| [BI Thinkers Talk nr.63](https://www.youtube.com/watch?v=9VX4-lLa0EI) | 2025-06-01 | kernaussagen+zeitstempel | [42:15](https://www.youtube.com/watch?v=9VX4-lLa0EI&t=2535s) · [50:27](https://www.youtube.com/watch?v=9VX4-lLa0EI&t=3027s) |
| [Daten-WG BI Thinkers Talk nr.66](https://www.youtube.com/watch?v=DQENmzAkNqw) | 2025-08-01 | kernaussagen+zeitstempel | [17:48](https://www.youtube.com/watch?v=DQENmzAkNqw&t=1068s) · [30:50](https://www.youtube.com/watch?v=DQENmzAkNqw&t=1850s) |
| [BI Thinkers Talk nr.82](https://www.youtube.com/watch?v=xVdorwCzKI8) | 2026-09-01 | kernaussagen+zeitstempel | [33:12](https://www.youtube.com/watch?v=xVdorwCzKI8&t=1992s) · [43:18](https://www.youtube.com/watch?v=xVdorwCzKI8&t=2598s) |
| [600 SQL-Tabellen in Fabric](https://www.youtube.com/watch?v=RtUiF1J5XEg) | — | kernaussagen+zeitstempel | [21:17](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=1277s) |
| [Fabric & Power BI Quarterly · 2026-1](https://www.youtube.com/watch?v=TYp5xCAU2AU) | 2026-01-01 | kernaussagen+zeitstempel | [20:50](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=1250s) |
| [BI Thinkers Talk nr.80](https://www.youtube.com/watch?v=tXBcz_b1PQc) | 2026-07-01 | kernaussagen+zeitstempel | [14:26](https://www.youtube.com/watch?v=tXBcz_b1PQc&t=866s) |
| [Daten-WG Thinkers Talk n61](https://www.youtube.com/watch?v=KMk1k5uCLZU) | 2025-04-01 | kernaussagen+zeitstempel | [18:53](https://www.youtube.com/watch?v=KMk1k5uCLZU&t=1133s) |
| [Fabric Planning unboxing](https://www.youtube.com/watch?v=xCzKEIB4W5I) | 2026-03-01 | kernaussagen+zeitstempel | [1:18:48](https://www.youtube.com/watch?v=xCzKEIB4W5I&t=4728s) |
| [P&L Statement byDatenWG: Doku](https://datenwgknowledgekitchen.com/pnl-doku.html) | 2026-10-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/pnl-doku.html#:~:text=Skala%20per%20Measure%20%281.10%29) |
| [P&L Statement byDatenWG — Documentation](https://datenwgknowledgekitchen.com/pnl-doku_en.html) | 2026-10-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/pnl-doku_en.html#:~:text=Scale%20from%20a%20measure%20%281.10%29) |

## Hinweise

Kernaussagen und Beziehungen sind maschinell erzeugt und nicht redigiert. Heuristische Kanten zählen Erwähnungen, keine Bedeutung. Bei Widersprüchen gilt das Video.

So zitieren: Daten-WG, <Dokumenttitel>, <mm:ss>, <url>

- Wiki-Ansicht: https://datenwgknowledgekitchen.com/wissensgraph/#n=topic%3Arow-level-security
- Graph-Sicht: https://datenwgknowledgekitchen.com/wissensgraph/graph.html#n=topic%3Arow-level-security&f=topic%3Arow-level-security
