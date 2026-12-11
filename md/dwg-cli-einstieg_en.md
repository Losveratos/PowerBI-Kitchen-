# dwg cli in short: sketch once, get the report and the app

> Markdown version of [dwg-cli-einstieg_en.html](../dwg-cli-einstieg_en.html) · https://datenwgknowledgekitchen.com/dwg-cli-einstieg_en.html · generated with scripts/build_md.py — if the two differ, the HTML version prevails.

Short introduction · dwg cli · as of 9 Dec 2026

dwg cli turns one description of your pages into a Power BI report and a Fabric App: with the same measures, the same layout and the same visuals. You sketch in the browser, together with Claude. Everything is checked before it is built.

Power BI report and Fabric App · Measures from the semantic model · 47 templates · Open source, MIT license

## Today every page is built twice

Teams that offer a report and an app build the same page in the report and again in the app. Fabric Apps have no report canvas, so without a tool every page there is hand-written React.

### Without dwg

today

- Build the page in the report, then rebuild it in the app
- Measures and layout drift apart over time
- Alignment through screenshots and emails
- Every change costs twice

### With dwg

one description

- One description of the page, two results
- All numbers come from the measures of the semantic model
- Alignment on the sketch, before anything is built
- Change once, report and app follow

## Three steps from the idea to the finished page

The sketch is not a separate copy. It is the same description, just with a user interface.

**MockupKitchen** · sketch in the browser, demo data

![MockupKitchen: sketch of a report page with two tiles](../talks/dwg-cli/assets/mk-sketch-en.webp)

01 · Sketch

### In the browser, together with Claude

You move tiles and pick templates, Claude edits along. The fields come from your data model.

02 · Check

### Before the build, not after

dwg checks structure and fields against the semantic model. Whatever does not fit is reported in plain language.

03 · Build

### Report and app from the same file

One command writes the pages into the Power BI project, a second one into the Fabric App.

## Same numbers, same picture

The same P&L with variances, once in the Fabric App and once in Power BI. Both pages come from the same description.

**Fabric App** · P&L with variances, demo data (German labels)

![P&L with variances in the Fabric App](../talks/dwg-cli/assets/app-t04b-crop.webp)

**Power BI** · the same page as a report

![The same P&L as a Power BI report](../talks/dwg-cli/assets/pbi-t04b-crop.webp)

### Visuals

ChartKitchen and P&L Statement. The app runs the same code as Power BI.

### Measures

They come from the semantic model. The app does no math of its own.

### Templates

47 pages to start from, from time series to P&L and cash flow.

### Notation

Actual, prior year, plan and variance in one notation, inspired by IBCS.

## Describe once. Deliver twice.

Three ways, depending on how deep you want to go.

### Take a look

tool page

Diagram, outputs after installation and the first use in four steps.

[Go to the dwg cli tool page](../dwg-cli_en.html)

### Try it

two lines

In a Claude Code session, no clone needed:

```
/plugin marketplace add Losveratos/dwg-cli
/plugin install dwg@dwg-cli
```

### See the whole chain

chain

How sketch, check, build and governance fit together.

[Go to the Fabric App toolchain](../fabric-app-werkzeugkette_en.html)

This page is also available as [five slides to click through](../talks/dwg-cli/).

dwg cli is a tool by Daten-WG under the MIT license, version 0.1.1, early preview, and not a product of Microsoft or Anthropic. The visuals are inspired by IBCS, not certified. Microsoft Fabric and Power BI are trademarks of Microsoft, Claude is a trademark of Anthropic, IBCS® is a trademark of the IBCS Association. Fabric Apps are in preview.

---

## Other versions of this page

- HTML (authoritative): https://datenwgknowledgekitchen.com/dwg-cli-einstieg_en.html
- German: [dwg-cli-einstieg.html](../dwg-cli-einstieg.html) · [dwg-cli-einstieg.md](dwg-cli-einstieg.md)
- As slides: https://datenwgknowledgekitchen.com/talks/dwg-cli/
- Tool page: [dwg-cli_en.md](dwg-cli_en.md)
