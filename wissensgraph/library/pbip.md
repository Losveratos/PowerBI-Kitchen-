---
id: "tool:pbip"
name: "PBIP"
typ: tool
stand: "2026-12-22"
build: "20261222-1840"
zitieren_als: "Daten-WG, <Dokumenttitel>, <mm:ss>, <url>"
dokumente: 38
kernaussagen: 12
mit_kernaussagen: 5
url: "https://datenwgknowledgekitchen.com/wissensgraph/thema/pbip.html"
canonical: "https://datenwgknowledgekitchen.com/wissensgraph/thema/pbip.html"
markdown: "https://datenwgknowledgekitchen.com/wissensgraph/library/pbip.md"
json: "https://datenwgknowledgekitchen.com/wissensgraph/library/pbip.json"
aliase:
  - "Power BI Project"
  - "Power BI Projekt"
  - "PBIR"
  - "Enhanced Report Format"
---

# PBIP

Die Visual-Studio-Code-Erweiterung für Microsoft Fabric erlaubt es, aus einer Power-BI-Projektdatei einzelne Teile wie nur den Bericht oder nur das semantische Modell hochzuladen, statt immer die gesamte PBIX hochzuladen. (Stand 2025-09) In einer Power-BI-Projektdatei können mehrere Report-Verzeichnisse auf dasselbe semantische Modell zeigen, und Berichte lassen sich auch in einem anderen Workspace deployen als das zugehörige Modell. (Stand 2025-09) Microsoft plant eine Funktion, mit der Power BI Desktop Codeänderungen im Hintergrund automatisch erkennt und die Berichtsdefinition neu lädt, ohne dass die Anwendung komplett neu gestartet werden muss. (Stand 2025-09)

## Aliase

Power BI Project, Power BI Projekt, PBIR, Enhanced Report Format

## Nachbarthemen

| Thema | Beziehung (Lesart) | Belastbarkeit | Zitat und Quelle | Gemeinsame Segmente |
| --- | --- | --- | --- | --- |
| [Reporting](reporting.md) | PBIP und Reporting im selben Segment | Heuristik, gezählt |  | 70 |
| [Power BI](power-bi.md) | PBIP und Power BI im selben Segment | Heuristik, gezählt |  | 67 |
| [Visualisierung](visualisierung.md) | PBIP und Visualisierung im selben Segment | Heuristik, gezählt |  | 51 |
| [KI](ki.md) | PBIP und KI im selben Segment | Heuristik, gezählt |  | 47 |
| [Microsoft Fabric](microsoft-fabric.md) | PBIP und Microsoft Fabric im selben Segment | Heuristik, gezählt |  | 41 |
| [DAX](dax.md) | PBIP und DAX im selben Segment | Heuristik, gezählt |  | 22 |
| [Power BI Desktop](power-bi-desktop.md) | PBIP und Power BI Desktop im selben Segment | Heuristik, gezählt |  | 21 |
| [Semantic Model](semantic-model.md) | PBIP und Semantic Model im selben Segment | Heuristik, gezählt |  | 20 |
| [TMDL](tmdl.md) | PBIP und TMDL im selben Segment | Heuristik, gezählt |  | 20 |
| [Git](git.md) | PBIP und Git im selben Segment | Heuristik, gezählt |  | 14 |
| [IBCS](ibcs.md) | PBIP und IBCS im selben Segment | Heuristik, gezählt |  | 13 |
| [Daten-WG](daten-wg.md) | PBIP und Daten-WG im selben Segment | Heuristik, gezählt |  | 13 |
| [Workspace](workspace.md) | PBIP und Workspace im selben Segment | Heuristik, gezählt |  | 11 |
| [GitHub](github.md) | PBIP und GitHub im selben Segment | Heuristik, gezählt |  | 11 |
| [Datenmodellierung](datenmodellierung.md) | PBIP und Datenmodellierung im selben Segment | Heuristik, gezählt |  | 11 |

## Kernaussagen

Alle Aussagen sind automatisch aus dem Transkript extrahiert und nicht redaktionell geprüft. „Stelle“ sagt, wie genau der Sprung sitzt: auf die Sekunde (im Transkript wiedergefunden) oder Abschnittsanfang (bis zu drei Minuten vor der Aussage).

| Typ | Dokument | Stand | Zeit | Stelle | Aussage | Beleg |
| --- | --- | --- | --- | --- | --- | --- |
| Fakt | Fabric & Power BI Quarterly · 2026-1 | 2026-01 | 04:05 | auf die Sekunde | Ab der Februar-Version von Power BI Desktop wird PBIP zur neuen Standardeinstellung beim Speichern von Berichten. | [▶](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=245s) |
| Fakt | Fabric & Power BI Quarterly · 2026-1 | 2026-01 | 05:30 | Abschnittsanfang | Das PBIP/PBIR-Format als Code-first-Ansatz soll laut Ankündigung noch in diesem Jahr allgemein verfügbar (GA) werden. | [▶](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=330s) |
| Fakt | BI Thinkers Talk nr.68 | 2025-10 | 09:55 | auf die Sekunde | Im PBIP-Format lässt sich der Visual-Quellcode als JSON mit jedem Editor öffnen, sodass sich Einstellungen ändern lassen, die im Menü keine Measure-Bindung anbieten. | [▶](https://www.youtube.com/watch?v=VD1N68Fhoco&t=595s) |
| Warnung | BI Thinkers Talk nr.68 | 2025-10 | 15:01 | auf die Sekunde | Wenn ein Visual Farben selbst vorgibt, etwa über eine eigene Legende, wird eine im Code hinterlegte Measure-Expression für die Farbe nicht ausgewertet, obwohl das Schema sie zulässt. | [▶](https://www.youtube.com/watch?v=VD1N68Fhoco&t=901s) |
| Warnung | BI Thinkers Talk nr.68 | 2025-10 | 16:40 | auf die Sekunde | Manuell im JSON gesetzte Felder sind riskant: Microsoft könnte sie entfernen und darauf verweisen, dass sie nie über die Oberfläche einstellbar und daher nicht unterstützt waren. | [▶](https://www.youtube.com/watch?v=VD1N68Fhoco&t=1000s) |
| Fakt | BI Thinkers Talk nr.68 | 2025-10 | 17:00 | auf die Sekunde | Im Gespräch wird berichtet, ein Microsoft-Vertreter habe gesagt, Codeeingriffe würden zunehmend erlaubt und Power BI Desktop solle dabei robuster werden. | [▶](https://www.youtube.com/watch?v=VD1N68Fhoco&t=1020s) |
| Fakt | BI Thinkers Talk nr.67 | 2025-09 | 05:00 | auf die Sekunde | Die Visual-Studio-Code-Erweiterung für Microsoft Fabric erlaubt es, aus einer Power-BI-Projektdatei einzelne Teile wie nur den Bericht oder nur das semantische Modell hochzuladen, statt immer die gesamte PBIX hochzuladen. | [▶](https://www.youtube.com/watch?v=G8s96sHUHac&t=300s) |
| Fakt | BI Thinkers Talk nr.67 | 2025-09 | 10:54 | auf die Sekunde | In einer Power-BI-Projektdatei können mehrere Report-Verzeichnisse auf dasselbe semantische Modell zeigen, und Berichte lassen sich auch in einem anderen Workspace deployen als das zugehörige Modell. | [▶](https://www.youtube.com/watch?v=G8s96sHUHac&t=654s) |
| Fakt | BI Thinkers Talk nr.67 | 2025-09 | 11:43 | auf die Sekunde | Microsoft plant eine Funktion, mit der Power BI Desktop Codeänderungen im Hintergrund automatisch erkennt und die Berichtsdefinition neu lädt, ohne dass die Anwendung komplett neu gestartet werden muss. | [▶](https://www.youtube.com/watch?v=G8s96sHUHac&t=703s) |
| Meinung | 10 Jahre Power BI | 2025-07 | 46:50 | auf die Sekunde | Der Power BI Project Mode mit TMDL und PBIR erlaubt es, Berichte programmatisch über Textdateien zu ändern, was laut einem Sprecher die Bearbeitung durch KI erheblich erleichtert. | [▶](https://www.youtube.com/watch?v=ZaDd1uxeLbI&t=2810s) |
| Fakt | 10 Jahre Power BI | 2025-07 | 48:13 | auf die Sekunde | Mit PBIR lassen sich umbenannte Tabellen-, Spalten- oder Measure-Namen in entkoppelten Thin Reports per Text-Suchen-und-Ersetzen aktualisieren, ohne dass der Bericht bricht. | [▶](https://www.youtube.com/watch?v=ZaDd1uxeLbI&t=2893s) |
| Fakt | Fabric & Power BI Quarterly · 2026-2 |  | 04:37 | auf die Sekunde | PBIR ist inzwischen die Standardeinstellung für neu erstellte Power-BI-Modelle, ohne dass Nutzer aktiv darauf hingewiesen werden. | [▶](https://www.youtube.com/watch?v=pTTYySb0Cyg&t=277s) |

## Dokumente

| Dokument | Datum | Abdeckung | Sprungmarken |
| --- | --- | --- | --- |
| [Zwei Zeilen, und Claude baut Bericht und App: dwg als Plugin für Claude Code](https://datenwgknowledgekitchen.com/dwg-plugin-post.html) | 2026-12-11 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/dwg-plugin-post.html#:~:text=Was%20wir%20gebaut%20haben) · [Abschnitt](https://datenwgknowledgekitchen.com/dwg-plugin-post.html#:~:text=Die%20Werkzeugkette) · [Abschnitt](https://datenwgknowledgekitchen.com/dwg-plugin-post.html#:~:text=Der%20Einstieg) |
| [dwg cli: Fabric App und Power-BI-Bericht aus einer App-Spec](https://datenwgknowledgekitchen.com/dwg-cli.html) | 2026-12-09 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/dwg-cli.html#:~:text=Voraussetzungen) · [Abschnitt](https://datenwgknowledgekitchen.com/dwg-cli.html#:~:text=Was%20Claude%20mit%20dem%20Plugin%20kann) · [Abschnitt](https://datenwgknowledgekitchen.com/dwg-cli.html#:~:text=Lokal%2C%20ohne%20Telemetrie) |
| [dwg cli · A Fabric App and a Power BI report from one app spec](https://datenwgknowledgekitchen.com/dwg-cli_en.html) | 2026-12-09 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/dwg-cli_en.html) · [Abschnitt](https://datenwgknowledgekitchen.com/dwg-cli_en.html#:~:text=One%20description%20instead%20of%20two%20manual%20jobs) · [Abschnitt](https://datenwgknowledgekitchen.com/dwg-cli_en.html#:~:text=What%20Claude%20can%20do%20with%20the%20plugin) |
| [MockupKitchen byDatenWG — Documentation](https://datenwgknowledgekitchen.com/mockupkitchen-doku_en.html) | 2026-12-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-doku_en.html#:~:text=10%20%C2%B7%20Live%20mode%20with%20a%20Power%20BI%20project%20%28beta%29) · [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-doku_en.html#:~:text=01%20%C2%B7%20What%20is%20MockupKitchen%3F) · [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-doku_en.html#:~:text=Bring%20an%20existing%20project%20up%20to%20the%20standards) |
| [MockupKitchen byDatenWG: Dokumentation](https://datenwgknowledgekitchen.com/mockupkitchen-doku.html) | 2026-12-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-doku.html#:~:text=10%20%C2%B7%20Live-Modus%20am%20Power-BI-Projekt%20%28Beta%29) · [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-doku.html#:~:text=01%20%C2%B7%20Was%20ist%20MockupKitchen%3F) · [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-doku.html#:~:text=Bestehendes%20Projekt%20in%20die%20Standards%20bringen) |
| [Drillthrough-Auswahl sortieren – So kontrollierst du die Reihenfolge! \| Power BI Tutorial](https://www.youtube.com/watch?v=0n8hZ6v_0Lc) | 2025-12-01 | nur-zeitstempel | [02:02](https://www.youtube.com/watch?v=0n8hZ6v_0Lc&t=122s) · [05:16](https://www.youtube.com/watch?v=0n8hZ6v_0Lc&t=316s) |
| [Report-Design als Framework: der Power BI Design Skill](https://datenwgknowledgekitchen.com/powerbi-design-skill.html) | 2026-08-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/powerbi-design-skill.html#:~:text=4%20%C2%B7%20Warten%20statt%20neu%20bauen%20%E2%80%94%20Bulk%20%C2%B7%20Linter%20%C2%B7%20Wireframes) · [Abschnitt](https://datenwgknowledgekitchen.com/powerbi-design-skill.html#:~:text=F%C3%BCr%20wen%3A%20%2AMenschen%20und%20Agenten%2A) · [Abschnitt](https://datenwgknowledgekitchen.com/powerbi-design-skill.html#:~:text=Skill%20ausprobieren) |
| [Fabric-App-Werkzeugkette](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette.html) | 2026-11-27 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette.html#:~:text=Ablauf) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette.html#:~:text=Werkzeuge) |
| [Fabric App Toolchain](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette_en.html) | 2026-11-27 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette_en.html#:~:text=Flow) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette_en.html#:~:text=Tools) |
| [MockupKitchen: vom Whiteboard zur Power-BI-Seite](https://datenwgknowledgekitchen.com/mockupkitchen-post.html) | 2026-09-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-post.html#:~:text=Was%20wir%20gebaut%20haben) · [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-post.html#:~:text=Was%20man%20damit%20macht) |
| [dwg cli in short: sketch once, get the report and the app](https://datenwgknowledgekitchen.com/dwg-cli-einstieg_en.html) | 2026-12-09 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/dwg-cli-einstieg_en.html#:~:text=With%20dwg) |
| [ChartKitchen byDatenWG — Quick Start](https://datenwgknowledgekitchen.com/chartkitchen-schnellstart_en.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/chartkitchen-schnellstart_en.html#:~:text=For%20AI%20agents%3A%20the%20Agent%20Guide) |
| [ChartKitchen byDatenWG: Schnellstart](https://datenwgknowledgekitchen.com/chartkitchen-schnellstart.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/chartkitchen-schnellstart.html#:~:text=F%C3%BCr%20KI-Agenten%3A%20der%20Agent-Guide) |
| [A Playbook for Generating IBCS-Inspired Reproducible Fabric Apps](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de) | 2026-12-05 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de#:~:text=Gleicher%20Befehl%2C%20gleiches%20Ergebnis) · [Abschnitt](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de#:~:text=Dieselbe%20Kachel%2C%20in%20der%20App%20und%20in%20Power%20BI) · [Abschnitt](https://datenwgknowledgekitchen.com/talks/databash-2026/?lang=de#:~:text=Alles%20zum%20Nachbauen) |
| [Power BI Seiten per URL steuern - Sprechende URLs mit PBIP & VS Code \| Power BI Tutorial](https://www.youtube.com/watch?v=DcEfNIupEHM) | 2025-12-01 | nur-zeitstempel | [01:29](https://www.youtube.com/watch?v=DcEfNIupEHM&t=89s) |
| [MockupKitchen](https://datenwgknowledgekitchen.com/mockup-kitchen.html) | 2026-09-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/mockup-kitchen.html#:~:text=Export%20f%C3%BCr%20Claude%20Code) |
| [BI Thinkers Talk nr.67](https://www.youtube.com/watch?v=G8s96sHUHac) | 2025-09-01 | kernaussagen+zeitstempel | [01:54](https://www.youtube.com/watch?v=G8s96sHUHac&t=114s) · [04:56](https://www.youtube.com/watch?v=G8s96sHUHac&t=296s) · [08:20](https://www.youtube.com/watch?v=G8s96sHUHac&t=500s) |
| [Eine GuV-Seite, sechs Sprossen: Finance Reporting in Power BI](https://datenwgknowledgekitchen.com/finance-reporting-budapest-post.html) | 2026-11-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/finance-reporting-budapest-post.html#:~:text=Was%20im%20Repo%20liegt) |
| [Security & Deployment of the byDatenWG Visuals](https://datenwgknowledgekitchen.com/visuals-sicherheit_en.html) | 2026-10-20 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/visuals-sicherheit_en.html#:~:text=03%20%C2%B7%20What%20is%20stored) |
| [Sicherheit & Betrieb der byDatenWG-Visuals](https://datenwgknowledgekitchen.com/visuals-sicherheit.html) | 2026-10-20 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/visuals-sicherheit.html#:~:text=03%20%C2%B7%20Was%20gespeichert%20wird) |
| [Power BI von A bis Z](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html) | 2026-05-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Externe%20Tools%20aktivieren) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Weiter%20vertiefen%20%C2%B7%20Code%20first%3A%20PBIP%2C%20TMDL%2C%20MCP%20und%20Modell-Checks) · [Abschnitt](https://datenwgknowledgekitchen.com/power_bi_einsteiger_guide_v4.html#:~:text=Externe%20Tools%20aktivieren) |
| [P&L Statement byDatenWG — Documentation](https://datenwgknowledgekitchen.com/pnl-doku_en.html) | 2026-10-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/pnl-doku_en.html#:~:text=T05A%20Balance%20sheet%20%C2%B7%20T05B%20Cash%20flow%20%281.7%29) · [Abschnitt](https://datenwgknowledgekitchen.com/pnl-doku_en.html#:~:text=ROI%20tree%2011A%20and%20the%20ellipse%20on%20a%20value%20%281.10%29) · [Abschnitt](https://datenwgknowledgekitchen.com/pnl-doku_en.html#:~:text=Comments%2C%20source%20and%20adjustment%20note%20%281.11%29) |
| [P&L Statement byDatenWG: Doku](https://datenwgknowledgekitchen.com/pnl-doku.html) | 2026-10-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/pnl-doku.html#:~:text=T05A%20Bilanz%20%C2%B7%20T05B%20Cashflow%20%281.7%29) · [Abschnitt](https://datenwgknowledgekitchen.com/pnl-doku.html#:~:text=ROI-Baum%2011A%20und%20Ellipse%20am%20Wert%20%281.10%29) · [Abschnitt](https://datenwgknowledgekitchen.com/pnl-doku.html#:~:text=Kommentare%2C%20Quelle%20und%20Bereinigung%20%281.11%29) |
| [Finance Reporting in Power BI: One Model, Three Visual Stacks Compared](https://datenwgknowledgekitchen.com/talks/budapest-bi26/) | 2026-11-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/talks/budapest-bi26/#:~:text=A%20generated%20group%2C%20reconciled%20to%20the%20cent) |
| [BI Thinkers Talk nr.78](https://www.youtube.com/watch?v=Ot9vSKZabVE) | 2026-06-01 | kernaussagen+zeitstempel | [37:04](https://www.youtube.com/watch?v=Ot9vSKZabVE&t=2224s) |
| [Daten-WG BI Thinkers Talk nr.66](https://www.youtube.com/watch?v=DQENmzAkNqw) | 2025-08-01 | kernaussagen+zeitstempel | [09:45](https://www.youtube.com/watch?v=DQENmzAkNqw&t=585s) |
| [Visual-Standards-Rechner: Paid, Flexibel oder MacGyver?](https://datenwgknowledgekitchen.com/visual-standards-rechner.html) | 2026-09-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/visual-standards-rechner.html#:~:text=Quellen%20%28Auswahl%29) · [Abschnitt](https://datenwgknowledgekitchen.com/visual-standards-rechner.html#:~:text=Klickpfad%20im%20Detail) |
| [BI Thinkers Talk nr.75](https://www.youtube.com/watch?v=BQdSo6ZnmKY) | 2026-04-01 | kernaussagen+zeitstempel | [47:52](https://www.youtube.com/watch?v=BQdSo6ZnmKY&t=2872s) |
| [BI Thinkers Talk nr.68](https://www.youtube.com/watch?v=VD1N68Fhoco) | 2025-10-01 | kernaussagen+zeitstempel | [09:44](https://www.youtube.com/watch?v=VD1N68Fhoco&t=584s) |
| [Power BI on Claude](https://datenwgknowledgekitchen.com/power-bi-on-claude.html) | 2026-08-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/power-bi-on-claude.html#:~:text=Projektformat) |
| [Dein erstes Dashboard](https://datenwgknowledgekitchen.com/powerbi_praxis_pfad.html) | 2026-09-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/powerbi_praxis_pfad.html#:~:text=Und%20weiter%3F) |
| [10 Jahre Power BI](https://www.youtube.com/watch?v=ZaDd1uxeLbI) | 2025-07-01 | kernaussagen+zeitstempel | [45:44](https://www.youtube.com/watch?v=ZaDd1uxeLbI&t=2744s) |
| [Microsoft Fabric End-to-End](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Die%20Konsum-Wege) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=XMLA%20%E2%80%94%20der%20Enterprise-Zugang) |
| [ChartKitchen byDatenWG: Dokumentation](https://datenwgknowledgekitchen.com/chartkitchen-doku.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/chartkitchen-doku.html#:~:text=Was%20Leser%20sehen) · [Abschnitt](https://datenwgknowledgekitchen.com/chartkitchen-doku.html#:~:text=Chart-Vorlagen%20C01%20bis%20C25) |
| [ChartKitchen byDatenWG — Documentation](https://datenwgknowledgekitchen.com/chartkitchen-doku_en.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/chartkitchen-doku_en.html#:~:text=What%20readers%20see) · [Abschnitt](https://datenwgknowledgekitchen.com/chartkitchen-doku_en.html#:~:text=Chart%20templates%20C01%E2%80%93C25) |
| [Power BI Update August 2026](https://www.youtube.com/watch?v=GWCHNmLs72M) | 2026-08-01 | nur-zeitstempel | — |
| [Fabric & Power BI Quarterly · 2026-1](https://www.youtube.com/watch?v=TYp5xCAU2AU) | 2026-01-01 | kernaussagen+zeitstempel | — |
| [Declarative Visualization with DENEB](https://www.youtube.com/watch?v=AxLQtBVAI9o) | — | nur-metadaten | — |

## Hinweise

Kernaussagen und Beziehungen sind maschinell erzeugt und nicht redigiert. Heuristische Kanten zählen Erwähnungen, keine Bedeutung. Bei Widersprüchen gilt das Video.

So zitieren: Daten-WG, <Dokumenttitel>, <mm:ss>, <url>

- Wiki-Ansicht: https://datenwgknowledgekitchen.com/wissensgraph/#n=tool%3Apbip
- Graph-Sicht: https://datenwgknowledgekitchen.com/wissensgraph/graph.html#n=tool%3Apbip&f=tool%3Apbip
