# Backlog · Knowledge Kitchen (Gesamt)

_Stand: 2026-12-01 · Was als Nächstes kommt. Was **ist**, steht in [`STATUS.md`](STATUS.md)._

**So wird die Datei gepflegt**

- Eine Zeile je Punkt: was, warum, wo (Datei, Zweig, PR). Priorität über den Abschnitt (P1 jetzt · P2 als Nächstes · P3 später).
- Produkt-Details stehen in den Produkt-Backlogs (Tabelle unten). Hier nur, was produktübergreifend ist oder eine Entscheidung braucht.
- Erledigtes nicht abhaken und liegen lassen, sondern löschen; Releases dokumentiert der jeweilige CHANGELOG.
- Jede Claude-Session, die einen Punkt erledigt oder einen neuen findet, ändert diese Datei im selben Commit.
- `👤` = braucht Michael (Entscheidung, Konto, Desktop-Test), sonst kann eine Session es allein erledigen.

## Produkt-Backlogs

| Produkt | Backlog | Offen | Stand |
| --- | --- | --- | --- |
| ChartKitchen 1.63.0.0 | [`ibcsInspiredChartDeck/BACKLOG.md`](ibcsInspiredChartDeck/BACKLOG.md) | 94 Punkte (Checkboxen), zuletzt „Nach 1.63“ | 22.12.2026 |
| P&L Statement 1.13.0.0 | [`pnlByDatenWG/BACKLOG.md`](pnlByDatenWG/BACKLOG.md) | Abschnitte „Nach 1.10“ bis „Nach 1.13“ | 22.12.2026 |
| MockupKitchen 0.17.0 | [`assets/mockup/PLAN-1.0.md`](assets/mockup/PLAN-1.0.md) | Weg zu 1.0, eine offene Entscheidung | 01.12.2026 |
| MockupKitchen Live-Modus | [`mockup-live/PLAN-V2.md`](mockup-live/PLAN-V2.md) | Agent-Modus v2 | 03.10.2026 |
| ChartKitchen für Deneb | [`deneb-bibliothek/README.md`](deneb-bibliothek/README.md) | Vega-Visual von Microsoft testen, sobald die Preview da ist (Roadmap Q1 2027); danach das geplante HTML-Visual | 29.12.2026 |
| fabscan 0.8.3 | Roadmap in `fabric-app-scanner/recherche/` | — | 02.01.2027 |
| Strommix-Story | [`strommix/BACKLOG.md`](strommix/BACKLOG.md) | 15 Punkte | 15.10.2026 |

`cert-export/BACKLOG.md` ist eine Kopie des ChartKitchen-Backlogs für den Zertifizierungs-Export, dort nichts pflegen.

## P1 · jetzt

- **Release-Nacharbeiten ChartKitchen 1.58–1.61 und P&L 1.8.4–1.11**: Browser-Lauf ohne Netzwerk steht für alle
  noch aus (Desktop-Freigabe ist erteilt, auch für 1.61 und 1.11).
- **Schwester-Repo** `Losveratos/power-bi-custom-visuals-bydatenwg` auf ChartKitchen 1.61 und P&L 1.11 prüfen und nachziehen.
- **Showcase (dwg-cli)** auf ChartKitchen 1.61 und P&L 1.11: dwg-cli PR #7/#8 sind da, der Fabric-Deploy fehlt.
  Dazu die Doku von dwg-cli (Visual-Versionen, Template-Katalog).
  Für P&L 1.10 in dwg: FC-Templates schreiben `reportMonth: 'minuend'` mit `templateApplied`, 11A `treeFill: true`
  und `highlight: 'ROI@2026'`.
## P2 · als Nächstes

- **Website nach dem Feedback von GPT Astra**, Etappe D (B und C erledigt am 20.12.2026): Werkzeugkette nach Tätigkeit benannt, Kasten „Mit der Daten-WG umsetzen“ (Ziel auf daten-wg.com wählen wir selbst), Me-Seite: „Wenn du nur fünf Minuten hast“, „Woran ich gerade arbeite“, drei Kontaktwege, Werkzeugketten-Seite nach `releases.json` aus dwg-cli. Später: Dossiers, „Folgen“ zu „Podcast“, „Library“ zu „Wissensbibliothek“, Kontrast der Ressortfarben, zweite Leiste beim Scrollen einklappen. ReportKitchen noch nicht verlinken.
- **MockupKitchen 1.0** nach [`PLAN-1.0.md`](assets/mockup/PLAN-1.0.md); offen: 👤 welches `te` gilt
  (te 0.8.1.1 und 0.9.3 sind seit 31.12. bzw. 31.10.2026 abgelaufen, die aktuelle Preview läuft bis 28.02.2027; `te --version` prüfen und aktualisieren).
- **Talk-Repo „one-model-three-stacks“**: Staging liegt unter `talk-repo-staging/` auf dem Arbeitszweig
  `claude/chartkitchen-weiterentwicklung-puk00i`; 👤 GitHub-Repo anlegen, pushen, Fabric-Workspace per Git verbinden.
- **Wohlstandsatlas**: Datenpipeline ins Repo holen, Full-HD-Layout, Zeitreihen für Regionen.
- **P&L**: Beschriftung „Jan“ im Render-Test 1 px einrücken (steht im P&L-Backlog, wartet auf eine Notationsrunde).
- **Lernseiten**: 👤 Modul 2 des Power-BI-Einsteiger-Guides im echten Power BI Desktop prüfen
  (Liste aus der Session „Power BI und Fabric update“ vom 24.11.2026).
- **Visual-Standards-Rechner**: Zweig `claude/power-bi-visual-standards-zpbron` (17.09., Freeze-Fix im
  Wirkungsgraph-Popup, englische Fassung als eigene Seite) gegen `main` prüfen. Die Sprachumschaltung ist seit
  v0.23 live, die eigene EN-Seite ist vermutlich überholt; den Freeze-Fix prüfen, dann Zweig schließen.
- **Folgenzahl in `llms.txt`** hängt nicht am Build und ist schon einmal veraltet (156 statt 167): in
  `build_learn_md.py` oder den kitchen-update-Ablauf aufnehmen.
- **Story „Die Treppe und die Wolke“** (live seit 01.12.2026): Begleit-Post und englische Fassung entscheiden.

## P3 · später / Ideen

- 👤 **AppSource-Listing** der Visuals: liegt organisatorisch bei Artur.
- 👤 **Bing Webmaster Tools** anlegen (Import aus der Search Console), IndexNow läuft bereits.
- **Strommix-Story**: P2/P3 aus [`strommix/BACKLOG.md`](strommix/BACKLOG.md).
- **MockupKitchen Agent-Modus v2**: [`mockup-live/PLAN-V2.md`](mockup-live/PLAN-V2.md).
- **Chartkitchen-Video im Marvel-Stil**: 👤 braucht den Higgsfield-Connector in claude.ai, dann neue Session.
- **Zweige aufräumen (optional)**: 58 gemergte und 35 alte, nicht gemergte Zweige liegen herum. Stört nicht, solange
  `main` aktuell ist (Entscheidung 01.12.2026). Bei Gelegenheit in den Repo-Einstellungen „Automatically delete
  head branches“ einschalten.

## Läuft automatisch

- **Kitchen-Admin Wochencheck**, montags 6:36 Uhr in der Session „⭐ Kitchen · Admin“: neue YouTube-Folgen
  (Videos, Shorts, Live) eintragen und live stellen, Erreichbarkeit, Workflows, `validate_html.js`.
- **IndexNow** (`.github/workflows/indexnow.yml`): meldet nach jedem Push geänderte Seiten an Bing und Co.
