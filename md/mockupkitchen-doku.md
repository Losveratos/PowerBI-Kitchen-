# MockupKitchen byDatenWG — Dokumentation

> Markdown-Fassung von [mockupkitchen-doku.html](../mockupkitchen-doku.html) · https://datenwgknowledgekitchen.com/mockupkitchen-doku.html · generiert mit scripts/build_md.py — bei Abweichungen gilt die HTML-Fassung.

Werkzeug · Dokumentation

MockupKitchen skizziert Berichtsseiten für Power BI und Fabric Apps, bevor jemand baut: im Workshop, am eigenen Rechner, ohne Anmeldung und ohne Server. Aus der Skizze entsteht eine maschinenlesbare Spec, aus der Claude Code den Bericht oder die dwg cli die App baut.

Version · **0.15.1** · Stand · **2026-12-11** · Läuft im Browser

## Inhalt

1. [Was ist MockupKitchen?](#intro)
2. [Starten](#start)
3. [Erste Schritte](#first)
4. [Bedienung im Überblick](#ui)
5. [Visuals, Felder und Modell](#visuals)
6. [Template-Modus: Templates als Schalter](#templates)
7. [Tabellen: bedingte Formatierung je Spalte](#tables)
8. [Export und Bau](#export)
9. [MockupKitchen mit Claude (Claude-App)](#claude)
10. [Speicherort und Datenschutz](#privacy)
11. [Grenzen](#limits)
12. [Tastatur](#keys)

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
| Mit Claude | Die Claude-App (Kapitel 09) läuft in Claude (claude.ai oder Claude Desktop) und lässt sich dort als Desktop-App installieren. |

Keine Anmeldung, kein Build, keine Anfragen an fremde Server. Die Sprache stellst du oben rechts auf DE oder EN.

## 03 · Erste Schritte

**Neu** öffnet den Einstieg (beim ersten Öffnen erscheint er von selbst) mit drei Wegen:

1. **Weiterarbeiten** am zuletzt gemerkten Stand, eine andere Projektdatei (`.mockup.json`) öffnen oder einen Power-BI-Bericht einlesen: PBIP-Ordner wählen, Seiten und Kacheln kommen aus dem PBIR, das Modell aus `*.SemanticModel`.
2. **Neu mit dem Assistenten:** sechs Fragen (Ziel, Auflösung, Daten, Use Case, Seiten, Filter), danach eine Vorschau. „Anlegen“ baut das Grundgerüst; Strg+Z holt den vorigen Stand zurück.
3. **Direkt ins ganze Kitchen:** leere Seite oder Beispielseite, ohne Fragen.

Danach hilft **◎ Tour**: Essentials in zwei Minuten oder die App-Tour für Fabric Apps. Die Hilfe öffnet `?` oder F1.

## 04 · Bedienung im Überblick

### Einfach oder alle Optionen

Im Modus *Einfach* siehst du nur das Wesentliche. *Alle Optionen* blendet TMDL-Import, Reiter Bericht, Typografie, Barrierefreiheit, Raster je Seite und Kachel, Drill, Small Multiples, Feldparameter und Stände vergleichen ein. Umschalten ändert nichts am Projekt.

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

## 08 · Export und Bau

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
- **Rundlauf mit dwg:** `dwg mockup open` öffnet MockupKitchen mit dem Stand einer App-Spec, „Zurück an dwg“ schickt ihn zurück.
- **Speichern:** Der Stand wird im Browser gemerkt. „Speichern“ schreibt eine `.mockup.json`, „Öffnen“ lädt sie wieder.

## 09 · MockupKitchen mit Claude (Claude-App)

Die Claude-App ist MockupKitchen mit einer **Claude-Spalte** rechts. Claude arbeitet mit Werkzeugen direkt am Entwurf: Seiten anlegen, Kacheln setzen, Felder binden, Templates und Spaltenformate setzen, Kennzahlen vormerken und den Export prüfen. Jeder Schritt ist mit Strg+Z umkehrbar. Die App ist eine Vorschau und läuft in Claude (claude.ai oder Claude Desktop); dort lässt sie sich als Desktop-App installieren.

![MockupKitchen mit Claude-Spalte: Chat mit Werkzeugschritten und Schnellstarts](../doku-assets/mockupkitchen-claude-de.webp)

*Claude baut eine Vertriebsseite. Die Werkzeugschritte stehen über der Antwort, darunter die Schnellstarts.*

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

### Projekt öffnen

In der installierten App liest „⇄ Projekt öffnen“ deinen PBIP-Ordner direkt: das Semantikmodell und die vorhandenen Berichtsseiten. Der bisherige Stand bleibt mit Strg+Z erreichbar.

### Spec & Deploy

1. Prüfung des Entwurfs, Export als ZIP oder nur `mockup-spec.json`, Auftrag für Claude Code kopieren.
2. In der installierten App: Spec in den Projektordner schreiben und `dwg mockup import` sowie `dwg check` ausführen. Meldet dwg Befunde, lässt du sie mit einem Klick von Claude beheben.
3. Deploy nach Fabric: zuerst der Plan (ändert nichts), „Jetzt deployen“ erst nach einem Plan ohne Probleme. Es gilt deine Anmeldung bei fab und rayfin.

> **Datenschutz in der Claude-App:** Für jede Anfrage gehen dein Text, der Entwurf in Kurzform, die Feldnamen des Modells und auf Wunsch das Seitenbild oder dein angehängtes Bild an Claude, unter deinem Claude-Konto. Das Online-Tool selbst überträgt nichts.

## 10 · Speicherort und Datenschutz

Im Online-Tool bleibt alles im Browser. Entwurf und Einstellungen liegen im Local Storage der Seite (`mockupkitchen.state.v1` und weitere `mockupkitchen.*`-Einträge); das Tool überträgt nichts an einen Server und lädt nichts von fremden Servern nach. Dateien liest es nur, wenn du sie selbst wählst. Die vollständige Liste steht in der [Datenschutzerklärung](../datenschutz.html#mockupkitchen).

## 11 · Grenzen

- **Skizzen, keine echten Visuals.** Die Kacheln zeigen Beispielwerte; gebaut wird danach.
- **Bau für Power BI:** Der Skill nutzt die `pbir`-CLI, die nur für nicht-kommerzielle Nutzung lizenziert ist. Die Tabular-Editor-CLI `te` ist eine Preview.
- **Spaltenformate** sind ein Bauauftrag, keine fertige Regel im Visual. Schwellen und Farben gehören ins Detail.
- **Live-Modus** (`?live=1`): Beta, nur in Chrome und Edge.
- **Bildschirm:** ab 1280 px Breite.

## 12 · Tastatur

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
