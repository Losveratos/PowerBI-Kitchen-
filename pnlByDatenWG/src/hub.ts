/*
 * Start-Hub (1.3) — the pure parts: the switches a template writes (shared by
 * the format-pane path, the toolbar dropdown, the template gallery and the
 * "back to template" button), the cards of the feature tour and the format
 * objects of a mini rendering. No Power BI import — unit-testable in node
 * (test/hub-test.js).
 */
import { MEGA_PRESETS, MEGA_PRESET_KEYS } from "./megatable";

/** everything a template writes: the columns switches, the number format and the title-block switch */
export interface TemplateSwitches {
    cols: Record<string, boolean | string>;
    /** decimals / pctDecimals (numbers), 1.8.4 roundedZero ("plain", every template except "off") */
    nums: Record<string, number | string>;
    title: Record<string, boolean>;
    /** 1.7 statement.stockMode — empty = the template leaves it alone */
    stmt: Record<string, string>;
}

/**
 * 1.8 switches a template writes that templates before 1.8 did not: in a report
 * that does not store them they never count as a deviation from the template
 * (see Visual.templateDeviation), so a template applied with 1.7 stays as it was
 */
export const TEMPLATE_SWITCHES_1_8 = ["structureTotal", "keepBlockOrder"];

/**
 * 1.9 columns.reportMonth: every template writes it (the FC templates "minuend", the
 * others "ac"); like the 1.8 switches it counts as a deviation only when the report
 * stores it, so a template applied before 1.9 keeps "ac" and offers no "back to template"
 */
export const TEMPLATE_SWITCHES_1_9 = ["reportMonth"];

/**
 * 1.10 columns.treeFill: the view preset 11A writes it (the cards fill the tile). Same rule as the
 * 1.8 / 1.9 switches: a report that does not store it keeps the default (off) and never counts as
 * deviating; only the next pick of the preset writes it
 */
export const TEMPLATE_SWITCHES_1_10 = ["treeFill"];

/** 1.7 the templates of the stock group: the balance sheet and the cash flow */
export const STOCK_TEMPLATES = ["T05A", "T05B"];

/**
 * 1.7 statement.stockMode a template writes, or null when it leaves the mode
 * alone. `tokens` = the bound data carries stock / flow tokens in the row type
 * (false while no fields are bound), `cur` = the current mode.
 *
 *  - T05A balance sheet: every row a stock when the data carries no token (a
 *    plain balance sheet), else "auto" (the tokens decide);
 *  - T05B cash flow: "auto" — the opening and the closing balance are marked
 *    by their tokens, the flows between them stay flows;
 *  - every other template is a P&L view: it only takes back an "every row a
 *    stock" (left behind by T05A), otherwise the mode stays as the author set it.
 */
export function templateStockMode(tpl: string, tokens = false, cur = "auto"): string | null {
    if (tpl === "T05A") { return tokens ? "auto" : "allStock"; }
    if (tpl === "T05B") { return "auto"; }
    return cur === "allStock" ? "auto" : null;
}

/**
 * The switch set of a template preset — exactly what the visual persists when
 * a template is applied (columns + numbers [+ titleBlock.headline]). "off"
 * returns to the classic table and leaves the number format alone.
 */
export function templateSwitches(tpl: string, tokens = false, curStockMode = "auto", sheetDec = false): TemplateSwitches {
    const p = MEGA_PRESETS[tpl];
    const cols: Record<string, boolean | string> = {
        minuend: p.min.toLowerCase(),
        showPY: p.showPY, showPL: p.showPL, showMinuend: p.showMin, valueCascade: p.valueCascade,
        dPyAbs: p.dPyAbs, dPyBar: p.dPyBar, dPyWaterfall: p.dPyWf, dPyPct: p.dPyPct, dPyPin: p.dPyPin,
        dPlAbs: p.dPlAbs, dPlBar: p.dPlBar, dPlWaterfall: p.dPlWf, dPlPct: p.dPlPct, dPlPin: p.dPlPin,
        secondBlock: p.secondBlock, structureSubtotals: p.structureSubtotals, structureTotal: p.structureTotal,
        showPctRows: p.showPctRows,
        thresholds: p.thresholds, scenarioMarks: p.scenarioMarks, chartLabels: p.chartLabels,
        capBars: p.capBars, sort: p.sort, sortBlock: p.sortBlock, keepBlockOrder: p.keepBlockOrder,
        // every template is laid out in its period block (YTD; 12G: FY outlook),
        // or month | that block with the second block
        blockKind: p.blockKind, leftBlockKind: "month",
    };
    // 1.9 the report month: a template that analyses FC talks about the last month of its
    // forecast (AC&FC, the sheet's "November FC"), every other template about the last AC
    // month. Written like every switch, so the result never depends on the template applied
    // before; "off" (the classic table) leaves the author's choice alone, like the number format
    if (tpl !== "off") { cols.reportMonth = p.min === "FC" ? "minuend" : "ac"; }
    // 1.8 (B14) numbers.sheetPctDecimals: the Δ% decimals of the reference sheet instead of the one-decimal rule
    const nums: Record<string, number | string> = tpl === "off" ? {} : { decimals: p.decimals, pctDecimals: sheetDec ? p.sheetPdec : p.pctDecimals };
    // 1.8.4 every template writes numbers.roundedZero = plain (a rounded zero without sign, as the
    // sheets): the result no longer depends on the template applied before. It never counts as a
    // deviation (templateDeviation reads the switches only), so a report applied before 1.8.4 keeps
    // its stored setting and gets no "↺ back to template"
    if (tpl !== "off") { nums.roundedZero = p.roundedZero; }
    // 12G / 12H switch the headline slot on; the other templates leave it alone
    const title: Record<string, boolean> = p.headline ? { headline: true } : {};
    const sm = templateStockMode(tpl, tokens, curStockMode);
    const stmt: Record<string, string> = sm != null ? { stockMode: sm } : {};
    return { cols, nums, title, stmt };
}

/** the templates of the gallery, in pane order: "off" (classic table) first, then T01A … 12H, 1.7 T05A · T05B */
export const HUB_TEMPLATES: string[] = MEGA_PRESET_KEYS.slice();

/**
 * 1.8 (B07) presets of a view other than the mega table: a gallery tile that
 * opens the view with its card settings (columns.*). "11A" is the ROI tree
 * (DuPont): driver tree, monthly / yearly columns on every card, no status
 * colour (the sheet has none), the whole tree open. The root stays the
 * default (the last KPI / formula row with operands, the ROI in a DuPont
 * statement); KPI rows carry their number format in the row type
 * ("KPI factor" for the capital turnover).
 */
export const VIEW_PRESETS: Record<string, { view: "tree"; cols: Record<string, string | number | boolean>; demo?: "roi" }> = {
    "11A": { view: "tree", cols: { treeCard: "months", treeStatus: false, treeLevel: 0, treeAllLabels: true, treeFill: true }, demo: "roi" },
};

/** a tile of the 1.4 gallery: the template plus its finance title and its use line (resjson keys) */
export interface GalleryTile {
    tpl: string;
    /** finance title of the tile ("Regionen mit Plan-Abweichung") */
    title: string;
    /** one line: what a controller gets out of it */
    use: string;
}

/** a purpose group of the 1.4 gallery (resjson keys of its head and its one-line explanation) */
export interface GalleryGroup {
    id: "structure" | "forecast" | "statement" | "balance" | "report";
    title: string;
    sub: string;
    tiles: GalleryTile[];
}

const tile = (tpl: string, title: string, use: string): GalleryTile => ({ tpl, title, use });

/**
 * 1.4 template gallery by purpose instead of T numbers: structure comparison
 * (regions, products), forecast, P&L statement, 1.7 balance sheet & cash flow,
 * report views. Every template
 * of the pane appears exactly once; the classic table closes the report views.
 * The keys are literal so the language test sees them.
 */
export const HUB_GALLERY: GalleryGroup[] = [
    { id: "structure", title: "UI_TgStructure", sub: "UI_TgStructureX", tiles: [
        tile("T01A", "UI_TtT01A", "UI_TuT01A"),
        tile("T01B", "UI_TtT01B", "UI_TuT01B"),
        tile("T01C", "UI_TtT01C", "UI_TuT01C"),
        tile("T02A", "UI_TtT02A", "UI_TuT02A"),
        tile("T02B", "UI_TtT02B", "UI_TuT02B"),
        tile("T02C", "UI_TtT02C", "UI_TuT02C"),
        tile("T02D", "UI_TtT02D", "UI_TuT02D"),
    ] },
    { id: "forecast", title: "UI_TgForecast", sub: "UI_TgForecastX", tiles: [
        tile("T01D", "UI_TtT01D", "UI_TuT01D"),
        tile("T02E", "UI_TtT02E", "UI_TuT02E"),
        tile("T02F", "UI_TtT02F", "UI_TuT02F"),
        tile("T03B", "UI_TtT03B", "UI_TuT03B"),
        tile("T04D", "UI_TtT04D", "UI_TuT04D"),
        tile("T04E", "UI_TtT04E", "UI_TuT04E"),
    ] },
    { id: "statement", title: "UI_TgStatement", sub: "UI_TgStatementX", tiles: [
        tile("T03A", "UI_TtT03A", "UI_TuT03A"),
        tile("T04A", "UI_TtT04A", "UI_TuT04A"),
        tile("T04B", "UI_TtT04B", "UI_TuT04B"),
        tile("T04C", "UI_TtT04C", "UI_TuT04C"),
    ] },
    // 1.7 stocks: the balance sheet at the reporting date and the cash-flow bridge
    { id: "balance", title: "UI_TgBalance", sub: "UI_TgBalanceX", tiles: [
        tile("T05A", "UI_TtT05A", "UI_TuT05A"),
        tile("T05B", "UI_TtT05B", "UI_TuT05B"),
    ] },
    { id: "report", title: "UI_TgReport", sub: "UI_TgReportX", tiles: [
        tile("12A", "UI_Tt12A", "UI_Tu12A"),
        tile("12G", "UI_Tt12G", "UI_Tu12G"),
        tile("12H", "UI_Tt12H", "UI_Tu12H"),
        tile("11A", "UI_Tt11A", "UI_Tu11A"),
        tile("off", "UI_TtOff", "UI_TuOff"),
    ] },
];

/** a data role of the 1.4 field guide: role name (capabilities), its display name and one sentence of purpose */
export interface FieldRole {
    role: string;
    /** display name key of the field well (Role_*) */
    name: string;
    /** one sentence: what the field does (UI_Fr*) */
    text: string;
    /** IBCS chip of a scenario role */
    chip?: "ac" | "py" | "pl" | "fc";
}

/** a group of the field guide: required · scenarios & time · statement logic · extras */
export interface FieldGroup {
    id: "required" | "scenarios" | "logic" | "extras";
    title: string;
    roles: FieldRole[];
}

const fr = (role: string, name: string, text: string, chip?: "ac" | "py" | "pl" | "fc"): FieldRole =>
    (chip ? { role, name, text, chip } : { role, name, text });

/** 1.4 field guide: every data role of capabilities.json, exactly once, in four groups */
export const FIELD_GROUPS: FieldGroup[] = [
    { id: "required", title: "UI_FgRequired", roles: [
        fr("levels", "Role_Levels", "UI_FrLevels"),
        fr("account", "Role_Account", "UI_FrAccount"),
        fr("parent", "Role_Parent", "UI_FrParent"),
        fr("ac", "Role_AC", "UI_FrAc", "ac"),
    ] },
    { id: "scenarios", title: "UI_FgScenarios", roles: [
        fr("py", "Role_PY", "UI_FrPy", "py"),
        fr("pl", "Role_PL", "UI_FrPl", "pl"),
        fr("fc", "Role_FC", "UI_FrFc", "fc"),
        fr("period", "Role_Period", "UI_FrPeriod"),
        fr("fcFy", "Role_FCFY", "UI_FrFcFy"),
        fr("plFy", "Role_PLFY", "UI_FrPlFy"),
    ] },
    { id: "logic", title: "UI_FgLogic", roles: [
        fr("rowType", "Role_RowType", "UI_FrRowType"),
        fr("formulaDef", "Role_FormulaDef", "UI_FrFormula"),
        fr("signConvention", "Role_Sign", "UI_FrSign"),
        fr("displayInvert", "Role_DisplayInvert", "UI_FrDisplayInv"),
        fr("varianceInvert", "Role_VarianceInvert", "UI_FrVarianceInv"),
        fr("sortOrder", "Role_SortOrder", "UI_FrSort"),
    ] },
    { id: "extras", title: "UI_FgExtras", roles: [
        fr("accountName", "Role_AccountName", "UI_FrAccountName"),
        fr("comment", "Role_Comment", "UI_FrComment"),
        fr("colCategory", "Role_ColCategory", "UI_FrColCat"),
        fr("filterInfo", "Role_FilterInfo", "UI_FrFilterInfo"),
        fr("reportMonth", "Role_ReportMonth", "UI_FrReportMonth"),
        fr("scaleMax", "Role_ScaleMax", "UI_FrScaleMax"),
        fr("scaleVarMax", "Role_ScaleVarMax", "UI_FrScaleVarMax"),
    ] },
];

/** a line of step ① of the "first 3 minutes" checklist */
export interface StartFieldStep {
    id: "levels" | "ac" | "refs" | "period" | "logic";
    /** required (the statement needs it) or recommended */
    required: boolean;
    /** any of these roles bound ticks the line */
    roles: string[];
    text: string;
}

/**
 * Step ① of "🚀 Loslegen": the quick way with level columns first, then AC,
 * then the recommended roles. A line is ticked as soon as one of its roles is
 * bound (the account ID counts for the hierarchy as well).
 */
export const START_FIELD_STEPS: StartFieldStep[] = [
    { id: "levels", required: true, roles: ["levels", "account"], text: "UI_GoFLevels" },
    { id: "ac", required: true, roles: ["ac"], text: "UI_GoFAc" },
    { id: "refs", required: false, roles: ["py", "pl"], text: "UI_GoFRefs" },
    { id: "period", required: false, roles: ["period"], text: "UI_GoFPeriod" },
    { id: "logic", required: false, roles: ["rowType", "signConvention"], text: "UI_GoFLogic" },
];

/** the ticks of step ①, given the bound roles */
export function startFieldTicks(bound: (role: string) => boolean): Record<string, boolean> {
    const out: Record<string, boolean> = {};
    for (const s of START_FIELD_STEPS) { out[s.id] = s.roles.some(bound); }
    return out;
}

/** the three font size presets of the hub's bottom bar, in this order */
export const FONT_PRESETS: { value: "hd" | "fullhd" | "uhd"; label: string }[] = [
    { value: "hd", label: "HD" }, { value: "fullhd", label: "Full HD" }, { value: "uhd", label: "UHD" },
];

/** the online documentation of the visual: German for German locales, English for every other */
export function docsUrl(locale: string): string {
    return /^de\b/i.test(locale || "")
        ? "https://datenwgknowledgekitchen.com/pnl-doku.html"
        : "https://datenwgknowledgekitchen.com/pnl-doku_en.html";
}

/** which view a mini rendering draws */
export type MiniView = "table" | "bars" | "waterfall" | "tree" | "sankey";

/** a mini rendering: a tiny, non-interactive copy of the visual over the built-in demo */
export interface MiniSpec {
    view: MiniView;
    /** template of the mega table ("off" / undefined = classic table) */
    tpl?: string;
    /** tile view of this row id (view = tree) */
    zoom?: string;
    /** force the dark palette (otherwise it follows the hub) */
    dark?: boolean;
    /** bars view: overlapped scenario bars + triangle marks */
    bars?: boolean;
    /** hierarchy.defaultLevel of the mini (0 = fully open) */
    level?: number;
    /** natural size the mini is laid out in (it is scaled down afterwards) */
    w: number;
    h: number;
    /** the full demo of the overlay: banner + toolbar stay */
    full?: boolean;
    /** carry a synthetic FC scenario (templates that analyse FC) */
    fc?: boolean;
    /** 1.7 draw the balance-sheet or the cash-flow example instead of the P&L demo */
    demo?: "bilanz" | "cashflow" | "roi";
}

/** a card of the feature tour: texts live in the resjson (UI_Tour<n>T / UI_Tour<n>X) */
export interface TourCard {
    n: number;
    mini: MiniSpec;
}

export const TOUR_CARDS: TourCard[] = [
    { n: 1, mini: { view: "table", level: 2, w: 1250, h: 800 } },
    { n: 2, mini: { view: "table", tpl: "T04B", level: 2, w: 1100, h: 700 } },
    { n: 3, mini: { view: "tree", w: 900, h: 576 } },
    { n: 4, mini: { view: "bars", bars: true, level: 2, w: 1250, h: 800 } },
    { n: 5, mini: { view: "waterfall", level: 2, w: 1250, h: 800 } },
    { n: 6, mini: { view: "tree", zoom: "F_EBITDA", w: 1250, h: 800 } },
    { n: 7, mini: { view: "table", tpl: "T03A", level: 2, dark: true, w: 1100, h: 700 } },
    // 1.6 the flow view — a deliberate addition outside the IBCS notation, so it closes the tour
    { n: 8, mini: { view: "sankey", w: 1250, h: 800 } },
];

/** 1.7 the example a template preview draws: the stock templates bring their own data */
export function templateDemo(tpl: string): "bilanz" | "cashflow" | undefined {
    return tpl === "T05A" ? "bilanz" : tpl === "T05B" ? "cashflow" : undefined;
}

/** templates that analyse the FC scenario — their preview needs a forecast the demo does not carry */
export function templateNeedsFc(tpl: string): boolean {
    const p = MEGA_PRESETS[tpl];
    return !!p && p.min === "FC";
}

/**
 * The format objects (plain values, as the host hands them over) a mini
 * rendering is populated from: no toolbar, no title, no legend — just the
 * body — plus the template switches or the view-specific settings.
 */
export function miniObjects(spec: MiniSpec, dark: boolean): Record<string, Record<string, unknown>> {
    const tpl = spec.tpl && spec.tpl !== "off" && MEGA_PRESETS[spec.tpl] ? spec.tpl : "off";
    const sw = templateSwitches(tpl);
    const o: Record<string, Record<string, unknown>> = {
        toolbar: spec.full ? {} : { show: false, showLegend: false },
        titleBlock: spec.full ? {} : { show: false },
        style: { appearance: dark ? "dark" : "light", stickyHeader: false },
        hierarchy: { defaultLevel: spec.level ?? 2 },
        columns: {},
        numbers: {},
    };
    if (tpl !== "off") {
        o.columns = { ...sw.cols, template: tpl, templateApplied: tpl };
        o.numbers = { ...sw.nums };
        if (sw.title.headline != null) { o.titleBlock = { ...o.titleBlock, headline: true }; }
        // 1.7 the balance-sheet preview needs its stock mode (its example carries no token)
        if (sw.stmt.stockMode != null && sw.stmt.stockMode !== "auto") { o.statement = { ...sw.stmt }; }
    }
    if (spec.bars) { o.columns = { ...o.columns, barOverlap: true, barTriangles: true }; }
    // the driver tree starts two levels deep: a whole tree does not fit a thumbnail
    if (spec.view === "tree" && !spec.zoom) { o.columns = { ...o.columns, treeLevel: 4 }; }
    // 1.8.1 the ROI tree preview (11A): the whole DuPont tree with the preset's card settings
    if (spec.demo === "roi") { o.columns = { ...o.columns, ...VIEW_PRESETS["11A"].cols }; }
    return o;
}
