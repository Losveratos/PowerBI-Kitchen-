"use strict";

import powerbi from "powerbi-visuals-api";
import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";

import FormattingSettingsCard = formattingSettings.SimpleCard;
import FormattingSettingsSlice = formattingSettings.Slice;
import FormattingSettingsModel = formattingSettings.Model;

/**
 * Enum-member labels with a resource key: the format pane serializes the items
 * across the sandbox boundary, so a DisplayNameGetter function would be dropped.
 * Instead, localizeEnumItems() resolves the keys once via the host's
 * localizationManager (called from the visual constructor); the English literal
 * stays as fallback for locales without a resources.resjson.
 */
type LocEnumMember = powerbi.IEnumMember & { key: string };

const orientationItems: LocEnumMember[] = [
    { value: "columns", displayName: "Columns (Time)", key: "Enum_Orientation_Columns" },
    { value: "bars", displayName: "Bars (Structure)", key: "Enum_Orientation_Bars" },
    { value: "line", displayName: "Line (long time series)", key: "Enum_Orientation_Line" },
    { value: "waterfall", displayName: "Waterfall / Bridge", key: "Enum_Orientation_Waterfall" },
    { value: "intwaterfall", displayName: "Integrated Bridge (Time)", key: "Enum_Orientation_IntWaterfall" },
    { value: "catbridge", displayName: "Category Bridge (Structure)", key: "Enum_Orientation_CatBridge" },
    { value: "table", displayName: "Table", key: "Enum_Orientation_Table" },
    { value: "pareto", displayName: "Pareto (Structure)", key: "Enum_Orientation_Pareto" },
    { value: "dumbbell", displayName: "Dumbbell · Before/After (Structure)", key: "Enum_Orientation_Dumbbell" },
    { value: "slope", displayName: "Slope · Before/After", key: "Enum_Orientation_Slope" },
    { value: "scatter", displayName: "Scatter / bubble (correlation)", key: "Enum_Orientation_Scatter" },
    { value: "cards", displayName: "KPI Cards (Tiles)", key: "Enum_Orientation_Cards" },
    { value: "pnl", displayName: "P&L Statement", key: "Enum_Orientation_Pnl" },
    // 1.55 (backlog B11, IBCS sheets 08E to 08H): flows as columns, stock as line with area
    { value: "stockflow", displayName: "Stock & flow (time)", key: "Enum_Orientation_StockFlow" }
];

const comparisonItems: LocEnumMember[] = [
    { value: "auto", displayName: "Auto", key: "Enum_Comparison_Auto" },
    { value: "py", displayName: "Previous Year (PY)", key: "Enum_Comparison_Py" },
    { value: "plan", displayName: "Plan (PL)", key: "Enum_Comparison_Plan" },
    { value: "fcrev", displayName: "Prior-month FC (revision)", key: "Enum_Comparison_FcRev" }
];

const acFcSplitItems: LocEnumMember[] = [
    { value: "off", displayName: "Off (FC only where AC is missing)", key: "Enum_AcFcSplit_Off" },
    { value: "full", displayName: "FC = full-month outlook (top-up)", key: "Enum_AcFcSplit_Full" },
    { value: "rest", displayName: "FC = rest of month (additive)", key: "Enum_AcFcSplit_Rest" }
];

const displayUnitsItems: LocEnumMember[] = [
    { value: "auto", displayName: "Auto", key: "Enum_Units_Auto" },
    { value: "none", displayName: "None", key: "Enum_Units_None" },
    { value: "k", displayName: "Thousands (k)", key: "Enum_Units_K" },
    { value: "m", displayName: "Millions (M)", key: "Enum_Units_M" },
    { value: "b", displayName: "Billions (B)", key: "Enum_Units_B" }
];

const cumulativeKindItems: LocEnumMember[] = [
    { value: "ytd", displayName: "YTD (year to date)", key: "Enum_CumKind_Ytd" },
    { value: "qtd", displayName: "QTD (quarter to date)", key: "Enum_CumKind_Qtd" },
    { value: "r12", displayName: "R12 (rolling 12 periods)", key: "Enum_CumKind_R12" }
];

const fontPresetItems: LocEnumMember[] = [
    { value: "compact", displayName: "HD (dashboard tile)", key: "Enum_FontPreset_Compact" },
    { value: "fullhd", displayName: "Full HD (1080p)", key: "Enum_FontPreset_FullHd" },
    { value: "presentation", displayName: "UHD (4K / projector)", key: "Enum_FontPreset_Presentation" }
];

const valueColumnsItems: LocEnumMember[] = [
    { value: "ac", displayName: "AC only", key: "Enum_ValueCols_Ac" },
    { value: "basis", displayName: "AC + variance basis", key: "Enum_ValueCols_Basis" },
    { value: "all", displayName: "AC · PY · PL", key: "Enum_ValueCols_All" }
];

const matrixCompareItems: LocEnumMember[] = [
    { value: "none", displayName: "Off (Δ vs. basis)", key: "Enum_MxCompare_None" },
    { value: "prevcol", displayName: "Δ vs. previous column", key: "Enum_MxCompare_Prev" }
];

// 1.54 (backlog B04): sort key of bridges and bars (chart.sortMode); rest rows (Rest,
// Other, Sonstige, Rest of …) always stay at the end. The old boolean chart.sortByImpact
// stays as a hidden legacy property: a report without sortMode keeps its old behaviour
const sortImpactItems: LocEnumMember[] = [
    { value: "off", displayName: "Off (data order)", key: "Enum_SortImpact_Off" },
    { value: "abs", displayName: "By impact |Δ|", key: "Enum_SortImpact_Abs" },
    { value: "signed", displayName: "By Δ (largest plus first)", key: "Enum_SortImpact_Signed" },
    { value: "pct", displayName: "By Δ %", key: "Enum_SortImpact_Pct" },
    { value: "ac", displayName: "By AC", key: "Enum_SortImpact_Ac" },
    { value: "series", displayName: "By first series (stacks)", key: "Enum_SortImpact_Series" }
];

// 1.55 (backlog B10): stack structure
const stackNormalizeItems: LocEnumMember[] = [
    { value: "off", displayName: "Values", key: "Enum_StackNorm_Off" },
    { value: "pct100", displayName: "100 % (shares)", key: "Enum_StackNorm_Pct" }
];
// 1.57 (backlog B20, IBCS sheet 02F): row thickness of 100 % bars — equal or by
// the row total (Marimekko)
const stackThicknessItems: LocEnumMember[] = [
    { value: "equal", displayName: "Equal", key: "Chart_StackThickness_Equal" },
    { value: "total", displayName: "By row total (Marimekko)", key: "Chart_StackThickness_Total" }
];
// 1.56 (backlog B10 part 2, IBCS sheet 02A): blocks of stacked bars from the
// first category level, optionally with a subtotal row per block
const stackBlocksItems: LocEnumMember[] = [
    { value: "off", displayName: "Off", key: "Enum_StackBlocks_Off" },
    { value: "gap", displayName: "Gap between blocks", key: "Enum_StackBlocks_Gap" },
    { value: "subtotals", displayName: "Subtotal per block", key: "Enum_StackBlocks_Subtotals" },
    { value: "subtotalsButLast", displayName: "Subtotals except the last block", key: "Enum_StackBlocks_SubtotalsButLast" }
];
const stackLegendPosItems: LocEnumMember[] = [
    { value: "end", displayName: "Right of the last column", key: "Enum_StackLegPos_End" },
    { value: "start", displayName: "Left of the first column", key: "Enum_StackLegPos_Start" }
];

// 1.56 (backlog B16, IBCS sheet 08A): stacked columns drawn as a stacked area
const stackShapeItems: LocEnumMember[] = [
    { value: "columns", displayName: "Columns", key: "Enum_StackShape_Columns" },
    { value: "area", displayName: "Area", key: "Enum_StackShape_Area" }
];
const areaValueLabelsItems: LocEnumMember[] = [
    { value: "auto", displayName: "Automatic (thin out)", key: "Enum_AreaValueLabels_Auto" },
    { value: "ends", displayName: "First and last period", key: "Enum_AreaValueLabels_Ends" },
    { value: "off", displayName: "Off", key: "Enum_AreaValueLabels_Off" }
];

// 1.55 (backlog B13): small multiples against the average (IBCS sheets 13A, 13C)
const multiplesAggItems: LocEnumMember[] = [
    { value: "sum", displayName: "Sum", key: "Enum_MultAgg_Sum" },
    { value: "mean", displayName: "Average", key: "Enum_MultAgg_Mean" }
];
// 1.60 (Welle 3 Teil 2, 1a to 1e): small multiples options, every default = as up to 1.59
const multiplesSharedAxesItems: LocEnumMember[] = [
    { value: "off", displayName: "Per tile", key: "Enum_MultAxes_Off" },
    { value: "rowcol", displayName: "Shared per row and column", key: "Enum_MultAxes_RowCol" }
];
const scatterTotalLayerItems: LocEnumMember[] = [
    { value: "back", displayName: "Behind the bubbles", key: "Enum_TotalLayer_Back" },
    { value: "front", displayName: "In front, translucent", key: "Enum_TotalLayer_Front" }
];
const multiplesOrderItems: LocEnumMember[] = [
    { value: "rank", displayName: "By size", key: "Enum_MultOrder_Rank" },
    { value: "data", displayName: "As in the data", key: "Enum_MultOrder_Data" }
];
const multiplesRestAggItems: LocEnumMember[] = [
    { value: "same", displayName: "Like the reference tile", key: "Enum_MultRestAgg_Same" },
    { value: "sum", displayName: "Sum", key: "Enum_MultAgg_Sum" },
    { value: "mean", displayName: "Average", key: "Enum_MultAgg_Mean" }
];
const varianceTagAtItems: LocEnumMember[] = [
    { value: "title", displayName: "Panel title", key: "Enum_VarTag_Title" },
    { value: "zero", displayName: "At the zero line", key: "Enum_VarTag_Zero" }
];
// 1.60 (2a, 2c, 2d): stack options; "auto", "end" are as up to 1.59, "all" is the corrected notation
const stackHighlightMarksItems: LocEnumMember[] = [
    { value: "auto", displayName: "Automatic", key: "Enum_StackHlMarks_Auto" },
    { value: "arrow", displayName: "Arrow", key: "Enum_StackHlMarks_Arrow" },
    { value: "arrowShare", displayName: "Arrow and share", key: "Enum_StackHlMarks_ArrowShare" },
    { value: "none", displayName: "None", key: "Enum_StackHlMarks_None" }
];
const restRowSortItems: LocEnumMember[] = [
    { value: "end", displayName: "At the end", key: "Enum_RestRowSort_End" },
    { value: "rank", displayName: "On their rank", key: "Enum_RestRowSort_Rank" }
];
const restItalicItems: LocEnumMember[] = [
    { value: "all", displayName: "Name and numbers", key: "Enum_RestItalic_All" },
    { value: "name", displayName: "Name only", key: "Enum_RestItalic_Name" }
];
const multiplesTotalPosItems: LocEnumMember[] = [
    { value: "first", displayName: "First tile", key: "Enum_MultPos_First" },
    { value: "last", displayName: "Last tile", key: "Enum_MultPos_Last" }
];
const multiplesBasisItems: LocEnumMember[] = [
    { value: "scenario", displayName: "Scenario (PY / PL)", key: "Enum_MultBasis_Scenario" },
    { value: "avg", displayName: "Average of all tiles (Ø)", key: "Enum_MultBasis_Avg" }
];

// 1.55 (backlog B11): stock markers at the period end (IBCS sheets) or in the middle,
// group rows of the time axis from the category hierarchy
const sfStockAtItems: LocEnumMember[] = [
    { value: "end", displayName: "End of the period", key: "Enum_SfStockAt_End" },
    { value: "center", displayName: "Middle of the period", key: "Enum_SfStockAt_Center" }
];
const axisGroupsItems: LocEnumMember[] = [
    { value: "auto", displayName: "From the hierarchy", key: "Enum_AxisGroups_Auto" },
    { value: "off", displayName: "Off", key: "Enum_AxisGroups_Off" }
];
// 1.56 (backlog B11, part 2): how values aggregate over time (YTD, year column, table
// tree, merged periods, KPI-card trend, Σ header); stock rows always take the last value
const timeAggregationItems: LocEnumMember[] = [
    { value: "sum", displayName: "Sum", key: "Enum_TimeAgg_Sum" },
    { value: "last", displayName: "Last value", key: "Enum_TimeAgg_Last" }
];

// 1.56 (backlog B15, IBCS sheet 07C): line mode extras on the cumulated line (YTD) —
// period columns from the raw values, gap markers at the last actual and at the year
// end, square markers (AC filled, FC hatched, PL hollow). "own" (columns on their own
// scale) is not part of 1.56
const linePeriodColumnsItems: LocEnumMember[] = [
    { value: "off", displayName: "Off", key: "Enum_PeriodCols_Off" },
    { value: "same", displayName: "Same scale (behind the lines)", key: "Enum_PeriodCols_Same" }
];
const lineGapMarkersItems: LocEnumMember[] = [
    { value: "off", displayName: "Off", key: "Enum_GapMarkers_Off" },
    { value: "actual", displayName: "At the last actual", key: "Enum_GapMarkers_Actual" },
    { value: "end", displayName: "At the year end", key: "Enum_GapMarkers_End" },
    { value: "both", displayName: "Both", key: "Enum_GapMarkers_Both" }
];
const lineMarkerShapeItems: LocEnumMember[] = [
    { value: "circle", displayName: "Circles", key: "Enum_MarkerShape_Circle" },
    { value: "square", displayName: "Squares (AC filled, FC hatched, PL hollow)", key: "Enum_MarkerShape_Square" }
];
// 1.56 (backlog B17, IBCS sheet 07A): series lines from the Stack-series role, optionally
// indexed to 100 at a base category; tones (AC colour + greys) or the group palette
const lineIndexItems: LocEnumMember[] = [
    { value: "off", displayName: "Off (values)", key: "Enum_LineIndex_Off" },
    { value: "base100", displayName: "Index (base = 100)", key: "Enum_LineIndex_Base100" }
];
const lineSeriesColorItems: LocEnumMember[] = [
    { value: "tones", displayName: "Grey tones", key: "Enum_SeriesColor_Tones" },
    { value: "palette", displayName: "Group palette", key: "Enum_SeriesColor_Palette" }
];
const lineSeriesLabelsItems: LocEnumMember[] = [
    { value: "ends", displayName: "End values", key: "Enum_SeriesLabels_Ends" },
    { value: "groups", displayName: "Group starts and end", key: "Enum_SeriesLabels_Groups" },
    { value: "all", displayName: "All points", key: "Enum_SeriesLabels_All" },
    { value: "none", displayName: "None", key: "Enum_SeriesLabels_None" }
];

// 1.54 (backlog B14): how EMPHASIZE marks a category: shaded band (default) or an
// ellipse around its numbers (IBCS sheets 04A, 06E: circled values)
const highlightStyleItems: LocEnumMember[] = [
    { value: "band", displayName: "Band behind the category", key: "Enum_HlStyle_Band" },
    { value: "ellipse", displayName: "Ellipse around the values", key: "Enum_HlStyle_Ellipse" }
];

// 1.59: which number of a highlighted category the ellipse rings (all = up to 1.58)
const highlightTargetItems: LocEnumMember[] = [
    { value: "all", displayName: "All numbers of the category", key: "Enum_HlTarget_All" },
    { value: "value", displayName: "Value", key: "Enum_HlTarget_Value" },
    { value: "delta", displayName: "Variance Δ", key: "Enum_HlTarget_Delta" },
    { value: "deltaPct", displayName: "Variance Δ %", key: "Enum_HlTarget_DeltaPct" }
];

const totalRowPositionItems: LocEnumMember[] = [
    { value: "bottom", displayName: "Bottom (below rows)", key: "Enum_TotalPos_Bottom" },
    { value: "top", displayName: "Top (below header)", key: "Enum_TotalPos_Top" }
];

const rowDensityItems: LocEnumMember[] = [
    { value: "compact", displayName: "Compact", key: "Enum_RowDensity_Compact" },
    { value: "normal", displayName: "Normal", key: "Enum_RowDensity_Normal" },
    { value: "airy", displayName: "Airy", key: "Enum_RowDensity_Airy" }
];

const gridLinesItems: LocEnumMember[] = [
    { value: "horizontal", displayName: "Horizontal", key: "Enum_GridLines_Horizontal" },
    { value: "none", displayName: "None", key: "Enum_GridLines_None" },
    { value: "both", displayName: "Horizontal + vertical", key: "Enum_GridLines_Both" }
];

const cellLayoutItems: LocEnumMember[] = [
    { value: "columns", displayName: "Columns (value · Δ side by side)", key: "Enum_CellLayout_Columns" },
    { value: "stacked", displayName: "Two rows: value on top, Δ below", key: "Enum_CellLayout_Stacked" }
];

const cardBasisItems: LocEnumMember[] = [
    { value: "basis", displayName: "Variance basis (ΔPL/ΔPY)", key: "Enum_CardBasis_Basis" },
    { value: "benchmark", displayName: "Benchmark (BM)", key: "Enum_CardBasis_Bm" }
];

const cardHighlightItems: LocEnumMember[] = [
    { value: "both", displayName: "Good & bad", key: "Enum_CardHl_Both" },
    { value: "bad", displayName: "Only bad", key: "Enum_CardHl_Bad" },
    { value: "good", displayName: "Only good", key: "Enum_CardHl_Good" }
];

const cardRefValueItems: LocEnumMember[] = [
    { value: "off", displayName: "Only variances (Δ)", key: "Enum_CardRefVals_Off" },
    { value: "basis", displayName: "Basis value (PY or PL)", key: "Enum_CardRefVals_Basis" },
    { value: "all", displayName: "All bound scenarios", key: "Enum_CardRefVals_All" }
];

const cardSortItems: LocEnumMember[] = [
    { value: "none", displayName: "Data order", key: "Enum_CardSort_None" },
    { value: "deviation", displayName: "Biggest deviation first", key: "Enum_CardSort_Dev" },
    { value: "worst", displayName: "Worst first (bad on top)", key: "Enum_CardSort_Worst" },
    { value: "best", displayName: "Best first (good on top)", key: "Enum_CardSort_Best" }
];

// KPI-Karten mit gebundener Trend-Rolle: Mini-Chart im unteren Kartenbereich
// (ersetzt dann die Mini-Brücke) und welcher Wert die große Kartenzahl stellt
const cardTrendChartItems: LocEnumMember[] = [
    { value: "off", displayName: "Off (mini bridge as before)", key: "Enum_CardTrendChart_Off" },
    { value: "sparkline", displayName: "Sparkline", key: "Enum_CardTrendChart_Sparkline" },
    { value: "columns", displayName: "Columns", key: "Enum_CardTrendChart_Columns" }
];

const cardTrendValueItems: LocEnumMember[] = [
    { value: "last", displayName: "Last value (latest period)", key: "Enum_CardTrendValue_Last" },
    { value: "sum", displayName: "Sum over all periods", key: "Enum_CardTrendValue_Sum" }
];

// Kategorie-Brücke: Kaskade horizontal (bisher) oder als vertikale Säulen-Kaskade;
// "auto" = bisheriges Verhalten (horizontal)
const bridgeOrientationItems: LocEnumMember[] = [
    { value: "auto", displayName: "Automatic", key: "Enum_BridgeOrient_Auto" },
    { value: "bars", displayName: "Bars (horizontal)", key: "Enum_BridgeOrient_Bars" },
    { value: "columns", displayName: "Columns (vertical)", key: "Enum_BridgeOrient_Columns" }
];

const pinStyleItems: LocEnumMember[] = [
    { value: "auto", displayName: "Automatic (per mode)", key: "Enum_PinStyle_Auto" },
    { value: "round", displayName: "Round", key: "Enum_PinStyle_Round" },
    { value: "square", displayName: "Square", key: "Enum_PinStyle_Square" }
];

// 1.58 (Welle 1): a Δ that is not zero but rounds to zero — keep its sign (+0,0) or
// print it plain like the reference sheets (0,0); exact zeros never carry a sign
const roundedZeroItems: LocEnumMember[] = [
    { value: "signed", displayName: "Keep the sign (+0.0)", key: "Enum_RoundedZero_Signed" },
    { value: "plain", displayName: "Without sign (0.0)", key: "Enum_RoundedZero_Plain" }
];

// 1.61 (Welle 5, Punkt 4): number, unit and time style as switches; the first value of
// each list is the behavior up to 1.60
// 1.61 (Punkt 6): narrow elements for ratio measures
const ratioNarrowItems: LocEnumMember[] = [
    { value: "off", displayName: "Off", key: "Enum_RatioNarrow_Off" },
    { value: "auto", displayName: "Automatic (% format)", key: "Enum_RatioNarrow_Auto" },
    { value: "on", displayName: "Always", key: "Enum_RatioNarrow_On" }
];
// 1.61 (Punkt 2): title package
const messagePositionItems: LocEnumMember[] = [
    { value: "below", displayName: "Below the title", key: "Enum_MsgPos_Below" },
    { value: "above", displayName: "Above the title", key: "Enum_MsgPos_Above" }
];
const autoMessageStyleItems: LocEnumMember[] = [
    { value: "excerpt", displayName: "Data excerpt", key: "Enum_AutoMsg_Excerpt" },
    { value: "sentence", displayName: "Full sentence", key: "Enum_AutoMsg_Sentence" }
];
const periodAutoItems: LocEnumMember[] = [
    { value: "columns", displayName: "All column charts", key: "Enum_PeriodAuto_Columns" },
    { value: "time", displayName: "Time axes only", key: "Enum_PeriodAuto_Time" }
];
// 1.61 (Punkt 7): automatic outlier cap of the Δ panels
const capOutliersItems: LocEnumMember[] = [
    { value: "off", displayName: "Off", key: "Enum_CapOutliers_Off" },
    { value: "pins", displayName: "Δ % pins", key: "Enum_CapOutliers_Pins" },
    { value: "all", displayName: "Pins and Δ bars", key: "Enum_CapOutliers_All" }
];
const numberStyleItems: LocEnumMember[] = [
    { value: "locale", displayName: "Like the locale (1.234 · -5)", key: "Enum_NumberStyle_Locale" },
    { value: "notation", displayName: "Narrow space, true minus (1 234 · −5)", key: "Enum_NumberStyle_Notation" }
];
const unitStyleItems: LocEnumMember[] = [
    { value: "auto", displayName: "By language (Mio. EUR · mEUR)", key: "Enum_UnitStyle_Auto" },
    { value: "short", displayName: "Always short (kEUR · mEUR)", key: "Enum_UnitStyle_Short" }
];
const timeStyleItems: LocEnumMember[] = [
    { value: "classic", displayName: "Classic (Mär 26 · YTD · Jan – Mär)", key: "Enum_TimeStyle_Classic" },
    { value: "notation", displayName: "Notation (2026-03 · _Jun · ~Jun · Jan..Mär)", key: "Enum_TimeStyle_Notation" }
];

// 1.58 (round 3, after stand B): fill of the Δ%-pin heads — scenario notation (default)
// or the variance color up to 1.57
const pinHeadColorItems: LocEnumMember[] = [
    { value: "scenario", displayName: "Scenario (AC solid, FC hatched, PL outlined)", key: "Enum_PinHeadColor_Scenario" },
    { value: "variance", displayName: "Variance color (all modes, incl. table and bridges)", key: "Enum_PinHeadColor_Variance" }
];

const labelDensityItems: LocEnumMember[] = [
    { value: "auto", displayName: "Automatic (thin out)", key: "Enum_LabelDensity_Auto" },
    { value: "all", displayName: "All", key: "Enum_LabelDensity_All" },
    { value: "ends", displayName: "First · last · extremes", key: "Enum_LabelDensity_Ends" }
];

// Wasserfall-Achsenschnitt (IBCS UN 5.3): off = immer nullbasiert, kein Chip ·
// auto = nullbasiert, Leser schneidet per Chip · on = geschnitten (wenn zulässig)
const wfAxisBreakItems: LocEnumMember[] = [
    { value: "off", displayName: "Off (zero-based)", key: "Enum_WfBreak_Off" },
    { value: "auto", displayName: "Auto (reader decides via chip)", key: "Enum_WfBreak_Auto" },
    { value: "on", displayName: "On (axis broken)", key: "Enum_WfBreak_On" }
];

// Scatter / Bubble: Quadranten-Teilung je Achse (Referenzlinien übersteuern) und
// Punktfarbe — einfarbig AC oder Status gut/schlecht/grau über ΔBasis + Wesentlichkeit
const scatterQuadrantItems: LocEnumMember[] = [
    { value: "off", displayName: "Off", key: "Enum_ScatterQuad_Off" },
    { value: "mean", displayName: "Mean (Ø)", key: "Enum_ScatterQuad_Mean" },
    { value: "median", displayName: "Median", key: "Enum_ScatterQuad_Median" }
];

const scatterColorByItems: LocEnumMember[] = [
    { value: "single", displayName: "Single color (AC)", key: "Enum_ScatterColor_Single" },
    { value: "status", displayName: "Status ΔPY/ΔPL (good · bad · grey)", key: "Enum_ScatterColor_Status" },
    // 1.48: Farbe je Wert des Serie-Felds (ohne Kacheln sonst je Small-Multiples-Gruppe)
    { value: "group", displayName: "By group/series (legend)", key: "Enum_ScatterColor_Group" }
];

// Scatter v3: Trendlinie (lineare Regression über die sichtbaren Punkte)
const scatterTrendItems: LocEnumMember[] = [
    { value: "off", displayName: "Off", key: "Enum_ScatterTrend_Off" },
    { value: "linear", displayName: "Linear", key: "Enum_ScatterTrend_Linear" }
];
// 1.57 (backlog B18, IBCS sheets 07D/07E): time path per unit (category = period,
// series = unit) and which period labels it carries
const scatterPathItems: LocEnumMember[] = [
    { value: "off", displayName: "Off", key: "Enum_ScatterPath_Off" },
    { value: "line", displayName: "Line through the periods", key: "Enum_ScatterPath_Line" }
];
const scatterPathLabelsItems: LocEnumMember[] = [
    { value: "auto", displayName: "Auto (where there is room)", key: "Enum_ScatterPathLabels_Auto" },
    { value: "ends", displayName: "Start and end", key: "Enum_ScatterPathLabels_Ends" },
    { value: "all", displayName: "All periods", key: "Enum_ScatterPathLabels_All" },
    { value: "off", displayName: "Off", key: "Enum_ScatterPathLabels_Off" }
];
// 1.60 (3b, IBCS sheet 07D): colour of the Δ X arrow and text of the start-to-end deltas
const scatterPathDeltaXColorItems: LocEnumMember[] = [
    { value: "ink", displayName: "Neutral (ink)", key: "Enum_PathDeltaX_Ink" },
    { value: "emph", displayName: "Highlight color", key: "Enum_PathDeltaX_Emph" }
];
// 1.57 (backlog B19, IBCS sheets 10E/10G): how the bubble share role reads, as a part in
// the unit of the bubble size (share = part / size) or as a ratio 0..1
const scatterShareAsItems: LocEnumMember[] = [
    { value: "value", displayName: "Value (part of the bubble size)", key: "Enum_ScatterShareAs_Value" },
    { value: "ratio", displayName: "Ratio (0 to 1)", key: "Enum_ScatterShareAs_Ratio" }
];

// 1.49: IBCS-Chart-Templates als Presets (PnL-Muster). Ein Template schreibt in
// EINEM persistProperties-Merge Modus + Vergleich + Panels + passende Schalter;
// danach ist alles frei änderbar. C11 gibt es im Visual nicht (C07 Fläche ab 1.56).
const templateItems: LocEnumMember[] = [
    { value: "off", displayName: "Off (no template)", key: "Enum_Template_Off" },
    { value: "C01", displayName: "C01 · Stacked columns (series)", key: "Enum_Template_C01" },
    { value: "C02", displayName: "C02 · Stacked bars (series)", key: "Enum_Template_C02" },
    { value: "C03", displayName: "C03 · Columns + variances (PY)", key: "Enum_Template_C03" },
    { value: "C04", displayName: "C04 · Bars + variances (PL)", key: "Enum_Template_C04" },
    { value: "C05", displayName: "C05 · Integrated bridge (time)", key: "Enum_Template_C05" },
    { value: "C06", displayName: "C06 · Category bridge vertical", key: "Enum_Template_C06" },
    { value: "C07", displayName: "C07 · Stacked area (08A)", key: "Enum_Template_C07" },
    { value: "C08", displayName: "C08 · Line (long time series)", key: "Enum_Template_C08" },
    { value: "C09", displayName: "C09 · Scatter", key: "Enum_Template_C09" },
    { value: "C10", displayName: "C10 · Bubble (scatter + size)", key: "Enum_Template_C10" },
    { value: "C12", displayName: "C12 · Waterfall / bridge", key: "Enum_Template_C12" },
    { value: "C13", displayName: "C13 · Small multiples", key: "Enum_Template_C13" },
    { value: "C14", displayName: "C14 · Bar table by ΔPL (04A)", key: "Enum_Template_C14" },
    { value: "C15", displayName: "C15 · Bar table by ΔPL % (04B)", key: "Enum_Template_C15" },
    { value: "C16", displayName: "C16 · Bar table by AC (04C)", key: "Enum_Template_C16" },
    { value: "C17", displayName: "C17 · Category bridge horizontal (06E)", key: "Enum_Template_C17" },
    { value: "C18", displayName: "C18 · Variance scatter ΔPY % × ΔPL % (10F)", key: "Enum_Template_C18" },
    { value: "C19", displayName: "C19 · Columns vs. plan + year column (03B)", key: "Enum_Template_C19" },
    { value: "C20", displayName: "C20 · Stock & flow (08E to 08H)", key: "Enum_Template_C20" },
    { value: "C21", displayName: "C21 · Cumulated line with R12 and month columns (07C)", key: "Enum_Template_C21" },
    { value: "C22", displayName: "C22 · Series lines with index (07A)", key: "Enum_Template_C22" },
    { value: "C23", displayName: "C23 · Scatter time path (07D, 07E)", key: "Enum_Template_C23" },
    { value: "C24", displayName: "C24 · Bubbles with share (10E, 10G)", key: "Enum_Template_C24" },
    { value: "C25", displayName: "C25 · Marimekko (02F)", key: "Enum_Template_C25" }
];

// 1.49: Leer-Zustand — Demo-Galerie (bisheriges Verhalten) · Feld-Intro · eigene Nachricht
// 1.50: Start-Hub als neuer Standard (1.51: Loslegen · Tour · Vorlagen · Demo · Felder); die drei
// bisherigen Werte bleiben wählbar und verhalten sich wie in 1.49
const emptyModeItems: LocEnumMember[] = [
    { value: "hub", displayName: "Start hub (get started, tour, templates, demo, fields)", key: "Enum_EmptyMode_Hub" },
    { value: "demo", displayName: "Demo gallery (pick a chart type)", key: "Enum_EmptyMode_Demo" },
    { value: "fields", displayName: "Field guide (which field goes where)", key: "Enum_EmptyMode_Fields" },
    { value: "message", displayName: "Own message (title / text below)", key: "Enum_EmptyMode_Message" }
];

/** resolve all enum-member labels once via the host's localization manager */
export function localizeEnumItems(lm: powerbi.extensibility.ILocalizationManager): void {
    const lists: LocEnumMember[][] = [templateItems, orientationItems, comparisonItems, appearanceItems,
        displayUnitsItems, cumulativeKindItems, fontPresetItems, valueColumnsItems,
        cardBasisItems, matrixCompareItems, cardHighlightItems, cardSortItems,
        cardRefValueItems,
        pinStyleItems, labelDensityItems, totalRowPositionItems, rowDensityItems,
        gridLinesItems, cellLayoutItems, wfAxisBreakItems, scatterQuadrantItems,
        scatterColorByItems, scatterTrendItems, cardTrendChartItems, cardTrendValueItems,
        bridgeOrientationItems, emptyModeItems, sortImpactItems, highlightStyleItems,
        stackNormalizeItems, stackLegendPosItems, stackBlocksItems, multiplesAggItems, multiplesTotalPosItems,
        multiplesBasisItems, sfStockAtItems, axisGroupsItems, timeAggregationItems, stackShapeItems, areaValueLabelsItems,
        linePeriodColumnsItems, lineGapMarkersItems, lineMarkerShapeItems, lineIndexItems, lineSeriesColorItems,
        lineSeriesLabelsItems, stackThicknessItems, scatterPathItems, scatterPathLabelsItems, scatterShareAsItems,
        roundedZeroItems, pinHeadColorItems, highlightTargetItems, scatterPathDeltaXColorItems,
        multiplesSharedAxesItems, scatterTotalLayerItems, multiplesOrderItems, multiplesRestAggItems, varianceTagAtItems,
        stackHighlightMarksItems, restRowSortItems, restItalicItems];
    for (const items of lists) {
        for (const it of items) {
            const loc = lm.getDisplayName(it.key);
            if (loc && loc !== it.key) { it.displayName = loc; }
        }
    }
}

export class IbcsTitleCardSettings extends FormattingSettingsCard {
    show = new formattingSettings.ToggleSwitch({
        name: "show",
        displayName: "Show title",
        displayNameKey: "Title_Show",
        description: "Standardisierter Titel angelehnt an IBCS: KPI · Einheit · Zeitraum: Szenarien.",
        descriptionKey: "Desc_Title_Show",
        value: true
    });

    // 1.60 (K4): the IBCS "who" line above the KPI line, same name and role as the P&L
    // visual's titleBlock.unitLine; empty = no line (the title block stays as it was)
    unitLine = new formattingSettings.TextInput({
        name: "unitLine",
        displayName: "Reporting unit (line above)",
        displayNameKey: "Title_UnitLine",
        description: "Zeile über dem KPI-Namen: wer berichtet, z. B. Unternehmen, Segment oder Konsolidierungskreis. Leer = keine Zeile.",
        descriptionKey: "Desc_Title_UnitLine",
        placeholder: "z. B. Contoso Konzern · konsolidiert",
        value: ""
    });

    kpi = new formattingSettings.TextInput({
        name: "kpi",
        displayName: "KPI name (auto if empty)",
        displayNameKey: "Title_Kpi",
        placeholder: "z. B. Umsatz",
        value: ""
    });

    period = new formattingSettings.TextInput({
        name: "period",
        displayName: "Period (auto if empty)",
        displayNameKey: "Title_Period",
        placeholder: "z. B. 2026",
        value: ""
    });

    message = new formattingSettings.TextInput({
        name: "message",
        displayName: "Message line",
        displayNameKey: "Title_Message",
        placeholder: "Kernbotschaft der Grafik",
        value: ""
    });

    footer = new formattingSettings.TextInput({
        name: "footer",
        displayName: "Footer (data status)",
        displayNameKey: "Title_Footer",
        description: "Fußzeile unten links — z. B. Datenstand und Quelle: „Ist per Jun 2026 · Stand 05.07. · Quelle: SAP FI\".",
        descriptionKey: "Desc_Title_Footer",
        placeholder: "z. B. Ist per Jun 2026 · Stand 05.07.",
        value: ""
    });

    autoMessage = new formattingSettings.ToggleSwitch({
        name: "autoMessage",
        displayName: "Auto message",
        displayNameKey: "Title_AutoMessage",
        description: "Erzeugt die Botschafts-Zeile (Treiber-Text) automatisch aus Gesamtabweichung und größten Treibern, wenn keine eigene Botschaft eingegeben ist. Standard aus.",
        descriptionKey: "Desc_Title_AutoMessage",
        value: false
    });

    // 1.61 (Welle 5, Punkt 14): source line and adjustment note (empty = footer as before)
    source = new formattingSettings.TextInput({
        name: "source",
        displayName: "Source",
        displayNameKey: "Title_Source",
        description: "Quelle der Daten für die Fußzeile („Quelle: SAP FI“). Leer = keine Angabe.",
        descriptionKey: "Desc_Title_Source",
        placeholder: "z. B. SAP FI",
        value: ""
    });

    asOf = new formattingSettings.TextInput({
        name: "asOf",
        displayName: "As of",
        displayNameKey: "Title_AsOf",
        description: "Datenstand für die Fußzeile („Stand: 05.07.2026“). Leer = keine Angabe.",
        descriptionKey: "Desc_Title_AsOf",
        placeholder: "z. B. 05.07.2026",
        value: ""
    });

    adjustedNote = new formattingSettings.TextInput({
        name: "adjustedNote",
        displayName: "Adjustment note",
        displayNameKey: "Title_AdjustedNote",
        description: "Kennzeichnet eine bereinigte Kennzahl: der KPI-Name im Titel bekommt ein „*“, die Fußzeile erklärt es („* bereinigt um Währungseffekte“). Leer = keine Kennung.",
        descriptionKey: "Desc_Title_AdjustedNote",
        placeholder: "z. B. bereinigt um Währungseffekte",
        value: ""
    });

    // 1.61 (Welle 5, Punkt 2): title package; every default keeps the title of 1.60
    messagePosition = new formattingSettings.ItemDropdown({
        name: "messagePosition",
        displayName: "Message position",
        displayNameKey: "Title_MessagePosition",
        description: "Unter dem Titel (Standard, wie bisher) oder darüber: die Botschaft zuerst, angelehnt an die IBCS-Regel „Botschaft vor dem Titel“.",
        descriptionKey: "Desc_Title_MessagePosition",
        items: messagePositionItems,
        value: messagePositionItems[0]
    });

    autoMessageStyle = new formattingSettings.ItemDropdown({
        name: "autoMessageStyle",
        displayName: "Auto message style",
        displayNameKey: "Title_AutoMessageStyle",
        description: "Datenauszug (Standard, wie bisher: „ΔPL +171 (+1,4 %) · stärkster Treiber: …“) oder ganzer Satz in der Sprache des Berichts (Deutsch, Englisch, Spanisch, Japanisch): „Umsatz liegt 171 (1,4 %) über PL; stärkster Treiber Jul (+55), schwächster Feb (−39).“",
        descriptionKey: "Desc_Title_AutoMessageStyle",
        items: autoMessageStyleItems,
        value: autoMessageStyleItems[0]
    });

    sortInTitle = new formattingSettings.ToggleSwitch({
        name: "sortInTitle",
        displayName: "Sort order in title",
        displayNameKey: "Title_SortInTitle",
        description: "Hängt „sortiert (↓)“ an den Titel, wenn die Kategorien absteigend sortiert sind (Sortierung nach Wirkung, Wert oder Kopfsortierung der Tabelle). Standard aus.",
        descriptionKey: "Desc_Title_SortInTitle",
        value: false
    });

    benchmarkInTitle = new formattingSettings.ToggleSwitch({
        name: "benchmarkInTitle",
        displayName: "Benchmark in title",
        displayNameKey: "Title_BenchmarkInTitle",
        description: "Nennt den gebundenen Benchmark (Rolle „Benchmark“) mit seinem Namen im Titel, z. B. „AC vs. PY, BM Markt“. Standard aus.",
        descriptionKey: "Desc_Title_BenchmarkInTitle",
        value: false
    });

    periodAuto = new formattingSettings.ItemDropdown({
        name: "periodAuto",
        displayName: "Automatic period",
        displayNameKey: "Title_PeriodAuto",
        description: "Ohne eigenen Zeitraum schreibt der Titel bei Säulen „erste bis letzte Kategorie“. Wie bisher (Standard): bei allen Säulen. Nur Zeitachsen: nur wenn die Kategorien Zeiträume sind (Monate, Quartale, Jahre, Datum); Strukturdiagramme bekommen keinen Zeitraum.",
        descriptionKey: "Desc_Title_PeriodAuto",
        items: periodAutoItems,
        value: periodAutoItems[0]
    });

    filterFooter = new formattingSettings.ToggleSwitch({
        name: "filterFooter",
        displayName: "Show filter footer",
        displayNameKey: "Title_FilterFooter",
        description: "Zweite Fußzeile mit dem Filterkontext: zeigt die gebundene „Filter-Info“-Text-Measure (Report-Filter sind für Custom Visuals nicht per API sichtbar) plus den Anzeige-Zustand des Visuals selbst — YTD, Top-N, In-Chart-Sortierung, Σ-Ausschlüsse, Vergleich.",
        descriptionKey: "Desc_Title_FilterFooter",
        value: false
    });

    name: string = "ibcsTitle";
    displayName: string = "ChartKitchen title";
    displayNameKey: string = "Card_IbcsTitle";
    slices: Array<FormattingSettingsSlice> = [this.show, this.unitLine, this.kpi, this.period, this.message, this.autoMessage,
        this.messagePosition, this.autoMessageStyle, this.sortInTitle, this.benchmarkInTitle, this.periodAuto,
        this.footer, this.source, this.asOf, this.adjustedNote, this.filterFooter];
}

export class ChartCardSettings extends formattingSettings.CompositeCard {
    template = new formattingSettings.ItemDropdown({
        name: "template",
        displayName: "Chart template",
        displayNameKey: "Chart_Template",
        description: "Startpunkt nach den IBCS-Chart-Templates: setzt Chart-Typ, Vergleichsbasis, Abweichungs-Panels und die passenden Schalter in einem Schritt — danach ist jede Einstellung frei änderbar. C01/C02 stapeln über das Feld „Stack-Serie\", C10 braucht zusätzlich das Feld „Blasengröße\", C13 behält den Chart-Typ und braucht das Feld „Small Multiples\". C14 bis C16 sind Balkentabellen gegen Plan (sortiert nach ΔPL, ΔPL % bzw. AC), C17 die waagerechte Kategorie-Brücke, C18 der Abweichungs-Scatter (X = ΔPY %, Y = ΔPL % als Measures), C19 Säulen gegen Plan mit Jahressäule, C20 Bestand und Fluss über die Zeit (Zu- und Abflüsse als Säulen, Bestand als Linie, Felder „Stack-Serie“ und „Waterfall-Typ“ mit stock, inflow, outflow), C07 die gestapelte Fläche über die Zeit mit Summenlinie (Feld „Stack-Serie“), C21 die kumulierte Linie YTD gegen Plan mit gleitender Jahressumme (R12), Monatssäulen und Abstandsmarkern (07C), C22 Serienlinien je Mitglied des Felds „Stack-Serie“, indexiert auf 100 (07A), C25 das Marimekko: 100-%-Balken mit Zeilendicke nach Zeilensumme, Summen- und Anteilsspalte (02F, Feld „Stack-Serie“), C23 der Scatter-Zeitpfad je Einheit des Felds „Stack-Serie“ über die Perioden der Kategorie (07D, 07E, Feld „X-Achse (Scatter)“), C24 die Blasen mit Anteil als Kreissegment und Gesamtblase (10E, 10G, Felder „Blasengröße“ und „Blasenanteil“). Nicht enthalten: C11. Aus = keine Vorlage.",
        descriptionKey: "Desc_Chart_Template",
        items: templateItems,
        value: templateItems[0]
    });

    orientation = new formattingSettings.ItemDropdown({
        name: "orientation",
        displayName: "Chart type",
        displayNameKey: "Chart_Orientation",
        items: orientationItems,
        value: orientationItems[0]
    });

    smartStart = new formattingSettings.ToggleSwitch({
        name: "smartStart",
        displayName: "Smart-Start suggestions",
        displayNameKey: "Chart_SmartStart",
        description: "Zeigt einen dezenten Vorschlags-Chip oben links im Chart, wenn die gebundenen Felder eindeutig auf einen passenderen Modus hindeuten (z. B. Datum + AC + PL → Säulen mit ΔPL). Nur im Bearbeitungsmodus des Reports sichtbar, nie in der Leseansicht oder in Exporten.",
        descriptionKey: "Desc_Chart_SmartStart",
        value: true
    });

    comparisonMode = new formattingSettings.ItemDropdown({
        name: "comparisonMode",
        displayName: "Variance basis",
        displayNameKey: "Chart_ComparisonMode",
        description: "Basis für die Abweichungs-Panels. Auto: PL wenn vorhanden, sonst PY.",
        descriptionKey: "Desc_Chart_ComparisonMode",
        items: comparisonItems,
        value: comparisonItems[0]
    });

    showAbsoluteVariance = new formattingSettings.ToggleSwitch({
        name: "showAbsoluteVariance",
        displayName: "Absolute variance (ΔAC)",
        displayNameKey: "Chart_ShowAbs",
        value: true
    });

    showRelativeVariance = new formattingSettings.ToggleSwitch({
        name: "showRelativeVariance",
        displayName: "Relative variance (ΔAC %)",
        displayNameKey: "Chart_ShowRel",
        value: true
    });

    invert = new formattingSettings.ToggleSwitch({
        name: "invert",
        displayName: "Invert (higher is bad)",
        displayNameKey: "Chart_Invert",
        description: "Für Kosten-KPIs: Mehrwert ist schlecht (rot), Minderwert ist gut (grün).",
        descriptionKey: "Desc_Chart_Invert",
        value: false
    });

    invertList = new formattingSettings.TextInput({
        name: "invertList",
        displayName: "Invert per category",
        displayNameKey: "Chart_InvertList",
        description: "Kommagetrennte Kategorien, deren Wertung umgekehrt wird (z. B. Kosten-Zeilen neben Umsatz-Zeilen in KPI-Karten oder der GuV-Tabelle). Wirkt zusätzlich zum globalen Invert-Schalter. Oder datengetrieben per Feld „Waterfall-Typ“ (Zeilentyp): Token „invert“ — Feld und Liste ergänzen sich.",
        descriptionKey: "Desc_Chart_InvertList",
        placeholder: "z. B. Opex, Materialaufwand",
        value: ""
    });

    /** 1.61 (Punkt 3): variances without a rating, drawn in colors.neutralColor */
    neutralList = new formattingSettings.TextInput({
        name: "neutralList",
        displayName: "Neutral per category",
        displayNameKey: "Chart_NeutralList",
        description: "Kommagetrennte Kategorien, deren Abweichung nicht gewertet wird (weder gut noch schlecht, z. B. Umbuchungen oder Bestände). Sie erscheinen in der Farbe „Neutrale Abweichung“ (Standard Blau). Oder datengetrieben per Feld „Waterfall-Typ“ (Zeilentyp): Token „neutral“.",
        descriptionKey: "Desc_Chart_NeutralList",
        placeholder: "z. B. Umbuchung, Bestand",
        value: ""
    });

    acFcSplit = new formattingSettings.ItemDropdown({
        name: "acFcSplit",
        displayName: "AC + FC in the same period",
        displayNameKey: "Chart_AcFcSplit",
        description: "Ein teilweise abgeschlossener Monat liefert AC UND FC: „Vollmonatsprognose\" zeigt den AC-Sockel solide und stockt schraffiert bis zum FC-Wert auf (Säule = max(AC, FC)); „Restmonat\" addiert den FC-Wert oben auf AC (Säule = AC + FC). Wichtig: Die falsche Wahl zählt den Monat doppelt — sie muss zur Definition der FC-Measure passen. Label und Σ zeigen den Gesamtwert, der Tooltip beide Anteile. Aus = bisheriges Verhalten (FC nur, wenn AC fehlt).",
        descriptionKey: "Desc_Chart_AcFcSplit",
        items: acFcSplitItems,
        value: acFcSplitItems[0]
    });

    hideBlankCat = new formattingSettings.ToggleSwitch({
        name: "hideBlankCat",
        displayName: "Hide (blank) category",
        displayNameKey: "Chart_HideBlankCat",
        description: "Blendet Zeilen ohne Kategoriewert aus — sie erscheinen sonst als „(blank)\"-Balken, -Zeile oder -KPI-Karte. Standard aus, damit keine Daten unbemerkt verschwinden (Beta-Feedback).",
        descriptionKey: "Desc_Chart_HideBlankCat",
        value: false
    });

    showTotal = new formattingSettings.ToggleSwitch({
        name: "showTotal",
        displayName: "Total (Σ) header",
        displayNameKey: "Chart_ShowTotal",
        description: "Zeigt Summe und Gesamtabweichung als Kopfzeile.",
        descriptionKey: "Desc_Chart_ShowTotal",
        value: true
    });

    // 1.54 (backlog B05, IBCS sheets 03A/03B): year column with its own scale
    yearColumn = new formattingSettings.ToggleSwitch({
        name: "yearColumn",
        displayName: "Year column (own scale)",
        displayNameKey: "Chart_YearColumn",
        description: "Nur Säulen: rechts neben den Monaten eine Σ-Säule (AC + FC gegen PY bzw. PL) mit eigener Skala auf derselben Nulllinie. Ein blaues Skalenband beim selben Wert in Monaten und Jahressäule zeigt den Unterschied der Skalen; ΔBasis und ΔBasis % der Jahressumme stehen in den Abweichungs-Panels. Fehlt die Basis für einzelne Monate, summiert die Säule nur die Monate mit Basis und nennt das in der Beschriftung, z. B. „2025 (9/12)“. Ersetzt die Σ-Kopfzeile. Nicht bei kumulierter Sicht, Wasserfall-Brücke oder Stapel. Standard aus.",
        descriptionKey: "Desc_Chart_YearColumn",
        value: false
    });

    yearColumnLabel = new formattingSettings.TextInput({
        name: "yearColumnLabel",
        displayName: "Year column label",
        displayNameKey: "Chart_YearColumnLabel",
        description: "Beschriftung der Jahressäule unter der Achse, z. B. „2025“. Leer = „Σ“.",
        descriptionKey: "Desc_Chart_YearColumnLabel",
        placeholder: "Σ",
        value: ""
    });

    // 1.60 (3c, IBCS sheets 03A/03B): comment at the year Δ without the in-chart editor
    yearComment = new formattingSettings.TextInput({
        name: "yearComment",
        displayName: "Year column comment",
        displayNameKey: "Chart_YearComment",
        description: "Kommentar zur Jahressäule: nummerierter Marker am Jahres-Δ (Nummer nach den Monaten) und Fußnote im Kommentar-Panel. Gilt für jede Jahressäule; ein im Kommentarmodus an der Jahressäule erfasster Text kommt dazu. Leer = kein Kommentar.",
        descriptionKey: "Desc_Chart_YearComment",
        placeholder: "",
        value: ""
    });

    topN = new formattingSettings.NumUpDown({
        name: "topN",
        displayName: "Top N (structure modes)",
        displayNameKey: "Chart_TopN",
        description: "Struktur-Modi (Bars, Kategorie-Brücke, Tabelle, Dumbbell, KPI-Karten): zeigt die N größten Kategorien, der Rest wird aggregiert. 0 = alle.",
        descriptionKey: "Desc_Chart_TopN",
        value: 0,
        options: {
            minValue: { type: 0 /* ValidatorType.Min */, value: 0 },
            maxValue: { type: 1 /* ValidatorType.Max */, value: 50 }
        }
    });

    movingAverage = new formattingSettings.NumUpDown({
        name: "movingAverage",
        displayName: "Moving average (periods)",
        displayNameKey: "Chart_MovingAverage",
        description: "Dünne Overlay-Linie mit gleitendem Durchschnitt über N Perioden (Columns/Line). 0 = aus.",
        descriptionKey: "Desc_Chart_MovingAverage",
        value: 0,
        options: {
            minValue: { type: 0 /* ValidatorType.Min */, value: 0 },
            maxValue: { type: 1 /* ValidatorType.Max */, value: 24 }
        }
    });

    dualVariance = new formattingSettings.ToggleSwitch({
        name: "dualVariance",
        displayName: "Dual variance (PL + PY)",
        displayNameKey: "Chart_DualVariance",
        description: "Zeigt zusätzlich die Abweichungs-Panels zur zweiten Basis — ΔPL und ΔPY gleichzeitig (benötigt PY und PL).",
        descriptionKey: "Desc_Chart_DualVariance",
        value: false
    });

    cumulative = new formattingSettings.ToggleSwitch({
        name: "cumulative",
        displayName: "Cumulative (YTD)",
        displayNameKey: "Chart_Cumulative",
        description: "Schaltet alle Panels auf kumulierte Sicht: Säulen, ΔBasis und ΔBasis % zeigen Year-to-Date-Werte.",
        descriptionKey: "Desc_Chart_Cumulative",
        value: false
    });

    cumulativeKind = new formattingSettings.ItemDropdown({
        name: "cumulativeKind",
        displayName: "Cumulation kind",
        displayNameKey: "Chart_CumKind",
        description: "YTD setzt am Fiskaljahres-Beginn zurück, QTD an jedem Quartalsstart, R12 summiert rollierend die letzten 12 Perioden. Monats-Erkennung über die Kategorie-Labels (Jan…Dez, 01…12).",
        descriptionKey: "Desc_Chart_CumKind",
        items: cumulativeKindItems,
        value: cumulativeKindItems[0]
    });

    timeAggregation = new formattingSettings.ItemDropdown({
        name: "timeAggregation",
        displayName: "Aggregation over time",
        displayNameKey: "Chart_TimeAgg",
        description: "Wie Werte über die Zeit zusammengefasst werden (YTD, Jahressäule, Tabellenbaum, zusammengeführte Perioden, Karten-Trend, Σ-Kopf): Summe oder letzter Wert (Stichtag, z. B. Bestand, Headcount). Zeilen mit dem Token stock nehmen immer den letzten Wert.",
        descriptionKey: "Desc_Chart_TimeAgg",
        items: timeAggregationItems,
        value: timeAggregationItems[0]
    });

    fiscalStart = new formattingSettings.NumUpDown({
        name: "fiscalStart",
        displayName: "Fiscal year starts in month",
        displayNameKey: "Chart_FiscalStart",
        description: "1 = Januar … 12 = Dezember. Bestimmt, wo YTD/QTD zurücksetzen (z. B. 4 für ein Fiskaljahr ab April).",
        descriptionKey: "Desc_Chart_FiscalStart",
        value: 1,
        options: {
            minValue: { type: 0 /* ValidatorType.Min */, value: 1 },
            maxValue: { type: 1 /* ValidatorType.Max */, value: 12 }
        }
    });

    highlight = new formattingSettings.TextInput({
        name: "highlight",
        displayName: "Highlight categories",
        displayNameKey: "Chart_Highlight",
        description: "Kommagetrennte Kategorie-Namen, die hervorgehoben werden (angelehnt an IBCS EMPHASIZE), z. B. der aktuelle Monat. Oder datengetrieben per Feld „Waterfall-Typ“ (Zeilentyp): Token „emphasize“; Feld und Liste ergänzen sich. Mit Stil Ellipse auch Adressen: „Dez@Software“ (ein Stapelsegment), „Nord|Jan“ (nur in der Kachel Nord), „Σ“ (Jahressäule, Σ-Zeile, Netto der Brücke), „Strahl:0,70“ (Quotenstrahl im Scatter). Ein gleichnamiger Kategoriename geht immer vor.",
        descriptionKey: "Desc_Chart_Highlight",
        placeholder: "z. B. Jul, Aug",
        value: ""
    });

    // 1.55 (backlog B09, IBCS sheets 01A, 01B): stored difference markers
    diffMarkers = new formattingSettings.TextInput({
        name: "diffMarkers",
        displayName: "Difference markers",
        displayNameKey: "Chart_DiffMarkers",
        description: "Differenzmarker zwischen zwei Kategorien, mit Semikolon getrennt: „2025 > 2026“ zeigt neben der zweiten Säule einen Strich mit Δ und Δ %, „2025 > 2026@Software“ dasselbe für eine Serie im Stapel, ein „!“ am Ende lässt Δ % weg. Höchstens vier Marker; unbekannte Namen entfallen.",
        descriptionKey: "Desc_Chart_DiffMarkers",
        placeholder: "z. B. 2025 > 2026",
        value: ""
    });

    highlightStyle = new formattingSettings.ItemDropdown({
        name: "highlightStyle",
        displayName: "Highlight style",
        displayNameKey: "Chart_HighlightStyle",
        description: "Wie hervorgehobene Kategorien markiert werden: als dezentes Band hinter der Kategorie (Standard) oder als Ellipse um ihre Zahlen, wie die Kreise in den IBCS-Blättern.",
        descriptionKey: "Desc_Chart_HighlightStyle",
        items: highlightStyleItems,
        value: highlightStyleItems[0]
    });

    // 1.59: the number the ellipse rings (only shown with highlightStyle = ellipse)
    highlightTarget = new formattingSettings.ItemDropdown({
        name: "highlightTarget",
        displayName: "Ellipse around",
        displayNameKey: "Chart_HighlightTarget",
        description: "Nur mit Stil Ellipse: welche Zahl der hervorgehobenen Kategorie umkreist wird. „Alle Zahlen“ (Standard) wie bisher; „Wert“ nur den Wert (Tabelle AC, Säule und Balken das Wertlabel, Stapel die Stapelsumme, Linie den Punktwert, Bestand und Fluss die Bestandszahl); „Abweichung Δ“ nur die absolute Abweichung (Tabellenspalte Δ, Δ-Panel, Abstandsmarker der kumulierten Linie, Δ Y am Pfad des Scatter); „Abweichung Δ %“ nur die relative Abweichung (Tabellenspalte Δ %, Pin, Differenzmarker). Gibt es das Ziel im Diagramm nicht, entfällt die Ellipse.",
        descriptionKey: "Desc_Chart_HighlightTarget",
        items: highlightTargetItems,
        value: highlightTargetItems[0]
    });

    compareClick = new formattingSettings.ToggleSwitch({
        name: "compareClick",
        displayName: "Compare on click",
        displayNameKey: "Chart_CompareClick",
        description: "Nur Columns/Bars: zwei Säulen/Balken anklicken zeigt die Differenz (absolut + %) als Overlay — Klicks filtern dann nicht mehr quer. Klick ins Leere setzt zurück. Standard aus.",
        descriptionKey: "Desc_Chart_CompareClick",
        value: false
    });

    groupEvery = new formattingSettings.NumUpDown({
        name: "groupEvery",
        displayName: "Group separator every N",
        displayNameKey: "Chart_GroupEvery",
        description: "Zeichnet eine dünne Trennlinie nach jeweils N Kategorien, quer durch alle Panels — für Struktur-Vergleiche mit natürlichen Untergruppen (z. B. Regionen). 0 = aus.",
        descriptionKey: "Desc_Chart_GroupEvery",
        value: 0,
        options: {
            minValue: { type: 0 /* ValidatorType.Min */, value: 0 },
            maxValue: { type: 1 /* ValidatorType.Max */, value: 50 }
        }
    });

    waterfallStyle = new formattingSettings.ToggleSwitch({
        name: "waterfallStyle",
        displayName: "Draw as bridge (instead of single bars)",
        displayNameKey: "Chart_WaterfallStyle",
        description: "Nur Säulen/Balken: zeigt die Kategorien als Wasserfall-Brücke von der Basis (PY/PL) zu AC mit Verbindungslinien, statt als einzelne Balken. Unterschied zum Chart-Typ „Waterfall / Brücke\": Dort kaskadieren die Datenwerte selbst (sum/delta-Zeilen) — dieser Schalter verbrückt die Abweichung zur Basis im Säulen-/Balken-Modus. Optional — Standard ist aus.",
        descriptionKey: "Desc_Chart_WaterfallStyle",
        value: false
    });

    // ≤ 1.53 pane switch, since 1.54 hidden: read only when chart.sortMode is not set
    sortByImpact = new formattingSettings.ToggleSwitch({
        name: "sortByImpact",
        displayName: "Sort by impact",
        displayNameKey: "Chart_SortByImpact",
        description: "Nur bei Waterfall bridge: sortiert die Kategorien nach Abweichungsgröße (größter Treiber zuerst). Eine Top-N-Rest-Zeile bleibt am Ende. Auch per Klick auf das ⇅-Symbol im Chart umschaltbar.",
        descriptionKey: "Desc_Chart_SortByImpact",
        value: false
    });

    // 1.55 (B09, IBCS sheet 05X): second net element to the other basis
    bridgeSecondNet = new formattingSettings.ToggleSwitch({
        name: "bridgeSecondNet",
        displayName: "Second reconciliation",
        displayNameKey: "Chart_BridgeSecondNet",
        description: "Integrierte Brücke mit Vorjahr und Plan: neben der Abweichung zur Basis ein zweiter Strich mit der Abweichung der Summe zur anderen Basis (z. B. PL-Brücke mit „+4“ zum Vorjahr). Nur wenn die andere Basis alle Monate abdeckt. Standard aus.",
        descriptionKey: "Desc_Chart_BridgeSecondNet",
        value: false
    });

    sortMode = new formattingSettings.ItemDropdown({
        name: "sortMode",
        displayName: "Sort",
        displayNameKey: "Chart_SortMode",
        description: "Kategorie-Brücke, Wasserfall-Brücke und Balken: ordnet die Kategorien nach |Δ| (größter Treiber zuerst), nach Δ mit Vorzeichen (größtes Plus zuerst, unabhängig von gut oder schlecht), nach Δ % oder nach AC, jeweils absteigend. Rest-Zeilen (Rest, Other, Others, Sonstige, Übrige, „Rest of …“ und die Top-N-Rest-Zeile) bleiben kursiv am Ende. Das ⇅-Symbol im Chart schaltet zwischen Aus und |Δ|.",
        descriptionKey: "Desc_Chart_SortMode",
        items: sortImpactItems,
        value: sortImpactItems[0]
    });

    chartButtons = new formattingSettings.ToggleSwitch({
        name: "chartButtons",
        displayName: "In-chart buttons",
        displayNameKey: "Chart_Buttons",
        description: "Integrierte/Kategorie-Brücke: zeigt klickbare Buttons oben rechts im Chart — ΔPY/ΔPL-Referenz-Umschalter, ⇅ Sortierung und ▶ Aufbau-Animation. Der Enduser kann die Varianz-Basis direkt im Bericht wechseln; die Wahl wird persistiert.",
        descriptionKey: "Desc_Chart_Buttons",
        value: true
    });

    chipMenu = new formattingSettings.ToggleSwitch({
        name: "chipMenu",
        displayName: "Fold chart controls (☰)",
        displayNameKey: "Chart_ChipMenu",
        description: "Klappt die Bedienleisten im Chart (Sortieren, YTD, Achsenschnitt, ΔPY/ΔPL, ⇅, ▶, Ausnahme-Chip) hinter ein kleines ☰ oben rechts. Ein Klick klappt sie auf, ein zweiter wieder zu; nichts wird gespeichert. Aus (Standard): Bedienleisten wie bisher immer sichtbar.",
        descriptionKey: "Desc_Chart_ChipMenu",
        value: false
    });

    pyTriangle = new formattingSettings.ToggleSwitch({
        name: "pyTriangle",
        displayName: "PY as triangle (AC + PY + PL)",
        displayNameKey: "Chart_PyTriangle",
        description: "Notation bei drei Szenarien (angelehnt an IBCS): Sind AC, PY und PL gebunden, wird das Vorjahr als graues Dreieck (\u25b6) am Säulen-/Balkenrand auf PY-Höhe gezeigt statt als dritte Säule, das ist weniger überladen. Aus = PY wieder als graue Säule.",
        descriptionKey: "Desc_Chart_PyTriangle",
        value: true
    });

    driverNote = new formattingSettings.ToggleSwitch({
        name: "driverNote",
        displayName: "Driver note in chart",
        displayNameKey: "Chart_DriverNote",
        description: "Kategorie-Brücke: kursive Notiz am größten Treiber („größter Treiber · n % der Gesamtabweichung“) — überlagert den Zeilenbereich, hier abschaltbar.",
        descriptionKey: "Desc_Chart_DriverNote",
        value: true
    });

    cumulativeButton = new formattingSettings.ToggleSwitch({
        name: "cumulativeButton",
        displayName: "YTD button in chart",
        displayNameKey: "Chart_CumButton",
        description: "Zeigt einen klickbaren „YTD\"-Button oben rechts im Chart (Columns/Line) — der Enduser schaltet die kumulierte Sicht direkt im Bericht um; die Wahl wird persistiert. Standard aus.",
        descriptionKey: "Desc_Chart_CumButton",
        value: false
    });

    materialityAbs = new formattingSettings.NumUpDown({
        name: "materialityAbs",
        displayName: "Materiality from (absolute)",
        displayNameKey: "Chart_MaterialityAbs",
        description: "Wesentlichkeits-Schwelle: Abweichungen unter diesem absoluten Betrag werden grau statt rot/grün dargestellt (Panels, Wasserfall-Stufen, Tabelle). 0 = aus.",
        descriptionKey: "Desc_Chart_MaterialityAbs",
        value: 0,
        options: {
            minValue: { type: 0 /* ValidatorType.Min */, value: 0 }
        }
    });

    materialityPct = new formattingSettings.NumUpDown({
        name: "materialityPct",
        displayName: "Materiality from (%)",
        displayNameKey: "Chart_MaterialityPct",
        description: "Wesentlichkeits-Schwelle in Prozent: Abweichungen unter diesem Δ % werden grau dargestellt. Sind beide Schwellen gesetzt, muss eine Abweichung beide überschreiten, um farbig zu sein. 0 = aus.",
        descriptionKey: "Desc_Chart_MaterialityPct",
        value: 0,
        options: {
            minValue: { type: 0 /* ValidatorType.Min */, value: 0 },
            maxValue: { type: 1 /* ValidatorType.Max */, value: 100 }
        }
    });

    exceptionOnly = new formattingSettings.ToggleSwitch({
        name: "exceptionOnly",
        displayName: "Exceptions only",
        displayNameKey: "Chart_ExceptionOnly",
        description: "Exception-Reporting: Zeigt nur Kategorien, deren Abweichung die Wesentlichkeits-Schwelle überschreitet; alle übrigen werden zu EINER Sammelzeile „Unauffällig (n)\" verdichtet — deren Werte werden aufsummiert, die Σ-Kopfzeile bleibt also unverändert. Setzt eine Schwelle voraus (absolut oder %). Wirkt in Balken, KPI-Karten und der flachen Tabelle (nicht in Matrix- oder Hierarchie-Tabellen); Zeitachsen (Säulen/Linie) und Kaskaden (Wasserfall, Brücken, GuV) bleiben lückenlos. Standard aus.",
        descriptionKey: "Desc_Chart_ExceptionOnly",
        value: false
    });

    pinHeadColor = new formattingSettings.ItemDropdown({
        name: "pinHeadColor",
        displayName: "Δ%-pin head",
        displayNameKey: "Chart_PinHeadColor",
        description: "Füllung des Kopfes der Δ%-Pins. „Szenario“ (Standard ab 1.58) zeichnet den Kopf in der Notation des verglichenen Szenarios wie die IBCS-Blätter 03A, 04A und 06E: AC massiv dunkel, FC fein schraffiert, PL hohl; nur der Stiel trägt die Abweichungsfarbe (bei sehr kurzen Pins auch die Beschriftung). „Abweichungsfarbe“ füllt den Kopf in Grün bzw. Rot (FC in der Abweichungsfarbe schraffiert, PL hohl), und zwar in allen Modi: in Säulen, Balken, Linie und Wasserfall wie bis 1.57 (Stiel 1,6 px, Kopf nicht verkleinert), in Tabelle, Brücken und GuV neu farbig statt dunkel. Die Kopfform wählt „Δ%-Pin-Form“. Im Hochkontrast bleibt der Kopf bei gefüllt = gut, hohl = schlecht.",
        descriptionKey: "Desc_Chart_PinHeadColor",
        items: pinHeadColorItems,
        value: pinHeadColorItems[0]
    });

    pinStyle = new formattingSettings.ItemDropdown({
        name: "pinStyle",
        displayName: "Δ%-pin shape",
        displayNameKey: "Chart_PinStyle",
        description: "Form des Lollipop-Kopfes der Δ%-Pins. „Automatisch\" behält den bisherigen Stil je Modus (Säulen/Balken/Wasserfall rund, Brücken und Tabelle quadratisch); „Rund\" oder „Quadratisch\" vereinheitlichen alle Modi.",
        descriptionKey: "Desc_Chart_PinStyle",
        items: pinStyleItems,
        value: pinStyleItems[0]
    });

    deltaIcons = new formattingSettings.ToggleSwitch({
        name: "deltaIcons",
        displayName: "Trend icons ▲▼●",
        displayNameKey: "Chart_DeltaIcons",
        description: "Stellt den Δ-Werten in Tabelle und KPI-Karten Richtungspfeile voran: ▲ Anstieg, ▼ Rückgang, ● unwesentlich (unter der Materialitätsschwelle). Lesbar auch in Schwarzweiß-Druck und für Farbenblinde — die Farbe bewertet weiterhin gut/schlecht.",
        descriptionKey: "Desc_Chart_DeltaIcons",
        value: false
    });

    multiplesTotal = new formattingSettings.ToggleSwitch({
        name: "multiplesTotal",
        displayName: "Total tile (Σ)",
        displayNameKey: "Chart_MultiplesTotal",
        description: "Stellt eine „Σ Gesamt\"-Kachel voran: Summe über alle Gruppen, auf derselben Skala (angelehnt an IBCS).",
        descriptionKey: "Desc_Chart_MultiplesTotal",
        value: false
    });

    multiplesTopN = new formattingSettings.NumUpDown({
        name: "multiplesTopN",
        displayName: "Top N tiles",
        displayNameKey: "Chart_MultiplesTopN",
        description: "Zeigt nur die N größten Gruppen (nach Summe AC) als Kacheln — die übrigen werden zu einer „Rest\"-Kachel aggregiert. 0 = alle.",
        descriptionKey: "Desc_Chart_MultiplesTopN",
        value: 0,
        options: {
            minValue: { type: 0 /* ValidatorType.Min */, value: 0 },
            maxValue: { type: 1 /* ValidatorType.Max */, value: 24 }
        }
    });

    // 1.57 (B24, IBCS sheet 10G): fixed column count of the tile grid
    multiplesColumns = new formattingSettings.NumUpDown({
        name: "multiplesColumns",
        displayName: "Columns",
        displayNameKey: "Chart_MultiplesColumns",
        description: "Feste Spaltenzahl des Kachelrasters, z. B. 6 für 24 Kacheln in 4 Zeilen wie auf dem IBCS-Blatt 10G. 0 = automatisch (bisheriges Verhalten). Begrenzt auf 1 bis zur Zahl der Kacheln. Wären die Kacheln schmaler als 110 px (kleineres Visual, Fokusmodus aus, Dashboard), zeigt das Visual weniger Spalten und im Bearbeitungsmodus einen Hinweis. Gilt in allen Kachel-Modi (auch Streu- und Blasendiagramm, Bezugs-, Rest- und Zoom-Kachel); neben „Erste Kachel groß“ für das Raster rechts davon, wenige Spalten stauchen dort die Höhe der kleinen Kacheln. Mit einer großen Kachel (Gruppenname) zählt diese wie zwei Plätze: Säulen und Linie zeigen höchstens so viele Spalten, dass zwei Zeilen gefüllt sind, Balken höchstens eine Zeile und mindestens 2 Spalten (eine 1 wird zu 2). Alle Kacheln behalten dieselbe Skala.",
        descriptionKey: "Desc_Chart_MultiplesColumns",
        value: 0,
        options: {
            minValue: { type: 0 /* ValidatorType.Min */, value: 0 },
            maxValue: { type: 1 /* ValidatorType.Max */, value: 24 }
        }
    });

    multiplesHero = new formattingSettings.ToggleSwitch({
        name: "multiplesHero",
        displayName: "First tile large",
        displayNameKey: "Chart_MultiplesHero",
        description: "Gibt der ersten Kachel (z. B. „Σ Gesamt\" oder der größten Gruppe) mehr Platz; alle Kacheln behalten dieselbe Skala (nach IBCS CT 13). Mit einem gefundenen Namen unter „Große Kachel (Gruppenname)“ ist diese Kachel groß, der Schalter wirkt dann nicht.",
        descriptionKey: "Desc_Chart_MultiplesHero",
        value: false
    });

    // 1.57 (B13 part 1b, IBCS sheet 13B): a freely chosen large tile over two rows
    multiplesHeroTile = new formattingSettings.TextInput({
        name: "multiplesHeroTile",
        displayName: "Large tile (group name)",
        displayNameKey: "Chart_MultiplesHeroTile",
        description: "Name der Gruppe, die groß gezeigt wird (Groß-/Kleinschreibung egal, auch der Titel der Bezugs- oder Rest-Kachel), unabhängig vom Schalter „Erste Kachel groß“. Die Kachel bleibt an ihrem Platz und reicht bei Säulen und Linie über zwei Zeilen, bei Balken über zwei Spalten; die übrigen Kacheln füllen die freien Plätze. Große und kleine Kacheln zeigen dieselben Pixel je Einheit, auch in den Abweichungs-Panels: die große Kachel nimmt den Ausreißer auf, die kleinen skalieren auf ihre eigenen Werte. Gelingt der Angleich nicht, bleibt das bisherige Raster. Auch mit „Nur Abweichungs-Panel“ (eine Δ-Skala). Der Zoom zeigt eine Kachel auf ihrer eigenen Achse. Nur Säulen, Balken und Linie (ohne Stapel und Brücke). Leer oder unbekannter Name = bisheriges Verhalten.",
        descriptionKey: "Desc_Chart_MultiplesHeroTile",
        placeholder: "Berlin",
        value: ""
    });

    multiplesSameScale = new formattingSettings.ToggleSwitch({
        name: "multiplesSameScale",
        displayName: "Bridges: same scale for all tiles",
        displayNameKey: "Chart_MultiplesSameScale",
        description: "Skaliert auch die Brücken-Modi (Integrierte Brücke, Kategorie-Brücke) über alle Kacheln identisch (angelehnt an IBCS). Standard: aus, jede Brücken-Kachel skaliert für sich. Säulen, Balken und Wasserfall teilen sich die Skala immer.",
        descriptionKey: "Desc_Chart_MultiplesSameScale",
        value: false
    });

    // 1.55 (B13, IBCS sheet 13A): aggregate, position, shading and labels of the
    // reference tile (Σ / Ø) and the Top-N rest tile
    multiplesAgg = new formattingSettings.ItemDropdown({
        name: "multiplesAgg",
        displayName: "Reference and rest tile",
        displayNameKey: "Chart_MultiplesAgg",
        description: "Was die Bezugskachel und die Rest-Kachel zeigen: die Summe der Gruppen (Standard) oder ihren Durchschnitt. Der Durchschnitt teilt je Kategorie durch die Zahl der Kacheln mit Wert (ein fehlender Zeitraum zählt nicht als 0; bei Balken zählt eine fehlende Kategorie, bei Stapeln ein fehlendes Segment als 0) und bleibt im Wertebereich der Kacheln, die gemeinsame Skala wird also nicht gestaucht. Bei Quoten (Marge in %) ist es ein ungewichteter Mittelwert.",
        descriptionKey: "Desc_Chart_MultiplesAgg",
        items: multiplesAggItems,
        value: multiplesAggItems[0]
    });

    // 1.60 (1d, IBCS sheet 13A): rest tile aggregated on its own
    multiplesRestAgg = new formattingSettings.ItemDropdown({
        name: "multiplesRestAgg",
        displayName: "Rest tile",
        displayNameKey: "Chart_MultiplesRestAgg",
        description: "Was die Rest-Kachel (Top N) zeigt: wie die Bezugskachel (Standard, Einstellung darüber), die Summe oder den Durchschnitt der übrigen Gruppen. So zeigt etwa die Ø-Kachel den Durchschnitt und die Rest-Kachel die Summe.",
        descriptionKey: "Desc_Chart_MultiplesRestAgg",
        items: multiplesRestAggItems,
        value: multiplesRestAggItems[0]
    });

    // 1.60 (1c, IBCS sheet 13B): Top N tiles in data order (the large tile keeps its place)
    multiplesOrder = new formattingSettings.ItemDropdown({
        name: "multiplesOrder",
        displayName: "Order of the Top N tiles",
        displayNameKey: "Chart_MultiplesOrder",
        description: "Reihenfolge der Kacheln bei Top N: nach Größe (Standard) oder wie in den Daten geliefert (Sortierung im Modell). Mit „wie in den Daten“ bleibt eine große Kachel an ihrer Stelle. Die Rest-Kachel steht immer hinter den Top N.",
        descriptionKey: "Desc_Chart_MultiplesOrder",
        items: multiplesOrderItems,
        value: multiplesOrderItems[0]
    });

    // 1.60 (1a, IBCS sheets 10F/10G): scatter tiles share their axes per row and column
    multiplesSharedAxes = new formattingSettings.ItemDropdown({
        name: "multiplesSharedAxes",
        displayName: "Axes of the tiles",
        displayNameKey: "Chart_MultiplesSharedAxes",
        description: "Nur Scatter mit Small Multiples: je Kachel eigene Achsenbeschriftung (Standard) oder gemeinsam je Zeile und Spalte. Gemeinsam: Y-Werte nur in der ersten Spalte, X-Werte nur in der untersten Kachel jeder Spalte, die Achsentitel einmal (Y oben links, X unten rechts). Alle Kacheln behalten dieselbe Plotgröße und denselben Maßstab.",
        descriptionKey: "Desc_Chart_MultiplesSharedAxes",
        items: multiplesSharedAxesItems,
        value: multiplesSharedAxesItems[0]
    });

    // 1.60 (1e, IBCS sheets 13C/13D): the Δ tag at the zero line instead of the panel title
    varianceTagAt = new formattingSettings.ItemDropdown({
        name: "varianceTagAt",
        displayName: "Variance tag",
        displayNameKey: "Chart_VarianceTagAt",
        description: "Säulen: wo die Kennung der Abweichungs-Panels steht (z. B. „ΔPL“, „ΔØ“): als Paneltitel oben links (Standard) oder rechts an der Nulllinie des Panels. Dafür bleibt rechts ein schmaler Rand frei, in allen Kacheln gleich.",
        descriptionKey: "Desc_Chart_VarianceTagAt",
        items: varianceTagAtItems,
        value: varianceTagAtItems[0]
    });

    multiplesTotalPos = new formattingSettings.ItemDropdown({
        name: "multiplesTotalPos",
        displayName: "Reference tile position",
        displayNameKey: "Chart_MultiplesTotalPos",
        description: "Wo die Bezugskachel (Σ bzw. Ø) steht: als erste Kachel (Standard) oder als letzte, unten rechts wie auf dem IBCS-Blatt 13A.",
        descriptionKey: "Desc_Chart_MultiplesTotalPos",
        items: multiplesTotalPosItems,
        value: multiplesTotalPosItems[0]
    });

    multiplesTotalShade = new formattingSettings.ToggleSwitch({
        name: "multiplesTotalShade",
        displayName: "Shade reference tile",
        displayNameKey: "Chart_MultiplesTotalShade",
        description: "Hinterlegt die Bezugskachel grau, damit sie sich von den Gruppen abhebt. Im Hochkontrast ein Rahmen statt der Fläche.",
        descriptionKey: "Desc_Chart_MultiplesTotalShade",
        value: false
    });

    multiplesTotalLabel = new formattingSettings.TextInput({
        name: "multiplesTotalLabel",
        displayName: "Reference tile label",
        displayNameKey: "Chart_MultiplesTotalLabel",
        description: "Eigener Titel der Bezugskachel, {n} steht für die Zahl der Gruppen, z. B. „Durchschnitt {n} Standorte“. Leer = „Σ Gesamt“ bzw. „Ø Durchschnitt (n)“.",
        descriptionKey: "Desc_Chart_MultiplesTotalLabel",
        placeholder: "Σ / Ø",
        value: ""
    });

    multiplesRestLabel = new formattingSettings.TextInput({
        name: "multiplesRestLabel",
        displayName: "Rest tile label",
        displayNameKey: "Chart_MultiplesRestLabel",
        description: "Eigener Titel der Rest-Kachel bei „Top N Kacheln“, {n} steht für die Zahl der zusammengefassten Gruppen, z. B. „{n} weitere kleine Standorte“. Leer = „Rest (n)“.",
        descriptionKey: "Desc_Chart_MultiplesRestLabel",
        placeholder: "Rest (n)",
        value: ""
    });

    // 1.55 (B13, IBCS sheet 13C): variance basis = average of all tiles
    multiplesBasis = new formattingSettings.ItemDropdown({
        name: "multiplesBasis",
        displayName: "Variance basis of the tiles",
        displayNameKey: "Chart_MultiplesBasis",
        description: "Szenario (Standard): jede Kachel vergleicht mit PY bzw. PL. „Durchschnitt aller Kacheln (Ø)“: jede Kachel vergleicht je Kategorie mit dem Durchschnitt aller Gruppen, ohne Hilfs-Measure (Panel „ΔØ“). Reine Planjahre vergleichen den Plan mit dem Durchschnitt der Pläne und erscheinen in Plan-Notation (umrandet). Die Bezugskachel zeigt keine Abweichung, die doppelte Abweichung ist aus. Nur Säulen, Balken und Linie ohne Stapel und ohne Brücke.",
        descriptionKey: "Desc_Chart_MultiplesBasis",
        items: multiplesBasisItems,
        value: multiplesBasisItems[0]
    });

    // 1.56 (B13 part 2, IBCS sheets 13C/13D): tiles with only their variance panel
    varianceOnly = new formattingSettings.ToggleSwitch({
        name: "varianceOnly",
        displayName: "Variance panel only",
        displayNameKey: "Chart_VarianceOnly",
        description: "Small Multiples mit Säulen oder Balken: jede Kachel zeigt nur ihr Abweichungs-Panel (ΔØ bzw. ΔPY/ΔPL, Balken oder Pins) auf einer gemeinsamen Δ-Skala, Kategorie- und Szenario-Beschriftung stehen unten. Die Bezugskachel (Σ bzw. Ø) behält ihre Säulen bzw. Balken, mit absolutem Δ im Maßstab der Δ-Skala; passen ihre Werte dort nicht hinein, steht der Verkleinerungsfaktor im Titel (z. B. ×0,5), nur mit Δ % skaliert sie für sich. Planjahre erscheinen in Plan-Notation (umrandet, blasse Füllung bzw. hohler Pin-Kopf). Kommentare, Hervorhebungsband, Differenzmarker, Jahressäule, „Erste Kachel groß“ und doppelte Abweichung entfallen in dieser Ansicht; eine benannte große Kachel (Große Kachel) bleibt auf derselben Δ-Skala. Kleine Kacheln fallen auf die normale Ansicht zurück. Rezept 13C: Basis Ø mit absoluter Abweichung, 13D: Basis Ø mit relativer Abweichung.",
        descriptionKey: "Desc_Chart_VarianceOnly",
        value: false
    });

    multiplesGroup = new formattingSettings.Group({
        name: "chartMultiples",
        displayName: "Small Multiples",
        displayNameKey: "Group_Multiples",
        slices: [this.multiplesTotal, this.multiplesTopN, this.multiplesOrder, this.multiplesColumns, this.multiplesSharedAxes,
            this.multiplesHero, this.multiplesHeroTile,
            this.multiplesSameScale, this.multiplesAgg, this.multiplesRestAgg, this.multiplesTotalPos,
            this.multiplesTotalShade, this.multiplesTotalLabel, this.multiplesRestLabel,
            this.multiplesBasis, this.varianceOnly]
    });

    bridgeOrientation = new formattingSettings.ItemDropdown({
        name: "bridgeOrientation",
        displayName: "Bridge orientation",
        displayNameKey: "Chart_BridgeOrientation",
        description: "Nur Kategorie-Brücke: „Balken (horizontal)\" zeigt die Kaskade zeilenweise wie bisher (Kategorien untereinander, Δ%-Pins rechts). „Säulen (vertikal)\" zeichnet sie als klassischen Säulen-Wasserfall — Basis-Anker (PY/PL) links, eine Treiber-Säule je Kategorie, AC-Anker und Überleitung rechts, Δ%-Pins oben. „Automatisch\" = bisheriges Verhalten (horizontal).",
        descriptionKey: "Desc_Chart_BridgeOrientation",
        items: bridgeOrientationItems,
        value: bridgeOrientationItems[0]
    });

    // 1.52.1: shortened anchors with a visible axis break, the steps of the bridge
    // keep one linear scale (IBCS UN 5.3) — integrated bridge, vertical category
    // bridge and waterfall
    bridgeBreak = new formattingSettings.ToggleSwitch({
        name: "bridgeBreak",
        displayName: "Shorten anchors (axis break)",
        displayNameKey: "Chart_BridgeBreak",
        description: "Integrierte Brücke, Kategorie-Brücke (Säulen) und Wasserfall: Die Summen-Anker (z. B. PY und AC+FC) werden mit sichtbarem Achsenbruch ⫽ gekürzt, damit die Brückenstufen in echter Höhe lesbar werden. Alle Stufen bleiben in einer Skala. Gekürzt wird nur, wenn alle Stände jenseits des Schnitts liegen — bei rein negativen Brücken (integrierte und Kategorie-Brücke) gespiegelt unter der Nulllinie, über Null hinweg nie. Standard: aus.",
        descriptionKey: "Desc_Chart_BridgeBreak",
        value: false
    });

    bridgeGroup = new formattingSettings.Group({
        name: "chartBridge",
        displayName: "Bridge",
        displayNameKey: "Group_Bridge",
        slices: [this.waterfallStyle, this.sortMode, this.sortByImpact, this.bridgeOrientation, this.bridgeBreak,
            this.bridgeSecondNet]
    });

    valueColumns = new formattingSettings.ItemDropdown({
        name: "valueColumns",
        displayName: "Value columns",
        displayNameKey: "Table_ValueCols",
        description: "Zusätzliche Zahlenspalten neben AC: die Varianzbasis (PY oder PL, je nach Abweichungsbasis) oder beide Referenzszenarien — für druck- und boardtaugliche Tabellen ohne Balken-Interpretation.",
        descriptionKey: "Desc_Table_ValueCols",
        items: valueColumnsItems,
        value: valueColumnsItems[0]
    });

    structureEdit = new formattingSettings.ToggleSwitch({
        name: "structureEdit",
        displayName: "Edit row structure (click)",
        displayNameKey: "Table_StructureEdit",
        description: "Bearbeitungsmodus: Klick auf eine Zeile öffnet ein kleines Menü mit „Invertieren“, „Ergebniszeile“ und „Aus Summen ausnehmen“ — die Ein-Klick-GuV ohne Datenmodell-Änderung. Die Wahl wird in den Listen unten persistiert; zum Berichten wieder ausschalten.",
        descriptionKey: "Desc_Table_StructureEdit",
        value: false
    });

    resultList = new formattingSettings.TextInput({
        name: "resultList",
        displayName: "Result rows",
        displayNameKey: "Table_ResultList",
        description: "Kommagetrennte Zeilennamen, die als Ergebniszeilen formatiert werden (fett, Trennlinie, vom Σ ausgenommen; im Wasserfall als Anker). Oder datengetrieben per Feld „Waterfall-Typ“ (Zeilentyp): Token „total“ — Feld und Liste ergänzen sich.",
        descriptionKey: "Desc_Table_ResultList",
        placeholder: "z. B. EBIT, Rohertrag",
        value: ""
    });

    skipList = new formattingSettings.TextInput({
        name: "skipList",
        displayName: "Skip rows (exclude from totals)",
        displayNameKey: "Table_SkipList",
        description: "Kommagetrennte Zeilennamen, die nicht in Σ-Zeile, Skalen und Wasserfall-Kaskade einfließen (z. B. nachrichtliche Positionen). Die Zeile bleibt sichtbar, wird aber dezent dargestellt. Oder datengetrieben per Feld „Waterfall-Typ“ (Zeilentyp): Token „exclude“ — Feld und Liste ergänzen sich.",
        descriptionKey: "Desc_Table_SkipList",
        placeholder: "z. B. Davon-Positionen",
        value: ""
    });

    hideList = new formattingSettings.TextInput({
        name: "hideList",
        displayName: "Hide rows",
        displayNameKey: "Table_HideList",
        description: "Kommagetrennte Zeilennamen, die nur ausgeblendet werden — Σ-Zeile, Skalen und Formeln rechnen weiter mit ihnen (anders als „Aus Summen ausnehmen“). Auch per Klick im Struktur-Modus setzbar. Oder datengetrieben per Feld „Waterfall-Typ“ (Zeilentyp): Token „hide“ — Feld und Liste ergänzen sich.",
        descriptionKey: "Desc_Table_HideList",
        placeholder: "z. B. Sonstige, Intern",
        value: ""
    });

    chartList = new formattingSettings.TextInput({
        name: "chartList",
        displayName: "Chart only these rows",
        displayNameKey: "Table_ChartList",
        description: "Kommagetrennte Zeilennamen: Wenn befüllt, zeigen nur diese Zeilen die Balken-/Pin-Grafiken — alle anderen bleiben reine Zahlenzeilen. Leer = Grafiken überall. Die Σ-Zeile behält ihre Grafik immer. Oder datengetrieben per Feld „Waterfall-Typ“ (Zeilentyp): Token „graphic“ — Feld und Liste ergänzen sich.",
        descriptionKey: "Desc_Table_ChartList",
        placeholder: "z. B. Umsatz, EBIT",
        value: ""
    });

    indentList = new formattingSettings.TextInput({
        name: "indentList",
        displayName: "Indent rows (davon)",
        displayNameKey: "Table_IndentList",
        description: "Kommagetrennte Zeilennamen, die als „davon:“-Positionen eingerückt und dezent dargestellt werden — ohne Hierarchie-Feld. Meist kombiniert mit „Aus Summen ausnehmen“. Oder datengetrieben per Feld „Waterfall-Typ“ (Zeilentyp): Token „davon“ — Feld und Liste ergänzen sich.",
        descriptionKey: "Desc_Table_IndentList",
        placeholder: "z. B. davon Export",
        value: ""
    });

    rowFormats = new formattingSettings.TextInput({
        name: "rowFormats",
        displayName: "Row number formats",
        displayNameKey: "Table_RowFormats",
        description: "Zahlenformat pro Zeile, mit Semikolon getrennt: „Marge = 0.0 %; Menge = #,0“. Prozent multipliziert mit 100; Werte erscheinen unskaliert (keine T€-Teilung) — für gemischte €-, %- und Stück-Zeilen.",
        descriptionKey: "Desc_Table_RowFormats",
        placeholder: "z. B. Marge = 0.0 %",
        value: ""
    });

    matrixCompare = new formattingSettings.ItemDropdown({
        name: "matrixCompare",
        displayName: "Matrix: column comparison",
        displayNameKey: "Table_MatrixCompare",
        description: "Vergleich innerhalb der Matrix-Spalten: „Δ vs. Vorspalte“ ersetzt das ΔBasis je Block durch die Veränderung zur vorherigen Spalte (Periodenvergleich Q2 vs. Q1, Mär vs. Feb …).",
        descriptionKey: "Desc_Table_MatrixCompare",
        items: matrixCompareItems,
        value: matrixCompareItems[0]
    });

    formulaRows = new formattingSettings.TextInput({
        name: "formulaRows",
        displayName: "Formula rows",
        displayNameKey: "Table_FormulaRows",
        description: "Berechnete Zeilen, mit Semikolon getrennt: „EBIT = Umsatz - Kosten“ ergänzt eine Summenzeile, „Marge = EBIT / Umsatz“ eine %-Zeile. Operanden sind Zeilennamen; Operatoren bitte mit Leerzeichen umgeben. Formelzeilen fließen nicht in die Σ-Zeile ein.",
        descriptionKey: "Desc_Table_FormulaRows",
        placeholder: "z. B. Marge = EBIT / Umsatz",
        value: ""
    });

    totalRowPosition = new formattingSettings.ItemDropdown({
        name: "totalRowPosition",
        displayName: "Total (Σ) row position",
        displayNameKey: "Table_TotalRowPos",
        description: "Wo die Σ-Gesamtzeile steht: „Unten“ (Standard, deutsche GuV-Lesart) unter allen Zeilen, „Oben“ direkt unter dem Kopf (angelehnt an IBCS). Bleibt beim Scrollen fixiert.",
        descriptionKey: "Desc_Table_TotalRowPos",
        items: totalRowPositionItems,
        value: totalRowPositionItems[0]
    });

    // 1.54 (backlog B01, IBCS sheets 04A–04C): the computed Σ row shows the scenario
    // legend with its sums instead of an AC·PY·PL bar and stays out of the bar scale
    tableTotalLegend = new formattingSettings.ToggleSwitch({
        name: "tableTotalLegend",
        displayName: "Σ row as scenario legend",
        displayNameKey: "Table_TotalLegend",
        description: "Die berechnete Σ-Zeile zeigt in der Balkenspalte die Szenario-Legende mit den Summen (■ AC, □ PL, grau PY) statt eines Balkens und zählt nicht zur Balkenskala: Die Zeilenbalken nutzen die volle Spaltenbreite. Δ-Balken und Δ%-Pin der Σ-Zeile bleiben. Wirkt nicht in der Matrix und nicht bei Summenzeilen aus den Daten. Standard aus.",
        descriptionKey: "Desc_Table_TotalLegend",
        value: false
    });

    zebraStripes = new formattingSettings.ToggleSwitch({
        name: "zebraStripes",
        displayName: "Zebra stripes",
        displayNameKey: "Table_ZebraStripes",
        description: "Legt jede zweite Datenzeile mit einem sehr dezenten Hintergrund an — leichtere Zeilenverfolgung in breiten Tabellen. Im Hochkontrast-Modus aus. Standard aus.",
        descriptionKey: "Desc_Table_ZebraStripes",
        value: false
    });

    rowDensity = new formattingSettings.ItemDropdown({
        name: "rowDensity",
        displayName: "Row density",
        displayNameKey: "Table_RowDensity",
        description: "Zeilenhöhe: „Kompakt“ für dichte Tabellen, „Normal“ (Standard) wie bisher, „Luftig“ für mehr Weißraum (Präsentation). Skaliert nur die Obergrenze; sehr hohe Visuals bleiben gedeckelt.",
        descriptionKey: "Desc_Table_RowDensity",
        items: rowDensityItems,
        value: rowDensityItems[1]
    });

    gridLines = new formattingSettings.ItemDropdown({
        name: "gridLines",
        displayName: "Grid lines",
        displayNameKey: "Table_GridLines",
        description: "Trennlinien-Stil: „Horizontal“ (Standard) nur Zeilenlinien wie bisher, „Keine“ für ein ruhiges Bild, „Horizontal + vertikal“ ergänzt dezente Spalten-/Blocktrenner.",
        descriptionKey: "Desc_Table_GridLines",
        items: gridLinesItems,
        value: gridLinesItems[0]
    });

    cellLayout = new formattingSettings.ItemDropdown({
        name: "cellLayout",
        displayName: "Matrix: cell layout",
        displayNameKey: "Table_CellLayout",
        description: "Nur Matrix: „Spalten“ (Standard) zeigt Wert und ΔBasis nebeneinander. „Zwei Zeilen“ setzt den Wert groß nach oben und die kleinere Δ-Zahl direkt darunter in dieselbe Zelle — die Matrix wird etwa halb so breit. Der Δ-Minibalken entfällt dabei; Referenzspalten (Werte-Spalten) bleiben als eigene Spalten neben dem Wert.",
        descriptionKey: "Desc_Table_CellLayout",
        items: cellLayoutItems,
        value: cellLayoutItems[0]
    });

    exportExpandAll = new formattingSettings.ToggleSwitch({
        name: "exportExpandAll",
        displayName: "Export: expand all levels",
        displayNameKey: "Chart_ExportExpandAll",
        description: "PDF-/PowerPoint-Export und Abo-Mails rendern Tabelle, Matrix und GuV-Statement mit allen Zeilen- und Spalten-Ebenen aufgeklappt — der Ausdruck zeigt alles, unabhängig vom Klapp-Zustand am Bildschirm. Aus = Export zeigt den aktuellen Zustand.",
        descriptionKey: "Desc_Chart_ExportExpandAll",
        value: true
    });

    autoExpandHierarchy = new formattingSettings.ToggleSwitch({
        name: "autoExpandHierarchy",
        displayName: "Auto-expand hierarchy",
        displayNameKey: "Chart_AutoExpand",
        description: "Liegen mehrere Felder in „Kategorie“, klappt das Visual die Drill-Hierarchie automatisch auf: der klickbare Zeilenbaum erscheint sofort beim Hineinziehen, ohne die Drill-Knöpfe im Visual-Kopf. Gilt für Tabelle und GuV, für gestapelte Balken mit Stapel-Blöcken und für die gestapelte Fläche mit Achsengruppen. Manuelles Hochklappen bleibt bestehen (nur ein Feld-Wechsel löst erneut aus). Standard an.",
        descriptionKey: "Desc_Chart_AutoExpand",
        value: true
    });

    tableGroup = new formattingSettings.Group({
        name: "chartTable",
        displayName: "Table",
        displayNameKey: "Group_Table",
        slices: [this.valueColumns, this.autoExpandHierarchy, this.structureEdit, this.resultList, this.skipList,
            this.hideList, this.chartList, this.indentList, this.rowFormats,
            this.matrixCompare, this.formulaRows, this.totalRowPosition, this.tableTotalLegend,
            this.zebraStripes, this.rowDensity, this.gridLines, this.cellLayout]
    });

    cardStatusBasis = new formattingSettings.ItemDropdown({
        name: "cardStatusBasis",
        displayName: "Status basis (stripe & background)",
        displayNameKey: "Cards_StatusBasis",
        description: "Wogegen Streifen und Hintergrund-Ampel bewerten: gegen die Abweichungsbasis (ΔPL bzw. ΔPY) oder gegen die gebundene Benchmark-Measure — für Monitoring gegen Zielwerte/Schwellen.",
        descriptionKey: "Desc_Cards_StatusBasis",
        items: cardBasisItems,
        value: cardBasisItems[0]
    });

    cardTint = new formattingSettings.ToggleSwitch({
        name: "cardTint",
        displayName: "Tint card background",
        displayNameKey: "Cards_Tint",
        description: "Färbt den Karten-Hintergrund dezent: leicht grün wenn besser, leicht rot wenn schlechter als die Status-Basis — neutral (unterhalb der Wesentlichkeit) bleibt ohne Farbe. Für Monitoring-Wände; im Hochkontrast-Modus aus.",
        descriptionKey: "Desc_Cards_Tint",
        value: false
    });

    cardTintStrength = new formattingSettings.NumUpDown({
        name: "cardTintStrength",
        displayName: "Tint intensity %",
        displayNameKey: "Cards_TintStrength",
        description: "Deckkraft der Hintergrund-Färbung in Prozent (4–40). Standard 12 — kräftiger für Kontrollraum-Monitore, dezenter für Board-Reports.",
        descriptionKey: "Desc_Cards_TintStrength",
        value: 12,
        options: {
            minValue: { type: 0 /* ValidatorType.Min */, value: 4 },
            maxValue: { type: 1 /* ValidatorType.Max */, value: 40 }
        }
    });

    cardBullet = new formattingSettings.ToggleSwitch({
        name: "cardBullet",
        displayName: "Bullet vs. benchmark",
        displayNameKey: "Cards_Bullet",
        description: "Kleines Bullet-Chart auf der Karte: AC-Balken auf hellem Band, Benchmark als Tick — unter der Zahl (Stapel-Layout) bzw. neben den Δ-Zeilen (flaches Layout). Braucht die Benchmark-Rolle.",
        descriptionKey: "Desc_Cards_Bullet",
        value: false
    });

    cardBulletZoom = new formattingSettings.ToggleSwitch({
        name: "cardBulletZoom",
        displayName: "Bullet: zoom to target range",
        displayNameKey: "Cards_BulletZoom",
        description: "Spreizt das Bullet auf den Bereich um AC und Benchmark statt bei Null zu starten — KPIs nahe am Ziel (97 vs. 99) werden unterscheidbar. Der Achsenbruch am linken Balkenende kennzeichnet die gekappte Skala.",
        descriptionKey: "Desc_Cards_BulletZoom",
        value: false
    });

    cardHighlight = new formattingSettings.ItemDropdown({
        name: "cardHighlight",
        displayName: "Highlight status",
        displayNameKey: "Cards_Highlight",
        description: "Welche Richtung farbig hervorgehoben wird: beide (Ampel), nur schlechte (Problem-Monitoring — Positives bleibt neutral) oder nur gute (Erfolgs-Board). Gilt für Streifen, Hintergrund, Δ-Zeilen und Bullet.",
        descriptionKey: "Desc_Cards_Highlight",
        items: cardHighlightItems,
        value: cardHighlightItems[0]
    });

    cardBars = new formattingSettings.ToggleSwitch({
        name: "cardBars",
        displayName: "Show mini bridge (AC/PY bars)",
        displayNameKey: "Cards_Bars",
        description: "Zeigt die kleine Balken-Brücke Basis → Δ → AC unten auf der Karte. Aus: reine Zahlen-Karte (großer Wert + Δ-Zeilen), ruhiger für dichte KPI-Wände.",
        descriptionKey: "Desc_Cards_Bars",
        value: true
    });

    cardSameScale = new formattingSettings.ToggleSwitch({
        name: "cardSameScale",
        displayName: "Same scale for all cards",
        displayNameKey: "Cards_SameScale",
        description: "Alle Mini-Brücken teilen einen Maßstab: gleiche Beträge ergeben gleich hohe Balken (angelehnt an IBCS: identische Skalen). Für Karten derselben Kennzahl je Kategorie (z. B. Umsatz je Kanal). Aus: jede Karte skaliert für sich, nötig bei Karten mit verschiedenen Einheiten.",
        descriptionKey: "Desc_Cards_SameScale",
        value: false
    });

    cardTrendChart = new formattingSettings.ItemDropdown({
        name: "cardTrendChart",
        displayName: "Trend mini chart",
        displayNameKey: "Cards_TrendChart",
        description: "Nur mit gebundenem „Trend (Zeit)\"-Feld: zeigt die Zeitreihe je Karte unten auf der Karte — als Sparkline (AC-Linie, PY dünn grau dahinter, letzter Punkt markiert und beschriftet, FC gestrichelt) oder als Mini-Säulen (negative unter der Nulllinie, letzte Säule hervorgehoben, FC schraffiert). Ersetzt dann die Mini-Brücke; das Bullet bleibt unabhängig schaltbar. Skala je Karte (Karten haben verschiedene Einheiten), Säulen nullbasiert. „Aus\" = Mini-Brücke wie bisher.",
        descriptionKey: "Desc_Cards_TrendChart",
        items: cardTrendChartItems,
        value: cardTrendChartItems[1]
    });

    cardTrendValue = new formattingSettings.ItemDropdown({
        name: "cardTrendValue",
        displayName: "Card value with trend",
        displayNameKey: "Cards_TrendValue",
        description: "Nur mit gebundenem „Trend (Zeit)\"-Feld: welche Zahl die Karte groß zeigt. „Letzter Wert\" (Standard) = letzte Periode mit Ist-Wert — der aktuelle Stand; PY/PL/FC/BM stammen aus derselben Periode, damit Δ und Status zusammenpassen. „Summe\" = Summe über alle Perioden (z. B. YTD-Umsatz), PY/PL/FC/BM ebenfalls summiert. Für Quoten/Bestände „Letzter Wert\" wählen.",
        descriptionKey: "Desc_Cards_TrendValue",
        items: cardTrendValueItems,
        value: cardTrendValueItems[0]
    });

    cardRefValues = new formattingSettings.ItemDropdown({
        name: "cardRefValues",
        displayName: "Show reference values",
        displayNameKey: "Cards_RefValues",
        description: "Zeigt neben der Abweichung auch den Referenzwert selbst auf der Karte: „Basiswert“ blendet die Vergleichsbasis ein (VJ bzw. Plan), „Alle gebundenen Szenarien“ zusätzlich die übrigen gebundenen Measures (VJ, Plan, Prognose, Benchmark). Bei knapper Kachelhöhe entfallen die unteren Zeilen.",
        descriptionKey: "Desc_Cards_RefValues",
        items: cardRefValueItems,
        value: cardRefValueItems[0]
    });

    cardSort = new formattingSettings.ItemDropdown({
        name: "cardSort",
        displayName: "Sort by deviation",
        displayNameKey: "Cards_Sort",
        description: "Ordnet die Karten nach der farbrelevanten Abweichung (Benchmark bzw. ΔPL/ΔPY, je nach Status-Basis): größte Abweichung oben-links — für maximalen Fokus. „Datenreihenfolge“ lässt sie wie im Modell.",
        descriptionKey: "Desc_Cards_Sort",
        items: cardSortItems,
        value: cardSortItems[0]
    });

    cardsGroup = new formattingSettings.Group({
        name: "chartCards",
        displayName: "KPI cards",
        displayNameKey: "Group_Cards",
        slices: [this.cardStatusBasis, this.cardHighlight, this.cardRefValues, this.cardSort,
            this.cardBars, this.cardSameScale, this.cardTrendChart, this.cardTrendValue, this.cardTint,
            this.cardTintStrength, this.cardBullet, this.cardBulletZoom]
    });

    scatterQuadrant = new formattingSettings.ItemDropdown({
        name: "scatterQuadrant",
        displayName: "Quadrant lines",
        displayNameKey: "Chart_ScatterQuadrant",
        description: "Scatter: gestrichelte Mittellinien teilen die Punktwolke in vier Quadranten — beim Mittelwert (Ø, Standard) oder Median von X und Y. Eine Referenzlinie (Skala-Karte: Y-Wert bzw. X-Wert) ersetzt die jeweilige Mittellinie. Aus = keine Quadranten.",
        descriptionKey: "Desc_Chart_ScatterQuadrant",
        items: scatterQuadrantItems,
        value: scatterQuadrantItems[1]
    });

    scatterColorBy = new formattingSettings.ItemDropdown({
        name: "scatterColorBy",
        displayName: "Point color",
        displayNameKey: "Chart_ScatterColorBy",
        description: "Scatter: „Einfarbig\" zeigt alle Punkte in der AC-Farbe (Standard). „Status\" färbt nach der Abweichung zur Vergleichsbasis (ΔPY/ΔPL): gut/schlecht in den Varianzfarben, unter der Wesentlichkeits-Schwelle oder ohne Basis grau. Invert-Einstellungen wirken. „Nach Gruppe/Serie“ färbt nach dem Feld „Serie“ (sonst nach Small Multiples) in einer gedeckten Palette mit einzeiliger Legende oben; in Small-Multiples-Kacheln nur nach „Serie“ (ohne Serie einfarbig). Ab der 7. Gruppe grau.",
        descriptionKey: "Desc_Chart_ScatterColorBy",
        items: scatterColorByItems,
        value: scatterColorByItems[0]
    });

    // Scatter v3: Form je Gruppe — nur bei Punktfarbe „Nach Gruppe/Serie" sichtbar
    scatterShapes = new formattingSettings.ToggleSwitch({
        name: "scatterShapes",
        displayName: "Shape per group",
        displayNameKey: "Chart_ScatterShapes",
        description: "Nur bei Punktfarbe „Nach Gruppe/Serie\": jede Gruppe bekommt zusätzlich eine eigene Form (Kreis · Quadrat · Dreieck · Raute, dann von vorn) — lesbar im Schwarzweiß-Druck und bei Farbfehlsicht; die Legende zeigt die Formen mit. Wirkt auch im Hochkontrast-Modus.",
        descriptionKey: "Desc_Chart_ScatterShapes",
        value: false
    });

    // Scatter v3: PY→AC-Bewegungspfeile — nur mit gebundenem PY sichtbar
    scatterArrows = new formattingSettings.ToggleSwitch({
        name: "scatterArrows",
        displayName: "Movement arrows PY → AC",
        displayNameKey: "Chart_ScatterArrows",
        description: "Nur mit Vorjahr (PY): jeder Punkt bekommt einen dünnen Pfeil vom kleinen grauen PY-Punkt zur AC-Position. Y = PY-Wert; X bleibt gleich, außer das Feld „X-Achse VJ (Scatter)\" ist gebunden — dann volle 2D-Bewegung. Die Achsen schließen die PY-Positionen mit ein.",
        descriptionKey: "Desc_Chart_ScatterArrows",
        value: false
    });

    // Scatter v3: Trendlinie (lineare Regression, bei Small Multiples je Kachel)
    scatterTrend = new formattingSettings.ItemDropdown({
        name: "scatterTrend",
        displayName: "Trend line",
        displayNameKey: "Chart_ScatterTrend",
        description: "Lineare Regression über die sichtbaren Punkte (bei Small Multiples je Kachel) als dünne gepunktete Linie über die Plotbreite. Bei Log-Achsen im logarithmischen Raum gerechnet (Gerade bleibt gerade). Mindestens 3 Punkte.",
        descriptionKey: "Desc_Chart_ScatterTrend",
        items: scatterTrendItems,
        value: scatterTrendItems[0]
    });

    scatterTrendR2 = new formattingSettings.ToggleSwitch({
        name: "scatterTrendR2",
        displayName: "Show R²",
        displayNameKey: "Chart_ScatterTrendR2",
        description: "Beschriftet das Ende der Trendlinie mit dem Bestimmtheitsmaß („R² = 0,87\").",
        descriptionKey: "Desc_Chart_ScatterTrendR2",
        value: false
    });

    // Scatter v3: Größen-Legende — nur mit gebundener Blasengröße sichtbar (Default an)
    scatterSizeLegend = new formattingSettings.ToggleSwitch({
        name: "scatterSizeLegend",
        displayName: "Size legend",
        displayNameKey: "Chart_ScatterSizeLegend",
        description: "Nur mit gebundener Blasengröße: drei Referenzkreise (klein · mittel · groß, auf runde Werte gerundet) kompakt in einer freien Ecke des Plots. Bei Small Multiples einmal in der ersten Kachel.",
        descriptionKey: "Desc_Chart_ScatterSizeLegend",
        value: true
    });

    // 1.55 (B12, Blätter 10A/10B/10D): Portfolio-Blasen. Alle Schalter stehen im
    // Standard auf dem bisherigen Verhalten (aus, 0 = automatisch, 55 %, Palette).
    scatterValueLabels = new formattingSettings.ToggleSwitch({
        name: "scatterValueLabels",
        displayName: "Bubble size value",
        displayNameKey: "Chart_ScatterValueLabels",
        description: "Nur mit gebundener Blasengröße: schreibt den Wert der Blasengröße in die Blase (Schrift hell auf dunkler Blase, dunkel auf heller). Passt die Zahl nicht hinein, steht sie hinter dem Namen. Die Namen stehen dann bevorzugt über der Blase. Die Einheit steht im Titel.",
        descriptionKey: "Desc_Chart_ScatterValueLabels",
        value: false
    });

    scatterMaxRadius = new formattingSettings.NumUpDown({
        name: "scatterMaxRadius",
        displayName: "Max. bubble radius (px)",
        displayNameKey: "Chart_ScatterMaxRadius",
        description: "Nur mit gebundener Blasengröße: Radius der größten Blase in Pixeln (bei Schrift-Presets mitskaliert). 0 = automatisch (höchstens 22 px). Größere Werte für Portfolio-Matrizen mit wenigen Einheiten; der Radius ist auf ein Fünftel der kleineren Plotkante gedeckelt (Plothöhe oder 0,8 × Breite). Große Blasen dürfen über den Achsenrand hinausragen, bleiben aber im Visual. Mit Gesamtblase gilt der Radius für die größte Einzelblase, die Gesamtblase wird größer (höchstens 40 % der kürzeren Plotkante).",
        descriptionKey: "Desc_Chart_ScatterMaxRadius",
        value: 0,
        options: {
            minValue: { type: 0 /* ValidatorType.Min */, value: 0 },
            maxValue: { type: 1 /* ValidatorType.Max */, value: 200 }
        }
    });

    scatterBubbleOpacity = new formattingSettings.NumUpDown({
        name: "scatterBubbleOpacity",
        displayName: "Bubble opacity %",
        displayNameKey: "Chart_ScatterBubbleOpacity",
        description: "Nur mit gebundener Blasengröße: Deckkraft der Blasen in Prozent (10 bis 100). Standard 55, damit Überlappungen lesbar bleiben; 100 = deckend wie im Portfolio-Blatt 10A.",
        descriptionKey: "Desc_Chart_ScatterBubbleOpacity",
        value: 55,
        options: {
            minValue: { type: 0 /* ValidatorType.Min */, value: 10 },
            maxValue: { type: 1 /* ValidatorType.Max */, value: 100 }
        }
    });

    scatterEmphFill = new formattingSettings.ToggleSwitch({
        name: "scatterEmphFill",
        displayName: "Highlight as color",
        displayNameKey: "Chart_ScatterEmphFill",
        description: "Hervorgehobene Punkte (Liste „Kategorien hervorheben“ bzw. Token emphasize) bekommen die Hervorhebungsfarbe als Füllung statt eines Rings, etwa für Zukäufe. Im Hochkontrast-Modus bleibt die Füllung in Vordergrundfarbe.",
        descriptionKey: "Desc_Chart_ScatterEmphFill",
        value: false
    });

    scatterEmphColor = new formattingSettings.ColorPicker({
        name: "scatterEmphColor",
        displayName: "Highlight color",
        displayNameKey: "Chart_ScatterEmphColor",
        description: "Füllfarbe der hervorgehobenen Punkte, wenn „Hervorhebung als Farbe“ an ist.",
        descriptionKey: "Desc_Chart_ScatterEmphColor",
        value: { value: "#0064FF" }
    });

    scatterEmphLabel = new formattingSettings.TextInput({
        name: "scatterEmphLabel",
        displayName: "Highlight legend text",
        displayNameKey: "Chart_ScatterEmphLabel",
        description: "Legendeneintrag für die Hervorhebungsfarbe (z. B. „Zukäufe 12/25“). Leer = kein Eintrag.",
        descriptionKey: "Desc_Chart_ScatterEmphLabel",
        placeholder: "",
        value: ""
    });

    // Gruppenfarben: Standard = bisherige Palette. Ein Wert, der vom hellen Standard
    // abweicht, gilt in hellem und dunklem Modus; Standardwerte folgen dem Modus.
    scatterGroupColor1 = new formattingSettings.ColorPicker({
        name: "scatterGroupColor1", displayName: "Group color 1", displayNameKey: "Chart_ScatterGroupColor1",
        description: "Nur bei Punktfarbe „Nach Gruppe/Serie“: Farbe der Gruppe in dieser Position (Reihenfolge des ersten Auftretens). Der Standard ist die gedeckte Palette; ab der 7. Gruppe grau. Ein geänderter Wert gilt auch im dunklen Modus.",
        descriptionKey: "Desc_Chart_ScatterGroupColor", value: { value: "#404040" }
    });
    scatterGroupColor2 = new formattingSettings.ColorPicker({
        name: "scatterGroupColor2", displayName: "Group color 2", displayNameKey: "Chart_ScatterGroupColor2",
        description: "Nur bei Punktfarbe „Nach Gruppe/Serie“: Farbe der Gruppe in dieser Position (Reihenfolge des ersten Auftretens). Der Standard ist die gedeckte Palette; ab der 7. Gruppe grau. Ein geänderter Wert gilt auch im dunklen Modus.",
        descriptionKey: "Desc_Chart_ScatterGroupColor", value: { value: "#3D78B2" }
    });
    scatterGroupColor3 = new formattingSettings.ColorPicker({
        name: "scatterGroupColor3", displayName: "Group color 3", displayNameKey: "Chart_ScatterGroupColor3",
        description: "Nur bei Punktfarbe „Nach Gruppe/Serie“: Farbe der Gruppe in dieser Position (Reihenfolge des ersten Auftretens). Der Standard ist die gedeckte Palette; ab der 7. Gruppe grau. Ein geänderter Wert gilt auch im dunklen Modus.",
        descriptionKey: "Desc_Chart_ScatterGroupColor", value: { value: "#B0702A" }
    });
    scatterGroupColor4 = new formattingSettings.ColorPicker({
        name: "scatterGroupColor4", displayName: "Group color 4", displayNameKey: "Chart_ScatterGroupColor4",
        description: "Nur bei Punktfarbe „Nach Gruppe/Serie“: Farbe der Gruppe in dieser Position (Reihenfolge des ersten Auftretens). Der Standard ist die gedeckte Palette; ab der 7. Gruppe grau. Ein geänderter Wert gilt auch im dunklen Modus.",
        descriptionKey: "Desc_Chart_ScatterGroupColor", value: { value: "#93B5D8" }
    });
    scatterGroupColor5 = new formattingSettings.ColorPicker({
        name: "scatterGroupColor5", displayName: "Group color 5", displayNameKey: "Chart_ScatterGroupColor5",
        description: "Nur bei Punktfarbe „Nach Gruppe/Serie“: Farbe der Gruppe in dieser Position (Reihenfolge des ersten Auftretens). Der Standard ist die gedeckte Palette; ab der 7. Gruppe grau. Ein geänderter Wert gilt auch im dunklen Modus.",
        descriptionKey: "Desc_Chart_ScatterGroupColor", value: { value: "#C2B04E" }
    });
    scatterGroupColor6 = new formattingSettings.ColorPicker({
        name: "scatterGroupColor6", displayName: "Group color 6", displayNameKey: "Chart_ScatterGroupColor6",
        description: "Nur bei Punktfarbe „Nach Gruppe/Serie“: Farbe der Gruppe in dieser Position (Reihenfolge des ersten Auftretens). Der Standard ist die gedeckte Palette; ab der 7. Gruppe grau. Ein geänderter Wert gilt auch im dunklen Modus.",
        descriptionKey: "Desc_Chart_ScatterGroupColor", value: { value: "#9F5989" }
    });

    // Scatter v3: Quadranten-Beschriftung (leer = aus) — nur bei aktiven Quadranten
    scatterQuadLabelTR = new formattingSettings.TextInput({
        name: "scatterQuadLabelTR",
        displayName: "Quadrant label top right",
        displayNameKey: "Chart_ScatterQuadLabelTR",
        description: "Dezente Beschriftung der Quadranten-Ecke (z. B. „Stars\" oben rechts). Leer = aus. Nur bei aktiven Quadranten-Linien; weicht Punkten nach Möglichkeit aus.",
        descriptionKey: "Desc_Chart_ScatterQuadLabel",
        placeholder: "",
        value: ""
    });

    scatterQuadLabelTL = new formattingSettings.TextInput({
        name: "scatterQuadLabelTL",
        displayName: "Quadrant label top left",
        displayNameKey: "Chart_ScatterQuadLabelTL",
        description: "Dezente Beschriftung der Quadranten-Ecke. Leer = aus. Nur bei aktiven Quadranten-Linien; weicht Punkten nach Möglichkeit aus.",
        descriptionKey: "Desc_Chart_ScatterQuadLabel",
        placeholder: "",
        value: ""
    });

    scatterQuadLabelBL = new formattingSettings.TextInput({
        name: "scatterQuadLabelBL",
        displayName: "Quadrant label bottom left",
        displayNameKey: "Chart_ScatterQuadLabelBL",
        description: "Dezente Beschriftung der Quadranten-Ecke. Leer = aus. Nur bei aktiven Quadranten-Linien; weicht Punkten nach Möglichkeit aus.",
        descriptionKey: "Desc_Chart_ScatterQuadLabel",
        placeholder: "",
        value: ""
    });

    scatterQuadLabelBR = new formattingSettings.TextInput({
        name: "scatterQuadLabelBR",
        displayName: "Quadrant label bottom right",
        displayNameKey: "Chart_ScatterQuadLabelBR",
        description: "Dezente Beschriftung der Quadranten-Ecke. Leer = aus. Nur bei aktiven Quadranten-Linien; weicht Punkten nach Möglichkeit aus.",
        descriptionKey: "Desc_Chart_ScatterQuadLabel",
        placeholder: "",
        value: ""
    });

    // Scatter v3: Play-Button (Rosling-Animation) — Laufzustand wird NICHT persistiert
    scatterPlay = new formattingSettings.ToggleSwitch({
        name: "scatterPlay",
        displayName: "Play button (animation)",
        displayNameKey: "Chart_ScatterPlay",
        description: "Blendet einen ▶-Button ein (Rosling-Modus): die Kategorie wird zur Zeitachse — je Periode ein Bild, die Punkte (je Wert des Felds „Serie\") gleiten von Periode zu Periode, die Periode steht groß im Hintergrund. Achsen bleiben fix (Gesamtbereich aller Perioden). Ohne Abspielen zeigt der Chart die letzte Periode. Der Ablauf wird nicht gespeichert; Klick auf die Hintergrund-Periode = zurück zum Anfang. Aus = kein Button, normaler Scatter.",
        descriptionKey: "Desc_Chart_ScatterPlay",
        value: false
    });

    // 1.57 (backlog B18, IBCS-Blätter 07D/07E): Zeitpfad je Einheit. Kategorie = Periode
    // (Reihenfolge wie geliefert), Feld „Stack-Serie“ = Einheit. Alles im Standard aus.
    scatterPath = new formattingSettings.ItemDropdown({
        name: "scatterPath",
        displayName: "Time path",
        displayNameKey: "Chart_ScatterPath",
        description: "Verbindet je Einheit (Feld „Stack-Serie“, ohne Serie ein einziger Pfad) die Punkte in der Reihenfolge der Kategorie, die hier die Periode ist (z. B. Jahre 2017 bis 2025), mit einer dünnen Linie in der Farbe der Einheit, wie in den IBCS-Blättern 07D und 07E. Der Name der Einheit steht am Endpunkt, die Legende entfällt. Fehlt X oder Y in einer Periode, bricht der Pfad dort; Prognose-Perioden sind gestrichelt und hohl. Schaltet die Bewegungspfeile und die Vorjahres-Blasen ab. Mit Play-Button wächst der Pfad bis zur gezeigten Periode. Standard aus.",
        descriptionKey: "Desc_Chart_ScatterPath",
        items: scatterPathItems,
        value: scatterPathItems[0]
    });

    scatterPathLabels = new formattingSettings.ItemDropdown({
        name: "scatterPathLabels",
        displayName: "Period labels",
        displayNameKey: "Chart_ScatterPathLabels",
        description: "Zeitpfad: Periodenlabels an den Punkten (Jahreszahlen werden zu „'17“ verkürzt). Auto beschriftet Start und Ende und die übrigen Perioden, wo Platz ist; Start und Ende nur diese beiden; alle jede Periode (Überlappung möglich); aus keine. Ist „Datenbeschriftungen anzeigen“ aus, entfallen die Periodenlabels ebenfalls (die Namen am Endpunkt bleiben). Standard Auto.",
        descriptionKey: "Desc_Chart_ScatterPathLabels",
        items: scatterPathLabelsItems,
        value: scatterPathLabelsItems[0]
    });

    scatterPathArrow = new formattingSettings.ToggleSwitch({
        name: "scatterPathArrow",
        displayName: "Arrow at path end",
        displayNameKey: "Chart_ScatterPathArrow",
        description: "Zeitpfad: Pfeilspitze am letzten Segment jeder Einheit, zeigt die Richtung der jüngsten Bewegung. Die IBCS-Blätter zeichnen ohne. Standard aus.",
        descriptionKey: "Desc_Chart_ScatterPathArrow",
        value: false
    });

    scatterPathDelta = new formattingSettings.ToggleSwitch({
        name: "scatterPathDelta",
        displayName: "Start-to-end deltas",
        displayNameKey: "Chart_ScatterPathDelta",
        description: "Zeitpfad: für die hervorgehobenen Einheiten (Liste „Kategorien hervorheben“) dünne Hilfslinien vom ersten und letzten Punkt zu den Achsen, Δ X als Pfeil unter der X-Achse und Δ Y als Pfeil rechts neben dem Plot, Δ Y in Gut- bzw. Schlecht-Farbe (Invert wirkt), Δ X neutral. Standard aus.",
        descriptionKey: "Desc_Chart_ScatterPathDelta",
        value: false
    });

    scatterPathDeltaXColor = new formattingSettings.ItemDropdown({
        name: "scatterPathDeltaXColor",
        displayName: "Color of Δ X",
        displayNameKey: "Chart_ScatterPathDeltaXColor",
        description: "Zeitpfad mit Start-Ende-Abweichungen: Farbe von Pfeil und Zahl Δ X unter der X-Achse. Neutral in Tinte (Standard) oder in der Hervorhebungsfarbe des Scatters, wie im IBCS-Blatt 07D. Im Hochkontrast immer Tinte.",
        descriptionKey: "Desc_Chart_ScatterPathDeltaXColor",
        items: scatterPathDeltaXColorItems,
        value: scatterPathDeltaXColorItems[0]
    });

    // 1.57 (backlog B19, IBCS-Blätter 10E/10G): Blasen mit Kreissegment (Rolle
    // bubbleShare) und Gesamtblase je Kachel. Alles im Standard ohne Wirkung.
    scatterShareAs = new formattingSettings.ItemDropdown({
        name: "scatterShareAs",
        displayName: "Bubble share as",
        displayNameKey: "Chart_ScatterShareAs",
        description: "Nur mit gebundenem Feld „Blasenanteil“: Wert = Teil in der Einheit der Blasengröße (Anteil = Teil ÷ Größe, z. B. 23 von 199), Quote = Anteil 0 bis 1. Der Anteil wird als Kreissegment ab 12 Uhr im Uhrzeigersinn in Vollfarbe auf der hellen Blase gezeichnet. Standard Wert.",
        descriptionKey: "Desc_Chart_ScatterShareAs",
        items: scatterShareAsItems,
        value: scatterShareAsItems[0]
    });

    scatterTotalBubble = new formattingSettings.ToggleSwitch({
        name: "scatterTotalBubble",
        displayName: "Total bubble",
        displayNameKey: "Chart_ScatterTotalBubble",
        description: "Nur mit gebundener Blasengröße: eine Gesamtblase je Kachel bzw. je Diagramm, Fläche = Summe der Blasen, Lage = größengewichtetes Mittel von X und Y, Kreissegment = Summe der Anteile (Feld „Blasenanteil“). Erst ab zwei Blasen in der Kachel. Kreis und Segment liegen hinter allen Blasen, Summe und Teil darüber; sie ist nicht auswählbar und rechnet immer über alle sichtbaren Blasen, auch bei Auswahl. Der Radius der Einzelblasen bleibt, die Gesamtblase wächst darüber hinaus (höchstens 40 % der kürzeren Plotkante). Nicht im Play-Modus und nicht auf dem Zeitpfad. Wie in den IBCS-Blättern 10E und 10G. Standard aus.",
        descriptionKey: "Desc_Chart_ScatterTotalBubble",
        value: false
    });

    // 1.60 (1b, IBCS sheet 10E): the total bubble in front of the bubbles, translucent
    scatterTotalLayer = new formattingSettings.ItemDropdown({
        name: "scatterTotalLayer",
        displayName: "Total bubble layer",
        displayNameKey: "Chart_ScatterTotalLayer",
        description: "Gesamtblase hinter den Blasen (Standard) oder halbtransparent davor, wie im IBCS-Blatt 10E. Davor nimmt nur ihr Umriss Klicks und Tooltips an, die Blasen darunter bleiben bedienbar.",
        descriptionKey: "Desc_Chart_ScatterTotalLayer",
        items: scatterTotalLayerItems,
        value: scatterTotalLayerItems[0]
    });

    scatterTotalColor = new formattingSettings.ColorPicker({
        name: "scatterTotalColor",
        displayName: "Total bubble color",
        displayNameKey: "Chart_ScatterTotalColor",
        description: "Umriss, Kreissegment und Schrift der Gesamtblase. Standard Dunkelgrau; das Blatt zeichnet Rot, das in ChartKitchen sonst für ungünstige Abweichungen steht.",
        descriptionKey: "Desc_Chart_ScatterTotalColor",
        value: { value: "#404040" }
    });

    // 1.58 (Welle 1): the grey type title "Scatter · AC × X" and the scenario tag "(AC)"
    // at the Y axis title. Both default off: on a variance scatter (C18, X = ΔPY %,
    // Y = ΔPL % as measures) "(AC)" is wrong, and the type title only names the chart type
    scatterTypeTitle = new formattingSettings.ToggleSwitch({
        name: "scatterTypeTitle",
        displayName: "Chart type in the panel title",
        displayNameKey: "Chart_ScatterTypeTitle",
        description: "Scatter und Bubble: der graue Paneltitel beginnt mit „Scatter · AC × X-Name“. Die übrigen Teile (○ Blasengröße, Farbe = Δ, Punkte außerhalb der Achsen) bleiben immer. Standard aus.",
        descriptionKey: "Desc_Chart_ScatterTypeTitle",
        value: false
    });

    scatterScenarioTag = new formattingSettings.ToggleSwitch({
        name: "scatterScenarioTag",
        displayName: "Scenario at the Y axis title",
        displayNameKey: "Chart_ScatterScenarioTag",
        description: "Scatter und Bubble: hängt das Szenario-Kürzel an den Titel der Y-Achse („Umsatz (AC)“) und an den automatischen Diagrammtitel („Umsatz · AC“). Falsch, wenn die Achse eine Abweichung zeigt (ΔPL % als Measure); ohne Measure-Namen steht das Kürzel an der Y-Achse weiterhin allein. Standard aus.",
        descriptionKey: "Desc_Chart_ScatterScenarioTag",
        value: false
    });

    // eigene Modus-Gruppe wie Brücke/Tabelle/KPI-Karten — nur im Scatter sichtbar.
    // Reihenfolge nach Wichtigkeit: Quadranten → Färbung → Formen → Pfeile →
    // Trend (+R²) → Größen-Legende → Quadranten-Labels → Play
    scatterGroup = new formattingSettings.Group({
        name: "chartScatter",
        displayName: "Scatter / bubble",
        displayNameKey: "Group_Scatter",
        slices: [this.scatterQuadrant, this.scatterColorBy, this.scatterShapes,
            this.scatterArrows, this.scatterTrend, this.scatterTrendR2,
            this.scatterTypeTitle, this.scatterScenarioTag,
            this.scatterSizeLegend, this.scatterValueLabels, this.scatterMaxRadius,
            this.scatterBubbleOpacity, this.scatterShareAs, this.scatterTotalBubble, this.scatterTotalLayer, this.scatterTotalColor,
            this.scatterEmphFill, this.scatterEmphColor, this.scatterEmphLabel,
            this.scatterGroupColor1, this.scatterGroupColor2, this.scatterGroupColor3,
            this.scatterGroupColor4, this.scatterGroupColor5, this.scatterGroupColor6,
            this.scatterQuadLabelTR, this.scatterQuadLabelTL,
            this.scatterQuadLabelBL, this.scatterQuadLabelBR, this.scatterPath, this.scatterPathLabels,
            this.scatterPathArrow, this.scatterPathDelta, this.scatterPathDeltaXColor, this.scatterPlay]
    });

    // UX-5 (AUDIT-2026-10-UX §1.5): die Mega-Gruppen „Layout"/„Analyse" aufgabenorientiert
    // neu geschnitten. Gruppen sind reine Anzeige — die Slices wechseln nur die Gruppe
    // INNERHALB der Chart-Karte, Objekt- und Property-Namen bleiben unverändert.
    // Erst hier deklariert, weil Feld-Initialisierer in Reihenfolge laufen und die
    // Gruppen auf Slices aus allen Abschnitten (u. a. exportExpandAll) zeigen.
    chartTypeGroup = new formattingSettings.Group({
        name: "chartType",
        displayName: "Chart type",
        displayNameKey: "Group_ChartType",
        slices: [this.template, this.orientation, this.smartStart]
    });

    varianceGroup = new formattingSettings.Group({
        name: "chartVariance",
        displayName: "Comparison & variance",
        displayNameKey: "Group_Variance",
        slices: [this.comparisonMode, this.showAbsoluteVariance, this.showRelativeVariance,
            this.dualVariance, this.pyTriangle, this.invert, this.invertList, this.neutralList,
            this.materialityAbs, this.materialityPct, this.exceptionOnly]
    });

    dataTimeGroup = new formattingSettings.Group({
        name: "chartDataTime",
        displayName: "Data & time",
        displayNameKey: "Group_DataTime",
        slices: [this.cumulative, this.cumulativeKind, this.fiscalStart, this.timeAggregation, this.acFcSplit,
            this.topN, this.showTotal, this.yearColumn, this.yearColumnLabel, this.yearComment, this.hideBlankCat, this.movingAverage,
            this.highlight, this.highlightStyle, this.highlightTarget, this.diffMarkers, this.groupEvery]
    });

    // End-User-Bedienung im Bericht als EINE Familie (In-Chart-Buttons, YTD-Chip,
    // Vergleich per Klick) — vorher über Brücke und Analyse verstreut
    interactionGroup = new formattingSettings.Group({
        name: "chartInteraction",
        displayName: "Interaction in the report",
        displayNameKey: "Group_Interaction",
        slices: [this.chartButtons, this.cumulativeButton, this.compareClick, this.chipMenu]
    });

    // 1.52.1: series names of stacked columns/bars right at the stack (IBCS) instead
    // of a key above the chart; falls back to the key when they do not fit
    stackLegendDirect = new formattingSettings.ToggleSwitch({
        name: "stackLegendDirect",
        displayName: "Stack legend at the stack",
        displayNameKey: "Chart_StackLegendDirect",
        description: "Gestapelte Säulen und Balken: Die Seriennamen stehen direkt am Stapel (Säulen: rechts neben der letzten Säule, Balken: über dem ersten Balken) statt als Schlüssel oben. Passen sie nicht, bleibt der Schlüssel. Aus = immer Schlüssel oben.",
        descriptionKey: "Desc_Chart_StackLegendDirect",
        value: true
    });

    // 1.54 (B05): scenario labels at the columns (AC under the first actual month,
    // FC under the first forecast month, AC/FC at the year column segments)
    // 1.55 (B10, IBCS sheets 01D, 01E, 02B to 02E): stack structure
    stackNormalize = new formattingSettings.ItemDropdown({
        name: "stackNormalize",
        displayName: "Stack scale",
        displayNameKey: "Chart_StackNormalize",
        description: "Gestapelte Säulen und Balken: Werte oder 100 % je Kategorie (Anteile der Serien, Marke „100 %“). Bei 100 % zeigt ein Balkendiagramm rechts die absoluten Summen auf eigener Skala, solange „Summen-Kopfzeile (Σ)“ an ist. Enthält eine Zelle einen negativen Wert, bleibt es bei Werten.",
        descriptionKey: "Desc_Chart_StackNormalize",
        items: stackNormalizeItems,
        value: stackNormalizeItems[0]
    });

    // 1.57 (B20, IBCS sheet 02F): Marimekko — row thickness by the row total
    stackThickness = new formattingSettings.ItemDropdown({
        name: "stackThickness",
        displayName: "Row thickness",
        displayNameKey: "Chart_StackThickness",
        description: "Gestapelte Balken mit 100 %: gleiche Zeilenhöhe (Standard) oder Dicke nach Zeilensumme (Marimekko, Blatt 02F). Dann ist die Fläche jedes Segments sein Wert, die Segmente zeigen die Werte statt der Anteile und rechts stehen die Summen als Zahlenspalte. Σ-Zeile und Zwischensummen behalten die normale Höhe, sehr dünne Zeilen bekommen eine Mindestdicke, Beschriftungen ohne Platz entfallen (Tooltip). Ohne Wirkung bei Werten, bei Säulen und sobald eine Zelle negativ ist.",
        descriptionKey: "Desc_Chart_StackThickness",
        items: stackThicknessItems,
        value: stackThicknessItems[0]
    });

    stackShareColumn = new formattingSettings.ToggleSwitch({
        name: "stackShareColumn",
        displayName: "Share column",
        displayNameKey: "Chart_StackShareColumn",
        description: "Gestapelte Balken mit 100 % und Summen (Σ): eine Spalte „Anteil“ rechts mit dem Anteil jeder Zeile an der Gesamtsumme (eine Nachkommastelle), „100 %“ an der Σ-Zeile, der Blockanteil an der Zwischensumme. Im Marimekko neben der Zahlenspalte, sonst hinter dem Summenbalken. Standard aus.",
        descriptionKey: "Desc_Chart_StackShareColumn",
        value: false
    });

    stackTotalRow = new formattingSettings.ToggleSwitch({
        name: "stackTotalRow",
        displayName: "Stack total row (Σ)",
        displayNameKey: "Chart_StackTotalRow",
        description: "Gestapelte Balken: eine Σ-Zeile unten mit der Summe je Serie und der Gesamtsumme; bei 100 % als Balken mit dem Gesamtmix. Standard aus.",
        descriptionKey: "Desc_Chart_StackTotalRow",
        value: false
    });

    stackTotalLabel = new formattingSettings.TextInput({
        name: "stackTotalLabel",
        displayName: "Total row label",
        displayNameKey: "Chart_StackTotalLabel",
        description: "Beschriftung der Σ-Zeile, z. B. „Welt“. Leer = „Σ“.",
        descriptionKey: "Desc_Chart_StackTotalLabel",
        placeholder: "Σ",
        value: ""
    });

    // 1.55 (B09, IBCS sheet 02C): bracket with the cumulated share of the top rows
    stackShareBracket = new formattingSettings.NumUpDown({
        name: "stackShareBracket",
        displayName: "Share bracket (top rows)",
        displayNameKey: "Chart_StackShareBracket",
        description: "Gestapelte Balken: eine Klammer um die ersten N Zeilen mit ihrem Anteil an der Gesamtsumme, z. B. „38 %“. Bezug ist die erste Serie, wenn nach ihr sortiert wird, sonst die Stapelsumme. Rest- und Σ-Zeile zählen nie zur Klammer. 0 = aus.",
        descriptionKey: "Desc_Chart_StackShareBracket",
        value: 0,
        options: {
            minValue: { type: 0 /* ValidatorType.Min */, value: 0 },
            maxValue: { type: 1 /* ValidatorType.Max */, value: 20 }
        }
    });

    // 1.56 (B10 part 2, IBCS sheet 02A): blocks from the first category level
    stackBlocks = new formattingSettings.ItemDropdown({
        name: "stackBlocks",
        displayName: "Stack blocks",
        displayNameKey: "Chart_StackBlocks",
        description: "Gestapelte Balken mit Kategorie-Hierarchie: die erste Ebene bildet Blöcke (z. B. Region), die Zeilen zeigen nur die unteren Ebenen. Abstand: halbe Zeile zwischen den Blöcken. Zwischensumme: je Block eine fette Summenzeile mit der Summe je Serie (bei 100 % der Blockmix). Sortierung und Top N wirken je Block (Top N zählt je Block), mit Sortierung folgen die Blöcke der Blocksumme. Liegen zwei Felder in „Kategorie“, klappt das Visual die Ebenen selbst auf. Standard aus.",
        descriptionKey: "Desc_Chart_StackBlocks",
        items: stackBlocksItems,
        value: stackBlocksItems[0]
    });

    stackBlockShare = new formattingSettings.ToggleSwitch({
        name: "stackBlockShare",
        displayName: "Block share",
        displayNameKey: "Chart_StackBlockShare",
        description: "Mit Zwischensummen: der Anteil des Blocks an der Gesamtsumme in einer Ellipse hinter der Blocksumme, „100 %“ an der Σ-Zeile und der Anteil hervorgehobener Zeilen über ihrer Summe (unter einer längeren Nachbarzeile rechts daneben). Keine Anteile, sobald ein Block oder die Gesamtsumme negativ ist. Standard aus.",
        descriptionKey: "Desc_Chart_StackBlockShare",
        value: false
    });

    // 1.60 (2a, IBCS sheets 02B to 02E): arrow and row share of highlighted rows without blocks
    stackHighlightMarks = new formattingSettings.ItemDropdown({
        name: "stackHighlightMarks",
        displayName: "Marks of highlighted rows",
        displayNameKey: "Chart_StackHighlightMarks",
        description: "Gestapelte Balken: was an hervorgehobenen Zeilen steht. Automatisch (Standard, wie bisher): Pfeil auf das Balkenende nur mit Blöcken und Stil Ellipse, Anteil nur mit Blockanteil. Pfeil: Pfeil auf das Balkenende, auch ohne Blöcke. Pfeil und Anteil: zusätzlich der Anteil der Zeile an der Gesamtsumme in einer Ellipse. Keine: weder Pfeil noch Anteil. Eine Segment-Adresse (Kategorie@Serie) setzt den Pfeil an das Ende des Segments.",
        descriptionKey: "Desc_Chart_StackHighlightMarks",
        items: stackHighlightMarksItems,
        value: stackHighlightMarksItems[0]
    });

    // 1.60 (2c): named rest rows ("Others") on their rank instead of last (Top-N rest stays last)
    restRowSort = new formattingSettings.ItemDropdown({
        name: "restRowSort",
        displayName: "Rest rows when sorted",
        displayNameKey: "Chart_RestRowSort",
        description: "Sortierte Stapel: benannte Rest-Zeilen („Sonstige“, „Rest of …“) am Ende (Standard, wie bisher) oder auf ihrem Rang wie jede andere Zeile. Die aus Top N gebildete Rest-Zeile bleibt immer unten.",
        descriptionKey: "Desc_Chart_RestRowSort",
        items: restRowSortItems,
        value: restRowSortItems[0]
    });

    stackLegendPos = new formattingSettings.ItemDropdown({
        name: "stackLegendPos",
        displayName: "Series names (columns)",
        displayNameKey: "Chart_StackLegendPos",
        description: "Gestapelte Säulen mit Seriennamen am Stapel: rechts neben der letzten Säule (Standard) oder links neben der ersten.",
        descriptionKey: "Desc_Chart_StackLegendPos",
        items: stackLegendPosItems,
        value: stackLegendPosItems[0]
    });

    // 1.56 (B16, IBCS sheet 08A): stacked columns as a stacked area with a total line
    stackShape = new formattingSettings.ItemDropdown({
        name: "stackShape",
        displayName: "Stack shape",
        displayNameKey: "Chart_StackShape",
        description: "Gestapelte Säulen (Feld „Stack-Serie“): als Säulen (Standard) oder als gestapelte Fläche über die Zeit mit Summenlinie, Punkten je Periode und Seriennamen am Ende. Ohne Serie und bei Balken ohne Wirkung.",
        descriptionKey: "Desc_Chart_StackShape",
        items: stackShapeItems,
        value: stackShapeItems[0]
    });

    areaTotalLine = new formattingSettings.ToggleSwitch({
        name: "areaTotalLine",
        displayName: "Total line",
        displayNameKey: "Chart_AreaTotalLine",
        description: "Gestapelte Fläche: Linie mit Punkt und Summe je Periode über dem Stapel. Bei 100 % nie. Standard an.",
        descriptionKey: "Desc_Chart_AreaTotalLine",
        value: true
    });

    areaValueLabels = new formattingSettings.ItemDropdown({
        name: "areaValueLabels",
        displayName: "Values in the areas",
        displayNameKey: "Chart_AreaValueLabels",
        description: "Gestapelte Fläche: Werte in den Flächen, nach Platz ausgedünnt (Standard), nur in der ersten und letzten Periode oder keine. Ein Wert steht nur, wenn die Fläche dort hoch genug ist.",
        descriptionKey: "Desc_Chart_AreaValueLabels",
        items: areaValueLabelsItems,
        value: areaValueLabelsItems[0]
    });

    scenarioLabels = new formattingSettings.ToggleSwitch({
        name: "scenarioLabels",
        displayName: "Scenario labels at the columns",
        displayNameKey: "Chart_ScenarioLabels",
        description: "Säulen, Linie, Bestand & Fluss: schreibt die Szenario-Kürzel an: AC unter den ersten Ist-Monat, FC unter den ersten Forecast-Monat, AC und FC neben die Teile der Jahressäule; in der Linie zusätzlich das Kürzel am Ende jeder Linie (FC, PL). Standard aus.",
        descriptionKey: "Desc_Chart_ScenarioLabels",
        value: false
    });

    // 1.58 (Welle 1): technical panel subtitles that only name the chart type
    // ("AC · stacked", "bridge + monthly columns", the Marimekko reading aid)
    panelTypeTitles = new formattingSettings.ToggleSwitch({
        name: "panelTypeTitles",
        displayName: "Chart type in panel titles",
        displayNameKey: "Chart_PanelTypeTitles",
        description: "Graue Paneltitel, die nur den Charttyp nennen: „gestapelt“ über gestapelten Säulen, Balken und Flächen (bei AC allein entfällt der Titel ganz), „Brücke + Monatssäulen“ in der Integrierten Brücke und die Leseanleitung des Marimekko. Szenario- und Abweichungstitel (AC · FC, ΔPY, ΔPL %), „Anteile in %“, Faktor und Achsenschnitt bleiben. Standard aus.",
        descriptionKey: "Desc_Chart_PanelTypeTitles",
        value: false
    });

    // 1.61 (Welle 5, Punkt 6 und 9): narrow ratio elements, CAGR arrow, mean marker
    ratioNarrow = new formattingSettings.ItemDropdown({
        name: "ratioNarrow",
        displayName: "Narrow ratio elements",
        displayNameKey: "Chart_RatioNarrow",
        description: "Verhältniszahlen (Quoten, Margen, Anteile) zeichnet die IBCS-angelehnte Notation halb so breit wie absolute Werte: Säulen und Balken nehmen dann 1/3 statt 2/3 der Kategorie. Aus (Standard), Automatisch (Formatstring der Measure mit % oder ‰) oder Immer.",
        descriptionKey: "Desc_Chart_RatioNarrow",
        items: ratioNarrowItems,
        value: ratioNarrowItems[0]
    });

    cagrArrow = new formattingSettings.ToggleSwitch({
        name: "cagrArrow",
        displayName: "CAGR trend arrow",
        displayNameKey: "Chart_CagrArrow",
        description: "Säulen und Linie über die Zeit: Pfeil vom ersten zum letzten positiven Wert mit der durchschnittlichen Wachstumsrate je Periode („CAGR +4,3 %“). Für Jahresreihen gedacht; bei Monaten ist es die Rate je Monat. Standard aus.",
        descriptionKey: "Desc_Chart_CagrArrow",
        value: false
    });

    avgMarker = new formattingSettings.ToggleSwitch({
        name: "avgMarker",
        displayName: "Average marker (⌀)",
        displayNameKey: "Chart_AvgMarker",
        description: "Zeichnet den Durchschnitt der Werte als Referenzlinie mit „⌀ Wert“ (Rest-Zeilen zählen nicht mit), solange keine eigene Referenzlinie gesetzt ist. Standard aus.",
        descriptionKey: "Desc_Chart_AvgMarker",
        value: false
    });

    displayGroup = new formattingSettings.Group({
        name: "chartDisplay",
        displayName: "Display",
        displayNameKey: "Group_Display",
        slices: [this.ratioNarrow, this.cagrArrow, this.avgMarker,
            this.pinStyle, this.pinHeadColor, this.deltaIcons, this.driverNote, this.stackShape, this.areaTotalLine, this.areaValueLabels,
            this.stackLegendDirect, this.stackLegendPos,
            this.stackNormalize, this.stackThickness, this.stackShareColumn, this.stackTotalRow, this.stackTotalLabel, this.stackShareBracket,
            this.stackBlocks, this.stackBlockShare, this.stackHighlightMarks, this.restRowSort, this.scenarioLabels, this.panelTypeTitles, this.varianceTagAt,
            this.exportExpandAll]
    });

    // 1.55 (backlog B11, IBCS sheets 08E to 08H): stock & flow mode (orientation=stockflow)
    sfNet = new formattingSettings.ToggleSwitch({
        name: "sfNet",
        displayName: "Net panel",
        displayNameKey: "Chart_SfNet",
        description: "Bestand & Fluss: oberes Panel mit dem Netto-Fluss je Periode (Zufluss minus Abfluss), im selben Maßstab wie die Flüsse. Standard an.",
        descriptionKey: "Desc_Chart_SfNet",
        value: true
    });

    sfNetLabel = new formattingSettings.TextInput({
        name: "sfNetLabel",
        displayName: "Net panel label",
        displayNameKey: "Chart_SfNetLabel",
        description: "Bestand & Fluss: Name des Netto-Panels rechts neben der Nulllinie, z. B. „Netto-Cashflow“ oder „Fluktuation“. Leer = „Netto“.",
        descriptionKey: "Desc_Chart_SfNetLabel",
        placeholder: "Netto",
        value: ""
    });

    sfArea = new formattingSettings.ToggleSwitch({
        name: "sfArea",
        displayName: "Area under the stock",
        displayNameKey: "Chart_SfArea",
        description: "Bestand & Fluss: Fläche zwischen Bestandslinie und Nulllinie, je Periode in der Szenario-Notation (Ist getönt, Forecast schraffiert, Plan heller). Standard an.",
        descriptionKey: "Desc_Chart_SfArea",
        value: true
    });

    sfNegTint = new formattingSettings.ToggleSwitch({
        name: "sfNegTint",
        displayName: "Tint negative stock",
        displayNameKey: "Chart_SfNegTint",
        description: "Bestand & Fluss: Flächenstücke unter null in der Farbe für Schlecht, leicht getönt. Standard an.",
        descriptionKey: "Desc_Chart_SfNegTint",
        value: true
    });

    sfOpening = new formattingSettings.ToggleSwitch({
        name: "sfOpening",
        displayName: "Opening stock",
        displayNameKey: "Chart_SfOpening",
        description: "Bestand & Fluss: zusätzlicher Punkt am Anfang der ersten Periode mit dem abgeleiteten Anfangsbestand (Bestand der ersten Periode minus ihr Netto-Fluss). Standard an.",
        descriptionKey: "Desc_Chart_SfOpening",
        value: true
    });

    sfStockAt = new formattingSettings.ItemDropdown({
        name: "sfStockAt",
        displayName: "Stock marker",
        displayNameKey: "Chart_SfStockAt",
        description: "Bestand & Fluss: Lage der Bestandspunkte, am Ende der Periode (Stichtag, wie auf den IBCS-Blättern) oder in ihrer Mitte.",
        descriptionKey: "Desc_Chart_SfStockAt",
        items: sfStockAtItems,
        value: sfStockAtItems[0]
    });

    axisGroups = new formattingSettings.ItemDropdown({
        name: "axisGroups",
        displayName: "Axis groups",
        displayNameKey: "Chart_AxisGroups",
        description: "Bestand & Fluss, gestapelte Fläche und Serienlinien: bei einer Kategorie-Hierarchie (z. B. Jahr, Woche, Tag) höchstens zwei Gruppenzeilen unter der Achse mit Trennlinien; die unterste Ebene beschriftet die Perioden. Bei der gestapelten Fläche klappt das Visual die Ebenen selbst auf. Aus = nur die Periodennamen.",
        descriptionKey: "Desc_Chart_AxisGroups",
        items: axisGroupsItems,
        value: axisGroupsItems[0]
    });

    sfFlowZoom = new formattingSettings.ToggleSwitch({
        name: "sfFlowZoom",
        displayName: "Zoom flows",
        displayNameKey: "Chart_SfFlowZoom",
        description: "Bestand & Fluss: Flüsse und Netto mit einem runden Faktor vergrößert, wenn sie neben einem großen Bestand nur wenige Pixel hoch wären (Blatt 08G). Der Faktor steht als „×f“ an den Namen, ein Skalenband zeigt denselben Wert in beiden Maßstäben. Standard aus.",
        descriptionKey: "Desc_Chart_SfFlowZoom",
        value: false
    });

    stockFlowGroup = new formattingSettings.Group({
        name: "chartStockFlow",
        displayName: "Stock & flow",
        displayNameKey: "Group_StockFlow",
        slices: [this.sfNet, this.sfNetLabel, this.sfArea, this.sfNegTint, this.sfOpening, this.sfStockAt,
            this.axisGroups, this.sfFlowZoom]
    });

    // 1.56 (backlog B15, IBCS sheet 07C): line mode extras, all off by default
    lineMarkerShape = new formattingSettings.ItemDropdown({
        name: "lineMarkerShape",
        displayName: "Point markers",
        displayNameKey: "Chart_LineMarkerShape",
        description: "Linie: Form der Punktmarken. Quadrate zeigen das Szenario an der Marke (AC gefüllt, FC schraffiert, PL hohl) auf dünnen Linien, wie im IBCS-Blatt 07C. Standard Kreise.",
        descriptionKey: "Desc_Chart_LineMarkerShape",
        items: lineMarkerShapeItems,
        value: lineMarkerShapeItems[0]
    });

    lineBasisLabels = new formattingSettings.ToggleSwitch({
        name: "lineBasisLabels",
        displayName: "Label the comparison line",
        displayNameKey: "Chart_LineBasisLabels",
        description: "Linie: beschriftet auch die Werte der Vergleichslinie (PL oder PY), auf der Seite weg von der Ist-Linie. Standard aus.",
        descriptionKey: "Desc_Chart_LineBasisLabels",
        value: false
    });

    lineR12 = new formattingSettings.ToggleSwitch({
        name: "lineR12",
        displayName: "Rolling year line (R12)",
        displayNameKey: "Chart_LineR12",
        description: "Linie mit kumulierter Sicht YTD: zusätzlich die gleitende Jahressumme der letzten 12 Perioden auf derselben Skala. Quelle in dieser Reihenfolge: das Feld „Linie“ (fertige R12-Measure), sonst abgeleitet aus dem Vorjahr (ein volles Jahr mit Vorjahr in jedem Monat), sonst aus mindestens 13 sichtbaren Perioden. Ohne Quelle keine Linie, im Bearbeitungsmodus ein Hinweis. Ist die Basis Plan und dient das Vorjahr nur als Quelle, entfällt die Vorjahreslinie. Standard aus.",
        descriptionKey: "Desc_Chart_LineR12",
        value: false
    });

    lineR12Label = new formattingSettings.TextInput({
        name: "lineR12Label",
        displayName: "R12 line label",
        displayNameKey: "Chart_LineR12Label",
        description: "Name der R12-Linie an ihrem Anfang, z. B. „MAT“. Leer = „R12“.",
        descriptionKey: "Desc_Chart_LineR12Label",
        placeholder: "R12",
        value: ""
    });

    linePeriodColumns = new formattingSettings.ItemDropdown({
        name: "linePeriodColumns",
        displayName: "Period columns",
        displayNameKey: "Chart_LinePeriodColumns",
        description: "Linie mit kumulierter Sicht YTD: die Werte der einzelnen Perioden als Säulen hinter den Linien, auf derselben Skala und Nulllinie (AC solide, FC schraffiert, PL als Umriss). Sind die Säulen dafür zu klein, entfallen sie (Hinweis im Bearbeitungsmodus). Standard aus.",
        descriptionKey: "Desc_Chart_LinePeriodColumns",
        items: linePeriodColumnsItems,
        value: linePeriodColumnsItems[0]
    });

    lineGapMarkers = new formattingSettings.ItemDropdown({
        name: "lineGapMarkers",
        displayName: "Gap markers",
        displayNameKey: "Chart_LineGapMarkers",
        description: "Linie mit kumulierter Sicht YTD: Abstand der Ist-Linie zur Vergleichslinie als Balken mit Δ am rechten Rand, am letzten Ist-Monat (AC gegen Basis) und am Jahresende (AC und FC gegen Basis, schraffiert). Nicht in kleinen Kacheln. Standard aus.",
        descriptionKey: "Desc_Chart_LineGapMarkers",
        items: lineGapMarkersItems,
        value: lineGapMarkersItems[0]
    });

    // 1.56 (backlog B17, IBCS sheet 07A): series lines, all off by default
    lineSeries = new formattingSettings.ToggleSwitch({
        name: "lineSeries",
        displayName: "Series lines",
        displayNameKey: "Chart_LineSeries",
        description: "Linie: eine Linie je Mitglied des Felds „Stack-Serie“ (z. B. drei Aktien über die Tage), Serienname mit letztem Wert am Linienende, wie im IBCS-Blatt 07A. Schließt die kumulierte Sicht und die R12-Optionen aus; Δ-Panels, Vorjahr, Plan und Benchmark wirken hier nicht. Standard aus.",
        descriptionKey: "Desc_Chart_LineSeries",
        value: false
    });

    lineIndex = new formattingSettings.ItemDropdown({
        name: "lineIndex",
        displayName: "Index",
        displayNameKey: "Chart_LineIndex",
        description: "Serienlinien: Werte je Serie als Index, Basiswert = 100 (Wert ÷ Basiswert × 100), nullbasierte Achse mit einer dünnen Linie bei 100. Eine Serie ohne Basiswert (leer, 0 oder negativ) wird nicht gezeichnet und im Diagramm genannt. Mit Index wirken Referenzlinie und festes Maximum der Skala nicht. Standard aus (Werte).",
        descriptionKey: "Desc_Chart_LineIndex",
        items: lineIndexItems,
        value: lineIndexItems[0]
    });

    lineIndexBase = new formattingSettings.TextInput({
        name: "lineIndexBase",
        displayName: "Index base category",
        displayNameKey: "Chart_LineIndexBase",
        description: "Name der Kategorie, deren Werte 100 sind (z. B. „02.01.“); ein Gruppenname (z. B. „Feb“ bei Monat › Tag) meint den ersten Punkt der Gruppe. Leer = erste Kategorie, in der alle Serien einen Wert über 0 haben, in allen Kacheln dieselbe.",
        descriptionKey: "Desc_Chart_LineIndexBase",
        placeholder: "",
        value: ""
    });

    lineSeriesColor = new formattingSettings.ItemDropdown({
        name: "lineSeriesColor",
        displayName: "Series colours",
        displayNameKey: "Chart_LineSeriesColor",
        description: "Serienlinien: Grautöne (erste bzw. hervorgehobene Serie in der AC-Farbe, die übrigen abgestuft grau) oder die Gruppenpalette (ab vier Serien besser unterscheidbar, verlässt aber die Szenariofarben). Standard Grautöne.",
        descriptionKey: "Desc_Chart_LineSeriesColor",
        items: lineSeriesColorItems,
        value: lineSeriesColorItems[0]
    });

    lineSeriesLabels = new formattingSettings.ItemDropdown({
        name: "lineSeriesLabels",
        displayName: "Series values",
        displayNameKey: "Chart_LineSeriesLabels",
        description: "Serienlinien: welche Werte beschriftet werden. Endwerte (nur am Linienende), Gruppenanfänge und Ende (z. B. jeder Monatsanfang über Tageswerten, ohne Hierarchie jeder Punkt nach Platz), alle Punkte (nach Platz) oder keine. Punktmarken stehen nur an beschrifteten Stellen. Standard Endwerte.",
        descriptionKey: "Desc_Chart_LineSeriesLabels",
        items: lineSeriesLabelsItems,
        value: lineSeriesLabelsItems[0]
    });

    lineEndDelta = new formattingSettings.TextInput({
        name: "lineEndDelta",
        displayName: "Start-to-end markers",
        displayNameKey: "Chart_LineEndDelta",
        description: "Serienlinien: Serien mit einem Balken vom Basisniveau (mit Index 100, ohne Index der erste Wert der Serie) zum Endwert am rechten Rand, in Gut- bzw. Schlecht-Farbe, mit Index als Δ % (z. B. −93 %), sonst Δ und Δ %. Liste durch Komma oder Semikolon getrennt, * = alle Serien. Leer = keine.",
        descriptionKey: "Desc_Chart_LineEndDelta",
        placeholder: "",
        value: ""
    });

    lineGroup = new formattingSettings.Group({
        name: "chartLine",
        displayName: "Line",
        displayNameKey: "Group_Line",
        slices: [this.lineMarkerShape, this.lineBasisLabels, this.lineR12, this.lineR12Label,
            this.linePeriodColumns, this.lineGapMarkers, this.lineSeries, this.lineIndex, this.lineIndexBase,
            this.lineSeriesColor, this.lineSeriesLabels, this.lineEndDelta]
    });

    name: string = "chart";
    displayName: string = "Chart";
    displayNameKey: string = "Card_Chart";
    groups = [this.chartTypeGroup, this.varianceGroup, this.dataTimeGroup, this.interactionGroup,
        this.displayGroup, this.stockFlowGroup, this.lineGroup, this.multiplesGroup, this.bridgeGroup, this.tableGroup, this.cardsGroup,
        this.scatterGroup];
}

const appearanceItems: LocEnumMember[] = [
    { value: "auto", displayName: "Auto (Theme erkennen)", key: "Enum_Appearance_Auto" },
    { value: "light", displayName: "Hell", key: "Enum_Appearance_Light" },
    { value: "dark", displayName: "Dunkel", key: "Enum_Appearance_Dark" }
];

/** 1.61 (Welle 5, Punkt 3): Grün/Rot (klassisch) and S/W-Druck join the two presets
 *  of 1.42; the order of the first two stays, so saved values keep their meaning */
const variancePresetItems: LocEnumMember[] = [
    { value: "custom", displayName: "Farbwähler unten (Teal/Rot)", key: "Enum_VarPreset_Custom" },
    { value: "blueOrange", displayName: "Blau/Orange (ColorBrewer)", key: "Enum_VarPreset_BlueOrange" },
    { value: "greenRed", displayName: "Grün/Rot (klassisch)", key: "Enum_VarPreset_GreenRed" },
    { value: "mono", displayName: "S/W-Druck (Graustufen, Schraffur)", key: "Enum_VarPreset_Mono" }
];

export class ColorsCardSettings extends FormattingSettingsCard {
    appearance = new formattingSettings.ItemDropdown({
        name: "appearance",
        displayName: "Erscheinungsbild",
        displayNameKey: "Colors_Appearance",
        description: "„Auto\" erkennt dunkle Berichts-Themes an der Hintergrundfarbe und stellt Schrift, Achsen und Flächen auf helle Töne um. Bei manuell dunkel eingefärbten Seiten (ohne dunkles Theme) „Dunkel\" wählen.",
        descriptionKey: "Desc_Colors_Appearance",
        items: appearanceItems,
        value: appearanceItems[0]
    });

    variancePreset = new formattingSettings.ItemDropdown({
        name: "variancePreset",
        displayName: "Variance color preset",
        displayNameKey: "Colors_VariancePreset",
        description: "„Blau/Orange\" setzt Gut/Schlecht auf das ColorBrewer-Paar #2C7BB6/#E66101, über die Helligkeit auch bei Farbenblindheit unterscheidbar; weil Blau in der IBCS-angelehnten Notation „neutral\" bedeutet, zeigt dieses Preset neutrale Abweichungen violett. „Grün/Rot (klassisch)\" nimmt #8CB400/#FF2600. „S/W-Druck\" zeichnet Gut dunkelgrau, Schlecht mittelgrau und waagrecht gestreift, Neutral hellgrau. Übersteuert die Farbwähler unten; Theme-Farben haben weiter Vorrang.",
        descriptionKey: "Desc_Colors_VariancePreset",
        items: variancePresetItems,
        value: variancePresetItems[0]
    });

    useTheme = new formattingSettings.ToggleSwitch({
        name: "useTheme",
        displayName: "Use report theme colors",
        displayNameKey: "Colors_UseTheme",
        description: "Übernimmt Good/Bad und Neutralfarben aus dem Berichtsdesign (Theme) statt der Farbwähler unten.",
        descriptionKey: "Desc_Colors_UseTheme",
        value: false
    });

    actualColor = new formattingSettings.ColorPicker({
        name: "actualColor",
        displayName: "Actual (AC)",
        displayNameKey: "Colors_Actual",
        value: { value: "#404040" }
    });

    previousYearColor = new formattingSettings.ColorPicker({
        name: "previousYearColor",
        displayName: "Previous Year (PY)",
        displayNameKey: "Colors_PreviousYear",
        value: { value: "#B3B3B3" }
    });

    planColor = new formattingSettings.ColorPicker({
        name: "planColor",
        displayName: "Plan outline (PL)",
        displayNameKey: "Colors_Plan",
        value: { value: "#404040" }
    });

    goodColor = new formattingSettings.ColorPicker({
        name: "goodColor",
        displayName: "Good variance",
        displayNameKey: "Colors_Good",
        description: "Standard ist das DatenWG-Teal (#1E8F9E) statt klassischem Grün — durch den Blauanteil bleibt „gut“ auch bei Rot-Grün-Schwäche klar vom Rot unterscheidbar. Hier übersteuerbar.",
        descriptionKey: "Desc_Colors_Good",
        value: { value: "#1E8F9E" }
    });

    badColor = new formattingSettings.ColorPicker({
        name: "badColor",
        displayName: "Bad variance",
        displayNameKey: "Colors_Bad",
        value: { value: "#D64541" }
    });

    /** 1.61 (Punkt 3): neutral variance (chart.neutralList, rowType token „neutral“) */
    neutralColor = new formattingSettings.ColorPicker({
        name: "neutralColor",
        displayName: "Neutral variance",
        displayNameKey: "Colors_Neutral",
        description: "Farbe für Abweichungen ohne Wertung (Kategorien in „Neutral je Kategorie“ oder mit Zeilentyp „neutral“). Standard Blau #2F75B5 wie in der IBCS-angelehnten Notation.",
        descriptionKey: "Desc_Colors_Neutral",
        value: { value: "#2F75B5" }
    });

    /** 1.61 (Punkt 3): second channel for "bad" — horizontal stripes over the bad fill */
    badHatch = new formattingSettings.ToggleSwitch({
        name: "badHatch",
        displayName: "Stripes for bad variance",
        displayNameKey: "Colors_BadHatch",
        description: "Zeichnet schlechte Abweichungen zusätzlich waagrecht gestreift, damit sie auch ohne Farbe (Graustufendruck, Farbsehschwäche) erkennbar sind. Die diagonale Schraffur bleibt der Prognose (FC) vorbehalten. Im Preset „S/W-Druck\" immer an.",
        descriptionKey: "Desc_Colors_BadHatch",
        value: false
    });

    name: string = "colors";
    displayName: string = "Colors";
    displayNameKey: string = "Card_Colors";
    slices: Array<FormattingSettingsSlice> = [
        this.appearance,
        this.variancePreset,
        this.useTheme,
        this.actualColor,
        this.previousYearColor,
        this.planColor,
        this.goodColor,
        this.badColor,
        this.neutralColor,
        this.badHatch
    ];
}

export class LabelsCardSettings extends FormattingSettingsCard {
    show = new formattingSettings.ToggleSwitch({
        name: "show",
        displayName: "Show labels",
        displayNameKey: "Labels_Show",
        value: true
    });

    fontPreset = new formattingSettings.ItemDropdown({
        name: "fontPreset",
        displayName: "Size preset",
        displayNameKey: "Labels_FontPreset",
        description: "Skaliert alle Schriften im Visual auf einmal: HD ×1 (Standard) · Full HD ×1,5 (empfohlen für 1080p-Berichte) · UHD ×2.",
        descriptionKey: "Desc_Labels_FontPreset",
        items: fontPresetItems,
        value: fontPresetItems[0]
    });

    fontScale = new formattingSettings.NumUpDown({
        name: "fontScale",
        displayName: "Scale all labels %",
        displayNameKey: "Labels_FontScale",
        description: "Vergrößert bzw. verkleinert ALLE Beschriftungen zusätzlich zum Preset um einen freien Faktor (50–300 %). 100 = neutral. Preset × Faktor ergibt die effektive Schriftgröße.",
        descriptionKey: "Desc_Labels_FontScale",
        value: 100,
        options: {
            minValue: { type: 0 /* ValidatorType.Min */, value: 50 },
            maxValue: { type: 1 /* ValidatorType.Max */, value: 300 }
        }
    });

    fontSize = new formattingSettings.NumUpDown({
        name: "fontSize",
        displayName: "Text size (pt) · fine-tuning",
        displayNameKey: "Labels_FontSize",
        description: "Feinjustierung: Basis-Schriftgröße der Beschriftungen in pt. Wird mit Preset und Skalierungs-Faktor multipliziert — im Normalfall genügen Preset und „Alle Beschriftungen skalieren %\".",
        descriptionKey: "Desc_Labels_FontSize",
        value: 10,
        options: {
            minValue: { type: 0 /* ValidatorType.Min */, value: 6 },
            maxValue: { type: 1 /* ValidatorType.Max */, value: 24 }
        }
    });

    // 1.60 (certification B2, variant C): labels take the decimals of the measure format, like
    // tooltips and the standard visuals. The default lives only here (the stable channel may
    // overlay it via cert-overrides › settingsDefaults); visual.ts reads it without a fallback
    decimalsFromFormat = new formattingSettings.ToggleSwitch({
        name: "decimalsFromFormat",
        displayName: "Decimals as in the format",
        displayNameKey: "Labels_DecimalsFromFormat",
        description: "An = die Beschriftungen zeigen die Nachkommastellen aus dem Formatstring des Measures, wie Tooltips und die Standard-Visuals: 0 sind feste Stellen, # wahlweise (#,0.## zeigt 12,5 und 12), ohne die Regel „höchstens 3 Ziffern“, Abweichungen mit denselben Stellen. Gilt nur, solange das Visual nicht selbst in Tsd. oder Mio. skaliert; Prozent, Promille, Exponent und Formate ohne Ziffernplatzhalter bleiben bei der Regel des Visuals. Dort gilt weiter Dezimalstellen; ausgeblendet wird es nur bei Anzeigeeinheit „Keine“ und einem Format mit Stellen. Formate mit skalierenden Kommas (#,##0.0,) nehmen ihre Stellen immer aus dem Format.",
        descriptionKey: "Desc_Labels_DecimalsFromFormat",
        value: false
    });

    decimals = new formattingSettings.NumUpDown({
        name: "decimals",
        displayName: "Decimals",
        displayNameKey: "Labels_Decimals",
        value: 1,
        options: {
            minValue: { type: 0 /* ValidatorType.Min */, value: 0 },
            maxValue: { type: 1 /* ValidatorType.Max */, value: 3 }
        }
    });

    displayUnits = new formattingSettings.ItemDropdown({
        name: "displayUnits",
        displayName: "Display units",
        displayNameKey: "Labels_DisplayUnits",
        items: displayUnitsItems,
        value: displayUnitsItems[0]
    });

    sumSafeRounding = new formattingSettings.ToggleSwitch({
        name: "sumSafeRounding",
        displayName: "Sum-safe label rounding",
        displayNameKey: "Labels_SumSafe",
        description: "Rundet die Wertbeschriftungen nach dem Restwertverfahren so, dass sie exakt auf die Σ-Kopfzeile aufaddieren — keine Rundungsdifferenz-Nachfragen mehr. Aus = mathematisch exakte Einzelrundung, dafür erscheint bei Abweichung ein Rundungshinweis unter der Σ-Zeile.",
        descriptionKey: "Desc_Labels_SumSafe",
        value: false
    });

    // 1.52.1: unit suffix on every label ("18,5M") or bare numbers with the unit in
    // the title only ("18,5", title „… in Mio. EUR")
    unitSuffix = new formattingSettings.ToggleSwitch({
        name: "unitSuffix",
        displayName: "Unit on every label",
        displayNameKey: "Labels_UnitSuffix",
        description: "An = jede Beschriftung trägt Größenordnung und Einheit („18,5M“). Aus = nur die Zahl („18,5“), die Einheit steht einmal im Titel („Nettoumsatz in Mio. EUR“), angelehnt an IBCS.",
        descriptionKey: "Desc_Labels_UnitSuffix",
        value: true
    });

    labelDensity = new formattingSettings.ItemDropdown({
        name: "labelDensity",
        displayName: "Label density",
        displayNameKey: "Labels_Density",
        description: "Steuert die Ausdünnung der Wertbeschriftungen: „Automatisch\" blendet bei Platzmangel aus (bisheriges Verhalten), „Alle\" beschriftet jeden Punkt (kann überlappen), „Anfang · Ende · Extrema\" zeigt nur ersten/letzten Wert sowie Minimum und Maximum.",
        descriptionKey: "Desc_Labels_Density",
        items: labelDensityItems,
        value: labelDensityItems[0]
    });

    financeFormat = new formattingSettings.ToggleSwitch({
        name: "financeFormat",
        displayName: "Finance format (parentheses)",
        displayNameKey: "Labels_FinanceFormat",
        description: "Finanzkonvention für Zahlen: negative Werte in Klammern statt Minuszeichen — (1.234) — und Null als „–\". Gilt für Wert- und Δ-Beschriftungen inkl. Δ %.",
        descriptionKey: "Desc_Labels_FinanceFormat",
        value: false
    });

    // 1.58 (Welle 1): like the P&L visual's numbers.roundedZero
    roundedZero = new formattingSettings.ItemDropdown({
        name: "roundedZero",
        displayName: "Rounded zero",
        displayNameKey: "Labels_RoundedZero",
        description: "Eine Abweichung, die nicht null ist, aber auf null rundet: Vorzeichen behalten („+0,0“, die Richtung bleibt neben Pin oder Balken lesbar) oder ohne Vorzeichen wie in den Referenzblättern („0,0“). Gilt für Δ, Δ % und Pp. Exakte Nullen tragen nie ein Vorzeichen. Standard Vorzeichen behalten.",
        descriptionKey: "Desc_Labels_RoundedZero",
        items: roundedZeroItems,
        value: roundedZeroItems[0]
    });

    // 1.61 (Punkt 4): number style, unit style, time style
    numberStyle = new formattingSettings.ItemDropdown({
        name: "numberStyle",
        displayName: "Number style",
        displayNameKey: "Labels_NumberStyle",
        description: "Gebietsschema (Standard): Tausendertrenner und Minus wie in den Ländereinstellungen. Notation: schmales Leerzeichen (U+202F) als Tausendertrenner und echtes Minus (−) in Beschriftungen, Abweichungen, Δ % und Summen (Scatter-Achsen und Zeilenformate der Tabelle noch nicht), angelehnt an die IBCS-Notation.",
        descriptionKey: "Desc_Labels_NumberStyle",
        items: numberStyleItems,
        value: numberStyleItems[0]
    });

    unitStyle = new formattingSettings.ItemDropdown({
        name: "unitStyle",
        displayName: "Unit style",
        displayNameKey: "Labels_UnitStyle",
        description: "Nach Sprache (Standard): deutsch „Mio. EUR“, „Tsd. EUR“, sonst „mEUR“, „kEUR“. Immer kurz: „kEUR“, „mEUR“, „bnEUR“ auch auf Deutsch (Titel, Achsentitel, Legenden).",
        descriptionKey: "Desc_Labels_UnitStyle",
        items: unitStyleItems,
        value: unitStyleItems[0]
    });

    timeStyle = new formattingSettings.ItemDropdown({
        name: "timeStyle",
        displayName: "Time style",
        displayNameKey: "Labels_TimeStyle",
        description: "Klassisch (Standard): Datumsachsen „Mär 26“, „YTD“, „R12“, Zeiträume „Jan – Mär“. Notation: ISO-Datum („2026-03“, mit Tagen „2026-03-05“), kumuliert bis zum letzten Monat „_Jun“, gleitend „~Jun“, Zeiträume „Jan..Mär“.",
        descriptionKey: "Desc_Labels_TimeStyle",
        items: timeStyleItems,
        value: timeStyleItems[0]
    });

    // 1.60 (2d, notation correction): the numbers of rest rows italic like their name
    restItalic = new formattingSettings.ItemDropdown({
        name: "restItalic",
        displayName: "Rest rows italic",
        displayNameKey: "Labels_RestItalic",
        description: "Gestapelte Säulen und Balken: Rest-Zeilen („Sonstige“, Top-N-Rest) kursiv. Alles (Standard ab 1.60): Name und Zahlen der Zeile (Segmentwerte, Summe, Anteil, Summen-Panel); nur Name: wie bis 1.59.",
        descriptionKey: "Desc_Labels_RestItalic",
        items: restItalicItems,
        value: restItalicItems[0]
    });

    // Hausbegriffe: die IBCS-Szenariokürzel in Titeln, Spaltenköpfen und
    // Δ-Beschriftungen umbenennen (leer = Standardkürzel) — Backlog-Wunsch
    labelAc = new formattingSettings.TextInput({
        name: "labelAc",
        displayName: "Rename AC",
        displayNameKey: "Labels_RenameAc",
        description: "Eigener Begriff für AC in Titeln, Spaltenköpfen und Legenden (z. B. „Ist\"). Leer = AC.",
        descriptionKey: "Desc_Labels_RenameAc",
        placeholder: "AC",
        value: ""
    });

    labelPy = new formattingSettings.TextInput({
        name: "labelPy",
        displayName: "Rename PY",
        displayNameKey: "Labels_RenamePy",
        description: "Eigener Begriff für PY, auch in ΔPY-Überschriften (z. B. „VJ\"). Leer = PY.",
        descriptionKey: "Desc_Labels_RenamePy",
        placeholder: "PY",
        value: ""
    });

    labelPl = new formattingSettings.TextInput({
        name: "labelPl",
        displayName: "Rename PL",
        displayNameKey: "Labels_RenamePl",
        description: "Eigener Begriff für PL, auch in ΔPL-Überschriften (z. B. „Budget\"). Leer = PL.",
        descriptionKey: "Desc_Labels_RenamePl",
        placeholder: "PL",
        value: ""
    });

    labelFc = new formattingSettings.TextInput({
        name: "labelFc",
        displayName: "Rename FC",
        displayNameKey: "Labels_RenameFc",
        description: "Eigener Begriff für FC (z. B. „Prognose\"). Leer = FC.",
        descriptionKey: "Desc_Labels_RenameFc",
        placeholder: "FC",
        value: ""
    });

    name: string = "labels";
    displayName: string = "Data labels";
    displayNameKey: string = "Card_Labels";
    slices: Array<FormattingSettingsSlice> = [
        this.show,
        this.labelDensity,
        this.fontPreset,
        this.fontScale,
        this.decimalsFromFormat, this.decimals,
        this.displayUnits,
        this.financeFormat,
        this.roundedZero,
        this.numberStyle,
        this.unitStyle,
        this.timeStyle,
        this.restItalic,
        this.sumSafeRounding,
        this.unitSuffix,
        this.labelAc,
        this.labelPy,
        this.labelPl,
        this.labelFc,
        this.fontSize
    ];
}

export class EmptyStateCardSettings extends FormattingSettingsCard {
    mode = new formattingSettings.ItemDropdown({
        name: "mode",
        displayName: "Empty state in edit mode",
        displayNameKey: "Empty_Mode",
        description: "Was der Bericht-Autor im Bearbeitungsmodus sieht, solange keine Daten dargestellt werden: der Start-Hub (Standard: Checkliste „Loslegen“, Feature-Tour, Chart-Vorlagen nach Zweck, Demo-Galerie, Feld-Intro mit allen Rollen; unten HD · Full HD · UHD und die Doku), nur die Demo-Galerie zur Chart-Typ-Wahl (Verhalten bis 1.49), das Feld-Intro (welches Feld wohin, ✓ an bereits gebundenen Feldern) oder die eigene Nachricht aus Titel/Text unten. Leser und Exporte sehen weiterhin Galerie bzw. eigene Nachricht wie bisher.",
        descriptionKey: "Desc_Empty_Mode",
        items: emptyModeItems,
        value: emptyModeItems[0]
    });

    // 1.60: the docs pill in the hub bar (host.launchUrl). The default lives only here:
    // the stable channel's sync script sets it to false (cert-overrides › settingsDefaults)
    showDocsButton = new formattingSettings.ToggleSwitch({
        name: "showDocsButton",
        displayName: "Docs button in the start hub",
        displayNameKey: "Empty_ShowDocs",
        description: "Zeigt in der Leiste des Start-Hubs (auch über „☰ Start“) den Knopf „📖 Doku öffnen“, der die ChartKitchen-Dokumentation im Browser öffnet. Aus = kein Knopf, das Visual öffnet keine Webseite. Leser sehen den Hub ohnehin nicht.",
        descriptionKey: "Desc_Empty_ShowDocs",
        value: true
    });

    title = new formattingSettings.TextInput({
        name: "title",
        displayName: "Eigener Titel",
        displayNameKey: "Empty_Title",
        description: "Ersetzt die Überschrift „ChartKitchen byDatenWG\", wenn keine Daten dargestellt werden (Felder leer oder Auswahl ohne Zeilen). Im Lesemodus erscheint dann nur Titel + Text statt der Modus-Galerie.",
        descriptionKey: "Desc_Empty_Title",
        placeholder: "z. B. Keine Daten für diese Auswahl",
        value: ""
    });

    body = new formattingSettings.TextInput({
        name: "body",
        displayName: "Eigener Text",
        displayNameKey: "Empty_Body",
        description: "Textkörper unter dem Titel im Leer-Zustand — z. B. ein Hinweis, welche Filter der Leser prüfen soll.",
        descriptionKey: "Desc_Empty_Body",
        placeholder: "z. B. Bitte Zeitraum oder Filter anpassen.",
        value: ""
    });

    name: string = "emptyState";
    displayName: string = "Leer-Zustand";
    displayNameKey: string = "Card_EmptyState";
    slices: Array<FormattingSettingsSlice> = [this.mode, this.showDocsButton, this.title, this.body];
}

export class CommentsCardSettings extends FormattingSettingsCard {
    showPanel = new formattingSettings.ToggleSwitch({
        name: "showPanel",
        displayName: "Show comment list",
        displayNameKey: "Comments_ShowPanel",
        description: "Zeigt die Kommentare als nummerierte Liste rechts neben dem Chart — bleibt auch im PDF/PowerPoint-Export sichtbar.",
        descriptionKey: "Desc_Comments_ShowPanel",
        value: true
    });

    editComments = new formattingSettings.ToggleSwitch({
        name: "editComments",
        displayName: "Capture comments in chart",
        displayNameKey: "Comments_Edit",
        description: "Kommentar-Modus: Klick auf eine Kategorie öffnet ein Eingabefeld — der Kommentar wird im Bericht gespeichert (bookmark-fähig, wandert mit der PBIX). Solange der Modus an ist, filtern Klicks nicht quer. Standard aus.",
        descriptionKey: "Desc_Comments_Edit",
        value: false
    });

    commentFontSize = new formattingSettings.NumUpDown({
        name: "commentFontSize",
        displayName: "Comment font size",
        displayNameKey: "Comments_FontSize",
        description: "Schriftgröße der Kommentar-Liste in pt (8–24). Wird zusätzlich mit dem Schrift-Preset und dem Skalierungs-Faktor multipliziert, skaliert also mit dem Rest des Visuals mit.",
        descriptionKey: "Desc_Comments_FontSize",
        value: 10,
        options: {
            minValue: { type: 0 /* ValidatorType.Min */, value: 8 },
            maxValue: { type: 1 /* ValidatorType.Max */, value: 24 }
        }
    });

    name: string = "commentsPanel";
    displayName: string = "Comments";
    displayNameKey: string = "Card_Comments";
    slices: Array<FormattingSettingsSlice> = [this.showPanel, this.commentFontSize, this.editComments];
}

export class ScaleCardSettings extends formattingSettings.CompositeCard {
    fixedMax = new formattingSettings.NumUpDown({
        name: "fixedMax",
        displayName: "Scale minimum-maximum",
        displayNameKey: "Scale_FixedMax",
        description: "Skaliert das Basis-Chart mindestens bis zu diesem Wert, für identische Skalen über mehrere Visuals (angelehnt an IBCS). 0 = automatisch. Größere Datenwerte erweitern die Skala weiterhin.",
        descriptionKey: "Desc_Scale_FixedMax",
        value: 0,
        options: {
            minValue: { type: 0 /* ValidatorType.Min */, value: 0 }
        }
    });

    // 1.60 (K2): counterpart of fixedMax for negative values (a maximum of the axis
    // minimum); 0 = automatic, positive values have no effect (zero-based axes)
    fixedMin = new formattingSettings.NumUpDown({
        name: "fixedMin",
        displayName: "Scale maximum minimum",
        displayNameKey: "Scale_FixedMin",
        description: "Skaliert das Basis-Chart nach unten mindestens bis zu diesem negativen Wert, als Gegenstück zum Mindest-Maximum für gleiche Skalen mit negativen Werten. 0 = automatisch. Kleinere Datenwerte erweitern die Skala weiterhin.",
        descriptionKey: "Desc_Scale_FixedMin",
        value: 0,
        options: {
            maxValue: { type: 1 /* ValidatorType.Max */, value: 0 }
        }
    });

    fixedVarMax = new formattingSettings.NumUpDown({
        name: "fixedVarMax",
        displayName: "Variance minimum-maximum",
        displayNameKey: "Scale_FixedVarMax",
        description: "Wie oben, für das absolute Abweichungs-Panel (symmetrisch ±). 0 = automatisch.",
        descriptionKey: "Desc_Scale_FixedVarMax",
        value: 0,
        options: {
            minValue: { type: 0 /* ValidatorType.Min */, value: 0 }
        }
    });

    refLine = new formattingSettings.TextInput({
        name: "refLine",
        displayName: "Reference line value",
        displayNameKey: "Scale_RefLine",
        description: "Zeichnet eine Ziel-/Schwellenlinie bei diesem Wert quer durch das Basis-Chart. Leer = aus.",
        descriptionKey: "Desc_Scale_RefLine",
        placeholder: "z. B. 1200000",
        value: ""
    });

    refLineLabel = new formattingSettings.TextInput({
        name: "refLineLabel",
        displayName: "Reference line label",
        displayNameKey: "Scale_RefLineLabel",
        placeholder: "z. B. Ziel",
        value: ""
    });

    // Scatter: senkrechte Ziel-/Schwellenlinie auf der X-Achse — Text wie refLine
    // (leer = aus, 0 ist ein gültiger Wert, k/M/B-Suffixe), nur im Scatter sichtbar
    xRefLine = new formattingSettings.TextInput({
        name: "xRefLine",
        displayName: "Reference line X (scatter)",
        displayNameKey: "Scale_XRefLine",
        description: "Nur Scatter: senkrechte Ziel-/Schwellenlinie bei diesem X-Wert (z. B. 0.15 für 15 % Marge). Ersetzt die X-Quadrantenlinie; die Y-Referenzlinie oben ersetzt die Y-Quadrantenlinie. Leer = aus.",
        descriptionKey: "Desc_Scale_XRefLine",
        placeholder: "z. B. 0.15",
        value: ""
    });

    // Scatter v3: fixierte Achsengrenzen — Text wie refLine (leer = auto, 0 gültig,
    // k/M/B-Suffixe) für Skalen-Sync über mehrere Scatter-Visuals einer Seite
    xMin = new formattingSettings.TextInput({
        name: "xMin",
        displayName: "X axis minimum",
        displayNameKey: "Scale_XMin",
        description: "Nur Scatter: fixiert die Achsengrenze (z. B. 0 oder 0.25; k/M/B-Suffixe wie bei der Referenzlinie). Leer = automatisch. Für identische Achsen über mehrere Scatter einer Seite. Punkte außerhalb werden nicht gezeichnet und im Panel-Titel gezählt.",
        descriptionKey: "Desc_Scale_AxisMinMax",
        placeholder: "",
        value: ""
    });

    xMax = new formattingSettings.TextInput({
        name: "xMax",
        displayName: "X axis maximum",
        displayNameKey: "Scale_XMax",
        description: "Nur Scatter: fixiert die Achsengrenze. Leer = automatisch.",
        descriptionKey: "Desc_Scale_AxisMinMax",
        placeholder: "",
        value: ""
    });

    yMin = new formattingSettings.TextInput({
        name: "yMin",
        displayName: "Y axis minimum",
        displayNameKey: "Scale_YMin",
        description: "Nur Scatter: fixiert die Achsengrenze. Leer = automatisch.",
        descriptionKey: "Desc_Scale_AxisMinMax",
        placeholder: "",
        value: ""
    });

    yMax = new formattingSettings.TextInput({
        name: "yMax",
        displayName: "Y axis maximum",
        displayNameKey: "Scale_YMax",
        description: "Nur Scatter: fixiert die Achsengrenze. Leer = automatisch.",
        descriptionKey: "Desc_Scale_AxisMinMax",
        placeholder: "",
        value: ""
    });

    // Scatter v3: Log-Skalen — greifen nur, wenn alle Werte > 0 sind (sonst linear
    // mit dezentem Hinweis im Bearbeiten-Modus)
    xLogScale = new formattingSettings.ToggleSwitch({
        name: "xLogScale",
        displayName: "X axis logarithmic",
        displayNameKey: "Scale_XLogScale",
        description: "Nur Scatter: logarithmische X-Achse (Ticks als Dekaden bzw. 1-2-5-Schritte). Greift nur, wenn alle X-Werte (inkl. Referenzlinie und fixierter Grenzen) größer 0 sind — sonst bleibt die Achse linear (Hinweis im Bearbeiten-Modus).",
        descriptionKey: "Desc_Scale_XLogScale",
        value: false
    });

    yLogScale = new formattingSettings.ToggleSwitch({
        name: "yLogScale",
        displayName: "Y axis logarithmic",
        displayNameKey: "Scale_YLogScale",
        description: "Nur Scatter: logarithmische Y-Achse (AC). Greift nur, wenn alle Y-Werte größer 0 sind — sonst linear mit Hinweis im Bearbeiten-Modus.",
        descriptionKey: "Desc_Scale_YLogScale",
        value: false
    });

    // 1.57 (backlog B18, IBCS-Blatt 07E): Quotenstrahlen Y = k · X durch den Ursprung
    ratioRays = new formattingSettings.TextInput({
        name: "ratioRays",
        displayName: "Ratio rays (scatter)",
        displayNameKey: "Scale_RatioRays",
        description: "Nur Scatter: Strahlen durch den Ursprung für feste Quoten Y ÷ X (z. B. Umsatz je Mitarbeiter), Liste mit Semikolon getrennt, z. B. „1; 0,7; 0,35“ (k/M/B-Suffixe wie bei der Referenzlinie). Dünne graue Linie bis zum Plotrand, hohler Kreis und Beschriftung am Austritt. Die Strahlen ziehen die 0 in beide Achsen; Quoten ≤ 0 werden ignoriert. Der Tooltip zeigt dann die Quote jedes Punkts. Die Quote gilt in den Einheiten der Daten, nicht der Achsenanzeige (Y in EUR mit Achse in Mio.: „1M“ statt „1“). Leer = aus.",
        descriptionKey: "Desc_Scale_RatioRays",
        placeholder: "z. B. 1; 0,7; 0,35",
        value: ""
    });

    ratioRayUnit = new formattingSettings.TextInput({
        name: "ratioRayUnit",
        displayName: "Ratio ray unit",
        displayNameKey: "Scale_RatioRayUnit",
        description: "Zusatz hinter der Quote an den Strahlen und im Tooltip, z. B. „mEUR/Rep“. Leer = nur die Zahl.",
        descriptionKey: "Desc_Scale_RatioRayUnit",
        placeholder: "z. B. mEUR/Rep",
        value: ""
    });

    capOverflow = new formattingSettings.ToggleSwitch({
        name: "capOverflow",
        displayName: "Cap outliers at maximum",
        displayNameKey: "Scale_CapOverflow",
        description: "Macht das Skalen-Maximum hart: größere Werte werden gekappt und mit Doppelstrich markiert (Label zeigt den echten Wert). Nicht bei der gestapelten Fläche.",
        descriptionKey: "Desc_Scale_CapOverflow",
        value: false
    });

    // 1.61 (Welle 5, Punkt 7): automatic outlier cap of the Δ panels (Tukey like the P&L visual)
    capOutliers = new formattingSettings.ItemDropdown({
        name: "capOutliers",
        displayName: "Cap variance outliers",
        displayNameKey: "Scale_CapOutliers",
        description: "Kappt einzelne Abweichungen, die weit über den übrigen liegen (Tukey: über Q3 + Faktor × Interquartilsabstand, ab 8 Werten). Der gekappte Pin bzw. Balken endet an der größten regulären Abweichung, trägt den Doppelstrich und ein Dreieck in Wachstumsrichtung; die Beschriftung zeigt den echten Wert. Säulen, Balken und Linie. Aus (Standard), nur Δ-%-Pins oder Pins und Δ-Balken. Eine feste Δ-Skala (Skalen-Sync) hat Vorrang vor der Kappung der Δ-Balken.",
        descriptionKey: "Desc_Scale_CapOutliers",
        items: capOutliersItems,
        value: capOutliersItems[0]
    });

    capFactor = new formattingSettings.NumUpDown({
        name: "capFactor",
        displayName: "Outlier threshold (× IQR)",
        displayNameKey: "Scale_CapFactor",
        description: "Ab welchem Abstand eine Abweichung als Ausreißer gilt: Q3 + dieser Faktor × Interquartilsabstand der Beträge. Kleiner = mehr Kappungen. Standard 4 wie im P&L Statement byDatenWG.",
        descriptionKey: "Desc_Scale_CapFactor",
        value: 4,
        options: {
            minValue: { type: 0 /* ValidatorType.Min */, value: 1 },
            maxValue: { type: 1 /* ValidatorType.Max */, value: 20 }
        }
    });

    wfAxisBreak = new formattingSettings.ItemDropdown({
        name: "wfAxisBreak",
        displayName: "Axis break (waterfall)",
        displayNameKey: "Scale_WfAxisBreak",
        description: "Achsenschnitt (angelehnt an IBCS UN 5.3) für Wasserfälle mit großem Sockel: Anker und Zwischensummen werden mit ⫽ gekürzt, die Abweichungen darüber werden lesbar. Aus = immer nullbasiert, kein Chip. Auto = nullbasiert, der Leser schneidet per „⫽ Achse\"-Chip (hervorgehoben, wenn die Abweichungen klein gegenüber dem Sockel sind). An = geschnitten, der Chip schaltet zurück. Geschnitten wird nur, wenn alle Anker und Abweichungen oberhalb des Schnitts liegen, sonst bleibt die Achse nullbasiert.",
        descriptionKey: "Desc_Scale_WfAxisBreak",
        items: wfAxisBreakItems,
        value: wfAxisBreakItems[0]
    });

    wfBreakAt = new formattingSettings.NumUpDown({
        name: "wfBreakAt",
        displayName: "Break at value",
        displayNameKey: "Scale_WfBreakAt",
        description: "Wert, bis zu dem die Achse gestaucht wird. 0 = automatisch (runder Wert unterhalb des niedrigsten Stands). Liegt ein Anker oder eine Abweichung darunter, wird nicht geschnitten.",
        descriptionKey: "Desc_Scale_WfBreakAt",
        value: 0,
        options: {
            minValue: { type: 0 /* ValidatorType.Min */, value: 0 }
        }
    });

    syncGroup = new formattingSettings.Group({
        name: "scaleSync",
        displayName: "Scale sync",
        displayNameKey: "Group_ScaleSync",
        slices: [this.fixedMax, this.fixedMin, this.fixedVarMax, this.capOverflow, this.capOutliers, this.capFactor]
    });

    // Scatter v3: eigene Gruppe „Scatter-Achsen" (Min/Max-Fixierung + Log), nur im
    // Scatter sichtbar — logisch neben fixedMax (Sync) und den Referenzlinien
    scatterAxesGroup = new formattingSettings.Group({
        name: "scaleScatterAxes",
        displayName: "Scatter axes",
        displayNameKey: "Group_ScatterAxes",
        slices: [this.xMin, this.xMax, this.yMin, this.yMax, this.xLogScale, this.yLogScale,
            this.ratioRays, this.ratioRayUnit]
    });

    refLineGroup = new formattingSettings.Group({
        name: "scaleRefLine",
        displayName: "Reference line",
        displayNameKey: "Group_RefLine",
        slices: [this.refLine, this.refLineLabel, this.xRefLine]
    });

    // eigene Gruppe, nur im Wasserfall sichtbar (getFormattingModel)
    wfAxisGroup = new formattingSettings.Group({
        name: "scaleWfAxis",
        displayName: "Waterfall axis",
        displayNameKey: "Group_WfAxis",
        slices: [this.wfAxisBreak, this.wfBreakAt]
    });

    name: string = "scale";
    displayName: string = "Scale";
    displayNameKey: string = "Card_Scale";
    groups = [this.syncGroup, this.scatterAxesGroup, this.refLineGroup, this.wfAxisGroup];
}

export class CategoryAxisCardSettings extends FormattingSettingsCard {
    fontSize = new formattingSettings.NumUpDown({
        name: "fontSize",
        displayName: "Text size",
        displayNameKey: "CategoryAxis_FontSize",
        value: 10,
        options: {
            minValue: { type: 0 /* ValidatorType.Min */, value: 6 },
            maxValue: { type: 1 /* ValidatorType.Max */, value: 24 }
        }
    });

    name: string = "categoryAxis";
    displayName: string = "Category axis";
    displayNameKey: string = "Card_CategoryAxis";
    slices: Array<FormattingSettingsSlice> = [this.fontSize];
}

export class VisualFormattingSettingsModel extends FormattingSettingsModel {
    ibcsTitleCard = new IbcsTitleCardSettings();
    chartCard = new ChartCardSettings();
    colorsCard = new ColorsCardSettings();
    labelsCard = new LabelsCardSettings();
    commentsCard = new CommentsCardSettings();
    emptyStateCard = new EmptyStateCardSettings();
    scaleCard = new ScaleCardSettings();
    categoryAxisCard = new CategoryAxisCardSettings();

    // UX-1 (AUDIT-2026-10-UX §1.5): Soll-Kartenreihenfolge — Chart zuerst (Modus-Wahl
    // rekonfiguriert alles andere), dann Titel, Beschriftungen + Kategorienachse,
    // Farben, Skala, Kommentare, Leer-Zustand. Reine Anzeige, keine Property-Änderung.
    cards = [this.chartCard, this.ibcsTitleCard, this.labelsCard, this.categoryAxisCard,
        this.colorsCard, this.scaleCard, this.commentsCard, this.emptyStateCard];
}
