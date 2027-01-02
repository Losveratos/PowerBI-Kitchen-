# MockupKitchen byDatenWG — Documentation

> Markdown version of [mockupkitchen-doku_en.html](../mockupkitchen-doku_en.html) · https://datenwgknowledgekitchen.com/mockupkitchen-doku_en.html · generated with scripts/build_md.py — if the two differ, the HTML version prevails.

Tool · Documentation

MockupKitchen sketches report pages for Power BI and Fabric Apps before anyone builds: in a workshop, on your own computer, without sign-in and without a server. The sketch becomes a machine-readable spec from which Claude Code builds the report or the dwg cli builds the app.

Version · **0.18.0** · Updated · **2027-01-02** · Runs in the browser

## Contents

1. [What is MockupKitchen?](#intro)
2. [Getting started](#start)
3. [First steps](#first)
4. [Working with MockupKitchen](#ui)
5. [Visuals, fields and model](#visuals)
6. [Template mode: templates as a switch](#templates)
7. [Tables: conditional formatting per column](#tables)
8. [Phone view](#phone)
9. [Export and build](#export)
10. [Live mode with a Power BI project (beta)](#live)
11. [MockupKitchen with Claude (Claude app)](#claude)
12. [Storage and privacy](#privacy)
13. [Limits](#limits)
14. [Keyboard](#keys)

## 01 · What is MockupKitchen?

**MockupKitchen byDatenWG** is not a report generator but a **requirements tool with a defined output**: the workshop decides pages, tiles, fields and decisions, the build is derived from them. Tiles show sketches with sample values in IBCS notation, bound to the fields of your semantic model.

![MockupKitchen with the data model on the left, the report page in the middle and tile settings on the right](../doku-assets/mockupkitchen-overview-en.webp)

*Data model on the left, the page in the middle, settings of the selected tile on the right.*

- **Who it is for:** controlling, business teams and BI teams who want to agree on a report page before it is built.
- **What you get:** `mockup-spec.json` with agent brief, workshop doc, PBIR templates and page images. The `mockup-to-powerbi` skill builds the PBIP report from it, `dwg mockup import` the Fabric App.
- **What it is not:** the sketches are not real visuals and do not compute data.

## 02 · Getting started

| Way | How |
| --- | --- |
| Online | Open [mockup-kitchen.html](../mockup-kitchen.html), ideally on a laptop or desktop with at least 1280 px width. |
| Locally from the repo | In the repo root run `python -m http.server 8022`, then open `http://localhost:8022/mockup-kitchen.html`. Double-clicking the file works too. |
| One file, offline | `python scripts/build_mockup_standalone.py MockupKitchen.html` builds a single HTML file with embedded fonts that runs without a network. |
| With Claude | The Claude app ([chapter 11](#claude)) runs in Claude (claude.ai or Claude Desktop) and can be installed there as a desktop app. |

No sign-in, no build, no requests to third-party servers. Switch the language to DE or EN at the top right.

## 03 · First steps

**New** opens the start dialog (it appears by itself the first time) with four ways:

1. **Continue** with the last saved state or open a project file (`.mockup.json`). Without a saved state the card is called “Open project file”.
2. **New with the assistant:** seven questions (goal, resolution, data, use case, pages, filters, surface), then a preview. “Create” builds the skeleton; Ctrl+Z brings back the previous state.
3. **Straight into the full kitchen:** empty page or sample page, no questions.
4. **Existing project:** read a Power BI report (PBIP) or a Fabric app and bring it up to the DatenWG standards. The original stays as it is.

### Bring an existing project up to the standards

Made for a workshop with a report that already exists: read it, see what differs from the standard and decide item by item.

1. **Choose the folder.** Power BI: the project folder with the `.pbip` file (holding `.Report` in PBIR format and `.SemanticModel`). Fabric app: the folder with `rayfin/rayfin.yml`. The files stay on your computer. In the browser, folder access works only in Chrome and Edge; the Claude app reads the folder itself. If the report only lives in the Fabric workspace, fetch it as a PBIP first (Claude app: bind the workspace and open the report, or `dwg fabric pull`).
2. **Check.** The dialog *Bring up to DatenWG standards* lists the frame (header, navigation, filters, footer, for a Fabric app the burger menu), pixel grid, gap, empty areas and colours, plus one suggestion per tile: ChartKitchen with scenario notation instead of columns, bars instead of a pie, a KPI card instead of a gauge, the P&L with P&L Statement, slicers into the filter panel. If a tile lacks a comparison measure, the model suggests a matching one (e.g. “Revenue PY” for “Revenue”). Notes on reading (overlapping or hidden tiles, measures that exist only in the report, a missing data model) sit at the top.
3. **Select.** Any item can be unticked. Untick *DatenWG colours* to keep the corporate colours. Suggestions that would lose fields are not preselected. The button counts what will be applied.
4. **Apply.** Changed pages get the suffix `(Standard)` (unique: “(Standard 2)” and so on) and are added as new pages next to the old ones when building; pages without changes stay linked to the original. *Before and after* shows both side by side, a click enlarges the image. Ctrl+Z undoes everything in one step.

You can reopen the dialog at any time in the *Zones* tab with **Bring up to standards …**, also in Simple mode. Under “Technical details” on the card, *Read without standards …* reads a folder 1:1, without suggestions.

Then **◎ Tour** helps: essentials in two minutes or the app tour for Fabric Apps. Help opens with `?` or F1.

## 04 · Working with MockupKitchen

### Room for the page: collapse and expand

- Slim rails sit on both sides: *Model* and *Templates* on the left, *Format* on the right. One click opens the area, a second click or «/» collapses it. The page grows or shrinks accordingly.
- **⛶ Page only** collapses everything; the second click brings back what was open.
- After reading a project everything is collapsed so that the report is shown large. Clicking a tile opens *Format*. If you collapse Format yourself, it stays closed.
- **More ▾** holds what you need less often: New, Open, load TMDL, Simple or all options.

### Simple or all options

*Simple* shows only the essentials. *All options* adds TMDL import, the report tab, typography, accessibility, grid per page and tile, drill, field parameters and compare versions. Switching changes nothing in the project.

### Target

The pill at the top left selects *Power BI*, *Fabric App* or *Wireframe*. The target sets the matching frame (burger menu and header for apps) and decides what the export contains. Tiles the target cannot build are marked.

### Pages and tiles

- “+ Page” adds a page, double-click renames, drag sorts. Tab *Page*: role (navigation, detail, drillthrough), views, question, duplicate.
- Split a selected tile with ⇔ or ⇕, ✕ removes it. Dragging dividers resizes, dropping a tile on a tile swaps contents.
- Power BI and Fabric App use the **12 px grid**: edges snap, all gaps are equal. Shift drags freely, G shows the grid.
- Everything is one undo step (Ctrl+Z, Ctrl+Y).

### Zones and design

*Zones:* header band, page navigation, filter area with slicer style per field, saved filters, footer. *Design:* canvas (HD, Full HD, Ultra HD, 4:3, phone or custom), spacing, corners, surfaces, color scheme or company colors from a Power BI theme file, typography and accessibility check.

### Present

“▶ Present” (key P) shows the pages as a clickable demo with menu, filters, cross-filtering and jump targets.

## 05 · Visuals, fields and model

- **Choose visual** sets the tile type: ChartKitchen, native Power BI visuals, Deneb and the DatenWG custom visuals. **Set up** opens the workspace with a large preview, roles and formatting.
- With the **Deneb** engine the tile shows the real chart from the [“ChartKitchen for Deneb”](../deneb-bibliothek-doku_en.html) library. The export adds `deneb-visuals.json` with the finished Vega-Lite spec and your fields, and the `mockup-to-powerbi` skill places it in the report. In Fabric Apps and in live deploy a Deneb tile stays a placeholder for now.
- Drag **fields** from the model onto the tile or into a role. A click puts a field on the selected tile.
- **Measure profile:** double-click a field. It shows type, format, DAX from the TMDL, owner, source, target and a *DAX note*. The note goes into the spec as `daxComment`.
- **Small multiples** are an option, not a visual of their own: select the tile, switch “▦ Small multiples” below the visual choice, then drag a field into the role “Small multiples by”. Works for every chart with a category axis (columns, bars, line, waterfall, ChartKitchen templates), not for pie, map, treemap, gauge and P&L. When you change the type or template the option stays if the target supports it. One click turns the older fixed visual “Small multiples (columns, fixed)” into columns with this option. The spec holds `analysis.smallMultiples`; Power BI gets the role *Small multiples* (native charts) or *multiples* (ChartKitchen).
- **Something missing?** Add it with “+ Measure / dimension”; it goes into the export as a to-do.
- **Model:** load one of eight demo models or drop a TMDL folder (`*.SemanticModel/definition`) on the left. Names, types, descriptions, formats, display folders and DAX are read.

## 06 · Template mode: templates as a switch

MockupKitchen knows all **IBCS-inspired templates** of the visuals [P&L Statement byDatenWG](../pnl-doku_en.html) (T01A to 12H, balance sheet and cash flow) and [ChartKitchen byDatenWG](../chartkitchen-doku_en.html) (C01 to C25). There are two ways to set them:

### Switch in the tile

1. Select a tile. Below the visual type there is the **Template** field.
2. Pick a template from the list (grouped by P&L Statement and ChartKitchen) or step through with ◀ ▶.
3. The tile switches to the template's kind. **Bound fields stay** where the role exists in the template; your own title, notes, priority and status stay as well.
4. “No template (free)” removes the template, the tile stays as it is.

![Template field with previous and next buttons in the tile settings](../doku-assets/mockupkitchen-template-en.webp)

*Template T01A on a P&L table, with what it is meant for below.*

### From the gallery

“▦ Templates” shows the templates as cards. If a template needs another demo model or replaces tiles, a dialog asks first: load model and set template, set template and keep model, or cancel.

> **In the export** the active template of each tile is written as `visualTemplate` with all template objects, for P&L also flat as custom visual properties. A template applies as long as the engine fits: ChartKitchen templates with engine ChartKitchen, P&L templates with engine Custom. The switch for the whole template mode is in the template gallery (on by default).

## 07 · Tables: conditional formatting per column

For tables you decide which conditional formatting each column needs. This applies to table, matrix, ChartKitchen matrix, sparkline table, P&L tables (P&L Statement and ChartKitchen) and multi-row card.

1. Select a table tile and bind fields.
2. The section **Conditional formatting per column** lists every bound column, plus Δ absolute and Δ % when a reference is bound.
3. Pick a rule per column and add a detail if needed, such as “red below 0” or “target 95 %”.

| Rule | Meant for |
| --- | --- |
| Data bars | comparing sizes in a value column |
| Color scale | distribution from high to low |
| Icons (traffic light) | status against thresholds, often on Δ % |
| Font color by sign | good and bad variances |
| Highlight threshold | marking single outliers |
| Background by rule | rows or cells by your own rule |
| Bold (totals) | total and subtotal rows |

![Section conditional formatting per column with rule and detail](../doku-assets/mockupkitchen-colfmt-en.webp)

*Data bars for AC, traffic-light icons for Δ % with a detail.*

> The rules are written to the spec under `analysis.columnFormats` (field, rule, detail) and to the agent brief and workshop doc as a “Column formats” line. What happens to them:

| Target | Implementation |
| --- | --- |
| Fabric App (dwg) | The native table (engine native) draws every rule per cell, colours from accent and variance colours. The threshold comes from the detail, e.g. “below -5 %”. `dwg check` validates field and rule. Δ columns and ChartKitchen or P&L tables get a hint listing the rules. |
| Power BI report | The `mockup-to-powerbi` skill writes the to-do `COLUMN_FORMATS` with all rules of the tile; set them in the format pane under cell elements of the column. The dwg cli (`dwg pbip pages`) sets data bars, color scale, font color by sign, threshold (with a number in the detail) and background directly in the native table; icons, bold and Δ columns come as a hint. |
| Round trip | `dwg mockup export` brings the rules back into the mockup as `analysis.columnFormats`. |

## 08 · Phone view

Reports and Fabric Apps can also be sketched in **portrait format for phones**. MockupKitchen itself needs a screen at least 1280 px wide; the sketch shows how the page looks on a phone.

- **Turn it on:** pick the resolution *Phone · portrait* in the setup wizard, set the canvas to *Phone* under *Design*, or take a page template in phone format from **▦ Templates**.
- **Format:** 1080 × 1920 pixels with a logical width of 400. Fonts, spacing and tiles therefore look as large as on a real phone.
- **Tiles:** stack vertically, only KPI cards sit side by side in pairs. The wizard stacks the tiles of a template by itself if the theme has no phone page of its own.
- **Navigation:** a tab bar at the bottom holds up to five pages, further pages move into the burger menu. Filters fit best in the burger menu (default for phone and Fabric App); with filters on the left, right or top the wizard shows a warning.
- **Filter page:** a slicer page of its own in the navigation often replaces the filter panel on phones.
- **Chip row:** the row with the saved filters can be hidden. The filters stay, reachable through the app menu.

> **When building:** for a **Fabric App** the [dwg cli](../dwg-cli_en.html) builds the app in phone format, and the agent brief states the format explicitly. For **Power BI** you get a report page in portrait format; the Power BI mobile layout is an extra step in Power BI Desktop.

## 09 · Export and build

“Export for Claude Code” checks the draft (clickable notes jump to the tile) and downloads everything as a ZIP:

| File | Content |
| --- | --- |
| `mockup-spec.json` | pages, zones, tiles with rectangles, roles, fields, templates, column formats, analysis and workshop details, grid, app shell (specVersion 4, hash `meta.specHash`) |
| `AGENT-BRIEF.md` | build guide for the agent, per page and tile |
| `WORKSHOP-DOKU.md` | workshop results for reading and sign-off |
| `pbir-visuals.<page>.json` | native visuals and slicers per page (Power BI target only) |
| Page images (PNG) | sketch per page |

- **Power BI:** put the files into the PBIP folder and run the `mockup-to-powerbi` skill in Claude Code.
- **Fabric App:** `dwg mockup import` of the [dwg cli](../dwg-cli_en.html) builds the app spec, `dwg check` checks it against the model, `dwg deploy` brings it to the workspace.
- **Existing project back:** framed pages are added as new pages next to the old ones. The spec carries `meta.addOnly` for this and the build runs with `--add-only` (`dwg pbip pages` or `dwg deploy`): if a page already exists, dwg writes nothing and names it. `dwg mockup export --app` brings a Fabric app built by dwg back into MockupKitchen.
- **Round trip with dwg:** `dwg mockup open` opens MockupKitchen with the state of an app spec, “Back to dwg” sends it back.
- **Saving:** the state is kept in the browser. “Save” writes a `.mockup.json`, “Open” loads it again.

## 10 · Live mode with a Power BI project (beta)

In live mode MockupKitchen is connected to a **Power BI project (PBIP)** on your computer. You sketch, click **Deploy**, a small live helper writes the page into the report, Power BI Desktop reloads, and MockupKitchen puts the Desktop image next to the sketch. In a workshop you see real numbers within seconds instead of sample values.

| What | Note |
| --- | --- |
| Computer | Windows 10 or 11, Power BI Desktop with external tool access through secure local APIs turned on (Desktop Bridge) |
| Browser | Chrome or Edge (File System Access API) |
| Live helper | `mk-live` from the repo, plus Python 3.11, `pbir` 0.9.32 (licensed for non-commercial use only) and the Bridge CLI; `te` only for model changes |
| Project | always a **test copy**, never the original |

1. **Set up:** run `mockup-live\bin\mk-live.cmd setup` once in the repo folder.
2. **Check and start:** `mk-live doctor "<project folder>"` shows a traffic light, `mk-live start "<project folder>"` starts the helper and opens MockupKitchen with `?live=1`.
3. **Connect:** click **Connect PBIP** at the top, pick the folder with the `.pbip` and allow read and write. You can take over the report layout.
4. **Prepare the session:** brings ChartKitchen and the theme into the report once, with one Desktop restart after you confirm.
5. **Deploy:** `Ctrl`+`Enter` shows the preview, `Enter` transfers. The session band shows every step up to the image comparison.

- **Confirmations:** the helper never closes Desktop on its own. It asks you first about restarts, unsaved changes in Desktop and new measures in the model.
- **Going back:** in the history, *Back to this state …* returns the report to an earlier deploy.
- **Without the switch** MockupKitchen looks as usual; `?live=0` turns the live interface off again.

> Installation, restart dialogs, limits and bug reports are described in [BETA.md](https://github.com/Losveratos/PowerBI-Kitchen-/blob/main/mockup-live/BETA.md) (German), the flow of a session in the [playbook](https://github.com/Losveratos/PowerBI-Kitchen-/blob/main/mockup-live/PLAYBOOK.md) (German). Agents run the session with the skill `mockup-live`. The round trip with the dwg cli (`dwg mockup open`) is something else: it connects MockupKitchen to an app spec, not to a PBIP.

## 11 · MockupKitchen with Claude (Claude app)

The Claude app is MockupKitchen with three more areas in the right rail: **Claude**, **Project** and **Deploy**. As with Format, at most one is open at a time. Claude works on the draft with tools: add pages, place tiles, bind fields, set templates and column formats, stage measures and check the export. Every step can be undone with Ctrl+Z. The app is a preview and runs in Claude (claude.ai or Claude Desktop); it can be installed there as a desktop app.

![MockupKitchen as a Claude app: report in the middle, Claude area on the right](../doku-assets/mockupkitchen-claude-en.webp)

*The rail on the right opens Format, Claude, Project or Deploy. The Claude area holds quick starts and the input field.*

### Quick starts in the chat

| Button | What Claude does |
| --- | --- |
| Management overview | builds an overview page from your model |
| Workshop interview | asks step by step about readers, decision, measures, comparisons, breakdowns and filters, records every answer in the draft and builds on request |
| Layout variants | builds three variants of the current page as new pages (A, B, C) with the same fields; the original stays |
| Page from image | takes a sketch, whiteboard photo or screenshot (“Attach image” or Ctrl+V) and builds a page from it with your fields |
| Suggest DAX | writes a DAX suggestion for missing measures as a comment on the measure (DAX note in the profile), not into the model |
| IBCS check | reviews the draft against IBCS (SUCCESS) and lists findings per tile; changes only what you pick |
| Check export | checks the spec and fixes what blocks the export |

On request the app sends an image of the current page so Claude sees the layout (switch “Send page image”).

### Bind a workspace or project

In the installed app you bind a Fabric workspace or a project folder once. The app remembers it: the header shows its name (“⇄ Sales”), and “Existing project” in the start dialog leads straight to its reports and apps.

- **Fabric workspace:** first the app checks that everything is ready: dwg (it also looks for it itself), the Fabric CLI and your sign-in. If something is missing, the next step is shown, for a missing sign-in with the button “Sign in” (opens a terminal with `fab auth login`, the sign-in runs in the browser). Then you pick the workspace from the list (with search) and bind it.
- **Project folder:** “Recently used” and places on the left, subfolders on the right. Power BI projects are marked *PBIP*, Fabric apps (`rayfin/rayfin.yml`) *Fabric app*. “Bind folder” binds the chosen folder, “Open only” reads it once without binding. You can also type a path.

Once bound, the dialog shows the reports and Fabric apps of the workspace or the projects in the folder. “Open” reads one in, then *Bring up to DatenWG standards* opens.

- **Report from the workspace:** the app fetches it with your sign-in as a PBIP into `~/Projekte/<workspace>/<report>` (read only). The next time you open it, `dwg fabric pull --update` refreshes this copy: if the report did not change in the workspace, everything stays as it is; otherwise the new state comes in and the old one stays next to it. The `mockup/` folder with spec and draft is not touched.
- **Fabric app from the workspace:** the workspace only holds the built app. The app looks for the source folder on your computer (`rayfin/.deployments.json` names workspace and app). If it finds none, you choose it once with “Choose folder”, and the app remembers it.
- **Nothing is replaced silently:** if your draft has changes, the app asks before opening. “No” keeps draft and copy as they are.

⟳ next to the name in the header reads the last opened item again. “Bind something else” and “Unbind” are at the top of the dialog. The *Project* area in the right rail shows the binding and the current project. Your previous state stays reachable with Ctrl+Z.

### Deploy

The **Deploy** button at the top right opens an area with three steps in the installed app: choose the target, check, run.

| Target | What happens |
| --- | --- |
| Into my Power BI project | Writes new pages straight into the opened PBIP on your computer (`dwg pbip pages --add-only --register`). Existing pages stay, ChartKitchen and P&L Statement are registered if the report lacks them. Nothing changes in the workspace. If the report is open in Power BI Desktop: close it there without saving and open it again. |
| Into a Fabric workspace | Brings the report or Fabric app into the chosen workspace with your sign-in (`dwg deploy`). At the end there are buttons to open the report and the app. |

1. **Check** changes neither report nor workspace. It puts the spec into the project's `mockup/` folder, lets dwg translate it and shows the plan: new pages, what stays, what is missing.
2. The second button becomes active only after a check without problems. If you change the draft afterwards, check again.
3. If dwg reports findings, let Claude fix them with one click.

**New measures** are not created in the model by the deploy. The check names every field the model lacks: create it in Power BI Desktop and save first, then check again. If the draft comes from an existing project, only new pages are added; changes to pages that were read in are not carried over, use *Bring up to DatenWG standards* for that.

*Advanced* holds semantic model, app folder, dwg command, export package, `mockup-spec.json` and the task for Claude Code. The target “Into my Power BI project” needs a dwg cli with `dwg pbip plan`; if yours is older, the app says so. In the browser there is the export instead of Deploy.

> **Privacy in the Claude app:** for each request your text, a compact form of the draft, the model's field names and, if enabled, the page image or your attached image go to Claude under your Claude account. The online tool itself sends nothing.

## 12 · Storage and privacy

In the online tool everything stays in the browser. Draft and settings live in the page's local storage (`mockupkitchen.state.v1` and further `mockupkitchen.*` entries); the tool sends nothing to a server and loads nothing from third-party servers. It reads files only when you choose them. The full list is in the [privacy policy](../datenschutz.html#mockupkitchen) (German).

## 13 · Limits

- **Sketches, not real visuals.** Tiles show sample values; the build comes afterwards.
- **Power BI build:** the skill uses the `pbir` CLI, licensed for non-commercial use only. The Tabular Editor CLI `te` is a preview.
- **Column formats** are a build instruction, not a finished rule in the visual. Thresholds and colors belong in the detail.
- **Live mode** (`?live=1`): beta, Chrome and Edge only, see [live mode](#live).
- **Screen:** at least 1280 px wide.

## 14 · Keyboard

| Key | Effect |
| --- | --- |
| Del | clear the selected tile, remove an empty tile |
| Esc | clear selection, end presentation |
| N | note and settings of the tile |
| P | present on and off |
| G | show the grid |
| Ctrl+Z, Ctrl+Y | undo, redo |
| Ctrl+S, Ctrl+E | save, export |
| F1 or ? | help |
| Ctrl+Enter | send in the Claude chat |

MockupKitchen is open source (MIT). Microsoft, Power BI and Fabric are trademarks of Microsoft Corporation. The ChartKitchen sketches use an IBCS®-inspired notation; MockupKitchen is not certified and not affiliated with the IBCS Association.

---

## Other versions of this page

- HTML (authoritative): https://datenwgknowledgekitchen.com/mockupkitchen-doku_en.html
- German: [mockupkitchen-doku.html](../mockupkitchen-doku.html) · [mockupkitchen-doku.md](mockupkitchen-doku.md)
- Tool: [mockup-kitchen.html](../mockup-kitchen.html)
