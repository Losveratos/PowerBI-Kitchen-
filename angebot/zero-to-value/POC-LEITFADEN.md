# Zero to Value · Fabric Apps on Claude
## PoC-Leitfaden und Checkliste

> Daten-WG by platformimpulse · Stand 8. Dezember 2026 · intern und für Interessenten, nicht indiziert
> Aussagen zu Fabric Apps geprüft gegen Microsoft Learn am 08.12.2026 (Quellen am Ende).
> Fabric Apps und das Rayfin SDK sind **Preview**.

---

## 1. Worum es geht

**Code first für Self-Service.** Ein Coding-Agent baut aus einer abgestimmten Skizze und einem
vorhandenen Semantikmodell eine Fabric App: in Stunden, nicht Wochen. Damit daraus kein
Wildwuchs wird, laufen drei Leitplanken mit:

1. **Ein Modell, eine Wahrheit.** Die App fragt das Semantikmodell per DAX ab. Kennzahlen
   bleiben Measures im Modell, nicht Rechenlogik im Browser.
2. **Ein Standard statt Feuerwerk.** ChartKitchen und P&L Statement bringen eine IBCS-inspirierte
   Notation mit (AC, PY, PL, FC, Abweichungen, Skalierung). Die dritte App liest sich wie die erste.
3. **Prüfen gehört zur Kette.** DAX-Stichproben gegen Kontrollwerte, Browser-Tests,
   fabscan für Governance. Push, Merge und Deploy gibt ein Mensch frei.

**Beleg aus der eigenen Werkstatt** (Durchlauf vom 01.12.2026, protokolliert, synthetische Daten):
von den Rohdaten zur deployten App in **49:15 Minuten**, Endstand nach unabhängiger Prüfung
in **60:07 Minuten**. Ergebnis: drei Seiten, 16 Kacheln, Direct-Lake-Modell mit 131 Measures,
fabscan 0 kritisch. Eine Änderung nach Feedback: **17 Minuten** bis zum Deploy.

---

## 2. Die Stufen

| Stufe | Für wen | Umfang | Ergebnis |
|---|---|---|---|
| **0 · Mise en place** | alle, Pflicht | Checkliste vorab, Setup-Sprechstunde ca. 2 h | Zugänge, Tenant-Einstellungen, Kapazität, Workspaces, Rechte und Werkzeuge stehen vor Tag 1 |
| **1 · Zero** (Enablement) | Teams ohne PBIP-, Git- oder CLI-Erfahrung | 2 Tage inhouse, bis 10 Personen | Erste eigene App auf dem eigenen Modell, Setup und Werkzeuge verstanden |
| **2 · Value** (PoC) | im Anschluss an Zero oder direkt | 5 bis 10 Tage, Festpreis nach Vorgespräch | Eine abgenommene Fach-App auf dem Kundenmodell mit fabscan-Bericht und Übergabe |
| **★ Hero** (Kompakt) | Teams mit PBIP, Git und CLI | 2 bis 3 Tage | Enablement und PoC in einem, mit erprobtem Setup |

Zero und Value lassen sich kombinieren (Enablement am Use Case des PoC). Alle Stufen laufen
inhouse und mit den eigenen Daten bzw. dem eigenen Semantikmodell.

---

## 3. Checkliste Mise en place (vor Tag 1)

**Tenant (Fabric-Admin)**
- [ ] Tenant-Einstellung **Fabric Apps** aktiviert (ganze Organisation oder Sicherheitsgruppe der Teilnehmenden)
- [ ] **Semantic Model Execute Queries REST API** aktiviert (Developer settings)
- [ ] Region der Kapazität unterstützt Fabric Apps (Fabric region availability)
- [ ] Optional: Git-Integration für Workspaces erlaubt (für Versionierung des App-Items)

**Kapazität und Lizenz**
- [ ] Entwicklungs-Workspace auf **F-, Trial- oder P-Kapazität** (volle Funktionen) — oder bewusst der **Pro-Weg** (von Microsoft verwaltete Kapazität, App-Datenbank bis 1 GB, keine Functions, kein Dateispeicher; Modell-Konnektor geht)
- [ ] Zweiter Workspace als Test/Produktiv (für den Nachweis „aus dem Repo reproduzierbar“)
- [ ] Capacity Metrics App zugänglich (CU-Verbrauch messen)

**Rechte**
- [ ] Teilnehmende: Contributor, Member oder Admin im Entwicklungs-Workspace
- [ ] **Read und Build** auf dem Semantikmodell (auch für jeden späteren Leser — der Modell-Konnektor arbeitet nur delegiert)
- [ ] Workspace-ID und Item-ID des Semantikmodells

**Arbeitsplatz**
- [ ] Node.js (aktuelle LTS, Learn nennt 20+ bzw. 24 im Training), Git, VS Code oder Terminal
- [ ] Claude Code mit Zugang (Firmen-Account oder API, je nach Datenschutzvorgabe)
- [ ] Browser-Anmeldung an Fabric aus dem Arbeitsplatz möglich (Rayfin CLI fragt interaktiv)
- [ ] npm-Registry und GitHub erreichbar (Proxy!)
- [ ] Optional: Fabric CLI (`fab`), Tabular Editor CLI (`te`), Python 3 für fabscan

**Fachlich**
- [ ] Use Case, Leser und die Entscheidung, die die App auslösen soll
- [ ] Liste der Kennzahlen mit Kontrollwerten (z. B. Umsatz Vorjahr gesamt)
- [ ] Ansprechpartner Fachbereich für Skizze und Abnahme

---

## 4. Enablement-Module (Zero, 2 Tage)

| # | Modul | Inhalt |
|---|---|---|
| 1 | Was Fabric Apps sind und was nicht | Item-Typ, Rayfin SDK und CLI, Konnektoren; App oder Power-BI-Bericht? Lizenzwege; Preview und Regionen; Abgrenzung zu Power BI Desktop for Apps und der Copilot-Vorlage |
| 2 | Setup und Werkzeuge | Rayfin CLI, Claude Code, Git, `fab`, `te`; Workspaces für Entwicklung und Produktion; Git-Integration für das Item plus Quellcode im Repo; Deployment Pipelines |
| 3 | Das Modell bleibt die Quelle | Semantikmodell-Konnektor, DAX-Abfragen, Measures statt Browser-Logik; Grenzen der Execute-Queries-API |
| 4 | Das Playbook | MockupKitchen → App-Spec → ChartKitchen/P&L → dwg cli → Rayfin; Notation als Leitplanke |
| 5 | Sicherheit und Rechte | Item-Rechte (Run, Edit, Reshare), Build-Recht der Leser, delegiert vs. App-Identität, `@role`, Geheimnisse |
| 6 | Prüfen und Freigeben | DAX-Stichproben, Playwright, Paritätstest, fabscan; Wer gibt was frei |
| 7 | Praxis | Erste eigene App von der Skizze bis zum Deploy, am eigenen Modell |

---

## 5. PoC-Ablauf (Value, 5 bis 10 Tage)

| Phase | Dauer | Was passiert | Ergebnis |
|---|---|---|---|
| 1 · Klären | ½ Tag | Use Case, Leser, Entscheidungen, Kennzahlen; App, Bericht oder beides | Steckbrief und Kontrollwerte |
| 2 · Skizzieren | ½–1 Tag | MockupKitchen mit dem Fachbereich | abgestimmtes Mockup, `mockup-spec.json` |
| 3 · Modell prüfen | ½–1 Tag | fehlende Measures mit `te`, Formate, RLS prüfen | Modell bereit, Änderungen als TMDL im Git |
| 4 · Bauen | 2–4 Tage | dwg cli bzw. Rayfin, iterativ, Reviews mit dem Fachbereich | deployte App im Entwicklungs-Workspace |
| 5 · Prüfen | 1 Tag | DAX-Stichproben, Playwright, fabscan, Test mit echtem Leser-Konto, CU messen | Prüfprotokoll, fabscan-Bericht |
| 6 · Übergeben | ½ Tag | Repo, Betriebsnotiz, Deploy in zweiten Workspace, Bewertung | Entscheidung: weiter, Pilot oder Stopp |

### Rollen

| Rolle | Wer | Aufgabe |
|---|---|---|
| Lead und Bau | Daten-WG | Plan, Agent-Steuerung, Code, Prüfung |
| Fachbereich | Kunde | Skizze, Reviews, Abnahme |
| Modellverantwortung | Kunde (BI) | Measures, RLS, Freigabe von Modelländerungen |
| Fabric-Admin | Kunde (IT) | Tenant-Einstellungen, Kapazität, Workspaces, Git |
| Security / Datenschutz | Kunde | Freigabe Identitäten, Datenfluss zum KI-Dienst |

### Abnahmekriterien (Vorschlag)

1. Alle vereinbarten Kennzahlen stimmen mit DAX auf dem Modell überein (Kontrollwerte, Abweichung 0).
2. Keine Rechenlogik im App-Code ohne Test und Dokumentation.
3. fabscan ohne kritischen Befund; Hinweise begründet oder als Ausnahme dokumentiert.
4. Ladezeit je Seite und CU-Verbrauch gemessen und dokumentiert.
5. Die App lässt sich aus dem Repository in einen zweiten Workspace deployen.
6. Test mit einem Leser-Konto ohne Entwicklerrechte (sieht nur, was es im Modell sehen darf).

---

## 6. Risiken, offen benannt

| Risiko | Wirkung | Umgang |
|---|---|---|
| Preview-Status | APIs und CLI ändern sich, kein SLA | CLI-Version pinnen, PoC statt Produktivzusage, Wiederholbarkeit aus dem Repo |
| Region | Nicht jede Region unterstützt Fabric Apps | Vor dem Vorgespräch prüfen |
| Build-Recht für Leser | Leser brauchen Read und Build auf dem Modell | Bewusst entscheiden, über Gruppen vergeben, mit RLS kombinieren |
| Logik wandert in den Code | zwei Wahrheiten | Measures im Modell, fabscan prüft Abfragen und Browser-Rechnungen |
| Throttling | 120 Abfragen pro Minute je Nutzer, 100.000 Zeilen je Abfrage | Abfragen bündeln, TOPN, Kacheln sparsam |
| Kapazität | kleine SKUs drosseln | CU messen, Last im PoC testen |
| App-Identität | SQL-Konnektoren nutzen standardmäßig die Identität des App-Besitzers | delegiert wählen oder Rechte der App-Identität minimal halten; fabscan meldet es |
| Git | Item-Sync enthält nur das gebaute Paket | Quellcode im eigenen Ordner, Geheimnisse nie im Repo |
| Admin-Sperre | Admins können Apps sperren | Governance-Absprache vorab |
| Datenfluss zum KI-Dienst | Modell-Metadaten und Abfrageergebnisse gehen an den Agenten | Demodaten oder freigegebene Daten, Vorgaben im Vorgespräch klären |

---

## 7. Mehrwert in einem Satz je Zielgruppe

- **Fachbereich:** sieht in Tag 1 eine Skizze und in Woche 1 eine laufende App mit den eigenen Zahlen.
- **BI-Team:** Das Modell bleibt die Quelle; die App ist eine weitere Oberfläche, keine zweite Wahrheit.
- **IT und Governance:** Jede App ist im Git, geprüft, mit Befunden und Verantwortlichen.
- **Management:** Kosten und Nutzen sind nach 2 Wochen messbar, nicht nach 2 Quartalen.

---

## 8. Werkzeuge

| Werkzeug | Herkunft | Rolle |
|---|---|---|
| MockupKitchen | Daten-WG, Browser | Seiten skizzieren, Spec exportieren |
| ChartKitchen byDatenWG | Daten-WG, Open Source | Diagramme mit Szenario-Notation, in App und Bericht |
| P&L Statement byDatenWG | Daten-WG, Open Source | GuV und Finanztabellen |
| dwg cli | Daten-WG, frühe Vorschau | Spec + Modell + Visuals → App, PBIP oder beides |
| fabscan | Daten-WG, 0.8.1 | Governance-Prüfung für Apps und Tenant |
| Rayfin CLI | Microsoft, Preview | App-Item anlegen und deployen |
| Fabric CLI (`fab`) | Microsoft | Workspaces, Lakehouse, Import |
| Tabular Editor CLI (`te`) | Tabular Editor | Modell als TMDL prüfen und ändern |
| Claude Code | Anthropic | Agent plant, schreibt, prüft |
| Playwright | Microsoft | Browser-Tests |

---

## Quellen (Microsoft Learn, abgerufen 08.12.2026)

- What are Fabric Apps? — learn.microsoft.com/fabric/apps/overview
- Choose a licensing option for Fabric Apps — learn.microsoft.com/fabric/apps/licensing
- Pricing for Fabric apps on capacity — learn.microsoft.com/fabric/apps/pricing
- Connect Fabric Apps to Fabric data — learn.microsoft.com/fabric/apps/connectors
- Create an app connected to a semantic model — learn.microsoft.com/fabric/apps/data-apps-template
- Configure Git integration for your Fabric app — learn.microsoft.com/fabric/apps/source-control
- What's new in Microsoft Fabric (Features in preview) — learn.microsoft.com/fabric/fundamentals/whats-new
- Execute DAX Queries, best practices und Grenzen — learn.microsoft.com/power-bi/developer/execute-dax-queries-arrow/
- What is Power BI Desktop for Apps (preview)? — learn.microsoft.com/power-bi/create-reports/desktop-for-apps/overview
