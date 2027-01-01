# Daten-WG · Knowledge Kitchen & Power-BI-Visuals

Das Repo hinter **[datenwgknowledgekitchen.com](https://www.datenwgknowledgekitchen.com)**
(GitHub Pages von `main`) — und zugleich die Quelle der Power-BI-Custom-Visuals
**byDatenWG**. Autor: Michael Tenner · Daten-WG.

## Was hier liegt

| Bereich | Ordner/Dateien | Kurz |
| --- | --- | --- |
| **ChartKitchen byDatenWG** | `ibcsInspiredChartDeck/` | Custom Visual (derzeit 1.63.0.0) mit 14 IBCS-inspirierten Chart-Modi (Säulen, Balken, Linien, Waterfall/Brücke, GuV, Tabelle/Matrix, KPI-Karten, Scatter/Bubble, Bestand & Fluss …) und den Vorlagen C01–C25, mit denen sich alle 62 Referenzblätter der IBCS-Vorlagen nachbauen lassen. Quellcode, Tests, `dist/*.pbiviz`, CHANGELOG |
| **P&L Statement byDatenWG** | `pnlByDatenWG/` | Custom Visual für GuV/P&L (derzeit 1.13.0.0): Mega-Table mit IBCS-Templates T01A–12H, Treiberbaum mit ROI-Baum, Sankey, Bilanz und Cashflow, klassische Tabelle |
| **dataKitchenGantt** | `dataKitchenGantt/` | Custom Visual: Gantt-/Projektplan |
| **fabscan** | `fabric-app-scanner/` | Governance-Prüfung (derzeit 0.8.2, Seite `fabscan.html`) für Fabric Apps und den Tenant, auch ohne Admin-Rechte: Berechnungen in der App, Lineage, Sicherheit, veränderte Abfragen, Abweichungen zum Modell. CLI (`pip install`), Skill für Claude (`.claude/skills/fabscan/`, ZIP in `downloads/`), Fabric-Notebook für den Tenant-Scan |
| **MockupKitchen & Co** | `mockup-kitchen.html`, `deneb-bibliothek.html`, `business-chart-builder.html` | Browser-Werkzeuge: Report-Mockups skizzieren, fertige Business-Charts für Deneb, Vega-Lite, Vega und HTML laden (Quellen in `deneb-bibliothek/`), Charts selbst zusammenklicken |
| **Downloads** | `downloads/` | Immer die aktuelle ChartKitchen-.pbiviz (`chartkitchen-byDatenWG-latest.pbiviz` + `latest.json`); P&L-Download zeigt auf `pnlByDatenWG/dist/` |
| **Doku-Seiten** | `chartkitchen-doku.html`, `pnl-doku.html` (+ `_en`, Schnellstarts) | Endnutzer-Doku der Visuals, DE/EN |
| **Knowledge Kitchen** | `index.html` (Startseite im Zeitungsstil, Feed aus `assets/start/feed-data.js`), `folgen.html` (Folgen-Bibliothek) = `daten_wg_learn_buckets.html`, `scripts/`, `videos.json`, `transcripts.json` | Startseite mit Ressorts, Suche und Archiv; Bibliothek mit allen Daten-WG-YouTube-Folgen in Themen-Buckets, Volltextsuche, Kapitel |
| **Stories & Posts** | `*-story.html`, `*-post.html`, `blog/`, `md/` | Daten-Stories (Kölner Raser, Rhein, Strommix, …), Blog-/LinkedIn-Begleittexte, Markdown-Spiegel der Seiten |
| **Skills** | `.claude/skills/` | Claude-Code-Skills: Reports mit den Visuals bauen, Finance-Datenmodell, Deneb-Deploy, Mockup-Umsetzung, Kitchen-Update, fabscan (Governance-Prüfung für Fabric Apps) |
| **Einreichung** | `cert-export/` | AppSource-Einreichungsstand von ChartKitchen (wird je Release synchron gehalten) |
| **Designsystem** | `assets/css/kitchen.css`, `designsystem.html`, `vorlage-*.html` | Kitchen-Stil für neue Seiten: Tokens, Bausteine, Musterseite, drei Seitenvorlagen (Regeln in `CLAUDE.md`) |
| **Sonstiges** | `assets/` (selbst gehostete Fonts, JS-Vendor), `tests/`, `tools/`, `whitepaper-*`, `wissensgraph/` | Design-System, Playwright-Tests, Social-Media-Vorlagen, Whitepaper |

Schwester-Repo für die Visual-Downloads:
[Losveratos/power-bi-custom-visuals-bydatenwg](https://github.com/Losveratos/power-bi-custom-visuals-bydatenwg).

## Live-Version

→ **https://www.datenwgknowledgekitchen.com** (GitHub Pages, Build ~1–3 min nach Push auf `main`)

Lokal: `python -m http.server 8000` → http://localhost:8000/

## Visuals bauen

```
cd ibcsInspiredChartDeck   # oder pnlByDatenWG / dataKitchenGantt
npm install
npm run package            # erzeugt dist/<GUID>.<version>.pbiviz
npm test                   # pnlByDatenWG; ChartKitchen: npm run test:render / test:scale / test:notation
```

Release-Ablauf (Version, Changelog, Downloads, Doku, cert-export): siehe
`ibcsInspiredChartDeck/AGENT-GUIDE.md` bzw. `pnlByDatenWG/AGENT-GUIDE.md`.

## Kitchen-Daten aktualisieren (YouTube-Folgen)

```
python scripts/fetch_videos.py    # holt nur neue Videos (Cache greift)
python scripts/classify.py        # klassifiziert in Buckets, extrahiert Kapitel
node   scripts/extract_existing.js
python scripts/build_html.py      # mergt, schreibt HTML + folgen.html
python scripts/fetch_start_thumbs.py && node scripts/build_start_feed.js   # Startseiten-Feed
node   scripts/validate_html.js   # Sanity-Check
```

Pipeline-Details (Heuristiken, Bucket-Reihenfolge, Fallstricke): [PowerBIhub.md](PowerBIhub.md).
Ein GitHub-Actions-Workflow (`kitchen-refresh.yml`) legt Daten-Refreshes auf dem
Branch `kitchen-refresh-data` ab — den Branch nicht löschen.

## Prüfungen

```
node scripts/validate_html.js      # Kitchen-Seite: EPISODES, Buckets, ytId-Duplikate
node tests/run-all.js              # Visual-Standards-Rechner: Playwright-Regressionen
```

## Was wird NICHT versioniert

Siehe [.gitignore](.gitignore): yt-dlp-Caches (`videos_*.json`), Build-Zwischenstände,
lokale Backups, `node_modules`.

## Lizenz

P&L Statement, dataKitchenGantt und die Website stehen unter der [MIT-Lizenz](LICENSE);
ChartKitchen byDatenWG unter [Apache-2.0](ibcsInspiredChartDeck/LICENSE) (mit NOTICE zu Marken und
Fremdcode, für die AppSource-Einreichung). Beides heißt: Nutzung, Änderung und Weitergabe sind frei — auch kommerziell —,
solange der Autor-/Copyright-Hinweis (© Michael Tenner · PowerBI Kitchen) erhalten bleibt.
Video-Inhalte gehören dem Daten-WG-Kanal. Die Visuals sind **IBCS-inspiriert**,
nicht IBCS-zertifiziert; IBCS® ist eine Marke der IBCS Association.
