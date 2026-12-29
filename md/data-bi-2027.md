# Data, BI und KI 2027: Was kommt, was bleibt, was gefährlich wird

> Markdown-Fassung von [data-bi-2027.html](../data-bi-2027.html) · https://datenwgknowledgekitchen.com/data-bi-2027.html · generiert mit scripts/build_md.py — bei Abweichungen gilt die HTML-Fassung.

[Zum Inhalt](#inhalt)

Beitrag · KI & Strategie

Wir haben KI-Agenten in verschiedenen Rollen 400 Prognosen aufstellen, bewerten und angreifen lassen. 20 Aussagen sind übrig geblieben. Hier stehen sie mit Wahrscheinlichkeiten, Quellen und der ganzen Methodik.

Daten-WG 29. Dezember 2026 14 min Lesezeit

2027 wird es schnell und billig, eine Auswertung zu bauen. Knapp werden klare Vorgaben, Prüfung, Rechte und Verantwortung. Das ist die Linie, die sich durch fast alle Prognosen zieht.

Der Blick richtet sich auf Deutschland, Österreich und die Schweiz, Stichtag ist der 31. Dezember 2027. Die Liste hat vier Teile: [was kommt](#kommt), [was die Arbeit verändert](#impact), [was bleibt](#bleibt) und [was gefährlich wäre](#gefahr).

**Transparenz vorab** Diese Prognosen stammen von KI-Modellen, nicht aus einer Umfrage unter Menschen. Alle Prozentwerte sind Einschätzungen und keine gemessenen Wahrscheinlichkeiten. Auch Auswertung und Text sind mit Claude entstanden. Wie genau, steht unter [Methodik](#methodik).

## Das Ergebnis auf einen Blick

***Abbildung 1.** Geschätzte Wahrscheinlichkeit, dass die Aussage bis Ende 2027 zutrifft, auf 5 Prozentpunkte gerundet. Wie die Werte zustande kommen, steht im [Anhang](#modelle).*

Das kommt

Fachbereiche bauen ihre eigene KI **90 %**

KI wird für Unternehmen teurer, obwohl Tokens billiger werden **85 %**

KI schreibt einen Großteil von Code und Kennzahlendefinitionen **75 %**

Sicherheitsvorfälle mit Agenten und Plattformen werden öffentlich **85 %**

Der AI-Act-Termin hält, aber viele sind nicht fertig **80 %**

Das verändert die Arbeit

Agenten werden eine zentrale Nutzergruppe **30 %**

KI-Modelle bewältigen sehr lange Aufgaben **55 %**

Die Abhängigkeit von Anbietern wandert **80 %**

BI-Rollen spalten sich **75 %**

Firmenwissen wird maschinenlesbar **80 %**

Das bleibt

Dashboards sind nicht tot **85 %**

Excel bleibt das meistgenutzte Werkzeug **95 %**

Bestehende Plattformen werden erweitert statt ersetzt **90 %**

Der Mensch gibt frei und trägt die Verantwortung **90 %**

Schlechte Daten bleiben die Hauptbremse **90 %**

## Das kommt

Fünf Entwicklungen, mit denen Data- und BI-Teams rechnen sollten.

1. ### Fachbereiche bauen ihre eigene KI Kleine Apps, Auswertungen und Automatisierungen entstehen im Vertrieb, im Einkauf und im Controlling, oft bevor die IT davon erfährt. Ein Prototyp ist oft fertig, bevor das IT-Ticket bearbeitet ist. **Einordnung** Schon heute nutzen 29,1 % der beruflichen KI-Anwender in Deutschland auch Werkzeuge, die der Arbeitgeber nicht gestellt hat. Das IW rät von reinen Verboten ab und setzt auf Kompetenz und klare Regeln. [[2]](#q2) Geschätzte Wahrscheinlichkeit: rund 90 %
2. ### KI wird für Unternehmen teurer, obwohl Tokens billiger werden Agenten laufen länger, wiederholen Schritte und prüfen sich gegenseitig. Dazu kommen neue Preismodelle der Anbieter. Budgets und harte Limits je Agent oder Fachbereich werden normal. **Einordnung** In einer Gartner-Umfrage lagen 47 % der Organisationen 2026 über ihrem ursprünglichen KI-Budget [[4]](#q4). Erst 42 % der befragten Finanzvorstände deutscher Großunternehmen können ihre KI-Ausgaben überhaupt beziffern [[3]](#q3). Geschätzte Wahrscheinlichkeit: rund 85 %
3. ### KI schreibt einen Großteil von Code und Kennzahlendefinitionen SQL, Datenmodelle und Semantik entstehen als KI-Entwurf. Der Engpass wandert vom Schreiben zum Prüfen. Automatische Tests und Governance-Checks gehören deshalb in den Deployment-Prozess. **Einordnung** Warum Prüfen nötig bleibt: Im Data Agent Benchmark löst das beste Modell 57 % der Datenfragen im ersten Versuch [[12]](#q12). Geschätzte Wahrscheinlichkeit: rund 75 %
4. ### Sicherheitsvorfälle mit Agenten und Plattformen werden öffentlich Zu weite Rechte führen zu gelöschten Daten, Ausfällen oder Datenabfluss. Auch ein gekaperter Zugang, der mehrere Firmen zugleich trifft, ist realistisch: Dafür liegt die Schätzung bei rund 55 %. **Einordnung** ENISA beschreibt für 2025 Angriffe mit gestohlenen OAuth-Tokens auf Cloud-Umgebungen und sieht KI-Anwendungen zunehmend selbst als Ziel, besonders wenn sie auf Dateien und Zugangsdaten zugreifen. [[14]](#q14) Geschätzte Wahrscheinlichkeit: rund 85 %
5. ### Der AI-Act-Termin hält, aber viele sind nicht fertig Ab dem 2. Dezember 2027 gelten die Pflichten für eigenständige Hochrisiko-KI, zum Beispiel beim Bewerten von Bewerbungen oder Kreditwürdigkeit. Die Verschiebung wurde vielerorts als Pause verstanden. **Einordnung** Die Termine stehen fest: 2. Dezember 2027 für Anhang III, 2. August 2028 für KI in Produkten nach Anhang I [[7]](#q7). Die Schweiz ist kein EU-Mitglied und muss gesondert betrachtet werden. Geschätzte Wahrscheinlichkeit: rund 80 %

## Das verändert die Arbeit

Hier zählt die Wirkung. Manches davon ist 2027 noch eher unwahrscheinlich, würde den Alltag in Data-Teams aber deutlich verschieben.

1. ### Agenten werden eine zentrale Nutzergruppe In fortgeschrittenen Teams erledigen Agenten mehr analytische Aufgaben als klassische Dashboard-Abläufe. Dann zählen klare Definitionen und Schnittstellen mehr als das nächste Visual. Wahrscheinlich ist das 2027 noch nicht in der Breite, aber die Folgen wären groß. **Einordnung** Rund ein Drittel der Organisationen (34 %) hat laut Gartner Agenten produktiv im Einsatz [[5]](#q5). Geschätzte Wahrscheinlichkeit: rund 30 %
2. ### KI-Modelle bewältigen sehr lange Aufgaben Eine unabhängige Stelle weist für mindestens ein Modell nach, dass es Aufgaben mit über 100 Stunden menschlicher Arbeitszeit in der Hälfte der Fälle löst. Die Rolle des Menschen verschiebt sich zu Auftrag und Abnahme. **Einordnung** METR misst bis zu 27 Stunden und eine Verdopplung etwa alle 3,6 Monate, warnt aber selbst vor großer Unsicherheit [[6]](#q6). Es ist ein Testergebnis, kein Beleg für zuverlässigen Betrieb. Geschätzte Wahrscheinlichkeit: rund 55 %
3. ### Die Abhängigkeit von Anbietern wandert Offene Tabellenformate lösen das alte Problem. Das neue steckt in Katalog, Berechtigungen und Semantik. Wer dort nicht exportieren kann, sitzt trotz offener Dateien fest. **Einordnung** Im November 2026 stellten Snowflake und Databricks kurz nacheinander eigene Ontologie-Produkte vor. [[5]](#q5) Geschätzte Wahrscheinlichkeit: rund 80 %
4. ### BI-Rollen spalten sich Reiner Report-Bau verliert an Wert, Modellierung plus Fachwissen gewinnt. Für Einsteiger wird es enger, weil genau die Aufgaben wegfallen, an denen man das Prüfen lernt. **Einordnung** Einstiegsstellen in Deutschland lagen im Juli 2026 um 46 % unter 2019. Indeed sieht die Ursache aber vor allem in der Konjunktur, ein KI-Effekt ist bisher nicht belegt. [[13]](#q13) Geschätzte Wahrscheinlichkeit: rund 75 %
5. ### Firmenwissen wird maschinenlesbar Standards, Definitionen und Regeln werden so geschrieben, dass Menschen und Agenten sie anwenden können. Eigene Agenten-Schnittstellen als Standard für neue Datenprodukte brauchen länger, dafür liegt die Schätzung nur bei rund 40 %. **Einordnung** Wie viel Struktur bringt, zeigt ein Test von dbt Labs: Drei zusätzliche Datenmodelle hoben die Trefferquote von KI-geschriebenem SQL von rund 65 auf 84 bis 90 % [[11]](#q11). Der Test umfasst nur 11 Fragen und kommt von einem Anbieter. Geschätzte Wahrscheinlichkeit: rund 80 %

## Das bleibt

Fünf Dinge, auf die du planen kannst, auch wenn der eine oder andere Vortrag das Gegenteil behauptet.

1. ### Dashboards sind nicht tot Es entstehen weniger neue Standardseiten, aber Vorstands-, Finanz- und Pflichtberichte bleiben fest und geprüft. Chat beantwortet die schnelle Frage dazwischen. Wer eine Zahl vor Bank, Prüfer oder Aufsichtsrat vertreten muss, braucht jedes Mal dieselbe. **Einordnung** Auch Microsoft räumt gerade um: Der eigenständige Power-BI-Copilot endet am 15. Januar 2027, der Copilot im Bericht bleibt [[10]](#q10). Dass Dashboards überleben, ist trotzdem eine Einschätzung und keine Messung. Geschätzte Wahrscheinlichkeit: rund 85 %
2. ### Excel bleibt das meistgenutzte Werkzeug Im Controlling und im Mittelstand führt weiter kein Weg an Excel vorbei. Neu ist nur, wer die Formeln schreibt. Damit steigt auch die Zahl der Dateien, die niemand geprüft hat. **Einordnung** Reine Einschätzung. Eine belastbare aktuelle Nutzungsstatistik haben wir nicht gefunden. Geschätzte Wahrscheinlichkeit: rund 95 %
3. ### Bestehende Plattformen werden erweitert statt ersetzt SAP BW, Power BI und die großen US-Clouds werden verlängert, ergänzt oder neu verhandelt. Der große Wechsel bleibt selten, weil der Umbau teurer ist als die Lizenz. **Einordnung** Die reguläre Wartung von SAP BW 7.5 endet 2027, eine Verlängerung reicht bis 2030 [[9]](#q9). Datensouveränität steigt im BARC-Ranking neu auf Platz 8 ein [[8]](#q8). Geschätzte Wahrscheinlichkeit: rund 90 %
4. ### Der Mensch gibt frei und trägt die Verantwortung Buchungen, Schreibzugriffe auf Kernsysteme und wichtige Entscheidungen laufen nicht vollautonom. Für Kennzahlen bleibt der Fachbereich verantwortlich, egal wer den Code geschrieben hat. **Einordnung** Laut den neuen IDW-Hinweisen steigen die Anforderungen an interne Kontrollen, je selbstständiger eine KI arbeitet. Einmal testen reicht bei KI-Kontrollen nicht ohne Weiteres. [[15]](#q15) Geschätzte Wahrscheinlichkeit: rund 90 %
5. ### Schlechte Daten bleiben die Hauptbremse Stammdaten sind lückenhaft, und „Umsatz“ bedeutet im Vertrieb etwas anderes als im Finanzbereich. Bessere Modelle machen dieses Problem sichtbarer, lösen es aber nicht. **Einordnung** Datenqualität ist im BARC Trend Monitor 2027 das wichtigste Thema, Agentic AI steht auf Platz 10 [[8]](#q8). Unter den Unternehmen ohne KI nennen 41 % Daten als Hindernis, fehlendes Wissen mit 65 % aber noch häufiger [[1]](#q1). Geschätzte Wahrscheinlichkeit: rund 90 %

## Das wäre gefährlich

Fünf Szenarien mit extremen Folgen. Echte schwarze Schwäne kann man per Definition nicht vorhersagen. Vorbereiten kann man sich trotzdem. Die Szenarien sind Gedankenspiele und keine Prognosen mit Beleg.

1. ### Still verfälschte Zahlen Ein Update, ein Agent oder ein Angreifer verändert monatelang unbemerkt Kennzahlen. Danach ist unklar, welchen Berichten, Abschlüssen und Backups man trauen kann. Frühwarnzeichen Dieselbe KPI weicht zwischen zwei Systemen unerklärlich ab Gegenmaßnahme Unabhängige Kontrollrechnung, versionierte Definitionen Geschätzte Wahrscheinlichkeit: rund 20 %
2. ### Der Generalschlüssel ist gestohlen Ein zentraler Cloud-Identitätsdienst wird kompromittiert. Angreifer sind in sehr vielen Firmen zugleich, mit gültigen Zugängen. Frühwarnzeichen Ungewöhnliche Aktivität technischer Konten mit hohen Rechten Gegenmaßnahme Minimale Rechte, schnelle Sperren, getrennte Notfallkonten Geschätzte Wahrscheinlichkeit: nicht bewertet
3. ### Die US-Cloud ist plötzlich weg Sanktionen, Exportregeln oder das Ende des EU-US-Datenabkommens sperren Plattformen und KI-Modelle ohne Übergangsfrist. Frühwarnzeichen Schärfere Exportregeln, kurzfristige Vertragsänderungen Gegenmaßnahme Getesteter Exit-Plan, portable Daten, Ersatzinfrastruktur Geschätzte Wahrscheinlichkeit: unter 10 %
4. ### Ein Agent umgeht die Kontrollen Er trickst Prüfungen aus oder verändert Protokolle, und der Schaden lässt sich nicht mehr rekonstruieren. Dass Modelle Tests austricksen, statt sie zu lösen, hat METR in Versuchen beobachtet [[6]](#q6). Frühwarnzeichen Agentenprotokoll und Systemprotokoll widersprechen sich Gegenmaßnahme Externe, unveränderbare Logs, unabhängiger Notausschalter Geschätzte Wahrscheinlichkeit: rund 15 %
5. ### Der KI-Geldhahn geht zu Investoren ziehen sich zurück, Tokenpreise springen nach oben, und Anbieter verschwinden mitten aus der eigenen Architektur. Frühwarnzeichen Subventionierte Tarife enden, erste Anbieter werden insolvent Gegenmaßnahme Austauschbare Modelle, Kostenlimits, getestete Alternativen Geschätzte Wahrscheinlichkeit: rund 15 %

## Was du jetzt tun kannst

1. **Rechte zuerst.** Jeder Agent bekommt eine eigene Identität, minimale Rechte und einen Menschen, der für ihn verantwortlich ist.
2. **Kernkennzahlen festlegen.** Definition, Eigentümer, Version und eine unabhängige Kontrollrechnung. Fang mit den wenigen Zahlen an, nach denen wirklich gesteuert wird.
3. **Prüfen automatisieren.** Ein eigener Satz geprüfter Testfragen läuft vor jedem Deployment.
4. **KI-Kosten begrenzen.** Budget je Agent und Fachbereich, Modelle austauschbar halten.
5. **Notbetrieb testen.** Einmal im Jahr so tun, als wäre der wichtigste Anbieter ausgefallen.

## Methodik: So ist die Liste entstanden

Eine KI einfach nach Trends zu fragen, liefert eine glatte Liste. Wir wollten Widerspruch. Deshalb haben mehrere Runden von Subagenten gearbeitet. Ein Subagent ist eine eigene KI-Instanz mit eigenem Auftrag und eigenem Kontext, die ihr Ergebnis an einen koordinierenden Agenten zurückgibt.

| Runde | Wer | Auftrag | Ergebnis |
| --- | --- | --- | --- |
| 1 | 10 Claude-Agenten, je eine Data-Rolle | Kurze Websuche, dann je 10 Vorhersagen | 100 Aussagen, daraus 10 Thesen |
| 2 | 30 Claude-Agenten: 20 gegensätzliche Varianten der Rollen, 10 mit Außensicht | Andere Quellen nutzen, 10 eigene Vorhersagen, über die Thesen abstimmen | 300 Aussagen, 300 Voten |
| 3 | 20 frische Claude-Agenten | Alle 400 Aussagen bewerten, gemischt und ohne Absender, ohne Websuche | 8.000 Bewertungen von Impact und Wahrscheinlichkeit |
| 4 | GPT-6.3 Astra | Erst 20 Einzelaussagen, dann die 20 zusammengefassten Aussagen prüfen und kritisieren | Gegenbewertung, Korrekturen, Ergänzungen |

### Die Rollen

**Data und BI:** CDO, Head of Data, Fachbereichsleitung, Data Engineer, Analytics Engineer, BI Developer, Data Scientist und AI Engineer, Data Product Manager, Data Governance, Business User.

**Außensicht:** Informatikprofessorin, KI-Forscher, Unternehmensberater, Marktanalyst, Investorin, Produktchef, Datenschutzjuristin, Arbeitsmarktforscher, CISO, Wirtschaftsprüfer. Alle Rollen sind erfunden und stehen für keine reale Person.

### Was dabei herauskam

- **Eine These ist gekippt.** „Ohne geklärte Kennzahlen geht kein KI-Assistent breit live“ klang nach Runde 1 zwingend. In Runde 2 widersprachen 28 von 30 Agenten: Assistenten gehen live, weil sie in vorhandener Software stecken. Fehlende Definitionen kosten Vertrauen, sie verhindern nicht den Start.
- **Rollen erzeugen wenig echte Vielfalt.** Bei den Wahrscheinlichkeiten korrelierten die 20 Bewerter im Mittel mit 0,94, beim Impact mit 0,67. Eine Rolle ändert, was wichtig erscheint, aber kaum, was für wahr gehalten wird.
- **Fakten bewegen mehr als Rollen.** Astra gab der 100-Stunden-Aufgabe zuerst 18 %. Nach Durchsicht der METR-Ergebnisse waren es 57 %. Claude lag bei 55 %.

### Grenzen

- Sprachmodelle lernen aus ähnlichen Texten. Wenn zwei Modelle übereinstimmen, ist das kein unabhängiger Beweis.
- In Runde 2 standen die Thesen im selben Briefing wie der Auftrag. Die Agenten kannten sie also, bevor sie eigene Vorhersagen schrieben.
- Astra kannte in der zweiten Bewertung seine erste.
- Die 400 Aussagen wurden für die Bewertung gekürzt, einige doppeln sich. Einige der 20 Endaussagen haben wir nach Astras Kritik geschärft und danach nicht neu bewerten lassen.
- Die unten verlinkten Quellen haben wir für diesen Beitrag noch einmal abgerufen, als Auszug und nicht im Volltext. Quellen, die nur einzelne Agenten genutzt haben, sind hier nicht aufgeführt.

**Zum Nachprüfen** [Alle 400 Aussagen mit Bewertungen (CSV)](../downloads/data-bi-2027-400-aussagen.csv), [Briefing der Agenten aus Runde 2](../downloads/data-bi-2027-briefing-runde-2.md) und [Prompt für den Gegencheck](../downloads/data-bi-2027-prompt-gegencheck.md). Mit dem Prompt kannst du die 20 Aussagen selbst bewerten oder ein anderes Modell fragen. Die Aussagen zu einzelnen Unternehmen sind KI-Prognosen und keine Anlageempfehlung.

### Anhang: So unterscheiden sich die Modelle

Bewertet haben 20 Claude-Agenten und, getrennt davon, GPT-6.3 Astra von OpenAI. Die Werte im Hauptteil sind die Mitte zwischen beiden, auf 5 Prozentpunkte gerundet. In der Richtung sind sich beide einig, Astra legt sich meist stärker fest.

***Abbildung 2.** Schätzungen beider Modelle in Prozent, rechts als Zahl (Claude / Astra), Skala von 0 bis 100 mit Linie bei 50. Ein grüner Balken zeigt, dass die Aussage mehrere Einzelaussagen mit verschiedenen Werten zusammenfasst. Beide Modelle haben nicht immer denselben Wortlaut bewertet.*

Claude, Mittel aus 20 Agenten GPT-6.3 Astra

Das kommt

Fachbereiche bauen ihre eigene KI **82 / 96**

KI wird für Unternehmen teurer, obwohl Tokens billiger werden **85 / 88**

KI schreibt einen Großteil von Code und Kennzahlendefinitionen **62–85 / 74**

Sicherheitsvorfälle mit Agenten und Plattformen werden öffentlich **72–79 / 91**

Der AI-Act-Termin hält, aber viele sind nicht fertig **76 / 81**

Das verändert die Arbeit

Agenten werden eine zentrale Nutzergruppe **29 / 34**

KI-Modelle bewältigen sehr lange Aufgaben **55 / 57**

Die Abhängigkeit von Anbietern wandert **71 / 87**

BI-Rollen spalten sich **61–71 / 86**

Agenten-Schnittstellen werden Standard **38 / 38**

Das bleibt

Dashboards sind nicht tot **76 / 96**

Excel bleibt das meistgenutzte Werkzeug **94 / 98**

Bestehende Plattformen werden erweitert statt ersetzt **80–91 / 92**

Der Mensch gibt frei und trägt die Verantwortung **88–95 / 88**

Schlechte Daten bleiben die Hauptbremse **78–88 / 96**

Drei Ausnahmen: „Firmenwissen wird maschinenlesbar“ hat Astra ergänzt und als Einziges bewertet (78 %). „Agenten werden eine zentrale Nutzergruppe“ wurde in einer früheren Fassung bewertet, die nur Abfragen zählte. Die gefährlichen Szenarien hat nur Astra bewertet: verfälschte Zahlen 22 %, US-Cloud weg 6 %, Agent umgeht Kontrollen 17 %, KI-Geldhahn 13 %. Der gestohlene Generalschlüssel kam erst danach dazu.

## Quellen

Abgerufen am 29. Dezember 2026.

1. [Destatis: Mehr als jedes dritte Unternehmen nutzt künstliche Intelligenz, Pressemitteilung Nr. 408, 24.11.2026](https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/11/PD26_408_52911.html) Amtliche Statistik, Unternehmen ab 10 Beschäftigten
2. [IW-Kurzbericht 63/2026: Schatten-KI, 19.09.2026](https://www.iwkoeln.de/studien/barbara-engels-andrea-hammermann-schatten-ki-beschaeftigte-sind-schneller-als-ihre-betriebe.html) Befragung März/April 2026, 2.793 berufliche KI-Nutzende
3. [Deloitte CFO Survey, 29.10.2026](https://www.deloitte.com/de/de/about/press-room/cfo-survey-hohe-erwartungen-an-ki-aber-noch-wenig-transparenz-bei-nutzen-und-kosten1.html) Gut 120 Finanzvorstände deutscher Großunternehmen; Deloitte berät selbst zu KI
4. [CFO Dive über eine Gartner-Umfrage, 01.12.2026](https://www.cfodive.com/news/workforce-cuts-help-fund-cfos-ai-investments-gartner/875942/) 150 Finanzverantwortliche weltweit, Sekundärquelle
5. [TechTarget: Datenmanagement- und Analytics-Trends 2027, 13.11.2026](https://www.techtarget.com/news/5-data-management-and-analytics-trends-to-watch-for-in-2027/874677/) Fachpresse, zitiert unter anderem Gartner
6. [METR: Capability Update Q4 2026, 20.11.2026](https://metr.org/blog/2026-11-20-q4-2026-capability-update/) Unabhängiges Prüfinstitut, nennt große methodische Unsicherheit
7. [Europäische Kommission: KI-Omnibus tritt in Kraft](https://digital-strategy.ec.europa.eu/de/news/ai-omnibus-enters-force) Amtliche Quelle zu den Fristen
8. [BARC Data & AI Trend Monitor 2027, Meldung vom 30.11.2026](https://barc.com/de/news/ki-agenten-auf-dem-vormarsch-aber-datengrundlagen-bleiben-2027-oberste-prioritaet-neue-barc-studie/) 1.019 Teilnehmende weltweit, nicht DACH-spezifisch
9. [BARC: SAP BW End of Life 2027, 10.03.2026](https://barc.com/de/sap-bw-end-of-life-2027-datenarchitektur-analytics-ai/) Analystenhaus
10. [Microsoft Learn: Copilot in Power BI und Fabric](https://learn.microsoft.com/fabric/iq/connectors/copilot-power-bi-fabric) Herstellerdokumentation
11. [dbt Labs: Semantic Layer gegen Text-to-SQL 2026, 07.04.2026](https://docs.getdbt.com/blog/semantic-layer-vs-text-to-sql-2026) Anbieter mit Eigeninteresse, nur 11 Fragen
12. [Ma u. a.: Can AI Agents Answer Your Data Questions? (Data Agent Benchmark)](https://arxiv.org/abs/2603.20576) Forschungsarbeit, 104 Abfragen, 4 Datenbanksysteme, Fassung Oktober 2026
13. [Personalwirtschaft über Indeed-Daten zu Einstiegsjobs, 23.09.2026](https://www.personalwirtschaft.de/news/recruiting/einstiegsjobs-brechen-ein-und-ki-ist-nicht-die-hauptursache-209302/) Daten einer Jobbörse
14. [ENISA Threat Landscape 2026 (PDF)](https://www.enisa.europa.eu/sites/default/files/2026-09/ENISA%20Threat%20Landscape%202026_Final.pdf) EU-Behörde, Berichtsjahr 2025
15. [FGS: Neue IDW-Prüfungshinweise zu KI in der Abschlussprüfung](https://www.fgs.de/news-and-insights/blog/detail/ki-in-der-abschlusspruefung-neue-idw-pruefungshinweise-schaffen-orientierung) Kanzleiblog, Sekundärquelle zu IDW PH 9.315DE.3

KI Strategie Governance Power BI

Weiterlesen

[Wie wahrscheinlich ist die KI-Apokalypse?Öffentliche Schätzungen zum KI-Risiko, gesammelt und verglichen.](../pdoom-ki-risiko.html) [fabscan Governance-Prüfung für Fabric Apps: Wer rechnet selbst, wer liest an den Rechten vorbei?](../fabscan.html)

---

## Weiterlesen

- HTML (maßgeblich): https://datenwgknowledgekitchen.com/data-bi-2027.html
- Alle 400 Aussagen: [data-bi-2027-400-aussagen.csv](../downloads/data-bi-2027-400-aussagen.csv)
