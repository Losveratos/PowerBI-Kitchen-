# Ein Jahr KI-gestützte Entwicklung: Was belegbar ist

## Jahresbilanz 2026 der Daten-WG Knowledge Kitchen: Output, Aufwand, Qualität und die Forschung im Vergleich

**Whitepaper · Michael Tenner, Daten-WG · Dezember 2026 · Entwurf v0.1**

*Evidenz-Kennzeichnung wie im Thesenpapier vom Juli: **[M]** gemessen (Git-Historie, Changelogs,
Audit-Berichte) · **[A]** Annahme (gesetzt und begründet) · **[S]** Schätzung oder Modellrechnung ·
**[H]** Hypothese. Alle Rohzahlen und das Auswertungsskript liegen in `whitepaper-2026/daten/`.*

---

## Management Summary

Im Juli 2026 haben wir in einem Thesenpapier gezeigt, wie ein Controlling-Experte mit einem KI-Agenten
in zehn Tagen ein Power-BI-Visual baut. Die Schwäche des Papiers war offen benannt: ein einziger Fall.
Dieses Whitepaper ist kein Update, sondern die Gegenprobe. Es fragt fünf Monate später: Was ist aus dem
Fall geworden, was ist dazugekommen, was ist belegbar, wie gut ist die Qualität, und was sagt die
Forschung dazu?

**Die fünf Befunde in Kürze**

1. **Der Output ist real und hat sich vervielfacht.** Aus einem Werkzeug wurden sechs Software-Produkte
   (ChartKitchen, P&L Statement, dataKitchenGantt, MockupKitchen, fabscan und die dwg cli mit Plugin
   für Claude Code) mit zusammen rund 95.000 Zeilen Code, dazu eine Website mit über 100 Seiten und
   Datenstories mit weiteren rund 20.000 Zeilen. 1.292 Commits in zwei Repositories, fast alle mit
   einem KI-Agenten als Autor oder Co-Autor. [M]
2. **Der Aufwand blieb überschaubar.** Rund 40 Stunden pro Monat laut
   Zeitstempeln, 50 bis 60 Stunden nach eigener Einschätzung, dazu 100 bis 200 $ Abo pro Monat.
   [M] [A]
3. **Der Kostenhebel bleibt deutlich über 1, wird aber kleiner.** Im Juli lag er symmetrisch gerechnet bei
   13 bis 93. Für das Portfolio seit Juli liegt er bei 7 bis 72, je nachdem, wie streng man rechnet.
   Wartung, Audits, Abnahmen und Dokumentation kosten Zeit, die ein Einzelsprint nicht zeigt. [S]
4. **Qualität entsteht nicht von selbst, aber sie lässt sich herstellen.** Der Stand, den wir im Juli
   „marktfähig“ nannten, hatte drei Tage später im ersten adversarialen Audit 32 bestätigte Fehler,
   zwei davon schwer. Seitdem prüfen Agenten-Audits, Render-Tests (83 auf 197 Fälle) und
   Desktop-Abnahmen jede größere Welle. Kritische Befunde aus dem Oktober-Audit waren am selben Tag
   behoben. [M]
5. **Die Forschung widerspricht uns nicht, sie grenzt uns ein.** Kontrollierte Studien finden
   Produktivitätsgewinne zwischen minus 19 % und plus 56 %, nicht das Zehn- bis Hundertfache. Die
   großen Gewinne treten dort auf, wo auch unser Fall liegt: neue Software (Greenfield), klarer
   Rahmen, Aufgaben innerhalb der Fähigkeitsgrenze der KI, und ein Mensch, der das Fach versteht.
   Wo diese Bedingungen fehlen, messen die Studien wenig oder gar keinen Gewinn. [M] [H]

| Kernergebnis | Wert | Evidenz |
| --- | --- | :-: |
| Zeitraum | 12.05. bis 19.12.2026 (Visuals ab 06.07.) | [M] |
| Commits (Website-Repo + dwg cli) | 1.168 + 124 = 1.292 | [M] |
| Anteil Commits mit KI-Autor oder -Co-Autor | 98 % (Website-Repo) | [M] |
| Code der sechs Produkte (ohne Leerzeilen, Kommentare, Tests) | ~94.600 Zeilen, Stories ~19.800 | [M] |
| Steuerungszeit seit 16.07. | 244 h (Zeitstempel) bis ~305 h (Eigenangabe) | [M] [A] |
| Werkzeugkosten seit 16.07. | ~700 € | [A] |
| Wiederbeschaffungswert neu seit Juli, konservativ | 0,6 bis 1,8 Mio € | [S] |
| Kostenhebel Portfolio | 7 bis 72 (Juli, Einzelfall: 13 bis 93) | [S] |
| Kosten je Code-Zeile | 0,22 bis 0,67 € (klassisch 15 bis 35 €) | [S] |
| Kontrollierte Studien zur KI-Produktivität | −19 % bis +56 % | Literatur |

**Für wen dieses Papier ist.** Für Menschen, die selbst mit KI entwickeln oder es vorhaben: Was hat
funktioniert, was hat Zeit gekostet, welche Leitplanken tragen? Und für C-Level, die den Impact
einschätzen wollen: Welche Zahlen halten, welche nicht, und was folgt daraus für Budget, Organisation
und Build-vs.-Buy?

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
1.168 ohne) und des Repos `dwg-cli` (124 Commits seit 23.10.2026), die Changelogs der Visuals, die Audit-Berichte in den Produktordnern, die
Review-Protokolle der Datenstories sowie `STATUS.md` und `BACKLOG.md`. Das Skript
`daten/git_kennzahlen.py` ordnet jeden Commit über seine Dateipfade einem oder mehreren Fällen zu
und schreibt `daten/git_kennzahlen.json`. [M]

**Aufwand, zwei Wege.**

- *Zeitstempel* [M]: Commits mit weniger als 60 Minuten Abstand bilden eine Sitzung. Ihre Dauer ist
  die Spanne vom ersten bis zum letzten Commit plus 20 Minuten Vorlauf. Zur Kalibrierung: Für die
  zehn Tage im Juli ergibt das 33 h, dokumentiert waren 20 h. Die Methode misst also eher die Zeit, in
  der Agenten arbeiten, als reine Steuerungszeit, und liegt im Sprint über der dokumentierten Zeit.
- *Eigenangabe* [A]: 50 bis 60 h pro Monat, einschließlich Nachdenken, Testen in Power BI Desktop und
  Abstimmung.

Beide Wege werden nebeneinander geführt. Die Eigenangabe ist die strengere (höhere) Basis.

**Werkzeugkosten** [A]: Claude Max (100 $/Monat) bis Mitte November, danach Claude Ultra
(200 $/Monat). Für den 16.07. bis 19.12. ergibt das rund 650 $, mit Zusatzbudgets aufgerundet
~700 €. Token-Verbräuche haben wir für diesen Zeitraum nicht ausgewertet.

**Output.** Code-Zeilen ohne Leerzeilen, Kommentare, Tests, gebaute Dateien und Fremdbibliotheken
[M]. Weil Code-Zeilen ein schlechtes Maß für Nutzen sind (Kapitel 8), stellen wir ihnen
funktionale Maße an die Seite: Chart-Modi, Vorlagen, Feldrollen, Releases, Seiten. [M]

**Wichtige Einschränkungen.** Viele Pull Requests wurden per Squash zusammengeführt. Dann bleibt von
einer mehrstündigen Sitzung ein einziger Commit. Für fabscan, die Talkshow-Story und Teile der Website
ist die Zeitstempel-Schätzung deshalb eine deutliche Untergrenze. Das Schwester-Repo mit den
Downloads ist nicht enthalten, es enthält nur gebaute Dateien.

---

## 3 · Output: Was entstanden ist

### 3.1 Die Software-Produkte

| Produkt | Start | Stand 12/2026 | Code (Zeilen) | Aufwand laut Zeitstempel | Evidenz |
| --- | --- | --- | ---: | ---: | :-: |
| ChartKitchen byDatenWG | 06.07. | 1.62, 14 Chart-Modi, IBCS-Vorlagen C01 bis C25, 23 Feldrollen, 4 Sprachen | 25.200 (Juli: 7.700) | 84 h | [M] |
| P&L Statement byDatenWG | 01.08. | 1.12, Mega-Table, Treiberbaum, Sankey, Bilanz und Cashflow | 15.600 | 35 h | [M] |
| MockupKitchen | 18.09. | 0.15, Browser-Werkzeug für Berichtsskizzen, Live-Modus mit Agent | 19.400 | 38 h | [M] |
| fabscan | 01.11. | 0.8, Governance-Prüfung für Fabric Apps und Tenant | 6.200 | ≥ 7 h | [M] |
| dataKitchenGantt | 05.08. | 2.3 | 3.400 | 6 h | [M] |
| dwg cli mit Plugin für Claude Code | 23.10. | 0.1, eine App-Spec → Fabric App und Power-BI-Bericht, Paritätstest, MCP-Server, Plugin seit 12/2026 | 25.000 | 33 h | [M] |
| **Summe** | | | **~94.600** | **~204 h** | |

ChartKitchen ist seit Juli auf das 3,3-Fache gewachsen. Aus einem Sprint ist ein gepflegtes Produkt
mit Release-Konvention, Agent-Guide, Audits und Desktop-Abnahmen geworden.

### 3.2 Jedes Werkzeug ab Tag 0: Entwicklung und Wartung im Vergleich

Legt man alle Werkzeuge auf eine gemeinsame Zeitachse, die beim jeweils ersten Commit mit Tag 0
beginnt, werden sie vergleichbar. Zwei Muster zeigen sich. [M]

![Abb. 1: Kumulierte Commits und Code-Zeilen je Werkzeug ab dem ersten Commit (Tag 0).](abb/fig-tag0-kumuliert.svg)

- **Steiler Start, dann Plateaus mit Wellen.** ChartKitchen erreichte in den ersten zehn Tagen
  114 Commits, danach wächst es in Schüben: einer Audit-Welle im Oktober, einer Vorlagen-Welle im
  November. P&L zeigt dasselbe Muster, nur flacher. MockupKitchen wächst bis heute gleichmäßig, es
  ist noch in der Aufbauphase.
- **Code wächst in Schüben, nicht gleichmäßig.** Gemessen in Code-Zeilen (hinzugefügt minus
  gelöscht, inklusive Leer- und Kommentarzeilen, daher etwas höher als in Tabelle 3.1) erreichten
  MockupKitchen und P&L rund 22.000 Zeilen nach 80 bzw. 124 Tagen, ChartKitchen
  nach 138 Tagen. Jeder Sprung in der Kurve ist eine Ausbauwelle, die flachen Strecken
  dazwischen sind Pflege und Pausen.
- **Die dwg cli wuchs am schnellsten.** In 56 Tagen entstanden rund 31.000 Zeilen, mehr als bei
  jedem Visual im selben Zeitraum. Sie baut auf den fertigen Visuals und MockupKitchen auf: Je mehr
  Bausteine schon da sind, desto schneller entsteht das nächste Werkzeug. [M] [H]
- **Die Datenstories verlaufen anders.** Die Klima-Stories wuchsen in drei abgegrenzten Projekten
  über vier Monate auf rund 20.000 Zeilen, mit langen Pausen dazwischen. Die Talkshow-Story kam per
  Squash in einem Stück und erscheint deshalb als Sprung an Tag 0. [M]
- **Wartung wird mit der Zeit zum Hauptteil der Arbeit.** Ordnet man jeden Commit per Stichwort
  der Entwicklung oder der Wartung zu (Fix, Doku, Versionspflege, Audit), steigt der Wartungsanteil
  bei ChartKitchen von 20 % in den ersten 30 Tagen auf 40 % danach, bei P&L von 15 % auf 46 %.
  MockupKitchen liegt nach 30 Tagen bei 20 %, die dwg cli bei 17 %: Beide sind noch im Aufbau. [S]

![Abb. 2: Commits pro Woche ab Tag 0, getrennt nach Entwicklung und Wartung (Heuristik über die Betreffzeile). fabscan, Gantt und die Stories fehlen, weil Squash-Merges dort die Zwischenschritte verdecken.](abb/fig-tag0-wartung.svg)

Für die Bewertung heißt das: Der erste Sprint ist nicht repräsentativ. Ab etwa dem zweiten Monat
fließt fast die Hälfte der Arbeit in Pflege. Das ist kein Mangel der KI-Entwicklung, sondern
normaler Software-Lebenszyklus, nur zeitlich stark verdichtet. Die Klassifikation per Stichwort
ist grob.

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
| **Klima der Welt:** Wärmestreifen 3D (Story und Power-BI-Visual), Strommix, E-Auto-Klimabilanz (07 bis 11/2026), ~17.200 Zeilen Code, 18 h |  drei Stories, ein Visual, Monte-Carlo-Modell, interaktives Whitepaper | Strommix: Panel aus sieben Persona-Reviews in zwei Runden, E-Auto: adversariales Review, 10.000 Ziehungen und Tornado-Analyse | [M] |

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
| 16.07. bis 19.12. (inkl. dwg cli) | 244 h | 255 bis 305 h | ~700 € |
| Gesamtjahr ab 12.05. | 310 h | | |

*[M] für die Zeitstempel, [A] für die Eigenangabe und die Werkzeugkosten.*

**Pro Monat** liegt die gemessene Zeit von Juni bis November bei 32 bis 63 h, im Mittel rund 40 h. Der
Output schwankt stärker: Von Juli bis Oktober entstanden 3,2 bis 3,9 Commits je Stunde, im November 5,0.
Der Sprung fällt mit parallelen Agenten-Sitzungen und fertigen Leitplanken zusammen (Kapitel 9). [M]
Commits sind allerdings ein grobes Maß, eine ursächliche Aussage lässt sich daraus nicht ableiten. [H]

![Abb. 3: Commits und geschätzte Stunden pro Monat, Mai bis Dezember 2026 (Zeitstempel-Methode, Dezember bis 19.12.).](abb/fig-monate.svg)

**Gesamtinvest seit Juli** [S], alle Stunden voll den Produkten zugerechnet (auch die für Website und
Stories, das ist bewusst ungünstig für die KI-Seite):

| | 244 h | 305 h |
| --- | ---: | ---: |
| interner Satz 100 €/h | ~25.100 € | ~31.200 € |
| externer Satz 250 €/h | ~61.700 € | ~77.000 € |

Werkzeugkosten machen 1 bis 3 % aus. Wie im Juli gilt: Der Engpass ist die Zeit des Menschen,
der weiß, was gebaut werden soll.

---

## 5 · Der Kostenhebel, neu gerechnet

Wir verwenden dieselbe Methode wie im Juli (COCOMO II, A = 2,94, E = 1,10, angepasste
Aufwandsmultiplikatoren 0,4 bis 0,5 für ein erfahrenes Spezialistenteam, 9 T€ je Personenmonat
intern, 900 bis 1.200 € je Tag extern). Gerechnet wird je Produkt, weil Software-Aufwand mit der
Größe überproportional wächst. Bewertet wird nur, was seit dem 16.07. neu entstanden ist: der
Zuwachs von ChartKitchen plus P&L, MockupKitchen, fabscan, Gantt und dwg cli. Der Code der
Datenstories wird zusätzlich ausgewiesen, weil COCOMO für Analyse-Pipelines nur bedingt passt. [S]

Neu ist ein **Abschlag für KI-Code**: Studien zeigen, dass KI-Werkzeuge mehr duplizierten und
ausführlicheren Code erzeugen (Kapitel 8). Code-Zeilen überschätzen den Wert dann. Wir rechnen
deshalb zusätzlich mit nur der Hälfte der Zeilen.

| Rechnung | Aufwand klassisch | Wert intern | Wert extern |
| --- | ---: | ---: | ---: |
| Produkte, volle Zeilen | 136 bis 170 PM | 1,2 bis 1,5 Mio € | 2,3 bis 3,9 Mio € |
| Produkte, halbe Zeilen (Abschlag) | 63 bis 79 PM | 0,57 bis 0,71 Mio € | 1,1 bis 1,8 Mio € |
| Produkte + Stories, halbe Zeilen | 77 bis 97 PM | 0,70 bis 0,87 Mio € | 1,3 bis 2,2 Mio € |

| Kostenhebel | strengste Rechnung | mittlere Rechnung | günstigste Rechnung |
| --- | ---: | ---: | ---: |
| Produkte seit Juli | **7** (halbe Zeilen, Wert intern, 305 h extern) | **18 bis 28** (halbe Zeilen, intern) | **72** (halbe Zeilen, Wert extern, 244 h intern) |
| Produkte + Stories | 9 | 22 bis 35 | 88 |
| Juli, Einzelfall, symmetrisch | 13 | | 93 |

*Mittlere Rechnung: halbe Zeilen, Wert und Stunden zum internen Satz, 244 bis 305 h. Die günstigste
Rechnung kombiniert wie im Juli den externen Wiederbeschaffungswert mit dem internen Stundensatz.*

![Abb. 4: Kostenhebel im Juli (Einzelfall, symmetrisch) und für das Portfolio seit Juli, jeweils strengste bis günstigste Rechnung.](abb/fig-hebel.svg)

**Lesart.** Der Hebel bleibt deutlich über 1, auch bei strengen Annahmen. Er ist aber kleiner als im
Juli. Das ist plausibel und sogar beruhigend: Ein Zehn-Tage-Sprint zeigt den günstigsten Ausschnitt.
Ein Produkt über Monate zu pflegen kostet Audits, Abnahmen, Dokumentation in zwei Sprachen,
Rückwärtskompatibilität und Release-Arbeit. Genau diese Arbeit ist in den 244 bis 305 Stunden
enthalten. [S]

**Kosten je Zeile.** Teilt man den Invest durch den Code aller Produkte und Stories (~114.400
Zeilen, ohne Abschlag), kostet eine Zeile 0,22 € (244 h intern) bis 0,67 € (305 h extern). Im Juli
waren es 0,20 bis 0,50 €. Klassisch rechnet man mit 15 bis 35 € je produktiver Zeile. Auch hier gilt:
Zeilen sind kein Nutzen, die Zahl zeigt nur die Größenordnung. [S]

**Was der Hebel nicht ist.** Kein ROI. Er vergleicht vermiedene Wiederbeschaffungskosten mit dem
Invest. Realisiert wird Wert erst über Nutzung, Beratung und vermiedene Lizenzen. Weil die Produkte
ohne Gate und ohne Telemetrie frei verfügbar sind, haben wir dazu keine Zahlen (Kapitel 10).

---

## 6 · Qualität: Was belegbar ist

### 6.1 Die unbequeme Wahrheit zuerst

Am 15.07. nannten wir ChartKitchen 1.34 „marktfähig“. Am 18.07. lief der erste adversariale
Multi-Agenten-Audit: acht Prüfer-Agenten, jede Fundstelle von einem zweiten Agenten am Code
nachgeprüft. Ergebnis: **32 bestätigte Funde (2 schwer, 19 mittel, 11 leicht), 11 Grenzfall-Anomalien
und 28 Abweichungen von der IBCS-Notation.** Einer der schweren Funde: Die Laufsumme kumulierte in
einer Matrix über Zeilengrenzen hinweg, die Zahlen waren falsch. [M]

Das relativiert das Juli-Papier. Der Stand war funktional reich, aber nicht abnahmereif. Die Fehler
wurden in vier Bugfix-Paketen und einem Politur-Paket behoben (CHANGELOG ChartKitchen). [M]

### 6.2 Wie Qualität seitdem hergestellt wird

| Mechanismus | Beleg | Evidenz |
| --- | --- | :-: |
| **Adversariale Agenten-Audits** vor großen Wellen | ChartKitchen: Audits 07/2026, 10/2026 (IBCS, Skalierung, UX), MockupKitchen: Review 09.10.2026 | [M] |
| **Render-Tests im Browser** (Headless Chromium, ein Screenshot je Fall) | ChartKitchen 83 Fälle im Juli, 197 heute; P&L 29 Fälle plus Unit-Tests; fabscan 27 Testdateien | [M] |
| **Desktop-Abnahme durch den Menschen** | z. B. ChartKitchen 1.60 und P&L 1.10 am 29.11., 1.62 und 1.12 am 04.12. | [M] |
| **Persona-Reviews für Inhalte** | Strommix: sieben Personas (Energie-Professor bis Klimaaktivist), zwei Runden, 5 von 5 schweren Befunden behoben | [M] |
| **Release-Konvention und Agent-Guide** je Visual | feste Schrittfolge, bekannte Fallen dokumentiert, Guide wird aus dem Code generiert und geprüft | [M] |

**Beispiel Oktober.** Ein Konzern-Interessent fragte: „Ist die Skalierung immer richtig?“ Ein
Skalierungs-Audit am 16.10. fand fünf kritische Lücken in Spezial- und Kombinationsmodi, darunter
einen Einheitenfehler um den Faktor 1.000 bei Formaten wie „#,0 T€“. Release 1.45 vom selben Tag
behebt alle fünf. Von der Kundenfrage bis zum korrigierten Release verging ein Tag. [M]

### 6.3 Was die Qualitätszahlen zeigen und was nicht

- Der Anteil der Commits, die ausdrücklich Fehler beheben, liegt bei rund 7 %. Er sank von
  10 bis 12 % im Sommer auf 3 % im November. [M] Das ist ein schwacher Indikator: Fixes stecken
  oft in Feature-Commits, und Squash-Merges verdecken Zwischenschritte.
- Verworfene Arbeit gehört zur Bilanz: Zum 01.12. waren 35 Zweige nicht gemergt und warten auf eine
  Entscheidung. Parallele Agenten-Sitzungen erzeugen Varianten, von denen nicht alle tragen. [M]
- Was fehlt: unabhängige Nutzertests, Fehlerberichte aus dem Feld, eine externe Code-Review. Ohne sie
  bleibt die Qualitätsaussage eine Innensicht. [H]

---

## 7 · Die Thesen vom Juli im Test

| These (Juli) | Befund Dezember | Urteil |
| --- | --- | :-: |
| 1 · KI × Framework × Domänenexpertise | Bestätigt und erweitert: Wo kein äußeres Framework vorgegeben war (MockupKitchen im Browser, fabscan in Python), haben wir eigene Leitplanken gebaut: AGENT-GUIDE, Release-Konvention, Skills, feste Spec-Formate. Ohne sie wäre die Pflege über Monate nicht beherrschbar. | **bestätigt** |
| 2 · Git ist das Fundament | Bestätigt: 1.331 Commits, 145 Pull Requests, jede Zahl dieses Papiers stammt aus der Historie. Neu sichtbar: Parallelität hat einen Preis (35 offene Zweige, Squash verdichtet die Spur). | **bestätigt, mit Kosten** |
| 3 · Build-vs.-Buy verschiebt sich | Der Wiederbeschaffungswert wächst schneller als der Invest (Kapitel 5). Eine Konzern-Anfrage zeigt Nachfrage. Ein Marktbeweis fehlt: AppSource-Listing technisch fertig, organisatorisch offen. | **gestützt, nicht bewiesen** |
| 4 · Verhandlungsmacht | Keine Daten. Wir kennen keinen Fall, in dem ein Kunde mit unseren Visuals eine Lizenzverhandlung geführt hat. | **offen** |
| 5 · Open Source × KI | Teilweise: Alle Produkte sind offen (Apache 2.0 bzw. MIT), die Website hat eine eigene Ausgabe für KI-Agenten, das dwg-Plugin macht die Werkzeugkette für andere Agenten nutzbar. Externe Beiträge aus der Community sind nicht belegt. | **offen, erste Signale** |

**Die wichtigste Korrektur.** Das Juli-Papier hat die Geschwindigkeit richtig gemessen, aber
„marktfähig“ zu früh gesagt. Der Mehrwert der KI liegt nicht nur im schnellen Bauen, sondern
ebenso im schnellen Prüfen und Korrigieren. Erst beides zusammen ergibt Qualität.

---

## 8 · Was die Forschung findet

| Studie | Design | Ergebnis | Bezug zu uns |
| --- | --- | --- | --- |
| Peng et al. 2023 (GitHub Copilot) | Randomisiert, 95 Entwickler, eine klar umrissene neue Aufgabe (HTTP-Server) | 55,8 % schneller (KI 21 bis 89 %) | Greenfield, klarer Rahmen: wie unser Fall, aber nur eine Stunde Aufgabe |
| Cui, Demirer et al. 2025 (Management Science) | Drei Feldexperimente, Microsoft, Accenture, Fortune-100-Firma, 4.867 Entwickler | +26 % erledigte Aufgaben, größte Effekte bei Unerfahrenen | Alltag in Unternehmen; Effekt real, aber Prozente, nicht Faktoren |
| METR 2025 | Randomisiert, 16 erfahrene Open-Source-Entwickler, eigene reife Repos | 19 % **langsamer**, obwohl sie sich 20 % schneller fühlten | Brownfield, Experten in fremdem Rahmen: das Gegenbild zu uns |
| METR Update Feb. 2026 | 57 Entwickler, 800+ Aufgaben, Werkzeuge Ende 2025 | Rückkehrer ~18 % schneller, Neue ~4 % (beide Intervalle schließen 0 ein); METR wertet die Daten als unzuverlässig, weil Entwickler nicht mehr ohne KI arbeiten wollten | Effekt wächst mit den Werkzeugen; Messung wird schwieriger |
| Dell'Acqua et al. 2026 (BCG, Organization Science) | Feldexperiment, 758 Berater | Innerhalb der Fähigkeitsgrenze: 12 % mehr Aufgaben, 25 % schneller, bessere Qualität; außerhalb: 19 Prozentpunkte weniger richtige Lösungen | Domänenexpertise entscheidet, ob man die Grenze erkennt |
| DORA 2025 (Google) | Befragung, ~5.000 Fachleute | KI erhöht den Durchsatz, aber oft auf Kosten der Stabilität; KI verstärkt, was schon da ist | Unsere Audits und Abnahmen sind genau diese Stabilitätsarbeit |
| Stanford, Denisov-Blanch 2025 | Git-Daten von ~100.000 Entwicklern | netto ~15 bis 20 % mehr Produktivität nach Nacharbeit; groß bei Greenfield, klein bei komplexem Bestand | Warnt vor Code-Zeilen als Maß; wir rechnen deshalb mit Abschlag |
| GitClear 2025 | 211 Mio. geänderte Zeilen | deutlich mehr duplizierter Code seit KI-Werkzeugen | Grund für den 50-%-Abschlag in Kapitel 5 |
| Faros AI 2025 | Telemetrie, >10.000 Entwickler | +21 % Aufgaben, +98 % PRs, aber +91 % Review-Zeit und keine Verbesserung auf Unternehmensebene | Der Engpass wandert zur Prüfung, wie bei uns |
| Anthropic 2026 | Randomisiert, 52 meist junge Entwickler | 17 % schlechteres Verständnis des eben genutzten Codes, außer wer die KI zum Verstehen nutzt | Risiko für Lernende; Steuerung braucht Fachwissen |

![Abb. 5: Gemessene Produktivitätseffekte in kontrollierten Studien (Punkt = Schätzer, Linie = Konfidenzintervall, soweit veröffentlicht). Unser Fall liegt mit Faktor 7 bis 72 außerhalb dieser Skala.](abb/fig-forschung.svg)

*Quellen im Anhang. Die Studien von GitClear und Faros stammen von Anbietern von Analyse-Werkzeugen;
ihre Zahlen haben wir nur aus Sekundärberichten.*

### 8.1 Wo wir zur Forschung passen

Alle Studien mit großen Effekten haben drei Dinge gemeinsam, die auch unseren Fall prägen:
**neue statt gewachsene Software, klar begrenzte Aufgaben und ein Rahmen, der Fehler früh sichtbar
macht.** Die Studien mit kleinen oder negativen Effekten untersuchen das Gegenteil: erfahrene
Entwickler in großen, fremden Codebasen mit hohen impliziten Qualitätsansprüchen.

### 8.2 Wo wir abweichen, und warum das kein Widerspruch ist

Unsere Faktoren (7 bis 72) liegen weit über den Prozenten der Studien. Drei Gründe:

1. **Anderer Vergleich.** Die Studien vergleichen Entwickler mit und ohne KI. Wir vergleichen einen
   Fachexperten ohne Entwicklerteam mit einem klassischen Projekt mit Team. Ohne KI wäre der Experte
   nicht 20 % langsamer gewesen, er hätte diese Software gar nicht gebaut. Der Mehrwert liegt hier
   in einer Fähigkeit, die vorher fehlte, nicht in Tempo. [H]
2. **Agenten statt Autovervollständigung.** Die meisten Studien messen Werkzeuge von 2023 bis Anfang
   2025. Unser Fall arbeitet mit Agenten, die selbständig bauen, testen und prüfen. METR selbst hält
   seine früheren Zahlen inzwischen für überholt. [M]
3. **Schätzung statt Experiment.** Unser Vergleichswert ist ein Modell (COCOMO II), kein
   gemessenes Kontrollprojekt. Das ist die größte methodische Schwäche dieses Papiers. [S]

### 8.3 Wo die Forschung uns warnt

- **Stabilität** (DORA, Faros): Mehr Output erzeugt mehr Prüfarbeit. Bei uns bestätigt: Die
  Release-Frequenz von ChartKitchen fiel von 72 Releases im Juli auf wenige gebündelte Wellen pro
  Monat mit Audit und Desktop-Abnahme.
- **Verständnis** (Anthropic): Wer nur generieren lässt, versteht weniger. Unser Gegenmittel sind
  Agent-Guides und Audit-Berichte, die erklären, warum etwas so gebaut ist. Ob das reicht, wenn eine
  zweite Person den Code übernehmen muss, ist nicht getestet.
- **Selbsteinschätzung** (METR): Menschen überschätzen ihren KI-Gewinn. Deshalb stützt sich dieses
  Papier auf Zeitstempel und nicht nur auf Gefühl.

---

## 9 · Was sich seit dem Anfang verändert hat

| | Mai bis Juli 2026 | Herbst 2026 |
| --- | --- | --- |
| Arbeitsform | eine Chat-Sitzung, ein Thema | mehrere parallele Agenten-Sitzungen in der Cloud, je eine pro Aufgabe |
| Steuerung | Satz für Satz, Screenshot für Screenshot | Aufträge in Wellen, Agenten-Audits als Entscheidungsvorlage |
| Wissen | im Kopf und in der Chathistorie | `CLAUDE.md`, AGENT-GUIDE je Produkt, Skills für wiederkehrende Abläufe |
| Release-Takt | ~60 kleine Releases in 10 Tagen | gebündelte Wellen mit Audit und Desktop-Abnahme |
| Qualitätssicherung | Render-Tests | Render-Tests, adversariale Audits, Persona-Reviews, Abnahme durch den Menschen |
| Engpass | Formulieren, was gebaut werden soll | Prüfen, abnehmen, entscheiden, organisatorische Schritte (z. B. AppSource) |
| Werkzeug | Claude Max | Claude Ultra, eigenes Plugin und MCP-Server |
| Reichweite | ein Visual | Werkzeugkette vom Skizzieren bis zum Deploy in Fabric |

Der Kern der Veränderung: **Bauen ist billig geworden, Entscheiden und Prüfen nicht.** Die Rolle des
Menschen hat sich vom Auftraggeber einzelner Änderungen zum Produktverantwortlichen eines Portfolios
verschoben. [M] [H]

---

## 10 · Grenzen dieses Papiers

1. **Ein Autor, ein Team, eigene Produkte.** Es bleibt eine Fallserie aus einem Haus, keine
   unabhängige Stichprobe. Die Interessenlage ist offen: Die Daten-WG gibt die Produkte heraus und
   berät dazu.
2. **Der Vergleichswert ist modelliert.** Ein klassisches Kontrollprojekt gibt es nicht.
3. **Code-Zeilen als Output-Maß sind schwach.** Wir mildern das mit Abschlag und funktionalen Maßen,
   lösen das Problem aber nicht.
4. **Aufwand ist geschätzt.** Zeitstempel unterschätzen bei Squash-Merges und erfassen keine Zeit
   außerhalb von Sitzungen.
5. **Wert ist nicht gleich Ertrag, und Nutzung messen wir bewusst nicht.** Die Produkte sind frei,
   ohne Registrierung, ohne Download-Gate und ohne Telemetrie. Das ist Teil des Modells, heißt aber:
   Downloads, Nutzerzahlen und Einsätze beim Kunden lassen sich nicht belegen. Einziger öffentlicher
   Indikator sind Sterne und Forks auf GitHub (4 bzw. 1 am 19.12.2026), und der sagt wenig.

---

## 11 · Was folgt daraus

### Für Menschen, die mit KI entwickeln

1. **Baut Leitplanken, bevor ihr Features baut.** Ein Agent-Guide und eine Release-Konvention je
   Produkt sparen mehr Zeit, als sie kosten.
2. **Lasst Agenten gegen Agenten prüfen.** Ein adversarialer Audit vor jeder großen Welle findet,
   was ein einzelner Durchlauf übersieht.
3. **Messt mit Git, nicht mit Gefühl.** Zeitstempel, Changelog und Testfälle sind die ehrlichste
   Bilanz.
4. **Bündelt.** Viele kleine Releases sind im Sprint gut, im Betrieb kosten sie Abnahmezeit.
5. **Bleibt im Fach.** Der größte Hebel entsteht dort, wo ihr selbst beurteilen könnt, ob das
   Ergebnis stimmt.

### Für C-Level

1. **Rechnet mit Faktoren nur für passende Aufgaben.** Neue, abgegrenzte Fachwerkzeuge in festen
   Plattformen: ja. Umbau gewachsener Kernsysteme: eher Prozente.
2. **Budgetiert die Prüfung, nicht nur das Bauen.** Der Engpass verlagert sich zu Abnahme, Review
   und Entscheidung. Wer dort nicht investiert, kauft Instabilität ein.
3. **Stellt Build-vs.-Buy neu auf den Prüfstand,** aber mit Wartung über Jahre gerechnet, nicht mit
   dem ersten Sprint.
4. **Fachexperten werden zu Produktverantwortlichen.** Das verändert Rollen, Verantwortung und
   Governance, etwa wer Code freigibt, der nicht von Entwicklern stammt.

---

## Anhang A · Kennzahlen je Fall

Aus `daten/git_kennzahlen.json` (Commits ohne Merges, ein Commit kann mehreren Fällen angehören):

| Fall | Commits | aktive Tage | Sitzungen | Aufwand (h) | Fix-Anteil | Zeitraum |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| ChartKitchen | 329 | 40 | 75 | 84 | 6 % | 06.07. bis 04.12. |
| P&L Statement | 126 | 30 | 53 | 35 | 8 % | 01.08. bis 04.12. |
| MockupKitchen | 115 | 29 | 50 | 38 | 10 % | 18.09. bis 18.12. |
| fabscan | 20 | 8 | 12 | 7 | 0 % | 01.11. bis 03.12. |
| dataKitchenGantt | 16 | 8 | 10 | 6 | 0 % | 05.08. bis 30.10. |
| Klima-Stories | 69 | 9 | 14 | 18 | 17 % | 30.07. bis 22.11. |
| Talkshow-Story | 3 | 2 | 3 | 1* | 0 % | 17.12. bis 18.12. |
| Thesenpapier Juli | 37 | 9 | 16 | 13 | 11 % | 16.07. bis 22.11. |
| Website und Übriges | 490 | 97 | 171 | 145 | 6 % | 12.05. bis 19.12. |
| **Gesamt Website-Repo** | **1.168** | **131** | **282** | **310** | **7 %** | |
| dwg cli (eigenes Repo) | 124 | 18 | 30 | 33 | 5 % | 23.10. bis 19.12. |

\* Squash-Merge: Die Story entstand in mehreren Sitzungen, die Historie zeigt nur drei Commits.

**Commits und Aufwand pro Monat** (Zeitstempel):

| Monat | 05 | 06 | 07 | 08 | 09 | 10 | 11 | 12 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Commits | 65 | 130 | 211 | 145 | 128 | 109 | 314 | 66 |
| Stunden | 18 | 38 | 59 | 37 | 40 | 32 | 63 | 24 |

## Anhang B · Quellen

1. Peng, S., Kalliamvakou, E., Cihon, P., Demirer, M. (2023): *The Impact of AI on Developer
   Productivity: Evidence from GitHub Copilot.* arXiv:2302.06590. https://arxiv.org/abs/2302.06590
2. Cui, Z. K., Demirer, M., Jaffe, S., Musolff, L., Peng, S., Salz, T. (2025): *The Effects of
   Generative AI on High-Skilled Work: Evidence from Three Field Experiments with Software
   Developers.* Management Science. https://papers.ssrn.com/abstract=4945566
3. Becker, J. et al. / METR (2025): *Measuring the Impact of Early-2025 AI on Experienced
   Open-Source Developer Productivity.* arXiv:2507.09089. https://arxiv.org/abs/2507.09089
4. METR (24.02.2026): *We are Changing our Developer Productivity Experiment Design.*
   https://metr.org/blog/2026-02-24-uplift-update/
5. Dell'Acqua, F. et al. (2026): *Navigating the Jagged Technological Frontier.* Organization
   Science (online 11.03.2026).
6. DORA / Google Cloud (2025): *State of AI-assisted Software Development.*
   https://dora.dev/insights/dora-2025-year-in-review/
7. Denisov-Blanch, Y. (2025): *Does AI Actually Boost Developer Productivity? (100k Devs Study).*
   Vortrag, AI Engineer World's Fair. https://ai.engineer/talks/ai-developer-productivity
8. GitClear (2025): *AI Copilot Code Quality 2025.* Zusammenfassung:
   https://gitclear.com/recent_ai_developer_productivity_code_quality_research
9. Faros AI (2025): *The AI Productivity Paradox.* Zahlen aus Sekundärquellen, z. B.
   https://www.augmentcode.com/guides/ai-productivity-paradox-engineering-delivery
10. Anthropic (29.01.2026): *How AI assistance impacts the formation of coding skills.*
    https://www.anthropic.com/research/AI-assistance-coding-skills
11. Boehm, B. et al. (2000): *Software Cost Estimation with COCOMO II.* Prentice Hall.
12. Tenner, M. (2026): *Zehn Tage bis zum marktfähigen Stand.* Thesenpapier v2.2.
    https://datenwgknowledgekitchen.com/ki-entwicklung-zehn-tage.html
