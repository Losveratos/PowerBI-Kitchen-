# dwg cli · A Fabric App and a Power BI report from one app spec

> Markdown version of [dwg-cli_en.html](../dwg-cli_en.html) · https://datenwgknowledgekitchen.com/dwg-cli_en.html · generated with scripts/build_md.py — if the two differ, the HTML version prevails.

Tool · Version 0.2.0 · early preview · as of 9 Dec 2026

You describe report pages once as an app spec (JSON). dwg builds the pages of a Microsoft Fabric App from it and the same report as a Power BI project, both with the visuals ChartKitchen and P&L Statement byDatenWG, with the same bindings and the same layout. You sketch together with Claude in MockupKitchen, and the spec is checked before anything is built.

plugin for Claude Code · Node 20 or newer, no npm install · runs locally, no telemetry · skill and MCP server · MIT license

**Diagram: How dwg cli works.** Three inputs: the app spec as JSON, the semantic model as TMDL and the visuals ChartKitchen and P&L Statement. dwg cli checks the spec and builds the pages of a Fabric App (Rayfin, React) and the Power BI report as PBIP from it. MockupKitchen is the sketch: dwg opens the spec there and one click writes it back. Claude Code drives dwg through the plugin with skill and MCP server.

*dwg cli reads the app spec, the fields from the semantic model and the visual packages. The command decides what is built: a Fabric App, a Power BI report or both. The sketch in MockupKitchen is not a second source, it is the same spec in a user interface. Each box leads to the matching place on this page.*

## One description instead of two manual jobs

Fabric Apps have no report canvas, so every page would be manual work in React. And where an app and a report exist side by side, both should show the same thing. dwg turns the page into a file that people and agents can read.

### One spec, two targets

`dwg app page` writes the pages into a Rayfin app, `dwg pbip pages` into a Power BI project. The spec stays the same.

### Sketch in conversation

Claude opens the spec in MockupKitchen. You move tiles, Claude edits along, one click writes the spec back.

### Check before you build

`dwg check` checks structure, roles and fields against the semantic model, and on request scenarios, scales and notation.

### Original visuals

The app runs the same visual code as Power BI. A parity test compares both pictures.

## Two ways

The plugin is enough for working with Claude. Clone the repo if you develop dwg, run the tests or rebuild the visuals.

### 1 · Plugin for Claude Code

two lines

In any Claude Code session (terminal, desktop app or IDE):

```
/plugin marketplace add Losveratos/dwg-cli
/plugin install dwg@dwg-cli
```

Then start a new session or run `/reload-plugins`. The plugin brings the skill `dwg` and the MCP server `dwg`. MockupKitchen comes from this website, no clone needed.

Update: `/plugin marketplace update dwg-cli`. With `--scope project` the plugin is written to the project settings, so the whole team has it.

### 2 · Clone the repo

with tests and build

```
git clone https://github.com/Losveratos/dwg-cli
cd dwg-cli
node install.mjs
```

The installer checks Node, git and npm, installs the packages, fetches Chromium for the browser tests, copies the skill to `~/.claude/skills/dwg` and ends with a self test:

```
✓ dwg geprüft: 13 ok, 3 Hinweise, 0 Fehler
```

Later: `node dwg.mjs doctor` checks, `node dwg.mjs update` pulls the latest state.

### Requirements

both ways

- **Node.js 20 or newer** on the `PATH` and **git**. The plugin needs no `npm install`.
- **Python 3** for the way back from MockupKitchen.
- **Only to deploy:** the Rayfin CLI in the app folder, the Fabric CLI `fab`, and `te` for the checks, `pbir` only with `--pbir`.
- **Internet** when MockupKitchen opens. Spec and model stay on your machine.

## The output after installing

From a shell the same works with `claude plugin …`. The version is the commit of `main` the plugin was taken from. In Claude Code `/mcp` shows the server `dwg`; the tools are named `mcp__plugin_dwg_dwg__kitchen_open` and so on.

### Install

two commands

```
> claude plugin marketplace add Losveratos/dwg-cli
Cloning repository (timeout: 120s): https://github.com/Losveratos/dwg-cli.git
Clone complete, validating marketplace…
✔ Successfully added marketplace: dwg-cli (declared in user settings)

> claude plugin install dwg@dwg-cli
Installing plugin "dwg@dwg-cli"...
✔ Successfully installed plugin: dwg@dwg-cli (scope: user)
```

### Check

plugin and server

```
> claude plugin list
  ❯ dwg@dwg-cli
    Version: d118b70a1706
    Status: ✔ enabled

> claude mcp list
plugin:dwg:dwg: node …/plugins/cache/dwg-cli/dwg/d118b70a1706/dwg.mjs mcp --live - ✓ Connected
```

## Four steps to a page

The example spec `specs/showcase.json` ships with the plugin. Your own spec in the project works the same way, paths are relative to the project folder.

1. Say to Claude: *“Open specs/showcase.json in MockupKitchen.”* Claude calls `kitchen_open` and gives you the address of the sketch (tool output is German): ``` showcase.json offen in MockupKitchen (live): 47 Seiten, 94 Kacheln. Ansicht: http://127.0.0.1:55838/mockup-kitchen.html?dwg=…&token=… ```
2. The address opens the sketch in the browser, in the desktop app in the browser pane. Change pages and tiles, then click *“Back to dwg”*: dwg writes the app spec.
3. *“Check the spec against my model.”* Claude calls `dwg_check`: ``` 47 Seiten, 94 Kacheln, 0 Fehler, 0 Warnungen, 0 Hinweise ```
4. *“Build the Fabric App from it”* or *“the Power BI report”*. For Fabric, `dwg_deploy` shows the plan first and only runs after your explicit approval.

## What Claude can do with the plugin

The MCP server brings these tools. The same steps work by hand on the command line.

| Tool | What it does |
| --- | --- |
| `kitchen_open`, `kitchen_attach` | Open an app spec in MockupKitchen or attach to an open sketch. |
| `kitchen_get_state`, `kitchen_apply`, `kitchen_wait` | Read the sketch, change it live (JSON Patch), wait for your click. |
| `kitchen_handover` | Write the sketch back as app spec to the path you named. |
| `dwg_check` | Check a spec, optionally against a semantic model (TMDL). |
| `dwg_build_app`, `dwg_build_pbip` | Write the pages into a Rayfin app or a PBIP report. |
| `dwg_deploy` | The plan first. With your approval it deploys app and report to Fabric. |

| Command | Purpose |
| --- | --- |
| `dwg check --spec <file> [--model …]` | check a spec without app and report |
| `dwg mockup open --spec <file> --live` | open a spec in MockupKitchen and write it back |
| `dwg app page --app … --spec … --connector …` | write pages into a Rayfin app |
| `dwg pbip pages --report … --spec …` | write pages into a Power BI project |
| `dwg templates` | browse the templates of ChartKitchen (C01 …) and P&L (T01A …) |
| `dwg deploy … --plan` | show the plan for Fabric without running anything |
| `dwg doctor` | check the installation (repo clone and plugin from GitHub only) |

## Local, no telemetry

Everything runs on your machine. The plugin has no hooks, stores no credentials and asks for none.

**Runs** The MCP server `node dwg.mjs mcp --live` from the plugin folder. It starts dwg again for check and build and Python for the handover.

**Fetches** The MockupKitchen page from `datenwgknowledgekitchen.com`, GET only. No content of spec or model is sent anywhere.

**Listens** An HTTP server on `127.0.0.1` with a random port and token for the open sketch. It ends with the session.

**Writes** Only to paths you or Claude name, plus a backup of the draft in the temp folder.

**Deploy** Starts your own tools `fab`, `rayfin`, `te` and, with `--pbir`, `pbir` with your sign-in, only after approval. dwg never sees tokens.

## Five common cases

| Symptom | Cause | Fix |
| --- | --- | --- |
| Windows: marketplace “not found” | user name longer than 33 characters, Git without long paths | `git config --global core.longpaths true`, then add it again |
| Server `dwg` missing in `/mcp` | the session was running before the install | new session or `/reload-plugins` |
| Server does not start | Node is missing or older than 20 | `node --version`, update Node |
| `dwg validate` reports missing packages | plugin without npm packages | run `npm ci` once in the plugin folder or clone the repo |
| MockupKitchen stays empty | no connection to this website | check the network; with a Kitchen clone `dwg mockup open` also works locally |

## Early preview

1. Version 0.2.0, early preview: commands and spec may change. The plugin follows `main` without a pinned version.
2. Fabric Apps (Rayfin) are in preview at Microsoft.
3. The plugin runs in Claude Code. For Claude Desktop chat, `node mcp/mcpb.mjs` builds an MCP bundle. The local server does not run on claude.ai in the browser.
4. The skill text and the tool output are German; Claude answers in your language.
5. The visuals are inspired by IBCS, not certified.

## Important links

### dwg cli on GitHub

source

- [Install step by step (German)](https://github.com/Losveratos/dwg-cli/blob/main/docs/plugin-installieren.md)
- [README with all commands](https://github.com/Losveratos/dwg-cli#readme)
- [Handbook (German)](https://github.com/Losveratos/dwg-cli/blob/main/docs/handbuch.md)
- [App spec in detail (German)](https://github.com/Losveratos/dwg-cli/blob/main/skill/dwg/references/app-spec.md)
- [Changelog](https://github.com/Losveratos/dwg-cli/blob/main/CHANGELOG.md)
- [Questions and bugs](https://github.com/Losveratos/dwg-cli/issues)

### Building blocks on this website

Kitchen

- [MockupKitchen](../mockup-kitchen.html)
- [ChartKitchen, documentation](../chartkitchen-doku_en.html)
- [P&L Statement, documentation](../pnl-doku_en.html)
- [Security and deployment of the visuals](../visuals-sicherheit_en.html)

### Context

toolchain

- [Fabric App toolchain](../fabric-app-werkzeugkette_en.html#dwg)
- [fabscan: governance checks for Fabric Apps](../fabscan_en.html)
- [dwg cli in short](../dwg-cli-einstieg_en.html), also as [five slides](../talks/dwg-cli/)
- [Talk at Data Bash 2026, slides](../talks/databash-2026/)

dwg cli is a tool by Daten-WG under the MIT license and not a product of Microsoft or Anthropic. Microsoft Fabric and Power BI are trademarks of Microsoft, Claude is a trademark of Anthropic, IBCS® is a trademark of the IBCS Association. Fabric Apps are in preview.

---

## Other versions of this page

- HTML (authoritative): https://datenwgknowledgekitchen.com/dwg-cli_en.html
- German: [dwg-cli.html](../dwg-cli.html) · [dwg-cli.md](dwg-cli.md)
- Source and README: https://github.com/Losveratos/dwg-cli
- Toolchain: [fabric-app-werkzeugkette_en.md](fabric-app-werkzeugkette_en.md)
