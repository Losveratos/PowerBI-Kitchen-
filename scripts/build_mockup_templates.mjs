#!/usr/bin/env node
// MockupKitchen · Template-Katalog der Visuals (ab 0.11.0)
// Schreibt assets/mockup/templates-visuals-data.js aus den Templates von ChartKitchen und P&L Statement byDatenWG.
// Quelle ist derselbe Generator, den die dwg cli für `dwg templates` und `dwg tile add --template` nutzt
// (dwg-cli/visuals/templates.mjs): Titel, Zweck, Gruppe, Format-Objekte und Rollen kommen aus dem Visual-Code, nicht von Hand.
//
// Aufruf (im Kitchen-Repo):  node scripts/build_mockup_templates.mjs
//   DWG_CLI=<Pfad zur dwg-cli>  (Vorgabe: ../PnL Demo/dwg-cli neben dem Repo; braucht dort node_modules mit esbuild und typescript)
// Gelesen werden die Visuals dieses Repos (ibcsInspiredChartDeck/, pnlByDatenWG/), damit die Daten zum Stand der Visuals passen.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DWG = process.env.DWG_CLI || path.resolve(REPO, "..", "PnL Demo", "dwg-cli");
const GEN = path.join(DWG, "visuals", "templates.mjs");
if (!fs.existsSync(GEN)) { console.error(`dwg-Generator fehlt: ${GEN} (DWG_CLI setzen)`); process.exit(1); }
const { buildTemplates } = await import(pathToFileURL(GEN).href);

const dirs = { chartkitchen: path.join(REPO, "ibcsInspiredChartDeck"), pnl: path.join(REPO, "pnlByDatenWG") };
const ver = d => JSON.parse(fs.readFileSync(path.join(d, "pbiviz.json"), "utf8")).visual.version;
const cat = await buildTemplates(dirs, { chartkitchen: ver(dirs.chartkitchen), pnl: ver(dirs.pnl) });

// Schlank: Rollen als [Rolle, Stufe], ihre Beschriftungen einmal je Visual
const roleLabels = { chartkitchen: {}, pnl: {} };
const templates = cat.templates.map(t => {
    t.roles.forEach(r => { roleLabels[t.visual][r.role] = r.label; });
    const o = { id: t.id, visual: t.visual, group: t.group, title: t.title, use: t.use, objects: t.objects,
        roles: t.roles.map(r => r.alt ? [r.role, r.need, r.alt] : [r.role, r.need]) };
    if (t.view) { o.view = t.view; }
    if (t.data) { o.data = t.data; }
    return o;
});
const data = { source: "dwg-cli/visuals/templates.mjs", versions: cat.versions, roleLabels, templates };
const out = path.join(REPO, "assets", "mockup", "templates-visuals-data.js");
fs.writeFileSync(out, "/* MockupKitchen · Templates von ChartKitchen und P&L Statement byDatenWG (erzeugt, nicht von Hand ändern)\n"
    + " * Quelle: node scripts/build_mockup_templates.mjs (dwg-cli/visuals/templates.mjs über die Visuals dieses Repos) */\n"
    + "window.MK_VTPL_DATA = " + JSON.stringify(data) + ";\n");
console.log(`${path.relative(REPO, out)}: ${templates.length} Templates (ChartKitchen ${cat.versions.chartkitchen}, P&L ${cat.versions.pnl})`);
