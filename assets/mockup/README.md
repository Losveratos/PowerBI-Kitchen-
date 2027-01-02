# MockupKitchen (v0.18.0)

MockupKitchen skizziert Berichtsseiten für **Power BI** und **Fabric Apps**, bevor jemand baut: im Workshop, am
eigenen Rechner, ohne Anmeldung und ohne Server. Aus der Skizze entsteht eine maschinenlesbare Spec, aus der Claude
Code den Bericht (Skill `mockup-to-powerbi`) oder die App (`dwg mockup import`) baut.

Kein Report-Generator, sondern ein **Anforderungswerkzeug mit deterministischem Ausgang**: Der Workshop legt Seiten,
Kacheln, Felder und Entscheidungen fest, der Bau ist eine Ableitung davon.

- Online: [datenwgknowledgekitchen.com/mockup-kitchen.html](https://datenwgknowledgekitchen.com/mockup-kitchen.html)
- Doku: [mockupkitchen-doku.html](https://datenwgknowledgekitchen.com/mockupkitchen-doku.html) (DE) · [mockupkitchen-doku_en.html](https://datenwgknowledgekitchen.com/mockupkitchen-doku_en.html) (EN)
- Alle Dokus der Kitchen: [dokumentation.html](https://datenwgknowledgekitchen.com/dokumentation.html)
- Versionsgeschichte: [`CHANGELOG.md`](CHANGELOG.md) · Fahrplan zur 1.0: [`PLAN-1.0.md`](PLAN-1.0.md)

## Starten

| Weg | So geht es |
|---|---|
| Online | Seite oben öffnen, am besten am Laptop oder Desktop ab 1280 px Breite. |
| Lokal aus dem Repo | Im Repo-Root `python -m http.server 8022`, dann `http://localhost:8022/mockup-kitchen.html`. Doppelklick auf `mockup-kitchen.html` (file://) geht ebenfalls. |
| Eine Datei, offline | `python scripts/build_mockup_standalone.py MockupKitchen.html` baut eine einzelne HTML-Datei mit eingebetteten Schriften, die ohne Netz läuft. |

Kein Build, keine Abhängigkeiten, keine Anfragen an fremde Server. Sprache DE oder EN über den Knopf oben rechts; beim
ersten Start folgt sie der Browsersprache (Deutsch bei `de-*`, sonst Englisch), `?lang=de` oder `?lang=en` im Link
geht vor. Danach gilt die gemerkte Wahl.

## Erste Schritte

**Neu** öffnet den Einstieg mit vier Wegen (beim ersten Öffnen erscheint er von selbst):

1. **Weiterarbeiten** am zuletzt gemerkten Stand, dazu „Andere Projektdatei öffnen“ (`.mockup.json`). Ohne gemerkten
   Stand heißt die Karte „Projektdatei öffnen“.
2. **Neu mit dem Assistenten:** sieben Fragen (Ziel, Auflösung, Daten, Use Case, Seiten 1 bis 6, Filter, Oberfläche),
   danach eine Vorschau der Seiten. „Anlegen“ baut das Grundgerüst, Strg+Z holt den vorigen Stand zurück.
3. **Direkt ins ganze Kitchen:** leere Seite (2 × 2) oder Beispielseite, ohne Fragen.
4. **Bestehendes Projekt:** einen Power-BI-Projektordner (PBIP im PBIR-Format, das Modell aus `*.SemanticModel`, falls
   der Ordner es enthält) oder eine Fabric App (`rayfin/rayfin.yml`) einlesen. Danach zeigt „In Standards bringen“, was
   vom DatenWG-Standard abweicht (Rahmen, Raster, Farben, Visuals), und übernimmt die gewählten Punkte. Geänderte
   Seiten kommen als neue Seiten neben die Originale, „Vorher und nachher“ vergleicht beide.
   Liegt der Bericht nur im Fabric-Workspace, holt ihn die Claude-App, wenn du den Workspace bindest (oder `dwg fabric pull`)
   vorher als PBIP. Zurück geht es mit `--add-only` (`meta.addOnly` in der Spec): dwg legt nur neue Seiten an und
   lässt die vorhandenen unberührt.

Danach hilft **◎ Tour** oben: Essentials (das Wichtigste in zwei Minuten) oder die App-Tour für das Ziel Fabric App.
Das Angebot zur Tour unten rechts verschwindet von selbst, sobald du eine Kachel wählst oder ein Visual setzt.
Die Hilfe öffnet `?` oder F1.

## Bedienung im Überblick

**Ein- und ausklappen.** Schmale Leisten links (*Modell*, *Vorlagen*) und rechts (*Format*, in der Claude-App dazu
*Claude*, *Projekt*, *Deploy*): ein Klick klappt den Bereich auf oder ein, rechts ist höchstens einer offen. „Nur Seite“
klappt alles ein und wieder aus. Nach dem Einlesen ist alles eingeklappt, ein Klick auf eine Kachel öffnet *Format*.
Selteneres (Neu, Öffnen, TMDL laden, Einfach) steht unter „Mehr“.

**Einfach oder alle Optionen.** Der Schalter oben zeigt im Modus *Einfach* nur das Wesentliche. *Alle Optionen*
blendet den Rest ein: TMDL laden, Reiter Bericht, Typografie, Barrierefreiheit, Raster je Seite und Kachel, Drill,
Small Multiples, Feldparameter, Stände vergleichen. Umschalten ändert nichts am Projekt.

**Ziel.** Die Pille oben links: *Power BI*, *Fabric App* oder *Wireframe* (Grautöne). Das Ziel setzt den passenden
Rahmen (Fabric App: Burger-Menü, Kopfleiste) und bestimmt, was der Export enthält. Kacheln, die das Ziel nicht bauen
kann, sind gekennzeichnet.

**Zonen und Design** (Reiter rechts). *Zonen:* Kopfband, Seitennavigation (Kopfband, Fußleiste, Tab-Leiste,
Burger-Menü), Filter (rechts, links, oben, Burger-Menü) mit Slicer-Art je Feld, gespeicherte Filter mit Chip-Zeile,
Fußleiste. Zahnrad oder Doppelklick auf eine Zone öffnet ihren Abschnitt. Unten im Reiter *Zonen* stehen
„In Standards bringen …“ (derselbe Dialog wie beim Einstieg „Bestehendes Projekt“) und, sobald es gerahmte Seiten
gibt, „Vorher und nachher“. *Design:* Canvas (HD, Full HD, Ultra HD,
4:3, Handy 1080 × 1920, eigene Größe), Abstände, Pixelraster, Ecken, Flächen, Farbschema (Kitchen Basis, Klar oder
Firmenfarben aus einer Power-BI-Theme-Datei), Abweichungsfarben, Typografie, Barrierefreiheits-Check.

**Seiten.** Über der Zeichenfläche: „+ Seite“, Doppelklick benennt um, Ziehen sortiert. Reiter *Seite*: Rolle
(Navigation, Detail, Drillthrough), Ansichten derselben Seite (z. B. Diagramm und Tabelle), Fragestellung, Raster,
Duplizieren, Löschen. Seitennamen müssen eindeutig sein (Power BI verlangt es): Duplizieren hängt „(Kopie)“,
„(Kopie 2)“ … an, ein schon vergebener Name beim Umbenennen bringt einen Hinweis.

**Kacheln.** Eine gewählte Kachel teilst du mit ⇔ oder ⇕, ✕ entfernt sie und die Nachbarn füllen den Platz.
Trennlinien ziehen ändert die Größen. Das „+“ im Zwischenraum verbindet zwei Kacheln, das „+“ am Seitenrand fügt eine
neue an. Kachel auf Kachel ziehen tauscht die Inhalte. Alles ist ein Rückgängig-Schritt (Strg+Z, Strg+Y).

**Pixelraster.** Für Power BI und Fabric App ist das 12er-Raster die Vorgabe: Kanten rasten beim Ziehen ein, jeder
Zwischenraum ist gleich, Umschalt zieht frei, Taste G blendet das Raster ein. Ein und aus unter Design › Abstände;
aus und wieder an ist umkehrbar, unveränderte Seiten kommen pixelgenau zurück und das Tool meldet, was sich
verschoben hat. „Pixelgenau machen“ bringt eine Seite aufs Raster. Unter *Alle Optionen* lässt es sich je Seite und
je Kachel abschalten. Die Rechenregeln teilt sich das Tool mit der dwg cli (`pixelgrid.js`).

**Vorlagen.** „▦ Vorlagen“ zeigt Seitenvorlagen (auch Handy und App) und die **IBCS-inspired Templates** der Visuals
ChartKitchen und P&L Statement byDatenWG (Schalter, Vorgabe an). Ersetzt eine Vorlage Kacheln oder braucht sie ein
anderes Demo-Modell, fragt ein Dialog vorher: Modell laden und Template setzen, Template setzen und Modell behalten,
oder Abbrechen.

**Template-Schalter und Spaltenformate.** Im Kachel-Inspector wählt das Feld „Template“ ein P&L- oder
ChartKitchen-Template, ◀ ▶ blättern durch; gebundene Felder, Titel und Notizen bleiben beim Wechsel. Bei
Tabellenkacheln legt „Bedingte Formatierung“ je Spalte eine Regel fest (Datenbalken, Farbskala, Symbole, Schrift nach
Vorzeichen, Schwellwert, Hintergrund, Fett), bei Referenz auch für Δ und Δ %. Das landet in der Spec unter
`analysis.columnFormats` und in Agent-Brief und Workshop-Doku als Bauauftrag.

**Handy.** Der Start-Assistent (*Handy · Hochformat*), der Canvas *Handy* unter Design oder eine Handy-Vorlage stellen
auf 1080 × 1920 mit logischer Breite 400. Kacheln stehen untereinander, eine Tab-Leiste unten trägt bis zu fünf
Seiten, Filter liegen im Burger-Menü. Die dwg cli baut daraus die App im Handy-Format; für Power BI entsteht eine
Seite im Hochformat, das Handy-Layout von Power BI bleibt ein eigener Schritt.

**Visual und Felder.** An der gewählten Kachel legt „Visual wählen“ den Typ fest (ChartKitchen, native Power-BI-Visuals,
Deneb, Custom Visuals von DatenWG), „Einrichten“ öffnet den Arbeitsbereich mit Feldern, großer Vorschau, Rollen und
Darstellung. Felder zieht man aus dem Modell auf die Kachel oder in eine Rolle; Klick auf ein Feld legt es auf die
gewählte Kachel. Doppelklick auf ein Feld öffnet den Kennzahlen-Steckbrief. Fehlt eine Kennzahl oder Dimension,
legt man sie mit „+ Kennzahl / Dimension“ an (bei Dimensionen fragt das Tool nach der Tabelle); sie geht als To-do in
den Export. Taste N öffnet Notiz, Priorität, Status, offene Frage und Verhalten der Kachel.

**Deneb.** Mit der Engine Deneb zeigt die Kachel das echte Chart aus der Bibliothek „ChartKitchen für Deneb“
(`deneb-bibliothek/`), gezeichnet mit Beispieldaten und den Namen der gebundenen Felder. Unter „Darstellung“ lassen sich
Titel, Referenz, Farben und Einheit einstellen. Der Export enthält `deneb-visuals.json` mit der fertigen
Vega-Lite-Spezifikation je Kachel; der Skill `mockup-to-powerbi` setzt sie als Deneb-Visual in den Bericht. Small
Multiples und Feldparameter gibt es mit Deneb nicht, die dwg cli baut Deneb-Kacheln noch nicht in Fabric Apps ein.
Zuordnung der Kachelarten zu den Vorlagen: `MAP` in `deneb.js`.

**Modell.** Eines der acht Demo-Modelle laden oder einen TMDL-Ordner (`*.SemanticModel/definition`) auf die
Ablagefläche links ziehen. Gelesen werden Namen, Typen, Beschreibungen, Formate, Anzeigeordner und DAX. Im Modell
ausgeblendete Felder zeigt der Schalter „ausgeblendete Felder zeigen“, die Suche findet sie immer.

**Präsentieren.** „▶ Präsentieren“ (Taste P) zeigt die Seiten als klickbare Demo mit Menü, Filtern, Chips,
Querfiltern, Sprungzielen und Visual-Wechsel. ← → blättern, Esc beendet.

## Export und Bau

„Export für Claude Code“ öffnet einen Dialog mit Prüfhinweisen (anklickbar, sie springen zur Kachel) und lädt alles
als ZIP herunter:

| Datei | Inhalt |
|---|---|
| `mockup-spec.json` | Seiten, Zonen, Kacheln mit Rechtecken, Rollen, Feldern, Analyse- und Workshop-Angaben, Raster, App-Shell (specVersion 4, Hash `meta.specHash`) |
| `AGENT-BRIEF.md` | Bauanleitung für den Agenten, je Seite und Kachel |
| `WORKSHOP-DOKU.md` | Ergebnisse des Workshops zum Lesen und Abstimmen |
| `pbir-visuals.<Seite>.json` | native Visuals und Slicer je Seite für `pbir add visual --from-json` (nur Ziel Power BI) |
| Seitenbilder (PNG) | Skizze je Seite, wahlweise mit Feldnamen und Notizsymbolen |
| Prompt | Text für Claude Code, im Dialog zum Kopieren |

- **Power BI:** Dateien in den PBIP-Projektordner legen und in Claude Code den Skill `mockup-to-powerbi` aufrufen. Er
  baut Seiten, Zonen, native Visuals, ChartKitchen-Slots, Navigation, Drillthrough und Lesezeichen und prüft das
  Ergebnis gegen ein Sollbild. Dazu Doku und PowerPoint aus der Spec.
- **Fabric App:** Dialog, Prompt und `meta.skill` führen auf `dwg mockup import` der dwg cli.
- Spec-Format, Feldverzeichnis und Regeln: `.claude/skills/mockup-to-powerbi/references/spec-format.md`, Schema
  `mockup-spec.schema.json` daneben. Golden-Specs für alle Leser: `tests/mockup/contract.fixtures/`.

**Speichern und Weiterarbeiten.** Der Stand wird automatisch im Browser gemerkt: jeder Schritt sofort, beim Tippen
und Ziehen gesammelt nach einer knappen halben Sekunde, und immer beim Seitenwechsel und bevor der Tab geht. Ist der
Speicher voll, sagt das Tool es und markiert „Speichern“. „Speichern“ schreibt eine
`.mockup.json`, „Öffnen“ lädt sie wieder; die Export-Dateien sind für den Bau gedacht, nicht zum Zurückladen.
„Stände vergleichen“ (Reiter Bericht) zeigt, was sich gegenüber einer gespeicherten Datei geändert hat.

**Rundlauf mit der dwg cli.** `dwg mockup open --spec <app-spec.json>` öffnet MockupKitchen mit dem Stand einer
App-Spec (Adresse mit `?dwg=` und Token, nur von 127.0.0.1 oder localhost). Nach dem Ändern schickt „Zurück an dwg“
den Export an dwg, das daraus die App-Spec schreibt (`mockup import --base`). Solange dwg läuft, sieht ein Agent
jede Änderung (`dwg mockup pull`) und kann selbst einen Stand in die offene Seite schieben (`dwg mockup push`); die
Seite übernimmt ihn binnen 1,5 s, Rückgängig geht. Ohne diese Adresse bleibt alles wie gewohnt.

## Speicherort und Datenschutz

Alles bleibt im Browser. Entwurf und Einstellungen liegen im Local Storage der Seite (`mockupkitchen.state.v1` und
weitere `mockupkitchen.*`-Einträge); das Tool überträgt nichts an einen Server und lädt nichts von fremden Servern
nach. Dateien liest es nur, wenn man sie selbst wählt. Löschen: Websitedaten der Seite im Browser löschen. Die
vollständige Liste der Einträge steht in [`datenschutz.html`](../../datenschutz.html#mockupkitchen). Das Fenster
„Über“ (Link unter der Seite und in der Hilfe) fasst Version, Lizenz, Speicherort und Grenzen zusammen.

## Grenzen

- **Skizzen, keine echten Visuals.** Die Kacheln zeigen Skizzen mit Beispielwerten; gebaut wird danach.
- **Bau für Power BI:** Der Skill nutzt die `pbir`-CLI, die nur für nicht-kommerzielle Nutzung lizenziert ist; für
  kommerziellen Einsatz braucht es eine eigene Lizenzklärung. Die Tabular-Editor-CLI `te` ist eine Preview mit
  Ablaufdatum: Fassungen bis 31.12.2026 laufen nicht mehr, die aktuelle bis 28.02.2027 (`te --version` prüfen).
- **Live-Modus** (`?live=1`, siehe Kapitel Live-Modus der Doku und `mockup-live/BETA.md`): Beta, nur in Chromium-Browsern (Chrome, Edge), weil er
  Projektordner über die File System Access API öffnet.
- **Bildschirm:** ab 1280 px Breite; auf dem Handy erscheint ein Hinweis.
- **IBCS:** Die ChartKitchen-Skizzen nutzen eine an IBCS® angelehnte Notation. MockupKitchen ist nicht zertifiziert
  und nicht mit der IBCS Association verbunden.

Lizenz: MIT (`LICENSE` im Repo-Root). Microsoft, Power BI und Fabric sind Marken der Microsoft Corporation.

## Tastatur

| Taste | Wirkung |
|---|---|
| Entf | gewählte Kachel leeren, eine leere Kachel entfernen |
| Esc | Auswahl aufheben, Präsentation beenden |
| N | Notiz und Einstellungen der Kachel |
| P | Präsentieren an und aus |
| G | Pixelraster einblenden |
| Strg+Z, Strg+Y | rückgängig, wiederholen |
| Strg+S, Strg+E | speichern, Export |
| F1 oder ? | Hilfe |
| Tab, Leertaste, Enter | Kacheln anspringen, wählen, auf leerer Kachel die Visual-Auswahl öffnen |
| Pfeiltasten | in den Reitern rechts und in den Auswahlgruppen von Einstieg und Assistent |

## Für Entwicklerinnen und Entwickler

Einstieg ist `mockup-kitchen.html` im Repo-Root (Markup und CSS), die Module liegen hier als einfache Skripte ohne
Build (`window.MK*`).

| Datei | Aufgabe |
|---|---|
| `app.js` | Zustand, Layout (Teilungsbaum und Grid), Inspector, Feldliste, TMDL-Parser, Undo, `MK_VERSION` (einzige Versionsquelle) |
| `appmode.js` | Ziel (Power BI, Fabric App, Wireframe), Einfach-Modus, Farbschema, gespeicherte Filter, Kachel-Leiste |
| `setup-wizard.js`, `start-page.js` | Start-Assistent und Einstieg mit vier Wegen |
| `standards.js`, `rayfin-import.js` | Einstieg „Bestehendes Projekt“: Fabric App einlesen, „In Standards bringen“, Vorher und nachher |
| `studio.js` | Arbeitsbereich „Einrichten“ je Kachel |
| `stage.js` | Präsentieren als klickbare Bühne |
| `shell.js` | Leisten links und rechts, Ein- und Ausklappen, „Nur Seite“, Menü „Mehr“ (`window.MK_SHELL`, Ereignis `mk:shell`) |
| `tour.js` | Essentials- und App-Tour (Texte DE und EN in der Datei) |
| `catalog.js`, `templates-visuals.js`, `templates-visuals-data.js`, `demo-models-extra.js` | Visual-Katalog, Seitenvorlagen, IBCS-inspired Templates, Demo-Modelle |
| `tile-options.js` | Template-Schalter und bedingte Formatierung je Spalte im Kachel-Inspector (`window.MK_TILEOPT`) |
| `sketches.js` | SVG-Skizzen je Typ |
| `pixelgrid.js`, `gridcheck.js` | Pixelraster (gemeinsam mit der dwg cli) und Rasterprüfung |
| `export.js`, `render-png.js` | Spec, Brief, Workshop-Doku, pbir-Visuals, Seitenbilder, ZIP |
| `pbir-import.js`, `diff.js`, `fmtinfo.js`, `a11y.js` | PBIR einlesen, Stände vergleichen, Formate in Klartext, Barrierefreiheit |
| `dwg-bridge.js` | Rundlauf mit der dwg cli (`dwg mockup open`, „Zurück an dwg“) |
| `i18n.js`, `i18n-app.js` | Texte DE und EN (Markup über `data-i18n`, `-html`, `-ph`, `-title`, `-aria`) |
| `live.js` | Live-Modus (`?live=1`) mit dem Helfer in `mockup-live/` |

**Prüfen:** `node scripts/mockup-check.js` startet alle Stufen (Node-Tests der Module, Skill, Live schnell, Browser
mit Playwright); Einzelheiten in `tests/mockup/README.md`. Golden-Specs neu erzeugen: `node
tests/mockup/contract.generate.js`, dann den Diff prüfen.

**Release:** `node scripts/mockup-release.js <Version>` setzt `MK_VERSION`, alle `?v=`-Stempel, den Kopf dieser Datei
und macht aus „Unveröffentlicht“ in `CHANGELOG.md` den Abschnitt der Version. Wer eine Welle baut, trägt seine
Änderungen unter „Unveröffentlicht“ ein und setzt weder Version noch Stempel.

**Erweitern:**

- Neuer Visual-Typ: Eintrag in `catalog.js` (`K(id, label, group, {...})`) und eine Skizze in `sketches.js` unter
  demselben Schlüssel.
- Neue Seitenvorlage: `TEMPLATES` in `catalog.js`; Feldreferenzen werden gegen das geladene Modell aufgelöst.
- Neue Texte: Schlüssel in DE und EN (`i18n-app.js` für neue Teile); `version.test.js` prüft, dass beide Sprachen
  vollständig sind.
- Änderungen am Spec-Format: zuerst Schema, dann Feldverzeichnis in `spec-format.md`, dann `export.js`, dann
  Golden-Specs neu erzeugen (Regeln in `tests/mockup/contract.README.md`).

Hintergrund: [`KONZEPT-APPMODUS.md`](KONZEPT-APPMODUS.md), [`KONZEPT-PIXELRASTER.md`](KONZEPT-PIXELRASTER.md),
Reviews `REVIEW-*.md`.
