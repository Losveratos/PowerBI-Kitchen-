# Zweite Erde · Datenbasis für „Find Us a Second Earth!“

Aufbereitung der Daten für die zweite Runde der Power BI Dataviz World Champs 2027. Grundlage ist das NASA
Exoplanet Archive, Tabelle **Planetary Systems Composite Parameters (`pscomppars`)**, Stand des Abrufs siehe
`data/raw/abruf.json`. Die Starterdatei der Veranstalter lag uns nicht vor; die Basis ist aus dem öffentlichen Archiv
nachgebaut. Spaltennamen der Originalwerte sind die NASA-Namen, damit ein späterer Tausch gegen die Veranstalterdatei
über `pl_name` einfach bleibt.

Dieser Ordner enthält **nur die Datenaufbereitung**: Herkunftskennzeichen, abgeleitete Größen und Unsicherheiten.
Bewertung, Ausschlusskriterien und Unsicherheitsmodell kommen in einem späteren Schritt.

## Pipeline

```bash
python3 -I zweite-erde/scripts/fetch_nasa.py   # Rohdaten aus der TAP-Schnittstelle holen (Netz nötig)
python3 -I zweite-erde/scripts/prepare.py      # planeten.csv und datenprofil.json schreiben (ohne Netz, deterministisch)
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

## Bewertung und Modell

folgt
