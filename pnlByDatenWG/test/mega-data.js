// Mega-table test data — the numbers of the IBCS reference sheets in
// prototype/refs/ (same source as prototype/megatable.html), shaped as the
// visual's level-column input (L1..L3 + measures, optional period).
//
//  MEGA_DEMO.statement(set) — T03 / T04 / 12A income statement (single period):
//      Sales revenue (= chain start) · Other op. income · Operating expenses
//      (costs: sign −1 + DisplayInvert) · formula rows · Gross margin (KPI)
//  MEGA_DEMO.regions()      — T01 / T02 regions, 11 months 2026-01..2026-11:
//      November = the month column of the sheet, Jan..Nov = its _November YTD.
(function () {
  const ST = {
    T03: {
      py: [713.3, 72.0, 22.0, 15.0, 45.0, 344.2, 11.0, 76.0, 56.0, 78.0, 43.0, 73.0, 132.1, 50.0],
      pl: [749.0, 75.6, 22.0, 25.0, 35.0, 361.4, 11.6, 79.8, 56.0, 76.0, 39.0, 66.0, 115.0, 52.0],
      ac: [896.4, 90.0, 20.4, 24.4, 38.8, 379.2, 15.8, 87.6, 44.4, 75.6, 53.0, 69.6, 111.1, 56.7],
      fc: [897.9, 93.0, 18.0, 22.5, 36.7, 389.0, 13.4, 83.6, 45.6, 78.6, 53.0, 68.9, 99.7, 50.5],
    },
    T04: {
      py: [751.30, 76.45, 22.01, 55.70, 45.02, 603.58, 48.66, 76.03, 56.02, 78.03, 43.02, 73.03, 132.06, 50.00],
      pl: [748.97, 75.63, 22.01, 62.77, 40.54, 589.45, 55.89, 79.83, 56.02, 76.00, 44.68, 66.00, 127.79, 52.00],
      ac: [745.89, 80.11, 27.57, 65.03, 49.68, 600.57, 54.02, 85.62, 47.46, 79.67, 53.02, 66.03, 135.31, 55.02],
      fc: [749.89, 82.45, 25.45, 65.99, 48.94, 603.45, 55.06, 88.35, 46.77, 77.99, 53.02, 66.03, 134.57, 55.02],
    },
    // 12A (PY / AC); PL from 12H, FC from 12G — "Support" instead of
    // "Maintenance", no gross margin row
    "12A": {
      py: [713, 72, 22, 6, 45, 344, 11, 76, 56, 78, 43, 73, 132, 89],
      ac: [896, 90, 10, 65, 17, 379, 54, 127, 40, 152, 53, 66, 111, 55],
      pl: [896, 90, 10, 8, 17, 379, 15, 127, 40, 114, 53, 66, 111, 55],
      fc: [1434, 144, 16, 104, 27, 606, 86, 203, 64, 243, 42, 33, 178, 88],
      labels: { mai: "Support" }, noMargin: true,
    },
  };
  // [levels, account, sort, sign, displayInvert] in ST order
  const ACC = [
    [["Sales revenue", "Licences"], "lic", 11, 1, false],
    [["Sales revenue", "Consulting"], "con", 12, 1, false],
    [["Sales revenue", "Maintenance"], "mai", 13, 1, false],
    [["Sales revenue", "Other revenue"], "orev", 14, 1, false],
    [["Other op. income"], "ooi", 21, 1, false],
    [["Operating expenses", "Purchases"], "pur", 31, -1, true],
    [["Operating expenses", "Material expenses"], "mat", 32, -1, true],
    [["Operating expenses", "Personnel expenses"], "per", 33, -1, true],
    [["Operating expenses", "Amortization"], "amo", 34, -1, true],
    [["Operating expenses", "Other op. expenses"], "oox", 35, -1, true],
    [["Investment income"], "inv", 51, 1, false],
    [["Financial income, net"], "fin", 52, 1, false],
    [["Income tax"], "tax", 61, -1, true],
    [["Profit to other investors"], "oth", 71, -1, true],
  ];
  const FORMULAS = [
    [["Operating result"], "opres", 40, "formula", "[Sales revenue]+[Other op. income]+[Operating expenses]"],
    [["Gross margin"], "gm", 41, "kpi", "[Operating result]/[Sales revenue]"],
    [["Result before tax"], "rbt", 55, "formula", "[Operating result]+[Investment income]+[Financial income, net]"],
    [["Result after tax"], "rat", 65, "formula", "[Result before tax]+[Income tax]"],
    [["Group result"], "grp", 75, "formula", "[Result after tax]+[Profit to other investors]"],
  ];

  // opt.outlier (1.5): Consulting and Purchases each +60 in AC — two outlier Δ
  // that cancel out in the operating result (m33: outlier zone of the Δ bars)
  function statement(set, opt) {
    const src = ST[set || "T03"];
    const rows = [];
    const bump = opt && opt.outlier ? { con: 60, pur: 60 } : {};
    ACC.forEach(([levels, account, sort, sign, di], i) => {
      if (src.labels && src.labels[account]) { levels = [...levels.slice(0, -1), src.labels[account]]; }
      rows.push({
        levels, account, sort, rowType: "account", formulaDef: null, sign, displayInvert: di,
        varianceInvert: false, month: null, comment: null,
        values: { ac: src.ac[i] + (bump[account] || 0), py: src.py[i], pl: src.pl[i], fc: src.fc[i] },
      });
    });
    for (const [levels, account, sort, rowType, formulaDef] of FORMULAS) {
      if (rowType === "kpi" && src.noMargin) { continue; }
      rows.push({
        levels, account, sort, rowType, formulaDef, sign: 1, displayInvert: false,
        varianceInvert: false, month: null, comment: null, values: {},
      });
    }
    return rows;
  }

  // Regions (T01): November PY PL AC | _November PY PL AC ; FC (month, YTD) from T02E
  const GROUPS = [
    ["Europe", ["Austria", "Belgium", "France", "Germany", "Poland", "Sweden", "Switzerland", "Other"]],
    ["Americas", ["Brazil", "Canada", "USA", "Other"]],
    ["Rest of World", ["Australia", "China", "Japan", "Other"]],
  ];
  const BASE = {
    "Europe:Austria": [500, 590, 559, 5078, 5611, 5509], "Europe:Belgium": [56, 72, 58, 531, 529, 484],
    "Europe:France": [140, 149, 134, 1290, 1488, 1354], "Europe:Germany": [345, 279, 260, 3124, 2815, 2850],
    "Europe:Poland": [78, 91, 86, 816, 818, 854], "Europe:Sweden": [77, 81, 86, 809, 722, 764],
    "Europe:Switzerland": [61, 70, 66, 604, 582, 678], "Europe:Other": [502, 498, 545, 5602, 6022, 5441],
    "Americas:Brazil": [119, 109, 121, 1205, 1254, 1314], "Americas:Canada": [65, 71, 59, 629, 656, 718],
    "Americas:USA": [346, 326, 311, 3406, 3124, 3239], "Americas:Other": [438, 401, 399, 4166, 4219, 4008],
    "Rest of World:Australia": [54, 66, 62, 517, 609, 588], "Rest of World:China": [266, 204, 231, 2107, 1925, 2399],
    "Rest of World:Japan": [9, 12, 11, 67, 87, 144], "Rest of World:Other": [243, 323, 266, 2531, 2099, 2145],
  };
  const FC = {
    "Europe:Austria": [590, 5426], "Europe:Belgium": [58, 597], "Europe:France": [135, 1333], "Europe:Germany": [324, 3022],
    "Europe:Poland": [66, 768], "Europe:Sweden": [65, 929], "Europe:Switzerland": [72, 678], "Europe:Other": [489, 5359],
    "Americas:Brazil": [123, 1324], "Americas:Canada": [73, 699], "Americas:USA": [378, 3190], "Americas:Other": [492, 4008],
    "Rest of World:Australia": [56, 579], "Rest of World:China": [281, 2001], "Rest of World:Japan": [8, 166], "Rest of World:Other": [262, 2647],
  };
  // FC of the sheet T01D (month, _November) — another forecast than T02E / T02F
  const FC_T01D = {
    "Europe:Austria": [690, 5426], "Europe:Belgium": [72, 597], "Europe:France": [163, 1646], "Europe:Germany": [316, 3517],
    "Europe:Poland": [105, 1054], "Europe:Sweden": [106, 929], "Europe:Switzerland": [81, 678], "Europe:Other": [662, 5359],
    "Americas:Brazil": [149, 1597], "Americas:Canada": [73, 886], "Americas:USA": [378, 3190], "Americas:Other": [492, 4008],
    "Rest of World:Australia": [77, 579], "Rest of World:China": [281, 2916], "Rest of World:Japan": [14, 175], "Rest of World:Other": [262, 2647],
  };
  const T02D_YTD = {
    "Europe:Other": [null, null, null, null, null, 5899],
    "Rest of World:China": [null, null, null, null, 2311, null],
    "Rest of World:Japan": [null, null, null, null, 139, null],
  };
  const MONTHS = ["2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06",
    "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"];

  /** month value: November = the sheet's month, the 10 months before share the rest of the YTD */
  const split = (nov, ytd, mi) => mi === 10 ? nov : Math.round((ytd - nov) / 10 * 1000) / 1000;

  // opt.multiRoot (1.8): no common "World" level, the regions are the roots
  // opt.single (1.5): Czechia and Slovakia are regions without countries
  // (Level 2 = Level 1, folded into one row) between Europe and Americas;
  // 1.5.1: Hungary is a region with exactly one child (Budapest)
  const SINGLE = { "Czechia:Czechia": [40, 44, 46, 410, 430, 452], "Slovakia:Slovakia": [22, 21, 23, 230, 228, 241],
    "Hungary:Budapest": [31, 30, 35, 300, 310, 322] };
  function regions(opt) {
    const rows = [];
    let sort = 0;
    const groups = opt && opt.single
      ? [GROUPS[0], ["Czechia", ["Czechia"]], ["Slovakia", ["Slovakia"]], ["Hungary", ["Budapest"]], ...GROUPS.slice(1)] : GROUPS;
    for (const [g, leaves] of groups) {
      for (const leaf of leaves) {
        sort++;
        const k = g + ":" + leaf;
        const b0 = BASE[k] || SINGLE[k]; const f = (opt && opt.fc === "T01D" ? FC_T01D[k] : FC[k]) || [b0[2], b0[5]];
        // 1.8.1 opt.sheet "T02D": the _November values of the sheet T02D (version 24.07.2026),
        // where it differs from T01: Other Europe AC 5 899, China PL 2 311, Japan PL 139
        const b = opt && opt.sheet === "T02D" && T02D_YTD[k] ? b0.map((x, i) => T02D_YTD[k][i] ?? x) : b0;
        MONTHS.forEach((m, mi) => rows.push({
          levels: opt && opt.multiRoot ? [g, leaf] : ["World", g, leaf], account: k, sort, rowType: "account", formulaDef: null,
          sign: 1, displayInvert: false, varianceInvert: false, month: m, comment: null,
          values: {
            py: split(b[0], b[3], mi), pl: split(b[1], b[4], mi),
            ac: split(b[2], b[5], mi), fc: split(f[0], f[1], mi),
          },
        }));
      }
    }
    return rows;
  }

  // 1.9 report month: the regions over the whole year 2026-01..2026-12 as a forecast
  // report "November FC" looks in practice — AC posted only Jan..Aug (opt.noAc: no AC data
  // at all, only PY / PL / FC), the FC measure delivers AC&FC (the actuals Jan..Aug, the
  // sheet's forecast Sep..Nov, opt.fcTo 12: also December), PY / PL the whole year.
  // Jan..Nov reproduce the sheet (November = its month, Jan..Nov = its _November YTD);
  // every December value is RM_DEC, a number the table must never print (Nov is the report month).
  const RM_DEC = 4321;
  const MONTHS12 = [...MONTHS, "2026-12"];
  function regionsRm(opt) {
    const o = opt || {};
    const rows = [];
    let sort = 0;
    for (const [g, leaves] of GROUPS) {
      for (const leaf of leaves) {
        sort++;
        const k = g + ":" + leaf;
        const b = BASE[k]; const f = (o.fc === "T01D" ? FC_T01D[k] : FC[k]) || [b[2], b[5]];
        MONTHS12.forEach((m, mi) => {
          const dec = mi === 11;
          const ac = mi <= 7 ? split(b[2], b[5], mi) : null;
          const fc = mi <= 7 ? ac : mi <= 10 ? split(f[0], f[1], mi) : (o.fcTo === 12 ? RM_DEC : null);
          const values = { py: dec ? RM_DEC : split(b[0], b[3], mi), pl: dec ? RM_DEC : split(b[1], b[4], mi) };
          if (!o.noAc) { values.ac = ac; }
          if (fc != null) { values.fc = fc; }
          rows.push({
            levels: ["World", g, leaf], account: k, sort, rowType: "account", formulaDef: null,
            sign: 1, displayInvert: false, varianceInvert: false, month: m, comment: null, values,
          });
        });
      }
    }
    return rows;
  }

  // 1.9 report month BEFORE the last actuals month: a monthly statement over 2026, revenue
  // 100 + 10 × month index, cost 60 flat; AC Jan..Aug, PY = AC − 5, PL = AC + 5, FC = AC + 1
  // over the whole year; EBIT formula and a margin KPI. Report month June: AC revenue
  // Jan..Jun 750 (all AC months: 1 080), PL 780, ΔPL −30; margin AC 52.0 % (390 / 750),
  // PL 50.0 % (390 / 780), Δ +2.0 pp — the whole period would read 55.6 % / 59.4 %.
  function statementRm() {
    const rows = [];
    const acc = [[["Revenue"], "rev", 10, 1, false], [["Cost"], "cost", 20, -1, true]];
    for (const [levels, account, sort, sign, di] of acc) {
      MONTHS12.forEach((m, mi) => {
        const v = account === "rev" ? 100 + 10 * mi : 60;
        rows.push({ levels, account, sort, rowType: "account", formulaDef: null, sign, displayInvert: di, varianceInvert: false,
          month: m, comment: null, values: { ac: mi <= 7 ? v : null, py: v - 5, pl: v + 5, fc: v + 1 } });
      });
    }
    rows.push({ levels: ["EBIT"], account: "ebit", sort: 30, rowType: "formula", formulaDef: "[Revenue]+[Cost]", sign: 1,
      displayInvert: false, varianceInvert: false, month: null, comment: null, values: {} });
    rows.push({ levels: ["Margin"], account: "mg", sort: 40, rowType: "kpi", formulaDef: "[EBIT]/[Revenue]", sign: 1,
      displayInvert: false, varianceInvert: false, month: null, comment: null, values: {} });
    return rows;
  }

  // 12G (1.1): "2025 as of May" — AC Jan..May (YTD), PY the whole year, the FY
  // outlook AC&FC (fcFy) and PL FY (plFy) on every month row (FY scalars)
  const YTD12G = [538, 54, 6, 39, 10, 227, 32, 76, 24, 92, 40, 31, 67, 33];
  const M25 = ["2025-01", "2025-02", "2025-03", "2025-04", "2025-05", "2025-06",
    "2025-07", "2025-08", "2025-09", "2025-10", "2025-11", "2025-12"];
  function statement12G() {
    const src = ST["12A"];
    const rows = [];
    ACC.forEach(([levels, account, sort, sign, di], i) => {
      if (src.labels[account]) { levels = [...levels.slice(0, -1), src.labels[account]]; }
      M25.forEach((m, mi) => rows.push({
        levels, account, sort, rowType: "account", formulaDef: null, sign, displayInvert: di,
        varianceInvert: false, month: m, comment: null,
        values: {
          ac: mi < 5 ? Math.round(YTD12G[i] / 5 * 1000) / 1000 : null,
          py: Math.round(src.py[i] / 12 * 1000) / 1000,
          fcfy: src.fc[i], plfy: src.pl[i],
        },
      }));
    });
    for (const [levels, account, sort, rowType, formulaDef] of FORMULAS) {
      rows.push({
        levels, account, sort, rowType, formulaDef, sign: 1, displayInvert: false,
        varianceInvert: false, month: null, comment: null, values: {},
      });
    }
    return rows;
  }

  /** a long structure statement (virtualization): n accounts in groups of 10 under one total */
  function long(n) {
    const rows = [];
    for (let a = 0; a < n; a++) {
      const g = "Group " + String(Math.floor(a / 10)).padStart(3, "0");
      const base = ((a * 7919) % 900) + 100;
      rows.push({
        levels: ["Total", g, "Account " + String(a).padStart(4, "0")], account: "A" + a, sort: a,
        rowType: "account", formulaDef: null, sign: 1, displayInvert: false, varianceInvert: false,
        month: null, comment: null,
        values: { ac: base, py: Math.round(base * 0.93), pl: Math.round(base * (0.9 + (a % 7) * 0.03)), fc: base + 5 },
      });
    }
    return rows;
  }

  // 1.8 (B07) ROI tree of the sheet 11A: years 2021..2027, AC up to 2025, PL 2026 / 2027 (kEUR);
  // capital turnover is a factor KPI ("KPI factor"), invested capital a stock
  const ROI_YEARS = ["2021", "2022", "2023", "2024", "2025", "2026", "2027"];
  const ROI = {
    ret: [5.0, -1.8, -3.5, 3.1, 4.1, 4.7, 5.5],
    ns: [26.1, 25.7, 26.4, 22.1, 23.8, 23.7, 27.7],
    ic: [20.1, 18.5, 19.4, 21.1, 22.9, 24.5, 24.5],
  };
  function roi(opt) {
    const rows = [];
    const acc = [[["Return"], "ret", 1, "Account"], [["Net sales"], "ns", 2, "Account"], [["Invested capital"], "ic", 3, "Account stock"]];
    for (const [levels, account, sort, rowType] of acc) {
      ROI_YEARS.forEach((y, i) => rows.push({
        levels, account, sort, rowType, formulaDef: null, sign: 1, displayInvert: false, varianceInvert: false,
        month: y, comment: null,
        values: i < 5 ? { ac: ROI[account][i] * 1000 } : { pl: ROI[account][i] * 1000 },
      }));
    }
    const ct = opt && opt.ctPct ? "KPI" : "KPI factor";
    for (const [levels, account, sort, rowType, formulaDef] of [
      [["Return on sales"], "ros", 10, "KPI", "[Return]/[Net sales]"],
      [["Capital turnover"], "ct", 11, ct, "[Net sales]/[Invested capital]"],
      [["Return on investment"], "roi", 12, "KPI", "[Return on sales]*[Capital turnover]"],
    ]) {
      rows.push({ levels, account, sort, rowType, formulaDef, sign: 1, displayInvert: false, varianceInvert: false,
        month: null, comment: null, values: {} });
    }
    return rows;
  }

  window.MEGA_DEMO = { statement, statement12G, long, regions, regionsRm, statementRm, roi, months: MONTHS, RM_DEC };
})();
