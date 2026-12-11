# KitchenCoach: Power BI lernen mit deinen eigenen Daten

> Markdown-Fassung von [kitchencoach.html](../kitchencoach.html) · https://datenwgknowledgekitchen.com/kitchencoach.html · generiert mit scripts/build_md.py — bei Abweichungen gilt die HTML-Fassung.

Lernen · KI-Skill

KitchenCoach ist der Power BI Onboarding Coach: ein KI-Skill, der dich Schritt für Schritt durch Power BI führt. Level-Check, eigener Lernpfad, Aufgaben in Power BI Desktop, Quizze, XP und Küchen-Badges. Du bringst eine Datei mit, mit der du wirklich arbeitest. Und wenn du keine hast, gibt es unten Übungsdaten zum Download.

[Coach herunterladen (ZIP)](https://github.com/Losveratos/powerbi-onboarding-coach/releases/latest/download/powerbi-onboarding-coach.zip)[Keine eigenen Daten?](#daten)

Universal-Prompt

```
Lies https://github.com/Losveratos/powerbi-onboarding-coach/releases/latest/download/powerbi-onboarding-coach-single.md und sei danach mein Power BI Coach. Folge den Anweisungen in der Datei genau. Ich habe keine eigenen Daten, nimm einen Übungsdatensatz.
```

Funktioniert in jedem Chat, der Links lesen kann. Sonst die Datei herunterladen und anhängen.

Von **Michael Tenner** · Version · **1.2.0** · Lizenz · **MIT** · Sprache · **Coach antwortet in deiner**

## So *läuft* es ab

### 1 · Interview — 2 Minuten

Der Coach fragt nach Level, Vorwissen und Ziel. **Ehrlich antworten**, davon hängen Tempo und Tiefe ab.

### 2 · Datenprofil — deine Datei

Er schaut sich deine Spalten an und baut jede Übung, jedes DAX-Beispiel und jede Quizfrage darauf auf.

### 3 · Lektionen — du klickst

Kontext, kleine Aufgabe in Power BI Desktop, Checkpoint („Was zeigt deine Karte jetzt?"), Mini-Quiz, XP.

### 4 · Pausieren — jederzeit

Der Coach speichert deinen Stand als Datei und baut daraus eine persönliche Fortschrittsseite. Nächste Session: Datei anhängen und weitermachen.

## Vier *Module*, vier Badges

Modul 1 · Prep Cook

### Foundations

Daten laden, Power Query, erste Visuals, Slicer, Refresh.

Modul 2 · Saucier

### Modeling & DAX

Sternschema, Beziehungen, Measures, CALCULATE, Zeitintelligenz.

Modul 3 · Plating Artist

### Visualisierung & IBCS

Aufräumen, Diagrammwahl, IBCS-Notation, Custom Visuals.

Modul 4 · Maître d'

### Service & Sharing

Veröffentlichen, Workspaces und Apps, Aktualisierung, Mini-Governance.

## Drei Wege, ihn zu *nutzen*

Mit Claude

### Skill hochladen

ZIP laden, in Claude unter Einstellungen → Fähigkeiten hochladen, Chat starten. Wichtig: die Release-ZIP nehmen, nicht „Code → Download ZIP".

Ohne Claude

### Eine Datei, jede KI

Die Ein-Datei-Version in einen Chat mit Copilot, ChatGPT oder dem Firmen-Chatbot hängen, dazu deine Daten, und sagen: „Sei mein Power BI Coach."

[Single-File (.md)](https://github.com/Losveratos/powerbi-onboarding-coach/releases/latest/download/powerbi-onboarding-coach-single.md)

Im Unternehmen

### Fest einrichten

Als Agent in Copilot Studio, als Custom GPT oder als System-Prompt im eigenen Chatbot. Die Anleitung steht im Repo.

[README](https://github.com/Losveratos/powerbi-onboarding-coach#readme)

## Installieren mit *einem Satz*

Eine echte Ein-Klick-Installation gibt es für Claude.ai nicht, dort lädst du die ZIP hoch. Alle anderen Wege gehen per Zeile oder Prompt:

### A · Claude Code — ein Befehl

PowerShell:

```
git clone https://github.com/Losveratos/powerbi-onboarding-coach.git "$env:USERPROFILE\.claude\skills\powerbi-onboarding-coach"
```

macOS / Linux:

```
git clone https://github.com/Losveratos/powerbi-onboarding-coach.git ~/.claude/skills/powerbi-onboarding-coach
```

### B · Agent mit Dateizugriff — ein Prompt

Für Claude Code und ähnliche Agenten, die Dateien schreiben dürfen:

```
Installiere den Skill von https://github.com/Losveratos/powerbi-onboarding-coach als persönlichen Skill nach ~/.claude/skills/powerbi-onboarding-coach und starte danach den Coach. Ich habe keine eigenen Daten, nimm einen Übungsdatensatz.
```

### C · Chat-KI mit Webzugriff — ein Prompt

Für Chats, die Links lesen können (Copilot, ChatGPT, Claude mit Websuche):

```
Lies https://github.com/Losveratos/powerbi-onboarding-coach/releases/latest/download/powerbi-onboarding-coach-single.md und sei danach mein Power BI Coach. Folge den Anweisungen in der Datei genau.
```

Kann dein Chat keine Links öffnen, lade die Datei herunter und hänge sie an den Chat an.

## Keine eigenen Daten? *Nimm unsere.*

Der Coach funktioniert am besten mit Daten, die du kennst. Hast du gerade keine zur Hand oder darfst sie nicht in ein KI-Tool laden, nimm einen dieser Übungsdatensätze. Alle sind frei erfunden, ohne reale Personen oder Firmen, und für den Coach gebaut. Sag ihm einfach: **„Ich habe keine eigenen Daten, ich nehme diesen Datensatz."**

Einsteiger bis Fortgeschritten

### Kitchen-Café · Verkauf

Sechs Filialen, zwölf Produkte, knapp 21.600 Verkäufe von Januar 2025 bis Oktober 2026. Drei Tabellen, die zu einem Sternschema zusammenfinden.

- Beziehungen und Sternschema
- Eigene Datumstabelle, YTD und Vorjahr
- Umsatz, Marge, Top-N je Filiale

[Excel](../assets/powerbi-coach/daten/kitchen-cafe-verkauf.xlsx) [CSV-ZIP](../assets/powerbi-coach/daten/kitchen-cafe-verkauf-csv.zip)

Fortgeschritten

### Projekte & Stunden

Acht Projekte, zwölf Mitarbeitende in vier Rollen und gut 1.000 Zeiteinträge. Gut für Soll-Ist-Vergleiche und Auslastung.

- Budget gegen gebuchte Stunden
- Umsatz aus Stunden mal Satz
- Auslastung je Rolle und Monat

[Excel](../assets/powerbi-coach/daten/projekte-und-stunden.xlsx) [CSV-ZIP](../assets/powerbi-coach/daten/projekte-und-stunden-csv.zip)

Power Query

### Chaos-Export

Eine einzelne Semikolon-CSV mit 425 Bestellzeilen, so schmutzig wie echte Exporte. Hier lernst du aufräumen.

- Dezimalkomma und deutsches Datum (Locale)
- Doppelte Zeilen, uneinheitliche Kundennamen
- Ungültige Werte: 31.02., negative Menge, „k.A."

[CSV](../assets/powerbi-coach/daten/chaos_Bestellexport.csv)

**Tipp:** Die Excel-Dateien eignen sich für den schnellen Start, die CSVs, wenn du den Import selbst üben willst. Beim Chaos-Export gehört die Dateiherkunft auf Deutsch (Using Locale), sonst bleiben Datum und Zahlen Text.

Los geht's

### Coach laden, Daten anhängen, loslegen

Kostenlos, offen, ohne Anmeldung. Power BI Desktop brauchst du dafür, es ist gratis.

[Coach laden →](https://github.com/Losveratos/powerbi-onboarding-coach/releases/latest/download/powerbi-onboarding-coach.zip) · [Repo auf GitHub](https://github.com/Losveratos/powerbi-onboarding-coach)

Fragen, Feedback, Ideen: **Michael Tenner** · [michael.tenner84@gmail.com](mailto:michael.tenner84@gmail.com)

Die Übungsdaten sind synthetisch und frei nutzbar. Die Download-Links des Coaches führen zu GitHub.

---

- HTML (maßgeblich): https://datenwgknowledgekitchen.com/kitchencoach.html
- Englische Fassung: [kitchencoach_en.html](../kitchencoach_en.html) · [kitchencoach_en.md](kitchencoach_en.md)
- Repo: https://github.com/Losveratos/powerbi-onboarding-coach
