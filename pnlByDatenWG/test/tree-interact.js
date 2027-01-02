/*
 * Driver-tree interaction test (headless Chromium over test/test.html).
 *
 * Drives the controls a reader actually uses — chevrons on formula operands and
 * on hierarchy children, the "expand to level" buttons, the ⌖ re-root mark, the
 * breadcrumb, the three card modes and the status toggle — and asserts the tree
 * state after every step. It also checks the IBCS notation of the month cards:
 * offset AC/reference columns (UN 4.1 overlapped grouped columns) and the
 * scenario triangles for the second reference scenario.
 *
 * On top of that it verifies the tidy-tree geometry: level columns, the leaf
 * gap vs. the (larger) subtree gap, the one bus per parent that stays inside
 * the column gap, the operator circles on the parent stub (uniform branch) or
 * right before the child card (mixed branch), and the automatic compact cards
 * on deep levels. 1.7: with ⚡ "only exceptions" the non-exception cards dim
 * and lose their variance colour, the Sankey colours the exception streams in
 * their variance tone and greys the rest (high contrast: dashed, no pattern).
 * Mode "hide": quiet branches fold into one grey "+n" card (the path to every
 * exception stays), the Sankey bundles quiet streams into "other (n)" with
 * its ports still adding up.
 *
 * Run: node test/tree-interact.js  (npm run test:tree)
 */
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/opt/node22/lib/node_modules/playwright")); }

const STAGE = "p8";
const failures = [];
const notes = [];
/** tidy-tree gaps at font scale 1 / density normal (src/visual.ts) */
const LEAF_GAP = 10;
const SUB_GAP = 18;
const CARD_H = 104;
const CARD_H_COMPACT = 44;
const COMPACT_LEVEL = 4;

function check(label, cond, detail) {
    if (cond) { notes.push("  ok · " + label); return; }
    failures.push(label + (detail ? " — " + detail : ""));
}

/** runs in the page: everything the assertions need about the tree on #p8 */
function readState(stageId) {
    const stage = document.getElementById(stageId);
    const svg = stage.querySelector("svg");
    const txt = (t) => (t.firstChild ? String(t.firstChild.nodeValue) : "");
    const texts = [...stage.querySelectorAll("svg text")].map(txt);
    const clipped = [];
    stage.querySelectorAll("svg text").forEach(t => {
        const own = t.ownerSVGElement;
        const b = t.getBBox();
        const w = parseFloat(own.getAttribute("width"));
        if (b.x < -0.5 || b.x + b.width > w + 0.5) { clipped.push(t.textContent); }
    });
    // card = the rounded white box; its title is the first bold text in the group
    const cardBoxes = [...stage.querySelectorAll("svg > g > g > rect[rx='4']")];
    const cards = cardBoxes.map(r => {
        const g = r.parentElement;
        // the card title is the only bold text without a text-anchor (the Δ%
        // label in the header is bold too, but anchored to the right edge)
        const title = [...g.querySelectorAll("text")].find(t => t.getAttribute("font-weight") === "600"
            && t.getAttribute("text-anchor") == null);
        return {
            name: title ? txt(title) : "",
            x: parseFloat(r.getAttribute("x")),
            y: parseFloat(r.getAttribute("y")),
            h: parseFloat(r.getAttribute("height")),
            chevron: [...g.querySelectorAll("text")].map(txt).filter(v => v === "▸" || v === "▾")[0] || "",
            reroot: [...g.querySelectorAll("title")].some(t => t.textContent.indexOf("Show as root") === 0),
        };
    });
    // operator circles live directly under the tree group, next to their glyph
    const ops = [...stage.querySelectorAll("svg > g > circle")].map(c => {
        const cx = parseFloat(c.getAttribute("cx")); const cy = parseFloat(c.getAttribute("cy"));
        const t = [...stage.querySelectorAll("svg > g > text")].find(e =>
            Math.abs(parseFloat(e.getAttribute("x")) - cx) < 0.5
            && Math.abs(parseFloat(e.getAttribute("y")) - cy) < 8);
        // 1.8.1 the formula operator travels in data-op ("÷"); the glyph reads ":"
        return { cx, cy, op: t ? (t.getAttribute("data-op") || txt(t)) : "", glyph: t ? txt(t) : "" };
    });
    // month columns of the first card: AC rects are solid, reference rects white
    const first = cardBoxes[0] ? cardBoxes[0].parentElement : null;
    const bars = first ? [...first.querySelectorAll("rect")]
        .filter(r => r.getAttribute("rx") == null)
        .map(r => ({
            x: parseFloat(r.getAttribute("x")), w: parseFloat(r.getAttribute("width")),
            fill: r.getAttribute("fill"), stroke: r.getAttribute("stroke"),
        })) : [];
    // value labels of the chart: centred, in the ink colour (tags are soft gray)
    const valueLabels = first ? [...first.querySelectorAll("text")]
        .filter(t => t.getAttribute("text-anchor") === "middle" && t.getAttribute("fill") === "#1A1A1A")
        .map(txt) : [];
    const tris = first ? [...first.querySelectorAll("path")].map(p => ({
        d: p.getAttribute("d"), fill: p.getAttribute("fill"),
        tip: p.querySelector("title") ? p.querySelector("title").textContent : "",
    })) : [];
    return {
        cards, ops, bars, tris, clipped, valueLabels,
        chevrons: texts.filter(t => t === "▸" || t === "▾").length,
        collapsed: texts.filter(t => t === "▸").length,
        crumbs: [...stage.querySelectorAll("span")]
            .filter(d => d.title && d.title.indexOf("Back to") === 0).length,
        svgW: svg ? parseFloat(svg.getAttribute("width")) : 0,
        svgH: svg ? parseFloat(svg.getAttribute("height")) : 0,
    };
}

/**
 * runs in the page: the drawn tidy-tree geometry — cards, the parent buses with
 * their stub/elbow lines, and the operator circles with their glyph. Parent and
 * children of a bus are recovered from the line ends, so the assertions below
 * see exactly what a reader sees, not what the layout intended.
 */
function readGeom(stageId) {
    const stage = document.getElementById(stageId);
    const inner = stage.querySelector("svg > g");
    if (!inner) { return { cards: [], buses: [], links: [], ops: [] }; }
    const num = (e, a) => parseFloat(e.getAttribute(a));
    // own text only — a <title> child inside a <text> must not leak into the label
    const own = (t) => (t && t.firstChild ? String(t.firstChild.nodeValue) : "");
    const top = [...inner.children];
    const eps = 0.6;

    const cards = [...stage.querySelectorAll("svg > g > g > rect[rx='4']")].map((r, i) => {
        const g = r.parentElement;
        const title = [...g.querySelectorAll("text")].find(t => t.getAttribute("font-weight") === "600"
            && t.getAttribute("text-anchor") == null);
        const boxTip = r.querySelector("title");
        return {
            i, name: own(title),
            x: num(r, "x"), y: num(r, "y"), w: num(r, "width"), h: num(r, "height"),
            chevron: [...g.querySelectorAll("text")]
                .map(own).filter(v => v === "▸" || v === "▾")[0] || "",
            reroot: [...g.querySelectorAll("title")].some(t => t.textContent.indexOf("Show as root") === 0),
            edges: [...g.querySelectorAll("rect")].filter(x => x.getAttribute("rx") === "1.5").length,
            tip: boxTip ? boxTip.textContent : "",
        };
    });

    const lines = top.filter(e => e.tagName === "line")
        .map(l => ({ x1: num(l, "x1"), y1: num(l, "y1"), x2: num(l, "x2"), y2: num(l, "y2") }));
    const glyphs = top.filter(e => e.tagName === "text")
        .map(t => ({ x: num(t, "x"), y: num(t, "y"), v: own(t) }));
    const ops = top.filter(e => e.tagName === "circle").map(c => {
        const cx = num(c, "cx"); const cy = num(c, "cy");
        const gl = glyphs.find(t => Math.abs(t.x - cx) < eps && Math.abs(t.y - cy) < 8);
        // 1.8.1 a ratio is drawn as ":"; the tests speak the formula operator "÷"
        return { cx, cy, r: num(c, "r"), op: gl ? (gl.v === ":" ? "÷" : gl.v) : "" };
    });

    // a bus may be degenerate (one child on the parent's own centre line), so the
    // horizontal set explicitly excludes zero-width lines
    const vert = lines.filter(l => Math.abs(l.x1 - l.x2) < eps);
    const horiz = lines.filter(l => Math.abs(l.y1 - l.y2) < eps && Math.abs(l.x1 - l.x2) > eps);
    const buses = vert.map(l => ({ x: l.x1, y1: Math.min(l.y1, l.y2), y2: Math.max(l.y1, l.y2) }));
    const links = buses.map(b => {
        // every parent of one level puts its bus on the same x, so a bus owns
        // only the lines inside its own vertical span
        const mine = horiz.filter(h => h.y1 >= b.y1 - eps && h.y1 <= b.y2 + eps);
        // stub: the one horizontal line that *ends* on the bus (comes from the parent)
        const stub = mine.find(h => Math.abs(Math.max(h.x1, h.x2) - b.x) < eps);
        const parent = stub ? cards.find(c => Math.abs(c.x + c.w - Math.min(stub.x1, stub.x2)) < eps
            && Math.abs(c.y + c.h / 2 - stub.y1) < eps) : null;
        // elbows: horizontal lines that *start* on the bus and end on a card edge
        const kids = mine.filter(h => Math.abs(Math.min(h.x1, h.x2) - b.x) < eps)
            .map(h => cards.find(c => Math.abs(c.x - Math.max(h.x1, h.x2)) < eps
                && Math.abs(c.y + c.h / 2 - h.y1) < eps))
            .filter(c => c != null);
        return {
            busX: b.x, y1: b.y1, y2: b.y2,
            parent: parent ? parent.i : -1,
            parentRight: parent ? parent.x + parent.w : null,
            kids: kids.map(c => c.i),
            stubOps: parent == null ? [] : ops.filter(o => o.cx > parent.x + parent.w
                && o.cx < b.x - eps && Math.abs(o.cy - (parent.y + parent.h / 2)) < eps)
                .map(o => o.op),
            edgeOps: kids.map(c => {
                const o = ops.find(z => z.cx > b.x + eps && z.cx < c.x
                    && Math.abs(z.cy - (c.y + c.h / 2)) < eps);
                return o ? o.op : "";
            }),
        };
    });
    return { cards, buses, links, ops };
}

/** click a card's chevron by card title */
function clickChevron(args) {
    const stageId = args[0]; const name = args[1];
    const stage = document.getElementById(stageId);
    const box = [...stage.querySelectorAll("svg > g > g > rect[rx='4']")].find(r => {
        const g = r.parentElement;
        return [...g.querySelectorAll("text")].some(t => t.getAttribute("font-weight") === "600"
            && t.getAttribute("text-anchor") == null
            && String(t.firstChild ? t.firstChild.nodeValue : "").indexOf(name) === 0);
    });
    if (!box) { return false; }
    const ch = [...box.parentElement.querySelectorAll("text")]
        .find(t => { const v = t.firstChild ? t.firstChild.nodeValue : ""; return v === "▸" || v === "▾"; });
    if (!ch) { return false; }
    ch.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    return true;
}

/** click a card's ⌖ re-root mark by card title */
function clickReroot(args) {
    const stageId = args[0]; const name = args[1];
    const stage = document.getElementById(stageId);
    const box = [...stage.querySelectorAll("svg > g > g > rect[rx='4']")].find(r => {
        const g = r.parentElement;
        return [...g.querySelectorAll("text")].some(t => t.getAttribute("font-weight") === "600"
            && t.getAttribute("text-anchor") == null
            && String(t.firstChild ? t.firstChild.nodeValue : "").indexOf(name) === 0);
    });
    if (!box) { return false; }
    const mark = [...box.parentElement.querySelectorAll("g")]
        .find(g => { const t = g.querySelector("title"); return t && t.textContent.indexOf("Show as root") === 0; });
    if (!mark) { return false; }
    mark.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    return true;
}

function clickToolbar(args) {
    const stageId = args[0]; const label = args[1];
    const b = [...document.getElementById(stageId).querySelectorAll("button")]
        .find(x => x.textContent === label);
    if (!b) { return false; }
    b.click();
    return true;
}

function clickLevel(args) {
    const stageId = args[0]; const label = args[1];
    const stage = document.getElementById(stageId);
    const head = [...stage.querySelectorAll("div")]
        .filter(d => d.textContent.trim() === "Expand to level")[0];
    if (!head) { return false; }
    const rows = head.parentElement.querySelectorAll("button");
    const b = [...rows].find(x => x.textContent === label);
    if (!b) { return false; }
    b.click();
    return true;
}

const names = (st) => st.cards.map(c => c.name);
const card = (st, n) => st.cards.find(c => c.name.indexOf(n) === 0);
const colsOf = (geom) => [...new Set(geom.cards.map(c => Math.round(c.x)))].sort((a, b) => a - b);

/** the tidy-tree invariants that must hold in every state of the tree */
function tidyChecks(geom, tag) {
    const parentOf = new Map();
    for (const l of geom.links) { for (const k of l.kids) { parentOf.set(k, l.parent); } }
    const nameOf = (i) => (geom.cards[i] ? geom.cards[i].name : "?");

    // level columns: one x slot per level, evenly spaced (card width + gap)
    const cols = colsOf(geom);
    const pitch = cols.length > 1 ? cols[1] - cols[0] : 0;
    check(tag + "cards sit on evenly spaced level columns",
        cols.every((x, i) => Math.abs(x - cols[0] - i * pitch) < 1.5), cols.join(","));

    // one bus per branching parent, and it runs in the gap between two columns
    check(tag + "exactly one bus per branching parent",
        geom.links.every(l => l.parent >= 0 && l.kids.length > 0)
        && new Set(geom.links.map(l => l.parent)).size === geom.links.length,
        "buses=" + geom.links.length + " parents="
        + new Set(geom.links.map(l => l.parent)).size);
    check(tag + "the parent bus stays in the column gap and crosses no card",
        geom.buses.every(b => geom.cards.every(c => b.x < c.x - 0.5 || b.x > c.x + c.w + 0.5)),
        geom.buses.map(b => b.x.toFixed(0)).join(","));

    // operator circles never sit between two siblings on the bus any more
    check(tag + "no operator circle sits on the sibling bus",
        geom.ops.every(o => geom.buses.every(b => Math.abs(o.cx - b.x) > o.r)),
        geom.ops.map(o => o.op + "@" + o.cx.toFixed(0)).join(","));

    // uniform branch → one circle on the parent stub, no edge circles;
    // mixed branch → one circle per child edge, nothing on the stub
    const badOps = [];
    for (const l of geom.links) {
        const stub = l.stubOps.length;
        const edge = l.edgeOps.filter(o => o !== "").length;
        const uniform = l.edgeOps.every(o => o === l.edgeOps[0]);
        if (stub === 1 && edge === 0) { continue; }
        if (stub === 0 && edge === l.kids.length && !uniform) { continue; }
        badOps.push(nameOf(l.parent) + " stub=" + stub + " edge=" + l.edgeOps.join(""));
    }
    check(tag + "one operator on the stub for a uniform branch, one per edge for a mixed one",
        badOps.length === 0, badOps.join(" | "));

    // vertical air: siblings keep the leaf gap, cards of different parents the
    // (larger) subtree gap — two limbs may never butt against each other
    const byCol = new Map();
    for (const c of geom.cards) {
        const k = Math.round(c.x);
        if (!byCol.has(k)) { byCol.set(k, []); }
        byCol.get(k).push(c);
    }
    const tight = [];
    for (const list of byCol.values()) {
        list.sort((a, b) => a.y - b.y);
        for (let i = 1; i < list.length; i++) {
            const gap = list[i].y - (list[i - 1].y + list[i - 1].h);
            const same = parentOf.get(list[i].i) === parentOf.get(list[i - 1].i);
            const need = same ? LEAF_GAP : SUB_GAP;
            if (gap < need - 0.5) {
                tight.push(list[i - 1].name + "/" + list[i].name + " gap=" + gap.toFixed(1)
                    + " need=" + need);
            }
        }
    }
    check(tag + "leaf gap between siblings, subtree gap between limbs of different parents",
        tight.length === 0, tight.slice(0, 3).join(" | "));

    // no card overlaps another, in any direction
    let hit = "";
    for (let i = 0; i < geom.cards.length && hit === ""; i++) {
        for (let j = i + 1; j < geom.cards.length; j++) {
            const a = geom.cards[i]; const b = geom.cards[j];
            if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) {
                hit = a.name + "/" + b.name; break;
            }
        }
    }
    check(tag + "no two cards overlap", hit === "", hit);

    // post-order centring: every parent exactly on the middle of its own block
    const off = [];
    for (const l of geom.links) {
        const kids = l.kids.map(i => geom.cards[i]);
        const p = geom.cards[l.parent];
        if (!p || kids.length === 0) { continue; }
        const mid = (Math.min(...kids.map(k => k.y)) + Math.max(...kids.map(k => k.y + k.h))) / 2;
        if (Math.abs(p.y + p.h / 2 - mid) > 1.5) { off.push(p.name); }
    }
    check(tag + "every parent sits on the vertical centre of its children",
        off.length === 0, off.join(","));
}

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1300, height: 1000 } });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("console", m => { if (m.type() === "error") { errors.push(m.text()); } });
    await page.goto("file://" + __dirname + "/test.html");
    await page.waitForTimeout(600);

    const state = async () => page.evaluate(readState, STAGE);
    const step = async (fn, arg) => {
        const ok = await page.evaluate(fn, arg);
        await page.waitForTimeout(220);
        return ok;
    };

    // ---- 1) initial: root + formula operands, Net revenue drilled open
    let st = await state();
    check("initial tree renders cards", st.cards.length >= 3, "cards=" + st.cards.length);
    check("root card present", card(st, "Net margin") != null, names(st).join(","));
    check("formula operands branch with ÷", st.ops.some(o => o.op === "÷"),
        st.ops.map(o => o.op).join(""));
    check("1.8.1 a ratio is drawn as \":\" (data-op keeps \"÷\")", st.ops.some(o => o.op === "÷" && o.glyph === ":"),
        st.ops.map(o => o.glyph).join(""));
    check("hierarchy children of Net revenue are cards",
        card(st, "Pharmaceuticals") != null && card(st, "Consumer Health") != null,
        names(st).join(","));
    check("uniform hierarchy branch carries exactly one + circle",
        st.ops.filter(o => o.op === "+").length === 1, st.ops.map(o => o.op).join(""));
    check("no clipped labels", st.clipped.length === 0, st.clipped.join(", "));

    // ---- 2) IBCS notation on the month cards: offset columns + triangles
    const acBars = st.bars.filter(b => b.fill !== "#FFF" && b.fill.indexOf("url(") !== 0);
    const refBars = st.bars.filter(b => b.fill === "#FFF");
    check("month card draws AC and reference columns",
        acBars.length >= 6 && refBars.length >= 6,
        "ac=" + acBars.length + " ref=" + refBars.length);
    check("reference column is offset against the AC column (UN 4.1)",
        refBars.length > 0 && acBars.length > 0 && Math.abs(refBars[0].x - acBars[0].x) > 0.5,
        "acX=" + (acBars[0] || {}).x + " refX=" + (refBars[0] || {}).x);
    check("reference column is wider than the AC column",
        refBars.length > 0 && acBars.length > 0 && refBars[0].w > acBars[0].w,
        "acW=" + (acBars[0] || {}).w + " refW=" + (refBars[0] || {}).w);
    check("reference column sits behind the AC column",
        st.bars.indexOf(refBars[0]) < st.bars.indexOf(acBars[0]));
    check("scenario triangles for the second reference (PY) exist",
        st.tris.length >= 6, "triangles=" + st.tris.length);
    check("triangle carries the PY scenario fill",
        st.tris.every(t => t.fill !== "#FFF"), st.tris.map(t => t.fill).join(","));
    check("triangle carries a PY value tooltip",
        st.tris.length > 0 && /^PY /.test(st.tris[0].tip), (st.tris[0] || {}).tip);
    check("at most three value labels per month card (IBCS label discipline)",
        st.valueLabels.length > 0 && st.valueLabels.length <= 3, st.valueLabels.join(","));

    // ---- 3) layout: parent exactly centred on its children block
    const centred = await page.evaluate((id) => {
        const stage = document.getElementById(id);
        const boxes = [...stage.querySelectorAll("svg > g > g > rect[rx='4']")]
            .map(r => ({ x: parseFloat(r.getAttribute("x")), y: parseFloat(r.getAttribute("y")),
                h: parseFloat(r.getAttribute("height")) }));
        // group by column, then check every parent column card against the block
        const cols = [...new Set(boxes.map(b => Math.round(b.x)))].sort((a, b) => a - b);
        if (cols.length < 2) { return { ok: true, delta: 0 }; }
        const root = boxes.find(b => Math.round(b.x) === cols[0]);
        const kids = boxes.filter(b => Math.round(b.x) === cols[1]);
        const mid = (Math.min(...kids.map(k => k.y)) + Math.max(...kids.map(k => k.y + k.h))) / 2;
        return { ok: Math.abs((root.y + root.h / 2) - mid) < 1.5, delta: (root.y + root.h / 2) - mid };
    }, STAGE);
    check("parent card centred on its children block", centred.ok, "delta=" + centred.delta);

    const overlap = await page.evaluate((id) => {
        const stage = document.getElementById(id);
        const boxes = [...stage.querySelectorAll("svg > g > g > rect[rx='4']")]
            .map(r => ({ x: parseFloat(r.getAttribute("x")), y: parseFloat(r.getAttribute("y")),
                w: parseFloat(r.getAttribute("width")), h: parseFloat(r.getAttribute("height")) }));
        for (let i = 0; i < boxes.length; i++) {
            for (let j = i + 1; j < boxes.length; j++) {
                const a = boxes[i]; const b = boxes[j];
                if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) {
                    return i + "/" + j;
                }
            }
        }
        return "";
    }, STAGE);
    check("no two cards overlap", overlap === "", overlap);

    // ---- 3b) tidy-tree geometry: columns, gaps, one bus per parent, operators
    let geom = await page.evaluate(readGeom, STAGE);
    tidyChecks(geom, "");
    check("three levels are open at once and fan out as a tree",
        colsOf(geom).length === 3, colsOf(geom).join(","));
    check("the ÷ of the root ratio sits on the parent stub (DuPont)",
        geom.links.some(l => l.stubOps.length === 1 && l.stubOps[0] === "÷"),
        geom.links.map(l => l.stubOps.join("")).join("|"));
    check("full cards on the shallow levels",
        geom.cards.every(c => Math.abs(c.h - CARD_H) < 1.5),
        [...new Set(geom.cards.map(c => c.h))].join(","));

    // ---- 4) chevron on a hierarchy card: fold Net revenue away again
    check("chevron click on Net revenue", await step(clickChevron, [STAGE, "Net revenue"]) !== false);
    st = await state();
    check("hierarchy children folded away", card(st, "Pharmaceuticals") == null, names(st).join(","));
    check("chevron stays on the folded card",
        card(st, "Net revenue") != null && card(st, "Net revenue").chevron === "▸");

    // ---- 5) chevron on a formula card: open the Net income operands
    await step(clickChevron, [STAGE, "Net income"]);
    st = await state();
    check("formula operands opened", card(st, "EBT") != null && card(st, "Income taxes") != null,
        names(st).join(","));

    // ---- 6) toolbar depth buttons cover both kinds of branch
    await step(clickLevel, [STAGE, "All"]);
    st = await state();
    check("expand all reaches the posted accounts",
        card(st, "Materials") != null && card(st, "Production") != null
        && card(st, "Other cost of s") != null, names(st).join(","));
    check("cost children branch with −",
        st.ops.filter(o => o.op === "−").length >= 2, st.ops.map(o => o.op).join(""));
    check("expand all opens every chevron", st.collapsed === 0, "collapsed=" + st.collapsed);
    check("card budget respected", st.cards.length <= 400, "cards=" + st.cards.length);
    check("no clipped labels after expand all", st.clipped.length === 0, st.clipped.join(", "));

    // ---- 6b) the deep tree: tidy invariants, mixed branches, compact cards
    geom = await page.evaluate(readGeom, STAGE);
    tidyChecks(geom, "expand all: ");
    const cols = colsOf(geom);
    check("expand all fans out over many levels", cols.length >= 6, "levels=" + cols.length);
    const mixed = geom.links.filter(l => l.stubOps.length === 0);
    check("mixed branches label every child edge instead of the stub",
        mixed.length >= 1 && mixed.every(l => l.edgeOps.every(o => "+−×÷".indexOf(o) >= 0)),
        "mixed=" + mixed.length + " ops=" + mixed.map(l => l.edgeOps.join("")).join("|"));
    check("a mixed branch really carries different operators",
        mixed.some(l => new Set(l.edgeOps).size > 1),
        mixed.map(l => l.edgeOps.join("")).join("|"));
    const deep = geom.cards.filter(c => cols.indexOf(Math.round(c.x)) >= COMPACT_LEVEL);
    check("levels " + COMPACT_LEVEL + "+ switch to the compact card automatically",
        deep.length > 0 && deep.every(c => Math.abs(c.h - CARD_H_COMPACT) < 1.5),
        "deep=" + deep.length + " h=" + [...new Set(deep.map(c => c.h))].join(","));
    check("shallow levels keep the full card",
        geom.cards.filter(c => cols.indexOf(Math.round(c.x)) < COMPACT_LEVEL)
            .every(c => Math.abs(c.h - CARD_H) < 1.5),
        [...new Set(geom.cards.map(c => c.h))].join(","));
    check("compact cards keep chevron, ⌖ and the status edge",
        deep.some(c => c.chevron !== "") && deep.some(c => c.reroot) && deep.some(c => c.edges > 0),
        "chev=" + deep.filter(c => c.chevron !== "").length
        + " reroot=" + deep.filter(c => c.reroot).length
        + " edge=" + deep.filter(c => c.edges > 0).length);
    check("compact cards name the monthly values in a tooltip",
        deep.every(c => c.tip !== "") && deep.some(c => /Jan|Jun/.test(c.tip)),
        (deep.find(c => c.tip === "") || {}).name || (deep[0] || {}).tip);

    await step(clickLevel, [STAGE, "2"]);
    st = await state();
    check("level 2 folds back to root + direct children", st.cards.length === 3,
        names(st).join(","));

    // ---- 7) re-root on a subtotal card with hierarchy children
    await step(clickLevel, [STAGE, "All"]);
    check("⌖ on the cost of goods sold card", await step(clickReroot, [STAGE, "Cost of goods"]) !== false);
    st = await state();
    check("re-rooted on the subtotal", st.cards.length > 0 && st.cards[0].name.indexOf("Cost of goods") === 0,
        names(st).join(","));
    check("subtotal root branches into its accounts",
        card(st, "Materials") != null, names(st).join(","));
    check("breadcrumb offers the way back", st.crumbs >= 1, "crumbs=" + st.crumbs);

    await step((id) => {
        const seg = [...document.getElementById(id).querySelectorAll("span")]
            .find(s => s.style.cursor === "pointer");
        seg.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        return true;
    }, STAGE);
    st = await state();
    check("breadcrumb returns to the home root",
        st.cards[0].name.indexOf("Net margin") === 0, names(st).join(","));

    // ---- 8) card modes and the status indicator keep working
    for (const label of ["Δ", "Bridge", "Months"]) {
        await step(clickToolbar, [STAGE, label]);
        st = await state();
        check("card mode " + label + " renders", st.cards.length >= 3 && st.clipped.length === 0,
            "cards=" + st.cards.length + " clipped=" + st.clipped.join(","));
    }
    await step(clickToolbar, [STAGE, "Status"]);
    st = await state();
    check("status off still renders", st.cards.length >= 3);
    await step(clickToolbar, [STAGE, "Status"]);

    // ---- 9) swapping the Δ reference swaps column and triangle scenarios
    await step(clickToolbar, [STAGE, "PY"]);
    st = await state();
    const grayRef = st.bars.some(b => b.fill === "#9A9A9A");
    check("Δ reference PY puts the gray PY column behind the AC column", grayRef,
        st.bars.map(b => b.fill).join(","));
    check("PL becomes the triangle scenario",
        st.tris.length > 0 && /^PL /.test(st.tris[0].tip), (st.tris[0] || {}).tip);
    await step(clickToolbar, [STAGE, "PL"]);

    // ---- 10) a fully expanded tree on a small stage falls back to compact cards
    const tiny = await page.evaluate(() => {
        const d = document.createElement("div");
        d.className = "stage"; d.id = "tiny";
        d.style.cssText = "width:1200px;height:200px;overflow:hidden;";
        document.body.appendChild(d);
        run("tiny", {
            titleBlock: { measureLine: "compact fallback" },
            toolbar: { show: false, showLegend: false },
            state: { uiState: JSON.stringify({ view: "tree", treeV: 2, treeCollapsed: [] }) },
        });
        const hs = [...document.querySelectorAll("#tiny svg > g > g > rect[rx='4']")]
            .map(r => Math.round(parseFloat(r.getAttribute("height"))));
        return { heights: [...new Set(hs)], cards: hs.length };
    });
    check("a layout far taller than the stage switches every card to compact",
        tiny.cards > 10 && tiny.heights.length === 1 && tiny.heights[0] === CARD_H_COMPACT,
        "cards=" + tiny.cards + " h=" + tiny.heights.join(","));

    // ---- 11) v0.9.1: untouched default = whole tree; author start depth folds;
    // one expand click opens the entire limb, not just the next level
    const whole = await page.evaluate(() => {
        const mk = (id) => {
            const d = document.createElement("div");
            d.className = "stage"; d.id = id;
            d.style.cssText = "width:1400px;height:900px;";
            document.body.appendChild(d);
            return d;
        };
        const cols = (el) => new Set([...el.querySelectorAll("svg rect[rx='4']")]
            .map(r => Math.round(parseFloat(r.getAttribute("x"))))).size;
        const cards = (el) => el.querySelectorAll("svg rect[rx='4']").length;

        const a = mk("whole-a");
        run("whole-a", { toolbar: { show: false, showLegend: false },
            state: { uiState: JSON.stringify({ view: "tree" }) } });
        const b = mk("whole-b");
        run("whole-b", { toolbar: { show: false, showLegend: false },
            columns: { treeLevel: 2 },
            state: { uiState: JSON.stringify({ view: "tree" }) } });
        const before = { cols: cols(b), cards: cards(b) };
        const findChev = () => [...b.querySelectorAll("svg text")]
            .find(t => t.textContent.startsWith("▸"));
        // plain click: exactly one more level, the revealed children stay folded
        const chev = findChev();
        if (chev) { chev.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
        const oneLevel = { cols: cols(b), cards: cards(b) };
        // shift click on a revealed folded child: its whole limb fans out
        const chev2 = findChev();
        if (chev2) {
            chev2.dispatchEvent(new MouseEvent("click", { bubbles: true, shiftKey: true }));
        }
        // a state persisted by a pre-v0.9.1 version (no treeV): its re-root and
        // fold list must be dropped on load — whole tree from the true root
        const c = mk("whole-c");
        run("whole-c", { toolbar: { show: false, showLegend: false },
            state: { uiState: JSON.stringify({
                view: "tree", treeRoot: "F_GROSSPROFIT",
                treeCollapsed: ["F_NETINCOME", "F_EBIT", "L:Net revenue"],
            }) } });
        return {
            defCols: cols(a), defCards: cards(a),
            lvl2: before, chev: !!chev, chev2: !!chev2, oneLevel,
            after: { cols: cols(b), cards: cards(b) },
            migrated: { cols: cols(c), cards: cards(c) },
        };
    });
    check("untouched default opens the whole tree", whole.defCols > 2 && whole.defCards > 20,
        "cols=" + whole.defCols + " cards=" + whole.defCards);
    check("author start depth 2 folds to two columns", whole.lvl2.cols === 2,
        "cols=" + whole.lvl2.cols);
    check("a plain expand click opens exactly one more level",
        whole.chev && whole.oneLevel.cols === 3 && whole.oneLevel.cards > whole.lvl2.cards,
        JSON.stringify(whole.oneLevel));
    check("a shift expand click opens the whole limb",
        whole.chev2 && whole.after.cols > whole.oneLevel.cols
        && whole.after.cards > whole.oneLevel.cards,
        JSON.stringify(whole.after));
    check("pre-v0.9.1 persisted tree state is dropped on load (whole tree again)",
        whole.migrated.cols === whole.defCols && whole.migrated.cards === whole.defCards,
        JSON.stringify(whole.migrated) + " vs default " + whole.defCols + "/" + whole.defCards);

    // ---- 12) hover zoom: dwelling on a card opens the IBCS detail panel
    await page.evaluate((stageId) => {
        const stage = document.getElementById(stageId);
        const g = [...stage.querySelectorAll("svg > g > g")].find(x => x.querySelector("rect[rx='4']"));
        g.dispatchEvent(new MouseEvent("mouseenter"));
    }, STAGE);
    await page.waitForTimeout(500);
    const zoom = await page.evaluate((stageId) => {
        const stage = document.getElementById(stageId);
        const panel = [...stage.querySelectorAll("div")].find(d => d.style.zIndex === "40");
        if (!panel) { return null; }
        return {
            svgs: panel.querySelectorAll("svg").length,
            gridRows: [...panel.querySelectorAll("div")]
                .filter(d => d.style.display === "table-row").length,
            w: panel.offsetWidth,
            text: panel.textContent.slice(0, 60),
        };
    }, STAGE);
    check("hover zoom opens with the three IBCS charts", !!zoom && zoom.svgs === 3,
        JSON.stringify(zoom));
    check("hover zoom shows the scenario grid (AC + references)",
        !!zoom && zoom.gridRows >= 3, zoom ? String(zoom.gridRows) : "no panel");
    await page.evaluate((stageId) => {
        const stage = document.getElementById(stageId);
        const g = [...stage.querySelectorAll("svg > g > g")].find(x => x.querySelector("rect[rx='4']"));
        g.dispatchEvent(new MouseEvent("mouseleave"));
    }, STAGE);
    const zoomGone = await page.evaluate((stageId) => {
        const stage = document.getElementById(stageId);
        return ![...stage.querySelectorAll("div")].some(d => d.style.zIndex === "40");
    }, STAGE);
    check("hover zoom closes again on mouseleave", zoomGone);

    // ---- 13) v0.11: clicking a card's chart face opens the tile view, the
    // neighbour cards navigate the graph and the back button restores the tree
    const zoomStage = await page.evaluate(() => {
        const d = document.createElement("div");
        d.className = "stage"; d.id = "tile"; d.style.cssText = "width:1340px;height:1150px;";
        document.body.appendChild(d);
        run("tile", { titleBlock: { measureLine: "tile view" },
            state: { uiState: JSON.stringify({ view: "tree", treeV: 2 }) } });
        const face = [...d.querySelectorAll("svg rect")].find(r => {
            const t = r.querySelector("title");
            return t && t.textContent.indexOf("Open the tile view") === 0;
        });
        if (!face) { return { face: false }; }
        face.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        return { face: true };
    });
    check("every tree card offers a chart-face click target", zoomStage.face);
    await page.waitForTimeout(260);

    const readTile = (id) => {
        const stage = document.getElementById(id);
        const zoom = stage.querySelector('[data-pnl="zoom"]');
        if (!zoom) { return null; }
        const title = zoom.querySelector('[data-pnl="zoom-title"]');
        const clipped = [];
        zoom.querySelectorAll("svg text").forEach(t => {
            const own = t.ownerSVGElement;
            const b = t.getBBox();
            const w = parseFloat(own.getAttribute("width"));
            if (b.x < -0.5 || b.x + b.width > w + 0.5) { clipped.push(t.textContent); }
        });
        return {
            title: title ? title.textContent : "",
            back: !!zoom.querySelector('[data-pnl="zoom-back"]'),
            crumbs: [...zoom.querySelectorAll("span")]
                .filter(s => s.style.cursor === "pointer").length,
            parents: zoom.querySelectorAll('[data-pnl="zoom-parent"]').length,
            children: zoom.querySelectorAll('[data-pnl="zoom-child"]').length,
            centerCharts: zoom.querySelectorAll('[data-pnl="zoom-center"] svg').length,
            // v0.12: one integrated chart instead of the two stacked ones
            combo: zoom.querySelectorAll('[data-pnl="zoom-combo"]').length,
            months: zoom.querySelectorAll('[data-pnl="zoom-months"]').length,
            anchors: [...zoom.querySelectorAll('[data-pnl="combo-anchor"]')]
                .map(r => r.getAttribute("data-scen")),
            steps: zoom.querySelectorAll('[data-pnl="combo-step"]').length,
            fcSteps: zoom.querySelectorAll('[data-pnl="combo-step"][data-fc="1"]').length,
            monthCols: zoom.querySelectorAll('[data-pnl="combo-month"]').length,
            fcMonths: zoom.querySelectorAll('[data-pnl="combo-month"][data-fc="1"]').length,
            // v0.13: the reference column that sits behind each monthly column
            monthRefs: [...zoom.querySelectorAll('[data-pnl="combo-month-ref"]')].map(r => ({
                x: parseFloat(r.getAttribute("x")), w: parseFloat(r.getAttribute("width")),
                empty: r.getAttribute("data-empty") === "1",
            })),
            acCols: [...zoom.querySelectorAll('[data-pnl="combo-month"]')].map(r => ({
                x: parseFloat(r.getAttribute("x")), w: parseFloat(r.getAttribute("width")),
            })),
            pins: zoom.querySelectorAll('[data-pnl="combo-pin"]').length,
            fcLine: zoom.querySelectorAll('[data-pnl="combo-fcline"]').length,
            totalAc: zoom.querySelectorAll('[data-pnl="combo-total-ac"]').length,
            totalFc: zoom.querySelectorAll('[data-pnl="combo-total-fc"]').length,
            badge: zoom.querySelectorAll('[data-pnl="combo-badge"]').length,
            note: zoom.querySelectorAll('[data-pnl="zoom-note"]').length,
            texts: [...zoom.querySelectorAll('[data-pnl="zoom-center"] svg text')]
                .map(t => t.textContent),
            gridRows: [...zoom.querySelectorAll('[data-pnl="zoom-center"] div')]
                .filter(x => x.style.display === "table-row").length,
            clipped,
        };
    };
    let tile = await page.evaluate(readTile, "tile");
    check("the chart click opens the tile view", tile != null && tile.back,
        JSON.stringify(tile));
    check("the tile view names the node and draws exactly one integrated chart",
        !!tile && tile.title.length > 0 && tile.centerCharts === 1,
        tile ? tile.title + " charts=" + tile.centerCharts : "no tile");
    check("the tile view carries the scenario grid", !!tile && tile.gridRows >= 3,
        tile ? String(tile.gridRows) : "no tile");
    check("the tile view offers driver cards to walk down",
        !!tile && tile.children >= 1, tile ? "children=" + tile.children : "no tile");
    // the default root of the demo is the Net margin ratio — not additive, so
    // it keeps the monthly chart and says why the bridge is missing
    check("a ratio row keeps the monthly chart instead of the bridge",
        !!tile && tile.months === 1 && tile.combo === 0,
        tile ? "months=" + tile.months + " combo=" + tile.combo : "no tile");
    check("a ratio row explains the missing bridge in a note",
        !!tile && tile.note === 1, tile ? "notes=" + tile.note : "no tile");
    check("a ratio row draws neither bridge steps nor an AC+FC stack",
        !!tile && tile.steps === 0 && tile.totalFc === 0,
        tile ? "steps=" + tile.steps : "no tile");
    check("no clipped labels in the tile view", !!tile && tile.clipped.length === 0,
        tile ? tile.clipped.join(", ") : "no tile");

    const rootTitle = tile ? tile.title : "";
    await step((id) => {
        const kid = document.getElementById(id).querySelector('[data-pnl="zoom-child"]');
        kid.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        return true;
    }, "tile");
    tile = await page.evaluate(readTile, "tile");
    check("clicking a driver card navigates the tile view down",
        !!tile && tile.title !== "" && tile.title !== rootTitle,
        (tile ? tile.title : "no tile") + " was " + rootTitle);
    check("the node below the root knows what it feeds into",
        !!tile && tile.parents >= 1, tile ? "parents=" + tile.parents : "no tile");
    check("the tile view breadcrumb offers the way back up",
        !!tile && tile.crumbs >= 1, tile ? "crumbs=" + tile.crumbs : "no tile");

    await step((id) => {
        document.getElementById(id).querySelector('[data-pnl="zoom-back"]').click();
        return true;
    }, "tile");
    const backToTree = await page.evaluate((id) => {
        const stage = document.getElementById(id);
        return {
            zoom: stage.querySelectorAll('[data-pnl="zoom"]').length,
            cards: stage.querySelectorAll("svg rect[rx='4']").length,
        };
    }, "tile");
    check("back to the tree restores the card tree",
        backToTree.zoom === 0 && backToTree.cards >= 3, JSON.stringify(backToTree));

    // a persisted tile view on a row the model does not know falls back silently
    const stale = await page.evaluate(() => {
        const d = document.createElement("div");
        d.className = "stage"; d.id = "tile-stale"; d.style.cssText = "width:1340px;height:900px;";
        document.body.appendChild(d);
        run("tile-stale", { toolbar: { show: false, showLegend: false },
            state: { uiState: JSON.stringify({ view: "tree", treeV: 2, treeZoom: "NO_SUCH_ROW" }) } });
        return { zoom: d.querySelectorAll('[data-pnl="zoom"]').length,
            cards: d.querySelectorAll("svg rect[rx='4']").length };
    });
    check("an unknown persisted tile target falls back to the tree",
        stale.zoom === 0 && stale.cards >= 3, JSON.stringify(stale));

    // ---- 14) v0.11: the Fit option squeezes the table into the stage width
    const fitRes = await page.evaluate(() => {
        const W = 1500;
        const mk = (id, fit) => {
            const d = document.createElement("div");
            d.className = "stage"; d.id = id; d.style.cssText = `width:${W}px;height:700px;`;
            document.body.appendChild(d);
            run(id, { titleBlock: { measureLine: "fit" },
                state: { uiState: JSON.stringify({ view: "table", fit,
                    preset: "full", blocks: { mtd: true, ytd: true, fy: true } }) } });
            const t = [...d.querySelectorAll("div")].find(x => x.style.display === "table");
            const clipped = [];
            d.querySelectorAll("svg text").forEach(e => {
                const own = e.ownerSVGElement;
                const b = e.getBBox();
                const w = parseFloat(own.getAttribute("width"));
                if (b.x < -0.5 || b.x + b.width > w + 0.5) { clipped.push(e.textContent); }
            });
            return { w: t ? t.getBoundingClientRect().width : -1, clipped, stage: W,
                fitBtn: [...d.querySelectorAll("button")].some(b => b.textContent === "Fit") };
        };
        return { off: mk("fit-off", false), on: mk("fit-on", true) };
    });
    check("the Fit button sits in the toolbar options", fitRes.off.fitBtn);
    check("without Fit the three-block table overflows the stage",
        fitRes.off.w > fitRes.off.stage,
        "table=" + Math.round(fitRes.off.w) + " stage=" + fitRes.off.stage);
    check("Fit squeezes the same table inside the stage width",
        fitRes.on.w <= fitRes.on.stage - 2 * 14 + 1,
        "table=" + Math.round(fitRes.on.w) + " stage=" + fitRes.on.stage);
    check("Fit clips no number", fitRes.on.clipped.length === 0, fitRes.on.clipped.join(", "));

    // ---- 15) v0.11: the AC vs PY·PL·FC preset shows all three references
    const presetRes = await page.evaluate(() => {
        // the shared demo data view carries no monthly FC — build one that does,
        // so the preset can be checked against all three references at once
        const rows = PNL_DEMO.levelRows;
        const col = (role, name, vals) => ({
            source: { roles: { [role]: true }, displayName: name, index: 0 }, values: vals });
        const L = (i) => rows.map(r => r.levels[i] ?? null);
        const dataView = {
            categorical: {
                categories: [
                    col("levels", "L1", L(0)), col("levels", "L2", L(1)), col("levels", "L3", L(2)),
                    col("account", "AccountID", rows.map(r => r.account)),
                    col("sortOrder", "Sort", rows.map(r => r.sort)),
                    col("rowType", "RowType", rows.map(r => r.rowType)),
                    col("formulaDef", "Formula", rows.map(r => r.formulaDef)),
                    col("signConvention", "Sign", rows.map(r => r.sign)),
                    col("displayInvert", "DispInv", rows.map(r => r.displayInvert)),
                    col("varianceInvert", "VarInv", rows.map(r => r.varianceInvert)),
                    col("period", "Monat", rows.map(r => r.month)),
                ],
                values: [
                    col("ac", "AC", rows.map(r => r.values.ac ?? null)),
                    col("py", "PY", rows.map(r => r.values.py ?? null)),
                    col("pl", "PL", rows.map(r => r.values.pl ?? null)),
                    col("fc", "FC", rows.map(r => r.values.pl == null ? null
                        : Math.round(r.values.pl * 101) / 100)),
                ],
            },
            metadata: { objects: { state: { uiState: JSON.stringify({
                view: "table", preset: "dall", fit: false }) } } },
        };
        const d = document.createElement("div");
        d.className = "stage"; d.id = "dall"; d.style.cssText = "width:1500px;height:700px;";
        document.body.appendChild(d);
        const v = new PnlByDatenWG.Visual({ element: d, host: makeHost("en-US") });
        v.update({ dataViews: [dataView], viewport: { width: 1500, height: 700 }, type: 2 });
        const heads = [...d.querySelectorAll("div")]
            .filter(x => x.style.display === "table-cell").map(x => x.textContent);
        // Δ axes: gray = PY, double line = PL, dashed = FC (IBCS UN 4.1)
        const axes = [...d.querySelectorAll("svg line")].map(l => ({
            stroke: l.getAttribute("stroke"), dash: l.getAttribute("stroke-dasharray") }));
        return {
            heads: [...new Set(heads)].filter(t => t.indexOf("Δ") === 0),
            presetBtn: [...d.querySelectorAll("button")].some(b => b.textContent === "AC vs PY·PL·FC"),
            gray: axes.some(a => a.stroke === "#B3B3B3"),
            dashed: axes.some(a => a.dash === "3,2"),
        };
    });
    for (const label of ["ΔPY", "ΔPY%", "ΔPL", "ΔPL%", "ΔFC", "ΔFC%"]) {
        check("preset AC vs PY·PL·FC shows the " + label + " column",
            presetRes.heads.indexOf(label) >= 0, presetRes.heads.join(","));
    }
    check("the AC vs PY·PL·FC preset button sits in the toolbar", presetRes.presetBtn);
    check("the Δ axes keep encoding their reference (gray PY, dashed FC)",
        presetRes.gray && presetRes.dashed,
        "gray=" + presetRes.gray + " dashed=" + presetRes.dashed);

    // ---- 16) v0.11: header font size and colour of the table headers
    const headRes = await page.evaluate(() => {
        const mk = (id, style) => {
            const d = document.createElement("div");
            d.className = "stage"; d.id = id; d.style.cssText = "width:1300px;height:600px;";
            document.body.appendChild(d);
            run(id, { titleBlock: { measureLine: "header" }, style,
                state: { uiState: JSON.stringify({ view: "table" }) } });
            // the block title row and the column label row, in that order
            const cells = [...d.querySelectorAll("div")]
                .filter(x => x.style.display === "table-cell" && x.textContent !== "");
            const block = cells.find(x => x.textContent.indexOf("year to date") >= 0);
            const label = cells.find(x => x.textContent === "% Rev");
            return {
                blockFs: block ? block.style.fontSize : "",
                labelFs: label ? label.style.fontSize : "",
                color: label ? label.style.color : "",
            };
        };
        return { auto: mk("hd-auto", {}), big: mk("hd-big", { headerFontSize: 18,
            headerColor: { solid: { color: "#0064FF" } } }) };
    });
    check("automatic header sizing keeps the built-in 9 / 9.5 px",
        headRes.auto.blockFs === "9px" && headRes.auto.labelFs === "9.5px",
        JSON.stringify(headRes.auto));
    check("automatic header colour keeps the built-in soft gray",
        headRes.auto.color === "rgb(138, 136, 134)", headRes.auto.color);
    check("a header font size scales both header rows",
        parseFloat(headRes.big.blockFs) === 18 && parseFloat(headRes.big.labelFs) === 19,
        JSON.stringify(headRes.big));
    check("a header colour override reaches the column labels",
        headRes.big.color === "rgb(0, 100, 255)", headRes.big.color);


    // ---- 17) v0.12: the integrated ChartKitchen chart in the tile view —
    // anchors, monthly columns, cumulated bridge, Δ% pins, AC+FC total, badge
    await page.evaluate(() => {
        const d = document.createElement("div");
        d.className = "stage"; d.id = "combo"; d.style.cssText = "width:1420px;height:1250px;";
        document.body.appendChild(d);
        run("combo", { titleBlock: { measureLine: "combo" },
            state: { uiState: JSON.stringify({ view: "tree", treeV: 2, ref: "pl",
                treeZoom: "F_EBITDA" }) } });
    });
    await page.waitForTimeout(260);
    const combo = await page.evaluate(readTile, "combo");
    const MONTHS = 6; // the pharma demo runs 2026-01..2026-06
    check("a value row draws the integrated chart, not the monthly one",
        !!combo && combo.combo === 1 && combo.months === 0,
        combo ? "combo=" + combo.combo + " months=" + combo.months : "no tile");
    check("the integrated chart anchors PY and PL on the left",
        !!combo && combo.anchors.length === 2
        && combo.anchors.indexOf("py") >= 0 && combo.anchors.indexOf("pl") >= 0,
        combo ? combo.anchors.join(",") : "no tile");
    check("the bridge draws exactly one step per month",
        !!combo && combo.steps === MONTHS,
        combo ? "steps=" + combo.steps + " months=" + MONTHS : "no tile");
    check("one monthly column per month sits under the bridge",
        !!combo && combo.monthCols === MONTHS,
        combo ? "cols=" + combo.monthCols : "no tile");
    check("the Δ% pin row carries a pin per month plus the total",
        !!combo && combo.pins === MONTHS + 1,
        combo ? "pins=" + combo.pins : "no tile");
    check("the chart names the reference in its caption line",
        !!combo && combo.texts.some(t => t.indexOf("PL →") === 0),
        combo ? combo.texts.slice(0, 2).join(" | ") : "no tile");
    check("the Δ% zone is labelled with the reference",
        !!combo && combo.texts.indexOf("ΔPL%") >= 0,
        combo ? combo.texts.slice(0, 4).join(" | ") : "no tile");
    check("the total column and the variance badge close the chart on the right",
        !!combo && combo.totalAc === 1 && combo.badge === 1,
        combo ? "ac=" + combo.totalAc + " badge=" + combo.badge : "no tile");
    check("a series without forecast months draws no FC divider and no FC stack",
        !!combo && combo.fcLine === 0 && combo.totalFc === 0 && combo.fcMonths === 0,
        combo ? "line=" + combo.fcLine + " stack=" + combo.totalFc : "no tile");
    check("no clipped labels in the integrated chart",
        !!combo && combo.clipped.length === 0, combo ? combo.clipped.join(", ") : "no tile");

    // ---- 18) v0.12: the toolbar collapses to what still works in the tile view
    const zoomBar = await page.evaluate((id) => {
        const d = document.getElementById(id);
        const labels = [...d.querySelectorAll("div")]
            .filter(x => x.style.textTransform === "uppercase" && x.style.letterSpacing !== "")
            .map(x => x.textContent);
        const back = d.querySelector('[data-pnl="zoom-back"]');
        return {
            groups: labels,
            buttons: [...d.querySelectorAll("button")].map(b => b.textContent),
            back: back ? { fs: back.style.fontSize, bg: back.style.background,
                color: back.style.color } : null,
        };
    }, "combo");
    // the group labels are typeset in caps by css — the text stays as written
    for (const gone of ["View", "Column preset", "Periods", "Density", "Cards",
        "Expand to level", "Options"]) {
        check("the tile view hides the toolbar group " + gone,
            zoomBar.groups.indexOf(gone) < 0, zoomBar.groups.join(" | "));
    }
    check("the tile view keeps the Δ reference group",
        zoomBar.groups.indexOf("Δ reference") >= 0, zoomBar.groups.join(" | "));
    check("the tile view keeps the unit group", zoomBar.groups.indexOf("Unit") >= 0,
        zoomBar.groups.join(" | "));
    check("the neighbour columns use the very same caps label style",
        zoomBar.groups.indexOf("Feeds into") >= 0 && zoomBar.groups.indexOf("Driven by") >= 0,
        zoomBar.groups.join(" | "));
    check("no view button survives in the tile view",
        ["Table", "Bars", "Waterfall", "Tree", "Sankey"].every(t => zoomBar.buttons.indexOf(t) < 0),
        zoomBar.buttons.join(","));
    check("the back button is the dominant control of the tile header",
        zoomBar.back != null && parseFloat(zoomBar.back.fs) >= 13
        && zoomBar.back.color === "rgb(255, 255, 255)",
        JSON.stringify(zoomBar.back));

    // ---- 19) v0.12: the accent colour of the interactive chrome
    const accent = await page.evaluate(() => {
        const mk = (id, style) => {
            const d = document.createElement("div");
            d.className = "stage"; d.id = id; d.style.cssText = "width:1300px;height:600px;";
            document.body.appendChild(d);
            run(id, { titleBlock: { measureLine: "accent" }, style,
                state: { uiState: JSON.stringify({ view: "tree", treeV: 2 }) } });
            const active = [...d.querySelectorAll("button")].find(b => b.textContent === "Tree");
            // the AC column fill must never follow the accent (IBCS)
            const acFill = [...d.querySelectorAll("svg rect")]
                .filter(r => r.getAttribute("fill") === "#404040").length;
            return { bg: active ? active.style.backgroundColor : "",
                color: active ? active.style.color : "", radius: active ? active.style.borderRadius : "",
                acFill };
        };
        return { def: mk("acc-def", {}),
            set: mk("acc-set", { accentColor: { solid: { color: "#C25A2D" } } }) };
    });
    check("the default accent keeps the previous ink on the active button",
        accent.def.bg === "rgb(64, 64, 64)", accent.def.bg);
    check("an accent override paints the active toolbar button",
        accent.set.bg === "rgb(194, 90, 45)" && accent.set.color === "rgb(255, 255, 255)",
        accent.set.bg + " / " + accent.set.color);
    check("toolbar buttons keep the 4 px radius", accent.set.radius === "4px", accent.set.radius);
    check("the accent never reaches the AC column fill",
        accent.set.acFill > 0 && accent.set.acFill === accent.def.acFill,
        "set=" + accent.set.acFill + " def=" + accent.def.acFill);

    // ---- 20) v0.12: forecast months. The pharma demo binds no monthly FC role,
    // so the forecast zone gets a synthetic model: AC Jan..Jun, FC Jul..Sep,
    // PL and PY over all nine months.
    await page.evaluate(() => {
        const MON = ["2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06",
            "2026-07", "2026-08", "2026-09"];
        const rows = [];
        const mk = (l1, l2, acF, plF) => MON.forEach((m, i) => rows.push({
            levels: [l1, l2], account: l2, sort: 10, rowType: "account", formulaDef: null,
            sign: 1, month: m,
            values: { ac: i < 6 ? acF(i) : null, fc: i >= 6 ? acF(i) * 1.04 : null,
                pl: plF(i), py: plF(i) * 0.93 },
        }));
        mk("Revenue", "Products", i => 100 + i * 4, i => 98 + i * 4);
        mk("Revenue", "Services", i => 40 + i * 2, i => 41 + i * 2);
        rows.push({ levels: ["Total revenue", null], account: "F_TOT", sort: 90,
            rowType: "formula", formulaDef: "[Products]+[Services]", sign: 1,
            month: null, values: {} });
        const col = (role, name, vals) =>
            ({ source: { roles: { [role]: true }, displayName: name, index: 0 }, values: vals });
        const L = (i) => rows.map(r => r.levels[i] ?? null);
        const dataView = {
            categorical: {
                categories: [
                    col("levels", "L1", L(0)), col("levels", "L2", L(1)),
                    col("account", "A", rows.map(r => r.account)),
                    col("sortOrder", "S", rows.map(r => r.sort)),
                    col("rowType", "RT", rows.map(r => r.rowType)),
                    col("formulaDef", "F", rows.map(r => r.formulaDef)),
                    col("signConvention", "SG", rows.map(r => r.sign)),
                    col("period", "P", rows.map(r => r.month)),
                ],
                values: [
                    col("ac", "AC", rows.map(r => r.values.ac ?? null)),
                    col("py", "PY", rows.map(r => r.values.py ?? null)),
                    col("pl", "PL", rows.map(r => r.values.pl ?? null)),
                    col("fc", "FC", rows.map(r => r.values.fc ?? null)),
                ],
            },
            metadata: { objects: { state: { uiState: JSON.stringify({
                view: "tree", treeV: 2, ref: "pl", treeZoom: "F_TOT" }) } } },
        };
        const d = document.createElement("div");
        d.className = "stage"; d.id = "fc"; d.style.cssText = "width:1420px;height:1050px;";
        document.body.appendChild(d);
        const v = new PnlByDatenWG.Visual({ element: d, host: makeHost("en-US") });
        v.update({ dataViews: [dataView], viewport: { width: 1420, height: 1050 }, type: 2 });
    });
    await page.waitForTimeout(260);
    const fc = await page.evaluate(readTile, "fc");
    check("the forecast model opens its tile view", fc != null && fc.combo === 1,
        JSON.stringify(fc && fc.combo));
    check("nine months give nine bridge steps and nine columns",
        !!fc && fc.steps === 9 && fc.monthCols === 9,
        fc ? "steps=" + fc.steps + " cols=" + fc.monthCols : "no tile");
    check("the three forecast months are drawn hatched",
        !!fc && fc.fcMonths === 3, fc ? "fcMonths=" + fc.fcMonths : "no tile");
    check("their bridge steps keep the hatched forecast notation",
        !!fc && fc.fcSteps === 3, fc ? "fcSteps=" + fc.fcSteps : "no tile");
    check("a vertical rule separates the last actual from the first forecast month",
        !!fc && fc.fcLine === 1, fc ? "line=" + fc.fcLine : "no tile");
    check("the rule is labelled FC", !!fc && fc.texts.indexOf("FC") >= 0,
        fc ? fc.texts.join(" | ").slice(0, 120) : "no tile");
    check("the total column stacks AC solid and FC hatched",
        !!fc && fc.totalAc === 1 && fc.totalFc === 1,
        fc ? "ac=" + fc.totalAc + " fc=" + fc.totalFc : "no tile");
    check("the stack is named AC+FC under the axis",
        !!fc && fc.texts.indexOf("AC+FC") >= 0, fc ? "no AC+FC label" : "no tile");
    check("the caption follows the forecast into PL → AC/FC",
        !!fc && fc.texts.some(t => t.indexOf("PL → AC/FC") === 0),
        fc ? fc.texts[0] : "no tile");
    check("the forecast chart clips no label", !!fc && fc.clipped.length === 0,
        fc ? fc.clipped.join(", ") : "no tile");

    // ---- 21) v0.13: the frozen head. Title, toolbar, legend and the scale note
    // ride in one sticky wrapper; the two table header rows keep their own top
    // offset below it, so the columns stay named however far the body scrolls.
    const stickyRes = await page.evaluate(() => {
        const mk = (id, style) => {
            const d = document.createElement("div");
            d.className = "stage"; d.id = id; d.style.cssText = "width:1300px;height:520px;";
            document.body.appendChild(d);
            run(id, { titleBlock: { measureLine: "sticky" }, style,
                hierarchy: { defaultLevel: 0 },
                state: { uiState: JSON.stringify({ view: "table" }) } });
            const root = d.querySelector(".pnl-root");
            const head = d.querySelector('[data-pnl="head"]');
            const rows = [...d.querySelectorAll('[data-pnl="hdr-row"]')];
            root.scrollTop = 260;
            root.dispatchEvent(new Event("scroll"));
            const rb = root.getBoundingClientRect();
            const top = (e) => Math.round(e.getBoundingClientRect().top - rb.top);
            return {
                scrolled: root.scrollTop > 0,
                headTop: head ? top(head) : null,
                headH: head ? Math.round(head.getBoundingClientRect().height) : 0,
                stuck: head ? head.className.indexOf("pnl-head-stuck") >= 0 : false,
                shadow: head ? head.style.boxShadow : "",
                border: head ? head.style.borderBottomColor : "",
                noteInHead: !!(head && head.querySelector('[data-pnl="scale-note"]')),
                // the visible header is the floating clone (Chromium paints
                // stickied table-cells behind body content, so the in-table
                // rows are width-drivers only, visibility:hidden)
                floatRowTops: (() => {
                    const fh = d.querySelector('[data-pnl="float-head"]');
                    return fh ? [...fh.children].map(r => top(r)) : [];
                })(),
                srcHidden: rows.map(r => r.children[0].style.visibility),
                // a body row really is scrolled out from under the header
                bodyBelow: [...d.querySelectorAll("div")]
                    .filter(x => x.style.display === "table-row"
                        && x.getAttribute("data-pnl") !== "hdr-row").length,
            };
        };
        return { on: mk("sticky-on", {}), off: mk("sticky-off", { stickyHeader: false }) };
    });
    check("the head block stays at the top edge while the body scrolls",
        stickyRes.on.scrolled && stickyRes.on.headTop === 0,
        "top=" + stickyRes.on.headTop);
    check("the scale note rides in the frozen head", stickyRes.on.noteInHead);
    check("the two column header rows stick right under the head",
        stickyRes.on.srcHidden.every(v => v === "hidden")
        && stickyRes.on.floatRowTops.length === 2
        && Math.abs(stickyRes.on.floatRowTops[0] - stickyRes.on.headH) <= 1
        && stickyRes.on.floatRowTops[1] > stickyRes.on.floatRowTops[0],
        JSON.stringify(stickyRes.on.floatRowTops) + " headH=" + stickyRes.on.headH);
    check("a scrolled head draws its divider and the quiet shadow",
        stickyRes.on.stuck && stickyRes.on.shadow !== "" && stickyRes.on.shadow !== "none"
        && stickyRes.on.border !== "transparent",
        stickyRes.on.shadow + " / " + stickyRes.on.border);
    check("switching the setting off releases head and header rows",
        stickyRes.off.srcHidden.every(v => v !== "hidden")
        && stickyRes.off.floatRowTops.length === 0 && !stickyRes.off.stuck,
        JSON.stringify(stickyRes.off.srcHidden) + " float=" + stickyRes.off.floatRowTops.length);

    // ---- 21b) 1.8.5: a table wider than the tile (fitWidth off) keeps its
    // floating head on the columns. Until 1.8.4 the absolute clone shrank to
    // the room right of its left edge, so its cells ran early against the body,
    // before any scrolling and at every scroll position. Also after a re-render
    // while the table is scrolled sideways (the clone's left edge adds scrollLeft).
    const wideHead = await page.evaluate(() => {
        const d = document.createElement("div");
        d.className = "stage"; d.id = "sticky-wide"; d.style.cssText = "width:560px;height:420px;";
        document.body.appendChild(d);
        const objects = { titleBlock: { measureLine: "wide head" }, hierarchy: { defaultLevel: 0 },
            state: { uiState: JSON.stringify({ view: "table" }) } };
        const v = new PnlByDatenWG.Visual({ element: d, host: makeHost("en-US") });
        const upd = () => v.update({ dataViews: [dv(objects)], viewport: { width: 560, height: 420 }, type: 2 });
        upd();
        const box = (e) => e.getBoundingClientRect();
        const worst = () => {
            const fh = d.querySelector('[data-pnl="float-head"]');
            const src = [...d.querySelectorAll('[data-pnl="hdr-row"]')];
            if (!fh || !src.length) { return null; }
            let w = Math.abs(box(fh).width - box(src[0].parentElement).width);
            [...fh.children].forEach((row, r) => {
                [...row.children].forEach((c, i) => {
                    const a = box(c), b = box(src[r].children[i]);
                    w = Math.max(w, Math.abs(a.left - b.left), Math.abs(a.right - b.right));
                });
            });
            return Math.round(w * 100) / 100;
        };
        const root = d.querySelector(".pnl-root");
        const fh0 = d.querySelector('[data-pnl="float-head"]');
        const out = {
            overflow: root.scrollWidth - root.clientWidth,
            fhW: fh0 ? Math.round(box(fh0).width) : null,
            tblW: Math.round(box(d.querySelector('[data-pnl="hdr-row"]').parentElement).width),
            at0: worst(),
        };
        root.scrollLeft = root.scrollWidth;
        root.dispatchEvent(new Event("scroll"));
        out.scrolledX = root.scrollLeft;
        out.atEnd = worst();
        upd();
        const root2 = d.querySelector(".pnl-root");
        if (root2.scrollLeft === 0) { root2.scrollLeft = root2.scrollWidth; upd(); }
        out.rerenderX = d.querySelector(".pnl-root").scrollLeft;
        out.afterRerender = worst();
        return out;
    });
    check("a table wider than the tile keeps the floating head as wide as the table",
        wideHead.overflow > 50 && wideHead.fhW !== null && Math.abs(wideHead.fhW - wideHead.tblW) <= 1,
        JSON.stringify(wideHead));
    check("each floating head cell sits on its column, unscrolled, scrolled sideways and re-rendered there",
        wideHead.scrolledX > 0 && wideHead.rerenderX > 0 && wideHead.at0 !== null
        && wideHead.at0 <= 1 && wideHead.atEnd <= 1 && wideHead.afterRerender <= 1,
        JSON.stringify(wideHead));

    // ---- 21c) 1.8.5: more than VIRT_MIN_ROWS rows render in a window. A long
    // account name far down widens the name column only once its rows are in
    // the DOM; the floating head follows the new column widths (and narrows
    // again on the way back, without adding scroll width).
    const virtHead = await page.evaluate(async () => {
        const rows = [];
        for (let i = 0; i < 420; i++) {
            const name = i === 400 ? "Konto 400 mit einem ausgesprochen langen Namen für die Spaltenbreite der Tabelle" : "Konto " + i;
            rows.push({ levels: [name], account: "A" + i, sort: i, rowType: "account", formulaDef: null, sign: 1,
                displayInvert: false, varianceInvert: false, month: null, comment: null,
                values: { ac: 100 + i, py: 90 + i, pl: 95 + i } });
        }
        const d = document.createElement("div");
        d.className = "stage"; d.id = "sticky-virt"; d.style.cssText = "width:900px;height:500px;";
        document.body.appendChild(d);
        runRows("sticky-virt", rows, { titleBlock: { measureLine: "virt head" }, toolbar: { show: false },
            hierarchy: { defaultLevel: 0 } }, "de-DE");
        const root = d.querySelector(".pnl-root");
        const frame = () => new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res)));
        const meas = () => {
            const fh = d.querySelector('[data-pnl="float-head"]');
            const src = [...d.querySelectorAll('[data-pnl="hdr-row"]')];
            if (!fh || !src.length) { return null; }
            const tb = src[0].parentElement.getBoundingClientRect();
            let w = Math.abs(fh.getBoundingClientRect().width - tb.width);
            [...fh.children].forEach((row, r) => [...row.children].forEach((c, i) => {
                const a = c.getBoundingClientRect(), b = src[r].children[i].getBoundingClientRect();
                w = Math.max(w, Math.abs(a.left - b.left), Math.abs(a.right - b.right));
            }));
            return { tblW: Math.round(tb.width), worst: Math.round(w * 100) / 100,
                extraX: root.scrollWidth - root.clientWidth };
        };
        const top = meas();
        root.scrollTop = root.scrollHeight; root.dispatchEvent(new Event("scroll")); await frame();
        const bottom = meas();
        root.scrollTop = 0; root.dispatchEvent(new Event("scroll")); await frame();
        const back = meas();
        return { domRows: d.querySelectorAll("[data-pnl-row]").length, top, bottom, back };
    });
    check("a row window that widens the name column moves the floating head along",
        !!virtHead.top && !!virtHead.bottom && !!virtHead.back && virtHead.domRows < 200
        && virtHead.bottom.tblW > virtHead.top.tblW + 50
        && virtHead.top.worst <= 1 && virtHead.bottom.worst <= 1 && virtHead.back.worst <= 1
        && virtHead.back.extraX === virtHead.top.extraX,
        JSON.stringify(virtHead));

    // ---- 22) v0.13: the tile view fits the viewport without vertical scrolling
    const fitZoom = await page.evaluate(() => {
        const mk = (id, h) => {
            const d = document.createElement("div");
            d.className = "stage"; d.id = id; d.style.cssText = `width:1340px;height:${h}px;`;
            document.body.appendChild(d);
            run(id, { titleBlock: { measureLine: "zoom fit" },
                state: { uiState: JSON.stringify({ view: "tree", treeV: 2, ref: "pl",
                    treeZoom: "F_EBITDA" }) } });
            const root = d.querySelector(".pnl-root");
            const chart = d.querySelector('[data-pnl="zoom-combo"]');
            const head = d.querySelector('[data-pnl="zoom-head"]');
            return {
                scrollH: root.scrollHeight, clientH: root.clientHeight,
                chartH: chart ? parseFloat(chart.getAttribute("height")) : 0,
                headSticky: head ? head.style.position : "",
                gridFs: (() => {
                    const g = d.querySelector('[data-pnl="scen-grid"]');
                    return g && g.firstElementChild
                        ? g.firstElementChild.children[0].style.fontSize : "";
                })(),
            };
        };
        return { tall: mk("zfit-tall", 1000), short: mk("zfit-short", 760) };
    });
    check("the tile view fits a standard viewport without vertical scrolling",
        fitZoom.tall.scrollH <= fitZoom.tall.clientH + 1,
        "scroll=" + fitZoom.tall.scrollH + " client=" + fitZoom.tall.clientH);
    check("a shorter viewport squeezes the chart instead of scrolling",
        fitZoom.short.scrollH <= fitZoom.short.clientH + 1
        && fitZoom.short.chartH < fitZoom.tall.chartH && fitZoom.short.chartH >= 260,
        "short=" + fitZoom.short.chartH + " tall=" + fitZoom.tall.chartH
        + " scroll=" + fitZoom.short.scrollH + "/" + fitZoom.short.clientH);
    check("the back button row of the tile view is frozen too",
        fitZoom.tall.headSticky === "sticky", fitZoom.tall.headSticky);

    // ---- 23) v0.13: alignment of the tile page — one line on every outer edge
    const align = await page.evaluate(() => {
        const d = document.getElementById("zfit-tall");
        const box = (sel, i) => {
            const list = d.querySelectorAll(sel);
            const e = list[i == null ? 0 : i];
            if (!e) { return null; }
            const b = e.getBoundingClientRect();
            return { l: b.left, r: b.right, t: b.top, b: b.bottom };
        };
        const sides = d.querySelectorAll('[data-pnl="zoom-side"]');
        return {
            back: box('[data-pnl="zoom-back"]'),
            head: box('[data-pnl="zoom-head"]'),
            tile: box('[data-pnl="zoom-center"]'),
            left: box('[data-pnl="zoom-side"]', 0),
            right: box('[data-pnl="zoom-side"]', sides.length - 1),
        };
    });
    const near = (a, b) => Math.abs(a - b) <= 1;
    check("the back button starts on the left edge of the left driver column",
        near(align.back.l, align.left.l), align.back.l + " vs " + align.left.l);
    check("the right driver column ends on the right edge of the head",
        near(align.right.r, align.head.r), align.right.r + " vs " + align.head.r);
    check("left column, big tile and right column share one top edge",
        near(align.left.t, align.tile.t) && near(align.right.t, align.tile.t),
        [align.left.t, align.tile.t, align.right.t].join(" / "));
    check("the driver columns end where the tile ends",
        near(align.left.b, align.tile.b) && near(align.right.b, align.tile.b),
        [align.left.b, align.tile.b, align.right.b].join(" / "));

    // ---- 24) v0.13: the status edge of the tree cards reaches the tile page
    const edges = await page.evaluate(() => {
        const d = document.getElementById("zfit-tall");
        const read = (sel) => [...d.querySelectorAll(sel)].map(e => ({
            w: e.style.borderLeftWidth, c: e.style.borderLeftColor,
            h: Math.round(e.getBoundingClientRect().height),
            name: (e.querySelector('[data-pnl="micro-name"]') || {}).textContent || "",
            nameFs: (e.querySelector('[data-pnl="micro-name"]') || { style: {} }).style.fontSize,
            deltaFs: (e.querySelector('[data-pnl="micro-delta"]') || { style: {} }).style.fontSize,
            deltaT: (e.querySelector('[data-pnl="micro-delta"]') || {}).textContent || "",
            valueFs: [...e.querySelectorAll("svg text")]
                .filter(t => t.getAttribute("fill") === "#1A1A1A")
                .map(t => parseFloat(t.getAttribute("font-size"))),
        }));
        return { micro: read('[data-pnl="zoom-child"]'), tile: read('[data-pnl="zoom-center"]') };
    });
    check("every micro card carries the 3 px status edge on its left side",
        edges.micro.length > 0 && edges.micro.every(m => m.w === "3px" && m.c !== ""),
        JSON.stringify(edges.micro.map(m => m.w + "/" + m.c)));
    check("the big tile wears the same edge, quietly",
        edges.tile.length === 1 && edges.tile[0].w === "3px", JSON.stringify(edges.tile[0]));
    check("micro cards are tall enough to be read (96–108 px)",
        edges.micro.every(m => m.h >= 96 && m.h <= 108),
        edges.micro.map(m => m.h).join(","));
    check("micro card name and Δ% are set at 11 px",
        edges.micro.every(m => m.nameFs === "11px" && (m.deltaFs === "11px" || m.deltaFs === "")),
        edges.micro.map(m => m.name + " " + m.nameFs + "/" + m.deltaFs).join(" | "));
    // 1.8.4 a card whose Δ% has no meaning (reference 0 or a sign change) reads "n.a." in its place
    check("1.8.4 a micro card with a Δ% across zero reads \"n.a.\" (pharma demo), every other one a percentage",
        edges.micro.some(m => m.deltaT === "n.a.") && edges.micro.every(m => m.deltaT === "" || m.deltaT === "n.a." || /%$/.test(m.deltaT)),
        edges.micro.map(m => m.name + " " + m.deltaT).join(" | "));
    check("the numbers inside a micro chart are drawn at 8.5 px or more",
        edges.micro.some(m => m.valueFs.length > 0)
        && edges.micro.every(m => m.valueFs.every(v => v >= 8.5)),
        JSON.stringify(edges.micro.map(m => m.valueFs)));

    // ---- 25) v0.13: page and card background reach the page and the cards
    const bg = await page.evaluate(() => {
        const mk = (id, style) => {
            const d = document.createElement("div");
            d.className = "stage"; d.id = id; d.style.cssText = "width:1340px;height:1000px;";
            document.body.appendChild(d);
            run(id, { titleBlock: { measureLine: "background" }, style,
                state: { uiState: JSON.stringify({ view: "tree", treeV: 2, ref: "pl",
                    treeZoom: "F_EBITDA" }) } });
            const root = d.querySelector(".pnl-root");
            return {
                page: root.style.background,
                head: d.querySelector('[data-pnl="head"]').style.background,
                tile: d.querySelector('[data-pnl="zoom-center"]').style.background,
                micro: d.querySelector('[data-pnl="zoom-child"]').style.background,
            };
        };
        const treeCards = (id, style) => {
            const d = document.createElement("div");
            d.className = "stage"; d.id = id; d.style.cssText = "width:1340px;height:900px;";
            document.body.appendChild(d);
            run(id, { toolbar: { show: false, showLegend: false }, style,
                state: { uiState: JSON.stringify({ view: "tree", treeV: 2 }) } });
            return [...new Set([...d.querySelectorAll("svg rect[rx='4']")]
                .map(r => r.getAttribute("fill")))];
        };
        return {
            def: mk("bg-def", {}),
            set: mk("bg-set", { pageBackground: { solid: { color: "#F4F1EA" } },
                cardBackground: { solid: { color: "#FFFDF7" } } }),
            treeDef: treeCards("bg-tree-def", {}),
            treeSet: treeCards("bg-tree-set", { cardBackground: { solid: { color: "#FFFDF7" } } }),
        };
    });
    check("the defaults keep the previous white page and white cards",
        bg.def.page === "rgb(255, 255, 255)" && bg.def.tile === "rgb(255, 255, 255)"
        && bg.def.micro === "rgb(255, 255, 255)" && bg.treeDef.join() === "#FFFFFF",
        JSON.stringify(bg.def) + " tree=" + bg.treeDef.join());
    check("a page background paints the page and the frozen head",
        bg.set.page === "rgb(244, 241, 234)" && bg.set.head === "rgb(244, 241, 234)",
        bg.set.page + " / " + bg.set.head);
    check("a card background paints tile, micro cards and the tree cards",
        bg.set.tile === "rgb(255, 253, 247)" && bg.set.micro === "rgb(255, 253, 247)"
        && bg.treeSet.join() === "#FFFDF7",
        bg.set.tile + " / " + bg.set.micro + " / " + bg.treeSet.join());

    // ---- 26) v0.13: months without actuals are not zero months. AC runs
    // Jan..Aug, PL and PY over all twelve months, no monthly FC is bound.
    await page.evaluate(() => {
        window.PNL_GAP_DV = (uiState) => {
            const MON = [];
            for (let m = 1; m <= 12; m++) { MON.push("2026-" + String(m).padStart(2, "0")); }
            const rows = [];
            const mk = (l1, l2, acF, plF) => MON.forEach((m, i) => rows.push({
                levels: [l1, l2], account: l2, sort: 10, rowType: "account", formulaDef: null,
                sign: 1, month: m,
                // actuals stop after August — those months carry no value at all
                values: { ac: i < 8 ? acF(i) : null, pl: plF(i), py: plF(i) * 0.93 },
            }));
            mk("Revenue", "Products", i => 100 + i * 4, i => 98 + i * 4);
            mk("Revenue", "Services", i => 40 + i * 2, i => 41 + i * 2);
            rows.push({ levels: ["Total revenue", null], account: "F_TOT", sort: 90,
                rowType: "formula", formulaDef: "[Products]+[Services]", sign: 1,
                month: null, values: {} });
            const col = (role, name, vals) =>
                ({ source: { roles: { [role]: true }, displayName: name, index: 0 }, values: vals });
            const L = (i) => rows.map(r => r.levels[i] ?? null);
            return {
                categorical: {
                    categories: [
                        col("levels", "L1", L(0)), col("levels", "L2", L(1)),
                        col("account", "A", rows.map(r => r.account)),
                        col("sortOrder", "S", rows.map(r => r.sort)),
                        col("rowType", "RT", rows.map(r => r.rowType)),
                        col("formulaDef", "F", rows.map(r => r.formulaDef)),
                        col("signConvention", "SG", rows.map(r => r.sign)),
                        col("period", "P", rows.map(r => r.month)),
                    ],
                    values: [
                        col("ac", "AC", rows.map(r => r.values.ac ?? null)),
                        col("py", "PY", rows.map(r => r.values.py ?? null)),
                        col("pl", "PL", rows.map(r => r.values.pl ?? null)),
                    ],
                },
                metadata: { objects: { state: { uiState: JSON.stringify(uiState) } } },
            };
        };
        const stage = (id, w, h, uiState) => {
            const d = document.createElement("div");
            d.className = "stage"; d.id = id; d.style.cssText = `width:${w}px;height:${h}px;`;
            document.body.appendChild(d);
            const v = new PnlByDatenWG.Visual({ element: d, host: makeHost("en-US") });
            v.update({ dataViews: [window.PNL_GAP_DV(uiState)],
                viewport: { width: w, height: h }, type: 2 });
        };
        stage("gap-zoom", 1420, 1000,
            { view: "tree", treeV: 2, ref: "pl", treeZoom: "F_TOT" });
        stage("gap-table", 1420, 700,
            { view: "table", preset: "full", blocks: { mtd: true, ytd: true, fy: false } });
    });
    await page.waitForTimeout(300);
    const gap = await page.evaluate(readTile, "gap-zoom");
    check("a month without AC and without FC draws no zero column",
        !!gap && gap.monthCols === 8, gap ? "cols=" + gap.monthCols : "no tile");
    check("the bridge stops at the last month that carries data",
        !!gap && gap.steps === 8, gap ? "steps=" + gap.steps : "no tile");
    check("the Δ% pins count only the months with data (plus the total)",
        !!gap && gap.pins === 9, gap ? "pins=" + gap.pins : "no tile");
    check("no −100 % ghost pin and no 0.00 column label survives",
        !!gap && gap.texts.every(t => !/^[-−]100/.test(t) && !/^0\.00$/.test(t)),
        gap ? gap.texts.filter(t => /100|0\.00/.test(t)).join(" | ") : "no tile");
    check("the empty months keep their reference column, drawn pale",
        !!gap && gap.monthRefs.length === 12
        && gap.monthRefs.filter(r => r.empty).length === 4,
        gap ? "refs=" + gap.monthRefs.length
            + " pale=" + gap.monthRefs.filter(r => r.empty).length : "no tile");
    check("the missing months are named in a note under the chart",
        !!gap && gap.note === 1, gap ? "notes=" + gap.note : "no tile");
    check("the gap chart clips no label", !!gap && gap.clipped.length === 0,
        gap ? gap.clipped.join(", ") : "no tile");

    const gapTable = await page.evaluate(() => {
        const d = document.getElementById("gap-table");
        const cells = [...d.querySelectorAll("div")]
            .filter(x => x.style.display === "table-cell" && x.textContent !== "");
        const mtd = cells.find(x => x.textContent.indexOf("MTD") === 0);
        // the first body row: AC of the MTD block must be the August actual
        const rows = [...d.querySelectorAll("div")].filter(x => x.style.display === "table-row");
        const body = rows.slice(2).find(r => r.textContent.indexOf("Products") >= 0);
        return {
            mtd: mtd ? mtd.textContent : "",
            body: body ? [...body.children].map(c => c.textContent).filter(t => t !== "") : [],
        };
    });
    check("the MTD block names the last month that carries actuals",
        gapTable.mtd.indexOf("MTD Aug") === 0, gapTable.mtd);
    check("the MTD column reports the August actual, not a zero December",
        gapTable.body.length > 1 && gapTable.body.indexOf("0.0") < 0,
        gapTable.body.join(" | "));

    // ---- 26b) v0.13.2: YTD is period-matched. The references in the grid and
    // in the Δ headline read over the same window as AC (Jan..Aug) instead of
    // the full bound year — no more red −37 % next to an all-teal bridge.
    const gapGrid = await page.evaluate(() => {
        const d = document.getElementById("gap-zoom");
        const grid = d.querySelector('[data-pnl="scen-grid"]');
        if (!grid) { return null; }
        return { rows: [...grid.children].map(r => [...r.children].map(c => c.textContent)) };
    });
    check("the scenario grid says which window it reads (YTD _Aug)",
        !!gapGrid && gapGrid.rows[0].join(" ").indexOf("_Aug") >= 0,
        gapGrid ? gapGrid.rows[0].join(" ") : "no grid");
    const gapPl = gapGrid ? gapGrid.rows.find(r => r[0] === "PL") : null;
    check("ΔPL agrees with the bridge: +8.0 over the eight AC months",
        !!gapPl && gapPl.some(t => t.indexOf("+8.0") >= 0)
        && gapPl.some(t => /1[\s.,  ]?280/.test(t))
        && gapPl.every(t => t.indexOf("776") < 0),
        gapPl ? gapPl.join(" | ") : "no PL row");

    // ---- 27) v0.13: the monthly zone draws the IBCS pair, AC in front and the
    // reference behind it, offset to the right (UN 4.1) — same as the cards
    check("every month draws an AC column and a reference column",
        !!combo && combo.acCols.length === MONTHS && combo.monthRefs.length === MONTHS,
        combo ? "ac=" + combo.acCols.length + " ref=" + combo.monthRefs.length : "no tile");
    check("the reference column is offset against the AC column and wider",
        !!combo && combo.monthRefs[0].x > combo.acCols[0].x + 0.5
        && combo.monthRefs[0].w > combo.acCols[0].w,
        combo ? JSON.stringify([combo.acCols[0], combo.monthRefs[0]]) : "no tile");
    check("the reference column sits behind the AC column",
        !!combo && combo.monthRefs[0].x < combo.acCols[0].x + combo.acCols[0].w,
        combo ? JSON.stringify([combo.acCols[0], combo.monthRefs[0]]) : "no tile");

    // ---- 28) v0.13: a column with more drivers than height offers the pager
    const pager = await page.evaluate(() => {
        const MON = ["2026-01", "2026-02", "2026-03"];
        const rows = [];
        const drivers = [];
        for (let k = 1; k <= 11; k++) { drivers.push("Driver " + k); }
        drivers.forEach((name, k) => MON.forEach((m, i) => rows.push({
            levels: ["Cost", name], account: name, sort: 10 + k, rowType: "account",
            formulaDef: null, sign: 1, month: m,
            values: { ac: 20 + k + i, pl: 21 + k + i, py: 19 + k + i },
        })));
        rows.push({ levels: ["Total cost", null], account: "F_COST", sort: 90,
            rowType: "formula", sign: 1, month: null, values: {},
            formulaDef: drivers.map(d => "[" + d + "]").join("+") });
        const col = (role, name, vals) =>
            ({ source: { roles: { [role]: true }, displayName: name, index: 0 }, values: vals });
        const L = (i) => rows.map(r => r.levels[i] ?? null);
        const dataView = {
            categorical: {
                categories: [
                    col("levels", "L1", L(0)), col("levels", "L2", L(1)),
                    col("account", "A", rows.map(r => r.account)),
                    col("sortOrder", "S", rows.map(r => r.sort)),
                    col("rowType", "RT", rows.map(r => r.rowType)),
                    col("formulaDef", "F", rows.map(r => r.formulaDef)),
                    col("signConvention", "SG", rows.map(r => r.sign)),
                    col("period", "P", rows.map(r => r.month)),
                ],
                values: [
                    col("ac", "AC", rows.map(r => r.values.ac ?? null)),
                    col("py", "PY", rows.map(r => r.values.py ?? null)),
                    col("pl", "PL", rows.map(r => r.values.pl ?? null)),
                ],
            },
            metadata: { objects: { state: { uiState: JSON.stringify({
                view: "tree", treeV: 2, ref: "pl", treeZoom: "F_COST" }) } } },
        };
        const d = document.createElement("div");
        d.className = "stage"; d.id = "pager"; d.style.cssText = "width:1340px;height:900px;";
        document.body.appendChild(d);
        const v = new PnlByDatenWG.Visual({ element: d, host: makeHost("en-US") });
        v.update({ dataViews: [dataView], viewport: { width: 1340, height: 900 }, type: 2 });
        const list = [...d.querySelectorAll('[data-pnl="micro-list"]')].pop();
        const down = [...d.querySelectorAll('[data-pnl="micro-down"]')].pop();
        const up = [...d.querySelectorAll('[data-pnl="micro-up"]')].pop();
        const before = { down: down.style.display, text: down.textContent, up: up.style.display };
        down.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        // no card may be cut in half by the column edge
        const lb = list.getBoundingClientRect();
        const stumps = [...list.children].filter(c => {
            const b = c.getBoundingClientRect();
            return b.top < lb.bottom - 1 && b.bottom > lb.bottom + 1;
        }).length;
        return {
            cards: d.querySelectorAll('[data-pnl="zoom-child"]').length,
            before, after: { up: up.style.display, down: down.style.display },
            scrolled: list.scrollTop > 0, stumps,
            listOverflow: list.scrollHeight > list.clientHeight,
        };
    });
    check("all eleven drivers are built into the column", pager.cards === 11,
        "cards=" + pager.cards);
    check("a column that cannot show them all offers the ▼ pager",
        pager.before.down === "block" && /^▼ \d+ more$/.test(pager.before.text),
        pager.before.down + " '" + pager.before.text + "'");
    check("at the top of the column the ▲ pager stays away",
        pager.before.up === "none", pager.before.up);
    check("a click on ▼ pages the column and reveals the ▲",
        pager.scrolled && pager.after.up === "block",
        "scrolled=" + pager.scrolled + " up=" + pager.after.up);
    check("no driver card is left cut in half at the column edge",
        pager.listOverflow && pager.stumps === 0, "stumps=" + pager.stumps);

    // ---- 29) v0.13: a ratio row talks in percent and percentage points, a
    // value row keeps its unit — the grid header says which of the two it is
    const pp = await page.evaluate(() => {
        const mk = (id, zoomId) => {
            const d = document.createElement("div");
            d.className = "stage"; d.id = id; d.style.cssText = "width:1340px;height:1000px;";
            document.body.appendChild(d);
            run(id, { titleBlock: { measureLine: "pp" },
                state: { uiState: JSON.stringify({ view: "tree", treeV: 2, ref: "pl",
                    unit: "m", treeZoom: zoomId }) } });
            const grid = d.querySelector('[data-pnl="zoom-center"] [data-pnl="scen-grid"]');
            const rows = grid ? [...grid.children] : [];
            const cells = (r) => [...r.children].map(c => c.textContent);
            const tile = d.querySelector('[data-pnl="zoom-center"]');
            return {
                head: rows[0] ? cells(rows[0]) : [],
                body: rows.slice(1).map(cells),
                unit: tile ? tile.textContent.indexOf("mEUR") >= 0 : false,
                pct: tile ? tile.textContent.indexOf("%") >= 0 : false,
            };
        };
        return { ratio: mk("pp-ratio", "K_NETMARGIN"), value: mk("pp-value", "F_EBITDA") };
    });
    check("a ratio row heads its absolute Δ column with percentage points",
        pp.ratio.head[2] === "Δ pp", pp.ratio.head.join(" | "));
    check("a ratio row shows no mEUR unit anywhere on the tile",
        !pp.ratio.unit && pp.ratio.pct, "unit=" + pp.ratio.unit + " pct=" + pp.ratio.pct);
    check("a ratio row prints its grid values as percentages",
        pp.ratio.body.some(r => /%$/.test(r[1] || "")),
        JSON.stringify(pp.ratio.body[0]));
    check("a value row keeps Δ AC and its unit",
        pp.value.head[2] === "Δ AC" && pp.value.unit,
        pp.value.head.join(" | ") + " unit=" + pp.value.unit);

    // ---- 30) v0.15: a plain dimension hierarchy — two level columns, AC/PY/PL
    // and a period, no row type and no formula definition anywhere. The tree
    // must grow from the hierarchy alone: a virtual total root over the four
    // categories, the product lines below them, and every control of the tree
    // (chevron, level buttons, ⌂, ⌖, breadcrumb, tile zoom) working on it.
    await page.evaluate(() => {
        const MON = ["2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06"];
        // category · product line · monthly AC base (× 10); PL flat, PY below it
        const LINES = [
            ["Pharma", "Rx", 6], ["Pharma", "OTC", 4],
            ["Consumer", "Care", 7], ["Consumer", "Nutrition", 5],
            ["Diagnostics", "Lab", 9], ["Diagnostics", "Imaging", 3],
            ["Services", "Contract", 8], ["Services", "Logistics", 2],
        ];
        window.PNL_DIM_DV = (uiState, only) => {
            const rows = [];
            LINES.forEach((L, k) => {
                if (only && L[0] !== only) { return; }
                MON.forEach((m, i) => rows.push({
                    l1: L[0], l2: L[1], sort: 10 + k, month: m,
                    ac: L[2] * 10 + i, pl: L[2] * 10, py: L[2] * 10 - 3,
                }));
            });
            const col = (role, name, vals) =>
                ({ source: { roles: { [role]: true }, displayName: name, index: 0 }, values: vals });
            return {
                categorical: {
                    // levels + account + sort + period + measures — that is all
                    categories: [
                        col("levels", "Category", rows.map(r => r.l1)),
                        col("levels", "Product line", rows.map(r => r.l2)),
                        col("account", "A", rows.map(r => r.l2)),
                        col("sortOrder", "S", rows.map(r => r.sort)),
                        col("period", "P", rows.map(r => r.month)),
                    ],
                    values: [
                        col("ac", "AC", rows.map(r => r.ac)),
                        col("py", "PY", rows.map(r => r.py)),
                        col("pl", "PL", rows.map(r => r.pl)),
                    ],
                },
                metadata: { objects: { state: { uiState: JSON.stringify(uiState) } } },
            };
        };
        window.PNL_DIM_STAGE = (id, w, h, uiState, only) => {
            let d = document.getElementById(id);
            if (!d) {
                d = document.createElement("div");
                d.className = "stage"; d.id = id; d.style.cssText = `width:${w}px;height:${h}px;`;
                document.body.appendChild(d);
            }
            const v = new PnlByDatenWG.Visual({ element: d, host: makeHost("en-US") });
            v.update({ dataViews: [window.PNL_DIM_DV(uiState, only)],
                viewport: { width: w, height: h }, type: 2 });
        };
        window.PNL_DIM_UI = { view: "tree", treeV: 2, ref: "pl", unit: "none" };
        window.PNL_DIM_STAGE("dim", 1250, 900, window.PNL_DIM_UI);
    });
    await page.waitForTimeout(320);

    // (a) the tree exists at all: virtual root + 4 categories + 8 product lines
    let dim = await page.evaluate(readState, "dim");
    const dimHint = await page.evaluate((id) =>
        document.getElementById(id).textContent.indexOf("driver tree needs") >= 0, "dim");
    check("a dimension hierarchy without formula rows still grows a tree",
        dim.cards.length === 13, "cards=" + dim.cards.length);
    check("the formula/KPI hint is gone once a hierarchy can carry the tree",
        !dimHint, "hint shown");
    check("the tree is topped by a virtual total root",
        dim.cards[0] && dim.cards[0].name === "Total", names(dim).join(","));
    check("the four categories and their product lines are cards",
        ["Pharma", "Consumer", "Diagnostics", "Services", "Rx", "Logistics"]
            .every(nm => card(dim, nm) != null), names(dim).join(","));
    check("the hierarchy edges are labelled with the sign convention (+)",
        dim.ops.length === 5 && dim.ops.every(o => o.op === "+"),
        dim.ops.map(o => o.op).join(""));
    check("the hierarchy tree clips no label", dim.clipped.length === 0, dim.clipped.join(", "));
    tidyChecks(await page.evaluate(readGeom, "dim"), "hierarchy: ");

    // (b) the virtual root carries the sum of the categories, not a null row
    const sums = await page.evaluate(() => {
        const acOf = (id, zoom) => {
            window.PNL_DIM_STAGE(id, 1420, 1000,
                { ...window.PNL_DIM_UI, treeZoom: zoom });
            const grid = document.getElementById(id)
                .querySelector('[data-pnl="zoom-center"] [data-pnl="scen-grid"]');
            if (!grid) { return null; }
            const r = [...grid.children].find(x => x.children[0].textContent === "AC");
            return r ? parseFloat(r.children[1].textContent.replace(/[^\d.-]/g, "")) : null;
        };
        return {
            total: acOf("dim-z-total", "__TOTAL__"),
            cats: ["Pharma", "Consumer", "Diagnostics", "Services"]
                .map((c, i) => acOf("dim-z-" + i, "L:" + c)),
        };
    });
    check("the virtual root reports the sum of its categories",
        sums.total != null && sums.cats.every(v => v != null)
        && Math.abs(sums.total - sums.cats.reduce((a, b) => a + b, 0)) < 0.05,
        JSON.stringify(sums));

    // (c) chevron, the level buttons and ⌂ drive the hierarchy tree
    await step(clickChevron, ["dim", "Consumer"]);
    dim = await page.evaluate(readState, "dim");
    check("a chevron folds a whole category away",
        dim.cards.length === 11 && card(dim, "Care") == null, names(dim).join(","));
    await step(clickChevron, ["dim", "Consumer"]);
    dim = await page.evaluate(readState, "dim");
    check("clicking the chevron again opens the category",
        dim.cards.length === 13 && card(dim, "Care") != null, names(dim).join(","));
    await step(clickLevel, ["dim", "1"]);
    dim = await page.evaluate(readState, "dim");
    check("level 1 leaves the virtual root alone on the stage",
        dim.cards.length === 1 && dim.cards[0].name === "Total", names(dim).join(","));
    await step(clickLevel, ["dim", "2"]);
    dim = await page.evaluate(readState, "dim");
    check("level 2 shows the root and its four categories",
        dim.cards.length === 5, names(dim).join(","));
    await step(clickLevel, ["dim", "All"]);
    dim = await page.evaluate(readState, "dim");
    check("All opens the whole hierarchy again", dim.cards.length === 13,
        names(dim).join(","));

    // (d) ⌖ re-roots on a category, the breadcrumb walks back, ⌂ goes home
    await step(clickReroot, ["dim", "Diagnostics"]);
    dim = await page.evaluate(readState, "dim");
    check("⌖ re-roots the tree on a category",
        dim.cards.length === 3 && dim.cards[0].name === "Diagnostics", names(dim).join(","));
    check("the re-rooted tree offers a breadcrumb back to the total",
        dim.crumbs === 1, "crumbs=" + dim.crumbs);
    const crumbBack = await page.evaluate((id) => {
        const b = [...document.getElementById(id).querySelectorAll("span")]
            .find(s => s.title && s.title.indexOf("Back to") === 0);
        if (!b) { return false; }
        b.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        return true;
    }, "dim");
    await page.waitForTimeout(240);
    dim = await page.evaluate(readState, "dim");
    check("the breadcrumb walks back to the virtual root",
        crumbBack && dim.cards.length === 13 && dim.cards[0].name === "Total",
        names(dim).join(","));
    await step(clickReroot, ["dim", "Services"]);
    await step(clickLevel, ["dim", "⌂"]);
    dim = await page.evaluate(readState, "dim");
    check("⌂ returns to the virtual root with the whole tree open",
        dim.cards.length === 13 && dim.cards[0].name === "Total", names(dim).join(","));

    // (e) tile zoom on a product line: combo chart, grid, and the neighbour
    // columns that navigate up to the category and back down again
    const zoomHit = await page.evaluate((id) => {
        const stage = document.getElementById(id);
        const box = [...stage.querySelectorAll("svg > g > g > rect[rx='4']")].find(r =>
            [...r.parentElement.querySelectorAll("text")].some(t =>
                t.getAttribute("font-weight") === "600" && t.getAttribute("text-anchor") == null
                && String(t.firstChild ? t.firstChild.nodeValue : "") === "Imaging"));
        if (!box) { return false; }
        const hit = [...box.parentElement.querySelectorAll("rect")].find(r => {
            const t = r.querySelector("title");
            return t && t.textContent.indexOf("Open the tile view") === 0;
        });
        if (!hit) { return false; }
        hit.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        return true;
    }, "dim");
    await page.waitForTimeout(280);
    const dimTile = await page.evaluate(readTile, "dim");
    const sideNames = (id) => page.evaluate((sid) => {
        const z = document.getElementById(sid).querySelector('[data-pnl="zoom"]');
        const nm = (sel) => [...z.querySelectorAll(sel)]
            .map(c => c.querySelector('[data-pnl="micro-name"]').textContent);
        return { parents: nm('[data-pnl="zoom-parent"]'), children: nm('[data-pnl="zoom-child"]') };
    }, id);
    let dimSides = await sideNames("dim");
    check("a click on the card chart opens the tile view of a product line",
        zoomHit && !!dimTile && dimTile.title === "Imaging" && dimTile.combo === 1,
        dimTile ? dimTile.title + " combo=" + dimTile.combo : "no tile");
    check("the tile view of a dimension row carries the scenario grid",
        !!dimTile && dimTile.gridRows >= 3 && dimTile.monthCols === 6,
        dimTile ? "rows=" + dimTile.gridRows + " months=" + dimTile.monthCols : "no tile");
    check('"Feeds into" names the category the product line pays into',
        dimSides.parents.join() === "Diagnostics", dimSides.parents.join());
    check("a leaf product line reports no drivers of its own",
        dimSides.children.length === 0, dimSides.children.join());
    check("the tile view of a dimension row clips no label",
        !!dimTile && dimTile.clipped.length === 0, dimTile ? dimTile.clipped.join(", ") : "no tile");
    await page.evaluate((id) => {
        document.getElementById(id).querySelector('[data-pnl="zoom-parent"]')
            .dispatchEvent(new MouseEvent("click", { bubbles: true }));
    }, "dim");
    await page.waitForTimeout(280);
    const catTile = await page.evaluate(readTile, "dim");
    dimSides = await sideNames("dim");
    check("a click on the parent card walks up to the category",
        !!catTile && catTile.title === "Diagnostics" && catTile.children === 2,
        catTile ? catTile.title + " children=" + catTile.children : "no tile");
    check("the category in turn pays into the virtual total root",
        dimSides.parents.join() === "Total", dimSides.parents.join());
    await page.evaluate((id) => {
        document.getElementById(id).querySelectorAll('[data-pnl="zoom-child"]')[0]
            .dispatchEvent(new MouseEvent("click", { bubbles: true }));
    }, "dim");
    await page.waitForTimeout(280);
    const leafTile = await page.evaluate(readTile, "dim");
    check("a click on a driver card walks back down to the product line",
        !!leafTile && leafTile.title === "Lab",
        leafTile ? leafTile.title : "no tile");

    // (f) a bookmark that zoomed the virtual root must survive the state filter
    const book = await page.evaluate(() => {
        window.PNL_DIM_STAGE("dim-book", 1420, 1000,
            { ...window.PNL_DIM_UI, treeZoom: "__TOTAL__" });
        const z = document.getElementById("dim-book").querySelector('[data-pnl="zoom"]');
        return z == null ? null : {
            title: z.querySelector('[data-pnl="zoom-title"]').textContent,
            children: z.querySelectorAll('[data-pnl="zoom-child"]').length,
            parents: z.querySelectorAll('[data-pnl="zoom-parent"]').length,
            combo: z.querySelectorAll('[data-pnl="zoom-combo"]').length,
        };
    });
    check("a bookmark that zooms the virtual root survives and renders",
        !!book && book.title === "Total" && book.children === 4 && book.combo === 1,
        JSON.stringify(book));
    check("the virtual root is the top of the tree — nothing builds on it",
        !!book && book.parents === 0, JSON.stringify(book));

    // (g) one single root: no virtual total is invented, the root leads itself
    const one = await page.evaluate(() => {
        window.PNL_DIM_STAGE("dim-one", 1250, 700, window.PNL_DIM_UI, "Pharma");
        return null;
    });
    await page.waitForTimeout(260);
    const dimOne = await page.evaluate(readState, "dim-one");
    check("a model with one root needs no virtual total above it",
        one === null && dimOne.cards.length === 3 && dimOne.cards[0].name === "Pharma",
        names(dimOne).join(","));
    check("the single root branches straight into its product lines",
        card(dimOne, "Rx") != null && card(dimOne, "OTC") != null
        && dimOne.ops.length === 1 && dimOne.ops[0].op === "+",
        names(dimOne).join(",") + " ops=" + dimOne.ops.map(o => o.op).join(""));

    // ---- 31) v0.16: a period column of German month names, no year anywhere.
    // The data arrives Dez · Jan · Feb … Nov — the order the model happened to
    // deliver — with actuals through Jul and the forecast filling Aug..Dez.
    // "auto" has to read the names and put them in calendar order, "data" has
    // to leave the sequence exactly as it came (fiscal years), and the "_Jul"
    // marker has to name the same month either way.
    await page.evaluate(() => {
        // deliberately NOT the calendar order
        const MON = ["Dez", "Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul",
            "Aug", "Sep", "Okt", "Nov"];
        const POS = { Jan: 1, Feb: 2, "Mär": 3, Apr: 4, Mai: 5, Jun: 6, Jul: 7,
            Aug: 8, Sep: 9, Okt: 10, Nov: 11, Dez: 12 };
        const LINES = [["Revenue", "Products", 10], ["Revenue", "Services", 4]];
        window.PNL_MON_DV = (uiState, objects) => {
            const rows = [];
            LINES.forEach((L, k) => MON.forEach(m => {
                const p = POS[m];
                rows.push({
                    l1: L[0], l2: L[1], sort: 10 + k, month: m,
                    // actuals to Jul, forecast from Aug on — the picture of the
                    // screenshot this fix came from
                    ac: p <= 7 ? L[2] * 10 + p : null,
                    fc: p >= 8 ? L[2] * 10 + p : null,
                    pl: L[2] * 10,
                });
            }));
            const col = (role, name, vals) =>
                ({ source: { roles: { [role]: true }, displayName: name, index: 0 }, values: vals });
            return {
                categorical: {
                    categories: [
                        col("levels", "Category", rows.map(r => r.l1)),
                        col("levels", "Line", rows.map(r => r.l2)),
                        col("account", "A", rows.map(r => r.l2)),
                        col("sortOrder", "S", rows.map(r => r.sort)),
                        col("period", "Month Name", rows.map(r => r.month)),
                    ],
                    values: [
                        col("ac", "AC", rows.map(r => r.ac)),
                        col("fc", "FC", rows.map(r => r.fc)),
                        col("pl", "PL", rows.map(r => r.pl)),
                    ],
                },
                metadata: {
                    objects: Object.assign({}, objects || {},
                        { state: { uiState: JSON.stringify(uiState) } }),
                },
            };
        };
        window.PNL_MON_STAGE = (id, w, h, uiState, objects) => {
            const d = document.createElement("div");
            d.className = "stage"; d.id = id; d.style.cssText = `width:${w}px;height:${h}px;`;
            document.body.appendChild(d);
            const v = new PnlByDatenWG.Visual({ element: d, host: makeHost("en-US") });
            v.update({ dataViews: [window.PNL_MON_DV(uiState, objects)],
                viewport: { width: w, height: h }, type: 2 });
        };
        const zoomUi = { view: "tree", treeV: 2, ref: "pl", unit: "none", treeZoom: "L:Revenue" };
        window.PNL_MON_STAGE("mon-auto", 1420, 1000, zoomUi);
        window.PNL_MON_STAGE("mon-data", 1420, 1000, zoomUi, { columns: { periodSort: "data" } });
        window.PNL_MON_STAGE("mon-cal", 1420, 1000, zoomUi, { columns: { periodSort: "calendar" } });
        window.PNL_MON_STAGE("mon-table", 1500, 700,
            { view: "table", preset: "acref", ref: "pl", unit: "none" });
    });
    await page.waitForTimeout(340);

    const NAMES_DE = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
    const axisMonths = (id) => page.evaluate((a) => {
        const svg = document.getElementById(a.id).querySelector('[data-pnl="zoom-combo"]');
        if (!svg) { return []; }
        return [...svg.querySelectorAll("text")]
            .filter(t => a.names.indexOf(t.textContent) >= 0)
            .sort((x, y) => parseFloat(x.getAttribute("x")) - parseFloat(y.getAttribute("x")))
            .map(t => t.textContent);
    }, { id, names: NAMES_DE });
    /** the auto-generated period line of the title block ("Jan..Dez (_Jul): …") */
    const periodLine = (id) => page.evaluate((sid) => {
        const el = [...document.getElementById(sid).querySelectorAll("div")]
            .filter(x => x.children.length === 0 && x.textContent.indexOf("(_") >= 0)[0];
        return el ? el.textContent : "";
    }, id);

    const monAuto = await axisMonths("mon-auto");
    const monData = await axisMonths("mon-data");
    const monCal = await axisMonths("mon-cal");
    check("month names in a scrambled data order read Jan..Dez under auto",
        monAuto.join(",") === NAMES_DE.join(","), monAuto.join(","));
    check("the same column keeps its data order under 'data' (fiscal years)",
        monData.join(",") === "Dez,Jan,Feb,Mär,Apr,Mai,Jun,Jul,Aug,Sep,Okt,Nov",
        monData.join(","));
    check("'calendar' forces Jan..Dez just like auto does here",
        monCal.join(",") === NAMES_DE.join(","), monCal.join(","));

    const monAutoTile = await page.evaluate(readTile, "mon-auto");
    const monDataTile = await page.evaluate(readTile, "mon-data");
    check("all twelve months carry a column and a bridge step",
        !!monAutoTile && monAutoTile.monthCols === 12 && monAutoTile.steps === 12
        && monAutoTile.fcMonths === 5,
        monAutoTile ? "cols=" + monAutoTile.monthCols + " steps=" + monAutoTile.steps
            + " fc=" + monAutoTile.fcMonths : "no tile");
    check("in calendar order the AC|FC divider sits between Jul and Aug",
        !!monAutoTile && monAutoTile.fcLine === 1,
        monAutoTile ? "fcLine=" + monAutoTile.fcLine : "no tile");
    check("in data order the forecast leads, so no divider is drawn",
        !!monDataTile && monDataTile.fcLine === 0 && monDataTile.monthCols === 12,
        monDataTile ? "fcLine=" + monDataTile.fcLine : "no tile");
    check("a month-name period clips no label in the tile view",
        !!monAutoTile && monAutoTile.clipped.length === 0,
        monAutoTile ? monAutoTile.clipped.join(", ") : "no tile");

    const lineAuto = await periodLine("mon-auto");
    const lineData = await periodLine("mon-data");
    check("the title names the span in calendar order and invents no year",
        lineAuto.indexOf("Jan..Dez (_Jul)") === 0, lineAuto);
    check("in data order the title says exactly that span",
        lineData.indexOf("Dez..Nov (_Jul)") === 0, lineData);
    check("the _Jul marker names the last month with actuals in either mode",
        lineAuto.indexOf("(_Jul)") >= 0 && lineData.indexOf("(_Jul)") >= 0,
        lineAuto + " | " + lineData);

    const monTable = await page.evaluate(() => {
        const d = document.getElementById("mon-table");
        const cells = [...d.querySelectorAll("div")]
            .filter(x => x.style.display === "table-cell" && x.textContent !== "");
        const ytd = cells.find(x => x.textContent.indexOf("year to date") >= 0);
        return { ytd: ytd ? ytd.textContent : "", stage: d.textContent.indexOf("Products") >= 0 };
    });
    check("the YTD block header reads the calendar span, year-free",
        monTable.ytd.indexOf("Jan..Dez (_Jul) · year to date") === 0, monTable.ytd);
    check("the table itself renders on a month-name period", monTable.stage);

    // ---- 32) v0.16: the size preset and the fine scaling reach EVERY label —
    // table body and headers, toolbar, legend, the scenario grid of the tile
    // page — and the default (HD · 100 %) stays pixel-identical.
    await page.evaluate(() => {
        const mk = (id, w, h, style, ui) => {
            const d = document.createElement("div");
            d.className = "stage"; d.id = id; d.style.cssText = `width:${w}px;height:${h}px;`;
            document.body.appendChild(d);
            run(id, { titleBlock: { measureLine: "type scale" }, style,
                hierarchy: { defaultLevel: 2 },
                state: { uiState: JSON.stringify(ui) } });
        };
        const UHD = { fontPreset: "uhd", fontZoom: 160 };
        mk("fs-def", 1560, 900, {}, { view: "table" });
        mk("fs-hd2", 1900, 900, { fontPreset: "fullhd" }, { view: "table" });
        mk("fs-big", 3000, 1100, UHD, { view: "table" });
        mk("fs-def-zoom", 1420, 1150, {},
            { view: "tree", treeV: 2, ref: "pl", treeZoom: "F_EBITDA" });
        mk("fs-big-zoom", 2400, 1600, UHD,
            { view: "tree", treeV: 2, ref: "pl", treeZoom: "F_EBITDA" });
        mk("fs-big-tree", 2400, 1400, UHD, { view: "tree", treeV: 2, ref: "pl" });
    });
    await page.waitForTimeout(420);

    const fsRead = (id) => page.evaluate((sid) => {
        const d = document.getElementById(sid);
        const divs = [...d.querySelectorAll("div")];
        const cells = divs.filter(x => x.style.display === "table-cell" && x.textContent !== "");
        const body = cells.find(x => x.textContent.indexOf("Net revenue") >= 0);
        const hdr = cells.find(x => x.textContent.indexOf("year to date") >= 0);
        const grid = d.querySelector('[data-pnl="scen-grid"] div div');
        const btn = [...d.querySelectorAll("button")].find(b => b.textContent === "Table"
            || b.textContent.indexOf("Back to tree") >= 0);
        const legend = divs.filter(x => x.textContent.indexOf("AC actual") >= 0
            && x.style.fontSize !== "").pop();
        const clipped = [];
        d.querySelectorAll("svg text").forEach(t => {
            const own = t.ownerSVGElement;
            const b = t.getBBox();
            const w = parseFloat(own.getAttribute("width"));
            if (b.x < -0.5 || b.x + b.width > w + 0.5) { clipped.push(t.textContent); }
        });
        return {
            body: body ? body.style.fontSize : "",
            hdr: hdr ? hdr.style.fontSize : "",
            grid: grid ? grid.style.fontSize : "",
            btn: btn ? btn.style.fontSize : "",
            legend: legend ? legend.style.fontSize : "",
            clipped,
        };
    }, id);

    const fsDef = await fsRead("fs-def");
    const fsHd2 = await fsRead("fs-hd2");
    const fsBig = await fsRead("fs-big");
    const fsDefZoom = await fsRead("fs-def-zoom");
    const fsBigZoom = await fsRead("fs-big-zoom");
    const fsBigTree = await fsRead("fs-big-tree");

    check("the default stage keeps the built-in sizes to the pixel",
        fsDef.body === "11px" && fsDef.hdr === "9px" && fsDef.btn === "10.5px"
        && fsDef.legend === "10px", JSON.stringify(fsDef));
    check("the Full HD preset alone scales the table by 1.25",
        fsHd2.body === "14px" && fsHd2.btn === "13.1px", JSON.stringify(fsHd2));
    // UHD 1.6 × 160 % would be 2.56 — the product is capped at 2.2 (FONT_SCALE_MAX)
    check("UHD × 160 % lands on the documented 2.2 cap in the table body",
        fsBig.body === "24px", "body=" + fsBig.body);
    check("the cap reaches the table headers as well",
        fsBig.hdr === "19.8px", "hdr=" + fsBig.hdr);
    check("the toolbar buttons scale with the rest",
        fsBig.btn === "23.1px", "btn=" + fsBig.btn);
    check("the scenario legend scales with the rest",
        fsBig.legend === "22px", "legend=" + fsBig.legend);
    check("the scenario grid of the tile page scales too",
        parseFloat(fsBigZoom.grid) >= parseFloat(fsDefZoom.grid) * 1.9,
        fsDefZoom.grid + " -> " + fsBigZoom.grid);
    check("the back button of the tile page scales too",
        parseFloat(fsBigZoom.btn) >= parseFloat(fsDefZoom.btn) * 1.9,
        fsDefZoom.btn + " -> " + fsBigZoom.btn);
    for (const [label, res] of [["table", fsBig], ["tile page", fsBigZoom], ["tree", fsBigTree]]) {
        check("UHD × 160 % clips no label in the " + label,
            res.clipped.length === 0, res.clipped.slice(0, 5).join(", "));
    }

    // ---- 24) v0.17: selection ids, cross-filtering, native context menu
    // The host mock in test.html records every select/clear/showContextMenu call
    // in window.__selLog, and every selection id carries the category column and
    // the data-view row index it was built over — so the assertions below see
    // exactly what Power BI would be asked to filter on.
    const selRes = await page.evaluate(() => {
        const out = {};
        let seq = 0;
        const stage = (objects, opts) => {
            const d = document.createElement("div");
            d.className = "stage"; d.id = "sel" + (++seq);
            d.style.cssText = "width:1400px;height:700px;";
            document.body.appendChild(d);
            const v = new PnlByDatenWG.Visual({ element: d, host: makeHost("en-US", opts) });
            v.update({ dataViews: [dv(objects)], viewport: { width: 1400, height: 700 }, type: 2 });
            return d;
        };
        const fire = (el, type, x, y) => {
            const ev = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y });
            el.dispatchEvent(ev);
            return ev.defaultPrevented;
        };
        const rowOf = (d, id) => d.querySelector('[data-pnl-row="' + id + '"]');
        const table = { hierarchy: { defaultLevel: 0 },
            state: { uiState: JSON.stringify({ view: "table", fit: false }) } };

        // (a) left click on a value cell of a leaf account
        const d1 = stage(table);
        out.rowsBound = d1.querySelectorAll("[data-pnl-row]").length;
        window.__selReset();
        fire(rowOf(d1, "401010").children[1], "click", 300, 300);
        out.leaf = window.__selLog.slice();
        out.leafMarked = rowOf(d1, "401010").getAttribute("data-pnl-sel");
        // (b) a second click on the same row drops the selection again
        window.__selReset();
        fire(rowOf(d1, "401010").children[1], "click", 300, 300);
        out.second = window.__selLog.slice();
        out.secondMarked = rowOf(d1, "401010").getAttribute("data-pnl-sel");

        // (c) right click anywhere on the row opens the native menu
        window.__selReset();
        out.prevented = fire(rowOf(d1, "402000").children[2], "contextmenu", 411, 222);
        out.menu = window.__selLog.slice();

        // (e) a subtotal collects the source rows of every leaf below it
        window.__selReset();
        fire(rowOf(d1, "L:Net revenue").children[1], "click", 300, 300);
        out.subtotal = window.__selLog.slice();

        // click on empty ground clears again
        window.__selReset();
        fire(d1.firstChild, "click", 5, 5);
        out.ground = window.__selLog.slice();

        // (d) the tile view carries the ↗ Drill button
        const d2 = stage({ state: { uiState: JSON.stringify({
            view: "tree", treeV: 2, ref: "pl", treeZoom: "F_EBITDA" }) } });
        const drill = d2.querySelector('[data-pnl="zoom-drill"]');
        out.drillShown = drill != null;
        out.drillLabel = drill ? drill.textContent : "";
        out.drillTitle = drill ? drill.title : "";
        out.drillAfterBack = drill != null && d2.querySelector('[data-pnl="zoom-head"]')
            && d2.querySelector('[data-pnl="zoom-head"]').children[1] === drill;
        window.__selReset();
        if (drill) { fire(drill, "click", 90, 90); }
        out.drillLog = window.__selLog.slice();

        // (f) the format-pane switch turns the whole behaviour off
        const d3 = stage({ hierarchy: { defaultLevel: 0 }, style: { interactions: false },
            state: { uiState: JSON.stringify({ view: "table", fit: false }) } });
        out.offRows = d3.querySelectorAll("[data-pnl-row]").length;
        window.__selReset();
        const offRow = [...d3.querySelectorAll("div")].filter(x => x.style.display === "table-row")[3];
        fire(offRow.children[1], "click", 300, 300);
        out.offPrevented = fire(offRow.children[1], "contextmenu", 300, 300);
        out.offLog = window.__selLog.slice();
        const d3z = stage({ style: { interactions: false }, state: { uiState: JSON.stringify({
            view: "tree", treeV: 2, treeZoom: "F_EBITDA" }) } });
        out.offDrill = d3z.querySelector('[data-pnl="zoom-drill"]') != null;

        // (g) a host that offers no selection manager at all (pre-0.17 shim)
        const d4 = stage(table, { legacy: true });
        out.legacyRows = d4.querySelectorAll("[data-pnl-row]").length;
        out.legacyCells = [...d4.querySelectorAll("div")].filter(x => x.style.display === "table-row").length;
        window.__selReset();
        const legRow = [...d4.querySelectorAll("div")].filter(x => x.style.display === "table-row")[3];
        fire(legRow.children[1], "click", 300, 300);
        fire(legRow.children[1], "contextmenu", 300, 300);
        const d4z = stage({ state: { uiState: JSON.stringify({
            view: "tree", treeV: 2, treeZoom: "F_EBITDA" }) } }, { legacy: true });
        out.legacyDrill = d4z.querySelector('[data-pnl="zoom-drill"]') != null;
        out.legacyZoom = d4z.querySelector('[data-pnl="zoom-center"]') != null;
        out.legacyLog = window.__selLog.slice();

        // a right click on a tree card opens the same menu (the left click of a
        // card belongs to the tile view and keeps it)
        const d6 = stage({ state: { uiState: JSON.stringify({ view: "tree", treeV: 2 }) } });
        window.__selReset();
        const cardG = d6.querySelector("svg > g > g");
        out.treePrevented = cardG ? fire(cardG, "contextmenu", 77, 88) : false;
        out.treeLog = window.__selLog.slice();
        out.treeHint = [...d6.querySelectorAll("div")]
            .map(x => x.textContent).filter(t => t.indexOf("Value driver tree") === 0)[0] || "";

        // a host that forbids interactions behaves like the switch being off
        const d5 = stage(table, { allowInteractions: false });
        out.noInteractRows = d5.querySelectorAll("[data-pnl-row]").length;

        // expected index sets, straight from the demo rows
        const lv = PNL_DEMO.levelRows;
        out.expLeaf = lv.map((r, i) => [r, i]).filter(p => p[0].account === "401010").map(p => p[1]);
        out.expSub = lv.map((r, i) => [r, i])
            .filter(p => p[0].levels[0] === "Net revenue").map(p => p[1]);
        return out;
    });

    const eq = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
    const sorted = (a) => [...a].sort((x, y) => x - y);

    check("every table row of a bound account carries a selection handle",
        selRes.rowsBound >= 18, "rows=" + selRes.rowsBound);
    check("a left click on a value cell selects the account",
        selRes.leaf.length === 1 && selRes.leaf[0].call === "select",
        JSON.stringify(selRes.leaf));
    check("the selection carries one id per month of that account",
        selRes.leaf[0] && eq(sorted(selRes.leaf[0].idx), selRes.expLeaf),
        JSON.stringify(selRes.leaf[0] && selRes.leaf[0].idx) + " vs " + JSON.stringify(selRes.expLeaf));
    check("the ids are built over the bound account column",
        selRes.leaf[0] && selRes.leaf[0].col === "AccountID",
        selRes.leaf[0] && selRes.leaf[0].col);
    check("the selected row shows the accent feedback",
        selRes.leafMarked === "1", String(selRes.leafMarked));
    check("a second click on the same row clears the selection",
        selRes.second.length === 1 && selRes.second[0].call === "clear",
        JSON.stringify(selRes.second));
    check("and the row drops its feedback again", selRes.secondMarked == null,
        String(selRes.secondMarked));
    check("a right click opens the native context menu with a selection id",
        selRes.menu.length === 1 && selRes.menu[0].call === "menu" && selRes.menu[0].idx != null,
        JSON.stringify(selRes.menu));
    check("the context menu is placed at the pointer",
        selRes.menu[0] && selRes.menu[0].x === 411 && selRes.menu[0].y === 222,
        JSON.stringify(selRes.menu[0]));
    check("the browser menu is suppressed (preventDefault)", selRes.prevented === true);
    check("a subtotal selects the union of the source rows below it",
        selRes.subtotal[0] && eq(sorted(selRes.subtotal[0].idx), selRes.expSub),
        JSON.stringify(selRes.subtotal[0] && selRes.subtotal[0].idx));
    check("a click on empty ground clears the selection",
        selRes.ground.length === 1 && selRes.ground[0].call === "clear",
        JSON.stringify(selRes.ground));
    check("the tile view shows the ↗ Drill button next to the back button",
        selRes.drillShown && selRes.drillAfterBack, selRes.drillLabel);
    check("its tooltip explains what the button does",
        selRes.drillTitle.indexOf("drillthrough") > 0, selRes.drillTitle);
    check("↗ Drill sets the selection and opens the menu in one click",
        selRes.drillLog.length === 2 && selRes.drillLog[0].call === "select"
        && selRes.drillLog[1].call === "menu" && selRes.drillLog[1].idx != null,
        JSON.stringify(selRes.drillLog));
    check("interactions = off binds no row and fires nothing",
        selRes.offRows === 0 && selRes.offLog.length === 0 && selRes.offPrevented === false,
        selRes.offRows + " / " + JSON.stringify(selRes.offLog));
    check("interactions = off hides the ↗ Drill button", selRes.offDrill === false);
    check("a host without a selection manager renders and fires nothing",
        selRes.legacyRows === 0 && selRes.legacyLog.length === 0 && selRes.legacyCells > 10,
        selRes.legacyRows + " / " + JSON.stringify(selRes.legacyLog));
    check("a host without a selection manager still opens the tile view, without ↗ Drill",
        selRes.legacyZoom === true && selRes.legacyDrill === false,
        "zoom=" + selRes.legacyZoom + " drill=" + selRes.legacyDrill);
    check("a right click on a tree card opens the context menu of that card",
        selRes.treeLog.length === 1 && selRes.treeLog[0].call === "menu"
        && selRes.treeLog[0].idx != null && selRes.treePrevented === true,
        JSON.stringify(selRes.treeLog));
    check("the tree hint line documents the right click and the ↗ Drill button",
        selRes.treeHint.indexOf("Right-click") > 0 && selRes.treeHint.indexOf("Drill") > 0,
        selRes.treeHint);
    check("allowInteractions = false switches the behaviour off as well",
        selRes.noInteractRows === 0, "rows=" + selRes.noInteractRows);
    // ---- 33) 1.6: the Sankey flow view over the driver-tree graph
    // A stage helper over the Pharma demo (formula P&L) and the plain
    // dimension hierarchy of block 30. readSankey reports what a reader sees:
    // node bars (column, family, fill), ribbons (ends, width, family, fill),
    // the two label lines, clipped / overlapping labels and the toolbar.
    await page.evaluate(() => {
        window.SK_STAGE = (id, objects, w, h, locale, hostOpts) => {
            const d = document.createElement("div");
            d.className = "stage"; d.id = id;
            d.style.cssText = `width:${w || 1400}px;height:${h || 900}px;`;
            document.body.appendChild(d);
            const host = makeHost(locale || "en-US", hostOpts);
            // every write lands in a log, so a fallback can prove it persisted nothing
            host.persistProperties = (p) => { (window.__skPersist = window.__skPersist || []).push({ id, p }); };
            const v = new PnlByDatenWG.Visual({ element: d, host });
            v.update({ dataViews: [dv(objects)], viewport: { width: w || 1400, height: h || 900 }, type: 2 });
            window.__skVis = window.__skVis || {};
            window.__skVis[id] = v;
            return d;
        };
        window.SK_UI = (extra) => ({ titleBlock: { measureLine: "sankey" },
            state: { uiState: JSON.stringify(Object.assign({ view: "sankey", treeV: 2, ref: "pl" }, extra || {})) } });
    });
    const readSankey = (id) => {
        const stage = document.getElementById(id);
        // own text only — <title> children and the chevron tspan stay out
        const own = (t) => t ? [...t.childNodes].filter(c => c.nodeType === 3)
            .map(c => c.nodeValue).join("").trim() : "";
        const svg = stage.querySelector('svg[data-pnl="sankey"]');
        const nodes = [...stage.querySelectorAll('[data-pnl="sk-node"]')].map(g => {
            const bar = g.querySelector("[data-sk-bar]");
            const nm = g.querySelector("[data-sk-name]");
            const vl = g.querySelector("[data-sk-val]");
            const chev = g.querySelector("[data-sk-chev]");
            return {
                i: +g.getAttribute("data-sk-i"), col: +g.getAttribute("data-sk-col"),
                fam: g.getAttribute("data-sk-fam"), role: g.getAttribute("data-sk-role"),
                id: g.getAttribute("data-pnl-id"), name: own(nm), val: vl ? vl.textContent : "",
                chev: chev ? chev.firstChild.nodeValue : "",
                x: +bar.getAttribute("x"), y: +bar.getAttribute("y"), h: +bar.getAttribute("height"),
                w: +bar.getAttribute("width"), fill: bar.getAttribute("fill"),
                stroke: bar.getAttribute("stroke"), dash: bar.getAttribute("stroke-dasharray"),
                tip: bar.querySelector("title") ? bar.querySelector("title").textContent : "",
                sel: g.getAttribute("data-pnl-sel"),
                nameFill: nm ? nm.getAttribute("fill") : "",
            };
        });
        const bands = [...stage.querySelectorAll("[data-sk-band]")].map(p => ({
            kind: p.getAttribute("data-sk-band"),
            src: p.hasAttribute("data-sk-src") ? +p.getAttribute("data-sk-src") : null,
            tgt: p.hasAttribute("data-sk-tgt") ? +p.getAttribute("data-sk-tgt") : null,
            w: +p.getAttribute("data-sk-w"), fam: p.getAttribute("data-sk-fam"), fill: p.getAttribute("fill"),
            pattern: p.getAttribute("data-sk-pattern"),
        }));
        const clipped = []; const boxes = [];
        if (svg) {
            const sw = parseFloat(svg.getAttribute("width")); const sh = parseFloat(svg.getAttribute("height"));
            svg.querySelectorAll("text").forEach(t => {
                const b = t.getBBox();
                const tr = 6; // translate of the inner group
                if (b.x + tr < -0.5 || b.x + tr + b.width > sw + 0.5 || b.y + tr < -0.5 || b.y + tr + b.height > sh + 0.5) {
                    clipped.push(t.textContent);
                }
                boxes.push({ t: own(t) || t.textContent, x: b.x, y: b.y, w: b.width, h: b.height });
            });
        }
        const overlaps = [];
        for (let a = 0; a < boxes.length; a++) {
            for (let b = a + 1; b < boxes.length; b++) {
                const A = boxes[a]; const B = boxes[b];
                if (A.x < B.x + B.w - 1 && B.x < A.x + A.w - 1 && A.y < B.y + B.h - 1 && B.y < A.y + A.h - 1) {
                    overlaps.push(A.t + " / " + B.t);
                }
            }
        }
        const groups = [...stage.querySelectorAll("div")]
            .filter(x => x.style.textTransform === "uppercase" && x.style.letterSpacing !== "")
            .map(x => x.textContent);
        const viewHead = [...stage.querySelectorAll("div")].find(x => x.style.textTransform === "uppercase"
            && (x.textContent === "View" || x.textContent === "Ansicht"));
        const levelHead = [...stage.querySelectorAll("div")].find(x => x.style.textTransform === "uppercase"
            && x.textContent === "Expand to level");
        const footer = stage.querySelector('[data-pnl="footer"]');
        return {
            svg: !!svg, nodes, bands, clipped, overlaps, groups,
            viewBtns: viewHead ? [...viewHead.parentElement.querySelectorAll("button")].map(b => b.textContent) : [],
            activeView: viewHead ? ([...viewHead.parentElement.querySelectorAll("button")]
                .find(b => b.getAttribute("aria-pressed") === "true") || { textContent: "" }).textContent : "",
            levelBtns: levelHead ? [...levelHead.parentElement.querySelectorAll("button")].map(b => b.textContent) : [],
            zoom: !!stage.querySelector('[data-pnl="zoom-center"]'),
            back: stage.querySelector('[data-pnl="zoom-back"]')
                ? stage.querySelector('[data-pnl="zoom-back"]').textContent : "",
            footer: footer ? footer.textContent : "",
            hint: stage.querySelector('[data-pnl="sankey-hint"]')
                ? stage.querySelector('[data-pnl="sankey-hint"]').textContent : "",
            empty: stage.querySelector('[data-pnl="sankey-empty"]')
                ? stage.querySelector('[data-pnl="sankey-empty"]').textContent : "",
            buttons: stage.querySelectorAll('[data-pnl="head"] button').length,
            rows: stage.querySelectorAll("[data-pnl-row]").length,
            tableRows: [...stage.querySelectorAll("div")].filter(x => x.style.display === "table-row").length,
            treeCards: stage.querySelectorAll("svg > g > g > rect[rx='4']").length,
            bg: stage.querySelector(".pnl-root") ? stage.querySelector(".pnl-root").style.background : "",
        };
    };
    // the reader also lives in the page, so a stage block can call it in one go
    await page.addScriptTag({ content: "window.READ_SK = " + readSankey.toString() + ";" });
    const skNode = (sk, nm) => sk.nodes.find(n => n.name.indexOf(nm) === 0);
    const skCols = (sk) => new Set(sk.nodes.map(n => n.col)).size;
    const numericLevels = (sk) => sk.levelBtns.filter(b => /^\d+$/.test(b)).length;

    await page.evaluate(() => { window.SK_STAGE("sk1", window.SK_UI()); });
    await page.waitForTimeout(200);
    let sk = await page.evaluate(readSankey, "sk1");

    // (h) the KPI root (Net margin) cannot be poured — the flow starts at Net income
    check("the Sankey renders an svg flow with nodes and ribbons",
        sk.svg && sk.nodes.length >= 20 && sk.bands.length >= 20,
        "nodes=" + sk.nodes.length + " bands=" + sk.bands.length);
    check("a KPI root hands the flow to its first value operand (Net income)",
        sk.nodes[0] && sk.nodes[0].name.indexOf("Net income") === 0, sk.nodes[0] && sk.nodes[0].name);
    check("no ratio / KPI node takes part in the flow",
        sk.nodes.every(n => n.name.indexOf("margin") < 0), sk.nodes.map(n => n.name).join(","));

    // (a) columns: one per graph level, root on the right, leaves on the left
    const maxColSk = Math.max(...sk.nodes.map(n => n.col));
    check("column count equals the depth of the flow graph",
        skCols(sk) === numericLevels(sk) + 1 && skCols(sk) === 7,
        "cols=" + skCols(sk) + " levels=" + sk.levelBtns.join(""));
    check("the flow root sits in the rightmost column",
        sk.nodes[0].col === maxColSk, "root col " + sk.nodes[0].col + " / max " + maxColSk);
    check("the revenue leaves sit in the leftmost column",
        ["Pharmaceuticals", "Consumer Health", "Contract manufacturing"]
            .every(nm => skNode(sk, nm) && skNode(sk, nm).col === 0),
        sk.nodes.filter(n => n.col === 0).map(n => n.name).join(","));
    check("the profit strand runs left to right (Gross profit → EBITDA → EBIT → EBT → Net income)",
        ["Gross profit", "EBITDA", "EBIT", "EBT", "Net income"].map(nm => skNode(sk, nm))
            .every((n, i, a) => n && (i === 0 || n.col === a[i - 1].col + 1)),
        ["Gross profit", "EBITDA", "EBIT", "EBT", "Net income"].map(nm => (skNode(sk, nm) || {}).col).join(","));
    check("node bars are slim vertical bars",
        sk.nodes.every(n => n.w >= 10 && n.w <= 14), sk.nodes.map(n => n.w).join(","));
    check("costs branch off in the column of the row they are deducted from",
        skNode(sk, "Cost of goods sold").col === skNode(sk, "Gross profit").col
        && skNode(sk, "Operating expenses").col === skNode(sk, "EBITDA").col
        && skNode(sk, "Income taxes").col === skNode(sk, "Net income").col,
        ["Cost of goods sold", "Operating expenses", "Income taxes"].map(nm => (skNode(sk, nm) || {}).col).join(","));
    check("a cost pours to the right into its own red end nodes",
        skNode(sk, "Research").col === skNode(sk, "Operating expenses").col + 1
        && skNode(sk, "Materials").col === skNode(sk, "Cost of goods sold").col + 1);
    check("within a column the profit strand stays above its costs",
        skNode(sk, "Gross profit").y < skNode(sk, "Cost of goods sold").y
        && skNode(sk, "Net income").y < skNode(sk, "Income taxes").y);

    // (b) ribbons are proportional: the bands of a port add up to the node
    const portOff = [];
    for (const n of sk.nodes) {
        if (n.h <= 6.5) { continue; } // minimum-height bars carry more than their value
        const ins = sk.bands.filter(b => b.tgt === n.i).reduce((a, b) => a + b.w, 0);
        const outs = sk.bands.filter(b => b.src === n.i).reduce((a, b) => a + b.w, 0);
        const tol = 0.6 + n.h * 0.005;
        if (ins > 0 && Math.abs(ins - n.h) > tol) { portOff.push(n.name + " in " + ins.toFixed(1) + "/" + n.h); }
        if (outs > 0 && Math.abs(outs - n.h) > tol) { portOff.push(n.name + " out " + outs.toFixed(1) + "/" + n.h); }
    }
    check("the ribbons of every port add up to the node height", portOff.length === 0, portOff.join("; "));
    const kOf = (nm) => { const n = skNode(sk, nm); return n.h / parseFloat(n.val.split(" (")[0].replace(/[^\d.]/g, "")); };
    check("one common scale: bar height ∝ value across all columns",
        Math.abs(kOf("Net revenue") / kOf("Pharmaceuticals") - 1) < 0.02
        && Math.abs(kOf("Net revenue") / kOf("Operating expenses") - 1) < 0.02
        && Math.abs(kOf("Net revenue") / kOf("Net income") - 1) < 0.02,
        [kOf("Net revenue"), kOf("Pharmaceuticals"), kOf("Operating expenses"), kOf("Net income")]
            .map(v => v.toFixed(4)).join(","));
    const nr = skNode(sk, "Net revenue"); const gp = skNode(sk, "Gross profit"); const cogs = skNode(sk, "Cost of goods sold");
    const nrToGp = sk.bands.filter(b => b.src === nr.i && b.tgt === gp.i).reduce((a, b) => a + b.w, 0);
    const nrToCogs = sk.bands.filter(b => b.src === nr.i && b.tgt === cogs.i).reduce((a, b) => a + b.w, 0);
    check("revenue splits into gross profit and cost of sales by value",
        Math.abs(nrToGp - gp.h) < 0.6 && Math.abs(nrToCogs - cogs.h) < 0.6,
        "→GP " + nrToGp.toFixed(1) + "/" + gp.h + " →COGS " + nrToCogs.toFixed(1) + "/" + cogs.h);
    check("no rest band is needed on the consistent demo P&L",
        sk.bands.every(b => b.kind === "flow"), sk.bands.filter(b => b.kind !== "flow").length + " rest");

    // (c) colour families: costs red, profit strand teal, revenue split gray
    const GOOD = "#0E8585"; const BAD = "#E02B1D"; const GRAY = "#B3B3B3";
    const famIs = (names, fam, fill) => names.map(nm => skNode(sk, nm))
        .filter(n => !n || n.fam !== fam || n.fill !== fill).map(n => n ? n.name + ":" + n.fam + ":" + n.fill : "?");
    let off = famIs(["Cost of goods sold", "Materials", "Operating expenses", "Research", "Income taxes",
        "Depreciation & amort", "Interest expense"], "bad", BAD);
    check("cost nodes carry the bad colour family", off.length === 0, off.join(","));
    off = famIs(["Gross profit", "EBITDA", "EBIT", "EBT", "Net income"], "good", GOOD);
    check("the profit strand carries the good colour family", off.length === 0, off.join(","));
    off = famIs(["Net revenue", "Pharmaceuticals", "Consumer Health", "Contract manufacturing"], "gray", GRAY);
    check("the revenue split stays neutral gray", off.length === 0, off.join(","));
    const bandFam = (s, t) => (sk.bands.find(b => b.src === skNode(sk, s).i && b.tgt === skNode(sk, t).i) || {});
    check("ribbons take the family of where they flow: gray in, teal on, red off",
        bandFam("Pharmaceuticals", "Net revenue").fam === "gray" && bandFam("Net revenue", "Gross profit").fam === "good"
        && bandFam("Net revenue", "Cost of goods sold").fam === "bad"
        && bandFam("Operating expenses", "Research").fam === "bad",
        [bandFam("Pharmaceuticals", "Net revenue").fam, bandFam("Net revenue", "Gross profit").fam,
            bandFam("Net revenue", "Cost of goods sold").fam, bandFam("Operating expenses", "Research").fam].join(","));
    const rgb = (f) => (/rgb\((\d+),(\d+),(\d+)\)/.exec(f || "") || []).slice(1).map(Number);
    const goodBand = rgb(bandFam("Net revenue", "Gross profit").fill);
    check("ribbons are a lightened tint of the node colour",
        goodBand.length === 3 && goodBand[0] > 0x0E && goodBand[1] > 0x85 && goodBand[2] > 0x85 && goodBand[1] < 255,
        bandFam("Net revenue", "Gross profit").fill);

    // (d) labels: name, value and the %-of-revenue bracket, never clipped
    check("every node label reads value (xx.x%)",
        sk.nodes.filter(n => n.val !== "–").every(n => /\(−?\d+(\.\d)?%\)$/.test(n.val)),
        sk.nodes.map(n => n.val).filter(v => !/\(−?\d+(\.\d)?%\)$/.test(v)).join(" | "));
    // 1.13: the financial result is a loss, its share carries the minus
    check("a negative node reads a negative share", sk.nodes.some(n => /^−.*\(−\d/.test(n.val))
        && sk.nodes.every(n => !/\(−/.test(n.val) || /^−/.test(n.val)), sk.nodes.map(n => n.val).join(" | "));
    check("Net revenue is the 100 % basis, Gross profit its share",
        /\(100\.0%\)$/.test(nr.val) && /^1\s?201 \(71\.3%\)$/.test(gp.val), nr.val + " / " + gp.val);
    check("the Sankey clips no label", sk.clipped.length === 0, sk.clipped.join(", "));
    check("no two Sankey labels overlap", sk.overlaps.length === 0, sk.overlaps.slice(0, 6).join(" | "));
    check("a node tooltip names value, share and the Δ against the reference",
        /Gross profit · 1\s?201 .*· 71\.3% · ΔPL /.test(gp.tip), gp.tip);
    check("the Sankey hint line documents clicks, hover and the context menu",
        sk.hint.indexOf("tile view") > 0 && sk.hint.indexOf("Right-click") > 0, sk.hint);
    check("the footer places the flow view outside the IBCS notation",
        sk.footer.indexOf("outside the IBCS notation") > 0, sk.footer);

    // (i) toolbar: view, reference, unit, density and levels — no table groups
    check("the Sankey toolbar keeps view, Δ reference, unit, density and the level buttons",
        ["View", "Δ reference", "Unit", "Density", "Expand to level"].every(gp2 => sk.groups.indexOf(gp2) >= 0),
        sk.groups.join(" | "));
    check("the Sankey toolbar hides presets, periods, options and the card modes",
        ["Column preset", "Periods", "Options", "Cards"].every(gp2 => sk.groups.indexOf(gp2) < 0),
        sk.groups.join(" | "));
    check("the view group offers the fifth button Sankey, active",
        sk.viewBtns.join(",") === "Table,Bars,Waterfall,Tree,Sankey" && sk.activeView === "Sankey",
        sk.viewBtns.join(",") + " active=" + sk.activeView);
    check("the level group carries ⌂ like the tree", sk.levelBtns[0] === "⌂", sk.levelBtns.join(","));

    // (e) a click on a node opens the tile view; back returns into the Sankey
    await page.evaluate(() => {
        const g = [...document.getElementById("sk1").querySelectorAll('[data-pnl="sk-node"]')]
            .find(x => x.getAttribute("data-pnl-id") === "F_EBITDA");
        g.querySelector("[data-sk-bar]").dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    await page.waitForTimeout(250);
    let skz = await page.evaluate(readSankey, "sk1");
    const zTitle = await page.evaluate(() => {
        const t = document.getElementById("sk1").querySelector('[data-pnl="zoom-title"]');
        return t ? t.textContent : "";
    });
    check("a click on a Sankey node opens the tile view of that row",
        skz.zoom && !skz.svg && zTitle.indexOf("EBITDA") === 0, "zoom=" + skz.zoom + " title=" + zTitle);
    check("the back button names the view it returns to",
        skz.back === "← Back to Sankey", skz.back);
    check("the tile view opened from the Sankey hides the view group too",
        skz.groups.indexOf("View") < 0 && skz.groups.indexOf("Δ reference") >= 0, skz.groups.join(" | "));
    check("the tile view opened from the Sankey is the IBCS tile (footer without the flow note)",
        skz.footer.indexOf("outside the IBCS notation") < 0 && skz.footer.indexOf("IBCS") >= 0, skz.footer);
    await page.evaluate(() => {
        document.getElementById("sk1").querySelector('[data-pnl="zoom-back"]').click();
    });
    await page.waitForTimeout(250);
    skz = await page.evaluate(readSankey, "sk1");
    check("back returns into the Sankey (the view stays sankey)",
        skz.svg && !skz.zoom && skz.nodes.length === sk.nodes.length && skz.viewBtns.length === 5,
        "svg=" + skz.svg + " nodes=" + skz.nodes.length);
    // a click on the label opens the tile view as well
    await page.evaluate(() => {
        const g = [...document.getElementById("sk1").querySelectorAll('[data-pnl="sk-node"]')]
            .find(x => x.getAttribute("data-pnl-id") === "L:Net revenue");
        g.querySelector("[data-sk-val]").dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    await page.waitForTimeout(250);
    skz = await page.evaluate(readSankey, "sk1");
    check("a click on a node label opens its tile view too", skz.zoom, "zoom=" + skz.zoom);
    await page.evaluate(() => { document.getElementById("sk1").querySelector('[data-pnl="zoom-back"]').click(); });
    await page.waitForTimeout(200);

    // (f) right click → native context menu with the selection of that node
    const skMenu = await page.evaluate(() => {
        window.__selReset();
        const g = [...document.getElementById("sk1").querySelectorAll('[data-pnl="sk-node"]')]
            .find(x => x.getAttribute("data-pnl-id") === "L:Cost of goods sold");
        const ev = new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 321, clientY: 123 });
        g.querySelector("[data-sk-bar]").dispatchEvent(ev);
        return { log: window.__selLog.slice(), prevented: ev.defaultPrevented,
            exp: PNL_DEMO.levelRows.map((r, i) => [r, i]).filter(p => p[0].levels[0] === "Cost of goods sold").map(p => p[1]) };
    });
    check("a right click on a Sankey node opens the context menu with its selection id",
        skMenu.log.length === 1 && skMenu.log[0].call === "menu" && skMenu.exp.indexOf(skMenu.log[0].idx) >= 0
        && skMenu.log[0].x === 321 && skMenu.prevented === true, JSON.stringify(skMenu.log));

    // hover: the node's own ribbons stay, the others step back; the IBCS detail panel opens
    const hov = await page.evaluate(async () => {
        const st = document.getElementById("sk1");
        const g = [...st.querySelectorAll('[data-pnl="sk-node"]')].find(x => x.getAttribute("data-pnl-id") === "F_GROSSPROFIT");
        const i = g.getAttribute("data-sk-i");
        g.dispatchEvent(new MouseEvent("mouseenter"));
        const bands = [...st.querySelectorAll("[data-sk-band]")];
        const mine = bands.filter(b => b.getAttribute("data-sk-src") === i || b.getAttribute("data-sk-tgt") === i);
        const res = { mine: mine.every(b => b.style.opacity === "1"),
            dimmed: bands.filter(b => mine.indexOf(b) < 0).every(b => b.style.opacity === "0.28") };
        await new Promise(r => setTimeout(r, 400));
        // the hover panel is the absolutely positioned card with the scenario grid
        const panel = [...st.querySelectorAll(".pnl-root > div")].find(d => d.style.position === "absolute"
            && d.style.pointerEvents === "none" && d.textContent.indexOf("Gross profit") === 0);
        res.panel = !!panel;
        g.dispatchEvent(new MouseEvent("mouseleave"));
        res.reset = bands.every(b => b.style.opacity === "");
        res.panelGone = ![...st.querySelectorAll(".pnl-root > div")].some(d => d.style.position === "absolute"
            && d.style.pointerEvents === "none" && d.textContent.indexOf("Gross profit") === 0);
        return res;
    });
    check("hovering a node keeps its ribbons and dims the rest, leaving restores",
        hov.mine && hov.dimmed && hov.reset, JSON.stringify(hov));
    check("hovering a node opens the IBCS detail panel of the row, leaving closes it",
        hov.panel && hov.panelGone, JSON.stringify(hov));

    // (g) level buttons, the chevron (▾/▸) and ⌂ drive the flow
    await step(clickLevel, ["sk1", "2"]);
    let skl = await page.evaluate(readSankey, "sk1");
    check("level 2 leaves Net income with its two operands",
        skl.nodes.length === 3 && skCols(skl) === 2 && skNode(skl, "EBT") && skNode(skl, "Income taxes"),
        skl.nodes.map(n => n.name).join(","));
    await step(clickLevel, ["sk1", "All"]);
    skl = await page.evaluate(readSankey, "sk1");
    check("All opens the whole flow again", skl.nodes.length === sk.nodes.length, "nodes=" + skl.nodes.length);
    const clickSkChev = (args) => {
        const g = [...document.getElementById(args[0]).querySelectorAll('[data-pnl="sk-node"]')]
            .find(x => x.getAttribute("data-pnl-id") === args[1]);
        const c = g ? g.querySelector("[data-sk-chev]") : null;
        if (!c) { return false; }
        c.dispatchEvent(new MouseEvent("click", { bubbles: true, shiftKey: !!args[2] }));
        return true;
    };
    check("a node with a branch carries a ▾ at its label",
        skNode(skl, "Gross profit").chev === "▾" && skNode(skl, "Pharmaceuticals").chev === "",
        skNode(skl, "Gross profit").chev + "/" + skNode(skl, "Pharmaceuticals").chev);
    await step(clickSkChev, ["sk1", "F_GROSSPROFIT"]);
    skl = await page.evaluate(readSankey, "sk1");
    check("▾ folds the branch: revenue and cost of sales leave the flow, the node turns ▸",
        !skNode(skl, "Net revenue") && !skNode(skl, "Cost of goods sold") && skNode(skl, "Gross profit").chev === "▸"
        && !skl.zoom, skl.nodes.map(n => n.name).join(","));
    // the fold state is the tree's own: the tree view shows the same branch folded
    const sharedFold = await page.evaluate(() => {
        const p = (window.__skPersist || []).filter(x => x.id === "sk1").pop();
        const ui = p ? JSON.parse(p.p.merge[0].properties.uiState) : {};
        return { view: ui.view, folded: (ui.treeCollapsed || []).indexOf("F_GROSSPROFIT") >= 0 };
    });
    check("the chevron writes the shared treeCollapsed state (view stays sankey)",
        sharedFold.view === "sankey" && sharedFold.folded, JSON.stringify(sharedFold));
    await step(clickSkChev, ["sk1", "F_GROSSPROFIT"]);
    skl = await page.evaluate(readSankey, "sk1");
    check("▸ opens it again", skNode(skl, "Net revenue") && skNode(skl, "Materials"),
        skl.nodes.map(n => n.name).join(","));
    await step(clickLevel, ["sk1", "1"]);
    await step(clickSkChev, ["sk1", "F_NETINCOME", true]);
    skl = await page.evaluate(readSankey, "sk1");
    check("Shift + ▸ opens the whole limb at once", skl.nodes.length === sk.nodes.length,
        "nodes=" + skl.nodes.length);
    await step(clickLevel, ["sk1", "1"]);
    await step(clickLevel, ["sk1", "⌂"]);
    skl = await page.evaluate(readSankey, "sk1");
    check("⌂ returns to the untouched whole flow", skl.nodes.length === sk.nodes.length,
        "nodes=" + skl.nodes.length);

    // another KPI root named in the format pane: EBITDA margin → EBITDA
    await page.evaluate(() => {
        window.SK_STAGE("sk2", Object.assign(window.SK_UI(), { columns: { treeRoot: "K_EBITDAMARGIN" } }));
    });
    sk = await page.evaluate(readSankey, "sk2");
    check("a KPI root from the format pane flows from its value operand (EBITDA margin → EBITDA)",
        sk.nodes[0] && sk.nodes[0].name === "EBITDA" && sk.nodes.every(n => n.name.indexOf("margin") < 0),
        sk.nodes.map(n => n.name).join(","));
    // the format pane's revenue basis rules the % bracket
    await page.evaluate(() => {
        window.SK_STAGE("sk2b", Object.assign(window.SK_UI(), { columns: { revenueBase: "Gross profit" } }));
    });
    sk = await page.evaluate(readSankey, "sk2b");
    check("columns.revenueBase moves the 100 % basis (Gross profit = 100 %)",
        /\(100\.0%\)$/.test((skNode(sk, "Gross profit") || {}).val || ""), (skNode(sk, "Gross profit") || {}).val);
    // a ratio over ratios only has nothing to pour
    await page.evaluate(() => {
        window.SK_STAGE("sk2c", Object.assign(window.SK_UI(), { columns: { treeRoot: "K_NOSUCHROW" } }));
    });
    sk = await page.evaluate(readSankey, "sk2c");
    check("an unknown pane root falls back to the auto root and still flows",
        sk.svg && sk.nodes[0] && sk.nodes[0].name.indexOf("Net income") === 0, sk.nodes[0] && sk.nodes[0].name);

    // the dimension hierarchy of block 30: Total ← categories ← product lines
    await page.evaluate(() => {
        window.PNL_DIM_STAGE("sk-dim", 1300, 800, { ...window.PNL_DIM_UI, view: "sankey" });
    });
    await page.waitForTimeout(250);
    sk = await page.evaluate(readSankey, "sk-dim");
    check("a plain dimension hierarchy flows too: 13 nodes in three columns",
        sk.nodes.length === 13 && skCols(sk) === 3 && skCols(sk) === numericLevels(sk) + 1,
        "nodes=" + sk.nodes.length + " cols=" + skCols(sk));
    check("the virtual total is the flow root on the right",
        sk.nodes[0].name === "Total" && sk.nodes[0].col === 2, sk.nodes[0].name + "@" + sk.nodes[0].col);
    check("product lines on the left, categories in between",
        ["Rx", "Care", "Lab", "Logistics"].every(nm => skNode(sk, nm) && skNode(sk, nm).col === 0)
        && ["Pharma", "Services"].every(nm => skNode(sk, nm).col === 1));
    check("a revenue-only hierarchy stays entirely neutral gray (nothing is deducted)",
        sk.nodes.every(n => n.fam === "gray" && n.fill === GRAY) && sk.bands.every(b => b.fam === "gray"),
        sk.nodes.map(n => n.name + ":" + n.fam).join(","));
    const dimPort = sk.nodes.filter(n => n.h > 6.5).filter(n => {
        const ins = sk.bands.filter(b => b.tgt === n.i).reduce((a, b) => a + b.w, 0);
        return ins > 0 && Math.abs(ins - n.h) > 0.6 + n.h * 0.005;
    });
    check("hierarchy ribbons add up to their category", dimPort.length === 0, dimPort.map(n => n.name).join(","));
    check("a plain hierarchy reads % of its total root",
        /\(100\.0%\)$/.test(sk.nodes[0].val), sk.nodes[0].val);
    check("the hierarchy Sankey clips and overlaps no label",
        sk.clipped.length === 0 && sk.overlaps.length === 0, sk.clipped.concat(sk.overlaps).slice(0, 5).join(" | "));

    // ---- 34) 1.6: Sankey in dark mode, high contrast, export, German, folded bars
    const looks = await page.evaluate(() => {
        const rs = window.READ_SK;
        const out = {};
        window.SK_STAGE("sk-dark", Object.assign(window.SK_UI(), { style: { appearance: "dark" } }));
        out.dark = rs("sk-dark");
        window.SK_STAGE("sk-hc", window.SK_UI(), 1400, 900, "en-US",
            { palette: { isHighContrast: true, foreground: { value: "#FFFF00" }, background: { value: "#000000" },
                foregroundSelected: { value: "#00FFFF" } } });
        out.hc = rs("sk-hc");
        window.SK_STAGE("sk-exp", window.SK_UI(), 1400, 900, "en-US", { allowInteractions: false });
        out.exp = rs("sk-exp");
        window.SK_STAGE("sk-de", window.SK_UI(), 1400, 900, "de-DE");
        out.de = rs("sk-de");
        const z = document.getElementById("sk-de").querySelector('[data-pnl="sk-node"][data-pnl-id="F_EBIT"]');
        z.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        out.deZoom = rs("sk-de");
        window.SK_STAGE("sk-fold", Object.assign(window.SK_UI(), { toolbar: { foldable: true } }));
        out.fold = rs("sk-fold");
        return out;
    });
    const lum = (c) => { const v = rgb(c); return v.length ? (0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]) / 255 : 1; };
    const dGood = looks.dark.bands.find(b => b.fam === "good");
    check("dark mode: the profit strand and the costs use the dark variance pair",
        looks.dark.nodes.filter(n => n.fam === "good").every(n => n.fill === "#3FB3C2")
        && looks.dark.nodes.filter(n => n.fam === "bad").every(n => n.fill === "#E4635F"),
        looks.dark.nodes.map(n => n.fam + ":" + n.fill).slice(0, 6).join(","));
    check("dark mode: the ribbons sink towards the dark paper instead of glowing white",
        dGood && lum(dGood.fill) < 0.45, dGood && dGood.fill);
    check("dark mode: labels in light ink on the dark paper",
        looks.dark.nodes.filter(n => n.val !== "–").every(n => n.nameFill === "#E0E0E0"),
        looks.dark.nodes.map(n => n.nameFill).slice(0, 4).join(","));
    check("high contrast: profit solid in the foreground colour, costs outlined, the split dashed",
        looks.hc.nodes.filter(n => n.fam === "good").every(n => n.fill === "#FFFF00" && !n.stroke)
        && looks.hc.nodes.filter(n => n.fam === "bad").every(n => n.fill === "#000000" && n.stroke === "#FFFF00" && !n.dash)
        && looks.hc.nodes.filter(n => n.fam === "gray").every(n => n.fill === "#000000" && n.dash === "3,2"),
        looks.hc.nodes.map(n => n.fam + ":" + n.fill + ":" + n.stroke + ":" + n.dash).slice(0, 6).join(","));
    check("high contrast: ribbons carry patterns, not colours (solid · hatch · dots)",
        looks.hc.bands.filter(b => b.fam === "good").every(b => b.pattern === "solid")
        && looks.hc.bands.filter(b => b.fam === "bad").every(b => b.pattern === "hatch" && /^url\(#/.test(b.fill))
        && looks.hc.bands.filter(b => b.fam === "gray").every(b => b.pattern === "dots" && /^url\(#/.test(b.fill)),
        [...new Set(looks.hc.bands.map(b => b.fam + ":" + b.pattern))].join(","));
    check("high contrast: the paper is the host background", looks.hc.bg === "rgb(0, 0, 0)", looks.hc.bg);
    check("export: the Sankey prints without toolbar and without the right-click sentence",
        looks.exp.svg && looks.exp.buttons === 0 && looks.exp.hint.indexOf("Right-click") < 0
        && looks.exp.footer.indexOf("outside the IBCS notation") > 0,
        "svg=" + looks.exp.svg + " buttons=" + looks.exp.buttons + " hint=" + looks.exp.hint);
    check("German: Sankey button, hint and footer are localized",
        looks.de.viewBtns.indexOf("Sankey") === 4 && looks.de.hint.indexOf("Kachel-Ansicht") > 0
        && looks.de.footer.indexOf("außerhalb der IBCS-Notation") > 0,
        looks.de.viewBtns.join(",") + " / " + looks.de.hint);
    check("German: the way back from a tile reads „← Zurück zum Sankey“",
        looks.deZoom.zoom && looks.deZoom.back === "← Zurück zum Sankey", looks.deZoom.back);
    check("folded control bars take the Sankey hint line along (as in the tree)",
        looks.fold.svg && looks.fold.hint === "" && looks.fold.buttons === 1, "hint=" + looks.fold.hint + " buttons=" + looks.fold.buttons);

    // ---- 35) 1.6: the author decides which views are offered
    const offer = await page.evaluate(() => {
        const rs = window.READ_SK;
        const res = {};
        window.__skPersist = [];
        window.SK_STAGE("vo1", { toolbar: { viewSankey: false },
            state: { uiState: JSON.stringify({ view: "table", fit: false }) } }, 1300, 600);
        res.noSankey = rs("vo1");
        window.SK_STAGE("vo2", { toolbar: { viewBars: false, viewWaterfall: false, viewTree: false, viewSankey: false },
            state: { uiState: JSON.stringify({ view: "table", fit: false }) } }, 1300, 600);
        res.onlyTable = rs("vo2");
        window.SK_STAGE("vo3", { toolbar: { viewSankey: false },
            state: { uiState: JSON.stringify({ view: "sankey", treeV: 2, fit: false }) } }, 1300, 600);
        res.fallback = rs("vo3");
        res.fallbackPersists = window.__skPersist.filter(x => x.id === "vo3").length;
        // the author switches the Sankey back on: the stored state is still there
        window.__skVis.vo3.update({ dataViews: [dv({ toolbar: { viewSankey: true },
            state: { uiState: JSON.stringify({ view: "sankey", treeV: 2, fit: false }) } })],
        viewport: { width: 1300, height: 600 }, type: 2 });
        res.back = rs("vo3");
        window.SK_STAGE("vo4", { toolbar: { viewTable: false, viewSankey: false },
            state: { uiState: JSON.stringify({ view: "sankey", treeV: 2, fit: false }) } }, 1300, 600);
        res.fallbackBars = rs("vo4");
        window.SK_STAGE("vo5", { toolbar: { viewTree: false },
            state: { uiState: JSON.stringify({ view: "tree", treeV: 2, treeZoom: "F_EBITDA", fit: false }) } }, 1300, 600);
        res.zoomOff = rs("vo5");
        window.SK_STAGE("vo6", { toolbar: { viewTable: false, viewBars: false, viewWaterfall: false,
            viewTree: false, viewSankey: false },
        state: { uiState: JSON.stringify({ view: "tree", treeV: 2 }) } }, 1300, 600);
        res.allOff = rs("vo6");
        window.SK_STAGE("vo7", { toolbar: { viewTree: false },
            state: { uiState: JSON.stringify({ view: "sankey", treeV: 2, treeZoom: "F_EBITDA", fit: false }) } }, 1300, 600);
        res.zoomSankey = rs("vo7");
        window.SK_STAGE("vo8", { toolbar: { viewTable: false, viewBars: false, viewWaterfall: false, viewTree: false },
            state: { uiState: JSON.stringify({ fit: false }) } }, 1300, 600);
        res.onlySankey = rs("vo8");
        return res;
    });
    check("viewSankey = off removes the Sankey button, the other four stay",
        offer.noSankey.viewBtns.join(",") === "Table,Bars,Waterfall,Tree", offer.noSankey.viewBtns.join(","));
    check("one offered view only: the view group disappears, the table renders",
        offer.onlyTable.groups.indexOf("View") < 0 && offer.onlyTable.viewBtns.length === 0
        && offer.onlyTable.tableRows > 10 && !offer.onlyTable.svg,
        offer.onlyTable.groups.join(" | ") + " rows=" + offer.onlyTable.tableRows);
    check("a persisted Sankey state falls back to the first offered view (table)",
        !offer.fallback.svg && offer.fallback.tableRows > 10
        && offer.fallback.viewBtns.join(",") === "Table,Bars,Waterfall,Tree",
        "svg=" + offer.fallback.svg + " rows=" + offer.fallback.tableRows);
    check("the fallback shows the toolbar of the table, not the one of the switched-off view",
        offer.fallback.groups.indexOf("Column preset") >= 0, offer.fallback.groups.join(" | "));
    check("the fallback is display only: nothing is persisted",
        offer.fallbackPersists === 0, "persists=" + offer.fallbackPersists);
    check("switching the view back on restores the stored Sankey",
        offer.back.svg && offer.back.activeView === "Sankey", "svg=" + offer.back.svg);
    check("the fallback follows the toolbar order (table off → bars)",
        !offer.fallbackBars.svg && offer.fallbackBars.tableRows > 10
        && offer.fallbackBars.viewBtns.join(",") === "Bars,Waterfall,Tree"
        && offer.fallbackBars.activeView === "Bars",
        offer.fallbackBars.viewBtns.join(",") + " active=" + offer.fallbackBars.activeView);
    check("a stored tile view never opens while its carrier view is switched off",
        !offer.zoomOff.zoom && offer.zoomOff.tableRows > 10 && offer.zoomOff.treeCards === 0,
        "zoom=" + offer.zoomOff.zoom + " rows=" + offer.zoomOff.tableRows);
    check("…but opens from the Sankey, its other carrier, with the way back to the Sankey",
        offer.zoomSankey.zoom && offer.zoomSankey.back === "← Back to Sankey", offer.zoomSankey.back);
    check("every view switched off still leaves the table on screen",
        offer.allOff.tableRows > 10 && offer.allOff.viewBtns.length === 0,
        "rows=" + offer.allOff.tableRows);
    check("only the Sankey offered: a fresh report opens in it, without a view group",
        offer.onlySankey.svg && offer.onlySankey.viewBtns.length === 0 && offer.onlySankey.groups.indexOf("View") < 0,
        "svg=" + offer.onlySankey.svg + " groups=" + offer.onlySankey.groups.join(" | "));

    // ---- 1.7 ⚡ "only exceptions" in the tree and the Sankey ----------------------
    const exc = await page.evaluate(() => {
        const EXC = { exceptions: { enabled: true, thresholdPct: 8, reference: "py" } };
        const ui = (view) => ({ state: { uiState: JSON.stringify({ view, treeV: 2, ref: "pl" }) } });
        const out = {};
        const cards = (id) => [...document.querySelectorAll(`#${id} g[data-pnl-exc]`)].map(g => ({
            exc: g.getAttribute("data-pnl-exc"), op: g.getAttribute("opacity"),
            fills: [...g.querySelectorAll("rect, text")].map(e => e.getAttribute("fill")).filter(Boolean) }));
        window.SK_STAGE("ex-t0", ui("tree"), 1300, 800);
        out.t0 = { marked: document.querySelectorAll("#ex-t0 [data-pnl-exc]").length,
            dim: document.querySelectorAll("#ex-t0 g[opacity]").length };
        window.SK_STAGE("ex-t1", { ...ui("tree"), ...EXC }, 1300, 800);
        out.t1 = cards("ex-t1");
        out.t1note = (document.querySelector('#ex-t1 [data-pnl="exc-note"]') || {}).textContent || "";
        const sk = (id) => ({
            nodes: [...document.querySelectorAll(`#${id} g[data-pnl="sk-node"]`)].map(g => ({ fam: g.getAttribute("data-sk-fam"),
                exc: g.getAttribute("data-sk-exc"), tone: g.getAttribute("data-sk-tone"),
                fill: g.querySelector("[data-sk-bar]").getAttribute("fill"), dash: g.querySelector("[data-sk-bar]").getAttribute("stroke-dasharray") })),
            bands: [...document.querySelectorAll(`#${id} [data-sk-band="flow"]`)].map(p => ({ fam: p.getAttribute("data-sk-fam"),
                exc: p.getAttribute("data-sk-exc"), tone: p.getAttribute("data-sk-tone"), fill: p.getAttribute("fill"),
                pat: p.getAttribute("data-sk-pattern"), dash: p.getAttribute("stroke-dasharray") })),
        });
        window.SK_STAGE("ex-s0", ui("sankey"), 1300, 800);
        out.s0 = sk("ex-s0");
        window.SK_STAGE("ex-s1", { ...ui("sankey"), ...EXC }, 1300, 800);
        out.s1 = sk("ex-s1");
        window.SK_STAGE("ex-s2", { ...ui("sankey"), ...EXC }, 1300, 800, "en-US", { palette: { isHighContrast: true,
            foreground: { value: "#FFFF00" }, background: { value: "#000000" }, foregroundSelected: { value: "#00FFFF" } } });
        out.s2 = sk("ex-s2");
        return out;
    });
    {
        const q = exc.t1.filter(c => c.exc === "0"); const x = exc.t1.filter(c => c.exc === "1");
        const GOOD = "#0E8585"; const BAD = "#E02B1D";
        check("⚡ tree off: no card carries an exception mark or a dimming (renders as before)",
            exc.t0.marked === 0 && exc.t0.dim === 0, JSON.stringify(exc.t0));
        check("⚡ tree: non-exception cards are dimmed and carry no variance colour; exceptions keep theirs",
            q.length > 0 && x.length > 0 && q.every(c => c.op === "0.5" && !c.fills.some(f => f === GOOD || f === BAD))
            && x.every(c => c.op == null) && x.some(c => c.fills.some(f => f === GOOD || f === BAD)),
            `${q.length} grey / ${x.length} colour`);
        check("⚡ tree: the footer note names the fixed reference", /≥ 8 % vs PY$/.test(exc.t1note), exc.t1note);
        const n1 = exc.s1.nodes; const b1 = exc.s1.bands;
        check("⚡ Sankey off: no exception marks, the families as before",
            exc.s0.nodes.every(n => n.exc == null) && exc.s0.bands.every(b => b.exc == null));
        check("⚡ Sankey: the families stay recorded (data-sk-fam), the colour follows the exception tone",
            JSON.stringify(n1.map(n => n.fam)) === JSON.stringify(exc.s0.nodes.map(n => n.fam)), "");
        check("⚡ Sankey nodes: exceptions in the variance colour of their Δ, the rest grey",
            n1.some(n => n.tone === "good") && n1.some(n => n.tone === "gray")
            && n1.every(n => (n.tone === "good" ? n.fill === GOOD : n.tone === "bad" ? n.fill === BAD : n.fill === "#B3B3B3")
                && (n.exc === "0") === (n.tone === "gray")), JSON.stringify(n1.map(n => n.tone)));
        const fillsOf = (t) => [...new Set(b1.filter(b => b.tone === t).map(b => b.fill))];
        check("⚡ Sankey streams: exception bands coloured, every other band one grey tint",
            b1.some(b => b.exc === "1") && b1.some(b => b.exc === "0") && fillsOf("gray").length === 1
            && !fillsOf("good").includes(fillsOf("gray")[0]) && !fillsOf("bad").includes(fillsOf("gray")[0]),
            JSON.stringify([fillsOf("good"), fillsOf("bad"), fillsOf("gray")]));
        const n2 = exc.s2.nodes; const b2 = exc.s2.bands;
        check("⚡ Sankey high contrast: non-exceptions dashed without pattern (bands and bars)",
            b2.filter(b => b.exc === "0").length > 0 && b2.filter(b => b.exc === "0").every(b => b.pat === "none" && b.dash)
            && n2.filter(n => n.exc === "0").every(n => n.dash === "2,2") && b2.filter(b => b.exc === "1").every(b => b.pat !== "none"));
    }

    // ---- 1.7 polish: ⚡ mode "hide" in the tree and the Sankey ------------------------
    // tree: the quiet branches of a card fold into ONE grey "+n" card, every exception
    // and its path to the root stay; Sankey: quiet streams bundled into one grey band
    // per node and side ("other (n)"), a lone quiet stream becomes an end node — the
    // ports still add up, the scale stays one, the exceptions stay coloured
    const hid = await page.evaluate(() => {
        const EXC = (mode, pct) => ({ exceptions: { enabled: true, thresholdPct: pct, reference: "py", mode } });
        const ui = (view) => ({ state: { uiState: JSON.stringify({ view, treeV: 2, ref: "pl" }) } });
        const out = {};
        const ctxIds = (id) => {
            const v = window.__skVis[id];
            const cards = v.treeCtx.cards;
            const parent = new Map();
            for (const c of cards) { for (const k of c.children) { parent.set(k, c); } }
            const exc = cards.filter(c => !c.rest && v.excOf(c.node) === true);
            // the path from the root to every exception: every ancestor is a card on screen
            const pathOk = exc.every(c => { let x = c; for (let i = 0; i < 40 && parent.has(x); i++) { x = parent.get(x); } return x === v.treeCtx.rootCard; });
            return { exc: exc.map(c => c.node.row.id).sort(), pathOk, rests: cards.filter(c => c.rest).map(c => c.rest.length),
                restsPerParent: cards.map(c => c.children.filter(k => k.rest).length), n: cards.length };
        };
        window.SK_STAGE("hd-t1", { ...ui("tree"), ...EXC("gray", 8) }, 1300, 800);
        window.SK_STAGE("hd-t2", { ...ui("tree"), ...EXC("hide", 8) }, 1300, 800);
        out.t1 = ctxIds("hd-t1"); out.t2 = ctxIds("hd-t2");
        const t2 = document.getElementById("hd-t2");
        out.t2dom = [...t2.querySelectorAll('[data-pnl="tree-rest"]')].map(g => ({ n: +g.getAttribute("data-pnl-rest"),
            t: g.querySelector("text").textContent, tip: g.querySelector("title").textContent, dash: g.querySelector("rect").getAttribute("stroke-dasharray") }));
        out.t2note = (t2.querySelector('[data-pnl="exc-note"]') || {}).textContent || "";
        window.SK_STAGE("hd-s1", { ...ui("sankey"), ...EXC("gray", 10) }, 1300, 800);
        window.SK_STAGE("hd-s2", { ...ui("sankey"), ...EXC("hide", 10) }, 1300, 800);
        // 1.8.4 ⚡ reads the printed Δ% (one decimal): at 5 % a stream of +4.96 % now counts as an
        // exception and the last pair of quiet siblings breaks up; 6 % keeps a bundle to test
        window.SK_STAGE("hd-s3", { ...ui("sankey"), ...EXC("hide", 6) }, 1300, 800);
        out.s1 = window.READ_SK("hd-s1"); out.s2 = window.READ_SK("hd-s2"); out.s3 = window.READ_SK("hd-s3");
        const excIds = (id) => [...document.querySelectorAll(`#${id} g[data-pnl="sk-node"][data-sk-exc="1"]`)].map(g => g.getAttribute("data-pnl-id")).sort();
        out.s1exc = excIds("hd-s1"); out.s2exc = excIds("hd-s2"); out.s3exc = excIds("hd-s3");
        out.s3rest = [...document.querySelectorAll('#hd-s3 g[data-sk-rest]')].map(g => ({ n: +g.getAttribute("data-sk-rest"),
            exc: g.getAttribute("data-sk-exc"), name: g.querySelector("[data-sk-name]") ? g.querySelector("[data-sk-name]").textContent : "" }));
        out.s2note = (document.querySelector('#hd-s2 [data-pnl="exc-note"]') || {}).textContent || "";
        out.s3note = (document.querySelector('#hd-s3 [data-pnl="exc-note"]') || {}).textContent || "";
        // a click on a bundled band opens no tile view
        const rg = document.querySelector('#hd-s3 g[data-sk-rest]');
        if (rg) { rg.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
        out.s3zoom = window.__skVis["hd-s3"].ui.treeZoom;
        // grey mode = 1.7 behaviour: no rest anywhere, no count in the note
        out.s1rest = document.querySelectorAll("#hd-s1 [data-sk-rest], #hd-t1 [data-pnl=tree-rest]").length;
        return out;
    });
    {
        const ports = (sk) => {
            const off = [];
            for (const n of sk.nodes) {
                if (n.h <= 6.5) { continue; }
                const ins = sk.bands.filter(b => b.tgt === n.i).reduce((a, b) => a + b.w, 0);
                const outs = sk.bands.filter(b => b.src === n.i).reduce((a, b) => a + b.w, 0);
                const tol = 0.6 + n.h * 0.005;
                if (ins > 0 && Math.abs(ins - n.h) > tol) { off.push(n.name + " in"); }
                if (outs > 0 && Math.abs(outs - n.h) > tol) { off.push(n.name + " out"); }
            }
            return off;
        };
        check("⚡ hide, tree: the quiet branches of a card fold into ONE grey dashed “+n” card (names in the tooltip)",
            hid.t2dom.length > 0 && hid.t2dom.every(r => /^\+\d+ other$/.test(r.t) && r.dash === "3,2" && /^Below the threshold, combined: /.test(r.tip))
            && hid.t2.restsPerParent.every(n => n <= 1) && hid.t2.n < hid.t1.n, JSON.stringify(hid.t2dom.slice(0, 3)));
        check("⚡ hide, tree: every exception card stays, with its whole path to the root",
            JSON.stringify(hid.t2.exc) === JSON.stringify(hid.t1.exc) && hid.t2.exc.length > 0 && hid.t2.pathOk, JSON.stringify([hid.t1.exc, hid.t2.exc]));
        const nFold = Number((hid.t2note.match(/(\d+) nodes? below the threshold folded/) || [])[1] || 0);
        check("⚡ hide, tree: the footer counts the folded nodes (= Σ “+n”)",
            nFold > 0 && nFold === hid.t2.rests.reduce((a, b) => a + b, 0), hid.t2note);
        check("⚡ grey mode: no rest card, no rest band (the 1.7 picture)", hid.s1rest === 0);
        check("⚡ hide, Sankey: fewer nodes, the exception streams stay coloured (same set as grey)",
            hid.s2.nodes.length < hid.s1.nodes.length && JSON.stringify(hid.s2exc) === JSON.stringify(hid.s1exc) && hid.s2exc.length > 0,
            `${hid.s1.nodes.length}→${hid.s2.nodes.length} ${hid.s1exc} / ${hid.s2exc}`);
        check("⚡ hide, Sankey: quiet siblings bundle into one grey band “other (n)”, never an exception, no tile view on click",
            hid.s3rest.length > 0 && hid.s3rest.every(r => r.n >= 2 && r.exc === "0" && /other \(\d+\)/.test(r.name)) && hid.s3zoom == null
            && hid.s3exc.length > 0, JSON.stringify(hid.s3rest));
        check("⚡ hide, Sankey: the ribbons of every port still add up to the node height",
            ports(hid.s2).length === 0 && ports(hid.s3).length === 0, ports(hid.s2).concat(ports(hid.s3)).join("; "));
        check("⚡ hide, Sankey: the footer counts the bundled streams",
            /\d+ streams below the threshold bundled/.test(hid.s2note) && /\d+ streams below the threshold bundled/.test(hid.s3note), hid.s2note + " | " + hid.s3note);
        const pct = (sk, nm) => { const n = sk.nodes.find(x => x.name.indexOf(nm) === 0); return n ? n.val : ""; };
        check("⚡ hide, Sankey: the percentages keep their basis (Net revenue) when the revenue side folds away",
            pct(hid.s2, "Net income") !== "" && pct(hid.s2, "Net income") === pct(hid.s1, "Net income"), pct(hid.s2, "Net income") + " / " + pct(hid.s1, "Net income"));
    }

    // ---- 1.7 cross-highlight (supportsHighlight): another visual marks a part of the data.
    // The host then sends the unfiltered query plus `highlights` per measure column. Simulated
    // selection over the Pharma demo: every account at a share of 25–57 % (by account code),
    // contract manufacturing (4020…10) not in the selection at all (highlights null).
    const hl = await page.evaluate(() => {
        const rs = window.READ_SK;
        const share = (acc) => { const h = [...String(acc)].reduce((a, c) => a + c.charCodeAt(0), 0); return 0.25 + (h % 5) * 0.08; };
        const HL = (d) => {
            const acc = d.categorical.categories.find(c => c.source.roles.account).values;
            for (const v of d.categorical.values) {
                v.highlights = v.values.map((x, i) => x == null || /2010$/.test(String(acc[i])) ? null
                    : Math.round(x * share(acc[i]) * 10) / 10);
            }
            return d;
        };
        // the same selection as a FILTER delivers it: the marked numbers as the values, and the
        // data rows without any marked value are not in the query at all (structure rows without
        // any value — formulas, margins — stay, as they do in the unfiltered query)
        const AS_FILTER = (d) => {
            HL(d);
            const vals = d.categorical.values; const n = vals[0].values.length; const keep = [];
            for (let i = 0; i < n; i++) {
                if (vals.some(v => v.highlights[i] != null) || !vals.some(v => v.values[i] != null)) { keep.push(i); }
            }
            for (const c of d.categorical.categories) { c.values = keep.map(i => c.values[i]); }
            for (const v of vals) { v.values = keep.map(i => v.highlights[i]); delete v.highlights; }
            return d;
        };
        const HC = { palette: { isHighContrast: true, foreground: { value: "#FFFF00" }, background: { value: "#000000" },
            foregroundSelected: { value: "#00FFFF" } } };
        const uiOf = (view, extra) => ({ titleBlock: { measureLine: "hl" },
            state: { uiState: JSON.stringify(Object.assign({ view, treeV: 2, ref: "pl" }, extra || {})) } });
        const vis = {};
        const stage = (id, objects, how, w, h, locale, opts) => {
            const d = document.createElement("div");
            d.className = "stage"; d.id = id; d.style.cssText = `width:${w || 1300}px;height:${h || 800}px;`;
            document.body.appendChild(d);
            const v = new PnlByDatenWG.Visual({ element: d, host: makeHost(locale || "en-US", opts) });
            const data = how === "hl" ? HL(dv(objects)) : how === "filter" ? AS_FILTER(dv(objects)) : dv(objects);
            v.update({ dataViews: [data], viewport: { width: w || 1300, height: h || 800 }, type: 2 });
            vis[id] = { v, objects, w: w || 1300, h: h || 800 };
            return d;
        };
        const reupdate = (id, how) => {
            const s = vis[id];
            const data = how === "hl" ? HL(dv(s.objects)) : how === "filter" ? AS_FILTER(dv(s.objects)) : dv(s.objects);
            s.v.update({ dataViews: [data], viewport: { width: s.w, height: s.h }, type: 2 });
        };
        const sk = (id) => {
            const st = document.getElementById(id);
            const r = rs(id);
            r.ctx = [...st.querySelectorAll('[data-sk-band][data-sk-hl="ctx"]')].length;
            r.parts = [...st.querySelectorAll('[data-sk-hl="part"]')].map(p => ({
                src: p.hasAttribute("data-sk-src") ? +p.getAttribute("data-sk-src") : null,
                tgt: p.hasAttribute("data-sk-tgt") ? +p.getAttribute("data-sk-tgt") : null,
                w: +p.getAttribute("data-sk-hlw"), fill: p.getAttribute("fill"), pattern: p.getAttribute("data-sk-pattern"),
                tone: p.getAttribute("data-sk-tone") }));
            r.inner = [...st.querySelectorAll('[data-pnl="sk-node"]')].map(g => {
                const ib = g.querySelector("[data-sk-hlbar]");
                return { i: +g.getAttribute("data-sk-i"), id: g.getAttribute("data-pnl-id"), share: g.getAttribute("data-sk-share"),
                    exc: g.getAttribute("data-sk-exc"),
                    h: ib ? +ib.getAttribute("height") : 0, y: ib ? +ib.getAttribute("y") : null, fill: ib ? ib.getAttribute("fill") : "",
                    pattern: ib ? ib.getAttribute("data-sk-pattern") : null };
            });
            r.note = (st.querySelector('[data-pnl="hl-note"]') || {}).textContent || "";
            return r;
        };
        const out = {};
        // the share the Sankey must show at Net revenue (YTD = all six months here)
        const rows = window.PNL_DEMO.levelRows;
        let fullRev = 0; let markRev = 0;
        rows.forEach(r => {
            if (r.levels[0] !== "Net revenue" || r.values.ac == null) { return; }
            fullRev += r.values.ac;
            if (!/2010$/.test(String(r.account))) { markRev += Math.round(r.values.ac * share(r.account) * 10) / 10; }
        });
        out.expRevShare = markRev / fullRev;
        stage("hl-s0", uiOf("sankey"), "none");
        out.s0 = sk("hl-s0");
        out.s0html = document.getElementById("hl-s0").innerHTML;
        reupdate("hl-s0", "hl");
        out.s1 = sk("hl-s0");
        reupdate("hl-s0", "none");
        out.back = document.getElementById("hl-s0").innerHTML;
        stage("hl-s2", uiOf("sankey"), "hl", 1300, 800, "en-US", HC);
        out.hc = sk("hl-s2");
        stage("hl-s3", Object.assign(uiOf("sankey"), { style: { appearance: "dark" } }), "hl");
        out.dark = sk("hl-s3");
        stage("hl-s4", uiOf("sankey"), "hl", 1300, 800, "de-DE");
        out.de = sk("hl-s4");
        stage("hl-s5", uiOf("sankey"), "hl", 1300, 800, "en-US", { allowInteractions: false });
        out.exp = sk("hl-s5");
        // ⚡ on the marked numbers: the same flags as the selection applied as a filter
        const EXC = { exceptions: { enabled: true, thresholdPct: 8, reference: "py" } };
        stage("hl-x1", Object.assign(uiOf("sankey"), EXC), "hl");
        stage("hl-x2", Object.assign(uiOf("sankey"), EXC), "filter");
        out.excHl = sk("hl-x1").inner.map(n => n.id + ":" + n.exc);
        out.excFilter = sk("hl-x2").nodes.map(n => n.id + ":" + document.querySelector(`#hl-x2 [data-sk-i="${n.i}"]`).getAttribute("data-sk-exc"));
        // the tree: share strips on every value card, the whole in grey on compact cards
        const cardsOf = (id) => [...document.querySelectorAll(`#${id} svg > g > g`)].filter(g => g.querySelector("rect[rx='4']")).map(g => ({
            strip: g.querySelector('[data-pnl="tree-hl"]') ? +g.querySelector('[data-pnl="tree-hl"]').getAttribute("data-hl-share") : null,
            fillW: g.querySelector("[data-hl-fill]") ? +g.querySelector("[data-hl-fill]").getAttribute("width") : 0,
            trackW: g.querySelector('[data-pnl="tree-hl"] rect') ? +g.querySelector('[data-pnl="tree-hl"] rect').getAttribute("width") : 0,
            of: g.querySelector('[data-pnl="tree-hl-of"]') ? g.querySelector('[data-pnl="tree-hl-of"]').textContent : "",
            tip: g.querySelector('[data-pnl="tree-hl"] title') ? g.querySelector('[data-pnl="tree-hl"] title').textContent : "",
            exc: g.getAttribute("data-pnl-exc") }));
        // polish: the tree reads a foreign selection exactly like a filter — no strips, no „of“, no note
        const norm = (h) => h.replace(/(id="|url\(#|href="#)pnl[^")]*/g, "$1pnl");
        stage("hl-t0", uiOf("tree"), "none", 1300, 800);
        out.t0html = document.getElementById("hl-t0").innerHTML;
        reupdate("hl-t0", "hl");
        out.t1 = cardsOf("hl-t0");
        out.t1html = norm(document.getElementById("hl-t0").innerHTML);
        out.t1note = (document.querySelector('#hl-t0 [data-pnl="hl-note"]') || {}).textContent || "";
        stage("hl-tf", uiOf("tree"), "filter", 1300, 800);
        out.tfhtml = norm(document.getElementById("hl-tf").innerHTML);
        // Sankey → Table → Sankey on the same data: the views swap their model, the way back is the same picture
        reupdate("hl-t0", "none");
        out.tback = document.getElementById("hl-t0").innerHTML;
        stage("hl-tx1", Object.assign(uiOf("tree"), EXC), "hl");
        stage("hl-tx2", Object.assign(uiOf("tree"), EXC), "filter");
        out.texcHl = cardsOf("hl-tx1").map(c => c.exc);
        out.texcFilter = cardsOf("hl-tx2").map(c => c.exc);
        // the tile view opened from the Sankey: like a filter as well
        stage("hl-z", uiOf("sankey", { treeZoom: "F_EBIT" }), "hl");
        stage("hl-zf", uiOf("sankey", { treeZoom: "F_EBIT" }), "filter");
        out.zoom = { tile: !!document.querySelector('#hl-z [data-pnl="zoom-center"]'),
            note: (document.querySelector('#hl-z [data-pnl="hl-note"]') || {}).textContent || "",
            same: norm(document.getElementById("hl-z").innerHTML) === norm(document.getElementById("hl-zf").innerHTML) };
        // one visual, same marked data: Sankey (whole + marked) → table (filter) → Sankey again
        stage("hl-sw", uiOf("sankey"), "hl");
        const swBtn = (t) => [...document.querySelectorAll('#hl-sw [data-pnl="head"] button')].find(b => b.textContent === t);
        const sk1 = norm(document.getElementById("hl-sw").innerHTML);
        swBtn("Table").click();
        out.swTable = { note: (document.querySelector('#hl-sw [data-pnl="hl-note"]') || {}).textContent || "",
            cm: [...document.querySelectorAll("#hl-sw [data-pnl-row]")].some(r => /2010$/.test(r.getAttribute("data-pnl-row"))) };
        swBtn("Sankey").click();
        out.swBack = norm(document.getElementById("hl-sw").innerHTML) === sk1;
        // 1.8.2 the Sankey pair is built on demand: marked data arriving in the table,
        // then a toolbar switch to the Sankey (a render without update) still draws the
        // inner ribbons, exactly like a Sankey that received the marked data itself
        stage("hl-ts", uiOf("table"), "hl");
        const tsBtn = (t) => [...document.querySelectorAll('#hl-ts [data-pnl="head"] button')].find(b => b.textContent === t);
        tsBtn("Sankey").click();
        out.lazy = { parts: sk("hl-ts").parts.length };
        return out;
    });
    check("highlight: table first, then the Sankey by toolbar click: the pair is built on demand (inner ribbons as in a direct Sankey)",
        hl.lazy.parts > 10 && hl.lazy.parts === hl.s1.parts.length, JSON.stringify(hl.lazy) + " vs " + hl.s1.parts.length);
    {
        const s0 = hl.s0; const s1 = hl.s1;
        check("highlight: without highlights the Sankey carries no highlight mark at all",
            s0.ctx === 0 && s0.parts.length === 0 && s0.inner.every(n => n.share == null && n.h === 0) && s0.note === "",
            `ctx=${s0.ctx} parts=${s0.parts.length}`);
        check("highlight: the whole keeps its size — every node bar at the same place and height as without highlights",
            s1.nodes.length === s0.nodes.length && s1.nodes.every((n, i) => n.id === s0.nodes[i].id
                && Math.abs(n.x - s0.nodes[i].x) < 0.01 && Math.abs(n.y - s0.nodes[i].y) < 0.01 && Math.abs(n.h - s0.nodes[i].h) < 0.01),
            s1.nodes.length + " vs " + s0.nodes.length);
        check("highlight: every ribbon of the whole becomes grey context (data-sk-hl = ctx), one grey for all",
            s1.ctx === s1.bands.length && s1.bands.length > 10 && new Set(s1.bands.map(b => b.fill)).size === 1,
            `ctx=${s1.ctx}/${s1.bands.length} fills=${[...new Set(s1.bands.map(b => b.fill))].join(",")}`);
        const bandW = new Map(s1.bands.map(b => [b.src + ">" + b.tgt, b.w]));
        check("highlight: marked inner ribbons run inside their ribbon (never wider)",
            s1.parts.length > 10 && s1.parts.every(p => p.w <= (bandW.get(p.src + ">" + p.tgt) ?? 0) + 0.01),
            s1.parts.filter(p => p.w > (bandW.get(p.src + ">" + p.tgt) ?? 0) + 0.01).map(p => p.src + ">" + p.tgt).join(","));
        check("highlight: inner ribbons in the flow's colours (profit / cost), not in the grey of the whole",
            s1.parts.some(p => p.tone === "good") && s1.parts.some(p => p.tone === "bad")
            && s1.parts.every(p => p.fill !== s1.bands[0].fill), [...new Set(s1.parts.map(p => p.tone))].join(","));
        const rev = s1.inner.find(n => n.id === "L:Net revenue");
        const revNode = s1.nodes.find(n => n.id === "L:Net revenue");
        check("highlight: the node share is the marked part of the whole (Net revenue)",
            rev && Math.abs(+rev.share - hl.expRevShare) < 1e-3 && Math.abs(rev.h - revNode.h * hl.expRevShare) < 0.05
            && Math.abs(rev.y - revNode.y) < 0.01, rev && `${rev.share} vs ${hl.expRevShare.toFixed(4)}`);
        // the port of Net revenue: what its marked ribbons send = its marked bar (marked GP + marked COGS)
        const out1 = s1.parts.filter(p => p.src === revNode.i).reduce((a, p) => a + p.w, 0);
        check("highlight: the marked ribbons of a port add up to the marked bar (stacked matching on the marked part)",
            Math.abs(out1 - rev.h) < 0.6, `${out1.toFixed(2)} vs ${rev.h.toFixed(2)}`);
        const cm = s1.nodes.find(n => n.name.indexOf("Contract manufacturing") === 0);
        const cmIn = s1.inner.find(n => n.id === cm.id);
        check("highlight: a row outside the selection keeps its grey whole, no inner bar, label „– of …“",
            cmIn.h === 0 && +cmIn.share === 0 && /^– of /.test(cm.val), cm.val);
        check("highlight: the labels read „marked of whole“",
            /^\S+ of \S+$/.test(revNode.val.replace(/ | /g, "")), revNode.val);
        check("highlight: the tooltip names the marked part and its share",
            /Marked .+ of .+ \(\d+(\.\d)?%\)/.test(revNode.tip), revNode.tip);
        check("highlight: the hint line explains the inside, the footer note the selection (with the whole of Net revenue)",
            /coloured inside ∝ the marked part/.test(s1.hint) && /Marked selection from another visual/.test(s1.note)
            && /Net revenue .+ of .+ in total \(\d/.test(s1.note) && /coloured = marked part, grey = total/.test(s1.note),
            s1.hint.slice(0, 80) + " | " + s1.note);
        check("highlight: the way back — the same visual without highlights renders byte-identical to before",
            hl.back === hl.s0html, "diff at " + [...hl.back].findIndex((c, i) => c !== hl.s0html[i]));
        const hc = hl.hc;
        check("highlight · high contrast: the whole dashed without pattern, the marked part as pattern (solid · hatch · dots)",
            hc.bands.every(b => b.pattern === "none") && hc.parts.length > 0
            && hc.parts.every(p => p.pattern === (p.tone === "good" ? "solid" : p.tone === "bad" ? "hatch" : "dots"))
            && hc.parts.filter(p => p.pattern !== "solid").every(p => /^url\(#/.test(p.fill))
            && hc.inner.filter(n => n.h > 0).every(n => n.pattern != null),
            [...new Set(hc.parts.map(p => p.tone + ":" + p.pattern))].join(","));
        const dk = hl.dark;
        check("highlight · dark mode: the grey whole sinks into the dark paper, the marked part stays apart",
            dk.bands.length > 0 && lum(dk.bands[0].fill) < 0.45 && dk.parts.every(p => p.fill !== dk.bands[0].fill),
            dk.bands[0] && dk.bands[0].fill);
        check("highlight · German: labels „von“, footer and hint localized",
            /von/.test(hl.de.nodes[0].val) && /Markierte Auswahl aus einem anderen Visual/.test(hl.de.note)
            && /farbige Innenteil/.test(hl.de.hint), hl.de.nodes[0].val + " | " + hl.de.note.slice(0, 60));
        check("highlight · export: the marked flow prints with its footer note, without toolbar",
            hl.exp.svg && hl.exp.buttons === 0 && hl.exp.parts.length > 0 && /Marked selection/.test(hl.exp.note));
        // (the filtered Sankey has no node for a row outside the selection — compare the common ones)
        const fIds = new Set(hl.excFilter.map(x => x.split(":")[0]));
        const excCommon = hl.excHl.filter(x => fIds.has(x.split(":")[0]));
        check("highlight · ⚡: the exception flags of the marked part equal the flags of the same selection as a filter",
            JSON.stringify(excCommon) === JSON.stringify(hl.excFilter) && excCommon.some(x => /:1$/.test(x)) && excCommon.some(x => /:0$/.test(x)),
            excCommon.join(",") + " vs " + hl.excFilter.join(","));
        // tree and tile view: like a filter (owner: "Cross-Highlight maximal im Sankey, sonst raus — nur Filter")
        check("highlight · tree: renders byte-identical to the same selection as a filter (no strip, no „of“, no note)",
            hl.t1html === hl.tfhtml && hl.t1.every(c => c.strip == null && c.of === "") && hl.t1note === "",
            "diff at " + [...hl.t1html].findIndex((c, i) => c !== hl.tfhtml[i]));
        check("highlight · tree: the way back without highlights renders byte-identical to before",
            hl.tback === hl.t0html);
        check("highlight · tree ⚡: card exception flags equal the filter of the same selection",
            JSON.stringify(hl.texcHl) === JSON.stringify(hl.texcFilter) && hl.texcHl.includes("0") && hl.texcHl.includes("1"),
            hl.texcHl.join("") + " vs " + hl.texcFilter.join(""));
        check("highlight · tile view from the Sankey: opens like a filter — byte-identical, no note",
            hl.zoom.tile && hl.zoom.note === "" && hl.zoom.same, JSON.stringify(hl.zoom));
        check("highlight · one visual: Sankey → table switches to the filter picture (row outside gone, no note) and back",
            hl.swTable.note === "" && !hl.swTable.cm && hl.swBack, JSON.stringify(hl.swTable) + " back " + hl.swBack);
    }

    // ---- 1.8.4 numbers follow a language switch of the host at runtime (until 1.8.3 the locale was
    // read once in the constructor: after a switch to de-DE the texts were German, the numbers English)
    {
        const roi = await page.evaluate(() => {
            const objects = { titleBlock: { measureLine: "ROI-Baum" }, toolbar: { show: false }, hierarchy: { defaultLevel: 0 },
                numbers: { pctDecimals: 2 }, columns: { treeCard: "months", treeStatus: false, treeLevel: 0, treeAllLabels: true },
                state: { uiState: JSON.stringify({ view: "tree", treeV: 2 }) } };
            // from: the locale at construction (and first update), loc: the locale of the measured update
            const mk = (id, from, loc) => {
                const d = document.createElement("div");
                d.className = "stage"; d.id = id; d.style.cssText = "width:1300px;height:720px;";
                document.body.appendChild(d);
                const host = makeHost(from);
                const v = new PnlByDatenWG.Visual({ element: d, host });
                const up = () => v.update({ dataViews: [dvRows(MEGA_DEMO.roi(), objects)], viewport: { width: 1300, height: 720 }, type: 2 });
                up();
                if (loc !== from) { host.locale = loc; up(); }
                // every number on the cards: values, Δ, %, factor (column labels, head values, tooltips of the triangles)
                const nums = [...d.querySelectorAll("svg text, svg title")].map(t => t.textContent).filter(t => /\d[.,]\d/.test(t));
                d.remove();
                return nums;
            };
            return { late: mk("roi-switch", "en-US", "de-DE"), now: mk("roi-de", "de-DE", "de-DE"), en: mk("roi-back", "de-DE", "en-US") };
        });
        check("1.8.4 numbers follow a language switch of the host at runtime: en-US → de-DE, every card number of the ROI tree with a decimal comma (24,88 · 1,30 · 5,0)",
            roi.late.length > 20 && roi.late.includes("24,88") && roi.late.includes("1,30") && roi.late.includes("5,0")
            && !roi.late.some(t => /\d\.\d/.test(t)), roi.late.filter(t => /\d\.\d/.test(t)).concat(roi.late.slice(0, 8)).join(" "));
        check("1.8.4 after the switch the tree renders exactly like a visual started in de-DE",
            JSON.stringify(roi.late) === JSON.stringify(roi.now), roi.late.length + " / " + roi.now.length);
        check("1.8.4 and back: de-DE → en-US prints the decimal point again (24.88 · 1.30)", roi.en.includes("24.88") && roi.en.includes("1.30"),
            roi.en.slice(0, 8).join(" "));
    }

    // ---- 1.8.4 "n.a." wherever the tree and its panels print a Δ%: License & milestone income has
    // no plan (reference 0), so its Δ% vs PL has no meaning — card head, hover panel, scenario grid,
    // tile head, the tooltip; soft and italic, never in the variance colour; es-ES "n.d.", ja-JP "N/A"
    {
        const na = await page.evaluate(async () => {
            const out = {};
            const soft = (e) => e && /italic/.test(e.getAttribute("font-style") || e.style.fontStyle || "");
            window.__naMk = (id, ui, loc, w, h) => {
                const d = document.createElement("div");
                d.className = "stage"; d.id = id; d.style.cssText = `width:${w || 1340}px;height:${h || 1000}px;`;
                document.body.appendChild(d);
                const v = new PnlByDatenWG.Visual({ element: d, host: makeHost(loc || "en-US") });
                v.update({ dataViews: [dv({ titleBlock: { measureLine: "n.a." }, state: { uiState: JSON.stringify(Object.assign({ view: "tree", treeV: 2, ref: "pl" }, ui || {})) } })],
                    viewport: { width: w || 1340, height: h || 1000 }, type: 2 });
                return { d, v };
            };
            // card head (SVG)
            const t = window.__naMk("na-tree");
            const heads = [...t.d.querySelectorAll('text[data-pnl="tree-na"]')];
            out.card = heads.map(e => ({ t: e.textContent, italic: soft(e), fill: e.getAttribute("fill") }));
            // hover panel: dwell on the card of License & milestone income
            const card = [...t.d.querySelectorAll("svg > g > g")].find(g => g.querySelector("rect[rx='4']")
                && [...g.querySelectorAll("text")].some(x => /^License & miles/.test(x.textContent)));
            out.cardFound = !!card;
            if (card) { card.dispatchEvent(new MouseEvent("mouseenter")); }
            await new Promise(r => setTimeout(r, 500));
            const panel = [...t.d.querySelectorAll("div")].find(x => x.style.zIndex === "40");
            const pna = panel ? [...panel.querySelectorAll("[data-pnl-na]")] : [];
            out.panel = pna.map(e => ({ t: e.textContent, italic: soft(e), color: e.style.color, grid: !!e.closest('[data-pnl="scen-grid"]') }));
            if (card) { card.dispatchEvent(new MouseEvent("mouseleave")); }
            // tile view of the same row: head and grid
            const z = window.__naMk("na-tile", { treeZoom: "750110" }, "en-US", 1340, 1100);
            const center = z.d.querySelector('[data-pnl="zoom-center"]');
            out.tile = center ? [...center.querySelectorAll("[data-pnl-na]")].map(e => ({ t: e.textContent, italic: soft(e),
                grid: !!e.closest('[data-pnl="scen-grid"]') })) : null;
            // the tooltip of the table and the mega table (tipItems)
            const node = t.v.model.byId.get("750110");
            const fmt = t.v.makeFmt(1);
            out.tip = t.v.tipItems(node, fmt, "ytd", null).filter(x => /%$/.test(x.displayName)).map(x => x.displayName + "=" + x.value);
            out.tipMega = t.v.tipItems(node, fmt, "ytd", { min: "ac", refs: ["pl"] }).filter(x => /%$/.test(x.displayName)).map(x => x.displayName + "=" + x.value);
            // the other languages
            out.es = [...window.__naMk("na-es", null, "es-ES").d.querySelectorAll('text[data-pnl="tree-na"]')].map(e => e.textContent);
            out.ja = [...window.__naMk("na-ja", null, "ja-JP").d.querySelectorAll('text[data-pnl="tree-na"]')].map(e => e.textContent);
            return out;
        });
        const SOFT_INK = /#8A8886|#a6a6a6|rgb\(138, 136, 134\)/i;
        check("1.8.4 n.a. on the tree card head (SVG): soft ink, italic, never the variance colour",
            na.card.length >= 1 && na.card.every(c => c.t === "n.a." && c.italic && SOFT_INK.test(c.fill)), JSON.stringify(na.card));
        check("1.8.4 n.a. in the hover panel: in its head and in the scenario grid, italic, in the soft ink",
            na.cardFound && na.panel.some(p => !p.grid && p.t === "n.a.") && na.panel.some(p => p.grid && p.t === "n.a.")
            && na.panel.every(p => p.italic && SOFT_INK.test(p.color)), JSON.stringify(na.panel));
        check("1.8.4 n.a. in the tile view: head and scenario grid", na.tile && na.tile.some(p => !p.grid && p.t === "n.a.")
            && na.tile.some(p => p.grid && p.t === "n.a.") && na.tile.every(p => p.italic), JSON.stringify(na.tile));
        check("1.8.4 n.a. in the tooltip of the table and of the mega table (ΔPL % = n.a.)",
            na.tip.includes("ΔPL %=n.a.") && na.tipMega.includes("ΔPL %=n.a."), JSON.stringify([na.tip, na.tipMega]));
        check("1.8.4 n.a. in the report language: es-ES \"n.d.\", ja-JP \"N/A\"",
            na.es.length >= 1 && na.es.every(x => x === "n.d.") && na.ja.length >= 1 && na.ja.every(x => x === "N/A"),
            JSON.stringify([na.es, na.ja]));
    }

    // ---- 1.10 columns.treeFill (sheet 11A): the cards fill the tile in width and height, values and periods
    // at least 10 px, the number over the higher of column and plan outline, every tag inside its card;
    // the fill follows a resize, maximize keeps its own growth without treeFill
    {
        const tf = await page.evaluate(() => {
            const base = { titleBlock: { unitLine: "Alpha Software Corporation, Germany", measureLine: "ROI tree" },
                toolbar: { show: false }, hierarchy: { defaultLevel: 0 }, numbers: { pctDecimals: 1 },
                columns: { treeCard: "months", treeStatus: false, treeLevel: 0, treeAllLabels: true },
                state: { uiState: JSON.stringify({ view: "tree", treeV: 2 }) } };
            const d = document.createElement("div");
            d.className = "stage"; d.id = "tf110"; d.style.cssText = "width:1566px;height:742px;";
            document.body.appendChild(d);
            const v = new PnlByDatenWG.Visual({ element: d, host: makeHost("en-US") });
            // FC in the plan years in front of a higher plan: the outline rule and the FC tag
            const rows = MEGA_DEMO.roi().map(r => r.values.pl != null ? { ...r, values: { ...r.values, fc: r.values.pl * 0.9 } } : r);
            const read = (w, h, cols) => {
                d.style.width = w + "px"; d.style.height = h + "px";
                v.update({ dataViews: [dvRows(rows, { ...base, columns: { ...base.columns, ...cols } })], viewport: { width: w, height: h }, type: 2 });
                const svg = [...d.querySelectorAll("svg")].find(s => s.querySelector(":scope > g[transform='translate(6,6)']"));
                const box = (e) => e.getBoundingClientRect();
                const cards = [...svg.querySelectorAll("rect[rx='4'][stroke-width='1']")].filter(r => +r.getAttribute("height") > 40).map(box);
                const texts = [...svg.querySelectorAll("text")];
                const lbl = texts.filter(t => /^[−-]?\d+([.,]\d+)?$|^(20\d\d|AC|PL|FC)$/.test(t.textContent));
                const tags = texts.filter(t => /^(20\d\d|AC|PL|FC|AC&FC)$/.test(t.textContent));
                const inCard = (t) => { const b = box(t); return cards.some(c => b.left >= c.left - 0.5 && b.right <= c.right + 0.5 && b.top >= c.top - 0.5 && b.bottom <= c.bottom + 0.5); };
                const rects = [...svg.querySelectorAll("rect")].filter(r => !r.getAttribute("rx") && !r.getAttribute("fill-opacity") && +r.getAttribute("height") > 1.5).map(box);
                const overBad = lbl.filter(t => /^\d/.test(t.textContent) && t.getAttribute("text-anchor") === "middle").filter(t => {
                    const b = box(t); const cx = (b.left + b.right) / 2;
                    return rects.some(r => r.left <= cx + 1 && r.right >= cx - 1 && r.top < b.bottom + 30 && r.bottom > b.bottom && b.bottom > r.top + 1.5);
                }).map(t => t.textContent);
                return { w: +svg.getAttribute("width"), h: +svg.getAttribute("height"), room: w - 2 * 14 - 4,
                    scroll: d.scrollHeight > d.clientHeight + 1 || d.scrollWidth > d.clientWidth + 1,
                    minFs: Math.min(...lbl.map(t => +t.getAttribute("font-size"))), tagsIn: tags.filter(inCard).length, nTags: tags.length,
                    codes: tags.map(t => t.textContent).filter(t => !/^20/.test(t)), overBad };
            };
            const out = { on: read(1566, 742, { treeFill: true }), small: read(1200, 600, { treeFill: true }),
                off: read(1566, 742, { treeFill: false }), maxi: null };
            out.maxi = (() => {
                const r = read(1566, 742, { treeFill: false });
                d.style.width = "1566px";
                v.update({ dataViews: [dvRows(rows, { ...base, layout: { maximize: true } })], viewport: { width: 1566, height: 742 }, type: 2 });
                const svg = [...d.querySelectorAll("svg")].find(s => s.querySelector(":scope > g[transform='translate(6,6)']"));
                return { w0: r.w, w: +svg.getAttribute("width") };
            })();
            d.remove();
            return out;
        });
        check("1.10 treeFill at 1 566 × 742 (sheet 11A): the tree fills the tile width (≥ 97 %), no scrolling",
            tf.on.w >= 0.97 * tf.on.room && tf.on.w <= tf.on.room + 1 && !tf.on.scroll, JSON.stringify(tf.on));
        check("1.10 treeFill follows a resize to 1 200 × 600 (≥ 97 % of the new width, no scrolling)",
            tf.small.w >= 0.97 * tf.small.room && tf.small.w <= tf.small.room + 1 && !tf.small.scroll, JSON.stringify(tf.small));
        check("1.10 treeFill: values and periods at least 10 px (1 566 and 1 200 px)", tf.on.minFs >= 10 && tf.small.minFs >= 10,
            `${tf.on.minFs} / ${tf.small.minFs}`);
        check("1.10 treeFill off: the compact cards of 1.9 (tree under half the tile, 7 px tags)", tf.off.w < 0.5 * 1566 && tf.off.minFs < 8,
            JSON.stringify([tf.off.w, tf.off.minFs]));
        check("1.10 the number of an FC column stands over the higher plan outline (1 566 and 1 200 px)",
            tf.on.overBad.length === 0 && tf.small.overBad.length === 0, JSON.stringify([tf.on.overBad, tf.small.overBad]));
        check("1.10 tags: AC under the first year, FC under the first forecast year, every tag inside its card",
            tf.on.tagsIn === tf.on.nTags && tf.small.tagsIn === tf.small.nTags && tf.off.tagsIn === tf.off.nTags
            && tf.on.codes.filter(c => c === "AC").length === 6 && tf.on.codes.filter(c => c === "FC").length === 6 && !tf.on.codes.includes("AC&FC"),
            JSON.stringify([tf.on.tagsIn, tf.on.nTags, tf.small.tagsIn, tf.small.nTags, tf.off.tagsIn, tf.off.nTags, tf.on.codes]));
        check("1.10 maximize without treeFill keeps its own growth (×0.8 to ×1.6, wider than the plain tree)", tf.maxi.w > tf.maxi.w0,
            JSON.stringify(tf.maxi));
    }

    await page.screenshot({ path: __dirname + "/tree-interact.png", fullPage: false });
    await browser.close();

    for (const n of notes) { console.log(n); }
    if (errors.length > 0) {
        console.error("page errors: " + errors.join(" | "));
        process.exit(1);
    }
    if (failures.length > 0) {
        console.error("\n" + failures.length + " tree interaction checks failed:");
        for (const f of failures) { console.error("  ✗ " + f); }
        process.exit(1);
    }
    console.log("\n" + notes.length + " tree interaction checks passed — see test/tree-interact.png");
})();
