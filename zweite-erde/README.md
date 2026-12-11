# Zweite Erde · Daten, Modell und Story zu „Find Us a Second Earth!“

Aufbereitung der Daten für die zweite Runde der Power BI Dataviz World Champs 2027. Grundlage ist das NASA
Exoplanet Archive, Tabelle **Planetary Systems Composite Parameters (`pscomppars`)**, Stand des Abrufs siehe
`data/raw/abruf.json`. Die Starterdatei der Veranstalter lag uns nicht vor; die Basis ist aus dem öffentlichen Archiv
nachgebaut. Spaltennamen der Originalwerte sind die NASA-Namen, damit ein späterer Tausch gegen die Veranstalterdatei
über `pl_name` einfach bleibt.

Der Ordner enthält drei Stufen: die **Datenaufbereitung** (Herkunftskennzeichen, abgeleitete Größen,
Unsicherheiten), darauf die **Bewertung** mit Ausschlusskriterien und Unsicherheitsmodell und die **Datenstory**
[`/zweite-erde-story.html`](../zweite-erde-story.html), ein Geschwister-Stück zu `rhein-story.html` und
`koelner-raser-story.html` (gleiches Designsystem, gleiche Scrolly-Mechanik).

## Pipeline

```bash
python3 -I zweite-erde/scripts/fetch_nasa.py   # Rohdaten aus der TAP-Schnittstelle holen (Netz nötig)
python3 -I zweite-erde/scripts/prepare.py      # planeten.csv und datenprofil.json schreiben (ohne Netz, deterministisch)
python3 -I zweite-erde/scripts/model.py        # bewertung.csv und ergebnis.json schreiben (rund 2 Minuten, fester Startwert)
python3 -I zweite-erde/scripts/build_dataset.py # data/analyse/: Analyse-Dataset, Shortlist-Grundlage, Szenarien, Datenwörterbuch
python3 -I zweite-erde/scripts/build_analyse.py # Planeten-Sieb: analyse_data.json, ../assets/zweite-erde/sieb-daten.js, ../zweite-erde-analyse.html
                                               # dazu englisch: ../zweite-erde-analyse_en.html, sieb.en.js, sieb-labels.en.js
python3 -I zweite-erde/scripts/build_story.py  # story_data.json und ../zweite-erde-story.html schreiben (braucht sieb-daten.js)
                                               # dazu englisch: ../zweite-erde-story_en.html
node scripts/build_seo.js                      # danach: Canonical, JSON-LD und Sitemap wieder ergänzen (im Repo-Root)
```

`fetch_nasa.py` fragt zuerst das Spaltenverzeichnis (`TAP_SCHEMA.columns`) ab und nimmt nur Spalten, die es dort gibt.
`prepare.py` braucht `numpy` und `pandas`, kein `scipy`.

## Ordner

```
zweite-erde/
├── scripts/fetch_nasa.py                  ← Abruf (nur Standardbibliothek)
├── scripts/prepare.py                     ← Aufbereitung, Formeln, Prüfungen
├── data/raw/pscomppars.csv.gz             ← Rohdaten, eine Zeile je Planet, ausgewählte Spalten
├── data/raw/ps_erstveroeffentlichung.csv  ← je Planet das früheste `releasedate` aus Tabelle `ps`
├── data/raw/spalten_pscomppars.csv        ← Spaltenverzeichnis mit Beschreibung und Einheit
├── data/raw/abruf.json                    ← Zeitpunkt (UTC), Abfragen, Zeilenzahlen, URL
├── data/planeten.csv                      ← aufbereitet: Originalspalten + abgeleitete Spalten
└── data/datenprofil.json                  ← Lücken, Herkunftsverteilungen, Plausibilitätsprüfungen
├── scripts/model.py                       ← Ausschluss, Bewertung, Unsicherheitsmodell
├── scripts/build_dataset.py               ← Analyse-Dataset mit Datenwörterbuch
├── data/analyse/                          ← planeten_analyse.csv, shortlist_grundlage.csv, szenarien_lang.csv, datenwoerterbuch.csv (generiert)
├── scripts/build_story.py                 ← Daten und Zahlen der Story, setzt die Vorlage zusammen
├── story_template.html                    ← Seite (HTML/CSS/JS, Platzhalter für Zahlen, Daten und Quellenliste)
├── scripts/build_analyse.py               ← Planeten-Sieb: Einteilungen, Weg, sieb-daten.js, Analyse-Seite
├── analyse_template.html                  ← Analyse-Seite (Code und Gestaltung des Siebs: ../assets/zweite-erde/sieb.js, sieb.css)
├── data/story_data.json                   ← alles, was die Seite zeichnet (generiert)
├── scripts/i18n.py                        ← Übersetzung: Textstücke finden, ersetzen, prüfen (siehe „Englische Fassung“)
├── i18n/*.en.txt                          ← englische Texte je Quelle, mit dem deutschen Text daneben
├── data/kriterien_quellen.json            ← Grenzwerte und Formeln aus der Literatur, je Eintrag Quelle und Belegstufe
├── data/annahmen.json                     ← alle Stellschrauben des Modells (Gewichte, Kurven, Schwellen)
├── data/referenz_sonnensystem.csv         ← 16 Körper des Sonnensystems als Probe (NASA-Faktenblätter)
├── data/bewertung.csv                     ← Ergebnis je Planet (generiert)
├── data/ergebnis.json                     ← Kennzahlen für Text und Diagramme (generiert)
└── powerbi/                               ← Power-BI-Projekt (PBIP) für den Wettbewerb, siehe unten
```

## Quelle, Lizenz, Danksagung

NASA Exoplanet Archive, Tabelle „Planetary Systems Composite Parameters“,
<https://exoplanetarchive.ipac.caltech.edu>. Das Archiv nennt auf seiner Seite keine Lizenz, sondern bittet um
Danksagung. Wir haben keine formale Lizenz geprüft; die Daten sind öffentlich zugänglich.

Standard-Danksagung des Archivs (Wortlaut von <https://exoplanetarchive.ipac.caltech.edu/docs/acknowledge.html>):

> This research has made use of the NASA Exoplanet Archive, which is operated by the California Institute of Technology, under contract with the National Aeronautics and Space Administration under the Exoplanet Exploration Program.

Zitierung der Archivveröffentlichung: Christiansen et al. (2025), *The NASA Exoplanet Archive and Exoplanet Follow-up
Observing Program: Data, Tools, and Usage*, Planetary Science Journal, DOI 10.3847/PSJ/ade3c2.
DOI der Tabelle `pscomppars` (Planetary Systems Composite Parameters Table): **10.26133/NEA13**
(Quelle: <https://exoplanetarchive.ipac.caltech.edu/docs/doi.html>). Wer Werte aus einer einzelnen Veröffentlichung
nutzt, soll diese zusätzlich nennen; die Spalten `*_reflink` der Rohdaten nennen sie je Wert (in `planeten.csv` stehen nur die daraus
abgeleiteten Flags `*_archiv_berechnet`).

## Herkunft: gemessen oder vom Archiv berechnet

Die Composite-Tabelle mischt Werte aus verschiedenen Veröffentlichungen und füllt Lücken selbst
([Archiv-Doku „How the Archive Calculates Values“](https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html)):
Ist nur die Masse gemessen, setzt das Archiv den Radius aus der Masse-Radius-Beziehung von Chen & Kipping (2017);
ist nur der Radius gemessen, die Masse aus deren Umkehrung. Das Archiv markiert das so:

- `pl_bmassprov`: `Mass`, `Msini`, `Msin(i)/sin(i)` oder `M-R relationship` (Masse aus dem Radius berechnet).
- `*_reflink` enthält den Text `Calculated Value`: Wert wurde vom Archiv berechnet. Bei `pl_rade` heißt das Radius aus
  der Masse; bei `pl_insol`, `pl_eqt`, `pl_dens`, `st_lum` Berechnung aus anderen Archivwerten.

Daraus folgen die Spalten `radius_herkunft` und `masse_herkunft` (`gemessen`, `msini`, `katalog_mr`, `fehlt`). Die
Einordnung ist so gut wie die Markierung des Archivs. Ein Radius, den Autoren selbst aus einer Masse-Radius-Beziehung
abgeleitet haben, ist im Archiv nicht erkennbar und steht als `gemessen`.

## Abgeleitete Spalten

Einheiten wie im Archiv: Erdmassen, Erdradien, AU, Sonnenwerte. Erde = 1 bei den bezogenen Größen.

| Spalte | Formel / Regel | Einheit |
|---|---|---|
| `erstveroeffentlichung` | frühestes `releasedate` des Planeten in Tabelle `ps` | Datum |
| `nach_freeze` | `erstveroeffentlichung` > 2026-11-15 (Zeilen bleiben erhalten; ohne Datum = falsch) | bool |
| `<größe>_archiv_berechnet` | `Calculated Value` im `_reflink` von `pl_rade`, `pl_bmasse`, `pl_insol`, `pl_orbsmax`, `pl_eqt`, `pl_dens`, `st_lum`, `st_rad`, `st_mass`, `st_teff` | bool |
| `radius_herkunft` | `fehlt`, `katalog_mr` (Archiv rechnet aus Masse), sonst `gemessen` | Text |
| `masse_herkunft` | `fehlt`; `katalog_mr` (`pl_bmassprov` = M-R relationship); `msini` (Mindestmasse); `gemessen` (`Mass` und `Msin(i)/sin(i)`) | Text |
| `radius_ist_grenzwert`, `masse_ist_grenzwert` | `pl_radelim` bzw. `pl_bmasselim` ≠ 0 | bool |
| `mr_unabhaengig` | Radius und Masse beide `gemessen`, keine Grenzwerte | bool |
| `mr_zirkulaer` | Radius und Masse vorhanden, aber eine davon `katalog_mr` | bool |
| `schwerkraft_g` | M / R² | Erde = 1 |
| `dichte_erde` | M / R³ | Erde = 1 |
| `fluchtgeschw_erde` | √(M / R) | Erde = 1 |
| `*_herkunft` dazu | `berechnet` wenn M und R vorhanden, sonst `fehlt`; Zirkularität siehe `mr_zirkulaer` | Text |
| `halbachse_au` | `pl_orbsmax`, sonst a = (M★·(P/365,25)²)^(1/3), Planetenmasse vernachlässigt | AU |
| `leuchtkraft_sonne` | 10^`st_lum` (`st_lum` ist log10 der Sonnenleuchtkraft), sonst R★²·(Teff/5772)⁴ | L☉ |
| `einstrahlung_erde` | `pl_insol`, sonst L / a² | S⊕ |
| `einstrahlung_erde_aus_l_a2` | immer L / a², zum Vergleich mit `pl_insol` | S⊕ |
| `gleichgewichtstemp_k` | 278,5 · S^0,25 · (1 − 0,3)^0,25, einheitlich für alle aus `einstrahlung_erde` (Bond-Albedo 0,3, Erde ≈ 254,7 K); `pl_eqt` bleibt unverändert daneben | K |
| `*_herkunft` bei Halbachse, Leuchtkraft, Einstrahlung | `katalog`, `berechnet`, `fehlt` | Text |
| `<name>_relfehler_plus` / `_minus` | err1 / Wert bzw. −err2 / Wert für Radius, Masse, Einstrahlung, Halbachse, Umlaufzeit, Teff, Sternradius, Sternmasse; bei `st_lum` aus dex: 10^err1 − 1 bzw. 1 − 10^err2 → `sternleuchtkraft_*`. Leer, wo das Archiv keinen Fehler hat | Anteil |
| `sternklasse` | Teff: M < 3900 K, K 3900–5300, G 5300–6000, F 6000–7300, `A/B` heißer; `unbekannt` ohne Teff | Text |
| `stern_besonders` | `pulsar` (Hostname `PSR…`), `weisser_zwerg` (Hostname `WD…` oder Spektraltyp `D…`), `riese_unterriese` (Leuchtkraftklasse III/IV im Spektraltyp oder logg < 3,5), sonst leer | Text |
| `ohne_sterndaten` | Teff, Sternradius, Sternmasse und Leuchtkraft fehlen alle | bool |

Die Fehlerspalten `err1`/`err2` bleiben unverändert (err2 ist negativ); `*lim` = 1 bzw. −1 steht für obere bzw. untere
Grenze. Fehler werden nirgends erfunden.

## Bekannte Grenzen

- Die Composite-Tabelle ist „nicht notwendig selbstkonsistent“: Werte eines Planeten können aus verschiedenen Arbeiten
  stammen. Katalog-`pl_insol` und L/a² aus den Einzelwerten weichen deshalb ab (siehe `datenprofil.json`).
- Fast die Hälfte der Massen (3035 von 6473) und knapp ein Viertel der Radien (1545) sind vom Archiv aus der Masse-Radius-Beziehung gefüllt. Dichte,
  Schwerkraft und Fluchtgeschwindigkeit sind dann nicht unabhängig (`mr_zirkulaer`).
- `msini` ist eine Mindestmasse; Schwerkraft und Dichte daraus sind Untergrenzen bzw. Modellwerte.
- `pl_eqt` des Archivs ist ohne Albedo gerechnet oder aus Veröffentlichungen mit wechselnden Annahmen übernommen;
  `gleichgewichtstemp_k` ist einheitlich mit Albedo 0,3, aber ein reines Strahlungsgleichgewicht ohne Atmosphäre.
- `erstveroeffentlichung` ist das früheste `releasedate` irgendeiner Zeile des Planeten in `ps`; es ist nur eine
  Näherung für den Datenstand vom 15.11.2026. Einige Planeten haben dort kein Datum und gelten als nicht nach dem Freeze.
- Das Archiv wächst weiter; ein neuer Abruf kann Zeilen und Werte gegenüber dem Stand vom 15.11.2026 ändern.
- Kepler-Halbachse vernachlässigt die Planetenmasse; bei Mehrfach- und Doppelsternen ist `st_mass` nur ein Stern.

## Analyse-Dataset

`data/analyse/` ist die Grundlage für statistische Auswertungen und für die Festlegung einer Shortlist. Alle Dateien
sind **generiert** (`build_dataset.py`), UTF-8, Komma als Trennzeichen, Punkt als Dezimalzeichen.

| Datei | Inhalt |
|---|---|
| `planeten_analyse.csv` | eine Zeile je Planet im Wettbewerb (6.470), 112 Spalten in zehn Gruppen |
| `shortlist_grundlage.csv` | die 51 Planeten mit Shortlist-Stufe, 44 Kernspalten, Entfernung vorn |
| `shortlist_grundlage_de.csv` | dasselbe mit Semikolon und Dezimalkomma, für Excel |
| `szenarien_lang.csv` | 171 bewertbare Planeten × 6 Szenarien (drei Gesteinsannahmen, mit und ohne Atmosphärennote) |
| `datenwoerterbuch.csv` | jede Spalte: Gruppe, Bedeutung, Einheit, Art, Hinweis |

Grundsätze:

- **Eine Spalte, eine Bedeutung.** Katalogwert (`radius_katalog_re`), Modellwert (`radius_re_median`) und Kennzeichen
  (`radius_herkunft`) stehen getrennt. Das Datenwörterbuch nennt je Spalte die Art: Katalog, abgeleitet, Modell,
  Festlegung oder Kennzeichen. Fehlt ein Eintrag, bricht der Lauf ab.
- **Jeder geschätzte Wert hat eine Spanne** (5. und 95. Perzentil) und ein Herkunftsfeld. `schwerkraft_gemessen` sagt,
  ob Masse und Radius beide gemessen sind.
- **Entfernung in Lichtjahren** mit unterer und oberer Grenze aus dem Messfehler (`entfernung_lj`, `_min`, `_max`),
  Herkunft und Klasse. In der Shortlist-Grundlage fehlt sie bei keinem Planeten.
- **Nichts wird aufgefüllt.** Fehlende Angaben bleiben leer.
- **Datenwarnungen** in `datenhinweise`: umstritten, Einstrahlung widersprüchlich (Archivwert gegen Nachrechnung aus der
  Leuchtkraft), Exzentrizität unbekannt, nur Mindestmasse, Standardfehler genutzt, Dichte unplausibel, Grenzfall,
  Qualität nicht belastbar.

Rechnung dahinter (`model.py`): Alle Planeten laufen mit 4.000 Ziehungen. Wer danach nicht praktisch sicher
ausgeschlossen ist (rund 416 Planeten), läuft mit 20.000 Ziehungen und in drei Gesteinsannahmen mit denselben
Zufallszahlen: streng (Mitte 1,5 Erdradien, 3 Erdmassen), Basis (1,6 und 5), großzügig (1,8 und 8). Der Erwartungswert
ohne Atmosphärennote und die Robustheit gegen andere Gewichte (200 Gewichtungen, Dirichlet-Schärfe 10) werden je
Ziehung mit derselben Formel gerechnet. Es gilt genau: `chance × qualitaet_mittel = erwartungswert`.

**Shortlist-Stufen (Vorschlag, Spalte `shortlist_stufe`):**

| Stufe | Regel | Planeten |
|---|---|---|
| `A_kern` | Kandidat in allen drei Gesteinsannahmen, nicht umstritten, Einstrahlung ohne Widerspruch, Entfernung bekannt, kein Grenzfall an der 50-%-Schwelle | 20 |
| `B_erweitert` | Kandidat in der Basis, aber nicht A | 13 |
| `C_beobachten` | Kandidat nur in der großzügigen Annahme | 18 |

Die Stufe sagt, wie belastbar die Einstufung als Kandidat ist. Sie sagt nichts über die Güte: dafür stehen
Erwartungswert, Rangspanne (`rang_bester`, `rang_schlechtester`) und Entfernung daneben. Kandidaten je Annahme: 23
streng, 33 Basis, 51 großzügig.

## Das Planeten-Sieb

Das Sieb ist die interaktive Analyse auf dem Dataset: Jeder der 6.470 Planeten ist ein Punkt. Die Punkte lassen sich
nach einem von 13 Merkmalen in Fächer sortieren, nach einem zweiten einfärben und per Klick eingrenzen („nur diese“
oder „ohne“, jede Eingrenzung steht als Chip mit × zum Entfernen darüber). Sobald höchstens 60 Planeten übrig sind,
erscheint die Liste mit Entfernung, Erwartungswert, Chance, Rang und Schwerkraft samt Spannen, sortierbar und als CSV
speicherbar. Es läuft an zwei Stellen mit **demselben Code und denselben Daten**: als Kapitel „Selbst sieben“ in der
Story und als eigene Seite [`/zweite-erde-analyse.html`](../zweite-erde-analyse.html).

- **Der Weg zur Liste** führt in acht Stufen von allen Planeten zum Vorschlag für die Shortlist:
  6.470 → 6.470 → 6.470 → 318 → 171 → 33 → 20 → 13. Jede Stufe ist nur eine Voreinstellung von Fächern, Farbe und
  Eingrenzung; auf der letzten Stufe führt ein Knopf zur Shortlist der Story.
- **Fläche = Anzahl.** Alle Punkte sind gleich groß, die Breite eines Fachs wächst mit der Wurzel der Anzahl.
- **Gemeinsame Dateien** unter `../assets/zweite-erde/`: `sieb.js` (Code, `PlanetenSieb.mount(wurzel, optionen)`),
  `sieb.css` (Gestaltung, nur Klassen mit Vorsilbe `sb-`) und `sieb-daten.js` (generiert: Merkmale mit Kategorien und
  Farben, je Planet eine Ziffer je Merkmal, der Weg). Namen und Messwerte (Entfernung, Radius, Schwerkraft, Licht) und
  die Zusatzwerte der Liste bringt jede Seite selbst mit: die Analyse-Seite eingebettet als `BASIS`, die Story aus ihren
  eigenen Daten (`p` in der Reihenfolge des Analyse-Datasets, `kurzliste[].L`). So lädt die Story nichts doppelt.
- **Die Story lädt das Sieb erst, wenn das Kapitel näher kommt** (`<script src>`, funktioniert auf GitHub Pages und
  aus `file://`). Die Verweise tragen `?v=` mit einem Fingerabdruck der drei Dateien, damit Browser keine alte
  Fassung aus dem Cache nehmen.
- **Einteilungen entstehen im Skript**, nicht im Browser (`build_analyse.py`); die Seite zeichnet nur. Neue Merkmale
  dort mit `dim(...)` ergänzen (höchstens zehn Kategorien je Merkmal, eine Ziffer).
- `build_analyse.py` muss **vor** `build_story.py` laufen: Die Story liest den Weg aus `sieb-daten.js`, prüft seine
  Zahlen gegen ihre eigenen und bricht ab, wenn Namen oder Messwerte zwischen den beiden Quellen abweichen.
- Seite, `sieb-daten.js` und `data/analyse_data.json` sind **generiert**. Vorlage: `analyse_template.html`.
  Keine fremden Server.
- Zum Weitergeben: `export_standalone.py` bettet Schrift, Code und Daten des Siebs in beide Seiten ein,
  `export_artifact.py` schreibt die Analyse-Seite als Artifact (Planeten als `planeten.json`, Liste kopieren statt
  speichern). Beide mit `--sprache en` für die englischen Seiten (`export_standalone.py` auch `--sprache beide`).

Gewicht (Stand 02.12.2026, roh / gzip; die englischen Seiten gleich, siehe „Englische Fassung“): Story 736 / 185 KB beim Aufruf, dazu beim Kapitel „Selbst sieben“
`sieb-daten.js` 91 / 15 KB, `sieb.js` 25 / 9 KB, `sieb.css` 10 / 3 KB (sofort). Analyse-Seite 267 / 83 KB plus dieselben
drei Dateien. Vorher: Story 717 / 177 KB ohne Sieb, Analyse-Seite 469 / 113 KB.

## Die Story

Eine Seite, von oben nach unten zu lesen und bis zum Ende bedienbar. Jedes Kapitel übergibt mit einem Satz an das
nächste (`<p class="bruecke">`). Ein Balken oben zeigt den Fortschritt, auf breiten Fenstern führen Punkte am rechten
Rand zu den Kapiteln (auf dem Handy nur der Balken).

1. **Hero** mit Himmelskarte aller Planeten, **Prolog**.
2. **Fünf Akte** als Scrollytelling (Katalog, Sieb, Schwerkraft, Chance mal Qualität, Rangliste). In Akt 1, 2 und 4
   sind Planeten mit geschätztem Radius Ringe statt Punkte, mit Legende und Anzahl (Peer-Review, Welle 1). Die Grenzen
   sind im Bild beschriftet: zu heiß ab, zu kalt unter (Werte für einen Stern wie die Sonne), über 3 Erdradien kein
   fester Boden, 1,6 bis 3 Erdradien Grauzone, 4 g, Gestein bis etwa 25 Erdmassen beobachtet, Kandidat ab 50 %.
3. **Probe** am Sonnensystem.
4. **Selbst sieben:** das Planeten-Sieb (siehe oben), endet bei den 13 Planeten des Vorschlags.
5. **Shortlist als Karten** (Aufbau aus der Fabric App, Farben der Story). Je Planet Name, Sternklasse, Rang, Stufe
   A/B/C; Entfernung mit Spanne; Erwartungswert mit Balken über die sechs Rechnungen (Strich: mittlere Annahme) und dem
   Wert ohne Atmosphärennote; Chance mit Spanne über die drei Gesteinsannahmen; Schwerkraft mit Spanne und
   „gemessen“/„geschätzt“; Datenhinweise als Chips; Urteil, Datenlage, größtes Risiko, Gezeitenbindung; Qualität mit
   Spanne, fünf Teilnoten und Radius, Masse, Licht zum Aufklappen. Voreingestellt ist der Vorschlag (Stufe A und
   Erwartungswert mindestens 50 im schlechtesten Fall), ein Klick erweitert auf Stufe A, Stufen A bis C oder alle
   bewertbaren Planeten ohne sicheren Ausschluss. Filter: Stufe, Entfernungsklasse und Sternklasse als Chips mit Anzahl,
   Mindest-Chance, Schwerkraft, nur gemessene Masse und Radius, Atmosphärennote ab 0,5, ohne Gezeitenbindung. Aktive
   Filter stehen als Chips mit × darüber. Sortieren nach Erwartungswert, Erwartungswert ohne Atmosphärennote,
   Entfernung, Chance, Qualität, Schwerkraft nah an 1 g, Name. Die Auswahl lässt sich als CSV speichern (Semikolon,
   Dezimalkomma). Daten: `story_data.json` unter `kurzliste` (Index `i` in `p`, Zusatzwerte `L` wie im Sieb).
6. **Planeten-Atlas** (alle Planeten, durchsuchbar), **Fazit**, **Grenzen**, **Appendix** mit Quellen und Belegstufen.

- `zweite-erde-story.html` und `data/story_data.json` sind **generiert** und werden nicht von Hand geändert.
- **Keine Kennzahl steht als Ziffer im Text.** Zahlen sind Platzhalter `{{name}}` und kommen aus `zahlen` in
  `story_data.json`; ein Platzhalter ohne Wert bricht den Lauf ab. Ausnahmen: feste Grenzwerte aus der Literatur
  (4 g, 3 Erdradien, 95 %), Gewichte und Jahreszahlen. Der Power-BI-Bericht liest dieselben `zahlen`; Schlüssel
  dürfen dazukommen, aber keiner wegfallen.
- **Ausgeschriebene Aussagen sind abgesichert.** Sätze wie „kein einziger Gesteinsplanet scheitert an der
  Schwerkraft“ prüft `build_story.py` gegen die Daten und bricht ab, wenn sie nicht mehr stimmen.
- Die Seite lädt nichts von fremden Servern; Schrift aus `assets/fonts/`, Diagramme sind handgebautes SVG und Canvas.
- Nach Textänderungen in Desktop- und Handybreite durchscrollen, weil sich Beschriftungen mit den Werten
  verschieben.

**Peer-Review:** [`research/peer-review-v1.md`](research/peer-review-v1.md) fasst fünf unabhängige Gutachten
(Exoplanetenforschung, Statistik, Faktencheck, Didaktik, Dataviz und Barrierefreiheit) zusammen, mit Entscheidungen und
Einbauplan. Welle 0 (Sach- und Rechenfehler im Text) ist umgesetzt, die Wellen 1 bis 3 sind offen.

**Veröffentlichung:** Eintrag in `beitraege.html` (englische Seite als `enUrl`), Startseiten-Feed (`scripts/build_start_feed.js`),
englischer Start-Block in `index_en.html`, Markdown-Fassungen unter `md/` (`zweite-erde-story.md`, `zweite-erde-story_en.md`) und
`llms.txt` sind eingetragen. Sitemap und JSON-LD schreibt `node scripts/build_seo.js` (auch für die `_en`-Seiten). In
`scripts/add_site_chrome.py` sind alle vier Seiten eingetragen, in `assets/js/site-chrome.js` als Sprachpaar.

## Englische Fassung

`zweite-erde-story_en.html` und `zweite-erde-analyse_en.html` sind dieselben Seiten auf Englisch. Es gibt **eine
Struktur in zwei Sprachen**: Markup, Diagramme und Logik stehen nur in den deutschen Quellen (`story_template.html`,
`analyse_template.html`, `../assets/zweite-erde/sieb.js`, die Beschriftungen in `build_analyse.py`). Die Build-Skripte
schreiben bei jedem Lauf beide Sprachen; die englische Seite entsteht aus derselben Vorlage, indem jedes Textstück durch
seine Übersetzung ersetzt wird. Von Hand gepflegt werden nur die Texte unter `i18n/`:

| Datei | Quelle | Ergebnis |
|---|---|---|
| `i18n/story.en.txt` | `story_template.html` (Text, Attribute, Strings im Skript) | `../zweite-erde-story_en.html` |
| `i18n/story-daten.en.txt` | Körper des Sonnensystems, Entfernungsklassen, Quellenliste (`data/kriterien_quellen.json`) | Daten und Appendix der englischen Story |
| `i18n/analyse.en.txt` | `analyse_template.html` | `../zweite-erde-analyse_en.html` |
| `i18n/sieb.en.txt` | `../assets/zweite-erde/sieb.js` | `../assets/zweite-erde/sieb.en.js` (generiert) |
| `i18n/sieb-daten.en.txt` | Merkmale, Kategorien, Hilfetexte und Weg in `sieb-daten.js` | `../assets/zweite-erde/sieb-labels.en.js` (generiert) |

Ein Eintrag sieht so aus (Kennung, deutscher Text genau wie in der Quelle, englischer Text):

```
=== story.svg1.5
--- de
Zwei Angaben genügen für ein erstes Bild
--- en
Two values are enough for a first picture
```

- **Gesucht wird nach dem deutschen Text.** Ein Textstück ist in HTML ein zusammenhängender Text zwischen Block-Tags
  (mit `<b>`, `<span>`, `<a>`, `<br>` und `{{platzhaltern}}`) oder ein Attribut (`aria-label`, `title`, `placeholder`,
  `content` der Beschreibung), im Skript ein String oder ein Textlauf in einem Template-Literal; `${…}` bleiben stehen
  und dürfen im Englischen umgestellt, aber nicht weggelassen werden.
- **Der Lauf bricht ab**, wenn ein deutsches Textstück keinen Eintrag hat (neu oder geändert), ein Eintrag zu keinem
  Textstück mehr passt, ein englischer Text leer ist, andere `{{platzhalter}}` oder `${…}` hat, oder wenn in der
  englischen Seite noch Deutsch steht (Umlaute, häufige Wörter, Dezimalkomma). Bei einem geänderten Text nennt die
  Meldung den alten Eintrag mit seiner Kennung.
- **Daten werden nicht doppelt ausgeliefert.** Die englischen Seiten laden dasselbe `sieb-daten.js` und `sieb.css`;
  `sieb-labels.en.js` (4 KB) ersetzt nach dem Laden nur Namen, Kategorien, Hilfetexte und die Texte des Wegs. Statt
  `sieb.js` laden sie `sieb.en.js`, eine aus `sieb.js` erzeugte Datei (nie von Hand ändern). Die Story trägt ihre
  Daten wie bisher eingebettet; in der englischen sind nur `zahlen` (englisch geschrieben), die Namen der Körper des
  Sonnensystems und die Entfernungsklassen übersetzt.
- **Zahlen:** `build_story.py` rechnet die `zahlen` einmal und schreibt sie zweimal, deutsch (`6.470`, `4,2`) und
  englisch (`6,470`, `4.2`, Datum „1 December 2026“); Sätze, deren Wortlaut vom Ergebnis abhängt (`satz_fels_4g` …),
  gibt es in beiden Sprachen. `story_data.json` (und damit der Power-BI-Bericht) bekommt weiter nur die deutschen
  Zahlen, kein Schlüssel ist weggefallen. Zahlen, die das Skript im Browser formatiert, laufen englisch über
  `toLocaleString("en-US")`; solche Code-Stellen (Zahlenformat, CSV-Trennzeichen Komma statt Semikolon, Dateinamen,
  Verweise auf die englischen Seiten) stehen in den `.en.txt` als `[code]`-Einträge.
- **Begriffe** wie im englischen Power-BI-Bericht (`powerbi/texte.json`, `powerbi/model_build.py`): certainly
  excluded, not assessable, unlikely, candidate; too hot, no solid ground, too cold, unsuitable star, gravity above
  4 g, airless, several limits combined; chance, quality, expected score, atmosphere score, sub-score; strict, base
  and generous rocky assumption; tier A · Core, B · Extended, C · Watch; Earth radii, Earth masses, light-years (ly).
  Amerikanische Schreibung (color, catalog, gray).
- **Sprachwechsel:** oben auf allen vier Seiten (EN ↔ DE), `hreflang` de/en/x-default (= deutsch) im Kopf, Canonical
  je Sprache. Interne Verweise der englischen Seiten zeigen auf die englischen Gegenstücke.

**Einen deutschen Text ändern und die Übersetzung nachziehen:**

1. Deutschen Text in der Vorlage ändern (oder in `sieb.js`, `build_analyse.py`, `kriterien_quellen.json`).
2. `python3 -I zweite-erde/scripts/i18n.py pruefen` zeigt jedes geänderte Textstück mit dem alten Eintrag daneben
   (für Vorlagen und `sieb.js`; Beschriftungen aus den Daten meldet der Build).
3. Im Eintrag unter `--- de` den neuen deutschen Text einsetzen und `--- en` anpassen. Ganz neue Textstücke hängt
   `python3 -I zweite-erde/scripts/i18n.py nachtragen` mit leerem `--- en` an.
4. Build wie oben (`build_analyse.py`, `build_story.py`, `node scripts/build_seo.js`). Er bricht ab, bis alles stimmt.
5. Englische Seite in Desktop- und Handybreite durchsehen: englische Texte sind oft länger.

Heißt dasselbe deutsche Wort an zwei Stellen im Englischen verschieden (etwa „Stern“ als Kriterium klein, als Teilnote
groß), bekommt ein zweiter Eintrag `--- kontext` mit einem regulären Ausdruck auf den Ort (Einzelheiten im Kopf von
`scripts/i18n.py`). Texte, die gleich bleiben (Planetennamen), stehen unter `=== gleich`.

Gewicht (roh / gzip, ohne Schrift): englische Story 718 / 180 KB beim Aufruf (deutsch 719 / 181 KB), beim Kapitel
„Sieve it yourself“ `sieb-daten.js` 89 / 15 KB, `sieb-labels.en.js` 4 / 2 KB, `sieb.en.js` 24 / 9 KB, `sieb.css`
9 / 3 KB. Englische Analyse-Seite 262 / 81 KB plus dieselben Dateien.

## Der Power-BI-Bericht

Die Story als Power-BI-Projekt (PBIP mit PBIR-Bericht und TMDL-Modell), komplett aus Skripten erzeugt, in zwei
Sprachen: `powerbi/SecondEarth/SecondEarth.pbip` (Englisch, für die Einreichung) und `powerbi/ZweiteErde/ZweiteErde.pbip`
(Deutsch). Fünf Seiten, nur eingebaute Visuals, die Schritte je Seite laufen über Lesezeichen:

| Seite | Inhalt |
|---|---|
| Katalog | Punktwolke Einstrahlung gegen Radius: alle einzeichenbaren Planeten, Entdeckungsmethode, Sonnensystem |
| Sieb | dieselbe Punktwolke nach erstem sicheren Ausschlussgrund, Schritt für Schritt geleert |
| Schwerkraft | Masse gegen Schwerkraft, nur Messwerte, 4-g-Grenze |
| Rangliste | Chance gegen Qualität, Rangliste mit und ohne Atmosphärennote |
| Shortlist | Entfernung gegen Erwartungswert, eine Karte je Planet, Filter |

```bash
python3 -I zweite-erde/powerbi/model_build.py --out zweite-erde/powerbi/SecondEarth --name SecondEarth   # Modell + .pbip
python3 -I zweite-erde/powerbi/build_report.py --lang en --out zweite-erde/powerbi/SecondEarth --name SecondEarth
python3 -I zweite-erde/powerbi/validate_pbir.py zweite-erde/powerbi/SecondEarth/SecondEarth.Report
python3 -I zweite-erde/powerbi/wireframe.py --help                                                       # Seitenzustände als HTML/PNG
```

Das Modell enthält die Daten selbst (eine Tabelle `Planets`, eine Zeile je Planet, dazu die Körper des Sonnensystems),
es braucht keine Datenquelle. Alle Texte stehen in `powerbi/texte.json`, die Zahlen darin kommen als Platzhalter aus
`data/story_data.json`: Bericht und Web-Story nennen deshalb dieselben Werte. Einzelheiten, Prüfregeln und die Liste
der Punkte, die nur in Power BI Desktop geprüft werden können, stehen in
[`powerbi/README-REPORT.md`](powerbi/README-REPORT.md).

**Stand:** Die Dateien sind gegen die JSON-Schemas von Microsoft geprüft, der Bericht wurde aber noch nie in Power BI
Desktop geöffnet. Vor der Einreichung: in Desktop öffnen, die Prüfliste abarbeiten, als `.pbix` speichern. Offen ist
außerdem, ob der Wettbewerb die Startdatei der Veranstalter vorschreibt und ob die Vorberechnung außerhalb von
Power BI zulässig ist.

## Bewertung und Modell

Die Frage der Runde ist „Finde uns eine zweite Erde“. Wir beantworten sie in drei Stufen und sagen bei jedem Planeten
dazu, wie sicher das Urteil ist. `bewertung.csv` und `ergebnis.json` sind **generiert** und werden nicht von Hand
geändert; Zahlen in Texten kommen aus `ergebnis.json`.

### Stufe 1 · Ausschluss: wo wir sicher nicht leben können

Ein Planet gilt als **sicher ausgeschlossen**, wenn er in mindestens 95 % der Ziehungen (siehe Stufe 3) an
mindestens einer harten Grenze scheitert. Hart ist nur, was eine Quelle als Grenze trägt.

| Kriterium | Grenze | Warum | Quelle (`kriterien_quellen.json`) | Stufe |
|---|---|---|---|---|
| `zu_heiss` | mittlere Einstrahlung über der Grenze „Recent Venus“ | Wasser verdampft, Treibhaus läuft davon | `hz_kopparapu2014` | B |
| `zu_kalt` | mittlere Einstrahlung unter der Grenze „Early Mars“ | auch ein dichtes CO₂-Treibhaus hält kein Wasser flüssig | `hz_kopparapu2014` | B |
| `kein_fester_boden` | Radius über 3 Erdradien, Masse über 25 Erdmassen oder (beides gemessen) Dichte unter 2,8 g/cm³ bei über 1,8 Erdradien | außerhalb der beobachteten Gesteinsplaneten: Gas- oder Eishülle | `gestein_otegi2020` | B |
| `schwerkraft` | über 4 g | Kreislauf und Gehen auf Dauer nicht möglich; für untrainierte Menschen liegt die Grenze tiefer | `schwerkraft_poljak2019` | C |
| `luftlos` | Einstrahlung mehr als das Zehnfache der „Cosmic Shoreline“ | Fluchtgeschwindigkeit reicht nicht, um eine Atmosphäre zu halten | `atmosphaere_shoreline_zc17` | C |
| `stern` | Pulsar, Weißer Zwerg, Riese oder Unterriese; Sterntemperatur über 7200 K oder unter 2300 K | **methodisch**: für diese Sterne gilt keine unserer Formeln | `hz_gueltigkeit_teff`, `stern_entwickelt_kompakt` | M |

Die Einstrahlung ist über die Bahn gemittelt, S/√(1−e²). Die Grenzen der habitablen Zone gelten für 2600 bis 7200 K;
zwischen 2300 und 2600 K (TRAPPIST-1 liegt bei 2566 K) rechnen wir mit den Werten für 2600 K weiter.

Zwei weitere Klassen: **nicht bewertbar** (Einstrahlung, Sterntemperatur oder Radius und Masse fehlen, fast nur
Microlensing-Planeten) und **eher nicht** (keine harte Grenze sicher verletzt, aber Chance unter 50 %, meist weil
der Planet zwischen 1,6 und 3 Erdradien wahrscheinlich kein Gestein ist).

### Stufe 2 · Bewertung: wie gut ist, was übrig bleibt

Fünf Teilnoten zwischen 0 und 1, verbunden als **gewichtetes geometrisches Mittel** (eine schlechte Teilnote lässt
sich nicht durch gute ausgleichen). Die Erde ergibt 100.

| Teilnote | Gewicht | Verlauf | Quelle |
|---|---|---|---|
| Klima | 0,30 | 1 in der konservativen habitablen Zone, fällt bis zum Rand der optimistischen auf 0,25 | `hz_kopparapu2014` |
| Atmosphäre | 0,25 | Wahrscheinlichkeit, eine Atmosphäre zu halten, aus Fluchtgeschwindigkeit, Einstrahlung und Sternleuchtkraft | `atmosphaere_shoreline_berta_thompson2026` (Preprint) |
| Schwerkraft | 0,20 | 1 bei 0,8 bis 1,2 g; 0,3 bei 0,4 g; 0,5 bei 2 g; 0,05 bei 4 g | `schwerkraft_empfehlung` |
| Bahn | 0,15 | 1 bis Exzentrizität 0,2, fällt auf 0,3 bei 0,7; Faktor 0,7 bei wahrscheinlicher Gezeitenbindung (Stern unter 0,42 Sonnenmassen) | `exzentrizitaet_bolmont2016`, `gezeitenbindung_kasting_barnes` |
| Stern | 0,10 | 1 ab 4 Milliarden Jahren Lebensdauer auf der Hauptreihe, 0,3 bei 1 Milliarde | `stern_lebensdauer` |

Gewichte und Kurven sind unsere Festlegung (Belegstufe M) und stehen in `data/annahmen.json`. Der Earth Similarity
Index (Fassung des PHL aus Einstrahlung und Radius) läuft als Vergleichszahl `esi_phl` mit, geht aber nicht ein.

### Stufe 3 · Unsicherheit: das statistische Modell

Außer der Erde kennen wir keinen Planeten, auf dem Menschen leben können. Ein Modell, das Bewohnbarkeit aus Daten
lernt, ist deshalb nicht möglich. Das Modell rechnet stattdessen aus, wie sicher die Grenzen bei heutiger
Messgenauigkeit über- oder unterschritten sind. Je Planet werden 4.000 Fassungen gezogen:

- **Messwerte** aus ihren Fehlerbalken (zweiteilige Normalverteilung für ungleiche Plus- und Minusfehler). Wo das
  Archiv keinen Fehler nennt, gelten die Standardfehler aus `annahmen.json`.
- **Radius und Masse**, vier Fälle (`datenlage`): beide gemessen; nur Radius gemessen (Masse aus dem Radius); nur
  Masse bekannt (Radius aus der Masse, bei Mindestmassen mit zufälliger Bahnneigung); keines von beiden. Die vom
  Archiv eingesetzten Schätzwerte verwenden wir nicht, sondern ziehen neu, getrennt für Gestein und Gashülle
  (Otegi et al. 2020, Streuung nach Chen & Kipping 2017).
- **Gestein oder nicht**: bei gemessener Dichte aus Dichte und Abstand zur Gesteinslinie; sonst eine
  Wahrscheinlichkeit aus Radius (Mitte 1,6 Erdradien) oder Masse (Mitte 5 Erdmassen).

Daraus je Planet:

- **Chance** = Anteil der Ziehungen ohne Ausschluss (harte Grenzen und „kein Gestein“).
- **Qualität** = Note der Ziehungen ohne Ausschluss (Median, 5. und 95. Perzentil).
- **Erwartungswert** = Mittel über alle Ziehungen, ausgeschlossene zählen 0. Danach wird die Rangliste sortiert.
- **Robustheit der Rangliste**: 2.000 andere Gewichtungen (Dirichlet um die Hauptgewichte); Spalte
  `anteil_top10_bei_anderen_gewichten`. Dazu ein Szenario ohne Atmosphärennote (`rang_ohne_atmosphaerennote`),
  weil die Frage, ob Planeten roter Zwerge ihre Atmosphäre behalten, offen ist.

Rechengenauigkeit: zwei Hälften der Ziehungen weichen im Mittel um 0.04 Prozentpunkte voneinander ab;
14 Planeten liegen so nah an der 95-%-Schwelle, dass sie je nach Hälfte die Klasse wechseln.

### Probe am Sonnensystem

`model.py` schickt 16 Körper des Sonnensystems durch dieselbe Rechnung und bricht ab, wenn die Erde nicht 100
ergibt, die Venus nicht als zu heiß ausscheidet oder ein Gasplanet festen Boden bekommt. Ergebnis: Erde 100; Venus
zu heiß; Merkur zu heiß und luftlos; Mond luftlos; alles ab Jupiter zu kalt. **Der Mars erreicht rund 77** und zeigt
die Grenze des Verfahrens: Er liegt in der habitablen Zone, ist Gestein und hat eine Atmosphäre. Dass sie zu dünn zum
Atmen und Wärmen ist, lässt sich aus Masse, Radius und Einstrahlung nicht ablesen. Die Note misst Voraussetzungen,
nicht den Zustand eines Planeten.

### Ergebnis (Abruf 2026-12-01, 6.470 Planeten bis zum Freeze)

| Klasse | Planeten |
|---|---|
| sicher ausgeschlossen | 6.150 |
| eher nicht | 139 |
| Kandidat | 32 |
| nicht bewertbar | 149 |

| Kriterium | sicher verletzt | einziger Grund |
|---|---|---|
| zu heiß | 5.343 | 2.582 |
| kein fester Boden | 2.514 | 145 |
| Schwerkraft über 4 g | 530 | 0 |
| Stern (methodisch) | 420 | 7 |
| zu kalt | 358 | 20 |
| luftlos | 271 | 0 |

Ein Planet kann mehrere Grenzen verletzen. „Einziger Grund“ heißt: dieses Kriterium ist sicher verletzt, jedes
andere zu weniger als 50 %.

Zur Schwerkraft: Fast alle 530 Planeten mit sicher mehr als 4 g sind Gasriesen oder Braune Zwerge (98 % haben
mindestens die doppelte Jupitermasse; Ausnahmen sind die extrem dichten TOI-332 b und TOI-1853 b sowie Einträge mit
unplausiblen Katalogwerten). Kein einziger Gesteinsplanet scheitert sicher an der Schwerkraft, weil Gestein bei wachsender Masse auch größer wird;
die schwersten gemessenen Gesteinsplaneten liegen bei knapp 4 g. Von 1.302 wahrscheinlichen
Gesteinsplaneten haben 77 wahrscheinlich mehr als 2 g.

Rangliste, Robustheit und der Vergleich mit dem Earth Similarity Index stehen in `data/ergebnis.json`
(`rangliste_top25`, `rangliste_ohne_atmosphaerennote_top15`, `esi_vergleich`).

### Grenzen des Modells

- **Auswahl, kein Abbild der Galaxis.** Transit- und Radialgeschwindigkeitsmessungen finden bevorzugt große, heiße,
  sternnahe Planeten. Der hohe Anteil „zu heiß“ beschreibt den Katalog, nicht die Milchstraße.
- **Fast alle Kandidaten kreisen um rote Zwerge**, weil dort kleine Planeten in der habitablen Zone am leichtesten zu
  finden sind. Ob sie ihre Atmosphäre behalten, ist offen; die Atmosphärennote stützt sich auf einen Preprint
  (Belegstufe C). Deshalb das Szenario ohne diese Note.
- **Nur 5 von 32 Kandidaten haben gemessenen Radius und gemessene Masse.** Bei allen anderen ist die
  Schwerkraft eine Schätzung mit breiter Spanne (`schwerkraft_g_p05`, `schwerkraft_g_p95`).
- **Die 95-%-Schwelle, Gewichte und Kurven sind Festlegungen.** Sie stehen in `annahmen.json`; ein anderer Wert
  ändert einzelne Einstufungen an der Grenze.
- **Gezeitengebundene Planeten** könnten laut Yang et al. 2013 mehr Einstrahlung vertragen als unsere innere Grenze;
  das Modell berücksichtigt das nicht.
- **Unplausible Katalogwerte** (Dichte über 20 g/cm³ bei unter 100 Erdmassen) tragen das Kennzeichen
  `dichte_unplausibel` und bleiben aus den Schwerkraft-Auswertungen heraus.
- **Die Veranstalterdatei fehlt.** Sobald sie vorliegt, über `pl_name` abgleichen und den dort mitgelieferten
  Earth-Similarity-Score neben `esi_phl` stellen.
