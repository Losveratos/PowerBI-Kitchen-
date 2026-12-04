# KitchenCoach: Learn Power BI with your own data

> Markdown version of [kitchencoach_en.html](../kitchencoach_en.html) · https://datenwgknowledgekitchen.com/kitchencoach_en.html · generated with scripts/build_md.py — if the two differ, the HTML version prevails.

Learn · AI skill

KitchenCoach is the Power BI onboarding coach: an AI skill that walks you through Power BI step by step. Level check, personal learning path, tasks in Power BI Desktop, quizzes, XP and kitchen badges. You bring a file you really work with. And if you have none, practice data is waiting below.

[Download the coach (ZIP)](https://github.com/Losveratos/powerbi-onboarding-coach/releases/latest/download/powerbi-onboarding-coach.zip)[No data of your own?](#daten)

Universal prompt

```
Read https://github.com/Losveratos/powerbi-onboarding-coach/releases/latest/download/powerbi-onboarding-coach-single.md and then be my Power BI coach. Follow the instructions in the file exactly. I have no data of my own, use a practice dataset.
```

Works in any chat that can read links. Otherwise download the file and attach it.

By **Michael Tenner** · Version · **1.2.0** · License · **MIT** · Language · **The coach answers in yours**

## How it *works*

### 1 · Interview — 2 minutes

The coach asks about your level, background and goal. **Answer honestly**, pace and depth depend on it.

### 2 · Data profile — your file

It looks at your columns and builds every exercise, DAX example and quiz question on them.

### 3 · Lessons — you click

Context, a small task in Power BI Desktop, a checkpoint ("What does your card show now?"), a mini quiz, XP.

### 4 · Pause — any time

The coach saves your progress as a file and turns it into a personal progress page. Next session: attach the file and carry on.

## Four *modules*, four badges

Module 1 · Prep Cook

### Foundations

Load data, Power Query, first visuals, slicers, refresh.

Module 2 · Saucier

### Modeling & DAX

Star schema, relationships, measures, CALCULATE, time intelligence.

Module 3 · Plating Artist

### Visualization & IBCS

Decluttering, chart choice, IBCS notation, custom visuals.

Module 4 · Maître d'

### Service & Sharing

Publish, workspaces and apps, refresh, mini governance.

## Three ways to *use it*

With Claude

### Upload the skill

Download the ZIP, upload it in Claude under Settings → Skills, start a chat. Important: use the release ZIP, not "Code → Download ZIP".

Without Claude

### One file, any AI

Attach the single-file edition to a chat with Copilot, ChatGPT or your company chatbot, add your data, and say: "Be my Power BI coach."

[Single file (.md)](https://github.com/Losveratos/powerbi-onboarding-coach/releases/latest/download/powerbi-onboarding-coach-single.md)

In a company

### Set it up for good

As an agent in Copilot Studio, as a custom GPT or as the system prompt of your own chatbot. The instructions are in the repo.

[README](https://github.com/Losveratos/powerbi-onboarding-coach#readme)

## Install with *one line*

There is no true one-click install for Claude.ai, there you upload the ZIP. Every other route works with one line or one prompt:

### A · Claude Code — one command

PowerShell:

```
git clone https://github.com/Losveratos/powerbi-onboarding-coach.git "$env:USERPROFILE\.claude\skills\powerbi-onboarding-coach"
```

macOS / Linux:

```
git clone https://github.com/Losveratos/powerbi-onboarding-coach.git ~/.claude/skills/powerbi-onboarding-coach
```

### B · Agent with file access — one prompt

For Claude Code and similar agents that may write files:

```
Install the skill from https://github.com/Losveratos/powerbi-onboarding-coach as a personal skill into ~/.claude/skills/powerbi-onboarding-coach, then start the coach. I have no data of my own, use a practice dataset.
```

### C · Chat AI with web access — one prompt

For chats that can read links (Copilot, ChatGPT, Claude with web search):

```
Read https://github.com/Losveratos/powerbi-onboarding-coach/releases/latest/download/powerbi-onboarding-coach-single.md and then be my Power BI coach. Follow the instructions in the file exactly.
```

If your chat cannot open links, download the file and attach it to the chat.

## No data of your own? *Take ours.*

The coach works best with data you know. If you have none at hand, or you are not allowed to put it into an AI tool, take one of these practice datasets. All of them are made up, with no real people or companies, and built for the coach. Just tell it: **"I have no data of my own, I'll take this dataset."** Note that the column names are in German.

Beginner to advanced

### Kitchen Café · Sales

Six branches, twelve products, about 21,600 sales from January 2025 to October 2026. Three tables that fit together as a star schema.

- Relationships and star schema
- Your own date table, YTD and prior year
- Revenue, margin, top N per branch

[Excel](../assets/powerbi-coach/daten/kitchen-cafe-verkauf.xlsx) [CSV ZIP](../assets/powerbi-coach/daten/kitchen-cafe-verkauf-csv.zip)

Advanced

### Projects & Hours

Eight projects, twelve staff in four roles and just over 1,000 time entries. Good for budget-versus-actual and utilisation.

- Budget against booked hours
- Revenue from hours times rate
- Utilisation by role and month

[Excel](../assets/powerbi-coach/daten/projekte-und-stunden.xlsx) [CSV ZIP](../assets/powerbi-coach/daten/projekte-und-stunden-csv.zip)

Power Query

### Chaos Export

A single semicolon CSV with 425 order lines, as dirty as real exports. This is where you learn to clean up.

- Decimal comma and German dates (locale)
- Duplicate rows, inconsistent customer names
- Invalid values: 31 Feb, negative quantity, "k.A."

[CSV](../assets/powerbi-coach/daten/chaos_Bestellexport.csv)

**Tip:** The Excel files are for a quick start, the CSVs for practising the import yourself. For the Chaos Export, set the file origin to German (Using Locale), otherwise dates and numbers stay text.

Let's go

### Get the coach, attach data, start

Free, open, no sign-up. You need Power BI Desktop, which is free too.

[Get the coach →](https://github.com/Losveratos/powerbi-onboarding-coach/releases/latest/download/powerbi-onboarding-coach.zip) · [Repo on GitHub](https://github.com/Losveratos/powerbi-onboarding-coach)

Questions, feedback, ideas: **Michael Tenner** · [michael.tenner84@gmail.com](mailto:michael.tenner84@gmail.com)

The practice data is synthetic and free to use. The coach download links lead to GitHub.

---

- HTML (authoritative): https://datenwgknowledgekitchen.com/kitchencoach_en.html
- German version: [kitchencoach.html](../kitchencoach.html) · [kitchencoach.md](kitchencoach.md)
- Repo: https://github.com/Losveratos/powerbi-onboarding-coach
