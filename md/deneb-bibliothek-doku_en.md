# ChartKitchen for Deneb — Guide

> Markdown version of [deneb-bibliothek-doku_en.html](../deneb-bibliothek-doku_en.html) · https://datenwgknowledgekitchen.com/deneb-bibliothek-doku_en.html · generated with scripts/build_md.py — if the two differ, the HTML version prevails.

Tool · Guide

62 business charts as ready-made templates for Power BI. This guide covers the import in Deneb, the data you need, all settings, and the route through MockupKitchen to whole report pages.

For · **Deneb 2.0+** · As of · **2027-01-01** · [Related post](../deneb-bibliothek-post_en.html)

## Contents

1. [What is ChartKitchen for Deneb?](#intro)
2. [Your first chart in Power BI](#start)
3. [Prepare your data](#daten)
4. [Use the gallery](#galerie)
5. [Settings in the code](#code)
6. [Tile size and clicks](#groesse)
7. [All 62 charts and their fields](#typen)
8. [Vega-Lite, Vega, HTML](#formate)
9. [Whole pages with MockupKitchen](#mockup)
10. [Troubleshooting](#hilfe)
11. [Limits and test status](#grenzen)

## 01 · What is ChartKitchen for Deneb?

**ChartKitchen for Deneb** is a collection of 62 business charts for the Power BI visual Deneb. You download a template from the [gallery](../deneb-bibliothek.html?lang=en), import it in Deneb and assign your fields. No coding needed, but the code stays open and editable.

![Gallery with filter bar and preview cards](../doku-assets/deneb/galerie-en.webp)

*The gallery: groups, search, reference, colours and language at the top, one card per chart with preview and fields below.*

- **What you need:** Power BI Desktop and the Deneb visual, version 2.0 or later, from AppSource. If AppSource is blocked in your organisation, your IT has to approve Deneb.
- **What it costs:** nothing, and there is no sign-up.
- **Where your data stays:** Numbers you paste in the gallery stay in your browser. The Deneb template contains no data, only placeholders for your fields.

## 02 · Your first chart in Power BI

1. **Pick a chart.** Click a preview in the [gallery](../deneb-bibliothek.html?lang=en). The dialog shows the chart large.
2. **Adjust and download.** Set title, reference and unit, then “Download Deneb template”. You can still change everything later in Power BI.
3. **Add the visual.** Place a Deneb visual on the page in Power BI Desktop and drag your fields into it.
4. **Import.** Open the Deneb editor, choose “New from template” and load the downloaded file.
5. **Assign.** Deneb asks for a field per placeholder and shows a short description. Confirm, done.

![Imported column chart in Power BI Desktop next to a table](../doku-assets/deneb/import.webp)

*The result in Power BI Desktop. The fields have German names here (actual, forecast, previous year sales), so naming is up to you. Demo data.*

## 03 · Prepare your data

Most charts need one text column and one to four measures. The abbreviations stand for the scenario:

| Field | Meaning | Appearance |
| --- | --- | --- |
| AC | Actual. Empty in future periods. | dark fill |
| FC | Forecast. Only drawn where AC is empty. | hatched |
| PL | Plan as reference | white with outline |
| PY | Previous year as reference | light grey |

### Example measures

```
AC = CALCULATE ( [Sales], Scenario[Scenario] = "AC" )
FC = CALCULATE ( [Sales], Scenario[Scenario] = "FC" )
PL = CALCULATE ( [Sales], Scenario[Scenario] = "PL" )
PY = CALCULATE ( [AC], SAMEPERIODLASTYEAR ( 'Date'[Date] ) )
```

### What matters

- **No forecast?** Assign AC again. The placeholder has to be filled.
- **Order:** It comes from the sort order of the visual. Months and income statement rows need a sort column in the model (“Sort by column”).
- **Totals:** If a name starts with “=”, the row becomes a total, for example `=EBITDA`. The character is not displayed.
- **Income statement tables and the full-year outlook** know more prefixes: “+” income, “-” expense, “=” total, “%” margin. Deneb shows which ones apply next to the field when you assign it.
- **Empty rows:** Power BI removes rows in which every measure is empty. If the chart should calculate a total itself, switch on “Show items with no data” for the field.

## 04 · Use the gallery

The bar at the top filters by group and search term and switches reference, colours and language for all cards. Clicking a preview opens the dialog.

![Dialog with large preview on the left and settings on the right](../doku-assets/deneb/dialog-en.webp)

*The dialog with an income statement. Sizes to test on the left, outputs and settings on the right.*

| Setting | Effect |
| --- | --- |
| Size | Shows the chart from 240 × 120 to 1280 × 720. You can also drag the corner at the bottom right. |
| Title, lines 1 to 3 | Who, what, when. Line 2 is bold. |
| Message | One sentence above the title, for example “Operating result below plan”. |
| Higher values are | Good or bad. Sets the variance colours, which matters for costs. |
| Reference | PY, PL, BU (budget) or none. Changes appearance and labels. Your own data stays when you switch. |
| Axes, headers | Scatter charts and tornado only: the labels of the axes or of the two sides. |
| Unit, decimals | Automatic or fixed. |
| Data | Paste your own numbers from Excel. The first row holds the field names. |

There are three colour pairs for good and bad: teal and red, green and red, blue and orange. The last one is the easiest to tell apart for people with colour vision deficiency.

### Hand in hand with the Chart Builder

In the [Chart Builder](../business-chart-builder.html) you put a chart together and enter numbers. The library turns it into a template that adapts to any tile size.

- **From the builder to the library:** the matching chart is named below the chart types and in the export dialog. One click opens it with your data, titles, reference and unit. The export dialog lists what does not come along, for example highlights and comments.
- **From the library to the builder:** click “Continue in the Chart Builder” at the bottom of the dialog. The button is there for charts the builder also knows.

The data sits in the link after the # and is not sent to a server. Anyone you give the link to also gets the numbers. Very large tables do not fit into a link, paste those directly.

## 05 · Settings in the code

After the import, all settings are at the top of the Deneb editor under `params`. Change what follows `value` and leave the rest of the code alone. The parameter names are German. These exist in every chart:

| Name | Effect | Default |
| --- | --- | --- |
| `ckTitel1` to `ckTitel3` | Title lines. Leave empty to hide a line. | from the gallery |
| `ckBotschaft` | Message above the title | empty |
| `ckHoeherIstBesser` | `false` flips the colours, for example for costs | `true` |
| `ckGut`, `ckSchlecht` | Variance colours for good and bad | `#1E8F9E`, `#D64541` |
| `ckEinheit` | Divisor, for example `1000` or `1000000` | `0` = automatic |
| `ckEinheitZeigen` | Unit suffix on the values | `true` |
| `ckNachkomma` | Fixed number of decimals | `-1` = automatic |
| `ckSchriftfaktor` | Larger or smaller text, for example `1.2` | `1` |

Some charts add their own settings, for example `ckSortierung` (sorting) for bars and tables, `ckSchwelle` (threshold) for the Pareto or `ckStichtag` (status date) for the project plan. You find them in the same place.

## 06 · Tile size and clicks

Every chart calculates its positions from the tile size. The smallest intended tile is 240 × 120 pixels. When space gets tight, title lines, legend and extra tiers drop out first. Labels that would overlap are left out too.

- **Tooltip** and context menu are switched on.
- **Cross-filtering:** Clicking a data point filters the other visuals on the page, and vice versa. Clicking a calculated grand total clears the selection.
- **Many data points:** Selection is set to 250 data points. You can change the limit in the Deneb settings.

## 07 · All 62 charts and their fields

The field names are placeholders. You assign your own columns and measures on import.

### Time (15)

| Chart | What for | Fields |
| --- | --- | --- |
| Columns | Actual and forecast against a reference over time. | Period, AC, FC, PY |
| Columns with Δ and Δ% | Three tiers: Δ% pins, Δ columns on the same scale, actual and plan below. Upper tiers drop out in flat tiles. | Period, AC, FC, PL, PY |
| Columns and line | Actual as columns, reference as a line, one shared scale. | Period, AC, FC, PY |
| Columns, integrated Δ | The variance to the reference sits inside the column in colour. | Period, AC, FC, PL |
| Line | Trend with reference line, suited to many periods. | Period, AC, FC, PY |
| Δ absolute | Only the absolute variance to the reference. | Period, AC, FC, PY |
| Δ in percent | Only the relative variance, outliers are capped and marked. | Period, AC, FC, PY |
| Waterfall over time | Opening balance, movements, closing balance. Names starting with “=” are balances, empty ones are calculated. | Period, AC, FC |
| Z chart | Monthly value, cumulative value and rolling twelve months on one scale. The rolling line needs twelve months with previous year or more than twelve months of actuals. | Period, AC, FC, PY |
| Forecast with range | Actual, forecast and a range from lower to upper bound. | Period, AC, FC, Lower bound, Upper bound |
| Columns with Δ, Δ% and full year | Three tiers by month, on the right the full year from actual and forecast on its own scale. The blue band marks the same value in both panels. | Period, AC, FC, PL |
| Columns with bridge to full year | From the reference through the variance of each month to the full year of actual and forecast. One scale throughout. If variances are too small for it, the bridge is enlarged, the factor is stated and the totals show a visible break. | Period, AC, FC, PL, PY |
| Columns with cumulative lines | Monthly columns with cumulative actual, forecast and plan and the rolling twelve months (R12) on one scale. On the right the gap today and at year end. Only periods with both sides are compared, the rest of the reference is dashed. | Period, AC, FC, PL, PY |
| Balance with inflow and outflow | Balance as a line, inflow above and outflow below the zero line, net change on top. One scale throughout, scenario per period. | Period, Block, Scenario, Inflow, Outflow, Closing balance |
| Index lines | Every line starts at 100 so that series of different size can be compared. Key lines are highlighted, the gap to the base is shown at the end. Lines whose first value is not positive are only counted. | Period, Block, Series, Value |

### Structure (21)

| Chart | What for | Fields |
| --- | --- | --- |
| Bars | Actual against a reference by category. What does not fit is summed up as Others. | Category, AC, PY |
| Bars with Δ and Δ% | Actual and plan, with Δ on the same scale and Δ% as pins. | Category, AC, PL, PY |
| Bullet | Actual as a bar, target as a marker, previous year as background. | Category, AC, PL, PY |
| Dot plot | Two scenarios as dots with the variance in between. | Category, AC, PY |
| Tornado | Two measures left and right of a centre axis, same scale. | Category, Left, Right |
| Pareto | Sorted descending, with the cumulative share and the 80% threshold. | Category, AC |
| P&L waterfall | Calculation scheme from top to bottom. Deliver costs as negatives, start total rows with “=”. | Category, AC |
| P&L waterfall with Δ and Δ% | P&L waterfall with Δ on the same scale and Δ% as pins. | Category, AC, PL |
| P&L waterfall, integrated Δ | The variance to plan sits right inside the waterfall bar. | Category, AC, PL |
| Variance bridge | From the reference to the actual, one step per category. | Category, AC, PL |
| Table with Δ bars | Numbers per scenario, Δ as bars, Δ% as pins, total row. | Category, AC, PL, PY |
| Grouped table | Two levels with subtotals. If height runs out, the groups remain. | Group, Category, AC, PL |
| Slope chart | Reference left, actual right, one line per category. Labels avoid each other. | Category, AC, PY |
| Bars with remainder and total | Actual in front of the reference, Δ and Δ%, separator lines, remainder at the bottom and a total row. Sort by value, Δ or Δ%. | Category, AC, PL |
| Bars with variance bridge | From the reference total through one step per row to the actual total, with actual against reference and Δ%. Everything on one scale. | Category, AC, PY, PL |
| P&L with two waterfalls | Reference and actual (or plan) as waterfalls side by side, Δ on the same scale, Δ% as pins. Expenses with “-” in front of the name. | Category, AC, PY |
| P&L full-year outlook | Year to date and forecast for the rest stacked in one waterfall, next to the previous year, Δ and Δ%. | Category, AC, FC, PY |
| Two-block table | Month on the left, year to date on the right, row names in the middle. Numbers per scenario with Δ and Δ%, subtotals, red beyond an adjustable threshold. | Group, Category, AC, PL, PY, AC YTD, PL YTD, PY YTD |
| Two-block table with Δ bars | Month on the left, year to date on the right, row names in the middle. Δ as bars and Δ% as pins, on the same scale in both blocks. | Group, Category, AC, PL, AC YTD, PL YTD |
| P&L table | P&L as a table of numbers with calculation signs, several scenarios, Δ and Δ%. Empty totals and margins are calculated. | Category, AC, PL, PY |
| P&L table with Δ waterfall | Numbers per scenario, with Δ as a waterfall or as bars and Δ% as pins. Higher costs run to the left and are red. | Category, AC, PL |

### Series (13)

| Chart | What for | Fields |
| --- | --- | --- |
| Stacked columns | Composition over time. From eight series on, the rest becomes Others. | Period, Series, AC |
| Stacked bars | Composition by category, optionally as shares (ckAnteil). | Period, Series, AC |
| Marimekko | Width = size of the category, height = share of the series. | Period, Series, AC |
| Heatmap | Values as colour depth. Diverging around zero when negatives exist. | Period, Series, AC |
| Small multiples | One panel per series, all on the same scale. | Period, Series, AC, FC, PY |
| Sparkline table | Trend per row on one shared scale with total and variance. ckGleicheSkala = false gives every row its own. | Period, Series, AC, FC, PY |
| Stacked columns with scenarios | Composition across actual, forecast and plan. Brackets show differences, ckAnteil turns columns into 100 percent. | Period, Series, AC, FC, PL |
| Stacked columns with breakdowns | Development by one breakdown, on the right the same total by further breakdowns on the same scale. | View, Period, Series, AC, FC, PL |
| Stacked bars with subtotals | Sorted rows per group, remainder rows in italics, subtotals as numbers with their share of the total. | Group, Category, Series, AC |
| Share bars with totals | 100 percent bars per row with totals as separate bars on the right. ckSortierung: summe, serie or daten. | Category, Series, AC |
| Horizontal Marimekko | Row height = total, width = share of the series. Total and share on the right. Very thin rows become Others. Negative values count in the total (*) but get no area. | Category, Series, AC |
| Stacked areas | Composition over many periods with a total line. Forecast is hatched. Negative values count in the total (*) but get no area. | Period, Series, AC, FC |
| Small multiples with average | All tiles on one scale plus the average and, when space runs out, the rest. An outlier gets a larger tile. ckAnsicht shows wert (value), absolut (Δ⌀) or prozent (Δ⌀ %). | Period, Series, AC, PL |

### KPI (4)

| Chart | What for | Fields |
| --- | --- | --- |
| KPI card | Large number with variance to plan and previous year. Stacks or sits side by side depending on the tile. | AC, PL, PY |
| KPI with comparison bars | Actual, plan and previous year as bars on one scale with their variances. | AC, PL, PY |
| KPI with trend | Latest actual in large type, trend with reference marks below. Optionally cumulative (ckKumuliert). | Period, AC, FC, PL |
| KPI status list | KPIs with their own unit per row, comparable by Δ%. Shape and colour show the status, no traffic lights. | KPI, AC, PL |

### More (9)

| Chart | What for | Fields |
| --- | --- | --- |
| Scatter with bubbles | Two measures against each other, size as the third. Averages dashed, names only where they fit. | Category, X value, Y value, Size |
| Box plot | Distribution by category: median, quartiles, whiskers up to 1.5 IQR, outliers. Needs individual records. | Category, Record, Value |
| Project plan (Gantt) | Phases, tasks, milestones and progress with a status date. Overdue tasks have a red outline. | Phase, Task, Start, End, Progress |
| KPI tree | Total, groups and categories as a tree with variances. The lowest level drops out when space runs short. | Group, Category, AC, PL |
| Driver tree over the years | One card with a time series per measure, connected by operators, e.g. return = margin × turnover. Same unit, same scale. | KPI, Parent, Operator, Unit, Period, AC, PL |
| Portfolio bubbles | Units by two measures, size as area with its value, colour by group. Groups named AC, PY, PL or FC use that notation and a line runs from PY (else PL or BU) to AC (else FC). | Unit, Group or scenario, X value, Y value, Size |
| Market matrix with segments | One bubble chart per panel on shared axes. The circle is the whole, the segment your part, the outline the total of the panel. | Panel, Unit, X value, Y value, Size, Part |
| Dense scatter in panels | Hundreds of items per panel, e.g. products by variance to previous year and plan. Axes cross at zero, names only for the largest or for a selection. | Panel, Unit, Group or scenario, X value, Y value, Size |
| Time path with ratio rays | Two measures per point in time, joined to one path per series. Rays through the origin mark equal ratios, arrows show the change of one path on request. | Series, Year, X value, Y value |

## 08 · Vega-Lite, Vega, HTML

Next to the Deneb template, the gallery dialog offers four more buttons:

| Output | What for | Status |
| --- | --- | --- |
| Vega-Lite | Anything that reads Vega-Lite 6. The file contains the data from the dialog under `data.values`. | ready |
| Vega | Already compiled, meant for the Microsoft Vega visual. According to the [roadmap](https://roadmap.fabric.microsoft.com/?product=powerbi) its preview is due in the first quarter of 2027. | prepared, cannot be tested there yet |
| HTML | One file for websites, iframes and apps. It runs without network access. | ready |
| Prompt | Describes chart, fields and notation as an instruction for an AI that writes HTML itself. | ready |

### Send data to the HTML file

Two functions are available inside the file:

```
ChartKitchen.setData([
  { "Period": "Jan", "AC": 97, "FC": null, "PY": 90 },
  { "Period": "Feb", "AC": 102, "FC": null, "PY": 95 }
]);
ChartKitchen.setParam("ckTitel2", "Units sold");
```

If the file sits in an iframe, the surrounding page sends the rows like this:

```
iframe.contentWindow.postMessage(
  { type: "chartkitchen-daten", rows: rows }, "*");
```

With `"*"` as the target, whatever page is currently in the iframe receives the data. Use the address of your own site for real data.

## 09 · Whole pages with MockupKitchen

In [MockupKitchen](../mockup-kitchen.html) you combine the charts into a report page. 42 tile types have a Deneb template. The tile then shows the real chart instead of a sketch, with your field names and sample values.

1. **Load a model:** a demo model or the TMDL folder of your own model.
2. **Choose a chart:** double-click a tile and pick a visual.
3. **Switch to Deneb:** click “Deneb” under “Engine” on the right. If Deneb is not listed, there is no template for this tile type yet.
4. **Assign fields:** “Set up” opens the workspace with a large preview and the roles. Required roles are marked with an asterisk.
5. **Export:** “Export for Claude Code”, then “Download everything as ZIP”.
6. **Have it built:** Unpack the ZIP in your Power BI project folder (PBIP) and start Claude Code with the [`mockup-to-powerbi`](https://github.com/Losveratos/PowerBI-Kitchen-/tree/main/.claude/skills/mockup-to-powerbi) skill. It adds the charts to the report as Deneb visuals.

![MockupKitchen with a report page made of Deneb tiles](../doku-assets/deneb/umsetzung-en.webp)

*On the right the switch to Deneb and the Deneb settings: title, colours, unit, background.*

![Export dialog with the file deneb-visuals.json](../doku-assets/deneb/export-en.webp)

*The export contains `deneb-visuals.json` with the finished specification per tile.*

> If a tile is missing a required field, the export tells you which one. The tile then stays a placeholder in the report. Do not rename fields in the finished visual, because the chart reads them by their display name.

For more about the tool, see the [MockupKitchen documentation](../mockupkitchen-doku_en.html).

## 10 · Troubleshooting

### The chart stays empty

Check that every placeholder has a field and that the measures return values on their own, quickest in a table next to it.

### Months are in alphabetical order

In the model, sort the month column by month number, and sort the visual by month in ascending order.

### A total row is missing

Power BI removed it because every measure is empty. Switch on “Show items with no data” for the field or calculate the total in the model.

### The chart breaks after renaming a field

The code reads fields by their name in the visual. Restore the old name or import the template again.

### Variances have the wrong colour

Set `ckHoeherIstBesser` to `false`. In the income statement waterfalls the sign matters: provide costs as negative values.

### Numbers appear in the wrong magnitude

Set `ckEinheit`, for example to `1000000` for millions, and name the unit in title line 2.

## 11 · Limits and test status

- **Tested:** All 62 types were rendered in Power BI Desktop. We checked the import dialog and cross-filtering by hand with two templates.
- **Not tested:** Power BI service, mobile view and PDF export.
- **Fabric Apps:** A Deneb tile from MockupKitchen is still a placeholder there, also in live deploy.
- **MockupKitchen with Deneb:** Small multiples as a tile option and field parameters are not available.
- **Language:** Templates come in German and English. The names of the settings in the code are German in both versions.

Please report bugs, wishes and missing charts as an [issue on GitHub](https://github.com/Losveratos/PowerBI-Kitchen-/issues), ideally with chart and tile size. Source code and ready-made templates are in the [deneb-bibliothek](https://github.com/Losveratos/PowerBI-Kitchen-/tree/main/deneb-bibliothek) folder.

ChartKitchen for Deneb is an independent Daten-WG project. Some concepts of the notation are inspired by IBCS®; the project is not certified and not affiliated with the IBCS Association. Microsoft, Power BI and Fabric are trademarks of Microsoft. Deneb is a project of its own and not part of Daten-WG.

---

## Other versions of this page

- HTML (authoritative): https://datenwgknowledgekitchen.com/deneb-bibliothek-doku_en.html
- German: [deneb-bibliothek-doku.html](../deneb-bibliothek-doku.html) · [deneb-bibliothek-doku.md](deneb-bibliothek-doku.md)
- Gallery: [deneb-bibliothek.html](../deneb-bibliothek.html)
