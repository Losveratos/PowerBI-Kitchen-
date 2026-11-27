/*
 * 1.9 report month (columns.reportMonth, columns.reportMonthFixed, data role
 * reportMonth): the month the month block, the end of the _YTD window, the
 * "_Nov" marker, the reporting date of stocks and the cross-highlight talk
 * about. The pure parts live here (no Power BI import, unit-tested in node by
 * test/engine-test.js); the visual hands in its model, its labels and its
 * settings (Visual.mtdIndex).
 *
 *  · ac       (default) the last month with AC data anywhere in the model,
 *             the last month of the period without any AC: the behaviour up
 *             to 1.8, pixel-identical
 *  · minuend  the last month with data of the analysed scenario: AC as ac,
 *             FC the last month with AC or FC data (AC&FC), PL the last PL
 *             month. Without an AC binding FC or PL alone decide
 *  · period   the last month of the bound period (follows a slicer on it)
 *  · fixed    the month named in columns.reportMonthFixed
 *
 * A bound, non-empty role reportMonth wins over the property and is resolved
 * like the fixed text. A text that names no month of the period falls back to
 * ac (the visual says so in its warnings).
 */
import { parsePeriod, PnlModel } from "./engine";

export type ReportMonthMode = "ac" | "minuend" | "period" | "fixed";
export const REPORT_MONTH_MODES: ReportMonthMode[] = ["ac", "minuend", "period", "fixed"];

/** the scenarios a report month can follow */
export type ReportMonthScen = "ac" | "fc" | "pl";

/** a format-pane value as a mode; anything unknown is the default ac */
export function reportMonthMode(v: unknown): ReportMonthMode {
    const s = String(v ?? "");
    return (REPORT_MONTH_MODES as string[]).includes(s) ? s as ReportMonthMode : "ac";
}

/** index of the last month in which any row of the model carries a value of the scenario, -1 = none */
export function lastMonthWith(model: PnlModel, sc: ReportMonthScen): number {
    const n = model.months.length;
    let idx = -1;
    for (const node of model.byId.values()) {
        const arr = node.series[sc];
        if (!arr) { continue; }
        for (let i = n - 1; i > idx; i--) {
            if (arr[i] != null) { idx = i; break; }
        }
        if (idx === n - 1) { break; }
    }
    return idx;
}

const pad2 = (n: number): string => String(n).padStart(2, "0");
const validYm = (y: number, m: number): boolean => y >= 1900 && y <= 2200 && m >= 1 && m <= 12;

/**
 * A raw value (text, number or date, from the role or the text field) as a
 * text token, null when it is empty. Dates become "YYYY-MM-DD"; the numbers
 * 202611 and 20261130 become "2026-11" and "2026-11-30"; "11.2026" or
 * "11/2026" become "2026-11". Everything else stays the trimmed text.
 */
export function reportMonthToken(raw: unknown): string | null {
    if (raw == null) { return null; }
    if (raw instanceof Date) {
        if (isNaN(raw.getTime())) { return null; }
        return `${raw.getFullYear()}-${pad2(raw.getMonth() + 1)}-${pad2(raw.getDate())}`;
    }
    const s = String(raw).trim();
    if (s === "") { return null; }
    let m = /^(\d{4})(\d{2})$/.exec(s);
    if (m && validYm(Number(m[1]), Number(m[2]))) { return `${m[1]}-${m[2]}`; }
    m = /^(\d{4})(\d{2})(\d{2})$/.exec(s);
    if (m && validYm(Number(m[1]), Number(m[2]))) { return `${m[1]}-${m[2]}-${m[3]}`; }
    m = /^(\d{1,2})[./](\d{4})$/.exec(s);
    if (m && validYm(Number(m[2]), Number(m[1]))) { return `${m[2]}-${pad2(Number(m[1]))}`; }
    // a whole-number epoch stamp in milliseconds (a date measure handed over as a number)
    if (/^\d{11,}$/.test(s)) {
        const d = new Date(Number(s));
        if (!isNaN(d.getTime())) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
    }
    return s;
}

/** lower case, umlauts folded, a trailing dot dropped ("Nov." = "nov") */
function fold(s: string): string {
    return s.trim().toLowerCase().replace(/\.$/, "")
        .replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "s");
}

/**
 * Index of a token among the period keys, -1 = no month matches. In this order:
 * the exact key ("2026-11"), a label of the key (`labels`: the month names the
 * visual prints for it in the report language, "Nov", "November", "11月"), the
 * calendar month (engine.parsePeriod: "Nov", "November", "11", "2026-11" against
 * date keys "2026-11-01"; a year in the token must match a year in the key).
 * Several hits (two years on the axis): the last one.
 */
export function resolveMonthIndex(months: string[], token: string, labels?: (key: string) => string[]): number {
    const t = fold(token);
    if (t === "") { return -1; }
    for (let i = months.length - 1; i >= 0; i--) {
        if (fold(months[i]) === t) { return i; }
    }
    if (labels) {
        for (let i = months.length - 1; i >= 0; i--) {
            if (labels(months[i]).some(l => fold(l) === t)) { return i; }
        }
    }
    // years = false: a bare year ("2026") is no month, neither as token nor as key
    const p = parsePeriod(token, false);
    if (!p) { return -1; }
    for (let i = months.length - 1; i >= 0; i--) {
        const k = parsePeriod(months[i], false);
        if (k && k.m === p.m && (p.y == null || k.y == null || k.y === p.y)) { return i; }
    }
    return -1;
}

/** what decides the report month besides the mode: the role, the fixed text, or nothing */
export interface ReportMonthPick {
    /** the token to resolve (role value or fixed text), null = none */
    token: string | null;
    /** "role" when the bound role carries a value, "fixed" for the text field, null otherwise */
    source: "role" | "fixed" | null;
}

/** the role wins when it carries a value; the fixed text counts in mode fixed only */
export function reportMonthPick(mode: ReportMonthMode, fixedText: unknown, roleToken: string | null): ReportMonthPick {
    if (roleToken != null) { return { token: roleToken, source: "role" }; }
    if (mode === "fixed") { return { token: reportMonthToken(fixedText), source: "fixed" }; }
    return { token: null, source: null };
}

export interface ReportMonthArgs {
    /** number of months on the period axis */
    n: number;
    mode: ReportMonthMode;
    /** the analysed scenario (mode minuend); the classic table passes ac */
    minuend: ReportMonthScen;
    /** lastMonthWith of AC, FC and PL (-1 = none or unbound) */
    last: Record<ReportMonthScen, number>;
    /**
     * the resolved role / fixed month: an index, -1 when the token names no
     * month (or the fixed text is empty), null when neither applies
     */
    fixed: number | null;
}

/** THE report month: an index into the months, -1 without a period axis */
export function reportMonthIndex(a: ReportMonthArgs): number {
    const n = a.n;
    if (n <= 0) { return -1; }
    const ac = a.last.ac >= 0 && a.last.ac < n ? a.last.ac : n - 1;
    if (a.fixed != null) { return a.fixed >= 0 && a.fixed < n ? a.fixed : ac; }
    if (a.mode === "period") { return n - 1; }
    if (a.mode === "minuend") {
        if (a.minuend === "fc") {
            const f = Math.max(a.last.ac, a.last.fc);
            return f >= 0 && f < n ? f : ac;
        }
        if (a.minuend === "pl") { return a.last.pl >= 0 && a.last.pl < n ? a.last.pl : ac; }
    }
    return ac;
}
