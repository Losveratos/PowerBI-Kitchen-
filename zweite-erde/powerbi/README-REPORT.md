# Report half: "Find Us a Second Earth" (PBIP / PBIR)

A five-page report driven by bookmarks. It retells `zweite-erde-story.html` for the Power BI Dataviz World Champs.
The report folder is **generated**. Do not edit files in `<name>.Report/` by hand: change `build_report.py` and build again.

## Build and check

```bash
# model + .pbip (other agent's script; deterministic)
python3 -I zweite-erde/powerbi/model_build.py --out zweite-erde/powerbi/ZweiteErde --name ZweiteErde
# report (replaces <out>/<name>.Report completely)
python3 -I zweite-erde/powerbi/build_report.py --lang en --out zweite-erde/powerbi/SecondEarth --name SecondEarth
python3 -I zweite-erde/powerbi/build_report.py --lang de --out zweite-erde/powerbi/ZweiteErde --name ZweiteErde
# offline validation (needs: pip install jsonschema); exit code 1 on any finding
python3 -I zweite-erde/powerbi/validate_pbir.py zweite-erde/powerbi/SecondEarth/SecondEarth.Report \
                                                zweite-erde/powerbi/ZweiteErde/ZweiteErde.Report
python3 -I zweite-erde/powerbi/validate_pbir.py --fetch     # refresh schemas/ from Microsoft
```

Optional: `--base-theme <path>/Fluent2-CY26SU05.json` copies a base theme file into `StaticResources/SharedResources/BaseThemes/`. Take the file from any PBIP that Desktop saved. See Desktop check 1.

| File | Role |
|---|---|
| `pbir_lib.py` | Writes visuals, pages, bookmarks, filters, `report.json` and the theme registration. No dependencies. |
| `build_report.py` | The storyboard as code. Inputs: `modell_felder.json` (the build fails on unknown fields), `texte.json` (every on-screen string comes from it; the build fails on a missing key), `../data/story_data.json` → `zahlen` (the build fails on unknown placeholders; `en` converts `6.470`→`6,470` and `4,2`→`4.2`), and the category values per language from `model_build.py` (read with `ast`, not imported). |
| `validate_pbir.py` | Runs the schema validation and the structural checks below. |
| `schemas/` | Microsoft JSON schemas (with all `$ref`s) and `reportThemeSchema-2.150.json`. |

## What is built (both languages, same layout, canvas 1280×720)

Every page has the same chrome:
- a top band with the title and subtitle, five page buttons (the current page is amber and has no action) and the source line;
- a 340 px text panel with the page title, the step buttons, an amber marker under the active step, the step headline and body, and the footer note;
- the chart title and the chart area on the right;
- KPI cards at the bottom.

| Page | Visuals by step (bookmark = step id, group = page id) |
|---|---|
| p1_catalog | s1: scatter Insolation × Radius (log/log), one colour · s2: legend Discovery method · s3: legend Group, Solar System included, plus an overlaid scatter of the 8 Solar System planets (white, larger, data labels). "← less light / more light →" labels under the X axis. KPIs: Planets, Planets in chart, Share excluded |
| p2_sieve | four scatters (legend Exclusion reason; without "Too hot"; without "Too hot" and "No solid ground"; only "Not excluded" with legend Verdict). A bar chart of Planets by Exclusion reason is shown in every step. Method note. 5 KPIs |
| p3_gravity | scatter Mass × Gravity (log/log), filtered to Gravity measured, with constant lines at 4 g (red, labelled) and 1 g (faint). s1: Composition · s2: only "Certainly above 4 g" · s3: only "Probably rocky" with legend Group (includes Mercury, Venus, Earth and Mars). KPI: Measured gravity |
| p4_ranking | s1: scatter Chance × Quality, full width · s2: narrower scatter + table of Kepler-452 b, Kepler-22 b and K2-18 b · s3: narrower scatter + bar chart of the top 12 by Score · s4: same by Score without atmosphere. Top 12 = visual filter `Rank` (or `Rank without atmosphere`) in 1…12, sorted by the value descending |
| p5_shortlist | page filters Group = Exoplanet and Tier order ∈ {1,2,3} (hidden). Four tile slicers (Tier with default "A · Core", Distance class, Star class, Gravity measured), a list table, a detail table (15 columns, sorted by Score), 3 KPIs. s1/s2 change only the text |

Step mechanics:
- Each step is a bookmark with the options **suppressData** + **applyOnlyToTargetVisuals**. The targets are only the visuals that change between steps (charts, step text, step marker).
- The bookmarks are grouped p1…p5 in `bookmarks.json`.
- The first step is also the saved page state: the other steps' visuals have `isHidden: true`.

Colours are set per category value on every chart, in the label column of the report language. They match the web story. The theme `<name>Theme.json` is registered as a custom theme. It holds the page background `#0d0d0d`, the panels, Segoe UI and the data colours.

German build:
- It binds the German label columns (`Ausschlussgrund`, `Urteil`, …).
- Colour selectors and the slicer default use the German values.
- Value fields get German display names from `texte.json` labels through `projection.displayName`.
- Planet names come from `Planet DE` (German Solar System names: Merkur, Erde, Neptun …). The English build binds `Planet`.
- Visual-level filters always use the English identity columns. They are hidden and locked in view mode.

## Validation (latest run, both folders, 0 findings each)

148 visual.json, 5 page.json, 16 bookmark files, bookmarks.json, pages.json, version.json, report.json, definition.pbir and .platform are validated against the cached schemas. The registered theme is validated against reportThemeSchema-2.150. Structural checks:
- 275 bound field references resolved against `modell_felder.json`;
- bookmark targets, visualContainers and groups;
- button targets;
- unique names, with folder name = object name;
- canvas bounds;
- overlap of visible visuals in 21 visibility states (each page's saved state plus 16 bookmarks).

A negative test passed: deliberately broken copies produced the expected findings (schema, unknown field, missing bookmark, overlap, off-canvas).

## Evidence per feature

D = seen in PBIR written by Power BI Desktop (fabric-apps-demo reports: Vertriebscontrolling, ChartKitchen Demo).
R = this repo's writer (`mockup_to_pbir.py`, VERIFIZIERT notes).
X = public example files (data-goblin `pbir-format/examples`, the origin of this repo's snippets).
S = Microsoft schema only.
M = from memory of Desktop output; schema-valid, not seen on disk.

| Feature | Evidence | Not confirmed |
|---|---|---|
| Report skeleton, `.platform`, `definition.pbir`, versions | D | — |
| Theme registration (`customTheme` type RegisteredResources + package item `CustomTheme`, file in `StaticResources/RegisteredResources`) | D | — |
| Base theme file `SharedResources/BaseThemes/Fluent2-CY26SU05.json` | D: Desktop writes it | Not shipped here (see check 1) |
| Bookmarks: visibility (`display.mode: hidden`), options, `version 1.11`, groups | D | — |
| Saved default state via `isHidden` | D + S | — |
| Action buttons: text in `text.default`, fill default/hover, `visualLink` Bookmark / PageNavigation | D + R | — |
| Bookmark navigator | — | Not used (no Desktop sample); action buttons + marker instead |
| Page navigator | D (`pageNavigator` exists) | Not used: its selected-state formatting is not confirmed; action buttons instead |
| Textbox paragraphs / textRuns (color, fontSize pt, fontWeight, fontFamily) | D | — |
| Shapes (rectangle, fill default) | D | — |
| Visual-level filters: Categorical In / Not In, page filters | D | Boolean literal `true` filter (S) |
| `isHiddenInViewMode` / `isLockedInViewMode` | X + S | not in the Desktop corpus |
| Top 12 on p4 bars: Categorical In on the precomputed `Rank` / `Rank without atmosphere` columns (int64 literals `1L`…`12L`), sort by value descending | D (Categorical In, int64 literals, sortDefinition) | — (no TopN filter used) |
| Scatter roles Category / X / Y / Series / Tooltips | X | no Desktop scatter on disk |
| Scatter axis titles, start/end, legend position, bubbleSize, categoryLabels | X | — |
| Log axes (`axisScale: 'log'`) | M | **yes** |
| Axis reversal | — | not built; labels "less / more light" instead |
| Data-point limit | S: `query.options.allowOverlappingPointsSample` | whether this is the High-density setting; no explicit point-limit property |
| Per-category colours (`dataPoint` selector `scopeId` Comparison) | M + S | **yes** |
| Constant lines (`y1AxisReferenceLine`, selector id) | X for `xAxisReferenceLine` on a scatter; M for Y | **yes** (object name for Y on scatter) |
| Bar chart (`barChart`, Category/Y, sort, labels, dataPoint) | D | — |
| Table (`tableEx` Values, columnHeaders, values secondary colours, grid) | D | `fontColorPrimary`/`backColorPrimary`, `gridVertical` (M) |
| Card (`card` Values) | D | `labels` / `categoryLabels` formatting (X) |
| New card visual / multi-row card | — | not used; list table instead |
| Slicer tiles (`data.mode Basic` + `general.orientation 1D`), header text, items, default selection (`general.filter`) | D | — |
| Display-name overrides (`projection.displayName`) | X + S | — |

## Checklist in Power BI Desktop (highest risk first)

1. **Open the .pbip.** Check whether Desktop accepts a reference to the base theme Fluent2-CY26SU05 when the file is missing. If it complains, build with `--base-theme <Fluent2-CY26SU05.json>`.
2. **Log axes on all scatters (p1–p3).** If the axes are linear, set Format → X/Y axis → Scale type = Log once, save, and copy the property name Desktop writes into `Builder.axis`.
3. **Category colours.** Check them on p1s2, p2 (scatter and bar), p3 and p4. If a series has the default colour, the selector form is off: set one colour by hand, save, and copy the selector into `pbir_lib.category_selector`.
4. **p4 bars.** Each should show 12 planets, sorted from the highest value down. (The filter is a rank filter; checked offline: ranks 1–12 are exactly the top 12 of each score.)
5. **p3 constant lines at 4 g and 1 g, with the "4 g limit" label.**
6. **p1s3 overlay.** The 8 white Solar System points must sit on the same axes as the grey catalog points. Both use fixed axis ranges and have no legend.
7. **Step buttons.** Click every step and check that the visuals and the amber marker switch, and that data and slicer selections are untouched. Also check that the page looks like step 1 when it opens.
8. **Scatters with about 6,000 points.** Format → General → Data volume or High-density sampling: confirm all points are shown, or raise the limit.
9. **KPI cards and table colours** on the dark background (value colour, category label, header and row colours).
10. **p5 slicers.** Tier should open with A pre-selected. The tile layout should fit 214 px. The boolean slicer shows True/False.

## Contest-rule assumptions

The rules page could not be fetched, so these assumptions are conservative:
- native visuals only (no custom, Deneb, R or Python visuals);
- at most 5 pages;
- bookmarks allowed (confirmed by the user);
- 1280×720 desktop canvas.

The report uses only native visual types: scatterChart, barChart, tableEx, card, slicer, textbox, shape, actionButton.

## Known gaps

- Every on-screen string now comes from `texte.json`. The label keys added for the report are: `col_insolation`, `col_radius`, `col_mass`, `col_quality`, `col_score_min`/`max`, `col_gravity_low`/`high`, `col_chance_strict`/`generous`, `col_verdict`, `kpi_in_chart`, `kpi_share_excluded`, `kpi_cand_strict`/`generous`, `kpi_avg_score`, `line_1g`, `hint_less_light`, `hint_more_light`. Existing texts were not changed.
- The catalog count in the texts (`n_im_bild_log`, 6,047) matches the model's measure "Planets in chart".
