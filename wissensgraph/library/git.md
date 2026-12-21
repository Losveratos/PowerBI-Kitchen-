---
id: "tool:git"
name: "Git"
typ: tool
stand: "2026-12-21"
build: "20261221-1535"
zitieren_als: "Daten-WG, <Dokumenttitel>, <mm:ss>, <url>"
dokumente: 44
kernaussagen: 16
mit_kernaussagen: 14
url: "https://datenwgknowledgekitchen.com/wissensgraph/thema/git.html"
canonical: "https://datenwgknowledgekitchen.com/wissensgraph/thema/git.html"
markdown: "https://datenwgknowledgekitchen.com/wissensgraph/library/git.md"
json: "https://datenwgknowledgekitchen.com/wissensgraph/library/git.json"
aliase:
  - "Git Integration"
  - "Git-Integration"
  - "Versionierung"
  - "Source Control"
---

# Git

Im Juni 2024 wurden die Fabric Deployment Pipelines Git-kompatibel, was als Durchbruch für DevOps mit Fabric beschrieben wird. Die neue Variable Library kann sowohl in Dataflows bzw. Data Pipelines als auch im CI/CD-Kontext genutzt werden, um workspace-spezifische Zielwerte für Variablen abzulegen. (Stand 2025-04) Im Agent Hub lassen sich Fabric-Items, Dateien und PDFs per Prompt referenzieren, und ueber ein Branch-Out-Feature kann bei vorhandener Git-Integration im Workspace direkt in einem eigenen Feature-Workspace gearbeitet werden. (Stand 2026-08)

## Aliase

Git Integration, Git-Integration, Versionierung, Source Control

## Nachbarthemen

| Thema | Beziehung (Lesart) | Belastbarkeit | Zitat und Quelle | Gemeinsame Segmente |
| --- | --- | --- | --- | --- |
| [Visualisierung](visualisierung.md) | Git und Visualisierung im selben Segment | Heuristik, gezählt |  | 51 |
| [Reporting](reporting.md) | Git und Reporting im selben Segment | Heuristik, gezählt |  | 50 |
| [Power BI](power-bi.md) | Git und Power BI im selben Segment | Heuristik, gezählt |  | 49 |
| [KI](ki.md) | Git und KI im selben Segment | Heuristik, gezählt |  | 48 |
| [Microsoft Fabric](microsoft-fabric.md) | Git und Microsoft Fabric im selben Segment | Heuristik, gezählt |  | 42 |
| [Workspace](workspace.md) | Git und Workspace im selben Segment | Heuristik, gezählt |  | 26 |
| [Semantic Model](semantic-model.md) | Git und Semantic Model im selben Segment | Heuristik, gezählt |  | 19 |
| [DAX](dax.md) | Git und DAX im selben Segment | Heuristik, gezählt |  | 18 |
| [Daten-WG](daten-wg.md) | Git und Daten-WG im selben Segment | Heuristik, gezählt |  | 15 |
| [PBIP](pbip.md) | Git und PBIP im selben Segment | Heuristik, gezählt |  | 14 |
| [GitHub](github.md) | Git und GitHub im selben Segment | Heuristik, gezählt |  | 13 |
| [Lakehouse](lakehouse.md) | Git und Lakehouse im selben Segment | Heuristik, gezählt |  | 12 |
| [Custom Visuals](custom-visuals.md) | Git und Custom Visuals im selben Segment | Heuristik, gezählt |  | 12 |
| [TMDL](tmdl.md) | Git und TMDL im selben Segment | Heuristik, gezählt |  | 12 |
| [Governance](governance.md) | Git und Governance im selben Segment | Heuristik, gezählt |  | 12 |

## Kernaussagen

Alle Aussagen sind automatisch aus dem Transkript extrahiert und nicht redaktionell geprüft. „Stelle“ sagt, wie genau der Sprung sitzt: auf die Sekunde (im Transkript wiedergefunden) oder Abschnittsanfang (bis zu drei Minuten vor der Aussage).

| Typ | Dokument | Stand | Zeit | Stelle | Aussage | Beleg |
| --- | --- | --- | --- | --- | --- | --- |
| Warnung | BI Thinkers Talk nr.83 | 2026-10 | 06:49 | auf die Sekunde | Fabric Apps laufen im Moment nicht automatisch in Git; als Umweg wird der Code in ein eigenes Repository gelegt und vom Coding Agent in dasselbe Repository gepusht. | [▶](https://www.youtube.com/watch?v=sR9tv-X0Pd0&t=409s) |
| Fakt | Fabric Workload Demo mit Alexander Korn und Lukasz Obst | 2026-08 | 16:03 | auf die Sekunde | Im Agent Hub lassen sich Fabric-Items, Dateien und PDFs per Prompt referenzieren, und ueber ein Branch-Out-Feature kann bei vorhandener Git-Integration im Workspace direkt in einem eigenen Feature-Workspace gearbeitet werden. | [▶](https://www.youtube.com/watch?v=e50qKdVn-24&t=963s) |
| Fakt | BI Thinkers Talk nr.80 | 2026-07 | 40:13 | auf die Sekunde | Michael pflegt in einem GitHub-Repository eine Backlog-Datei und arbeitet Punkte daraus Stück für Stück mit der KI ab. | [▶](https://www.youtube.com/watch?v=tXBcz_b1PQc&t=2413s) |
| Meinung | Daten-WG 2026 Lineup | 2026-05 | 06:30 | auf die Sekunde | Bei Git und CI/CD in Fabric wird beobachtet, dass viele darüber reden, aber nur wenige es komplett und richtig nutzen. | [▶](https://www.youtube.com/watch?v=AX7b8_aNekw&t=390s) |
| Empfehlung | BI Thinkers Talk nr.77 | 2026-05 | 16:06 | auf die Sekunde | Bei Entwicklungsprojekten gehören Variablen von Anfang an in eine ENV-Datei, und eine gitignore-Datei sollte von Beginn an angelegt werden. | [▶](https://www.youtube.com/watch?v=eWfTt93anl4&t=966s) |
| Meinung | BI Thinkers Talk nr.77 | 2026-05 | 1:02:05 | auf die Sekunde | Damit ist laut Gespräch erstmals CI/CD-Tauglichkeit bei Dataflows gegeben, bislang aber nur ohne Oberfläche und nicht intuitiv zugänglich. | [▶](https://www.youtube.com/watch?v=eWfTt93anl4&t=3725s) |
| Fakt | GxP Talk - Validierung vs. Agilität | 2026-03 | 07:28 | auf die Sekunde | Im Video wird berichtet, dass manche Pharmafirmen die Validierung digital umsetzen, etwa mit einem Git-Stack oder in einer DevOps-Umgebung. | [▶](https://www.youtube.com/watch?v=KO_qFge77o8&t=448s) |
| Meinung | More than PBIX | 2025-12 | 10:20 | auf die Sekunde | Git-Integration und Fabric erleichtern die Zusammenarbeit im Team, etwa wenn zwei Personen parallel an unterschiedlichen Berichtsseiten arbeiten. | [▶](https://www.youtube.com/watch?v=c90oD4zR1Aw&t=620s) |
| Meinung | More than PBIX | 2025-12 | 11:44 | auf die Sekunde | Wo Kunden keine Git-Integration nutzen wollen, können Deployment Pipelines immerhin als eine Art Backup dienen. | [▶](https://www.youtube.com/watch?v=c90oD4zR1Aw&t=704s) |
| Fakt | BI Thinkers Talk nr.69 | 2025-11 | 1:03:35 | auf die Sekunde | Beim Modellieren im Web werden frühere Modellversionen automatisch angelegt, manuelles Einchecken ist optional. | [▶](https://www.youtube.com/watch?v=r416vanitYw&t=3815s) |
| Empfehlung | Daten-WG Deep Dive Financial Reporting - part 7 | 2025-09 | 23:31 | auf die Sekunde | Im Enterprise-Umfeld sollten die Zugriffsrechte zum Bearbeiten großer Modelle stark eingeschränkt werden, ergänzt durch Feature Branches mit späterem Merge und Deployment. | [▶](https://www.youtube.com/watch?v=232JhS9vbQ0&t=1411s) |
| Meinung | Daten-WG BI Thinkers Talk nr.66 | 2025-08 | 21:08 | auf die Sekunde | Werden Berichte statt aus separaten Dateien aus einem Git-Repository bezogen, entsteht dadurch ein Skaleneffekt über große Organisationen hinweg. | [▶](https://www.youtube.com/watch?v=DQENmzAkNqw&t=1268s) |
| Empfehlung | Daten-WG Thinkers Talk nr.65 | 2025-07 | 51:32 | auf die Sekunde | Dataflow Gen2 mit Git-Integration wird gegenüber Gen1 grundsätzlich empfohlen, weil er inzwischen aus Pipelines nutzbar ist und neue Features bekommt. | [▶](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=3092s) |
| Fakt | Fabric & Power BI Quarterly \| 2025 Q2 | 2025-04 | 30:09 | auf die Sekunde | Die neue Variable Library kann sowohl in Dataflows bzw. Data Pipelines als auch im CI/CD-Kontext genutzt werden, um workspace-spezifische Zielwerte für Variablen abzulegen. | [▶](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=1809s) |
| Fakt | 600 SQL-Tabellen in Fabric |  | 13:54 | auf die Sekunde | Im Juni 2024 wurden die Fabric Deployment Pipelines Git-kompatibel, was als Durchbruch für DevOps mit Fabric beschrieben wird. | [▶](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=834s) |
| Fakt | Power BI-Teams werden Fabric-Datendienstleister |  | 22:57 | auf die Sekunde | Änderungen der Fachbereiche am Hauptmodell werden über GitKraken im Detail nachvollzogen. | [▶](https://www.youtube.com/watch?v=YzfcMurbWNc&t=1377s) |

## Dokumente

| Dokument | Datum | Abdeckung | Sprungmarken |
| --- | --- | --- | --- |
| [Zehn Tage bis zum marktfähigen Stand](https://datenwgknowledgekitchen.com/ki-entwicklung-zehn-tage.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/ki-entwicklung-zehn-tage.html) · [Abschnitt](https://datenwgknowledgekitchen.com/ki-entwicklung-zehn-tage.html#:~:text=Die%20eigentliche%20Erkenntnis%3A%20%2Anicht%20die%20KI%2A) · [Abschnitt](https://datenwgknowledgekitchen.com/ki-entwicklung-zehn-tage.html#:~:text=LinkedIn-Fassung) |
| [Ten Days to a Market-Ready State](https://datenwgknowledgekitchen.com/ki-entwicklung-zehn-tage_en.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/ki-entwicklung-zehn-tage_en.html) · [Abschnitt](https://datenwgknowledgekitchen.com/ki-entwicklung-zehn-tage_en.html#:~:text=The%20actual%20insight%3A%20%2Anot%20the%20AI%2A) · [Abschnitt](https://datenwgknowledgekitchen.com/ki-entwicklung-zehn-tage_en.html#:~:text=LinkedIn%20version) |
| [Fabric-App-Werkzeugkette](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette.html) | 2026-11-27 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette.html#:~:text=Werkzeuge) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette.html#:~:text=Werkzeuge) |
| [Fabric App Toolchain](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette_en.html) | 2026-11-27 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette_en.html#:~:text=Tools) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette_en.html#:~:text=Tools) |
| [Zehn Tage bis zum marktfähigen Stand (Langfassung)](https://datenwgknowledgekitchen.com/whitepaper-ki-entwicklung-roi.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/whitepaper-ki-entwicklung-roi.html#:~:text=8%20%C2%B7%20Git%3A%20das%20untersch%C3%A4tzte%20Fundament) · [Abschnitt](https://datenwgknowledgekitchen.com/whitepaper-ki-entwicklung-roi.html#:~:text=8%20%C2%B7%20Git%3A%20das%20untersch%C3%A4tzte%20Fundament) · [Abschnitt](https://datenwgknowledgekitchen.com/whitepaper-ki-entwicklung-roi.html#:~:text=Management%20Summary) |
| [Fabric Apps im Heimrevier von Power BI: Vertrieb und Finance](https://datenwgknowledgekitchen.com/fabric-apps-controlling-post.html) | 2026-10-06 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric-apps-controlling-post.html#:~:text=Was%20man%20%2Abedenken%20sollte%2A) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric-apps-controlling-post.html#:~:text=Git%3A%20ein%20sauberer%20Workflow%2C%20%2Aauch%20ohne%20offiziellen%20Support%2A) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric-apps-controlling-post.html#:~:text=Git%3A%20ein%20sauberer%20Workflow%2C%20%2Aauch%20ohne%20offiziellen%20Support%2A) |
| [Fabric Apps on Power BI's Home Turf: Sales and Finance](https://datenwgknowledgekitchen.com/fabric-apps-controlling-post_en.html) | 2026-10-06 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric-apps-controlling-post_en.html#:~:text=What%20you%20should%20%2Akeep%20in%20mind%2A) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric-apps-controlling-post_en.html#:~:text=Git%3A%20a%20clean%20workflow%2C%20%2Aeven%20without%20official%20support%2A) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric-apps-controlling-post_en.html#:~:text=Git%3A%20a%20clean%20workflow%2C%20%2Aeven%20without%20official%20support%2A) |
| [Länder-Indikatoren-Explorer](https://datenwgknowledgekitchen.com/laender-indikatoren-explorer.html) | 2026-09-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/laender-indikatoren-explorer.html) |
| [Power BI Update April 2025](https://www.youtube.com/watch?v=lT-C7fPzxj4) | 2025-04-01 | nur-zeitstempel | [04:42](https://www.youtube.com/watch?v=lT-C7fPzxj4&t=282s) |
| [Finance Reporting in Power BI: One Model, Three Visual Stacks Compared](https://datenwgknowledgekitchen.com/talks/budapest-bi26/) | 2026-11-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/talks/budapest-bi26/#:~:text=Deneb%20%28Vega%29%20%C2%B7%20HTML) · [Abschnitt](https://datenwgknowledgekitchen.com/talks/budapest-bi26/#:~:text=Fabric%20Apps) · [Abschnitt](https://datenwgknowledgekitchen.com/talks/budapest-bi26/#:~:text=Rules%20in%20the%20model.%20Pick%20the%20rung%20by%20who%20pays%20and%20who%20maintains.) |
| [dwg cli · A Fabric App and a Power BI report from one app spec](https://datenwgknowledgekitchen.com/dwg-cli_en.html) | 2026-12-09 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/dwg-cli_en.html#:~:text=2%20%C2%B7%20Clone%20the%20repo) · [Abschnitt](https://datenwgknowledgekitchen.com/dwg-cli_en.html#:~:text=Requirements) · [Abschnitt](https://datenwgknowledgekitchen.com/dwg-cli_en.html#:~:text=Five%20common%20cases) |
| [dwg cli: Fabric App und Power-BI-Bericht aus einer App-Spec](https://datenwgknowledgekitchen.com/dwg-cli.html) | 2026-12-09 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/dwg-cli.html#:~:text=2%20%C2%B7%20Repo%20klonen) · [Abschnitt](https://datenwgknowledgekitchen.com/dwg-cli.html#:~:text=Voraussetzungen) · [Abschnitt](https://datenwgknowledgekitchen.com/dwg-cli.html#:~:text=F%C3%BCnf%20h%C3%A4ufige%20F%C3%A4lle) |
| [Zwei Zeilen, und Claude baut Bericht und App: dwg als Plugin für Claude Code](https://datenwgknowledgekitchen.com/dwg-plugin-post.html) | 2026-12-11 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/dwg-plugin-post.html#:~:text=Was%20wir%20gebaut%20haben) · [Abschnitt](https://datenwgknowledgekitchen.com/dwg-plugin-post.html#:~:text=Der%20Einstieg) |
| [Ein Jahr KI-gestützte Entwicklung: Was belegbar ist](https://datenwgknowledgekitchen.com/whitepaper-ki-entwicklung-2026.html) | 2026-12-20 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/whitepaper-ki-entwicklung-2026.html#:~:text=6.3%20Was%20die%20Qualit%C3%A4tszahlen%20zeigen%20und%20was%20nicht) · [Abschnitt](https://datenwgknowledgekitchen.com/whitepaper-ki-entwicklung-2026.html#:~:text=1%20%C2%B7%20Ausgangspunkt%3A%20Das%20Thesenpapier%20vom%20Juli) · [Abschnitt](https://datenwgknowledgekitchen.com/whitepaper-ki-entwicklung-2026.html#:~:text=Anhang%20E%20%C2%B7%20Selbst%20nachmessen) |
| [A Playbook for Generating IBCS-Inspired Reproducible Fabric Apps](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de) | 2026-12-05 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de#:~:text=Fabric%20Apps%20gl%C3%A4nzen.%20Finance%20braucht%20ein%20Arbeitspferd.) · [Abschnitt](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de#:~:text=Wochen%2C%20nicht%20Tage) · [Abschnitt](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de#:~:text=Alles%20zum%20Nachbauen) |
| [Power BI on Claude](https://datenwgknowledgekitchen.com/power-bi-on-claude.html) | 2026-08-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/power-bi-on-claude.html) · [Abschnitt](https://datenwgknowledgekitchen.com/power-bi-on-claude.html#:~:text=Warum%20Kochtechnik%20und%20nicht%20Werkzeug) · [Abschnitt](https://datenwgknowledgekitchen.com/power-bi-on-claude.html#:~:text=Power%20BI%20on%20Claude%20%C2%B7%20Starter) |
| [P&L Statement byDatenWG: die GuV als Visual](https://datenwgknowledgekitchen.com/pnl-beta-post.html) | 2026-08-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/pnl-beta-post.html#:~:text=Von%20KI%20gebaut%20%E2%80%94%20und%20offen%20dokumentiert) |
| [175 Jahre Klimageschichte zum Anfassen](https://datenwgknowledgekitchen.com/waermestreifen-3d.html) | 2026-07-30 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/waermestreifen-3d.html) |
| [Wie viel CO₂ steckt in einem Token?](https://datenwgknowledgekitchen.com/ki-co2-simulator.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/ki-co2-simulator.html) |
| [Eine GuV-Seite, sechs Sprossen: Finance Reporting in Power BI](https://datenwgknowledgekitchen.com/finance-reporting-budapest-post.html) | 2026-11-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/finance-reporting-budapest-post.html#:~:text=Deneb%20und%20Vega-Lite%20Spezifikation) · [Abschnitt](https://datenwgknowledgekitchen.com/finance-reporting-budapest-post.html#:~:text=Fabric%20Apps%20Ausblick) |
| [Die Schweiz faehrt Europa davon — Bahnnutzung 2024](https://datenwgknowledgekitchen.com/zugfahrten-infografik.html) | 2026-12-21 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/zugfahrten-infografik.html) |
| [600 SQL-Tabellen in Fabric](https://www.youtube.com/watch?v=RtUiF1J5XEg) | — | kernaussagen+zeitstempel | [13:37](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=817s) · [18:22](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=1102s) |
| [Was kostet ein klimaneutrales Stromsystem?](https://datenwgknowledgekitchen.com/strommix-story.html) | 2026-05-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/strommix-story.html) |
| [Fabric & Power BI Quarterly \| 2025 Q2](https://www.youtube.com/watch?v=lAh9ajR2Nrw) | 2025-04-01 | kernaussagen+zeitstempel | [06:04](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=364s) · [29:17](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=1757s) |
| [Fabric & Power BI Quarterly · 2025 Q3](https://www.youtube.com/watch?v=lZvpCBMKASM) | — | kernaussagen+zeitstempel | [02:08](https://www.youtube.com/watch?v=lZvpCBMKASM&t=128s) · [13:35](https://www.youtube.com/watch?v=lZvpCBMKASM&t=815s) |
| [Fabric Workload Demo mit Alexander Korn und Lukasz Obst](https://www.youtube.com/watch?v=e50qKdVn-24) | 2026-08-01 | kernaussagen+zeitstempel | [14:36](https://www.youtube.com/watch?v=e50qKdVn-24&t=876s) |
| [GxP Talk - Validierung vs. Agilität](https://www.youtube.com/watch?v=KO_qFge77o8) | 2026-03-01 | kernaussagen+zeitstempel | [06:17](https://www.youtube.com/watch?v=KO_qFge77o8&t=377s) · [49:30](https://www.youtube.com/watch?v=KO_qFge77o8&t=2970s) |
| [Daten-WG BI Thinkers Talk nr.66](https://www.youtube.com/watch?v=DQENmzAkNqw) | 2025-08-01 | kernaussagen+zeitstempel | [45:54](https://www.youtube.com/watch?v=DQENmzAkNqw&t=2754s) · [47:25](https://www.youtube.com/watch?v=DQENmzAkNqw&t=2845s) |
| [Ein CRM bauen mit Fabric Apps, inklusive MCP für Claude](https://datenwgknowledgekitchen.com/talks/crm-fabric-apps/?lang=de) | 2026-12-06 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/talks/crm-fabric-apps/?lang=de#:~:text=Erster%20Deploy%20nach%2039%20Minuten%2C%20abgesichert%20am%20Abend) |
| [Sicherheit & Betrieb der byDatenWG-Visuals](https://datenwgknowledgekitchen.com/visuals-sicherheit.html) | 2026-10-20 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/visuals-sicherheit.html#:~:text=Drei%20Wege%20ins%20Berichtswesen) |
| [More than PBIX](https://www.youtube.com/watch?v=c90oD4zR1Aw) | 2025-12-01 | kernaussagen+zeitstempel | [10:08](https://www.youtube.com/watch?v=c90oD4zR1Aw&t=608s) |
| [Gaming + Real-Time-Analytics in Fabric = Fun-o-Meter @ Fabric Meetup](https://www.youtube.com/watch?v=BDnwlOqRElY) | 2025-06-01 | kernaussagen+zeitstempel | [34:03](https://www.youtube.com/watch?v=BDnwlOqRElY&t=2043s) |
| [Microsoft Fabric End-to-End](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Betriebs-Frage) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Gen2%20vs.%20Gen1%20%28Power-BI-Dataflows%29) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Die%20Konsum-Wege) |
| [209 Jahre, ein Fluss, zwei Wahrheiten](https://datenwgknowledgekitchen.com/rhein-story.html) | 2026-08-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/rhein-story.html) |
| [GxP Talk - Testing im GxP-Umfeld](https://www.youtube.com/watch?v=B0_sSJQVG8w) | 2026-04-01 | kernaussagen+zeitstempel | [19:34](https://www.youtube.com/watch?v=B0_sSJQVG8w&t=1174s) |
| [Power BI von A bis Z](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html) | 2026-05-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Auto-Binding) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Weiter%20vertiefen%20%C2%B7%20Apps%2C%20Pipelines%20und%20Git%20im%20Alltag) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Dataflow%20Gen1%20vs.%20Gen2%20%28Stand%20November%202026%29) |
| [BI Thinkers Talk nr.83](https://www.youtube.com/watch?v=sR9tv-X0Pd0) | 2026-10-01 | kernaussagen+zeitstempel | [06:21](https://www.youtube.com/watch?v=sR9tv-X0Pd0&t=381s) |
| [BI Thinkers Talk nr.80](https://www.youtube.com/watch?v=tXBcz_b1PQc) | 2026-07-01 | kernaussagen+zeitstempel | [37:35](https://www.youtube.com/watch?v=tXBcz_b1PQc&t=2255s) |
| [Unboxing MCP Server for Power BI Modelling](https://www.youtube.com/watch?v=iinfiHxznOU) | 2025-12-01 | kernaussagen+zeitstempel | [07:46](https://www.youtube.com/watch?v=iinfiHxznOU&t=466s) |
| [Daten-WG 2026 Lineup](https://www.youtube.com/watch?v=AX7b8_aNekw) | 2026-05-01 | kernaussagen+zeitstempel | [06:16](https://www.youtube.com/watch?v=AX7b8_aNekw&t=376s) |

40 von 44 angezeigt, vollständige Liste in der JSON-Datei (https://datenwgknowledgekitchen.com/wissensgraph/library/git.json).

## Hinweise

Kernaussagen und Beziehungen sind maschinell erzeugt und nicht redigiert. Heuristische Kanten zählen Erwähnungen, keine Bedeutung. Bei Widersprüchen gilt das Video.

So zitieren: Daten-WG, <Dokumenttitel>, <mm:ss>, <url>

- Wiki-Ansicht: https://datenwgknowledgekitchen.com/wissensgraph/#n=tool%3Agit
- Graph-Sicht: https://datenwgknowledgekitchen.com/wissensgraph/graph.html#n=tool%3Agit&f=tool%3Agit
