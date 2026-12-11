# LinkedIn-Posts · MockupKitchen 1.0

> **Fassungen zum Kopieren**, deutsch und englisch, jeweils als eigener Post gedacht.
>
> **Publish-Checkliste (erst am Release-Tag):**
> 1. Prüfen, dass live ist: `https://datenwgknowledgekitchen.com/mockup-kitchen.html` (Kopfzeile zeigt v1.0.0),
>    `…/mockupkitchen-post.html` und `…/mockupkitchen-post_en.html`.
> 2. Vorschau prüfen: Link einmal im LinkedIn Post Inspector einfügen, er sollte das Bild
>    `blog/assets/mockupkitchen/og-mockupkitchen-de.jpg` (bzw. `-en`) zeigen.
> 3. Bild anhängen: entweder das OG-Bild oder als Karussell vier Screenshots aus `blog/assets/mockupkitchen/`
>    (`praesentation`, `assistent`, `handy-raster`, `export-app`, jeweils `-de` oder `-en`).
> 4. Nach dem Posten den Kommentar-Baustein als ersten eigenen Kommentar setzen.

---

## DE · Hauptfassung

Jeder Reporting-Workshop endet mit einem Whiteboard-Foto. Und dann baut es jemand nach.

Im September haben wir MockupKitchen als Testversion online gestellt. Heute ist es 1.0.

Die Idee ist gleich geblieben: Der Export ist keine Grafik, sondern eine Spezifikation. Exakte Rechtecke in Power-BI-Pixeln, echte Feldnamen aus dem Semantikmodell und die Entscheidungen aus dem Workshop als Daten.

Neu ist, was daraus wird. Aus derselben Spec entstehen zwei Dinge:
▪ ein Power-BI-Bericht (PBIP), gebaut vom Claude-Code-Skill mockup-to-powerbi und mit Toleranz 0 gegen die Skizze abgenommen
▪ eine Fabric App, gebaut von der dwg cli, auf Wunsch fürs Handy

Was in 1.0 drin ist:
▪ Einstieg mit drei Wegen und ein Start-Assistent mit sieben Fragen, danach steht das Grundgerüst
▪ eigenes Modell als TMDL-Ordner oder einzelnes TMDL-Skript, sieben Oberflächen-Stile mit Kontrastprüfung, bis Ultra HD
▪ Pixelraster: Kacheln landen auf das Pixel dort, wo sie im Workshop standen
▪ 47 Templates aus unseren Visuals ChartKitchen und P&L Statement, mit einem Klick als Seite
▪ Handy-Format mit Tab-Leiste, Burger-Menü und gespeicherten Filtern
▪ eine Standalone-Datei für Workshops ohne Internet
▪ Rundlauf mit der dwg cli: Mensch und Agent arbeiten an derselben Seite
▪ Live-Modus mit Power BI Desktop, ehrlich als Beta

Und alles bleibt lokal. Kein Backend, kein Konto, keine Anfrage an fremde Server. Das Datenmodell wird im Browser gelesen und verlässt ihn nicht.

Kein Report-Generator. Ein Anforderungswerkzeug mit deterministischem Ausgang.

Kostenlos, ohne Installation:
https://datenwgknowledgekitchen.com/mockup-kitchen.html

Der Weg vom Workshop zum Bericht, mit Screenshots:
https://datenwgknowledgekitchen.com/mockupkitchen-post.html

#PowerBI #MicrosoftFabric #Reporting #Controlling #ClaudeCode #DatenWG

**Kommentar-Baustein:**
Ehrlich dazu: Gebaut für den Desktop ab etwa 1200 px. Der Live-Modus ist Beta und läuft nur unter Windows mit Chrome oder Edge. Skill und Live-Modus nutzen die pbir-CLI, die nur für nicht-kommerzielle Nutzung lizenziert ist. Die Notation der Templates ist an IBCS angelehnt, ohne Zertifizierung. Feedback gern als Issue im Repo oder hier drunter:
https://github.com/losveratos/powerbi-kitchen-/issues

---

## DE · Kurzfassung (zum Teilen oder als Story)

MockupKitchen ist 1.0.

Workshop-Skizze rein, Spezifikation raus. Daraus baut ein Claude-Code-Skill den Power-BI-Bericht und die dwg cli die Fabric App, auf das Pixel so, wie es im Workshop entschieden wurde.

Mit Start-Assistent, Pixelraster, Templates aus ChartKitchen und P&L, Handy-Format und Standalone-Datei. Kostenlos, ohne Installation, alles lokal im Browser.

https://datenwgknowledgekitchen.com/mockupkitchen-post.html

#PowerBI #MicrosoftFabric #DatenWG

---

## EN · Main version

Every reporting workshop ends with a photo of a whiteboard. Then someone rebuilds it.

In September we put MockupKitchen online as a test version. Today it is 1.0.

The idea has not changed: the export is not a picture, it is a specification. Exact rectangles in Power BI pixels, real field names from the semantic model, and the workshop decisions as data.

What is new is what comes out of it. The same spec becomes two things:
▪ a Power BI report (PBIP), built by the Claude Code skill mockup-to-powerbi and checked against the sketch with zero tolerance
▪ a Fabric app, built by the dwg cli, for the phone if you like

What is in 1.0:
▪ a start page with three ways in and a setup wizard with seven questions, then the frame is ready
▪ your own model as a TMDL folder or a single TMDL script, seven surface styles with a contrast check, up to Ultra HD
▪ pixel grid: tiles land exactly where they stood in the workshop
▪ 47 templates from our visuals ChartKitchen and P&L Statement, one click per page
▪ phone layout with tab bar, burger menu and saved filters
▪ a standalone file for workshops without internet
▪ round trip with the dwg cli: people and agents work on the same page
▪ live mode with Power BI Desktop, honestly labelled beta

And everything stays local. No backend, no account, no request to third-party servers. The semantic model is read in the browser and never leaves it.

Not a report generator. A requirements tool with a deterministic outcome.

Free, no install:
https://datenwgknowledgekitchen.com/mockup-kitchen.html

From workshop to report, with screenshots:
https://datenwgknowledgekitchen.com/mockupkitchen-post_en.html

#PowerBI #MicrosoftFabric #Reporting #Controlling #ClaudeCode #DatenWG

**Comment block:**
Honest note: built for the desktop from about 1200 px. Live mode is beta and runs on Windows with Chrome or Edge only. The skill and live mode use the pbir CLI, which is licensed for non-commercial use only. The template notation is inspired by IBCS, without certification. Feedback welcome as an issue in the repo or below:
https://github.com/losveratos/powerbi-kitchen-/issues

---

## EN · Short version

MockupKitchen is 1.0.

Workshop sketch in, specification out. A Claude Code skill builds the Power BI report from it and the dwg cli the Fabric app, down to the pixel as decided in the workshop.

With setup wizard, pixel grid, templates from ChartKitchen and P&L, phone layout and a standalone file. Free, no install, everything stays in your browser.

https://datenwgknowledgekitchen.com/mockupkitchen-post_en.html

#PowerBI #MicrosoftFabric #DatenWG
