// unit tests for the calc engine (F1–F4, F7) — plain node, no test framework
const esbuild = require("esbuild");
const path = require("path");
const assert = require("assert");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(__dirname, ".tmp-engine.cjs");

// 1.9 the pure report-month helpers (src/reportmonth.ts) travel in the same bundle
esbuild.buildSync({
    stdin: { contents: 'export * from "./src/engine"; export * from "./src/reportmonth";', resolveDir: ROOT, loader: "ts" },
    bundle: true, format: "cjs", platform: "node", outfile: OUT,
});
const E = require("./.tmp-engine.cjs");

const row = (id, parent, over = {}) => ({
    id, parent, name: over.name ?? id, sort: over.sort ?? 0,
    rowType: over.rowType ?? "account", formulaDef: over.formulaDef ?? null,
    sign: over.sign ?? 1, displayInvert: over.displayInvert ?? false,
    varianceInvert: over.varianceInvert ?? false, values: over.values ?? {}, index: 0,
});

let n = 0;
const test = (name, fn) => { fn(); n++; console.log("  ok · " + name); };

// F1 — unbalanced parent-child hierarchy + orphan bucket
test("unbalanced tree, levels, orphans", () => {
    const m = E.buildModel([
        row("root", null, { rowType: "subtotal" }),
        row("a", "root", { values: { ac: 10 } }),
        row("b", "root", { rowType: "subtotal" }),
        row("b1", "b", { values: { ac: 5 } }),
        row("b11", "b1", { values: { ac: 2 } }),
        row("lost", "nope", { values: { ac: 7 } }),
    ], "Unassigned");
    assert.equal(m.maxDepth, 4);
    assert.equal(m.byId.get("a").level, 1);
    assert.equal(m.byId.get("b11").level, 3);
    const orphanRoot = m.roots.find(r => r.isOrphanBucket);
    assert.ok(orphanRoot, "orphan bucket exists");
    assert.equal(orphanRoot.children[0].row.id, "lost");
    assert.equal(orphanRoot.computed.ac, 7);
    assert.ok(m.warnings.some(w => w.includes("orphan")));
});

// F2 — subtotals sum children with sign convention; account with children adds own value
test("subtotal sums with sign; postable parent", () => {
    const m = E.buildModel([
        row("gp", null, { rowType: "subtotal" }),
        row("rev", "gp", { sign: 1, values: { ac: 100, py: 90 } }),
        row("cogs", "gp", { sign: -1, values: { ac: 40, py: 38 } }),
        row("post", null, { values: { ac: 5 } }),
        row("postChild", "post", { values: { ac: 3 } }),
    ], "U");
    assert.equal(m.byId.get("gp").computed.ac, 60);   // 100 - 40
    assert.equal(m.byId.get("gp").computed.py, 52);
    assert.equal(m.byId.get("post").computed.ac, 8);  // own 5 + child 3
});

// F2 — formula rows: EBITDA, formula-on-formula, cycle, unknown ref, div/0
test("formula engine", () => {
    const m = E.buildModel([
        row("rev", null, { values: { ac: 200, pl: 180 } }),
        row("opex", null, { sign: -1, values: { ac: 80, pl: 90 } }),
        row("ebitda", null, { rowType: "formula", formulaDef: "[rev]+[opex]" }),
        row("margin", null, { rowType: "kpi", formulaDef: "[ebitda]/[rev]" }),
        row("half", null, { rowType: "formula", formulaDef: "[rev]*0.5-10" }),
        row("c1", null, { rowType: "formula", formulaDef: "[c2]" }),
        row("c2", null, { rowType: "formula", formulaDef: "[c1]" }),
        row("bad", null, { rowType: "formula", formulaDef: "[missing]+1" }),
        row("div0", null, { rowType: "formula", formulaDef: "[rev]/([rev]-[rev])" }),
    ], "U");
    assert.equal(m.byId.get("ebitda").computed.ac, 120);   // 200 + (-80)
    assert.equal(m.byId.get("ebitda").computed.pl, 90);
    assert.equal(m.byId.get("margin").computed.ac, 0.6);   // formula referencing formula
    assert.equal(m.byId.get("half").computed.ac, 90);
    assert.ok(m.byId.get("c1").error.includes("cycle"));
    assert.ok(m.byId.get("c2").error.includes("cycle"));
    assert.ok(m.byId.get("bad").error.includes("missing"));
    assert.equal(m.byId.get("div0").computed.ac, null);    // div by zero -> null, no crash
    // formula rows never leak into parent sums
    const m2 = E.buildModel([
        row("s", null, { rowType: "subtotal" }),
        row("x", "s", { values: { ac: 10 } }),
        row("f", "s", { rowType: "formula", formulaDef: "[x]*2" }),
    ], "U");
    assert.equal(m2.byId.get("s").computed.ac, 10); // not 30
});

// F3 — acceptance criterion from the spec:
// costs raw 50 vs plan raw 60, sign -1 => display 50, delta +10, green
test("sign / display / variance invert", () => {
    const m = E.buildModel([
        row("cost", null, { sign: -1, displayInvert: true, values: { ac: 50, pl: 60 } }),
    ], "U");
    const node = m.byId.get("cost");
    assert.equal(node.computed.ac, -50);
    assert.equal(E.displayValue(node, "ac"), 50);
    const v = E.variance(node, "pl");
    assert.equal(v.delta, 10);         // -50 - (-60)
    assert.equal(v.good, true);        // below plan on a cost row = good
    // varianceInvert flips color when data arrives already signed without sign convention
    const m2 = E.buildModel([
        row("cost2", null, { varianceInvert: true, values: { ac: 50, pl: 60 } }),
    ], "U");
    const v2 = E.variance(m2.byId.get("cost2"), "pl");
    assert.equal(v2.delta, -10);
    assert.equal(v2.good, true);       // 10 below plan, inverted -> good
});

// F4 — variance against selectable reference
test("variance vs py / pl, delta pct", () => {
    const m = E.buildModel([
        row("rev", null, { values: { ac: 110, py: 100, pl: 120 } }),
    ], "U");
    const node = m.byId.get("rev");
    const vsPy = E.variance(node, "py");
    assert.equal(vsPy.delta, 10);
    assert.ok(Math.abs(vsPy.deltaPct - 0.1) < 1e-9);
    assert.equal(vsPy.good, true);
    const vsPl = E.variance(node, "pl");
    assert.equal(vsPl.delta, -10);
    assert.equal(vsPl.good, false);
    // null-safe
    const m2 = E.buildModel([row("x", null, { values: { ac: 5 } })], "U");
    assert.equal(E.variance(m2.byId.get("x"), "py").delta, null);
});

// F7 — flatten with collapse state + expand-to-level
test("flatten / collapse to level", () => {
    const m = E.buildModel([
        row("r", null, { rowType: "subtotal" }),
        row("r1", "r", { rowType: "subtotal", sort: 1 }),
        row("r11", "r1", { values: { ac: 1 } }),
        row("r2", "r", { sort: 2, values: { ac: 2 } }),
    ], "U");
    assert.deepEqual(E.flattenVisible(m.roots, new Set()).map(x => x.row.id), ["r", "r1", "r11", "r2"]);
    assert.deepEqual(E.flattenVisible(m.roots, new Set(["r1"])).map(x => x.row.id), ["r", "r1", "r2"]);
    const c1 = E.collapseToLevel(m.roots, 1);
    assert.deepEqual(E.flattenVisible(m.roots, c1).map(x => x.row.id), ["r"]);
    const c2 = E.collapseToLevel(m.roots, 2);
    assert.deepEqual(E.flattenVisible(m.roots, c2).map(x => x.row.id), ["r", "r1", "r2"]);
});

// review fix — parent-child cycle rows surface in the orphan bucket, never vanish
test("parent-child cycle -> orphan bucket + warning", () => {
    const m = E.buildModel([
        row("root", null, { values: { ac: 1 } }),
        row("x", "y", { values: { ac: 10 } }),
        row("y", "x", { values: { ac: 20 } }),
    ], "U");
    const bucket = m.roots.find(r => r.isOrphanBucket);
    assert.ok(bucket, "bucket exists");
    assert.deepEqual(bucket.children.map(c => c.row.id).sort(), ["x", "y"]);
    assert.equal(bucket.computed.ac, 30);              // values kept, not lost
    assert.ok(m.warnings.some(w => w.includes("cycle")));
    // flatten must terminate (cycle links were cut)
    assert.equal(E.flattenVisible(m.roots, new Set()).length, 4);
});

// review fix — subtotal own value is a per-scenario fallback (PY aggregate-only data)
test("subtotal per-scenario own-value fallback", () => {
    const m = E.buildModel([
        row("s", null, { rowType: "subtotal", values: { ac: 999, py: 95 } }),
        row("s1", "s", { values: { ac: 60 } }),
        row("s2", "s", { values: { ac: 40 } }),
    ], "U");
    const s = m.byId.get("s");
    assert.equal(s.computed.ac, 100);  // children win over own 999
    assert.equal(s.computed.py, 95);   // no child data for PY -> own value
});

// review fix — SignConvention on a subtotal applies to its aggregate
test("subtotal sign flips child aggregate", () => {
    const m = E.buildModel([
        row("gp", null, { rowType: "subtotal" }),
        row("rev", "gp", { values: { ac: 100 } }),
        row("costs", "gp", { rowType: "subtotal", sign: -1 }),
        row("k1", "costs", { values: { ac: 40 } }),
        row("k2", "costs", { values: { ac: 10 } }),
    ], "U");
    assert.equal(m.byId.get("costs").computed.ac, -50);
    assert.equal(m.byId.get("gp").computed.ac, 50);
});

// review fix — subtree under a non-contributing row warns instead of silent loss
test("separator with children warns", () => {
    const m = E.buildModel([
        row("total", null, { rowType: "subtotal" }),
        row("sec", "total", { rowType: "separator" }),
        row("a", "sec", { values: { ac: 100 } }),
        row("b", "total", { values: { ac: 5 } }),
    ], "U");
    assert.equal(m.byId.get("total").computed.ac, 5);  // documented limitation...
    assert.ok(m.warnings.some(w => w.includes("sec"))); // ...but never silent
});

// review fix — German row types + tolerant sign/bool parsing
test("German row types, sign and bool parsing", () => {
    assert.equal(E.parseRowType("Zwischensumme"), "subtotal");
    assert.equal(E.parseRowType("Kennzahl"), "kpi");
    assert.equal(E.parseRowType("Marge"), "kpi");
    assert.equal(E.parseRowType("Trennzeile"), "separator");
    assert.equal(E.parseRowType("Konto"), "account");
    assert.equal(E.parseSign("-1"), -1);
    assert.equal(E.parseSign(-1), -1);
    assert.equal(E.parseSign("-"), -1);
    assert.equal(E.parseSign("negativ"), -1);
    assert.equal(E.parseSign("1"), 1);
    assert.equal(E.parseSign("Erlös"), 1);
    assert.equal(E.parseBool("wahr"), true);
    assert.equal(E.parseBool("j"), true);
    assert.equal(E.parseBool("falsch"), false);
});

// review fix — formula errors poison consumers visibly instead of silent null
test("formula error propagates to consumers", () => {
    const m = E.buildModel([
        row("a", null, { values: { ac: 1 } }),
        row("bad", null, { rowType: "formula", formulaDef: "[missing]" }),
        row("user", null, { rowType: "formula", formulaDef: "[bad]+[a]" }),
    ], "U");
    assert.ok(m.byId.get("user").error.includes("ref [bad]"));
    assert.equal(m.byId.get("user").computed.ac, null);
});

// star-schema mode — flattened L1..Ln level columns
const lrow = (levels, over = {}) => ({
    levels,
    account: over.account ?? null, name: over.name ?? null, sort: over.sort ?? null,
    rowType: over.rowType ?? "account", formulaDef: over.formulaDef ?? null,
    sign: over.sign ?? 1, displayInvert: over.displayInvert ?? false,
    varianceInvert: over.varianceInvert ?? false, values: over.values ?? {},
    month: over.month ?? null, comment: over.comment ?? null, index: over.index ?? 0,
    ...(over.stock ? { stock: over.stock } : {}), ...(over.flow ? { flow: true } : {}),
});
const buildLevels = (levelRows, label = "U") => {
    const lr = E.rowsFromLevels(levelRows);
    return E.buildModel(lr.rows, label, lr.months);
};

test("levels: ragged via trailing nulls AND repeated values", () => {
    const m = buildLevels([
        lrow(["Umsatz", "Produkte", null], { values: { ac: 100 }, index: 0 }),
        lrow(["Umsatz", "Service", null], { values: { ac: 50 }, index: 1 }),
        lrow(["Sonstiges", "Sonstiges", "Sonstiges"], { values: { ac: 7 }, index: 2 }), // repeat -> depth 1
        lrow(["Opex", "Personal", "Löhne"], { sign: -1, values: { ac: 30 }, index: 3 }),
        lrow(["Opex", "Personal", "Sozial"], { sign: -1, values: { ac: 10 }, index: 4 }),
    ]);
    assert.equal(m.roots.length, 3);                       // Umsatz, Sonstiges, Opex
    const umsatz = m.roots.find(r => r.row.name === "Umsatz");
    assert.equal(umsatz.computed.ac, 150);
    assert.equal(umsatz.children.length, 2);
    const sonst = m.roots.find(r => r.row.name === "Sonstiges");
    assert.equal(sonst.hasChildren, false);                // repeat ended the branch
    assert.equal(sonst.computed.ac, 7);
    const opex = m.roots.find(r => r.row.name === "Opex");
    assert.equal(opex.computed.ac, -40);                   // sign -1 leaves
    assert.equal(m.maxDepth, 3);
});

// 1.4.2 — sort column on another scale than the data index (SortOrder = 6 × position, rows arrive by account id):
// a synthetic intermediate level must not hand its placeholder index up to the root
test("levels: root order follows the sort column through synthetic intermediate levels", () => {
    const m = buildLevels([
        lrow(["Umsatz", "Segment A", "EMEA"], { account: "400100", sort: 30, values: { ac: 100 }, index: 0 }),
        lrow(["Sonstiges Ergebnis", "Erträge", "Anlagenabgänge"], { account: "440000", sort: 29604, values: { ac: 5 }, index: 1 }),
        lrow(["Material", "Kaufteile", "Mechanik"], { account: "500000", sign: -1, sort: 13152, values: { ac: 40 }, index: 2 }),
        lrow(["Rohertrag"], { account: "F-GP", rowType: "formula", formulaDef: "[Umsatz]+[Material]", sort: 23352, index: 3 }),
    ]);
    assert.deepEqual(m.roots.map(r => r.row.name), ["Umsatz", "Material", "Rohertrag", "Sonstiges Ergebnis"]);
    assert.equal(m.byId.get("F-GP").computed.ac, 60);
});

test("levels: without a sort column the data order still decides", () => {
    const m = buildLevels([
        lrow(["B", "b1", "x"], { values: { ac: 1 }, index: 0 }),
        lrow(["A", "a1", "y"], { values: { ac: 2 }, index: 1 }),
    ]);
    assert.deepEqual(m.roots.map(r => r.row.name), ["B", "A"]);
});

test("levels: same-path aggregation + aggregate row becomes subtotal fallback", () => {
    const m = buildLevels([
        lrow(["Umsatz", "Produkte"], { values: { ac: 60 }, index: 0 }),
        lrow(["Umsatz", "Produkte"], { values: { ac: 40 }, index: 1 }),   // finer fact grain
        lrow(["Umsatz"], { values: { py: 90 }, index: 2 }),               // PY aggregate-only row
    ]);
    const umsatz = m.roots.find(r => r.row.name === "Umsatz");
    assert.equal(umsatz.children.length, 1);
    assert.equal(umsatz.children[0].computed.ac, 100);     // 60+40 aggregated
    assert.equal(umsatz.computed.ac, 100);                 // children win for AC
    assert.equal(umsatz.computed.py, 90);                  // own-value fallback for PY
});

test("levels: synthetic parents inherit uniform display/variance invert", () => {
    const m = buildLevels([
        lrow(["Opex", "Personal", "Löhne"], { sign: -1, displayInvert: true, values: { ac: 30 }, index: 0 }),
        lrow(["Opex", "Personal", "Sozial"], { sign: -1, displayInvert: true, values: { ac: 10 }, index: 1 }),
        lrow(["Opex", "Material"], { sign: -1, displayInvert: true, values: { ac: 5 }, index: 2 }),
        lrow(["Mixed", "A"], { displayInvert: true, values: { ac: 1 }, index: 3 }),
        lrow(["Mixed", "B"], { displayInvert: false, values: { ac: 2 }, index: 4 }),
    ]);
    const opex = m.roots.find(r => r.row.name === "Opex");
    assert.equal(opex.computed.ac, -45);
    assert.equal(opex.row.displayInvert, true);            // inherited transitively
    assert.equal(E.displayValue(opex, "ac"), 45);
    const pers = opex.children.find(c => c.row.name === "Personal");
    assert.equal(pers.row.displayInvert, true);
    const mixed = m.roots.find(r => r.row.name === "Mixed");
    assert.equal(mixed.row.displayInvert, false);          // children disagree -> no inherit
});

test("levels: formula rows reference by unique name", () => {
    const m = buildLevels([
        lrow(["Umsatzerlöse", "Produkte"], { values: { ac: 100 }, index: 0 }),
        lrow(["Betriebsaufwand", "Material"], { sign: -1, values: { ac: 40 }, index: 1 }),
        lrow(["EBITDA"], { rowType: "formula", formulaDef: "[Umsatzerlöse]+[Betriebsaufwand]", index: 2 }),
        lrow(["Marge"], { rowType: "kpi", formulaDef: "[EBITDA]/[Umsatzerlöse]", index: 3 }),
    ]);
    const byName = n => [...m.byId.values()].find(x => x.row.name === n);
    assert.equal(byName("EBITDA").computed.ac, 60);
    assert.equal(byName("Marge").computed.ac, 0.6);
});

// v0.3 — month grain: series, YTD sums, FY first-wins, formula series, minuend
test("monthly aggregation: series + FY scalars + subtotal rollup", () => {
    const m = buildLevels([
        lrow(["Umsatz", "Produkte"], { month: "2026-01", values: { ac: 10, py: 9, fcfy: 250, plfy: 240 }, index: 0 }),
        lrow(["Umsatz", "Produkte"], { month: "2026-02", values: { ac: 12, py: 10, fcfy: 250, plfy: 240 }, index: 1 }),
        lrow(["Umsatz", "Service"], { month: "2026-01", values: { ac: 5 }, index: 2 }),
        lrow(["Umsatz", "Service"], { month: "2026-02", values: { ac: 6 }, index: 3 }),
        lrow(["Opex", "Material"], { sign: -1, month: "2026-01", values: { ac: 4 }, index: 4 }),
        lrow(["Opex", "Material"], { sign: -1, month: "2026-02", values: { ac: 5 }, index: 5 }),
        lrow(["EBITDA"], { rowType: "formula", formulaDef: "[Umsatz]+[Opex]", index: 6 }),
    ]);
    assert.deepEqual(m.months, ["2026-01", "2026-02"]);
    const prod = [...m.byId.values()].find(x => x.row.name === "Produkte");
    assert.equal(prod.computed.ac, 22);                  // YTD sum
    assert.equal(prod.computed.fcfy, 250);               // first-wins, NOT 500
    assert.equal(prod.computed.plfy, 240);
    assert.deepEqual(prod.series.ac, [10, 12]);
    const umsatz = m.roots.find(r => r.row.name === "Umsatz");
    assert.deepEqual(umsatz.series.ac, [15, 18]);        // children summed per month
    const opex = m.roots.find(r => r.row.name === "Opex");
    assert.deepEqual(opex.series.ac, [-4, -5]);          // sign applied
    const ebitda = [...m.byId.values()].find(x => x.row.name === "EBITDA");
    assert.equal(ebitda.computed.ac, 33 - 9);            // 33 rev - 9 opex
    assert.deepEqual(ebitda.series.ac, [11, 13]);        // formula evaluated per month
});

test("variance minuend FC vs PL (FY outlook block)", () => {
    const m = E.buildModel([
        row("rev", null, { values: { ac: 100, fcfy: 250, plfy: 240 } }),
    ], "U");
    const v = E.variance(m.byId.get("rev"), "plfy", "fcfy");
    assert.equal(v.delta, 10);
    assert.equal(v.good, true);
    assert.ok(Math.abs(v.deltaPct - 10 / 240) < 1e-9);
});

test("isZeroRow + revenueBase", () => {
    const m = E.buildModel([
        row("zero", null, { values: { ac: 0, py: 0 }, sort: 1 }),
        row("rev", null, { values: { ac: 100 }, sort: 2 }),
        row("kpiRow", null, { rowType: "kpi", formulaDef: "[rev]/[rev]", sort: 3 }),
    ], "U");
    assert.equal(E.isZeroRow(m.byId.get("zero")), true);
    assert.equal(E.isZeroRow(m.byId.get("rev")), false);
    assert.equal(E.revenueBase(m).row.id, "zero");       // first contributing root
    assert.equal(E.revenueBase(m, "rev").row.id, "rev"); // explicit override wins
});

// parser hygiene
test("formula parser rejects garbage cleanly", () => {
    const mk = def => E.buildModel([
        row("a", null, { values: { ac: 1 } }),
        row("f", null, { rowType: "formula", formulaDef: def }),
    ], "U").byId.get("f");
    assert.ok(mk("[a]+").error);
    assert.ok(mk("([a]").error);
    assert.ok(mk("[a] [a]").error);
    assert.ok(mk("").error);
    assert.equal(mk("-[a]+2,5").computed.ac, 1.5); // unary minus + decimal comma
});

// v0.6 — formula operands for the value driver tree (DuPont)
test("formulaOperands: DuPont chain, mixed ops, unknown refs", () => {
    const m = E.buildModel([
        row("Sales", null, { name: "Sales", values: { ac: 1000 } }),
        row("Ret", null, { name: "Ret", values: { ac: 100 } }),
        row("Cap", null, { name: "Cap", values: { ac: 500 } }),
        row("ROS", null, { name: "ROS", rowType: "kpi", formulaDef: "[Ret]/[Sales]" }),
        row("CT", null, { name: "CT", rowType: "kpi", formulaDef: "[Sales]/[Cap]" }),
        row("ROI", null, { name: "ROI", rowType: "kpi", formulaDef: "[ROS]*[CT]" }),
        row("mix", null, { rowType: "formula", formulaDef: "[Ret]*[CT]+[Cap]" }),
        row("minus", null, { rowType: "formula", formulaDef: "[Sales]-[Ret]" }),
        row("nested", null, { rowType: "formula", formulaDef: "[Sales]-([Ret]-[Cap])" }),
        row("scaled", null, { rowType: "formula", formulaDef: "[Ret]*2" }),
        row("ghost", null, { rowType: "formula", formulaDef: "[nope]+[alsoNope]" }),
        row("halfGhost", null, { rowType: "formula", formulaDef: "[Sales]+[nope]" }),
        row("broken", null, { rowType: "formula", formulaDef: "[Sales]+" }),
        row("plain", null, { values: { ac: 1 } }),
    ], "U");
    const resolve = E.nodeResolver(m);
    const ops = id => E.formulaOperands(m.byId.get(id), resolve)
        .map(o => o.op + o.child.row.name);

    // multiplication and division: one branch operator for the whole group
    assert.deepEqual(ops("ROI"), ["×ROS", "×CT"]);
    assert.deepEqual(ops("ROS"), ["÷Ret", "÷Sales"]);
    assert.deepEqual(ops("CT"), ["÷Sales", "÷Cap"]);
    // the operands are real nodes with computed values (ROI = 0.1 * 2 = 0.2)
    const roi = E.formulaOperands(m.byId.get("ROI"), resolve);
    assert.equal(roi.length, 2);
    assert.equal(roi[0].child.computed.ac, 0.1);
    assert.equal(roi[1].child.computed.ac, 2);
    // mixed / additive formulas keep the operator per edge
    assert.deepEqual(ops("mix"), ["×Ret", "×CT", "+Cap"]);
    assert.deepEqual(ops("minus"), ["+Sales", "−Ret"]);
    assert.deepEqual(ops("nested"), ["+Sales", "−Ret", "+Cap"]);   // -(-Cap) adds again
    assert.deepEqual(ops("scaled"), ["+Ret"]);                     // literals are no operands
    // unresolvable references drop out, a parse error yields nothing
    assert.deepEqual(ops("ghost"), []);
    assert.deepEqual(ops("halfGhost"), ["+Sales"]);
    assert.deepEqual(ops("broken"), []);
    assert.deepEqual(ops("plain"), []);                            // no formula at all
});

test("formulaOperands: name resolution in level mode", () => {
    const m = buildLevels([
        lrow(["Umsatzerlöse", "Produkte"], { values: { ac: 100 }, index: 0 }),
        lrow(["Betriebsaufwand", "Material"], { sign: -1, values: { ac: 40 }, index: 1 }),
        lrow(["EBITDA"], { rowType: "formula", formulaDef: "[Umsatzerlöse]+[Betriebsaufwand]", index: 2 }),
        lrow(["Marge"], { rowType: "kpi", formulaDef: "[EBITDA]/[Umsatzerlöse]", index: 3 }),
    ]);
    const resolve = E.nodeResolver(m);
    const byName = nm => [...m.byId.values()].find(x => x.row.name === nm);
    const marge = E.formulaOperands(byName("Marge"), resolve);
    assert.deepEqual(marge.map(o => o.op), ["÷", "÷"]);
    assert.deepEqual(marge.map(o => o.child.row.name), ["EBITDA", "Umsatzerlöse"]);
    assert.equal(marge[0].child.computed.ac, 60);                  // synthetic path id resolved by name
    const ebitda = E.formulaOperands(byName("EBITDA"), resolve);
    assert.deepEqual(ebitda.map(o => o.op + o.child.row.name), ["+Umsatzerlöse", "+Betriebsaufwand"]);
});

// v0.15 — syntheticTotal: the virtual root of a driver tree that has no
// formula row to start from. It must behave exactly like a subtotal row.
test("syntheticTotal: sums the model roots per scenario", () => {
    const m = E.buildModel([
        row("A", null, { rowType: "subtotal" }),
        row("a1", "A", { values: { ac: 10, py: 8, pl: 9, fcfy: 100, plfy: 90 } }),
        row("a2", "A", { values: { ac: 5, py: 4, pl: 5, fcfy: 50, plfy: 45 } }),
        row("B", null, { rowType: "subtotal" }),
        row("b1", "B", { values: { ac: 7, py: 6, pl: 7, fcfy: 70, plfy: 66 } }),
    ], "U");
    const t = E.syntheticTotal(m);
    assert.equal(t.row.id, E.TOTAL_ID);
    assert.equal(E.TOTAL_ID, "__TOTAL__");
    assert.equal(t.row.rowType, "subtotal");
    assert.equal(t.row.sign, 1);
    assert.equal(t.row.name, "");                    // the view supplies the label
    assert.equal(t.level, 0);
    assert.ok(t.hasChildren);
    assert.equal(t.children.length, 2);
    assert.ok(!m.byId.has(E.TOTAL_ID), "the virtual root is no row of the model");
    assert.equal(t.computed.ac, 22);
    assert.equal(t.computed.py, 18);
    assert.equal(t.computed.pl, 21);
    // FY scalars roll up here exactly like in the engine's subtotal branch —
    // their first-wins rule lives one level below, in aggregateMonthly
    assert.equal(t.computed.fcfy, 220);
    assert.equal(t.computed.plfy, 201);
});

test("syntheticTotal: sign weighting, ratio roots, single root, empty model", () => {
    // a cost root with sign −1 subtracts, exactly as under a subtotal parent
    const m = E.buildModel([
        row("rev", null, { rowType: "subtotal" }),
        row("r1", "rev", { values: { ac: 100 } }),
        row("cost", null, { rowType: "subtotal", sign: -1 }),
        row("c1", "cost", { values: { ac: 40 } }),
    ], "U");
    assert.equal(m.byId.get("cost").computed.ac, -40);
    assert.equal(E.syntheticTotal(m).computed.ac, 60);

    // ratio and separator roots never contribute to a sum (contributes())
    const m2 = E.buildModel([
        row("A", null, { values: { ac: 10 } }),
        row("K", null, { rowType: "kpi", formulaDef: "[A]/[A]" }),
        row("S", null, { rowType: "separator" }),
    ], "U");
    assert.equal(m2.byId.get("K").computed.ac, 1);
    assert.equal(E.syntheticTotal(m2).computed.ac, 10);

    // one root: the total repeats it — the visual uses the root itself instead
    const m3 = E.buildModel([
        row("only", null, { rowType: "subtotal" }),
        row("o1", "only", { values: { ac: 12, py: 11 } }),
    ], "U");
    assert.equal(m3.roots.length, 1);
    assert.equal(E.syntheticTotal(m3).computed.ac, 12);

    // no scenario value anywhere stays null instead of turning into a 0
    const m4 = E.buildModel([row("x", null, {}), row("y", null, {})], "U");
    const t4 = E.syntheticTotal(m4);
    assert.equal(t4.computed.ac, null);
    assert.equal(t4.computed.plfy, null);
});

test("syntheticTotal: monthly series roll up like a subtotal", () => {
    const m = buildLevels([
        lrow(["Pharma", "Rx"], { account: "Rx", values: { ac: 10, pl: 9 }, month: "2026-01", index: 0 }),
        lrow(["Pharma", "Rx"], { account: "Rx", values: { ac: 12, pl: 11 }, month: "2026-02", index: 1 }),
        lrow(["Consumer", "Care"], { account: "Care", values: { ac: 5, pl: 6 }, month: "2026-01", index: 2 }),
        lrow(["Consumer", "Care"], { account: "Care", values: { ac: 6, pl: 6 }, month: "2026-02", index: 3 }),
        // a cost branch: sign −1 turns its months negative before they are summed
        lrow(["Cost", "Materials"], { account: "Mat", sign: -1, values: { ac: 4 }, month: "2026-01", index: 4 }),
        lrow(["Cost", "Materials"], { account: "Mat", sign: -1, values: { ac: 3 }, month: "2026-02", index: 5 }),
    ]);
    assert.equal(m.roots.length, 3);
    const t = E.syntheticTotal(m);
    assert.deepEqual(t.series.ac, [11, 15]);          // 10 + 5 − 4 · 12 + 6 − 3
    assert.deepEqual(t.series.pl, [15, 17]);          // the cost branch carries no PL
    assert.equal(t.computed.ac, 26);
    // scenarios without any series stay out of the series map entirely
    assert.equal(t.series.py, undefined);
});

// v0.16 — the period parser: every shape a period column really arrives in
test("period parsing: keys, dates, month names, numbers, junk", () => {
    const p = (s) => E.parsePeriod(s);
    const eq = (s, y, mo, d) => assert.deepEqual(p(s), { y, m: mo, d }, "parse " + s);

    // the classic text keys — unchanged
    eq("2026-01", 2026, 1, 0);
    eq("2026-12", 2026, 12, 0);
    eq("2026-01-15", 2026, 1, 15);
    eq("2026-03-01T00:00:00Z", 2026, 3, 1);
    eq("2026/07", 2026, 7, 0);
    assert.equal(p("2026-13"), null);                  // no such month

    // German month names, short and long, with and without a dot, any casing
    eq("Dez", null, 12, 0);
    eq("dez.", null, 12, 0);
    eq("Dezember", null, 12, 0);
    eq("MÄRZ", null, 3, 0);
    eq("Mär", null, 3, 0);
    eq("Mrz", null, 3, 0);
    eq("Jan", null, 1, 0);
    eq("Sept.", null, 9, 0);
    eq("Okt", null, 10, 0);

    // English, short and long
    eq("Dec", null, 12, 0);
    eq("March", null, 3, 0);
    eq("May", null, 5, 0);
    eq("october", null, 10, 0);

    // month name plus a four-digit year, on either side
    eq("Mär 2026", 2026, 3, 0);
    eq("2026 Mar", 2026, 3, 0);
    eq("Dez. 2025", 2025, 12, 0);

    // plain calendar numbers
    eq("1", null, 1, 0);
    eq("12", null, 12, 0);
    eq("07", null, 7, 0);
    assert.equal(p("0"), null);
    assert.equal(p("13"), null);

    // an epoch timestamp in milliseconds
    const ms = new Date(2026, 4, 15).getTime();
    assert.deepEqual(p(String(ms)), { y: 2026, m: 5, d: 15 });

    // …and everything the visual must NOT guess at
    for (const junk of ["", null, undefined, "   ", "P07", "KW 12", "Quartal 1", "FY26", "-"]) {
        assert.equal(p(junk), null, "junk " + junk);
    }
});

test("period sorting: auto / data / calendar", () => {
    const DE = ["Dez", "Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov"];
    const CAL = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];

    // auto: readable labels go into calendar order …
    assert.deepEqual(E.sortMonths(DE, "auto"), CAL);
    assert.deepEqual(E.sortMonths(DE), CAL);                       // auto is the default
    // … and the classic key path stays exactly what .sort() produced before
    const keys = ["2026-03", "2026-01", "2025-12", "2026-02"];
    assert.deepEqual(E.sortMonths(keys, "auto"), ["2025-12", "2026-01", "2026-02", "2026-03"]);
    assert.deepEqual(E.sortMonths(keys, "auto"), [...keys].sort());
    // days inside one month keep their day order
    assert.deepEqual(E.sortMonths(["2026-01-30", "2026-01-02"], "auto"),
        ["2026-01-02", "2026-01-30"]);

    // auto: one unreadable label and the whole column falls back to data order
    const fiscal = ["P04", "P05", "P06", "P07"];
    assert.deepEqual(E.sortMonths(fiscal, "auto"), fiscal);
    assert.deepEqual(E.sortMonths(["Jan", "P02", "Mär"], "auto"), ["Jan", "P02", "Mär"]);

    // data: the sequence is never touched, however readable it is
    assert.deepEqual(E.sortMonths(DE, "data"), DE);
    assert.deepEqual(E.sortMonths(keys, "data"), keys);

    // calendar: forced, unreadable labels keep their data order behind the rest
    assert.deepEqual(E.sortMonths(["Jan", "P02", "Mär"], "calendar"), ["Jan", "Mär", "P02"]);
    assert.deepEqual(E.sortMonths(["Zeta", "Alpha"], "calendar"), ["Zeta", "Alpha"]);
    // with years the year wins over the calendar position
    assert.deepEqual(E.sortMonths(["Mär 2026", "Dez 2025", "Jan 2026"], "calendar"),
        ["Dez 2025", "Jan 2026", "Mär 2026"]);

    // data order is stable: equal keys never shuffle
    assert.deepEqual(E.sortMonths(["Jul", "Jul", "Jan"], "auto"), ["Jan", "Jul", "Jul"]);
});

test("period sorting: the monthly series follow the period order", () => {
    const mk = (sort) => {
        const rows = [
            ["Dez", 12], ["Jan", 1], ["Feb", 2], ["Mär", 3],
        ].map(([m, v], i) => lrow(["Umsatz", "Produkte"], {
            month: m, values: { ac: v }, index: i,
        }));
        const lr = E.rowsFromLevels(rows, sort);
        return { model: E.buildModel(lr.rows, "U", lr.months), months: lr.months };
    };
    const prod = (r) => [...r.model.byId.values()].find(x => x.row.name === "Produkte");

    const auto = mk("auto");
    assert.deepEqual(auto.months, ["Jan", "Feb", "Mär", "Dez"]);
    assert.deepEqual(auto.model.months, auto.months);
    assert.deepEqual(prod(auto).series.ac, [1, 2, 3, 12]);   // series indices follow the months
    assert.equal(prod(auto).computed.ac, 18);                // the YTD sum is order-free

    const data = mk("data");
    assert.deepEqual(data.months, ["Dez", "Jan", "Feb", "Mär"]);
    assert.deepEqual(prod(data).series.ac, [12, 1, 2, 3]);
    assert.equal(prod(data).computed.ac, 18);

    const cal = mk("calendar");
    assert.deepEqual(cal.months, ["Jan", "Feb", "Mär", "Dez"]);
    assert.deepEqual(prod(cal).series.ac, [1, 2, 3, 12]);

    // the classic key path is untouched by any of this
    const keyRows = ["2026-02", "2026-01"].map((m, i) => lrow(["Umsatz", "Produkte"], {
        month: m, values: { ac: i === 0 ? 20 : 10 }, index: i,
    }));
    const kr = E.rowsFromLevels(keyRows);
    assert.deepEqual(kr.months, ["2026-01", "2026-02"]);
    const km = E.buildModel(kr.rows, "U", kr.months);
    assert.deepEqual([...km.byId.values()].find(x => x.row.name === "Produkte").series.ac, [10, 20]);
});

// mega table — variance on raw values + display orientation (T01–T04)
test("varianceOf: the variance rule on raw values", () => {
    assert.deepEqual(E.varianceOf(110, 100, false), { delta: 10, deltaPct: 0.1, good: true });
    assert.deepEqual(E.varianceOf(-110, -100, false), { delta: -10, deltaPct: -0.1, good: false });
    assert.equal(E.varianceOf(110, 100, true).good, false);              // VarianceInvert flips the colour only
    assert.equal(E.varianceOf(5, 0, false).deltaPct, null);              // Δ% against zero is undefined
    assert.deepEqual(E.varianceOf(null, 100, false), { delta: null, deltaPct: null, good: true });
    // variance() is exactly varianceOf on node.computed
    const m = E.buildModel([row("a", null, { values: { ac: 12, py: 10 }, varianceInvert: true })], "U");
    assert.deepEqual(E.variance(m.byId.get("a"), "py"), E.varianceOf(12, 10, true));
});

test("displayVariance: cost rows, VarianceInvert costs, margin rows (%p)", () => {
    // T03A Operating expenses: costs stored negative (sign −1) and shown positive
    const cost = row("opex", null, { sign: -1, displayInvert: true });
    const d = E.displayVariance(cost, -602.6, -565.2);
    assert.ok(Math.abs(d.d - 37.4) < 1e-9, "Δ follows the shown values: costs up = +37.4");
    assert.ok(Math.abs(d.p - 37.4 / 565.2) < 1e-12, "Δ% +6.6 %");
    assert.equal(d.good, false);
    assert.ok(d.impact < 0 && Math.abs(d.impact + 37.4) < 1e-9, "impact in good orientation: −37.4 (red below −20)");
    assert.equal(d.pp, false);
    // the other cost convention: positive costs + VarianceInvert — same picture
    const cost2 = row("opex2", null, { varianceInvert: true });
    const d2 = E.displayVariance(cost2, 602.6, 565.2);
    assert.ok(Math.abs(d2.d - 37.4) < 1e-9 && d2.good === false && d2.impact < 0);
    assert.ok(d2.impactPct < 0);
    // revenue row: plain
    const rev = E.displayVariance(row("rev", null), 896.4, 713.3);
    assert.ok(rev.good && rev.impact > 0 && Math.abs(rev.d - 183.1) < 1e-9);
    // T03A Gross margin: 45.3 % vs 36.7 % → +8.6 %p, relative +23 %
    const kpi = row("gm", null, { rowType: "kpi" });
    const k = E.displayVariance(kpi, 467.4 / 1031.2, 302.1 / 822.3);
    assert.equal(k.pp, true);
    assert.ok(Math.abs(k.d - (467.4 / 1031.2 - 302.1 / 822.3) * 100) < 1e-9);
    assert.equal(Math.round(k.d * 10) / 10, 8.6);
    assert.equal(Math.round(k.p * 100), 23);
    assert.equal(k.good, true);
    // 1.8.2 a negative reference margin: −2 % → +3 % is +5 pp; its Δ% was +250 % (never −250 %),
    // 1.8.4 n.a. (null) across zero like every Δ%
    const kn = E.displayVariance(kpi, 0.03, -0.02);
    assert.equal(Math.round(kn.d * 10) / 10, 5);
    assert.equal(kn.p, null);
    // a negative reference margin on the same side stays a number over |reference|: −2 % → −1 % = +50 %
    assert.equal(Math.round(E.displayVariance(kpi, -0.01, -0.02).p * 100), 50);
    assert.equal(E.displayVariance(kpi, 0.03, 0).p, null);
    assert.equal(E.displayVariance(rev ? row("x", null) : null, null, 3), null);
});

// demo data hygiene — the forbidden trio (SignConvention −1 + VarianceInvert true) turns the
// rating twice: a cost overrun would be coloured favourable (finance-data-model, konten-dimension §6)
test("demo data: no sign −1 row carries VarianceInvert; tax overrun rates unfavourable", () => {
    const sb = { window: {} };
    require("vm").runInNewContext(require("fs").readFileSync(path.join(__dirname, "demo-data.js"), "utf8"), sb);
    const rows = sb.window.PNL_DEMO.levelRows;
    const bad = rows.filter(r => r.sign < 0 && r.varianceInvert);
    assert.deepEqual(bad.map(r => r.account), [], "forbidden trio -1 · * · true in demo data");
    const tax = rows.find(r => r.account === "900110");
    assert.ok(tax && tax.sign === -1 && tax.displayInvert === true && tax.varianceInvert === false);
    // AC 18.5 against PL 16.9 (more tax than planned): computed −18.5 vs −16.9
    const d = E.displayVariance(tax, tax.sign * 18.5, tax.sign * 16.9);
    assert.equal(d.good, false, "more tax than planned = unfavourable (red)");
    assert.ok(Math.abs(d.d - 1.6) < 1e-9 && d.impact < 0);
    // …and less tax than planned = favourable
    assert.equal(E.displayVariance(tax, -15, -16.9).good, true);
});

// 1.1 Paket B — numbers.sumSafeRounding (largest remainder along the hierarchy)
test("largestRemainder: floors + the biggest remainders, surplus from the smallest, ties in order", () => {
    assert.deepEqual(E.largestRemainder([1.4, 1.4, 1.4], 4), [2, 1, 1]);
    assert.deepEqual(E.largestRemainder([1.2, 1.7, 1.1], 4), [1, 2, 1]);
    // already consistent: plain rounding comes back
    assert.deepEqual(E.largestRemainder([1.2, 1.7, 2.6], 6), [1, 2, 3]);
    // a parent rounded down by its own parent: one unit comes off the smallest remainder
    assert.deepEqual(E.largestRemainder([1.1, 1.8], 2), [1, 1]);
    // negative values floor towards −∞
    assert.deepEqual(E.largestRemainder([-1.4, -1.4, -1.4], -4), [-1, -1, -2]);
    assert.deepEqual(E.largestRemainder([], 0), []);
});

test("sumSafeRound: printed children add up to the printed subtotal, formulas + margins excluded", () => {
    const m = E.buildModel([
        row("rev", null, { rowType: "subtotal" }),
        row("a", "rev", { values: { ac: 1.4 } }), row("b", "rev", { values: { ac: 1.4 } }), row("c", "rev", { values: { ac: 1.4 } }),
        row("cost", null, { rowType: "subtotal", sign: -1, displayInvert: true }),
        row("x", "cost", { values: { ac: 0.6 } }), row("y", "cost", { values: { ac: 0.6 } }),
        row("res", null, { rowType: "formula", formulaDef: "[rev]+[cost]" }),
        row("gm", null, { rowType: "kpi", formulaDef: "[res]/[rev]" }),
    ], "Unassigned");
    const ss = E.sumSafeRound(m.roots, n => n.computed.ac, 1);
    // 1.4 × 3 = 4.2 → 4: plain rounding prints 1 + 1 + 1 = 3
    assert.equal(ss.get("rev"), 4);
    assert.deepEqual(["a", "b", "c"].map(k => ss.get(k)), [2, 1, 1]);
    // cost = −1 × (0.6 + 0.6) = −1.2 → −1: the children share +1 (sign −1 of the parent)
    assert.equal(ss.get("cost"), -1);
    assert.equal(ss.get("x") + ss.get("y"), 1);
    // formula row: exact rounding (4.2 − 1.2 = 3.0), margin row: never in the map
    assert.equal(ss.get("res"), 3);
    assert.equal(ss.has("gm"), false);
    // quantum 0.1 (one decimal) — the values already sum exactly: nothing moves
    const s1 = E.sumSafeRound(m.roots, n => n.computed.ac, 0.1);
    assert.ok(Math.abs(s1.get("a") - 1.4) < 1e-9 && Math.abs(s1.get("rev") - 4.2) < 1e-9);
    assert.equal(E.sumSafeRound(m.roots, n => n.computed.ac, 0).size, 0, "no quantum, no map");
});

test("sumSafeRound: random hierarchies — Σ printed children = printed parent, each within one quantum", () => {
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let iter = 0; iter < 300; iter++) {
        const rows = [];
        let id = 0;
        const grow = (parent, depth) => {
            const k = 1 + Math.floor(rnd() * 4);
            for (let i = 0; i < k; i++) {
                const me = "n" + (id++);
                const sub = depth < 3 && rnd() < 0.4;
                rows.push(row(me, parent, sub ? { rowType: "subtotal", sign: rnd() < 0.3 ? -1 : 1 }
                    : { values: { ac: Math.round((rnd() - 0.3) * 100000) / 100 } }));
                if (sub) { grow(me, depth + 1); }
            }
        };
        grow(null, 0);
        const m = E.buildModel(rows, "Unassigned");
        const quantum = [1, 0.1, 10][iter % 3];
        const ss = E.sumSafeRound(m.roots, n => n.computed.ac, quantum);
        for (const n of m.byId.values()) {
            const v = n.computed.ac; const p = ss.get(n.row.id);
            if (v == null) { continue; }
            assert.ok(Math.abs(p - v) < 1.5 * quantum + 1e-9, "within reach of the exact value");
            const kids = n.children.filter(c => c.computed.ac != null);
            if (n.row.rowType !== "subtotal" || kids.length === 0) { continue; }
            const sum = kids.reduce((a, c) => a + ss.get(c.row.id), 0) * n.row.sign;
            assert.ok(Math.abs(sum - p) < 1e-6 * Math.max(1, Math.abs(p)), `iter ${iter}: ${sum} vs ${p}`);
        }
    }
});

// ---------------------------------------------------------------------------
// 1.7 stock vs flow (Bestand vs. Fluss) — fixtures of test/gen-stock.js
const SD = require("./stock-data.js");
/** level-input rows of a fixture, the row-type cell read like the visual reads it */
const stockRows = (set, opt) => SD.rows(set, opt).map(r => {
    const info = E.parseRowTypeInfo(r.rowType);
    return { ...r, rowType: info.rowType, stock: info.stock, flow: info.flow };
});
const stockModel = (set, opt = {}, build = {}) => {
    const lr = E.rowsFromLevels(stockRows(set, opt));
    return E.buildModel(lr.rows, "U", lr.months, build);
};
const byName = (m, name) => [...m.byId.values()].find(x => x.row.name === name);
const fx = (set, id) => SD.data[set].find(r => r.id === id);
const LI = SD.data.acMonths - 1; // September: the last actuals month

test("1.7 row type cell: stock / opening / flow tokens, several per cell, legacy values unchanged", () => {
    const I = E.parseRowTypeInfo;
    assert.deepEqual(I("Subtotal stock"), { rowType: "subtotal", stock: "last", flow: false });
    assert.deepEqual(I("Account; opening"), { rowType: "account", stock: "first", flow: false });
    assert.deepEqual(I("Formula | flow"), { rowType: "formula", stock: null, flow: true });
    assert.deepEqual(I("KPI,Stichtag"), { rowType: "kpi", stock: "last", flow: false });
    assert.deepEqual(I("sum  bestand"), { rowType: "subtotal", stock: "last", flow: false });
    for (const a of ["stock", "Bestand", "BALANCE", "stichtag", "point"]) {
        assert.deepEqual(I(a), { rowType: "account", stock: "last", flow: false }, a);
    }
    for (const a of ["opening", "Anfangsbestand", "Eröffnung", "begin"]) { assert.equal(I(a).stock, "first", a); }
    // the last stock / flow token wins
    assert.equal(I("stock flow").stock, null);
    assert.equal(I("flow stock").stock, "last");
    // every value without a token reads exactly as before 1.7 — whole cell, old rule
    for (const [v, t] of [["Account", "account"], ["Subtotal", "subtotal"], ["Zwischensumme", "subtotal"], ["sum", "subtotal"],
        ["Formula", "formula"], ["KPI", "kpi"], ["Marge", "kpi"], ["Separator", "separator"], ["+", "account"], ["−", "account"],
        ["", "account"], ["net margin", "account"], ["Konto (Summe)", "account"], [null, "account"]]) {
        assert.deepEqual(I(v), { rowType: t, stock: null, flow: false }, String(v));
        assert.equal(E.parseRowType(v), t);
    }
});

test("1.7 balance sheet (allStock): YTD = the stand of the last period, not the sum of the months", () => {
    const m = stockModel("bilanz", {}, { stockMode: "allStock" });
    const cash = byName(m, "Kasse und Bank");
    const k = fx("bilanz", "A_KASSE").series;
    assert.equal(cash.stock, "last");
    // whole bound period: AC = the stand of the last actuals month, PY / PL / FC the December stand
    assert.equal(cash.computed.ac, k.ac[LI]);
    assert.equal(cash.computed.py, k.py[11]);
    assert.equal(cash.computed.pl, k.pl[11]);
    assert.equal(cash.computed.fc, k.fc[11]);
    // the YTD window (Jan .. Sep): every scenario at the same Stichtag
    for (const s of ["ac", "py", "pl", "fc"]) { assert.equal(E.windowValue(m, cash, s, 0, LI), k[s][LI], s); }
    // a month block reads the month's stand
    assert.equal(cash.series.ac[3], k.ac[3]);
    // totals inherit: Aktiva = Σ positions at the Stichtag, = Passiva (credit balances −1 → positive)
    const assets = byName(m, "Aktiva"); const liab = byName(m, "Passiva");
    assert.equal(assets.stock, "last"); assert.equal(liab.stock, "last");
    const sum = ["A_SACH", "A_VORR", "A_FORD", "A_KASSE"].reduce((a, id) => a + fx("bilanz", id).series.ac[LI], 0);
    assert.equal(E.windowValue(m, assets, "ac", 0, LI), sum);
    assert.equal(E.windowValue(m, liab, "ac", 0, LI), sum, "the balance sheet balances");
    assert.equal(assets.computed.py, liab.computed.py);
    // Δ PY at the same Stichtag: the change of the stand over twelve months
    const v = E.varianceOf(E.windowValue(m, cash, "ac", 0, LI), E.windowValue(m, cash, "py", 0, LI), false);
    assert.equal(v.delta, k.ac[LI] - k.py[LI]);
    // allFlow = the behaviour before 1.7: the months are summed
    const f = stockModel("bilanz", {}, { stockMode: "allFlow" });
    const fcash = byName(f, "Kasse und Bank");
    assert.equal(fcash.stock, null);
    assert.equal(fcash.computed.ac, k.ac.slice(0, LI + 1).reduce((a, b) => a + b, 0));
    // auto without a token: flows as well (an untouched report keeps its numbers)
    assert.equal(byName(stockModel("bilanz"), "Kasse und Bank").computed.ac, fcash.computed.ac);
});

test("1.7 inheritance: totals and formulas over stocks are stocks, mixed children stay a flow", () => {
    // tokens on the leaves (auto): the generated level nodes inherit
    const m = stockModel("bilanz", { rowType: () => "Account stock" });
    assert.equal(byName(m, "Aktiva").stock, "last");
    assert.equal(byName(m, "Aktiva").stockMix, false);
    // one flow among the positions: the total stays a flow, marked mixed
    const mixed = stockModel("bilanz", { rowType: r => (r.account === "A_VORR" ? "Account" : "Account stock") });
    const a = byName(mixed, "Aktiva");
    assert.equal(a.stock, null); assert.equal(a.stockMix, true); assert.equal(a.stockInside, true);
    // a formula over stocks only inherits, an explicit flow token wins
    const rows = [
        lrow(["Kasse"], { account: "K", rowType: "account", stock: "last", month: "2026-01", values: { ac: 100, py: 80 } }),
        lrow(["Kasse"], { account: "K", rowType: "account", stock: "last", month: "2026-02", values: { ac: 130, py: 90 }, index: 1 }),
        lrow(["Bank"], { account: "B", rowType: "account", stock: "last", month: "2026-01", values: { ac: 10, py: 5 }, index: 2 }),
        lrow(["Bank"], { account: "B", rowType: "account", stock: "last", month: "2026-02", values: { ac: 20, py: 5 }, index: 3 }),
        lrow(["Liquidität"], { account: "L", rowType: "formula", formulaDef: "[Kasse]+[Bank]", index: 4 }),
        lrow(["Quote"], { account: "Q", rowType: "kpi", formulaDef: "[Bank]/[Liquidität]", index: 5 }),
        lrow(["Veränderung"], { account: "V", rowType: "formula", formulaDef: "[Kasse]-[Bank]", flow: true, index: 6 }),
    ];
    const lr = E.rowsFromLevels(rows);
    const fm = E.buildModel(lr.rows, "U", lr.months);
    const liq = fm.byId.get("L");
    assert.equal(liq.stock, "last");
    assert.equal(liq.computed.ac, 150, "stands at the last month: 130 + 20");
    assert.equal(E.windowValue(fm, liq, "ac", 0, 1), 150);
    assert.equal(E.windowValue(fm, liq, "py", 0, 1), 95);
    assert.equal(fm.byId.get("Q").stock, "last");
    assert.ok(Math.abs(E.windowValue(fm, fm.byId.get("Q"), "ac", 0, 1) - 20 / 150) < 1e-12, "ratio of the stands");
    assert.equal(fm.byId.get("V").stock, null, "explicit flow token");
    assert.equal(fm.byId.get("V").stockInside, true);
    // without stocks a model carries no stock flag at all
    const plain = buildLevels([lrow(["Umsatz"], { values: { ac: 5 } })]);
    assert.ok([...plain.byId.values()].every(x => x.stock == null && !x.stockInside && !x.stockMix));
});

test("1.7 cash flow: opening (first) → flows → closing (mixed formula, last); the bridge closes in every window", () => {
    const m = stockModel("cashflow");
    const open = byName(m, "Anfangsbestand Zahlungsmittel");
    const close = byName(m, "Endbestand Zahlungsmittel");
    const op = byName(m, "Operativer Cashflow"); const inv = byName(m, "Investiver Cashflow"); const fin = byName(m, "Finanzierungs-Cashflow");
    assert.equal(open.stock, "first");
    assert.equal(close.stock, "last"); assert.equal(close.stockMix, true, "stock + flows");
    assert.equal(op.stock, null);
    const kasse = fx("bilanz", "A_KASSE").series;
    for (const [lo, hi] of [[0, LI], [LI, LI], [0, 0], [3, 7]]) {
        for (const s of ["ac", "py", "pl", "fc"]) {
            const w = (n) => E.windowValue(m, n, s, lo, hi);
            const bridge = w(open) + w(op) + w(inv) + w(fin);
            assert.ok(Math.abs(bridge - w(close)) < 1e-6, `${s} ${lo}..${hi}: ${bridge} vs ${w(close)}`);
            // the closing stand is the cash position of the balance sheet at the end of the window
            assert.equal(w(close), kasse[s][hi], `${s} closing = balance-sheet cash`);
        }
    }
    // YTD: the opening stand of the window is the January opening, not September's
    assert.equal(E.windowValue(m, open, "ac", 0, LI), fx("cashflow", "CF_ANF").series.ac[0]);
    // whole bound period: opening of the year, closing of the last actuals month
    assert.equal(open.computed.ac, fx("cashflow", "CF_ANF").series.ac[0]);
    assert.equal(close.computed.ac, kasse.ac[LI]);
    assert.equal(close.computed.py, kasse.py[11]);
    // without the token the closing formula is classified by its first operand (a stock) as well
    const m2 = stockModel("cashflow", { rowType: r => (r.account === "CF_END" ? "Formula" : r.rowType) });
    assert.equal(byName(m2, "Endbestand Zahlungsmittel").stock, "last");
    // the change of the year = closing − opening, a flow formula over stocks
    const rows = stockRows("cashflow").concat([lrow(["Veränderung"], { account: "CF_D", rowType: "formula", flow: true,
        formulaDef: "[Endbestand Zahlungsmittel]-[Anfangsbestand Zahlungsmittel]", sort: 60, index: 999 })]);
    const lr = E.rowsFromLevels(rows);
    const m3 = E.buildModel(lr.rows, "U", lr.months);
    const d = m3.byId.get("CF_D");
    assert.equal(d.stock, null);
    const flows = E.windowValue(m3, byName(m3, "Operativer Cashflow"), "ac", 0, LI)
        + E.windowValue(m3, byName(m3, "Investiver Cashflow"), "ac", 0, LI)
        + E.windowValue(m3, byName(m3, "Finanzierungs-Cashflow"), "ac", 0, LI);
    assert.ok(Math.abs(E.windowValue(m3, d, "ac", 0, LI) - flows) < 1e-6, "YTD change = Σ YTD flows");
});

test("1.7 FY outlook: the FC end stand for stocks (fallback from the series), the FY measures as delivered", () => {
    const fb = { fyFromSeries: { fcfy: true, plfy: true } };
    const m = stockModel("cashflow", { noFy: true }, fb);
    const close = byName(m, "Endbestand Zahlungsmittel");
    const open = byName(m, "Anfangsbestand Zahlungsmittel");
    const kasse = fx("bilanz", "A_KASSE").series;
    assert.equal(close.computed.fcfy, kasse.fc[11], "closing FY = FC December stand");
    assert.equal(close.computed.plfy, kasse.pl[11]);
    assert.equal(open.computed.fcfy, fx("cashflow", "CF_ANF").series.ac[0], "opening FY = January opening");
    // a flow's outlook: AC through September + FC for the rest of the year
    const jue = fx("cashflow", "CF_JUE").series;
    const want = jue.ac.slice(0, LI + 1).reduce((a, b) => a + b, 0) + jue.fc.slice(LI + 1).reduce((a, b) => a + b, 0);
    assert.equal(byName(m, "Jahresüberschuss").computed.fcfy, want);
    // balance sheet (allStock): every position at its FC December stand
    const b = stockModel("bilanz", {}, { stockMode: "allStock", ...fb });
    assert.equal(byName(b, "Kasse und Bank").computed.fcfy, kasse.fc[11]);
    assert.equal(byName(b, "Aktiva").computed.fcfy, byName(b, "Passiva").computed.fcfy);
    // with the FY measures bound their value is the end stand already — used as delivered
    const d = stockModel("bilanz", { fy: true }, { stockMode: "allStock" });
    assert.equal(byName(d, "Kasse und Bank").computed.fcfy, fx("bilanz", "A_KASSE").fy.fcfy);
    assert.equal(byName(d, "Kasse und Bank").computed.plfy, fx("bilanz", "A_KASSE").fy.plfy);
    // no fallback without the option (flows keep "no FY measure, no FY")
    assert.equal(byName(stockModel("cashflow"), "Jahresüberschuss").computed.fcfy, null);
});

test("1.7 sum-safe rounding never adds stands to movements", () => {
    const m = stockModel("bilanz", {}, { stockMode: "allStock" });
    const read = (n) => E.windowValue(m, n, "ac", 0, LI);
    const ss = E.sumSafeRound(m.roots, read, 1e5);
    // stock positions of one Stichtag still add up to their printed total
    const a = byName(m, "Aktiva");
    const kids = a.children.reduce((x, c) => x + ss.get(c.row.id), 0);
    assert.ok(Math.abs(kids - ss.get(a.row.id)) < 1e-6);
    // a flow total over a stock and a flow is not distributed (plain rounding of each)
    const rows = [
        lrow(["Mix", "Bestand"], { account: "S", stock: "last", month: "2026-01", values: { ac: 1.4 } }),
        lrow(["Mix", "Bestand"], { account: "S", stock: "last", month: "2026-02", values: { ac: 1.6 }, index: 1 }),
        lrow(["Mix", "Fluss"], { account: "F", month: "2026-01", values: { ac: 0.8 }, index: 2 }),
        lrow(["Mix", "Fluss"], { account: "F", month: "2026-02", values: { ac: 0.8 }, index: 3 }),
    ];
    const lr = E.rowsFromLevels(rows);
    const mm = E.buildModel(lr.rows, "U", lr.months);
    const mix = byName(mm, "Mix");
    assert.equal(mix.stock, null); assert.equal(mix.stockMix, true);
    const s2 = E.sumSafeRound(mm.roots, n => E.windowValue(mm, n, "ac", 0, 1), 1);
    assert.ok(Math.abs(E.windowValue(mm, mix, "ac", 0, 1) - 3.2) < 1e-12, "stand 1.6 + movements 1.6");
    // distributed, the parts would print 2 + 1 = 3; the mixed total keeps plain rounding: 2 · 2 · 3
    assert.deepEqual([s2.get("S"), s2.get("F"), s2.get(mix.row.id)], [2, 2, 3], "each rounded on its own");
    // the same total over two flows IS distributed
    const flowsOnly = E.rowsFromLevels(rows.map(r => ({ ...r, stock: null })));
    const mf = E.buildModel(flowsOnly.rows, "U", flowsOnly.months);
    const s3 = E.sumSafeRound(mf.roots, n => n.computed.ac, 1);
    assert.equal(s3.get("S") + s3.get("F"), s3.get(byName(mf, "Mix").row.id));
});

test("1.7 the pharma demo is byte-identical in auto and allFlow (no token, no stock)", () => {
    global.window = global.window || {};
    require("./demo-data.js");
    const rows = window.PNL_DEMO.levelRows;
    const a = E.rowsFromLevels(rows); const b = E.rowsFromLevels(rows);
    const ma = E.buildModel(a.rows, "U", a.months);
    const mb = E.buildModel(b.rows, "U", b.months, { stockMode: "allFlow" });
    for (const [id, n] of ma.byId) {
        assert.deepEqual(n.computed, mb.byId.get(id).computed, id);
        assert.deepEqual(n.series, mb.byId.get(id).series, id);
        assert.equal(n.stock, null); assert.equal(n.stockInside, false);
    }
});

test("1.7 demoData CSVs pass the finance-data-model validator and its sample equals the engine", () => {
    const { spawnSync } = require("child_process");
    const py = spawnSync("python3", ["--version"], { encoding: "utf8" });
    if (py.status !== 0) { console.log("       (python3 not found — validator check skipped)"); return; }
    const V = path.join(ROOT, "..", ".claude", "skills", "finance-data-model", "scripts", "validate_model.py");
    const run = (set) => spawnSync("python3", ["-I", V, path.join(ROOT, "demoData", set + "-dim-konten.csv"),
        path.join(ROOT, "demoData", set + "-fact.csv")], { encoding: "utf8" });
    const sample = (out, name) => {
        const line = out.split("\n").find(l => l.trim().startsWith(name));
        return line ? line.trim().slice(30).trim().split(/\s{2,}/).map(x => Number(x.replace(/\s/g, "").replace(/[+]/g, ""))) : null;
    };
    const kasse = fx("bilanz", "A_KASSE").series;
    const b = run("bilanz");
    assert.equal(b.status, 0, b.stdout + b.stderr);
    assert.ok(/Ergebnis: 0 ✗ · 0 ⚠/.test(b.stdout), b.stdout.split("\n").slice(-3).join("\n"));
    assert.ok(/Bilanz ausgeglichen/.test(b.stdout));
    const m = stockModel("bilanz", { rowType: () => "Account stock" });
    const akt = sample(b.stdout, "Aktiva");
    assert.equal(akt[0] * 1000, E.windowValue(m, byName(m, "Aktiva"), "ac", 0, LI), "validator AC = engine YTD stand");
    assert.equal(akt[1] * 1000, E.windowValue(m, byName(m, "Aktiva"), "py", 0, LI));
    const c = run("cashflow");
    assert.equal(c.status, 0, c.stdout + c.stderr);
    assert.ok(/Ergebnis: 0 ✗ · 0 ⚠/.test(c.stdout), c.stdout.split("\n").slice(-3).join("\n"));
    const end = sample(c.stdout, "= Endbestand");
    assert.equal(end[0] * 1000, kasse.ac[LI], "closing AC = the balance-sheet cash of September");
    assert.equal(end[6] * 1000, kasse.fc[11], "closing AC&FC FY = FC December");
    const anf = sample(c.stdout, "Anfangsbestand");
    assert.equal(anf[0] * 1000, fx("cashflow", "CF_ANF").series.ac[0], "opening AC = January opening");
});

test("1.7 ⚡ isExceptionVariance: |Δ%| or |Δ| (one is enough), direction in display orientation, margins in pp, ref 0", () => {
    const X = E.isExceptionVariance;
    const rev = row("rev", null);
    const cost = row("cost", null, { sign: -1, displayInvert: true });
    const kpi = row("m", null, { rowType: "kpi" });
    const V = (a, r, inv = false) => E.varianceOf(a, r, inv);
    const both = { pct: 5, abs: 0, dir: "both" };
    assert.equal(X(rev, V(105, 100), both), true, "+5 % reaches 5 %");
    assert.equal(X(rev, V(104.9, 100), both), false, "+4.9 % stays below");
    assert.equal(X(rev, V(95, 100), both), true, "−5 % counts too (|Δ%|)");
    assert.equal(X(rev, V(100, 100), both), false, "no Δ, no exception");
    assert.equal(X(rev, V(null, 100), both), false, "missing side");
    // absolute threshold: either one is enough
    assert.equal(X(rev, V(1030, 1000), { pct: 5, abs: 25, dir: "both" }), true, "+3 % but |Δ| 30 ≥ 25");
    assert.equal(X(rev, V(1030, 1000), { pct: 5, abs: 50, dir: "both" }), false, "neither");
    assert.equal(X(rev, V(1030, 1000), { pct: 0, abs: 25, dir: "both" }), true, "absolute only");
    // direction = sign of Δ as shown: a cost shown positive that grew is "above" (and unfavourable)
    const grew = V(-120, -100);                       // calculation sign: costs negative, grew by 20
    assert.equal(grew.good, false, "the rating stays the engine's");
    assert.equal(X(cost, grew, { pct: 5, abs: 0, dir: "up" }), true, "cost grew → above the reference");
    assert.equal(X(cost, grew, { pct: 5, abs: 0, dir: "down" }), false);
    assert.equal(X(rev, V(90, 100), { pct: 5, abs: 0, dir: "up" }), false, "revenue fell → not above");
    assert.equal(X(rev, V(90, 100), { pct: 5, abs: 0, dir: "down" }), true);
    // margins: the percent threshold reads percentage points, the absolute one does not apply
    assert.equal(X(kpi, V(0.12, 0.10), both), false, "+2 pp < 5");
    assert.equal(X(kpi, V(0.16, 0.10), both), true, "+6 pp ≥ 5");
    assert.equal(X(kpi, V(0.16, 0.10), { pct: 0, abs: 0.01, dir: "both" }), false, "no absolute threshold on margins");
    // a reference of 0: an infinite Δ% — an exception once the percent threshold is on
    assert.equal(X(rev, V(45, 0), both), true);
    assert.equal(X(rev, V(45, 0), { pct: 0, abs: 50, dir: "both" }), false);
    // both thresholds 0: every non-zero Δ
    assert.equal(X(rev, V(100.01, 100), { pct: 0, abs: 0, dir: "both" }), true);
});

// 1.8.4 Δ% across zero: n.a. (wave 1, point 6; sheets T05B / T03A printed +352.3 %)
test("1.8.4 relDelta: Δ% n.a. on a sign change and against 0, same-sign negatives (costs) stay", () => {
    const R = E.relDelta;
    assert.strictEqual(R(110, 100), 0.1);
    assert.strictEqual(R(-110, -100), -0.1, "cost row, calculation-signed: both negative = a number");
    assert.strictEqual(R(-50, -100), 0.5, "a loss halved: +50 % over |reference|");
    assert.strictEqual(R(69.6, -15), null, "−15 → +69.6 crosses zero: n.a. (was +564 %)");
    assert.strictEqual(R(-10, 6), null, "+6 → −10: n.a.");
    assert.strictEqual(R(5, 0), null, "reference 0: n.a. as before");
    assert.strictEqual(R(0, 100), -1, "a minuend of exactly 0 is no sign change (−100 %)");
    assert.strictEqual(R(0, -100), 1, "a loss to 0: +100 %");
    assert.strictEqual(R(NaN, 100), null);
    // float noise around zero is no sign change (review of 1a3b302): the value prints 0.0, its Δ% reads ±100 %
    const noiseNeg = 0.3 - 0.1 - 0.2;                 // −5.55e−17
    const noisePos = 0.1 + 0.2 - 0.3;                 // +5.55e−17
    assert.ok(noiseNeg < 0 && noisePos > 0, "the noise really carries a sign");
    assert.strictEqual(R(noiseNeg, 21), -1, "−5.6e−17 against PY 21: −100 %, not n.a.");
    assert.strictEqual(R(noisePos, -43), 1, "+5.6e−17 against PY −43: +100 %, not n.a.");
    assert.strictEqual(E.varianceOf(noiseNeg, 21, false).deltaPct, -1);
    assert.strictEqual(R(5, noisePos), null, "a reference that is noise is a reference of 0");
    assert.strictEqual(R(-1e-6, 21), null, "a real small value of the other sign stays a sign change");
    // varianceOf: Δ stays, only Δ% is n.a.; the rating is unchanged
    assert.deepEqual(E.varianceOf(70, -15, false), { delta: 85, deltaPct: null, good: true });
    assert.deepEqual(E.varianceOf(-6, 10, false), { delta: -16, deltaPct: null, good: false });
    // displayVariance of a cost row (sign −1, shown positive): cost 100 → 110 still +10 %
    const cost = row("opex", null, { sign: -1, displayInvert: true });
    const dc = E.displayVariance(cost, -110, -100);
    assert.ok(Math.abs(dc.p - 0.1) < 1e-12 && Math.abs(dc.impactPct + 0.1) < 1e-12, "+10 % cost growth, impact −10 %");
    // a value row across zero: Δ and impact stay, Δ% and impactPct n.a. (no threshold red on Δ%)
    const dv = E.displayVariance(row("fin", null), 69.6, -15);
    assert.ok(Math.abs(dv.d - 84.6) < 1e-9 && dv.p === null && dv.impactPct === null && dv.good === true);
    // ⚡ an n.a. Δ% counts like a reference of 0 (an exception once the percent threshold is on)
    assert.strictEqual(E.isExceptionVariance(row("fin", null), E.varianceOf(69.6, -15, false), { pct: 5, abs: 0, dir: "both" }), true);
    assert.strictEqual(E.isExceptionVariance(row("fin", null), E.varianceOf(69.6, -15, false), { pct: 0, abs: 100, dir: "both" }), false);
    // ⚡ on the printed numbers (rd / rp, 1.8.4): +9.96 % prints +10.0 % (Δ% decimals 1) = an exception at 10 %;
    // Δ 499.6 prints 500 (0 decimals) = an exception at |Δ| ≥ 500; without the printers the raw values decide
    const ex = (v, rule) => E.isExceptionVariance(row("r", null), v, rule);
    const v996 = { delta: 9.96, deltaPct: 0.0996, good: true };
    assert.strictEqual(ex(v996, { pct: 10, abs: 0, dir: "both" }), false);
    assert.strictEqual(ex(v996, { pct: 10, abs: 0, dir: "both", rp: p => E.roundShown(p, 1) }), true);
    assert.strictEqual(ex(v996, { pct: 10, abs: 0, dir: "both", rp: p => E.roundShown(p, 2) }), false);
    const v4996 = { delta: 499.6, deltaPct: 0.01, good: true };
    assert.strictEqual(ex(v4996, { pct: 0, abs: 500, dir: "both" }), false);
    assert.strictEqual(ex(v4996, { pct: 0, abs: 500, dir: "both", rd: d => E.roundShown(d, 0) }), true);
    assert.strictEqual(E.roundShown(-0.04, 1), 0, "a rounded zero is 0, not −0");
    // margins: the pp difference is printed with its own decimals (rpp; mega table sheet margins: one decimal)
    const kpiRow = { ...row("m", null, { rowType: "kpi" }) };
    const vpp = { delta: 0.0996, deltaPct: 0.5, good: true };          // +9.96 pp
    assert.strictEqual(E.isExceptionVariance(kpiRow, vpp, { pct: 10, abs: 0, dir: "both", rp: p => E.roundShown(p, 2), rpp: p => E.roundShown(p, 1) }), true);
    assert.strictEqual(E.isExceptionVariance(kpiRow, vpp, { pct: 10, abs: 0, dir: "both", rp: p => E.roundShown(p, 1), rpp: p => E.roundShown(p, 2) }), false);
    // both thresholds 0: a Δ that prints as 0 is no exception (+0.04 at 0 decimals prints 0), a printed +1 is one
    const zero = { pct: 0, abs: 0, dir: "both", rd: d => E.roundShown(d, 0), rp: p => E.roundShown(p, 1), rpp: p => E.roundShown(p, 1) };
    assert.strictEqual(ex({ delta: 0.04, deltaPct: 0.0004, good: true }, zero), false);
    assert.strictEqual(ex({ delta: 0.6, deltaPct: 0.006, good: true }, zero), true);
    assert.strictEqual(E.isExceptionVariance(kpiRow, { delta: 0.0004, deltaPct: 0.01, good: true }, zero), false, "+0.04 pp prints 0.0 pp");
    assert.strictEqual(ex({ delta: 0.04, deltaPct: 0.0004, good: true }, { pct: 0, abs: 0, dir: "both" }), true, "without printers: every non-zero Δ, as before");
    // variance() on a model: the PY window of a cash-flow row that turns from −6 to +10
    const m = E.buildModel([row("wc", null, { values: { ac: 10, py: -6 } })], "U");
    assert.strictEqual(E.variance(m.byId.get("wc"), "py").deltaPct, null);
});

// 1.7 cross-highlight (supportsHighlight): the visual runs the engine twice — the whole
// from the measure values, the marked part from their highlights. Same rows, same tree,
// only the numbers differ; formulas, subtotals and margins compute on the marked part.
test("1.7 cross-highlight: second engine run on the marked part", () => {
    const months = ["2026-01", "2026-02", "2026-03"];
    // one data-view row per account and month; the marked part = a region's share
    const share = { r1: 0.4, r2: 0.25, c1: 0.5, c2: null };   // c2: nothing in the selection
    const src = [];
    const mrow = (id, parent, over, m, ac, pl) => src.push({ ...row(id, parent, over), month: m, values: { ac, pl }, index: src.length });
    for (const m of months) {
        mrow("r1", "rev", {}, m, 100, 90);
        mrow("r2", "rev", {}, m, 60, 66);
        mrow("c1", "cost", {}, m, 50, 45);
        mrow("c2", "cost", {}, m, 10, 12);
    }
    const dims = [
        row("rev", null, { rowType: "subtotal" }),
        row("cost", null, { rowType: "subtotal", sign: -1, displayInvert: true }),
        row("gp", null, { rowType: "formula", formulaDef: "[rev]+[cost]" }),   // cost rolls up negative (sign −1)
        row("gm", null, { rowType: "kpi", formulaDef: "[gp]/[rev]" }),
    ];
    const marked = src.map(r => {
        const f = share[r.id];
        return { ...r, values: { ac: f == null ? null : r.values.ac * f, pl: f == null ? null : r.values.pl * f } };
    });
    const build = (rows) => {
        const agg = E.aggregateMonthly(rows);
        return E.buildModel([...dims.map(d => ({ ...d })), ...agg.rows], "U", agg.months);
    };
    const full = build(src); const part = build(marked);
    assert.ok(E.sameShape(part, full), "same ids, same tree, same months");
    assert.ok(E.sameShape(full, part), "symmetric");
    // the whole is untouched by the second run
    assert.equal(full.byId.get("rev").computed.ac, 480);
    assert.equal(full.byId.get("gp").computed.ac, 300);
    // the marked part: subtotals, formulas and margins over the highlights
    assert.equal(part.byId.get("rev").computed.ac, 3 * (40 + 15));          // 165
    assert.equal(part.byId.get("cost").computed.ac, -3 * 25);                // −75 — c2 has no marked value
    assert.equal(part.byId.get("gp").computed.ac, 165 - 75);
    assert.ok(Math.abs(part.byId.get("gm").computed.ac - 90 / 165) < 1e-12, "the margin of the marked part");
    assert.deepStrictEqual(part.byId.get("r1").series.ac, [40, 40, 40], "monthly series of the marked part");
    // a row without any marked value stays in the tree (structure), empty — the zero-row switch hides it
    assert.ok(part.byId.has("c2"));
    assert.equal(part.byId.get("c2").computed.ac, null);
    assert.equal(E.isZeroRow(part.byId.get("c2")), true);
    // variances on the marked part (what ⚡ and the materiality grey read)
    const v = E.variance(part.byId.get("rev"), "pl");
    assert.ok(Math.abs(v.delta - (165 - 3 * (36 + 16.5))) < 1e-9);
    // a model with another row set is not a twin
    assert.equal(E.sameShape(build(src.filter(r => r.id !== "c2")), full), false);
    assert.equal(E.sameShape(E.buildModel([...dims], "U", months.slice(0, 2)), E.buildModel([...dims], "U", months)), false,
        "different months");
});

test("1.7 cross-highlight: marked share and the stacked matching of a Sankey port", () => {
    assert.equal(E.markedShare(25, 100), 0.25);
    assert.equal(E.markedShare(-25, -100), 0.25, "costs: same direction");
    assert.equal(E.markedShare(25, -100), 0, "against the sign of the whole");
    assert.equal(E.markedShare(130, 100), 1, "beyond the whole (non-additive measure) caps at 1");
    assert.equal(E.markedShare(null, 100), 0);
    assert.equal(E.markedShare(5, 0), 0);
    assert.equal(E.markedShare(5, null), 0);
    // revenue 100 → gross profit 60 + cost of sales 40; marked: revenue 30 → GP 12 + COGS 18
    const full = E.stackPairs([100], [60, 40]);
    assert.equal(full.pairs.get("0|0"), 60); assert.equal(full.pairs.get("0|1"), 40);
    const mk = E.stackPairs([30], [12, 18]);
    assert.equal(mk.pairs.get("0|0"), 12, "the marked part of the GP ribbon is the marked GP");
    assert.equal(mk.pairs.get("0|1"), 18, "…and of the COGS ribbon the marked COGS");
    assert.deepStrictEqual([mk.restS[0], mk.restT[0], mk.restT[1]], [0, 0, 0]);
    // the same walk as the visual's port: two sources, two targets, a rest
    const r = E.stackPairs([50, 30], [60, 10]);
    assert.equal(r.pairs.get("0|0"), 50); assert.equal(r.pairs.get("1|0"), 10); assert.equal(r.pairs.get("1|1"), 10);
    assert.equal(r.restS[1], 10, "what a source has left over");
    // negatives and NaN count as nothing
    const z = E.stackPairs([-5, NaN, 8], [8]);
    assert.equal(z.pairs.get("2|0"), 8); assert.equal(z.pairs.has("0|0"), false);
});

test("1.7 ⚡ hide: mergeNodes folds siblings into one rest row that keeps the parent's sum", () => {
    const m = E.buildModel([
        row("opex", null, { rowType: "subtotal", sign: -1 }),
        row("a", "opex", { displayInvert: true, values: { ac: 10, pl: 12 } }),
        row("b", "opex", { displayInvert: true, values: { ac: 5, pl: 4 } }),
        row("c", "opex", { displayInvert: true, values: { ac: 7, pl: 7, py: 3 } }),
        row("d", "opex", { displayInvert: false, varianceInvert: true, values: { ac: 1 } }),
    ], "U");
    const [a, b, c, d] = ["a", "b", "c", "d"].map(id => m.byId.get(id));
    a.series = { ac: [4, 6] }; b.series = { ac: [5, null], pl: [2, 2] };
    const r = E.mergeNodes([b, c, d], "__rest", "other (3)", "opex", [7, 8]);
    assert.equal(r.row.id, "__rest"); assert.equal(r.row.name, "other (3)"); assert.equal(r.row.parent, "opex");
    assert.equal(r.row.rowType, "account"); assert.equal(r.hasChildren, false); assert.equal(r.children.length, 0);
    assert.equal(r.computed.ac, 13); assert.equal(r.computed.pl, 11); assert.equal(r.computed.py, 3, "only the members that carry it");
    assert.equal(r.computed.fc, null, "no member carries FC");
    assert.deepStrictEqual(r.series.ac, [5, null], "series summed per month, null where every member is null");
    assert.deepStrictEqual(r.series.pl, [2, 2]);
    // Σ kept + rest = what the parent sums (the cascade closes)
    assert.equal(a.computed.ac + r.computed.ac, m.byId.get("opex").computed.ac * -1);
    assert.equal(r.row.displayInvert, true, "display invert by majority (2 of 3)");
    assert.equal(r.row.varianceInvert, false, "variance invert only when every member carries it");
    assert.deepStrictEqual(r.row.srcIdx, [7, 8]);
    assert.equal(r.row.comment, null); assert.equal(r.error, null);
    assert.equal(r.level, 1);
    assert.equal(m.byId.has("__rest"), false, "never registered in the model");
    // a stock class survives only when every member shares it
    a.stock = "last"; b.stock = "last";
    assert.equal(E.mergeNodes([a, b], "x", "x", null).stock, "last");
    assert.equal(E.mergeNodes([a, c], "x", "x", null).stock, null);
});

// 1.7.1 an actuals measure that returns 0 instead of BLANK for unposted months
test("1.7.1 unposted actuals: trailing AC zeros with a forecast become 'not posted'", () => {
    const months = ["2026-01", "2026-02", "2026-03", "2026-04"];
    const row = (id, ac, fc) => ({ id, parent: null, name: id, sort: 0, rowType: "account", formulaDef: null, sign: 1,
        displayInvert: false, varianceInvert: false, values: {}, comment: null, index: 0, series: { ac, fc } });
    const rows = [row("a", [10, 12, 0, 0], [10, 12, 14, 15]), row("b", [5, 0, 0, 0], [5, 6, 7, 8])];
    // March and April: AC 0 everywhere behind the last posted month (Feb), FC present
    assert.deepStrictEqual(E.unpostedActualMonths(rows, months), ["2026-03", "2026-04"]);
    const out = E.dropActuals(rows, months, ["2026-03", "2026-04"]);
    assert.deepStrictEqual(out[0].series.ac, [10, 12, null, null]);
    assert.deepStrictEqual(out[1].series.ac, [5, 0, null, null], "a zero before the last posted month stays an actual");
    assert.deepStrictEqual(rows[0].series.ac, [10, 12, 0, 0], "the input rows stay untouched");
    // without a forecast in the month nothing changes (a real zero month)
    const noFc = [row("a", [10, 12, 0, 0], null)];
    assert.deepStrictEqual(E.unpostedActualMonths(noFc, months), []);
    // a posted value anywhere in the month keeps the whole month an actual month
    const posted = [row("a", [10, 12, 0, 0], [10, 12, 14, 15]), row("b", [5, 0, 3, 0], [5, 6, 7, 8])];
    assert.deepStrictEqual(E.unpostedActualMonths(posted, months), ["2026-04"]);
    // nothing to drop: the same array comes back
    assert.equal(E.dropActuals(rows, months, []), rows);
    // the model then ends the actuals in February and the forecast fills March/April
    const m = E.buildModel(out, "x", months);
    assert.deepStrictEqual(m.byId.get("a").series.ac, [10, 12, null, null]);
});

test("1.8 (B07) KPI number format tokens and years as the period", () => {
    const I = E.parseRowTypeInfo;
    assert.deepStrictEqual(I("KPI factor"), { rowType: "kpi", stock: null, flow: false, kfmt: "factor" });
    assert.deepStrictEqual(I("Kennzahl Faktor"), { rowType: "kpi", stock: null, flow: false, kfmt: "factor" });
    assert.deepStrictEqual(I("KPI amount"), { rowType: "kpi", stock: null, flow: false, kfmt: "amount" });
    // "pct" / "%" is the default: read, not stored (an explicit "KPI %" behaves like "KPI")
    assert.deepStrictEqual(I("ratio %"), { rowType: "kpi", stock: null, flow: false });
    assert.deepStrictEqual(I("KPI constructor"), { rowType: "account", stock: null, flow: false }, "no prototype key is a token");
    // a format token means something on KPI rows only; cells without a token read as in 1.0
    assert.deepStrictEqual(I("Account factor"), { rowType: "account", stock: null, flow: false });
    assert.deepStrictEqual(I("KPI"), { rowType: "kpi", stock: null, flow: false });
    assert.deepStrictEqual(I("net margin"), { rowType: "account", stock: null, flow: false });
    assert.strictEqual(I("Account stock").rowType, "account");
    // years: chronological, numbers 1..12 stay months, other 4-digit numbers are no period
    assert.deepStrictEqual(E.parsePeriod("2021"), { y: 2021, m: 1, d: 0 });
    assert.deepStrictEqual(E.parsePeriod("7"), { y: null, m: 7, d: 0 });
    assert.strictEqual(E.parsePeriod("1234"), null);
    assert.deepStrictEqual(E.sortMonths(["2023", "2021", "2027", "2022"]), ["2021", "2022", "2023", "2027"]);
    // a column category keeps 4-digit codes in data order (years off)
    assert.strictEqual(E.parsePeriod("2021", false), null);
    assert.deepStrictEqual(E.sortMonths(["2300", "2100", "1950"], "auto", false), ["2300", "2100", "1950"]);
    // ⚡ exceptions: an amount KPI like an amount, a factor KPI by its relative Δ
    const rule = { pct: 10, abs: 500, dir: "both" };
    const row = (kfmt) => ({ rowType: "kpi", displayInvert: false, varianceInvert: false, ...(kfmt ? { kfmt } : {}) });
    // Δ 0.05 on a margin = 5 pp < 10 pp; on a factor 1.30 → 1.35 = +3.8 % < 10 %; an amount Δ 600 ≥ 500
    assert.strictEqual(E.isExceptionVariance(row(), { delta: 0.05, deltaPct: 0.1, good: true }, rule), false);
    assert.strictEqual(E.isExceptionVariance(row("factor"), { delta: 0.05, deltaPct: 0.038, good: true }, rule), false);
    assert.strictEqual(E.isExceptionVariance(row("factor"), { delta: 0.2, deltaPct: 0.15, good: true }, rule), true);
    assert.strictEqual(E.isExceptionVariance(row("amount"), { delta: 600, deltaPct: 0.02, good: true }, rule), true);
    assert.strictEqual(E.isExceptionVariance(row("amount"), { delta: 100, deltaPct: 0.02, good: true }, rule), false);
});

// ---- 1.9 report month (src/reportmonth.ts) ----
const M12 = ["2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06",
    "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];
/** a model as lastMonthWith reads it: months + series per row (AC Jan..Aug, FC Jan..to, PL the whole year) */
const rmModel = (opt = {}) => {
    const s = (to) => M12.map((_, i) => (i <= to ? 1 : null));
    const series = { pl: s(11), py: s(11) };
    if (!opt.noAc) { series.ac = s(7); }
    if (opt.fcTo != null) { series.fc = s(opt.fcTo); }
    // a second row carries AC one month further only in September: the model-wide last AC month is Sep
    const other = opt.acSep ? { ac: M12.map((_, i) => (i === 8 ? 5 : null)) } : {};
    return { months: M12, byId: new Map([["a", { series }], ["b", { series: other }]]) };
};
const rmLast = (m) => ({ ac: E.lastMonthWith(m, "ac"), fc: E.lastMonthWith(m, "fc"), pl: E.lastMonthWith(m, "pl") });

test("1.9 report month: the index per mode (ac · minuend AC/FC/PL · period), AC from the whole model", () => {
    const m = rmModel({ fcTo: 10 });
    const last = rmLast(m);
    assert.deepStrictEqual(last, { ac: 7, fc: 10, pl: 11 });
    assert.strictEqual(E.lastMonthWith(rmModel({ acSep: true }), "ac"), 8, "the last AC month over every row");
    const idx = (mode, minuend, fixed = null, lst = last) => E.reportMonthIndex({ n: 12, mode, minuend, last: lst, fixed });
    assert.strictEqual(idx("ac", "fc"), 7, "ac: the last AC month whatever the minuend (Aug)");
    assert.strictEqual(idx("minuend", "ac"), 7, "minuend AC = ac");
    assert.strictEqual(idx("minuend", "fc"), 10, "minuend FC: last month with AC or FC (Nov)");
    assert.strictEqual(idx("minuend", "pl"), 11, "minuend PL: the last PL month (Dec)");
    assert.strictEqual(idx("period", "ac"), 11, "period: the last month of the axis");
    // FC shorter than AC: the AC months count for FC (AC&FC)
    assert.strictEqual(idx("minuend", "fc", null, { ac: 7, fc: 5, pl: 11 }), 7);
    // no period axis: no month
    assert.strictEqual(E.reportMonthIndex({ n: 0, mode: "period", minuend: "ac", last, fixed: 3 }), -1);
    // unknown pane values read as the default
    assert.strictEqual(E.reportMonthMode("minuend"), "minuend");
    assert.strictEqual(E.reportMonthMode("weird"), "ac");
    assert.strictEqual(E.reportMonthMode(undefined), "ac");
});

test("1.9 report month without AC data (only PY / PL / FC): ac = last month of the period, minuend FC / PL alone", () => {
    const last = rmLast(rmModel({ noAc: true, fcTo: 10 }));
    assert.deepStrictEqual(last, { ac: -1, fc: 10, pl: 11 });
    const idx = (mode, minuend) => E.reportMonthIndex({ n: 12, mode, minuend, last, fixed: null });
    assert.strictEqual(idx("ac", "ac"), 11, "as up to 1.8: the last month of the axis");
    assert.strictEqual(idx("minuend", "fc"), 10, "FC alone decides (Nov)");
    assert.strictEqual(idx("minuend", "pl"), 11);
    // neither AC nor FC: the last month of the axis
    assert.strictEqual(E.reportMonthIndex({ n: 12, mode: "minuend", minuend: "fc", last: { ac: -1, fc: -1, pl: -1 }, fixed: null }), 11);
    // minuend PL without PL data falls back to ac
    assert.strictEqual(E.reportMonthIndex({ n: 12, mode: "minuend", minuend: "pl", last: { ac: 7, fc: -1, pl: -1 }, fixed: null }), 7);
});

test("1.9 fixed month: key, label, name, number, two years -> the last, no match -> -1", () => {
    const R = E.resolveMonthIndex;
    assert.strictEqual(R(M12, "2026-11"), 10, "exact key");
    assert.strictEqual(R(M12, "Nov"), 10, "short name");
    assert.strictEqual(R(M12, "november"), 10, "long name, any case");
    assert.strictEqual(R(M12, "Nov."), 10, "with a dot");
    assert.strictEqual(R(M12, "11"), 10, "number 1..12");
    assert.strictEqual(R(M12, "Dezember"), 11, "German name");
    assert.strictEqual(R(M12, "März"), 2, "umlaut");
    // a label of the visual (the report language): Japanese month name
    const ja = (k) => [Number(k.slice(5, 7)) + "月"];
    assert.strictEqual(R(M12, "11月", ja), 10, "label of the key");
    // two years on the axis: the later one; a year in the token picks its own
    const two = ["2025-10", "2025-11", "2025-12", "2026-01", "2026-10", "2026-11"];
    assert.strictEqual(R(two, "Nov"), 5);
    assert.strictEqual(R(two, "11"), 5);
    assert.strictEqual(R(two, "2025-11"), 1);
    assert.strictEqual(R(two, "Nov 2025"), 1);
    // date keys (a date column on the period role) match a month key
    const dates = ["2026-10-01", "2026-11-01", "2026-12-01"];
    assert.strictEqual(R(dates, "2026-11"), 1);
    assert.strictEqual(R(dates, "Nov"), 1);
    // month names as keys
    assert.strictEqual(R(["Jan", "Feb", "Nov", "Dez"], "11"), 2);
    assert.strictEqual(R(["Jan", "Feb", "Nov", "Dez"], "December"), 3);
    // no match
    assert.strictEqual(R(M12, "Foo"), -1);
    assert.strictEqual(R(M12, "13"), -1);
    assert.strictEqual(R(M12, "2025-11"), -1, "another year");
    assert.strictEqual(R(M12, ""), -1);
    // a year axis (ROI tree) has no month 1
    assert.strictEqual(R(["2021", "2022", "2023"], "1"), -1);
    assert.strictEqual(R(["2021", "2022", "2023"], "2022"), 1, "the year key itself");
});

test("1.9 tokens of the role and the text field: text, numbers 202611 / 11, dates; empty -> null", () => {
    const T = E.reportMonthToken;
    assert.strictEqual(T(null), null);
    assert.strictEqual(T(undefined), null);
    assert.strictEqual(T("  "), null);
    assert.strictEqual(T(" Nov "), "Nov");
    assert.strictEqual(T(202611), "2026-11");
    assert.strictEqual(T("202611"), "2026-11");
    assert.strictEqual(T(20261130), "2026-11-30");
    assert.strictEqual(T(11), "11");
    assert.strictEqual(T("11.2026"), "2026-11");
    assert.strictEqual(T("11/2026"), "2026-11");
    assert.strictEqual(T(new Date(2026, 10, 30)), "2026-11-30");
    assert.strictEqual(T(new Date(NaN)), null);
    assert.strictEqual(T(new Date(2026, 10, 15).getTime()), "2026-11-15", "epoch milliseconds");
    assert.strictEqual(T(202613), "202613", "no month 13: stays text (no match later)");
    // every token form resolves to November on a month axis
    for (const v of [202611, "Nov", 11, new Date(2026, 10, 30), "11.2026"]) {
        assert.strictEqual(E.resolveMonthIndex(M12, T(v)), 10, String(v));
    }
});

test("1.9 the role wins over the property; the fixed text counts in mode fixed only; a miss falls back to ac", () => {
    const P = E.reportMonthPick;
    assert.deepStrictEqual(P("ac", "", null), { token: null, source: null });
    assert.deepStrictEqual(P("minuend", "Nov", null), { token: null, source: null }, "the text waits for mode fixed");
    assert.deepStrictEqual(P("fixed", " Nov ", null), { token: "Nov", source: "fixed" });
    assert.deepStrictEqual(P("fixed", "", null), { token: null, source: "fixed" }, "empty fixed text: a miss");
    assert.deepStrictEqual(P("fixed", "Nov", "2026-10"), { token: "2026-10", source: "role" }, "role before fixed");
    assert.deepStrictEqual(P("period", "", "Oct"), { token: "Oct", source: "role" }, "role before every mode");
    const last = { ac: 7, fc: 11, pl: 11 };
    const idx = (fixed, mode = "fixed") => E.reportMonthIndex({ n: 12, mode, minuend: "fc", last, fixed });
    assert.strictEqual(idx(10), 10, "a hit is the month");
    assert.strictEqual(idx(-1), 7, "no match / empty: the last AC month");
    assert.strictEqual(idx(-1, "minuend"), 7, "a missed role falls back to ac, not to the mode");
    assert.strictEqual(idx(4, "period"), 4, "the role decides in every mode");
    // without AC data a miss reads the last month of the axis (ac without AC)
    assert.strictEqual(E.reportMonthIndex({ n: 12, mode: "fixed", minuend: "fc", last: { ac: -1, fc: 11, pl: 11 }, fixed: -1 }), 11);
});

test("1.9 windowValue(…, kpiWindow): a margin over the window of its operands; without the flag the engine value", () => {
    // revenue 100 + 10 × month, cost 60 flat (sign −1), AC Jan..Aug; window Jan..Jun = index 0..5
    const rows = [];
    M12.forEach((m, i) => {
        rows.push({ ...row("r1", "rev", { values: { ac: i <= 7 ? 100 + 10 * i : null, pl: 105 + 10 * i } }), month: m });
        rows.push({ ...row("c1", "cost", { values: { ac: i <= 7 ? 60 : null, pl: 65 } }), month: m });
    });
    const dims = [
        row("rev", null, { rowType: "subtotal" }),
        row("cost", null, { rowType: "subtotal", sign: -1, displayInvert: true }),
        row("ebit", null, { rowType: "formula", formulaDef: "[rev]+[cost]" }),
        row("mg", null, { rowType: "kpi", formulaDef: "[ebit]/[rev]" }),
        row("mg2", null, { rowType: "kpi", formulaDef: "[mg]*100" }),
    ];
    const agg = E.aggregateMonthly(rows);
    const m = E.buildModel([...dims, ...agg.rows], "U", agg.months);
    const mg = m.byId.get("mg");
    // the engine value: all AC months (1 080 − 480) / 1 080
    assert.ok(Math.abs(mg.computed.ac - 600 / 1080) < 1e-12);
    assert.strictEqual(E.windowValue(m, mg, "ac", 0, 5), mg.computed.ac, "without the flag: unchanged");
    assert.ok(Math.abs(E.windowValue(m, mg, "ac", 0, 5, true) - 390 / 750) < 1e-12, "AC Jan..Jun: 52.0 %");
    assert.ok(Math.abs(E.windowValue(m, mg, "pl", 0, 5, true) - 390 / 780) < 1e-12, "PL Jan..Jun: 50.0 %");
    // a KPI on a KPI is windowed too; flows keep their window sums
    assert.ok(Math.abs(E.windowValue(m, m.byId.get("mg2"), "ac", 0, 5, true) - 100 * 390 / 750) < 1e-9);
    assert.strictEqual(E.windowValue(m, m.byId.get("rev"), "ac", 0, 5, true), 750);
    assert.strictEqual(E.windowValue(m, m.byId.get("ebit"), "pl", 0, 5, true), 390);
});


test("1.11 row-type tokens davon / neutral: parsed, only where they mean something", () => {
    const P = E.parseRowTypeInfo;
    assert.deepStrictEqual(P("davon"), { rowType: "account", stock: null, flow: false, thereof: true });
    assert.deepStrictEqual(P("Account davon"), { rowType: "account", stock: null, flow: false, thereof: true });
    assert.deepStrictEqual(P("Subtotal; thereof"), { rowType: "subtotal", stock: null, flow: false, thereof: true });
    assert.deepStrictEqual(P("of-which"), { rowType: "account", stock: null, flow: false, thereof: true });
    assert.deepStrictEqual(P("KPI davon"), { rowType: "kpi", stock: null, flow: false }, "a margin is never a davon row");
    assert.deepStrictEqual(P("Account neutral"), { rowType: "account", stock: null, flow: false, neutral: true });
    assert.deepStrictEqual(P("KPI neutral"), { rowType: "kpi", stock: null, flow: false, neutral: true });
    assert.deepStrictEqual(P("Account stock davon"), { rowType: "account", stock: "last", flow: false, thereof: true });
    // a value without a token is read whole, exactly as before 1.11
    assert.deepStrictEqual(P("Account"), { rowType: "account", stock: null, flow: false });
    assert.deepStrictEqual(P("davonlaufen"), { rowType: "account", stock: null, flow: false });
});

test("1.11 a davon row is never summed: parent, totals, formulas and sum-safe rounding ignore it", () => {
    const m = E.buildModel([
        row("rev", null, { rowType: "subtotal" }),
        row("dom", "rev", { values: { ac: 600, py: 500 } }),
        row("exp", "rev", { values: { ac: 400, py: 450 } }),
        { ...row("onl", "rev", { values: { ac: 150, py: 100 } }), thereof: true },
        row("pers", null, { values: { ac: -300, py: -280 } }),
        { ...row("soc", "pers", { values: { ac: -60, py: -50 } }), thereof: true },
        row("ebit", null, { rowType: "formula", formulaDef: "[rev]+[pers]" }),
    ], "U");
    assert.strictEqual(m.byId.get("rev").computed.ac, 1000, "children without the davon row");
    assert.strictEqual(m.byId.get("rev").computed.py, 950);
    assert.strictEqual(m.byId.get("pers").computed.ac, -300, "a parent with davon children only keeps its own value");
    assert.strictEqual(m.byId.get("ebit").computed.ac, 700);
    assert.strictEqual(m.byId.get("onl").computed.ac, 150, "the davon row keeps its own value");
    assert.strictEqual(E.contributes(m.byId.get("onl")), false);
    assert.strictEqual(E.contributes(m.byId.get("dom")), true);
    const tot = E.syntheticTotal(m);
    assert.strictEqual(tot.computed.ac, 700, "the virtual total: rev + pers, no davon row");
    // sum-safe rounding never hands a printed parent value down to a davon row
    const ss = E.sumSafeRound(m.roots, n => n.computed.ac, 100);
    assert.strictEqual(ss.get("dom") + ss.get("exp"), ss.get("rev"), "the children add up to their parent");
    assert.strictEqual(ss.get("onl"), 200, "the davon row rounds on its own (150 → 200)");
});

test("1.11 davon rows in the level mode: the leaf token travels, the synthetic parent ignores it", () => {
    const m = buildLevels([
        lrow(["Umsatz", "Inland"], { values: { ac: 600 }, index: 0 }),
        lrow(["Umsatz", "Export"], { values: { ac: 400 }, index: 1 }),
        { ...lrow(["Umsatz", "davon Online"], { values: { ac: 150 }, index: 2 }), thereof: true },
    ]);
    const u = [...m.byId.values()].find(x => x.row.name === "Umsatz");
    const on = [...m.byId.values()].find(x => x.row.name === "davon Online");
    assert.strictEqual(u.computed.ac, 1000);
    assert.strictEqual(on.row.thereof, true);
    assert.strictEqual(on.computed.ac, 150);
});

// ---- review 12/2026
const FM = ["2026-01", "2026-02", "2026-03"];
const months = (id, name, vals, over = {}) => vals.map((v, i) => ({ ...row(id, null, { name, values: v == null ? {} : { ac: v }, ...over }), month: FM[i] }));

test("1.13 P2 a blank summand counts as 0: the EBIT of the period is the sum of its months", () => {
    const agg = E.aggregateMonthly([
        ...months("u", "Umsatz", [200, 200, 200]), ...months("e", "Einmalertrag", [null, 30, null]),
        ...months("x", "EBIT", [null, null, null], { rowType: "formula", formulaDef: "[u]+[e]" }),
        ...months("y", "Ohne", [null, null, null], { rowType: "formula", formulaDef: "[e]-[u]" }),
        ...months("k", "Quote", [null, null, null], { rowType: "kpi", formulaDef: "[e]/[u]" }),
        ...months("d", "Produkt", [null, null, null], { rowType: "formula", formulaDef: "[e]*2" }),
        ...months("r", "Rest", [null, null, null], { rowType: "kpi", formulaDef: "1-[e]/[u]" }),
    ]);
    const m = E.buildModel(agg.rows, "U", agg.months);
    const x = m.byId.get("x");
    assert.deepStrictEqual(x.series.ac, [200, 230, 200]);
    assert.strictEqual(x.computed.ac, 630);
    assert.strictEqual(E.windowValue(m, x, "ac", 0, 2), 630, "window = whole period");
    assert.deepStrictEqual(m.byId.get("y").series.ac, [-200, -170, -200]);
    assert.strictEqual(m.byId.get("k").series.ac[0], null, "a ratio of a blank stays blank");
    assert.strictEqual(m.byId.get("d").series.ac[0], null, "a product with a blank stays blank");
    assert.strictEqual(m.byId.get("r").series.ac[0], null, "1 − blank ratio stays blank, not 100 %");
    // both sides blank: blank, not 0
    const none = E.buildModel([row("a", null), row("b", null), row("f", null, { rowType: "formula", formulaDef: "[a]+[b]" })], "U");
    assert.strictEqual(none.byId.get("f").computed.ac, null);
});

test("1.13 P2 a missing stock is unknown, not zero", () => {
    const m = E.buildModel([row("s", null, { values: { ac: 100 } }), row("t", null, { values: {} }), row("f", null, { rowType: "formula", formulaDef: "[s]+[t]" })]
        .map(r => r.id === "f" ? r : { ...r, stock: "last" }), "U");
    assert.strictEqual(m.byId.get("f").computed.ac, null);
});

test("1.13 P3 FY scalars: first wins per month, sum over the column categories", () => {
    const r = (cat, month) => ({ ...row("u", null, { values: { ac: 10, fcfy: cat === "DE" ? 1200 : 300 } }), month, fyKey: cat });
    const agg = E.aggregateMonthly([r("DE", FM[0]), r("DE", FM[1]), r("AT", FM[0]), r("AT", FM[1])]);
    assert.strictEqual(agg.rows[0].values.fcfy, 1500);
    assert.strictEqual("fyKey" in agg.rows[0], false);
    const old = E.aggregateMonthly([FM[0], FM[1]].map(m => ({ ...r("DE", m), fyKey: undefined })));
    assert.strictEqual(old.rows[0].values.fcfy, 1200, "without a column category as before");
});

test("1.13 P6 share of the base keeps the sign, cost rows stay a positive ratio", () => {
    const m = E.buildModel([
        row("u", null, { values: { ac: 1000 } }), row("k", null, { rowType: "subtotal" }),
        row("k1", "k", { values: { ac: 900 }, sign: -1 }), row("k2", "k", { values: { ac: 300 }, sign: -1 }),
        row("e", null, { rowType: "formula", formulaDef: "[u]+[k]" }),
    ], "U");
    const res = E.nodeResolver(m);
    const share = id => { const n = m.byId.get(id); return E.shareOfBase(E.displayValue(n, "ac"), 1000, E.costSide(n, res)); };
    assert.strictEqual(share("e"), -0.2);
    assert.strictEqual(share("k"), 1.2);
    assert.strictEqual(share("k1"), 0.9);
    assert.strictEqual(share("u"), 1);
    assert.strictEqual(E.shareOfBase(5, 0, false), null);
});

test("1.13 P7 a known account without data is blank, a typo stays an error", () => {
    const rows = f => [row("u", null, { values: { ac: 500 } }), row("e", null, { rowType: "formula", formulaDef: f })];
    const known = new Set(["u", "l", "e", "Lizenzen"]);
    const a = E.buildModel(rows("[u]-[l]"), "U", [], { knownRefs: known }).byId.get("e");
    assert.strictEqual(a.computed.ac, 500); assert.strictEqual(a.error, null);
    assert.strictEqual(E.buildModel(rows("[u]-[Lizenzen]"), "U", [], { knownRefs: known }).byId.get("e").computed.ac, 500);
    assert.ok(/unknown reference/.test(E.buildModel(rows("[u]-[x]"), "U", [], { knownRefs: known }).byId.get("e").error));
    assert.ok(/unknown reference/.test(E.buildModel(rows("[u]-[l]"), "U").byId.get("e").error));
});

console.log(`\n${n} engine test blocks passed`);
