# Projekt-Status · PowerBI-Kitchen

_Stand: 2026-11-29 · Übergabe-Notiz, damit eine neue Session/Person sofort anknüpfen kann._

## Was ist das

Monorepo für die Website **datenwgknowledgekitchen.com** (GitHub Pages von `main`)
und die Power-BI-Custom-Visuals **byDatenWG**. Geschäftsmodell: kostenlos, Open
Source (ChartKitchen Apache-2.0, P&L/Gantt MIT), für immer frei; Umsatz über Beratung. AppSource-Listing in
Vorbereitung (hängt organisatorisch, technisch ready). Die Visuals sind
**IBCS-inspiriert**, bewusst nicht IBCS-zertifiziert.

- **Kontakt:** Michael Tenner · michael.tenner84@gmail.com
- **Arbeitsbranch der Claude-Sessions:** `claude/chartkitchen-weiterentwicklung-puk00i`
  (wird nach jedem Squash-Merge auf `origin/main` zurückgesetzt)
- **Schwester-Repo (nur Downloads):** `Losveratos/power-bi-custom-visuals-bydatenwg`

## Die Produkte (Stand 28.11.2026)

| Produkt | Version | Ordner | Hinweise |
| --- | --- | --- | --- |
| ChartKitchen byDatenWG | 1.61.0.0 | `ibcsInspiredChartDeck/` | 14 Chart-Modi, Start-Hub, IBCS-Vorlagen C01–C25 (ohne C11), Jahressäule, Szenarien im Stapel, Stapel-Struktur und -Blöcke, Marimekko, gestapelte Fläche, kumulierte Linie mit R12, Serienlinien mit Index, Scatter-Zeitpfad und Quotenstrahlen, Blasen mit Anteil, Differenzmarker, Portfolio-Blasen, Small Multiples gegen Ø mit großer Kachel und fester Spaltenzahl, 21 Feldrollen, 4 Sprachen. Alle 62 Referenzblätter der IBCS-Vorlagen lassen sich nachbauen (1.56/1.57 live seit 23.11.2026, PR #69). 1.58 (Welle 1 aus dem Template-Prüfstand): Pinköpfe in Szenario-Notation, Abweichungsachse der Tabelle nach Basis, Scatter und technische Paneltitel ohne Typ-Titel, gerundete Null `labels.roundedZero`, KPI-Karten mit festem Raster, „PY n.a.“ und „+n Δ“; 1.59: Ellipse an Einzelelementen („Ellipse um“ Wert, Δ oder Δ %, Adressen Kategorie@Serie, Kachel|Kategorie, Σ, Strahl:), C14 bis C16 umkreisen ΔPL, ΔPL % bzw. AC; 1.60 (Welle 3): Skalen-Marken `data-icd="scale"`, `scale.fixedMin` und Skalen-Measures (Rollen `scaleMax`, `scaleVarMax`), skalierende Kommas im Formatstring, `labels.decimalsFromFormat`, Deckel 5.000 Kategorien (Datumsachse letzte 5.000), dichte Achsen ausgedünnt, Small Multiples mit gemeinsamen Achsen, Stapel mit Pfeil und Anteil, Titel-Zeile „wer“, `emptyState.showDocsButton`, Anzeigenamen ohne „IBCS“, 23 Feldrollen; Doku DE/EN mit Bildern. 1.61 (Welle 5, live seit 30.11.2026, PR #95): neutrale Abweichung, Presets Grün/Rot und S/W-Druck mit Streifen, Zahlen-/Einheiten-/Zeitstil, Tukey-Kappung (C03, C04), Brücken-Multiples gleiche Skala (C05, C06, C12, C17), Titel-Paket, schmale Verhältniszahlen, CAGR, ⌀, Quelle/Stand/Bereinigung, Chips im Desktop-PDF behoben. GUID `chartKitchenByDatenWGD9DE0F7AD44D41058672C6FBF6F5A18D` |
| P&L Statement byDatenWG | 1.11.0.0 | `pnlByDatenWG/` | Mega-Table (Templates T01A–12H inkl. T01C, T01D, T02D; Blatt-Optionen Ellipse, Margen-Δ% und Margen-Δ an der Achse, Notation wie im Referenzblatt; 1.8.4: Δ% n.a. bei Vorzeichenwechsel, Schwellen-Rot und ⚡ am gedruckten Wert, gekappte Pins mit Kopf, FY-Kopf nach 12G, flache Listen, Maximieren ohne Überlauf; 1.8.5: fixierter Spaltenkopf breiter Tabellen wieder über seinen Spalten; 1.9: wählbarer Berichtsmonat, auch per Rolle mit eigenem Monats-Slicer, nicht einzeln erschienen; 1.10: ROI-Baum 11A füllt die Kachel (`treeFill`), Ellipse am Wert per Adresse `Zeile@Periode` und `highlightTarget`, Skalen-Rollen `scaleMax`/`scaleVarMax`, `fixedMin`, Skalenwerte am DOM; 1.11 (live seit 30.11.2026, PR #96): „davon“-Zeilen, Top N mit Rest, Spalten-Kategorie in der Mega-Table, neutrale Abweichung, Schwarzweiß-Druck, Kommentare im Bericht, Quellenzeile), Gesamtzeile über mehrere Wurzeln, Sortierung nach Δ%, Treiberbaum mit ROI-Baum 11A, Sankey, Bilanz/Cashflow (Bestandsgrößen), ⚡ Nur Ausnahmen, Start-Hub, IBCS-2.0-Skalierung. GUID `pnlByDatenWG3F9A7D2C51E64B08A1C4E7F0B92D6358` |
| dataKitchenGantt | 2.3.1.0 | `dataKitchenGantt/` | Gruppenzeilen-Klick überall, skalierungs-fest (Version laut pbiviz.json, Stand 11/2026) |
| fabscan | 0.7.0 | `fabric-app-scanner/` | Governance-Prüfung für Fabric Apps und den Tenant, Seite `fabscan.html` mit Doku und Downloads; 0.7.0 (PR #76/#79): Ampel je Thema, Maßnahmen, Trend, Pseudonyme, Rayfin-Regeln; davor (PR #56): Abruf auch ohne Admin-Rechte, Monitoring-Item, Lauf über den ganzen Tenant, Ausnahmen mit Begründung, Abdeckung im Bericht, weniger Fehlalarme. Skill-ZIP in `downloads/`, Roadmap in `fabric-app-scanner/recherche/` |
| MockupKitchen | 1.0.0 | `mockup-kitchen.html`, `assets/mockup/` | Browser-Tool für Power-BI- und Fabric-App-Mockups, Export als Spec (specVersion 4) für den Skill `mockup-to-powerbi` und `dwg mockup import`. Einstieg mit drei Wegen, Start-Assistent, Pixelraster mit Abnahme bei Toleranz 0, 47 Templates aus ChartKitchen und P&L, Handy-Format mit Tab-Leiste und Burger-Menü, Standalone-Datei, Live-Modus als Beta (`mockup-live/`). Prüfen: `node scripts/mockup-check.js`; Release: `node scripts/mockup-release.js`; Fahrplan `assets/mockup/PLAN-1.0.md`; Post `mockupkitchen-post.html` (+ `_en`) |

## Release-Konvention (Kurzform)

Je Visual-Release: Version in `pbiviz.json` (2×) → `npm run package` → alte dist
raus → `downloads/` (CK: `chartkitchen-byDatenWG-latest.pbiviz` + `latest.json`)
→ CHANGELOG oben → Doku + Schnellstart DE/EN Versions-Flip → AGENT-GUIDE-Stand (`npm run guide`)
→ CK zusätzlich: `cert-export/`-Sync (feste Dateiliste, README nie) und
`.claude/skills/deploy-to-powerbi/catalog.json` → Commit → PR → Squash-Merge →
Pages-Workflow prüfen → Schwester-Repo nachziehen. Details: AGENT-GUIDE im
jeweiligen Visual-Ordner.

## Gerade in Arbeit / offen

- **P&L Statement:** abgeschnittene Beschriftung „Jan“ in `test:render`: seit 1.10 toleriert `test/shot.js` den
  Überhang des ersten Glyphs (bis 1,5 px), die Suite ist grün. Der Fix im Visual (Label 1 px einrücken) steht im
  P&L-Backlog und wartet auf eine Runde mit Notationskorrekturen.
- **Release ChartKitchen 1.58.0.0 und P&L Statement 1.8.4.0:** auf `main` (PR #77, 536970c). Offen sind der
  Browser-Lauf ohne Netzwerk für 1.58/1.8.4, das Schwester-Repo und dwg/Showcase.
- **ChartKitchen 1.60.0.0** (Welle 3, enthält 1.59 „Ellipse an Einzelelementen“): auf `main` (PR #93, aa03754),
  Desktop-Test 29.11.2026 bestanden. Offen: Browser-Lauf ohne Netzwerk, dwg/Showcase.
- **ChartKitchen 1.61.0.0** (Welle 5 aus dem Best-in-Class-Abgleich): auf `main` (PR #95, 19b2138),
  30.11.2026 ohne eigenen Desktop-Termin freigegeben. Offene Welle-5-Punkte in `ibcsInspiredChartDeck/BACKLOG.md`.
- **P&L Statement 1.8.5.0** (fixierter Spaltenkopf): auf `main` (PR #80, 254101b).
- **P&L Statement 1.10.0.0** (enthält 1.9.0.0, das nicht einzeln erschienen ist): 1.9 wählbarer
  Berichtsmonat (Einstellung mit vier Modi und Rolle für einen getrennten Monats-Slicer; FC-Templates setzen
  den letzten Monat des analysierten Szenarios); 1.10 ROI-Baum 11A füllt die Kachel, Ellipse am Wert
  (`Zeile@Periode[@Szenario]`, `highlightTarget`), Rollen `scaleMax`/`scaleVarMax`, `fixedMin`, Skalenwerte
  am DOM. Desktop-Test 29.11.2026 bestanden, PR #94. Danach dwg (FC-Templates schreiben
  `reportMonth: 'minuend'` mit `templateApplied`, 11A `treeFill: true` und `highlight: 'ROI@2026'`).
- **P&L Statement 1.11.0.0** (Welle 5, auf `main` per PR #96, 30.11.2026):
  „davon“-Zeilen (Token `davon`, Liste), Top N mit Rest, Spalten-Kategorie in der Mega-Table, neutrale
  Abweichung (Token `neutral`, Liste, Farbe), Preset Schwarzweiß-Druck mit Kreuzschraffur, Kommentare im Bericht
  (`commentsPanel.editComments`), Quellenzeile und Bereinigung, Platzhalter `{month}` in Titeltexten, Fokus nach
  Neuaufbau. Bestandsberichte unverändert (DOM-Vergleich 166 Stufen). Ohne eigenen Desktop-Termin freigegeben.
- **MockupKitchen 1.0.0** (Release nach der Abnahme M16, geplant 16.12.2026): Post DE/EN mit Cover und OG-Bild,
  Feed-Eintrag in `beitraege.html` (Datum 2026-12-16), LinkedIn-Text in `blog/mockupkitchen-linkedin.md` (wird von
  Michael gepostet, nicht automatisch). Nach 1.0 offen: Sollte-Punkte S3, S9, S14 und der Abschnitt „Später“ aus
  `assets/mockup/PLAN-1.0.md`.
- **Showcase** (dwg-cli) auf ChartKitchen 1.61 und P&L 1.11: dwg-cli PR #7/#8, Fabric-Deploy offen. Offen ist auch die Doku von
  dwg-cli (Visual-Versionen, Template-Katalog).
- **Talk „One Model, Three Visual Stacks"** (Budapest BI Forum, 17.11.2026):
  fertiges Demo-Repo-Staging unter `talk-repo-staging/` auf dem Arbeitsbranch —
  wartet darauf, dass das GitHub-Repo `one-model-three-stacks` angelegt wird;
  danach dorthin pushen und Fabric-Workspace per Git-Integration verbinden.
- **Wohlstandsatlas** (`wohlstandsatlas.html`, neu 11/2026, Spielwiese): Weltkarte zu BIP pro Kopf,
  Kaufkraft, Haushalten, Gini und Dichte für 217 Länder und rund 6.000 Regionen auf vier Ebenen.
  `wohlstandsatlas.html`, `wohlstandsatlas/atlas-data.js` (Karten + Daten, ~5 MB) und
  `wohlstandsatlas/wohlstandsatlas-einheiten.csv` sind **generiert** – nicht von Hand ändern.
  Die Datenpipeline (Merge der Länder- und Regionalstatistiken, Validierung, Build) liegt noch
  außerhalb des Repos; offen: Pipeline ins Repo holen, Full-HD-Layout, Zeitreihen für Regionen.
  Bibliotheken lokal: `assets/js/vendor/d3-7.9.0.min.js`, `topojson-client-3.1.0.min.js`.
- **AppSource:** Einreichung liegt bei Artur (organisatorisch).
- **Branch-Hygiene:** `kitchen-refresh-data` gehört dem Refresh-Workflow und
  bleibt. Einziger Branch mit bewusst ungemergter Arbeit:
  `claude/mock-upkitche-rayfin-chartkitchen-roqocc` (dwg-Host-Adapter/
  Fabric-Apps-Spike, Archiv). Alles andere ist gemergt oder zur Löschung
  freigegeben.

## Lernseiten (Stand 24.11.2026)

`power_bi_einsteiger_guide_v4.html`, `fabric_einsteiger_guide_v1.html` und `powerbi_praxis_pfad.html`
tragen den Stand November 2026: gegen Microsoft Learn, SQLBI und die Ignite-Ankündigungen geprüft,
Neuerungen seit Oktober eingebaut, Verweise auf Folgen, eigene Beiträge und Library ergänzt.
Alle Learn-Screenshots liegen lokal unter `assets/learn/` (Quellen in `assets/learn/QUELLEN.txt`),
keine der drei Seiten lädt Bilder von fremden Servern. Beim nächsten Update zuerst die Stellen mit
"Stand November 2026" und die im Text offen benannten Widersprüche prüfen (Fabric Apps und Data Agents:
Preview oder allgemein verfügbar; Org-Apps auf Audiences umstellen; SharePoint-Einbettung ganzer Apps).
Nach jeder Änderung: `python3 scripts/build_md.py <name>`, `python3 scripts/build_llms_full.py`,
`node scripts/build_seo.js`.

## Nützliche Einstiege

- `CLAUDE.md` — Projekt-Instruktionen (inkl. Design-System: selbst gehostete
  Fonts, keine Dritt-CDNs, Klick-zum-Laden für Embeds)
- `ibcsInspiredChartDeck/AGENT-GUIDE.md` / `pnlByDatenWG/AGENT-GUIDE.md` —
  Property-Referenzen, bekannte Fallen, Testlandschaft
- `pnlByDatenWG/SPEC-MEGATABLE.md` + `TEMPLATE-GUIDE.md` — Mega-Table-Spezifikation
- `.claude/skills/` — finance-data-model, chartkitchen-report, pnl-report,
  deploy-to-powerbi, mockup-to-powerbi, kitchen-update, powerbi-design-framework
