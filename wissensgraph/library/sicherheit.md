---
id: "topic:sicherheit"
name: "Sicherheit"
typ: thema
stand: "2026-12-21"
build: "20261221-1811"
zitieren_als: "Daten-WG, <Dokumenttitel>, <mm:ss>, <url>"
dokumente: 86
kernaussagen: 54
mit_kernaussagen: 31
url: "https://datenwgknowledgekitchen.com/wissensgraph/thema/sicherheit.html"
canonical: "https://datenwgknowledgekitchen.com/wissensgraph/thema/sicherheit.html"
markdown: "https://datenwgknowledgekitchen.com/wissensgraph/library/sicherheit.md"
json: "https://datenwgknowledgekitchen.com/wissensgraph/library/sicherheit.json"
aliase:
  - "Security"
  - "Datenschutz"
  - "DSGVO"
  - "Sensitivity Label"
---

# Sicherheit

Fuer das Azure-Maps-Visual gibt es jetzt zwei zusaetzliche Tenant-Settings, mit denen sich das Subprocessing der Kartendaten ausserhalb der eigenen Region deaktivieren laesst. Customer Managed Key (CMK) für Fabric-Workspaces ist bereits in Public Preview, unterstützt aber noch nicht alle Fabric-Items. Workspace-Level Outbound Access Protection für Spark ist seit Anfang Oktober GA, als erstes GA-Feature im Advanced-Security-Komplex.

## Aliase

Security, Datenschutz, DSGVO, Sensitivity Label

## Nachbarthemen

| Thema | Beziehung (Lesart) | Belastbarkeit | Zitat und Quelle | Gemeinsame Segmente |
| --- | --- | --- | --- | --- |
| [Power BI](power-bi.md) | Sicherheit und Power BI im selben Segment | Heuristik, gezählt |  | 68 |
| [Reporting](reporting.md) | Sicherheit und Reporting im selben Segment | Heuristik, gezählt |  | 67 |
| [Microsoft Fabric](microsoft-fabric.md) | Sicherheit und Microsoft Fabric im selben Segment | Heuristik, gezählt |  | 62 |
| [Visualisierung](visualisierung.md) | Sicherheit und Visualisierung im selben Segment | Heuristik, gezählt |  | 53 |
| [KI](ki.md) | Sicherheit und KI im selben Segment | Heuristik, gezählt |  | 50 |
| [Row-Level Security](row-level-security.md) | Sicherheit und Row-Level Security im selben Segment | Heuristik, gezählt |  | 46 |
| [Governance](governance.md) | Sicherheit und Governance im selben Segment | Heuristik, gezählt |  | 32 |
| [Workspace](workspace.md) | Sicherheit und Workspace im selben Segment | Heuristik, gezählt |  | 28 |
| [Performance](performance.md) | Sicherheit und Performance im selben Segment | Heuristik, gezählt |  | 27 |
| [Daten-WG](daten-wg.md) | Sicherheit und Daten-WG im selben Segment | Heuristik, gezählt |  | 24 |
| [Lakehouse](lakehouse.md) | Sicherheit und Lakehouse im selben Segment | Heuristik, gezählt |  | 23 |
| [Lizenzen](lizenzen.md) | Sicherheit und Lizenzen im selben Segment | Heuristik, gezählt |  | 22 |
| [IBCS](ibcs.md) | Sicherheit und IBCS im selben Segment | Heuristik, gezählt |  | 21 |
| [OneLake](onelake.md) | Sicherheit und OneLake im selben Segment | Heuristik, gezählt |  | 20 |
| [SQL](sql.md) | Sicherheit und SQL im selben Segment | Heuristik, gezählt |  | 20 |

## Kernaussagen

Alle Aussagen sind automatisch aus dem Transkript extrahiert und nicht redaktionell geprüft. „Stelle“ sagt, wie genau der Sprung sitzt: auf die Sekunde (im Transkript wiedergefunden) oder Abschnittsanfang (bis zu drei Minuten vor der Aussage).

| Typ | Dokument | Stand | Zeit | Stelle | Aussage | Beleg |
| --- | --- | --- | --- | --- | --- | --- |
| Meinung | GxP Talk - Validierung vs. Nachhaltigkeit | 2026-10 | 23:01 | auf die Sekunde | KI sollte man eher wie einen Menschen betrachten, der mit Guardrails und Abläufen umgeben wird, statt als zertifizierbare Software. | [▶](https://www.youtube.com/watch?v=8emp-Fwo9fU&t=1381s) |
| Fakt | KI hat mich abgelöst \| Daten-WG Podcast mit Burkhardt Gasber | 2026-08 | 14:37 | auf die Sekunde | Für Datenschutz kann der mit Lovable entwickelte Code über GitHub exportiert und auf deutsche Server gelegt werden. | [▶](https://www.youtube.com/watch?v=oh-3_65IQ2Q&t=877s) |
| Warnung | KI hat mich abgelöst \| Daten-WG Podcast mit Burkhardt Gasber | 2026-08 | 33:34 | auf die Sekunde | Gasber hat den per Vibe Coding entstandenen Code nicht prüfen lassen und vermutet darin viel Slop. | [▶](https://www.youtube.com/watch?v=oh-3_65IQ2Q&t=2014s) |
| Fakt | BI Thinkers Talk nr.80 | 2026-07 | 47:47 | auf die Sekunde | Michael hat einen Skill geschrieben, der seine Custom Visuals auf Security-Probleme prüft, etwa auf Code, der nach Hause telefoniert; das ist ein Selbst-Audit. | [▶](https://www.youtube.com/watch?v=tXBcz_b1PQc&t=2867s) |
| Fakt | BI Thinkers Talk nr.78 | 2026-06 | 26:29 | auf die Sekunde | Claude lud im Demo-Projekt selbstständig die Azure-CLI-MSI-Datei herunter und startete die Installation, die der Nutzer nur bestätigte. | [▶](https://www.youtube.com/watch?v=Ot9vSKZabVE&t=1589s) |
| Warnung | BI Thinkers Talk nr.78 | 2026-06 | 27:04 | auf die Sekunde | Wer als Mensch nur alle paar Minuten Befehle eines Coding-Agenten bestätigt, kann nicht prüfen, ob Dateien oder Installationen schädlich sind; das öffnet Angriffsfläche. | [▶](https://www.youtube.com/watch?v=Ot9vSKZabVE&t=1624s) |
| Fakt | BI Thinkers Talk nr.76 | 2026-05 | 03:20 | auf die Sekunde | In Power BI Desktop können wegen fehlender Python-Installation aus Sicherheitsgründen keine Python-basierten Visuals wie Matplotlib, Plotly oder Seaborn genutzt werden. | [▶](https://www.youtube.com/watch?v=mlkP-6i5Kq8&t=200s) |
| Empfehlung | BI Thinkers Talk nr.77 | 2026-05 | 16:06 | auf die Sekunde | Bei Entwicklungsprojekten gehören Variablen von Anfang an in eine ENV-Datei, und eine gitignore-Datei sollte von Beginn an angelegt werden. | [▶](https://www.youtube.com/watch?v=eWfTt93anl4&t=966s) |
| Meinung | BI Thinkers Talk nr.77 | 2026-05 | 29:00 | auf die Sekunde | Wegen Latenzen muss viel Logik und Sicherheit im Gerät selbst stecken, von außen kann man nur eingreifen. | [▶](https://www.youtube.com/watch?v=eWfTt93anl4&t=1740s) |
| Warnung | BI Thinkers Talk nr.77 | 2026-05 | 43:07 | auf die Sekunde | Das Lesen von Variable-Library-Werten ließ das Programm unheimlich langsam werden, weshalb für die Demo Credentials direkt im Code verwendet wurden. | [▶](https://www.youtube.com/watch?v=eWfTt93anl4&t=2587s) |
| Fakt | LogiMAT Arena Atrium 2026 \| Expert Forum - Supply Chain Risiko Management | 2026-04 | 08:19 | auf die Sekunde | Naturkatastrophen, politische Entscheidungen und Cyberattacken zählen zu den zunehmenden Risiken für die Beschaffung. | [▶](https://www.youtube.com/watch?v=DFw664hd1IE&t=499s) |
| Warnung | BI Thinkers Talk n.74 | 2026-03 | 21:03 | Abschnittsanfang | Das Explore-Feature (Antwort erkunden) kann von Nutzern ohne Build-Permission verwendet werden, was von den Sprechern als Sicherheitsrisiko eingeordnet wird. | [▶](https://www.youtube.com/watch?v=rWE0gMx7v7I&t=1263s) |
| Warnung | BI Thinkers Talk n.74 | 2026-03 | 25:38 | auf die Sekunde | Das Explore-Feature ist nicht an die Build-Permission gekoppelt, sodass darüber Inhalte aus dem semantischen Modell zugänglich sein können, die im Bericht selbst nicht sichtbar sind. | [▶](https://www.youtube.com/watch?v=rWE0gMx7v7I&t=1538s) |
| Fakt | BI Thinkers Talk n.74 | 2026-03 | 26:43 | auf die Sekunde | Row-Level Security wird sowohl von Copilot als auch vom Explore-Feature respektiert, im Unterschied zu einer reinen Security-by-Obscurity durch versteckte Tabellen. | [▶](https://www.youtube.com/watch?v=rWE0gMx7v7I&t=1603s) |
| Empfehlung | BI Thinkers Talk n.74 | 2026-03 | 48:18 | auf die Sekunde | Für den Produktivbetrieb sollte statt einer persönlichen Anmeldung ein Service Principal verwendet werden. | [▶](https://www.youtube.com/watch?v=rWE0gMx7v7I&t=2898s) |
| Fakt | SSIS Integration Services: Microsoft Fabric Notebook per REST API starten | 2026-02 | 01:53 | auf die Sekunde | Für die Authentifizierung wird im Tenant eine App-Registrierung mit zugehörigem Service Principal angelegt. | [▶](https://www.youtube.com/watch?v=NvtZ-ehiTrg&t=113s) |
| Fakt | SSIS Integration Services: Microsoft Fabric Notebook per REST API starten | 2026-02 | 02:19 | Abschnittsanfang | Dem Service Principal müssen im Fabric-Arbeitsbereich (Workspace) explizit Berechtigungen zugewiesen werden. | [▶](https://www.youtube.com/watch?v=NvtZ-ehiTrg&t=139s) |
| Fakt | SSIS Integration Services: Microsoft Fabric Notebook per REST API starten | 2026-02 | 02:38 | auf die Sekunde | Der Service Principal erhält über ein Client Secret die Berechtigung, sich gegenüber der Fabric REST API auszuweisen. | [▶](https://www.youtube.com/watch?v=NvtZ-ehiTrg&t=158s) |
| Fakt | SSIS Integration Services: Microsoft Fabric Notebook per REST API starten | 2026-02 | 03:23 | auf die Sekunde | Die Projektparameter im SSIS-Paket enthalten Client ID, Tenant und Client Secret des Service Principals. | [▶](https://www.youtube.com/watch?v=NvtZ-ehiTrg&t=203s) |
| Fakt | SSIS Integration Services: Microsoft Fabric Notebook per REST API starten | 2026-02 | 05:35 | auf die Sekunde | Das Skript holt sich zunächst mit den hinterlegten Anmeldedaten einen Access Token. | [▶](https://www.youtube.com/watch?v=NvtZ-ehiTrg&t=335s) |
| Fakt | Digitalisierung seit 20 Jahren — wann sind wir endlich fertig? | 2026-02 | 23:36 | auf die Sekunde | Bei großflächig ausgerolltem Self-Service BI ist es nicht mehr Ziel der zentralen Abteilung, einen umfassenden Single Point of Truth zu etablieren, Security bleibt aber weiterhin zentral geregelt. | [▶](https://www.youtube.com/watch?v=jETxUNQSl-w&t=1416s) |
| Warnung | Prinzipien oder Paragrafen | 2026-02 | 27:08 | Abschnittsanfang | Ein reales Sicherheitsrisiko in der pharmazeutischen Produktion besteht darin, dass Angreifer eine Rezeptur unbemerkt um kleinste Mengen verändern könnten. | [▶](https://www.youtube.com/watch?v=6WhWLcuFvZE&t=1628s) |
| Fakt | Prinzipien oder Paragrafen | 2026-02 | 27:08 | Abschnittsanfang | Kritische Produktionsschritte sind laut Layher durch mehrfache unabhängige Kontrollsysteme abgesichert, sodass das Hacken eines einzelnen Systems nicht ausreicht, um ein schädliches Produkt in den Markt zu bringen. | [▶](https://www.youtube.com/watch?v=6WhWLcuFvZE&t=1628s) |
| Fakt | Prinzipien oder Paragrafen | 2026-02 | 42:11 | Abschnittsanfang | Moderne Produktionsanlagen bestehen aus vielen vernetzten Computersystemen, und da Software statistisch etwa einen Fehler pro 1000 Codezeilen enthält, ist schnelles Beheben auftretender Fehler unverzichtbar. | [▶](https://www.youtube.com/watch?v=6WhWLcuFvZE&t=2531s) |
| Fakt | BI Thinkers Talk n.72 | 2026-01 | 36:37 | auf die Sekunde | Seit kurzem lassen sich Notebooks in Fabric über eine Connection mit einem Service Principal ausführen, wodurch Secrets nicht mehr hartcodiert oder in einer JSON-Datei im Lakehouse abgelegt werden müssen. | [▶](https://www.youtube.com/watch?v=luk4S4ukKmg&t=2197s) |
| Empfehlung | Push statt Pull: So bringst du On-Prem-Daten mit SSIS nach Microsoft Fabric \| Fabric Tutorial | 2025-12 | 02:54 | auf die Sekunde | Für die Verbindung zu Azure-Komponenten muss die Verschlüsselung per Registry-Eintrag auf TLS 1.2 gesetzt werden. | [▶](https://www.youtube.com/watch?v=5HhNQZlB-1E&t=174s) |
| Warnung | Push statt Pull: So bringst du On-Prem-Daten mit SSIS nach Microsoft Fabric \| Fabric Tutorial | 2025-12 | 03:15 | auf die Sekunde | Fehlt der TLS-1.2-Registry-Eintrag, lässt sich die Verbindung zwar testen, die spätere Ausführung des Pakets schlägt aber mit einem Fehler fehl. | [▶](https://www.youtube.com/watch?v=5HhNQZlB-1E&t=195s) |
| Warnung | Mensch bleiben, wenn Power BI geht | 2025-11 | 1:07:30 | auf die Sekunde | Das BSI hat ein Papier zu Sicherheitsbedenken beim Einsatz generativer KI veröffentlicht, auf das im Gespräch verwiesen wird; Agentensysteme sind keine regelbasierten Systeme und lassen sich über versteckte Anweisungen in Inhalten umlenken. | [▶](https://www.youtube.com/watch?v=iB4vHRvaErE&t=4050s) |
| Fakt | Daten-WG Special: Power BI vs. Qlik -part2 | 2025-10 | 02:29 | auf die Sekunde | Die nutzerspezifische E-Mail-Adresse wurde in eine abstrakte Kundennummer umgewandelt, damit die Daten für alle Beteiligten anonym vorliegen. | [▶](https://www.youtube.com/watch?v=_Vh5fDfHWz4&t=149s) |
| Meinung | From Oracle to Empathy | 2025-09 | 30:06 | auf die Sekunde | Alexander Arvidsson hält Fabric zum Zeitpunkt der Aufnahme wegen fehlender grundlegender Sicherheitsfunktionen nicht für unternehmenstauglich. | [▶](https://www.youtube.com/watch?v=1yuQVABBrNs&t=1806s) |
| Empfehlung | BI Thinkers Talk nr.67 | 2025-09 | 41:23 | auf die Sekunde | Bei neueren Dataflow-Generationen sind Datenverbindungen an die erstellende Person gebunden, weshalb empfohlen wird, Connections konsequent freizugeben und nach Möglichkeit einen Service Principal für die Verbindung zu nutzen. | [▶](https://www.youtube.com/watch?v=G8s96sHUHac&t=2483s) |
| Warnung | 10 Jahre Power BI | 2025-07 | 17:15 | auf die Sekunde | Ein Sprecher warnt davor, Berichte über 'Publish to Web' zu veröffentlichen, weil dabei der Datenschutz komplett verloren geht. | [▶](https://www.youtube.com/watch?v=ZaDd1uxeLbI&t=1035s) |
| Fakt | Daten-WG Thinkers Talk nr.65 | 2025-07 | 28:22 | auf die Sekunde | Die Authentifizierung des Python-Skripts gegenüber OneLake erfolgt über ein Service Principal mit Client ID und Client Secret in einer Konfigurationsdatei. | [▶](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=1702s) |
| Warnung | Daten-WG Thinkers Talk nr.65 | 2025-07 | 30:01 | auf die Sekunde | KI-generierter Code liefert bei sicherheitsrelevanten Anforderungen nicht automatisch den Best-Practice-Weg, sondern zunächst nur eine einfache Lösung, solange man das nicht explizit vorgibt. | [▶](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=1801s) |
| Fakt | Daten-WG Thinkers Talk nr.65 | 2025-07 | 31:00 | auf die Sekunde | GitHub Copilot in VS Code weist teilweise darauf hin, wenn Code nach einem Secret oder Schlüssel aussieht, und schlägt vor, ihn abzusichern. | [▶](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=1860s) |
| Warnung | Daten-WG Thinkers Talk nr.65 | 2025-07 | 32:14 | auf die Sekunde | Es kursiert eine Geschichte, wonach Copilot bei entsprechender Anfrage Informationen aus E-Mails preisgegeben haben soll, deren Wahrheitsgehalt aber unklar ist. | [▶](https://www.youtube.com/watch?v=Fqt4gP1xB5w&t=1934s) |
| Fakt | 10 Jahre Power BI | 2025-07 | 1:29:51 | Abschnittsanfang | Ein Sprecher berichtet, dass ein lokal betriebenes LLM CSV-Daten verarbeiten kann, ohne dass die Daten den eigenen Rechner verlassen, was er aus Datenschutzsicht positiv bewertet. | [▶](https://www.youtube.com/watch?v=ZaDd1uxeLbI&t=5391s) |
| Fakt | Gaming + Real-Time-Analytics in Fabric = Fun-o-Meter @ Fabric Meetup | 2025-06 | 18:26 | auf die Sekunde | Aus Datenschutzgruenden werden keine Fotos hochgeladen; stattdessen extrahiert eine lokal laufende Bibliothek die Emotionsdaten aus dem Bild und schickt nur eine JSON-Datei an den Endpunkt. | [▶](https://www.youtube.com/watch?v=BDnwlOqRElY&t=1106s) |
| Fakt | BI Thinkers Talk nr.63 | 2025-06 | 43:08 | auf die Sekunde | Object Level Security erlaubt neben Row Level Security, ganze Tabellen auszublenden. | [▶](https://www.youtube.com/watch?v=9VX4-lLa0EI&t=2588s) |
| Warnung | BI Thinkers Talk Nr.62 | 2025-05 | 23:50 | Abschnittsanfang | Beim Aufbau der SQL-Query sollten Parameter beziehungsweise Platzhalter statt direkt eingefügter Werte verwendet werden, um SQL-Injection zu vermeiden. | [▶](https://www.youtube.com/watch?v=Wwvhv8WA2Qc&t=1430s) |
| Fakt | Fabric & Power BI Quarterly \| 2025 Q2 | 2025-04 | 32:06 | auf die Sekunde | Im Bereich Data Integration wurde Support für Mirroring in Kombination mit On-Premises- und Virtual-Network-Data-Gateways ergänzt, um gesicherten Zugriff auf firewallgeschützte Quellen zu ermöglichen. | [▶](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=1926s) |
| Fakt | The Day After Tomorrow – Nach der Einführung geht es erst richtig los \| Power BI Summit 2023 | 2023-03 | 22:16 | auf die Sekunde | Es gibt regelmäßige Gespräche mit Datenschutz, Informationssicherheit und Betriebsrat, um Reibungspunkte früh zu klären und Abnahmen nicht scheitern zu lassen. | [▶](https://www.youtube.com/watch?v=KwySyTxW_EI&t=1336s) |
| Fakt | The Day After Tomorrow – Nach der Einführung geht es erst richtig los \| Power BI Summit 2023 | 2023-03 | 33:53 | auf die Sekunde | Für das Berechtigungskonzept werden Windows-AD-Gruppen genutzt, Einzelfreigaben werden möglichst vermieden. | [▶](https://www.youtube.com/watch?v=KwySyTxW_EI&t=2033s) |
| Empfehlung | Microsoft Power BI Einführung \| Florian Wiefel \| Hans-Ulrik Harnisch \| M365 Summit Mai 2022 | 2022-06 | 08:32 | auf die Sekunde | Bei der Power-BI-Einführung wird empfohlen, Datenschutzbeauftragte und die Rechtsabteilung frühzeitig an einen Tisch zu holen. | [▶](https://www.youtube.com/watch?v=Z8vpSSOmG24&t=512s) |
| Fakt | 600 SQL-Tabellen in Fabric |  | 22:53 | Abschnittsanfang | Nach dem letzten Kenntnisstand des Gasts funktioniert OneLake-Security nur auf Ordner-, nicht auf Tabellenebene. | [▶](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=1373s) |
| Warnung | Was ist Self-Service und warum ist das so schwer? |  | 27:56 | Abschnittsanfang | Tom Martens befürchtet, dass auf die frühere Spreadsheet Hell durch generative KI-Agenten künftig eine Agent Hell folgen könnte. | [▶](https://www.youtube.com/watch?v=EVsJ6zyGUWc&t=1676s) |
| Fakt | Fabric & Power BI Quarterly · 2026-2 |  | 28:40 | auf die Sekunde | OneLake Security stellt dieselben Zugriffsinformationen sowohl nativen Fabric-Workloads als auch Third-Party-Workloads zur Verfügung. | [▶](https://www.youtube.com/watch?v=pTTYySb0Cyg&t=1720s) |
| Empfehlung | Was ist Self-Service und warum ist das so schwer? |  | 30:18 | auf die Sekunde | Eine sichere Self-Service-Plattform erfordert aus Sicht von Tom Martens permanentes Monitoring und kontinuierlichen Dialog mit den Anwendern statt eines einmalig abgeschlossenen Projekts. | [▶](https://www.youtube.com/watch?v=EVsJ6zyGUWc&t=1818s) |
| Warnung | Fabric & Power BI Quarterly · 2026-2 |  | 32:14 | auf die Sekunde | Komplexere Sicherheitsszenarien wie dynamische Row-Level Security und Dynamic Data Masking fehlen in OneLake Security noch und stehen auf der Roadmap. | [▶](https://www.youtube.com/watch?v=pTTYySb0Cyg&t=1934s) |
| Fakt | Fabric & Power BI Quarterly · 2026-3 |  | 36:45 | auf die Sekunde | Mit Delegated Shortcuts lässt sich ein Shortcut über Workspace Identity oder Service Principal anlegen, statt die Nutzeridentität durchzureichen. | [▶](https://www.youtube.com/watch?v=PW6MP-SDmRk&t=2205s) |
| Fakt | Fabric & Power BI Quarterly · 2026-3 |  | 39:29 | auf die Sekunde | Delegated Shortcuts erlauben eine Art Federation von Security: Eine Baseline-Berechtigung wird zentral im Lake definiert, die feingranulare Nutzerberechtigung im jeweiligen Team. | [▶](https://www.youtube.com/watch?v=PW6MP-SDmRk&t=2369s) |
| Fakt | Fabric & Power BI Quarterly · 2025 Q3 |  | 50:16 | auf die Sekunde | Fuer das Azure-Maps-Visual gibt es jetzt zwei zusaetzliche Tenant-Settings, mit denen sich das Subprocessing der Kartendaten ausserhalb der eigenen Region deaktivieren laesst. | [▶](https://www.youtube.com/watch?v=lZvpCBMKASM&t=3016s) |
| Fakt | Fabric & Power BI Quarterly · 2025 Q4 |  | 52:34 | auf die Sekunde | Customer Managed Key (CMK) für Fabric-Workspaces ist bereits in Public Preview, unterstützt aber noch nicht alle Fabric-Items. | [▶](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=3154s) |
| Fakt | Fabric & Power BI Quarterly · 2025 Q4 |  | 53:13 | auf die Sekunde | Workspace-Level Outbound Access Protection für Spark ist seit Anfang Oktober GA, als erstes GA-Feature im Advanced-Security-Komplex. | [▶](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=3193s) |

## Dokumente

| Dokument | Datum | Abdeckung | Sprungmarken |
| --- | --- | --- | --- |
| [Microsoft Power BI Einführung \| Florian Wiefel \| Hans-Ulrik Harnisch \| M365 Summit Mai 2022](https://www.youtube.com/watch?v=Z8vpSSOmG24) | 2022-06-01 | kernaussagen+zeitstempel | [06:03](https://www.youtube.com/watch?v=Z8vpSSOmG24&t=363s) · [36:09](https://www.youtube.com/watch?v=Z8vpSSOmG24&t=2169s) · [39:09](https://www.youtube.com/watch?v=Z8vpSSOmG24&t=2349s) |
| [Realtalk zu Self Service mit Power BI](https://www.youtube.com/watch?v=27rC2zefFOU) | 2024-02-01 | kernaussagen+zeitstempel | [02:02](https://www.youtube.com/watch?v=27rC2zefFOU&t=122s) · [08:02](https://www.youtube.com/watch?v=27rC2zefFOU&t=482s) · [11:03](https://www.youtube.com/watch?v=27rC2zefFOU&t=663s) |
| [Fabric & Power BI Quarterly · 2025 Q3](https://www.youtube.com/watch?v=lZvpCBMKASM) | — | kernaussagen+zeitstempel | [13:35](https://www.youtube.com/watch?v=lZvpCBMKASM&t=815s) · [15:35](https://www.youtube.com/watch?v=lZvpCBMKASM&t=935s) · [55:18](https://www.youtube.com/watch?v=lZvpCBMKASM&t=3318s) |
| [Fabric & Power BI Quarterly · 2025 Q4](https://www.youtube.com/watch?v=9TsHkV8sIRo) | — | kernaussagen+zeitstempel | [13:57](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=837s) · [54:44](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=3284s) · [57:48](https://www.youtube.com/watch?v=9TsHkV8sIRo&t=3468s) |
| [Fabric & Power BI Quarterly · 2026-1](https://www.youtube.com/watch?v=TYp5xCAU2AU) | 2026-01-01 | kernaussagen+zeitstempel | [09:01](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=541s) · [20:50](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=1250s) · [22:30](https://www.youtube.com/watch?v=TYp5xCAU2AU&t=1350s) |
| [Fabric & Power BI Quarterly · 2026-2](https://www.youtube.com/watch?v=pTTYySb0Cyg) | — | kernaussagen+zeitstempel | [26:53](https://www.youtube.com/watch?v=pTTYySb0Cyg&t=1613s) · [30:27](https://www.youtube.com/watch?v=pTTYySb0Cyg&t=1827s) · [31:59](https://www.youtube.com/watch?v=pTTYySb0Cyg&t=1919s) |
| [Prinzipien oder Paragrafen](https://www.youtube.com/watch?v=6WhWLcuFvZE) | 2026-02-01 | kernaussagen+zeitstempel | [09:56](https://www.youtube.com/watch?v=6WhWLcuFvZE&t=596s) · [11:50](https://www.youtube.com/watch?v=6WhWLcuFvZE&t=710s) · [14:37](https://www.youtube.com/watch?v=6WhWLcuFvZE&t=877s) |
| [fabscan · Governance checks for Fabric Apps](https://datenwgknowledgekitchen.com/fabscan_en.html) | 2026-12-01 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabscan_en.html) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan_en.html#:~:text=What%20you%20need%20and%20what%20fabscan%20then%20sees) · [Abschnitt](https://datenwgknowledgekitchen.com/fabscan_en.html#:~:text=Five%20questions%20instead%20of%20one%20score) |
| [Fabric & Power BI Quarterly \| 2025 Q2](https://www.youtube.com/watch?v=lAh9ajR2Nrw) | 2025-04-01 | kernaussagen+zeitstempel | [15:50](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=950s) · [17:31](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=1051s) · [30:50](https://www.youtube.com/watch?v=lAh9ajR2Nrw&t=1850s) |
| [ChartKitchen byDatenWG: Schnellstart](https://datenwgknowledgekitchen.com/chartkitchen-schnellstart.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/chartkitchen-schnellstart.html#:~:text=02%20%C2%B7%20Weiter%20in%20der%20Dokumentation) |
| [ChartKitchen byDatenWG — Quick Start](https://datenwgknowledgekitchen.com/chartkitchen-schnellstart_en.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/chartkitchen-schnellstart_en.html#:~:text=02%20%C2%B7%20Continue%20in%20the%20documentation) |
| [Security & Deployment of the byDatenWG Visuals](https://datenwgknowledgekitchen.com/visuals-sicherheit_en.html) | 2026-10-20 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/visuals-sicherheit_en.html) · [Abschnitt](https://datenwgknowledgekitchen.com/visuals-sicherheit_en.html#:~:text=08%20%C2%B7%20Contact%20%26%20status) · [Abschnitt](https://datenwgknowledgekitchen.com/visuals-sicherheit_en.html#:~:text=02%20%C2%B7%20Data%20flow%20%26%20network) |
| [Sicherheit & Betrieb der byDatenWG-Visuals](https://datenwgknowledgekitchen.com/visuals-sicherheit.html) | 2026-10-20 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/visuals-sicherheit.html) · [Abschnitt](https://datenwgknowledgekitchen.com/visuals-sicherheit.html#:~:text=03%20%C2%B7%20Was%20gespeichert%20wird) · [Abschnitt](https://datenwgknowledgekitchen.com/visuals-sicherheit.html#:~:text=02%20%C2%B7%20Datenfluss%20%26%20Netzwerk) |
| [Sankey trifft IBCS-Wasserfall](https://datenwgknowledgekitchen.com/sankey-wasserfall-post.html) | 2026-10-29 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/sankey-wasserfall-post.html#:~:text=Selbst%20umschalten) · [Abschnitt](https://datenwgknowledgekitchen.com/sankey-wasserfall-post.html#:~:text=Warum%20das%20im%20Controlling%20%2Aeine%20echte%20Alternative%2A%20ist) |
| [Fabric Alchemie: Fabric lernen, indem man es zusammenbraut](https://datenwgknowledgekitchen.com/fabric-alchemie-post.html) | 2026-10-01 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric-alchemie-post.html#:~:text=So%20funktioniert%27s) |
| [Sankey meets the IBCS waterfall](https://datenwgknowledgekitchen.com/sankey-wasserfall-post_en.html) | 2026-10-29 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/sankey-wasserfall-post_en.html#:~:text=Switch%20it%20yourself) · [Abschnitt](https://datenwgknowledgekitchen.com/sankey-wasserfall-post_en.html#:~:text=Why%20this%20is%20%2Aa%20real%20alternative%2A%20in%20controlling) |
| [So hackst du einen Power BI Bericht \| Power BI Tutorial](https://www.youtube.com/watch?v=GKLxM3317Xk) | 2025-09-01 | nur-zeitstempel | [00:01](https://www.youtube.com/watch?v=GKLxM3317Xk&t=1s) · [02:17](https://www.youtube.com/watch?v=GKLxM3317Xk&t=137s) |
| [Fabric App Toolchain](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette_en.html) | 2026-11-27 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric-app-werkzeugkette_en.html#:~:text=Tools) |
| [BI Thinkers Talk nr.63](https://www.youtube.com/watch?v=9VX4-lLa0EI) | 2025-06-01 | kernaussagen+zeitstempel | [40:40](https://www.youtube.com/watch?v=9VX4-lLa0EI&t=2440s) · [42:15](https://www.youtube.com/watch?v=9VX4-lLa0EI&t=2535s) · [43:55](https://www.youtube.com/watch?v=9VX4-lLa0EI&t=2635s) |
| [BI Thinkers Talk nr.67](https://www.youtube.com/watch?v=G8s96sHUHac) | 2025-09-01 | kernaussagen+zeitstempel | [16:16](https://www.youtube.com/watch?v=G8s96sHUHac&t=976s) · [19:28](https://www.youtube.com/watch?v=G8s96sHUHac&t=1168s) · [59:02](https://www.youtube.com/watch?v=G8s96sHUHac&t=3542s) |
| [Visual-Standards-Rechner: Paid, Flexibel oder MacGyver?](https://datenwgknowledgekitchen.com/visual-standards-rechner.html) | 2026-09-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/visual-standards-rechner.html) · [Abschnitt](https://datenwgknowledgekitchen.com/visual-standards-rechner.html#:~:text=Voreinstellungen%20%28Auswahl%2C%20min%20%C2%B7%20wahrscheinlich%20%C2%B7%20max%29) · [Abschnitt](https://datenwgknowledgekitchen.com/visual-standards-rechner.html#:~:text=v0.13%3A%20Entscheidungspfad%20und%20Wirkungsgraph) |
| [600 SQL-Tabellen in Fabric](https://www.youtube.com/watch?v=RtUiF1J5XEg) | — | kernaussagen+zeitstempel | [21:17](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=1277s) · [22:53](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=1373s) · [24:33](https://www.youtube.com/watch?v=RtUiF1J5XEg&t=1473s) |
| [Fabric & Power BI Quarterly · 2026-3](https://www.youtube.com/watch?v=PW6MP-SDmRk) | — | kernaussagen+zeitstempel | [36:35](https://www.youtube.com/watch?v=PW6MP-SDmRk&t=2195s) · [38:12](https://www.youtube.com/watch?v=PW6MP-SDmRk&t=2292s) · [39:46](https://www.youtube.com/watch?v=PW6MP-SDmRk&t=2386s) |
| [Microsoft Fabric End-to-End](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Sicherheit%20%26%20Compliance) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Snippet%20%C2%B7%20View%20f%C3%BCr%20Ad-hoc-Analysen) · [Abschnitt](https://datenwgknowledgekitchen.com/fabric_einsteiger_guide_v1.html#:~:text=Die%20drei%20Plattform-Schichten%20unter%20den%20Workloads) |
| [Wie viel CO₂ steckt in einem Token?](https://datenwgknowledgekitchen.com/ki-co2-simulator.html) | 2026-07-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/ki-co2-simulator.html#:~:text=Anhang%3A%20Quellen%20%26%20Annahmen) |
| [Power BI vs. Qlik](https://www.youtube.com/watch?v=vd1r02bj9Qk) | 2026-01-01 | kernaussagen+zeitstempel | [07:12](https://www.youtube.com/watch?v=vd1r02bj9Qk&t=432s) · [10:48](https://www.youtube.com/watch?v=vd1r02bj9Qk&t=648s) |
| [The Day After Tomorrow – Nach der Einführung geht es erst richtig los \| Power BI Summit 2023](https://www.youtube.com/watch?v=KwySyTxW_EI) | 2023-03-01 | kernaussagen+zeitstempel | [21:05](https://www.youtube.com/watch?v=KwySyTxW_EI&t=1265s) · [51:11](https://www.youtube.com/watch?v=KwySyTxW_EI&t=3071s) |
| [LogiMAT Arena Atrium 2026 \| Expert Forum - Supply Chain Risiko Management](https://www.youtube.com/watch?v=DFw664hd1IE) | 2026-04-01 | kernaussagen+zeitstempel | [00:02](https://www.youtube.com/watch?v=DFw664hd1IE&t=2s) · [43:42](https://www.youtube.com/watch?v=DFw664hd1IE&t=2622s) · [46:48](https://www.youtube.com/watch?v=DFw664hd1IE&t=2808s) |
| [Wie wahrscheinlich ist die KI-Apokalypse?](https://datenwgknowledgekitchen.com/pdoom-ki-risiko.html) | 2026-06-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/pdoom-ki-risiko.html#:~:text=Neue%20Stimmen) · [Abschnitt](https://datenwgknowledgekitchen.com/pdoom-ki-risiko.html#:~:text=Wie%20man%20diese%20Zahlen%20%2Alesen%20sollte%2A) |
| [Mythos Data Vault und richtig große Modelle](https://www.youtube.com/watch?v=rrCi0lnGrCg) | 2025-07-01 | kernaussagen+zeitstempel | [20:50](https://www.youtube.com/watch?v=rrCi0lnGrCg&t=1250s) · [30:58](https://www.youtube.com/watch?v=rrCi0lnGrCg&t=1858s) |
| [Power BI Update März 2026](https://www.youtube.com/watch?v=ASwcPvbMRZc) | 2026-03-01 | kernaussagen+zeitstempel | [07:53](https://www.youtube.com/watch?v=ASwcPvbMRZc&t=473s) |
| [KI hat mich abgelöst \| Daten-WG Podcast mit Burkhardt Gasber](https://www.youtube.com/watch?v=oh-3_65IQ2Q) | 2026-08-01 | kernaussagen+zeitstempel | [14:06](https://www.youtube.com/watch?v=oh-3_65IQ2Q&t=846s) · [15:43](https://www.youtube.com/watch?v=oh-3_65IQ2Q&t=943s) · [42:31](https://www.youtube.com/watch?v=oh-3_65IQ2Q&t=2551s) |
| [BI Thinkers Talk n.74](https://www.youtube.com/watch?v=rWE0gMx7v7I) | 2026-03-01 | kernaussagen+zeitstempel | [11:17](https://www.youtube.com/watch?v=rWE0gMx7v7I&t=677s) · [21:03](https://www.youtube.com/watch?v=rWE0gMx7v7I&t=1263s) · [25:56](https://www.youtube.com/watch?v=rWE0gMx7v7I&t=1556s) |
| [Daten-WG BI Thinkers Talk nr.66](https://www.youtube.com/watch?v=DQENmzAkNqw) | 2025-08-01 | kernaussagen+zeitstempel | [17:48](https://www.youtube.com/watch?v=DQENmzAkNqw&t=1068s) · [49:02](https://www.youtube.com/watch?v=DQENmzAkNqw&t=2942s) · [57:09](https://www.youtube.com/watch?v=DQENmzAkNqw&t=3429s) |
| [MockupKitchen byDatenWG: Dokumentation](https://datenwgknowledgekitchen.com/mockupkitchen-doku.html) | 2026-12-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-doku.html#:~:text=Inhalt) · [Abschnitt](https://datenwgknowledgekitchen.com/mockupkitchen-doku.html#:~:text=Spec%20%26%20Deploy) |
| [dwg cli: Fabric App und Power-BI-Bericht aus einer App-Spec](https://datenwgknowledgekitchen.com/dwg-cli.html) | 2026-12-09 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/dwg-cli.html#:~:text=Fr%C3%BChe%20Vorschau) |
| [dwg cli · A Fabric App and a Power BI report from one app spec](https://datenwgknowledgekitchen.com/dwg-cli_en.html) | 2026-12-09 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/dwg-cli_en.html#:~:text=Early%20preview) |
| [BI Thinkers Talk nr.68](https://www.youtube.com/watch?v=VD1N68Fhoco) | 2025-10-01 | kernaussagen+zeitstempel | [35:54](https://www.youtube.com/watch?v=VD1N68Fhoco&t=2154s) · [42:07](https://www.youtube.com/watch?v=VD1N68Fhoco&t=2527s) · [43:39](https://www.youtube.com/watch?v=VD1N68Fhoco&t=2619s) |
| [IBCS-Berichte in Power BI: Standard statt Bauchgefühl](https://datenwgknowledgekitchen.com/blog/ibcs-reporting-power-bi.md) | 2026-09-15 | nur-text | [Abschnitt](https://datenwgknowledgekitchen.com/blog/ibcs-reporting-power-bi.md#:~:text=Governance%20nicht%20vergessen%3A%20Custom%20Visuals%20sauber%20ausrollen) |
| [Power BI Update Mai 2025](https://www.youtube.com/watch?v=zkfdfc5fo-E) | 2025-05-01 | nur-zeitstempel | [11:21](https://www.youtube.com/watch?v=zkfdfc5fo-E&t=681s) |

40 von 86 angezeigt, vollständige Liste in der JSON-Datei (https://datenwgknowledgekitchen.com/wissensgraph/library/sicherheit.json).

## Hinweise

Kernaussagen und Beziehungen sind maschinell erzeugt und nicht redigiert. Heuristische Kanten zählen Erwähnungen, keine Bedeutung. Bei Widersprüchen gilt das Video.

So zitieren: Daten-WG, <Dokumenttitel>, <mm:ss>, <url>

- Wiki-Ansicht: https://datenwgknowledgekitchen.com/wissensgraph/#n=topic%3Asicherheit
- Graph-Sicht: https://datenwgknowledgekitchen.com/wissensgraph/graph.html#n=topic%3Asicherheit&f=topic%3Asicherheit
