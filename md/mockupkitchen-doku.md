# MockupKitchen byDatenWG — Dokumentation

> Markdown-Fassung von [mockupkitchen-doku.html](../mockupkitchen-doku.html) · https://datenwgknowledgekitchen.com/mockupkitchen-doku.html · generiert mit scripts/build_md.py — bei Abweichungen gilt die HTML-Fassung.

Werkzeug · Dokumentation

MockupKitchen skizziert Berichtsseiten für Power BI und Fabric Apps, bevor jemand baut: im Workshop, am eigenen Rechner, ohne Anmeldung und ohne Server. Aus der Skizze entsteht eine maschinenlesbare Spec, aus der Claude Code den Bericht oder die dwg cli die App baut.

Version · **0.18.0** · Stand · **2027-01-02** · Läuft im Browser

## Inhalt

1. [Was ist MockupKitchen?](#intro)
2. [Starten](#start)
3. [Erste Schritte](#first)
4. [Bedienung im Überblick](#ui)
5. [Visuals, Felder und Modell](#visuals)
6. [Template-Modus: Templates als Schalter](#templates)
7. [Tabellen: bedingte Formatierung je Spalte](#tables)
8. [Handy-Ansicht](#phone)
9. [Export und Bau](#export)
10. [Live-Modus am Power-BI-Projekt (Beta)](#live)
11. [MockupKitchen mit Claude (Claude-App)](#claude)
12. [Speicherort und Datenschutz](#privacy)
13. [Grenzen](#limits)
14. [Tastatur](#keys)

## 01 · Was ist MockupKitchen?

**MockupKitchen byDatenWG** ist kein Report-Generator, sondern ein **Anforderungswerkzeug mit festem Ausgang**: Der Workshop legt Seiten, Kacheln, Felder und Entscheidungen fest, der Bau ist eine Ableitung davon. Die Kacheln zeigen Skizzen mit Beispielwerten in IBCS-Notation, gebunden an die Felder deines Semantikmodells.

![MockupKitchen mit Datenmodell links, Berichtsseite in der Mitte und Kachel-Einstellungen rechts](../doku-assets/mockupkitchen-overview-de.webp)

*Links das Datenmodell, in der Mitte die Seite, rechts die Einstellungen der gewählten Kachel.*

- **Für wen:** Controlling, Fachbereiche und BI-Teams, die eine Berichtsseite gemeinsam festlegen wollen, bevor gebaut wird.
- **Was herauskommt:** `mockup-spec.json` mit Agent-Brief, Workshop-Doku, PBIR-Vorlagen und Seitenbildern. Daraus baut der Skill `mockup-to-powerbi` den PBIP-Bericht und `dwg mockup import` die Fabric App.
- **Was es nicht ist:** Die Skizzen sind keine echten Visuals und rechnen keine Daten.

## 02 · Starten

| Weg | So geht es |
| --- | --- |
| Online | [mockup-kitchen.html](../mockup-kitchen.html) öffnen, am besten am Laptop oder Desktop ab 1280 px Breite. |
| Lokal aus dem Repo | Im Repo-Root `python -m http.server 8022`, dann `http://localhost:8022/mockup-kitchen.html`. Doppelklick auf die Datei geht ebenfalls. |
| Eine Datei, offline | `python scripts/build_mockup_standalone.py MockupKitchen.html` baut eine einzelne HTML-Datei mit eingebetteten Schriften, die ohne Netz läuft. |
| Mit Claude | Die Claude-App ([Kapitel 11](#claude)) läuft in Claude (claude.ai oder Claude Desktop) und lässt sich dort als Desktop-App installieren. |

Keine Anmeldung, kein Build, keine Anfragen an fremde Server. Die Sprache stellst du oben rechts auf DE oder EN.

## 03 · Erste Schritte

**Neu** öffnet den Einstieg (beim ersten Öffnen erscheint er von selbst) mit vier Wegen:

1. **Weiterarbeiten** am zuletzt gemerkten Stand oder eine Projektdatei (`.mockup.json`) öffnen. Ohne gespeicherten Stand heißt die Karte „Projektdatei öffnen“.
2. **Neu mit dem Assistenten:** sieben Fragen (Ziel, Auflösung, Daten, Use Case, Seiten, Filter, Oberfläche), danach eine Vorschau. „Anlegen“ baut das Grundgerüst; Strg+Z holt den vorigen Stand zurück.
3. **Direkt ins ganze Kitchen:** leere Seite oder Beispielseite, ohne Fragen.
4. **Bestehendes Projekt:** einen Power-BI-Bericht (PBIP) oder eine Fabric App einlesen und in die DatenWG-Standards bringen. Das Original bleibt, wie es ist.

### Bestehendes Projekt in die Standards bringen

Gedacht für den Workshop mit einem Bericht, den es schon gibt: einlesen, ansehen, was vom Standard abweicht, und Punkt für Punkt entscheiden.

1. **Ordner wählen.** Power BI: der Projektordner mit der Datei `.pbip` (darin `.Report` im PBIR-Format und `.SemanticModel`). Fabric App: der Ordner mit `rayfin/rayfin.yml`. Die Dateien bleiben auf deinem Rechner. Ordnerzugriff gibt es im Browser nur in Chrome und Edge; die Claude-App liest den Ordner selbst. Liegt der Bericht nur im Fabric-Workspace, hol ihn vorher als PBIP (Claude-App: Workspace binden und den Bericht öffnen, oder `dwg fabric pull`).
2. **Prüfen.** Der Dialog *In DatenWG-Standards bringen* listet den Rahmen (Kopfband, Navigation, Filter, Fußleiste, bei einer Fabric App Burger-Menü), Pixelraster, Zwischenraum, Lücken und Farben, dazu je Kachel einen Vorschlag: ChartKitchen mit Szenario-Notation statt Säulen, Balken statt Kreis, KPI-Karte statt Tacho, die GuV mit P&L Statement, Slicer ins Filterpanel. Fehlt einer Kachel die Vergleichskennzahl, schlägt das Modell eine passende vor (z. B. „Umsatz VJ“ zu „Umsatz“). Hinweise zum Einlesen (übereinanderliegende oder ausgeblendete Kacheln, Measures, die nur im Bericht stehen, fehlendes Datenmodell) stehen oben.
3. **Auswählen.** Jeder Punkt lässt sich abwählen. *Farben DatenWG* abwählen behält die Firmenfarben (Kunden-CI). Vorschläge, bei denen Felder verloren gingen, sind nicht vorgewählt. Der Knopf zählt, was übernommen wird.
4. **Übernehmen.** Geänderte Seiten bekommen den Zusatz `(Standard)` (eindeutig: „(Standard 2)“ und so weiter) und kommen beim Bau als neue Seiten neben die alten; Seiten ohne Änderung bleiben mit dem Original verbunden. *Vorher und nachher* zeigt beide Stände nebeneinander, ein Klick vergrößert das Bild. Strg+Z nimmt alles in einem Schritt zurück.

Den Dialog öffnest du jederzeit wieder im Reiter *Zonen* mit **In Standards bringen …**, auch im Modus Einfach. Unter „Technische Details“ in der Karte liest *Ohne Standards einlesen …* einen Ordner 1:1 ein, ohne Vorschläge.

Danach hilft **◎ Tour**: Essentials in zwei Minuten oder die App-Tour für Fabric Apps. Die Hilfe öffnet `?` oder F1.

## 04 · Bedienung im Überblick

### Platz für die Seite: ein- und ausklappen

- Links und rechts stehen schmale Leisten: *Modell* und *Vorlagen* links, *Format* rechts. Ein Klick klappt den Bereich auf, ein zweiter Klick oder «/» klappt ihn ein. Die Seite wird dabei größer oder kleiner.
- **⛶ Nur Seite** klappt alles ein und beim zweiten Klick wieder so auf, wie es war.
- Nach dem Einlesen eines Projekts ist alles eingeklappt, damit der Bericht groß zu sehen ist. Ein Klick auf eine Kachel öffnet *Format*. Klappst du Format selbst ein, bleibt es zu.
- **Mehr ▾** enthält, was seltener gebraucht wird: Neu, Öffnen, TMDL laden, Einfach oder alle Optionen.

### Einfach oder alle Optionen

Im Modus *Einfach* siehst du nur das Wesentliche. *Alle Optionen* blendet TMDL-Import, Reiter Bericht, Typografie, Barrierefreiheit, Raster je Seite und Kachel, Drill, Feldparameter und Stände vergleichen ein. Umschalten ändert nichts am Projekt.

### Ziel

Die Pille oben links wählt *Power BI*, *Fabric App* oder *Wireframe*. Das Ziel setzt den passenden Rahmen (bei der App Burger-Menü und Kopfleiste) und bestimmt, was der Export enthält. Kacheln, die das Ziel nicht bauen kann, sind gekennzeichnet.

### Seiten und Kacheln

- „+ Seite“ legt eine Seite an, Doppelklick benennt um, Ziehen sortiert. Reiter *Seite*: Rolle (Navigation, Detail, Drillthrough), Ansichten, Fragestellung, Duplizieren.
- Eine gewählte Kachel teilst du mit ⇔ oder ⇕, ✕ entfernt sie. Trennlinien ziehen ändert die Größen, Kachel auf Kachel tauscht die Inhalte.
- Für Power BI und Fabric App gilt das **12er-Pixelraster**: Kanten rasten ein, alle Abstände sind gleich. Umschalt zieht frei, G blendet das Raster ein.
- Alles ist ein Rückgängig-Schritt (Strg+Z, Strg+Y).

### Zonen und Design

*Zonen:* Kopfband, Seitennavigation, Filterbereich mit Slicer-Art je Feld, gespeicherte Filter, Fußleiste. *Design:* Canvas (HD, Full HD, Ultra HD, 4:3, Handy oder eigene Größe), Abstände, Ecken, Flächen, Farbschema oder Firmenfarben aus einer Power-BI-Theme-Datei, Typografie und Barrierefreiheits-Check.

### Präsentieren

„▶ Präsentieren“ (Taste P) zeigt die Seiten als klickbare Demo mit Menü, Filtern, Querfiltern und Sprungzielen.

## 05 · Visuals, Felder und Modell

- **Visual wählen** legt den Typ der Kachel fest: ChartKitchen, native Power-BI-Visuals, Deneb und die Custom Visuals von DatenWG. **Einrichten** öffnet den Arbeitsbereich mit großer Vorschau, Rollen und Darstellung.
- Mit der Engine **Deneb** zeigt die Kachel das echte Chart aus der Bibliothek [„ChartKitchen für Deneb“](../deneb-bibliothek-doku.html). Der Export enthält dazu `deneb-visuals.json` mit der fertigen Vega-Lite-Spezifikation und deinen Feldern, der Skill `mockup-to-powerbi` setzt sie in den Bericht ein. In Fabric Apps und im Live-Deploy bleibt eine Deneb-Kachel vorerst ein Platzhalter.
- **Felder** ziehst du aus dem Modell auf die Kachel oder in eine Rolle. Ein Klick legt ein Feld auf die gewählte Kachel.
- **Kennzahlen-Steckbrief:** Doppelklick auf ein Feld. Dort stehen Typ, Format, DAX aus dem TMDL, Verantwortliche, Quelle, Ziel und eine *DAX-Notiz*. Die Notiz geht als `daxComment` in die Spec.
- **Small Multiples** sind eine Option, kein eigenes Visual: Kachel wählen, Schalter „▦ Small Multiples“ unter der Visual-Wahl, dann ein Feld in die Rolle „Small Multiples nach“ ziehen. Geht bei allen Diagrammen mit Kategorieachse (Säulen, Balken, Linie, Wasserfall, ChartKitchen-Templates), nicht bei Kreis, Karte, Treemap, Tacho und P&L. Beim Wechsel von Art oder Template bleibt die Option, wenn das Ziel sie kann. Das ältere feste Visual „Small Multiples (Säulen, fest)“ stellt ein Klick auf Säulen mit dieser Option um. In der Spec steht `analysis.smallMultiples`; Power BI bekommt die Rolle *Small multiples* (native Diagramme) bzw. *multiples* (ChartKitchen).
- **Fehlt etwas**, legst du es mit „+ Kennzahl / Dimension“ an; es geht als To-do in den Export.
- **Modell:** eines der acht Demo-Modelle laden oder einen TMDL-Ordner (`*.SemanticModel/definition`) links ablegen. Gelesen werden Namen, Typen, Beschreibungen, Formate, Anzeigeordner und DAX.

## 06 · Template-Modus: Templates als Schalter

MockupKitchen kennt alle **IBCS-inspired Templates** der Visuals [P&L Statement byDatenWG](../pnl-doku.html) (T01A bis 12H, Bilanz und Cashflow) und [ChartKitchen byDatenWG](../chartkitchen-doku.html) (C01 bis C25). Es gibt zwei Wege, sie zu setzen:

### In der Kachel umschalten

1. Kachel wählen. Unter dem Visual-Typ steht das Feld **Template**.
2. Ein Template aus der Liste wählen (gruppiert nach P&L Statement und ChartKitchen) oder mit ◀ ▶ durchblättern.
3. Die Kachel wechselt auf die Art des Templates. **Gebundene Felder bleiben**, soweit die Rolle im Template existiert; ein eigener Titel, Notizen, Priorität und Status bleiben ebenfalls.
4. „Kein Template (frei)“ nimmt das Template wieder weg, die Kachel bleibt wie sie ist.

![Feld Template mit Vor- und Zurück-Knopf in den Kachel-Einstellungen](../doku-assets/mockupkitchen-template-de.webp)

*Template T01A an einer P&L-Tabelle. Darunter steht, wofür es gedacht ist.*

### Aus der Galerie

„▦ Vorlagen“ zeigt die Templates als Karten. Braucht ein Template ein anderes Demo-Modell oder ersetzt es Kacheln, fragt ein Dialog vorher: Modell laden und Template setzen, Template setzen und Modell behalten, oder Abbrechen.

> **Im Export** steht das aktive Template je Kachel als `visualTemplate` mit allen Objekten des Templates, bei P&L zusätzlich flach als Custom-Visual-Eigenschaften. Das Template gilt, solange die Umsetzung passt: ChartKitchen-Templates mit Umsetzung ChartKitchen, P&L-Templates mit Umsetzung Custom. Der Schalter für den ganzen Template-Modus liegt in der Vorlagen-Galerie (Vorgabe an).

## 07 · Tabellen: bedingte Formatierung je Spalte

Bei Tabellen legst du fest, welche bedingte Formatierung jede Spalte braucht. Das gilt für Tabelle, Matrix, ChartKitchen-Matrix, Sparkline-Tabelle, GuV-Tabellen (P&L Statement und ChartKitchen) und Mehrzeilenkarte.

1. Tabellenkachel wählen und Felder binden.
2. Im Abschnitt **Bedingte Formatierung je Spalte** steht jede gebundene Spalte, bei einer Referenz zusätzlich Δ absolut und Δ %.
3. Je Spalte eine Regel wählen und bei Bedarf ein Detail eintragen, etwa „rot unter 0“ oder „Ziel 95 %“.

| Regel | Gedacht für |
| --- | --- |
| Datenbalken | Größenvergleich in einer Wertspalte |
| Farbskala | Verteilung hoch bis niedrig |
| Symbole (Ampel) | Status gegen Schwellen, oft bei Δ % |
| Schrift nach Vorzeichen | Abweichungen gut und schlecht |
| Schwellwert hervorheben | einzelne Ausreißer markieren |
| Hintergrund nach Regel | Zeilen oder Zellen nach eigener Regel |
| Fett (Summen) | Summen- und Zwischensummenzeilen |

![Abschnitt bedingte Formatierung je Spalte mit Regel und Detail](../doku-assets/mockupkitchen-colfmt-de.webp)

*Datenbalken für AC, Ampel-Symbole für Δ % mit Detail.*

> Die Regeln stehen in der Spec unter `analysis.columnFormats` (Feld, Regel, Detail) und in Agent-Brief und Workshop-Doku als Zeile „Spaltenformate“. Was daraus wird:

| Ziel | Umsetzung |
| --- | --- |
| Fabric App (dwg) | Die native Tabelle (Umsetzung nativ) zeichnet jede Regel je Zelle, Farben aus Akzent und Abweichungsfarben. Die Schwelle kommt aus dem Detail, z. B. „unter -5 %“. `dwg check` prüft Feld und Regel. Δ-Spalten und ChartKitchen- oder P&L-Tabellen bekommen einen Hinweis mit den Regeln. |
| Power-BI-Bericht | Der Skill `mockup-to-powerbi` schreibt das To-do `COLUMN_FORMATS` mit allen Regeln der Kachel; gesetzt wird im Format-Bereich unter Zellelemente der Spalte. Die dwg cli (`dwg pbip pages`) setzt in der nativen Tabelle Datenbalken, Farbskala, Schrift nach Vorzeichen, Schwellwert (mit Zahl im Detail) und Hintergrund direkt; Symbole, Fett und Δ-Spalten meldet sie als Hinweis. |
| Rundweg | `dwg mockup export` bringt die Regeln als `analysis.columnFormats` zurück ins Mockup. |

## 08 · Handy-Ansicht

Berichte und Fabric Apps lassen sich auch im **Hochformat fürs Handy** skizzieren. MockupKitchen selbst braucht dafür einen Bildschirm ab 1280 px Breite; die Skizze zeigt, wie die Seite auf dem Handy aussieht.

- **Einschalten:** im Start-Assistenten die Auflösung *Handy · Hochformat* wählen, unter *Design* den Canvas *Handy* setzen oder in **▦ Vorlagen** eine Seitenvorlage im Handy-Format nehmen.
- **Format:** 1080 × 1920 Pixel mit einer logischen Breite von 400. Schriften, Abstände und Kacheln wirken dadurch so groß wie auf einem echten Handy.
- **Kacheln:** stehen untereinander, nur Kennzahl-Karten paarweise nebeneinander. Der Assistent stapelt die Kacheln einer Vorlage selbst, wenn das Thema keine eigene Handy-Seite hat.
- **Navigation:** eine Tab-Leiste unten trägt bis zu fünf Seiten, weitere Seiten wandern ins Burger-Menü. Filter liegen am besten im Burger-Menü (Vorgabe für Handy und Fabric App); bei Filtern links, rechts oder oben warnt der Assistent.
- **Filterseite:** Eine eigene Slicer-Seite in der Navigation ersetzt auf dem Handy oft das Filter-Panel.
- **Chip-Zeile:** Die Zeile mit den gespeicherten Filtern lässt sich ausblenden. Die Filter bleiben erhalten, in der App erreichbar über das Menü.

> **Beim Bau:** Für eine **Fabric App** baut die [dwg cli](../dwg-cli.html) die App im Handy-Format, der Agent-Brief nennt das Format ausdrücklich. Für **Power BI** entsteht eine Berichtsseite im Hochformat; das eigene Handy-Layout von Power BI ist ein zusätzlicher Schritt in Power BI Desktop.

## 09 · Export und Bau

„Export für Claude Code“ prüft den Entwurf (anklickbare Hinweise springen zur Kachel) und lädt alles als ZIP:

| Datei | Inhalt |
| --- | --- |
| `mockup-spec.json` | Seiten, Zonen, Kacheln mit Rechtecken, Rollen, Feldern, Templates, Spaltenformaten, Analyse- und Workshop-Angaben, Raster, App-Shell (specVersion 4, Hash `meta.specHash`) |
| `AGENT-BRIEF.md` | Bauanleitung für den Agenten, je Seite und Kachel |
| `WORKSHOP-DOKU.md` | Ergebnisse des Workshops zum Lesen und Abstimmen |
| `pbir-visuals.<Seite>.json` | native Visuals und Slicer je Seite (nur Ziel Power BI) |
| Seitenbilder (PNG) | Skizze je Seite |

- **Power BI:** Dateien in den PBIP-Ordner legen und in Claude Code den Skill `mockup-to-powerbi` aufrufen.
- **Fabric App:** `dwg mockup import` der [dwg cli](../dwg-cli.html) baut daraus die App-Spec, `dwg check` prüft sie gegen das Modell, `dwg deploy` bringt sie in den Workspace.
- **Bestehendes Projekt zurück:** Gerahmte Seiten kommen als neue Seiten neben die alten. Die Spec trägt dafür `meta.addOnly`, gebaut wird mit `--add-only` (`dwg pbip pages` bzw. `dwg deploy`): Gibt es eine Seite schon, schreibt dwg nichts und nennt sie. Eine von dwg gebaute Fabric App holt `dwg mockup export --app` zurück in MockupKitchen.
- **Rundlauf mit dwg:** `dwg mockup open` öffnet MockupKitchen mit dem Stand einer App-Spec, „Zurück an dwg“ schickt ihn zurück.
- **Speichern:** Der Stand wird im Browser gemerkt. „Speichern“ schreibt eine `.mockup.json`, „Öffnen“ lädt sie wieder.

## 10 · Live-Modus am Power-BI-Projekt (Beta)

Im Live-Modus ist MockupKitchen mit einem **Power-BI-Projekt (PBIP)** auf deinem Rechner verbunden. Du skizzierst, klickst **Deploy**, ein kleiner Live-Helfer schreibt die Seite in den Bericht, Power BI Desktop lädt neu, und MockupKitchen legt das Desktop-Bild neben die Skizze. Im Workshop stehen so nach Sekunden echte Zahlen statt Beispielwerten.

| Was | Hinweis |
| --- | --- |
| Rechner | Windows 10 oder 11, Power BI Desktop mit eingeschaltetem Zugriff externer Tools über sichere lokale APIs (Desktop Bridge) |
| Browser | Chrome oder Edge (File System Access API) |
| Live-Helfer | `mk-live` aus dem Repo, dazu Python 3.11, `pbir` 0.9.32 (nur nicht-kommerziell lizenziert) und die Bridge-CLI; `te` nur für Modelländerungen |
| Projekt | immer eine **Testkopie**, nie das Original |

1. **Einrichten:** im Repo-Ordner einmal `mockup-live\bin\mk-live.cmd setup`.
2. **Prüfen und starten:** `mk-live doctor "<Projektordner>"` zeigt eine Ampel, `mk-live start "<Projektordner>"` startet den Helfer und öffnet MockupKitchen mit `?live=1`.
3. **Verbinden:** oben **PBIP verbinden**, den Ordner mit der `.pbip` wählen, Lesen und Schreiben erlauben. Das Layout des Berichts lässt sich übernehmen.
4. **Sitzung vorbereiten:** bringt ChartKitchen und Theme einmal in den Bericht, mit einem Desktop-Neustart nach deiner Bestätigung.
5. **Deploy:** `Strg`+`Enter` zeigt die Vorschau, `Enter` überträgt. Das Sitzungsband zeigt jeden Schritt bis zum Bildvergleich.

- **Bestätigungen:** Der Helfer beendet Desktop nie von sich aus. Neustarts, ungespeicherte Änderungen in Desktop und neue Kennzahlen im Modell legt er dir vorher vor.
- **Zurück:** Im Verlauf führt *Zu diesem Stand zurück …* den Bericht auf einen früheren Deploy zurück.
- **Ohne Schalter** sieht MockupKitchen aus wie immer; `?live=0` schaltet die Live-Oberfläche wieder aus.

> Installation, Neustart-Dialoge, Grenzen und Fehlermeldung stehen in [BETA.md](https://github.com/Losveratos/PowerBI-Kitchen-/blob/main/mockup-live/BETA.md), der Ablauf einer Sitzung im [Playbook](https://github.com/Losveratos/PowerBI-Kitchen-/blob/main/mockup-live/PLAYBOOK.md). Agenten fahren die Sitzung mit dem Skill `mockup-live`. Der Rundlauf mit der dwg cli (`dwg mockup open`) ist etwas anderes: Er verbindet MockupKitchen mit einer App-Spec, nicht mit einem PBIP.

## 11 · MockupKitchen mit Claude (Claude-App)

Die Claude-App ist MockupKitchen mit drei weiteren Bereichen in der rechten Leiste: **Claude**, **Projekt** und **Deploy**. Wie bei Format ist immer höchstens einer offen. Claude arbeitet mit Werkzeugen direkt am Entwurf: Seiten anlegen, Kacheln setzen, Felder binden, Templates und Spaltenformate setzen, Kennzahlen vormerken und den Export prüfen. Jeder Schritt ist mit Strg+Z umkehrbar. Die App ist eine Vorschau und läuft in Claude (claude.ai oder Claude Desktop); dort lässt sie sich als Desktop-App installieren.

![MockupKitchen als Claude-App: Bericht in der Mitte, Bereich Claude rechts](../doku-assets/mockupkitchen-claude-de.webp)

*Die Leiste rechts öffnet Format, Claude, Projekt oder Deploy. Im Bereich Claude stehen Schnellstarts und das Eingabefeld.*

### Schnellstarts im Chat

| Knopf | Was Claude tut |
| --- | --- |
| Management-Übersicht | baut aus deinem Modell eine Übersichtsseite |
| Workshop-Interview | fragt Schritt für Schritt nach Leserkreis, Entscheidung, Kennzahlen, Vergleichen, Gliederungen und Filtern, hält jede Antwort im Entwurf fest und baut danach auf Nachfrage |
| Layout-Varianten | baut zur aktuellen Seite drei Varianten als neue Seiten (A, B, C) mit denselben Feldern; das Original bleibt |
| Seite aus Bild | nimmt eine Skizze, ein Whiteboard-Foto oder einen Screenshot (Knopf „Bild anhängen“ oder Strg+V) und baut daraus eine Seite mit deinen Feldern |
| DAX vorschlagen | schreibt für fehlende Kennzahlen einen DAX-Vorschlag als Kommentar an die Kennzahl (DAX-Notiz im Steckbrief), nicht ins Modell |
| IBCS-Check | prüft den Entwurf nach IBCS (SUCCESS) und listet Befunde je Kachel; geändert wird erst nach deiner Auswahl |
| Export prüfen | prüft die Spec und behebt, was den Export blockiert |

Auf Wunsch schickt die App ein Bild der aktuellen Seite mit, damit Claude das Layout sieht (Schalter „Seitenbild mitschicken“).

### Workspace oder Projekt binden

In der installierten App bindest du einmal einen Fabric-Workspace oder einen Projektordner. Die App merkt sich die Bindung: Die Kopfleiste zeigt ihren Namen („⇄ Vertrieb“), und „Bestehendes Projekt“ im Startdialog führt direkt zu ihren Berichten und Apps.

- **Fabric-Workspace:** Vorher prüft die App, ob alles bereit ist: dwg (sie sucht es auch selbst), die Fabric CLI und deine Anmeldung. Fehlt etwas, steht dort der nächste Schritt, bei fehlender Anmeldung mit dem Knopf „Anmelden“ (öffnet ein Terminal mit `fab auth login`, die Anmeldung läuft im Browser). Danach wählst du den Workspace aus der Liste (mit Suche) und bindest ihn.
- **Projektordner:** Links „Zuletzt genutzt“ und Orte, rechts die Unterordner. Power-BI-Projekte sind mit *PBIP* markiert, Fabric Apps (`rayfin/rayfin.yml`) mit *Fabric App*. „Ordner binden“ bindet den gewählten Ordner, „Nur öffnen“ liest ihn einmal ein, ohne zu binden. Ein Pfad lässt sich auch eintippen.

Gebunden zeigt der Dialog die Berichte und Fabric Apps des Workspace bzw. die Projekte im Ordner. Ein Klick auf „Öffnen“ liest sie ein, danach öffnet sich *In DatenWG-Standards bringen*.

- **Bericht aus dem Workspace:** Die App holt ihn mit deiner Anmeldung als PBIP nach `~/Projekte/<Workspace>/<Bericht>` (nur lesend). Beim nächsten Öffnen frischt `dwg fabric pull --update` diese Kopie auf: Hat sich der Bericht im Workspace nicht geändert, bleibt alles, wie es ist; sonst kommt der neue Stand, und der alte liegt daneben. Der Ordner `mockup/` mit Spec und Entwurf bleibt unberührt.
- **Fabric App aus dem Workspace:** Im Workspace liegt die App nur gebaut. Die App sucht den Quellordner auf deinem Rechner (`rayfin/.deployments.json` nennt Workspace und App). Findet sie keinen, wählst du ihn einmal mit „Ordner wählen“, die App merkt sich die Zuordnung.
- **Nichts wird still ersetzt:** Hat dein Entwurf Änderungen, fragt die App vor dem Öffnen. „Nein“ lässt Entwurf und Kopie, wie sie sind.

⟳ neben dem Namen in der Kopfleiste liest das zuletzt Geöffnete neu. „Anderes binden“ und „Bindung lösen“ stehen oben im Dialog. Der Bereich *Projekt* in der rechten Leiste zeigt Bindung und aktuelles Projekt. Der bisherige Stand bleibt mit Strg+Z erreichbar.

### Deploy

Der Knopf **Deploy** oben rechts öffnet in der installierten App einen Bereich mit drei Schritten: Ziel wählen, prüfen, ausführen.

| Ziel | Was passiert |
| --- | --- |
| In mein Power-BI-Projekt | Schreibt neue Seiten direkt in die geöffnete PBIP auf deinem Rechner (`dwg pbip pages --add-only --register`). Vorhandene Seiten bleiben, ChartKitchen und P&L Statement werden eingetragen, falls sie im Bericht fehlen. Im Workspace ändert sich nichts. Ist der Bericht in Power BI Desktop offen: dort schließen, ohne zu speichern, und neu öffnen. |
| In einen Fabric-Workspace | Bringt Bericht oder Fabric App mit deiner Anmeldung in den gewählten Workspace (`dwg deploy`). Am Ende stehen Knöpfe zum Öffnen von Bericht und App. |

1. **Prüfen** ändert weder Bericht noch Workspace. Es legt die Spec in den Ordner `mockup/` des Projekts, lässt dwg übersetzen und zeigt den Plan: neue Seiten, was bleibt, was fehlt.
2. Der zweite Knopf wird erst nach einer Prüfung ohne Probleme aktiv. Änderst du danach den Entwurf, prüfst du neu.
3. Meldet dwg Befunde, lässt du sie mit einem Klick von Claude beheben.

**Neue Kennzahlen** legt der Deploy nicht im Modell an. Die Prüfung nennt jedes Feld, das dem Modell fehlt: zuerst in Power BI Desktop anlegen und speichern, dann neu prüfen. Kommt der Entwurf aus einem bestehenden Projekt, kommen nur neue Seiten dazu; Änderungen an eingelesenen Seiten überträgt der Deploy nicht, dafür gibt es *In DatenWG-Standards bringen*.

Unter *Erweitert* stehen Semantikmodell, App-Ordner, dwg-Befehl, Export-Paket, `mockup-spec.json` und der Auftrag für Claude Code. Das Ziel „In mein Power-BI-Projekt“ braucht eine dwg cli mit `dwg pbip plan`; ist sie älter, sagt die App das. Im Browser gibt es statt Deploy den Export.

> **Datenschutz in der Claude-App:** Für jede Anfrage gehen dein Text, der Entwurf in Kurzform, die Feldnamen des Modells und auf Wunsch das Seitenbild oder dein angehängtes Bild an Claude, unter deinem Claude-Konto. Das Online-Tool selbst überträgt nichts.

## 12 · Speicherort und Datenschutz

Im Online-Tool bleibt alles im Browser. Entwurf und Einstellungen liegen im Local Storage der Seite (`mockupkitchen.state.v1` und weitere `mockupkitchen.*`-Einträge); das Tool überträgt nichts an einen Server und lädt nichts von fremden Servern nach. Dateien liest es nur, wenn du sie selbst wählst. Die vollständige Liste steht in der [Datenschutzerklärung](../datenschutz.html#mockupkitchen).

## 13 · Grenzen

- **Skizzen, keine echten Visuals.** Die Kacheln zeigen Beispielwerte; gebaut wird danach.
- **Bau für Power BI:** Der Skill nutzt die `pbir`-CLI, die nur für nicht-kommerzielle Nutzung lizenziert ist. Die Tabular-Editor-CLI `te` ist eine Preview.
- **Spaltenformate** sind ein Bauauftrag, keine fertige Regel im Visual. Schwellen und Farben gehören ins Detail.
- **Live-Modus** (`?live=1`): Beta, nur in Chrome und Edge, siehe [Live-Modus](#live).
- **Bildschirm:** ab 1280 px Breite.

## 14 · Tastatur

| Taste | Wirkung |
| --- | --- |
| Entf | gewählte Kachel leeren, leere Kachel entfernen |
| Esc | Auswahl aufheben, Präsentation beenden |
| N | Notiz und Einstellungen der Kachel |
| P | Präsentieren an und aus |
| G | Pixelraster einblenden |
| Strg+Z, Strg+Y | rückgängig, wiederholen |
| Strg+S, Strg+E | speichern, Export |
| F1 oder ? | Hilfe |
| Strg+Enter | im Claude-Chat senden |

MockupKitchen ist Open Source (MIT). Microsoft, Power BI und Fabric sind Marken der Microsoft Corporation. Die ChartKitchen-Skizzen nutzen eine an IBCS® angelehnte Notation; MockupKitchen ist nicht zertifiziert und nicht mit der IBCS Association verbunden.

---

## Weitere Fassungen dieser Seite

- HTML (maßgeblich): https://datenwgknowledgekitchen.com/mockupkitchen-doku.html
- Englisch: [mockupkitchen-doku_en.html](../mockupkitchen-doku_en.html) · [mockupkitchen-doku_en.md](mockupkitchen-doku_en.md)
- Werkzeug: [mockup-kitchen.html](../mockup-kitchen.html)
