# P&L Statement byDatenWG — Documentation

> Markdown version of [pnl-doku_en.html](../pnl-doku_en.html) · https://datenwgknowledgekitchen.com/pnl-doku_en.html · generated with scripts/build_md.py — if the two differ, the HTML version prevails.

Power BI visual · End-user documentation

The IBCS-inspired P&L visual for Power BI: a statement straight from your account dimension — as a classic table or as a mega table with the IBCS templates T01–T04, 12A, 12G and 12H as well as balance sheet and cash flow (T05A/T05B), plus structure bars, row waterfall, value driver tree, Sankey and tile zoom. This documentation leads from the import through data model, views and templates to the complete settings reference.

Version · **1.13.0.0** · As of · **2026-12-22** · IBCS-inspired

## Contents

1. [What is the visual?](#intro)
2. [The product family](#family)
3. [The start hub](#hub)
4. [Quick start & import](#quickstart)
5. [Data model & roles](#data)
6. [The views](#views)
7. [IBCS templates](#templates)
8. [Settings reference](#settings)
9. [Interaction](#interaction)
10. [Deviations from the IBCS sheets](#deviations)
11. [Troubleshooting](#faq)
12. [Version note 1.13.0.0](#version)

## 01 · What is the visual?

**P&L Statement byDatenWG** is a standalone Power BI custom visual for the income statement and any other account hierarchy — the sister visual of [ChartKitchen](../chartkitchen-doku_en.html); the two form a product family with a shared notation and handling (chapter 02). It reads the hierarchy from your dimension table (star-schema levels L1..Ln or parent-child), computes subtotals, formula and margin rows itself and shows the scenarios **AC** (actual), **PY** (previous year), **PL** (plan) and **FC** (forecast) with their variances.

*One* data binding gives five views, switched in the toolbar above the statement — readers need no format pane for it; which of them are offered is up to the author (chapter 08):

- **P&L statement (table):** accounts, subtotals, formula and margin rows with the period blocks MTD · YTD · FY outlook, Δ bars and Δ% pins on one scale per unit across all rows and blocks.
- **Mega table:** the same table view as an IBCS table — value and Δ columns freely combined, Δ as number, bar, pin or integrated waterfall, value cascades, two period blocks, thresholds with a footer. A template (T01A … 12H, T05A/T05B) sets all switches at once.
- **Structure bars and row waterfall:** the same rows as size bars against the reference, or as a cascade in which the result rows anchor on the zero line.
- **Value driver tree with tiles:** the formula graph as a DuPont tree (or, without formula rows, the plain hierarchy) with a mini chart on every card; a click opens the node's tile view with combo chart, scenario grid and drivers.
- **Sankey (since 1.6):** the same graph as a flow from left to right — revenue components gray into revenue, the profit strand favorable to the right, costs unfavorable to the lower right into end nodes; band height proportional to AC YTD. Deliberately outside the IBCS notation; the tile zoom from it stays IBCS.

![Sankey of the P&L](../assets/docs/pnl/p08-sankey-en.webp)

*Sankey — the P&L as a flow, band height proportional to AC (deliberately outside IBCS notation).*

All images: demo data of the fictitious Daten-WG Brewery, rendered with version 1.7.1.0 at the same width (1050 px) without “use the whole tile” — the same scale in every image.

The notation follows the **IBCS® principles**: AC filled in dark gray (#404040), PY gray, PL white with an outline, FC hatched; labels outside with an explicit “+”, one scale per unit across all rows and period blocks (following IBCS 2.0 / ISO 24896), margin rows with Δ in percentage points, no gridlines. The interface speaks German, English, Spanish and Japanese (it follows the report language), has a dark mode and high contrast, and welcomes authors with a start hub when they drag it onto the page (chapter 03). The visual makes no external calls, stores nothing outside the report and sends no telemetry.

> **Documented deviation: teal instead of green.** Favorable variances are teal (#0E8585) by default, unfavorable ones red (#E02B1D) — instead of the IBCS green #8CB400 / red #FF2600. This keeps variances readable with red–green color-vision deficiency; legend and footer name the deviation. Switch it under Style → Variance colors (IBCS classic green) or with the variance color preset Blue / orange (ColorBrewer #2C7BB6 / #E66101, distinguishable with red-green color-vision deficiency, but not in black-and-white print) and, since 1.11, with the preset Black-and-white print (gray, unfavorable variances cross-hatched). Dark mode uses the ChartKitchen pair #3FB3C2 / #E4635F.

> **Thank you, IBCS.** This visual is heavily inspired by the ideas of IBCS® – International Business Communication Standards. Without their great resources, exceptional content and, above all, groundbreaking conceptual work, something like this visual would not have been possible. Therefore: thank you. Not sponsored by, licensed by or associated with the IBCS Association.

This guide describes version **1.13.0.0**. Every default in the settings reference has been checked against the visual's settings model. New in 1.13: formulas keep calculating with blank accounts, the FY outlook adds up over the column category, and losses carry a minus in “% of revenue” ([version note](#version)). New in 1.12: without a bound sign convention, edit mode shows a slim hint with a jump to “🚀 Get started”, and bound fields without rows show “No data for the current selection” instead of the start hub ([version note](#version)). New in 1.11: three [table types](#tabletypes) (of-which rows below their total, top N with a rest row, the column category in the mega table too), [neutral variances and black-and-white print](#colors111), [comments entered in the report, a source line and an adjustment note](#comments111), placeholders such as `{month}` in the title texts, and focus that stays on the row after folding it with the keyboard. New in 1.10: the [ROI tree 11A as in the sheet](#roi11a) (the cards fill the tile, an address such as `ROI@2026` lets the ellipse ring a single value, *Ellipse around* picks the number in the mega table too) and the [scale from a measure](#scalerole) (roles for the scale maximum and the variance scale maximum, the scale maximum-minimum, scale values in the DOM). Plus the selectable [report month](#reportmonth) from version 1.9, which was not released on its own (a setting with four modes and a role for a separate slicer); the FC templates set it to the last month of the analysed scenario. New in 1.8.5: the frozen column header sits over its columns again in tables wider than the tile. New in 1.8.4: Δ% “n.a.” at a sign change and at reference 0, threshold red and ⚡ on the printed value, capped pins with their head and an adjustable outlier threshold, the FY head AC&FC as in sheet 12G, flat lists without spacer rows, “Use the whole tile” without overflow and the rounded zero without a sign in every template (chapters 06, 08 and 09, [notation since 1.8.4](#notation184)). New in 1.8.3: margin values in the value cascade (12G), the notation as in the reference sheet for 11A, 12G and 12H (chapter 08). New in 1.8.2: an ellipse around the Δ number of highlighted rows, the relative change of margins in the Δ% field, and the margin Δ at the axis can be switched off (chapter 08). New in 1.7.1: tile zoom with its own variance zone and scaling indicator, stocks in the tile as stands, AC 0 in unposted months treated as not posted (chapters 06 and 11). New in 1.7: **stocks & flows** with the templates T05A balance sheet and T05B cash flow (chapters 05 and 07), **⚡ Only exceptions** (chapter 09), the cards **Layout** and **Toolbar colours** (chapter 08) and **cross-highlight** in the Sankey (chapters 06 and 09). New in 1.6: the fifth view, Sankey (chapter 06), and the “offer views” switches (chapter 08). New since 1.5: scaling following IBCS 2.0 / ISO 24896 as the default in every view (one scale per unit, outlier zone, scale note; chapter 06), collapsible control bars (☰, chapter 08) and the auto headline as a full sentence. Since 1.3 and 1.4: the start hub (chapter 03) with the template gallery by purpose, “🚀 Get started”, the HD · Full HD · UHD font-size bar and docs button, ☰ Start as the first toolbar button, “↺ Back to template” including re-apply, and the calm landing card for readers.

## 02 · The product family

ChartKitchen and P&L Statement are two visuals from one kitchen: the same IBCS notation, the same handling, the same start hub. They do not compete, they complement each other — ChartKitchen covers the **breadth** of chart forms, P&L Statement the **depth** of the income statement.

### Which visual for what?

Breadth · 14 chart modes

#### ChartKitchen byDatenWG

One visual for every question about trend, structure and correlation — “How is … developing?”, “Who drives …?”.

- **Time series:** columns and line, the integrated bridge PY → AC across the months, hatched forecast, YTD at a click.
- **Structures:** bars, category bridge, Pareto, dumbbell and slope, plus the IBCS table and matrix.
- **Scatter & bubble:** two measures against each other, with quadrants, trend line, movement arrows and play mode.
- **KPI cards:** monitoring tiles with status light, bullet against a benchmark and trend sparkline.
- **Small multiples:** one tile per region or product, all on the same scale, with Σ and top-N tiles.

[Go to the ChartKitchen docs →](../chartkitchen-doku_en.html#family)

Depth · tables & statements

#### P&L Statement byDatenWG

The income statement row by row — “What is in the P&L, and why does it deviate?”.

- **Mega table:** the IBCS table templates T01–T04 plus 12A, 12G and 12H — value cascades, Δ waterfalls, pins, thresholds.
- **Balance sheet & cash flow:** stocks at the reporting date instead of month sums — the templates T05A balance sheet and T05B cash-flow bridge next to the P&L. Plus **⚡ Only exceptions**: only what matters is colored.
- **Formula engine:** hierarchy, subtotals, formula and margin rows straight from the account dimension (level columns or parent-child).
- **Value driver tree:** the formula graph as a DuPont tree with mini charts on every card and a tile zoom per node.
- **Sankey:** the same graph as a flow from left to right — deliberately outside the IBCS notation; the tile zoom stays IBCS.
- **Period blocks:** month · YTD · FY outlook side by side; readers switch columns, reference and unit in the toolbar.
- **Structure bars & row waterfall:** the same P&L rows as size bars or as a cascade with result anchors.

✓ This documentation

> **A typical report page uses both side by side** — the P&L from P&L Statement on the left, ChartKitchen with the monthly trend, a driver bridge or KPI cards on the right. With `fixedMax` they share the scale: enter the same amount in ChartKitchen under *Scale & reference line → Scale minimum maximum* and in P&L Statement under *Numbers → Scale minimum-maximum (values)* — equal amounts then give bars of equal length (IBCS: identical scales). Since 1.10 a measure can supply the amount in P&L Statement, then the scale follows the slicers ([scale from a measure](#scalerole)).

### Shared handling

If you can operate one of the two visuals, you can operate the other: getting started, templates and rendering follow one shared specification. The table lists what is the same and where it sits in each visual.

| Shared | ChartKitchen | P&L Statement |
| --- | --- | --- |
| **Start hub** 🚀 Get started plus four buttons: tour · template gallery · demo · explain fields — edit mode only. | Tour with 11 cards, demo = gallery of the 14 chart types, field guide with all 19 roles. | Tour with 8 cards (real mini renderings), demo = example P&L, field guide with all 23 roles. |
| **Templates as presets** Gallery by purpose; one click sets every switch, afterwards everything is free. “↺ Back to template” restores the template state. | 11 IBCS chart templates C01–C13 (without C07/C11) in four groups; ↺ at the bottom left of the chart. | 19 IBCS table templates T01A–12H and T05A/T05B plus the classic table in five groups; ↺ next to the template dropdown. |
| **Font size HD · Full HD · UHD** Bar at the bottom of every hub page, with “📖 Open docs” on the right. | Saves *Data labels → Size preset* (in the format pane Compact · Full HD · Presentation; ×1 · ×1.5 · ×2). | Saves *Style → Font size preset* (HD · Full HD · UHD; ×1 · ×1.25 · ×1.6). |
| **IBCS notation, teal by default** AC filled, PY grey, PL outlined, FC hatched; favourable variances teal instead of green — readable with red–green colour-vision deficiency. | Teal #1E8F9E · red #D64541; colour preset blue/orange. | Teal #0E8585 · red #E02B1D; presets IBCS green, blue/orange and black-and-white print. |
| **Four languages** German, English, Spanish, Japanese — follows the report language, in the hub too. | Format pane, chart texts and hub. | Format pane, toolbar, statement and hub. |
| **Dark mode & high contrast** “Auto” detects dark report themes; in high contrast, patterns instead of colours carry the message. | *IBCS colors → Appearance*. | *Style → Appearance*. |
| **Keyboard** Every button via Tab, Enter or Space triggers, Esc goes back one level or closes. | Tour: ‹ ›, arrow keys, Home/End. | Hub: digits 1–4 open the buttons; tour: ‹ › and arrow keys. |
| **Reader landing** Without data, readers and exports see a calm card without buttons; the author's own empty-state text wins. | Since 1.51.1. | Since 1.4.1. |

## 03 · The start hub

Drag P&L Statement onto a report page without fields and since 1.3 you no longer get a demo table but the **start hub** — explore first, then bind fields. Since 1.4 it is tailored to controller self-service, since 1.4.1 it looks like the one in the sister visual ChartKitchen. The hub is an author's tool: it appears in edit mode only, while fields are missing — or on demand via ☰ Start. Navigation inside the hub is local state; none of it is saved.

### The start page: get started and four buttons

At the top sits the product name with the subtitle “Explore the visual before you bind fields — or just get going.”, below it the full-width teal button **🚀 Get started** and four large tiles. The digits 1–4 open the tiles directly.

- **What can the visual do?** — a tour in 8 cards: the P&L as a table, mega table with IBCS templates, value driver tree, structure bars, row waterfall, tiles, dark mode & high contrast and — card 8 — “Sankey: where the money flows” (noting that it lies outside the IBCS notation). Every card shows a real, scaled-down rendering of the visual over the built-in demo — no images. Page with ‹ › or the arrow keys.
- **Templates** — the template gallery by purpose (see below).
- **Show demo** — the example P&L with pharma data (Smart Start), on which views, toolbar and templates already work.
- **Explain fields** — all 23 data roles in four groups (“Required · structure and actual”, “Scenarios and time”, “Statement logic”, “Extras”), each with one sentence of purpose and ✓ once bound. Plus two premises: *IBCS notation* (AC filled · PY grey · PL outline or double line · FC hatched; rule “minuend → fill, reference → axis”) and *structure vs time* (accounts run vertically in rows, time horizontally in blocks month | _YTD | FY).

Every sub-page and level carries the **“← Back”** pill at the top left; Esc goes back one level and the focus returns to the tile or the get-started button. Everything is a native button (Tab · Enter · Space); dark mode and high contrast apply in the hub too.

### The template gallery by purpose

24 tiles (1.8) sit in five groups: the classic table, the 22 IBCS templates (chapter 07) and the ROI tree 11A, each group with one sentence of purpose. Every tile carries a finance title, a benefit line and the T number as a small badge on the preview; templates that analyse the forecast show a preview with simulated FC.

| Group | Template | Tile title | Benefit line |
| --- | --- | --- | --- |
| **Structure comparison** Regions, products, cost centres side by side — who is above, who below plan? | T01A | Regions with plan variance | Values and Δ as figures, month \| YTD; thresholds flag outliers in red. |
|  | T01B | Regions with subtotals | Like T01A, grouped into subtotal blocks per area — for group and segment views. |
|  | T01C | Subtotal ranking by variance to PY (YTD) | Like T01B, each block sorted by the year-to-date ΔPY: the biggest gains of every region first. |
|  | T02A | Plan variance as bars | ΔPL bars and pins: which area is above, which below plan — at a glance. |
|  | T02B | Ranking by actual (YTD) | T02A sorted by AC: the largest areas on top — for top / flop lists. |
|  | T02C | Ranking by variance (month) | T02A sorted by the month's Δ: the biggest issues first — for the monthly review. |
|  | T02D | Ranking by variance in % (YTD) | T02A sorted by the year-to-date ΔPL%: the fair comparison between large and small units. |
| **Forecast** The expected outcome (FC) against plan and previous year — hatched as in IBCS. | T01D | Forecast ranking by variance to PY in % (month) | Forecast by country with subtotals, each block sorted by the month's ΔPY%: who grows fastest. |
|  | T02E | Forecast vs previous year | FC hatched, ΔPY bars and pins, sorted by variance — is the area growing? |
|  | T02F | Forecast vs plan | Will the area land on budget? ΔPL bars and pins for the forecast, largest gaps first. |
|  | T03B | Forecast P&L with Δ to PY and plan | The outlook as a statement: PY · PL · FC and both variances as figures. |
|  | T04D | Forecast P&L with plan waterfall | How the forecast gets from plan to result: ΔPL waterfall row by row. |
|  | T04E | Forecast P&L with PY waterfall | What drives the expected result against the previous year? ΔPY waterfall with pins. |
| **P&L statement** The P&L row by row — variances as figures, bars or waterfall. | T03A | P&L with variance to PY and plan | The standard statement for the monthly report: PY · PL · AC, ΔPY and ΔPL as figures. |
|  | T04A | P&L with plan variance bars | Every row with ΔPL bars and pins — cost and revenue variances become visible. |
|  | T04B | P&L with Δ waterfall | From planned to actual result: the integrated ΔPL waterfall shows how much each row contributes. |
|  | T04C | P&L with PY waterfall | The result bridge to the previous year: ΔPY waterfall on a gray axis, pins for Δ %. |
| **Balance sheet & cash flow** Stocks at the reporting date instead of month sums — the balance sheet and the bridge from opening to closing balance. | T05A | Balance sheet at the reporting date | Assets and equity and liabilities with their totals (double rule), balances against the prior-year date with ΔPY and ΔPY %. |
|  | T05B | Cash-flow bridge | Opening balance → operating · investing · financing → closing balance as a cascade, month and YTD, stocks as anchors. |
| **Report views** Cascades, full-year outlook, plan statement — and the classic table. | 12A | Value cascades PY and actual | PY and AC cascades side by side, ΔPY bars and pins — the P&L as a picture. |
|  | 12G | Full-year outlook (FY) | Actual + forecast as the full year against PY: YTD solid, rest of year hatched, with a headline. |
|  | 12H | Plan statement vs previous year | For the budget round: PL outlined against PY, variances outlined, headline slot. |
|  | 11A | ROI tree (DuPont) | Driver tree return on sales times capital turnover, columns over the years on every card, plan outlined. KPIs with “KPI factor” show as a factor. |
|  | Off | Classic P&L table | Column presets, sparklines and period blocks — readers switch for themselves in the toolbar. |

- **Click = apply.** The tile writes the same as the toolbar dropdown: template, every switch, decimals and, where relevant, the headline slot in one save. The active tile carries “✓ active”, an accent border and a tinted background; clicking it again applies the template once more.
- **Without fields** the choice is saved (“Saved: T03A — becomes active once fields are bound.”) and takes effect on binding.
- **In the overlay** (via ☰ Start) a click applies the template, switches to the table view — from bars, waterfall, tree or Sankey too — and closes the overlay on the result.

### 🚀 Get started — the first three minutes

Three steps from empty field wells to a finished P&L: a guided checklist whose ticks follow live. None of it is saved.

1. **Bind the fields** — the fast way first. Required: level columns L1..Ln (or account ID + parent ID) and AC. Recommended: PY and/or PL (variances), period (month | YTD blocks) and row type + sign (result and margin rows). “All fields explained →” jumps to the field guide.
2. **Pick a template** — shows the current state (“Selected: …” or still the classic table) and jumps to the gallery with “Open the template gallery →”.
3. **Fine-tuning** — in the format pane, in this order: house terms (Scenario names → AC = “Actual”, PL = “Budget”), thresholds (Columns & mega table → Δ in red if below threshold · materiality) and decimals (Numbers → decimals) — with ✓ once set.

### The bottom bar: font size and docs

A fixed bar closes every hub page — start page, get started, tour, gallery, demo, fields and every page in the overlay:

- **Aa · HD · Full HD · UHD** — the three pills write *Style → Font size preset* (×1 · ×1.25 · ×1.6), the active one is filled teal; next to them the hint “Font size — HD for laptops · Full HD for monitors · UHD for projectors & 4K”, the only element that gives way when space is short. A click saves and redraws at once — in the overlay the P&L underneath too.
- **📖 Open docs** — an outlined pill on the right: opens this page in the browser (the German version for a German report language, otherwise this English one). It is the only outbound call — on click only and in edit mode only.
- Below, centred, the signature “made by Daten-WG”.

### With data: ☰ Start and ↺ Back to template

- **☰ Start** is the *first* element of the toolbar in edit mode — before the template picker, with an accent border and bold type. It opens the hub as an overlay above the P&L; “✕ Close” or Esc removes the layer, the view underneath is exactly as before (scroll position included) and the focus returns to the button. If the host switches to reading view, the overlay closes.
- **↺ Back to template** sits next to the template dropdown (edit mode, table view) as soon as a template is set and at least one template switch (columns, headline) deviates. A click restores the template state — every switch and the decimals. Changed decimals alone do not count as a deviation.

### What readers see

Readers, PDF export and subscriptions never see the hub, the overlay or the bar. Without data the visual shows them a calm **landing card** since 1.4.1: the product name in bold, below it “This visual has no data yet — fields are bound in edit mode.” and a static row of three chart schematics — no buttons, no pills, no docs link. The author's own empty-state text still wins. The same rule applies in ChartKitchen.

> You can do without the hub: *Empty state → While fields are missing (edit mode)* offers the demo statement (Smart Start), the field guide or your own message (chapter 08). Reports that saved `demo` or `fields` do not change. Visuals smaller than 300 × 220 px show only the hint text instead of the hub, even while editing.

## 04 · Quick start & import

### 1 · Import the visual

1. Download the file [`pnlByDatenWG…1.13.0.0.pbiviz`](https://raw.githubusercontent.com/Losveratos/PowerBI-Kitchen-/main/pnlByDatenWG/dist/pnlByDatenWG3F9A7D2C51E64B08A1C4E7F0B92D6358.1.13.0.0.pbiviz) (extension `.pbiviz`, also via the button at the top right).
2. In Power BI Desktop: *Visualizations* → *⋯* → *Import a visual from a file* and pick the `.pbiviz`. An older version is replaced.
3. Draw the visual generously (at least about 1200 × 800 px) — the toolbar and two column blocks need width. Freshly placed, it shows the **start hub** in edit mode (chapter 03): “🚀 Get started” walks you through fields, template and fine-tuning with ticks, “Show demo” opens the example statement on which views, toolbar and templates already work.

### 2 · Minimal setup

1. Drag the levels of your hierarchy into **Level columns (L1..Ln)** — top to bottom. Alternative: **Account ID (key)** + **Parent account ID**.
2. Bind your main measure to **AC (Actual)**. As soon as AC and a hierarchy are bound, the start hub disappears and the statement appears.
3. Set every grouping field to **“Don't summarize”** — otherwise Power BI aggregates them and the visual receives empty values.

### 3 · Extend

1. Bind **PY · PL · FC** — every bound scenario unlocks its Δ columns.
2. Bind **Period (month)** — for the month and YTD block, sparklines and monthly cards.
3. For a real P&L: **Row type**, **Formula definition** and the **sign trio** (chapter 05); for the full-year outlook **FC Full Year** and **PL Full Year** as `MAX` measures.
4. For a balance sheet or a cash flow: set the token `stock` or `opening` in the **row type** (`Account stock`) or choose “Every row a stock (balance sheet)” under *Stocks & flows* — chapter 05. Ready-made layouts: T05A and T05B.
5. Optionally pick an IBCS template: with one click in the template gallery of the start hub (☰ Start), in edit mode via the **Template** dropdown right after ☰ Start in the toolbar (table view), or via format pane → *Columns & mega table* → *Template* (chapter 07).

> Both paths step by step — the plain hierarchy in two minutes and the full P&L with formula rows —, a sample account dimension and the pharma demo data to play along are on the [quick start page](../pnl-schnellstart_en.html).

## 05 · Data model & roles

The visual needs an account dimension — one row per P&L row — and a fact table with the measures. There are two fully supported input modes for the hierarchy:

- **Star schema (level columns, primary mode):** L1..Ln in drag order, at most 8. The visual builds the tree itself. Ragged branches follow both common conventions: if a deeper level is empty, the last filled level is the leaf; if a level repeats the text of the previous one (L2 = L1), the path ends there. Rows with the same path are aggregated; aggregate rows (e.g. PY only on L1) act as a scenario fallback.
- **Parent-child:** Account ID + Parent account ID, any depth, unbalanced. Orphans land visibly in “Not assigned” instead of disappearing silently. If level columns and parent ID are both bound, parent-child wins.

Subtotals are synthesized from the level paths; a synthetic subtotal inherits *Display invert* and *Variance invert* when all its children agree. Formula rows refer to other rows by their unique name.

### Field roles (in field-well order)

At most one field per role, at most eight level columns. The visual reads every column by its role, never by its position — since 1.2 the field list is in the familiar order levels → keys → AC · PY · PL · FC → period → special roles.

| Field role | Type | Purpose |
| --- | --- | --- |
| Level columns (L1..Ln) | Grouping · up to 8 | Star-schema hierarchy in drag order — the primary mode. Ragged rules see above. |
| Account ID (key) | Grouping | Unique, stable account key. Required in parent-child mode, optional in level mode (leaf ID). Basis of selection and drillthrough. Without level columns and account ID the visual shows the empty state (the start hub in edit mode). |
| Account name | Grouping | Display name of the row. Without it the visual shows the account ID, or in level mode the text of the last filled level. |
| Parent account ID | Grouping | Parent-child link; unbalanced hierarchies are allowed. Wins when level columns are bound as well. |
| AC (Actual) | Measure · required | Actual value — the primary measure, drawn filled. |
| PY (Previous Year) | Measure | Previous-year value, drawn gray — basis of ΔPY. |
| PL (Plan / Budget) | Measure | Plan or budget value, drawn outlined — basis of ΔPL; in the mega table also the analysed scenario (plan statement, 12H). |
| FC (Forecast) | Measure | Forecast value, drawn hatched; can be the analysed scenario of the mega table (T02E/F, T03B, T04D/E). |
| Period (month) | Grouping | Month column for sparklines, the month and YTD block, the second period block and the monthly cards. Read formats: YYYY-MM, YYYY-MM-DD, ISO timestamps, YYYY/MM, date columns, German and English month names (long/short, with year) and numbers 1–12. “Month” is by default the last month *with AC data*, selectable since 1.9 ([report month](#reportmonth)); YTD is the period-matched window up to it. |
| Column category | Grouping · 1.2 | Optional, classic table: the column set of the YTD block repeats once per value of this field (e.g. segment or quarter) under a group header, followed by the total block. Since 1.11 the mega table repeats its YTD block per value as well when Mega table → *Column category: one block per value* is on; without that switch it ignores the field. Bars and waterfall always ignore it. |
| Row type | Grouping | `Account` · `Subtotal` · `Formula` · `KPI` · `Separator` (case-insensitive). KPI is a margin row: % display, Δ in percentage points. Since 1.7 a token may follow in the same cell: `stock` (stock) or `opening` (opening balance), e.g. `Account stock` (since 1.8 a token on KPI rows sets the number format: `factor` for a capital turnover of 1.3 or `amount` for an amount with its unit, e.g. `KPI factor`) — see “Stocks & flows” below. Since 1.11 the token `davon` turns an account or subtotal row into an of-which row (part of its parent, never added up; aliases `thereof`, `ofwhich`, `of-which`, `darunter`, `うち`), and `neutral` rates the row’s variance as neither good nor bad (aliases `neutr`, `wertneutral`). Both may also stand alone in the cell; `davon` alone means `Account davon` ([table types](#tabletypes), [colors](#colors111)). |
| Formula definition | Grouping | For formula and KPI rows, e.g. `[EBITDA]/[Revenue]`: `+ − * /` and parentheses, reference by unique row name, formula on formula allowed. A circular reference shows as an error on the row. |
| Sign convention (±1) | Grouping | The sign the row calculates with: revenue `1`, costs `-1`. A subtotal is sign × sum of its children. |
| Display invert | Grouping | Show positive although the calculated value is negative (cost rows). Changes the display only, not the calculation. |
| Variance invert | Grouping | Flips the favorable / unfavorable rating of a row. |
| Sort order | Grouping | Number per row that fixes the P&L order within the parent (e.g. 10, 20, 30). |
| Comment | Grouping | Comment text per row — shown as a numbered marker (①, ②) with a footnote and in the tooltip. Since 1.11 comments can also be entered in the report itself (Comments card, [chapter 07](#comments111)). |
| Filter info (footer) | Measure (text) | Text measure carrying the current filter context (e.g. via `CONCATENATEX`/`SELECTEDVALUE`) — shown as a second footer line when the filter footer is enabled. Report filters are otherwise invisible to custom visuals. |
| Report month | Measure (text or number) · 1.9 | Optional: measure naming the report month, e.g. from a separate month slicer (`SELECTEDVALUE`). Wins over the *Report month* setting; the period axis keeps every month. See “Report month (1.9)” below. |
| Scale maximum (measure) | Measure (number) · 1.10 | Optional: one value for the whole visual, the largest value of the query is used. Above 0 it wins over *Scale minimum-maximum (values)*, even when it is smaller; empty or ≤ 0 has no effect. This way the shared scale of several visuals follows the slicers. See “Scale from a measure (1.10)” below. |
| Variance scale maximum (measure) | Measure (number) · 1.10 | Optional: the same for Δ bars and integrated Δ waterfalls; wins over *Scale minimum-maximum (Δ)*. |
| FC Full Year (outlook) | Measure | Full-year forecast (AC&FC) as a scalar, repeated on every month row; the first value wins, never summed. Unlocks the FY outlook (mega table block kind FY, template 12G). |
| PL Full Year | Measure | Full-year plan scalar for the outlook block. The FY block of the classic table needs both FY fields. |

### The sign trio

Three fields of the account dimension decide how a row calculates, how it looks and how its variance is rated. They are independent of each other — the sign logic runs through the dimension, nothing is “bent” inside the visual.

| Field | Question | Effect |
| --- | --- | --- |
| Sign convention (±1) | How does the row enter sums and formulas? | The booked value is multiplied by ±1. Costs booked positive with `-1` enter the sum negative, so `[Revenue]+[Cost of goods sold]` yields gross profit. |
| Display invert | How is the row shown? | Flips the sign for display only: −50 calculated, 50 shown. In the mega table Δ and Δ % follow the shown values. |
| Variance invert | Is “more” good or bad? | The rating uses the variance of the *calculated* value: a plus is favorable. The switch flips this rating for rows whose sign does not come through the dimension. |

> **Example — cost row “Materials”, AC 50 against PL 60.** The costs are booked positive in the fact table. With sign convention `-1` the visual calculates −50 against −60; the variance of the calculated value is +10, i.e. *favorable* (teal) — less cost than planned. *Display invert* = `true` shows the row as 50 and 60. Result for the typical cost row (as in the pharma demo): `-1` · `true` · `false`.
>
> **The other convention:** if costs arrive positive and without a sign convention (`1`) and are only subtracted by a formula, “more cost” is a plus in the calculation. Then you set *Variance invert* = `true` — the same example gives the same picture: 10 below plan, favorable. Do not combine `-1` with *Variance invert* as well unless higher values of that row really are good: the rating flips otherwise, and a cost overrun shows as favorable.

### Stocks & flows (1.7)

A P&L consists of **flows**: revenue and costs of the months add up to YTD and the full year. Balance-sheet items, cash, working capital or headcount are **stocks** instead — a balance at a reporting date that is never summed over the months (cash from January to March is not the sum of three cash balances). Since 1.7 the visual tells them apart, so that a balance sheet and a cash-flow bridge can stand next to the P&L. You set the kind in the role *Row type* with a token in the same cell after the row type (separated by space, comma, semicolon or `|`, e.g. `Account stock`, `Formula; stock`):

| Token | Meaning | Aliases |
| --- | --- | --- |
| `stock` | Stock: balance at the period end (balance-sheet items, cash, closing balance). | bestand · balance · stichtag · point |
| `opening` | Opening balance: balance at the period start (the opening cash of a cash-flow bridge). | anfangsbestand · eröffnung · open · begin |
| `flow` | Flow — that is the case without a token anyway; the token sets it explicitly (e.g. inside a mix). | fluss · bewegung · movement |

Cells without a token are read as before 1.7 (a row type such as “net margin” stays an Account). This is how the kinds act in the blocks:

| Flow vs. stock | Month | YTD | FY outlook | Δ and Δ % |
| --- | --- | --- | --- | --- |
| Flow (no token) | Value of the month | Sum of the months up to the reporting date | Σ actuals + forecast, or the bound FY field | Δ of the sums |
| Stock (`stock`) | Balance at the month end | Balance of the last period (last actual month), not summed | Closing balance of the forecast, or the bound FY field directly | Balance against balance at the same reporting date (PY = prior-year date, in the FY block the prior-year closing balance) |
| Opening balance (`opening`) | Balance at the start of the month | Balance in the first month of the window | Balance at the start of the year | like stock |

- **Inheritance:** A total without a token is a stock if all its children are stocks; formulas and KPIs likewise if all operands are stocks. A mixed formula (opening balance + cash flows = closing balance) follows its *first* operand and then shows the balance at the end; a mixed total stays a flow.
- **Note on mixes:** If a formula or total mixes stocks and flows without a token fixing the kind, a note below the table in edit mode names the rows (“Stocks and flows mixed …”). Readers do not see it. Remedy: set `stock` or `flow` in the row type.
- **Global switch:** format pane → *Stocks & flows* → *Stocks vs flows*: *Auto (tokens in the row type)* · *Every row a stock (balance sheet)* for a pure balance sheet without a token column · *Every row a flow (as before 1.7)* ignores the tokens. Default Auto; without tokens a report renders as in 1.6.
- **Display:** The mega table shows stock totals as “=” chains with a double rule; in the Δ waterfall, value cascade and row waterfall stocks anchor on the zero line while flows float in between; 12G shows a stock as a hatched FC bar (closing balance, no YTD share); the Sankey draws stocks as gray anchors. Σ-true rounding never adds stocks to movements.
- **Data model:** Deliver stocks as **month-end balances**, never cumulated. Equity and liabilities from a balance list (credit balances delivered negative) with sign convention `-1` and *Display invert* = `false`; *Variance invert* by business logic (liabilities, provisions: `true`). The Claude skill `finance-data-model` designs and checks such a model (its `validate_model.py` knows stock rows).
- **Sample data:** `pnlByDatenWG/demoData/bilanz-dim-konten.csv` + `bilanz-fact.csv` and `cashflow-dim-konten.csv` + `cashflow-fact.csv` (Daten-WG brewery 2026, kEUR) — plus the templates T05A and T05B (chapter 07).

![Balance sheet T05A at the reporting date](../assets/docs/pnl/p09-bilanz-en.webp)

*Stocks at the reporting date: T05A balance sheet, totals double-ruled, ΔPY against the prior-year date.*

### Column category (1.2)

A field such as segment or quarter in **Column category** makes the classic table repeat its column set per category value — the column set of the YTD block (otherwise of the first block) stands under one group header per value, followed by the existing blocks as “Total”. Each category calculates completely, formulas and margins included; the months lie on the calendar of the overall model, and one uniform Δ scale applies across all blocks. At most 24 categories; further values are named in a footnote. “% of revenue” and sum-safe rounding stay in the total block. Measures must be additive (total = sum of the categories), otherwise the total block shows the sum instead of the model value. Bars and waterfall ignore the role. Since 1.11 the mega table repeats its YTD block (else its last block) per category value when Mega table → *Column category: one block per value* is on ([table types](#tabletypes)). Without the switch it ignores the field as before, and in edit mode a note below the table says so.

### Report month (1.9)

The **report month** is the month the table talks about: the month block, the end of the _YTD window (PY, PL and FC are cut to it), the “_Nov” marker in the heads and the reporting date of stocks. Up to 1.8 it was always the last month with AC data. The forecast sheets T01D, T02E and T02F, however, show “November FC” while actuals only reach August. Since 1.9 you pick the month under Columns & mega table → Table → *Report month* (visible with a bound period):

| Setting | Month | Use |
| --- | --- | --- |
| Last month with AC data | as up to 1.8; without AC data the last month of the period | default, actuals reports |
| Last month of the analysed scenario | FC: the last month with AC or FC data (AC&FC), PL: the last PL month; the classic views analyse AC | forecast and plan reports, set by the FC templates |
| Last month of the period | the last month of the bound period | a period cut by a slicer; on a full axis with AC the months after the last actuals show empty AC against full comparison values |
| Fixed month (text field) | text field *Fixed report month*: `2026-11`, `Nov`, `November` or `11`; with two years on the axis the later one | a fixed reporting date |

- **FC templates:** T01D, T02E, T02F, T03B, T04D and T04E set “Last month of the analysed scenario” when applied, every other template “Last month with AC data”. A template applied before 1.9 keeps the default until you apply it again.
- **T01D and its decimals:** every template writes its decimals when applied. T01D sets *Decimals (values)* to 0, because the sheet works in whole thousands. Values in millions then show as 0 or 1. If you apply T01D to other units, set the decimals again after applying the template.
- **December trap:** “Last month of the analysed scenario” takes the last month with AC or FC data. If the forecast runs to December (the usual case), a freshly applied FC template shows December. For the sheet’s November use the fixed month or the role below.
- **The FC measure delivers AC&FC:** the visual does not join actuals and forecast itself. When the FC measure returns the actuals in the actual months and the forecast afterwards, FC _November = actuals January to August plus forecast September to November, as in the sheet.
- **Only the month moves:** the month block shows the values of the chosen month, the _YTD block January up to it. When the report month differs from the default, bars, row waterfall, driver tree, % of revenue and the margin rows read the same window too. The FY block, sparklines and the monthly columns of the tree tiles keep showing every month.
- **No match:** when the fixed month or the role value is not on the period axis (or the text field is empty), the table shows the last month with AC data and says so below the table. This also holds when the setting is on another mode.
- **Title texts:** block heads, “_Nov” and the automatic period line follow the month. A fixed text in the title block’s period line (“November 2026 FC”) does not move with it. Since 1.11 your own text follows the month when it contains placeholders: `{month}` (report month as in the month block, “June”), `{mon}` (“Jun”), `{ytd}` (“Jan..Jun”) and `{year}`, for example “{month} {year} FC” ([chapter 07](#comments111)).
- **AC stays required:** for a plan or forecast-only table an empty AC measure is enough.

**A separate slicer for the report month.** A slicer on the period itself cuts the axis: FY blocks and 12G then lose the months after the selection. Better: a month table of its own without a relationship to the model as the slicer (single select) and a measure in the role *Report month*. The role wins over the setting, the period axis keeps every month. The measure returns text or a number (`2026-11`, `Nov`, `11` or `202611`); return a date as text, for example with `FORMAT ( …, "yyyy-MM" )`.

```
Report month selection =
    DATATABLE ( "Month", STRING,
        { { "2026-01" }, { "2026-02" }, { "2026-03" }, { "2026-04" }, { "2026-05" }, { "2026-06" },
          { "2026-07" }, { "2026-08" }, { "2026-09" }, { "2026-10" }, { "2026-11" }, { "2026-12" } } )

Report month =
    IF ( NOT ISEMPTY ( 'Fact' ), SELECTEDVALUE ( 'Report month selection'[Month] ) )
```

- **The guard is required:** `NOT ISEMPTY ( 'Fact' )` keeps the measure blank for account and period combinations without data. Without it the slicer value pulls ghost rows and periods without data into the table (the same rule as for every measure, see the DAX rules below; it also applies to filter info).
- **Multi-select or no slicer:** the measure is blank, then the Report month setting applies.
- **Bookmarks:** a bookmark does not switch the fixed month from the format pane; a test in Power BI Desktop confirmed this. Power BI bookmarks store filters, slicers and visibility, but no formatting properties. For a month per bookmark, bind the *Report month* role to a month table of its own and put a slicer on it; the bookmark then stores the slicer selection. “Last month of the period” with a slicer on the period works too. Your own subtitle names the month with the placeholder `{month}` (1.11).

### Scale from a measure (1.10)

Equal amounts should be equally long in every visual on a page. A fixed text in *Scale minimum-maximum* only does this as long as nobody filters: when a reader picks a smaller region, the scale stays at the fixed amount. Since 1.10 a measure supplies the scale, and it follows the slicers. There is also the counterpart for negative values:

| Role or setting | Acts on | Rule |
| --- | --- | --- |
| Scale maximum (measure) | value cascades of the mega table, value bars and waterfall of the classic views | the largest value of the query is used; above 0 it wins over *Scale minimum-maximum (values)*, even when it is smaller; empty or ≤ 0 has no effect |
| Variance scale maximum (measure) | Δ bars and integrated Δ waterfalls (symmetric ±) | the same, wins over *Scale minimum-maximum (Δ)* |
| Scale maximum-minimum (values) | value cascades, value bars and waterfall downwards | text in data units like the minimum maximum; `-500k` and `500k` both mean −500,000; smaller values still widen the scale |

```
Scale max P&L =
VAR _max =
    CALCULATE (
        MAXX (
            SUMMARIZE ( 'Fact', 'Accounts'[L1], 'Date'[Month], 'Date'[Month Sort] ),
            MAX ( MAX ( [AC], [PY] ), [PL] )
        ),
        ALLSELECTED ( 'Accounts'[L1] ),
        ALLSELECTED ( 'Date'[Month], 'Date'[Month Sort] )
    )
RETURN
    IF ( NOT ISBLANK ( [AC] ), _max )
```

- **The ISBLANK guard is required:** `IF ( NOT ISBLANK ( [AC] ), … )` keeps the role blank where there are no actuals. A measure with a value in every combination otherwise pulls ghost rows and empty periods into the table (DAX rules below).
- **Name both columns:** if a column has a sort-by column, `ALLSELECTED` must name both. Otherwise every row of the visual keeps filtering the sort column, and the maximum only covers its own row.
- **The drawn level:** the maximum runs over the level the visual draws. For value cascades the running total counts (in 12A and 12G the revenue row or the largest subtotal), for Δ a maximum over `ABS ( [AC] - [PY] )`.
- **Slicer changes:** when a slicer changes the value, the visual redraws without rebuilding the model; the selection stays.
- **The maximum-minimum costs room:** like the minimum maximum, *Scale maximum-minimum* reserves room for its number left of the axis. A value just below zero therefore costs some scale even without negative data; it only has no effect when the data already reach further left. Δ stays symmetric, there is no maximum-minimum for Δ.

**Scale values for tools.** Since 1.10 the visual writes an empty mark `<g data-icd="scale">` into the SVG for every value axis, with the same attribute names as ChartKitchen. Tools that check reports or bring several visuals onto one scale read the drawn scale there. The picture does not change.

- **Where:** in the mega table for every chart column of an amount (value cascade, Δ bars, Δ waterfall) at the end of the table SVG, in the bars and waterfall views in an SVG of its own without size after the table. No mark for Δ% pins, the classic table, the tree, the Sankey and the tile.
- **Kind:** `data-axis` `base` (values) or `var` (Δ), `data-dir` `h`, `data-kind` `cascade` · `bar` · `waterfall`, `data-panel` `main` (analysed scenario) · `ref` · `delta` · `bridge`.
- **Scale:** `data-min` and `data-max` in data units as drawn, room for labels included; `data-len` length of the axis in px, `data-zero` position of the zero line, `data-px` px per data unit (= `data-len` / (`data-max` − `data-min`)).
- **Path and magnifier:** `data-path` `combined` (one scale per unit across all blocks) or `reduced` (Δ magnified), `data-zoom` the magnification factor, `data-cell` empty (no separate scales per block).
- **Fixed or capped:** `data-fixed` 1 when a set value (text or role) decides the scale of the unit or an outlier zone caps; `data-cap` 1 for capped Δ bars.

> **DAX rules models fail on:** FY measures with `MAX`, not `SUM` (the full-year values repeat on every month row); filter one reporting year, otherwise AC/PY/PL/FC sum across years; measures that return a value for non-existing account/period combinations (`COALESCE(x, 0)`, `+0`) create ghost rows — guard pattern `IF(COUNTROWS('Fact') > 0, …)`. Time intelligence, currency conversion and row-level security stay in the model: the visual only computes with the data it receives.

## 06 · The views

The toolbar group *View* switches between table, bars, waterfall, tree and Sankey. The mega table is not a view of its own but a mode of the table view; the tile view opens from the tree or the Sankey. Which of these views readers are offered at all is decided by the author (chapter 08, “offer views”). The chosen view is reader state and is saved with the report and in bookmarks.

### 01 · Table (classic)

The statement: accounts, subtotals, formula and margin rows with expand and collapse per row. The columns come from the **column preset** — *AC·PY·PL·FC (full)* (AC, % of revenue, PY with ΔPY bar, PL with ΔPL bar and ΔPL% pin), *AC vs reference*, *AC vs PY·PL·FC* (Δ bar and Δ% pin per bound reference), *AC·PY·ΔPY*, *AC·PL·ΔPL*, *ΔPY% · ΔPL%* (pins only) and since 1.2 *Own selection* (AC, PY, PL, FC and Δ as separate switches). Three period blocks: **MTD** (AC against the Δ reference), **YTD** and the **FY outlook** (AC&FC against PL full year, with both FY fields, in the full preset and in the own selection). All Δ bars share one scale across all rows and period blocks. If a Δ% pin exceeds ±40 %, ±40 % take the inner 80 % of the track; the outlier runs into the outer zone, a break mark separates it and a triangle points in the direction of growth (since 1.5). Since 1.8.4 a capped pin keeps its head right before the triangle, and the heads of the FY outlook (AC&FC) are outlined and hatched in ink as in reference sheet 12G, only the stem carries the variance color (up to 1.8.3 an empty ring that read like plan). If a value crosses zero, the axis shows “n.a.” instead of a pin. With a bound period, a chip per row opens a monthly sparkline; comments appear as numbered markers with a footnote.

![Classic P&L table](../assets/docs/pnl/p01-tabelle-en.webp)

*Classic table on level 1 with the reader toolbar: view, column preset, Δ reference, periods, unit, density, level, options, ⚡.*

![FY outlook of the classic table](../assets/docs/pnl/p19-fy-kopf-en.webp)

*FY outlook of the classic table (FC against PL): the heads of the ΔPL% pins are outlined and hatched in ink as in sheet 12G, only the stem carries the variance color.*

### 02 · Mega table

As soon as a column switch of the mega table is on in the table view (value column PY, PL or AC/FC, or any ΔPY/ΔPL display), the visual draws the IBCS table; all switches off = classic table. Value and Δ columns combine freely: Δ as a number, as bars on one zero line, as an **integrated waterfall** (each Δ bar starts where the previous one ended, “=” rows restart from the zero line), Δ % as a number or pin; value columns optionally as **value cascades** (12A). One or two **period blocks** (month · YTD · FY outlook) on one shared scale, **thresholds** (“Δ in red if …”) with a footer, margin rows in italics with Δ in percentage points (pp) instead of Δ %, scenario underlines in the header and closing row. With structure data (regions instead of a P&L) there are subtotal blocks with a spacer row and a sort with “(↓)” at the sorting header, the rows of each block and the blocks themselves in the same direction (since 1.5.2, one-child groups like blocks); rows named “Other …” stay at the bottom; a spacer row follows every element of the top visible level, also between two single rows, and a group with exactly one shown child is one row (“Germany · Saxony”) without a repeated subtotal (1.5.1); since 1.8.4 flat lists without a hierarchy below the total (such as a customer list) are dense, with a spacer row only before the total. Pins cap outliers automatically (Tukey fence Q3 + factor × IQR, default 4, one limit for the whole table; switch and factor in the format pane since 1.8.4); the capped element runs into an outlier zone, separated by a break mark, with a triangle and the number outside, and a capped pin keeps its head. From 150 visible rows the mega table only draws the window around the viewport; the export always draws everything. In mega mode the toolbar hides column preset, Δ reference, periods and fit — the columns come from the format pane.

![Mega table T03A](../assets/docs/pnl/p02-t03a-en.webp)

*T03A — the standard statement: PY · PL · AC, ΔPY and ΔPL as numbers, margin row in percentage points.*

> **Scaling following IBCS 2.0 / ISO 24896 (since 1.5):** Same unit, same scale. All Δ bars and Δ waterfalls of all period blocks (month, YTD, FY) share one scale, all Δ% pins a second one; there is no factor between blocks, even if the month gets short (1.5.1). In 12A, 12G and 12H the Δ bars are drawn on the scale of the value cascades. Only if they would fall below the minimum data area there, a round factor (2, 5, 10, 20 …) applies to all Δ columns of the table: the column head names it (“ΔPY ×5”), and a scale note stands right-aligned above the table. Nothing is ever rescaled silently. Capped outliers run into an outlier zone (12 % of the column) with a break mark, a triangle and the number outside. Comment footnotes always stay visible: if space runs short, the visual sets them in several columns, then reduces the row height and finally keeps the block at the bottom edge while the table scrolls behind it.

**Notation since 1.8.4.** Fixes from the comparison with the reference sheets; they change the picture of existing reports exactly at the faulty spot.

- **Δ% “n.a.”:** Δ% is Δ / |reference|. If the reference is 0 or value and reference carry different signs (financial income −15 → +69.6 used to read +564 %), a subtle grey italic “n.a.” appears: in the Δ% cell, at the axis of a pin column (without a pin), in the tooltip, in the scenario grid and in the head of tree card, hover panel, tile and micro card. If value and reference are both negative it stays a number: cost rows keep their Δ% (costs 100 → 110 give +10 %). A value of 0 is no change of sign (−100 %), floating-point noise around zero counts as 0. Δ itself and its color stay. Up to 1.8.3 the spot stayed empty at reference 0. This also applies to margin rows with “Relative change of margins”: −2 % → +3 % is now “n.a.” instead of +250 %. Sorted by Δ%, n.a. rows come after all numbers, and the materiality in % does not apply to n.a.
- **Threshold red on the printed value:** “Δ in red if below threshold” compares the rounded number printed in the cell. Two rows that both print −35 carry the same color.
- **Capped pins keep their head:** a Δ% pin in the outlier zone ends with its head (AC solid, FC hatched, PL outlined), the arrow tip follows as the capping mark. Up to 1.8.3 the tip replaced the head and the plan or FC mark was lost. The column does not get wider for it. Capping and threshold are set with “Outlier arrows for pins” and “Outlier threshold (× IQR)” (chapter 08).
- **Flat lists:** structure data without a hierarchy below the total (T02B, T02C on a customer list) are dense, with a spacer row only before the total. Whether a list is flat is read from the model, not from the visible rows; with a hierarchy the blocks stay.
- **Number format:** if the host changes the language at runtime, the numbers now follow as well, not only the texts.

![Mega table T03A with n.a.](../assets/docs/pnl/p17-na-en.webp)

*T03A: financial income turns from −15.0 (PY) to 69.6 (AC), ΔPY% shows “n.a.”.*

![Mega table T04D with capped pins](../assets/docs/pnl/p18-pin-kopf-en.webp)

*T04D: consulting is far above plan; the capped pins end with their hatched FC head, the arrow tip follows as the capping mark.*

### 03 · Structure bars

The same rows with one size bar each: AC against the Δ reference, plus ΔRef bar and ΔRef% pin — a look at the structure of the result without giving up the numbers. Blocks: YTD and (with both FY fields) the FY outlook. The default is a narrow AC bar inside the full reference band. Since 1.2 the **ChartKitchen notation** is available as switches (Columns & mega table → Table): *overlapping scenario bars* puts AC in front at full strength and the reference equally tall, slightly offset behind it (PY gray, PL outlined, FC hatched); *triangle marks* place small triangles at the value of every other bound scenario above the bars — PY filled gray, PL hollow outlined, FC hatched. The notation lives in the shape, not only in the color; the marks enter the value scale and are never clipped. Both switches are off by default, and the view then stays pixel-identical to 1.1. Since 1.5 the Δ bars are drawn on the scale of the value bars: if they reach beyond the column, it gets wider; if they would stay below half a column, a round factor applies, named by the column head (“ΔPL ×5”) and the scale note.

![Structure bars](../assets/docs/pnl/p15-bars-en.webp)

*Structure bars — AC against the reference, ΔPL bars and Δ% pins on one scale per unit.*

### 04 · Row waterfall

The P&L as a cascade on the root level of the hierarchy: contributions cascade, totals anchor — result anchors such as revenue, gross profit, EBITDA, EBIT, EBT and net income stand on the zero line, the cost blocks float in between. Per block one cascade for the reference and one for AC, plus ΔRef bar and ΔRef% pin; blocks MTD, YTD and FY outlook. The cascade geometry is the same function as in the integrated Δ waterfall of the mega table. Stocks (since 1.7) anchor on the zero line like result rows. Since 1.5 the Δ bars are drawn on the scale of the cascades, otherwise with a round factor and note as in the bars view.

![Row waterfall](../assets/docs/pnl/p03-t04b-en.webp)

*Cascade with result anchors; shown here as mega-table template T04B with ΔPL waterfall and pins.*

### 05 · Value driver tree

The result tree as a DuPont graph: the root is the last formula/KPI row with operands (or the root row named in the format pane), the edges carry the operators : × + − as circles. Without formula rows the tree grows straight from the hierarchy — with exactly one root it is the tree root, with several a virtual **Total root** carries them as children; the edges then carry the calculation sign. Tidy layout with one column per level, compact cards further down. Every card shows a mini chart of your choice — *monthly columns* (AC solid, reference behind), *variance columns* (AC − reference per month) or *mini bridge* (reference → Δ → AC, YTD) — and optionally a status edge in the variance color. ▾ expands and collapses a node (Shift: the whole branch), ⌖ makes a card the root, the breadcrumb and ⌂ lead back; hovering a card opens the IBCS detail view. When the card budget is reached, a note names the branches not drawn. Since 1.5 all cards of the same unit (amounts; percentage measures separately) are drawn on one scale; if a card would then cover less than a quarter of its area, it is magnified by a round factor and carries “×5” at the top right, explained by its tooltip. The hover detail view deliberately keeps its own scale and says so (“magnifying glass”). Mega table and finance switches do not act on the tree; it keeps its own fold state. Since 1.10 the cards can fill the tile, and the ellipse rings single values of a card ([ROI tree 11A and the ellipse on a value](#roi11a)); the number of a column with a PL outline stands above the higher of column and outline.

![Value driver tree](../assets/docs/pnl/p06-baum-en.webp)

*EBITDA as root (⌖), gross profit and operating expenses as drivers; cards with monthly columns and Δ% against plan, one scale per unit.*

### 06 · Sankey (since 1.6)

The P&L as a **flow from left to right** — on the same graph as the value driver tree (same root, same start depth, same fold state), drawn as bands instead of cards. The revenue components flow **gray** into revenue; the profit strand (Gross profit → EBITDA → EBIT → EBT → Net income) runs through to the right in the **favorable color**; costs branch off to the lower right in the **unfavorable color** into end nodes of their own. Bar and band height are proportional to the period-matched **AC YTD**, on one common scale for the whole view. Labels sit outside the node with name, value and % of revenue (basis: the revenue row, with a plain hierarchy the flow root); the space for them is reserved in the layout, nothing is cut off. The flow area is at least 240 px high (scaled with the font-size preset).

![Sankey](../assets/docs/pnl/p08-sankey-en.webp)

*Revenue components flow grey into revenue, the profit strand runs favourable to the right, costs unfavourable into end nodes.*

**Flow rule:** contributions with the node's sign flow in from the left. Counter-contributions (costs) stand below it in its column and are fed from the same inflow; because every connection of a node is allocated in a stack, its bands add up to the node height. A gray band *“Other (not broken down)”* appears only with inconsistent data, for example when a total node carries a value of its own or a formula contains a constant. A KPI root (Net margin) hands the flow to its first value operand; multiplication and division end the flow, and a ratio without a value row beneath it cannot be drawn as a flow (the visual then names the reason).

- **Click** on a node or its label opens the tile zoom (view 07); “← Back to Sankey” leads back.
- **Hover** shows the IBCS detail panel and dims foreign bands; the tooltip names value, share and Δ to the reference in your house terms.
- **Right click** on a node opens the context menu with selection and drillthrough.
- **▾ / ▸** at the label folds a branch open and shut, with `Shift` the whole branch. Fold state, root (⌖ in the tree, format pane) and ⌂ are the same as in the tree: a branch folded in the Sankey is folded in the tree too. In very full columns only the largest nodes keep their label, the rest stays reachable through the tooltip.
- **Toolbar** in the Sankey: View, Δ reference, Unit, Density, Expand to level and the Exceptions group (⚡; chapter 09). With ⚡ the Sankey colors variances instead of flow families: only the streams of the exceptions in the variance color of their Δ, the rest gray; ⊘ bundles the quiet streams of a node into one gray band “other (n)”.
- **Stocks** (since 1.7, chapter 05) are neutral anchors: gray node, gray bands, never the profit strand or costs.
- **Dark mode and high contrast:** in dark mode the bands sink into the dark paper. In high contrast patterns instead of colors carry the message — profit filled, costs outlined or hatched, inflows dashed.
- **Marks from other visuals (cross-highlight, since 1.7):** If a reader marks a part of the data in another visual (bar, card, slicer visual), the Sankey shows the selection *within the total*: nodes and bands stand exactly as without a mark, the whole turns **gray**, and inside it the marked part appears in the flow colors — nodes filled from the top, **colored inner bands** within the bands. The labels name both (“923 of 1 685”), the tooltip the share (“Marked … (54.8 %)”). A footer says it in one sentence, in the export too: “◐ Marked selection from another visual: the figures show the marked part · Net revenue 923 of 1 685 EUR in total (54.8 %) · colored = marked part, gray = total”. High contrast: the whole dashed without pattern, the marked part with pattern. Without a mark the Sankey renders unchanged. All other views behave as if filtered when something is marked (chapter 09).
- **Export and subscriptions** print the Sankey without the toolbar, with the saved fold state.

> **Deliberately outside the IBCS notation.** A Sankey is not an IBCS chart form: band widths, color areas and node labels do not follow the scenario notation (AC filled · PY gray · PL outline · FC hatched) nor the scale rule “one scale per unit, Δ against one reference”. The view's footer says so explicitly. The tile zoom you jump into from the Sankey, by contrast, stays IBCS. If you report strictly by IBCS, switch the Sankey off under Display & toolbar (View: offer Sankey, chapter 08).

### 07 · Tiles (tile view)

A click on the chart of a tree card (in the Sankey: on a node or its label) zooms the node to the full area: combo chart of monthly columns (reference offset behind AC) and bridge, below it the scenario grid, next to it the micro cards “Feeds into” and “Driven by” (pageable when there are many drivers). The page fits itself into the viewport — the chart is the elastic element, the grid gets more compact when height is tight. “← Back to tree” (from the Sankey: “← Back to Sankey”) and the breadcrumb lead out; “↗ Drill” sets the node's selection and opens the context menu with the drillthrough targets in one go. Ratio rows (margins) show no bridge, because percentages are not additive. Since 1.7.1 the main chart has three zones: the Δ% pins on top, the variances in the middle, reference, monthly columns and total column on one value scale below. Every variance of the tile shares one scale with no minimum height; where it magnifies the value scale, the zone label carries the scaling indicator, e.g. *ΔPL ×5*. For **stock rows** the tile shows stands instead of sums: the total column is the stand at the end of the AC&FC series, the Δ per month compares stand with stand and is not cumulated. The micro cards of one column share one scale per unit (×n marked); the main chart is labelled as a magnifying glass with its own scale. Only Δ reference and unit remain in the toolbar.

![Tile view EBITDA](../assets/docs/pnl/p07-kachel-en.webp)

*Tile zoom on EBITDA: variance zone ΔPL ×2 with the cumulated bridge, below it PL, monthly columns and AC+FC on one value scale; scenario grid, drivers and recipients.*

## 07 · IBCS templates

The mega table rebuilds the official IBCS templates T01A–T04E as well as the report variants 12A, 12G and 12H; since 1.7 the stock templates T05A (balance sheet) and T05B (cash flow) join them. A template is only a **preset**: it sets all switches of the mega table group and the decimals (12G and 12H also the headline slot) in *one* save — afterwards every switch is free, you can show or hide every element individually. Templates only act in the *Table* view; *Off (classic table)* resets all mega switches.

- **Template gallery (since 1.3, most visual):** in the start hub or via ☰ Start every template appears as a tile with a preview, grouped by purpose (chapter 03); a click applies it, again too.
- **Toolbar (since 1.2, fastest):** in edit mode the *Template* dropdown sits right after ☰ Start (table view only). It writes the same settings as the format pane; readers and exports never see it. Switch it off under Display & toolbar → *Template picker in edit mode*.
- **Format pane:** card *Columns & mega table* → first group *Mega table (IBCS templates)* → *Template (IBCS table)*.

> **Scenario rule (one rule for every element):** the **minuend** — the analysed scenario — decides the **fill**: AC solid, FC hatched, PL outlined, the Δ elements too (outlined in red / green on paper, plan statement; since 1.5.1). The **reference** decides the **axis**: PY = gray axis, PL = double line. The same code appears as an underline below the column heads (AC solid, PY gray, PL double, FC hatched). In the FY block the minuend is AC&FC — mostly forecast, so its Δ elements are hatched.

| Template | What it shows | Data requirement | Preset switches | Decimals (values / Δ %) |
| --- | --- | --- | --- | --- |
| T01A | Flat structure: PY · PL · AC, ΔPY / ΔPY % / ΔPL / ΔPL % as numbers, month \| _YTD, threshold red with footer | Structure + period + AC / PY / PL | Minuend AC · value columns PY, PL, AC · ΔPY + ΔPY % as number · ΔPL + ΔPL % as number · second block · subtotals off · thresholds on | 0 / 1 |
| T01B | like T01A with subtotal blocks (e.g. Europe / Americas / RoW) | Hierarchy levels | like T01A · subtotal blocks on | 0 / 1 |
| T01C | like T01B, each block sorted by ΔPY of the _YTD block (1.8) | Hierarchy levels | like T01B · sort Δ descending · sorting block YTD · keep the block order | 0 / 1 |
| T01D | like T01B with FC, each block sorted by ΔPY % of the month (1.8) | Hierarchy levels + FC | like T01B · minuend FC · sort Δ% descending · sorting block month · keep the block order | 0 / 1 |
| T02A | PL · AC with ΔPL bars and ΔPL % pins, two blocks | AC / PL (+ period) | Minuend AC · value columns PL, AC · ΔPL bars + ΔPL % pins · second block · subtotals on | 0 / 1 |
| T02B | like T02A, sorted by AC descending (“(↓)” in the header) | like T02A | like T02A · sort AC/FC descending · sorting block YTD | 0 / 1 |
| T02C | like T02A, sorted by ΔPL descending | like T02A | like T02A · sort Δ descending · sorting block month | 0 / 1 |
| T02D | like T02A, sorted by ΔPL % descending, arrow on the pin head (1.8) | like T02A | like T02A · sort Δ% descending · sorting block YTD · keep the block order | 0 / 1 |
| T02E | FC instead of AC (hatched bars), reference PY with gray axis | FC + PY | Minuend FC · value columns PY, FC · ΔPY bars + ΔPY % pins · second block · sort Δ descending (YTD) | 0 / 1 |
| T02F | FC instead of AC, reference PL with double-line axis | FC + PL | Minuend FC · value columns PL, FC · ΔPL bars + ΔPL % pins · second block · sort Δ descending (YTD) | 0 / 1 |
| T03A | P&L statement: + / − / = rows, PY · PL · AC and Δ number columns, margin row in pp | Account dimension with row type | Minuend AC · value columns PY, PL, AC · ΔPY + ΔPY % · ΔPL + ΔPL % as number · one block | 1 / 1 |
| T03B | like T03A with FC as the analysed scenario | like T03A + FC | like T03A · minuend FC | 1 / 1 |
| T04A | Statement with ΔPL bars and ΔPL % pins | like T03A | Minuend AC · value columns PL, AC · ΔPL bars + ΔPL % pins | 1 / 1 |
| T04B | Statement with integrated ΔPL waterfall (cascading bars, = anchors) and pins | like T03A | Minuend AC · value columns PL, AC · ΔPL waterfall + ΔPL % pins | 2 / 1 |
| T04C | Statement with integrated ΔPY waterfall and pins | like T03A | Minuend AC · value columns PY, AC · ΔPY waterfall + ΔPY % pins | 2 / 1 |
| T04D | like T04B with FC (hatched) | like T03A + FC | like T04B · minuend FC | 2 / 1 |
| T04E | like T04C with FC (hatched) | like T03A + FC | like T04C · minuend FC | 2 / 1 |
| 12A | PY and AC value cascades as columns of their own, plus ΔPY bars and pins | like T03A | Minuend AC · value columns PY, AC as value cascades · ΔPY bars + ΔPY % pins · margin rows off | 0 / 1 |
| 12G | FY outlook: YTD solid and rest of year hatched in the same bar, Δ on the year against the whole previous year | like T03A + FC Full Year (+ period) | Minuend AC (FY block: AC&FC) · value columns PY, AC as value cascades · ΔPY bars + ΔPY % pins · period block FY · headline slot on | 0 / 1 |
| 12H | Plan statement: PL cascade outlined, cost rows on a pale ground, ΔPY bars outlined in red / green | like T03A + PL as minuend | Minuend PL · value columns PY, PL as value cascades · ΔPY bars + ΔPY % pins · margin rows off · headline slot on | 0 / 1 |
| T05A | Balance sheet at the reporting date: PY (prior-year date) · AC · ΔPY · ΔPY % as numbers, one block titled with the reporting-date month; assets and equity and liabilities as “=” totals with a double rule | Month-end balances, period, AC / PY; token `stock` or Stocks & flows = “Every row a stock” | Minuend AC · value columns PY, AC · ΔPY + ΔPY % as numbers · one block · sets Stocks & flows to “Every row a stock” if the data carries no token (otherwise Auto) | 0 / 1 |
| T05B | Cash-flow bridge: opening balance → operating · investing · financing → closing balance as PY and AC value cascades (stocks anchor, flows float), ΔPY · ΔPY %, month \| YTD | Token `opening` / `stock`, period, AC / PY (FC Full Year for the FY outlook) | Minuend AC · value columns PY, AC as value cascades · ΔPY + ΔPY % as numbers · second block · Stocks & flows = Auto | 0 / 1 |

For every template: decimals Δ % = 1 (uniform since 1.5; saved reports keep their value until the template is applied again), scenario underlines and numbers at bars / pins / cascades on, outlier arrows for Δ bars off, period block YTD (except 12G: FY), second block on the left = month; switches not named are off. The second period block needs the period field — without a period, “month” and the second block silently fall back to one YTD block; without FC Full Year, FY falls back to YTD.

![Template 12A](../assets/docs/pnl/p04-12a-en.webp)

*12A — PY and AC value cascades side by side, ΔPY bars with scaling indicator ×2.*

![Template 12G](../assets/docs/pnl/p05-12g-en.webp)

*12G — full-year outlook: YTD solid, rest of year hatched, auto headline as a full sentence.*

### T05A Balance sheet · T05B Cash flow (1.7)

The two stock templates stand in the gallery group **Balance sheet & cash flow** (between P&L statement and report views, chapter 03) and in the template dropdown after 12H. They work with stocks as month-end balances (chapter 05, “Stocks & flows”); the preview in the gallery shows a sample balance sheet or cash flow.

- **T05A · Balance sheet at the reporting date:** PY (the balance a year earlier) · AC · ΔPY · ΔPY % in one block titled with the reporting-date month. Assets and equity and liabilities stand as “=” totals with a double rule under the balance-sheet total. PL can be added via the value column PL and ΔPL if needed.
- **T05B · Cash-flow bridge:** opening balance → operating · investing · financing → closing balance as PY and AC value cascades — the stocks anchor on the zero line, the flows float in between —, plus ΔPY · ΔPY % and the blocks month | YTD. The FY outlook can be added via the block kind FY (without FY measures it shows the FC closing balance). Opening and closing balance must be marked by token: `Account opening` and `Formula stock` with `[Opening]+[Operating]+[Investing]+[Financing]`.
- **When the stock mode is set:** T05A sets *Stocks & flows* to “Every row a stock (balance sheet)” if the data carries no token — so a balance sheet without a row-type column works —, otherwise to Auto. T05B always sets Auto. Any other template takes an “Every row a stock” left behind by T05A back to Auto when applied; “↺ Back to template” also appears when the stock mode differs from the template.
- **Data:** month-end balances, never cumulated; equity and liabilities from a balance list with sign convention `-1` (chapter 05). Example: `demoData/bilanz-*.csv` and `cashflow-*.csv`; check the model with the skill `finance-data-model` (`validate_model.py`).

![Cash flow T05B](../assets/docs/pnl/p10-cashflow-en.webp)

*T05B — opening balance → operating · investing · financing → closing balance, stocks as anchors.*

![Cash flow as Sankey](../assets/docs/pnl/p11-cf-sankey-en.webp)

*The same cash flow statement as a Sankey: stocks as grey anchors, outflows unfavourable.*

> Re-applying the same template works since 1.3: a click on the active tile in the gallery or “↺ Back to template” next to the toolbar dropdown restores the template state — the native dropdown itself cannot report an entry that is already selected. If you write reports as PBIR, set `columns.template` and `columns.templateApplied` to the same value; otherwise the visual applies the template on its first render and overwrites the switches you wrote (see the [AGENT-GUIDE](https://github.com/Losveratos/PowerBI-Kitchen-/blob/main/pnlByDatenWG/AGENT-GUIDE.md)). For comparison with the reference sheets: [TEMPLATE-GUIDE](https://github.com/Losveratos/PowerBI-Kitchen-/blob/main/pnlByDatenWG/TEMPLATE-GUIDE.md) and the HTML prototype `pnlByDatenWG/prototype/megatable.html`.

### ROI tree 11A and the ellipse on a value (1.10)

The **ROI tree 11A** is a gallery template (group report views), not a mega template: the value driver tree ROI = return on sales × capital turnover, columns over the years on every card, plan outlined. The reference sheet fills the page with six cards, labels every column with value and year, puts “AC” under the first actual year and “PL” under the first plan year and rings the number of the message. So far the tree used only part of a wide tile, values and years stood at 7 to 9 px, and the ellipse was missing. Since 1.10 you rebuild the sheet like this:

1. **Apply the template:** gallery → report views → *ROI tree (DuPont)*. The template sets the tree view, the card chart to monthly columns, the status indicator off, the start depth to 0, *Label every period on the cards* and since 1.10 *Cards fill the tile* (Columns & mega table → Value driver tree).
2. **Ring a value:** Columns & mega table → Table → *Highlight rows* = `ROI@2026` and *Highlight style* = Ellipse around the Δ number (that is the option’s name; with an address it rings the column value). The address `Row@Period` means the printed column value of that period on the row’s card.
3. **Message:** as your own text in the *Message headline* of the title block; the unit stands in the card head.

- **Cards fill the tile:** the cards grow in width until the tree fills the tile width and in height up to the tile height; the gaps grow with them, the type with the smaller of both, at most ×1.6. Values and periods stay at least 10 px where that fits. In a 1,566 × 742 px tile the tree is then 1,534 instead of 596 px wide.
- **Small tiles:** if the 10 px minimum would cut off a year, make a number wider than its room or push a number of the mini bridge out of the card, the minimum is dropped. In narrow tiles (for 11A below about 900 px width) the tree then draws the compact cards as without the switch. The tile view and the hover detail always draw without the minimum.
- **Off by default:** only the 11A template switches *Cards fill the tile* on. A report where 11A was applied before 1.10 stays compact until you click the template again or set the switch. With *Use the whole tile* and the switch both on, the switch applies.

**The address `Row@Period[@Scenario]`.** Since 1.10 *Highlight rows* also takes an address instead of a row name, such as `ROI@2026` or `ROI@2026@PL` (scenario AC, FC, PL or PY). In the tree the ellipse then rings the printed column value of that period.

- **Printed numbers only:** an address only hits a number that stands on the card. Without FC (as in the sheet) that is the PL number; `ROI@2026` and `ROI@2026@PL` hit it. If an FC column stands in front of the PL outline, the card prints only the FC number: then write `ROI@2026` or `ROI@2026@FC`, `@PL` hits nothing. Month cards without *Label every period on the cards* label only the first, last and extreme values.
- **The row name wins:** if a row really is called “ROI@2026”, that row is meant. An address that hits nothing is skipped silently. In tables and with the band style the address applies to its row.
- **The ring:** it measures only the printed number (without unit and tooltip) and stays inside its card, also on compact cards. The tree has no band.

**Which number: *Ellipse around*.** The setting below *Highlight style* (visible with an ellipse or band and ellipse) decides which number of a highlighted row gets the ring, in the tree and in the mega table:

| Setting | Mega table | Value driver tree |
| --- | --- | --- |
| Automatic (Δ number, as before) | Δ number of the first Δ bar or waterfall column of the last block (as since 1.8.2) | the Δ of the card, else the Δ % in the card head |
| Value | value column of the analysed scenario in the last block, else its value cascade | the last printed value of the card |
| Variance Δ | first Δ number column, else the first Δ bar or waterfall column | the last printed Δ (Δ columns, Δ row of the mini bridge) |
| Variance Δ % | first Δ% column, else the pins | Δ % in the card head (with the status indicator) |
| All numbers of the category | every number of the row | every printed number of the card |

**What changes in existing trees.** Three things change the picture even without the new settings: two notation fixes and the rings of a highlight that is already set.

- **Number above the outline:** the number of a column with a PL outline behind it (an FC column, also an AC column of a month with plan) stands above the higher of column and outline. So far it sat on the column and covered a higher outline. The picture only changes where the outline is higher than the column.
- **Scenario tags inside the card:** with *Label every period on the cards*, “AC” stands under the first actual year, “FC” under the first forecast year and “PL” under the first plan-only year. So far the code of the whole series (“AC&FC”) stood under the first year and stuck out of the card. The two-line tag stays inside the card (the chart area gives up about 3 px for it), centred tags move to the card edge.
- **Rings in the tree:** a report with *Highlight rows* and an ellipse (such as 12G or 12H) now draws rings in the tree view (Automatic: Δ, else the Δ % in the card head); so far the highlight had no effect in the tree. The mega table is unchanged with Automatic.

If you write reports as PBIR, set `treeCard: 'months'`, `treeStatus: false`, `treeLevel: 0`, `treeAllLabels: true`, `treeFill: true`, `highlight: 'ROI@2026'` and `highlightStyle: 'ellipse'` in `columns`, plus `"view":"tree"` in the saved state; set `highlightTarget` only if it should not be `auto` ([TEMPLATE-GUIDE](https://github.com/Losveratos/PowerBI-Kitchen-/blob/main/pnlByDatenWG/TEMPLATE-GUIDE.md), recipe 11A).

### Table types (1.11)

Three building blocks that financial tables often need: parts listed below their total, long lists with a rest row, and segments side by side. No template switches them on; they add to every template and to the classic table. Without the new settings and tokens a report renders as in 1.10.

**Of-which rows.** An of-which row is a part of its parent row, for example social security inside personnel expenses. Mark it in the *Row type* with the token `davon` (alone or after the row type, e.g. `Account davon`; aliases `thereof`, `ofwhich`, `of-which`, `darunter`, `うち`), or list the row names or ids, comma-separated, under Columns & mega table → Table → *Of-which rows* (no data column needed).

- **Never added up:** the row goes into no total, no grand total, no formula over its parent, no cascade (row waterfall, 12A, T04), no tree and no Sankey. With sum-safe rounding it rounds on its own.
- **Display:** in the classic table and the mega table it is set smaller in soft ink, and its name starts with “of which …” in the report language unless it already does. In the mega table it stands below its total, indented one level and without a sign, and moves with its parent when sorting.
- **Parent row:** a row whose only children are of-which rows keeps its own value and stays a detail row (not bold).
- **Level mode with an account id:** place the of-which row as a path below the account, such as `Personnel expenses / Social security`. The visual attaches it to the account of that name.
- **Limits:** formula, KPI and separator rows ignore the token. A formula that refers to an of-which row directly uses its value. Up to 1.10 “davon” alone in the row-type column was an ordinary account row; since 1.11 such rows no longer count into the total.

**Top N with rest.** Table → *Top N with rest* = 5 keeps the five largest rows in every list of detail rows (rows without children under one parent, such as customers, products or countries). The rest becomes one row at the end of the list, “Other (n)”; *Name of the rest row* sets your own label, with `{0}` for the count.

- **Ranking:** by the amount of the analysed scenario in the window shown (YTD up to the report month; the minuend in the mega table, otherwise AC), not by the sort order of the table, which only orders the remaining rows. Rows in threshold red can end up in the rest; only the exceptions of ⚡ “Only exceptions” are protected. A data row named “Other”, “Sonstige”, “Übrige” or “Rest” never counts among the N; it goes into the rest. A rest of a single row is never formed.
- **Totals stay exact.** The tooltip of the rest row lists what it combines (“Combined: …”); in the classic table it is set in soft italics.
- **Where:** classic table, mega table (the rest row stays at the bottom when sorting) and row waterfall. Tree, Sankey and bars keep every row. With ⚡ “hide” the exceptions rule applies first, then top N.

**Column category in the mega table.** Bind the *Column category* field and switch on Mega table → *Column category: one block per value*. The YTD block (else the last block) repeats per category value, for example per segment, followed by the total blocks (“Total · …”); the row label moves to the front.

- **One model per category:** formulas, margins and stocks are calculated in the category’s own window. All blocks share one scale, sorting follows the total block, and sum-safe rounding applies only there.
- **Width:** each category brings the full column set; from about three categories on the tile scrolls horizontally.
- **Without the switch** the mega table ignores the field as up to 1.10, and in edit mode a note below the table says so. Measures must be additive, as in the classic table (chapter 05).

### Colors: neutral variances and black-and-white print (1.11)

**Neutral variances.** Some rows have no direction that is good or bad, such as headcount or a currency effect. The token `neutral` in the row type (aliases `neutr`, `wertneutral`) or Style → *Neutral variances (rows)* (names or ids, comma-separated) draws their Δ bars, pins, waterfall steps and tree cards in the neutral color: blue #3A6FB0 by default (dark #6FA0DC), changeable under *Neutral Δ color (override)*.

- **No rating:** never red or green, never threshold red, never the pattern for “unfavorable”. The auto message does not name these rows as drivers.
- **Legend:** it shows “neutral Δ” as soon as such a row appears.
- **⚡ Only exceptions** measures neutral rows like any other, because ⚡ looks at the direction of a variance, not at its rating.

**Black-and-white print.** Style → *Variance color preset* = *Black-and-white print* keeps the table readable without color. Cross-hatching is the second channel next to the gray value:

| Element | Favorable | Unfavorable | Neutral |
| --- | --- | --- | --- |
| Δ bars, waterfall steps | dark gray | black, cross-hatched | middle gray |
| Δ% pins, outlier arrows | dark gray | pin head as a ring, outlier arrow hollow | middle gray |
| Δ numbers below the threshold | underlined instead of red |  |  |

- **Legend and footer:** the legend shows a cross-hatched box; the note and the footer name the documented deviation (favorable gray instead of green, unfavorable cross-hatched instead of red).
- **Precedence:** your own color picker for “unfavorable” switches the cross-hatching off. High contrast wins; there “unfavorable” stays hollow. Tree and Sankey take over the gray tones only.
- **Blue / orange** remains the choice for red-green color-vision deficiency on screen. In black-and-white print both colors turn into similar grays; the description in the format pane has been corrected accordingly in 1.11.

### Comments, source and adjustment note (1.11)

**Comments in the report.** Besides the *Comment* role, comments can be entered directly in the report. Switch on the *Comments* card → *Comment mode*, then click a row label in edit mode (classic table or mega table).

- **Input:** a small input field opens. `Ctrl`+`Enter` saves, `Esc` cancels, “Delete” removes the comment. The text is stored in the report and travels with the PBIX.
- **Display:** the text appears with “✎” after the comment from the field, with a marker and a footnote in every view and in exports.
- **While the mode is on:** a click on the label does not fold the row. In the classic table the ▾ arrow still folds; in the mega table no row folds in this mode; the numbers select as usual. A note above the title names the mode. The input field opens with the mouse only.
- **Readers** see the comments, never the editor and never the note.
- **PBIR:** the comments live in the hidden `commentsPanel.userComments` as JSON by row id (account id; in level mode without an account `L:Level1¦Level2`), e.g. `{ "4100": "One-off licence effect" }`. It can be preconfigured; empty texts are ignored.

**Source, data status and adjustment note.** Title block → *Source* and *Data status* print one line below the statement, “Source: … · As of: …”, in exports too. *Adjustment note (*)* puts an asterisk after the measure line of the title, your own text included, and prints the note as a footnote “* …”, for example “adjusted for exchange rates”.

**Placeholders in the title texts.** Lines 1 to 3, the message line, the footer, source, data status and the adjustment note understand placeholders in curly braces (case-insensitive). They follow the [report month](#reportmonth):

| Placeholder | Becomes | Example |
| --- | --- | --- |
| `{month}` | report month as in the month block | June |
| `{mon}` | report month, short | Jun |
| `{ytd}` | window of the _YTD block | Jan..Jun |
| `{year}` | year of the period | 2026 |

The German forms `{monat}` and `{jahr}` work as well. A subtitle such as “{month} {year} · AC vs. PL” thus names the month that the slicer or the Report month role currently shows. Texts without curly braces stay as they are.

## 08 · Settings reference

The format pane has thirteen cards in this order: **Columns & mega table** → **Display & toolbar** → **Exceptions** (1.7) → **Toolbar colours** (1.7) → **Numbers** → **Scenario names** → **Style** → **Layout** (1.7) → **Title block** → **Comments** (1.11) → **Hierarchy** → **Stocks & flows** (1.7) → **Empty state**. The tables list every setting with options and default; names follow the English interface.

> **Visibility:** the format pane only shows what fits the current view and the bound fields — the mega table group only in the table view, the value driver tree group only in tree and Sankey, ΔPY switches only with PY, threshold fields only while thresholds are on. A hidden switch keeps its value; hiding never changes what renders. Without data (and in the demo) everything stays visible. The “Visible …” notes in the tables name these conditions.

### Columns & mega table

#### Mega table (IBCS templates)

The first group of the card since 1.2. Visible in the table view. Every switch acts on its own; the template only writes their defaults.

| Setting | Description | Options / Default |
| --- | --- | --- |
| Template (IBCS table) | Sets the switches below to the template defaults — afterwards every switch is free. | Options: Off (classic table) \| T01A \| T01B \| T01C \| T01D \| T02A \| T02B \| T02C \| T02D \| T02E \| T02F \| T03A \| T03B \| T04A \| T04B \| T04C \| T04D \| T04E \| 12A \| 12G \| 12H \| T05A \| T05B · Default “Off (classic table)” |
| Analysed scenario (minuend) | AC filled, FC hatched, PL outlined; the Δ bars follow the minuend (PL: outlined in red / green, plan statement 12H). The Δ columns compare it with PY / PL. FC and PL need their field. With PL there is no ΔPL; value column PL and value column AC/FC then give one PL column. Visible with FC or PL bound. | Options: AC (actual) \| FC (forecast) \| PL (plan statement) · Default “AC (actual)” |
| Value column PY | Previous-year values as a number column. Visible with PY bound. | On / Off · Default Off |
| Value column PL | Plan values as a number column. Visible with PL bound. | On / Off · Default Off |
| Value column AC / FC | Values of the analysed scenario as a number column. | On / Off · Default Off |
| Value columns as value cascades (12A) | Every shown scenario becomes a cascade chart column: steps on the running total, = rows from zero, cost rows light. Visible as soon as a value column is on. | On / Off · Default Off |
| ΔPY as number | Absolute variance against the previous year. Visible with PY bound (applies to all ΔPY switches). | On / Off · Default Off |
| ΔPY as bars | Variance bars on one zero line, gray PY axis. | On / Off · Default Off |
| ΔPY as integrated waterfall | Each Δ bar starts where the previous one ended; = rows restart from the zero line (T04C/E). | On / Off · Default Off |
| ΔPY% as number | Relative variance against the previous year. | On / Off · Default Off |
| ΔPY% as pins | Relative variance as pins (lollipops). | On / Off · Default Off |
| ΔPL as number | Absolute variance against plan. Visible with PL bound (applies to all ΔPL switches). | On / Off · Default Off |
| ΔPL as bars | Variance bars on one zero line, double PL axis. | On / Off · Default Off |
| ΔPL as integrated waterfall | Each Δ bar starts where the previous one ended; = rows restart from the zero line (T04B/D). | On / Off · Default Off |
| ΔPL% as number | Relative variance against plan. | On / Off · Default Off |
| ΔPL% as pins | Relative variance as pins (lollipops). | On / Off · Default Off |
| % of revenue column | Share of every row in the revenue base row (group Table), right of the value columns. | On / Off · Default Off |
| Second period block (month \| _YTD) | The month of the last actuals left, the year to date right. Visible with the period bound. | On / Off · Default Off |
| Period block | Month of the last actuals, year to date or FY outlook (AC&FC vs PL, needs the FY fields); with a second block the right one. Visible with the period or the FY fields. | Options: Month \| YTD \| FY outlook (AC&FC vs PL) · Default “YTD” |
| Second block (left) | Period of the block left of the period block when the second block is on. Visible with the period and the second block on. | Options: Month \| YTD \| FY outlook (AC&FC vs PL) · Default “Month” |
| Subtotal blocks (structure data) | Regions / structure hierarchies: subtotal blocks with a spacer row; off = leaves + total only. Visible with structure data (no P&L row types). | On / Off · Default On |
| Total row over several roots (1.8) | Structure data whose top level has several rows (regions without a common parent): a bold total row at the end with every value, Δ column, bar and pin. One root is the total already. The templates T01 and T02 switch it on. Visible with structure data. | On / Off · Default Off |
| Name of the total row (1.8) | Empty = “Total” in the report language, e.g. “World”. Visible when the total row is on. | Text · Default empty |
| Margin / % rows | KPI rows (margins) in italics, their Δ in percentage points (“+8.6 pp”), without a relative Δ %; margins use the Δ% decimals. Applies to T03 and T04 alike; in T04 the pp number stands at the axis of the Δ bars or the Δ waterfall. Visible with P&L data. | On / Off · Default On |
| Δ in red if below threshold (+ footer) | Δ numbers below the thresholds turn red; a footer names the rule. Since 1.8.4 the printed, rounded number decides: same printed number, same color; a number printed exactly on the threshold is not red. Visible as soon as a Δ number column (ΔPY/ΔPL or Δ% as number) is on. | On / Off · Default Off |
| Threshold Δ (month / single block) | In display units (after k/m scaling). The default −20 means thousands and is converted at m and b scaling (m: −0.02); a value you set applies as typed. Visible while thresholds are on. | Number · Default −20 (k) |
| Threshold Δ% (month / single block) | In whole percent. Visible while thresholds are on. | Number · Default −10 |
| Threshold Δ (_YTD block) | Threshold of the second block, in display units. The default −220 means thousands and is converted at m and b scaling (m: −0.22). Visible with thresholds, second block and period. | Number · Default −220 (k) |
| Threshold Δ% (_YTD block) | Threshold of the second block, in whole percent. Visible with thresholds, second block and period. | Number · Default −10 |
| Scenario underlines (head + closing) | AC solid, PY gray, PL double, FC hatched under the column heads. | On / Off · Default On |
| Numbers at bars / pins / cascades | Value labels next to every chart element. Visible as soon as a chart column (Δ bars, pins, waterfall or value cascade) is on. | On / Off · Default On |
| Outlier arrows for Δ bars too | Pins cap outliers (Q3 + factor × IQR, switch and factor in the next two rows); this extends it to the Δ bars. Capped elements run past the regular maximum into an outlier zone, a break mark separates them, a triangle points in the direction of growth, the number stands outside (since 1.5). Visible with ΔPY or ΔPL bars. | On / Off · Default Off |
| Outlier arrows for pins (1.8.4) | A Δ% pin far beyond the others runs into an outlier zone, is cut by a break mark and ends in a triangle after its head; the head keeps its scenario mark. Off: every pin at full length on one scale. Visible as soon as a pin column is on. | On / Off · Default On (= behavior up to 1.8.3) |
| Outlier threshold (× IQR) (1.8.4) | A value counts as an outlier beyond Q3 + factor × the interquartile range of its column family (pins; with “Outlier arrows for Δ bars too” also the Δ bars), from 8 values on. Smaller = more arrows. Visible with pin capping or bar capping. | 1 to 20 · Default 4 (= fixed up to 1.8.3) |
| Sort (structure data) | Per subtotal block; rows named Other … stay at the bottom. Visible with structure data. | Options: Category order \| AC/FC descending \| Δ descending \| Δ% descending (1.8) · Default “Category order” |
| Sorting block | Which period block decides the order. Visible with structure data, second block, period and a sort other than category order. | Options: Month block \| YTD block · Default “YTD block” |
| Keep the block order (1.8) | Subtotal blocks (regions) stay in category order, only the rows inside them are sorted, as in the IBCS sheets; single rows between the blocks are ranked among themselves. Off: the blocks are sorted by their total too. Every sorting template switches it on. Visible with structure data with subtotal blocks and a sort other than category order. | On / Off · Default Off |
| Column category: one block per value (1.11) | Needs the Column category field. The YTD block (else the last block) repeats for every category value (segment, region, quarter), the total blocks follow; the row label stands first. Every category computes its own model (formulas, margins, stocks), all blocks share one scale. Off: the mega table ignores the field, as up to 1.10 ([table types](#tabletypes)). | On / Off · Default Off |

#### Table

Classic table, bars and waterfall. The defaults of this group apply when the report opens; readers switch much of it in the toolbar. A default *changed* in the format pane wins over the saved reader state (only the changed one).

| Setting | Description | Options / Default |
| --- | --- | --- |
| Default column preset | Column set of the classic table when the report opens; readers switch it in the toolbar. “Own selection” (1.2) builds the columns from the five switches below. | Options: AC·PY·PL·FC (full) \| AC vs reference \| AC vs PY·PL·FC \| AC·PY·ΔPY \| AC·PL·ΔPL \| ΔPY% · ΔPL% \| Own selection (switches below) · Default “AC·PY·PL·FC (full)” |
| Own selection: AC column | Actual values as a number column (with % of revenue, if on). Visible with the preset “Own selection”. | On / Off · Default On |
| Own selection: PY column | Previous-year values as a number column. Visible with “Own selection” and PY bound. | On / Off · Default On |
| Own selection: PL column | Plan values as a number column. Visible with “Own selection” and PL bound. | On / Off · Default On |
| Own selection: FC column | Forecast values as a number column. Visible with “Own selection” and FC bound. | On / Off · Default Off |
| Own selection: Δ bar + Δ% pin | Variance of AC against the Δ reference as bar and pin. Visible with the preset “Own selection”. | On / Off · Default On |
| Default Δ reference | Basis of the Δ columns, bars and tree cards. Auto takes PL, else PY. | Options: Auto (PL, else PY) \| Previous Year (PY) \| Plan (PL) \| Forecast (FC) · Default “Auto (PL, else PY)” |
| Bars view: overlapping scenario bars | AC in front at full strength, the reference (PY gray / PL outlined / FC hatched) behind it and slightly offset — the ChartKitchen notation. Visible in the bars view. | On / Off · Default Off |
| Bars view: triangle marks for further scenarios | Small triangles at the value of every other bound scenario (PY gray, PL outlined, FC hatched) above the bars. Visible in the bars view. | On / Off · Default Off |
| Period sort order | Automatic reads YYYY-MM keys, dates and month names; data order keeps the model's own sequence (fiscal years); calendar year forces Jan..Dec. Visible with the period bound. | Options: Automatic \| Data order (fiscal year) \| Calendar year · Default “Automatic” |
| Report month (1.9) | Month of the month block, end of the _YTD window and of the “_Nov” marker (also the reporting date of stocks). The four modes are described under [Report month (1.9)](#reportmonth); a bound Report month role wins. Visible with the period bound. | Options: Last month with AC data \| Last month of the analysed scenario \| Last month of the period \| Fixed month (text field) · Default “Last month with AC data” |
| Fixed report month (1.9) | Period key (2026-11), month name (Nov, November) or number 1 to 12. With two years on the axis the later month counts. No match or empty: the last month with AC data and a note below the table. Visible with Report month “Fixed month”. | Text · Default empty |
| % of revenue column | Share of every row in the revenue base row, next to AC. | On / Off · Default On |
| Revenue base row (id or name) | Row the % of revenue refers to. Empty = first top-level row. Visible when one of the two % of revenue columns is on. | Text · Default empty |
| Hide zero rows (default) | Rows without any value disappear; readers can switch it in the toolbar. | On / Off · Default Off |
| Fit table to width (default) | Squeezes the chart columns until the table fits the viewport — no horizontal scrolling. | On / Off · Default Off |
| Export: expand all rows | PDF / PowerPoint export and subscriptions print every row expanded, whatever is folded on screen. | On / Off · Default On |
| Highlight rows | Comma-separated row names (or ids), case-insensitive: a quiet band runs over all columns of these rows (IBCS EMPHASIZE). Since 1.10 also an address `Row@Period[@Scenario]` (e.g. `ROI@2026` or `ROI@2026@PL`): it names a single column value of a tree card. An exact row name always wins, unknown addresses are skipped, tables apply an address to its row ([ROI tree 11A and the ellipse on a value](#roi11a)). Empty = off. | Text · Default empty |
| Highlight style (1.8.2) | Band over the whole row, or in the mega table an ellipse around the row's Δ number in the first Δ bar or waterfall column of the last block, as the sheets 12G and 12H mark the numbers of the message. A highlighted row without a ring (no such column, labels off, a margin row, no Δ) keeps the band. The classic table always shows the band. Since 1.10 *Ellipse around* decides which number gets the ring; in the value driver tree the ellipse rings a number of the card or the column value of an address (no band). | Options: Band over the row \| Ellipse around the Δ number \| Band and ellipse · default “Band over the row” |
| Ellipse around (1.10) | Which number of a highlighted row is ringed. Automatic as before (mega table: the Δ number of the first Δ bar or waterfall column of the last block; value driver tree: the Δ of the card, else the Δ %). Value, variance Δ or variance Δ %: that number of the last block (mega table) or of the card (tree). All numbers of the category: every number of the row. The targets in detail are under [ROI tree 11A and the ellipse on a value](#roi11a). Visible with highlight style “Ellipse around the Δ number” or “Band and ellipse”. | Options: Automatic (Δ number, as before) \| All numbers of the category \| Value \| Variance Δ \| Variance Δ % · default “Automatic (Δ number, as before)” |
| Materiality from (absolute) | Variances below this absolute amount (data units, before k/m scaling) are shown in soft gray instead of the variance colors — numbers, bars, pins and waterfall steps. 0 = off. The toolbar group Exceptions (⚡) offers this value as its absolute threshold (chapter 09). | ≥ 0 · Default 0 |
| Materiality from (%) | Variances below this Δ% are shown in soft gray. If both thresholds are set, a variance must exceed both to be colored. 0 = off. | 0–100 · Default 0 |
| Of-which rows (1.11) | Comma-separated row names (or ids), case-insensitive: these rows are a part of their parent (of which). They stand below the parent, smaller and indented, and are never added to any total, cascade or tree. The row-type token `davon` does the same per row ([table types](#tabletypes)). Empty = off. | Text · Default empty |
| Top N with rest (1.11) | Every list of detail rows (rows without children under one parent, e.g. products or customers) keeps its N largest rows by the amount of the analysed scenario; the rest becomes one row at the end of the list. Totals stay exact. Classic table, mega table and waterfall; tree, Sankey and bars keep every row. 0 = off. | 0 to 50 · Default 0 |
| Name of the rest row (1.11) | Empty = “Other (n)” in the report language; `{0}` stands for the number of combined rows. Visible with Top N with rest above 0. | Text · Default empty |

#### Value driver tree

Start of the tree and Sankey views. Visible in the tree and Sankey views. The Sankey reads the root row and the start depth from it; card chart and status indicator act only in the tree.

| Setting | Description | Options / Default |
| --- | --- | --- |
| Driver tree root row (id, name or category) | Empty = last formula/KPI row with operands, otherwise the model root. | Text · Default empty |
| Driver tree start depth | How many levels of the tree are open when it starts. 0 = the whole tree. | 0–8 · Default 0 |
| Driver tree card chart | Mini chart on every card: monthly columns, variance columns or a mini bridge. | Options: Monthly columns (AC vs PL) \| Variance columns (Δ vs reference) \| Mini bridge (REF → Δ → AC) · Default “Monthly columns (AC vs PL)” |
| Driver tree status indicator (Δ colour) | Card edge and Δ% in the card head in the variance colour. | On / Off · Default On |
| Label every period on the cards (1.8) | Every column of the card chart carries its value and its period, the first plan period is named. For short series such as years (ROI tree 11A). Since 1.8.3 as in the sheet 11A: the same decimals on the whole card, a line between actual and plan, negative actuals middle gray and plan periods lightly filled (not in high contrast, not against PY columns, not with a card colour of your own). Off: first, last and extreme value only. | On / Off · Default Off |
| Cards fill the tile (1.10) | The cards grow in width until the tree fills the tile width and in height up to the tile height; the type grows with the smaller of both, at most ×1.6. Values and periods on the cards stay at least 10 px where that fits; in small tiles the tree draws the compact cards. The 11A template switches it on. Also applies when *Use the whole tile* is on. Acts only in the tree ([ROI tree 11A](#roi11a)). | On / Off · Default Off |

### Display & toolbar

What readers see above the statement and what they may switch themselves. A hidden group only takes the button away from readers — the default from the format pane keeps acting.

| Setting | Description | Options / Default |
| --- | --- | --- |
| Show toolbar (viewers can switch views) | Buttons above the statement: view, columns, unit, density, levels. | On / Off · Default On |
| Show scenario legend row | AC · PY · PL · FC chips plus favorable / unfavorable Δ under the toolbar. | On / Off · Default On |
| Group: view | Table · Bars · Waterfall · Tree · Sankey — only the views offered below. Visible while the toolbar is shown (applies to every group switch). | On / Off · Default On |
| View: offer table | Readers may switch to the table (classic or mega table). Property `viewTable`. Visible while the toolbar and the view group are on (applies to all five switches). | On / Off · Default On |
| View: offer bars | Readers may switch to the structure bars. Property `viewBars`. | On / Off · Default On |
| View: offer waterfall | Readers may switch to the row waterfall. Property `viewWaterfall`. | On / Off · Default On |
| View: offer driver tree | Readers may switch to the value driver tree. Off: a stored tile view opens only from the Sankey. Property `viewTree`. | On / Off · Default On |
| View: offer Sankey | Readers may switch to the flow view (Sankey) — a deliberate addition outside the IBCS notation. Property `viewSankey`. | On / Off · Default On |
| Group: column presets | Column sets of the classic table. | On / Off · Default On |
| Group: Δ reference | PY · PL · FC as the basis of every Δ. | On / Off · Default On |
| Group: periods (MTD/YTD/FY) | Period blocks of the classic table. | On / Off · Default On |
| Group: unit | Switch between thousands and millions. | On / Off · Default On |
| Group: density | Normal or compact rows. | On / Off · Default On |
| Group: expand level | Open the hierarchy down to level 1, 2 … or completely. | On / Off · Default On |
| Group: options | % of revenue, hide zero rows, fit to width. | On / Off · Default On |
| Group: scenario (mega table) | Readers switch the analysed scenario AC / FC and the reference view ΔPY · ΔPL · both of the mega table. | On / Off · Default Off |
| Group: value columns (scenarios one by one) | Readers combine the value columns freely — AC, PY, PL, FC and Δ against the Δ reference (classic table), analysed scenario · PY · PL (mega table). The column presets stay as quick picks. | On / Off · Default Off |
| Group: exceptions (⚡) | Readers color only the exceptions — rows whose Δ against the reference reaches a threshold — and gray out or hide the rest. Same settings as the card Exceptions. The group stands last in the toolbar row and is absent in the tile view and without a bound PY, PL or FC. Since 1.7. | On / Off · Default On |
| Template picker in edit mode | A compact template dropdown at the front of the toolbar, right after ☰ Start, while you edit the report (table view). Readers and exports never see it. | On / Off · Default On |
| Control bars collapsible (☰) | Toolbar, legend and hint lines (scale note, tree hint) fold behind a small ☰ button; folded, one slim row remains. For small tiles. Title, column heads with a scaling factor and the ×n marks of the cards stay visible; exports always print the legend. Since 1.5. | On / Off · Default Off |
| Start collapsed | The visual opens folded, readers unfold it with ☰. The reader's choice applies at run time and is not saved. Since 1.5. Visible with collapsible control bars. | On / Off · Default On |

> **Offering views (since 1.6):** The five switches (`toolbar.viewTable`, `viewBars`, `viewWaterfall`, `viewTree`, `viewSankey`; all default *on*, so existing reports do not change) decide which views readers are offered.
>
> - **Only offered buttons** appear in the view group, in the order Table · Bars · Waterfall · Tree · Sankey. If exactly one view is left, the group disappears entirely.
> - **Silent fallback:** if a stored state or a bookmark points to a switched-off view, the visual draws the first offered one — without overwriting the stored state. If the author switches the view back on, it is back for that reader.
> - **Tile zoom** opens only with an active carrier view (tree or Sankey). With the tree switched off, the tile is reachable only through the Sankey.
> - **All five off** = the table remains. The **mega table** is not a view of its own but a template of the table; *offer table* covers both.
> - **For reports with a fixed view** (e.g. generated as a PBIR file) it is enough to switch off the other four; the readers' state does not have to be written for that.

### Exceptions (1.7)

The defaults for ⚡ *Only exceptions* — rule, modes and the behavior per view are in chapter 09. A reader's click in the toolbar writes the same values (mirrored in the format pane); a real change in the format pane wins like any default. Templates and hub never write this card; with ⚡ off every report renders as before.

| Setting | Description | Options / Default |
| --- | --- | --- |
| Only exceptions (⚡) | Only rows whose Δ against the reference reaches the threshold keep their color in Δ bars, pins, Δ numbers, tree cards and Sankey streams; the rest is gray. Readers switch it in the toolbar. | On / Off · Default Off |
| Threshold Δ% (from) | An exception from this \|Δ%\| on, in whole percent (margin rows: percentage points). 0 = only the absolute threshold. The toolbar stepper covers 1 … 100 %. | 0–1000 · Default 5 |
| Threshold Δ absolute (from) | Also an exception from this \|Δ\| on, in data units (before k/m scaling) — one of the two thresholds is enough. 0 = off; the toolbar offers the value of “Materiality from (absolute)”. | ≥ 0 · Default 0 |
| Reference | Against which scenario Δ is measured. Auto follows the Δ reference of the view (mega table: its Δ columns). | Options: Auto (the Δ reference of the view) \| Previous Year (PY) \| Plan (PL) \| Forecast (FC) · Default “Auto (the Δ reference of the view)” |
| Direction | Sign of Δ against the reference: above it, below it or both — not favorable / unfavorable, the rating keeps its colors. | Options: ▲▼ above and below \| ▲ above the reference \| ▼ below the reference · Default “▲▼ above and below” |
| Rest | Gray: every row stays, only the exceptions keep their color. Hide: the rest steps aside in every view (table in chapter 09). Totals and result rows always stay; a footer counts what was hidden or combined. | Options: ⬚ grey out the rest \| ⊘ hide / combine the rest · Default “⬚ grey out the rest” |

### Toolbar colours (1.7)

The buttons of the report toolbar in your colors. All colors empty = **automatic**: exactly the look before 1.7, light and dark.

| Setting | Description | Options / Default |
| --- | --- | --- |
| Button background | Fill of the buttons that are not pressed. Empty = automatic (the paper of the visual, dark in dark mode). | Color · Default empty |
| Button text | Label color of the buttons that are not pressed. Empty = automatic (the ink of the visual). | Color · Default empty |
| Active button background | Fill of a pressed button (the current view, unit, ⚡ …). Empty = automatic: the accent color of the card Style (#404040). | Color · Default empty |
| Active button text | Label color of a pressed button. Empty = automatic: white on dark fills, dark ink (#1E1E1E) on light ones. | Color · Default empty |
| Frame (buttons and groups) | Outline of the buttons, the template dropdown and the ☰ button, and the dividers inside a group. Empty = automatic (a light gray, dark in dark mode). | Color · Default empty |

> **Limits:** The card applies to the **report toolbar** only — buttons, ☰, template dropdown and dividers (also those of the ⚡ group). Hover tints your own color. The start hub and its “☰ Start” button keep the family look. In **high contrast** the visual ignores the card in every view. Empty is byte-identical to a report without the card.

### Numbers

| Setting | Description | Options / Default |
| --- | --- | --- |
| Scaling | Auto switches to k from 50,000, to m from 50 million and to b from 50 billion. Readers switch the unit in the toolbar (b only when the data needs it). | Options: Auto \| None \| Thousands (k) \| Millions (m) \| Billions (b) · Default “Auto” |
| Unit (e.g. EUR) | Follows k / m in the title, the scale note and the cards. | Text · Default “EUR” |
| Decimals (values) | Decimal places of values and Δ. A template sets them too. | 0–3 · Default 1 |
| Decimals (Δ%) | Decimal places of Δ% and margins. A template sets them too (since 1.5 every template to 1). | 0–2 · Default 1 |
| Notation as in the reference sheet (1.8, up to 1.8.2 “Δ% decimals as in the reference sheet”) | Applying a template writes the Δ% decimals of its reference sheet (T03 and the 12 series whole numbers, T04B to T04E two decimals) instead of one decimal for every template. Since 1.8.3 also the heads: a stacked FY cascade reads “YTD” and “Year” (12G), a single FY block carries its year in the minuend's head instead of a title (“PL 2026” as 12H), the 12G margins are whole while the template's Δ% decimals stand. | On / Off · Default Off |
| Unit of margin Δ (1.8) | Margins and their Δ: percentage points as “pp” or “%p” (as in the IBCS sheets T03). | Options: pp (percentage points) \| %p · Default “pp” |
| Rounded zero (1.8) | A Δ that is not zero but rounds to zero: keep its sign (+0.0, the direction stays readable next to a bar) or print 0.0 like the reference sheets. Values never carry a sign at zero, in every view. Since 1.8.4 every template writes “Without sign” when applied (the preset “Off” writes no number format); a template applied before 1.8.4 keeps its setting until it is applied again and therefore shows no “↺ Back to template”. | Options: Keep the sign \| Without sign · Default “Keep the sign” |
| Relative change of margins (Δ%) (1.8.2) | Margin rows also print their relative change in the Δ% column, as the sheet T03 does (45.3 % against 36.7 %: Δ +8.6 %p, Δ% +23 %). Computed like value rows, over the absolute reference. Since 1.8.4 a change of sign shows “n.a.” (−2 % → +3 %). | Toggle · default off |
| Margin Δ at the axis (1.8.2) | Margin rows print their point difference at the axis of a Δ bar or waterfall column (T04). Off: only the margin values, as in the sheets T04. | Toggle · default on |
| Finance format (parentheses) | Finance convention: negative values in parentheses instead of a minus sign — (1 234) — and zero as “–”. Applies to values, Δ and Δ%; positive Δ keep their “+”. | On / Off · Default Off |
| Sum-safe rounding | Rounds the value columns with the largest-remainder method so printed children add up exactly to their printed subtotal (formula and margin rows keep exact rounding). The Δ number is then the difference of the printed values. | On / Off · Default Off |
| Scale minimum-maximum (values) | Value bars and value cascades are scaled at least up to this amount — identical scales across several visuals (IBCS), also next to ChartKitchen. Data units, k / m / b allowed (e.g. 1.5m). The text is in data units before k/m/b scaling (comma or point). It is a minimum maximum: larger values still widen the scale. Holds the value cascades (12A, 12G, 12H) at [0, max]; Δ% pins always stay automatic. In edit mode “Scale fixed” appears below the table; for readers and in the export the scale note of the mega table names the fixed scale. Since 1.10 a bound *Scale maximum (measure)* role wins ([scale from a measure](#scalerole)). | Text · Default empty (automatic) |
| Scale maximum-minimum (values) (1.10) | Value bars and value cascades reach down at least to this negative amount, the counterpart of the minimum maximum for identical scales with negative values. Data units, k / m / b allowed (e.g. -500k; the sign may be left out). Smaller values still widen the scale. Like the minimum maximum it reserves room for its number left of the axis, so it costs some scale even without negative data. “Scale fixed” names the value. There is no maximum-minimum for Δ, the Δ axes stay symmetric. | Text · Default empty (automatic) |
| Scale minimum-maximum (Δ) | Same for the Δ bars and integrated Δ waterfalls (symmetric ±max). Data units before scaling, k / m / b allowed. In 12A, 12G and 12H cascade and Δ are one unit: set both values, otherwise one tab may get “ΔPY ×5” and another not. Equal pixels per amount across the tabs of a page group require equally sized tiles, the same template column set and the same font size, as long as no tab exceeds the values. Since 1.10 a bound *Variance scale maximum (measure)* role wins. | Text · Default empty (automatic) |

### Scenario names

House terms for AC, PY, PL and FC — e.g. “Actual”, “LY” or “Budget”. They appear in toolbar, legend, column heads (ΔPY/ΔPL too), tooltips, title and footers.

| Setting | Description | Options / Default |
| --- | --- | --- |
| Rename AC | Custom term for AC. Empty = AC. | Text · Default empty (AC) |
| Rename PY | Custom term for PY, also in the ΔPY heads. Empty = PY. | Text · Default empty (PY) |
| Rename PL | Custom term for PL, also in the ΔPL heads. Empty = PL. | Text · Default empty (PL) |
| Rename FC | Custom term for FC. Empty = FC. | Text · Default empty (FC) |

### Style

#### Colors & appearance

![Dark mode](../assets/docs/pnl/p14-dark-en.webp)

*Appearance dark (T04B): the ChartKitchen pair #3FB3C2 / #E4635F on dark paper.*

| Setting | Description | Options / Default |
| --- | --- | --- |
| Appearance | Dark mode: Auto detects dark report themes from the background colour (luminance below 0.35) and switches ink, axes and surfaces to light tones; pages painted dark by hand need “Dark”. In a light report Auto renders identically to Light. | Options: Auto (follow the report theme) \| Light \| Dark · Default “Auto (follow the report theme)” |
| Variance color preset | Blue / orange is the ColorBrewer pair #2C7BB6 / #E66101 (dark #5BA3DC / #F0821E), distinguishable with red-green color-vision deficiency; in black-and-white print both turn into similar grays (description corrected in 1.11). Since 1.11 *Black-and-white print*: favorable dark gray, unfavorable cross-hatched black (pin heads as rings), neutral middle gray, readable without color ([colors](#colors111)). Auto keeps the variance colors below. The two color pickers still override; a picker for “unfavorable” switches the cross-hatching off. | Options: Like variance colors (teal / IBCS) \| Teal / red (color-vision safe) \| IBCS green / red \| Blue / orange (ColorBrewer) \| Black-and-white print (gray, cross-hatched unfavorable) (1.11) · Default “Like variance colors (teal / IBCS)” |
| Variance colors | Teal replaces IBCS green to stay readable with red-green color-vision deficiency (documented deviation). Visible while the preset is “Like variance colors”. | Options: Teal deviation (color-vision safe) \| IBCS classic green · Default “Teal deviation” |
| Favorable Δ color (override) | Empty = color of the variance mode. | Color · Default empty |
| Unfavorable Δ color (override) | Empty = color of the variance mode. | Color · Default empty |
| Neutral variances (rows) (1.11) | Comma-separated row names (or ids), case-insensitive: their Δ elements are drawn in the neutral color, never red or green, and they never turn red under a threshold. The row-type token `neutral` does the same per row ([colors](#colors111)). Empty = off. | Text · Default empty |
| Neutral Δ color (override) (1.11) | Empty = blue #3A6FB0 (dark #6FA0DC); black-and-white print: middle gray; high contrast: foreground. | Color · Default empty |
| Accent color (controls) | Active toolbar buttons, back button and breadcrumb hover — never data marks or axes. | Color · Default #404040 |
| Page background | Ground of the statement, the tree and the tile view (dark in dark mode). | Color · Default #FFFFFF |
| Card background | Fill of tree cards, tiles and the hover panel (dark in dark mode). | Color · Default #FFFFFF |

#### Type & rows

| Setting | Description | Options / Default |
| --- | --- | --- |
| Font size preset | Scales every label at once: HD ×1 · Full HD ×1.25 · UHD ×1.6. Since 1.4 also via the HD · Full HD · UHD bar at the bottom of the start hub; since 1.4.1 the entries in the format pane are named just HD, Full HD and UHD too (saved values `hd` · `fullhd` · `uhd` unchanged). | Options: HD \| Full HD \| UHD · Default “HD” |
| Font fine scaling (%) | On top of the size preset (100 = preset unchanged). The product of preset and fine scaling is capped at 2.2. | 80–160 · Default 100 |
| Header font size (px) | 0 = automatic (built-in sizes), otherwise 7–20 px; also acts on the mega table heads. | 0–20 · Default 0 |
| Header font color (override) | Empty = the built-in soft gray. | Color · Default empty |
| Default density | Row height when the report opens; readers switch it in the toolbar. | Options: Normal \| Compact · Default “Normal” |

#### Behavior

| Setting | Description | Options / Default |
| --- | --- | --- |
| Freeze the header while scrolling | Title, toolbar, legend and the column headers stay on top while the rows scroll. | On / Off · Default On |
| Selection & context menu active | Click sets the page selection (cross-filtering, drillthrough), right click opens the native menu. Off = a pure display without click handlers. | On / Off · Default On |

> In Windows high-contrast mode the mega table ignores every color setting and tells the scenarios apart by pattern instead of color; the classic views keep their palette.

### Layout (1.7)

How much of the tile the statement uses. The switch is off by default; an existing report keeps every pixel. Templates never set it — it is a decision per tile.

| Setting | Description | Options / Default |
| --- | --- | --- |
| Use the whole tile (maximize) | Minimal outer margins, a toolbar only as tall as needed (group names beside the buttons), compact head and footer lines. Table, mega table and bars scale type and rows to the tile height; tree and Sankey fill the tile. Since 1.8.4 the visual checks every size before taking it: height and width fit, and no chart column of the mega table falls below 70 % of its width at ×1 (the type grows before the charts but does not halve them). The table no longer runs over the tile. | On / Off · Default Off |

> **Behavior and limits:**
>
> - **Margins and head:** 4 px instead of 14 px (table: 2 px); the toolbar puts the group names beside the buttons, one line per group with tight spacing — typically one to two lines instead of three to four. Title, legend, footnotes and footer turn compact.
> - **Table, mega table, bars, waterfall:** type and rows grow with the tile height until the page fills the tile — at most ×1.6, downwards to 9 px body type, below that it scrolls. A body that is already wider than the tile does not grow.
> - **Tree and Sankey:** the tree cards grow (×0.8 to ×1.6) until width or height is filled; in the Sankey the measured remaining height goes into the flow height (the 240 px minimum stays).
> - The tile view and the start hub stay unchanged in the family look.

### Title block

The three-line IBCS title (reporting unit · measure + unit · period + scenarios) with message, headline and footers. Every field except the main switch and the three fields of the source line (1.11) is visible only while the title block is on.

| Setting | Description | Options / Default |
| --- | --- | --- |
| Show title block | IBCS title: reporting unit · measure + unit · period + scenarios. | On / Off · Default On |
| Line 1 · reporting unit | Who reports — company, segment, consolidation scope. | Text · Default empty |
| Line 2 · measure + unit | Empty = “Income statement (P&L) in <unit>” from the data. | Text · Default empty (automatic) |
| Line 3 · period + scenarios | Empty = period and scenarios from the data (with the “_month” status marker of the last actual month). | Text · Default empty (automatic) |
| Message headline (interpretation) | The finding in one sentence, bold above the title (IBCS SAY). | Text · Default empty |
| Auto message | Builds the message headline from the variance of the result row and the strongest / weakest driver when no own message is entered. Since 1.5 a full sentence, e.g. “EBIT is 691 k EUR (−29 %) below previous year; strongest driver is Licences with +120 k EUR higher income, largest drag is Logistics with +813 k EUR higher costs.” The unit comes from the second title line (“… in m EUR”), otherwise from scaling and unit; if the minuend is not AC, the scenario appears in the sentence. | On / Off · Default Off |
| Headline slot (large message) | Shows the message as a large headline next to the title (IBCS 12-series layout); without an own message the generated auto message. 12G and 12H switch it on. | On / Off · Default Off |
| Footer (data status · source) | Footer line under the statement — e.g. data status and source; printed in exports too. | Text · Default empty |
| Source (1.11) | Where the numbers come from; printed under the statement as “Source: …”, in exports too. Empty = no source line. Visible with the title block off as well, like Data status and Adjustment note. | Text · Default empty |
| Data status (1.11) | Date or status of the data, printed in the same line as “As of: …”. Empty = none. | Text · Default empty |
| Adjustment note (*) (1.11) | Marks the measure line of the title with an asterisk and prints the note as a footnote “* …”, e.g. adjusted for exchange-rate or inflation effects. Empty = no mark. | Text · Default empty |
| Show filter footer | Second footer line with the filter context: the bound “Filter info” text measure (report filters are not visible to custom visuals) plus the visual's own state — hidden zero rows, reader scenario view. | On / Off · Default Off |

**Placeholders (1.11):** lines 1 to 3, the message line, the footer, source, data status and the adjustment note replace `{month}`, `{mon}`, `{ytd}` and `{year}` (German `{monat}`, `{jahr}` too) with the report month. Texts without curly braces stay unchanged ([chapter 07](#comments111)).

### Comments (1.11)

Comments entered in the report, next to the Comment role. Workflow and display are described in [chapter 07](#comments111).

| Setting | Description | Options / Default |
| --- | --- | --- |
| Comment mode | In edit mode a click on a row label (classic table, mega table) opens an input field instead of folding the row; `Ctrl`+`Enter` saves, `Esc` cancels. The comment is stored in the report (travels with the PBIX) and gets a marker and a footnote like the comment field. Readers and exports see the comments, never the editor. | On / Off · Default Off |

### Hierarchy

| Setting | Description | Options / Default |
| --- | --- | --- |
| Default expand level | How deep the statement opens. 0 = expand everything. | 0–8 · Default 2 |
| Indent per level (px) | Indentation of the row labels per hierarchy level. | 6–32 · Default 16 |

### Stocks & flows (1.7)

Balance-sheet items, cash, working capital and headcount as stocks: the balance instead of the sum of the months. The kind of single rows comes from the row-type token (chapter 05); this card sets it globally.

| Setting | Description | Options / Default |
| --- | --- | --- |
| Stocks vs flows | Auto: rows with the row-type token stock (balance at the end of the period) or opening (balance at its start) are stocks; totals and formulas over stocks inherit it. Every row a stock: a pure balance sheet without a token column. Every row a flow: the behavior before 1.7. Stocks show the balance of the last period in the YTD block, the FC closing balance in the FY outlook and Δ at the same reporting date. | Options: Auto (tokens in the row type) \| Every row a stock (balance sheet) \| Every row a flow (as before 1.7) · Default “Auto (tokens in the row type)” |

> The templates T05A (balance sheet) and T05B (cash flow) set this switch too (chapter 07); any other template takes “Every row a stock” back to Auto when applied.

### Empty state

What the visual shows when there is nothing to display. Start hub, demo and field guide appear in edit mode only; readers, PDF export and subscriptions see the calm landing card (since 1.4.1) or the own message, never demo numbers.

| Setting | Description | Options / Default |
| --- | --- | --- |
| While fields are missing (edit mode) | Start hub = big buttons for get started, feature tour, template gallery, demo and field guide, with HD · Full HD · UHD and the docs at the bottom (chapter 03; default since 1.3) · Demo = example statement (Smart Start) · Field guide = which field goes where, minimal and extended, with ✓ for bound roles · Own message = the title and text below. Also switchable by button right in the empty state (“Explain fields” / “Show demo”). | Options: Start hub (tour, templates, demo, fields) \| Demo statement (Smart Start) \| Field guide (which field goes where) \| Own message (title / text below) · Default “Start hub (tour, templates, demo, fields)” |
| Custom title | Replaces the heading when nothing is displayed (no fields bound in reading view, or the selection returns no rows). Empty = standard text. | Text · Default empty |
| Custom text | Body text below the title in the empty state — e.g. which filters the reader should check. Empty = standard text. | Text · Default empty |

> Three properties do not appear in the format pane: `columns.templateApplied` (the last applied template, echo guard), `state.uiState` (the reader state of the toolbar as JSON, bookmarkable) and, since 1.11, `commentsPanel.userComments` (the comments entered in the report as JSON by row id). Property names, types and the schema for PBIR authoring are in the [AGENT-GUIDE](https://github.com/Losveratos/PowerBI-Kitchen-/blob/main/pnlByDatenWG/AGENT-GUIDE.md).

## 09 · Interaction

### Toolbar

The toolbar above the statement shows, per view, only the groups that do something there. Below it sits the scenario legend with the chips AC · PY · PL · FC, favorable and unfavorable Δ and the note on how the Δ axes encode the reference. Above the mega table a right-aligned scale note appears as soon as anything deviates from the one scale (factor ×n or fixed scale). With “Control bars collapsible” the toolbar, legend and hint lines fold behind a small ☰ button.

| Group | When visible | What it switches |
| --- | --- | --- |
| ☰ Start | edit mode, always the first element | Opens the start hub as an overlay: get started, tour, templates, demo, fields, docs (chapter 03). |
| Template | edit mode, table view | Dropdown of all IBCS templates; writes template and switches in one save. |
| ↺ Back to template | edit mode, table view, once a template switch deviates | Restores every switch and the decimals of the selected template. |
| View | always, except in the tile view and when only one view is offered | Table · Bars · Waterfall · Tree · Sankey — only the offered ones (chapter 08). |
| Column preset | classic table | The six presets as quick picks. |
| Value columns | classic table or mega table, with “Group: value columns” | Classic: AC · PY · PL · FC · ΔRef as separate buttons. Mega table: analysed scenario · PY · PL. |
| Δ reference | classic views, tree, Sankey, tile | PY · PL · FC — only bound scenarios get a button. |
| Periods | classic views, from two blocks | MTD · YTD · FY. No MTD in bars, FY only with both FY fields. |
| Unit | always | kEUR · mEUR (bEUR only from 50 billion or when the format pane picks b). |
| Density | except the tile view | Normal · Compact. |
| Cards | tree | Months · Δ · Bridge as the card chart, plus Status (colored card edge). |
| Expand to level | table views, tree and Sankey | 1 · 2 · … · All; in the tree and Sankey also ⌂ (back to the top root, whole tree open). |
| Scenario · Reference view | mega table, with “Group: scenario” | Scenario AC · FC (only with the FC field), reference view ΔPY · ΔPL · both. |
| Options | classic views or mega table | Classic: % of revenue (table only), hide zero rows, fit. Mega table: hide zero rows. |
| Exceptions (⚡) | all views except the tile view, with a bound PY, PL or FC and “Group: exceptions” (since 1.7) | ⚡ Only exceptions on/off; beside it the threshold stepper \|Δ%\|, “\|Δ\| ≥ …”, reference Auto · PY · PL · FC, direction ▲ · ▼ · ▲▼ and mode ⬚ gray · ⊘ hide (section below). |
| ☰ Control bars | with “Control bars collapsible” (since 1.5) | Folds the toolbar, legend and hint lines in and out; unfolded, ☰ leads the toolbar. |

### Value column and scenario group

- **Classic table:** a click on a value-column button turns the current column set into the *Own selection* and flips exactly that switch — e.g. to get AC + PL + FC. The presets stay quick picks and set the buttons again; from “AC·PY·ΔPY” and “AC·PL·ΔPL” the reference is kept. The MTD and FY blocks follow the same switches.
- **Mega table:** the same group switches analysed scenario, PY and PL as a reader layer on top of the format-pane switches. The last column is locked so the mega table never falls back to the classic table by a click. When the author changes the value columns in the format pane, the reader's choice ends.
- **Scenario group:** readers switch the analysed scenario AC / FC and the reference view ΔPY · ΔPL · both. The filter footer names the chosen view.

### ⚡ Only exceptions (1.7)

In a P&L with sixty rows, color is only a statement if it is rare. The toolbar group **Exceptions** with the button **⚡** colors only rows whose variance matters; the rest turns gray or steps aside. Readers operate it themselves; authors give defaults in the format card *Exceptions* (chapter 08) or hide the group under Display & toolbar. The default is ⚡ off — then every report renders as before.

- **Rule:** A row is an exception if |Δ%| ≥ threshold (default 5 %, stepper − / + in levels from 1 to 100 %) *or* |Δ| ≥ absolute threshold — one of the two is enough. The button “|Δ| ≥ …” appears as soon as “Materiality from (absolute)” is set and takes over that value. **Margin rows** (KPI) measure in percentage points; the absolute threshold does not apply to them. Since 1.8.4 ⚡ checks the printed values (Δ in the table's unit and decimals, Δ% and pp with their decimals): −9.96 % prints −10.0 % and is an exception at 10 %; if both thresholds are 0, a Δ printed as 0 does not count. An “n.a.” counts as an exception like a reference of 0 as soon as the percentage threshold is on. With sum-safe rounding ⚡ still checks the rounded raw difference, not the difference of the printed values.
- **One block is enough:** If any visible Δ of the row (every period block, every reference) is over the threshold, *all* its Δ elements keep their color.
- **Reference:** *Auto* follows the Δ reference of the view (in the mega table its Δ columns), *PY*, *PL* and *FC* measure against that scenario (only bound scenarios get a button). Tree and Sankey measure AC against the reference in the period-true YTD. Stocks compare balance against balance.
- **Direction:** ▲ above · ▼ below · ▲▼ both — by the sign of Δ in display orientation, *not* by favorable/unfavorable. The rating keeps its colors: an exception is teal or red as usual.
- **Mode:** ⬚ *gray* leaves every row in place, only the exceptions keep their color. ⊘ *hide* lets the rest step aside in every view (table below).

| View | ⬚ gray | ⊘ hide |
| --- | --- | --- |
| Table, mega table (without cascade), bars | Δ numbers, bars and pins of the non-exceptions in soft gray. | Quiet detail rows disappear — also collapsed groups with no exception beneath them. Footer: “n rows below the threshold hidden”. |
| Row waterfall and cascade templates (T04B–E, 12A, 12G, 12H) | Waterfall steps gray. | Per section, at least two quiet steps are combined into *one* row “other (n)” (gray, italic, the members in the tooltip). Total and cascade stay closed; a single quiet step stays, gray. |
| Value driver tree | Card semi-transparent, status border and Δ % gray. | Quiet branches fold into one gray, dashed card “+n”; the path from the root to every exception stays. |
| Sankey | Colors variances instead of flow families: only the streams of the exceptions in the color of their Δ, the rest gray. | Quiet streams of a node (from two) are bundled into *one* gray collective band “other (n)”; the node totals still add up. |
| Tile view | Has no ⚡ — the group is absent there. |  |

- **What always stays:** subtotals, result, formula, margin and separator rows. An open group stays as a total row even if all its children step aside; collapsed top-level blocks likewise.
- **Footer:** Per view it names the rule (“⚡ Colour only for exceptions: |Δ%| ≥ 5 % …”) and counts what was hidden or combined — in the export too.
- **Bookmarks and export:** The ⚡ state is bookmarkable and takes effect immediately; the export prints the saved state without the toolbar. The same state is mirrored in the format card *Exceptions*.
- **Difference to materiality:** Materiality (Columns & mega table → “Materiality from …”) stays independent and always active — it grays variances that do *not* exceed *both* of its thresholds. ⚡ grays what reaches *none* of its thresholds. With both on, a row turns gray as soon as either reason applies.
- **High contrast:** Non-exceptions appear dashed without fill and pattern instead of gray (mega table, Sankey).
- **For PBIR reports** with a fixed ⚡ the object `exceptions` is enough (`enabled: true` …); without a reader switch turn `toolbar.showExceptions` off.

![Sankey with ⚡ exceptions only](../assets/docs/pnl/p12-sankey-exc-en.webp)

*⚡ in the Sankey: only flows with |ΔPL%| ≥ 5 % keep their variance colour, the rest stays grey.*

![Waterfall with quiet rows hidden](../assets/docs/pnl/p13-wf-exc-en.webp)

*Mode ⊘ hide: quiet steps collapse into “others (n)” per section, the cascade stays closed.*

### Locked buttons

A button that would change nothing in the current state is **locked**: dimmed, without hover, with a tooltip that says where it acts — a click saves nothing. Whether a button acts is checked against the columns actually produced. Typical cases: the Δ reference under the preset “AC·PY·PL·FC” (which shows its references fixed), the FY block outside the presets that carry it, “% of revenue” while the YTD block is hidden, the last visible period block, the last value column or Δ without a reference field, and in the mega table a scenario choice its columns do not use. The period buttons show what is on screen — a forced YTD block reads as “on”.

### Selection, cross-filter & drillthrough

- **Left click** on a value or chart column of a row (table, mega table, bars, waterfall) or on the head of the tile sets the Power BI selection of that row — with all source rows of the account (e.g. every month). Subtotals select the leaves below them, formula rows the leaves of their operands. A second click or a click on empty space clears the selection.
- **Cross-filter:** the selection filters the rest of the report page; the page's drillthrough buttons become live with exactly this context. If another visual only marks a part of the data (highlighting) instead, see “Marks from other visuals” below.
- **Right click** on a row, tree card, Sankey node, micro card or the big tile opens the native context menu with the page's drillthrough targets; in the tile view “↗ Drill” does selection and menu in one go.
- The marking sits only on the chosen element (pale accent wash and a 2 px underline); other rows are not dimmed. At most 2,000 source rows are selected per node; where the cap applies, the tooltip says so.
- A row's name folds, the chevron folds, a click on a tree card or a Sankey node opens the tile — selection runs through the value and chart columns. Switch it off under Style → *Selection & context menu active*; exports and subscriptions have no interaction.

1. **Target page:** create a new page (e.g. “Account detail”) and drag exactly the column bound as *Account ID (key)* into *Visualizations → Drill through* — without an account ID, the first level column (L1).
2. **Button:** on the source page *Insert → Buttons → Blank*, then *Action → On*, *Type = Drill through*, *Destination = Account detail*.
3. **Use it:** click a value column in the visual — the button becomes active. Alternatively right-click, or “↗ Drill” in the tile view.

### Marks from other visuals (cross-highlight, 1.7)

Since 1.7 the visual understands *highlighting*. If a reader clicks an element in another visual (bar, card, slicer visual), Power BI sends the unfiltered query together with the marked share:

- **Sankey:** shows the selection within the total — the whole gray, the marked part as colored inner bands, “923 of 1 685” at the nodes, a note in the footer (chapter 06).
- **All other views** (table, mega table, bars, waterfall, tree, tile view) behave **as if filtered**: rows without a marked value disappear; period window, scales, % of revenue, Δ, materiality and ⚡ calculate on the selection; there is no footer.
- **Note for authors:** The default interaction of other visuals on the P&L thus becomes *highlight* instead of filter. Outside the Sankey the reader sees the same as before, existing reports need no change. Anyone who explicitly wants *filtering* — in the Sankey too — switches it in Power BI Desktop under Format → *Edit interactions* on the triggering visual via the filter icon of the P&L.
- A click in the P&L itself creates no mark in the P&L under Power BI behavior; its selection (see above) stays untouched. Without a mark every report renders unchanged; export and subscriptions print the filter picture or the Sankey with its footer.

![Sankey with cross-highlight](../assets/docs/pnl/p16-sankey-hl-en.webp)

*Another visual highlights July: the Sankey shows the highlighted part in colour inside the grey total.*

### Bookmarks

All toolbar states are saved in the report and bookmarkable: view, column preset and value columns, Δ reference, unit, density, options, period blocks, collapsed rows and open sparklines, root, folding, card chart, status and zoom of the tree (the Sankey shares root, folding and zoom), the reader view of the mega table and the state of ⚡ Only exceptions (switch, thresholds, reference, direction, mode). A bookmark with a foreign state acts immediately. A default changed in the format pane wins only for the changed setting; the reader's other choices stay. A bookmark with a selection restores the filter through Power BI; the marking inside the visual is not redrawn, and a bookmark without a selection removes it. If a bookmark points to a view that is no longer offered, the first offered one appears (chapter 08). Bookmarks store no formatting properties, so they do not switch the fixed report month from the format pane. For bookmarks per month use the Report month role with a separate slicer, see [Report month (1.9)](#reportmonth).

### Tooltips

In table, mega table, bars and waterfall, rows, cells, bars, pins and cascades show a tooltip with the row name, the bound scenarios of the block (with unit), the variance per reference in absolute and percent (margins in %p), the materiality note, the comment and, where it applies, the selection cap. In light mode it is the native Power BI tooltip, in dark mode a dark box of its own. The value driver tree uses its hover detail view and SVG titles; in the Sankey the hover shows the IBCS detail panel, and the tooltip names value, share and Δ to the reference.

### Keyboard

Toolbar buttons and the expand/collapse controls of the rows are reachable with `Tab`; `Enter` or `Space` triggers them or folds and unfolds. The focus shows as a ring — on re-drawn rows of long mega tables too. Since 1.11 it stays on the same control after the redraw when you fold a row with the keyboard or press a toolbar button. In the start hub the digits 1–4 open the four tiles, ‹ › and the arrow keys page the tour, Esc goes back one level or closes the overlay.

## 10 · Known deviations from the IBCS sheets

The visual rebuilds the reference sheets as closely as possible but deliberately does not reproduce their inconsistencies and misprints. Four deviations are documented (in full in [SPEC-MEGATABLE.md](https://github.com/Losveratos/PowerBI-Kitchen-/blob/main/pnlByDatenWG/SPEC-MEGATABLE.md), section “Bewusst offen / Abweichungen”):

1. **T01A/B — decimal in the YTD block:** the original's YTD ΔPY column prints one decimal (+431.0) while the other columns are integers. That is an inconsistency of the reference; the visual has one decimal rule per table and prints uniformly (+431).
2. **T02F — early capping:** the original caps Δ% pins already at a jump of 1.35×. The visual's Tukey automatic (Q3 + 4 × IQR) does not cap there — any rule that would hit T02F would wrongly cap in T02A. Since 1.8.4 the factor can be set (chapter 08, “Outlier threshold (× IQR)”).
3. **T03A — misprints of the sheets:** the original prints the ΔPL value (+162.5) by mistake in ΔPY of the group result; the visual calculates correctly (+186.2). The same goes for the financial-income pin in T04C/E (the visual draws −9.59 with the correct sign) and the operating result in 12H.
4. **12A — arrowheads:** multiple arrowheads on capped values (+983 →→→) are a single arrowhead in the visual; the value stands at the element as a number anyway.

Independently of these, the teal coloring is a deliberate, documented deviation (chapter 01). Also outside the IBCS notation, but not a deviation from a sheet, is the Sankey view (chapter 06).

## 11 · Troubleshooting

### Buttons seem “dead”.

Since 1.0.1 buttons without effect are dimmed and the tooltip says why — for example the Δ reference under the full preset. A template only acts in the *Table* view.

### The ΔPL columns stay empty.

The PL role is not bound — the format pane then hides the ΔPL switches. An FC minuend needs the FC role, PL as minuend the PL role.

### The thresholds do not color anything.

Thresholds apply in **display units**, i.e. after k/m scaling. The defaults −20 / −220 mean thousands and since 1.5.1 are converted at m and b scaling (−0.02 / −0.22 m); a value you set applies as typed, so −20 then means −20 million. They also need a Δ number column.

### Δ% shows “n.a.”.

Intended since 1.8.4: if the reference is 0 or the value crosses zero (value and reference with different signs), a percentage would mislead (−15 → +69.6 read +564 %). Δ and its color stay. Cost rows with negative values on both sides keep their Δ%. With ⚡ and a percentage threshold such a row counts as an exception.

### The column head says “ΔPY ×5”.

A scaling indicator following IBCS 2.0 / ISO 24896: in 12A, 12G and 12H the Δ bars are drawn on the scale of the value cascades; if they would be too small there, the visual magnifies them by a round factor and names it in the head and in the scale note above the table. The same applies in the bars and waterfall views. To scale several tabs alike, set both scale minimum-maximums (chapter 08).

### Since 1.5 the month bars look much shorter.

Intended: month, YTD and FY share one scale per unit; up to 1.4 every block had its own, without a note. Small monthly variances are now as short as they are relative to YTD.

### Toolbar and legend take too much space in a small tile.

Switch on Display & toolbar → Control bars collapsible (☰) (since 1.5). Folded, one slim row remains; readers unfold with ☰.

### Picked the same template again — nothing happens.

A native dropdown cannot report the entry that is already selected. Since 1.3 a click on the active tile in the template gallery (start hub or ☰ Start) applies the template again; if switches deviate, “↺ Back to template” next to the dropdown restores the template state.

### A start hub appears instead of the demo statement.

The default for authors since 1.3 (chapter 03); the demo statement sits behind “Show demo”. To see it directly, set Empty state → *While fields are missing* to “Demo statement (Smart Start)”. Readers and exports never see the hub.

### Do readers see “☰ Start” or “↺ Back to template”?

No. ☰ Start, the template picker and ↺ appear in edit mode only; readers, export and subscriptions never see them.

### The template dropdown is missing from the toolbar.

It appears only in edit mode and in the *Table* view. Check the switch Display & toolbar → *Template picker in edit mode*.

### Column category bound, but no blocks.

Since 1.11 the mega table needs the switch Mega table → *Column category: one block per value*; without it the field is ignored (note below the table in edit mode). The classic table, i.e. template “Off”, always shows the blocks. Bars and waterfall ignore the field ([chapter 07](#tabletypes)).

### Since 1.11 a row with row type “davon” is missing from its total.

Intended: since 1.11 `davon` is a token, so the row counts as a part of its parent and goes into no total. Up to 1.10 it was an ordinary account row. If it should count, give it another row type such as `Account` ([chapter 07](#tabletypes)).

### Export/PDF looks different from the screen.

Intended: the export prints without the toolbar and fully expanded (switch *Export: expand all rows*), without virtualization and without the author note “Scale fixed” below the table; in the mega table the scale note names a fixed scale.

### All values are empty.

The grouping fields are set to “Summarize” instead of “Don't summarize”.

### The forecast is missing, the tile shows −100 % in the last months.

The actuals measure returns `0` instead of blank for months without postings (typically `+ 0` or `COALESCE`). Since 1.7.1 the visual treats trailing months in which the actual is 0 in every row and the forecast carries a value as not posted and shows the forecast there; in edit mode the footer names the months. The cleaner fix is in the model: let the actuals measure return `BLANK()` for months nobody has posted.

### The FY columns are many times too large.

The FY measure is defined as `SUM` instead of `MAX` (or `AVERAGE`); the full-year value repeats on every month row.

### The months are in the wrong order.

The period label is not readable or it is a fiscal year — set Columns & mega table → Table → *Period sort order* to “Data order (fiscal year)”.

### The FC template shows December or August instead of November.

December: since 1.9 the FC templates set the report month to “Last month of the analysed scenario”, and the forecast runs to December. For the sheet’s month choose “Fixed month” under Columns & mega table → Table → *Report month* or bind the Report month role. August: the template was applied before 1.9 (the report month is at its default) so apply it again. Or the FC measure has no values after August, so check the measure. If the month is right but the _YTD total is too small, the FC measure returns the forecast only and not AC&FC ([chapter 05](#reportmonth)).

### A bookmark does not change the report month.

Bookmarks store filters, slicers and visibility, but no formatting properties, so a fixed report month from the format pane stays put. Bind the *Report month* role to a month table of its own with a slicer; the bookmark then stores the slicer selection. Your subtitle names the month with `{month}` ([chapter 05](#reportmonth)).

### After T01D the table shows only 0 and 1.

T01D sets *Decimals (values)* to 0 when applied, as every template writes its decimals; the sheet works in whole thousands. For values in millions, set the decimals again after applying the template ([chapter 05](#reportmonth)).

### The ROI tree does not fill the tile.

*Cards fill the tile* is off, for instance because the 11A template was applied before 1.10: click the template again or set the switch under Columns & mega table → Value driver tree. In narrow tiles the tree deliberately stays compact so that no year is shortened ([chapter 07](#roi11a)).

### The ellipse around ROI@2026 is missing.

*Highlight style* must be an ellipse or band and ellipse. The address only hits a printed number: if an FC column stands in front of the PL outline, the card prints the FC number, then write `ROI@2026` or `ROI@2026@FC`. Without *Label every period on the cards* month cards carry only the first, last and extreme values ([chapter 07](#roi11a)).

### A row shows “·” or “⚠ cycle”.

“·”: the reference name in the formula is not unique, or the scenario has no data. “⚠ cycle”: a circular reference in the formula definition or in parent-child.

### “Not assigned” appears red with ⚠.

A parent or level path points nowhere. This is an intended data-quality signal: the visual never swallows accounts.

### Costs show as favorable although they are above plan.

The cost row carries sign convention `-1` *and* variance invert = `true` — the two mechanisms cancel each other out. With `-1`, do not flip the variance color as well (chapter 05).

### Is the Sankey IBCS-compliant?

No, deliberately not. The Sankey (since 1.6) is a flow view outside the IBCS notation; the footer says so, and the tile view that a click inside it opens stays IBCS. It is useful for the conversation about structure: where does the revenue flow, how much of it remains as profit, which cost blocks consume it. For plan-actual comparisons, variance analysis and the monthly report, table, mega table, bars and waterfall are the right choice. If your reporting policy allows only IBCS, switch the Sankey off (next question).

### How do I hide a view from readers?

Format pane → Display & toolbar → the five switches *View: offer table / bars / waterfall / driver tree / Sankey* (default all on); details and property names in chapter 08. A switched-off view loses its button. If only one view is left, the whole view group disappears — that is how you pin a report to exactly one view. If a stored state or a bookmark points to a switched-off view, the first offered one appears silently; the stored state is not overwritten. The group itself is hidden by *Group: view*.

### A gray band “Other” appears in the Sankey.

The numbers of a node do not add up in its parts, for example because a total node carries a value of its own or a formula contains a constant. The band makes the gap visible instead of hiding it; with consistent data it never appears.

### Can I show a balance sheet?

Yes, since 1.7. Deliver the balance-sheet items as **month-end balances** and mark them in the *row type* with the token `stock` (`Account stock`) — or, if the account dimension has no row-type column, choose format pane → *Stocks & flows* → “Every row a stock (balance sheet)”. The template **T05A · Balance sheet** (gallery group “Balance sheet & cash flow”) sets the layout and, without tokens, the switch too; for the bridge from opening to closing balance there is T05B. Details: chapter 05 (“Stocks & flows”) and chapter 07.

### The YTD or FY figures of my balance sheet are many times too large.

The stocks are summed over the months like flows. Set the token `stock` or `opening` in the row type or choose *Stocks & flows* → “Every row a stock (balance sheet)”. A stock measure that already accumulates is wrong as well: deliver month-end balances.

### Below the table it says “Stocks and flows mixed”.

Edit mode only: a formula or total mixes stocks and flows without a token fixing the kind. A formula follows its first operand, a mixed total stays a flow. Fix the kind with `stock` or `flow` in the row type.

### Why does nothing disappear when I choose “hide”?

⊘ hides *quiet detail rows*: accounts and groups that show no children (leaf or collapsed, below the top level) and carry no exception in themselves or beneath them. Since 1.7 **collapsed groups with no exception beneath them** disappear too — on the default expand level, nothing used to drop out. Always staying are subtotals, open groups as a total row, and result, formula, margin and separator rows. If nothing disappears anyway: the mode is still ⬚ gray, the threshold is so low that every row is an exception (default 5 %), the group is missing because no PY, PL or FC is bound, or you are in the tile view, which has no ⚡.

### When I click in another visual, the Sankey turns gray.

Intended (cross-highlight, since 1.7): the Sankey shows the mark within the total — the whole gray, the marked part colored, “… 923 of 1 685 …” in the footer. All other views behave as if filtered. If the Sankey should filter too, switch the interaction in Power BI Desktop under Format → *Edit interactions* on the triggering visual to the filter icon (chapter 09).

## 12 · Version note 1.13.0.0

This documentation describes **version 1.13.0.0** of 22 December 2026 (GUID `pnlByDatenWG3F9A7D2C51E64B08A1C4E7F0B92D6358`). The visual is not listed in Microsoft AppSource and therefore not certified by Microsoft. Field roles, property names and the saved toolbar state are stable since 1.0; every new setting is off by default or behaves as before. Changed defaults since 1.2: in edit mode without fields the start hub appears instead of the demo statement (1.3); since 1.5 scaling following IBCS 2.0 / ISO 24896 is the default, so existing reports change their picture.

- **1.13.0.0 · Formulas with blank accounts, FY outlook, losses in % of revenue:** In formulas with + and − an account without a value counts as 0, as in a subtotal; an account posted in February only no longer takes January and March out of the EBIT. With a column category the FY outlook adds up over the categories. “% of revenue” carries the sign: an EBIT of −200 on revenue of 1,000 reads −20 %, cost rows with sign convention −1 stay positive. A known account that is missing in a category or after a slicer counts as blank instead of an error. Rebookings that leave the total unchanged show up at once. A click on a total filters only the accounts it consists of. No new setting, no new role.
- **1.12.0.0 · Hint without sign convention, empty state for readers:** If the field *Sign convention (±1)* is not bound, edit mode shows a slim strip above the title: every row then counts as revenue, cost rows need the field. “Open 🚀 Get started” jumps to the checklist in the start hub, ✕ hides the strip for this visual. Readers, export and subscriptions never see it, and the colouring stays the same. If the required fields are bound and the selection returns no row, reading and edit mode show “No data for the current selection” instead of the start hub or the landing card; your own empty-state text still wins. No new setting, no new role. With a bound sign convention and with data, existing reports render as in 1.11.
- **1.11.0.0 · Table types, neutral variances, black-and-white print, comments in the report:** of-which rows (row-type token `davon` or *Of-which rows*), *Top N with rest*, *Column category: one block per value* in the mega table, neutral variances (token `neutral` or *Neutral variances (rows)*, with their own color), the *Black-and-white print* preset with cross-hatching, the *Comments* card with comment mode, *Source*, *Data status* and *Adjustment note* in the title block, the placeholders `{month}`, `{mon}`, `{ytd}` and `{year}` in the title texts, and focus that stays on its control after a redraw. The description of blue / orange is corrected (not distinguishable in black-and-white print). No new role. Without the new settings and tokens existing reports render as in 1.10; only a row whose row type already reads “davon” is now an of-which row.
- **1.10.0.0 · ROI tree 11A, ellipse on a value, scale from a measure:** *Cards fill the tile* (off by default, the 11A template switches it on), addresses `Row@Period[@Scenario]` in *Highlight rows* and *Ellipse around* for the tree and the mega table, the roles *Scale maximum* and *Variance scale maximum*, *Scale maximum-minimum (values)* and scale values in the DOM (`<g data-icd="scale">`). Includes the report month from 1.9.0.0. Without the new settings and roles existing reports render as in 1.8.5, except for two notation fixes in the tree (number above the higher of column and PL outline, scenario tags AC · FC · PL inside the card) and the rings that an existing highlight with an ellipse now also draws in the tree. An address with “@” that hit nothing so far now highlights its row.
- **1.9.0.0 · Report month (not released on its own, included in 1.10.0.0):** the month of the month block, the end of the _YTD window and the “_Nov” marker are selectable (last month with AC data as the default, last month of the analysed scenario, last month of the period, fixed month), plus the *Report month* role for a separate slicer. The FC templates set the last month of the analysed scenario when applied. Without the setting and the role existing reports render as in 1.8.5.
- **1.8.5.0 · Frozen column header:** When the classic table is wider than the tile, the frozen column header sits exactly over its columns again, unscrolled and while scrolling sideways (up to 1.8.4 it was squeezed and moved up to 134 px to the left). With more than 300 rows the header also follows the column widths of the row window currently shown.
- **1.8.4.0 · Notation fixes:** Δ% “n.a.” at a sign change and at reference 0 (cost rows with negative values on both sides keep their Δ%), threshold red and ⚡ on the printed value, capped pins keep their head (new: “Outlier arrows for pins” and “Outlier threshold (× IQR)”), FY head AC&FC of the classic table hatched as in sheet 12G, flat lists without spacer rows, “Use the whole tile” as a checked search without overflow with a lower limit for the chart columns, rounded zero without a sign in every template (the option's default stays “Keep the sign”), numbers follow a language change of the host at runtime. With the defaults a report renders as in 1.8.3, apart from these fixes.
- **1.8.3.0 · Sheet notation 11A, 12G, 12H:** margin values in italics in the value cascade (12G); in the ROI tree with every period labelled the same decimals on each card, a line between actual and plan, negative actuals middle gray, plan periods light; “Notation as in the reference sheet” with the heads “YTD / Year” and “PL 2026” and whole 12G margins.
- **1.8.2.0 · Sheet options and faster highlighting:** an ellipse around the Δ number of highlighted rows (12G, 12H, also on the Δ waterfall), the relative change of margins in the Δ% field (T03), the margin Δ at the axis can be switched off (T04); Δ% of a margin with a negative reference now carries the right sign (since 1.8.4 “n.a.” at a change of sign); highlighting from other visuals about twice as fast.
- **1.8.1.0 · ROI tree as in the sheet 11A:** division drawn as “:”, a shared operand (net sales) as one card with two edges, gallery preview as a DuPont tree with the sheet's numbers.
- **1.8.0.0 · IBCS sheets T01C, T01D, T02D and 11A:** new templates T01C, T01D, T02D and the gallery preset ROI tree 11A (value driver tree over years, every period labelled); total row over several roots; sort by Δ% and the block order of the sheets; number format factor or amount for KPI rows; years as the period; margin Δ in pp or %p, Δ% decimals as in the sheet, rounded zero with or without sign; list of sheet errors on the versions of 17/18 November 2026. Without the new switches a report renders as in 1.7.1; a value that rounds to zero now prints without a sign in every view.
- **1.7.1.0 · Tile zoom to scale:** variances in their own zone with one scale for every Δ and no minimum height, scaling indicator “ΔPL ×n” on the zone label; stock rows in the tile as stands (total column = stand at the end, Δ per month not cumulated); an actuals measure that returns 0 instead of blank for unposted months no longer hides the forecast (trailing months with AC 0 in every row and a forecast count as not posted, hint in edit mode).
- **1.7.0.0 · Stock & flow, exceptions only, fill the tile, toolbar colours, cross-highlight in the Sankey:** row-type tokens `stock`/`opening` and the format card “Stock & flow” — balances are not summed in YTD and FY but shown as the balance at the reporting date (FY = forecast closing balance), Δ compares balances of the same date; new templates **T05A Balance sheet** and **T05B Cash flow** in the gallery group “Balance sheet & cash flow”, sample data `demoData/bilanz-*.csv`, `cashflow-*.csv`. Toolbar group **⚡ Exceptions only**: only rows with |Δ%| ≥ threshold (or |Δ| ≥ absolute) against PY/PL/FC keep their colour, direction ▲/▼/▲▼, the rest grey or hidden — hiding works in every view (cascades merge quiet steps into “others (n)”, the tree folds quiet branches into “+n”, the Sankey bundles quiet streams), bookmarkable, format card “Exceptions”. Format card **Toolbar colours** (empty = automatic). Switch **Area → Use the whole tile**: narrow margins, compact toolbar, tables scale to the tile height, tree and Sankey fill the tile. **Cross-highlight**: selections made in other visuals are shown only by the Sankey as the coloured part inside the grey whole; all other views behave as filtered.
- **1.6.0.0 · Sankey view and “offer views”:** fifth view “Sankey” — the P&L as a flow from left to right on the driver-tree graph (profit strand in the favourable colour, costs branching off unfavourably, band height proportional to AC YTD), with tile zoom, hover panel, context menu and branch collapsing as in the tree; deliberately outside IBCS notation (the footer says so). New under Display & Toolbar: five switches deciding which views readers are offered (table, tree, bars, waterfall, Sankey); if a saved state points at a disabled view, the first offered view appears silently. Hub tour card 8 “Sankey”, four languages, dark mode and high contrast (patterns instead of colour).
- **1.5.3.0 · column header on a scaled stage:** in a Fabric App (stage scaled with a CSS transform) the sticky column header sat too low by the stage factor and covered rows; the visual now measures in layout pixels. In low tiles the footnotes only stick while rows stay visible; the IBCS notation line spans all footnote columns. Nothing changes in Power BI.
- **1.5.2.0 · cosmetic remaining points:** the IBCS notation line stays inside the tile with a comment block; trademark note “IBCS Institute”; 12G headline “(forecast)”; 12G YTD numbers before the bar when they do not fit inside; tooltip “pp”; blocks and one-child groups sorted in the same direction as the rows (T02E/T02F); Δ waterfall connectors interrupted at numbers; a Δ that rounds to zero keeps its sign (“+0.00”).
- **1.5.1.0 — remaining points of the scale measurement:** no factor between period blocks any more, scaling indicator ×n only for Δ against the value cascade (one factor per table); headline with the driver's Δ including its effect in words (“higher costs”) and the unit “m EUR”; margin rows without Δ %, Δ in pp with the Δ% decimals; threshold defaults converted at m scaling; spacer row after every element of the top level, single-child groups without a repeated subtotal; comment footnotes in several columns and always visible; Δ bars with minuend PL outlined in red / green; readable YTD numbers in 12G; true minus sign “−”.
- **1.5.0.0 — scaling following IBCS 2.0 / ISO 24896 as the default:** one Δ scale across all period blocks, Δ on the scale of the value cascades, outlier zone with break mark and triangle, scale note above the table; the same rule in the bars, waterfall and tree views (hover magnifier marked as its own scale); auto headline as a full sentence; Δ % with one decimal in every template; collapsible control bars (☰, default off); the footnote names IBCS 2.0 (ISO 24896).
- **1.4.2.0 — fix:** P&L order in level mode with a sort column; generated intermediate levels inherit the smallest sort of their children, formula rows are back in place.
- **1.4.1.0 — family hub:** one look with the sister visual ChartKitchen — bottom bar with HD · Full HD · UHD and “📖 Open docs”, “← Back” as a pill, get started in teal across the full width, gallery groups as an eyebrow; preset names HD · Full HD · UHD in the format pane too; calm landing card for readers and exports without data.
- **1.4.0.0 — hub polish for controllers:** template gallery by purpose (four groups, finance titles, benefit line), “🚀 Get started” checklist, field guide with all 20 roles and two premises, font-size bar and docs button on every hub page, “← Back” everywhere, ☰ Start as the first toolbar element.
- **1.3.0.0 — start hub:** four buttons instead of the demo table (tour, templates, demo, fields), ☰ Start as an overlay above the P&L, re-apply a template, “↺ Back to template”.
- **1.2.0.0 — ease of use:** combine value columns freely (preset “Own selection”, toolbar group value columns, also in the mega table), template picker in the toolbar, template group first in the format pane, empty state with field guide, field list in the familiar order, bars view like ChartKitchen (overlapping, triangles), column category.
- **1.1.0.0:** 12G, 12H and the headline slot, scale sync, blue/orange, virtualization of long mega tables; finance craft from ChartKitchen (tooltips, sum-safe rounding, parentheses, billions, house terms, auto message, footers, highlight, materiality, reader scenario, empty state, keyboard); block kinds month · YTD · FY.
- **1.0.1.0:** toolbar buttons act in every view, locked buttons with tooltip, format-pane defaults win after a change, echo guard for the toolbar state.
- **1.0.0.0:** mega table (T01–T04, 12A), four languages, Smart Start, dark mode, format pane with visibility rules.
- **0.17.0.0:** selection, cross-filtering and the native context menu with drillthrough.

The complete version history is in the [CHANGELOG](https://github.com/Losveratos/PowerBI-Kitchen-/blob/main/pnlByDatenWG/CHANGELOG.md) (German).

**P&L Statement byDatenWG** · Version 1.13.0.0

Sister visual: [ChartKitchen byDatenWG – documentation](../chartkitchen-doku_en.html) · For IT & admins: [Security & deployment](../visuals-sicherheit_en.html)

Contact: Michael Tenner · [michael.tenner84@gmail.com](mailto:michael.tenner84@gmail.com)

Quick start: [pnl-schnellstart_en.html](../pnl-schnellstart_en.html) · Download: [.pbiviz 1.13.0.0](https://raw.githubusercontent.com/Losveratos/PowerBI-Kitchen-/main/pnlByDatenWG/dist/pnlByDatenWG3F9A7D2C51E64B08A1C4E7F0B92D6358.1.13.0.0.pbiviz) · Source code and changelog: [pnlByDatenWG in the repository](https://github.com/Losveratos/PowerBI-Kitchen-/tree/main/pnlByDatenWG) · For AI agents: [AGENT-GUIDE](https://github.com/Losveratos/PowerBI-Kitchen-/blob/main/pnlByDatenWG/AGENT-GUIDE.md)

> Notation follows the IBCS® Standards 2.0 (ISO 24896) of the IBCS Association (CC BY-SA 4.0, ibcs.com). Documented deviation: teal replaces the IBCS variance green to stay readable with red–green color-vision deficiency. IBCS® is a registered trademark of the IBCS Institute. This visual is not certified by the IBCS Association and is not affiliated with it.

---

## Other versions of this page

- HTML (authoritative): https://datenwgknowledgekitchen.com/pnl-doku_en.html
- German: [pnl-doku.html](../pnl-doku.html) · [pnl-doku.md](pnl-doku.md)
- Quick start: [pnl-schnellstart_en.html](../pnl-schnellstart_en.html)
- Reference for AI agents (data contract, all format properties): [pnlByDatenWG/AGENT-GUIDE.md](../pnlByDatenWG/AGENT-GUIDE.md)
