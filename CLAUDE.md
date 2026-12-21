# Daten-WG Knowledge Kitchen · Channel-Guide

> **Einordnung (Stand Okt 2026):** Dieses Repo ist inzwischen mehr als der
> Channel-Guide, den dieser Leitfaden beschreibt. Es enthält die komplette
> Website datenwgknowledgekitchen.com (GitHub Pages von `main`) und die
> Power-BI-Custom-Visuals **ChartKitchen byDatenWG** (`ibcsInspiredChartDeck/`),
> **P&L Statement byDatenWG** (`pnlByDatenWG/`) und **dataKitchenGantt**
> (`dataKitchenGantt/`). Überblick und aktueller Stand: `README.md` und
> `STATUS.md`, offene Punkte priorisiert in `BACKLOG.md`; Visual-Arbeit beginnt beim `AGENT-GUIDE.md` im jeweiligen
> Visual-Ordner (Release-Konvention, Property-Referenz, bekannte Fallen).
> Der Rest dieser Datei ist der ursprüngliche Auftrag für den
> YouTube-Channel-Guide — er gilt weiter für `daten_wg_learn_buckets.html`
> und die `scripts/`-Pipeline (heute per Skill `kitchen-update`).
> Das Kapitel „Design-System" unten gilt für **alle** neuen Seiten des Repos
> (Kitchen-Stil, `assets/css/kitchen.css`, Musterseite `designsystem.html`).
>
> **Startseite seit Nov 2026:** `index.html` ist eine News-Startseite im Zeitungsstil
> (Ressorts, Blog-Seitenleiste mit Suche/Formaten/Schlagworten/Archiv). Sie liest
> `assets/start/feed-data.js`, erzeugt von `scripts/build_start_feed.js` aus
> `folgen.html` und `beitraege.html`; alle Vorschaubilder liegen lokal unter
> `assets/start/`. Die frühere Startseite mit allen Folgenkarten heißt jetzt
> `folgen.html` (Folgen-Bibliothek) und ist der Spiegel von
> `daten_wg_learn_buckets.html`. Wo dieser Leitfaden unten „Startseite“ oder
> `index.html` im Zusammenhang mit `EPISODES` und Count-Markern sagt, ist
> `folgen.html` gemeint. Ablauf: Skill `kitchen-update`.

> **Ziel:** Alle ~100+ Videos vom YouTube-Kanal [@Daten-WG](https://www.youtube.com/@Daten-WG)
> automatisch holen, thematisch in 9 Buckets clustern, und in eine bestehende
> HTML-Seite einbinden — mit Tags, Volltextsuche, lazy-loaded YouTube-Embeds und
> Kapitel-Sprungmarken aus den Video-Beschreibungen.

---

## Quick Start für Claude Code

Workspace-Layout, das du erwarten solltest:

```
projekt/
├── CLAUDE.md                          ← diese Datei
├── daten_wg_learn_buckets.html        ← bestehende HTML mit 30 Folgen, soll erweitert werden
├── power_bi_einsteiger_guide_v4.html  ← Design-Referenz (nur lesen, nicht ändern)
└── scripts/                           ← legst du selber an
    ├── fetch_videos.py
    ├── classify.py
    └── build_html.py
```

**Eine-Zeilen-Auftrag an dich (Claude Code):**
> Lies diese `CLAUDE.md` vollständig, dann führe alle Phasen durch (1 → 5).
> Mach Zwischenstände nach jeder Phase als Commit oder Backup-Datei, damit ich
> auch bei Abbruch nicht von vorne anfangen muss.

---

## Phase 1 · Daten holen

### Tools installieren

```bash
pip install yt-dlp
# ffmpeg nur falls Transkripte gewollt (Phase 3 optional)
# brew install ffmpeg     # macOS
# choco install ffmpeg    # Windows
# apt install ffmpeg      # Linux
```

### Channel ziehen

```bash
yt-dlp \
  --flat-playlist \
  --dump-single-json \
  --skip-download \
  "https://www.youtube.com/@Daten-WG/videos" \
  > videos_flat.json
```

**Falls 403 / Sign-in required:**

```bash
yt-dlp \
  --cookies-from-browser chrome \
  --flat-playlist \
  --dump-single-json \
  "https://www.youtube.com/@Daten-WG/videos" \
  > videos_flat.json
```

`--flat-playlist` liefert pro Video nur `id`, `title`, `duration`, `upload_date`,
keine vollständige Beschreibung. Daher Phase 2.

### Beschreibungen + Kapitel holen

Für jedes Video aus `videos_flat.json`:

```bash
yt-dlp \
  --skip-download \
  --write-info-json \
  --no-write-thumbnail \
  -o "data/videos/%(id)s.%(ext)s" \
  "https://www.youtube.com/watch?v=VIDEO_ID"
```

Oder besser: Batch in einem Rutsch via Python `yt_dlp` als Library
(kein Subprocess pro Video). Beispiel-Skript siehe `scripts/fetch_videos.py`
unten.

### Datenstruktur, die wir am Ende brauchen (`videos.json`)

```json
[
  {
    "id": "z4ZeHPzIeeU",
    "title": "Wie war die Daten-WG? | Im Gespräch mit Artur König",
    "guest": "Artur König",
    "solo": false,
    "date": "März 2025",
    "duration": "20 min",
    "lang": "DE",
    "desc": "Kurzbeschreibung 2-3 Sätze.",
    "tags": ["Event", "Konferenz", "Köln", "DE"],
    "ytId": "z4ZeHPzIeeU",
    "bucket": "bucket-9",
    "chapters": [
      ["00:00", "Intro"],
      ["02:30", "Wie kommt es zur Idee?"]
    ],
    "podcastUrl": null
  }
]
```

---

## Phase 2 · Klassifizierung in Buckets

Es gibt 9 Buckets. Jedes Video bekommt **genau einen** Bucket. Regel: Erste
passende Heuristik gewinnt (Reihenfolge wichtig).

| ID         | Name                  | Farbe (CSS-Var) | Trigger-Stichworte im Titel (case-insensitive)                                                              |
| ---------- | --------------------- | --------------- | ----------------------------------------------------------------------------------------------------------- |
| `bucket-1` | Updates & News        | `--c-update`    | `quarterly`, `update`, `monatlich`, `power bi update`, `fabric update`, `news`                              |
| `bucket-2` | Microsoft Fabric      | `--c-fabric`    | `fabric`, `lakehouse`, `onelake`, `direct lake`, `f-sku`, `warehouse` (sofern nicht Data Vault)             |
| `bucket-3` | Datenmodellierung     | `--c-model`     | `modell`, `model`, `dax`, `stern`, `vault`, `metadat`, `tabellen`, `relationship`                           |
| `bucket-4` | Self-Service / Governance | `--c-gov`   | `self-service`, `governance`, `citizen`, `shadow it`, `compliance`, `prinzipien`                           |
| `bucket-5` | Visualisierung & IBCS | `--c-viz`       | `ibcs`, `chart`, `visual`, `deneb`, `vega`, `dashboard design`, `writeback`, `boring charts`                |
| `bucket-6` | Power BI Deep Dive    | `--c-pbi`       | `power bi`, `pbix`, `qlik`, `tableau`, `vergleich`, `10 jahre`, sonst Default für Power-BI-lastige Folgen   |
| `bucket-7` | Karriere & Community  | `--c-career`    | `karriere`, `community`, `user group`, `mvp`, `mensch`, `journey`, `from … to`, `passion`, `oracle`         |
| `bucket-8` | Strategie & Big Picture | `--c-strategy` | `digitalisierung`, `strategie`, `transformation`, `mittelstand`                                            |
| `bucket-9` | Event · Daten-WG      | `--c-event`     | `daten-wg 2025`, `daten-wg 2026`, `konferenz`, `event`, `pre-event`, `rückblick`                            |

**Fallback:** Wenn keine Heuristik greift → `bucket-6` (Power BI Deep Dive)
als Default, plus Tag `"Unsortiert"`, damit ich das manuell prüfen kann.

**Tag-Generierung:** Für jeden Treffer das passende Stichwort als Tag
mitnehmen, plus die Sprache (DE/EN — entscheiden über Titel-Detection:
viele englische Wörter ohne deutsche Artikel → EN).

---

## Phase 3 · Kapitel aus Beschreibungen extrahieren (optional aber wichtig)

Die meisten Daten-WG-Beschreibungen enthalten Timestamps im Format `MM:SS Titel`
oder `H:MM:SS Titel`, eine pro Zeile. Regex:

```python
import re
CHAPTER_RX = re.compile(
    r"^\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*[-–—:]?\s*(.+?)\s*$",
    re.MULTILINE
)

def extract_chapters(description: str) -> list[tuple[str, str]]:
    return [
        (m.group(1), m.group(2).strip())
        for m in CHAPTER_RX.finditer(description)
        if not m.group(2).startswith(("http", "Links", "Quellen"))
    ]
```

Wenn yt-dlp `chapters` als strukturierte Daten zurückgibt (manche Videos
haben das), nimm die — sonst Regex auf Description.

---

## Phase 4 · HTML-Update

Die bestehende `daten_wg_learn_buckets.html` enthält am Ende einen
`<script>`-Block mit einer Konstante `const EPISODES = [...]` (rund 30 Einträge).
Das ist die einzige Stelle, die du anpassen musst.

### Strategie

1. Datei parsen, `const EPISODES = [` finden, das schließende `];` für diesen
   spezifischen Array finden (am besten via balanciertem Klammer-Match).
2. Bestehende EPISODES-Einträge mit den neuen mergen — **deduplizieren via
   `ytId`** (falls schon vorhanden → bestehender Eintrag gewinnt, weil der
   ggf. manuell schöngeschriebene Beschreibungen hat).
3. Komplettes Array (alt + neu, sortiert nach `bucket` und `date` absteigend)
   zurückschreiben.
4. Im Header das Meta updaten: `<strong>v 3 · Channel-Guide</strong>`
   und die Folgen-Anzahl (`30 Folgen` → tatsächliche neue Zahl).
5. Die 9 Bucket-Tile-Counts (`<div class="bucket-tile-count">N Folgen</div>`)
   neu berechnen und ersetzen.
6. Im Filterbar `<strong id="result-count">30</strong> von 30 Folgen` updaten.
7. Im Orientation-Text die "30 Folgen" und "14 detaillierte Kapitel" Zahlen
   refreshen.

### JS-Schema (eines Episode-Objekts), das bereits unterstützt wird

```javascript
{
  bucket: 'bucket-2',        // bucket-1 ... bucket-9
  title: 'Episode-Titel',
  guest: 'Gast-Name',
  solo: false,                // true wenn keine Gast-Folge
  date: 'März 2026',           // human-readable
  duration: '47 min',
  lang: 'DE',                 // DE | EN
  desc: 'Kurzbeschreibung 2-3 Sätze. Keine HTML-Tags.',
  tags: ['Fabric', 'DE', ...], // Erste Tag ist der "Eyebrow"-Tag auf der Karte
  podcastUrl: 'https://...',   // optional, Podcast.de-Link wenn vorhanden
  ytId: 'abc123XYZ_4',         // 11-Zeichen YouTube ID — wenn gesetzt, wird Embed verfügbar
  chapters: [
    ['00:00', 'Intro'],
    ['02:30', 'Thema A'],
    // ...
  ]
}
```

**Wichtig:**

- Wenn `ytId` vorhanden ist, schaltet die Karte automatisch den
  "Video laden"-Button frei (lazy-loaded YouTube-Embed).
- Wenn `chapters` nicht leer ist, gibt's einen "Kapitel"-Toggle.
- `tags[0]` erscheint als farbiger Eyebrow auf der Karte — sollte sinnvoll
  sein (z. B. `Fabric` oder `Update`, nicht `DE`).

---

## Phase 5 · Verifikation

Bevor du committest, prüfe lokal:

```bash
# einfacher Web-Server, damit Fonts und Embeds richtig laden
python3 -m http.server 8000
# Browser: http://localhost:8000/daten_wg_learn_buckets.html
```

**Akzeptanz-Kriterien:**

- [ ] Alle Videos vom Kanal sind in `EPISODES` (per Channel-Suche vs. Liste
      gegenchecken)
- [ ] Jedes Video hat genau einen Bucket
- [ ] Keine Duplikate (ytId-Check)
- [ ] Bucket-Tile-Counts stimmen mit tatsächlichen Karten-Counts überein
- [ ] Volltextsuche findet jedes Video über Titel und Gast
- [ ] Mindestens 5 Tags haben `count >= 5` (Heuristik klassifiziert sinnvoll)
- [ ] Anteil "Unsortiert"-Fallback unter 10 %
- [ ] Filtern nach DE/EN funktioniert
- [ ] Mindestens 3 zufällige Videos mit ytId per Embed-Button getestet
- [ ] HTML-Datei rendert ohne JS-Konsolen-Fehler

---

## Design-System „Kitchen-Stil“ (gilt für alle neuen Seiten)

Stand Dez 2026. Quelle der Wahrheit: **`assets/css/kitchen.css`** (Tokens und
Bausteine) und die Musterseite **`designsystem.html`** (jeder Baustein live mit
kopierbarem HTML). Abgeleitet aus Startseite, Beiträge, Doku, Lernen und
„Wer kocht hier?“. Ältere Seiten (cremefarben, Segoe, Terrakotta/Navy) bleiben,
bis sie bewusst umgebaut werden; neue Seiten folgen nur noch diesem Stil.

**Neue Seite anlegen:** eine der drei Vorlagen kopieren und umbenennen:
`vorlage-uebersicht.html` (Sammelseiten), `vorlage-beitrag.html` (Beiträge),
`vorlage-werkzeug.html` (Werkzeug- und Doku-Seiten). Anleitung steht im
Kommentar im `<head>` jeder Vorlage (Platzhalter in `[eckigen Klammern]`
ersetzen, `noindex` entfernen, Sitemap, Beiträge/Feed). Die Vorlagen selbst
und `designsystem.html` sind `noindex` und gehören nicht in Sitemap oder Feed.

**Einbinden:**

```html
<link rel="stylesheet" href="assets/fonts/geist/geist.css">
<link rel="stylesheet" href="assets/css/kitchen.css">
<body class="k">                         <!-- hell, Standard -->
<body class="k" data-k-theme="story">    <!-- dunkel, für Datenstorys -->
<script src="assets/js/site-chrome.js" data-chrome="full"></script>
```

**Regeln:**

- Tokens heißen `--k-*`, Klassen `.k-*`. Keine eigenen `:root`-Farben für
  etwas, das es als Token gibt. Seitenspezifisches CSS mit eigenem Präfix.
- Farben: weißes Papier `--k-paper`, Schrift `--k-ink`, Fließtext `--k-ink-2`,
  einziger Akzent Kitchen-Grün `--k-accent` (#117865), Farbkopf-Verlauf
  `--k-accent-deep`. Gelb `--k-yel` nur auf dunklem Grund (Farbkopf, Band,
  Hauptbutton), nie als Textfarbe auf Weiß.
- Ressortfarbe eines Abschnitts über `--k-rc` setzen, z. B.
  `style="--k-rc:var(--k-r-fabric)"`. Ressorts: `--k-r-ki`, `-storys`,
  `-visual`, `-fabric`, `-pbi`, `-strategie`, `-community` (wie `RESSORTS`
  in `index.html`, alle mit weißer Schrift ≥ 4,5:1).
- Schrift: nur **Geist** (Gewichte 550 bis 800, Überschriften eng gesetzt),
  **JetBrains Mono** nur für Code. Keine Serifen, keine Kursiven als
  Auszeichnung. Fließtext höchstens 68 Zeichen breit.
- Seitenaufbau: ein Farbkopf `.k-mast` (Varianten `--hero`, `--product`),
  darunter optional Reiterleiste `.k-tabs`, dann Inhalt auf Weiß.
  Bausteine siehe `designsystem.html`: Block-Kopf, Einträge, Teaser-Spalten,
  Karten, Kennzahlen, Buttons/Pillen/Tags, Hinweise, Schritte, Zeitleiste,
  Tabelle, Fließtext `.k-prose`, Abbildung, FAQ, IBCS-Notation, Band, Story.
- Navigation und Footer immer über `site-chrome.js` (Modi `full`, `footer`,
  `mini`), nie selbst nachbauen. Sprachpaare als `seite.html` / `seite_en.html`.
- Vor der Abgabe bei 1280 und 390 px im Browser prüfen: keine Konsolenfehler,
  kein waagrechter Überlauf.
- Neuer Baustein, der auf mehr als einer Seite gebraucht wird: in
  `kitchen.css` aufnehmen und in `designsystem.html` zeigen, statt ihn in die
  Seite zu kopieren.

**Schriften** sind **selbst gehostet** unter `assets/fonts/` (je Familie ein
Ordner mit `woff2`-Dateien, `OFL.txt` und einer CSS-Datei, z. B.
`assets/fonts/geist/geist.css`; Subsets latin + latin-ext, `font-display: swap`).
Einbinden per `<link rel="stylesheet" href="assets/fonts/<familie>/<familie>.css">`
(Pfad relativ zur Ordnertiefe, z. B. `../assets/...` in Unterordnern).
Vorhanden: Geist, JetBrains Mono, Fraunces, IBM Plex Sans/Mono, Space Grotesk,
Inter, Archivo, Anton, Exo 2, Press Start 2P (die übrigen nur für Spiele,
Storys und Bestandsseiten). Neue Familien mit `fonts.googleapis.com` → woff2
herunterladen und genauso ablegen.

**Keine Google Fonts, keine Drittanbieter-CDNs:** Neue Seiten dürfen weder
Schriften noch Skripte/Styles von fremden Servern laden (kein
`fonts.googleapis.com`/`fonts.gstatic.com`, kein cdnjs/unpkg/jsdelivr, keine
`preconnect` dorthin). Bibliotheken als lokale Kopie unter `assets/js/vendor/`
ablegen (z. B. `d3-7.9.0.min.js`). Externe Einbettungen (YouTube, Power BI) nur
per Klick-zum-Laden mit Hinweis (Power BI: `assets/js/embed-consent.js`) und in
`datenschutz.html` dokumentieren.

**Folgen-Bibliothek** (`daten_wg_learn_buckets.html`, `folgen.html`) behält
ihre eigenen Bucket-Farben (`--c-update` … `--c-event`). Wenn ein 10. Bucket
entstehen sollte (z. B. „KI-Agents“):
- Neue Farb-Variable in `:root` (z. B. `--c-agents: #4A6B5B;`)
- Neuer Eintrag in `const BUCKETS = [...]`
- Neuer `<a class="bucket-tile">` im Bucket-Overview-Grid

---

## Beispiel-Skript: `scripts/fetch_videos.py`

```python
#!/usr/bin/env python3
"""Holt alle Videos vom Daten-WG-Kanal mit yt-dlp und schreibt videos.json."""
import json
import re
from yt_dlp import YoutubeDL

CHANNEL = "https://www.youtube.com/@Daten-WG/videos"

ydl_opts = {
    "quiet": True,
    "extract_flat": False,         # wir wollen volle Infos
    "skip_download": True,
    "ignoreerrors": True,
    # "cookiesfrombrowser": ("chrome",),  # bei 403 entkommentieren
}

CHAPTER_RX = re.compile(
    r"^\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*[-–—:]?\s*(.+?)\s*$",
    re.MULTILINE,
)


def extract_chapters(description: str) -> list[list[str]]:
    if not description:
        return []
    return [
        [m.group(1), m.group(2).strip()]
        for m in CHAPTER_RX.finditer(description)
        if m.group(2)
        and not m.group(2).lower().startswith(("http", "links", "quellen", "gast", "host"))
    ]


def main():
    with YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(CHANNEL, download=False)

    videos = []
    for entry in info.get("entries", []):
        if not entry:
            continue
        videos.append({
            "id": entry.get("id"),
            "title": entry.get("title"),
            "duration": entry.get("duration"),
            "upload_date": entry.get("upload_date"),
            "description": entry.get("description", ""),
            "chapters_raw": entry.get("chapters") or [],
            "chapters_parsed": extract_chapters(entry.get("description", "")),
        })

    with open("videos.json", "w", encoding="utf-8") as f:
        json.dump(videos, f, ensure_ascii=False, indent=2)

    print(f"✓ {len(videos)} Videos gespeichert in videos.json")


if __name__ == "__main__":
    main()
```

---

## Bonus (optional)

**A. Echte Transkripte (Volltextsuche statt nur Beschreibung):**

```bash
yt-dlp --write-auto-sub --sub-lang de,en --skip-download VIDEO_URL
```

Auto-Subs sind nicht perfekt, aber für Suche gut. Pro Video ~30 KB VTT.
Bei 100 Videos = ~3 MB Daten — kann in einem separaten `transcripts.json`
liegen und lazy in der Suche dazugeladen werden.

**B. Thumbnails als Karten-Hintergrund:**

YouTube-Thumbnails sind unter `https://i.ytimg.com/vi/{ytId}/hqdefault.jpg`
direkt erreichbar. Falls gewünscht, jede Karte mit Hover-Thumbnail
ausstatten.

**C. Datum-Filter:**

Bei 100+ Videos wäre eine Zeitachse / Jahr-Filter (`2025` · `2026`) zusätzlich
zur Bucket-Navigation hilfreich. Würde als zweite Filterleiste neben den
Tag-Chips passen.

---

## Was nicht ändern

- Die `power_bi_einsteiger_guide_v4.html` — nur Referenz für Design.
- Die Bucket-IDs und Farben (`bucket-1` ... `bucket-9`).
- Die selbst gehosteten Schriftart-Einbindungen (`assets/fonts/`) — nicht
  wieder auf Google Fonts umstellen.
- Die Render-Logik der Startseite (`renderCard`, `renderBuckets`,
  `applyFilters` u. a.) darf geändert werden, solange das `EPISODES`-Schema
  und die Count-Marker (Header-Folgenzahl, `.bucket-tile-count`,
  `#result-count`) kompatibel mit dem `kitchen-update`-Skill bleiben.

---

## Bei Problemen

- **yt-dlp gibt nichts zurück:** Mit `--cookies-from-browser chrome` probieren,
  oder yt-dlp updaten (`pip install -U yt-dlp`).
- **YouTube throttled:** Längere Sleeps zwischen Requests (`--sleep-interval 2`).
- **HTML-Parsing schief:** Lieber regex auf `const EPISODES = [` ... `];` als
  versuchen, die ganze HTML durch DOMParser zu schicken — das Markup ist stabil.
- **Mehr als ein 10. Bucket nötig:** Frag mich zuerst, statt eigenmächtig
  neue Cluster zu erfinden.

Viel Spaß. Wenn was unklar ist, frag den Menschen kurz, statt zu raten.
