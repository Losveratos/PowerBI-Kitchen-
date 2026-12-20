# Ein Jahr KI-gestützte Entwicklung: Was belegbar ist

## Jahresbilanz 2026 der Daten-WG Knowledge Kitchen: Output, Aufwand, Qualität und die Forschung im Vergleich

**Whitepaper · Michael Tenner, Daten-WG · Dezember 2026 · Entwurf v0.4**

*Evidenz-Kennzeichnung wie im Thesenpapier vom Juli: **[M]** gemessen (Git-Historie, Changelogs,
Audit-Berichte) · **[A]** Annahme (gesetzt und begründet) · **[S]** Schätzung oder Modellrechnung ·
**[H]** Hypothese. Alle Rohzahlen und Skripte liegen in `whitepaper-2026/daten/`.*

---

## Auf einer Seite

**Im Juli habe ich zu früh „marktfähig“ gesagt.** Drei Tage nach dem Thesenpapier fand ein
Agenten-Audit 32 bestätigte Fehler in dem Visual, das ich in zehn Tagen gebaut hatte. **Nach meiner
Erfahrung ist seitdem nicht das Bauen der Engpass, sondern das Prüfen und Entscheiden** [H]; gemessen
habe ich meine Zeitaufteilung nicht (Kapitel 9). Und der größte Wert liegt nicht im Tempo: **Ohne
Agenten hätte ich als Fachexperte ohne Entwicklerteam diese Software nicht gebaut** [H].

| Gemessen | Wert | Was das heißt |
| --- | --- | --- |
| Output seit Mai | 6 Produkte, ~95.000 Zeilen Code, Website, Datenstories; 1.292 Commits, 98 % mit KI-Agent [M] | Ein Portfolio, gebaut von einer Person mit Agenten |
| Aufwand seit 16.07. | 246 h (Zeitstempel) bis 305 h (Eigenangabe), ~700 € Werkzeuge [M] [A] | 45 bis 60 Stunden im Monat |
| Kostenhebel | **14 bis 29**, Juli gleich gerechnet 8 bis 18 [S] | Stabil zweistellig, auch mit Pflege; kein ROI |
| Qualität | 32 bestätigte Audit-Funde, mindestens 4 je 1.000 Zeilen (Literatur 1 bis 25); heute 199 Render-Tests [M] [S] | Qualität entsteht nicht von selbst, lässt sich aber herstellen |
| Forschung | randomisierte Studien: −19 bis +56 % | Prozente, keine Faktoren; unser Fall misst etwas anderes |

**Für Entscheider heißt das:** Rechnet mit Faktoren nur für neue, abgegrenzte Fachwerkzeuge in
festen Plattformen. Budgetiert Prüfung und Abnahme, nicht nur das Bauen. Und klärt, wer Code
freigibt, der nicht von Entwicklern stammt (Kapitel 6.4 und 11). Kapitel 11 nennt sieben Lehren mit
Beleg, Grenze und den Bedingungen, unter denen sie sich übertragen lassen.

*Interessenlage: Ich gebe die untersuchten Produkte heraus und berate dazu. Das Papier ist eine
Fallserie aus einem Haus, keine unabhängige Studie; jede Zahl trägt ihre Evidenzstufe, die Skripte
liegen offen.*

---

## Management Summary

Im Juli 2026 habe ich in einem Thesenpapier gezeigt, wie ich als Controlling-Experte mit einem
KI-Agenten in zehn Tagen ein Power-BI-Visual baue. Die Schwäche war offen benannt: ein einziger Fall.
Dieses Papier ist die Gegenprobe fünf Monate später.

**Die fünf Befunde**

1. **Der Output ist real und hat sich vervielfacht.** Aus einem Werkzeug wurden sechs
   Software-Produkte (ChartKitchen, P&L Statement, dataKitchenGantt, MockupKitchen, fabscan und die
   dwg cli mit Plugin für Claude Code) mit zusammen rund 95.000 Zeilen Code, dazu eine Website mit
   über 100 Seiten und Datenstories mit weiteren rund 20.000 Zeilen. 1.292 Commits in zwei
   Repositories, 98 % davon mit einem KI-Agenten als Autor oder Co-Autor. [M]
2. **Der Aufwand blieb überschaubar.** Rund 45 bis 50 Stunden pro Monat laut Zeitstempeln, 50 bis 60
   Stunden nach eigener Einschätzung, dazu rund 90 bis 185 € Abo pro Monat. [M] [A]
3. **Gleich gerechnet ist der Kostenhebel über fünf Monate stabil geblieben.** Mit derselben Methode
   und einem Abschlag von 50 % auf KI-Code liegt er für das Portfolio seit Juli bei 14 bis 29, für den
   Juli-Sprint bei 8 bis 18. Ohne Abschlag sind es 30 bis 62 gegen 17 bis 38, ohne die besonders
   schnell entstandene dwg cli 10 bis 24. Auch mit Pflege, Audits und Abnahmen bleibt der Hebel
   zweistellig. [S]
4. **Qualität entsteht nicht von selbst, aber sie lässt sich herstellen.** Der Stand, den ich im Juli
   „marktfähig“ nannte, hatte im ersten adversarialen Audit 32 bestätigte Fehler, zwei davon schwer.
   Das sind mindestens 4 je 1.000 Zeilen, ein Wert in der Spanne, die die Literatur für ausgelieferte
   Software nennt. Seitdem prüfen Agenten-Audits, Render-Tests (83 auf 199 Fälle) und
   Desktop-Abnahmen jede größere Welle. Weggeworfen wurde der Sprint-Code nicht: 84 bis 91 % seiner
   Zeilen stehen fünf Monate später unverändert; ein Qualitätsurteil ist das nicht (Kapitel 6.3).
   [M] [S]
5. **Die Forschung widerspricht uns nicht, sie grenzt uns ein.** Randomisierte Studien finden
   Effekte zwischen −19 % und +56 %, nicht das Zehn- bis Hundertfache. Große Gewinne zeigen sich bei
   neuer Software, klar umrissenen Aufgaben und innerhalb dessen, was die KI zuverlässig kann. Unser
   Fall misst zudem etwas anderes: nicht schnellere Entwickler, sondern eine Fähigkeit, die vorher
   fehlte. [M] [H]

---

## 1 · Ausgangspunkt: Das Thesenpapier vom Juli

Das Thesenpapier „Zehn Tage bis zum marktfähigen Stand“ (v2.2, Juli 2026) dokumentierte den Bau von
ChartKitchen byDatenWG, einem Power-BI-Custom-Visual für Controlling-Berichte:

- 10 Kalendertage, 124 Commits, ~60 Releases, ~10.200 Zeilen Kern-Code [M]
- ~20 h dokumentierte Steuerungszeit plus ~180 € Werkzeugkosten [M]
- klassischer Wiederbeschaffungswert 150.000 bis 350.000 € nach drei Verfahren [S]
- Kostenhebel 29 bis 161, symmetrisch gerechnet 13 bis 93 [S]

Es stellte fünf Thesen auf: (1) KI × Framework × Domänenexpertise statt KI allein, (2) Git als
Fundament, (3) Build-vs.-Buy verschiebt sich, (4) Verhandlungsmacht gegenüber Lizenzanbietern,
(5) Open Source und KI verstärken sich gegenseitig. These 1 und 2 galten als am Fall belegt, 3 als
Rechnung, 4 und 5 als Hypothesen.

**Die Fragen dieses Papiers:**

1. Was war der Mehrwert, und was davon ist belegbar?
2. Was ist der Output, und wie ist die Qualität?
3. Halten die Thesen vom Juli, wenn man fünf Monate und mehrere Produkte dazunimmt?
4. Was findet die Forschung, und wo stehen wir im Vergleich?
5. Was hat sich in der Arbeitsweise seit dem Anfang verändert?

---

## 2 · Methode

**Datenquellen.** Die Git-Historie des Repos `PowerBI-Kitchen-` (1.331 Commits inklusive Merges,
1.168 ohne, Stand 19.12.2026) und des Repos `dwg-cli` (124 Commits ohne Merges seit 23.10.2026), die
Changelogs der Visuals, die Audit-Berichte in den Produktordnern, die Review-Protokolle der
Datenstories, `STATUS.md`, `BACKLOG.md` und die Pull Requests über die GitHub-API. Das Skript
`daten/git_kennzahlen.py` ordnet jeden Commit über seine Dateipfade einem oder mehreren Fällen zu,
bestimmt seinen Typ und seine KI-Co-Autoren und schreibt `daten/git_kennzahlen.json`. Die
Hebelrechnung steht in `daten/hebel.py`, die Prüfung der Typ-Heuristik in
`daten/validiere_heuristik.py`. [M]

**KI-Anteil.** Ein Commit zählt als KI-gestützt, wenn ein Agent Autor ist oder im Commit-Text als
Co-Autor eingetragen ist. Das trifft auf 1.149 von 1.168 Commits im Website-Repo (98 %) und auf alle
124 Commits der dwg cli zu. [M]

**Aufwand, zwei Wege.**

- *Zeitstempel* [M]: Commits mit weniger als 60 Minuten Abstand bilden eine Sitzung. Ihre Dauer ist
  die Spanne vom ersten bis zum letzten Commit plus 20 Minuten Vorlauf. Zur Kalibrierung: Für die
  zehn Tage im Juli ergibt das 33 h, dokumentiert waren 20 h. Die Methode misst also eher die Zeit, in
  der Agenten arbeiten, als reine Steuerungszeit. Ab Oktober verdichten Squash-Merges mehrere
  Sitzungen zu einem Commit, dort unterschätzt sie. Die Netto-Richtung über das ganze Jahr ist
  deshalb offen.
- *Eigenangabe* [A]: 50 bis 60 h pro Monat, einschließlich Nachdenken, Testen in Power BI Desktop und
  Abstimmung. Sie ist die strengere Basis und wird in allen Rechnungen als Obergrenze geführt.

**Werkzeugkosten** [A]: Claude Max (100 $ im Monat) bis Mitte November, danach Claude Ultra (200 $
im Monat). Für den 16.07. bis 19.12. sind das rund 650 $, bei einem Kurs von 0,92 € rund 600 €;
mit Zusatzbudgets runde ich auf **700 €** auf. Alle Beträge in diesem Papier sind in Euro.

**Output.** Code-Zeilen ohne Leerzeilen, Kommentare, Tests, gebaute Dateien und Fremdbibliotheken
[M]. In den Stories zählen auch HTML-Seiten mit Fließtext (rund 5.500 der 17.200 Klima-Zeilen), in den
Produkten Übersetzungstabellen (rund 2.500 Zeilen). Das Juli-Papier zählte alle Zeilen der Quelldateien, also mit Leer- und Kommentarzeilen. Nach
der Juli-Regel hatte ChartKitchen am 15.07. 9.032 Zeilen (eine Woche später rund 10.000, das sind die
~10.200 im Thesenpapier), nach der hier verwendeten Regel 7.722. Alle Vergleiche verwenden die neue
Regel für beide Zeitpunkte. Weil Code-Zeilen ein schlechtes Maß für Nutzen sind (Kapitel 8), stehen
daneben funktionale Maße: Chart-Modi, Vorlagen, Feldrollen, Releases, Seiten. [M]

**Commit-Typen.** Jeder Commit wird über seine Betreffzeile einem von drei Typen zugeordnet:
*Funktion* (neu oder ausgebaut), *Wartung* (Fehler beheben, prüfen und testen, dokumentieren) oder
*Release* (Versionsstand, Pakete, Statusdateien). Die Regeln habe ich an 100 zufälligen, von Hand
eingeordneten Commits festgelegt und an 50 weiteren geprüft (Ziehung mit festem Seed im Skript).
Über alle 150 Commits ist ein als Wartung erkannter Commit zu 88 % tatsächlich Wartung (35 von 40,
95-%-Intervall 74 bis 95 %), erkannt werden 76 % der Wartungs-Commits (35 von 46). Die
Stichwortliste aus Entwurf v0.1 lag bei 62 % bzw. 57 %. Grenze: Ich habe die Stichprobe selbst
eingeordnet, und beim Holdout war die Vorhersage sichtbar. [M]

**Die Heuristik taugt nicht für Zeitvergleiche.** Ihre Trefferquote ändert sich über das Jahr, weil
sich mit Workflow und Modellen auch die Betreffzeilen ändern:

| Zeitraum | Stichprobe | Wartung von Hand | Wartung laut Heuristik | Trefferquote |
| --- | ---: | ---: | ---: | ---: |
| Mai bis Juli | 66 | 30 % (21 bis 42 %) | 29 % | 0,85 |
| August, September | 37 | 30 % (17 bis 46 %) | 32 % | 0,91 |
| Oktober bis Dezember | 47 | 32 % (20 bis 46 %) | 19 % | 0,53 |

Von Hand eingeordnet ist der Wartungsanteil **über das Jahr flach bei rund 30 %**. Für Zeittrends
verwende ich deshalb nur die Handstichprobe, die Heuristik nur für Anteile innerhalb eines
Zeitraums. [M]

**Ein Bruch in der Arbeitsweise.** Bis Juli liefen Änderungen als direkte Commits. Ab August kamen
Pull Requests dazu, ab Oktober häufig zusammengefasst per Squash-Merge, im November mit mehreren
parallelen Agenten-Sitzungen.

| Monat | 05 | 06 | 07 | 08 | 09 | 10 | 11 | 12 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Commits (ohne Merges) | 65 | 130 | 211 | 145 | 128 | 109 | 314 | 66 |
| Merge-Commits | 0 | 0 | 5 | 15 | 15 | 14 | 78 | 36 |
| Squash-Commits | 0 | 0 | 0 | 0 | 4 | 30 | 11 | 18 |
| Pull Requests eröffnet | 0 | 0 | 1 | 8 | 11 | 31 | 53 | 50 |
| Fix-Anteil (Stichwort im Betreff) | 8 % | 11 % | 10 % | 12 % | 9 % | 5 % | 3 % | 0 % |

*[M], Dezember bis 19.12. Squash-Commits: Betreff endet auf „(#Nummer)“.*

Zeitreihen über diesen Bruch hinweg sind nur eingeschränkt vergleichbar. Vor allem der Rückgang des
Fix-Anteils ab Oktober ist **kein Qualitätssignal**: Fixes verschwinden in zusammengefassten
PR-Commits. Der Sprung der Commits im November fällt mit 78 PR-Merges aus parallelen Sitzungen
zusammen.

**Kurz erklärt**

- *Commit*: eine gespeicherte Änderung in Git. *Pull Request (PR)*: ein Änderungsvorschlag, der in
  den Hauptstand übernommen wird. *Squash-Merge*: viele Commits eines PR werden zu einem einzigen.
- *Agent*: ein KI-Modell, das selbständig Dateien liest, Code schreibt, Tests startet und Commits
  anlegt, hier Claude in Claude Code.
- *Render-Test*: ein automatischer Screenshot des Visuals für einen festen Testfall, verglichen mit
  dem erwarteten Bild. *Adversarialer Audit*: Agenten suchen gezielt Fehler, andere Agenten prüfen
  jede Fundstelle am Code nach.
- *Desktop-Abnahme*: Ich prüfe eine Version von Hand in Power BI Desktop, bevor sie veröffentlicht
  wird.
- *Greenfield / Brownfield*: neue Software / Arbeit an gewachsenem Bestand.
- *COCOMO II*, *Function Points*: anerkannte Verfahren, um den Aufwand klassischer
  Software-Entwicklung aus der Größe zu schätzen. *Personenmonat (PM)*: ein Monat Arbeit einer
  Person, 152 Stunden.
- *Kostenhebel*: Wiederbeschaffungswert geteilt durch den tatsächlichen Invest. Kein ROI.

---

## 3 · Output: Was entstanden ist

### 3.1 Die Software-Produkte

| Produkt | Start | Stand 12/2026 | Code (Zeilen) | Aufwand laut Zeitstempel | Evidenz |
| --- | --- | --- | ---: | ---: | :-: |
| ChartKitchen byDatenWG | 06.07. | 1.62, 14 Chart-Modi, IBCS-Vorlagen C01 bis C25, 23 Feldrollen, 4 Sprachen | 25.200 (15.07.: 7.700) | 84 h | [M] |
| P&L Statement byDatenWG | 01.08. | 1.12, Mega-Table, Treiberbaum, Sankey, Bilanz und Cashflow | 15.600 | 35 h | [M] |
| MockupKitchen | 18.09. | 0.15, Browser-Werkzeug für Berichtsskizzen, Live-Modus mit Agent | 19.400 | 38 h | [M] |
| fabscan | 01.11. | 0.8, Governance-Prüfung für Fabric Apps und Tenant | 6.200 | ≥ 7 h | [M] |
| dataKitchenGantt | 05.08. | 2.3 | 3.400 | 6 h | [M] |
| dwg cli mit Plugin für Claude Code | 23.10. | 0.1, eine App-Spec → Fabric App und Power-BI-Bericht, Paritätstest, MCP-Server, Plugin seit 12/2026 | 25.000 | 33 h | [M] |
| **Summe** | | | **~94.600** | **~203 h** | |

*Die 203 h enthalten den Juli-Sprint (33 h) und sind nicht mit den 246 h seit 16.07. in Kapitel 4
zu vergleichen, die zusätzlich Website und Stories enthalten.*

ChartKitchen ist seit dem 15.07. auf das 3,3-Fache gewachsen (nach der Juli-Zählregel von 9.000 auf
rund 30.500 Zeilen, ebenfalls ×3,4). Aus einem Sprint ist ein gepflegtes Produkt mit
Release-Konvention, Agent-Guide, Audits und Desktop-Abnahmen geworden.

### 3.2 Jedes Werkzeug ab Tag 0: Entwicklung und Wartung im Vergleich

Legt man alle Werkzeuge auf eine gemeinsame Zeitachse, die beim jeweils ersten Commit mit Tag 0
beginnt, werden sie vergleichbar. [M]

![Abb. 1: Kumulierte Commits und Code-Zeilen je Werkzeug ab dem ersten Commit (Tag 0).](abb/fig-tag0-kumuliert.svg)

- **Steiler Start, dann Plateaus mit Wellen.** ChartKitchen erreichte in den ersten zehn Tagen
  114 Commits, danach wächst es in Schüben: einer Audit-Welle im Oktober, einer Vorlagen-Welle im
  November. P&L zeigt dasselbe Muster, nur flacher. MockupKitchen wächst bis heute gleichmäßig.
- **Code wächst in Schüben.** Gemessen in Code-Zeilen (hinzugefügt minus gelöscht, inklusive Leer-
  und Kommentarzeilen, daher höher als in Tabelle 3.1) erreichten MockupKitchen und P&L rund 22.000
  Zeilen nach 90 bzw. 124 Tagen, ChartKitchen rund 30.500 nach 149 Tagen.
- **Die dwg cli wuchs am schnellsten.** In 56 Tagen entstanden rund 31.000 Zeilen, mehr als bei
  jedem Visual im selben Zeitraum. Sie baut auf den fertigen Visuals und MockupKitchen auf. Ob
  Bausteine das nächste Werkzeug generell beschleunigen, zeigt ein einzelner Fall nicht. [M] [H]
- **Die Datenstories verlaufen anders.** Die Klima-Stories wuchsen in drei abgegrenzten Projekten
  über vier Monate auf rund 20.000 Zeilen, mit langen Pausen dazwischen. [M]

**Wartung: kein einheitliches Muster.** Mit der Typ-Heuristik (Kapitel 2), je Werkzeug ab Tag 0:

| Werkzeug | Wartungsanteil Tag 0 bis 29 | ab Tag 30 | Unterschied |
| --- | ---: | ---: | --- |
| ChartKitchen | 24 % (n = 137) | 38 % (n = 192) | steigt |
| P&L Statement | 9 % (n = 33) | 44 % (n = 93) | steigt |
| MockupKitchen | 39 % (n = 61) | 18 % (n = 54) | fällt, möglicherweise Messartefakt |
| dwg cli | 46 % (n = 13) | 30 % (n = 111) | n zu klein |
| Klima-Stories | 42 % (n = 59) | 30 % (n = 10) | n zu klein, drei getrennte Projekte |

![Abb. 2: Wartungsanteil je Werkzeug in den ersten 30 Tagen und danach.](abb/fig-tag0-wartung.svg)

Statistisch tragfähig ist nur der **Anstieg bei den beiden ältesten Produkten** auf rund 40 %. Er
ist eher unterschätzt: Ihr zweiter Abschnitt fällt in die Monate, in denen die Heuristik Wartung
seltener erkennt. Beim Rückgang von MockupKitchen ist es umgekehrt, er fällt genau in diese Monate und
kann ganz oder teilweise ein Messartefakt sein. Für dwg cli und die Klima-Stories ist eine Seite zu
dünn besetzt. Eine plausible Deutung für den Anstieg: ChartKitchen und P&L sind veröffentlicht, haben
Nutzer und eine Release-Konvention mit Doku in mehreren Sprachen. [M] [H]

Über das ganze Jahr ist rund ein Drittel der Commits Wartung (Handstichprobe 31 %, n = 150). Der
erste Sprint ist also nicht repräsentativ, aber „Wartung wird zum Hauptteil“ lässt sich aus den
Daten nicht ableiten. [M]

### 3.3 Die Website als eigener Fall

datenwgknowledgekitchen.com ist ebenfalls vollständig KI-gestützt entstanden: News-Startseite im
Zeitungsstil, Folgen-Bibliothek mit über 100 Videos, Dokumentationen in Deutsch und Englisch,
Lernpfade, Werkzeuge im Browser, eine Ausgabe für KI-Agenten (`llms.txt` und Markdown-Fassungen aller
Seiten), selbst gehostete Schriften und Datenschutz ohne Drittanbieter. Im Repo liegen 244 HTML-Dateien
mit rund 171.000 Zeilen. Laut Zeitstempel flossen rund 145 h in alles, was keinem anderen Fall
zugeordnet ist. [M]

### 3.4 Die Datenstories als eigener Fall

| Story | Umfang | Qualitätssicherung | Evidenz |
| --- | --- | --- | :-: |
| **Wer redet mit?** Talkshow- und Podcast-Gäste (12/2026), ~2.600 Zeilen Code, Aufwand nicht messbar* | eigene Datenbank, 4.772 Folgen, ~10.000 Auftritte, Abgleich mit dem Lobbyregister, Explorer mit Filtern | Pipeline mit Zahlen-Check (`check_numbers.py`), Prüfliste für unsichere Fälle, Peer-Review v1 | [M] |
| **Klima der Welt:** Wärmestreifen 3D (Story und Power-BI-Visual), Strommix, E-Auto-Klimabilanz (07 bis 11/2026), ~17.200 Zeilen Code, 18 h | drei Stories, ein Visual, Monte-Carlo-Modell, interaktives Whitepaper | Strommix: Panel aus sieben Persona-Reviews in zwei Runden, E-Auto: adversariales Review, 10.000 Ziehungen und Tornado-Analyse | [M] |

Die Stories zeigen einen zweiten Typ von Mehrwert: nicht schneller Code, sondern Recherche,
Datenaufbereitung und Gegenprüfung in einem Umfang, den ein Einzelner sonst nicht leisten würde.
Die Talkshow-Datenbank etwa umfasst 14 Pipeline-Schritte von der Abfrage bis zur Klassifikation.

\* Die Talkshow-Story wurde in drei Squash-Commits zusammengeführt; die Sitzungen dahinter sind in
der Historie nicht sichtbar.

---

## 4 · Aufwand und Kosten

| Zeitraum | Zeitstempel | Eigenangabe | Werkzeuge |
| --- | ---: | ---: | ---: |
| 06.07. bis 15.07. (Thesenpapier) | 33 h | 20 h dokumentiert | ~180 € |
| 16.07. bis 19.12. (inkl. dwg cli) | 246 h | 255 bis 305 h | ~700 € |
| Gesamtjahr ab 12.05. (ohne dwg cli) | 310 h | | |

*[M] für die Zeitstempel, [A] für die Eigenangabe und die Werkzeugkosten.*

**Pro Monat** liegt die gemessene Zeit im Website-Repo von Juni bis November bei 32 bis 63 h, im Mittel
45 h; mit der dwg cli (33 h von Oktober bis Dezember) sind es seit 16.07. rund 48 h im Monat, knapp
unter der Eigenangabe von 50 bis 60 h. Die Commits schwanken stärker: von 109 im Oktober bis 314
im November. Der Sprung fällt mit dem Wechsel zu parallelen Agenten-Sitzungen und Pull Requests
zusammen (Kapitel 2). Commits je Stunde sind über diesen Wechsel hinweg kein belastbares Maß. [M]

![Abb. 3: Commits und geschätzte Stunden pro Monat im Website-Repo, Mai bis Dezember 2026 (ohne dwg cli).](abb/fig-monate.svg)

**Gesamtinvest seit Juli** [S], alle Stunden voll den Produkten zugerechnet (auch die für Website und
Stories, das ist bewusst ungünstig für die KI-Seite):

| | 246 h (Zeitstempel) | 305 h (Eigenangabe) |
| --- | ---: | ---: |
| interner Satz 100 €/h, plus 700 € Werkzeuge | ~25.300 € | ~31.200 € |
| externer Satz 250 €/h, plus 700 € Werkzeuge | ~62.200 € | ~77.000 € |

Werkzeugkosten machen 1 bis 3 % aus. Wie im Juli gilt: Der Engpass ist die Zeit des Menschen,
der weiß, was gebaut werden soll.

---

## 5 · Der Kostenhebel, gleich gerechnet

**Methode, für Juli und Portfolio identisch** (`daten/hebel.py`) [S]:

- *Wiederbeschaffungswert*: COCOMO II je Produkt (A = 2,94, E = 1,10, Aufwandsmultiplikatoren 0,4 bis
  0,5 für ein erfahrenes Spezialistenteam [A]; nominal wäre 1,0, die Annahme wirkt also gegen den
  Hebel), 9.000 € je Personenmonat intern, 900 bis 1.200 € je Tag
  extern. Je Produkt gerechnet, weil Aufwand mit der Größe überproportional wächst. Zweites
  Verfahren wie im Juli: Function Points per Backfiring (50 Zeilen je Function Point, 8 bis 15 h je
  Function Point), linear in der Größe.
- *Was zählt*: für den Juli ChartKitchen am 15.07. (7.722 Zeilen), für das Portfolio alles, was seit
  dem 16.07. neu entstand: der Zuwachs von ChartKitchen plus P&L, MockupKitchen, fabscan, Gantt und
  dwg cli (86.900 Zeilen). Die Datenstories (19.800 Zeilen) stehen getrennt, weil COCOMO für
  Analyse-Pipelines nur bedingt passt.
- *Invest*: Stunden mal Satz plus Werkzeuge. Juli 33 h (Zeitstempel) bis 45 h (20 h dokumentiert plus
  15 bis 25 h für den Vollumfang laut Thesenpapier) und 180 €; Portfolio 246 bis 305 h und 700 €.
- *Symmetrisch*: Wert und Stunden zum selben Satz, intern gegen intern, extern gegen extern.
- *Abschlag für KI-Code* [A]: Studien zeigen mehr duplizierten Code seit KI-Werkzeugen (GitClear,
  Kapitel 8), aber keine Zahl, um wie viel Code-Zeilen den Wert überschätzen. Ich setze deshalb einen
  Abschlag als Annahme und zeige, wie das Ergebnis darauf reagiert. Leitwert: 50 %.

**Ergebnis**

| Kostenhebel, symmetrisch | Abschlag 0 % | 25 % | **50 % (Leitwert)** | 75 % |
| --- | ---: | ---: | ---: | ---: |
| Juli · ChartKitchen-Sprint | 17 bis 38 | 12 bis 27 | **8 bis 18** | 4 bis 8 |
| Produkte seit 16.07. | 30 bis 62 | 22 bis 45 | **14 bis 29** | 7 bis 14 |
| Produkte + Datenstories | 37 bis 76 | 27 bis 55 | **17 bis 36** | 8 bis 17 |

| Gegenprobe | Juli | Produkte seit 16.07. |
| --- | ---: | ---: |
| Function Points, 50 % Abschlag, symmetrisch | 6 bis 21 | 10 bis 31 |
| COCOMO, 50 % Abschlag, Extremwerte (Wert intern gegen Stunden extern bis Wert extern gegen Stunden intern) | 4 bis 43 | 7 bis 71 |
| Wiederbeschaffungswert, COCOMO, 50 % Abschlag | 47 bis 148 T€ | 0,57 bis 1,8 Mio € |

![Abb. 4: Kostenhebel mit derselben Methode für den Juli-Sprint und das Portfolio seit Juli.](abb/fig-hebel.svg)

**Lesart.** Gleich gerechnet ist der Hebel für das Portfolio **nicht kleiner** als im Juli, sondern
eher größer. Das gilt bei jedem Abschlag und mit beiden Verfahren. In Entwurf v0.1 stand das
Gegenteil; der Rückgang war ein Artefakt, weil ich nur für das Portfolio einen Abschlag und
asymmetrische Extremwerte verwendet hatte. Die richtige Beobachtung dahinter bleibt: Pflege, Audits,
Abnahmen und Doku kosten Zeit, die ein Sprint nicht zeigt. Diese Zeit steckt in den 246 bis 305
Stunden, und trotzdem bleibt der Hebel zweistellig. [S]

**Warum er nicht sinkt.** Je Stunde entstanden im Juli-Sprint 172 bis 234 Code-Zeilen, im Portfolio
285 bis 353, obwohl dort auch die 145 Stunden für die Website mitgezählt sind. Treiber sind parallele
Sitzungen und vor allem die dwg cli (25.000 Zeilen in 33 Stunden, auf fertigen Bausteinen). Ohne sie
liegt der Leitwert bei **10 bis 24**. „Pflege kostet nichts“ folgt daraus nicht; sie wird durch
schnelleres Bauen an anderer Stelle aufgewogen. [S]

**Warum die Juli-Zahl hier anders ist als im Thesenpapier.** Im Juli lag der symmetrische Hebel bei
13 bis 93. Er beruhte auf 10.200 Zeilen nach alter Zählregel, einem Wiederbeschaffungswert aus drei
Verfahren (150 bis 350 T€) und ohne Abschlag. Mit der Methode dieses Papiers ergeben sich ohne
Abschlag 17 bis 38, mit 50 % Abschlag 8 bis 18. Der Juli-Wert war also eher optimistisch gerechnet,
nicht falsch.

**Wie robust ist das?** Selbst mit 75 % Abschlag (nur ein Viertel der Zeilen zählt) und der
Eigenangabe als Stundenbasis bleibt der Hebel für das Portfolio bei rund 7. Unter 1 fällt er erst,
wenn man über 95 % der Zeilen als wertlos ansieht. [S]

**Was der Hebel nicht ist.** Kein ROI. Er vergleicht vermiedene Wiederbeschaffungskosten mit dem
Invest. Realisiert wird Wert erst über Nutzung, Beratung und vermiedene Lizenzen (nächster Abschnitt).

### 5.1 Wo der Wert realisiert wird

Die Produkte sind frei, ohne Registrierung und ohne Telemetrie. Nutzerzahlen gibt es deshalb nicht.
Was sich zählen lässt [M]:

- **Eine Konzern-Anfrage** (Oktober): Ein Interessent aus einem Konzern fragte, ob die Skalierung
  immer stimmt. Daraus entstand das Skalierungs-Audit in Kapitel 6.
- **Ein externer Beta-Test** im echten Service-Einsatz mit fünf dokumentierten Rückmeldungen, die als
  Backlog-Punkte und im Politur-Paket ChartKitchen 1.39 umgesetzt wurden.
- **Zwei Konferenzvorträge** mit den Werkzeugen als Material: Budapest BI Forum (November) und Data
  Bash (Dezember), dazu ein Pre-Conference-Workshop zu Visual-Standards (Oktober), dessen Material
  die Visuals enthält.
- **Ein neues Beratungsformat** „Power BI on Claude“, das auf diesen Werkzeugen aufbaut.
- **Lizenzvergleich aus dem Juli** [S]: Der Eigenbau entspricht dem Lizenz-Barwert eines
  kommerziellen Visuals ab etwa 30 bis 45 Nutzern. Wer mehr Nutzer hat, spart Lizenzkosten, sofern
  die eigenen Visuals den Bedarf decken.

Das sind Signale, keine Umsatzzahlen. Ein Marktbeweis fehlt (Kapitel 7, These 3).

---

## 6 · Qualität: Was belegbar ist

### 6.1 Die unbequeme Wahrheit zuerst

Am 15.07. nannte ich ChartKitchen 1.34 „marktfähig“. Am 18.07. lief der erste adversariale
Multi-Agenten-Audit über die Feature-Pakete seit Version 1.25: acht Prüfer-Agenten, jede Fundstelle
von einem zweiten Agenten am Code nachgeprüft. Ergebnis: **32 bestätigte Funde (2 schwer, 19 mittel, 11 leicht), 11 Grenzfall-Anomalien
und 28 Abweichungen von der IBCS-Notation.** Einer der schweren Funde: Die Laufsumme kumulierte in
einer Matrix über Zeilengrenzen hinweg, die Zahlen waren falsch. [M]

**Einordnung.** 32 bestätigte Funde auf 7.700 Zeilen sind rund 4 je 1.000 Zeilen, davon 0,3 schwer.
Das ist eine Untergrenze: Geprüft wurden nur die neueren Feature-Pakete, gefundene Fehler sind weniger
als vorhandene, und der Oktober-Audit fand fünf weitere kritische Lücken. Rechnet man die 11
Grenzfälle und 28 IBCS-Abweichungen mit, sind es 71 Punkte, fünf davon schwer. Für ausgelieferte
Software nennt die Literatur typischerweise 1 bis 25 Fehler je 1.000 Zeilen (McConnell, *Code
Complete*; andere Quellen nennen bis 50). Audit-Funde und Feldfehler sind nicht dasselbe. Der Wert
liegt in dieser Spanne; mehr lässt sich ohne Feldfehler nicht sagen. [S]

Das relativiert das Juli-Papier trotzdem. Der Stand war funktional reich, aber nicht abnahmereif. Die
Fehler wurden in fünf Korrektur-Paketen und einem Politur-Paket behoben (CHANGELOG ChartKitchen). [M]

### 6.2 Wie Qualität seitdem hergestellt wird

| Mechanismus | Beleg | Evidenz |
| --- | --- | :-: |
| **Adversariale Agenten-Audits** vor großen Wellen | ChartKitchen: Audits 07/2026, 10/2026 (IBCS, Skalierung, UX), MockupKitchen: Review 09.10.2026 | [M] |
| **Render-Tests im Browser** (Headless Chromium, ein Screenshot je Fall) | ChartKitchen 83 Fälle im Juli, 199 heute; P&L 29 Fälle plus Unit-Tests; fabscan 27 Testdateien | [M] |
| **Desktop-Abnahme durch den Menschen** | z. B. ChartKitchen 1.60 und P&L 1.10 am 29.11., 1.62 und 1.12 am 04.12. | [M] |
| **Persona-Reviews für Inhalte** | Strommix: sieben Personas (Energie-Professor bis Klimaaktivist), zwei Runden, 5 von 5 schweren Befunden behoben | [M] |
| **Release-Konvention und Agent-Guide** je Visual | feste Schrittfolge, bekannte Fallen dokumentiert, Guide wird aus dem Code generiert und geprüft | [M] |

**Beispiel Oktober.** Die Konzern-Anfrage „Ist die Skalierung immer richtig?“ löste am 16.10. ein
Skalierungs-Audit aus. Es fand fünf kritische Lücken in Spezial- und Kombinationsmodi, darunter
einen Einheitenfehler um den Faktor 1.000 bei Formaten wie „#,0 T€“. Release 1.45 vom selben Tag
behebt alle fünf. Von der Kundenfrage bis zum korrigierten Release verging ein Tag. [M]

### 6.3 Was die Qualitätszahlen zeigen und was nicht

- Der Anteil der Commits, die ausdrücklich Fehler beheben, liegt über das Jahr bei 7 %. Sein
  Rückgang ab Oktober fällt mit Squash-Merges zusammen und ist deshalb kein Qualitätssignal
  (Kapitel 2). [M]
- **Der Umschlag im Hauptstand liegt bei 17 bis 19 gelöschten je 100 hinzugefügten Zeilen**
  Quellcode: ChartKitchen 17, P&L 17, MockupKitchen 19, in den ersten 30 Tagen 18 bis 24
  (`daten/nacharbeit.py`). Eine geänderte Zeile zählt dabei als eine gelöschte und eine hinzugefügte.
  Ein Vergleichswert fehlt. Nicht enthalten sind Arbeit auf nie übernommenen Zweigen (siehe unten)
  und das Hin und Her innerhalb zusammengefasster Pull Requests. [M]
- **Rücknahmen lassen sich nicht zählen, nur zeigen.** Im Betreff als Rücknahme erkennbar sind
  mindestens sechs Commits, alle bis Mitte Juli: Das Skript findet vier, zwei weitere („Remove
  Favoriten feature“, „Remove scrolling top-strip marquee“) habe ich von Hand gefunden. Als Maß taugt
  die Zahl nicht. [M]
- **Der frühe Code steht noch.** Wie viele der Zeilen eines Stichtags stehen am 19.12. unverändert
  im Code? Die Spanne reicht von streng (jede Änderung an der Zeile zählt) bis tolerant (Leerraum und
  verschobene Zeilen zählen nicht):

  | Produkt | Stichtag (Stand: letzter Commit davor) | Zeilen damals | heute unverändert |
  | --- | --- | ---: | ---: |
  | ChartKitchen | 15.07. (Ende des Sprints) | 8.569 | 84 bis 91 % |
  | ChartKitchen | Tag 30 (05.08.) | 9.683 | 87 bis 92 % |
  | P&L Statement | Tag 30 (31.08.) | 6.784 | 84 bis 88 % |
  | MockupKitchen | Tag 30 (18.10.) | 10.851 | 95 bis 96 % |

  Nicht leere Zeilen im Quellcode einschließlich Kommentaren, deshalb mehr als die 7.722 Code-Zeilen
  aus Kapitel 2. Gegenprobe für ChartKitchen: Ein direkter Vergleich der Datei `visual.ts` vom 15.07.
  mit dem heutigen Stand (`git diff --minimal`) ergibt ebenfalls 84 %. ChartKitchen ist seitdem auf
  mehr als das Dreifache gewachsen; nach Zeilen gezählt kam also vor allem Neues dazu, während das
  Alte stehen blieb. Über die Struktur sagt das nichts (Kapitel 6.5). Je jünger der Stichtag, desto
  weniger Zeit gab es für Änderungen. Das ist kein Qualitätsurteil: Code kann auch stehen bleiben, weil ihn
  niemand anfasst, und einen Vergleichswert für klassisch entwickelte Software habe ich nicht. [M]
- **In beiden Audits verging von Fund bis Fix weniger als ein Tag.** Der Audit-Bericht vom Juli wurde
  am 18.07. abends eingecheckt, die Korrektur-Pakete 1.34.2 bis 1.34.5, 1.35.2 und 1.35.4 folgten am
  19.07. Im Oktober lagen
  Skalierungs-Audit und korrigiertes Release am selben Tag (Kapitel 6.2). [M]
- **Verworfene und liegengebliebene Arbeit gehört zur Bilanz.** Am 20.12., einen Tag nach dem Stand
  der übrigen Zahlen, nennt Git 44 Zweige nicht gemergt. 21 davon sind über einen Pull Request
  übernommen (nach einem Squash-Merge bleibt der Zweig für Git offen; spätere, nie übernommene
  Commits auf einem solchen Zweig lassen sich nicht trennen), 3 haben einen offenen Pull Request,
  **20 haben keinen**. Diese 20 tragen zusammen 181 eigene Commits, die in keiner anderen Zahl dieses
  Papiers stecken; einer ist ein Datenzweig, einer hat keine eigenen Commits, 15 sind älter als
  30 Tage (`daten/zweige.py`). Frühere Entwürfe nannten 35 wartende Zweige nach der Statusdatei vom
  01.12.; diese Zahl enthielt bereits übernommene Zweige und war zu hoch. Parallele Sitzungen
  erzeugen Varianten, von denen nicht alle tragen. [M]
- Was fehlt: unabhängige Nutzertests, Fehlerberichte aus dem Feld, eine externe Code-Review. Ohne sie
  bleibt die Qualitätsaussage eine Innensicht. [H]

### 6.4 Governance und Sicherheit

Wer Code einsetzt, den kein Entwickler geschrieben hat, fragt zu Recht nach Lieferkette, Datenfluss
und Freigabe. Was es gibt [M]:

- **Keine Daten nach außen.** Die Visuals enthalten keinen Netzwerk-Code, keine Telemetrie, keine
  externen Schriften oder Skripte. Die öffentliche Sicherheitsseite (`visuals-sicherheit.html`)
  belegt das je Release mit einer Paketprüfung (Trefferzahlen für Netzwerk-APIs, `externalJS` leer).
- **Lieferkette.** Vega wird lokal ausgeliefert statt von einem CDN, mit Content-Security-Policy.
  Abhängigkeiten werden je Release mit `npm audit` geprüft. Eine CI baut, lintet und prüft das
  Rendering bei jedem Push.
- **Lizenzrecht.** Alle Produkte stehen unter Apache 2.0 bzw. MIT, mit NOTICE-Datei für Marken und
  Fremdcode und einem Beitragsprozess mit Developer Certificate of Origin.
- **Eigene Antwort auf die Governance-Frage.** fabscan prüft Fabric Apps und den Tenant darauf, wo
  Apps selbst rechnen, statt die Measures des Semantikmodells zu nutzen.

Was fehlt, offen benannt [M]:

- **Freigabe.** Pull Requests werden meist innerhalb einer Minute nach dem Öffnen gemergt (Median
  33 Sekunden über 151 gemergte PRs). Die eigentliche Freigabe ist meine Desktop-Abnahme vor dem Release, nicht ein Review
  im PR. Ein Vier-Augen-Prinzip gibt es nicht.
- **Zertifizierung.** Die Visuals sind nicht im AppSource gelistet und nicht von Microsoft
  zertifiziert. Folge: Export nach PDF und PowerPoint zeigt sie nicht an.
- **Datenfluss der Agenten.** Beim Entwickeln sehen die Agenten Code und Testdaten, keine
  Kundendaten. Eine formale Bewertung dieses Datenflusses (etwa für ein Unternehmens-Setup) fehlt.
- **Automatische Abhängigkeits-Updates** und eine Software-Stückliste (SBOM) gibt es nicht.

### 6.5 Übergabefähigkeit: der Bus-Faktor

Alles hängt an einer Person: Ich entscheide, was in ein Release kommt, ich nehme in Power BI Desktop
ab, und ich kenne die Fachlogik. Das ist das größte Risiko für jeden, der diese Werkzeuge einsetzt,
und ein zweiter Agent ersetzt davon nichts. [H]

**Ein Strukturbefund verschärft das für menschliche Nachfolger** [M]: ChartKitchen steckt zu 89 % in
einer einzigen Datei (`visual.ts`, 22.455 von 25.155 Code-Zeilen), P&L zu 68 % (10.637 Zeilen). Die
jüngeren Werkzeuge sind modularer: MockupKitchen verteilt sich auf 33 Dateien, die dwg cli auf 109,
die größte Datei hat dort 24 % bzw. 7 % des Codes. Für Agenten ist eine große Datei kein Hindernis,
für Menschen schon.

**Ein kleiner Test** [M]: Ein frischer Agent ohne Vorgeschichte und ohne Ansprechpartner sollte mit
dem AGENT-GUIDE des P&L-Visuals einen echten Backlog-Punkt umsetzen (das Sparkline-Label „Jan“ ragt
1 Pixel aus dem Bild). Nach rund 3,5 Minuten und etwa sechs gelesenen Dateien hatte er die Stelle
gefunden, das Label eingerückt, die Toleranz im Test zurückgenommen und Changelog und Backlog
nachgezogen; sieben Testläufe bestanden. Patch und Protokoll liegen in `daten/uebergabetest/`.

Was der Test **nicht** zeigt:

- **dass der Fehler behoben ist.** Der Testumgebung fehlt die Schrift Segoe UI; mit der Ersatzschrift
  gibt es den Überhang gar nicht, und die Tests bestehen auch mit dem alten Code.
- **dass die Dokumentation eine Übergabe trägt.** Der Guide (1.421 Zeilen) richtet sich an
  Berichtsbauer und spielte kaum eine Rolle; geholfen haben ein Kommentar im Test und die Suche im
  Code.
- **dass ein Mensch übernehmen kann.** Getestet wurde ein Agent derselben Modellfamilie an einer
  Ein-Pixel-Aufgabe.

Belegt ist also nur: Ein Agent findet eine kleine Stelle in einem lesbaren Repo ohne Hilfe. Für eine
echte Übergabe fehlen eine zweite Person mit Abnahme-Recht, ein kurzer Entwickler-Abschnitt im Guide
und kleinere Dateien.

---

## 7 · Die Thesen vom Juli im Test

| These (Juli) | Befund Dezember | Urteil |
| --- | --- | :-: |
| 1 · KI × Framework × Domänenexpertise | Bestätigt und erweitert: Wo kein äußeres Framework vorgegeben war (MockupKitchen im Browser, fabscan in Python), habe ich eigene Leitplanken gebaut: AGENT-GUIDE, Release-Konvention, Skills, feste Spec-Formate. Ohne sie wäre die Pflege über Monate nicht beherrschbar. | **bestätigt** |
| 2 · Git ist das Fundament | Bestätigt: 1.331 Commits, 154 Pull Requests, jede Zahl dieses Papiers stammt aus der Historie. Neu sichtbar: Parallelität hat einen Preis (20 Zweige ohne Pull Request, Squash verdichtet die Spur). | **bestätigt, mit Kosten** |
| 3 · Build-vs.-Buy verschiebt sich | Der Hebel ist gleich gerechnet stabil (Kapitel 5). Eine Konzern-Anfrage und ein externer Beta-Test zeigen Interesse. Ein Marktbeweis fehlt: AppSource-Listing technisch vorbereitet, organisatorisch offen. | **gestützt, nicht bewiesen** |
| 4 · Verhandlungsmacht | Keine Daten. Ich kenne keinen Fall, in dem ein Kunde mit diesen Visuals eine Lizenzverhandlung geführt hat. | **offen** |
| 5 · Open Source × KI | Teilweise: Alle Produkte sind offen (Apache 2.0 bzw. MIT), die Website hat eine eigene Ausgabe für KI-Agenten, das dwg-Plugin macht die Werkzeugkette für andere Agenten nutzbar. Externe Beiträge aus der Community sind nicht belegt. | **offen, erste Signale** |

**Die wichtigste Korrektur.** Das Juli-Papier hat die Geschwindigkeit richtig gemessen, aber
„marktfähig“ zu früh gesagt und den Hebel eher optimistisch gerechnet. Der Mehrwert der KI liegt
nicht nur im schnellen Bauen, sondern ebenso im schnellen Prüfen und Korrigieren. Erst beides
zusammen ergibt Qualität.

---

## 8 · Was die Forschung findet

| Studie | Design | Metrik und Ergebnis | Bezug zu uns |
| --- | --- | --- | --- |
| Peng et al. 2023 (GitHub Copilot) | randomisiert, 95 Entwickler, eine neue Aufgabe (HTTP-Server) | Zeit: 55,8 % schneller (KI 21 bis 89 %) | Greenfield, klarer Rahmen: wie unser Fall, aber nur eine Aufgabe von rund einer Stunde |
| Cui, Demirer et al. 2025 (Management Science) | drei randomisierte Feldexperimente, Microsoft, Accenture, Fortune-100-Firma, 4.867 Entwickler | erledigte Aufgaben: +26 % (KI etwa 6 bis 46 %), größte Effekte bei Unerfahrenen | Alltag in Unternehmen, auch an Bestandscode; Effekt real, aber Prozente |
| METR 2025 | randomisiert, 16 erfahrene Open-Source-Entwickler, eigene reife Repos | Zeit je Aufgabe: 19 % **länger** (KI +2 bis +39 %), obwohl sie sich 20 % schneller fühlten | Brownfield, hohe implizite Ansprüche: das Gegenbild zu uns |
| METR Update Feb. 2026 | 57 Entwickler, 800+ Aufgaben, Werkzeuge Ende 2025 | Zeit: Rückkehrer ~18 % kürzer, Neue ~4 % kürzer, beide Intervalle schließen 0 ein; **METR wertet die Daten selbst als unzuverlässig** | Messung wird mit Agenten schwieriger |
| Dell'Acqua et al. 2026 (BCG, Organization Science) | randomisiertes Feldexperiment, 758 Berater | innerhalb der Fähigkeitsgrenze: 12 % mehr Aufgaben, 25 % schneller, bessere Qualität; außerhalb: 19 Prozentpunkte weniger richtige Lösungen | Fachwissen entscheidet, ob man die Grenze erkennt |
| Anthropic 2026 | randomisiert, 52 überwiegend wenig erfahrene Entwickler | Verständnis im Quiz: 50 % gegen 67 %, also **17 Prozentpunkte** schlechter; Zeitgewinn nicht signifikant; wer die KI zum Verstehen nutzt, schneidet besser ab | Risiko für Lernende; Steuerung braucht Fachwissen |
| DORA 2025 (Google) | Befragung, ~5.000 Fachleute | KI erhöht den Durchsatz, oft auf Kosten der Stabilität; KI verstärkt, was schon da ist | Unsere Audits und Abnahmen sind genau diese Stabilitätsarbeit |
| Stanford, Denisov-Blanch 2025 | Beobachtung, Git-Daten von ~100.000 Entwicklern (Vortrag) | Produktivität netto ~15 bis 20 % nach Nacharbeit; groß bei Greenfield, klein bei komplexem Bestand | Warnt vor Code-Zeilen als Maß; deshalb der Abschlag |
| GitClear 2025 | Beobachtung, 211 Mio. geänderte Zeilen | deutlich mehr duplizierter Code seit KI-Werkzeugen | Begründet einen Abschlag, nicht seine Höhe |
| Faros AI 2025 | Beobachtung, Telemetrie, >10.000 Entwickler | +21 % Aufgaben, +98 % PRs, aber +91 % Review-Zeit und keine Verbesserung auf Unternehmensebene | Der Engpass wandert zur Prüfung, wie bei uns |

![Abb. 5: Was Studien messen. Punkt = Schätzer, Linie = Konfidenzintervall, soweit veröffentlicht; Metrik je Studie verschieden. Unser Fall (Faktor 14 bis 29) liegt außerhalb dieser Skala und misst etwas anderes.](abb/fig-forschung.svg)

*Quellen im Anhang. GitClear und Faros sind Anbieter von Analyse-Werkzeugen; ihre Zahlen habe ich
nur aus Sekundärberichten. Bei METR ist eine kürzere Zeit als positiver Effekt dargestellt.*

### 8.1 Wo wir zur Forschung passen

Die großen Effekte in den randomisierten Studien entstehen bei **neuer Software und klar umrissenen
Aufgaben** (Peng) oder **innerhalb dessen, was die KI zuverlässig kann** (Dell'Acqua). Cui und
Demirer zeigen, dass auch im Unternehmensalltag ein realer, aber prozentualer Effekt bleibt. Die
Studien mit kleinen oder negativen Effekten untersuchen erfahrene Entwickler in großen, eigenen
Codebasen mit hohen impliziten Qualitätsansprüchen (METR 2025). Unser Fall liegt klar auf der Seite
von Greenfield und abgegrenzten Aufgaben in einem festen Rahmen.

### 8.2 Wo wir abweichen, und warum das kein Widerspruch ist

Unsere Faktoren (14 bis 29) liegen weit über den Prozenten der Studien. Drei Gründe:

1. **Anderer Vergleich.** Die Studien vergleichen Entwickler mit und ohne KI. Ich vergleiche einen
   Fachexperten ohne Entwicklerteam mit einem klassischen Projekt mit Team. Ohne KI wäre ich nicht
   20 % langsamer gewesen, ich hätte diese Software gar nicht gebaut. Der Mehrwert liegt in einer
   Fähigkeit, die vorher fehlte, nicht in Tempo. [H]
2. **Agenten statt Autovervollständigung.** Die meisten Studien messen Werkzeuge von 2023 bis Anfang
   2025. Ich arbeite mit Agenten, die selbständig bauen, testen und prüfen. METR geht davon aus, dass
   Entwickler Anfang 2026 stärker beschleunigt sind als Anfang 2025, und sieht seine neuen Werte eher
   als Untergrenze.
3. **Schätzung statt Experiment.** Mein Vergleichswert ist ein Modell (COCOMO II), kein gemessenes
   Kontrollprojekt. Das ist die größte methodische Schwäche dieses Papiers. [S]

### 8.3 Wo die Forschung uns warnt

- **Stabilität** (DORA, Faros): Mehr Output erzeugt mehr Prüfarbeit. Bei uns bestätigt: Die
  Release-Frequenz von ChartKitchen fiel von rund 60 Releases im Juli-Sprint auf wenige gebündelte
  Wellen pro Monat mit Audit und Desktop-Abnahme.
- **Verständnis** (Anthropic): Wer nur generieren lässt, versteht weniger. Mein Gegenmittel sind
  Agent-Guides und Audit-Berichte, die erklären, warum etwas so gebaut ist. Ob das reicht, wenn ein
  Mensch übernehmen muss, ist nicht getestet (Kapitel 6.5).
- **Selbsteinschätzung** (METR): Menschen überschätzen ihren KI-Gewinn. Deshalb stützt sich dieses
  Papier auf Zeitstempel und nicht nur auf Gefühl.

---

## 9 · Was sich seit dem Anfang verändert hat

| | Mai bis Juli 2026 | Herbst 2026 |
| --- | --- | --- |
| Arbeitsform | eine Chat-Sitzung, ein Thema, direkte Commits | parallele Agenten-Sitzungen in der Cloud, je eine pro Aufgabe; bis zu 10 Pull Requests an einem Tag, bis zu 5 gleichzeitig offen |
| Modelle (Co-Autor im Commit) | Mai Opus 4.7, Juni Opus 4.8, Juli Sonnet 5 und Fable 5 | August Fable 5, September Fable 5.1, ab Oktober überwiegend Opus 5.5, daneben Fable 5.2 |
| Steuerung | Satz für Satz, Screenshot für Screenshot | Aufträge in Wellen, Agenten-Audits als Entscheidungsvorlage |
| Wissen | im Kopf und in der Chathistorie | `CLAUDE.md`, AGENT-GUIDE je Produkt, Skills für wiederkehrende Abläufe |
| Release-Takt | ~60 kleine Releases in 10 Tagen | gebündelte Wellen mit Audit und Desktop-Abnahme |
| Qualitätssicherung | Render-Tests | Render-Tests, adversariale Audits, Persona-Reviews, Abnahme durch den Menschen |
| Engpass | Formulieren, was gebaut werden soll | Prüfen, abnehmen, entscheiden, organisatorische Schritte (z. B. AppSource) |
| Werkzeug | Claude Max | Claude Ultra, eigenes Plugin und MCP-Server |
| Reichweite | ein Visual | Werkzeugkette vom Skizzieren bis zum Deploy in Fabric |

*Modelle [M]: aus den Co-Autor-Einträgen der Commits je Monat, `models_monthly` in
`daten/git_kennzahlen.json`. Den Anteil einzelner Modellwechsel am Ergebnis kann ich nicht trennen.*

**Wohin die Arbeit geht.** Wie ich meine eigene Zeit auf Formulieren, Prüfen und Entscheiden
verteile, habe ich nicht gemessen. Die Commits helfen dabei nicht weiter: Von Hand eingeordnet ist
rund ein Drittel davon Wartung, im Sommer wie im Herbst (Kapitel 2). [M]

![Abb. 6: Wartungsanteil je Zeitraum, von Hand eingeordnet und laut Heuristik.](abb/fig-typen.svg)

**Bauen ist billig geworden, Entscheiden und Prüfen nicht.** Das ist meine Erfahrung, keine Messung
[H]. Was dafür spricht [M]:

- **Entscheidungen stauen sich, nicht Code.** Am 20.12. lagen 20 Zweige ohne Pull Request im Repo,
  15 davon älter als 30 Tage (Kapitel 6.3).
- **Die Abnahme ist der Taktgeber.** Aus rund 60 Releases im Juli-Sprint wurden gebündelte Wellen,
  jede mit Audit und Desktop-Abnahme durch mich.
- **Organisatorische Schritte bleiben liegen.** Das AppSource-Listing ist technisch vorbereitet, aber
  seit Monaten organisatorisch offen.
- **Die Prüfung liegt nicht im PR.** Pull Requests werden im Median nach 33 Sekunden gemergt. Das
  heißt nicht, dass nicht geprüft wird, sondern dass die Prüfung woanders stattfindet: in Agenten-Audits
  vor einer Welle und in der Desktop-Abnahme vor dem Release. Für Außenstehende ist das schwer zu
  sehen und eine Governance-Lücke (Kapitel 6.4).

Meine Rolle hat sich vom Auftraggeber einzelner Änderungen zum Produktverantwortlichen eines
Portfolios verschoben. [H]

---

## 10 · Grenzen dieses Papiers

1. **Ein Autor, eigene Produkte.** Es bleibt eine Fallserie aus einem Haus, keine unabhängige
   Stichprobe. Ich gebe die Produkte heraus und berate dazu.
2. **Der Vergleichswert ist modelliert.** Ein klassisches Kontrollprojekt gibt es nicht. Der Abschlag
   für KI-Code ist eine Annahme; Kapitel 5 zeigt, wie das Ergebnis auf ihn reagiert.
3. **Code-Zeilen als Output-Maß sind schwach.** Abschlag, zweites Verfahren und funktionale Maße
   mildern das, lösen es aber nicht.
4. **Aufwand ist geschätzt.** Zeitstempel überschätzen im Sprint und unterschätzen bei Squash-Merges.
   Die Eigenangabe ist eine Erinnerung, keine Zeiterfassung.
5. **Die Arbeitsweise hat sich im Jahr verändert.** Monatsvergleiche über den Wechsel zu Pull Requests
   und Squash-Merges sind nur eingeschränkt aussagekräftig.
6. **Die Typ-Heuristik ist grob.** Sie ist an 150 Commits geprüft, die ich selbst eingeordnet habe,
   erkennt Wartung eher zu selten, und ihre Trefferquote schwankt über das Jahr. Zeittrends stützen
   sich deshalb nur auf die Handstichprobe.
7. **Wert ist nicht gleich Ertrag, und Nutzung messe ich bewusst nicht.** Die Produkte sind frei,
   ohne Registrierung, ohne Download-Gate und ohne Telemetrie. Das ist Teil des Modells, heißt aber:
   Downloads, Nutzerzahlen und Einsätze beim Kunden lassen sich nicht belegen. Einziger öffentlicher
   Indikator sind Sterne und Forks auf GitHub (4 bzw. 1 am 19.12.2026), und der sagt wenig.
8. **Der Übergabetest ist klein.** Eine Aufgabe, ein Agent, kein Mensch.
9. **Haltbarkeit ist kein Qualitätsmaß.** Sie zeigt, wie viel Code stehen blieb, nicht, ob er gut
   ist. Ein Vergleichswert aus klassischer Entwicklung fehlt.
10. **Die Lehren in Kapitel 11 sind Schlüsse aus einem Fall.** Belegt ist jeweils die Beobachtung,
    nicht ihre Allgemeingültigkeit; die Randbedingungen stehen in 11.1.

---

## 11 · Was sich daraus lernen lässt

Dieses Kapitel trennt, was der Fall belegt, von dem, was ich daraus schließe. Jede Lehre nennt ihren
Beleg mit Evidenzstufe, was dagegen spricht und unter welchen Bedingungen sie sich übertragen lässt.
Alle Belege mit Fundstelle stehen in Anhang D, eine Anleitung zum Nachmessen am eigenen Fall in
Anhang E.

### 11.1 Für welche Situation dieser Fall steht

Eine Fallserie taugt als Indikation nur für Situationen, die ihr ähneln. Die Randbedingungen hier:

| Merkmal | In diesem Fall | Wenn es bei euch anders ist |
| --- | --- | --- |
| Wer baut | ein Fachexperte für Controlling und Power BI, kein ausgebildeter Entwickler, allein | Teams brauchen Abstimmung; für Entwicklerteams findet die Forschung Prozente, keine Faktoren (Kapitel 8) |
| Was gebaut wird | neue, abgegrenzte Werkzeuge | Bei erfahrenen Entwicklern in eigenen, reifen Repos sind die Effekte klein bis negativ (METR 2025, Stanford) |
| Rahmen | feste Plattform mit klarer Schnittstelle: Power-BI-Visual, Browser, Kommandozeile | Ohne festen Rahmen müssen Leitplanken erst gebaut werden (These 1) |
| Prüfbarkeit | Das Ergebnis ist sichtbar, und der Fachexperte kann selbst beurteilen, ob ein Diagramm oder eine Zahl stimmt | Wo Fehler unsichtbar bleiben (Sicherheit, Lastverhalten, Datenintegrität), trägt die eigene Abnahme nicht |
| Risiko | freie Werkzeuge ohne Vertragspflichten, keine Kundendaten in der Entwicklung | Regulierte oder geschäftskritische Systeme brauchen Freigabe, Zertifizierung und Vier-Augen-Prinzip (Kapitel 6.4) |
| Werkzeugstand | Agenten von Mitte bis Ende 2026, die selbständig bauen, testen und prüfen | Die meisten Studien messen Werkzeuge von 2023 bis Anfang 2025 |

Je mehr dieser Merkmale zutreffen, desto eher lassen sich die Lehren übertragen. Trifft keines zu,
sind die Prozentwerte der Forschung die bessere Erwartung als dieser Fall. [H]

### 11.2 Sieben Lehren, jeweils mit Beleg und Grenze

**Lehre 1 · Tempo ist kein Qualitätsurteil.**

- *Beleg*: Drei Tage nach „marktfähig“ fand der erste Audit 32 bestätigte Fehler, zwei davon
  schwer [M]; das sind mindestens 4 je 1.000 Zeilen [S] (Kapitel 6.1).
- *Grenze*: ein Audit an einem Produkt; Audit-Funde sind keine Fehler aus dem Feld.
- *Übertragbar*: überall, wo ein Stand ohne unabhängige Prüfung als fertig gilt. Die Forschung zeigt
  dieselbe Richtung: mehr Durchsatz, oft weniger Stabilität (DORA 2025, Befragung).

**Lehre 2 · Finden und Beheben gehen mit Agenten in Stunden, die Abnahme bleibt beim Menschen.**

- *Beleg* [M]: Der Audit-Bericht lag am 18.07. abends vor, die Korrektur-Pakete folgten am 19.07. Im
  Oktober lagen Skalierungs-Audit und korrigiertes Release am selben Tag (Kapitel 6.2 und 6.3). Seit
  dem Herbst geht jede größere Welle erst nach meiner Abnahme in Power BI Desktop hinaus (Beispiele
  in Kapitel 6.2). Dass die Abnahme den Takt
  begrenzt, ist meine Erfahrung, keine Messung [H].
- *Grenze*: Prüfende und bauende Agenten stammen aus derselben Modellfamilie und können dieselben
  blinden Flecken haben. Ob behobene Fehler behoben bleiben, zeigen nur die Render-Tests, keine
  Nutzerdaten.
- *Übertragbar*: wenn Fehler reproduzierbar und automatisch prüfbar sind.

**Lehre 3 · Der früh gebaute Code wurde nicht weggeworfen.**

- *Beleg* [M]: Von den Zeilen, die am 15.07. in ChartKitchen standen, stehen fünf Monate später
  84 bis 91 % unverändert im Code, obwohl das Produkt auf mehr als das Dreifache gewachsen ist. Bei P&L sind es
  84 bis 88 % der Zeilen von Tag 30, bei MockupKitchen 95 bis 96 %. Im Hauptstand kommen auf 100 hinzugefügte
  Zeilen 17 bis 19 gelöschte (Kapitel 6.3).
- *Grenze*: Unverändert heißt nicht gut. Code kann auch stehen bleiben, weil sich niemand herantraut;
  ChartKitchen steckt zu 89 % in einer Datei (Kapitel 6.5). Arbeit auf nie übernommenen Zweigen
  zählt nicht mit, und einen Vergleichswert für klassisch entwickelte Software habe ich nicht.
- *Übertragbar*: als Hinweis, dass schnell gebauter Code eine tragfähige Basis sein kann, wenn danach
  geprüft und gepflegt wird. Mehr gibt die Zahl nicht her.

**Lehre 4 · Billiges Bauen braucht strengeres Entscheiden.**

- *Beleg* [M]: am 20.12. 20 Zweige ohne Pull Request mit zusammen 181 Commits, 15 davon älter als
  30 Tage; das AppSource-Listing seit Monaten technisch fertig und organisatorisch offen. Dazu
  Beispiele für Gebautes, das wieder verschwand: die Summenzeilen der Brücke am selben Tag, die
  Favoriten-Funktion, ein Lauftext auf der Website (Kapitel 6.3 und 9).
- *Grenze*: Das sind Indizien. Wie viel meiner Zeit auf Entscheiden und Prüfen entfällt, habe ich
  nicht gemessen; die Aussage zum Engpass bleibt deshalb eine Hypothese [H]. Nicht jeder liegengebliebene
  Zweig ist eine offene Entscheidung; manche sind schlicht nicht aufgeräumt.
- *Übertragbar*: plausibel für jeden, der allein mit mehreren Agenten arbeitet. Faros AI beschreibt
  dasselbe Muster in Unternehmen: mehr Pull Requests, deutlich mehr Review-Zeit.

**Lehre 5 · Leitplanken sind gebaut; ob sie wirken, ist nicht gemessen.**

- *Beleg* [M] für die Existenz: Agent-Guide und Release-Konvention je Visual, Skills für vier
  Produkte; die Settings-Referenz im Guide wird aus dem Code erzeugt und je Release geprüft
  (Anhang B). *Für die Wirkung* nur [H]: Ich habe keinen
  Zeitraum ohne Leitplanken, mit dem sich vergleichen ließe.
- *Gegenbeleg* [M]: Im Übergabetest spielte der Guide kaum eine Rolle; geholfen haben ein Kommentar
  im Test und die Suche im Code (Kapitel 6.5).
- *Übertragbar*: als Arbeitshypothese. Wer es belegen will, braucht einen Vorher-Nachher-Vergleich.

**Lehre 6 · Faktoren gibt es nur in der passenden Situation.**

- *Beleg* [S]: Kostenhebel 14 bis 29 für neue Fachwerkzeuge, gleich gerechnet 8 bis 18 im Juli, robust
  bis zu einem Abschlag von 75 % (Kapitel 5).
- *Grenze*: Der Vergleichswert ist ein Modell, kein Kontrollprojekt. Randomisierte Studien finden
  zwischen −19 % (erfahrene Open-Source-Entwickler in eigenen Repos) und +56 % (eine abgegrenzte
  Laboraufgabe), im Unternehmensalltag +26 % (Kapitel 8).
- *Übertragbar*: nur bei den Randbedingungen aus 11.1, vor allem Neubau, fester Rahmen und Fachwissen
  beim Steuernden. Der eigentliche Gewinn ist dann eine Fähigkeit, die vorher fehlte, nicht Tempo. [H]

**Lehre 7 · Wer messen will, muss die Arbeitsweise mitdokumentieren.**

- *Beleg* [M]: Mit dem Wechsel zu Squash-Merges und neuen Modellen fiel die Trefferquote der
  Commit-Heuristik von 0,85 auf 0,53 (kleine Stichprobe); Squash-Merges haben zudem Sitzungen aus der
  Historie entfernt. Git nennt 44 Zweige nicht gemergt, obwohl 21
  davon über einen Pull Request übernommen sind; die Zahl 35 aus früheren Entwürfen war deshalb zu
  hoch (Kapitel 2 und 6.3). In Entwurf v0.1 kippte eine Kernaussage, weil ich zwei Zeiträume
  verschieden gerechnet hatte (Kapitel 5).
- *Grenze*: Das zeigt, was schiefgeht, nicht, wie viel genauer eine saubere Erfassung gewesen wäre.
- *Übertragbar*: uneingeschränkt. Anhang E beschreibt, was ich beim nächsten Mal von Anfang an
  erfassen würde.

### 11.3 Was daraus folgt

**Für Menschen, die mit KI entwickeln**

1. **Prüft, bevor ihr „fertig“ sagt.** Ein Audit durch andere Agenten vor jeder großen Welle findet,
   was ein einzelner Durchlauf übersieht (Lehre 1 und 2).
2. **Entscheidet strenger, als ihr baut.** Räumt Zweige auf, bündelt Releases und baut nicht alles,
   was in Minuten entsteht (Lehre 4).
3. **Schreibt Leitplanken kurz und für die Aufgabe.** In meinem einen Test half ein langer Guide für
   Berichtsbauer einem Agenten beim Ändern des Codes wenig (Lehre 5).
4. **Bleibt im Fach.** Der größte Hebel entsteht dort, wo ihr selbst beurteilen könnt, ob das
   Ergebnis stimmt (Lehre 6).
5. **Messt von Anfang an.** Zeitaufteilung, Arbeitsweise und Fehler aus dem Einsatz lassen sich
   nachträglich nicht rekonstruieren (Lehre 7).

**Für C-Level**

1. **Rechnet mit Faktoren nur für passende Aufgaben.** Neue, abgegrenzte Fachwerkzeuge in festen
   Plattformen: ja. Umbau gewachsener Kernsysteme: eher Prozente (Lehre 6, Kapitel 11.1).
2. **Budgetiert die Prüfung, nicht nur das Bauen.** Finden und Beheben werden billig, Abnahme und
   Entscheidung bleiben beim Menschen (Lehre 2 und 4).
3. **Stellt Build-vs.-Buy neu auf den Prüfstand,** aber mit Pflege über Jahre gerechnet, nicht mit
   dem ersten Sprint. Rund ein Drittel der Commits ist Wartung (Kapitel 3.2).
4. **Regelt Freigabe und Übergabe.** Fachexperten werden zu Produktverantwortlichen. Klärt, wer Code
   freigibt, der nicht von Entwicklern stammt, und verlangt eine Dokumentation, die eine Übergabe
   trägt (Kapitel 6.4 und 6.5).
5. **Verlangt Belege mit Evidenzstufe.** Fragt bei jeder Produktivitätszahl, ob sie gemessen,
   geschätzt oder angenommen ist und womit verglichen wird (Lehre 7).

---

## Anhang A · Kennzahlen je Fall

Aus `daten/git_kennzahlen.json` (Commits ohne Merges, ein Commit kann mehreren Fällen angehören):

| Fall | Commits | aktive Tage | Sitzungen | Aufwand (h) | Wartung | Release | Zeitraum |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| ChartKitchen | 329 | 40 | 75 | 84 | 33 % | 7 % | 06.07. bis 04.12. |
| P&L Statement | 126 | 30 | 53 | 35 | 35 % | 5 % | 01.08. bis 04.12. |
| MockupKitchen | 115 | 29 | 50 | 38 | 30 % | 8 % | 18.09. bis 18.12. |
| fabscan | 20 | 8 | 12 | 7 | 5 % | 15 % | 01.11. bis 03.12. |
| dataKitchenGantt | 16 | 8 | 10 | 6 | 0 % | 0 % | 05.08. bis 30.10. |
| Klima-Stories | 69 | 9 | 14 | 18 | 41 % | 0 % | 30.07. bis 22.11. |
| Talkshow-Story | 3 | 2 | 3 | 1* | 0 % | 0 % | 17.12. bis 18.12. |
| Thesenpapier Juli | 37 | 9 | 16 | 13 | 14 % | 0 % | 16.07. bis 22.11. |
| Website und Übriges | 490 | 97 | 171 | 145 | 14 % | 4 % | 12.05. bis 19.12. |
| **Gesamt Website-Repo** | **1.168** | **131** | **282** | **310** | **24 %** | **5 %** | |
| dwg cli (eigenes Repo) | 124 | 18 | 30 | 33 | 31 % | 2 % | 23.10. bis 19.12. |

\* Squash-Merge: Die Story entstand in mehreren Sitzungen, die Historie zeigt nur drei Commits.

**Stunden pro Monat** (Zeitstempel, ohne dwg cli): Mai 18, Juni 38, Juli 59, August 37, September 40,
Oktober 32, November 63, Dezember (bis 19.) 24. Commits, Merges, Squash und Pull Requests je Monat:
Tabelle in Kapitel 2.

**Reproduzieren.** Aus dem Wurzelordner des Repos, mit einem Klon von `Losveratos/dwg-cli`:

```
python3 -I whitepaper-2026/daten/git_kennzahlen.py . --dwg <dwg-cli> > whitepaper-2026/daten/git_kennzahlen.json
python3 -I whitepaper-2026/daten/hebel.py > whitepaper-2026/daten/hebel.json
python3 -I whitepaper-2026/daten/validiere_heuristik.py
python3 -I whitepaper-2026/daten/nacharbeit.py > whitepaper-2026/daten/nacharbeit.json
python3 -I whitepaper-2026/daten/zweige.py > whitepaper-2026/daten/zweige.txt
```

Die Pull-Request-Zahlen stammen aus der GitHub-API (`daten/pull_requests.tsv`). Das Repo der dwg cli
ist öffentlich (`github.com/Losveratos/dwg-cli`), Stand `737fa01`. Die Ausgabe der Heuristik-Prüfung
steht in `daten/validierung.txt`, der Übergabetest in `daten/uebergabetest/`.

## Anhang B · So arbeite ich (Praxis)

Für Leser, die selbst mit Agenten entwickeln: die Leitplanken, wie sie im Repo stehen.

**1 · Der AGENT-GUIDE je Produkt.** Er beschreibt Datenvertrag, Feldrollen, jede Einstellung und vor
allem die bekannten Fallen. Ein Auszug aus ChartKitchen, „Bekannte Fallen“:

> *Non-blank-Measures erzeugen Geisterzeilen.* · *`acFcSplit`: `full` vs. `rest` MUSS zur FC-Measure
> passen, sonst wird der angebrochene Monat doppelt gezählt.* · *Export/Abo rendert ohne
> In-Chart-Buttons und (Default) alles aufgeklappt; Bildschirm-Screenshots und PDF können sich
> absichtlich unterscheiden.*

Die Settings-Referenz darin wird aus dem Code erzeugt (`npm run guide`) und bei jedem Release
geprüft. Der Übergabetest hat eine Schwäche gezeigt: Der Guide ist für Berichtsbauer geschrieben und
für Code-Änderungen zu lang. Die naheliegende Verbesserung ist ein kurzer Entwickler-Abschnitt: wo
liegt was, welche Tests, welche Schrift fehlt in der Testumgebung.

**2 · Der Audit-Aufbau.** Aus dem Audit-Bericht vom 18.07.: acht Finder-Agenten über die
Feature-Pakete, danach Verifikation je Bereich, bei der der prüfende Agent die Stelle selbst im Code
lesen und bestätigen muss, zwei Grenzfall-Suiten mit 22 neuen Testfällen, Performance-Messung und
IBCS-Abgleich. Wichtig: **Der Audit behebt nichts.** Er ist die Entscheidungsvorlage, ich wähle aus,
was in welches Paket geht.

**3 · Die Release-Konvention** (aus `STATUS.md`, Kurzform): Version in `pbiviz.json` → Paket bauen →
alte Pakete raus → Downloads → CHANGELOG → Doku und Schnellstart in beiden Sprachen → AGENT-GUIDE neu
erzeugen → Zertifizierungs-Export und Deploy-Katalog → Commit → PR → Merge → Pages-Workflow prüfen →
Schwester-Repo nachziehen. Davor: Desktop-Abnahme durch mich.

**4 · Parallele Sitzungen.** Seit November laufen mehrere Agenten-Sitzungen gleichzeitig, je eine
pro Aufgabe, jede auf einem eigenen Zweig. An Spitzentagen entstanden bis zu 10 Pull Requests.
`STATUS.md` und `BACKLOG.md` sind das gemeinsame Gedächtnis: Jede Sitzung, die einen Punkt erledigt
oder einen neuen findet, ändert den Backlog im selben Commit.

**Drei Dinge, die nicht funktioniert haben**

1. **„Marktfähig“ nach zehn Tagen.** Tempo hat mich zu einem Urteil verleitet, das erst ein Audit
   hätte tragen können. Seitdem gibt es kein Release ohne Audit oder Abnahme.
2. **Bauen, weil es billig ist.** Wenn eine Funktion in Minuten entsteht, entsteht auch, was niemand
   braucht: Die Summenzeilen der Brücke wurden am selben Tag zurückgenommen, eine Favoriten-Funktion
   wieder entfernt, weil sie Nutzer verwirrte, ein Ressourcen-Abschnitt zurückgestellt. Billiges
   Bauen braucht strengeres Entscheiden.
3. **Parallelität ohne Aufräumen.** Parallele Sitzungen erzeugen Varianten. Am 20.12. lagen 20 Zweige
   ohne Pull Request herum, und Squash-Merges haben die Spur in Git verdichtet, die dieses Papier
   auswertet. Wer messen will, muss die Arbeitsweise mitdokumentieren.

## Anhang C · Quellen

1. Peng, S., Kalliamvakou, E., Cihon, P., Demirer, M. (2023): *The Impact of AI on Developer
   Productivity: Evidence from GitHub Copilot.* arXiv:2302.06590. https://arxiv.org/abs/2302.06590
2. Cui, Z. K., Demirer, M., Jaffe, S., Musolff, L., Peng, S., Salz, T. (2025): *The Effects of
   Generative AI on High-Skilled Work: Evidence from Three Field Experiments with Software
   Developers.* Management Science. DOI 10.1287/mnsc.2025.00535
3. Becker, J. et al. / METR (2025): *Measuring the Impact of Early-2025 AI on Experienced
   Open-Source Developer Productivity.* arXiv:2507.09089. https://arxiv.org/abs/2507.09089
4. METR (24.02.2026): *We are Changing our Developer Productivity Experiment Design.*
   https://metr.org/blog/2026-02-24-uplift-update/
5. Dell'Acqua, F. et al. (2026): *Navigating the Jagged Technological Frontier.* Organization
   Science (online 11.03.2026). DOI 10.1287/orsc.2025.21838
6. DORA / Google Cloud (2025): *State of AI-assisted Software Development.*
   https://dora.dev/research/2025/dora-report/
7. Denisov-Blanch, Y. (2025): *Does AI Actually Boost Developer Productivity? (100k Devs Study).*
   Vortrag, AI Engineer World's Fair. https://ai.engineer/talks/ai-developer-productivity
8. GitClear (2025): *AI Copilot Code Quality 2025.* Zusammenfassung:
   https://gitclear.com/recent_ai_developer_productivity_code_quality_research
9. Faros AI (2025): *The AI Productivity Paradox.* Zahlen aus Sekundärquellen, z. B.
   https://www.augmentcode.com/guides/ai-productivity-paradox-engineering-delivery
10. Anthropic (29.01.2026): *How AI assistance impacts the formation of coding skills.*
    arXiv:2601.20245. https://www.anthropic.com/research/AI-assistance-coding-skills
11. Boehm, B. et al. (2000): *Software Cost Estimation with COCOMO II.* Prentice Hall.
12. McConnell, S. (2004): *Code Complete.* 2. Auflage, Microsoft Press (Fehlerdichte je 1.000 Zeilen).
13. Jones, C. (2008): *Applied Software Measurement: Global Analysis of Productivity and Quality.*
    3. Auflage, McGraw-Hill (Backfiring-Tabellen LOC zu Function Points).
14. Tenner, M. (2026): *Zehn Tage bis zum marktfähigen Stand.* Thesenpapier v2.2.
    https://datenwgknowledgekitchen.com/ki-entwicklung-zehn-tage.html

## Anhang D · Belegregister

Jede tragende Aussage mit Wert, Evidenzstufe und Fundstelle. Pfade ohne Ordner liegen in
`whitepaper-2026/daten/`.

| Aussage | Wert | Stufe | Fundstelle | Kapitel |
| --- | --- | :-: | --- | --- |
| Commits ohne Merges, zwei Repos | 1.168 + 124 | [M] | `git_kennzahlen.json` → `ALL`, `dwgcli` | 2 |
| Anteil mit KI-Agent als Autor oder Co-Autor | 98 % | [M] | `git_kennzahlen.json` → `ALL` → `ai_author_or_coauthor` | 2 |
| Code-Zeilen der sechs Produkte | ~94.600 | [M] | `git_kennzahlen.json` → `sloc_now` | 3.1 |
| Aufwand seit 16.07. laut Zeitstempeln | 246 h | [M] | `git_kennzahlen.json` → `since_jul16`, `dwgcli_since_jul16` | 4 |
| Aufwand laut Eigenangabe | 50 bis 60 h im Monat | [A] | Angabe des Autors, keine Zeiterfassung | 4 |
| Werkzeugkosten seit 16.07. | ~700 € | [A] | Abo-Preise, Kapitel 2 | 4 |
| Kostenhebel Portfolio, Juli | 14 bis 29, 8 bis 18 | [S] | `hebel.py` → `hebel.json` | 5 |
| Wartungsanteil über das Jahr | 31 % (n = 150) | [M] | `stichprobe_wartung.csv`, `validiere_heuristik.py` → `validierung.txt` | 2, 3.2 |
| Trefferquote der Heuristik je Zeitraum | 0,85 / 0,91 / 0,53 | [M] | `validierung.txt` | 2 |
| Audit-Funde Juli | 32 bestätigt, 2 schwer | [M] | `ibcsInspiredChartDeck/AUDIT-2026-07.md` | 6.1 |
| Fehlerdichte | mindestens 4 je 1.000 Zeilen | [S] | 32 Funde auf 7.722 Zeilen | 6.1 |
| Zeit vom Audit-Bericht bis zu den Korrekturen (zwei Audits) | unter einem Tag | [M] | Commits `72a65d64` (18.07.) bis `f07e8c91` (19.07.), `ibcsInspiredChartDeck/CHANGELOG.md` | 6.3 |
| Render-Testfälle ChartKitchen | 83 → 199 | [M] | verschiedene Fall-Kennungen `id="c…"` in `ibcsInspiredChartDeck/test/test.html`, Stände `55a59fe1` und `decf4a52` | 6.2 |
| Haltbarkeit des Sprint-Codes | 84 bis 91 % | [M] | `nacharbeit.py` → `nacharbeit.json` | 6.3 |
| Gelöschte je 100 hinzugefügte Zeilen im Hauptstand | 17 bis 19 | [M] | `nacharbeit.json` → je Produkt → `umschlag` → `gesamt` | 6.3 |
| Im Betreff erkennbare Rücknahmen | mindestens 6, kein Maß | [M] | `nacharbeit.json` → `ruecknahmen` (4), dazu `3b0827a1`, `18a8b643` | 6.3 |
| Zweige ohne Pull Request am 20.12. | 20 mit 181 Commits, 15 älter als 30 Tage | [M] | `zweige.py` → `zweige.txt` | 6.3 |
| Median vom Öffnen bis zum Merge eines PR | 33 Sekunden (n = 151) | [M] | `pull_requests.tsv` | 6.4 |
| Größte Datei je Produkt | 89 % (ChartKitchen), 68 % (P&L) | [M] | `git_kennzahlen.json` → `largest_file` | 6.5 |
| Übergabetest | eine Aufgabe, rund 3,5 Minuten | [M] | `uebergabetest/` | 6.5 |
| Engpass liegt beim Prüfen und Entscheiden | nicht gemessen | [H] | Indizien in Kapitel 9 | 9, 11 |
| Ohne Agenten wäre die Software nicht entstanden | nicht prüfbar | [H] | Einschätzung des Autors | 8.2 |

## Anhang E · Selbst nachmessen

Wer den eigenen Fall genauso prüfen will, kann die Skripte übernehmen. Sie brauchen ein
Git-Repository und Python 3, keine weiteren Pakete; nur `zweige.py` braucht zusätzlich eine Liste der
Pull Requests aus der GitHub-API.

1. **Stand festlegen.** Einen Commit als Stichtag wählen und in den Skripten eintragen
   (`REV_KITCHEN` in `git_kennzahlen.py`, `REV` in `nacharbeit.py`), damit spätere Änderungen die
   Zahlen nicht verschieben. `zweige.py` rechnet gegen den aktuellen Hauptstand; das Datum dazuschreiben.
2. **Fälle abgrenzen.** Je Produkt ein Muster für seine Pfade und eines für seinen Quellcode
   (`KITCHEN_CASES`, `KITCHEN_CODE` in `git_kennzahlen.py`). Tests, gebaute Dateien und Fremdcode
   ausschließen.
3. **Aufwand auf zwei Wegen bestimmen.** Zeitstempel aus Git und daneben eine eigene Angabe, beide
   berichten. An einem Zeitraum mit bekannter Dauer kalibrieren.
4. **Commit-Typen von Hand prüfen.** Mindestens 100 zufällige Commits selbst einordnen, bevor eine
   Stichwortliste Anteile ausrechnet, und die Trefferquote je Zeitraum ausweisen.
5. **Vergleichswert mit derselben Methode rechnen.** Gleiche Zählregel, gleiche Sätze und gleicher
   Abschlag für alle Zeiträume, dazu eine Sensitivität (`hebel.py`).
6. **Nacharbeit messen.** Umschlag, Haltbarkeit und Rücknahmen mit `nacharbeit.py`, offene Zweige mit
   `zweige.py`.
7. **Jede Zahl kennzeichnen** als gemessen, angenommen, geschätzt oder Hypothese, und die Grenzen
   daneben schreiben.

**Was ich beim nächsten Mal von Anfang an erfassen würde,** weil es sich nachträglich nicht
rekonstruieren lässt:

- die eigene Zeit je Sitzung, grob geteilt in Formulieren, Prüfen und Entscheiden
- jeden Wechsel der Arbeitsweise mit Datum (Pull Requests, Squash-Merges, parallele Sitzungen,
  Modellwechsel)
- Fehler aus dem Einsatz mit Datum und Version, getrennt von Audit-Funden
- ein kleines Kontrollstück: dieselbe Aufgabe einmal ohne Agent oder von einer zweiten Person
- vor jedem Urteil wie „marktfähig“ die Kriterien, an denen es sich messen lässt
