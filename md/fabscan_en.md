# fabscan · Governance checks for Fabric Apps

> Markdown version of [fabscan_en.html](../fabscan_en.html) · https://datenwgknowledgekitchen.com/fabscan_en.html · generated with scripts/build_md.py — if the two differ, the HTML version prevails.

Tool · Version 0.8.3 · As of 2 Jan 2027

Does the Fabric App use the measures of the semantic model or its own logic? Does everyone see only what they are allowed to see? Does everything come from the model, and where does the model come from? fabscan reads app code, models and the queries that were actually executed, and writes the result as a plain-language report: a traffic light per topic, actions with owners, and the trend since the last run.

read-only · Python 3.10+, no dependencies · works without admin rights · CLI, Claude skill, Fabric notebook · MIT licence

**Diagram: How fabscan works.** Four inputs: the app repository with code, queries, rayfin.yml and the model as TMDL; workspaces and models through the Fabric API; the executed DAX queries from Workspace Monitoring; the Fabric notebook that runs the same process in the tenant. fabscan checks them read-only with five rule groups: does the app calculate on its own, is the data path complete, identity, row-level security and third-party servers, altered filters or measures, recalculated values. Exceptions with a reason, fabscan.json per app, the previous run for the trend and pseudonyms for people are taken into account. The output is a report with a traffic light per topic, in tenant mode preceded by coverage (one number, row security, data path, data egress, attribution; states clean, review, critical, not checkable), a list of actions with trend, and data as JSON, CSV and a Delta table. Decision makers, the governance team and the app team act on it; the app team fixes and checks again. Since 0.8 also the origin of the app models through lakehouse, dataflows and shortcuts back to the source, as a second question in the data path topic, with the LIN-SRC rules.

*fabscan takes what it gets: an app repository with the model as TMDL, the workspace through the Fabric API, or both together with the queries from Workspace Monitoring. Code and reality go through the same rule set. Instead of an overall score, the report answers five questions per app or client, and in tenant mode it says up front what the run saw and what it did not. Each box leads to the matching part of the documentation.*

## When apps calculate outside the reports

Fabric Apps, notebooks, scripts and agents query semantic models with DAX without going through a Power BI report. What they do there is invisible to a report review and to a best-practice check on the model. AI builds such apps in hours. Someone has to check what they load, how they calculate and what they access.

### One number stays one number

Does the app override a measure, recalculate a figure in the browser, remove filters? Then it shows different values than the report.

### Code and reality

In the repository fabscan checks what the app is meant to do. In the tenant it checks which queries actually arrived. Both with the same rules.

### Without admin rights

If you are only a member of your own workspaces, fabscan checks those. With Fabric admin rights it covers the whole tenant. In both cases it only reads.

### Honest about gaps

Green only means “checked and clean”. Whatever could not be checked is grey. In tenant mode coverage comes before the findings.

## Three readers, one report

The report has two views built from the same data: on top for decision makers, below for the technical side. Common ground: finding, reason, action, owner. The report itself is written in German.

### Governance team

tenant · monitoring

- Which clients query which models outside the reports, and how?
- Coverage: workspaces with and without monitoring, readable models, unchecked queries
- Exceptions with a reason, an owner and an expiry date
- Actions per model, with workspace and model owners

### App developers

repository · CI

- For each app: a profile, a data-path diagram and “the essentials”
- Occurrences with file, rule and a stable finding ID
- On request the skill fixes the code, for example switching queries to measures or serving fonts locally, and checks again afterwards
- `--fail-on fail` stops the pipeline on critical findings

### Decision makers

first page

- Is there still one number? Can someone see what they should not see?
- A traffic light per topic instead of an overall score
- The three most important actions: what, who, rough effort
- Trend: new, fixed, unchanged, deliberately accepted

## In chat, on the command line or in the tenant

The same fabscan runs everywhere. The skill and the notebook bring it along, so there is nothing to install.

### 1 · In Claude

easiest

1. Upload [fabscan-skill.zip](../downloads/fabscan-skill.zip) in claude.ai under *Settings → Skills*, code execution must be on.
2. Drop the app repository into the chat as a ZIP.
3. Ask: *“Check my Fabric Apps”*.

In Claude Code: after the `pip install` from way 2, run `fabscan skill` once or copy the folder `.claude/skills/fabscan/` into your repository, then `/fabscan`. Other agents get `SKILL.md` as instructions.

### 2 · Command line

repository and CI

```
pip install "git+https://github.com/Losveratos/PowerBI-Kitchen-.git#subdirectory=fabric-app-scanner"
cd my-app-repo
fabscan
```

Checks all apps (folders with `rayfin/rayfin.yml`) against the semantic models as TMDL in the same repository. Report goes to `fabscan-bericht/`.

### 3 · In the tenant

fetch or notebook

```
az login
fabscan fetch -w "My workspace" --days 14
```

Reads models through the Fabric API and the executed queries from Workspace Monitoring. Without admin rights `fetch` switches to workspace mode by itself. No local access? Use the [notebook](#download) in Fabric.

| Command | What it does |
| --- | --- |
| `fabscan [folder] -o output` | check apps, report to `output/` (default `fabscan-bericht/`) |
| `fabscan --app NAME` | one app only |
| `fabscan --models ../models` | models from another folder or directly `X.SemanticModel` |
| `fabscan --fail-on fail` | exit code 1 on critical findings, for CI |
| `fabscan --vorlauf old/befunde.json` | trend against an earlier run (default: `befunde.json` in the output folder) |
| `fabscan --kein-vorlauf` | no trend and no `verlauf.json` |
| `fabscan --klarnamen` | user IDs in clear text instead of pseudonyms |
| `fabscan --ausnahmen FILE` | exceptions with a reason (default: `fabscan-ausnahmen.json` in the repository or current folder) |
| `fabscan --herkunft` | load the origin behind the lakehouse: dataflows and shortcuts, read-only, sign-in as with `fetch` |
| `fabscan --config FILE` | `fabscan.json` (default in the checked folder, plus one per app in the app folder) |
| `fabscan fetch -w WORKSPACE` | check a workspace directly, without `-w` all active ones |
| `fabscan fetch --ohne-admin` | go straight to workspace mode, own workspaces only |
| `fabscan fetch --monitoring URI=DATABASE` | name the monitoring database instead of letting fabscan search for it |
| `fabscan fetch --herkunft-offline` | origin from the models only, without loading dataflows and shortcuts |
| `fabscan fetch --include-reports` | also check queries from Power BI reports (default: excluded) |
| `fabscan fetch --rohdaten` | save models and queries verbatim under `rohdaten/` (default: not saved) |
| `fabscan --scan-result scan.json --query-log logs.csv` | with exported files, no connection at all |
| `fabscan notebook` | write the Fabric notebook for the tenant scan |
| `fabscan skill` | install the skill to `~/.claude/skills/fabscan`, with `--zip file.zip` for claude.ai |

## What you need and what fabscan then sees

fabscan only reads. Sign in with `az login` or a service principal (`AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`); in the notebook it uses the account that runs it.

| Mode | Requirement | What fabscan sees |
| --- | --- | --- |
| Repository | Read access to the app repository, Python 3.10 or later. No connection to Fabric, except with `--herkunft` (sign-in as with `fetch`). | App code, queries, `rayfin.yml` and the models as TMDL in the repository or via `--models` and `fabscan.json`. |
| Without admin | Member of the workspace. At least the Contributor role for `getDefinition`. With read access only you need Build permission; fabscan then reads tables, columns and measures via `INFO.VIEW`. For the queries, Workspace Monitoring and read access to its KQL database; without monitoring the report shows the model overview only. | Your own workspaces only, no tenant settings required. With read-only access, DAX expressions and roles are missing: row security shows “?”. The report is marked as a partial scan. Workspaces without access on the origin path show as “without access”. |
| With admin | Fabric administrator or a service principal allowed to use admin APIs. Tenant settings *Enhance admin APIs responses with detailed metadata* and *… with DAX and mashup expressions*. Workspace Monitoring in every workspace with models, ideally routed to one central eventhouse. | All active workspaces, models with measures and roles through the Scanner API, queries from monitoring, coverage across the tenant. |

> Fabric admin rights do not grant data access. To read the query logs the checking account needs at least the Contributor role in the central monitoring workspace, otherwise the databases stay unreadable. An unreadable database does not stop the run, it is listed in the coverage.

## Five questions instead of one score

Per app or client each topic gets one of four states. A finding takes precedence over “not checkable”. Notes and deliberately accepted findings do not affect the colours. The German label used in the report is shown in brackets.

**One number (Eine Zahl)**

*Does the app calculate on its own or change figures?* Critical when it overrides a measure or recalculates a model figure differently.

**Row security (Zeilensicherheit)**

*Does everyone see only what they are allowed to see?* Critical with an app identity on the model or a service principal on a model with RLS (roles with a filter), because RLS does not filter service principals.

**Data path (Datenweg)**

*Does everything come from the model, and where does the model come from?* Critical when fields or tables are missing, the app reads past the model with its own identity, or the model reads from a personal OneDrive. Grey when the origin cannot be determined.

**Data egress (Abfluss)**

*Does data go out without sign-in, to third-party servers or into the browser?* Critical with secrets in the code or an anonymous data role.

**Attribution (Zuordnung)**

*How sure is it who the client is?* Never critical, but in the tenant always at least yellow, because the client reports its own name.

✓ checked and clean · ⚠ review · ✗ critical · ? not checkable, for example model not found or MDX only

## What fabscan checks in detail

Every rule has an ID. The full list with severities is in the [README](https://github.com/Losveratos/PowerBI-Kitchen-/tree/main/fabric-app-scanner#prüfregeln) (German).

| Group | Question | Examples |
| --- | --- | --- |
| CALC · calculation | Does the app calculate instead of querying measures? | raw rows instead of measures, own figures via `DEFINE`, maths in TypeScript |
| LIN · data path | Is the path app, query, model, source complete? | field or table missing in the model, model not in the repository, lakehouse bypassing the model, model reading from a personal OneDrive or local files (see [origin](#origin)) |
| SEC · security | Who accesses data, and where does it go? | app identity instead of user, anonymous data role, secrets, hidden fields, third-party servers and fonts, browser storage |
| QRY · altered query | Are filters or measures tampered with? | measure overridden, `ALL` and `REMOVEFILTERS`, hard-coded filter values, text replacement |
| DEV · deviation | Does the app deviate from the model? | rounding or cleaning in the query, model figure recalculated in code |

Fixed filters that the app shows to its users are declared in `fabscan.json` under `visibleFilters`. They then become notes and do not count for the traffic light.

```json
{
  "models": ["../../Finance.SemanticModel"],
  "visibleFilters": [{"column": "'Calendar'[Year]", "values": [2026]}],
  "severity": {"LIN-SRC-PERSONAL": "warn"}
}
```

Findings that were reviewed and are intended go into `fabscan-ausnahmen.json` with a reason, by finding ID or by rule with wildcards. An exception without a reason does not apply, and after the date in `bis` the finding counts again.

```json
{"ausnahmen": [
  {"id": "3f2a9c1b7d4e", "begruendung": "Demo data, everyone may see everything",
   "verantwortlich": "Team Finance", "bis": "2027-03-31"}
]}
```

## Where do the model's numbers come from?

The data path topic asks twice: does everything come from the model, and where does the model come from. fabscan reads the partitions and expressions of the model (TMDL in the repository, getDefinition in workspace mode, M expressions from the Scanner API) and traces every model table back. Only models that an app binds or a client queries are checked.

```
App → connector → semantic model → model table → lakehouse or warehouse table → dataflow or shortcut → source
```

### From the model alone

Without further calls the path reaches the lakehouse table (Direct Lake) or the source the model names itself (import). The repository run makes no API call at all for this.

### Loading what lies behind

Who fills the lakehouse table: dataflows Gen2 and Gen1 plus shortcuts, up to depth 4 and only along paths already found. With `fetch` automatically (off with `--herkunft-offline`), in the repository with `--herkunft`, in the notebook with `HERKUNFT_ONLINE`. GET and getDefinition only.

### In the report

For each app a column view source, dataflow, lakehouse, model table, app, plus the paths as a table. Paths with user names and OneDrive addresses appear as pseudonyms, M code never.

| Rule | Default | Trigger |
| --- | --- | --- |
| `LIN-SRC-PERSONAL` | ✗ critical | source in a personal OneDrive: the numbers of a shared app depend on one person's account |
| `LIN-SRC-LOCAL` | ⚠ review | local files or drive paths: a gateway and a machine in the data path |
| `LIN-SRC-EMBEDDED` | ⚠ review | data inside the model itself, for example via “Enter data” |
| `LIN-SRC-UNKNOWN` | ℹ note | connector not recognised, source not readable or workspace without access; grey if no table has an origin |
| `LIN-SRC-GEN1` | ℹ note | dataflow Gen1 in the data path, a pointer for a later migration |
| `LIN-SRC-EXTERNAL` | ℹ note | database, web, OData or ADX outside Fabric (eventhouse, OneLake and SQL endpoints in Fabric do not count) |

Tables created inside the model, such as calendars, calculated or empty tables, raise no finding. Findings belong to the model, not the table name, and the action list groups them per model for the model owners. The severity of every rule can be changed in `fabscan.json` under `severity` (`fail`, `warn`, `info`, `off`); the report lists every change at the top.

## One folder per run

Always write to the same folder, and fabscan compares with the previous run on its own.

| File | For whom and what for |
| --- | --- |
| `bericht.html` | People. On top coverage (tenant mode), trend, traffic light per topic and the three most important actions; below the overview, the action list, the history and per app the occurrences and the origin as a column view. One file without external resources. |
| `zusammenfassung.md` | chat, pull request, ticket |
| `befunde.json`, `befunde.csv` | Further processing in Power BI or a Fabric App. One row per finding with a stable `finding_id`, status open, accepted or expired, first seen and topic (data contract version 4, plus the block `herkunft` in `befunde.json`) |
| `verlauf.json` | The last 52 runs: red, yellow and grey apps per topic, plus coverage |
| `fabscan_findings` | Delta table from the notebook with the same columns, for a report across all runs |

### Action list

Groups critical and review findings per rule across all apps into one row: what is wrong, next step, who acts, rough effort, affected apps, status.

### Trend

“3 new, 5 fixed, 12 unchanged, 2 deliberately accepted”, plus new and vanished apps or clients. Fixed only counts if the app was checked again.

### Pseudonyms

User IDs show as “Kennung-” plus twelve characters, built with a secret salt per installation and therefore stable across runs. The same goes for user names in paths, personal OneDrive and email addresses in queries. This is a pseudonym, not anonymization. Technical identities stay readable. Clear text only with `--klarnamen`.

### Secrets and raw data

fabscan replaces passwords, keys and tokens in quoted lines and addresses with “‹entfernt›” (removed), in all output files. It recognizes common names and formats, so look through the report before you pass it on. The tenant run saves models and queries verbatim only with `--rohdaten`, in the notebook with `ROHDATEN = True`. Keep these files within the team.

## What fabscan does not do

fabscan checks governance in cooperative environments. It leaves three things to other tools on purpose.

1. ### No tenant inventory, no activity log archive Permissions across everything, sharing, labels, gateways, unused content and capacity are covered by FUAM and the Govern report, with admin rights that fabscan deliberately does not require.
2. ### No best-practice check of models, no overall score Model quality is the job of Tabular Editor and Semantic Link Labs. A single number or a maturity level would claim a completeness that fabscan does not have.
3. ### No attack detection No anomaly alerts, no search for prompt injection, no verdict on whether a client pretends to be a report. The log fields come from the client itself; for real time there are Defender and Purview.

> FUAM shows what exists and what happens. fabscan shows whether calculations outside the reports differ or whether data is read past row-level security.

## Findings are pointers, not verdicts

### Limits

- fabscan recognises patterns and does not fully understand DAX and TypeScript.
- Queries that are built at run time are only partly visible.
- Which application is behind a log entry depends on what the client reports.
- Excel and other MDX clients are counted, not checked.
- Fabric Apps are in preview, rules about them age quickly. The reader path uses `INFO.VIEW` through `executeQueries` against the wording of the REST reference and may change.
- What fills lakehouses through notebooks, pipelines or uploads is not evaluated. The report then says “origin checked up to the lakehouse”.
- fabscan derives the workspace of a Fabric SQL endpoint from its host name. This is not documented and is checked against your own tenant ID.

### Coverage in the report

- Workspaces checked, with and without Workspace Monitoring
- Models readable, name only or unreadable
- Queries, distinct texts and clients in the period
- Not checked: MDX, truncated queries (more than 400 distinct per client), excluded report queries
- Workspace Monitoring has to be switched on per workspace, exists only on Fabric or Premium capacity and uses capacity.

## What is coming

### 0.9 · Origin across the tenant

planned

fabscan is to read the lineage tables that a lineage notebook writes in the tenant, instead of collecting the tenant itself. That does not turn fabscan into a tenant inventory: it stays with the models that apps and clients actually use.

### After that, with real logs

roadmap

- Classify clients by their traces in the log, with a confidence level
- Extend the queries with user, identity, status and result rows
- Effectiveness of row-level security for observed models: who with write access is not filtered

## Get version 0.8.3

Both files contain fabscan 0.8.3 from 2 Jan 2027. No telemetry, nothing is loaded from elsewhere. Network access happens only in tenant mode and with `--herkunft`, read-only, to the Fabric APIs of your own tenant.

### Skill for Claude

0.8.3 · ZIP · 147 KB

1. In claude.ai open *Settings → Skills* and switch on code execution.
2. Upload `fabscan-skill.zip`.
3. Drop the app repository into the chat as a ZIP and write *“Check my Fabric Apps”*.

For Claude Code: copy the folder `fabscan/` from the ZIP to `.claude/skills/`.

[fabscan-skill.zip 147 KB](../downloads/fabscan-skill.zip)

### Notebook for the tenant

0.8.3 · ipynb · 200 KB

1. Import it into a Fabric workspace and attach a lakehouse as default.
2. Fill in the parameters: `WORKSPACES` (empty means all), `DAYS`, if needed `MONITORING`, `AUSNAHMEN` and `SEVERITY`. `HERKUNFT_ONLINE` loads dataflows and shortcuts (on by default).
3. *Run all*. The report lands in `Files/fabscan`, the findings in the table `fabscan_findings`.

With admin rights the whole tenant, without them your own workspaces. Can be scheduled weekly.

[fabscan_tenant.ipynb 200 KB](../downloads/fabscan_tenant.ipynb)

### Command line

Python 3.10+

```
pip install "git+https://github.com/Losveratos/PowerBI-Kitchen-.git#subdirectory=fabric-app-scanner"
fabscan --version
```

No further dependencies. The repository also has a GitHub Actions example and 228 tests.

[fabric-app-scanner on GitHub](https://github.com/Losveratos/PowerBI-Kitchen-/tree/main/fabric-app-scanner)

fabscan is a Daten-WG tool under the MIT licence and not a Microsoft product. Microsoft Fabric and Power BI are trademarks of Microsoft. Fabric Apps are in preview. How fabscan fits into the chain of MockupKitchen, dwg cli and the visuals: [Fabric App toolchain](../fabric-app-werkzeugkette_en.html#fabscan).

---

## Other versions of this page

- HTML (authoritative): https://datenwgknowledgekitchen.com/fabscan_en.html
- German: [fabscan.html](../fabscan.html) · [fabscan.md](fabscan.md)
- README with all rules (German): [fabric-app-scanner/README.md](../fabric-app-scanner/README.md)
- Toolchain: [fabric-app-werkzeugkette_en.md](fabric-app-werkzeugkette_en.md)
