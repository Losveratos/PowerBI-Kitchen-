# dwg cli · Fabric App und Power-BI-Bericht aus einer App-Spec

> Markdown-Fassung von [dwg-cli.html](../dwg-cli.html) · https://datenwgknowledgekitchen.com/dwg-cli.html · generiert mit scripts/build_md.py — bei Abweichungen gilt die HTML-Fassung.

Werkzeug · Version 0.2.0 · frühe Vorschau · Stand 09.12.2026

Du beschreibst Berichtsseiten einmal als App-Spec (JSON). dwg baut daraus die Seiten einer Microsoft Fabric App und denselben Bericht als Power-BI-Projekt, beide mit den Visuals ChartKitchen und P&L Statement byDatenWG, mit denselben Bindungen und demselben Layout. Skizziert wird gemeinsam mit Claude in MockupKitchen, geprüft wird vor dem Bau.

Plugin für Claude Code · Node ab 20, ohne npm install · läuft lokal, keine Telemetrie · Skill und MCP-Server · MIT-Lizenz

**Schaubild: So arbeitet die dwg cli.** Drei Eingänge: die App-Spec als JSON, das Semantikmodell als TMDL und die Visuals ChartKitchen und P&L Statement. Die dwg cli prüft die Spec und baut daraus die Seiten einer Fabric App (Rayfin, React) und den Power-BI-Bericht als PBIP. MockupKitchen ist die Skizze dazu: dwg öffnet die Spec dort, ein Klick schreibt sie zurück. Claude Code steuert dwg über das Plugin mit Skill und MCP-Server.

*Die dwg cli liest die App-Spec, die Felder aus dem Semantikmodell und die Visual-Pakete. Welches Ziel entsteht, entscheidet der Befehl: Fabric App, Power-BI-Bericht oder beides. Die Skizze in MockupKitchen ist kein eigener Datenbestand, sie ist dieselbe Spec in einer Oberfläche. Ein Kasten führt zur passenden Stelle auf dieser Seite.*

## Eine Beschreibung statt zweier Handarbeiten

Fabric Apps haben keine Berichtsoberfläche, jede Seite wäre Handarbeit in React. Und wo es App und Bericht gibt, sollen beide dasselbe zeigen. dwg macht aus der Seite eine Datei, die Mensch und Agent lesen können.

### Eine Spec, zwei Ziele

`dwg app page` schreibt die Seiten in eine Rayfin-App, `dwg pbip pages` in ein Power-BI-Projekt. Die Spec bleibt dieselbe.

### Skizzieren im Gespräch

Claude öffnet die Spec in MockupKitchen. Du schiebst Kacheln, Claude ändert mit, ein Klick schreibt die Spec zurück.

### Prüfen vor dem Bau

`dwg check` prüft Aufbau, Rollen und Felder gegen das Semantikmodell, auf Wunsch auch Szenarien, Skalen und Notation.

### Original-Visuals

In der App läuft derselbe Code der Visuals wie in Power BI. Ein Paritätstest vergleicht beide Bilder.

## Zwei Wege

Für die Arbeit mit Claude reicht das Plugin. Den Klon braucht, wer dwg weiterentwickelt, Tests laufen lässt oder die Visuals neu baut.

### 1 · Plugin für Claude Code

zwei Zeilen

In einer Sitzung von Claude Code (Terminal, Desktop-App oder IDE):

```
/plugin marketplace add Losveratos/dwg-cli
/plugin install dwg@dwg-cli
```

Danach eine neue Sitzung starten oder `/reload-plugins`. Das Plugin bringt den Skill `dwg` und den MCP-Server `dwg` mit. MockupKitchen kommt von dieser Website, ein Klon ist nicht nötig.

Aktualisieren: `/plugin marketplace update dwg-cli`. Mit `--scope project` steht das Plugin in den Einstellungen des Projekts, dann hat es das ganze Team.

### 2 · Repo klonen

mit Tests und Build

```
git clone https://github.com/Losveratos/dwg-cli
cd dwg-cli
node install.mjs
```

Der Installer prüft Node, git und npm, installiert die Pakete, lädt Chromium für die Browser-Tests, kopiert den Skill nach `~/.claude/skills/dwg` und endet mit einem Selbsttest:

```
✓ dwg geprüft: 13 ok, 3 Hinweise, 0 Fehler
```

Später: `node dwg.mjs doctor` prüft, `node dwg.mjs update` holt den neuen Stand.

### Voraussetzungen

beide Wege

- **Node.js ab 20** im `PATH` und **git**. Das Plugin braucht kein `npm install`.
- **Python 3** für die Übergabe aus MockupKitchen.
- **Nur für den Deploy:** Rayfin-CLI im App-Ordner, Fabric CLI `fab`, zum Prüfen `te`, `pbir` nur mit `--pbir`.
- **Internet** beim Öffnen von MockupKitchen. Spec und Modell bleiben auf dem Rechner.

## Die Ausgabe nach der Installation

Aus einer Shell geht dasselbe mit `claude plugin …`. Die Version ist der Commit von `main`, aus dem das Plugin stammt. In Claude Code zeigt `/mcp` den Server `dwg`, die Werkzeuge heißen `mcp__plugin_dwg_dwg__kitchen_open` und so weiter.

### Installieren

zwei Befehle

```
> claude plugin marketplace add Losveratos/dwg-cli
Cloning repository (timeout: 120s): https://github.com/Losveratos/dwg-cli.git
Clone complete, validating marketplace…
✔ Successfully added marketplace: dwg-cli (declared in user settings)

> claude plugin install dwg@dwg-cli
Installing plugin "dwg@dwg-cli"...
✔ Successfully installed plugin: dwg@dwg-cli (scope: user)
```

### Prüfen

Plugin und Server

```
> claude plugin list
  ❯ dwg@dwg-cli
    Version: d118b70a1706
    Status: ✔ enabled

> claude mcp list
plugin:dwg:dwg: node …/plugins/cache/dwg-cli/dwg/d118b70a1706/dwg.mjs mcp --live - ✓ Connected
```

## Vier Schritte bis zur Seite

Die Beispiel-Spec `specs/showcase.json` liegt im Plugin. Mit einer eigenen Spec im Projekt geht es genauso, Pfade gelten ab dem Projektordner.

1. Zu Claude sagen: *„Öffne specs/showcase.json in MockupKitchen.“* Claude ruft `kitchen_open` auf und nennt die Adresse der Skizze: ``` showcase.json offen in MockupKitchen (live): 47 Seiten, 94 Kacheln. Ansicht: http://127.0.0.1:55838/mockup-kitchen.html?dwg=…&token=… ```
2. Die Adresse öffnet die Skizze im Browser, in der Desktop-App im Browser-Bereich. Seiten und Kacheln ändern, dann *„Zurück an dwg“* klicken: dwg schreibt die App-Spec.
3. *„Prüf die Spec gegen mein Modell.“* Claude ruft `dwg_check` auf: ``` 47 Seiten, 94 Kacheln, 0 Fehler, 0 Warnungen, 0 Hinweise ```
4. *„Bau daraus die Fabric App“* oder *„den Power-BI-Bericht“*. Für Fabric zeigt `dwg_deploy` erst den Plan und läuft nur nach deiner ausdrücklichen Freigabe.

## Was Claude mit dem Plugin kann

Der MCP-Server bringt diese Werkzeuge mit. Dieselben Schritte gehen auch von Hand auf der Kommandozeile.

| Werkzeug | Was es tut |
| --- | --- |
| `kitchen_open`, `kitchen_attach` | App-Spec in MockupKitchen öffnen oder an eine offene Skizze anhängen. |
| `kitchen_get_state`, `kitchen_apply`, `kitchen_wait` | Skizze lesen, live ändern (JSON Patch), auf deinen Klick warten. |
| `kitchen_handover` | Skizze als App-Spec in den genannten Pfad schreiben. |
| `dwg_check` | Spec prüfen, auf Wunsch gegen ein Semantikmodell (TMDL). |
| `dwg_build_app`, `dwg_build_pbip` | Seiten in eine Rayfin-App oder einen PBIP-Bericht schreiben. |
| `dwg_deploy` | Erst der Plan. Mit Freigabe spielt es App und Bericht nach Fabric aus. |

| Befehl | Zweck |
| --- | --- |
| `dwg check --spec <datei> [--model …]` | Spec ohne App und Bericht prüfen |
| `dwg mockup open --spec <datei> --live` | Spec in MockupKitchen öffnen und zurückschreiben |
| `dwg app page --app … --spec … --connector …` | Seiten in eine Rayfin-App schreiben |
| `dwg pbip pages --report … --spec …` | Seiten in ein Power-BI-Projekt schreiben |
| `dwg templates` | Vorlagen von ChartKitchen (C01 …) und P&L (T01A …) ansehen |
| `dwg deploy … --plan` | Plan für Fabric zeigen, ohne etwas auszuführen |
| `dwg doctor` | Installation prüfen (nur im Repo-Klon und im Plugin aus GitHub) |

## Lokal, ohne Telemetrie

Alles läuft auf deinem Rechner. Das Plugin hat keine Hooks, speichert keine Zugangsdaten und fragt keine ab.

**Läuft** Der MCP-Server `node dwg.mjs mcp --live` aus dem Plugin-Ordner. Er startet dwg für Prüfen und Bauen erneut und Python für die Übergabe.

**Lädt** Die MockupKitchen-Seite von `datenwgknowledgekitchen.com`, nur per GET. Inhalte von Spec und Modell gehen nirgendwohin.

**Lauscht** Ein HTTP-Server auf `127.0.0.1` mit zufälligem Port und Token für die offene Skizze. Er endet mit der Sitzung.

**Schreibt** Nur in Pfade, die du oder Claude nennen, dazu eine Sicherung des Entwurfs im Temp-Ordner.

**Deploy** Startet deine eigenen Werkzeuge `fab`, `rayfin`, `te` und mit `--pbir` auch `pbir` mit deiner Anmeldung, erst nach Freigabe. dwg sieht keine Tokens.

## Fünf häufige Fälle

| Zeichen | Ursache | Abhilfe |
| --- | --- | --- |
| Windows: Marketplace „nicht gefunden“ | Benutzername über 33 Zeichen, Git ohne lange Pfade | `git config --global core.longpaths true`, dann erneut hinzufügen |
| Server `dwg` fehlt in `/mcp` | Sitzung lief schon vor der Installation | neue Sitzung oder `/reload-plugins` |
| Server startet nicht | Node fehlt oder ist älter als 20 | `node --version`, Node aktualisieren |
| `dwg validate` meldet fehlende Pakete | Plugin ohne npm-Pakete | einmal `npm ci` im Plugin-Ordner oder das Repo klonen |
| MockupKitchen bleibt leer | keine Verbindung zu dieser Website | Netz prüfen, mit Kitchen-Klon geht `dwg mockup open` auch lokal |

## Frühe Vorschau

1. Version 0.2.0, frühe Vorschau: Befehle und Spec können sich ändern. Das Plugin folgt `main` ohne feste Version.
2. Fabric Apps (Rayfin) sind bei Microsoft in Preview.
3. Das Plugin läuft in Claude Code. Für Claude Desktop im Chat baut `node mcp/mcpb.mjs` ein MCP-Bundle. Auf claude.ai im Browser läuft der lokale Server nicht.
4. Der Skill ist deutsch geschrieben, Claude antwortet in deiner Sprache.
5. Die Visuals sind von IBCS inspiriert, nicht zertifiziert.

## Wichtige Links

### dwg cli auf GitHub

Quelle

- [Installieren Schritt für Schritt](https://github.com/Losveratos/dwg-cli/blob/main/docs/plugin-installieren.md)
- [README mit allen Befehlen (englisch)](https://github.com/Losveratos/dwg-cli#readme)
- [Handbuch](https://github.com/Losveratos/dwg-cli/blob/main/docs/handbuch.md)
- [App-Spec im Detail](https://github.com/Losveratos/dwg-cli/blob/main/skill/dwg/references/app-spec.md)
- [Änderungen](https://github.com/Losveratos/dwg-cli/blob/main/CHANGELOG.md)
- [Fragen und Fehler](https://github.com/Losveratos/dwg-cli/issues)

### Bausteine auf dieser Website

Kitchen

- [MockupKitchen](../mockup-kitchen.html)
- [ChartKitchen, Doku](../chartkitchen-doku.html)
- [P&L Statement, Doku](../pnl-doku.html)
- [Sicherheit und Betrieb der Visuals](../visuals-sicherheit.html)

### Einordnung

Kette

- [Fabric-App-Werkzeugkette](../fabric-app-werkzeugkette.html#dwg)
- [fabscan: Governance-Prüfung für Fabric Apps](../fabscan.html)
- [dwg cli kurz erklärt](../dwg-cli-einstieg.html), auch als [fünf Folien](../talks/dwg-cli/?lang=de)
- [Vortrag Data Bash 2026, Folien](../talks/databash-2026/?lang=de)

dwg cli ist ein Werkzeug der Daten-WG unter MIT-Lizenz und kein Produkt von Microsoft oder Anthropic. Microsoft Fabric und Power BI sind Marken von Microsoft, Claude ist eine Marke von Anthropic, IBCS® ist eine Marke der IBCS Association. Fabric Apps sind in Preview.

---

## Weitere Fassungen dieser Seite

- HTML (maßgeblich): https://datenwgknowledgekitchen.com/dwg-cli.html
- Englisch: [dwg-cli_en.html](../dwg-cli_en.html) · [dwg-cli_en.md](dwg-cli_en.md)
- Quellcode und README: https://github.com/Losveratos/dwg-cli
- Werkzeugkette: [fabric-app-werkzeugkette.md](fabric-app-werkzeugkette.md)
