# ChartKitchen byDatenWG — Documentation

> Markdown version of [chartkitchen-doku_en.html](../chartkitchen-doku_en.html) · https://datenwgknowledgekitchen.com/chartkitchen-doku_en.html · generated with scripts/build_md.py — if the two differ, the HTML version prevails.

Power BI visual · End-user documentation

An IBCS-inspired chart deck for Power BI: 14 chart modes in a single visual, with a consistent scenario notation (AC filled, PY grey, PL outlined, FC hatched) and variances built in throughout. This documentation takes you from import through the 14 modes and the key features to the complete settings reference.

Version · **1.63.0.0** · As of · **2026-12-22** · IBCS-inspired

## Contents

1. [What is ChartKitchen?](#intro)
2. [The product family](#family)
3. [The start hub](#hub)
4. [Quick start](#quickstart)
5. [The 14 modes](#modes)
6. [ChartKitchen in action](#inaction)
7. [Features in detail](#features)
8. [Settings reference](#settings)
9. [FAQ & troubleshooting](#faq)

## 01 · What is ChartKitchen?

**ChartKitchen byDatenWG** is a single Power BI custom visual that unifies 14 chart modes — from columns, bars and lines through waterfall and bridge layouts to an IBCS table (with a matrix variant), KPI cards, a full P&L statement and a scatter/bubble plot for correlations. Instead of picking a different visual for every question, you switch the orientation and keep the same notation, colours and scaling logic. For the income statement in depth there is the sister visual [P&L Statement byDatenWG](../pnl-doku_en.html) — same notation, same start hub; chapter 02 “The product family” shows how the two work together.

The design is inspired by the **IBCS® principles** (International Business Communication Standards): one consistent scenario notation — **AC** (actual) filled, **PY** (prior year) grey, **PL** (plan) outlined, **FC** (forecast) hatched — and variances that are always present: absolute and relative variance panels appear automatically next to or above the base chart. Every chart reads by the same rules, whichever mode you choose.

This guide describes the state of version **1.63.0.0**. The count matches the visual itself: 14 chart types (since 1.55 with “Stock & flow”) — the matrix is not a separate type but the table with the column role filled; it still gets its own card in chapter 05. New since 1.48: the start hub for getting started (chapter 03), the chart templates C01–C13, loading up to 30,000 rows, bookmarks that restore the selection, locked instead of silent chips, selectable empty states and real high contrast (chapter 07). Since 1.52 the visual scales according to IBCS 2.0 / ISO 24896 (chapter 07, “Scaling according to IBCS 2.0 / ISO 24896”). New in 1.53: row structure as a data contract via [rowType tokens](#rowtype), negative values in both bridges (chapter 05) and a tested [export layout](#export) with honest limits in the Power BI service (chapter 07). New in 1.54: six more chart templates C14 to C19 (bar tables vs. plan, horizontal category bridge, variance scatter, columns with year column), the year column on its own scale, sorting by |Δ|, Δ, Δ % or AC with a fixed rest row, the scenario notation in stacks and the ellipse highlight (chapter 07). New in 1.55: the chart type [“Stock & flow (time)”](#stockflow) with template C20 for cash, headcount and inventory (chapter 07). New in 1.56: [stack blocks with subtotals](#stackblocks), the [variance panel alone in small multiples](#varianceonly), aggregation over time and YTD for [stock and flow](#stockflow), the stacked area with template C07, the [cumulated line with the rolling year, month columns and gap markers](#cumline) with template C21 and the [series lines with an index](#serieslines) with template C22 (chapter 07). New in 1.57: the [Marimekko](#marimekko) with template C25 and the [scatter time path with ratio rays](#scatterpath) with template C23 and the [bubbles with a share sector and a total bubble](#bubbleshare) with template C24 (chapter 07). New in 1.58: [pin heads in scenario notation](#pinheads) with a fine FC hatch, the [variance axis of the table by basis](#tableaxis), [leaner titles](#paneltitles) on scatter and stacked charts, the [rounded zero](#roundedzero) without a sign in every template and a calm grid for the [KPI cards](#cards158) (chapter 07). New in 1.59: the [ellipse on single elements](#ellipsetarget) with the setting “Ellipse around” and addresses such as “Dec@Software”, “South|Jun” or “Σ” (chapter 07). New in 1.60: a common scale with [scale maximum minimum and scale measure](#scalesync), [scaling commas in the format string and “Decimals as in the format”](#formatcommas), the [cap at 5,000 categories](#drawcap), new options for [small multiples](#multiples160), [stacks](#stack160) and [line, scatter time path and year column](#lines160), the title line “who” ([reporting unit](#titlefoot)) and [calmer KPI cards](#cards160). Cards and chart types no longer carry IBCS in their names ([chapter 08](#names160)). New in 1.61: [colors for neutral, green/red and B/W print, number and time style, outlier capping, a title package, narrow ratio elements, a CAGR arrow, an average line, source and adjustment](#welle161). New in 1.63: the Δ pins point the right way in small tiles too, the variance bridge adds up with new and discontinued categories, actual and forecast in the same month are right for costs as well, and large matrices with a Σ row draw much faster. New in 1.62: tooltips give the exact number in the format of the measure, and a selection without rows shows [“No data for the current selection”](#hub).

## 02 · The product family

ChartKitchen and P&L Statement are two visuals from one kitchen: the same scenario notation, the same handling, the same start hub. They do not compete, they complement each other — ChartKitchen covers the **breadth** of chart forms, P&L Statement the **depth** of the income statement.

### Which visual for what?

Breadth · 14 chart modes

#### ChartKitchen byDatenWG

One visual for every question about trend, structure and correlation — “How is … developing?”, “Who drives …?”.

- **Time series:** columns and line, the integrated bridge PY → AC across the months, hatched forecast, YTD at a click.
- **Structures:** bars, category bridge, Pareto, dumbbell and slope, plus the IBCS table and matrix.
- **Scatter & bubble:** two measures against each other, with quadrants, trend line, movement arrows and play mode.
- **KPI cards:** monitoring tiles with status light, bullet against a benchmark and trend sparkline.
- **Small multiples:** one tile per region or product, all on the same scale, with Σ and top-N tiles.

✓ This documentation

Depth · tables & statements

#### P&L Statement byDatenWG

The income statement row by row — “What is in the P&L, and why does it deviate?”.

- **Mega table:** the IBCS table templates T01–T04 plus 12A, 12G and 12H — value cascades, Δ waterfalls, pins, thresholds.
- **Formula engine:** hierarchy, subtotals, formula and margin rows straight from the account dimension (level columns or parent-child).
- **Value driver tree:** the formula graph as a DuPont tree with mini charts on every card and a tile zoom per node.
- **Period blocks:** month · YTD · FY outlook side by side; readers switch columns, reference and unit in the toolbar.
- **Structure bars & row waterfall:** the same P&L rows as size bars or as a cascade with result anchors.

[Go to the P&L docs →](../pnl-doku_en.html#family)

> **A typical report page uses both side by side** — the P&L from P&L Statement on the left, ChartKitchen with the monthly trend, a driver bridge or KPI cards on the right. With `fixedMax` they share the scale: enter the same amount in ChartKitchen under *Scale & reference line → Scale minimum maximum* and in P&L Statement under *Numbers → Scale minimum-maximum (values)* — equal amounts then give bars of equal length (IBCS: identical scales).

### Shared handling

If you can operate one of the two visuals, you can operate the other: getting started, templates and rendering follow one shared specification. The table lists what is the same and where it sits in each visual.

| Shared | ChartKitchen | P&L Statement |
| --- | --- | --- |
| **Start hub** 🚀 Get started plus four buttons: tour · template gallery · demo · explain fields — edit mode only. | Tour with 11 cards, demo = gallery of the 14 chart types, field guide with all 21 roles. | Tour with 7 cards (real mini renderings), demo = example P&L, field guide with all 20 roles. |
| **Templates as presets** Gallery by purpose; one click sets every switch, afterwards everything is free. “↺ Back to template” restores the template state. | 24 chart templates C01–C25 (without C11) in five groups; ↺ at the bottom left of the chart. | 19 templates T01A–12H plus T05A balance sheet/T05B cash flow and the classic table in five groups; ↺ next to the template dropdown. |
| **Font size HD · Full HD · UHD** Bar at the bottom of every hub page, with “📖 Open docs” on the right. | Saves *Data labels → Size preset* (in the format pane HD · Full HD · UHD; ×1 · ×1.5 · ×2). | Saves *Style → Font size preset* (HD · Full HD · UHD; ×1 · ×1.25 · ×1.6). |
| **Scenario notation, teal by default** AC filled, PY grey, PL outlined, FC hatched; favourable variances teal instead of green — readable with red–green colour-vision deficiency. | Teal #1E8F9E · red #D64541; colour preset blue/orange. | Teal #0E8585 · red #E02B1D; presets IBCS green and blue/orange. |
| **Four languages** German, English, Spanish, Japanese — follows the report language, in the hub too. | Format pane, chart texts and hub. | Format pane, toolbar, statement and hub. |
| **Dark mode & high contrast** “Auto” detects dark report themes; in high contrast, patterns instead of colours carry the message. | *Colors → Appearance*. | *Style → Appearance*. |
| **Keyboard** Every button via Tab, Enter or Space triggers, Esc goes back one level or closes. | Tour: ‹ ›, arrow keys, Home/End. | Hub: digits 1–4 open the buttons; tour: ‹ › and arrow keys. |
| **Reader landing** Without data, readers and exports see a calm card without buttons; the author's own empty-state text wins. | Since 1.51.1. | Since 1.4.1. |

## 03 · The start hub

Drag ChartKitchen onto a report page without fields and you do not get an error message but the **start hub** (since 1.50, polished for controller self-service in 1.51 and 1.51.1). It is an author's tool: it appears in edit mode only, while no data is displayed — or on demand via ☰ Start. Readers and exports never see it, and nothing of the navigation inside the hub is saved in the report.

### The start page: get started and four buttons

At the top sit the product name and the line “Start — pick what you want to do first”, below it the full-width teal button **🚀 Get started** and four large entry tiles:

- **What can the visual do?** — a feature tour in 11 cards with mini previews: the 14 chart modes in four groups (time series, structure, bridges & P&L, analysis), variance panels, small multiples, comments, dark mode & high contrast, play & animation, YTD/materiality/exceptions, and templates & Smart-Start. Page with ‹ ›, the arrow keys or Home/End; “Open templates →” jumps to the gallery, the last card leads home with “← Back to start”.
- **Templates** — the template gallery by purpose (see below).
- **View demo** — the gallery of all 14 chart types with mini previews and the fields each mode needs; a click picks the mode. Up to 1.49 this was the landing page.
- **Explain fields** — all 21 data roles in four sections (required & axis · scenarios · breakdown · special), each with a short purpose and ✓ once bound. Plus two premise boxes: *Scenario notation* (AC filled · PY grey · PL outlined · FC hatched, good/bad) and *time vs. structure* (“time runs horizontally, structure vertically”). Whatever does not fit on one page pages with ‹ n / N ›.

Every sub-page carries the **“← Back”** pill at the top left; Esc goes back as well. Every button is reachable with Tab and triggers with Enter or Space. Dark mode and high contrast apply in the hub too.

### The template gallery by purpose

The 19 chart templates (chapter 07) appear as tiles with a preview in five groups. Every tile names its purpose in finance language, with a benefit line below; the C number sits as a small badge in the preview. Groups that fit side by side share a row; with little space the gallery pages row by row.

| Group | Template | Tile title | Benefit line |
| --- | --- | --- | --- |
| **Time series** | C01 | Stacked columns by segment | Revenue mix per month |
|  | C07 | Stacked area over time | Mix of segments with the total line |
|  | C03 | Columns with prior-year variance | Monthly report AC vs. PY |
|  | C19 | Columns vs. plan + year | Months AC/FC vs. PL, year on own scale |
|  | C05 | Integrated year bridge | PY → AC/FC across the months |
|  | C08 | Line for long series | Weekly or daily trend vs. PY |
|  | C20 | Stock and flow | Cash, headcount or inventory over time |
| **Structure** | C02 | Stacked bars by segment | Cost structure per unit |
|  | C04 | Bars with plan variance | Regions or products AC vs. PL |
|  | C06 | Driver bridge by category | Which units explain ΔPY? |
|  | C17 | Horizontal driver bridge | Many units: PY → AC per row |
| **Rankings vs. plan** | C14 | Bar table sorted by ΔPL | Who is furthest above plan? |
|  | C15 | Bar table sorted by ΔPL % | Relative ranking vs. plan |
|  | C16 | Bar table sorted by AC | Top units, plan alongside |
| **Correlation** | C09 | Scatter with quadrants | Revenue vs. margin per customer |
|  | C10 | Bubble chart | Plus volume as bubble size |
|  | C18 | Variance scatter | ΔPY % against ΔPL % per product |
| **Bridges & multiples** | C12 | Waterfall / P&L bridge | Revenue → EBIT step by step |
|  | C13 | Small multiples | One chart per region, same scale |

- **Click = apply.** The tile writes the same as the dropdown in the format pane — the template and all its settings in one save. The active template carries “✓ active” and a strong border; clicking it again applies it once more.
- **Without fields** the choice is saved (“✓ C03 saved — becomes active as soon as fields are bound”) and takes effect on binding. If a template needs another field (stack series, bubble size, small multiples), the tile names it.
- **In the overlay** (via ☰ Start) a click applies the template and closes the overlay so you see the result right away.

### 🚀 Get started — the first three minutes

The highlighted button opens a guided checklist. The ticks follow live; none of it is saved.

1. **Bind fields** — ✓ per role: Actual (AC) is required, category, previous year (PY) and plan (PL) are recommended; a hint shows where the field wells are.
2. **Pick a template** — jump into the template gallery; ✓ once a template is set.
3. **Fine-tune** — comparison & variance, ChartKitchen title and size preset.

### The bottom bar: font size and docs

Every hub page — start, get started, tour, templates, demo, fields — ends in the same bar:

- **Aa · HD · Full HD · UHD** — three pills, the active one filled teal, next to them the hint “Font size — HD for laptops · Full HD for monitors · UHD for projectors & 4K”. A click saves the size preset at once (HD ×1, Full HD ×1.5, UHD ×2) and redraws the hub in the new size; in the overlay the chart appears in the new size when you close it.
- **📖 Open docs** — an outlined pill on the right: opens this page in the browser, the German version for a German report language, otherwise the English one. Since 1.60 you can hide the button in the Empty state card with “Docs button in the start hub”.
- Below, centred, the signature “made by Daten-WG”.

### With data: ☰ Start and ↺ Back to template

- **☰ Start** sits at the bottom left above the finished chart in edit mode — subtle at half opacity, fully visible on hover or Tab focus. If chart text lies underneath (for example the first axis label), the chip bar moves up one step. The button opens the same hub as an overlay; the chart is only hidden underneath, “✕ Close” or Esc shows it exactly as before.
- **↺ Back to template** appears next to it as soon as a template is set and one of its settings deviates. A click restores the template state; every other setting stays. To keep your changes, set the template to “Off” in the format pane.

### What readers see

Readers in reading view and exports (PDF, PowerPoint, subscriptions) see neither the hub nor the chips nor the bar. If the visual has no data for them, it shows a **calm landing card** since 1.51.1: the product name, below it “This visual has no data yet — fields are bound in edit mode.” and three static mini schematics — no buttons, no pills, no docs link. If you have set your own title or text in the *Empty state* card, they take its place (then without schematics). The same rule applies in the sister visual P&L Statement.

If fields are bound but the selection returns no rows (a filter or slicer without a match), the visual shows only the sentence **“No data for the current selection”** since 1.62, in reading view and in edit mode, without the hub, the gallery or the schematics. Your own title or text from the *Empty state* card still takes precedence. Since 1.62 tooltips and screen readers give values in the format of the measure, without the unit of the labels: “0.8M” twice becomes 820,000 and 771,000.

> You can do without the hub: *Empty state → Empty state in edit mode* offers the demo gallery (behaviour up to 1.49), the field guide or your own message (chapter 07, “Empty state”). Visuals smaller than 300 × 220 px show the demo gallery instead of the hub even while editing. For PBIR authors: `emptyState.mode = "demo"` restores the old gallery.

## 04 · Quick start

### 1 · Import the visual

1. Download the file [`chartkitchen-byDatenWG-latest.pbiviz`](../downloads/chartkitchen-byDatenWG-latest.pbiviz) (extension `.pbiviz`) — the link always delivers the current version, at present 1.63.0.0.
2. In Power BI Desktop: in the *Visualizations* pane click *… (More options)* → *Import a visual from a file* and select the `.pbiviz`.
3. The ChartKitchen icon appears in the Visualizations pane. Drag it onto the report page.

### 2 · Minimal setup

1. Assign your axis to the **Category** role — a time axis (months, quarters) or a structure (regions, products, accounts).
2. Assign your main measure to the **Actual (AC)** role. With just these two fields the visual already draws labelled columns with a title and a Σ header.
3. While fields are missing, ChartKitchen shows the **start hub** in edit mode (chapter 03): “🚀 Get started” walks you through fields, template and fine-tuning with ticks, “Templates” sets a chart template in one click, “View demo” shows the tile gallery of every mode with the fields each one needs.

### Field roles

| Field role | Type | What for |
| --- | --- | --- |
| Category | Grouping | Time axis (months) or structure (e.g. countries, products). A second category forms a hierarchy in the table — since 1.47 it expands into the row tree automatically. Optional since 1.41: without a category the visual renders a single KPI tile titled with the AC measure's name. |
| Actual (AC) | Measure | The actual value — the main measure, drawn filled. Required. |
| Previous Year (PY) | Measure | Prior-year value, drawn grey. Basis for the ΔPY variance panels. |
| Plan / Budget (PL) | Measure | Plan or budget value, drawn as an outline. Basis for the ΔPL variance panels. |
| Forecast (FC) | Measure | Forecast value — drawn hatched automatically. |
| Benchmark (BM) | Measure | Reference value per category (e.g. market average, target) — shown as a tick marker; basis for the KPI-card status light and the bullet. |
| Prior-month FC (revision) | Measure | Forecast from the previous cycle — selectable as a variance basis (FC revision: what has shifted since the last forecast?). |
| Line (combo) | Measure | Second measure as a line over the columns (e.g. margin %) with its own axis on the right. Columns mode only. |
| Stack series (Stacked) | Grouping | When filled, columns/bars stack by this series (AC per series, with a legend and a total label). |
| Columns (matrix) | Grouping | Table only: pivots the values into column groups (e.g. quarter → month, max. 2 levels) — with a collapsible column hierarchy like the Power BI matrix. |
| Filter info (footer) | Measure | Text measure with the current filter context (e.g. via CONCATENATEX/SELECTEDVALUE) — shown as a second footer when the filter footer is on. |
| Comments | Measure | Text measure: categories with a comment get a numbered marker, the text appears in the tooltip and the comment list. |
| Small Multiples | Grouping | Splits the chart into small tiles per group — with identical scaling (IBCS small multiples). |
| Waterfall type (rowType) | Grouping | Row structure as tokens per row (waterfall, P&L statement, table): result row (`total`, formerly “sum”), movement (“delta”), margin row (`pct`) and flags such as `exclude`, `hide`, `davon`, `invert`, `emphasize`, `graphic` — combinable, e.g. `davon \| exclude`. Since 1.55 also `stock`, `inflow`, `outflow` for the [stock and flow mode](#stockflow). The same column feeds the [P&L Statement](../pnl-doku_en.html). Token table: [chapter 07](#rowtype). |
| Forecast flag (0=actual · 1=FC · 2=preliminary) | Grouping | Alternative to the FC measure: a 1/0 column — rows flagged 1 are drawn as forecast (hatched), the AC measure runs through. |
| X axis (scatter) | Measure | Scatter/bubble only (since 1.47): measure for the X axis — the Y axis stays AC. |
| X axis PY (scatter) | Measure | Scatter/bubble only, optional (since 1.48, max. 1 field): prior-year value for the X axis. With PY bound and movement arrows enabled the arrows show true 2D movement from (X PY, PY) to the AC position — without this field only the Y axis moves. |
| Bubble size | Measure | Scatter/bubble only, optional: scales the dot area proportionally to the value (3–22 px) — turning the scatter into a bubble chart. |
| Bubble size PY | Measure | Scatter/bubble only, optional (since 1.55, max. 1 field): previous-year value of the bubble size. With Previous Year (PY, Y position) and optionally “X axis PY” every category gets its own PY bubble in PY grey with its own size behind the AC bubble (portfolio sheet 10D); both years share one size scale. |
| Bubble share | Measure | Scatter/bubble with bubble size only, optional (since 1.57, max. 1 field): our part of each bubble, drawn as a sector from 12 o'clock clockwise (sheets 10E, 10G); as a value in the unit of the bubble size or as a ratio 0 to 1 (“Bubble share as”). |
| Trend (time) | Grouping | KPI cards only (since 1.47): a time field turns every card into a time series with a mini chart (sparkline or columns). Other modes ignore the role and re-aggregate the rows. |
| Scale maximum (measure) | Measure | Optional, since 1.60: one value for the whole visual (the largest value of the query is used), e.g. the largest value of all visuals on the page via `ALLSELECTED`. Acts like Scale minimum maximum and wins over the number in the format pane; the scale then follows the slicers. Bound but empty or not positive = automatic. See [Common scale](#scalesync). |
| Variance scale maximum (measure) | Measure | Optional, since 1.60: like Scale maximum, for the absolute variance panels; acts like Variance minimum maximum and wins over that number. |

![Demo gallery (in the start hub under “View demo”, the landing page up to 1.49): a tile overview of every mode with the fields each one needs — a click picks the mode.](../doku-assets/feature-landing.png)

### 3 · First comparison with PY

1. Add the matching measure to the **Previous Year (PY)** role. The variance panels *ΔPY absolute* and *ΔPY %* appear above the base chart immediately — green when better, red when worse.
2. For a plan comparison also bind **Plan / Budget (PL)**; under *Chart → Variance basis* you choose what the panels compute against (Auto uses PL, otherwise PY).
3. From here you change the mode under *Chart → Chart type* — since 1.45 the Chart card is the first card in the format pane. Everything that follows builds on that.
4. Shortcut: a chart template sets mode, basis and panels in one step — for example *C03 · Columns + variances (PY)* under Chart → Chart template, or with one click in the template gallery of the start hub.

## 05 · The 14 modes

ChartKitchen counts 14 chart types. The demo gallery in the start hub shows the following 13; the fourteenth, “Stock & flow (time)” (since 1.55), is described in the section [Stock and flow over time](#stockflow). The matrix is not a separate type but the table variant with the column role filled; it is described here as card 07b.

### 01 · Columns

![Columns (time series): AC against PY as overlaid columns, topped by the variance panels ΔPY absolute and ΔPY in percent.](../doku-assets/mode-columns.png)

![As it looks in Power BI Desktop: Columns mode with four stacked variance panels — ΔPL %, ΔPL, ΔPY % and ΔPY — above the AC columns; the forecast months from July on are hatched. Captured before 1.58.](../doku-assets/pbi/pbi-columns.png)

The default for time series: months or quarters as columns, AC filled, PY grey (or a triangle when PL is also bound). The variance panels ΔPY absolute and in percent sit above the columns. Use this mode when the time axis is manageable (up to about 24 points) and the deviation per period matters.

### 02 · Bars

![Bars (structure): products ranked by AC descending, with side ΔPY and ΔPY% panels for reading the deviations.](../doku-assets/mode-bars.png)

For structural comparisons without a time axis — products, regions, accounts. Categories appear as horizontal bars stacked top to bottom, sorted by AC descending by default, with ΔPY and ΔPY% panels on the side. Ideal when category names are long or there are many of them.

### 03 · Line

![Line (many data points): AC solid, PY thin and grey, plus a 6-period moving average for the trend.](../doku-assets/mode-line.png)

![As it looks in Power BI Desktop: Line mode across the fiscal year: AC solid, PL dashed and the forecast section set apart, topped by the ΔPL and ΔPL % panels per month. Captured before 1.58.](../doku-assets/pbi/pbi-line.png)

For long time series with many data points (weeks, days) where columns would get too dense. All absolute lines have the same weight: AC dark, PY light grey, PL hollow, only FC dashed; optionally a moving average over N periods for the trend. The focus is on the trajectory and turning points, not the single period.

### 04 · Waterfall

![Waterfall: P&L cascade from revenue to EBIT, subtotal rows as solid columns, delta rows as floating bridge segments.](../doku-assets/mode-waterfall.png)

The classic P&L cascade: via the “Waterfall type” role (sum/delta), subtotals are drawn as solid columns and movements as floating bridge segments — from revenue to EBIT. Also usable as a plain basis→AC bridge. Use it when a result is built additively from contributions.

### 05 · Integrated bridge

![Integrated bridge: PY total column on the left, ΔPY cascade with monthly columns, stacked AC+FC total column on the right.](../doku-assets/mode-intwaterfall.png)

The year bridge: the PY total column on the left, the ΔPY cascade across the months in the middle, the stacked AC+FC total column on the right. It answers “how do we get from last year to today?” over time. It needs PY or PL as a basis. **Negative values (since 1.53):** loss months hang below the zero line. If an anchor or a cascade level falls below zero (prior-year loss → profit, a cost series as negative amounts), the cascade gets its own visible zero line: the anchors stand as full bars upward or downward, the steps float at their true height — including a step that crosses zero (+2 → −5 → −3). The monthly columns then sit in a strip of their own below (split layout). “Shorten anchors” never cuts across zero; on all-negative bridges the cut is mirrored below the zero line.

### 06 · Category bridge

![Category bridge: PY row on top, each driver as an AC-PY bar plus cascade segment and ΔPY% pin, AC row as reconciliation at the bottom.](../doku-assets/mode-catbridge.png)

![As it looks in Power BI Desktop: Structure bridge by country: PL and PY reference rows on top, an AC bar per country, the ΔPL cascade with ΔPL % pins on the right and the AC total at the bottom.](../doku-assets/pbi/pbi-bridge-structure.png)

The driver bridge across categories: a PY row on top, each driver as an AC-PY bar plus a cascade segment and a ΔPY% pin, an AC reconciliation row at the bottom. You see at a glance which category drives the total variance. The biggest driver is flagged automatically with a note. Since 1.47 the orientation is selectable (Chart → Bridge): “Automatic”, “Bars” (as before) or “Columns” — a vertical column cascade from the PY anchor through the drivers to AC, with Δ% pins on top. **Negative values (since 1.53):** with all-negative totals (for example a cost series as negative amounts) the zero line sits on the right (bars) or at the top (columns), labels stay outside, colouring follows the sign logic and “Invert” works as usual. If the cascade runs through a row's own bars, that row shows bars on top and the step below instead of painted-over bars. With small multiples and “Same scale”, one negative tile sets the shared zero line for all tiles.

### 07 · Table

![Table: flat value table with AC-PY bars, a ΔPL bar column, ΔPL% pins and a Σ total row.](../doku-assets/mode-table.png)

![As it looks in Power BI Desktop: Table by country: AC-PY-PL bars per row, a dedicated ΔPL bar column, ΔPL % pins and the Σ total row at the bottom. Captured before 1.58.](../doku-assets/pbi/pbi-table.png)

The flat IBCS value table: an AC-PY bar per row, a Δbasis bar column, Δbasis% pins and a Σ total row. It combines numeric precision with in-cell IBCS graphics and is the basis for hierarchies, result/skip rows and the matrix. Ideal for board- and print-ready KPI sheets. Multiple category fields expand automatically into the row tree since 1.47 (toggle “Auto-expand hierarchy”, default on).

### 07b · Matrix

![Matrix: row categories against the Quarter→Month column hierarchy, collapsed to quarter blocks with Σ, ΔPY and ΔPY% on the right.](../doku-assets/mode-matrix.png)

![As it looks in Power BI Desktop: Matrix with the Category→Product hierarchy and four deviation columns at once — ΔPL, ΔPL %, ΔPY and ΔPY % — each with bars or pins, plus a Σ total.](../doku-assets/pbi/pbi-matrix-ytd.png)

The table variant with the column role filled (not a separate chart type): row categories against a column hierarchy (e.g. quarter → month, max. 2 levels), value and Δbasis per block, a frozen Σ block on the right. Column groups collapse and expand, wide matrices scroll horizontally. For KPIs across two dimensions at once.

### 08 · Pareto

![Pareto: AC columns descending with a cumulative percentage line and an 80% reference marker for ABC analysis.](../doku-assets/mode-pareto.png)

The ABC analysis: AC columns descending with a cumulative percentage line and an 80% reference marker. You immediately see which few categories make up the bulk. Use it for assortment, customer or root-cause analyses.

### 09 · Dumbbell

![Dumbbell: a PY and an AC dot per category, the coloured connector shows the direction and size of the change.](../doku-assets/mode-dumbbell.png)

![As it looks in Power BI Desktop: Dumbbell as small multiples per country: a PL and an AC dot per product, the connector showing the PL→AC change.](../doku-assets/pbi/pbi-dumbbell.png)

Before/after per category as a dot pair: a PY and an AC dot, the coloured connector shows the direction and size of the change. Calmer than two bar series when only two scenarios are compared. Needs AC and PY/PL per category.

### 10 · Slope

![Slope: rank shifts between two points in time, PY on the left and AC on the right, slope and colour per category.](../doku-assets/mode-slope.png)

![As it looks in Power BI Desktop: Slope mode per product: PY on the left, AC on the right, each line a country — slope and colour reveal risers and fallers at a glance.](../doku-assets/pbi/pbi-slope.png)

Rank shifts between two points in time: PY on the left, AC on the right, one line per category — slope and colour show risers and fallers. Ideal for telling the story of position changes in a ranking. Needs AC and PY/PL per category.

### 11 · KPI cards

![KPI cards: one tile per metric with the AC value, ΔPL and ΔPY rows plus a mini bridge PL→Δ→AC.](../doku-assets/mode-cards.png)

KPI tiles for monitoring: one card per metric with a large AC value, ΔPL and ΔPY rows and a mini bridge PL→Δ→AC. Optionally with a status light, background tint and a bullet against the benchmark. For overview pages and control-room walls. With a time field in the “Trend (time)” role every card becomes a time series — a sparkline with a PY ghost line or zero-based columns, card value “Last value” or “Sum” (since 1.47).

### 12 · P&L statement

![P&L statement: income statement with subtotal, delta and margin rows, PY/AC cascade columns and ΔPY plus ΔPY% pins.](../doku-assets/mode-pnl.png)

![As it looks in Power BI Desktop: P&L statement for two entities side by side: subtotal, delta and margin (pp) row types, the AC&FC cascade column plus ΔPY and ΔPY %.](../doku-assets/pbi/pbi-pnl.png)

The full P&L statement: an income statement with subtotal, delta and margin rows, PY/AC cascade columns and ΔPY plus ΔPY% pins. Levels (subtotals only / all line items) and views (AC / AC+FC / PL) toggle via buttons. The closing mode for formal reporting. Needs PY (or PL) as a reference.

### 13 · Scatter / bubble (correlation)

The correlation mode (new in 1.47): every category as a dot, Y axis = AC, X axis = the new “X axis (scatter)” role; with the “Bubble size” role filled it becomes a bubble chart (dot area proportional, 3–22 px). Quadrant lines can sit at the mean or median of both axes — set reference lines (including the new X reference line) override them. The axes show at most 5 round ticks with the unit in the axis title; labels avoid collisions automatically (emphasized categories before biggest bubbles before extreme points). An optional status coloring tints the dots by ΔPY/ΔPL including the materiality threshold. Emphasis (EMPHASIZE), FC hatching, comments, cross-filtering, dark mode and high contrast work as in the other modes.

Since 1.48 the mode has been extended substantially: a field in the small-multiples role now creates true scatter tiles with a shared X/Y scale — quadrant lines, reference lines and the bubble scale apply to all tiles alike; the Σ and top-N rest tiles are deliberately off in scatter (no sums over ratios). The point coloring “By group/series” uses six muted colors without red or green (those stay reserved for good/bad) and shows a legend on top — from the 7th group on with “+n more”. The new “X axis PY (scatter)” role turns the PY→AC movement arrows into true 2D movement. And play mode (Rosling animation) turns the category into a time axis: one dot per series per frame, the current period as a large watermark in the background, without playing the chart shows the last period — only for the single dot cloud, not with tiles. On top of that: a trend line with an R² label, a size legend, shapes per group, quadrant corner labels, fixable axes and log scales (settings reference, chapter 08).

Since 1.55 the mode covers the portfolio sheets 10A, 10B and 10D: the bubble-size value can sit inside the bubble (light or dark text by contrast; if it does not fit it follows the name, and names move above the bubble; without a name it stands alone next to the bubble). The largest radius is freely selectable (instead of a fixed 22 px, capped at a fifth of the shorter plot side), and so is the bubble opacity (100 % = opaque as in 10A). Large bubbles may reach past the axis but stay inside the visual: where a bubble would stick out, the plot area moves in. The six group colors can be set one by one, e.g. orange for new business units. The new role “Bubble size PY” draws a separate grey prior-year bubble with its own size behind the AC bubble, legend ● PY ● AC. “Highlight as color” fills highlighted units (e.g. acquisitions) in a chosen color instead of a ring, with its own legend entry. Recipe for 10A: template C10, series = business type, point color “By group/series”, quadrants off, size legend off, axes X 0 to 1 and Y 0 to 1.25, X reference line 0.5 (center line), bubble-size value on, max. radius 85, opacity 100, group color 2 orange; 10B the same with opacity 60; 10D with previous year, X axis PY and bubble size PY, single point color, size legend off, X reference line 0.5, highlight as color and opacity 85.

## 06 · ChartKitchen in action

The following captures come straight from Power BI Desktop, with sample data from a real report. The other figures in this documentation are produced by the same renderer — here you see the visual as it works together in day-to-day reporting.

![A complete report page: KPI cards, an AC/FC monthly bridge and a YTD bridge by product — every tile from the same visual, sharing one scenario notation. Captured before 1.58.](../doku-assets/pbi/pbi-demo-report.png)

![Integrated bridges per category on top, the same bridge as small multiples per country below — making each region's contribution to the total deviation comparable. Captured before 1.58.](../doku-assets/pbi/pbi-bridges-multiples.png)

![A freely chosen colour palette: the same integrated bridge with monthly columns in blue instead of the IBCS greys — scenario logic and the forecast hatching stay intact.](../doku-assets/pbi/pbi-custom-color.png)

![Bar comparison: a click marks and directly contrasts two countries, while the ΔPL and ΔPL % panels on the right keep the deviation in view.](../doku-assets/pbi/pbi-compare.png)

![Top N with a catch-all: a KPI-card bridge per country, the smaller drivers grouped into “Rest (4)” — the total stays complete.](../doku-assets/pbi/pbi-topn.png)

![Year-to-go view: the remaining-year requirement per country against plan and benchmark, with the PL→AC cascade on the right and the strongest and weakest driver in the message line.](../doku-assets/pbi/pbi-ytg.png)

## 07 · Features in detail

### Chart templates C01–C25

Since 1.49 ChartKitchen ships chart templates after the IBCS chart templates as **presets** — the same pattern as the table templates in the sister visual P&L Statement. A template is only a starting point: it sets chart type, variance basis, variance panels and the matching switches in one save; afterwards every setting is free to change.

1. Format pane → *Chart* → group *Chart type* → *Chart template* (first position of the Chart card, default “Off”) — or click a tile in the template gallery of the start hub (chapter 03).
2. If a setting of the template deviates afterwards, **“↺ Back to template”** appears at the bottom left in edit mode: a click restores the template state, every other setting stays.
3. To apply the same template again, click the active tile in the gallery — the dropdown in the format pane cannot report an entry that is already selected.
4. C11 (distribution) does not exist in the visual, so it is missing from the list. C07 (stacked area), C21 (cumulated line with R12), C22 (series lines with an index), C23 (scatter time path), C24 (bubbles with share) and C25 (Marimekko) are new since 1.56 and 1.57.

| Template | What it sets | Also bind |
| --- | --- | --- |
| C01 · Stacked columns | Columns, variance basis Auto, no variance panels | Stack series |
| C02 · Stacked bars | like C01, as bars | Stack series |
| C03 · Columns + variances (PY) | Columns, basis previous year, variance absolute and in % | Previous Year (PY) |
| C04 · Bars + variances (PL) | Bars, basis plan, variance absolute and in % | Plan (PL) |
| C05 · Integrated bridge | Integrated bridge, basis previous year, variance absolute and in % | Previous Year (PY) |
| C06 · Category bridge vertical | Category bridge as a column cascade, basis previous year | Previous Year (PY) |
| C07 · Stacked area (08A, since 1.56) | The column stack as an area with a total line, values in the areas and series names on the right, scenario labels | Stack series |
| C08 · Line | Line, basis Auto, absolute variance | — |
| C09 · Scatter | Scatter, quadrants at the mean, single colour | X axis (scatter) |
| C10 · Bubble | like C09, plus the size legend | X axis + bubble size |
| C12 · Waterfall / bridge | Waterfall, basis Auto, variance absolute and in % | Waterfall type recommended |
| C13 · Small multiples | Σ total tile and same scale; the chart type stays | Small Multiples |
| C14 · Bar table by ΔPL (sheet 04A) | Table vs. plan, variance absolute and in %, sorted by ΔPL descending, Σ row at the bottom as scenario legend (■ AC □ PL) with ΔPL bar and pin, no row lines | Plan (PL) |
| C15 · Bar table by ΔPL % (sheet 04B) | like C14, sorted by ΔPL % descending | Plan (PL) |
| C16 · Bar table by AC (sheet 04C) | like C14, sorted by AC descending (ranking) | Plan (PL) |
| C17 · Category bridge horizontal (sheet 06E) | Category bridge as a bar cascade, basis previous year, PY as a grey bar behind AC instead of a triangle, separator every 4 rows, no driver note | Previous Year (PY), plan optional |
| C18 · Variance scatter (sheet 10F) | Scatter without mean quadrants, axis cross at 0 (reference lines X and Y), colour per group, size legend | Actual (AC) = ΔPL % measure, X axis = ΔPY % measure, series, bubble size optional |
| C19 · Columns vs. plan with year column (sheet 03B) | Columns, basis plan, variance absolute and in %, year column AC + FC on its own scale with scale band, scenario labels at the columns | Plan (PL), forecast recommended |
| C20 · Stock and flow (sheets 08E to 08H, since 1.55) | Chart type “Stock & flow (time)” with net panel and area under the stock, scenario labels, no total header, highlight as ellipse | Stack series + waterfall type with stock / inflow / outflow |
| C21 · Cumulated line with R12 and month columns (sheet 07C, since 1.56) | Line, basis plan, cumulated YTD, rolling year (R12), month columns on the same scale, gap markers at the last actual month and at the year end, square markers, labels on the plan line, scenario labels, no Δ panels and no total header | Plan (PL); prior year (PY) or an R12 measure in the “Line” field for the R12 line |
| C22 · Series lines with an index (sheet 07A, since 1.56) | Line with one line per series, index (base = 100), values at group starts, greys, square markers; without Δ panels, total header and cumulated view | Stack series |
| C23 · Scatter time path (sheets 07D and 07E, since 1.57) | Scatter with a time path through the periods of each unit, period labels automatic, colour by group, without quadrants, trend, movement arrows and play; start-to-end variances and ratio rays are extra switches | X axis (scatter), stack series |
| C24 · Bubbles with share (sheets 10E, 10G, since 1.57) | Scatter with bubbles in a light tint and a sector for the part, total bubble per tile, colour per group, values in the bubbles, opaque, largest bubble up to 100 px, X reference at 1 | X axis, bubble size, bubble share |
| C25 · Marimekko (sheet 02F, since 1.57) | 100 % bars with the row thickness by row total, values in the segments, total and share columns, Σ row, sorted by total, series names at the stack | Stack series |

Since 1.54 switching templates cleans up: whatever the previous template set and the new one does not mention returns to its default (for example the reference lines of C18 when C09 is picked next). “Off” still changes nothing. Clicking a column header in C14 to C16 counts as a deviation; “↺ Back to template” restores the template’s sort.

> **Templates that change when re-applied (from 1.61):** C03 and C04 set “Cap variance outliers” to “Δ % pins”. C05, C06, C12 and C17 set “Same scale for bridges” in small multiples. A report that applied the template before 1.61 keeps its values and therefore gets no “↺ Back to template” chip; the new values apply once you re-apply the template.

> **Templates that change when re-applied (from 1.60):** C02 sets “Marks of highlighted rows” to “Arrow and share”, “Rest rows when sorted” to “On their rank” and “Rest rows italic” to “Name and numbers”. C13 sets “Variance tag” to “At the zero line”. C18 sets “Axes of the tiles” to “Shared per row and column”. C23 sets “Color of Δ X” to “Highlight color”. C24 sets shared axes and the total bubble “In front, translucent”. C25 sets “Rest rows italic” to “Name and numbers”. A report that applied the template before 1.60 keeps its values and therefore gets no “↺ Back to template” chip; the new values take effect once you apply the template again (click the active tile in the gallery).

For PBIR authors: set `chart.template` and the hidden property `chart.templateApplied` to the same value — otherwise the visual applies the template on its first render (details in the [AGENT-GUIDE](https://github.com/Losveratos/PowerBI-Kitchen-/blob/main/ibcsInspiredChartDeck/AGENT-GUIDE.md)).

### Scenarios, forecast hatching & benchmark

![Four scenarios: AC, PY, PL and FC in one chart, forecast hatched, benchmark markers as triangles and a target reference line.](../doku-assets/feature-scenarios.png)

1. Bind AC, PY, PL and FC to their field roles — all four appear in one chart.
2. FC is drawn hatched automatically. As an alternative to the FC measure you can bind a 1/0 column to the “Forecast flag” role.
3. With three scenarios (AC + PY + PL) IBCS shows PY as a grey triangle on the column. Turn it off under Chart → “PY as triangle”. In the integrated bridge (C05) PY is a grey column with only two scenarios (AC&FC + PY).
4. For a target value per category fill the Benchmark role — it appears as a tick marker (triangle).
5. For a fixed target or threshold line use Scale → Reference line (value + label) instead.

### Ellipse on single elements (since 1.59)

With the highlight style “Ellipse around the values”, ChartKitchen used to circle every number of a highlighted category. Since 1.59 you choose which number is meant, and you can address single elements directly: a stack segment, a tile, the year column or a ratio ray, like the circles on the IBCS sheets.

![Bar table C14 with ellipses around ΔPL only](../doku-assets/feature-ellipse-target.png)

*Template C14 (after IBCS sheet 04A) with “California, Texas” and the ellipse style: only ΔPL (+34, −4) is circled, not AC and ΔPL %.*

1. **Ellipse around** (Chart → Data & time, `chart.highlightTarget`, shown only with the ellipse style): “All numbers of the category” (default, as before), “Value”, “Variance Δ” or “Variance Δ %”. Value is the AC column in the table, the value label on columns and bars, the stack total in stacks, the point value on a line and the stock in stock and flow. Δ is the Δ column or Δ panel of the first basis, the gap marker of the cumulated line (07C) and Δ Y at the scatter time path (07D). Δ % is the Δ% column or the pin, and at a difference marker only the percentage in brackets (01A). If the chart has no such number, there is no ellipse.
2. **Addresses in “Highlight categories”** (in addition to category names, separated by commas): `Dec@Software` circles only the Software segment in Dec (stacked columns and bars; valid only when this combination exists in the data); `South|Jun` highlights Jun only in the tile South (also the total, Ø and rest tile by their title); `Σ` or the text of the year column or of the Σ row of a stack (e.g. “World”) means the year column, the Σ row of table and stacked bars and, in the integrated bridge, the year total, the net and the year pin; `ray:0.70` (also `Strahl:0,70` or `ray:70%`) circles the label of the ratio ray 0.7 in the scatter.
3. **Both together:** “Ellipse around” applies inside the address. `Σ` with “Variance Δ” is the year Δ, `Σ` with “Variance Δ %” the year pin of the integrated bridge (after IBCS sheet 05X).
4. **Templates:** C14, C15 and C16 set “Ellipse around” to Δ, Δ % and Value. It applies with the ellipse style and highlighted categories (sheets 04A to 04C). A report that applied the template before 1.59 keeps “All numbers” until you apply the template again or set “Ellipse around” yourself.
5. **Rules:** a category of the same name always wins (a category “A@B” or “Σ” is highlighted as before). Unknown addresses have no effect. In the band style a valid segment address falls back to the band of its category, a tile address to the band of the category in that tile; `Σ` and `ray:` only work with the ellipse style. Each number gets at most one ellipse; at the edge the ellipse moves into the visual. High contrast, dark theme and export draw the same ellipses.
6. **Limits:** `South|Σ` and `South|Dec@Software` are not supported. The second basis (Δ2, Δ2 %), the PY and PL columns of the table, waterfall, category bridge, P&L statement, matrix, Pareto, dumbbell, slope and KPI cards have no target for Value, Δ or Δ %, nor does the end value of series lines. Scatter markers are circled only with “All numbers”, the ratio ray counts as Value. If the list holds both the name and a segment address of the same category (`Dec, Dec@Software`), the name wins. After `Strahl:` with a decimal comma the next entry needs a space (`Strahl:0,70, 2025`), or write `ray:0.70`.

![Stacked columns with an ellipse around one segment](../doku-assets/feature-ellipse-segment.png)

*Stacked columns with the address “Dez@Software”: only the value of the Software segment in December is circled.*

> **Existing reports:** name lists work as before, with the default “All numbers” no picture changes. Entries that had no effect so far now work: `Σ`, the text of the year column or of the Σ row, `Tile|Category` and `ray:…` with the ellipse style, `Tile|Category` and a valid `Category@Series` also with the band style. Entries starting with `Strahl:` or `ray:` never count as a category name; a category whose name starts that way cannot be highlighted by name.

### Pin heads in scenario notation (since 1.58)

Since 1.58 the head of a Δ% pin shows which scenario is compared; the stem carries the good or bad rating. Columns, bars, line, waterfall and the year column now read like the table and the bridges.

![Columns with ΔPL and ΔPY pins in scenario notation](../doku-assets/feature-pin-heads.png)

*Columns with ΔPL and ΔPY: AC heads dark, FC heads finely hatched, the stems in the variance color. Short pins (+2.0 %, −2.0 %) carry their color on the label.*

1. **Head by scenario:** AC filled dark, FC finely hatched, plan against plan outlined with a dark rim. The stem is green, red or, for an immaterial variance, grey, and is now 2 px wide as in the table.
2. **Short pins:** the head shrinks so that at least 3 px of colored stem stay visible. If even that does not fit, the Δ% label of the pin takes the variance color. A label that reads zero (“0.0%”) stays in ink.
3. **Head shape:** “Δ%-pin shape” (`chart.pinStyle`) still offers automatic, round or square; the notation applies to both shapes.
4. **Display up to 1.57:** setting “Δ%-pin head” (`chart.pinHeadColor`, Chart → Display) to “Variance color” brings back the colored head (FC hatched in the variance color, stem 1.6 px, head not reduced) and then also colors the heads in the table, the bridges and the P&L statement. No template sets this option.
5. **Fine FC hatch:** FC heads and FC points use a finer pattern than the columns, so even small heads appear hatched and not empty like plan. This also applies to the points of the line, the R12 line, dumbbell and slope, the FC marks of the series lines (C22, in the color of their series), the FC reference point of the KPI trend line and the FC heads of the integrated bridge, the category bridge and the P&L statement.
6. **High contrast** stays as before: there the head shows good (filled) or bad (outlined), because both share one color. The FC points of line, R12, dumbbell and slope are finely hatched in high contrast too.

> **Existing reports:** after the update all Δ% pins in columns, bars, line, waterfall and the year column show dark heads and wider stems, FC heads and FC points are finely hatched instead of outlined. This is a notation fix; if you need the old display, set “Δ%-pin head” to “Variance color”.

### Variance axis of the table by basis (since 1.58)

The axes of the Δ, Δ % and second Δ columns now show what is compared, like the Δ panels of the columns (for example templates C14 to C16).

![Table against plan with a double line as variance axis](../doku-assets/feature-table-axis.png)

*Template C14 against plan: a double line as the axis of the ΔPL and ΔPL % columns, the Δ bars start at its outer edge.*

1. Basis PL: double line. Basis FC previous month: dashed double line. Basis PY and the Ø basis: grey line as before.
2. The second Δ column follows the second basis, as in the columns.
3. At a double line the Δ bars start at its outer edge: a positive bar no longer covers the line and small bars stay visible. A Δ of exactly zero draws no bar there.
4. Also in high contrast (double line in the high-contrast color). The mini Δ bars of the matrix are unchanged.

> **Existing reports:** tables against plan or FC show the double line (notation fix), against PY nothing changes.

### Small multiples

![Small multiples: one tile per region on a shared axis, each with its own variance panels and a zoom icon.](../doku-assets/feature-multiples.png)

![As it looks in Power BI Desktop: Trellis by region (Americas · EMEA · APAC): the top countries per region as KPI cards with bullet bars, the remainder bundled into “Rest (N)”, each group independently sortable.](../doku-assets/pbi/pbi-trellis-topn.png)

1. Drag a grouping field (e.g. region) into the “Small Multiples” role. The visual splits into one tile per group on a shared scale (IBCS).
2. Under Chart → Small Multiples you control a leading “Σ Total” tile, Top-N tiles (the rest is aggregated into “Other”) and a larger first tile. Since 1.57, “Large tile (group name)” makes any tile large: it keeps its place and spans two rows, for bars two columns (after IBCS sheet 13B), all tiles show the same pixels per unit. “Columns” fixes the column count of the grid, for example 6 columns for 24 countries as on IBCS sheet 10G; 0 lets the visual choose. When the visual gets smaller, every tile keeps at least 110 px of width; in edit mode a hint says how many columns are shown.
3. For the bridge modes (integrated/category bridge) force an identical scale with “Bridges: same scale for all tiles”; columns, bars and waterfall share it anyway.
4. Clicking a tile’s zoom icon enlarges it temporarily. Since 1.52 the group name is followed by the scale relative to the overview (“scale ×3.5 of the overview”). Where the host allows no interaction (dashboard tiles, PDF and PowerPoint export), the tiles carry only their title since 1.57, without the zoom icon; browser printing of an open report still shows the icon.

### Variance panel only in small multiples (since 1.56)

Tiles compared with the average normally show their columns below the ΔØ panel. To compare only the variance, hide the columns: every tile keeps its panel, all on one shared Δ scale (after IBCS sheets 13C and 13D).

![Sheet 13C: only ΔØ per site on a shared scale, category and scenario labels at the bottom, guide lines to the marks, plan years outlined; the Ø tile keeps its columns.](../doku-assets/feature-variance-only.png)

1. **Fields:** category = time, “Actual (AC)”, “Small multiples” = the group (e.g. site). Columns or bars, without stack and without waterfall style.
2. Chart → Small multiples → “Variance basis of the tiles” = “Average of all tiles (Ø)”, plus “Absolute variance” (sheet 13C), “Relative variance” (sheet 13D, pins) or both.
3. Switch on **“Variance panel only”** (`chart.varianceOnly`). Also works with the scenario basis (ΔPY, ΔPL).
4. **Reference tile:** the Ø or Σ tile keeps its columns, on the same scale as the ΔØ bars, otherwise with a round factor in the title (“AC · PL ×0.5”).
5. **Limits:** tiles below 110 px height (columns) or 240 px width (bars) fall back to the normal view. In this view comment marks, highlight band, difference markers, year column, Σ header, reference line and moving average are off.

### Small multiples: shared axes, total bubble, order and tag (since 1.60)

![Four scatter tiles with shared axes and the total bubble in front](../doku-assets/feature-multiples-shared-axes.png)

*Scatter per region with “Axes of the tiles” shared: Y values only in the first column, X values only at the bottom, the axis titles once. The total bubble sits translucent in front of the bubbles.*

The new settings live under Chart → Small Multiples, the total bubble layer under Scatter / bubble and the tag under Display. Each default is as before.

1. **Axes of the tiles** (`chart.multiplesSharedAxes`, scatter only): “Per tile” (default) or “Shared per row and column”. Shared means: Y values only in the first column, X values only in the bottom tile of each column, the Y title top left and the X title bottom right (sheets 10F, 10G). Axis lines and ticks stay, all tiles keep the same plot size and the same scale. Large bubbles at the edge of one tile shrink all tiles equally; a tile without valid points does not take the axis values away from its row and column.
2. **Total bubble layer** (`chart.scatterTotalLayer`, with total bubble): “Behind the bubbles” (default) or “In front, translucent” (sheet 10E). In front, only the outline takes clicks and the tooltip, the bubbles below stay selectable.
3. **Order of the Top N tiles** (`chart.multiplesOrder`, with Top N tiles): “By size” (default) or “As in the data”. The rest tile follows, a large tile keeps its place (sheet 13B).
4. **Rest tile** (`chart.multiplesRestAgg`, with Top N tiles): “Like the reference tile” (default), “Sum” or “Average”. For example, the Ø tile shows the average and the rest tile the sum (sheet 13A).
5. **Variance tag** (`chart.varianceTagAt`, columns and line with a variance panel): “Panel title” (default) or “At the zero line”. The tag such as “ΔØ” or “ΔPL” then sits to the right on the zero line of each Δ panel instead of above it (sheets 13C, 13D). This also works in a single chart and in column bridges in waterfall style; the integrated bridge has no tag. The right margin fits the largest magnifier (×1000) and is equally wide in all tiles, including the reference tile of a Δ-only deck; the Δ scale does not change.
6. **Limits:** The room for the axis labels stays reserved in every tile, also where the values are dropped. Shared axes exist for the scatter only, not for columns and bars.

### Matrix: column groups, drill & horizontal scrolling

![Wide matrix in a narrow visual: the block strip becomes horizontally scrollable while the name column on the left and the Σ block on the right stay frozen.](../doku-assets/feature-matrix-scroll.png)

![As it looks in Power BI Desktop: Wide matrix in action: AC by month against the Category→Country column groups; the name column on the left and the Σ column on the right stay frozen while the block strip scrolls horizontally.](../doku-assets/pbi/pbi-matrix-ac.png)

1. In addition to the category, fill the “Columns (matrix)” role with up to two levels (e.g. quarter, month).
2. Collapse and expand column groups by clicking the header; the ⊞/⊟ button in the header opens or closes all column groups at once, the double chevron all rows.
3. When the matrix gets wider than the tile, the block strip becomes horizontally scrollable (Shift + mouse wheel or the scrollbar at the bottom). The name column on the left and the Σ block on the right stay frozen.
4. Drag column widths at the handle on the right edge; a double-click fits the column to the longest visible content (auto-fit). The widths are stored in the report.
5. On export/print the “… +n” hint remains, because a still image cannot scroll.

### Two-row compact mode

![Two-row compact mode (cellLayout stacked): value on top, small ΔPY below — this fits more columns without scrolling.](../doku-assets/feature-matrix-stacked.png)

1. Under Chart → Table → “Cell layout (matrix)” choose “Two rows”: the value sits large on top, the smaller Δ number directly below it in the same cell.
2. This makes the matrix roughly half as wide and it often fits without horizontal scrolling.
3. The Δ mini-bar is dropped in this layout; value columns (AC · PY · PL) stay as their own columns next to the value.

### Value columns

![Value columns "all": each block shows the numeric reference values AC · PY · PL next to the ΔPL bar column and the Σ block.](../doku-assets/feature-valuecols.png)

1. Under Chart → Table → “Value columns” switch between “AC only”, “AC + variance basis” and “AC · PY · PL”.
2. The numeric reference values then sit next to the Δbasis bar column and the Σ block — for print- and board-ready tables without bar interpretation.

### Scenarios in stacks

![Stacked columns over 15 months: actual solid, forecast hatched in the series tint, plan as a tinted outline with its own stack total, dashed separators between the scenarios and the labels AC, FC and PL under the axis (IBCS sheet 01C).](../doku-assets/feature-stack-scenarios.png)

1. Since 1.54 stacked columns and bars follow the scenario notation, without a new setting: every category gets one scenario. If a series has an actual there, it is AC; otherwise FC if a forecast exists (“Forecast” measure or forecast flag); otherwise PL if only the plan is bound.
2. Forecast segments are hatched in the tint of their series, so the series stay distinguishable. Plan months stack the plan values as an outline with a light tint; total and series names then refer to the plan.
3. A dashed separator stands between AC, FC and PL (columns only, and only when the scenarios follow each other in blocks). “Scenario labels at the columns” writes AC, FC and PL under the first month of each block.
4. Stacks now also show the reference line (Scale card), “Group separator every N categories” and the comment markers (at the segment, outside the column). Stacks without forecast, without a plan for months that have no actual, without reference line, without “Group separator every N categories” and without a comments measure draw exactly as before. For existing reports this changes: a plan bound for future months now shows as a plan outline, and a reference line, group separator or bound comments measure that had no effect in stacks before is now drawn.
5. No plan outline is drawn next to an actual month, as in the IBCS sheets 01A to 01C.

### Stacks: 100 %, Σ row and sorting

![Stacked bars sorted by stack total, rest rows italic at the end and a Σ row “World” at the bottom (template: IBCS sheet 02B).](../doku-assets/feature-stack-sorted-total.png)

![The same bars as a 100 % stack, with an absolute-total side panel on the right on its own scale (template: IBCS sheet 02D).](../doku-assets/feature-stack-100.png)

1. Since 1.55: Chart → Display → “Stack scale” → “100 % (shares)” (`chart.stackNormalize`, default “Values”). Columns and bars then show 100 % per category, the labels are shares with one decimal, and the panel title gets the suffix “shares in %”. In columns the “100 %” mark sits above the outer column (on the side of the series names); in bars a thin line at 100 % runs through all rows including the Σ row, with “▲ 100 %” below it. 100 % applies only when nothing negative is stacked (after top N), otherwise the stack stays at values. A reference line is read as a share in 100 % mode (0 to 100, larger values are not drawn); `fixedMax` and `capOverflow` do not apply to shares.
2. For 100 % bars “Total (Σ) header” shows a total panel on the right: the absolute stack total per bar, on its own scale. It appears only when the tile is at least 280 px wide and the switch is on, and in small multiples all tiles share one px per unit. Forecast categories are hatched there, plan categories outlined, and the header names the scenarios (e.g. “Σ AC · PL”), plus “(↓)” when sorted by total.
3. “Stack total row (Σ)” (`chart.stackTotalRow`, bars only) appends a total row at the bottom. In values mode it is a legend-style row with the sum per series (with colour swatches) and the grand total shown as “= 3,733”, without a total bar because the sum would not fit the row scale. The series sums are shown all or not at all; if they do not fit, only the grand total remains. In 100 % mode it is a 100 % bar with the overall mix. “Total row label” replaces the Σ with your own name, e.g. “World”. The Σ row sums one scenario only: if AC, FC and PL categories are mixed, no Σ row is drawn.
4. “Sort” has a new option “By first series (stacks)”. In stacked bars “By AC” orders by stack total, “By first series (stacks)” by the first series (by its share in 100 % mode). A “(↓)” in the legend marks the sorted series; rest rows stay italic at the end. The series order of a stack stays as delivered: sorting and top N never change shades, legend order or which series is the “first”.
5. “Series names (columns)” → “Left of the first column” (`chart.stackLegendPos`, default “Right of the last column”) puts the series names left of the first column (IBCS sheet 01E).
6. Behaviour change for top N: for stacked bars `chart.topN` now picks whole categories by stack total, keeps all series cells and aggregates the tail per series into one “Other (n)” category. Before, single cells were ranked and a series “(leer)” appeared.
7. Second behaviour change: a 1.54 report with stacked bars and a stored “Sort” = “By AC” is now sorted by stack total (before: no effect on stacks). Stacks with the new options off draw as before.
8. Stack blocks with subtotals (since 1.56) and the Marimekko with “Row thickness” (since 1.57) are described in the next two sections.

### Stack blocks with subtotals (since 1.56)

Stacked bars with a hierarchy such as region › country can be grouped into blocks: one group of countries per region with its own subtotal, followed by the Σ row (after IBCS sheet 02A).

![Stack blocks after sheet 02A: subtotal per region with block share, arrows and row share on the highlighted countries Switzerland and USA, Σ row “World”.](../doku-assets/feature-stack-blocks.png)

1. **Fields:** category = two levels (region, country), “Stack series” = the stack members, “Actual (AC)” = the value. The bars appearance and “Sorting” = “By AC” make sense.
2. Choose **Chart → Appearance → “Stack blocks”** (`chart.stackBlocks`): “Gap between blocks”, “Subtotal per block” or “Subtotals except last block” (as on the sheet, where the Σ row follows).
3. **“Block share”** writes the block's share into an ellipse behind the block total. “Σ row in stack” labelled “World” adds the grand total; “Highlight” (e.g. “Switzerland, USA”) as an ellipse puts an arrow on the bar end.
4. **Details and limits:** “Stack blocks” (`chart.stackBlocks`) groups stacked bars with a category hierarchy (e.g. region › country) into blocks by the first level; the rows then read “Switzerland” instead of “Europe · Switzerland”. “Subtotal per block” adds a bold row under each block with the block name, the sum per series and the block total (“Europe 1,120 · 1,107 · 871 = 3,098”), “Subtotals except the last block” leaves it out at the last block so the Σ row follows (IBCS sheet 02A). Half a row stays free between the blocks. Sorting and top N work per block (top N counts per block); with sorting the blocks follow the block total, otherwise the data order. The category needs two fields (e.g. region and country); the visual expands the levels itself once “Stack blocks” is set. “Block share” (`chart.stackBlockShare`) writes the block's share in an ellipse after the block total (“83 %”), “100 %” after the Σ row and the share of highlighted rows above their total (beside it when the row lies under a longer one). If a block or the grand total is negative, the shares are left out. With the highlight style ellipse an arrow ▼ points at the bar end of highlighted rows.

### Marimekko: row thickness by total (since 1.57)

A 100 % bar shows the mix per row, but not how big the row is. In a Marimekko every row is as thick as its total, and the area of a segment is its value (after IBCS sheet 02F).

![Marimekko after sheet 02F (template C25): revenue by country and channel, rows sorted by total, Rest of world last, total and share columns on the right, Σ row “World” at the bottom.](../doku-assets/feature-marimekko.png)

1. **Fields:** as for a stacked bar: category, “Stack series”, “Actual (AC)”.
2. Choose **template C25 · Marimekko** (gallery, group Structure). By hand: Chart → Appearance → “Stack scale” = “100 % (shares)”, then “Row thickness” = “By row total (Marimekko)” (`chart.stackThickness`).
3. **“Share column”** (`chart.stackShareColumn`) adds each row's share of the grand total; the total column comes with “Total header (Σ)”.
4. Sorting, Top N with “Rest (n)”, stack blocks, small multiples, forecast hatching, difference markers, dark mode and high contrast stay usable.
5. **Details and limits:** “Row thickness” (`chart.stackThickness`) turns 100 % bars into a Marimekko after IBCS sheet 02F: with “By row total” each row is as thick as its total, so the area of a segment is its value. The segments then show the values instead of the shares, the totals stand on the right as a number column and the rows touch with a hairline. The Σ row and subtotals keep the normal height, very thin rows get a minimum thickness (3 px, high contrast 5 px). Name, segment values, total and share of a row share one line; in rows thicker than the font it slides until it is clear, otherwise the labels are dropped and shown in the tooltip (priority: highlight, rest row, then the thickest rows). Reference line and group separators lie on top of the rows. “Share column” (`chart.stackShareColumn`) adds each row's share of the grand total, without the Marimekko after the total bar. Without the share column a block share stands behind the subtotal in the number column. With “Show labels” off only the segment values are dropped. No effect with values, with columns and as soon as a cell is negative. Template C25.

### Stacks: arrow and share, rest rows on their rank (since 1.60)

![Stacked bars with arrow and share at France, Others on its rank and in italics](../doku-assets/feature-stack-arrow-share.png)

*Stacked bars sorted by AC: “Frankreich” (France) highlighted with an arrow onto the bar end and its share of the grand total (21 %), “Sonstige” (Others) on its rank, name and numbers in italics.*

1. **Marks of highlighted rows** (Chart → Display, `chart.stackHighlightMarks`, stacked bars): “Automatic” (default, as before: arrow only with stack blocks and the ellipse style, share only with the block share), “Arrow”, “Arrow and share” or “None”. Arrow and share then also appear without blocks and in every highlight style; the share is the row's share of the grand total in an ellipse (sheets 02B to 02E). With “None” arrow and row share are dropped, block shares stay.
2. **Arrow at a segment:** If a segment address such as `Frankreich@Linie B` (since 1.59, see [Ellipse on single elements](#ellipsetarget)) hits a row, the arrow points at the end of that segment (sheet 02C), for a negative segment at its negative end. No row share at a segment.
3. **Rest rows when sorted** (`chart.restRowSort`, sorted stack only): “At the end” (default) or “On their rank”. Named rest rows such as “Others” then sort with the rest, the rest row built from Top N stays at the bottom.
4. **Rest rows italic** (Data labels, `labels.restItalic`, notation fix): default since 1.60 “Name and numbers”. In stacked columns and bars, rest rows (“Others”, Top N rest) now also show segment values, total, the share in the share column and the number in the totals panel in italics. “Name only” draws as up to 1.59. Comment numbers stay upright, other modes are unchanged.
5. **Limits:** Below a longer neighbouring row the arrow is only as tall as the gap. If rows stand closer than about 21 px and the row above reaches past the arrow end, the arrow is dropped without a note; this also applies to the arrow at a segment.

> **Existing reports:** Stacks with a rest row now show that row's numbers in italics (back with “Name only”). A 1.59 report with stack blocks, the ellipse style and a segment address `Category@Series` now shows an arrow at the segment end in “Automatic”.

### Difference markers and second reconciliation

![Difference markers beside the columns: level line, difference bar and Δ with Δ % (template: IBCS sheet 01A).](../doku-assets/feature-diff-markers.png)

![Second reconciliation: beside the net callout, the variance to the other basis with a thin level line (template: IBCS sheet 05X).](../doku-assets/feature-bridge-second-net.png)

1. Since 1.55: Chart → “Data & time” → “Difference markers” (`chart.diffMarkers`). “2025 > 2026” (also “->”, “=>” or “→”) draws beside the second category, on the side away from the first (columns: right or left, bars: below or above), a thin level line, a thick difference bar in good/bad colour (hatched for a forecast) and Δ with Δ % (“+12.2 (+12.0%)”).
2. Names must be written as the axis shows them (dates in their displayed format); with duplicate names the first one counts. Separate several markers with “;”, at most 4 are drawn; unknown names and duplicate markers are skipped silently. Δ uses the values' unit and decimals, with more digits for a very small Δ (“−0.04M”). A trailing “!” drops Δ %: “2025 > 2031!” shows only “−7.0” (sheet 01B).
3. In a stack: “2025 > 2026@Software” measures one series (level line only for the bottom series). “@Series” always follows the arrow; without a stack or a matching series the whole text is the category (a category “a@b” works). 100 % stacks only allow series markers, labelled in percentage points (“+3.8 pp”, no Δ %), totals only without negative segments; a plan-only month compares on its plan value.
4. If a marker targets the last (or, backwards, the first) column, room is kept at that edge for bar and label; stacked columns then put the series names left of the first column as on sheet 01A. For targets in the middle and next to the year column the label sits above the bar and above the columns below it, for bars after the row's value. Several markers on one category sit side by side; above a column in the middle only as many as there are text lines above it. With negative values the label sits below or left of the bar. In small multiples every tile reserves the same room. Lines and the waterfall style draw no markers.
5. Second reconciliation: with the integrated bridge and both prior year and plan bound, “Second reconciliation” (`chart.bridgeSecondNet`, default Off) adds a second bar beside the net callout, e.g. “+4 PY”, with a thin level line of the other basis. It appears only when the other basis covers every month with a value; only then is room reserved for it.

### Stacked area (since 1.56)

A mix over many periods, for example incidents per priority over 24 months: stacked columns get restless with that many periods, a stacked area shows structure and total at a glance (after IBCS sheet 08A). The area is not a chart type of its own but a shape of the column stack: same fields, same scale, same order.

![Stacked area after IBCS sheet 08A: 24 months, six priorities, total line with points, values inside the areas, series names at the right edge (template C07).](../doku-assets/feature-stacked-area.png)

1. Fields as for stacked columns: Category = time (ideally the hierarchy year › month), Stack series = the stack members, Actual (and Forecast or Plan where needed).
2. Chart → Display → **“Stack shape”** → “Area” (`chart.stackShape = area`), or the template **C07 · Stacked area**.
3. **“Total line”** (`chart.areaTotalLine`, default on) draws a line above the stack with a point and the total per period. **“Values in the areas”** (`chart.areaValueLabels`): automatically thinned out by space, first and last period only, or off. A value appears only where the area is tall enough.
4. The series names stand right of the last period at the height of their band (with “Series names (columns)” = left of the first). In small multiples and when they do not fit, a key sits on top.

- **Order:** as delivered, the first series lies at the bottom and is the darkest. To put Priority 1 on top as on the sheet, sort the series column descending in the model (sort-by column).
- **Points in the middle of the period:** the sheet puts the points on the month boundary. ChartKitchen assigns flows such as incidents or revenue to their period and therefore puts the point in the middle, right above the month label.
- **Scenarios:** the piece between two points carries the scenario of the right point: actual in the series tone, forecast hatched, plan light with an outline; a line at the last point before separates the blocks, the labels AC, FC and PL below.
- **100 %:** “Stack scale” = “100 % (shares)” shows shares with one decimal, without a total line, with the “100 %” marker.
- **Special cases:** a period without values breaks the areas and the line, a single period between gaps is drawn as a thin stack, a missing cell counts as 0. Series that are negative throughout lie below the zero line, the total line then shows the net. If a series changes its sign, the chart stays stacked columns, with a hint in edit mode. “Cap outliers at maximum” does not apply to the area (a cut area would not be readable), a scale maximum still widens the scale. With the hierarchy year › month the visual expands the levels itself (unless “Axis groups” is off).
- **Interaction:** the tooltip names series, value, share and period total; a click and cross-highlighting fade the other cells. Emphasis as a band or as an ellipse around the total (as a band without a total line); a period is found by its full name (“2024 · Jul”) or by the month (“Jul” hits every year). Comment markers above the total point.

### Stock and flow over time (since 1.55)

Cash, headcount or inventory: a stock that changes through inflows and outflows. The chart type **“Stock & flow (time)”** (`chart.orientation = stockflow`, template C20) shows everything in one graphic and on one scale, following the IBCS sheets 08E to 08H: the net flow per period on top, below it the inflows above and the outflows below the zero line, and the stock as a line with an area down to zero.

![Stock and flow with “Enlarge flows” (sheet 08G): inflows, outflows and net in a ×5 factor, a scale band shows the same value in both scales.](../doku-assets/feature-stockflow-zoom.png)

1. **Data in long format:** category = time (ideally a hierarchy such as year › week › day, all levels expanded), “Actual (AC)” = the value, “Stack series” = the kind of row (“Cash in”, “Cash out”, “Cash at hand”), “Waterfall type” = one token per row: `stock` (also `bestand`, `balance`) for the stock, `inflow` (`zufluss`) and `outflow` (`abfluss`) for the flows. Outflows may arrive as positive values, `outflow` draws them below zero; without a token the sign decides. Several kinds per side are stacked. Forecast and plan as usual via the “Forecast” and “Plan” measures or the forecast flag.
2. **Stock without a token:** without a `stock` row the visual takes the line measure (“Line (combo)”) as the stock. The net flow is computed by the visual (inflows minus outflows); the opening stock is derived: stock of the first period minus its net flow.
3. **DAX note:** a stock is not additive over time. The stock measure must therefore return the cut-off value itself (e.g. with `LASTNONBLANKVALUE` or `CLOSINGBALANCEMONTH`), otherwise even the weekly or monthly value is wrong. Periods without movement still need a stock row, or the line breaks. Summing across units or regions is fine; the Σ tile of small multiples does that (stock as a sum, flows and the grouped time axis stay). The Ø tile averages the stock over the tiles that have one; a missing flow counts as 0 there.
4. **Notation:** actual solid, forecast hatched, plan hollow or light, for columns, stock markers and area. The markers sit at the end of the period (cut-off date), the opening stock at the start of the first period; negative stock is shaded pink. Net and flows use the same scale as the stock, even when the flows stay small (sheet 08G).
5. **Time axis:** a hierarchy yields up to two group rows (e.g. week and year) with separators through all panels; the label sits under the first member. At the AC | FC | PL border the dashed scenario line is drawn, with “Scenario labels at the columns” AC, FC and PL below it.
6. **Options** (Chart → “Stock & flow”, only visible in this mode): net panel and its label (e.g. “Net cash flow”), area, negative tint, opening stock, marker position (end or middle of the period) and axis groups. With template C20, “Highlight categories” circles the stock value of a period (“2026 · Dec”) or an axis group (“W01”, “2026”). The total header shows Σ inflow, Σ outflow, net and the closing stock, never a sum of stocks.
7. **YTD, last value and magnified flows (since 1.56):** “Cumulative (YTD)” or the YTD button runs the flows per kind as running totals (the plan periods continue after the actuals), the stock stays as delivered; the total resets at the start of the fiscal year, without month names where the year changes in the hierarchy. “Aggregation over time” (Chart → Data & time, `chart.timeAggregation`) decides whether year column, table tree, Trend periods, the card value “Sum” and the Σ header sum up or show the last value (e.g. “End 263”); rows with the token `stock` always take the last value, across tiles and regions a stock stays a sum. The last value applies only across levels whose labels are periods (year, quarter, month, week, date), in rows as in matrix columns; accounts, regions and plants sum, also with “Last value”. YTD runs per flow kind over all periods of the tile, also where a month has no row of that kind. “Zoom flows” (`chart.sfFlowZoom`) magnifies flows and net by a round factor when next to a large stock they would be only a few pixels tall (sheet 08G); the factor stands as “×5” at the names, a blue scale band shows the same value on both scales. When a stock change does not match the net flow of its period (stock[t] − stock[t−1] ≠ net[t]), a hint in edit mode names the periods; usually the stock measure is not semi-additive or a flow kind is missing.
8. **Not yet included:** year row from a single date column, axis groups in columns and line, stock variance against plan or prior year, the mode in the demo gallery and in the dwg app.

### Cumulated line with R12, month columns and gap markers (since 1.56)

Where does the year stand against plan, and how does the rolling year develop? Template **C21** shows both in one graphic, following IBCS sheet 07C: the cumulated lines AC, FC and PL, above them the rolling year (R12, “MAT” on the sheet), at the bottom the monthly values as columns, all on one scale and one zero line.

![Template C21 (sheet 07C): cumulated year against plan, rolling year (R12), month columns on the same scale and gap markers at the last actual month and at year end.](../doku-assets/feature-cumulated-r12.png)

1. **Fields:** category = the months of a fiscal year, “Actual (AC)”, “Forecast (FC)” or the FC flag, “Plan (PL)”. For the R12 line either a finished R12 measure in the “Line” field or the prior year (PY) for all twelve months; with at least 13 visible periods ChartKitchen computes the window itself.
2. Pick **template C21** (gallery, group time series): line, basis plan, cumulated YTD, R12, month columns, gap markers, square markers (AC filled, FC hatched, PL hollow), labels on the plan line and scenario labels; Δ panels and total header off.
3. **Gap markers** at the right edge: at the last actual month AC against plan (sheet: −192), at the year end AC and FC against plan, hatched (sheet: +87), with thin level lines from the points.
4. When the prior year only feeds the R12 line and the basis is plan, ChartKitchen draws no prior-year line. With basis prior year it stays, and the markers measure against PY.
5. Small tiles (small multiples below 190 px height) show the lines only, without columns and markers; all tiles share one scale.
6. Across several fiscal years (e.g. 24 months) every cumulated line breaks where the running total restarts: no stroke from December to January, with QTD at every quarter start. The R12 line runs through.
7. **Not included yet:** month columns on their own scale. One line per series member follows in the next section (C22).

### Series lines with an index (since 1.56)

How did three shares, plants or products develop since the start of the year, whatever their level? Template **C22** draws one line per member of the “Stack series” field and sets all of them to 100 on the base day, following IBCS sheet 07A: values at the month starts, series name with its last value at the line end, a bar for the loss of Gamma (−93%).

![Template C22 (sheet 07A): share price development per stock, all series set to 100 on the first trading day, values at month starts, start-to-end bar with the loss of Gamma (−93 %).](../doku-assets/feature-series-index.png)

1. **Fields:** category = time, ideally a hierarchy month › day; “Actual (AC)” = the value (price, quantity); “Stack series” = the lines (e.g. share). Forecast values draw the piece towards the FC point dashed. Prior year, plan, benchmark and the Δ panels have no effect here.
2. Pick **template C22** (gallery, group time series): line, series lines on, index (base = 100), values at group starts, grey tones, square markers; Δ panels, total header and the cumulated view off. Without the template: Chart → Line → “Series lines”. The switch is explicit; a bound series alone does not change the line.
3. **Index:** value ÷ base value × 100 per series. The base is the category named under “Index base category” (a group name such as “Feb” with month › day works too and means the group's first day), else the first category in which all series have a value above 0, the same in all tiles. If the named base is not found, the visual takes the automatic one and says so in edit mode. The axis starts at 0, a thin line marks 100, the panel title names the base (“Index, 01/02 = 100”). A series without a base value (empty, 0 or negative: a negative base would turn the index upside down) is left out; a note above the plot names it in every view. With the index the reference line and the fixed scale maximum have no effect.
4. **Values and markers:** “Series values” picks end values, group starts and end (with a hierarchy every month start, with a vertical line up to the highest point; without one every point by room), all points or none. Markers only at labelled points and at the line end; equal values on the base day are labelled once.
5. **Start-to-end markers:** “Start-to-end markers” names series (comma list, * = all). At the right edge a bar runs from the base level to the end value in the good or bad colour, with an index as Δ % (sheet: −93%), else Δ and Δ % from the series' first value. Highlighting the series as an ellipse (e.g. “Gamma Corp.”) circles its Δ value as on the sheet. With many series the Δ labels go first (the bars stay), then the names move closer, at last names of later series are left out. A series that ends early gets a thin line from its end point to its label.
6. **Colours:** grey tones (the first or the highlighted series in the AC colour, the others in graded greys) or the group palette; in high contrast a dash pattern per series (seven patterns). Small multiples share one scale, a Σ, Ø or rest tile indexes the sums or means (not the indices) and keeps the month row. Cross-highlight and selection fade: a series whose points are all faded turns pale, a category without a highlighted point lies behind a veil. Categories follow their first appearance in the rows; sort by the category, else the axis starts with the category of the first row.
7. **Not included yet:** comment markers at series points. With a bound series the format pane hides the Δ switches, the cumulated view, the moving average, group separators, pin style, Δ icons and scenario codes; the title names no “vs.”.

### Scatter time path with ratio rays (since 1.57)

How did sales and the sales force of each division develop together over nine years? Template **C23** joins the points of the years into a thin path per unit, following IBCS sheets 07D and 07E: year labels at the points, division name at the end point and, if wanted, rays for fixed ratios such as “sales per employee”.

![Template C23 (sheet 07D): one path per division over nine years, year labels, division name at the end point; for Trucks guide lines show the start-to-end variances Δ X and Δ Y.](../doku-assets/feature-scatter-path-delta.png)

![Ratio rays (sheet 07E): rays for fixed ratios such as “sales per employee”, hollow circle and label at the exit, plus the paths of two countries.](../doku-assets/feature-scatter-ratio-rays.png)

1. **Fields:** category = period (years in the wanted order, as for the play button); “Actual (AC)” = Y (e.g. sales); “X axis (Scatter)” = X (e.g. sales reps); “Stack series” = unit (division, country). Without a series there is one single path. Small multiples give paths per tile, forecast values (flag or FC measure) mark forecast periods. Keep the visual sorted by the period: sorted by a measure the path zigzags, and with years as categories a hint appears in edit mode.
2. Pick **template C23** (gallery, group Time series): scatter, time path as a line, period labels auto, colour per group, quadrants, trend, movement arrows and play off. Without the template: Scatter / bubble → “Time path” to “Line through the periods”.
3. **Path:** thin line in the unit's colour below the points. Where X or Y is missing in a year (or the point lies outside fixed axes) the path breaks; a year without a row is joined across. Segments into a forecast year are dashed, forecast points hollow. The unit name stands at the end point, the legend is dropped. The path replaces the movement arrows and the prior-year bubbles.
4. **Period labels:** auto always labels the first and last year of each unit and the others where there is room; also “Start and end”, “All periods” and “Off”. Four-digit years read as “'17”. With “Show data labels” off the period labels are hidden, the names at the end point stay. Labels avoid the path segments. “Arrow at path end” puts a head on the last segment.
5. **Start-to-end deltas** (as for Trucks in 07D): enter the unit under “Highlight categories” and switch the option on. Guide lines run from the first and last point to the axes, Δ X stands as an arrow below the X axis, Δ Y as an arrow right of the plot in the good or bad colour. The highlighted unit's path gets bolder.
6. **Ratio rays** (as in 07E): Scale & Reference Line → Scatter axes → “Ratio rays (scatter)”, e.g. “1; 0.7; 0.35”, plus the unit “mEUR/Rep”. Each ray Y = k · X runs from the origin to the end of the axes, where a hollow circle and the ratio stand. The rays pull 0 into both axes; for the sheet fix the axes to 0 to 20 and 0 to 14. The tooltip then shows the ratio of each point. The ratio is in the units of the data, not of the axis display: with Y in EUR and the axis in millions enter “1M”. If two labels sit too close, one moves aside, stands as a number only or is left out (the ratio stays in the tooltip). In tiles the labels stand at the top only in the first row and on the right only in the last column; every tile reserves the room for them and for the delta markers, so all tiles keep the same pixel scale.
7. **Play button:** with a time path the path grows up to the shown year while playing; the period labels come back at the end. Exports show the whole path.
8. **Differences from the sheet:** Y ticks in steps of five, the axes reach past the axis end by the marker margin (the rays end exactly there), Δ X neutral instead of blue.

### Bubbles with a share sector and a total bubble (since 1.57)

How big is each market, and which part of it is ours? Template **C24** follows IBCS sheets 10E and 10G: every bubble in a light tint of its colour with our part as a sector from 12 o'clock clockwise; one total bubble per tile shows the sum.

1. **Fields:** Category = unit (e.g. industry); “Actual (AC)” = Y (market growth); “X axis (Scatter)” = X (relative market share); “Bubble size” = market volume; new **“Bubble share (optional)”** = our part. For a colour per industry put the same column into “Stack series”, for one country per tile use “Small Multiples”.
2. Pick **template C24** (gallery, group Correlation): colour per group, values in the bubbles, opaque, total bubble on, largest single bubble up to 100 px (capped by the tile size), X reference line at 1, quadrants and size legend off.
3. **Bubble share as:** “Value” reads the part in the unit of the bubble size (23 of 199), “Ratio” a share from 0 to 1. A share of 1 fills the bubble, 0 shows the circle only; values outside are cut, with a hint in edit mode (for a ratio above 1: “0 to 1 expected”). A blank share shows the light bubble without a sector. Below 6 px radius the sector is left out. The tooltip names the part in the format of its measure and the share in %. Not in play mode and not with “Shape per group” (hint in edit mode).
4. **Total bubble:** area = sum of all bubbles of the tile, position = size-weighted mean (France in the sheet: 1.08 and 5.32), sector = sum of the parts. It appears from two bubbles in the tile. Circle and sector lie behind the bubbles, sum and part above them. It cannot be selected and sums all visible bubbles, also with a selection. “Max. bubble radius” applies to the largest single bubble, the total bubble grows area-true beyond it (at most 40 % of the shorter plot side). Not in play mode and not on the time path. “Total bubble color” is neutral grey, pick red for the sheet.
5. **Legend:** after the industries a sector symbol with the name of the part and “Σ” with the name of the size. High contrast: paper circle with outline, sector in the foreground colour, total bubble dashed.
6. **Deviations from the sheet:** total bubble behind instead of over the bubbles, default colour grey instead of red. For 10G with 24 countries: on 1920 × 1080 “Columns” 6 (4 rows × 6 columns as on the sheet) and “Max. bubble radius” 50, otherwise as 10E; without a fixed column count the visual lays out 24 tiles as 5 × 5 (then radius 40), tile and axis titles take height, very small bubbles (below 6 px) show no sector.

### Line, scatter time path and year column (since 1.60)

1. **Line end column decluttered** (bug fix, sheet 07C): In the cumulated line with options, the values of the last category (actual or forecast, comparison line, rolling year R12) move out of the way of the markers and of each other, upwards or downwards up to the edge of the panel. The rolling year is dropped at year end when it shows the same number as actual or forecast and would otherwise sit on a marker. Labels and gap markers follow. Only charts in which something overlapped there change.
2. **Color of Δ X** (Chart → Scatter / bubble, `chart.scatterPathDeltaXColor`, with time path and start-to-end deltas): “Neutral (ink)” (default) or “Highlight color”. Arrow, head and number Δ X then use the scatter's highlight color (sheet 07D), in high contrast ink. Δ Y is unchanged.
3. **Comment on the year Δ** (sheets 03A, 03B): The year column takes a comment, via “Year column comment” (Chart → Data & time, `chart.yearComment`) or in comment mode by clicking the year column. The numbered marker sits in the year Δ bar (otherwise at the Δ % pin or in the year column), the number follows the monthly comments, the footnote comes last in the comment panel. Without a comment everything stays as before.

### Year column with its own scale

![Months against plan, on the right the year column AC + FC on its own scale (×0.1). The blue band sits at the same value on both scales, the slanted line joins the two bands; ΔPL and ΔPL % of the year sum sit in the variance panels (IBCS sheets 03A and 03B).](../doku-assets/feature-year-column.png)

1. Since 1.54: switch on Chart → Data & time → “Year column (own scale)” (columns only). The template C19 “Columns vs. plan + year” sets it together with basis plan and the scenario labels.
2. The year column sums every month with a value: AC as the solid socket, FC hatched on top, PY or PL behind. If the comparison basis is missing for some months, the column sums only the months with a basis, so the variance compares like with like, and says so in its label, e.g. “2025 (9/12)”. Preliminary months count as actual.
3. The own scale is always a round fraction of the month scale (e.g. ×0.1) on the same zero line and is declared: the factor in the gap at the zero line, the same value as a blue band in the months and the year column. The variances of the year sum run on the scale of the monthly variances, as in the sheet. If the year variance is more than four times the largest monthly variance, it gets the year column's factor, declared next to the bar.
4. “Year column label” sets the text under the axis (e.g. 2025, empty = Σ). The Σ header is dropped; the year column replaces it.
5. No effect with the cumulative view (YTD already is the last column there), waterfall bridge, stacks, P&L rows and very small tiles. Small multiples share one year scale.
6. “Scenario labels at the columns” (Display group) writes AC under the first actual month, FC under the first forecast month and AC/FC next to the parts of the year column.

### Σ row position

![Σ row on top (totalRowPosition top): the total sits directly under the header, the detail rows follow below.](../doku-assets/feature-total-top.png)

1. Under Chart → Table → “Total (Σ) row position” choose “Top” (right under the header, IBCS) or “Bottom” (default, German P&L reading).
2. In both cases the Σ row stays frozen while scrolling vertically.
3. Since 1.54 “Σ row as scenario legend” shows only the sums with their scenario marks (■ AC, □ PL) in the bar column instead of a long total bar. The row bars keep the full column width, as in the IBCS sheets 04A to 04C.

### Table comfort: zebra, grid, density, search, sorting

![Reading comfort: zebra stripes and grid lines plus an expanded Region→Country hierarchy with indentation and chevrons.](../doku-assets/feature-table-comfort.png)

1. Under Chart → Table set zebra stripes, row height (compact/normal/airy) and grid lines (horizontal/none/both).
2. A second category field creates a hierarchy (e.g. region → country): expand single rows with the chevron, all of them with the double chevron ⇕ in the header.
3. Use the magnifier icon to search the row names; clicking a column header sorts by that column (click again: ascending / off).

### P&L statement & row types

1. In the “P&L statement” mode (or waterfall) the “Waterfall type” role (rowType) sets what each row is: result row (subtotal, anchor), movement or margin row. Since 1.53 this works through tokens that can also carry flags such as “memo” or “of which” — see the next section.
2. Without that role (or additionally as an override) you structure via lists under Chart → Table: result rows (bold anchor), exclude rows from totals, hide, indent (“of which”), chart only listed rows.
3. Formula rows (e.g. “Margin = EBIT / Revenue”) and per-row number formats (e.g. “Margin = 0.0 %”) add calculated or mixed €/%/unit rows.
4. Structure mode (Chart → Table → “Edit row structure”) sets these properties by clicking a row; the choice is persisted in the lists. Properties that come from the data via token appear there ticked and locked — they can only be changed in the model.

### Row structure by token: the “Waterfall type” role (rowType, since 1.53)

Row names are not a stable data contract: rename or translate a row and the name lists stop working. Since 1.53 the “Waterfall type” role (technically `rowType`) therefore carries the structure from the data — one column in the account dimension, one or more tokens per row. Renaming, translating and multilingual models no longer break anything.

| Token | Aliases (selection) | P&L value | Effect · matches the list |
| --- | --- | --- | --- |
| total | summe, ergebnis, zwischensumme, sum, subtotal, result, formula | Subtotal, Formula | Result row: bold, separator line, anchor in the waterfall, not in Σ · “Result rows” |
| pct | prozent, marge, quote, kennzahl, margin, ratio, kpi | KPI | Margin row: % display, Δ in percentage points · no list |
| exclude | nachrichtlich, ausnehmen, memo | — | not in Σ, scales and cascade, shown subtly · “Skip rows (exclude from totals)” |
| hide | ausblenden, versteckt | — | hidden, Σ keeps computing · “Hide rows” |
| davon | of-which, thereof | — | indented and subtle · “Indent rows (davon)” |
| invert | invertieren, kosten, cost | — | rating reversed (higher cost is bad) · “Invert per category” |
| emphasize | hervorheben, highlight | — | IBCS emphasis (EMPHASIZE) · “Highlight categories” |
| graphic | grafik, chart | — | only rows with this token show bar/pin graphics · “Chart only these rows” |
| stock · inflow · outflow | bestand, balance · zufluss · abfluss | — | since 1.55, only in the chart type “Stock & flow”: stock row, inflow, outflow · no list |
| detail | normal, delta, konto, leer | Account, Separator | plain movement row · nothing |

1. **Separators:** separate several tokens per cell with a comma, semicolon, space or `|`; case does not matter — e.g. `total; graphic` or `davon | exclude`.
2. **Union with the lists:** what applies is the union of role and list. The lists under Chart → Table stay as an override for models without a role column; stating something twice does no harm, but a list cannot cancel a token — change the model for that.
3. **Existing reports:** cells with the previous values `sum`, `delta` and `pct` behave unchanged. A cell with flags only (for example just `invert`) makes no structure statement; if the column carries only such cells, the model does not count as a P&L.
4. **Hierarchies:** tokens apply to the leaf that carries the value; parent nodes only inherit the structure of their first child, not flags.
5. **Unknown tokens** (typos, free text such as “Erlös”) are ignored. Only in edit mode, a note at the bottom right of the chart names up to three of them (plus “+n”); readers and exports see nothing.

**Example:** a column `DimKonto[RowType]` next to the account name bound as category:

| Account (category) | Cell in rowType | Result |
| --- | --- | --- |
| Revenue | `Account` | plain row |
| of which export | `davon \| exclude` | indented, not in Σ |
| Cost of materials | `Account; invert` | plain row, rating reversed (cost) |
| Gross profit | `Subtotal` | result row (bold, anchor) |

**One column for both visuals:** the same column feeds the [P&L Statement byDatenWG](../pnl-doku_en.html#data) (role “Row type”: Account · Subtotal · Formula · KPI · Separator). ChartKitchen understands these values directly, so a translating helper measure is no longer needed. The P&L Statement reads only its own values from the cell; extra tokens such as `davon` or `invert` do not disturb it but have no effect there. In the shared column, therefore write `Subtotal` rather than `total` — only the former is also known to the P&L Statement.

### Comments

![Comments: numbered markers ① ② on the affected columns and the matching comment list to the right of the chart.](../doku-assets/feature-comments.png)

![As it looks in Power BI Desktop: Comment mode: numbered markers ①–④ sit on the affected bars, the matching notes appear as a list to the right of the chart.](../doku-assets/pbi/pbi-comments.png)

1. Bind a text measure to the “Comments” role — categories with text get a numbered marker ① ②, the list sits to the right of the chart and stays visible on export.
2. Alternatively enable comment mode under Comments → “Capture comments in chart”: clicking a category opens an input field, the text is stored in the report (bookmark-capable, travels with the PBIX).
3. Show/hide the comment list and set its font size in the same “Comments” card.

### Finance format

![Finance format: negative values in parentheses instead of a minus sign, combined with the P&L row types subtotal, delta and margin.](../doku-assets/feature-finance.png)

1. Under Data labels → “Finance format (parentheses)” negative values are shown in parentheses instead of a minus sign — (1,234) — and zero as “–”.
2. This applies to value and Δ labels including Δ % and matches the P&L row types subtotal, delta and margin.

### Format string: scaling commas and decimals as in the format (since 1.60)

![Columns AC against PY with format #,##0.0, and the reporting unit above the title](../doku-assets/feature-format-commas.png)

*Format “#,##0.0,” on the measure: 81,512 shows as “81,5” (German report locale), the variances with the same decimal. Above it the title line “who” from “Reporting unit (line above)”.*

1. **Scaling commas** (bug fix, no setting): A comma right after the last digit placeholder divides by 1,000, two commas divide by 1 million, as in Excel and Power BI. Up to 1.59 ChartKitchen showed 81,512 with `#,##0.0,` as “82” in the chart and as “81,512.0,” in the table. Since 1.60: `#,##0,` → “82”, `#,##0.0,` → “81.5”, `#,##0,,` shows 81,512,345 as “82”, `#,##0,.00` → “81.51”. With these formats the decimals always come from the format, variances show the same decimals, without the at-most-three-digits rule. Sections for negative values (`#,##0.0,;(#,##0.0,)`) and formats without a thousands separator (`0.0,`) work the same way.
2. If a display unit (thousands, millions …) is selected under Data labels → Display units, it applies and the format does not divide on top. A comma in quotes (`"T,€"`) stays text. Only reports with such formats change.
3. **Decimals as in the format** (Data labels, `labels.decimalsFromFormat`, default off): When on, the labels show the decimals of the measure's format string, like tooltips and the standard visuals: `#,0` → 0, `#,0.0` → 1, `#,0.00 €` → 2; `#` is optional (`#,0.##` shows “12.5” and “12”). The at-most-three-digits rule does not apply, variances show the same decimals. “Decimal places” is hidden when the option is on, the display unit is “None” and the format names decimals; otherwise it still applies.
4. **Limits:** The option only applies while the visual does not scale by itself (display unit thousands or millions in the format pane, or automatically from 10,000); then the visual's rule stays. Percent, per mille, exponent and formats without digit placeholders also keep the visual's rule. Sections with different decimals (`#,0;(#,0.00)`) take the decimals of the positive section. Existing reports draw unchanged while the option is off.

### Rounded zero with or without a sign (since 1.58)

A variance that is not zero but rounds to zero prints with a sign by default (“+0.00M”, “−0.0%”): the direction stays readable next to a pin or bar. The reference sheets write it without a sign.

1. “Rounded zero” (`labels.roundedZero`, Data labels) offers “Keep the sign (+0.0)” (default) or “Without sign (0.0)”. Without a sign the finance parentheses and the “±” of the P&L statement are dropped too: “0.00M”, “0.0%”, “0.0Pp”.
2. Applies to all Δ, Δ % and net labels, the pp texts of table and matrix, the P&L statement, the index Δ of the series lines and the pp labels of the difference markers. Exact zeros never carry a sign.
3. All templates C01 to C25 set “Without sign”. A report that applied a template before 1.58 keeps its display until the template is applied again; the chip “↺ Back to template” does not appear because of it.
4. KPI cards always print a rounded zero without a sign, regardless of this option.

### ChartKitchen title, footers & labels

![ChartKitchen title and footers: "KPI · unit · period: scenarios" with a message line on top, filter context and data status as footers at the bottom.](../doku-assets/feature-title.png)

1. The title (“KPI · unit · period: scenarios”) is built automatically; override the KPI name and period in the “ChartKitchen title” card. Since 1.52.1 it states the unit once in long form (“in mEUR”) and adds no scenario suffix when the period already names scenario codes (section “Scaling according to IBCS 2.0 / ISO 24896”).
2. **Reporting unit (line above)** (since 1.60, `ibcsTitle.unitLine`): the title line “who” above the KPI name, i.e. company, segment or consolidation scope, as in the P&L Statement. Empty = no line. With the line, KPI line and message move down one line and the plot area gets lower accordingly (example in the picture under [Format string](#formatcommas)).
3. Enter a message line (IBCS: SAY) at the top or let “Auto message” build it from the total variance and the biggest drivers.
4. Two footers are available: “Footer (data status · source)” at the bottom left and the filter footer with the bound filter-info measure plus the display state (YTD, Top-N, sorting …).
5. Scale all fonts centrally via Data labels → Size preset (HD/Full HD/UHD — identical to the start-hub bar) and the “Scale all labels %” factor; label density controls the thinning.

### Leaner titles: scatter and technical panel titles (since 1.58)

Grey subtitles that only name the chart type or a possibly wrong scenario are off by default since 1.58. The title row keeps its space, no scale moves.

1. **Scatter and bubble:** no more “Scatter · AC × X name” in the panel title, no “(AC)” at the Y axis title and no “· AC” in the automatic chart title. On a variance axis (such as ΔPL % as a measure, as in C18) “AC” would be wrong. The other title parts (○ bubble size, color = Δ, points outside) stay. Both come back with “Chart type in the panel title” (`chart.scatterTypeTitle`) and “Scenario at the Y axis title” (`chart.scatterScenarioTag`) under Chart → Scatter / bubble.
2. **Technical panel titles:** no “AC · stacked” above stacked columns, bars and areas, no reading aid in the Marimekko, “PY → AC/FC” without “bridge + monthly columns” in the integrated bridge. Scenario and variance titles (AC · FC, ΔPY, ΔPL %), “shares in %”, factor and axis break always stay. To bring them back: “Chart type in panel titles” (`chart.panelTypeTitles`, Chart → Display). Pareto, dumbbell and the waterfall are not affected.
3. Templates C09, C10, C18, C23 and C24 explicitly switch both scatter options off, templates C01, C02, C05, C07 and C25 the panel titles.

> **Existing reports:** the default “off” applies to every report without a stored setting: scatter and bubble lose the type title and the “AC”, stacked charts, Marimekko and integrated bridge their technical subtitles. With the switches on everything looks as in 1.57.

### Monitoring cards (status light & bullet)

![Monitoring cards: status stripe and background traffic light judge AC against the benchmark, with a ΔBM row and a bullet micro-chart per tile.](../doku-assets/feature-cards-status.png)

![As it looks in Power BI Desktop: Monitoring cards per country: the coloured status stripe on the left judges AC against the benchmark, with the ΔPY value in absolute and percentage terms below.](../doku-assets/pbi/pbi-monitoring.png)

1. In KPI-card mode, under Chart → KPI cards, set the status basis: against the variance basis (ΔPL/ΔPY) or against the bound benchmark measure.
2. The background tint (traffic light) with its intensity and the highlight direction (both / only bad / only good) rate AC against that basis.
3. Show the bullet against the benchmark (optionally zoomed to the target range) and the mini bridge as needed; with “Same scale for all cards” all mini bridges share one scale; you can sort by deviation (biggest top-left).
4. The benchmark role must be filled for the benchmark rating.

### Trend cards: KPI cards with a time series

1. In addition to the category, drag a time field into the “Trend (time)” role — every KPI card becomes a series (since 1.47).
2. Under Chart → KPI cards pick the mini chart: a sparkline (with a PY ghost line, FC dashed, the last actual point labelled) or zero-based columns (negatives below the zero line, FC hatched) — or Off.
3. The card value shows “Last value” (default — the Δ rows and the traffic light consistently refer to the same period) or “Sum”.
4. Without a trend field everything stays exactly as before; other modes ignore the role (the rows are re-aggregated).

### KPI cards: calm grid, missing basis and hidden rows (since 1.58)

Since 1.58 a card band reads like a table: same positions, same rows, same notation. There is no new option for it.

![Three card bands with sort button, +1 Δ mark and PY n.a.](../doku-assets/feature-cards-158.png)

*Top: sort button in the title row, the Δ blocks of all cards in the same place, typographic minus. Middle: “+1 Δ” above the Δ block reports a hidden row. Bottom: the first year card has no previous year and shows “PY n.a.”.*

1. **Δ block at a fixed position:** in the flat layout the Δ block of every card starts in the same place, after the widest title or value column; the Δ values line up. If there is nothing to draw on the right (no mini bridge, no trend, no bullet), the block moves towards the middle of the card, at most up to the middle.
2. **One row grid for all cards:** all cards share the rows any card shows (reference values first, then ΔPL, ΔPY, ΔBM in a fixed order). If a card lacks a basis, its place shows a grey “PY n.a.” or “PL n.a.”.
3. **Typographic minus:** card value, reference value rows and trend label write negative values with “−” like the Δ rows. Text prefixes and units stay unchanged.
4. **Rounded zero without a sign:** a value that rounds to zero always appears without a sign and without parentheses in the cards (“0.0M€ · +0.1%”), regardless of `labels.roundedZero`. Color, arrow and status strip still follow the unrounded Δ; a row only turns grey when Δ and Δ% both read zero.
5. **Hidden rows are counted:** if a Δ row does not fit on the card, “+n Δ” appears (with reference value rows a neutral “+n”). The tooltip lists the hidden rows; the mark can be reached by keyboard and is visible in the export.
6. **Sort and exception buttons with their own place:** the buttons ↕ and ⚠ no longer sit on top of the last card. They stand on the right of the visual's title row, compact in the tile header for small multiples, otherwise in a header row of their own or, if the height is missing for that, compact in the corner of the last card of the first row. Without a title and with an active mode chip (comment, structure, comparison) the visual reserves a band at the top for the chip and the buttons. The export draws no buttons.
7. **Low cards:** if the height is not enough, the value shrinks first, then title and value move together, finally the value stands alone (the title stays in the tooltip). Card text no longer reaches below the edge.

> **Existing reports:** in the flat layout the Δ block sits at a new position, further right when the bars are off. Rounded zeros lose their sign and finance parentheses, negative card values show “−”, cards without a basis show “PY n.a.” or “PL n.a.”. In the stacked layout only the width of the label column and the n.a. rows change.

### New in 1.61: notation and handling (wave 5)

Every item is a new switch or template value. Existing reports draw unchanged until you set a switch or re-apply a template.

1. **Neutral variance:** “Neutral per category” (Chart › Comparison & variance, `chart.neutralList`) or the row type token `neutral` draws variances without a rating in blue (Colors › “Neutral variance”, default #2F75B5), FC hatch included.
2. **Color presets:** Colors › “Variance color preset” now offers “Green/red (classic)” (#8CB400/#FF2600 as in the P&L Statement) and “B/W print” besides teal/red and blue/orange: good dark grey, bad mid grey with horizontal stripes, neutral light grey. Blue/orange shows neutral in purple, because blue is “good” there. “Stripes for bad variance” lays the stripes over bad areas in any preset as a second channel; the diagonal hatch stays reserved for the forecast. High contrast keeps foreground and background.
3. **Number, unit and time style** (Data labels): “Number style” notation writes 1 234 with a narrow space (U+202F) and a true minus (labels, variances, Δ % and totals; not yet scatter axes and table row formats). “Unit style” always short writes kEUR and mEUR in German too. “Time style” notation writes date categories as ISO dates (2026-03 or 2026-03-05), the cumulated view as “_Dec”, the rolling one as “~Dec” (up to the last drawn period) and periods as “Jan..Mar”. As the category names change, lists such as “Highlight categories” then name “2026-03” instead of “Mar 26”.
4. **Cap variance outliers** (Scale › Scale sync, `scale.capOutliers`): in columns, bars and line a variance far beyond the others (Tukey: above Q3 + factor × interquartile range, from 8 values on, factor 4 by default as in the P&L Statement) ends at the largest regular variance with a double stroke and a triangle in the growth direction; the label shows the true value. “Δ % pins” or “Pins and Δ bars”; a fixed Δ scale takes precedence over capping the bars. No cap with a year column, a large tile, variance-only tiles or Σ, Ø or rest tiles.
5. **Title package** (ChartKitchen title): “Message position” above the title; “Auto message style” full sentence in the report language (“Revenue is 175 (14.6%) above PY; strongest driver Dec (+160), weakest Sep (−3).”); “Sort order in title” appends “sorted (↓)”; “Benchmark in title” names “BM” with the benchmark measure’s name; “Automatic period” time axes only leaves structure charts without a period; in the unit line `{filter}` inserts the text of the Filter info role.
6. **Narrow ratio elements** (Chart › Display): automatic draws measures with a % or ‰ format half as wide (1/3 of the category), always draws every measure that way.
7. **CAGR trend arrow** and **average marker (⌀)**: the arrow links the first and last positive value and names the rate per period; the ⌀ line uses the reference line as long as no own one is set (columns, bars and line without stacks and small multiples; rest and sum rows do not count).
8. **Source, as of, adjustment** (ChartKitchen title): add “Source: …” and “As of: …” to the footer; an adjustment note puts “*” behind the KPI name and explains it in the footer.
9. **Chips in edit mode:** when text lies under “☰ Start” and “↺ Back to template” and one step above as well (table, dense charts), the chips rest invisible and appear on hover or keyboard focus. A PDF export of the edit view no longer covers a data row; printing always hides the chips.

### KPI cards and titles in edit mode (since 1.60)

1. **Comment number of the KPI card:** In narrow flat cards the number sat on the Δ text. It now sits above the Δ block; only cards with this overlap change.
2. **Title before the mode chip:** In comment, structure and compare mode a long title ends with “…” before the chip instead of running underneath it. The line breaks stay as without the chip, so the chart does not jump when switching. With the chip menu closed the title runs through; reading mode and export stay unchanged. This applies to every mode with a title, not just KPI cards.

### Dark mode (appearance)

1. Under Colors → “Appearance” choose Auto · Light · Dark (since 1.43). “Auto” detects dark report themes from the luminance of the theme background color; for manually darkened pages without a dark theme, “Dark” is the explicit switch.
2. In dark mode, ink, paper and secondary grey switch to light tones; halos and hollow markers fill with the dark page background so they blend with the page.
3. Color pickers still on their light defaults (AC/PL, PY, good, bad) are replaced automatically by their light counterparts — colors you chose yourself stay untouched. The blue/orange preset lightens accordingly.
4. The start hub, the demo gallery and the HTML overlays (row search, structure menu, comment editor) follow the appearance; high-contrast mode remains its own path.
5. Since 1.44 the visual also draws the hover tooltip itself in dark mode: a dark box, light text, the category as header — in light mode the native Power BI tooltip remains.

### Large data: loading up to 30,000 rows

1. Power BI hands a visual its data in windows of 1,000 category rows. Up to 1.48 the visual silently stopped at the first window; since 1.49 ChartKitchen fetches the further segments.
2. While loading, a subtle “⏳ n rows loaded …” appears at the bottom right. The first window is drawn right away and, once everything has arrived, the complete data set once.
3. If Power BI refuses further segments (the host's memory limit of about 100 MB) or the safety limit of 30,000 category rows kicks in, a note in the chart says that the data is incomplete — there is no silent truncation any more.
4. Since 1.60 columns, bars, line and the other drawing modes draw at most 5,000 categories (see [next section](#drawcap)); the table still shows up to 30,000 rows.
5. Up to 1,000 rows nothing changes.

### At most 5,000 categories per drawing (since 1.60)

![Columns over 6,000 days, the last 5,000 drawn, date axis labelled at intervals, note below](../doku-assets/feature-draw-cap.png)

*6,000 daily values as columns: on the time axis the visual draws the last 5,000 periods without a rest. The dense axis shows full date labels at intervals; the note “Letzte 5.000 von 6.000 Perioden gezeichnet” (English: “Last 5,000 of 6,000 periods drawn”) sits on its own line below.*

1. Columns, bars, line, stacks, KPI cards and the other drawing modes draw at most 5,000 categories from 5,002 categories on (counted across all tiles); up to 5,001 everything stays the same. This keeps very long axes usable: stacks with 10,000 × 3 values draw in about one second instead of 23 to 34 s.
2. **Without a time axis** the 5,000 categories with the largest magnitude stay (sum of |AC or PL or FC| over all their points), so large losses and pure plan periods stay too. They keep all series in data order, the rest is combined at the end into “Rest (n)”, one rest row per series; a rest row from Top N takes in the cap rest. Note on its own line below the chart: “5,000 of N categories drawn, the rest combined”.
3. **On a time axis** (every category level is time: date values or mostly time labels such as month, quarter, week, year, date, e.g. year › quarter › date; customer › month is not a time axis) and in the cumulative view the last 5,000 periods stay, without a rest: by date or by the detected period (the newest also with descending data), otherwise in the axis order of the tiles. A hierarchy year › customer does not count as a time axis. Note: “Last 5,000 of N periods drawn”.
4. **Drawn first** (without a time axis; they count towards the 5,000 and are themselves capped by rank beyond 5,000): rest rows of the data (“Others”) and highlighted categories (“Highlight categories”, row type flag `emphasize`, ellipse addresses, leaf names of a hierarchy); then categories with a comment, as long as there is room.
5. The cap only applies after YTD, QTD and R12, Top N, exception filter, Σ and Ø tiles and Ø basis, so these see all data; if Top N or the filter already shorten the list, there is no cap. In small multiples all tiles show the same selection and the same rest. The note also shows in reading view and covers no axis label; if the 30,000-row limit applies as well, both lines stack.
6. **Dense category axes:** If a band is narrower than about three characters (e.g. thousands of days), since 1.60 the axis shows every n-th label in full length instead of only the edges and extremes cut to one or two characters (“2”). The last period is labelled, a highlighted category stays bold in full length; a label that would reach past the edge of its tile is dropped. Wider bands (e.g. 12 columns with long names) draw as before. This applies in columns and line as well as in stacks, Pareto, waterfall, area and stock and flow, also without the cap.
7. **No cap:** table (up to 30,000 rows), scatter, P&L statement and data with a row type.
8. **Limits:** On the time axis there are no exceptions, the axis stays without gaps. Comments and highlights of older periods are then dropped (comment numbers still count from the first period of the data), title Σ and year column add up the drawn periods, cumulated values all of them. The union of categories counts, not the marks: 6 tiles with the same 5,000 categories stay uncapped, 4 tiles with 2,000 own categories each are capped. With stack blocks the cap rest row sits outside the blocks.

> **Existing reports:** Up to 5,001 categories nothing changes. With more categories in a drawing mode the picture changes visibly: a rest category with a large value, scale and labels follow it; on time axes the oldest periods are missing.

### Locked instead of silent chips

1. Since 1.49, in-chart buttons that would have no effect in the current state are dimmed and not clickable; the tooltip names the reason. A click on them saves nothing.
2. Typical cases: YTD on P&L rows or with a single period · ⇅ when the order already equals the impact sort · ⚠ when there is nothing to condense (e.g. benchmark cards without ΔPY/ΔPL) · the card sort without a comparison value · ▶, ⇅ and ΔPY|ΔPL of a bridge that only shows its hint.
3. P&L Statement locks its toolbar buttons by the same rule.

### High contrast: patterns instead of colour

1. In Windows high-contrast mode ChartKitchen takes its colours from the host palette since 1.49 — foreground, background and `foregroundSelected` for highlight and hover.
2. Status then lives in the pattern instead of the colour: good filled, bad hollow, immaterial dashed — in the KPI cards (status stripe, mini bridge) and in the scatter status too. The PY line in line mode is dashed.
3. The start hub and the field guide use the same palette. Without high contrast nothing changes.

### Empty state: start hub, demo, field guide or own message

1. In the *Empty state* card, “Empty state in edit mode” decides what you as the author see while no data is displayed: **start hub** (default since 1.50, chapter 03) · **demo gallery** (pick a chart type, the behaviour up to 1.49) · **field guide** (which field goes where, ✓ on bound roles) · **own message** (title and text below).
2. The field guide and the own message carry switch buttons, among them “☰ Start hub”; a click saves the chosen mode.
3. Custom title and custom text (since 1.44) replace the “ChartKitchen byDatenWG” branding whenever no data is shown (empty field wells or a selection without rows).
4. Readers and exports never see the hub, the gallery or buttons, but since 1.51.1 the calm landing card — with your title and text, if set.
5. Since 1.60 “Docs button in the start hub” (`emptyState.showDocsButton`, default on) hides the “📖 Open docs” button in the start hub bar; the visual then opens no web page.

### Scaling according to IBCS 2.0 / ISO 24896

Since 1.52 ChartKitchen scales every chart type according to IBCS 2.0 / ISO 24896: one unit, one scale across all panels of a chart, otherwise a visible factor. IBCS serves as a reference; the visual is not certified.

> **Existing reports change their look.** This is intended and cannot be switched off: Δ panels get flatter because they show the true size of the variance, columns and bars get a little wider, Δ numbers shorter. Review pages built around fixed panel heights (screenshots, subscription PDFs) after the update.

1. **Δ in the scale of the base.** Absolute Δ panels (ΔPY, ΔPL, double variance, the ΔPY step above the P&L waterfall) are drawn at the same scale (px per unit) as the base chart. Their height (columns) or width (bars) follows the Δ span plus room for the labels; fixed height shares are gone. Likewise the table’s Δ bars run at the scale of the AC·PY bar column and the P&L statement’s Δ column at the scale of the cascade. Δ% pins keep their own scale because they show a different unit.
2. **Magnifier instead of silent enlargement.** If the largest variance would be too small to read at the base scale, the visual enlarges the Δ panel by a round factor (2, 4, 5, 10, 20 …) and says so: title “ΔPY ×4” and a light-blue scale band at the same value in the base and the Δ panel. Table and P&L statement show a factor in the column header (“×0.5”, “×4”), the bridge panel of columns/bars with waterfall bridge in its title (“PL → AC ×0.025”). Nothing is enlarged without a mark.
3. **Widths.** Columns and bars for absolute values take 2/3 of the category in every slot-based mode (columns, bars, bridge panel, waterfall, vertical category bridge, Pareto, stacked). Δ columns below a line are as wide as the slot.
4. **At most three digits.** Numbers in charts have at most three digits, counted after rounding (“161.8K” becomes “162K”, “99.96” becomes “100”). The largest variance sets the decimals of the Δ labels; small values that would otherwise round to zero get extra digits (“+0.04M”). Values below the display threshold show “0” without unit or sign; a Δ that is not zero but still rounds to zero keeps its sign (“+0.0”, since 1.52.2), negative Δ use the true minus sign. KPI cards of the same unit give value and Δ the same decimals, without extra digits on the Δ (since 1.52.2). Scatter and bubble name the unit in long form in the axis title (“in thousands”), the Ø line and the size caption go without K/M. Table and P&L statement keep their decimals. With “Sum-safe label rounding” one precision applies to labels and Σ so the total adds up.
5. **Same scale across small multiples and cards.** Small multiples share their value range and magnifier factor. A tile’s ⤢ zoom states its scale relative to the overview next to the group name (“scale ×3.5 of the overview”), and the Δ panels follow the enlarged base. For KPI cards, Chart → KPI cards → “Same scale for all cards” (`chart.cardSameScale`, since 1.51.2, default off) switches on one common scale for all mini bridges: equal amounts give equally tall bars. Meant for cards of one measure per category; leave it off for cards with different units.
6. **Integrated bridge (C05).** Anchors, bridge steps and month pairs have the same width (2/3 of the category), the month columns stand on the anchor scale. Only when they would reach into the cascade or be unreadably small do they get a round factor, stated in the panel caption (for example “×0.5”) plus a scale band. The bridge steps are drawn at their true height with a 1 px hairline below; there is no minimum height any more. With AC&FC and PY (two scenarios) PY is a grey, offset column as in C03; the PY triangle only appears with the third scenario (AC + PY + PL).
7. **Shortened bridge anchors.** Chart → Bridge → “Shorten anchors (axis break)” (`chart.bridgeBreak`, default off) shortens the total anchors with a visible ⫽; the steps above run on one linear scale and become readable. C05: month columns in the lower band with a stated factor, the cut is named in the caption (“axis broken from 45.0M”). C06 vertical: anchors PY, PL and AC with ⫽. C12: switches on the axis break under Scale → Waterfall axis while that is set to “Off”. The axis is only cut when every level lies above the cut; small multiples with the same scale stay zero-based.
8. **Unit once in the title.** The title states magnitude and unit in long form (“Net revenue in mEUR per channel”, “in k hl”), never a bare “M” or “K”. If the measure name has no unit, the visual adds it from the format string. Scatter and bubble carry their units on the axis titles. If you switch Data Labels → “Unit on every label” off (`labels.unitSuffix`, default on), labels show the number only (“18.5”) and KPI cards use one common unit for all cards. The abbreviation stays “K” as in Power BI.
9. **Scenario suffix without repetition.** If the period in the ChartKitchen title card already names scenario codes (AC, PY, PL, BU, FC), the visual appends nothing. Otherwise it builds the suffix from the variance basis and the bound roles; the actual is called “AC&FC” when a forecast share is shown. Waterfall, category bridge, Pareto, dumbbell and slope name only the basis.
10. **Line notation (C08).** All absolute lines have the same weight: AC dark solid, PY light grey solid, PL hollow (outline with a light core), only FC dashed. The AC label sits above the point when AC is on top and below it when AC is at the bottom.
11. **Stack legend at the stack.** For stacked columns and bars (C01/C02) the series names sit right at the stack: next to the last column for columns, for bars each series above its widest segment (since 1.52.2 also when the first bar does not carry every series). When they do not fit (overlap, negative segments, small multiples), the key stays at the top. Switch: Chart → Display → “Stack legend at the stack” (`chart.stackLegendDirect`, default on). A stack with only one labelled segment shows the value once.
12. **Control menu ☰.** Chart → Interaction in the report → “Fold chart controls (☰)” (`chart.chipMenu`, default off) puts the in-chart controls (sort ⇅, YTD, ⫽ axis, ΔPY|ΔPL, ▶, exception chip, mode chips, card sorting, scatter play, P&L view) behind a small ☰ at the top right. One click unfolds them, ✕ folds them again; nothing is saved. Off: everything visible as before.

### Scaling guarantees & axis break (waterfall)

1. Since 1.45 hard scaling guarantees apply: the ΔPY and ΔPL panels share ONE scale (absolute and %), bridges include every cascade intermediate in the scale, stacked small multiples share a common scale, and values and variances use ONE unit scale — no more “k€ next to thousands”. Formats with their own prefix (“#,0 T€”, “Mio €”) switch the auto unit off.
2. “Scale minimum maximum” and outlier capping now also apply in the waterfall; the ⫽ marker sits on every capped element (PY, PL, BM, line).
3. Δ% shows “n.a.” when the basis is 0 or the sign flips between basis and actual — instead of misleading values like “−250 %”. P&L cost rows with a consistently negative basis keep their percentages.
4. Axis break in the waterfall (IBCS UN 5.3, since 1.45): under Scale → “Waterfall axis” set the break to Off · Auto · On; the axis is only cut when all anchors and deltas sit entirely above the break. Anchors become stubs with ⫽ across the full bar width; a title suffix and the export footer disclose the break, and small multiples share ONE break. For the integrated bridge and the vertical category bridge, “Shorten anchors (axis break)” under Chart → Bridge is available since 1.52.1; since 1.53 the cut on all-negative bridges is mirrored below the zero line, and a cut never crosses zero.
5. Alternatively click the in-chart chip “⫽ axis”: it toggles the break, highlights itself on an auto suggestion, and is disabled when a break would be invalid — the tooltip names the reason or the blocking tile.

### Common scale: maximum minimum and scale measure (since 1.60)

Equal amounts should be equally long on a report page. So far the scale minimum maximum did this as a fixed number. Since 1.60 two more ways exist: a counterpart for negative values and a measure that carries the scale along with the slicers.

1. **Scale maximum minimum** (Scale & reference line → Scale sync, `scale.fixedMin`, right after the minimum maximum): the value axis reaches down at least to this negative value, smaller data values still extend it. So tiles and visuals with and without losses share the same scale. Default 0 = automatic; a positive value has no effect because the axes start at zero. Applies in columns, bars, line, waterfall, table, stacks, stacked area, series lines, stock & flow and dumbbell with a shared scale; the variance panels stay symmetric.
2. **Field roles “Scale maximum (measure)” and “Variance scale maximum (measure)”** (`scaleMax`, `scaleVarMax`): a measure sets the scale minimum maximum or the variance minimum maximum and wins over the number in the format pane, even when it is smaller. The largest value of the query counts. If the field is bound but empty or not positive, the visual scales automatically; the number in the format pane does not apply then. With “Cap outliers at maximum” the value also acts as a hard cap; the switch appears as soon as the role delivers a value.
3. **Typical measure:** the largest value of all visuals on the page via `ALLSELECTED`, so the scale follows the slicers.

```
Skala Max Umsatz =
VAR _max =
    CALCULATE (
        MAXX (
            SUMMARIZE ( 'Umsatz', 'Region'[Region], 'Datum'[Monat], 'Datum'[Monat Sort] ),
            MAX ( MAX ( [Umsatz AC], [Umsatz PY] ), [Umsatz PL] )
        ),
        ALLSELECTED ( 'Region'[Region] ),
        ALLSELECTED ( 'Datum'[Monat], 'Datum'[Monat Sort] )
    )
RETURN
    IF ( NOT ISBLANK ( [Umsatz AC] ), _max )
```

1. If the category has a sort-by column, `ALLSELECTED` must name both columns (here Monat and Monat Sort, month and month sort). Otherwise every row of the visual keeps filtering the sort column, and the maximum only applies to its own row.
2. The `IF ( NOT ISBLANK ( … ) )` keeps the role empty where there is no actual. A measure that returns a value in every combination otherwise brings empty categories into the query.
3. The maximum runs over the same level the visual draws: here region × month for small multiples; without tiles the month is enough.
4. **Limits:** There is no role for a minimum; the maximum minimum stays a number. A waterfall with an axis break draws from the break, the maximum minimum has no effect there. Integrated bridge, category bridge, P&L statement and Pareto know neither the minimum maximum nor the maximum minimum. Without a bound field everything stays as before (same query, same drawing).

### Cross-filter, tooltips & bookmarks

1. Clicking a category filters the other visuals on the page (cross-filter). Exceptions: while comment, compare or structure mode is active, clicks do not cross-filter.
2. In the other direction, since 1.46: a selection in another visual always **filters** ChartKitchen — Power BI no longer offers the “highlight” interaction for this visual. Σ header and scales therefore work consistently on the filtered data during cross-interaction; the visual's own selection (click, Ctrl = multi-select) still dims locally.
3. In scatter/bubble mode there is additionally a rectangle selection since 1.48: dragging a rectangle on empty plot area selects all contained dots as ONE multi-select and filters the other visuals (cross-filter). A click on empty area clears the selection as before.
4. On hover, default and canvas tooltips show values, variances, series and comment; canvas tooltips (report-page tooltips) are supported. In dark mode the visual draws the hover tooltip itself (a dark box with the category as header).
5. Interactive states are bookmark-capable: the variance basis, the YTD view, in-chart sorting, expanded rows/columns, captured comments and column widths travel with the report or the bookmark.
6. **Bookmarks do not switch format properties:** Power BI stores filters, slicers, selection and visibility in a bookmark, not the settings of the format pane. “Ellipse around”, “Highlight”, a fixed report month or a template therefore do not change with the bookmark. For switchable views drive the values by data (role, slicer, measure) or use two visuals with bookmarks for their visibility. What the visual stores itself (selection, YTD chip, sorting, column widths) does travel with it.
7. Since 1.49 bookmarks also restore the **selection**: a bookmark with selected categories (likewise a selection set by another visual) dims the other marks as after a click; a bookmark without a selection removes the dimming.

### Export: desktop PDF, print and the limit in the Power BI service

1. **What happens in the export context:** the visual shows a calm still image — no buttons or toolbars, data marks are no longer focusable, titles that are too long wrap onto a second line, bar panels reserve room for the widest label. The export writes nothing back to the report (no bookmark or column-width changes, no comments).
2. **Everything expanded:** with the switch Chart → Display → “Export: expand all levels” (default on), table, matrix and P&L statement render all row and column levels expanded; the expand arrows are omitted. Off = the export shows the current state.
3. **Matrix:** if the expanded months do not fit the tile, the export falls back first to the report's expand state and then to collapsed quarter blocks instead of cutting quarters off; the “… +n” hint sits in the header of the name column.
4. **Tested** is the layout for monthly columns with Δ, structure bars, category bridge, P&L waterfall and matrix with a YTD column, each as an A4-landscape tile (1100×620), half page (540×620) and PowerPoint tile (960×540), in HD and Full HD.
5. **The honest limit:** according to Microsoft, PDF/PowerPoint export and subscription emails in the Power BI service render only *certified* visuals; ChartKitchen is not certified until the AppSource certification (the submission is in preparation, no date can be promised). There the export option is greyed out or the visual is missing, and subscription emails show an error icon. **Until then** export works via **Power BI Desktop** (File → Export → PDF) and **browser print**. Background, sources and admin checklist: [Security & operations](../visuals-sicherheit_en.html#deployment).

## 08 · Settings reference

The following schematics show the structure and order of the format pane (naming as in Power BI). Each card and subgroup appears as a schematic sketch next to its settings table, so you can locate every toggle and dropdown in the pane itself. The German format pane is shown; the English pane is laid out identically.

Since 1.45 the format pane follows the working order: the Chart card sits at position 1, “Orientation” is now called “Chart type”, and the card order is Chart → ChartKitchen title → Data labels → Category axis → Colors → Scale & reference line → Comments → Empty state. The sketches show the cards schematically (state before the pane rework); all setting names and effects are unchanged.

![Schematic: Format pane: the visual's eight cards (collapsed). Pane order since 1.45: Chart, ChartKitchen title, Data labels, Category axis, Colors, Scale & reference line, Comments, Empty state (sketch: arrangement before 1.45, card names up to 1.59). German format pane shown; the English pane has the identical structure.](../doku-assets/pane/pane-overview.png)

> The tables below list every setting in the format pane, grouped by cards and groups. Since 1.45 the Chart card is regrouped in the pane (Chart type · Comparison & variance · Data & time · Interaction in the report · Appearance · Small Multiples · Bridge · Table · KPI cards) — a pure display reordering; names and effects of the settings are unchanged. The “Chart” card bundles most settings; many apply only in certain modes (e.g. the “Table”, “Small Multiples”, “Bridge” and “KPI cards” groups).

> **Names since 1.60:** the format pane and the interface no longer use IBCS as a label. The card “IBCS title” is called “ChartKitchen title” (switch “Show title”), “IBCS colors” is called “Colors”, “IBCS chart template” is called “Chart template”, the chart types “Table (IBCS)” and “P&L Statement (IBCS)” are called “Table” and “P&L Statement”. Start hub, tour and field guide speak of “chart templates” and “scenario notation”. Property and object names stay (`ibcsTitle`, `colors`, `chart.template`), existing reports load unchanged. The format pane sketches still show the old names.

### Chart

#### Layout

![Schematic: Format pane → Chart: chart type (formerly “Orientation”), variance basis and the deviation options (sketch: state before 1.45). German format pane shown; the English pane has the identical structure. State before 1.58: the settings new since 1.58 are not shown, the table lists them.](../doku-assets/pane/pane-chart-layout.png)

| Setting | Description | Options / default |
| --- | --- | --- |
| Chart template | Since 1.49, first position of the Chart card (group Chart type): a starting point after the IBCS chart templates — sets chart type, variance basis, variance panels and the matching switches in one step; afterwards every setting is free to change. C01/C02 stack via the “Stack series” field, C10 additionally needs “Bubble size”, C13 keeps the chart type and needs “Small Multiples”. C14 to C16 are bar tables vs. plan (sorted by ΔPL, ΔPL % or AC), C17 the horizontal category bridge, C18 the variance scatter, C19 columns vs. plan with a year column, C20 stock and flow over time, C07 the stacked area over time with a total line, C21 the cumulated line with R12 and month columns, C22 the series lines with an index, C23 the scatter time path (07D, 07E), C24 the bubbles with a share sector and a total bubble (10E, 10G), C25 the Marimekko (02F). Not included: C11. | Options: Off (no template) \| C01 · Stacked columns (series) \| C02 · Stacked bars (series) \| C03 · Columns + variances (PY) \| C04 · Bars + variances (PL) \| C05 · Integrated bridge (time) \| C06 · Category bridge vertical \| C07 · Stacked area (08A) \| C08 · Line (long time series) \| C09 · Scatter \| C10 · Bubble (scatter + size) \| C12 · Waterfall / bridge \| C13 · Small multiples \| C14 · Bar table by ΔPL (04A) \| C15 · Bar table by ΔPL % (04B) \| C16 · Bar table by AC (04C) \| C17 · Category bridge horizontal (06E) \| C18 · Variance scatter ΔPY % × ΔPL % (10F) \| C19 · Columns vs. plan + year column (03B) \| C20 · Stock & flow (08E to 08H) \| C21 · Cumulated line with R12 and month columns (07C) \| C22 · Series lines with index (07A) \| C23 · Scatter time path (07D, 07E) \| C24 · Bubbles with share (10E, 10G) \| C25 · Marimekko (02F) · default “Off (no template)” |
| Chart type | The chart mode — called “Orientation” until 1.45; since then at the very top of the first card in the format pane. | Options: Columns (Time) \| Bars (Structure) \| Line (Time, many points) \| Waterfall / Bridge \| Integrated Bridge (Time) \| Category Bridge (Structure) \| Table \| Pareto (Structure) \| Dumbbell (Structure) \| Slope · Before/After \| KPI Cards (Tiles) \| P&L Statement \| Scatter / Bubble (Correlation) \| Stock & flow (time), since 1.55 · default „Columns (Time)“ |
| Smart-Start suggestions | Shows a subtle suggestion chip top-left of the chart when the bound fields clearly point to a better-fitting mode (e.g. date + AC + PL → columns with ΔPL). Only visible in edit mode, never in the read view or in exports. | On / Off · default On |
| Variance basis | Basis for the variance panels. Auto: PL if available, otherwise PY. | Options: Auto \| Previous Year (PY) \| Plan (PL) \| Prior-month FC (revision) · default „Auto“ |
| Absolute variance (ΔAC) | — | On / Off · default On |
| Relative variance (ΔAC %) | — | On / Off · default On |
| Dual variance (PL + PY) | Additionally shows the variance panels for the second basis — ΔPL and ΔPY at the same time (requires PY and PL). | On / Off · default Off |
| PY as triangle (AC + PY + PL) | Notation after IBCS with three scenarios: when AC, PY and PL are bound, the previous year is shown as a grey triangle (▶) at the column/bar edge at PY height instead of as a third column — less cluttered. Off = PY shown as a grey column again. In the integrated bridge (C05) the triangle only appears with the third scenario since 1.52; with AC&FC + PY, PY is a grey, offset column. | On / Off · default On |
| Total (Σ) header | Shows the total and the total variance as a header row. | On / Off · default On |
| Year column (own scale) | Since 1.54 (property `chart.yearColumn`), columns only: a Σ column (AC + FC against PY or PL) to the right of the months, on its own scale. A blue scale band at the same value in the months and the year column shows the difference between the scales; Δbasis and Δbasis % of the year sum sit in the variance panels. Replaces the Σ header. Not with cumulative view, waterfall bridge or stacks. | On / Off · default Off |
| Year column label | Since 1.54 (`chart.yearColumnLabel`): text under the year column, e.g. “2025”. Empty = “Σ”. | Free text · default empty |
| Year column comment | Since 1.60 (`chart.yearComment`), with the year column: numbered marker at the year Δ (number after the months) and a footnote in the comment panel. Applies to every year column; a text entered at the year column in comment mode is added. Empty = no comment. See [Line, scatter time path and year column](#lines160). | Free text · default empty |
| Group separator every N categories | Draws a thin separator line after every N categories, across all panels — for structural comparisons with natural subgroups (e.g. regions). 0 = off. | 0–50 · default 0 |

#### Analysis

![Schematic: Format pane → Chart → Analysis: cumulation (YTD), moving average, Top N, highlighting, inversion, materiality and pin shape. German format pane shown; the English pane has the identical structure. State before 1.58: the settings new since 1.58 are not shown, the table lists them.](../doku-assets/pane/pane-chart-analyse.png)

| Setting | Description | Options / default |
| --- | --- | --- |
| Cumulative (YTD) | Switches all panels to a cumulative view: columns, Δbasis and Δbasis % show year-to-date values. | On / Off · default Off |
| Cumulation kind | YTD resets at the start of the fiscal year, QTD at each quarter start, R12 sums the last 12 periods on a rolling basis. Month detection uses the category labels (Jan…Dec, 01…12). | Options: YTD (year to date) \| QTD (quarter to date) \| R12 (rolling 12 periods) · default „YTD (year to date)“ |
| Fiscal year starts in month | 1 = January … 12 = December. Determines where YTD/QTD reset (e.g. 4 for a fiscal year starting in April). | 1–12 · default 1 |
| Aggregation over time | Since 1.56 (`chart.timeAggregation`): how YTD, year column, table tree, Trend periods, card trend and Σ header aggregate over time, as a sum or as the last value (point in time, e.g. stock, headcount; year column and Σ header are then labelled “End”, YTD has no effect). Rows with the token `stock` always take the last value. The last value applies only across time levels (periods as labels); accounts, regions and plants sum. | Sum \| Last value · default Sum |
| YTD button in chart | Shows a clickable "YTD" button at the top right of the chart (Columns/Line) — the end user toggles the cumulative view directly in the report; the choice is persisted. Off by default. | On / Off · default Off |
| Moving average (periods) | Thin overlay line with a moving average over N periods (Columns/Line). 0 = off. | 0–24 · default 0 |
| Top N (bars) | Structure modes (Bars, Category bridge, Table, Dumbbell, KPI cards): shows the N largest categories, the rest is aggregated. 0 = all. | 0–50 · default 0 |
| Highlight categories | Comma-separated category names to emphasize (IBCS EMPHASIZE), e.g. the current month. Since 1.53 alternatively as token `emphasize` in the “Waterfall type” role (rowType, [token table](#rowtype)) — what applies is the union of role and list. Since 1.59 also addresses such as `Dec@Software`, `South\|Jun`, `Σ` and `ray:0.70` (see [Ellipse on single elements](#ellipsetarget)). | Free text · z. B. Jul, Aug |
| Highlight style | Since 1.54 (`chart.highlightStyle`): highlighted categories as a subtle band behind the category (default) or as an ellipse around their numbers (value, Δ, Δ %), like the circles in the IBCS sheets 04A and 06E. The category name is not circled. | Options: Band behind the category \| Ellipse around the values · default Band |
| Ellipse around | Since 1.59 (`chart.highlightTarget`, only with the ellipse style): which number of a highlighted category is circled, see [Ellipse on single elements](#ellipsetarget). If the chart has no such number, there is no ellipse. Templates C14, C15 and C16 set Δ, Δ % and Value. | Options: All numbers of the category \| Value \| Variance Δ \| Variance Δ % · default “All numbers of the category” |
| Difference markers | Since 1.55 (`chart.diffMarkers`): stored differences between two categories, separated by “;”, at most 4. “2025 > 2026” draws a level line, difference bar and Δ with Δ % beside the second category; “@Series” measures one series in a stack, a trailing “!” drops Δ %. Unknown names are skipped. | Free text · e.g. 2025 > 2026 |
| Invert (higher is bad) | For cost KPIs: a higher value is bad (red), a lower value is good (green). | On / Off · default Off |
| Invert per category | Comma-separated categories whose rating is reversed (e.g. cost rows next to revenue rows in KPI cards or the P&L table). Applies in addition to the global invert switch. Since 1.53 alternatively as token `invert` in the “Waterfall type” role (rowType, [token table](#rowtype)) — what applies is the union of role and list. | Free text · z. B. Opex, Materialaufwand |
| Neutral per category | Since 1.61 (`chart.neutralList`): comma-separated categories whose variance is not rated; they appear in the “Neutral variance” color. Or via the row type token `neutral`. | Text · default empty |
| Compare on click | Columns/Bars only: clicking two columns/bars shows the difference (absolute + %) as an overlay — clicks then no longer cross-filter. Clicking empty space resets. Off by default. | On / Off · default Off |
| Materiality from (absolute) | Materiality threshold: variances below this absolute amount are shown in grey instead of red/green (panels, waterfall steps, table). 0 = off. | from 0 · default 0 |
| Materiality from (%) | Materiality threshold in percent: variances below this Δ % are shown in grey. If both thresholds are set, a variance must exceed both to be colored. 0 = off. | 0–100 · default 0 |
| Δ%-pin shape | Shape of the lollipop head of the Δ% pins. "Automatic" keeps the previous style per mode (Columns/Bars/Waterfall round, bridges and table square); "Round" or "Square" unify all modes. | Options: Automatic (per mode) \| Round \| Square · default „Automatic (per mode)“ |
| Narrow ratio elements | Since 1.61 (`chart.ratioNarrow`): columns and bars take 1/3 instead of 2/3 of the category; automatic with a % or ‰ format. | Off \| Automatic \| Always · default Off |
| CAGR trend arrow | Since 1.61 (`chart.cagrArrow`), columns and line: arrow from the first to the last positive value with the rate per period. | On / Off · default Off |
| Average marker (⌀) | Since 1.61 (`chart.avgMarker`): the mean as a reference line labelled “⌀ value” as long as no own one is set. | On / Off · default Off |
| Δ%-pin head | Since 1.58 (`chart.pinHeadColor`): “Scenario” draws the head in the notation of the compared scenario (AC dark, FC finely hatched, PL outlined), only the stem carries the variance color, on very short pins also the label. “Variance color” fills the head green or red as up to 1.57 (FC hatched in the variance color, PL outlined), in all modes, including table, bridges and P&L statement. The shape is set by “Δ%-pin shape”. In high contrast filled = good, outlined = bad stays. | Options: Scenario (AC solid, FC hatched, PL outlined) \| Variance color (all modes, incl. table and bridges) · default “Scenario” |
| Trend icons ▲▼● | Prefixes the Δ values in the table and KPI cards with direction arrows: ▲ increase, ▼ decrease, ● immaterial (below the materiality threshold). Also readable in black-and-white print and for color-blind users — color still rates good/bad. | On / Off · default Off |
| Stack legend at the stack | Display group, since 1.52.1 (property `chart.stackLegendDirect`): stacked columns and bars show the series names right at the stack (columns: next to the last column, bars: above the widest segment of each series) instead of a key at the top. When they do not fit, the key stays. Off = always the key at the top. | On / Off · default On |
| Stack scale | Display group, since 1.55 (`chart.stackNormalize`): stacked columns and bars as values or as 100 % per category. In 100 % mode the labels are shares with one decimal, the panel title ends in “shares in %”, and a “100 %” mark sits at the stack. If any cell is negative, the stack stays at values. For 100 % bars “Total header (Σ)” shows an absolute-total side panel on the right on its own scale. | Options: Values \| 100 % (shares) · default Values |
| Stack total row (Σ) | Since 1.55 (`chart.stackTotalRow`), bars only: total row at the bottom. In values mode a legend-style row with the sum per series and the grand total (no total bar), in 100 % mode a 100 % bar with the overall mix. | On / Off · default Off |
| Total row label | Since 1.55 (`chart.stackTotalLabel`): name of the Σ row, e.g. “World”. Empty = “Σ”. | Text · default empty |
| Share bracket (top rows) | Since 1.55 (`chart.stackShareBracket`), stacked bars only: a bracket around the first N rows with their share of the grand total, e.g. “38 %” left of the names (IBCS sheet 02C). The reference is the first series when sorted by it, otherwise the stack total. Rest and Σ rows never count; not in 100 % mode. | 0 to 20 · default 0 (off) |
| Stack blocks | Since 1.56 (`chart.stackBlocks`), stacked bars with a category hierarchy only: the first level (e.g. region) forms blocks, the rows show the lower levels only. Gap: half a row between the blocks. Subtotal: a bold sum row per block with the sum per series and the block total, in 100 % mode a bar with the block mix (based on IBCS sheet 02A). Sorting and top N work per block (top N counts per block); with sorting the blocks follow the block total. Two fields in “Category”, the visual expands the levels itself. | Options: Off \| Gap between blocks \| Subtotal per block \| Subtotals except the last block · default Off |
| Block share | Since 1.56 (`chart.stackBlockShare`), with subtotals only: the block's share of the grand total in an ellipse after the block total, “100 %” at the Σ row and the share of highlighted rows above their total. | On / Off · default Off |
| Marks of highlighted rows | Since 1.60 (`chart.stackHighlightMarks`), stacked bars: what highlighted rows carry. Automatic: arrow onto the bar end only with blocks and the ellipse style, share only with the block share (as up to 1.59). Arrow: also without blocks. Arrow and share: in addition the row's share of the grand total in an ellipse. None: neither arrow nor share. A segment address (Category@Series) puts the arrow on the end of that segment. Template C02: arrow and share. See [Stacks](#stack160). | Options: Automatic \| Arrow \| Arrow and share \| None · default “Automatic” |
| Rest rows when sorted | Since 1.60 (`chart.restRowSort`), sorted stack only: named rest rows such as “Others” at the end or on their rank; the rest row built from Top N stays at the bottom. Template C02: on their rank. | Options: At the end \| On their rank · default “At the end” |
| Row thickness | Since 1.57 (`chart.stackThickness`), 100 % bars only: equal row height or thickness by row total (Marimekko, sheet 02F) with values in the segments and the totals as a number column. | Equal / By row total (Marimekko) · default Equal |
| Share column | Since 1.57 (`chart.stackShareColumn`), 100 % bars with Σ only: a “Share” column with each row's share of the grand total, “100 %” at the Σ row, the block share at the subtotal. | On / Off · default Off |
| Stack shape | Since 1.56 (`chart.stackShape`), columns with the “Stack series” field only: as columns or as a stacked area over time with a total line, one point per period and the series names at the end (IBCS sheet 08A). | Options: Columns \| Area · default Columns |
| Total line | Since 1.56 (`chart.areaTotalLine`), stacked area only: a line with a point and the total per period above the stack, never at 100 %. | On \| Off · default On |
| Values in the areas | Since 1.56 (`chart.areaValueLabels`), stacked area only: values in the areas, thinned out by space, only in the first and last period, or none. | Options: Automatic (thin out) \| First and last period \| Off · default Automatic |
| Series names (columns) | Since 1.55 (`chart.stackLegendPos`): where the series names sit at the stack. right of the last column (default) or left of the first column (IBCS sheet 01E). | Options: Right of the last column \| Left of the first column · default Right |
| Scenario labels at the columns | Since 1.54 (`chart.scenarioLabels`), columns only: AC under the first actual month, FC under the first forecast month, AC and FC next to the parts of the year column. Since 1.55 also in the chart type “Stock & flow” (row below the axis groups). Since 1.56 also in the line: the row below the axis and the code at the end of each line (FC, PL, PY); a line report with a stored value now shows them (behaviour change). Since 1.55 also PL under the first plan-only period, with a thin AC \| PL separator below the axis when the plan periods come last (IBCS sheet 13A). Since 1.55 plan-only periods always carry their plan value as a label above the outline, also without scenario labels (behaviour change). | On / Off · default Off |
| Chart type in panel titles | Since 1.58 (`chart.panelTypeTitles`), visible for columns, bars and integrated bridge: grey panel titles that only name the chart type (“stacked” above stacked columns, bars and areas, “bridge + monthly columns” in the integrated bridge, the Marimekko reading aid). Scenario and variance titles (AC · FC, ΔPY, ΔPL %), “shares in %”, factor and axis break stay. Always visible up to 1.57. | On / Off · default Off |

#### Stock & flow

| Setting | Description | Options / default |
| --- | --- | --- |
| Net panel | Since 1.55 (`chart.sfNet`): top panel with the net flow per period, on the same scale as the flows. | On / Off · default On |
| Net panel label | `chart.sfNetLabel`: name right of the net zero line, e.g. “Net cash flow” or “Fluctuation”. | Free text · empty = “Net” |
| Area under the stock | `chart.sfArea`: area between the stock line and zero, per period in the scenario notation. | On / Off · default On |
| Tint negative stock | `chart.sfNegTint`: area pieces below zero lightly tinted in the bad colour. | On / Off · default On |
| Opening stock | `chart.sfOpening`: extra point at the start of the first period (stock of the first period minus its net flow). | On / Off · default On |
| Stock marker | `chart.sfStockAt`: position of the stock markers. | End of the period \| Middle of the period · default End |
| Axis groups | `chart.axisGroups`: up to two group rows from the category hierarchy, with separators. Since 1.56 also for the stacked area. | From the hierarchy \| Off · default From the hierarchy |
| Zoom flows | Since 1.56 (`chart.sfFlowZoom`): flows and net magnified by a round factor (2, 4, 5, 10 …) when next to a large stock they would be only a few pixels tall (sheet 08G); “×f” at the names, scale band on both scales, one factor for all tiles. | On / Off · default Off |

#### Line

| Setting | Description | Options / default |
| --- | --- | --- |
| Point markers | Since 1.56 (`chart.lineMarkerShape`), line only: circles or squares. Squares show the scenario at the marker (AC filled, FC hatched, PL hollow) on thin lines without dashes, as on IBCS sheet 07C. | Circles \| Squares · default Circles |
| Label the comparison line | `chart.lineBasisLabels`: also the values of the comparison line (PL or PY), on the side away from the actual line. | On / Off · default Off |
| Rolling year line (R12) | `chart.lineR12`, only with the cumulated YTD view: the sum of the last 12 periods on the same scale. Source: the “Line” field (a finished R12 measure), else the prior year for a full year (twelve month names from the fiscal year start), else at least 13 visible periods; without a source a hint in edit mode. With basis plan a prior-year line that only serves as the source is left out. | On / Off · default Off |
| R12 line label | `chart.lineR12Label`: name at the start of the line, e.g. “MAT”. | Free text · empty = “R12” |
| Period columns | `chart.linePeriodColumns`, only with the cumulated YTD view: the values of the single periods as columns behind the lines, on the same scale and zero line. | Off \| Same scale (behind the lines) · default Off |
| Gap markers | `chart.lineGapMarkers`, only with the cumulated YTD view: the gap between the actual line and the comparison line as a bar with Δ at the right edge, at the last actual month and at the year end (hatched). | Off \| At the last actual \| At the year end \| Both · default Off |
| Series lines | Since 1.56 (`chart.lineSeries`), line only: one line per member of the “Stack series” field, series name with its last value at the line end (IBCS sheet 07A). Excludes the cumulated view and the R12 options; the group “Stock & flow” then shows “Axis groups” for the hierarchy. | On / Off · default Off |
| Index | `chart.lineIndex`: values per series as an index (base value = 100), zero-based axis with a thin line at 100. | Off (values) \| Index (base = 100) · default Off |
| Index base category | `chart.lineIndexBase`: name of the category whose values are 100 (category, its lowest level or a group name = the group's first point, case-insensitive). Not found: automatic base, with a hint in edit mode. | Free text · empty = first category with values above 0 in all series (the same in all tiles) |
| Series colours | `chart.lineSeriesColor`: grey tones with the first or highlighted series in the AC colour, or the group palette. | Grey tones \| Group palette · default Grey tones |
| Series values | `chart.lineSeriesLabels`: which values are labelled; markers only at labelled points. | End values \| Group starts and end \| All points \| None · default End values |
| Start-to-end markers | `chart.lineEndDelta`: series (comma list, * = all) with a bar from the base level to the end value at the right edge, with an index as Δ %, else Δ and Δ % from the series' first value. | Free text · empty = none |

#### Small Multiples

![Schematic: Format pane → Chart → Small Multiples: total tile, Top N tiles, first tile large and shared bridge scale. German format pane shown; the English pane has the identical structure.](../doku-assets/pane/pane-chart-multiples.png)

| Setting | Description | Options / default |
| --- | --- | --- |
| Total tile (Σ) | Prepends a "Σ Total" tile — the sum across all groups, on the same scale (IBCS). | On / Off · default Off |
| Top N tiles | Shows only the N largest groups (by total AC) as tiles — the rest are aggregated into a "Remainder" tile. 0 = all. | 0–24 · default 0 |
| Order of the Top N tiles | Since 1.60 (`chart.multiplesOrder`), with Top N tiles: by size or as in the data; the rest tile follows, a large tile keeps its place (sheet 13B). | Options: By size \| As in the data · default “By size” |
| Columns | Since 1.57: fixed column count of the tile grid, e.g. 6 for 24 tiles in 4 rows as on IBCS sheet 10G. 0 = automatic (behaviour as before). Limited to 1 up to the number of tiles. If the tiles would be narrower than 110 px (smaller visual, outside focus mode, dashboard), the visual shows fewer columns and a hint in edit mode. Applies in every tile mode (scatter and bubbles too, reference, rest and zoom tile); next to “First tile large” to the grid beside it, where few columns squeeze the height of the small tiles. With a large tile (group name) that tile counts as two slots: columns and line show at most as many columns as fill two rows, bars at most one row and at least 2 columns (a 1 becomes 2). All tiles keep the same scale. | 0–24 · default 0 |
| Axes of the tiles | Since 1.60 (`chart.multiplesSharedAxes`), scatter with small multiples only: axis labels per tile or shared per row and column (Y values only in the first column, X values only in the bottom tile of each column, axis titles once). All tiles keep the same plot size and scale. Templates C18 and C24: shared. See [Small multiples (since 1.60)](#multiples160). | Options: Per tile \| Shared per row and column · default “Per tile” |
| First tile large | Gives the first tile (e.g. "Σ Total" or the largest group) more room — all tiles keep the same scale (IBCS CT 13). | On / Off · default Off |
| Large tile (group name) | Since 1.57: name of the group shown large (case does not matter, also the title of the reference or rest tile), independent of “First tile large”; with a name that is found, that switch has no effect. The tile keeps its place and spans two rows for columns and line, two columns for bars (the value axis is horizontal there, the double width gives it the length). The other tiles fill the free slots, a reference tile placed last sits bottom right (after IBCS sheet 13B: Berlin top right over two rows, the average bottom right). Among the column counts with tiles at least 220 px wide the grid takes the one with the fewest empty slots (six groups: 4 × 2 instead of 3 × 3). Large and small tiles draw the same pixels per unit, for the values and in every variance panel: the large tile scales to its own values and variances, the small ones to the others, and the side with more room per unit gets a longer axis until both match. An outlier like Berlin no longer squeezes the small tiles, not through its Δ panel either. A magnified Δ panel (factor “×2”) then applies to all tiles alike. If the scales cannot be matched, the grid stays as before. Where its values allow it, the zero line of the large tile lies on the zero line of the row or column next to it (sheets 13C and 13D). With “Variance panel only” one Δ scale holds for large and small tiles (13C and 13D with a double-height Berlin tile); if the reference tile itself is large, it measures the Δ scale on a grid tile. The zoom shows a tile on its own axis, the factor next to its name refers to its size in the grid. Note: if the large tile is tall enough for variance panels but the small ones are not, the small ones show the compact view (Δ as labels). With “Cap overflow” the large tile also ends at the fixed maximum and then uses only part of its height. Columns, bars and line only, without stacks, series lines and the waterfall style; otherwise, and with an unknown name, everything stays as before. | Free text · empty = off |
| Bridges: same scale for all tiles | Also scales the bridge modes (Integrated bridge, Category bridge) identically across all tiles (IBCS). Default: off — each bridge tile scales on its own. Columns, bars and waterfall always share the scale. | On / Off · default Off |
| Reference and rest tile | What the reference tile (Σ) and the rest tile of “Top N tiles” show (since 1.55): the sum of the groups or their average. The average divides per category by the number of tiles with a value (a missing period does not count as 0) and always runs over all groups, never over the rest tile. In bars (structure axis) a tile without the category counts as 0, in stacks a missing segment does as long as the tile has the category; the average stack is thus the average of the stack totals. With YTD/QTD/R12 the tile is the average of the cumulated groups. A “Σ” in the header of the average tile (total header, year column) sums the averages shown. AC, FC and plan-only values are averaged together per period; average ΔPY uses only tiles with a value and a previous year. The reference tile thus stays within the range of the tiles and does not squeeze the shared scale (after IBCS sheet 13A). For ratios it is an unweighted mean. | Sum / Average · default Sum |
| Rest tile | Since 1.60 (`chart.multiplesRestAgg`), with Top N tiles: what the rest tile shows, like the reference tile (setting above), the sum or the average of the remaining groups. For example, the Ø tile shows the average and the rest tile the sum (sheet 13A). | Options: Like the reference tile \| Sum \| Average · default “Like the reference tile” |
| Reference tile position | First tile or last tile, bottom right as on sheet 13A (since 1.55). Placed last, the tile stays visible beyond 24 tiles. | First / Last tile · default First |
| Shade reference tile | Shades the reference tile grey (since 1.55), a frame instead of the fill in high contrast. | On / Off · default Off |
| Reference tile label | Own title, {n} = number of groups, e.g. “average {n} locations” (since 1.55). | Text · empty = “Σ Total” or “Ø Average (n)” |
| Rest tile label | Own title of the rest tile, {n} = number of merged groups, e.g. “{n} more small locations” (since 1.55). | Text · empty = “Other (n)” |
| Variance basis of the tiles | Since 1.55: “Average of all tiles (Ø)” compares every tile per category with the average of all groups, without a helper measure (panels “ΔØ”, “ΔØ %”). Plan-only years compare the plan with the average of the plans and appear in plan notation (outlined, hollow pin). The reference tile shows no variance (its Δ panels stay as space without title and axis), dual variance is off. Top N per tile and “Exceptions only” work on ΔØ: the average comes from all categories, a collector row compares with the sum of its members' averages. The total header states ΔØ over actual and forecast only. In bars a tile without the category counts as 0. Columns, bars and line only, without stacks and bridges; with stacks and bridges the option is hidden (after IBCS sheet 13C; the view with the variance panel only is in the next row). | Scenario (PY / PL) / Average of all tiles (Ø) · default Scenario |
| Variance panel only | Since 1.56: every group tile shows only its variance panel, with absolute variance the ΔØ bars (IBCS sheet 13C), with relative variance the ΔØ % pins (sheet 13D), all on one shared Δ scale. Category and scenario labels sit at the bottom, light guide lines lead from each mark to the category row, plan years stay outlined or with a hollow pin head. The reference tile (Σ or Ø) keeps its columns or bars, at the same px per unit as the ΔØ bars when its values fit, otherwise with a round factor in its title (e.g. “AC · PL ×0.5”); with Δ % only it scales on its own, a fixed maximum of the value axis applies to it as well. Δ % shows whole percent as on sheet 13D. In high contrast, plan variances get a dashed edge (bars) or stem (pins), favourable ones stay filled. Also works with the scenario basis (ΔPY, ΔPL). Comment markers, highlight band, difference markers, the year column, “First tile large” and the dual variance are off in this view, emphasis as an ellipse stays; a named large tile (since 1.57) stays on the same Δ scale. Tiles below 110 px height (bars: 240 px width) show the normal view including the reference tile, with comments, band and markers; only the hero tile stays off. Columns and bars only, without stacks and without the waterfall style, only with small multiples. | On / Off · default Off |
| Variance tag | Since 1.60 (`chart.varianceTagAt`, in the format pane in the Display group), columns and line with a variance panel: the tag such as “ΔØ” or “ΔPL” as the panel title or to the right on the zero line (sheets 13C, 13D). The Δ scale stays the same. Template C13: at the zero line. | Options: Panel title \| At the zero line · default “Panel title” |

#### Bridge

![Schematic: Format pane → Chart → Bridge: waterfall bridge, sort by impact, in-chart buttons and driver note. German format pane shown; the English pane has the identical structure.](../doku-assets/pane/pane-chart-bruecke.png)

| Setting | Description | Options / default |
| --- | --- | --- |
| Waterfall bridge | Columns/Bars only: shows the categories as a waterfall bridge from the basis (PY/PL) to AC with connecting lines instead of individual bars. Optional — off by default. | On / Off · default Off |
| Sort | Since 1.54 a choice instead of a switch (new property `chart.sortMode`). Reports up to 1.53 keep their stored “Sort by impact” (`chart.sortByImpact`, hidden in the format pane): it counts as “By impact \|Δ\|” and, as before, only works in the bridges until “Sort” is set once. Category bridge, waterfall bridge and bars: orders the categories by \|Δ\| (largest driver first), by signed Δ (largest plus first, regardless of good or bad, IBCS sheet 06F), by Δ % (06G) or by AC (06H), each descending. Rest rows (Rest, Other, Others, Sonstige, Übrige, “Rest of …” and the top-N rest row; the same rule as in the P&L Statement) stay italic at the end; a name has to be a rest label for this (“Other income” stays an account), and top N adds named rest rows to its rest row. The ⇅ symbol in the chart switches between off and \|Δ\|. The table's column sort keeps rest rows at the end as well. Small multiples sort each tile on its own. In stacked bars “By AC” orders by stack total, “By first series (stacks)” by the first series (by its share in 100 % mode), and “(↓)” marks it in the legend. | Options: Off (data order) \| By impact \|Δ\| \| By Δ (largest plus first) \| By Δ % \| By AC \| By first series (stacks) · default Off |
| Second reconciliation | Since 1.55 (`chart.bridgeSecondNet`, Bridge group, with the integrated bridge): with both prior year and plan bound, a second bar beside the net callout with the variance of the total to the other basis (e.g. “+4 PY”) and a dashed level line. Only when the other basis covers every month with a value. | On / Off · default Off |
| In-chart buttons | Integrated/Category bridge: shows clickable buttons at the top right of the chart — ΔPY/ΔPL reference toggle, ⇅ sorting and ▶ build-up animation. The end user can switch the variance basis directly in the report; the choice is persisted. | On / Off · default On |
| Fold chart controls (☰) | Interaction in the report group, since 1.52 (property `chart.chipMenu`): folds the in-chart controls (sort ⇅, YTD, ⫽ axis, ΔPY\|ΔPL, ▶, exception chip, mode chips, card sorting, scatter play, P&L view) behind a small ☰ at the top right. One click unfolds them, ✕ folds them again; nothing is saved. Off: always visible as before. | On / Off · default Off |
| Driver note in chart | Category bridge: italic note at the biggest driver ("biggest driver · n % of the total variance") — overlays the row area, can be turned off here. | On / Off · default On |
| Bridge: orientation | Category bridge (since 1.47): “Automatic” picks as before, “Bars” forces the horizontal bridge, “Columns” the vertical column cascade (PY anchor → drivers → AC with a Δbasis reconciliation, Δ% pins on top). Emphasis, driver note, the n.a. rule and the small-multiples scale apply there too. | Options: Automatic \| Bars \| Columns · default “Automatic” |
| Shorten anchors (axis break) | Since 1.52.1 (property `chart.bridgeBreak`): integrated bridge, category bridge (columns) and waterfall shorten the total anchors with a visible ⫽ so the bridge steps become readable at their true height; all steps keep one linear scale. The axis is only cut when every level lies above the cut. In the waterfall the option switches on the axis break (Scale → Waterfall axis) while that is set to “Off”. | On / Off · default Off |

#### Table

![Schematic: Format pane → Chart → Table: value columns, structure lists (result, skip, hide, chart, indent rows), formula rows plus cell layout, Σ position, zebra, row density and grid lines. German format pane shown; the English pane has the identical structure.](../doku-assets/pane/pane-chart-tabelle.png)

| Setting | Description | Options / default |
| --- | --- | --- |
| Value columns | Extra number columns next to AC: the variance basis (PY or PL, depending on the comparison basis) or both reference scenarios — for print- and board-ready tables without bar interpretation. | Options: AC only \| AC + variance basis \| AC · PY · PL · default „AC only“ |
| Edit row structure (click) | Edit mode: clicking a row opens a small menu with "Invert", "Result row" and "Exclude from totals" — the one-click P&L without changing the data model. The choice is persisted in the lists below; turn off again to report. Properties that come from the data via rowType token appear ticked and locked. | On / Off · default Off |
| Result rows | Comma-separated row names that are formatted as result rows (bold, separator line, excluded from Σ; anchors in the waterfall) — an alternative to the waterfall type role. Since 1.53 alternatively as token `total` in the “Waterfall type” role (rowType, [token table](#rowtype)) — what applies is the union of role and list. | Free text · z. B. EBIT, Rohertrag |
| Skip rows (exclude from totals) | Comma-separated row names that do not flow into the Σ row, the scales and the waterfall cascade (e.g. memo items). The row stays visible but is shown subtly. Since 1.53 alternatively as token `exclude` in the “Waterfall type” role (rowType, [token table](#rowtype)) — what applies is the union of role and list. | Free text · z. B. Davon-Positionen |
| Hide rows | Comma-separated row names that are only hidden — the Σ row, scales and formulas still compute with them (unlike "Exclude from totals"). Can also be set by clicking in structure mode. Since 1.53 alternatively as token `hide` in the “Waterfall type” role (rowType, [token table](#rowtype)) — what applies is the union of role and list. | Free text · z. B. Sonstige, Intern |
| Chart only these rows | Comma-separated row names: when filled, only these rows show the bar/pin graphics — all others stay pure number rows. Empty = graphics everywhere. The Σ row always keeps its graphic. Since 1.53 alternatively as token `graphic` in the “Waterfall type” role (rowType, [token table](#rowtype)) — what applies is the union of role and list. | Free text · z. B. Umsatz, EBIT |
| Indent rows (davon) | Comma-separated row names shown indented and subtly as "of which:" items — without a hierarchy field. Usually combined with "Exclude from totals". Since 1.53 alternatively as token `davon` in the “Waterfall type” role (rowType, [token table](#rowtype)) — what applies is the union of role and list. | Free text · z. B. davon Export |
| Row number formats | Number format per row, semicolon-separated: "Margin = 0.0 %; Quantity = #,0". Percent multiplies by 100; values appear unscaled (no k€ division) — for mixed €, % and unit rows. | Free text · z. B. Marge = 0.0 % |
| Matrix: column comparison | Comparison within the matrix columns: "Δ vs. previous column" replaces the Δbasis per block with the change to the previous column (period comparison Q2 vs. Q1, Mar vs. Feb …). | Options: Off (Δ vs. basis) \| Δ vs. previous column · default „Off (Δ vs. basis)“ |
| Formula rows | Calculated rows, semicolon-separated: "EBIT = Revenue - Costs" adds a subtotal row, "Margin = EBIT / Revenue" a % row. Operands are row names; please surround operators with spaces. Formula rows do not flow into the Σ row. | Free text · z. B. Marge = EBIT / Umsatz |
| Total (Σ) row position | Where the Σ total row sits: “Bottom” (default, German P&L reading) below all rows, “Top” right under the header (IBCS). Stays frozen while scrolling. | Options: Bottom (below rows) \| Top (below header) · default „Bottom (below rows)“ |
| Σ row as scenario legend | Since 1.54: the computed Σ row shows the scenario legend with its sums (■ AC, □ PL, grey PY) in the bar column instead of a bar and does not count towards the bar scale: the row bars use the full column width. The Σ row keeps its Δ bar and Δ% pin. No effect in the matrix or on sum rows from the data. Set by the templates C14 to C16. | On/Off · default Off |
| Zebra stripes | Shades every second data row with a very subtle background — easier row tracking in wide tables. Off in high-contrast mode. Off by default. | On / Off · default Off |
| Row density | Row height: “Compact” for dense tables, “Normal” (default) as before, “Airy” for more whitespace. Scales only the cap; very tall visuals stay bounded. | Options: Compact \| Normal \| Airy · default „Compact“ |
| Grid lines | Separator style: “Horizontal” (default) row lines only, “None” for a calm look, “Horizontal + vertical” adds subtle column/block dividers. | Options: Horizontal \| None \| Horizontal + vertical · default „Horizontal“ |
| Cell layout (matrix) | Matrix only: “Columns” (default) shows the value and Δbasis side by side. “Two rows” puts the value large on top and the smaller Δ number directly below it in the same cell — the matrix becomes roughly half as wide. The Δ mini-bar is dropped; reference (value) columns stay as their own columns next to the value. | Options: Columns (value · Δ side by side) \| Two rows: value on top, Δ below · default „Columns (value · Δ side by side)“ |
| Auto-expand hierarchy | Multiple fields in the category role (table/P&L): the visual expands the drill hierarchy into the clickable row tree automatically — once per field constellation; manual collapsing is preserved. Since 1.47. Since 1.56 also for stacked bars with stack blocks (the switch then sits in the Display group after “Stack blocks”) and for the stacked area with axis groups (Stock & flow group). | On / Off · default On |
| Export: expand all levels | Table, matrix and P&L statement only (group Display): PDF/PowerPoint export and subscription emails render all row and column levels expanded — the printout shows everything regardless of the on-screen collapse state. Off = the export shows the current state. See [Export](#export). | On / Off · default On |

#### KPI cards

![Schematic: Format pane → Chart → KPI cards: status basis, highlight status, sorting, mini bridge, background tint and bullet options. German format pane shown; the English pane has the identical structure.](../doku-assets/pane/pane-chart-karten.png)

| Setting | Description | Options / default |
| --- | --- | --- |
| Status basis (stripe & background) | What the stripe and background traffic light rate against: the comparison basis (ΔPL or ΔPY) or the bound benchmark measure — for monitoring against targets/thresholds. | Options: Variance basis (ΔPL/ΔPY) \| Benchmark (BM) · default „Variance basis (ΔPL/ΔPY)“ |
| Highlight status | Which direction is highlighted in color: both (traffic light), only bad (problem monitoring — positives stay neutral) or only good (success board). Applies to stripes, background, Δ rows and bullet. | Options: Good & bad \| Only bad \| Only good · default „Good & bad“ |
| Sort by deviation | Orders the cards by the color-relevant variance (benchmark or ΔPL/ΔPY, depending on the status basis): biggest variance top-left — for maximum focus. "Data order" leaves them as in the model. | Options: Data order \| Biggest deviation first \| Worst first (bad on top) \| Best first (good on top) · default „Data order“ |
| Show mini bridge (AC/PY bars) | Shows the small bar bridge basis → Δ → AC at the bottom of the card. Off: pure number card (large value + Δ rows), calmer for dense KPI walls. | On / Off · default On |
| Same scale for all cards | Since 1.51.2 (property `chart.cardSameScale`): all mini bridges share one scale across the cards, equal amounts give equally tall bars (IBCS: identical scales). For cards of one measure per category (e.g. revenue per channel). Off: each card scales on its own, needed for cards with different units. | On / Off · default Off |
| Tint card background | Subtly tints the card background: slightly green when better, slightly red when worse than the status basis — neutral (below materiality) stays uncolored. For monitoring walls; off in high-contrast mode. | On / Off · default Off |
| Tint intensity % | Opacity of the background tint in percent (4–40). Default 12 — stronger for control-room monitors, subtler for board reports. | 4–40 · default 12 |
| Bullet vs. benchmark | Small bullet chart on the card: AC bar on a light band, benchmark as a tick — below the number (stacked layout) or next to the Δ rows (flat layout). Requires the benchmark role. | On / Off · default Off |
| Bullet: zoom to target range | Spreads the bullet across the range around AC and benchmark instead of starting at zero — KPIs close to target (97 vs. 99) become distinguishable. The axis break at the left bar end marks the truncated scale. | On / Off · default Off |
| Show reference values | Shows the comparison values themselves in addition to the Δ rows: “Basis value” adds the comparison basis as its own row, “All bound scenarios” additionally PY, plan, forecast and benchmark — in ink above the coloured Δ rows, so the deviation keeps the visual weight. Since 1.41. | Options: Deviations only \| Basis value \| All bound scenarios · default “Deviations only” |
| Mini chart (trend) | Only with a time field in the “Trend (time)” role (since 1.47): a mini chart per card — a sparkline with a PY ghost line, FC dashed and the last actual point labelled, or zero-based columns (negatives below the zero line, FC hatched). | Options: Off \| Sparkline \| Columns |
| Card value (with trend) | “Last value” shows the most recent value of the series — Δ rows and traffic light consistently refer to the same period. “Sum” aggregates the series. | Options: Last value \| Sum · default “Last value” |

#### Scatter / bubble

| Setting | Description | Options / default |
| --- | --- | --- |
| Quadrant lines | Scatter/bubble (since 1.47): places quadrant lines at the mean or median of both axes. Set reference lines (Scale card) override the quadrants. | Options: Off \| Mean \| Median · default “Mean” |
| Dot coloring | “Status” tints the dots by the variance basis (ΔPY/ΔPL) good/bad, including the materiality threshold. “By group/series” (since 1.48) colors per value of the series field — six muted colors without red/green (reserved for good/bad), a legend on top with “+n more” from the 7th group; without a series field a single color, no effect in high contrast. | Options: Single color (AC) \| Status (Δbasis) \| By group/series · default “Single color” |
| Shape per group | Only with dot coloring “By group/series” (since 1.48): every group additionally gets its own dot shape (circle · square · triangle · diamond, area-matched) — shown in the legend too. Readable in black-and-white print and with color-vision deficiency; outline shapes in high contrast. | On / Off · default Off |
| Movement arrows PY → AC | Only with prior year (PY), since 1.48: a thin arrow from a small grey PY start dot to the AC marker edge of every dot. With the “X axis PY (scatter)” role true 2D movement, otherwise only Y moves; the tooltip states Δ per axis and the axes include the PY positions. | On / Off · default Off |
| Trend line | Linear regression over the visible dots (since 1.48) as a thin dotted line across the plot width, per tile with small multiples; computed in log space on log axes — the line stays straight. At least 3 dots. | Options: Off \| Linear · default “Off” |
| Show R² | Only with an active trend line: labels the end of the line with the coefficient of determination (“R² = 0.87”). | On / Off · default Off |
| Chart type in the panel title | Since 1.58 (`chart.scatterTypeTitle`): the grey panel title of scatter and bubble starts with “Scatter · AC × X name”. The other parts (○ bubble size, color = Δ, points outside the axes) always stay. Always visible up to 1.57. | On / Off · default Off |
| Scenario at the Y axis title | Since 1.58 (`chart.scatterScenarioTag`): appends the scenario code to the Y axis title (“Revenue (AC)”) and to the automatic chart title (“Revenue · AC”). Wrong when the axis shows a variance (ΔPL % as a measure); without a measure name the code still stands alone at the Y axis. Always visible up to 1.57. | On / Off · default Off |
| Size legend | Only with a bound bubble size: three nested reference circles (small · medium · large, rounded to friendly values) compactly in the first free plot corner; exactly once with small multiples. | On / Off · default On |
| Bubble size value | Only with a bound bubble size (since 1.55): the bubble-size value inside the bubble, light or dark text by contrast. If the number does not fit it follows the name; names then prefer the spot above the bubble. | On / Off · default Off |
| Max. bubble radius (px) | Only with a bound bubble size (since 1.55): radius of the largest bubble, scaled with the font preset and capped at a fifth of the shorter plot side (plot height or 0.8 × width). Large bubbles may reach past the axis edge but stay inside the visual. | Number 0 to 200 · default 0 = automatic (at most 22 px) |
| Bubble opacity % | Only with a bound bubble size (since 1.55): opacity of AC and PY bubbles; highlighted bubbles at least 90 %. | Number 10 to 100 · default 55 |
| Highlight as color | Since 1.55: highlighted points (“Highlight” list or token emphasize) are filled with the highlight color instead of a ring. High contrast keeps the ring. | On / Off · default Off |
| Highlight color | Only with “Highlight as color”: fill color of highlighted points. | Color · default #0064FF |
| Highlight legend text | Only with “Highlight as color”: legend entry, e.g. “Acquisitions 12/25”. | Free text · empty = no entry |
| Group color 1 to 6 | Only with point color “By group/series” (since 1.55): color per group in order of first appearance. A changed value also applies in dark mode. | Color · default muted palette |
| Quadrant label top right | Only with active quadrant lines (since 1.48): a subtle corner label (e.g. “Stars” top right), avoiding dots where possible. Empty = off. | Free text · empty = off |
| Quadrant label top left | — | Free text · empty = off |
| Quadrant label bottom left | — | Free text · empty = off |
| Quadrant label bottom right | — | Free text · empty = off |
| Play button (animation) | Scatter without small multiples only (since 1.48): shows a ▶ button (Rosling mode) — the category becomes the time axis, one dot per series per frame, the period sits as a large watermark in the background (click = back to the start). Axes, quadrants and bubble scale stay fixed across all frames; without playing the chart shows the last period, exports render the full dot cloud. The playback state is not persisted. | On / Off · default Off |
| Time path | Since 1.57 (`chart.scatterPath`), scatter only: joins the points of each unit (field “Stack series”) in the order of the category (period) with a thin line, name at the end point, no legend (IBCS sheets 07D, 07E). Missing X or Y breaks the path, forecast dashed and hollow. Turns off movement arrows and prior-year bubbles; with the play button the path grows along. | Off \| Line through the periods · default Off |
| Period labels | `chart.scatterPathLabels`, time path only: start and end of each unit always, the others by room (auto) or all; years as “'17”. | Auto (where there is room) \| Start and end \| All periods \| Off · default Auto |
| Arrow at path end | `chart.scatterPathArrow`, time path only: arrow head on the last segment of each unit. | On / Off · default Off |
| Start-to-end deltas | `chart.scatterPathDelta`, time path only: for highlighted units guide lines to the axes, Δ X below the X axis, Δ Y right of the plot in the good or bad colour. | On / Off · default Off |
| Color of Δ X | Since 1.60 (`chart.scatterPathDeltaXColor`), with time path and start-to-end deltas: arrow, head and number Δ X neutral or in the highlight color (sheet 07D). Template C23: highlight color. | Options: Neutral (ink) \| Highlight color · default “Neutral (ink)” |
| Bubble share as | `chart.scatterShareAs`, only with the field “Bubble share”: value = part in the unit of the bubble size (share = part ÷ size), ratio = share 0 to 1; drawn as a sector from 12 o'clock. | Value (part of the bubble size) \| Ratio (0 to 1) · default Value |
| Total bubble | `chart.scatterTotalBubble`, bubble size only: per tile from two bubbles one bubble with area = sum, position = size-weighted mean, sector = sum of the parts; behind all bubbles, sum and part above them, grows beyond the radius of the largest single bubble, not selectable; not in play mode and not on the time path. Since 1.60 optionally in front of the bubbles (Total bubble layer). | On / Off · default Off |
| Total bubble layer | Since 1.60 (`chart.scatterTotalLayer`), with total bubble: behind the bubbles or in front, translucent; in front only the outline takes clicks and the tooltip (sheet 10E). Template C24: in front. | Options: Behind the bubbles \| In front, translucent · default “Behind the bubbles” |
| Total bubble color | `chart.scatterTotalColor`, total bubble only: outline, sector and text (sheet: red). | Colour · default #404040 (dark #D9D9D9) |

### ChartKitchen title

![Schematic: Format pane → ChartKitchen title: title toggle, KPI name, period, message line, auto message, footer and filter footer. Sketch with the names up to 1.59; the reporting unit (since 1.60) is missing in the picture, the table lists it. German format pane shown; the English pane has the identical structure.](../doku-assets/pane/pane-ibcs-titel.png)

| Setting | Description | Options / default |
| --- | --- | --- |
| Show title | — | On / Off · default On |
| Reporting unit (line above) | Since 1.60 (`ibcsTitle.unitLine`): line above the KPI name, who reports, e.g. company, segment or consolidation scope. Empty = no line. | Free text · default empty |
| KPI name (auto if empty) | — | Free text · z. B. Umsatz |
| Period (auto if empty) | — | Free text · z. B. 2026 |
| Message line | — | Free text · Kernbotschaft der Grafik (IBCS: SAY) |
| Auto message | Automatically builds the message line (driver text) from the total variance and the biggest drivers when no custom message is entered. Off by default. | On / Off · default Off |
| Message position | Since 1.61 (`ibcsTitle.messagePosition`): message below or above the title. | Below the title \| Above the title · default “Below the title” |
| Auto message style | Since 1.61 (`ibcsTitle.autoMessageStyle`): data excerpt as before or a full sentence in the report language (four languages). | Data excerpt \| Full sentence · default “Data excerpt” |
| Sort order in title | Since 1.61 (`ibcsTitle.sortInTitle`): “sorted (↓)” when sorted descending. | On / Off · default Off |
| Benchmark in title | Since 1.61 (`ibcsTitle.benchmarkInTitle`): “BM” with the benchmark measure’s name in the title. | On / Off · default Off |
| Automatic period | Since 1.61 (`ibcsTitle.periodAuto`): “first – last category” on all column charts or on time axes only. | All column charts \| Time axes only · default “All column charts” |
| Footer (data status · source) | Footer at the bottom left — e.g. data status and source: "Actuals as of Jun 2026 · status 05.07. · source: SAP FI". | Free text · z. B. Ist per Jun 2026 · Stand 05.07. |
| Source | Since 1.61 (`ibcsTitle.source`): “Source: …” in the footer. | Text · default empty |
| As of | Since 1.61 (`ibcsTitle.asOf`): “As of: …” in the footer. | Text · default empty |
| Adjustment note | Since 1.61 (`ibcsTitle.adjustedNote`): “*” behind the KPI name and “* text” in the footer. | Text · default empty |
| Show filter footer | Second footer with the filter context: shows the bound "Filter info" text measure (report filters are not exposed to custom visuals via API) plus the visual's own display state — YTD, Top-N, in-chart sorting, Σ exclusions, comparison. | On / Off · default Off |

### Data Labels

![Schematic: Format pane → Data labels: display, density, size preset, scaling, text size, decimals, units, finance format and sum-safe rounding. German format pane shown; the English pane has the identical structure. State before 1.58: the settings new since 1.58 are not shown, the table lists them.](../doku-assets/pane/pane-beschriftungen.png)

| Setting | Description | Options / default |
| --- | --- | --- |
| Show labels | — | On / Off · default On |
| Label density | Controls the thinning of value labels: "Automatic" hides them when space is tight (previous behavior), "All" labels every point (may overlap), "First · last · extremes" shows only the first/last value plus minimum and maximum. | Options: Automatic (thin out) \| All \| First · last · extremes · default „Automatic (thin out)“ |
| Size preset | Scales all fonts in the visual at once: HD ×1 (default) · Full HD ×1.5 (recommended for 1080p reports) · UHD ×2. In the start hub the same setting appears as the bar HD · Full HD · UHD. | Options: HD (dashboard tile) \| Full HD (1080p) \| UHD (4K / projector) · default „HD (dashboard tile)“ |
| Scale all labels % | Enlarges or shrinks ALL labels on top of the preset by a free factor (50–300 %). 100 = neutral. Preset × factor gives the effective font size. | 50–300 · default 100 |
| Font size | — | 6–24 · default 10 |
| Decimals as in the format | Since 1.60 (`labels.decimalsFromFormat`): labels show the decimals of the measure's format string, like tooltips and the standard visuals, without the at-most-three-digits rule; variances with the same decimals. Only while the visual does not scale by itself into thousands or millions; percent and per mille formats keep the visual's rule; `#` is an optional place. “Decimal places” is hidden when the option is on, the display unit is “None” and the format names decimals. Formats with scaling commas (`#,##0.0,`) always take their decimals from the format, see [Format string](#formatcommas). | On / Off · default Off |
| Decimal places | Applies unchanged to the table and the P&L statement. In charts every number has at most three digits since 1.52.1: from 10 of the display unit at most one decimal, from 100 none. Since 1.60 hidden when “Decimals as in the format” is on, the display unit is “None” and the format names decimals. | 0–3 · default 1 |
| Display units | — | Options: Auto \| None \| Thousands (k) \| Millions (M) \| Billions (B) · default „Auto“ |
| Finance format (parentheses) | Finance convention for numbers: negative values in parentheses instead of a minus sign — (1,234) — and zero as "–". Applies to value and Δ labels including Δ %. | On / Off · default Off |
| Rounded zero | Since 1.58 (`labels.roundedZero`): a variance that is not zero but rounds to zero keeps its sign (“+0.0”, the direction stays readable next to a pin or bar) or is printed without a sign like the reference sheets (“0.0”). Applies to Δ, Δ % and pp. Exact zeros never carry a sign. All templates set “Without sign”; KPI cards always print a rounded zero without a sign. | Options: Keep the sign (+0.0) \| Without sign (0.0) · default “Keep the sign (+0.0)” |
| Number style | Since 1.61 (`labels.numberStyle`): notation writes thousands with a narrow space (U+202F) and negatives with a true minus. | Like the locale \| Narrow space, true minus · default “Like the locale” |
| Unit style | Since 1.61 (`labels.unitStyle`): always short writes kEUR, mEUR, bnEUR in German too (titles, axis titles, legends). | By language \| Always short · default “By language” |
| Time style | Since 1.61 (`labels.timeStyle`): notation writes date categories as ISO dates, cumulated “_Dec”, rolling “~Dec” and periods “Jan..Mar”. | Classic \| Notation · default “Classic” |
| Rest rows italic | Since 1.60 (`labels.restItalic`), stacked columns and bars: rest rows (“Others”, Top N rest) in italics. “Name and numbers”: name, segment values, total, share and the number in the totals panel; “Name only”: as up to 1.59. Templates C02 and C25 set “Name and numbers”. | Options: Name and numbers \| Name only · default “Name and numbers” |
| Sum-safe label rounding | Rounds the value labels using the largest-remainder method so they add up exactly to the Σ header — no more rounding-difference questions. Off = mathematically exact individual rounding, but a rounding note appears below the Σ row when there is a discrepancy. Since 1.52.1 the option applies one precision to labels and Σ, set by the largest number; without it the rounding note compares the printed numbers. | On / Off · default Off |
| Unit on every label | Since 1.52.1 (property `labels.unitSuffix`): On = every label carries magnitude and unit (“18.5M”). Off = the number only (“18.5”), the unit appears once in the title (“Net revenue in mEUR”), as IBCS recommends; KPI cards then use one common unit. The abbreviation stays “K” as in Power BI. | On / Off · default On |

### Category Axis

![Schematic: Format pane → Category axis: text size of the axis labels. German format pane shown; the English pane has the identical structure.](../doku-assets/pane/pane-kategorienachse.png)

| Setting | Description | Options / default |
| --- | --- | --- |
| Font size | — | 6–24 · default 10 |

### Colors

![Schematic: Format pane → Colors (sketch with the name up to 1.59): theme adoption plus the scenario colors – Actual (AC) dark grey, Previous year (PY) light grey, Plan (PL) as outline, good variance teal, bad variance red. German format pane shown; the English pane has the identical structure.](../doku-assets/pane/pane-ibcs-farben.png)

| Setting | Description | Options / default |
| --- | --- | --- |
| Use report theme colors | Takes the good/bad and neutral colors from the report theme instead of the color pickers below. | On / Off · default Off |
| Appearance | Since 1.43: “Auto” detects dark report themes from the luminance of the theme background color and switches ink, axes and areas to light tones; “Dark” forces this for manually darkened pages. Color pickers on their light defaults are replaced automatically by their light counterparts; your own colors stay. In dark mode the visual also draws the hover tooltip itself (since 1.44). | Options: Auto \| Light \| Dark · default “Auto” |
| Color preset | “Blue/orange” (ColorBrewer #2C7BB6/#E66101) overrides the good/bad pickers — distinguishable by lightness even with achromatopsia and in black-and-white print; lightened automatically in dark mode. | Options: Custom colors \| Blue/orange \| Green/red (classic) \| B/W print · default “Custom colors” |
| Actual (AC) | — | default #404040 |
| Previous Year (PY) | — | default #B3B3B3 |
| Plan outline (PL) | — | default #404040 |
| Good variance | The default is the DatenWG teal (#1E8F9E) instead of classic green — the blue component keeps "good" clearly distinguishable from red even with red-green color deficiency. Overridable here. | default #1E8F9E |
| Bad variance | — | default #D64541 |
| Neutral variance | Since 1.61 (`colors.neutralColor`): color of variances without a rating. Blue/orange uses purple, B/W print light grey. | default #2F75B5 |
| Stripes for bad variance | Since 1.61 (`colors.badHatch`): horizontal stripes over bad areas as a second channel without color; the diagonal hatch stays FC. Always on with B/W print, off in high contrast. | On / Off · default Off |

### Scale & Reference Line

#### Scale sync

![Schematic: Format pane → Scale & reference line: Scale-sync subgroup (minimum maxima, cap outliers; the maximum minimum from 1.60 is missing in the picture) and Reference-line subgroup (value & label). German format pane shown; the English pane has the identical structure.](../doku-assets/pane/pane-skala.png)

| Setting | Description | Options / default |
| --- | --- | --- |
| Scale minimum maximum | Scales the base chart at least up to this value — for identical scales across multiple visuals (IBCS). 0 = automatic. Larger data values still extend the scale. Since 1.45 it also applies in the waterfall. Since 1.60 a measure in the role “Scale maximum (measure)” wins over this number ([Common scale](#scalesync)). | from 0 · default 0 |
| Scale maximum minimum | Since 1.60 (`scale.fixedMin`): scales the base chart down at least to this negative value, the counterpart of the minimum maximum for identical scales with negative values. 0 = automatic, smaller data values still extend the scale. No effect in a waterfall with an axis break, in the integrated bridge, category bridge, P&L statement and Pareto. See [Common scale](#scalesync). | up to 0 · default 0 |
| Variance minimum maximum | As above, for the variance panels (symmetric ±). 0 = automatic. Since 1.45 the ΔPY and ΔPL panels share ONE scale — the value applies to both. Since 1.52 the Δ panels run at the scale of the base; the value acts as the lower limit of the Δ span. Since 1.60 a measure in the role “Variance scale maximum (measure)” wins over this number. | from 0 · default 0 |
| Cap outliers at maximum | Makes the scale maximum hard: larger values are capped and marked with a ⫽ double stroke (the label shows the real value). Since 1.45 every capped element carries the marker (including PY, PL, BM and lines); a target line above the cap no longer stretches the axis. | On / Off · default Off |
| Cap variance outliers | Since 1.61 (`scale.capOutliers`), columns, bars, line: Tukey cap of the Δ % pins or also the Δ bars at the largest regular variance, with double stroke and triangle; the label shows the true value. Templates C03 and C04 set “Δ % pins”. | Off \| Δ % pins \| Pins and Δ bars · default Off |
| Outlier threshold (× IQR) | Since 1.61 (`scale.capFactor`): outliers from Q3 + factor × interquartile range on, from 8 values. Smaller = more caps. | 1–20 · default 4 |

#### Scatter axes

| Setting | Description | Options / default |
| --- | --- | --- |
| X axis minimum | Scatter mode only (since 1.48): fixes the axis bound — for identical axes across several scatter visuals on a page. Empty = automatic, 0 is a valid value, k/M/B suffixes as for the reference line (e.g. “50k”). Dots outside the fixed bounds are not drawn but counted (“n outside the axes”). | Free text · empty = automatic |
| X axis maximum | As above — fixes the upper X bound. | Free text · empty = automatic |
| Y axis minimum | As above, for the Y axis (AC). | Free text · empty = automatic |
| Y axis maximum | As above, for the Y axis (AC). | Free text · empty = automatic |
| X axis logarithmic | Scatter mode only (since 1.48): logarithmic X axis with decade ticks (1-2-5 steps for a narrow span). Applies only when all X values, including the reference line and fixed bounds, are greater than 0 — otherwise the axis stays linear, with a note in edit mode. One deck-wide decision with small multiples; the trend line regresses in log space. | On / Off · default Off |
| Y axis logarithmic | As above, for the Y axis (AC): only when all Y values are greater than 0, otherwise linear with a note. | On / Off · default Off |
| Ratio rays (scatter) | Since 1.57 (`scale.ratioRays`): rays Y = k · X through the origin, list separated by semicolons (“1; 0.7; 0.35”), hollow circle and ratio at the exit. Pulls 0 into both axes, ratios ≤ 0 are ignored; the tooltip names each point's ratio. | Free text · empty = off |
| Ratio ray unit | `scale.ratioRayUnit`: suffix after the ratio (e.g. “mEUR/Rep”), visible with rays only. | Free text · empty = number only |

#### Reference line

| Setting | Description | Options / default |
| --- | --- | --- |
| Reference line (value) | Draws a target/threshold line at this value across the base chart. Empty = off. | Free text · z. B. 1200000 |
| Reference line (label) | — | Free text · z. B. Ziel |
| X reference line (scatter) | Vertical reference line on the X axis in scatter/bubble mode (since 1.47); together with the reference line it overrides the quadrant lines. | Free text · empty = off |

#### Waterfall axis

| Setting | Description | Options / default |
| --- | --- | --- |
| Axis break | IBCS axis break in the waterfall (since 1.45): anchors become stubs with ⫽ across the full bar width. The axis is only cut when all anchors and deltas sit entirely above the break; a title suffix and the export footer disclose it, and small multiples share ONE break. “Auto” highlights the in-chart chip “⫽ axis” — the cut happens only on click. “Shorten anchors (axis break)” under Chart → Bridge switches the break on while it is set to “Off”. | Options: Off \| Auto \| On · default “Off” |
| Break at value | Manual break value; 0 = automatic (a round value below the lowest cascade level). | from 0 · default 0 |

### Comments

![Schematic: Format pane → Comments: show comment list, comment font size and capturing comments in the chart. German format pane shown; the English pane has the identical structure.](../doku-assets/pane/pane-kommentare.png)

| Setting | Description | Options / default |
| --- | --- | --- |
| Show comment list | Shows the comments as a numbered list to the right of the chart — stays visible in PDF/PowerPoint export too. | On / Off · default On |
| Comment font size | Font size of the comment list in pt (8–24). Also multiplied by the font preset and the scaling factor, so it scales with the rest of the visual. | 8–24 · default 10 |
| Capture comments in chart | Comment mode: clicking a category opens an input field — the comment is stored in the report (bookmark-capable, travels with the PBIX). While the mode is on, clicks do not cross-filter. Off by default. | On / Off · default Off |

### Empty State

| Setting | Description | Options / default |
| --- | --- | --- |
| Empty state in edit mode | What the report author sees while no data is displayed: the start hub (“Get started” checklist, feature tour, chart templates by purpose, demo gallery, field guide with every role; HD · Full HD · UHD and the docs at the bottom), only the demo gallery for picking the chart type (behaviour up to 1.49), the field guide or the own message from title/text below. Since 1.49, start hub since 1.50. Readers and exports see the calm landing card regardless. | Options: Start hub (get started, tour, templates, demo, fields) \| Demo gallery (pick a chart type) \| Field guide (which field goes where) \| Own message (title / text below) · default „Start hub (get started, tour, templates, demo, fields)“ |
| Docs button in the start hub | Since 1.60 (`emptyState.showDocsButton`): shows the “📖 Open docs” button in the bar of the start hub (also via “☰ Start”); it opens this documentation in the browser. Off = no button, the visual opens no web page. Readers never see the hub. | On / Off · default On |
| Custom title | Replaces the “ChartKitchen byDatenWG” heading in the empty state (no fields bound, or a selection without rows) — for readers and exports on the calm landing card (since 1.51.1), while editing in the “Own message” mode. Since 1.44. | Free text · empty = default |
| Custom text | Your own text below the title — e.g. a hint which fields to bind or why the selection is empty. | Free text · empty = default |

## 09 · FAQ & troubleshooting

### The visual only shows a hint like “requires PY or PL”.

The integrated bridge, category bridge, P&L statement, dumbbell and slope modes need a comparison basis. Bind a measure to the Previous Year (PY) or Plan (PL) role.

### Why is there no running total (YTD) in the matrix?

Cumulation is deliberately disabled in the matrix: it would cumulate over the flat row list and double-count the column groups (e.g. quarters). Use YTD in columns or line mode, or compute the running total as a measure in the data model.

### What does the bridge look like with negative values or losses?

Since 1.53 the integrated and category bridge draw negative values instead of falling back to a hint (up to 1.52.4 the docs said “does not support all-negative totals”). Loss months hang below a zero line, anchors below zero become bars pointing down, and all-negative category bridges are mirrored (zero line on the right or at the top). Details and special cases are under the “Integrated bridge” and “Category bridge” modes in chapter 05. If the bridge still shows only a hint, the comparison basis PY/PL is missing or, in the integrated bridge, there is not enough room.

### Numbers appear in k€ instead of thousands as expected.

The display units are set to Auto or Thousands (k). Set Data labels → Display units to the level you want; the unit appears in the title. For mixed €/%/unit rows use “Row number formats” in the table.

### Horizontal scrolling of the matrix is missing in the PDF/PowerPoint export.

A still image cannot scroll, so the “… +n” hint applies on export (since 1.53 in the header of the name column). If the expanded months do not fit the tile, the export falls back first to the report's expand state and then to collapsed quarter blocks instead of cutting quarters off. Narrow the matrix beforehand: two-row compact mode, fewer value columns, adjusted column widths or collapsed column groups.

### In the Power BI service “Export to PDF/PowerPoint” is greyed out or the visual is missing from the subscription email.

That is not a setting in the visual: PDF/PowerPoint export and subscription emails in the service render only **certified** visuals, and ChartKitchen is not certified until the AppSource certification. Until then, export via Power BI Desktop (File → Export → PDF) or browser print — details and a link to the security page in the section [“Export”](#export) in chapter 07.

### PY appears as a triangle instead of a column.

With three bound scenarios (AC + PY + PL) the visual shows PY as a grey triangle per IBCS so as not to clutter the column. Turn it off under Chart → “PY as triangle”.

### The good/bad colours don’t match my KPI (e.g. costs).

For costs a higher value is bad. Enable Chart → “Invert” globally or “Invert per category” for individual rows (e.g. expense items next to revenue).

### The filter context is not shown in the footer.

Report filters are not exposed to custom visuals via API. Bind a text measure (e.g. via SELECTEDVALUE/CONCATENATEX) to the “Filter info” role and enable the filter footer in the “ChartKitchen title” card.

### A rounding note appears below the Σ row.

Enable Data labels → “Sum-safe label rounding”. The individual labels are then rounded with the largest-remainder method so they add up exactly to the Σ header.

### Δ% shows “n.a.” — why?

Deliberate since 1.45: when the basis is 0 or the sign flips between basis and actual, any percentage would be misleading (e.g. “−250 %” for an improvement). The visual then shows “n.a.” — everywhere: labels, pins, tooltips, table, cards, Σ header and the P&L statement. P&L cost rows with a consistently negative basis keep their percentages.

### Since the update the heads of the Δ% pins are dark instead of green or red.

Since 1.58 the head shows the compared scenario (AC dark, FC finely hatched, PL outlined) and the stem carries the rating; on very short pins the label takes the color. You get the display up to 1.57 back with Chart → Display → “Δ%-pin head” = “Variance color” (see [pin heads in scenario notation](#pinheads)).

### “Scatter · AC × …” is missing above the scatter, and “(AC)” at the Y axis.

Off by default since 1.58, because the code would be wrong on a variance axis. Under Chart → Scatter / bubble, “Chart type in the panel title” and “Scenario at the Y axis title” bring both back; “Chart type in panel titles” under Chart → Display covers stacked charts, Marimekko and integrated bridge (see [leaner titles](#paneltitles)).

### Clicking in another visual filters ChartKitchen instead of highlighting it.

Intended (since 1.46): the visual interaction for ChartKitchen is always “filter” — Power BI no longer offers “highlight” for this visual. That way the Σ header, scales and all modes work consistently on the filtered data during cross-interaction. The visual's own selection (click on a bar/row/card, Ctrl = multi-select) still dims locally.

### On dark report pages the text is barely readable.

Set Colors → “Appearance” to “Auto” (detects dark themes from the background luminance) or explicitly to “Dark” — ink, axes, areas and, since 1.44, the hover tooltip then switch to a dark rendering with light text.

### Instead of the mode gallery a start hub with large buttons appears.

The default for authors since 1.50 (chapter 03). The previous gallery sits behind “View demo”; to see it directly, set Empty state → “Empty state in edit mode” to “Demo gallery”. Readers never see the hub.

### “⏳ n rows loaded …” or a note about incomplete data appears at the bottom right.

Since 1.49 the visual fetches more than 1,000 category rows. The note about incomplete data appears when Power BI delivers no further segments or the 30,000-row limit kicks in — then condense the category or filter the page.

### Below the chart it reads “5,000 of N categories drawn” or “Last 5,000 of N periods drawn”.

Since 1.60 columns, bars, line, stacks, KPI cards and the other drawing modes draw at most 5,000 categories ([chapter 07](#drawcap)). To see all of them, condense the category (week instead of day), filter the page or use the table, which shows up to 30,000 rows.

### Since the update a measure shows “81.5” instead of “82”.

The measure's format contains scaling commas, e.g. `#,##0.0,`. Since 1.60 ChartKitchen reads them like Power BI: a divisor of 1,000 per comma, decimals from the format ([chapter 07](#formatcommas)). Up to 1.59 the visual rounded wrongly in this case.

### A button in the chart is grey and does not react.

It is locked because it would have no effect in the current state; the tooltip names the reason (chapter 07, “Locked instead of silent chips”).

### “↺ Back to template” appears at the bottom left.

A chart template is set and at least one of its settings has been changed. A click restores the template state; to keep your changes, set Chart → Chart template to “Off”. Readers and exports never see the chip.

**ChartKitchen byDatenWG** · Version 1.63.0.0

Download: [chartkitchen-byDatenWG-latest.pbiviz](../downloads/chartkitchen-byDatenWG-latest.pbiviz) (always the current version) · Sister visual: [P&L Statement byDatenWG – documentation](../pnl-doku_en.html) · For IT & admins: [Security & deployment](../visuals-sicherheit_en.html)

Contact: Michael Tenner · [michael.tenner84@gmail.com](mailto:michael.tenner84@gmail.com)

A changelog ships with the visual package.

> IBCS® is a registered trademark of the IBCS Association. This visual is inspired by the IBCS principles and is not affiliated with the IBCS Association.

---

## Other versions of this page

- HTML (authoritative): https://datenwgknowledgekitchen.com/chartkitchen-doku_en.html
- PDF: [chartkitchen-doku_en.pdf](../chartkitchen-doku_en.pdf)
- German: [chartkitchen-doku.html](../chartkitchen-doku.html) · [chartkitchen-doku.md](chartkitchen-doku.md)
- Quick start: [chartkitchen-schnellstart_en.html](../chartkitchen-schnellstart_en.html) · [chartkitchen-schnellstart_en.md](chartkitchen-schnellstart_en.md)
- Reference for AI agents (data contract, all format properties): [ibcsInspiredChartDeck/AGENT-GUIDE.md](../ibcsInspiredChartDeck/AGENT-GUIDE.md)
