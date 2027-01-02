# Projekt-Status · PowerBI-Kitchen

_Stand: 2026-12-01 · Übergabe-Notiz, damit eine neue Session/Person sofort anknüpfen kann._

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

## Die Produkte (Stand 01.12.2026)

| Produkt | Version | Ordner | Hinweise |
| --- | --- | --- | --- |
| ChartKitchen byDatenWG | 1.63.0.0 | `ibcsInspiredChartDeck/` | 14 Chart-Modi, Start-Hub, IBCS-Vorlagen C01–C25 (ohne C11), Jahressäule, Szenarien im Stapel, Stapel-Struktur und -Blöcke, Marimekko, gestapelte Fläche, kumulierte Linie mit R12, Serienlinien mit Index, Scatter-Zeitpfad und Quotenstrahlen, Blasen mit Anteil, Differenzmarker, Portfolio-Blasen, Small Multiples gegen Ø mit großer Kachel und fester Spaltenzahl, 21 Feldrollen, 4 Sprachen. Alle 62 Referenzblätter der IBCS-Vorlagen lassen sich nachbauen (1.56/1.57 live seit 23.11.2026, PR #69). 1.58 (Welle 1 aus dem Template-Prüfstand): Pinköpfe in Szenario-Notation, Abweichungsachse der Tabelle nach Basis, Scatter und technische Paneltitel ohne Typ-Titel, gerundete Null `labels.roundedZero`, KPI-Karten mit festem Raster, „PY n.a.“ und „+n Δ“; 1.59: Ellipse an Einzelelementen („Ellipse um“ Wert, Δ oder Δ %, Adressen Kategorie@Serie, Kachel|Kategorie, Σ, Strahl:), C14 bis C16 umkreisen ΔPL, ΔPL % bzw. AC; 1.60 (Welle 3): Skalen-Marken `data-icd="scale"`, `scale.fixedMin` und Skalen-Measures (Rollen `scaleMax`, `scaleVarMax`), skalierende Kommas im Formatstring, `labels.decimalsFromFormat`, Deckel 5.000 Kategorien (Datumsachse letzte 5.000), dichte Achsen ausgedünnt, Small Multiples mit gemeinsamen Achsen, Stapel mit Pfeil und Anteil, Titel-Zeile „wer“, `emptyState.showDocsButton`, Anzeigenamen ohne „IBCS“, 23 Feldrollen; Doku DE/EN mit Bildern. 1.61 (Welle 5, live seit 30.11.2026, PR #95): neutrale Abweichung, Presets Grün/Rot und S/W-Druck mit Streifen, Zahlen-/Einheiten-/Zeitstil, Tukey-Kappung (C03, C04), Brücken-Multiples gleiche Skala (C05, C06, C12, C17), Titel-Paket, schmale Verhältniszahlen, CAGR, ⌀, Quelle/Stand/Bereinigung, Chips im Desktop-PDF behoben. GUID `chartKitchenByDatenWGD9DE0F7AD44D41058672C6FBF6F5A18D` 1.62 (UX-Review, Desktop-Abnahme 04.12.2026): genaue Zahl in Tooltip und aria-label, Leerzustand „Keine Daten für die aktuelle Auswahl“ bei gebundenen Feldern ohne Zeilen; 1.63 (Prüfung 12/2026): Δ-Panels in kleinen Kacheln richtig herum, Brücke mit neuen und entfallenen Kategorien, AC+FC mit negativen Werten, große Matrix schneller. |
| P&L Statement byDatenWG | 1.13.0.0 | `pnlByDatenWG/` | Mega-Table (Templates T01A–12H inkl. T01C, T01D, T02D; Blatt-Optionen Ellipse, Margen-Δ% und Margen-Δ an der Achse, Notation wie im Referenzblatt; 1.8.4: Δ% n.a. bei Vorzeichenwechsel, Schwellen-Rot und ⚡ am gedruckten Wert, gekappte Pins mit Kopf, FY-Kopf nach 12G, flache Listen, Maximieren ohne Überlauf; 1.8.5: fixierter Spaltenkopf breiter Tabellen wieder über seinen Spalten; 1.9: wählbarer Berichtsmonat, auch per Rolle mit eigenem Monats-Slicer, nicht einzeln erschienen; 1.10: ROI-Baum 11A füllt die Kachel (`treeFill`), Ellipse am Wert per Adresse `Zeile@Periode` und `highlightTarget`, Skalen-Rollen `scaleMax`/`scaleVarMax`, `fixedMin`, Skalenwerte am DOM; 1.11 (live seit 30.11.2026, PR #96): „davon“-Zeilen, Top N mit Rest, Spalten-Kategorie in der Mega-Table, neutrale Abweichung, Schwarzweiß-Druck, Kommentare im Bericht, Quellenzeile; 1.12: Hinweisstreifen ohne Rechenvorzeichen im Bearbeitungsmodus, „Keine Daten für die aktuelle Auswahl“ bei gebundenen Feldern ohne Zeilen; 1.13 (Prüfung 12/2026): leere Konten in Formeln, FY-Ausblick je Spalten-Kategorie, % vom Umsatz mit Vorzeichen, Umbuchungen ohne neue Summe), Gesamtzeile über mehrere Wurzeln, Sortierung nach Δ%, Treiberbaum mit ROI-Baum 11A, Sankey, Bilanz/Cashflow (Bestandsgrößen), ⚡ Nur Ausnahmen, Start-Hub, IBCS-2.0-Skalierung. GUID `pnlByDatenWG3F9A7D2C51E64B08A1C4E7F0B92D6358` |
| dataKitchenGantt | 2.3.1.0 | `dataKitchenGantt/` | Gruppenzeilen-Klick überall, skalierungs-fest (Version laut pbiviz.json, Stand 11/2026) |
| fabscan | 0.8.3 | `fabric-app-scanner/` | Governance-Prüfung für Fabric Apps und den Tenant, Seite `fabscan.html` mit Doku und Downloads; 0.8.x (PR #108/#109): Herkunft der Modelle bis zur Quelle mit Dataflows und Shortcuts, Regeln LIN-SRC-*, Schwere je Regel; 0.7.0 (PR #76/#79): Ampel je Thema, Maßnahmen, Trend, Pseudonyme, Rayfin-Regeln; davor (PR #56): Abruf auch ohne Admin-Rechte, Monitoring-Item, Lauf über den ganzen Tenant, Ausnahmen mit Begründung, Abdeckung im Bericht, weniger Fehlalarme. Skill-ZIP in `downloads/`, Roadmap in `fabric-app-scanner/recherche/` |
| MockupKitchen | 0.18.0 | `mockup-kitchen.html`, `assets/mockup/` | Browser-Tool, Export für den Skill `mockup-to-powerbi`; 0.18.0 (02.01.2027): Bereiche ein- und ausklappen, Kopfleiste in einer Zeile, Claude-App mit neuem Deploy und Ziel „In mein Power-BI-Projekt“; 0.17.0 (31.12.2026): Deneb-Kacheln aus „ChartKitchen für Deneb“ mit Vorschau, Einstellungen und `deneb-visuals.json`; 0.16.0 (21.12.2026): Einstieg „Bestehendes Projekt“ (PBIP, Fabric App, Bericht aus dem Fabric-Workspace) mit „In DatenWG-Standards bringen“ und `--add-only`, Review Dezember 2026; 0.15.1 (08.12.2026): Rundlauf mit der dwg cli, Mensch und Agent live auf derselben Seite (`dwg mockup open`, „Zurück an dwg“); 0.15.0 (PR #127/#128, 08.12.2026): TMDL-Skript als Einzeldatei, Oberflächen-Stile, Ultra HD im Start-Assistenten, Schrift automatisch; 0.14.0 (PR #113, 01.12.2026): specVersion 4 eingefroren, Doku und Hilfe, Barrierefreiheit, Pixelraster auch für Power BI; davor 0.13.x Start-Assistent (1 bis 6 Seiten) und Einstieg mit drei Wegen. Fahrplan zu 1.0: `assets/mockup/PLAN-1.0.md` |
| ChartKitchen für Deneb | ohne Nummer | `deneb-bibliothek/`, Seite `deneb-bibliothek.html` | 62 Business-Charts aus einer Quelle als Deneb-2-Vorlage, Vega-Lite, Vega und eigenständige HTML-Datei, deutsch und englisch; 25 Typen davon nach den Vorlagenblättern. Aufbau, Regeln und Prüfungen in `deneb-bibliothek/README.md`; Vorlagen sind generiert (`node deneb-bibliothek/build.js`) |

## Release-Konvention (Kurzform)

Je Visual-Release: Version in `pbiviz.json` (2×) → `npm run package` → alte dist
raus → `downloads/` (CK: `chartkitchen-byDatenWG-latest.pbiviz` + `latest.json`)
→ CHANGELOG oben → Doku + Schnellstart DE/EN Versions-Flip → AGENT-GUIDE-Stand (`npm run guide`)
→ CK zusätzlich: `cert-export/`-Sync (feste Dateiliste, README nie) und
`.claude/skills/deploy-to-powerbi/catalog.json` → Commit → PR → Squash-Merge →
Pages-Workflow prüfen → Schwester-Repo nachziehen. Details: AGENT-GUIDE im
jeweiligen Visual-Ordner.

## Gerade in Arbeit / offen

Alle offenen Punkte stehen priorisiert in [`BACKLOG.md`](BACKLOG.md) (P1 jetzt, P2 als Nächstes, P3 später),
die produktspezifischen in den Backlogs der Visuals. Kurzfassung Stand 01.12.2026:

- **Releases auf `main`**: ChartKitchen 1.58 bis 1.61 (PR #77, #93, #95), P&L 1.8.4 bis 1.11 (PR #77, #80, #94, #96).
  1.60 und 1.10 haben den Desktop-Test vom 29.11. bestanden, 1.61 und 1.11 sind ohne eigenen Termin freigegeben
  (bestätigt 01.12.). Für alle offen: Browser-Lauf ohne Netzwerk, Schwester-Repo, Showcase (dwg-cli, Fabric-Deploy).
- **ChartKitchen 1.63.0.0 und P&L 1.13.0.0** (22.12.2026, Paket 1 der Prüfung 12/2026): Korrekturen ohne neue
  Einstellung, je mit Test (`npm run test:fix`, läuft auf GitHub mit). In Desktop an einem Demo-Cockpit geprüft. Offen: Share-Repo, Pakete 2 bis 4 (Backlogs der Visuals).
- **P&L 1.12.0.0** (04.12.2026, UX-Review Auftrag F, PL-2): Hinweis ohne Rechenvorzeichen und Leerzustand für Leser,
  in Desktop abgenommen, seit 04.12.2026 auf `main` (PR #123).
- **Start hier und Lernen** (20.12.2026): Neue Seiten `start-hier.html` und `lernen.html` (+ `_en`). „Start hier“ ist ein kuratierter Einstieg mit vier Wegen (Entdecken, Bauen, Lernen, Zuhören) und Daten-WG-Box; „Lernen“ ordnet alle Lernangebote nach Absicht, mit Lernpfad in drei Stufen. Der Knopf „Start hier“ (Startseite, `site-chrome.js`) zeigt jetzt dorthin statt auf `folgen.html#start`; im Lernen-Menü steht oben „Alle Lernwege“. Etappe C aus dem Plan zum Feedback von GPT Astra.
- **Feed und Schnellfixes nach Astra** (20.12.2026): `scripts/build_start_feed.js` schreibt jetzt ein Datumsformat („18. Dezember 2026“ bzw. „Dezember 2026“) in `dateLabel`, ein kurzes Feld `teaser` (ganze Sätze bis ~170 Zeichen; `desc` bleibt für die Suche) und in der statischen Liste eine Metazeile ohne Dopplung („Datenstory“ statt „Story · Datenstorys“). Talkshow-Titel sagt „Gastauftritte“. „Beratung ↗“ bleibt auf Laptop-Breiten im Menü (Kurzlabel unter 1440 px, schmalere Abstände unter 1280 px). Impressum und Datenschutz ohne „Privatprojekt“.
- **Marke und Me-Seite** (19.12.2026): Die Kitchen heißt im Kopf von `index.html`/`index_en.html`, im Footer (`assets/js/site-chrome.js`) und in `llms.txt` „die offene Werkstatt der Daten-WG“. Neue Seite `michael-tenner.html` (+ `_en`) „Wer kocht hier?“ mit Sessionize-Foto (`assets/about/`), Werdegang, vier Rollen und Verhältnis Daten-WG und Kitchen. Menüpunkt „Beratung & Training ↗“ zu daten-wg.com (ab 1280 px und im Burger-Menü). Etappe A aus dem Plan zum Feedback von GPT Astra.
- **Navigation der Startseite** (13.12.2026): Statt der Pillen „Direkt zu“ trägt der Kopf von `index.html` und
  `index_en.html` eine Zeile mit fünf Werkzeug-Kacheln (`ul.tools`). Die Leiste darunter zeigt nur noch die Ressorts als
  Textreiter; die Formate (Alle, Folgen, Talks, Tools, Doku) stehen rechts in einem Umschalter (`#fmt`), unter 900 px
  hinter dem Knopf „Format“ mit Blatt von unten (`#fsheet`). Ressort und Format lassen sich kombinieren. Der Block
  „Ressorts“ in der Seitenleiste ist entfallen. `beitraege.html`: Art als Umschalter in einer Zeile, Themen nach
  Treffern sortiert in einer Zeile mit „+N mehr“.
- **Beiträge im Stil der Startseite** (13.12.2026): `beitraege.html` hat Farbkopf mit Suche, eine mitlaufende
  Reiterleiste der Arten, Themen in einer Zeile, ohne Filter einen Aufmacher und darunter die Zeitungsliste mit
  Vorschaubild. Die Bilder kommen aus `assets/start/feed-data.js` (Schlüssel ist die URL); neue Beiträge bekommen
  ihr Bild also erst nach `node scripts/build_start_feed.js`. Menüleiste oben bleibt `site-chrome.js` (hell).
- **Doku-Seite im Stil der Startseite** (13.12.2026): `dokumentation.html` und `dokumentation_en.html` nur noch in
  Geist, mit Farbkopf, mitlaufender Reiterleiste der Abschnitte und Einträgen im Nachrichtenstil mit Vorschaubild
  (Pfade aus `assets/start/`, fest im HTML). Neue Doku-Einträge: Eintrag als `li.item` nach dem vorhandenen Muster.
- **Story „Die Treppe und die Wolke“** (`schlau-gebildet-reich-story.html`, live seit 01.12.2026): Schulbildung,
  Intelligenz und Einkommen in Deutschland in sieben Akten, mit Belegstufen A/B/C/M und offenem Modell.
  Seite und `md/schlau-gebildet-reich-story.md` sind **generiert** (`python3 -I schlau-gebildet-reich/scripts/build_story.py`);
  veröffentlichte Werte in `schlau-gebildet-reich/data/quellen.json`. Offen: Begleit-Post, englische Fassung.
- **Story „Zweite Erde gesucht“** (`zweite-erde-story.html`, Eintrag in `beitraege.html`, Startseite und `llms.txt` seit 02.12.2026
  vorbereitet): 6.470 Exoplaneten, sechs Ausschlussgrenzen, Planeten-Sieb als Kapitel, Shortlist als Karten; Standalone-Sieb
  `zweite-erde-analyse.html`. Seite und Quellen liegen in `zweite-erde/` (siehe dortige `README.md`), `md/zweite-erde-story.md`
  ist von Hand geschrieben. Nach jedem Neubau der Seite: `node scripts/build_seo.js` (Canonical, JSON-LD, Sitemap).
  **Englische Fassung** (`zweite-erde-story_en.html`, `zweite-erde-analyse_en.html`, Texte in `zweite-erde/i18n/`, Ablauf in der
  `README.md` dort): in `beitraege.html` als `enUrl`, auf `index_en.html` als eigener Block „Data story“ ganz oben, Vorschaubild
  `assets/start/shots/story-zweite-erde-en.webp`, `md/zweite-erde-story_en.md` (von Hand, auch in `llms.txt` und `llms-full.txt`).
  Zweitprüfung des Englischen am 02.12.2026.
- **Talk-Repo „one-model-three-stacks“**: Staging auf dem Arbeitsbranch, wartet auf das GitHub-Repo.
- **Wohlstandsatlas** (`wohlstandsatlas.html`, Spielwiese): `wohlstandsatlas.html`, `wohlstandsatlas/atlas-data.js`
  (~5 MB) und `wohlstandsatlas/wohlstandsatlas-einheiten.csv` sind **generiert**, nicht von Hand ändern; die
  Datenpipeline liegt noch außerhalb des Repos. Bibliotheken lokal: `assets/js/vendor/d3-7.9.0.min.js`,
  `topojson-client-3.1.0.min.js`.
- **AppSource:** Einreichung liegt bei Artur (organisatorisch).
- **Branch-Hygiene (01.12.2026):** 58 Zweige sind vollständig gemergt und zur Löschung freigegeben (lokal löschen, Cloud-Sessions dürfen es nicht), 35 nicht
  gemergte warten auf eine Entscheidung je Zweig (siehe BACKLOG). `kitchen-refresh-data` gehört dem
  Refresh-Workflow und bleibt; bewusst ungemergt als Archiv: `claude/mock-upkitche-rayfin-chartkitchen-roqocc`.

## Website-Pflege

- **Wochencheck** jeden Montag 6:36 Uhr (Session „⭐ Kitchen · Admin“): neue Folgen aus den YouTube-Tabs Videos,
  Shorts und Live (`node scripts/kitchen_diff.js`), Erreichbarkeit, Workflows, `validate_html.js`.
- **SEO**: `node scripts/build_seo.js` hält Canonicals, JSON-LD und `sitemap-seiten.xml` aktuell; der Workflow
  `indexnow.yml` meldet geänderte Seiten nach jedem Push. Die Startseite trägt eine statische Liste der neuesten
  40 Einträge für Crawler ohne JavaScript (`build_start_feed.js`).
- **Stand 01.12.2026**: 183 Folgen, `validate_html.js` und `smoke_test.js` grün, keine kaputten internen Links auf
  ausgelieferten Seiten (nur in Vorlagen und internen Werkzeugen).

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

- `BACKLOG.md` — was als Nächstes kommt (priorisiert, mit Verweisen auf die Produkt-Backlogs)
- `CLAUDE.md` — Projekt-Instruktionen (inkl. Design-System: selbst gehostete
  Fonts, keine Dritt-CDNs, Klick-zum-Laden für Embeds)
- `ibcsInspiredChartDeck/AGENT-GUIDE.md` / `pnlByDatenWG/AGENT-GUIDE.md` —
  Property-Referenzen, bekannte Fallen, Testlandschaft
- `pnlByDatenWG/SPEC-MEGATABLE.md` + `TEMPLATE-GUIDE.md` — Mega-Table-Spezifikation
- `.claude/skills/` — finance-data-model, chartkitchen-report, pnl-report,
  deploy-to-powerbi, mockup-to-powerbi, kitchen-update, powerbi-design-framework
