---
id: "topic:sternschema"
name: "Sternschema"
typ: thema
stand: "2026-12-21"
build: "20261221-1535"
zitieren_als: "Daten-WG, <Dokumenttitel>, <mm:ss>, <url>"
dokumente: 44
kernaussagen: 56
mit_kernaussagen: 21
url: "https://datenwgknowledgekitchen.com/wissensgraph/thema/sternschema.html"
canonical: "https://datenwgknowledgekitchen.com/wissensgraph/thema/sternschema.html"
markdown: "https://datenwgknowledgekitchen.com/wissensgraph/library/sternschema.md"
json: "https://datenwgknowledgekitchen.com/wissensgraph/library/sternschema.json"
aliase:
  - "Star Schema"
  - "Faktentabelle"
  - "Dimensionstabelle"
  - "Fakten und Dimensionen"
  - "Star-Schema"
---

# Sternschema

Bei Rollenspieldimensionen wird dasselbe Objekt, etwa der Kunde, mehrfach mit unterschiedlicher Rolle verwendet, etwa als Liefer-, Rechnungs- oder Bestellkunde. (Stand 2025-12) Mit einer einzigen großen Verkaufstabelle lassen sich Interessenten ohne Verkäufe nicht analysieren, in einer Kundendimension des Sternschemas wären sie enthalten. (Stand 2025-12) Ein Sternschema erlaubt unabhängiges Filtern über mehrere Dimensionen, ohne dass sich die Filter gegenseitig stören. (Stand 2026-01)

## Aliase

Star Schema, Faktentabelle, Dimensionstabelle, Fakten und Dimensionen, Star-Schema

## Nachbarthemen

| Thema | Beziehung (Lesart) | Belastbarkeit | Zitat und Quelle | Gemeinsame Segmente |
| --- | --- | --- | --- | --- |
| [DirectQuery](directquery.md) | DirectQuery gegensatz Sternschema | automatisch extrahiert, Quellenstelle vorhanden | „dass äh Direct Query eigentlich kein Starschema [verträgt] (Segment 5)“ (BI Thinkers Talk nr.71, 2025-12) | 11 |
| [Datenmodellierung](datenmodellierung.md) | Sternschema teil-von Datenmodellierung | automatisch extrahiert, Quellenstelle vorhanden | „ein Sternschema ist das, was wir zum größten Teil favorisieren“ (BI Thinkers Talk - Data Modelling - Fabric Data Days Edition, 2025-11) | 34 |
| [Data Vault](data-vault.md) | Data Vault gegensatz Sternschema | automatisch extrahiert, Quellenstelle vorhanden | „was ist ein Sternschema überhaupt für die Enduser ... Data World ist ja jetzt nicht unbedingt ein Modell“ (Mythos Data Vault und richtig große Modelle, 2025-07) | 3 |
| [Performance](performance.md) | Performance setzt-voraus Sternschema | automatisch extrahiert, Quellenstelle vorhanden | „schon ab einem gewissen Level muss man einfach das Sternschema machen“ (Power BI vs. Qlik, 2026-01) | 43 |
| [Power BI](power-bi.md) | Power BI setzt-voraus Sternschema | automatisch extrahiert, Quellenstelle vorhanden | „Power BI benötigt ein Sternschema, um die beste Leistung zu erzielen“ (Why Passion Beats Niche, 2025-09) | 48 |
| [Reporting](reporting.md) | Sternschema und Reporting im selben Segment | Heuristik, gezählt |  | 39 |
| [DAX](dax.md) | Sternschema und DAX im selben Segment | Heuristik, gezählt |  | 35 |
| [Power Query](power-query.md) | Sternschema und Power Query im selben Segment | Heuristik, gezählt |  | 30 |
| [Excel](excel.md) | Sternschema und Excel im selben Segment | Heuristik, gezählt |  | 27 |
| [Visualisierung](visualisierung.md) | Sternschema und Visualisierung im selben Segment | Heuristik, gezählt |  | 25 |
| [Microsoft Fabric](microsoft-fabric.md) | Sternschema und Microsoft Fabric im selben Segment | Heuristik, gezählt |  | 20 |
| [Planung](planung.md) | Sternschema und Planung im selben Segment | Heuristik, gezählt |  | 18 |
| [Lakehouse](lakehouse.md) | Sternschema und Lakehouse im selben Segment | Heuristik, gezählt |  | 18 |
| [Power BI Desktop](power-bi-desktop.md) | Sternschema und Power BI Desktop im selben Segment | Heuristik, gezählt |  | 15 |
| [Warehouse](warehouse.md) | Sternschema und Warehouse im selben Segment | Heuristik, gezählt |  | 13 |

## Kernaussagen

Alle Aussagen sind automatisch aus dem Transkript extrahiert und nicht redaktionell geprüft. „Stelle“ sagt, wie genau der Sprung sitzt: auf die Sekunde (im Transkript wiedergefunden) oder Abschnittsanfang (bis zu drei Minuten vor der Aussage).

| Typ | Dokument | Stand | Zeit | Stelle | Aussage | Beleg |
| --- | --- | --- | --- | --- | --- | --- |
| Meinung | Automatisierung gewinnt \| Daten-WG Podcast mit Reinhard Mense | 2026-07 | 20:21 | auf die Sekunde | Im Supply-Chain-Beispiel lässt sich nicht alles zentral definieren; sonst entstehen Dimensionen mit sehr vielen Spalten, die nur wenige Personen nutzen. | [▶](https://www.youtube.com/watch?v=3-hXnNLKnAw&t=1221s) |
| Fakt | Daten-WG Life-Update \| State of Power BI, Fabric & AI-Tools | 2026-06 | 36:59 | auf die Sekunde | In einem Test hat eine flache Tabelle teilweise bessere Antworten geliefert als ein klassisches Sternschema. | [▶](https://www.youtube.com/watch?v=d3HdhRe_nK8&t=2219s) |
| Fakt | 27 Jahre in 10 Minuten - Peter Gluchowski beim Daten-WG Offsite | 2026-05 | 01:55 | auf die Sekunde | Das 1988 entwickelte Modell mit separaten Tabellen für Kunden, Lieferanten und Artikel sowie einer zentralen Tabelle mit Schlüsseln und Kennzahlen wie Rechnungssumme und Provision entsprach im Nachhinein einem Sternschema. | [▶](https://www.youtube.com/watch?v=dKA-38gRD8Q&t=115s) |
| Fakt | 27 Jahre in 10 Minuten - Peter Gluchowski beim Daten-WG Offsite | 2026-05 | 06:17 | auf die Sekunde | Die ersten Veröffentlichungen zum Sternschema stammen aus der Mitte der 1990er-Jahre. | [▶](https://www.youtube.com/watch?v=dKA-38gRD8Q&t=377s) |
| Fakt | 27 Jahre in 10 Minuten - Peter Gluchowski beim Daten-WG Offsite | 2026-05 | 07:19 | auf die Sekunde | Ralph Kimball veröffentlichte Mitte der 1990er-Jahre ein Buch, in dem er forderte, Data Warehouses stets mit einem Sternschema beziehungsweise dimensionaler Modellierung aufzubauen. | [▶](https://www.youtube.com/watch?v=dKA-38gRD8Q&t=439s) |
| Fakt | 27 Jahre in 10 Minuten - Peter Gluchowski beim Daten-WG Offsite | 2026-05 | 07:33 | auf die Sekunde | Zwischen Ralph Kimball und Bill Inmon entstand ein langjähriger Grundsatzstreit darüber, ob Data Warehouses dimensional per Sternschema oder relational in dritter Normalform modelliert werden sollten. | [▶](https://www.youtube.com/watch?v=dKA-38gRD8Q&t=453s) |
| Meinung | 27 Jahre in 10 Minuten - Peter Gluchowski beim Daten-WG Offsite | 2026-05 | 07:34 | auf die Sekunde | Im Mittelstand wird die Aufteilung zwischen Sternschema und relationaler Modellierung nach Einschätzung von Peter Gluchowski anders gehandhabt als in Großunternehmen. | [▶](https://www.youtube.com/watch?v=dKA-38gRD8Q&t=454s) |
| Meinung | 27 Jahre in 10 Minuten - Peter Gluchowski beim Daten-WG Offsite | 2026-05 | 08:04 | auf die Sekunde | Peter Gluchowski schätzt, dass sich das Sternschema in größeren Unternehmen eher auf der Data-Mart-Ebene findet als auf der Ebene des Kern-Data-Warehouse. | [▶](https://www.youtube.com/watch?v=dKA-38gRD8Q&t=484s) |
| Fakt | Fabric Planning unboxing | 2026-03 | 03:58 | auf die Sekunde | Eine KI hat aus einer hochgeladenen CSV-Datei automatisch ein Sternschema samt Notebook erstellt. | [▶](https://www.youtube.com/watch?v=xCzKEIB4W5I&t=238s) |
| Meinung | Denken in Tabellen | 2026-01 | 01:13 | auf die Sekunde | Ein Meeting-Teilnehmer empfand die vorherige Flat Table als einfacher als das neu eingeführte Sternschema. | [▶](https://www.youtube.com/watch?v=hbUYMyqb6r8&t=73s) |
| Meinung | Denken in Tabellen | 2026-01 | 03:29 | auf die Sekunde | Power BI ist technisch eng mit Analysis Services verbunden, weshalb aus dieser Perspektive ein Sternschema die passende Modellierung ist. | [▶](https://www.youtube.com/watch?v=hbUYMyqb6r8&t=209s) |
| Fakt | Denken in Tabellen | 2026-01 | 08:37 | Abschnittsanfang | Ein Sternschema erlaubt unabhängiges Filtern über mehrere Dimensionen, ohne dass sich die Filter gegenseitig stören. | [▶](https://www.youtube.com/watch?v=hbUYMyqb6r8&t=517s) |
| Empfehlung | Power BI vs. Qlik | 2026-01 | 12:13 | auf die Sekunde | Ab einem gewissen Datenvolumen sollte in Power BI ein Sternschema verwendet werden, um Performance-Probleme zu vermeiden. | [▶](https://www.youtube.com/watch?v=vd1r02bj9Qk&t=733s) |
| Warnung | Denken in Tabellen | 2026-01 | 17:12 | Abschnittsanfang | Bei Benchmark-Tests mit künstlich generierten Testdaten wie der Kontoso-Datenbank komprimiert ein Sternschema teils schlechter als erwartet, weil reale Kundenverteilungen von Testdaten abweichen. | [▶](https://www.youtube.com/watch?v=hbUYMyqb6r8&t=1032s) |
| Fakt | Denken in Tabellen | 2026-01 | 19:11 | auf die Sekunde | Bei geringer Datenmenge und einfachen Measures zeigte sich in eigenen Tests kein signifikanter Performance-Unterschied zwischen Flat Table und Sternschema. | [▶](https://www.youtube.com/watch?v=hbUYMyqb6r8&t=1151s) |
| Meinung | Denken in Tabellen | 2026-01 | 23:40 | Abschnittsanfang | Bei einem Ist-Budget-Vergleich mit unterschiedlicher Granularität von Kunde und Produkt sowie täglicher und monatlicher Frequenz wird eine flache Tabelle mit Field Parameters schnell unübersichtlich, während ein Sternschema die Zusammenführung vereinfacht. | [▶](https://www.youtube.com/watch?v=hbUYMyqb6r8&t=1420s) |
| Empfehlung | Denken in Tabellen | 2026-01 | 37:00 | Abschnittsanfang | Jasmin empfiehlt, für einmalige und eng begrenzte Auswertungen im Fachbereich eine Flat Table in Excel zu nutzen, für wiederkehrende Analysen aber ein Datenmodell zu bauen, weil Datenfehler darin schneller auffallen. | [▶](https://www.youtube.com/watch?v=hbUYMyqb6r8&t=2220s) |
| Meinung | BI Thinkers Talk nr.71 | 2025-12 | 08:04 | Abschnittsanfang | DirectQuery unterstützt laut den Sprechern bei Quellen wie Snowflake oder Databricks kein Sternschema. | [▶](https://www.youtube.com/watch?v=LUrL8A5lNgI&t=484s) |
| Empfehlung | BI Thinkers Talk - Data Modeling - Fabric Data Days Edition [EN] | 2025-12 | 11:02 | auf die Sekunde | Im Power-BI-Kontext wird überwiegend das Sternschema bevorzugt. | [▶](https://www.youtube.com/watch?v=uxYFqwe_Wiw&t=662s) |
| Fakt | BI Thinkers Talk - Data Modeling - Fabric Data Days Edition [EN] | 2025-12 | 12:56 | auf die Sekunde | Bei Rollenspieldimensionen wird dasselbe Objekt, etwa der Kunde, mehrfach mit unterschiedlicher Rolle verwendet, etwa als Liefer-, Rechnungs- oder Bestellkunde. | [▶](https://www.youtube.com/watch?v=uxYFqwe_Wiw&t=776s) |
| Meinung | BI Thinkers Talk - Data Modeling - Fabric Data Days Edition [EN] | 2025-12 | 17:01 | auf die Sekunde | Eine große, breite Tabelle soll nicht erst in Power BI aufgeteilt werden; die Aufteilung nach Dimensionen soll möglichst schon im vorgelagerten System oder in der Quelle erfolgen. | [▶](https://www.youtube.com/watch?v=uxYFqwe_Wiw&t=1021s) |
| Fakt | BI Thinkers Talk - Data Modeling - Fabric Data Days Edition [EN] | 2025-12 | 19:04 | auf die Sekunde | Mit einer einzigen großen Verkaufstabelle lassen sich Interessenten ohne Verkäufe nicht analysieren, in einer Kundendimension des Sternschemas wären sie enthalten. | [▶](https://www.youtube.com/watch?v=uxYFqwe_Wiw&t=1144s) |
| Meinung | BI Thinkers Talk - Data Modeling - Fabric Data Days Edition [EN] | 2025-12 | 19:53 | auf die Sekunde | Ob ein Sternschema oder eine flache Tabelle mehr Speicher braucht, hängt von der konkreten Modellierung ab. | [▶](https://www.youtube.com/watch?v=uxYFqwe_Wiw&t=1193s) |
| Meinung | Unboxing MCP Server for Power BI Modelling | 2025-12 | 29:04 | auf die Sekunde | Bei komplexeren Aufgaben wie dem Aufbau eines Sternschemas wird vermutet, dass mehr Instructions dem MCP-Assistenten helfen würden, das gewünschte Ergebnis zuverlässiger zu erzielen. | [▶](https://www.youtube.com/watch?v=iinfiHxznOU&t=1744s) |
| Meinung | BI Thinkers Talk - Data Modeling - Fabric Data Days Edition [EN] | 2025-12 | 39:01 | auf die Sekunde | Für UND-Filter, etwa welche Kunden beide Produkte gekauft haben, hält Michael Tenner die eine große Tabelle für ungeeignet. | [▶](https://www.youtube.com/watch?v=uxYFqwe_Wiw&t=2341s) |
| Meinung | BI Thinkers Talk - Data Modeling - Fabric Data Days Edition [EN] | 2025-12 | 45:51 | auf die Sekunde | Im Sternschema bleibt die Messlogik robust, wenn weitere Filter auf der Faktentabelle gesetzt werden, während sie bei einer großen Tabelle dadurch gestört werden kann. | [▶](https://www.youtube.com/watch?v=uxYFqwe_Wiw&t=2751s) |
| Meinung | Datenmodellierung ist Governance | 2025-11 | 05:05 | auf die Sekunde | Ob eine Flat Table oder ein Sternschema sinnvoll ist, hängt vom Anwendungsfall ab; für ein reines Ad-hoc-Reporting kann eine Flat Table genügen. | [▶](https://www.youtube.com/watch?v=lH_-A8NAQ-k&t=305s) |
| Meinung | Datenmodellierung ist Governance | 2025-11 | 05:50 | auf die Sekunde | Wächst ein Ad-hoc-Report zum Standard-Reporting mit weiteren Fakten unterschiedlicher Granularität, bewegt man sich ohnehin Richtung Sternschema. | [▶](https://www.youtube.com/watch?v=lH_-A8NAQ-k&t=350s) |
| Fakt | Datenmodellierung ist Governance | 2025-11 | 08:08 | auf die Sekunde | Jasmin Simader erkennt an leeren Werten (Blanks) in Dashboards, dass in Flat Tables über Dimensionen gefiltert wurde, die nicht sauber gepflegt sind. | [▶](https://www.youtube.com/watch?v=lH_-A8NAQ-k&t=488s) |
| Warnung | Datenmodellierung ist Governance | 2025-11 | 09:32 | auf die Sekunde | Eine N-zu-n-Beziehung zwischen zwei Tabellen, die Fakten und Dimensionen vermischen, ersetzt kein sauberes Modell. | [▶](https://www.youtube.com/watch?v=lH_-A8NAQ-k&t=572s) |
| Meinung | BI Thinkers Talk - Data Modelling - Fabric Data Days Edition | 2025-11 | 11:04 | auf die Sekunde | Das Sternschema mit einer zentralen Faktentabelle und umgebenden Dimensionen wird von den Sprechern als bevorzugter Modellierungsansatz in Power BI favorisiert. | [▶](https://www.youtube.com/watch?v=mUALlPmGcEk&t=664s) |
| Empfehlung | Datenmodellierung ist Governance | 2025-11 | 11:09 | auf die Sekunde | Für die Analyse sollen die 20 normalisierten Tabellen eines Vorsystems zu einer denormalisierten Kundentabelle zusammengeführt werden, in der sich Fachanwender wiederfinden. | [▶](https://www.youtube.com/watch?v=lH_-A8NAQ-k&t=669s) |
| Fakt | Datenmodellierung ist Governance | 2025-11 | 11:44 | auf die Sekunde | Ein sauber modelliertes Dimensionsmodell bringt Modularität und Wiederverwendbarkeit, weil etwa die Artikeltabelle in Produktion, Einkauf, Verkauf und Lager gleich aufgebaut ist. | [▶](https://www.youtube.com/watch?v=lH_-A8NAQ-k&t=704s) |
| Empfehlung | BI Thinkers Talk - Data Modelling - Fabric Data Days Edition | 2025-11 | 12:48 | auf die Sekunde | Über Role-Playing-Dimensionen lässt sich ein einmal modelliertes Objekt wie Kunde in mehreren Rollen, etwa als Liefer-, Rechnungs- und Auftragskunde, wiederverwenden, ohne die Kundendaten mehrfach zu pflegen. | [▶](https://www.youtube.com/watch?v=mUALlPmGcEk&t=768s) |
| Warnung | BI Thinkers Talk - Data Modelling - Fabric Data Days Edition | 2025-11 | 17:32 | Abschnittsanfang | Wird eine One-Big-Table per Inner Join aus einem dimensionalen Modell erzeugt, fallen Kunden ohne zugehörige Transaktionen aus der Analyse heraus, während sie im Sternschema in der Dimension erhalten bleiben. | [▶](https://www.youtube.com/watch?v=mUALlPmGcEk&t=1052s) |
| Warnung | BI Thinkers Talk - Data Modelling - Fabric Data Days Edition | 2025-11 | 28:35 | auf die Sekunde | Sobald ein Modell mehr als eine Faktentabelle mit unterschiedlichen Dimensionen oder Granularitäten enthält, werden die benötigten DAX-Formeln in einer One-Big-Table deutlich komplexer als im Sternschema. | [▶](https://www.youtube.com/watch?v=mUALlPmGcEk&t=1715s) |
| Empfehlung | BI Thinkers Talk nr.69 | 2025-11 | 1:05:02 | auf die Sekunde | Zum Thema Flat Table gegen Sternschema lautet das Fazit: Einfach ist, das Sternschema zu nutzen; im Schwierigen gilt it depends. | [▶](https://www.youtube.com/watch?v=r416vanitYw&t=3902s) |
| Empfehlung | BI Thinkers Talk - Data Modelling - Fabric Data Days Edition | 2025-11 | 1:21:08 | auf die Sekunde | Sobald mehrere Faktentabellen für einen Drill-Across kombiniert werden sollen oder unternehmensweit standardisierte Dimensionen benötigt werden, ist ein dimensionales Modell mit Sternschema vorzuziehen. | [▶](https://www.youtube.com/watch?v=mUALlPmGcEk&t=4868s) |
| Meinung | BI Thinkers Talk nr.68 | 2025-10 | 53:25 | auf die Sekunde | Im Video wird dargestellt, dass eine Flat Table in bestimmten Fällen gleich performant bis performanter als ein Sternschema sein kann. | [▶](https://www.youtube.com/watch?v=VD1N68Fhoco&t=3205s) |
| Meinung | BI Thinkers Talk nr.68 | 2025-10 | 1:02:19 | auf die Sekunde | Im Video wird die Meinung vertreten, dass sich Sternschema und Fabric auch für kleine Unternehmen lohnen und viele Probleme dadurch gar nicht erst entstehen. | [▶](https://www.youtube.com/watch?v=VD1N68Fhoco&t=3739s) |
| Fakt | BI Thinkers Talk nr.67 | 2025-09 | 24:50 | Abschnittsanfang | Dem KI-Agenten wurden bei der Modellgenerierung explizite Vorgaben mitgegeben, darunter das Vermeiden von Snowflake-Dimensionen, Beziehungen möglichst in eine Richtung und geschäftsfreundliche statt technische Tabellennamen. | [▶](https://www.youtube.com/watch?v=G8s96sHUHac&t=1490s) |
| Fakt | Why Passion Beats Niche | 2025-09 | 24:55 | auf die Sekunde | In der Kusto-Engine braucht man keine Datenmodellierung und kein Sternschema; sie ist auf sehr breite Tabellen ohne Joins ausgelegt, während Power BI für die beste Leistung ein Sternschema benötigt. | [▶](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=1495s) |
| Empfehlung | Daten-WG Deep Dive Financial Reporting - part 6 | 2025-08 | 11:37 | auf die Sekunde | Für Dimensionsschlüssel wird ein sprechender Schlüssel gegenüber einem Hash bevorzugt, sofern keine technischen Gründe wie fehlende deterministische Sortierung bei verteilten Architekturen dagegensprechen. | [▶](https://www.youtube.com/watch?v=bt81POE-9Ig&t=697s) |
| Empfehlung | Daten-WG Deep Dive Financial Reporting - part 6 | 2025-08 | 22:36 | auf die Sekunde | Für ein unternehmensweites Data Warehouse wird empfohlen, eine Standard-Kalendertabelle einmal zu laden und zu persistieren, statt sie für jedes Datenmodell neu zu erzeugen. | [▶](https://www.youtube.com/watch?v=bt81POE-9Ig&t=1356s) |
| Fakt | Daten-WG Deep Dive Financial Reporting - part 5 | 2025-07 | 13:07 | auf die Sekunde | Eine Beziehung im Modell kann nicht über zwei Spalten (Sachkonto und Mandant) laufen; dafür braucht man einen Surrogate Key. | [▶](https://www.youtube.com/watch?v=iymmxuXHh44&t=787s) |
| Fakt | Daten-WG Deep Dive Financial Reporting - part 5 | 2025-07 | 14:22 | auf die Sekunde | Dieselbe Sachkontonummer kann in verschiedenen Mandanten unterschiedliche Konten bedeuten, daher ist die Sachkontonummer allein kein eindeutiger Schlüssel. | [▶](https://www.youtube.com/watch?v=iymmxuXHh44&t=862s) |
| Meinung | Daten-WG Deep Dive Financial Reporting - part 5 | 2025-07 | 21:02 | auf die Sekunde | Eine eigene Mandantendimension zahlt sich aus, wenn das Modell später um Fakten erweitert wird, die keinen Bezug zum Sachkonto haben. | [▶](https://www.youtube.com/watch?v=iymmxuXHh44&t=1262s) |
| Meinung | Daten-WG Deep Dive Financial Reporting - part 5 | 2025-07 | 46:19 | auf die Sekunde | Ein sprechender Surrogate Key aus Mandant und Sachkonto erleichtert das Debuggen und kann bei Eindeutigkeit der Kombination als Text gebildet werden. | [▶](https://www.youtube.com/watch?v=iymmxuXHh44&t=2779s) |
| Meinung | Daten-WG Deep Dive Financial Reporting - part 5 | 2025-07 | 1:00:24 | auf die Sekunde | Zur Namenskonvention: Dimensionen im Singular, Fakten im Plural, sodass man auch ohne Dim- oder Fakt-Präfix die Rolle erkennt. | [▶](https://www.youtube.com/watch?v=iymmxuXHh44&t=3624s) |
| Fakt | Daten-WG Deep Dive Financial Reporting | 2025-05 | 02:38 | auf die Sekunde | Das Datenmodell für die Finanzberichterstattung basiert auf einer Faktentabelle mit den Buchungen aus dem Hauptbuch. | [▶](https://www.youtube.com/watch?v=TYmKrreMO3I&t=158s) |
| Meinung | Daten-WG Deep Dive Financial Reporting | 2025-05 | 03:55 | auf die Sekunde | Die Mapping-Tabelle zwischen Konten und Berichtszeilen ist strukturell eher eine Bridge-Tabelle im Kimball-Sinn als eine klassische Faktentabelle mit Kennzahlen. | [▶](https://www.youtube.com/watch?v=TYmKrreMO3I&t=235s) |
| Fakt | Projektcontrolling mit dynamischen Arbeitstagen in Power BI | 2025-05 | 04:34 | auf die Sekunde | Das Modell besteht aus Kalender und Bestellungen, wobei das Fälligkeitsdatum als zweite Beziehung über eine Role-Playing-Dimension zum Kalender läuft. | [▶](https://www.youtube.com/watch?v=cD-5z_Bq0N4&t=274s) |
| Fakt | Projektcontrolling mit dynamischen Arbeitstagen in Power BI | 2025-05 | 04:54 | auf die Sekunde | Feiertage hängen als Bridge-Tabelle zwischen Bundesländern und Kalender, um je Land zu bestimmen, ob ein Tag ein Arbeitstag ist. | [▶](https://www.youtube.com/watch?v=cD-5z_Bq0N4&t=294s) |
| Empfehlung | Daten-WG Deep Dive Financial Reporting pt.4 | 2025-05 | 49:16 | auf die Sekunde | Für die Beurteilung von Measures muss man wissen, ob die Faktentabelle Snapshots oder Transaktionen enthält. | [▶](https://www.youtube.com/watch?v=UnW4wHhw_IY&t=2956s) |
| Empfehlung | Starting with Microsft Fabric the Skills you need | 2024-08 | 35:32 | auf die Sekunde | In den meisten Fällen ist ein Sternschema sinnvoll, auch wenn es bei einer einzelnen Tabelle und einer sehr einfachen Lösung übertrieben wäre. | [▶](https://www.youtube.com/watch?v=m3xNYfVih0Q&t=2132s) |
| Fakt | Starting with Microsft Fabric the Skills you need | 2024-08 | 48:45 | auf die Sekunde | Das Sternschema ist nicht rein technisch, weil man den Geschäftsprozess verstehen muss, um es zu modellieren. | [▶](https://www.youtube.com/watch?v=m3xNYfVih0Q&t=2925s) |

## Dokumente

| Dokument | Datum | Abdeckung | Sprungmarken |
| --- | --- | --- | --- |
| [BI Thinkers Talk - Data Modeling - Fabric Data Days Edition [EN]](https://www.youtube.com/watch?v=uxYFqwe_Wiw) | 2025-12-01 | kernaussagen+zeitstempel | [10:41](https://www.youtube.com/watch?v=uxYFqwe_Wiw&t=641s) · [33:14](https://www.youtube.com/watch?v=uxYFqwe_Wiw&t=1994s) · [45:16](https://www.youtube.com/watch?v=uxYFqwe_Wiw&t=2716s) |
| [BI Thinkers Talk - Data Modelling - Fabric Data Days Edition](https://www.youtube.com/watch?v=mUALlPmGcEk) | 2025-11-01 | kernaussagen+zeitstempel | [22:42](https://www.youtube.com/watch?v=mUALlPmGcEk&t=1362s) · [45:29](https://www.youtube.com/watch?v=mUALlPmGcEk&t=2729s) · [54:01](https://www.youtube.com/watch?v=mUALlPmGcEk&t=3241s) |
| [KitchenCoach: Power BI lernen mit deinen eigenen Daten](https://datenwgknowledgekitchen.com/kitchencoach.html) | 2026-12-04 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/kitchencoach.html) · [Abschnitt](https://datenwgknowledgekitchen.com/kitchencoach.html#:~:text=Kitchen-Caf%C3%A9%20%C2%B7%20Verkauf) |
| [KitchenCoach: Learn Power BI with your own data](https://datenwgknowledgekitchen.com/kitchencoach_en.html) | 2026-12-04 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/kitchencoach_en.html) · [Abschnitt](https://datenwgknowledgekitchen.com/kitchencoach_en.html#:~:text=Kitchen%20Caf%C3%A9%20%C2%B7%20Sales) |
| [Denken in Tabellen](https://www.youtube.com/watch?v=hbUYMyqb6r8) | 2026-01-01 | kernaussagen+zeitstempel | [01:01](https://www.youtube.com/watch?v=hbUYMyqb6r8&t=61s) · [04:19](https://www.youtube.com/watch?v=hbUYMyqb6r8&t=259s) · [33:37](https://www.youtube.com/watch?v=hbUYMyqb6r8&t=2017s) |
| [27 Jahre in 10 Minuten - Peter Gluchowski beim Daten-WG Offsite](https://www.youtube.com/watch?v=dKA-38gRD8Q) | 2026-05-01 | kernaussagen+zeitstempel | [06:29](https://www.youtube.com/watch?v=dKA-38gRD8Q&t=389s) |
| [Power BI von A bis Z](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html) | 2026-05-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Eine%20Granularit%C3%A4t%20pro%20Faktentabelle) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Dimensionen%20extrahieren) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Beziehungen%201%3An) |
| [Starting with Microsft Fabric the Skills you need](https://www.youtube.com/watch?v=m3xNYfVih0Q) | 2024-08-01 | kernaussagen+zeitstempel | [11:22](https://www.youtube.com/watch?v=m3xNYfVih0Q&t=682s) · [35:12](https://www.youtube.com/watch?v=m3xNYfVih0Q&t=2112s) · [48:09](https://www.youtube.com/watch?v=m3xNYfVih0Q&t=2889s) |
| [Datenmodellierung ist Governance](https://www.youtube.com/watch?v=lH_-A8NAQ-k) | 2025-11-01 | kernaussagen+zeitstempel | [01:10](https://www.youtube.com/watch?v=lH_-A8NAQ-k&t=70s) · [05:02](https://www.youtube.com/watch?v=lH_-A8NAQ-k&t=302s) · [07:04](https://www.youtube.com/watch?v=lH_-A8NAQ-k&t=424s) |
| [Daten-WG Deep Dive Financial Reporting - part 5](https://www.youtube.com/watch?v=iymmxuXHh44) | 2025-07-01 | kernaussagen+zeitstempel | [13:00](https://www.youtube.com/watch?v=iymmxuXHh44&t=780s) · [47:43](https://www.youtube.com/watch?v=iymmxuXHh44&t=2863s) · [52:40](https://www.youtube.com/watch?v=iymmxuXHh44&t=3160s) |
| [Fabric Planning unboxing](https://www.youtube.com/watch?v=xCzKEIB4W5I) | 2026-03-01 | kernaussagen+zeitstempel | [03:06](https://www.youtube.com/watch?v=xCzKEIB4W5I&t=186s) · [06:14](https://www.youtube.com/watch?v=xCzKEIB4W5I&t=374s) · [20:19](https://www.youtube.com/watch?v=xCzKEIB4W5I&t=1219s) |
| [P&L Statement byDatenWG: die GuV als Visual](https://datenwgknowledgekitchen.com/pnl-beta-post.html) | 2026-08-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/pnl-beta-post.html#:~:text=Was%20die%20Beta%20schon%20kann) |
| [Daten-WG Deep Dive Financial Reporting - part 6](https://www.youtube.com/watch?v=bt81POE-9Ig) | 2025-08-01 | kernaussagen+zeitstempel | [10:09](https://www.youtube.com/watch?v=bt81POE-9Ig&t=609s) · [11:42](https://www.youtube.com/watch?v=bt81POE-9Ig&t=702s) · [46:12](https://www.youtube.com/watch?v=bt81POE-9Ig&t=2772s) |
| [Power BI vs. Qlik](https://www.youtube.com/watch?v=vd1r02bj9Qk) | 2026-01-01 | kernaussagen+zeitstempel | [10:48](https://www.youtube.com/watch?v=vd1r02bj9Qk&t=648s) · [15:57](https://www.youtube.com/watch?v=vd1r02bj9Qk&t=957s) |
| [BI Thinkers Talk nr.68](https://www.youtube.com/watch?v=VD1N68Fhoco) | 2025-10-01 | kernaussagen+zeitstempel | [51:31](https://www.youtube.com/watch?v=VD1N68Fhoco&t=3091s) · [53:20](https://www.youtube.com/watch?v=VD1N68Fhoco&t=3200s) · [57:54](https://www.youtube.com/watch?v=VD1N68Fhoco&t=3474s) |
| [Eine GuV-Seite, sechs Sprossen: Finance Reporting in Power BI](https://datenwgknowledgekitchen.com/finance-reporting-budapest-post.html) | 2026-11-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/finance-reporting-budapest-post.html#:~:text=Eine%20GuV%20ist%20eine%20Rechnung%2C%20keine%20Rangliste) · [Abschnitt](https://datenwgknowledgekitchen.com/finance-reporting-budapest-post.html#:~:text=Ein%20Modell%2C%20vier%20Regeln) |
| [P&L Statement byDatenWG: Schnellstart](https://datenwgknowledgekitchen.com/pnl-schnellstart.html) | 2026-08-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/pnl-schnellstart.html#:~:text=Normale%20Hierarchie) · [Abschnitt](https://datenwgknowledgekitchen.com/pnl-schnellstart.html#:~:text=02Wie%20die%20Kontendimension%20aussieht) |
| [Aus 126 Folgen wird ein Wissensgraph](https://datenwgknowledgekitchen.com/wissensgraph-aus-transkripten.html) | 2026-09-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/wissensgraph-aus-transkripten.html#:~:text=Was%20die%20Heuristik%20schon%20kann%2C%20bevor%20ein%20Modell%20dran%20ist) |
| [Daten-WG Deep Dive Financial Reporting](https://www.youtube.com/watch?v=TYmKrreMO3I) | 2025-05-01 | kernaussagen+zeitstempel | [01:40](https://www.youtube.com/watch?v=TYmKrreMO3I&t=100s) · [03:13](https://www.youtube.com/watch?v=TYmKrreMO3I&t=193s) · [16:11](https://www.youtube.com/watch?v=TYmKrreMO3I&t=971s) |
| [Realtalk zu Self Service mit Power BI](https://www.youtube.com/watch?v=27rC2zefFOU) | 2024-02-01 | kernaussagen+zeitstempel | [17:04](https://www.youtube.com/watch?v=27rC2zefFOU&t=1024s) |
| [Ein Jahr in Bewegung: 70.045 km aus dem Postfach](https://datenwgknowledgekitchen.com/mobilitaets-karte-post.html) | 2026-11-21 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/mobilitaets-karte-post.html#:~:text=8.%20Auswerten%20in%20Power%20BI) |
| [Microsoft Fabric End-to-End](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Das%20Ziel-Schema) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Was%20ins%20Modell%20geh%C3%B6rt) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Beziehungen%20definieren) |
| [Automatisierung gewinnt \| Daten-WG Podcast mit Reinhard Mense](https://www.youtube.com/watch?v=3-hXnNLKnAw) | 2026-07-01 | kernaussagen+zeitstempel | [15:21](https://www.youtube.com/watch?v=3-hXnNLKnAw&t=921s) · [30:20](https://www.youtube.com/watch?v=3-hXnNLKnAw&t=1820s) |
| [Daten-WG Deep Dive Financial Reporting - part 7](https://www.youtube.com/watch?v=232JhS9vbQ0) | 2025-09-01 | kernaussagen+zeitstempel | [00:00](https://www.youtube.com/watch?v=232JhS9vbQ0&t=0s) · [03:25](https://www.youtube.com/watch?v=232JhS9vbQ0&t=205s) |
| [Daten-WG BI Thinkers Talk nr.66](https://www.youtube.com/watch?v=DQENmzAkNqw) | 2025-08-01 | kernaussagen+zeitstempel | [06:35](https://www.youtube.com/watch?v=DQENmzAkNqw&t=395s) · [09:45](https://www.youtube.com/watch?v=DQENmzAkNqw&t=585s) |
| [BI Thinkers Talk nr.75](https://www.youtube.com/watch?v=BQdSo6ZnmKY) | 2026-04-01 | kernaussagen+zeitstempel | [14:14](https://www.youtube.com/watch?v=BQdSo6ZnmKY&t=854s) · [22:02](https://www.youtube.com/watch?v=BQdSo6ZnmKY&t=1322s) |
| [Mythos Data Vault und richtig große Modelle](https://www.youtube.com/watch?v=rrCi0lnGrCg) | 2025-07-01 | kernaussagen+zeitstempel | [01:47](https://www.youtube.com/watch?v=rrCi0lnGrCg&t=107s) |
| [Data Binning and Lorenz Curve in DAX \| Alberto Ferrari & Michael Tenner, Berlin Power BI User Group](https://www.youtube.com/watch?v=183uLZ3GYDo) | 2023-01-01 | kernaussagen+zeitstempel | [44:32](https://www.youtube.com/watch?v=183uLZ3GYDo&t=2672s) · [1:18:16](https://www.youtube.com/watch?v=183uLZ3GYDo&t=4696s) |
| [Why Passion Beats Niche](https://www.youtube.com/watch?v=ihi7UiJ_TtQ) | 2025-09-01 | kernaussagen+zeitstempel | [25:05](https://www.youtube.com/watch?v=ihi7UiJ_TtQ&t=1505s) |
| [Prinzipien oder Paragrafen](https://www.youtube.com/watch?v=6WhWLcuFvZE) | 2026-02-01 | kernaussagen+zeitstempel | [20:43](https://www.youtube.com/watch?v=6WhWLcuFvZE&t=1243s) |
| [Finance Reporting in Power BI: One Model, Three Visual Stacks Compared](https://datenwgknowledgekitchen.com/talks/budapest-bi26/) | 2026-11-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/talks/budapest-bi26/#:~:text=The%20model%20answers%20the%20questions.%20The%20visuals%20only%20draw%20them.) |
| [Daten-WG Deep Dive Financial Reporting pt.4](https://www.youtube.com/watch?v=UnW4wHhw_IY) | 2025-05-01 | kernaussagen+zeitstempel | [49:13](https://www.youtube.com/watch?v=UnW4wHhw_IY&t=2953s) |
| [Daten-WG Special: Power BI vs. Qlik](https://www.youtube.com/watch?v=aYHk_V8n_CE) | 2025-10-01 | kernaussagen+zeitstempel | [43:36](https://www.youtube.com/watch?v=aYHk_V8n_CE&t=2616s) |
| [Unboxing MCP Server for Power BI Modelling](https://www.youtube.com/watch?v=iinfiHxznOU) | 2025-12-01 | kernaussagen+zeitstempel | [28:36](https://www.youtube.com/watch?v=iinfiHxznOU&t=1716s) |
| [Power BI on Claude](https://datenwgknowledgekitchen.com/power-bi-on-claude.html) | 2026-08-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/power-bi-on-claude.html#:~:text=%C3%9Cbergeben) |
| [Daten-WG Thinkers Talk n61](https://www.youtube.com/watch?v=KMk1k5uCLZU) | 2025-04-01 | kernaussagen+zeitstempel | [41:32](https://www.youtube.com/watch?v=KMk1k5uCLZU&t=2492s) |
| [P&L Statement byDatenWG: Doku](https://datenwgknowledgekitchen.com/pnl-doku.html) | 2026-10-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/pnl-doku.html#:~:text=01%20%C2%B7%20Was%20ist%20das%20Visual%3F) · [Abschnitt](https://datenwgknowledgekitchen.com/pnl-doku.html#:~:text=05%20%C2%B7%20Datenmodell%20%26%20Rollen) · [Abschnitt](https://datenwgknowledgekitchen.com/pnl-doku.html#:~:text=Feldrollen%20%28Reihenfolge%20wie%20im%20Feldbereich%29) |
| [A Playbook for Generating IBCS-Inspired Reproducible Fabric Apps](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de) | 2026-12-05 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de#:~:text=Das%20Modell%20beantwortet%20die%20Fragen.%20Die%20App%20zeichnet%20sie%20nur.) |
| [BI Thinkers Talk nr.81](https://www.youtube.com/watch?v=QzpefiJPU08) | 2026-09-01 | kernaussagen+zeitstempel | [59:07](https://www.youtube.com/watch?v=QzpefiJPU08&t=3547s) |
| [BI Thinkers Talk nr.69](https://www.youtube.com/watch?v=r416vanitYw) | 2025-11-01 | kernaussagen+zeitstempel | [01:34](https://www.youtube.com/watch?v=r416vanitYw&t=94s) |

40 von 44 angezeigt, vollständige Liste in der JSON-Datei (https://datenwgknowledgekitchen.com/wissensgraph/library/sternschema.json).

## Hinweise

Kernaussagen und Beziehungen sind maschinell erzeugt und nicht redigiert. Heuristische Kanten zählen Erwähnungen, keine Bedeutung. Bei Widersprüchen gilt das Video.

So zitieren: Daten-WG, <Dokumenttitel>, <mm:ss>, <url>

- Wiki-Ansicht: https://datenwgknowledgekitchen.com/wissensgraph/#n=topic%3Asternschema
- Graph-Sicht: https://datenwgknowledgekitchen.com/wissensgraph/graph.html#n=topic%3Asternschema&f=topic%3Asternschema
