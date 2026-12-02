# Report half: "Find Us a Second Earth" (PBIP / PBIR)

A five-page report driven by bookmarks. It retells `zweite-erde-story.html` for the Power BI Dataviz World Champs.
The report folder is **generated**. Do not edit files in `<name>.Report/` by hand: change `build_report.py` and build again.

## Build and check

```bash
BT="/home/user/fabric-apps-demo/ChartKitchen byDatenWG Demo.Report/StaticResources/SharedResources/BaseThemes/Fluent2-CY26SU05.json"
# models + .pbip (deterministic)
python3 -I zweite-erde/powerbi/model_build.py --out zweite-erde/powerbi/SecondEarth --name SecondEarth
python3 -I zweite-erde/powerbi/model_build.py --out zweite-erde/powerbi/ZweiteErde --name ZweiteErde
# reports (each run replaces <out>/<name>.Report completely)
python3 -I zweite-erde/powerbi/build_report.py --lang en --out zweite-erde/powerbi/SecondEarth --name SecondEarth --base-theme "$BT"
python3 -I zweite-erde/powerbi/build_report.py --lang de --out zweite-erde/powerbi/ZweiteErde --name ZweiteErde --base-theme "$BT"
# offline validation (pip install jsonschema); exit code 1 on any finding
python3 -I zweite-erde/powerbi/validate_pbir.py zweite-erde/powerbi/SecondEarth/SecondEarth.Report \
                                                zweite-erde/powerbi/ZweiteErde/ZweiteErde.Report
# wireframe of every page state (HTML + PNG)
python3 -I zweite-erde/powerbi/wireframe.py zweite-erde/powerbi/SecondEarth/SecondEarth.Report --out /tmp/wf.html --png /tmp/wf-png
```

`--base-theme` is **required**: `report.json` references the base theme Fluent2-CY26SU05, and the builder copies that file to `StaticResources/SharedResources/BaseThemes/`, the place where Desktop keeps it. Any copy from a PBIP that Desktop saved works. The builder stops if the file is missing, and the validator reports a missing base theme as a finding.

| File | Role |
|---|---|
| `model_build.py` | Semantic model (TMDL, data embedded) and `modell_felder.json`. Asserts the Shortlist groups (13 / 7 / 13 / 18) and every sieve step against `story_data.json`. |
| `pbir_lib.py` | Writes visuals, pages, bookmarks, filters, `report.json` and the theme registration. No dependencies. |
| `build_report.py` | The storyboard as code. Fails on an unknown field (`modell_felder.json`), a missing label in `texte.json`, an unknown `{{placeholder}}` or a missing base theme. `en` converts `6.470`→`6,470` and `4,2`→`4.2`. |
| `validate_pbir.py` | Schema validation, structure checks and the formatting-property check (see below). |
| `wireframe.py` | Wireframe per page state, with overflow, overlap and empty-area checks. It now also draws `multiRowCard`. |
| `schemas/` | Microsoft JSON schemas (with all `$ref`s) and `reportThemeSchema-2.150.json`. |

Every on-screen string comes from `texte.json` (`report`, `pages`, `labels`). The builder supplies no text of its own.

## Model additions (this round)

- `Gravity plausible` (boolean): gravity measured **and** density plausible (`dichte_unplausibel` = false). It drives the p3 filters and the measure `Measured gravity`, which is now 1,374. The six implausible planets (HD 224018 b, Kepler-1972 b, Kepler-287 b, Kepler-37 e, Kepler-55 c, Kepler-84 b) no longer appear on p3.
- `Shortlist group` / `Shortlist-Gruppe` with a hidden `Shortlist group order`:
  - 1 Shortlist (13; equal to `On shortlist`)
  - 2 Tier A, below minimum score / Stufe A, unter Mindestnote (7)
  - 3 Tier B / Stufe B (13)
  - 4 Tier C / Stufe C (18)
  - blank for everything else
- `Score range` (e.g. `52–71`) and `Gravity range` / `Schwerkraftspanne` (`0.8–1.4` / `0,8–1,4`) are text columns for the slim p5 table.
- Table `Sieve steps` (`Step order`, `Step`, `Schritt`, `Remaining`) is computed from the Planets rows and asserted against `n_gesamt, rest_nach_heiss, rest_nach_boden, rest_nach_sieb, n_rest, n_kandidat, n_shortlist`: 6,470 → 1,127 → 364 → 318 → 171 → 33 → 13.

## What is built (both languages, same layout, canvas 1280×720)

Every page has the same chrome:
- a top band with the title and subtitle, five page buttons (the current page is amber and has no action) and the source line;
- a 340 px text panel with the page title, the step buttons, an amber marker under the active step, the step headline and body (11.5 pt), and the footer note;
- the chart title and the chart area on the right.

| Page | Visuals by step (bookmark = step id, group = page id) |
|---|---|
| p1_catalog | Scatter Insolation × Radius, log/log, 6,047 exoplanets drawn. s1: one colour · s2: legend Discovery method · s3: Solar System overlay (white, labelled, German names in the German build). "less / more light" hints. KPIs: Planets, Planets in chart, Share excluded |
| p2_sieve | Scatter per state: s1 all reasons (6,047) · s2 without Too hot (735) · s3 without Too hot and No solid ground (200) · s4 not certainly excluded, legend Verdict (172 = 171 assessable + 1 not assessable). Right column: bars by "First certain exclusion reason" (all 6,470) and "Remaining after each step" (`Sieve steps`, sorted by step). 5 KPIs |
| p3_gravity | Scatter Mass × Gravity, log/log, filtered to `Gravity plausible` (1,374 exoplanets), with lines at 4 g (red, labelled) and 1 g. s1: Composition · s2: only "Certainly above 4 g" (149) · s3: Probably rocky (192, amber) plus a labelled overlay of Mercury, Venus, Earth and Mars. No KPI card; the chart uses the full height |
| p4_ranking | s1: scatter Chance × Quality of the 171 assessable planets, full size · s2: shorter scatter plus a labelled overlay of Kepler-452 b, Kepler-22 b and K2-18 b, with their table below at full width · s3 / s4: narrow scatter plus Top 12 bars by Score / Score without atmosphere |
| p5_shortlist | Page filters: Exoplanet and Shortlist group 1–4 (hidden). Tile slicers: Group (default "Shortlist", so the page opens with the 13), Distance class, Star class, Data basis. Scatter Distance (log) × Expected score by Shortlist group, labelled. Multi-row card: one card per planet (planet, distance, expected score, chance, gravity), sorted by score. Slim detail table (planet, star, distance, score range, gravity range, notes). KPIs: Planets, Nearest distance, Ø Expected score |

Step mechanics:
- Each step is a bookmark with the options **suppressData** + **applyOnlyToTargetVisuals**. The targets are only the visuals that change between steps. The bookmarks are grouped p1…p5.
- The first step is also the saved page state: the other steps' visuals have `isHidden: true`.
- Overlays (p1s3, p3s3, p4s2) share fixed axis ranges with the scatter below them, and neither shows a legend, so the plot areas line up.

Colours are the same on every page:

| Category | Colours |
|---|---|
| Sieve reasons | Too hot `#e66767`, No solid ground `#56b6a6`, Too cold `#3987e5`, star / several limits `#9b8fd6`, Not assessable `#6f6d68`, Not excluded `#f0b54a` |
| Verdict | Certainly excluded `#8c4a4a`, Unlikely `#c2831a`, Candidate `#f0b54a` |
| Composition | Gas or ice envelope `#56b6a6`, Probably rocky `#f0b54a`, Certainly above 4 g `#e66767` |
| Discovery method | Transit `#b9b7ae`, Radial velocity `#d98ad0`, Other `#6f6d68` |
| Solar System | white |

## Validation (latest run: 0 findings for SecondEarth and for ZweiteErde)

Each language has 178 files validated against the cached Microsoft schemas: 151 visual.json, 5 page.json, 16 bookmarks, bookmarks.json, pages.json, version.json, report.json, definition.pbir and .platform. The theme is validated against reportThemeSchema-2.150.

Structural checks:
- 316 bound field references checked against `modell_felder.json`;
- bookmark targets, visualContainers and groups;
- button targets;
- unique names;
- canvas bounds;
- overlaps in 21 visibility states;
- the base theme file is present.

**New this round: the formatting catalogue check.** Every object and property in `objects` and `visualContainerObjects` (2,472 per report) is looked up for its visual type in Microsoft's reportThemeSchema, which lists the formatting objects of each visual type. Enum values are checked too. Only slicer `general.filter` and textbox `general.paragraphs` are exempt (state, not formatting). This check found the two errors from the review: `axisScale` does not exist, and `position: 'behind'` is not in `['back','front']`. A negative test with those errors, an unknown object and a missing base theme produced 4 findings.

`wireframe.py` (both languages, all 21 states):
- no overflowing text, no overlap, no button text too wide, no font below 8 pt;
- the only remaining note is "edges differ" on p2. The two stacked bar charts beside the scatter share the outer top and bottom edges by design.

Two consecutive full builds (models and reports, both languages) are byte-identical.

## Evidence per feature

D = seen in PBIR written by Power BI Desktop (fabric-apps-demo reports).
T = Microsoft's reportThemeSchema-2.150 (the formatting objects and properties per visual type).
S = Microsoft PBIR schema.
X = public example files (data-goblin).
M = from memory; schema-valid but not seen on disk.

| Feature | Evidence | Not confirmed |
|---|---|---|
| Report skeleton, theme registration, base theme in `SharedResources/BaseThemes` | D | — |
| Bookmarks (visibility, options, groups), `isHidden` default state | D | — |
| Action buttons (bookmark and page navigation, text and fill states) | D | — |
| Textboxes, shapes (no `query`) | D | — |
| Visual-level and page filters: Categorical In / Not In, int64 literals | D | Boolean literal `true` (S) |
| Top 12 = Categorical In on `Rank` / `Rank without atmosphere` 1…12, sorted by value descending | D | — |
| Log axes `categoryAxis/valueAxis.logAxisScale = true` | T | not seen in a Desktop file |
| Reference lines `y1AxisReferenceLine` (value, style, `position` back/front, data label) | T | rendering in Desktop |
| Scatter roles Category / X / Y / Series / Tooltips | X | no Desktop scatter on disk |
| Scatter formatting (bubbles, categoryLabels, legend, axis start/end/titles) | T + X | — |
| Per-category colours (`dataPoint` selector `scopeId` Comparison) | M + S | **yes** |
| Data volume | `query.options.allowOverlappingPointsSample` (S; also a T `general` property) | whether Desktop shows all ~6,000 points; T also lists `general.dataVolume` (integer, meaning not documented, not set) |
| Bar chart, table, card, slicer (tiles, header text, default selection) | D + T | — |
| `multiRowCard` with role `Values` | T (objects `card`, `cardTitle`, `dataLabels`, `categoryLabels`) | **role name** (no Desktop file, not in any schema) |
| Display-name overrides (`projection.displayName`) | X + S | — |

## In Power BI Desktop

1. **Open the .pbip, then press Start → Aktualisieren (Refresh) once.** The data is embedded in the M queries and there is no cache.
2. **Log axes** on p1–p3 and the p5 distance axis. If they are linear, set Format → X/Y axis → Scale type = Log once, save, and compare the property Desktop writes with `logAxisScale` in `Builder.axis`.
3. **Reference lines on p3** at 4 g (red, labelled "4 g limit" / "4-g-Grenze") and 1 g (faint, behind the points).
4. **p5 multi-row card.** It should show one card per planet, sorted by expected score. If it stays empty, the role name is wrong. Remove it and drag Planet, Distance ly, Score, Chance and Gravity into a new multi-row card. Everything else on the page works without it.
5. **Category colours** on all charts. If a series keeps the default colour, set one by hand, save, and copy the selector into `pbir_lib.category_selector`.
6. **Bookmarks.** Click every step: the visuals and the amber marker should switch, data and slicer selections should stay, and each page should open in step 1.
7. **Scatter data volume on p1/p2** (about 6,000 points). The JSON sets `allowOverlappingPointsSample` = true (high-density sampling). If Desktop still thins out the points, raise the data-point limit to 10,000 under Format → General → Data volume (or High-density sampling), on all p1/p2 scatters.
8. **Overlays** (p1s3, p3s3, p4s2): the white labelled points must sit exactly on the points below. Note that the upper visual takes the mouse, so there are no tooltips on the lower one in those steps.
9. **p5** opens with the slicer on "Shortlist" and 13 planets; the KPI "Planets" shows 13.

**Expected measure values** (no filter, check against the cards or a quick table):

| Measure | Value |
|---|---|
| Planets | 6,470 |
| Certainly excluded | 6,152 |
| Not assessable | 147 |
| Unlikely | 138 |
| Candidates | 33 |
| Still in the race | 171 |
| Shortlisted | 13 |
| Share excluded | 95 % |
| Candidates strict | 23 |
| Candidates generous | 51 |
| Nearest distance ly | 4.2 |
| Measured gravity | 1,374 |
| Planets in chart | 6,047 |

**Can only be checked in Desktop:**
- log axes;
- reference lines;
- the multiRowCard role;
- per-category colour selectors;
- bookmark behaviour;
- the scatter data volume.

## Contest-rule assumptions

The rules page could not be fetched, so these assumptions are conservative:
- native visuals only (no custom, Deneb, R or Python visuals);
- at most 5 pages;
- bookmarks allowed (confirmed by the user);
- 1280×720 desktop canvas.

The report uses only native visual types: scatterChart, barChart, tableEx, card, multiRowCard, slicer, textbox, shape, actionButton.
