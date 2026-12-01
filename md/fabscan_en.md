# fabscan · Governance checks for Fabric Apps

> Markdown version of [fabscan_en.html](../fabscan_en.html) · https://datenwgknowledgekitchen.com/fabscan_en.html · generated with scripts/build_md.py — if the two differ, the HTML version prevails.

Tool · Version 0.7.0 · As of 1 Dec 2026

Does the Fabric App use the measures of the semantic model or its own logic? Does everyone see only what they are allowed to see? Does everything come from the model? fabscan reads app code, models and the queries that were actually executed, and writes the result as a plain-language report: a traffic light per topic, actions with owners, and the trend since the last run.

read-only · Python 3.10+, no dependencies · works without admin rights · CLI, Claude skill, Fabric notebook · MIT licence

**Diagram: How fabscan works.** Four inputs: the app repository with code, queries, rayfin.yml and the model as TMDL; workspaces and models through the Fabric API; the executed DAX queries from Workspace Monitoring; the Fabric notebook that runs the same process in the tenant. fabscan checks them read-only with five rule groups: does the app calculate on its own, is the data path complete, identity, row-level security and third-party servers, altered filters or measures, recalculated values. Exceptions with a reason, fabscan.json per app, the previous run for the trend and pseudonyms for people are taken into account. The output is a report with a traffic light per topic, in tenant mode preceded by coverage (one number, row security, data path, data egress, attribution; states clean, review, critical, not checkable), a list of actions with trend, and data as JSON, CSV and a Delta table. Decision makers, the governance team and the app team act on it; the app team fixes and checks again. Dashed and marked as coming with 0.8: the origin of the app models from dataflows, shortcuts and lakehouse, as a second question in the data path topic.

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
| `fabscan --config FILE` | `fabscan.json` (default in the checked folder, plus one per app in the app folder) |
| `fabscan fetch -w WORKSPACE` | check a workspace directly, without `-w` all active ones |
| `fabscan fetch --ohne-admin` | go straight to workspace mode, own workspaces only |
| `fabscan fetch --monitoring URI=DATABASE` | name the monitoring database instead of letting fabscan search for it |
| `fabscan fetch --include-reports` | also check queries from Power BI reports (default: excluded) |
| `fabscan --scan-result scan.json --query-log logs.csv` | with exported files, no connection at all |
| `fabscan notebook` | write the Fabric notebook for the tenant scan |
| `fabscan skill` | install the skill to `~/.claude/skills/fabscan`, with `--zip file.zip` for claude.ai |

## What you need and what fabscan then sees

fabscan only reads. Sign in with `az login` or a service principal (`AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`); in the notebook it uses the account that runs it.

| Mode | Requirement | What fabscan sees |
| --- | --- | --- |
| Repository | Read access to the app repository, Python 3.10 or later. No connection to Fabric. | App code, queries, `rayfin.yml` and the models as TMDL in the repository or via `--models` and `fabscan.json`. |
| Without admin | Member of the workspace. At least the Contributor role for `getDefinition`. With read access only you need Build permission; fabscan then reads tables, columns and measures via `INFO.VIEW`. For the queries, Workspace Monitoring and read access to its KQL database; without monitoring the report shows the model overview only. | Your own workspaces only, no tenant settings required. With read-only access, DAX expressions and roles are missing: row security shows “?”. The report is marked as a partial scan. |
| With admin | Fabric administrator or a service principal allowed to use admin APIs. Tenant settings *Enhance admin APIs responses with detailed metadata* and *… with DAX and mashup expressions*. Workspace Monitoring in every workspace with models, ideally routed to one central eventhouse. | All active workspaces, models with measures and roles through the Scanner API, queries from monitoring, coverage across the tenant. |

> Fabric admin rights do not grant data access. To read the query logs the checking account needs at least the Contributor role in the central monitoring workspace, otherwise the databases stay unreadable. An unreadable database does not stop the run, it is listed in the coverage.

## Five questions instead of one score

Per app or client each topic gets one of four states. A finding takes precedence over “not checkable”. Notes and deliberately accepted findings do not affect the colours. The German label used in the report is shown in brackets.

**One number (Eine Zahl)**

*Does the app calculate on its own or change figures?* Critical when it overrides a measure or recalculates a model figure differently.

**Row security (Zeilensicherheit)**

*Does everyone see only what they are allowed to see?* Critical with an app identity on the model or a service principal on a model with RLS, because RLS does not filter service principals.

**Data path (Datenweg)**

*Does everything come from the model?* Critical when fields or tables are missing or the app reads past the model with its own identity.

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
| LIN · data path | Is the path app, query, model complete? | field or table missing in the model, model not in the repository, lakehouse bypassing the model |
| SEC · security | Who accesses data, and where does it go? | app identity instead of user, anonymous data role, secrets, hidden fields, third-party servers and fonts, browser storage |
| QRY · altered query | Are filters or measures tampered with? | measure overridden, `ALL` and `REMOVEFILTERS`, hard-coded filter values, text replacement |
| DEV · deviation | Does the app deviate from the model? | rounding or cleaning in the query, model figure recalculated in code |

Fixed filters that the app shows to its users are declared in `fabscan.json` under `visibleFilters`. They then become notes and do not count for the traffic light.

```json
{
  "models": ["../../Finance.SemanticModel"],
  "visibleFilters": [{"column": "'Calendar'[Year]", "values": [2026]}]
}
```

Findings that were reviewed and are intended go into `fabscan-ausnahmen.json` with a reason, by finding ID or by rule with wildcards. An exception without a reason does not apply, and after the date in `bis` the finding counts again.

```json
{"ausnahmen": [
  {"id": "3f2a9c1b7d4e", "begruendung": "Demo data, everyone may see everything",
   "verantwortlich": "Team Finance", "bis": "2027-03-31"}
]}
```

## One folder per run

Always write to the same folder, and fabscan compares with the previous run on its own.

| File | For whom and what for |
| --- | --- |
| `bericht.html` | People. On top coverage (tenant mode), trend, traffic light per topic and the three most important actions; below the overview, the action list, the history and the occurrences per app. One file without external resources. |
| `zusammenfassung.md` | chat, pull request, ticket |
| `befunde.json`, `befunde.csv` | Further processing in Power BI or a Fabric App. One row per finding with a stable `finding_id`, status open, accepted or expired, first seen and topic (data contract version 3) |
| `verlauf.json` | The last 52 runs: red, yellow and grey apps per topic, plus coverage |
| `fabscan_findings` | Delta table from the notebook with the same columns, for a report across all runs |

### Action list

Groups critical and review findings per rule across all apps into one row: what is wrong, next step, who acts, rough effort, affected apps, status.

### Trend

“3 new, 5 fixed, 12 unchanged, 2 deliberately accepted”, plus new and vanished apps or clients. Fixed only counts if the app was checked again.

### Pseudonyms

Where user IDs appear, they show as “Kennung-” plus eight characters, stable across runs. Today findings only name technical identities, which stay readable. Clear text only with `--klarnamen`.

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

### Coverage in the report

- Workspaces checked, with and without Workspace Monitoring
- Models readable, name only or unreadable
- Queries, distinct texts and clients in the period
- Not checked: MDX, truncated queries (more than 400 distinct per client), excluded report queries
- Workspace Monitoring has to be switched on per workspace, exists only on Fabric or Premium capacity and uses capacity.

## What is coming

### 0.8 · Origin of the app models

in progress

The data path topic gets a second question: not only “does everything come from the model”, but also “where does the model come from”. fabscan follows the partitions of the app models through lakehouse, dataflows and shortcuts back to the source. Local files, personal storage or data embedded in the model become visible that way. Not released yet, the downloads on this page are 0.7.0.

### After that, with real logs

roadmap

- Classify clients by their traces in the log, with a confidence level
- Extend the queries with user, identity, status and result rows
- Effectiveness of row-level security for observed models: who with write access is not filtered

## Get version 0.7.0

Both files contain fabscan 0.7.0 from 25 Nov 2026. No telemetry, nothing is loaded from elsewhere. Network access happens only in tenant mode, read-only, to the Fabric APIs of your own tenant.

### Skill for Claude

0.7.0 · ZIP · 98 KB

1. In claude.ai open *Settings → Skills* and switch on code execution.
2. Upload `fabscan-skill.zip`.
3. Drop the app repository into the chat as a ZIP and write *“Check my Fabric Apps”*.

For Claude Code: copy the folder `fabscan/` from the ZIP to `.claude/skills/`.

[fabscan-skill.zip 98 KB](../downloads/fabscan-skill.zip)

### Notebook for the tenant

0.7.0 · ipynb · 134 KB

1. Import it into a Fabric workspace and attach a lakehouse as default.
2. Fill in the parameters: `WORKSPACES` (empty means all), `DAYS`, if needed `MONITORING` and `AUSNAHMEN`.
3. *Run all*. Report and raw data land in `Files/fabscan`, the findings in the table `fabscan_findings`.

With admin rights the whole tenant, without them your own workspaces. Can be scheduled weekly.

[fabscan_tenant.ipynb 134 KB](../downloads/fabscan_tenant.ipynb)

### Command line

Python 3.10+

```
pip install "git+https://github.com/Losveratos/PowerBI-Kitchen-.git#subdirectory=fabric-app-scanner"
fabscan --version
```

No further dependencies. The repository also has a GitHub Actions example and 128 tests.

[fabric-app-scanner on GitHub](https://github.com/Losveratos/PowerBI-Kitchen-/tree/main/fabric-app-scanner)

fabscan is a Daten-WG tool under the MIT licence and not a Microsoft product. Microsoft Fabric and Power BI are trademarks of Microsoft. Fabric Apps are in preview. How fabscan fits into the chain of MockupKitchen, dwg cli and the visuals: [Fabric App toolchain](../fabric-app-werkzeugkette_en.html#fabscan).

---

## Other versions of this page

- HTML (authoritative): https://datenwgknowledgekitchen.com/fabscan_en.html
- German: [fabscan.html](../fabscan.html) · [fabscan.md](fabscan.md)
- README with all rules (German): [fabric-app-scanner/README.md](../fabric-app-scanner/README.md)
- Toolchain: [fabric-app-werkzeugkette_en.md](fabric-app-werkzeugkette_en.md)
