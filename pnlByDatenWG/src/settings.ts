"use strict";

import powerbi from "powerbi-visuals-api";
import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";

import FormattingSettingsCard = formattingSettings.SimpleCard;
import FormattingSettingsModel = formattingSettings.Model;

/*
 * Every user-facing text of the format pane carries a resource key
 * (stringResources/<locale>/resources.resjson, four locales). The English
 * literal next to it is the fallback for hosts without a localization manager.
 *
 * Enum members carry their key in `key`: the format pane serializes the items
 * across the sandbox boundary, so a getter cannot travel with them —
 * localizeSettings() resolves them per settings model (one per update), never
 * on the shared module arrays, so two visuals with two locales on one page
 * (the test harness) cannot bleed into each other.
 */
type LocEnumMember = powerbi.IEnumMember & { key: string };

const presetItems: LocEnumMember[] = [
    { value: "full", displayName: "AC·PY·PL·FC (full)", key: "Enum_Preset_Full" },
    { value: "acref", displayName: "AC vs reference", key: "Enum_Preset_AcRef" },
    { value: "dall", displayName: "AC vs PY·PL·FC", key: "Enum_Preset_DAll" },
    { value: "acpydpy", displayName: "AC·PY·ΔPY", key: "Enum_Preset_AcPyDPy" },
    { value: "acpldpl", displayName: "AC·PL·ΔPL", key: "Enum_Preset_AcPlDPl" },
    { value: "dpct", displayName: "ΔPY% · ΔPL%", key: "Enum_Preset_DPct" },
    // 1.2: free combination — the value-column switches colAc … colDelta below
    { value: "custom", displayName: "Own selection (switches below)", key: "Enum_Preset_Custom" }
];

const referenceItems: LocEnumMember[] = [
    { value: "auto", displayName: "Auto (PL, else PY)", key: "Enum_Ref_Auto" },
    { value: "py", displayName: "Previous Year (PY)", key: "Enum_Ref_Py" },
    { value: "pl", displayName: "Plan (PL)", key: "Enum_Ref_Pl" },
    { value: "fc", displayName: "Forecast (FC)", key: "Enum_Ref_Fc" }
];

/** 1.8 (B14) unit of a percentage-point difference */
const ppUnitItems: LocEnumMember[] = [
    { value: "pp", displayName: "pp (percentage points)", key: "Enum_PpUnit_Pp" },
    { value: "pctp", displayName: "%p", key: "Enum_PpUnit_Pctp" },
];
/** 1.8 (B14) a Δ that rounds to zero: keep its sign or not */
const roundedZeroItems: LocEnumMember[] = [
    { value: "signed", displayName: "Keep the sign (+0.0 / −0.0)", key: "Enum_RoundedZero_Signed" },
    { value: "plain", displayName: "Without sign (0.0)", key: "Enum_RoundedZero_Plain" },
];

/** 1.8.2 how a highlighted row is emphasized */
const highlightStyleItems: LocEnumMember[] = [
    { value: "band", displayName: "Band over the row", key: "Enum_HighlightStyle_Band" },
    { value: "ellipse", displayName: "Ellipse around the Δ number", key: "Enum_HighlightStyle_Ellipse" },
    { value: "both", displayName: "Band and ellipse", key: "Enum_HighlightStyle_Both" },
];

/**
 * 1.10 which number the ellipse rings (ChartKitchen chart.highlightTarget, same values and names);
 * "auto" keeps the 1.8.2 behaviour: mega table the Δ number of the first Δ bar or waterfall
 * column of the last block, driver tree the Δ of the card
 */
const highlightTargetItems: LocEnumMember[] = [
    { value: "auto", displayName: "Automatic (Δ number, as before)", key: "Enum_HlTarget_Auto" },
    { value: "all", displayName: "All numbers of the category", key: "Enum_HlTarget_All" },
    { value: "value", displayName: "Value", key: "Enum_HlTarget_Value" },
    { value: "delta", displayName: "Variance Δ", key: "Enum_HlTarget_Delta" },
    { value: "deltaPct", displayName: "Variance Δ %", key: "Enum_HlTarget_DeltaPct" },
];

const scalingItems: LocEnumMember[] = [
    { value: "auto", displayName: "Auto", key: "Enum_Scaling_Auto" },
    { value: "none", displayName: "None", key: "Enum_Scaling_None" },
    { value: "k", displayName: "Thousands (k)", key: "Enum_Scaling_K" },
    { value: "m", displayName: "Millions (m)", key: "Enum_Scaling_M" },
    { value: "b", displayName: "Billions (b)", key: "Enum_Scaling_B" }
];

const periodSortItems: LocEnumMember[] = [
    { value: "auto", displayName: "Automatic", key: "Enum_PeriodSort_Auto" },
    { value: "data", displayName: "Data order (fiscal year)", key: "Enum_PeriodSort_Data" },
    { value: "calendar", displayName: "Calendar year", key: "Enum_PeriodSort_Calendar" }
];

/** 1.9 columns.reportMonth: which month the month block, the _YTD window and the "_Nov" marker talk about */
const reportMonthItems: LocEnumMember[] = [
    { value: "ac", displayName: "Last month with AC data", key: "Enum_ReportMonth_Ac" },
    { value: "minuend", displayName: "Last month of the analysed scenario", key: "Enum_ReportMonth_Minuend" },
    { value: "period", displayName: "Last month of the period", key: "Enum_ReportMonth_Period" },
    { value: "fixed", displayName: "Fixed month (text field)", key: "Enum_ReportMonth_Fixed" }
];

const colorModeItems: LocEnumMember[] = [
    { value: "teal", displayName: "Teal deviation (color-vision safe)", key: "Enum_ColorMode_Teal" },
    { value: "ibcs", displayName: "IBCS classic green", key: "Enum_ColorMode_Ibcs" }
];

/**
 * Variance colour preset (ChartKitchen colors.variancePreset): "auto" follows
 * the older style.colorMode switch (teal / IBCS green), so a report saved
 * before 1.1 keeps its colours; blue / orange is the ColorBrewer pair of
 * ChartKitchen (#2C7BB6 / #E66101, dark #5BA3DC / #F0821E).
 */
const variancePresetItems: LocEnumMember[] = [
    { value: "auto", displayName: "Like variance colors (teal / IBCS)", key: "Enum_VarPreset_Auto" },
    { value: "teal", displayName: "Teal / red (color-vision safe)", key: "Enum_VarPreset_Teal" },
    { value: "ibcs", displayName: "IBCS green / red", key: "Enum_VarPreset_Ibcs" },
    { value: "blueOrange", displayName: "Blue / orange (ColorBrewer)", key: "Enum_VarPreset_BlueOrange" },
    // 1.11 black-and-white print: gray tones, unfavourable variances cross-hatched as a second channel
    { value: "bw", displayName: "Black-and-white print (gray, cross-hatched unfavorable)", key: "Enum_VarPreset_Bw" }
];

const appearanceItems: LocEnumMember[] = [
    { value: "auto", displayName: "Auto (follow the report theme)", key: "Enum_Appearance_Auto" },
    { value: "light", displayName: "Light", key: "Enum_Appearance_Light" },
    { value: "dark", displayName: "Dark", key: "Enum_Appearance_Dark" }
];

const densityItems: LocEnumMember[] = [
    { value: "normal", displayName: "Normal", key: "Enum_Density_Normal" },
    { value: "compact", displayName: "Compact", key: "Enum_Density_Compact" }
];

const treeCardItems: LocEnumMember[] = [
    { value: "months", displayName: "Monthly columns (AC vs PL)", key: "Enum_TreeCard_Months" },
    { value: "delta", displayName: "Variance columns (Δ vs reference)", key: "Enum_TreeCard_Delta" },
    { value: "bridge", displayName: "Mini bridge (REF → Δ → AC)", key: "Enum_TreeCard_Bridge" }
];

const fontPresetItems: LocEnumMember[] = [
    { value: "hd", displayName: "HD", key: "Enum_FontPreset_Hd" },
    { value: "fullhd", displayName: "Full HD", key: "Enum_FontPreset_FullHd" },
    { value: "uhd", displayName: "UHD", key: "Enum_FontPreset_Uhd" }
];

const templateItems: LocEnumMember[] = [
    { value: "off", displayName: "Off (classic table)", key: "Enum_Template_Off" },
    { value: "T01A", displayName: "T01A · structure, values + Δ, month | YTD", key: "Enum_Template_T01A" },
    { value: "T01B", displayName: "T01B · T01A with subtotal blocks", key: "Enum_Template_T01B" },
    { value: "T01C", displayName: "T01C · T01B sorted by ΔPY (YTD)", key: "Enum_Template_T01C" },
    { value: "T01D", displayName: "T01D · T01B with FC, sorted by ΔPY% (month)", key: "Enum_Template_T01D" },
    { value: "T02A", displayName: "T02A · ΔPL bars + pins, month | YTD", key: "Enum_Template_T02A" },
    { value: "T02B", displayName: "T02B · T02A sorted by AC (YTD)", key: "Enum_Template_T02B" },
    { value: "T02C", displayName: "T02C · T02A sorted by Δ (month)", key: "Enum_Template_T02C" },
    { value: "T02D", displayName: "T02D · T02A sorted by Δ% (YTD)", key: "Enum_Template_T02D" },
    { value: "T02E", displayName: "T02E · FC vs PY bars + pins", key: "Enum_Template_T02E" },
    { value: "T02F", displayName: "T02F · FC vs PL bars + pins", key: "Enum_Template_T02F" },
    { value: "T03A", displayName: "T03A · statement PY·PL·AC + ΔPY·ΔPL", key: "Enum_Template_T03A" },
    { value: "T03B", displayName: "T03B · statement PY·PL·FC + ΔPY·ΔPL", key: "Enum_Template_T03B" },
    { value: "T04A", displayName: "T04A · statement ΔPL bars + pins", key: "Enum_Template_T04A" },
    { value: "T04B", displayName: "T04B · statement ΔPL waterfall + pins", key: "Enum_Template_T04B" },
    { value: "T04C", displayName: "T04C · statement ΔPY waterfall + pins", key: "Enum_Template_T04C" },
    { value: "T04D", displayName: "T04D · FC: ΔPL waterfall + pins", key: "Enum_Template_T04D" },
    { value: "T04E", displayName: "T04E · FC: ΔPY waterfall + pins", key: "Enum_Template_T04E" },
    { value: "12A", displayName: "12A · PY + AC value cascades, ΔPY bars + pins", key: "Enum_Template_12A" },
    { value: "12G", displayName: "12G · FY outlook: PY + AC&FC (YTD + rest of year) cascades, ΔPY", key: "Enum_Template_12G" },
    { value: "12H", displayName: "12H · plan: PY + PL cascades, ΔPY bars outlined", key: "Enum_Template_12H" },
    // 1.7 stocks: balance sheet and cash-flow bridge (they also set statement.stockMode)
    { value: "T05A", displayName: "T05A · balance sheet: PY · AC at the reporting date, ΔPY · ΔPY%", key: "Enum_Template_T05A" },
    { value: "T05B", displayName: "T05B · cash flow: opening → flows → closing balance, PY + AC cascades, month | YTD", key: "Enum_Template_T05B" }
];

/** empty state: the Start hub (1.3, default), the Smart Start demo, the field explanation or the author's own message */
const emptyModeItems: LocEnumMember[] = [
    { value: "hub", displayName: "Start hub (tour, templates, demo, fields)", key: "Enum_EmptyMode_Hub" },
    { value: "demo", displayName: "Demo statement (Smart Start)", key: "Enum_EmptyMode_Demo" },
    { value: "fields", displayName: "Field guide (which field goes where)", key: "Enum_EmptyMode_Fields" },
    { value: "message", displayName: "Own message (title / text below)", key: "Enum_EmptyMode_Message" }
];

const minuendItems: LocEnumMember[] = [
    { value: "ac", displayName: "AC (actual)", key: "Enum_Minuend_Ac" },
    { value: "fc", displayName: "FC (forecast)", key: "Enum_Minuend_Fc" },
    { value: "pl", displayName: "PL (plan statement)", key: "Enum_Minuend_Pl" }
];

const megaSortItems: LocEnumMember[] = [
    { value: "cat", displayName: "Category order", key: "Enum_MegaSort_Cat" },
    { value: "min", displayName: "AC/FC descending", key: "Enum_MegaSort_Min" },
    { value: "delta", displayName: "Δ descending", key: "Enum_MegaSort_Delta" },
    { value: "pct", displayName: "Δ% descending", key: "Enum_MegaSort_Pct" }
];

const sortBlockItems: LocEnumMember[] = [
    { value: "period", displayName: "Month block", key: "Enum_SortBlock_Period" },
    { value: "ytd", displayName: "YTD block", key: "Enum_SortBlock_Ytd" }
];

/** kind of a mega-table period block — month of the last actuals, year to date, FY outlook */
const megaBlockItems: LocEnumMember[] = [
    { value: "month", displayName: "Month", key: "Enum_MegaBlock_Month" },
    { value: "ytd", displayName: "YTD", key: "Enum_MegaBlock_Ytd" },
    { value: "fy", displayName: "FY outlook (AC&FC vs PL)", key: "Enum_MegaBlock_Fy" }
];

/**
 * 1.7 statement.stockMode — stock vs flow (Bestand vs. Fluss): "auto" reads the
 * stock / opening / flow tokens of the row-type cell, "allStock" makes every
 * row a stock (a balance sheet without a token column), "allFlow" is the
 * behaviour before 1.7.
 */
const stockModeItems: LocEnumMember[] = [
    { value: "auto", displayName: "Auto (tokens in the row type)", key: "Enum_StockMode_Auto" },
    { value: "allStock", displayName: "Every row a stock (balance sheet)", key: "Enum_StockMode_AllStock" },
    { value: "allFlow", displayName: "Every row a flow (as before 1.7)", key: "Enum_StockMode_AllFlow" }
];

/** 1.7 exceptions.reference: the Δ reference of the view (auto) or a fixed one */
const excRefItems: LocEnumMember[] = [
    { value: "auto", displayName: "Auto (the Δ reference of the view)", key: "Enum_ExcRef_Auto" },
    { value: "py", displayName: "Previous Year (PY)", key: "Enum_ExcRef_Py" },
    { value: "pl", displayName: "Plan (PL)", key: "Enum_ExcRef_Pl" },
    { value: "fc", displayName: "Forecast (FC)", key: "Enum_ExcRef_Fc" }
];

/** 1.7 exceptions.direction: the sign of Δ against the reference (not favourable / unfavourable) */
const excDirItems: LocEnumMember[] = [
    { value: "both", displayName: "▲▼ above and below", key: "Enum_ExcDir_Both" },
    { value: "up", displayName: "▲ above the reference", key: "Enum_ExcDir_Up" },
    { value: "down", displayName: "▼ below the reference", key: "Enum_ExcDir_Down" }
];

/** 1.7 exceptions.mode: grey out the rest, or (1.7: in every view) hide / combine it */
const excModeItems: LocEnumMember[] = [
    { value: "gray", displayName: "⬚ grey out the rest", key: "Enum_ExcMode_Gray" },
    { value: "hide", displayName: "⊘ hide / combine the rest", key: "Enum_ExcMode_Hide" }
];

/** key of the description that belongs to a display-name key (Toolbar_Show → Desc_Toolbar_Show) */
const dk = (nameKey: string): string => "Desc_" + nameKey;

const toggle = (name: string, nameKey: string, displayName: string, description: string,
    value: boolean): formattingSettings.ToggleSwitch =>
    new formattingSettings.ToggleSwitch({
        name, displayName, displayNameKey: nameKey, description, descriptionKey: dk(nameKey), value
    });

const dropdown = (name: string, nameKey: string, displayName: string, description: string,
    items: LocEnumMember[], index = 0): formattingSettings.ItemDropdown =>
    new formattingSettings.ItemDropdown({
        name, displayName, displayNameKey: nameKey, description, descriptionKey: dk(nameKey),
        items, value: items[index]
    });

const numUpDown = (name: string, nameKey: string, displayName: string, description: string,
    value: number, min?: number, max?: number): formattingSettings.NumUpDown =>
    new formattingSettings.NumUpDown({
        name, displayName, displayNameKey: nameKey, description, descriptionKey: dk(nameKey), value,
        options: min == null && max == null ? undefined : {
            minValue: min == null ? undefined : { type: 0 /* ValidatorType.Min */, value: min },
            maxValue: max == null ? undefined : { type: 1 /* ValidatorType.Max */, value: max }
        }
    });

const textInput = (name: string, nameKey: string, displayName: string, description: string,
    placeholder: string, value = ""): formattingSettings.TextInput =>
    new formattingSettings.TextInput({
        name, displayName, displayNameKey: nameKey, description, descriptionKey: dk(nameKey),
        placeholder, value
    });

const color = (name: string, nameKey: string, displayName: string, description: string,
    value: string): formattingSettings.ColorPicker =>
    new formattingSettings.ColorPicker({
        name, displayName, displayNameKey: nameKey, description, descriptionKey: dk(nameKey),
        value: { value }
    });

/** a plain on/off switch of the mega-table group (key Mega_<Name>) */
const megaToggle = (name: string, displayName: string, value: boolean, description: string): formattingSettings.ToggleSwitch =>
    toggle(name, "Mega_" + name.charAt(0).toUpperCase() + name.slice(1), displayName, description, value);

/** threshold input (negative = below this the Δ number turns red) */
const megaThreshold = (name: string, displayName: string, value: number, description: string): formattingSettings.NumUpDown =>
    numUpDown(name, "Mega_" + name.charAt(0).toUpperCase() + name.slice(1), displayName, description, value);

/**
 * Display + toolbar card ("Darstellung"): what the reader gets on top of the
 * statement — the toolbar with its groups and the scenario legend.
 */
export class ToolbarCardSettings extends FormattingSettingsCard {
    show = toggle("show", "Toolbar_Show", "Show toolbar (viewers can switch views)",
        "Buttons above the statement: view, columns, unit, density, levels. Default: on", true);
    showLegend = toggle("showLegend", "Toolbar_Legend", "Show scenario legend row",
        "AC · PY · PL · FC chips plus favorable / unfavorable Δ under the toolbar. Default: on", true);
    showView = toggle("showView", "Toolbar_ShowView", "Group: view",
        "Table · Bars · Waterfall · Tree · Sankey — only the views offered below. Default: on", true);
    /**
     * Which views the readers are offered (1.6). A view switched off loses its
     * toolbar button; a persisted state or bookmark that still names it falls
     * back to the first offered view on screen without being rewritten. One
     * view left ⇒ the view group disappears (nothing to choose). The mega table
     * is a template of the table view, not a view of its own — viewTable
     * covers it.
     */
    viewTable = toggle("viewTable", "Toolbar_ViewTable", "View: offer table",
        "Readers may switch to the table (classic or mega table). Off: the button disappears; a stored table state shows the first offered view. Default: on", true);
    viewBars = toggle("viewBars", "Toolbar_ViewBars", "View: offer bars",
        "Readers may switch to the structure bars. Default: on", true);
    viewWaterfall = toggle("viewWaterfall", "Toolbar_ViewWaterfall", "View: offer waterfall",
        "Readers may switch to the row waterfall. Default: on", true);
    viewTree = toggle("viewTree", "Toolbar_ViewTree", "View: offer driver tree",
        "Readers may switch to the value driver tree. Off: a stored tile view opens only from the Sankey. Default: on", true);
    viewSankey = toggle("viewSankey", "Toolbar_ViewSankey", "View: offer Sankey",
        "Readers may switch to the flow view (Sankey), a deliberate addition outside the IBCS notation. Default: on", true);
    showPresets = toggle("showPresets", "Toolbar_ShowPresets", "Group: column presets",
        "Column sets of the classic table. Default: on", true);
    showReference = toggle("showReference", "Toolbar_ShowReference", "Group: Δ reference",
        "PY · PL · FC as the basis of every Δ. Default: on", true);
    showPeriods = toggle("showPeriods", "Toolbar_ShowPeriods", "Group: periods (MTD/YTD/FY)",
        "Period blocks of the classic table. Default: on", true);
    showUnit = toggle("showUnit", "Toolbar_ShowUnit", "Group: unit",
        "Switch between thousands and millions. Default: on", true);
    showDensity = toggle("showDensity", "Toolbar_ShowDensity", "Group: density",
        "Normal or compact rows. Default: on", true);
    showLevels = toggle("showLevels", "Toolbar_ShowLevels", "Group: expand level",
        "Open the hierarchy down to level 1, 2 … or completely. Default: on", true);
    showOptions = toggle("showOptions", "Toolbar_ShowOptions", "Group: options",
        "% of revenue, hide zero rows, fit to width. Default: on", true);
    /**
     * Mega table only: readers switch the analysed scenario (AC / FC, with the
     * FC field) and the reference view (ΔPY · ΔPL · both). Off by default — an
     * existing report keeps exactly its toolbar.
     */
    showScenario = toggle("showScenario", "Toolbar_ShowScenario", "Group: scenario (mega table)",
        "Readers switch the analysed scenario AC / FC and the reference view ΔPY · ΔPL · both of the mega table. Default: off", false);
    /**
     * 1.2: value columns as independent switches (AC · PY · PL · FC · Δ) — in
     * the classic table and (analysed scenario · PY · PL) in the mega table.
     * Off by default: an existing report keeps exactly its toolbar.
     */
    showValues = toggle("showValues", "Toolbar_ShowValues", "Group: value columns (scenarios one by one)",
        "Readers combine the value columns freely — AC, PY, PL, FC and Δ against the Δ reference (classic table), analysed scenario · PY · PL (mega table). The column presets stay as quick picks. Default: off", false);
    /**
     * 1.7 "Only exceptions": the toolbar group ⚡ (threshold, reference,
     * direction, mode) — the switches of the card "Exceptions" for readers.
     * On by default; the button itself starts off (exceptions.enabled).
     */
    showExceptions = toggle("showExceptions", "Toolbar_ShowExceptions", "Group: exceptions (⚡)",
        "Readers colour only the exceptions — rows whose Δ against the reference reaches a threshold — and grey out or hide the rest. Same settings as the card Exceptions. Default: on", true);
    /** 1.2: the template dropdown in the toolbar — edit mode only, readers never see it */
    showTemplate = toggle("showTemplate", "Toolbar_ShowTemplate", "Template picker in edit mode",
        "A compact template dropdown at the start of the toolbar while you edit the report (table view). Readers and exports never see it. Default: on", true);
    /**
     * 1.5: the control bars (toolbar, legend, hint lines) fold behind a small
     * ☰ button — for small tiles, where they took two thirds of the height.
     * Off by default: an existing report keeps exactly its head.
     */
    foldable = toggle("foldable", "Toolbar_Collapsible", "Control bars collapsible (☰)",
        "Toolbar, legend and hint lines fold behind a small ☰ button; folded, one slim row remains. For small tiles. Exports always print the legend. Default: off", false);
    startFolded = toggle("startFolded", "Toolbar_StartCollapsed", "Start collapsed",
        "With collapsible control bars: the visual opens folded, readers unfold them with ☰. Default: on", true);

    name: string = "toolbar";
    displayName: string = "Display & toolbar";
    displayNameKey: string = "Card_Toolbar";
    description: string = "What readers see above the statement and what they may switch themselves";
    descriptionKey: string = "Desc_Card_Toolbar";
    slices = [this.show, this.showLegend, this.showView,
        this.viewTable, this.viewBars, this.viewWaterfall, this.viewTree, this.viewSankey,
        this.showPresets, this.showReference,
        this.showPeriods, this.showUnit, this.showDensity, this.showLevels, this.showOptions, this.showScenario,
        this.showValues, this.showExceptions, this.showTemplate, this.foldable, this.startFolded];
}

/**
 * Columns card: a composite card with three groups — the classic table
 * ("General", all slices it always had, same names and defaults), the mega
 * table (IBCS template switches, SPEC-MEGATABLE.md "Schalter-Liste") and the
 * value driver tree. Every switch acts on its own; the template dropdown only
 * writes their defaults (see Visual.applyMegaTemplate). With all column
 * switches off — the default — the classic table renders unchanged.
 */
export class ColumnsCardSettings extends formattingSettings.CompositeCard {
    preset = dropdown("preset", "Columns_Preset", "Default column preset",
        "Column set of the classic table when the report opens; readers switch it in the toolbar. Default: AC·PY·PL·FC",
        presetItems);
    reference = dropdown("reference", "Columns_Reference", "Default Δ reference",
        "Basis of the Δ columns, bars and tree cards. Auto takes PL, else PY. Default: Auto", referenceItems);
    /**
     * 1.2 preset "Own selection": the value columns as independent switches —
     * any combination of AC, PY, PL and FC, plus Δ bar + Δ% pin against the
     * Δ reference. Shown only while the preset is "Own selection".
     */
    colAc = toggle("colAc", "Columns_ColAc", "Own selection: AC column",
        "Actual values as a number column (with % of revenue, if on). Default: on", true);
    colPy = toggle("colPy", "Columns_ColPy", "Own selection: PY column",
        "Previous-year values as a number column. Default: on", true);
    colPl = toggle("colPl", "Columns_ColPl", "Own selection: PL column",
        "Plan values as a number column. Default: on", true);
    colFc = toggle("colFc", "Columns_ColFc", "Own selection: FC column",
        "Forecast values as a number column. Default: off", false);
    colDelta = toggle("colDelta", "Columns_ColDelta", "Own selection: Δ bar + Δ% pin",
        "Variance of AC against the Δ reference as bar and pin. Default: on", true);
    /**
     * 1.2 bars view (ChartKitchen notation): the reference bar sits behind AC,
     * offset like the scenario columns of ChartKitchen, instead of the full
     * band behind a narrow AC bar; and the further scenarios as triangle marks.
     */
    barOverlap = toggle("barOverlap", "Columns_BarOverlap", "Bars view: overlapping scenario bars",
        "AC in front at full strength, the reference (PY gray / PL outlined / FC hatched) behind it and slightly offset — the ChartKitchen notation. Default: off", false);
    barTriangles = toggle("barTriangles", "Columns_BarTriangles", "Bars view: triangle marks for further scenarios",
        "Small triangles at the value of every other bound scenario (PY gray, PL outlined, FC hatched) above the bars. Default: off", false);
    /**
     * How the bound period column is ordered. "Automatic" reads month names,
     * date keys and timestamps and puts them in calendar order; a column it
     * cannot read keeps the order the data arrives in. "Data order" is the
     * setting for fiscal years — the model's own sort column decides.
     */
    periodSort = dropdown("periodSort", "Columns_PeriodSort", "Period sort order",
        "Automatic reads YYYY-MM keys, dates and month names; data order keeps the model's own sequence (fiscal years). Default: Automatic",
        periodSortItems);
    /**
     * 1.9 the report month (see reportmonth.ts): the last AC month (default, the
     * behaviour up to 1.8), the last month of the analysed scenario, the last
     * month of the period or a fixed month. A bound role reportMonth wins.
     */
    reportMonth = dropdown("reportMonth", "Columns_ReportMonth", "Report month",
        "Month of the month block, end of the _YTD window and of the \"_Nov\" marker (also the reporting date of stocks). Last month with AC data: as before (without AC the last month of the period). Last month of the analysed scenario: FC also counts the AC months (AC&FC), PL its PL months. Last month of the period: meant for a period cut by a slicer; with AC as the analysed scenario the months after the last actuals otherwise show empty AC against full comparison values. Fixed month: the text field below. A bound report month field wins. Default: last month with AC data",
        reportMonthItems);
    reportMonthFixed = textInput("reportMonthFixed", "Columns_ReportMonthFixed", "Fixed report month",
        "Period key (2026-11), month name (Nov, November) or number 1 to 12. With two years on the axis the later month counts. No match or empty: the default report month and a note below the table. Default: empty",
        "e.g. 2026-11 or Nov");
    pctRevenue = toggle("pctRevenue", "Columns_PctRev", "% of revenue column",
        "Share of every row in the revenue base row, next to AC. Default: on", true);
    revenueBase = textInput("revenueBase", "Columns_RevBase", "Revenue base row (id or name)",
        "Row the % of revenue refers to. Empty = first top-level row", "e.g. Net revenue");
    /**
     * 1.11 "davon" rows by name (the row-type token davon does the same per row): a part of the
     * parent, shown below it smaller and quieter, never summed
     */
    thereofList = textInput("thereofList", "Columns_ThereofList", "Of-which rows",
        "Comma-separated row names (or ids), case-insensitive: these rows are a part of their parent (of which). They stand below the parent, smaller and indented, and are never added to any total, cascade or tree. The row-type token davon does the same per row. Empty = off",
        "e.g. Exports");
    /** 1.11 Top N with rest: the largest N rows of every detail list, the rest in one row */
    topN = numUpDown("topN", "Columns_TopN", "Top N with rest",
        "Every list of detail rows (rows without children under one parent, e.g. products or customers) keeps its N largest rows by the amount of the analysed scenario; the rest becomes one row at the end of the list. Totals stay exact. Classic table, mega table and waterfall; tree and Sankey keep every row. 0 = off. Default: 0", 0, 0, 50);
    topNLabel = textInput("topNLabel", "Columns_TopNLabel", "Name of the rest row",
        "Empty = Other (n) in the report language; {0} stands for the number of combined rows", "e.g. Other customers");
    hideZeroRows = toggle("hideZeroRows", "Columns_HideZero", "Hide zero rows (default)",
        "Rows without any value disappear; readers can switch it in the toolbar. Default: off", false);
    fitWidth = toggle("fitWidth", "Columns_FitWidth", "Fit table to width (default)",
        "Squeezes the chart columns until the table fits the viewport — no horizontal scrolling. Default: off", false);
    exportExpandAll = toggle("exportExpandAll", "Columns_ExportExpandAll", "Export: expand all rows",
        "PDF / PowerPoint export and subscriptions print every row expanded, whatever is folded on screen. Default: on", true);
    /** IBCS EMPHASIZE (ChartKitchen chart.highlight): a quiet band over every column of the named rows */
    highlight = textInput("highlight", "Columns_Highlight", "Highlight rows",
        "Comma-separated row names (or ids), case-insensitive: a quiet band runs over all columns of these rows (IBCS EMPHASIZE). Empty = off",
        "e.g. EBIT, Net income");
    highlightStyle = dropdown("highlightStyle", "Columns_HighlightStyle", "Highlight style",
        "Band over the whole row, or (mega table) an ellipse around the row's Δ number in the first Δ bar or waterfall column of the last block, as the IBCS sheets 12G and 12H mark the numbers of the message. Default: band", highlightStyleItems);
    /** 1.10 the number the ellipse rings (mega table and driver tree), visible with an ellipse style */
    highlightTarget = dropdown("highlightTarget", "Columns_HighlightTarget", "Ellipse around",
        "Only with an ellipse: which number of a highlighted row is ringed. Automatic as before (mega table: the Δ number of the first Δ bar or waterfall column of the last block; driver tree: the Δ of the card). Value, variance Δ or variance Δ %: that number of the last block (mega table) or of the card (driver tree). All numbers: every number of the row. An address Row@Period (e.g. ROI@2026) rings that column value of a tree card. Default: automatic", highlightTargetItems);
    /**
     * Materiality (ChartKitchen chart.materialityAbs / materialityPct): Δ
     * numbers, bars and pins below the threshold are dampened to the soft ink.
     * Absolute in data units (before k / m scaling, like ChartKitchen), percent
     * in whole percent; with both set a Δ must exceed both to keep its colour.
     */
    materialityAbs = numUpDown("materialityAbs", "Columns_MaterialityAbs", "Materiality from (absolute)",
        "Variances below this absolute amount (data units, before k/m scaling) are shown in soft gray instead of the variance colors — numbers, bars, pins and waterfall steps. 0 = off", 0, 0);
    materialityPct = numUpDown("materialityPct", "Columns_MaterialityPct", "Materiality from (%)",
        "Variances below this Δ% are shown in soft gray. If both thresholds are set, a variance must exceed both to be colored. 0 = off", 0, 0, 100);

    treeRoot = textInput("treeRoot", "Columns_TreeRoot", "Driver tree root row (id, name or category)",
        "Empty = last formula/KPI row with operands, otherwise the model root", "e.g. Net margin");
    treeLevel = numUpDown("treeLevel", "Columns_TreeLevel", "Driver tree start depth",
        "How many levels of the tree are open when it starts. 0 = the whole tree. Default: 0", 0, 0, 8);
    treeCard = dropdown("treeCard", "Columns_TreeCard", "Driver tree card chart",
        "Mini chart on every card: monthly columns, variance columns or a mini bridge. Default: monthly columns",
        treeCardItems);
    treeStatus = toggle("treeStatus", "Columns_TreeStatus", "Driver tree status indicator (Δ colour)",
        "Card edge and Δ% in the card head in the variance colour. Default: on", true);
    // 1.8 (B07) short series (years): every column carries its value and its period
    treeAllLabels = toggle("treeAllLabels", "Columns_TreeAllLabels", "Label every period on the cards",
        "Every column of the card chart carries its value and its period, the first plan period is named. For short series such as years (ROI tree). As in the sheet 11A (1.8.3): one decimal per card, negative actuals middle gray, plan periods lightly filled, a line between actual and plan (not in high contrast, not against PY). Off: first, last and extreme value only. Default: off", false);
    // 1.10 (sheet 11A) the cards grow until the tree fills the tile
    treeFill = toggle("treeFill", "Columns_TreeFill", "Cards fill the tile",
        "The cards grow in width until the tree fills the tile width and in height up to the tile height; the type grows with the smaller of both, at most ×1.6. Values and periods on the cards stay at least 10 px. The template 11A switches it on. Default: off", false);

    // ---- mega table (IBCS templates T01–T04, 12A–12H, 1.7 T05A / T05B) ----
    template = dropdown("template", "Mega_Template", "Template (IBCS table)",
        "Sets the switches below to the template defaults — afterwards every switch is free. Balance sheet (T05A) and cash flow (T05B) also set Stocks & flows. Default: off (classic table)",
        templateItems);
    minuend = dropdown("minuend", "Mega_Minuend", "Analysed scenario (minuend)",
        "AC filled, FC hatched, PL outlined; the Δ bars follow the minuend (PL: outlined in red / green, plan statement 12H). The Δ columns compare it with PY / PL. Needs the FC / PL field. Default: AC",
        minuendItems);
    showPY = megaToggle("showPY", "Value column PY", false, "Previous-year values as a number column. Default: off");
    showPL = megaToggle("showPL", "Value column PL", false, "Plan values as a number column. Default: off");
    showMinuend = megaToggle("showMinuend", "Value column AC / FC", false,
        "Values of the analysed scenario as a number column. Default: off");
    valueCascade = megaToggle("valueCascade", "Value columns as value cascades (12A)", false,
        "Every shown scenario becomes a cascade chart column: steps on the running total, = rows from zero, cost rows light. Default: off");
    dPyAbs = megaToggle("dPyAbs", "ΔPY as number", false, "Absolute variance against the previous year. Default: off");
    dPyBar = megaToggle("dPyBar", "ΔPY as bars", false,
        "Variance bars on one zero line, gray PY axis. Default: off");
    dPyWaterfall = megaToggle("dPyWaterfall", "ΔPY as integrated waterfall", false,
        "Each Δ bar starts where the previous one ended; = rows restart from the zero line (T04C/E). Default: off");
    dPyPct = megaToggle("dPyPct", "ΔPY% as number", false, "Relative variance against the previous year. Default: off");
    dPyPin = megaToggle("dPyPin", "ΔPY% as pins", false, "Relative variance as pins (lollipops). Default: off");
    dPlAbs = megaToggle("dPlAbs", "ΔPL as number", false, "Absolute variance against plan. Default: off");
    dPlBar = megaToggle("dPlBar", "ΔPL as bars", false,
        "Variance bars on one zero line, double PL axis. Default: off");
    dPlWaterfall = megaToggle("dPlWaterfall", "ΔPL as integrated waterfall", false,
        "Each Δ bar starts where the previous one ended; = rows restart from the zero line (T04B/D). Default: off");
    dPlPct = megaToggle("dPlPct", "ΔPL% as number", false, "Relative variance against plan. Default: off");
    dPlPin = megaToggle("dPlPin", "ΔPL% as pins", false, "Relative variance as pins (lollipops). Default: off");
    secondBlock = megaToggle("secondBlock", "Second period block (month | _YTD)", false,
        "Needs the period field: the month of the last actuals left, the year to date right. Default: off");
    blockKind = dropdown("blockKind", "Mega_BlockKind", "Period block",
        "Month of the last actuals, year to date or FY outlook (AC&FC vs PL, needs the FY fields — without them stocks take the FC closing balance); with a second block the right one. Stocks show the balance at the block's reporting date. Default: YTD",
        megaBlockItems, 1);
    leftBlockKind = dropdown("leftBlockKind", "Mega_LeftBlockKind", "Second block (left)",
        "Period of the block left of the period block when the second block is on. Default: month", megaBlockItems, 0);
    pctOfRevenue = megaToggle("pctOfRevenue", "% of revenue column", false,
        "Share of every row in the revenue base row (group Table), right of the value columns. Default: off");
    structureSubtotals = megaToggle("structureSubtotals", "Subtotal blocks (structure data)", true,
        "Regions / structure hierarchies: subtotal blocks with a spacer row; off = leaves + total only. Default: on");
    // 1.8 (B03): a synthetic total row when the structure hierarchy has several roots
    structureTotal = megaToggle("structureTotal", "Total row over several roots", false,
        "Structure data whose top level has several rows (regions without a common parent): a bold total row at the end with every value, Δ column, bar and pin. One root is the total already. Default: off");
    structureTotalLabel = textInput("structureTotalLabel", "Mega_StructureTotalLabel", "Name of the total row",
        "Empty = Total in the report language", "e.g. World");
    showPctRows = megaToggle("showPctRows", "Margin / % rows", true,
        "KPI rows (margins) in italics, their Δ in percentage points. Default: on");
    thresholds = megaToggle("thresholds", "Δ in red if below threshold (+ footer)", false,
        "Δ numbers below the thresholds turn red; a footer names the rule. Default: off");
    thresholdAbs = megaThreshold("thresholdAbs", "Threshold Δ (month / single block)", -20,
        "In display units (after k/m scaling). Default: −20 k, converted at m and b scaling (m: −0.02)");
    thresholdPct = megaThreshold("thresholdPct", "Threshold Δ% (month / single block)", -10,
        "In whole percent. Default: −10");
    thresholdYtdAbs = megaThreshold("thresholdYtdAbs", "Threshold Δ (_YTD block)", -220,
        "Threshold of the second block, in display units. Default: −220 k, converted at m and b scaling (m: −0.22)");
    thresholdYtdPct = megaThreshold("thresholdYtdPct", "Threshold Δ% (_YTD block)", -10,
        "Threshold of the second block, in whole percent. Default: −10");
    scenarioMarks = megaToggle("scenarioMarks", "Scenario underlines (head + closing)", true,
        "AC solid, PY gray, PL double, FC hatched under the column heads. Default: on");
    chartLabels = megaToggle("chartLabels", "Numbers at bars / pins / cascades", true,
        "Value labels next to every chart element. Default: on");
    capBars = megaToggle("capBars", "Outlier arrows for Δ bars too", false,
        "Pins cap outliers (Q3 + factor × IQR, switch and factor below); this extends it to the Δ bars. Default: off");
    // 1.8.4 the pin cap can be switched off, its fence factor set (default = the behaviour before 1.8.4)
    capPins = megaToggle("capPins", "Outlier arrows for pins", true,
        "A Δ% pin far beyond the others runs into an outlier zone, is cut by a break mark and ends in a triangle after its head; the head keeps its scenario mark. Off: every pin at full length on one scale. Default: on");
    capFactor = numUpDown("capFactor", "Mega_CapFactor", "Outlier threshold (× IQR)",
        "A value counts as an outlier beyond Q3 + this factor × the interquartile range of its column family (pins; with the switch above also the Δ bars), from 8 values on. Smaller = more arrows. Default: 4", 4, 1, 20);
    sort = dropdown("sort", "Mega_Sort", "Sort (structure data)",
        "Per subtotal block; rows named Other … stay at the bottom. Default: category order", megaSortItems);
    sortBlock = dropdown("sortBlock", "Mega_SortBlock", "Sorting block",
        "Which period block decides the order. Default: YTD block", sortBlockItems, 1);
    /**
     * 1.11 column category in the mega table: the YTD block (else the last block) repeats per
     * value of the bound column category, the total blocks follow. Off = the mega table ignores
     * the field, as up to 1.10
     */
    megaCategory = megaToggle("megaCategory", "Column category: one block per value", false,
        "Needs the Column category field. The YTD block (else the last block) repeats for every category value (segment, region, quarter), the total blocks follow; the row label stands first. Every category computes its own model (formulas, margins, stocks), all blocks share one scale. Off: the mega table ignores the field, as up to 1.10. Default: off");
    keepBlockOrder = megaToggle("keepBlockOrder", "Keep the block order", false,
        "Subtotal blocks (regions) stay in category order, only the rows inside them are sorted, as in the IBCS sheets; single rows between the blocks are ranked among themselves. Off: the blocks are sorted by their total too. Rows and blocks named Other … and the total row stay at the bottom either way. Default: off");

    general = new formattingSettings.Group({
        name: "columnsGeneral",
        displayName: "Table",
        displayNameKey: "Columns_GroupGeneral",
        description: "Classic table, bars and waterfall",
        descriptionKey: "Desc_Columns_GroupGeneral",
        slices: [this.preset, this.colAc, this.colPy, this.colPl, this.colFc, this.colDelta,
            this.reference, this.barOverlap, this.barTriangles, this.periodSort, this.reportMonth, this.reportMonthFixed, this.pctRevenue, this.revenueBase,
            this.hideZeroRows, this.fitWidth, this.exportExpandAll, this.highlight, this.highlightStyle, this.highlightTarget, this.materialityAbs, this.materialityPct,
            this.thereofList, this.topN, this.topNLabel]
    });

    mega = new formattingSettings.Group({
        name: "columnsMega",
        displayName: "Mega table (IBCS templates)",
        displayNameKey: "Columns_GroupMega",
        description: "IBCS tables T01–T04, 12A–12H plus balance sheet and cash flow (T05A/T05B) — visible in the table view",
        descriptionKey: "Desc_Columns_GroupMega",
        collapsible: true,
        slices: [this.template, this.minuend, this.showPY, this.showPL, this.showMinuend, this.valueCascade,
            this.dPyAbs, this.dPyBar, this.dPyWaterfall, this.dPyPct, this.dPyPin,
            this.dPlAbs, this.dPlBar, this.dPlWaterfall, this.dPlPct, this.dPlPin,
            this.pctOfRevenue, this.secondBlock, this.blockKind, this.leftBlockKind, this.structureSubtotals,
            this.structureTotal, this.structureTotalLabel, this.showPctRows,
            this.thresholds, this.thresholdAbs, this.thresholdPct, this.thresholdYtdAbs, this.thresholdYtdPct,
            this.scenarioMarks, this.chartLabels, this.capBars, this.capPins, this.capFactor,
            this.sort, this.sortBlock, this.keepBlockOrder, this.megaCategory]
    });

    tree = new formattingSettings.Group({
        name: "columnsTree",
        displayName: "Value driver tree",
        displayNameKey: "Columns_GroupTree",
        description: "Start of the tree and Sankey views — visible in those views",
        descriptionKey: "Desc_Columns_GroupTree",
        collapsible: true,
        slices: [this.treeRoot, this.treeLevel, this.treeCard, this.treeStatus, this.treeAllLabels, this.treeFill]
    });

    name: string = "columns";
    displayName: string = "Columns & mega table";
    displayNameKey: string = "Card_Columns";
    description: string = "Which columns the statement shows — classic presets or the IBCS templates";
    descriptionKey: string = "Desc_Card_Columns";
    /**
     * 1.2: the mega table group with the template dropdown comes FIRST — the
     * owner could not find the templates below the classic switches. Pane
     * order only, no property changes.
     */
    groups = [this.mega, this.general, this.tree];
}

export class NumbersCardSettings extends FormattingSettingsCard {
    scaling = dropdown("scaling", "Numbers_Scaling", "Scaling",
        "Auto switches to k from 50,000 and to m from 50 million. Default: Auto", scalingItems);
    unitText = textInput("unitText", "Numbers_Unit", "Unit (e.g. EUR)",
        "Follows k / m in the title, the scale note and the cards. Default: EUR", "EUR", "EUR");
    decimals = numUpDown("decimals", "Numbers_Decimals", "Decimals (values)",
        "Decimal places of values and Δ. Default: 1", 1, 0, 3);
    pctDecimals = numUpDown("pctDecimals", "Numbers_PctDecimals", "Decimals (Δ%)",
        "Decimal places of Δ% and margins. Default: 1", 1, 0, 2);
    // 1.8 (B14) notation details of the reference sheets
    sheetPctDecimals = toggle("sheetPctDecimals", "Numbers_SheetPctDecimals", "Notation as in the reference sheet",
        "Applying a template writes the Δ% decimals of its reference sheet (T03 and the 12 series whole numbers, T04B to T04E two decimals) instead of one decimal for every template. Since 1.8.3 also the sheet heads: a stacked FY cascade reads “YTD” and “Year” (12G), a single FY block carries its year in the minuend's head instead of a title (“PL 2026”), 12G margins whole while the template's Δ% decimals stand. Default: off", false);
    ppUnit = dropdown("ppUnit", "Numbers_PpUnit", "Unit of margin Δ",
        "Δ of margins: percentage points as “pp” or “%p” (as in the IBCS sheets T03). The margins themselves stay in %. Default: pp", ppUnitItems);
    marginRel = toggle("marginRel", "Numbers_MarginRel", "Relative change of margins (Δ%)",
        "Margin rows also print their relative change in the Δ% column (45.3 % against 36.7 % = +23 %), as in the IBCS sheets T03. Default: off", false);
    marginAxisPp = toggle("marginAxisPp", "Numbers_MarginAxisPp", "Margin Δ at the axis",
        "Margin rows print their point difference at the axis of a Δ bar or waterfall column (T04). Off: only the margin values, as in the sheets. Default: on", true);
    roundedZero = dropdown("roundedZero", "Numbers_RoundedZero", "Rounded zero",
        "A Δ that is not zero but rounds to zero: keep its sign (+0.0, the direction stays readable next to a bar) or print 0.0 like the reference sheets. Values never carry a sign at zero. Default: keep the sign", roundedZeroItems);
    /** ChartKitchen labels.financeFormat: (1 234) instead of -1 234, exact zero as "–" */
    financeFormat = toggle("financeFormat", "Numbers_FinanceFormat", "Finance format (parentheses)",
        "Finance convention: negative values in parentheses instead of a minus sign — (1 234) — and zero as “–”. Applies to values, Δ and Δ%; positive Δ keep their “+”. Default: off", false);
    /**
     * ChartKitchen labels.sumSafeRounding (default off there, so off here):
     * largest-remainder rounding along the hierarchy, so the printed children
     * of a subtotal add up to the printed subtotal. Formula and margin rows
     * keep their exact rounding.
     */
    sumSafeRounding = toggle("sumSafeRounding", "Numbers_SumSafe", "Sum-safe rounding",
        "Rounds the value columns with the largest-remainder method so printed children add up exactly to their printed subtotal (formula and margin rows keep exact rounding). Default: off", false);

    name: string = "numbers";
    displayName: string = "Numbers";
    displayNameKey: string = "Card_Numbers";
    description: string = "Scaling, unit and decimals";
    descriptionKey: string = "Desc_Card_Numbers";
    /**
     * Scale sync (ChartKitchen scale.fixedMax / fixedVarMax, "minimum maximum"):
     * the value bars / cascades reach at least fixedMax, the Δ bars and Δ
     * waterfalls at least ±fixedVarMax — the same amount gets the same length in
     * every visual of equal width. Text with k / m / b suffixes, data units.
     */
    fixedMax = textInput("fixedMax", "Numbers_FixedMax", "Scale minimum-maximum (values)",
        "Value bars and value cascades are scaled at least up to this amount — identical scales across several visuals (IBCS). Data units, k / m / b allowed (e.g. 1.5m). Larger values still widen the scale. Empty = automatic",
        "e.g. 2m");
    /** 1.10 (K2) the value axis reaches down at least to this amount (ChartKitchen scale.fixedMin) */
    fixedMin = textInput("fixedMin", "Numbers_FixedMin", "Scale maximum-minimum (values)",
        "Value bars and value cascades reach down at least to this negative amount — the counterpart of the minimum maximum for identical scales with negative values. Data units, k / m / b allowed (e.g. -500k; the sign may be left out). Smaller values still widen the scale. Like the minimum maximum it reserves room for its number left of the axis, so it costs some scale even without negative data. Empty = automatic",
        "e.g. -500k");
    fixedVarMax = textInput("fixedVarMax", "Numbers_FixedVarMax", "Scale minimum-maximum (Δ)",
        "Same for the Δ bars and integrated Δ waterfalls (symmetric ±). Data units, k / m / b allowed. Empty = automatic",
        "e.g. 250k");

    slices = [this.scaling, this.unitText, this.decimals, this.pctDecimals, this.sheetPctDecimals, this.ppUnit, this.roundedZero, this.marginRel, this.marginAxisPp,
        this.financeFormat, this.sumSafeRounding,
        this.fixedMax, this.fixedMin, this.fixedVarMax];
}

/**
 * House terms (ChartKitchen labels.labelAc … labelFc): the scenario codes in
 * toolbar, legend, column heads, tooltips, title block and footers. Empty =
 * the IBCS code.
 */
export class ScenarioLabelsCardSettings extends FormattingSettingsCard {
    labelAc = textInput("labelAc", "Labels_RenameAc", "Rename AC",
        "Custom term for AC in toolbar, legend, column heads, tooltips, title and footers. Empty = AC", "AC");
    labelPy = textInput("labelPy", "Labels_RenamePy", "Rename PY",
        "Custom term for PY, also in the ΔPY heads. Empty = PY", "PY");
    labelPl = textInput("labelPl", "Labels_RenamePl", "Rename PL",
        "Custom term for PL, also in the ΔPL heads. Empty = PL", "PL");
    labelFc = textInput("labelFc", "Labels_RenameFc", "Rename FC",
        "Custom term for FC. Empty = FC", "FC");

    name: string = "labels";
    displayName: string = "Scenario names";
    displayNameKey: string = "Card_ScenNames";
    description: string = "House terms for AC, PY, PL and FC";
    descriptionKey: string = "Desc_Card_ScenNames";
    slices = [this.labelAc, this.labelPy, this.labelPl, this.labelFc];
}

/** ChartKitchen emptyState (1.44): the author's own text when nothing can be shown */
export class EmptyStateCardSettings extends FormattingSettingsCard {
    /**
     * What the visual shows in edit mode while the fields are missing — the
     * Start hub (1.3: tour, templates, demo, field guide behind big buttons),
     * the demo statement (1.0 Smart Start), a field guide, or the own message.
     * Readers and exports keep the plain landing text / own message.
     */
    mode = dropdown("mode", "Empty_Mode", "While fields are missing (edit mode)",
        "Start hub = big buttons for a feature tour, the template gallery, the demo and the field guide · Demo = example statement (Smart Start) · Field guide = which field goes where, minimal and extended · Own message = the title and text below. Readers always get the plain text or the own message. Default: start hub",
        emptyModeItems);
    title = textInput("title", "Empty_Title", "Custom title",
        "Replaces the heading when nothing is displayed (no fields bound in reading view, or the selection returns no rows). Empty = standard text",
        "e.g. No data for this selection");
    body = textInput("body", "Empty_Body", "Custom text",
        "Body text below the title in the empty state — e.g. which filters the reader should check. Empty = standard text",
        "e.g. Please adjust the period or the filters.");

    name: string = "emptyState";
    displayName: string = "Empty state";
    displayNameKey: string = "Card_EmptyState";
    description: string = "What readers see when there is nothing to show";
    descriptionKey: string = "Desc_Card_EmptyState";
    slices = [this.mode, this.title, this.body];
}

export class StyleCardSettings extends formattingSettings.CompositeCard {
    /**
     * Light / dark: "auto" follows the report theme (background luminance
     * below 0.35 = dark, the ChartKitchen rule); themes without a background
     * report white, so auto only flips on genuinely dark themes.
     */
    appearance = dropdown("appearance", "Style_Appearance", "Appearance",
        "Auto detects dark report themes from the background colour and switches ink, axes and surfaces to light tones; pages painted dark by hand need “Dark”. Default: Auto",
        appearanceItems);
    colorMode = dropdown("colorMode", "Style_ColorMode", "Variance colors",
        "Teal replaces IBCS green to stay readable with red-green color-vision deficiency (documented deviation). Default: teal",
        colorModeItems);
    variancePreset = dropdown("variancePreset", "Style_VariancePreset", "Variance color preset",
        "Blue / orange is the ColorBrewer pair #2C7BB6 / #E66101, distinguishable with red-green color-vision deficiency; in black-and-white print both turn into similar grays. Black-and-white print: favorable dark gray, unfavorable cross-hatched black, readable without color. Auto keeps the variance colors above. The two color pickers below still override. Default: Auto",
        variancePresetItems);
    goodColor = color("goodColor", "Style_GoodColor", "Favorable Δ color (override)",
        "Empty = color of the variance mode", "");
    badColor = color("badColor", "Style_BadColor", "Unfavorable Δ color (override)",
        "Empty = color of the variance mode", "");
    /**
     * 1.11 neutral variances (IBCS: blue): rows whose Δ is shown but rated neither good nor bad
     * (exchange-rate effects, headcount, volumes). The row-type token neutral does the same per row.
     */
    neutralList = textInput("neutralList", "Style_NeutralList", "Neutral variances (rows)",
        "Comma-separated row names (or ids), case-insensitive: their Δ elements are drawn in the neutral color, never red or green, and they never turn red under a threshold. The row-type token neutral does the same per row. Empty = off",
        "e.g. Headcount, FX effect");
    neutralColor = color("neutralColor", "Style_NeutralColor", "Neutral Δ color (override)",
        "Empty = blue (#3A6FB0); black-and-white print: middle gray; high contrast: foreground", "");
    /**
     * Accent of the interactive chrome — active toolbar buttons, the back
     * button of the tile view, breadcrumb hover. Never a data mark: columns,
     * axes and the AC fill keep the IBCS ink (#404040), which is also the
     * default here, so an untouched report looks exactly as before.
     */
    accentColor = color("accentColor", "Style_AccentColor", "Accent color (controls)",
        "Active toolbar buttons, back button and breadcrumb hover — never data marks or axes. Default: #404040", "#404040");
    /**
     * Paper of the visual: the ground behind the tiles of the zoom page and
     * behind the driver tree. Default white = exactly the previous look.
     */
    pageBackground = color("pageBackground", "Style_PageBg", "Page background",
        "Ground of the statement, the tree and the tile view. Default: white", "#FFFFFF");
    /** Fill of the cards: tree cards, micro cards, the big tile, hover panel. */
    cardBackground = color("cardBackground", "Style_CardBg", "Card background",
        "Fill of tree cards, tiles and the hover panel. Default: white", "#FFFFFF");
    fontPreset = dropdown("fontPreset", "Style_FontPreset", "Font size preset",
        "Scales every label at once: HD ×1 · Full HD ×1.25 · UHD ×1.6. Default: HD", fontPresetItems);
    /**
     * Fine scaling on top of the size preset, in percent. 100 % leaves the
     * preset alone; the product of both is capped inside the visual so a
     * presentation setting cannot turn the table into a poster.
     */
    fontZoom = numUpDown("fontZoom", "Style_FontZoom", "Font fine scaling (%)",
        "80–160 % on top of the size preset (100 = preset unchanged). Default: 100", 100, 80, 160);
    headerFontSize = numUpDown("headerFontSize", "Style_HeaderFont", "Header font size (px)",
        "0 = automatic (built-in sizes), otherwise 7–20 px. Default: 0", 0, 0, 20);
    headerColor = color("headerColor", "Style_HeaderColor", "Header font color (override)",
        "Empty = the built-in soft gray", "");
    density = dropdown("density", "Style_Density", "Default density",
        "Row height when the report opens; readers switch it in the toolbar. Default: Normal", densityItems);
    /**
     * Freeze the head — title block, toolbar, legend, scale note and the two
     * table header rows stay on screen while the body scrolls underneath.
     */
    stickyHeader = toggle("stickyHeader", "Style_StickyHeader", "Freeze the header while scrolling",
        "Title, toolbar, legend and the column headers stay on top while the rows scroll. Default: on", true);
    /**
     * Selection + native context menu: a click sets the Power BI selection of
     * the row (cross-filtering, and the drillthrough buttons of the page become
     * live), a right click opens the host menu with the drillthrough targets.
     * Off = the pre-0.17 behaviour, a pure display.
     */
    interactions = toggle("interactions", "Style_Interactions", "Selection & context menu active",
        "Click sets the page selection (cross-filtering, drillthrough), right click opens the native menu. Default: on", true);

    colors = new formattingSettings.Group({
        name: "styleColors",
        displayName: "Colors & appearance",
        displayNameKey: "Style_GroupColors",
        slices: [this.appearance, this.variancePreset, this.colorMode, this.goodColor, this.badColor, this.neutralList, this.neutralColor,
            this.accentColor, this.pageBackground, this.cardBackground]
    });
    type = new formattingSettings.Group({
        name: "styleType",
        displayName: "Type & rows",
        displayNameKey: "Style_GroupType",
        slices: [this.fontPreset, this.fontZoom, this.headerFontSize, this.headerColor, this.density]
    });
    behavior = new formattingSettings.Group({
        name: "styleBehavior",
        displayName: "Behavior",
        displayNameKey: "Style_GroupBehavior",
        slices: [this.stickyHeader, this.interactions]
    });

    name: string = "style";
    displayName: string = "Style";
    displayNameKey: string = "Card_Style";
    description: string = "Colors, light / dark, type sizes and behavior";
    descriptionKey: string = "Desc_Card_Style";
    groups = [this.colors, this.type, this.behavior];
}

export class TitleBlockCardSettings extends FormattingSettingsCard {
    show = toggle("show", "Title_Show", "Show title block",
        "IBCS title: reporting unit · measure + unit · period + scenarios. Default: on", true);
    unitLine = textInput("unitLine", "Title_Unit", "Line 1 · reporting unit",
        "Who reports — company, segment, consolidation scope", "e.g. Contoso Group · Consolidated");
    measureLine = textInput("measureLine", "Title_Measure", "Line 2 · measure + unit",
        "Empty = “Income statement (P&L) in <unit>” from the data", "e.g. Income statement (P&L) in mEUR");
    periodLine = textInput("periodLine", "Title_Period", "Line 3 · period + scenarios",
        "Empty = period and scenarios from the data", "auto from data if empty");
    message = textInput("message", "Title_Message", "Message headline (interpretation)",
        "The finding in one sentence, bold above the title (IBCS SAY)", "e.g. EBITDA +7.4% vs PL, FY outlook -7.8%");
    /** ChartKitchen ibcsTitle.autoMessage: generated SAY line while no own message is set */
    autoMessage = toggle("autoMessage", "Title_AutoMessage", "Auto message",
        "Builds the message headline from the variance of the result row and the strongest / weakest driver when no own message is entered. Default: off", false);
    /**
     * 12er headline slot (IBCS 12A–12H): the message as a large line beside the
     * title, above the table. Text = the own message, else the generated one.
     */
    headline = toggle("headline", "Title_Headline", "Headline slot (large message)",
        "Shows the message as a large headline next to the title (IBCS 12-series layout); without an own message the generated auto message. Default: off", false);
    footer = textInput("footer", "Title_Footer", "Footer (data status · source)",
        "Footer line under the statement — e.g. data status and source; printed in exports too",
        "e.g. Actuals as of Jun 2026 · source: SAP FI");
    /**
     * 1.11 structured source line (IBCS SAY / CHECK): source and data status as one line under the
     * statement, and an adjustment note (FX, inflation …) that marks the measure line with "*"
     */
    source = textInput("source", "Title_Source", "Source",
        "Where the numbers come from; printed under the statement as Source: …, in exports too. Empty = no source line", "e.g. SAP FI, consolidation");
    asOf = textInput("asOf", "Title_AsOf", "Data status",
        "Date or status of the data, printed in the source line as As of: …. Empty = none", "e.g. 30 Nov 2026");
    adjusted = textInput("adjusted", "Title_Adjusted", "Adjustment note (*)",
        "Marks the measure line of the title with an asterisk and prints the note as a footnote, e.g. adjusted for exchange-rate or inflation effects. Empty = no mark", "e.g. adjusted for exchange rates");
    filterFooter = toggle("filterFooter", "Title_FilterFooter", "Show filter footer",
        "Second footer line with the filter context: the bound “Filter info” text measure (report filters are not visible to custom visuals) plus the visual's own state — hidden zero rows, reader scenario view. Default: off", false);

    name: string = "titleBlock";
    displayName: string = "Title block";
    displayNameKey: string = "Card_Title";
    description: string = "Three-line IBCS title and the message headline";
    descriptionKey: string = "Desc_Card_Title";
    slices = [this.show, this.unitLine, this.measureLine, this.periodLine, this.message, this.autoMessage, this.headline,
        this.footer, this.source, this.asOf, this.adjusted, this.filterFooter];
}

/**
 * 1.11 comments entered in the report (ChartKitchen commentsPanel.editComments): in edit mode a
 * click on a row label opens a small editor; the text is stored in the report (hidden property
 * commentsPanel.userComments, JSON by row id) and joins the comment of the bound field
 */
export class CommentsCardSettings extends FormattingSettingsCard {
    editComments = toggle("editComments", "Comments_Edit", "Comment mode",
        "In edit mode a click on a row label opens an input field instead of folding the row; the comment is stored in the report (travels with the PBIX) and gets a marker and a footnote like the comment field. Readers and exports see the comments, never the editor. Default: off", false);

    name: string = "commentsPanel";
    displayName: string = "Comments";
    displayNameKey: string = "Card_Comments";
    description: string = "Comments entered in the report, next to the comment field";
    descriptionKey: string = "Desc_Card_Comments";
    slices = [this.editComments];
}

export class HierarchyCardSettings extends FormattingSettingsCard {
    defaultLevel = numUpDown("defaultLevel", "Hierarchy_DefaultLevel", "Default expand level",
        "How deep the statement opens. 0 = expand everything. Default: 2", 2, 0, 8);
    indent = numUpDown("indent", "Hierarchy_Indent", "Indent per level (px)",
        "Indentation of the row labels per hierarchy level. Default: 16", 16, 6, 32);

    name: string = "hierarchy";
    displayName: string = "Hierarchy";
    displayNameKey: string = "Card_Hierarchy";
    description: string = "Expand level and indentation";
    descriptionKey: string = "Desc_Card_Hierarchy";
    slices = [this.defaultLevel, this.indent];
}

/**
 * 1.7 stock vs flow (object `statement`): how the rows aggregate over periods.
 * A stock (balance sheet item, cash, working capital, headcount) shows the
 * stand of the last period in the YTD block, the FC end stand in the FY
 * outlook and its Δ against the reference at the same Stichtag; a flow sums
 * its months as before. Auto = the row-type tokens decide (default) — a report
 * without tokens renders exactly as before.
 */
export class StatementCardSettings extends FormattingSettingsCard {
    stockMode = dropdown("stockMode", "Statement_StockMode", "Stocks vs flows",
        "Auto: rows with the row-type token stock (balance at the end of the period) or opening (balance at its start) are stocks; totals and formulas over stocks inherit it. Every row a stock: a pure balance sheet without a token column. Every row a flow: the behaviour before 1.7. Stocks show the balance of the last period in the YTD block, the FC closing balance in the FY outlook and Δ at the same reporting date. Default: Auto",
        stockModeItems);

    name: string = "statement";
    displayName: string = "Stocks & flows";
    displayNameKey: string = "Card_Statement";
    description: string = "Balance-sheet items, cash, working capital and headcount as stocks: the balance instead of the sum of the months";
    descriptionKey: string = "Desc_Card_Statement";
    slices = [this.stockMode];
}

/**
 * 1.7 "Only exceptions" (object `exceptions`): only rows whose Δ against the
 * reference reaches a threshold keep their variance colour — |Δ%| ≥
 * thresholdPct or |Δ| ≥ thresholdAbs (one of them is enough), in the chosen
 * direction, in any visible period block. The rest turns grey (the
 * materiality mechanics) or — mode "hide" — steps aside in every view (1.7):
 * detail rows leave table and bars, cascades combine them into "other (n)",
 * the tree folds them into "+n", the Sankey bundles their streams; totals
 * and result rows always stay. The toolbar group ⚡ writes the same
 * properties (plus state.uiState); templates never touch them. Off by default.
 */
export class ExceptionsCardSettings extends FormattingSettingsCard {
    enabled = toggle("enabled", "Exceptions_Enabled", "Only exceptions (⚡)",
        "Only rows whose Δ against the reference reaches the threshold keep their colour in Δ bars, pins, Δ numbers, tree cards and Sankey streams; the rest is grey. Readers switch it in the toolbar. Default: off", false);
    thresholdPct = numUpDown("thresholdPct", "Exceptions_ThresholdPct", "Threshold Δ% (from)",
        "An exception from this |Δ%| on, in whole percent (margin rows: percentage points). 0 = only the absolute threshold. Default: 5", 5, 0, 1000);
    thresholdAbs = numUpDown("thresholdAbs", "Exceptions_ThresholdAbs", "Threshold Δ absolute (from)",
        "Also an exception from this |Δ| on, in data units (before k / m scaling) — one of both thresholds is enough. 0 = off; the toolbar offers the value of “Materiality from (absolute)”. Default: 0", 0, 0);
    reference = dropdown("reference", "Exceptions_Reference", "Reference",
        "Against which scenario Δ is measured. Auto follows the Δ reference of the view (mega table: its Δ columns). Default: Auto", excRefItems);
    direction = dropdown("direction", "Exceptions_Direction", "Direction",
        "Sign of Δ against the reference: above it, below it or both — not favourable / unfavourable, the rating keeps its colours. Default: both", excDirItems);
    mode = dropdown("mode", "Exceptions_Mode", "Rest",
        "Grey: every row stays, only the exceptions keep their colour. Hide: the rest steps aside in every view — detail rows below the threshold leave the table, the mega table and the bars; the waterfall and the cascade templates (T04B–E, 12A/G/H) combine them per section into one step “other (n)” (the cascade stays closed); the tree folds quiet branches into a grey “+n” card, the Sankey bundles quiet streams into one grey band per node. Totals and result rows always stay; a footer counts what was hidden or combined. Default: grey", excModeItems);

    name: string = "exceptions";
    displayName: string = "Exceptions";
    displayNameKey: string = "Card_Exceptions";
    description: string = "Colour only the variances that matter: a threshold against PY, PL or FC";
    descriptionKey: string = "Desc_Card_Exceptions";
    slices = [this.enabled, this.thresholdPct, this.thresholdAbs, this.reference, this.direction, this.mode];
}

/**
 * 1.7 toolbar colours (object `toolbarColors`): the buttons of the REPORT
 * toolbar in the house colours — inactive fill / label, pressed fill / label
 * and the frame (button outlines, template dropdown, ☰, the dividers of a
 * group). Every picker empty = automatic, i.e. exactly today's look, light or
 * dark (the pressed fill follows style.accentColor). High contrast ignores
 * them like every colour of the visual. The start hub keeps the family look.
 */
export class ToolbarColorsCardSettings extends FormattingSettingsCard {
    buttonBackground = color("buttonBackground", "TbColors_ButtonBg", "Button background",
        "Fill of the buttons that are not pressed. Empty = automatic (the paper of the visual, dark in dark mode)", "");
    buttonText = color("buttonText", "TbColors_ButtonText", "Button text",
        "Label colour of the buttons that are not pressed. Empty = automatic (the ink of the visual)", "");
    activeBackground = color("activeBackground", "TbColors_ActiveBg", "Active button background",
        "Fill of a pressed button (the current view, unit, ⚡ …). Empty = automatic: the accent colour of the card Style (#404040)", "");
    activeText = color("activeText", "TbColors_ActiveText", "Active button text",
        "Label colour of a pressed button. Empty = automatic: white on dark fills, dark ink on light ones", "");
    groupBorder = color("groupBorder", "TbColors_GroupBorder", "Frame (buttons and groups)",
        "Outline of the buttons, the template dropdown and the ☰ button, and the dividers inside a group. Empty = automatic (a light grey, dark in dark mode)", "");

    name: string = "toolbarColors";
    displayName: string = "Toolbar colours";
    displayNameKey: string = "Card_ToolbarColors";
    description: string = "The buttons of the report toolbar in your colours. Empty = automatic (today's look, light or dark); high contrast ignores them";
    descriptionKey: string = "Desc_Card_ToolbarColors";
    slices = [this.buttonBackground, this.buttonText, this.activeBackground, this.activeText, this.groupBorder];
}

/**
 * 1.7 layout (object `layout`): maximize uses the whole tile — minimal outer
 * margins, a toolbar only as tall as needed, compact head and footer lines;
 * table, mega table and bars scale type and rows to the tile HEIGHT (up to
 * ×1.6, down to 9 px, then they scroll), tree and Sankey fill the tile. Off by
 * default: an existing report keeps every pixel.
 */
export class LayoutCardSettings extends FormattingSettingsCard {
    maximize = toggle("maximize", "Layout_Maximize", "Use the whole tile (maximize)",
        "Minimal outer margins, a toolbar only as tall as needed (group names beside the buttons), compact head and footer lines. Table, mega table and bars scale type and rows to the tile height (up to ×1.6, down to 9 px, then they scroll); tree and Sankey fill the tile. Default: off", false);

    name: string = "layout";
    displayName: string = "Layout";
    displayNameKey: string = "Card_Layout";
    description: string = "How much of the tile the statement uses";
    descriptionKey: string = "Desc_Card_Layout";
    slices = [this.maximize];
}

export class VisualFormattingSettingsModel extends FormattingSettingsModel {
    toolbarCard = new ToolbarCardSettings();
    columnsCard = new ColumnsCardSettings();
    numbersCard = new NumbersCardSettings();
    styleCard = new StyleCardSettings();
    titleCard = new TitleBlockCardSettings();
    hierarchyCard = new HierarchyCardSettings();
    labelsCard = new ScenarioLabelsCardSettings();
    emptyStateCard = new EmptyStateCardSettings();
    statementCard = new StatementCardSettings();
    exceptionsCard = new ExceptionsCardSettings();
    toolbarColorsCard = new ToolbarColorsCardSettings();
    layoutCard = new LayoutCardSettings();
    commentsCard = new CommentsCardSettings();

    /**
     * pane order by importance: columns (classic + mega) first, then display, numbers, style, title,
     * hierarchy, 1.7 stocks & flows (the row semantics, next to the hierarchy), empty state;
     * 1.7 exceptions right after the toolbar (the ⚡ group writes them), then the toolbar colours;
     * 1.7 layout (maximize) right after the style
     */
    cards = [this.columnsCard, this.toolbarCard, this.exceptionsCard, this.toolbarColorsCard, this.numbersCard, this.labelsCard,
        this.styleCard, this.layoutCard, this.titleCard, this.commentsCard, this.hierarchyCard, this.statementCard, this.emptyStateCard];
}

/** what the visual knows about its data and view — drives the visibility gates of the pane */
export interface PaneContext {
    /** view on screen (table | bars | waterfall | tree | sankey — the offered fallback, 1.6); null = not known yet */
    view: string | null;
    /** bound measures / roles; null = no data yet (every gate stays open) */
    has: { py: boolean; pl: boolean; fc: boolean; period: boolean; fy?: boolean } | null;
    /** statement (GuV) data vs. structure data; null = not known */
    statement: boolean | null;
}

/**
 * Visibility gates of the format pane. Hidden slices keep their values — a
 * gate only declutters, it never changes what renders. Without data every
 * data-dependent gate stays open, so an empty visual shows the full pane.
 */
export function applyPaneGates(m: VisualFormattingSettingsModel, ctx: PaneContext): void {
    const tb = m.toolbarCard;
    for (const s of [tb.showView, tb.showPresets, tb.showReference, tb.showPeriods, tb.showUnit,
        tb.showDensity, tb.showLevels, tb.showOptions, tb.showScenario, tb.showValues, tb.showExceptions,
        tb.showTemplate]) { s.visible = tb.show.value; }
    // 1.6: the offered views belong to the view group — hidden with it, values kept
    for (const s of [tb.viewTable, tb.viewBars, tb.viewWaterfall, tb.viewTree, tb.viewSankey]) {
        s.visible = tb.show.value && tb.showView.value;
    }
    tb.startFolded.visible = tb.foldable.value;
    // 1.7 the toolbar colours belong to the toolbar — hidden with it, values kept
    const tc = m.toolbarColorsCard;
    for (const s of [tc.buttonBackground, tc.buttonText, tc.activeBackground, tc.activeText, tc.groupBorder]) { s.visible = tb.show.value; }

    const c = m.columnsCard;
    const has = ctx.has;
    const py = has == null || has.py; const pl = has == null || has.pl;
    const fc = has == null || has.fc; const period = has == null || has.period;
    const view = ctx.view;
    c.revenueBase.visible = c.pctRevenue.value || c.pctOfRevenue.value;
    const fy = has == null || has.fy !== false;
    c.periodSort.visible = period;
    // 1.9 the report month needs the period field; its text field belongs to the mode "fixed"
    c.reportMonth.visible = period;
    c.reportMonthFixed.visible = period && String(c.reportMonth.value?.value ?? "ac") === "fixed";
    // the own-selection switches only matter for the preset that reads them
    const custom = String(c.preset.value?.value ?? "full") === "custom";
    for (const s of [c.colAc, c.colPy, c.colPl, c.colFc, c.colDelta]) { s.visible = custom; }
    c.colPy.visible = custom && py; c.colPl.visible = custom && pl; c.colFc.visible = custom && fc;
    // bar notation switches belong to the bars view
    c.barOverlap.visible = view == null || view === "bars";
    c.barTriangles.visible = view == null || view === "bars";
    // the mega switches belong to the table view, the tree start to the tree
    // view — and to the Sankey (1.6), which grows over the same graph
    c.mega.visible = view == null || view === "table";
    c.tree.visible = view == null || view === "tree" || view === "sankey";

    c.minuend.visible = fc || pl;
    c.showPY.visible = py; c.showPL.visible = pl;
    for (const s of [c.dPyAbs, c.dPyBar, c.dPyWaterfall, c.dPyPct, c.dPyPin]) { s.visible = py; }
    for (const s of [c.dPlAbs, c.dPlBar, c.dPlWaterfall, c.dPlPct, c.dPlPin]) { s.visible = pl; }
    // a value cascade needs a value column it can turn into a cascade
    c.valueCascade.visible = (c.showPY.value && py) || (c.showPL.value && pl) || c.showMinuend.value;
    c.secondBlock.visible = period;
    c.blockKind.visible = period || fy;
    c.leftBlockKind.visible = period && c.secondBlock.value;
    const structure = ctx.statement !== true;
    const statement = ctx.statement !== false;
    c.structureSubtotals.visible = structure;
    c.structureTotal.visible = structure;
    c.structureTotalLabel.visible = structure && c.structureTotal.value;
    c.sort.visible = structure;
    c.showPctRows.visible = statement;
    // thresholds colour Δ numbers only — without a Δ number column there is nothing to colour
    const deltaNums = (py && (c.dPyAbs.value || c.dPyPct.value)) || (pl && (c.dPlAbs.value || c.dPlPct.value));
    c.thresholds.visible = deltaNums;
    const th = deltaNums && c.thresholds.value;
    c.thresholdAbs.visible = th;
    c.thresholdPct.visible = th;
    c.thresholdYtdAbs.visible = th && c.secondBlock.value && period;
    c.thresholdYtdPct.visible = th && c.secondBlock.value && period;
    c.sortBlock.visible = structure && c.secondBlock.value && period && String(c.sort.value.value) !== "cat";
    c.keepBlockOrder.visible = structure && String(c.sort.value.value) !== "cat" && c.structureSubtotals.value;
    // 1.11 the name of the rest row only matters with Top N on
    c.topNLabel.visible = (Number(c.topN.value) || 0) > 0;
    const anyChart = (py && (c.dPyBar.value || c.dPyPin.value || c.dPyWaterfall.value))
        || (pl && (c.dPlBar.value || c.dPlPin.value || c.dPlWaterfall.value)) || c.valueCascade.value;
    c.chartLabels.visible = anyChart;
    const bars = (py && c.dPyBar.value) || (pl && c.dPlBar.value);
    const pins = (py && c.dPyPin.value) || (pl && c.dPlPin.value);
    c.capBars.visible = bars;
    // 1.8.4 the pin cap and the fence factor of every capped family
    c.capPins.visible = pins;
    c.capFactor.visible = (pins && c.capPins.value) || (bars && c.capBars.value);

    // 1.10 the ellipse target belongs to a style that draws an ellipse
    c.highlightTarget.visible = String(c.highlightStyle.value?.value ?? "band") !== "band";

    const t = m.titleCard;
    for (const s of [t.unitLine, t.measureLine, t.periodLine, t.message, t.autoMessage, t.headline, t.footer, t.filterFooter]) {
        s.visible = t.show.value;
    }

    // the old teal / IBCS switch only matters while the preset follows it
    const st = m.styleCard;
    st.colorMode.visible = String(st.variancePreset.value?.value ?? "auto") === "auto";
}

/**
 * Resolve every enum-member label of one settings model through the host's
 * localization manager. Works on copies: the module arrays stay English.
 */
export function localizeSettings(m: VisualFormattingSettingsModel, tr: (key: string) => string | null): void {
    for (const card of m.cards) {
        const groups = card instanceof formattingSettings.CompositeCard ? card.groups : [card];
        for (const g of groups) {
            for (const s of (g.slices ?? []) as formattingSettings.Slice[]) {
                // placeholders travel as plain strings — key convention Ph_<displayNameKey>
                if (s instanceof formattingSettings.TextInput && s.displayNameKey) {
                    s.placeholder = tr("Ph_" + s.displayNameKey) ?? s.placeholder;
                    continue;
                }
                if (!(s instanceof formattingSettings.ItemDropdown)) { continue; }
                const items = s.items as LocEnumMember[];
                if (!items || items.length === 0 || !items[0].key) { continue; }
                const loc: LocEnumMember[] = items.map(it => ({ ...it, displayName: tr(it.key) ?? it.displayName }));
                const cur = s.value ? String(s.value.value) : null;
                s.items = loc;
                s.value = loc.find(it => String(it.value) === cur) ?? loc[0];
            }
        }
    }
}

/** every resource key the format pane uses (parity test, see test/i18n-test.js) */
export function paneKeys(m: VisualFormattingSettingsModel): string[] {
    const out = new Set<string>();
    const add = (k: unknown): void => { if (typeof k === "string" && k !== "") { out.add(k); } };
    for (const card of m.cards) {
        add(card.displayNameKey); add(card.descriptionKey);
        const groups = card instanceof formattingSettings.CompositeCard ? card.groups : [card];
        for (const g of groups) {
            if (g !== card) { add(g.displayNameKey); add(g.descriptionKey); }
            for (const s of (g.slices ?? []) as formattingSettings.Slice[]) {
                const sl = s as unknown as { displayNameKey?: string; descriptionKey?: string; items?: LocEnumMember[] };
                add(sl.displayNameKey); add(sl.descriptionKey);
                if (s instanceof formattingSettings.TextInput && sl.displayNameKey) { add("Ph_" + sl.displayNameKey); }
                for (const it of sl.items ?? []) { add(it.key); }
            }
        }
    }
    return [...out];
}
