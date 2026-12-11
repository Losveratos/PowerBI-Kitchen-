#!/usr/bin/env python3
"""wireframe.py - wireframe preview of a built PBIR report folder.

    python3 -I zweite-erde/powerbi/wireframe.py \
        zweite-erde/powerbi/SecondEarth/SecondEarth.Report \
        --out /tmp/wireframe-SecondEarth.html --png /tmp/wireframe-png

Reads <name>.Report (PBIR: pages, visuals, bookmarks) and draws every page in
its saved state and once per bookmark as a wireframe of the canvas: each
visible visual is a box at its real position with type and name; textboxes,
buttons, cards, chart titles, axis titles, legends, table headers and slicers
show their real text or the bound fields. Hidden visuals are left out. Colours
come from the formatting in the files (page background, shape fills, container
backgrounds, text colours, per-category data colours).

Output: one HTML file with inline SVG, no external resources. With --png a
PNG per state is written through the preinstalled Playwright (Node); the Node
script is piped to `node -`, no second file is created.

This is NOT a rendering of Power BI. No data is queried, charts are frames.
Text is wrapped with an approximate Segoe UI width table (about +-5 %), and
every line is stretched to its estimated width (SVG textLength), so the
picture shows the estimate even where Segoe UI is not installed.

Checks per state (listed under each picture, marked in red in the picture):
  - text that does not fit its box at the given font size (textbox, button)
  - overlapping visuals (shapes are treated as backgrounds; visuals that carry
    the annotation overlayOf are reported as intended overlays)
  - visuals outside the canvas
  - the largest empty area of the canvas
  - neighbouring data visuals whose top or bottom edges differ
  - table headers that are wider than the table (horizontal scrolling)
  - font sizes below 8 pt

A bookmark with applyOnlyToTargetVisuals changes only its target visuals; all
other visuals keep the saved state of the page (in Power BI they keep the
state the user left them in). Visual groups are not resolved: grouped visuals
are drawn at the position stored in their own file. Python standard library
only.
"""

from __future__ import annotations

import argparse
import html
import json
import math
import re
import subprocess
import sys
from pathlib import Path

DATA_TYPES_FRAME = {"scatterChart", "barChart", "clusteredBarChart", "columnChart",
                    "clusteredColumnChart", "lineChart", "areaChart", "pieChart",
                    "donutChart", "waterfallChart", "treemap", "map", "ribbonChart"}
PASSIVE = {"shape", "image"}                  # backgrounds: never count as overlap partner
TEXT_PAD_X, TEXT_PAD_Y = 8, 6                 # assumed inner padding of a textbox (px)
LINE_HEIGHT = 1.33                            # Segoe UI "normal" line height
PT = 4.0 / 3.0                                # pt -> px
GRID = 10                                     # px, raster of the empty-area search

# --------------------------------------------------------------------------- #
# Approximate advance widths of Segoe UI Regular in em
# --------------------------------------------------------------------------- #
_W = {" ": .274, "a": .509, "b": .588, "c": .462, "d": .589, "e": .523, "f": .313, "g": .589,
      "h": .566, "i": .242, "j": .239, "k": .497, "l": .242, "m": .861, "n": .566, "o": .586,
      "p": .588, "q": .589, "r": .348, "s": .424, "t": .339, "u": .566, "v": .479, "w": .723,
      "x": .459, "y": .484, "z": .452, "A": .645, "B": .573, "C": .619, "D": .701, "E": .506,
      "F": .488, "G": .686, "H": .710, "I": .266, "J": .357, "K": .580, "L": .470, "M": .898,
      "N": .748, "O": .754, "P": .560, "Q": .754, "R": .598, "S": .531, "T": .524, "U": .687,
      "V": .621, "W": .934, "X": .590, "Y": .553, "Z": .570, ".": .217, ",": .217, ":": .217,
      ";": .217, "-": .400, "(": .302, ")": .302, "%": .818, "=": .684, "/": .390, "'": .230,
      "·": .217, "←": .80, "→": .80, "Ø": .754, "“": .40, "”": .40,
      "„": .40, "ß": .59, "ä": .509, "ö": .586, "ü": .566,
      "Ä": .645, "Ö": .754, "Ü": .687, "?": .448, "!": .284}


def text_width(s: str, px: float, bold: bool = False) -> float:
    w = 0.0
    for ch in s:
        if ch in _W:
            w += _W[ch]
        elif ch.isdigit():
            w += .539
        elif ch.isupper():
            w += .62
        else:
            w += .52
    return w * px * (1.06 if bold else 1.0)


def wrap(s: str, px: float, max_w: float, bold: bool = False) -> list[str]:
    lines, cur = [], ""
    for word in s.split(" "):
        trial = word if not cur else cur + " " + word
        if text_width(trial, px, bold) <= max_w or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = word
    lines.append(cur)
    return lines


# --------------------------------------------------------------------------- #
# PBIR reading
# --------------------------------------------------------------------------- #
def load(p: Path):
    return json.loads(p.read_text(encoding="utf-8-sig"))


def lit(node, default=None):
    """{"expr": {"Literal": {"Value": "'x'" | "12D" | "3L" | "true"}}} -> python value."""
    try:
        v = node["expr"]["Literal"]["Value"]
    except (KeyError, TypeError):
        return default
    if v.startswith("'") and v.endswith("'"):
        return v[1:-1].replace("''", "'")
    if v in ("true", "false"):
        return v == "true"
    if v == "null":
        return None
    m = re.fullmatch(r"(-?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?)[DLM]?", v)
    return float(m.group(1)) if m else v


def colour(node, default=None):
    try:
        c = node["solid"]["color"]
    except (KeyError, TypeError):
        return default
    v = lit(c)
    return v if isinstance(v, str) and v.startswith("#") else default


def prop(objects: dict, obj: str, name: str, selector_id=None, default=None, raw=False):
    """First entry of objects[obj] that has the property (and the selector id)."""
    for e in (objects or {}).get(obj, []):
        sid = (e.get("selector") or {}).get("id")
        if selector_id is not None and sid != selector_id:
            continue
        if selector_id is None and "selector" in e and sid not in (None, "default"):
            continue
        if name in (e.get("properties") or {}):
            node = e["properties"][name]
            return node if raw else lit(node, default)
    return default


def field_label(f: dict) -> str:
    if "Column" in f:
        return f["Column"]["Property"]
    if "Measure" in f:
        return "[%s]" % f["Measure"]["Property"]
    if "Aggregation" in f:
        fn = {0: "Sum", 1: "Avg", 2: "Count", 3: "Min", 4: "Max", 5: "CountNonNull",
              6: "Median"}.get(f["Aggregation"].get("Function"), "Agg")
        return "%s(%s)" % (fn, field_label(f["Aggregation"]["Expression"]))
    if "HierarchyLevel" in f:
        return f["HierarchyLevel"].get("Level", "level")
    return "?"


def filter_text(flt: dict) -> str:
    name = field_label(flt.get("field", {}))
    try:
        cond = flt["filter"]["Where"][0]["Condition"]
    except (KeyError, IndexError, TypeError):
        return name
    neg = "Not" in cond
    if neg:
        cond = cond["Not"]["Expression"]
    if "In" in cond:
        vals = [lit({"expr": v[0]}) for v in cond["In"]["Values"]]
        vals = ["%g" % v if isinstance(v, float) else str(v) for v in vals]
        if len(vals) > 4 and all(re.fullmatch(r"-?\d+", v) for v in vals):
            vals = ["%s…%s" % (vals[0], vals[-1])]
        return "%s %s {%s}" % (name, "not in" if neg else "in", ", ".join(vals))
    return name + " (filter)"


class Vis:
    def __init__(self, j: dict):
        self.j = j
        self.name = j["name"]
        pos = j.get("position", {})
        self.x, self.y = float(pos.get("x", 0)), float(pos.get("y", 0))
        self.w, self.h = float(pos.get("width", 0)), float(pos.get("height", 0))
        self.z = pos.get("z", 0)
        v = j.get("visual") or {}
        self.type = v.get("visualType") or ("group" if "visualGroup" in j else "?")
        self.objects = v.get("objects") or {}
        self.vco = v.get("visualContainerObjects") or {}
        self.query = (v.get("query") or {}).get("queryState") or {}
        self.sort = (v.get("query") or {}).get("sortDefinition") or {}
        self.filters = (j.get("filterConfig") or {}).get("filters") or []
        self.saved_hidden = bool(j.get("isHidden"))
        self.ann = {a.get("name"): a.get("value") for a in j.get("annotations") or []}

    def roles(self) -> dict:
        out = {}
        for role, node in self.query.items():
            out[role] = [(p.get("displayName"), field_label(p.get("field", {})))
                         for p in node.get("projections", [])]
        return out

    @property
    def rect(self):
        return self.x, self.y, self.x + self.w, self.y + self.h


class Report:
    def __init__(self, folder: Path):
        self.folder = folder
        self.name = folder.name[:-7] if folder.name.endswith(".Report") else folder.name
        d = folder / "definition"
        order = load(d / "pages" / "pages.json").get("pageOrder", [])
        self.pages = []
        for pname in order:
            pj = load(d / "pages" / pname / "page.json")
            vis = [Vis(load(f)) for f in sorted((d / "pages" / pname / "visuals").glob("*/visual.json"))]
            vis.sort(key=lambda v: (v.z, v.name))
            self.pages.append({"name": pname, "display": pj.get("displayName", pname),
                               "w": pj.get("width", 1280), "h": pj.get("height", 720),
                               "bg": colour(prop(pj.get("objects"), "background", "color", raw=True),
                                            "#ffffff"),
                               "filters": (pj.get("filterConfig") or {}).get("filters") or [],
                               "visuals": vis})
        self.bookmarks = []
        bdir = d / "bookmarks"
        if (bdir / "bookmarks.json").exists():
            names = []
            for item in load(bdir / "bookmarks.json").get("items", []):
                names += item.get("children") or [item["name"]]
            for n in names:
                f = bdir / ("%s.bookmark.json" % n)
                if f.exists():
                    self.bookmarks.append(load(f))

    def states(self):
        """(id, page, label, hidden names, changed names)"""
        out = []
        for page in self.pages:
            saved = {v.name for v in page["visuals"] if v.saved_hidden}
            out.append(("%s--saved" % page["name"], page, "saved state", saved, set()))
            for b in self.bookmarks:
                es = b.get("explorationState", {})
                if es.get("activeSection") != page["name"]:
                    continue
                cont = es.get("sections", {}).get(page["name"], {}).get("visualContainers", {})
                opts = b.get("options", {})
                targets = set(opts.get("targetVisualNames") or [])
                only = bool(opts.get("applyOnlyToTargetVisuals"))
                hidden = set()
                for v in page["visuals"]:
                    if opts.get("suppressDisplay") or (only and v.name not in targets) \
                            or v.name not in cont:
                        if v.saved_hidden:
                            hidden.add(v.name)
                        continue
                    sv = cont[v.name].get("singleVisual", {})
                    if (sv.get("display") or {}).get("mode") == "hidden":
                        hidden.add(v.name)
                out.append(("%s--%s" % (page["name"], b["name"]), page,
                            "bookmark %s · %s" % (b["name"], b.get("displayName", "")),
                            hidden, hidden ^ saved))
        return out


# --------------------------------------------------------------------------- #
# SVG helpers
# --------------------------------------------------------------------------- #
def esc(s) -> str:
    return html.escape(str(s), quote=True)


def svg_text(x, y, s, px, fill, *, bold=False, anchor="start", fit=True, opacity=None,
             rotate=None, family="'Segoe UI', Arial, sans-serif") -> str:
    attrs = ['x="%.1f"' % x, 'y="%.1f"' % y, 'font-size="%.2f"' % px, 'fill="%s"' % fill,
             'font-family="%s"' % family]
    if bold:
        attrs.append('font-weight="700"')
    if anchor != "start":
        attrs.append('text-anchor="%s"' % anchor)
    if fit and s.strip():
        attrs.append('textLength="%.1f" lengthAdjust="spacingAndGlyphs"'
                     % max(1.0, text_width(s, px, bold)))
    if opacity is not None:
        attrs.append('opacity="%s"' % opacity)
    if rotate:
        attrs.append('transform="rotate(%s %.1f %.1f)"' % (rotate, x, y))
    return "<text %s>%s</text>" % (" ".join(attrs), esc(s))


def tag(v: Vis, col="#8a8a86", extra="") -> str:
    """Small type/name label in the top right corner of a visual."""
    s = "%s · %s%s" % (v.type, v.name, extra)
    px = 8.0
    w = text_width(s, px) + 6
    if v.w < 40:
        return ""
    x = max(0.0, v.x + v.w - w)
    y = v.y - 11 if (v.h < 30 and v.y >= 11) else v.y      # small boxes: label above the box
    return ('<g opacity=".9"><rect x="%.1f" y="%.1f" width="%.1f" height="11" fill="#000" '
            'opacity=".55"/>%s</g>' % (x, y, w, svg_text(x + 3, y + 8.5, s, px, col, fit=False)))


def container_bg(v: Vis) -> str:
    if prop(v.vco, "background", "show") and colour(prop(v.vco, "background", "color", raw=True)):
        r = prop(v.vco, "border", "radius", default=0) or 0
        return ('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" rx="%s" fill="%s"/>'
                % (v.x, v.y, v.w, v.h, r, colour(prop(v.vco, "background", "color", raw=True))))
    return ""


def frame(v: Vis, stroke="#5b5a56", dash="3 3", width=1.0) -> str:
    return ('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="none" stroke="%s" '
            'stroke-width="%s" stroke-dasharray="%s"/>'
            % (v.x + .5, v.y + .5, max(0, v.w - 1), max(0, v.h - 1), stroke, width, dash))


def container_title(v: Vis):
    """(svg, height used)"""
    if not prop(v.vco, "title", "show"):
        return "", 0
    t = prop(v.vco, "title", "text", default="") or ""
    px = (prop(v.vco, "title", "fontSize", default=10) or 10) * PT
    col = colour(prop(v.vco, "title", "fontColor", raw=True), "#ffffff")
    bold = bool(prop(v.vco, "title", "bold", default=False))
    return svg_text(v.x + 8, v.y + px + 5, t, px, col, bold=bold), px + 12


# --------------------------------------------------------------------------- #
# Per-type renderers: return (svg, issues)
# --------------------------------------------------------------------------- #
def r_shape(v: Vis):
    fill = colour(prop(v.objects, "fill", "fillColor", selector_id="default", raw=True), "#333")
    if prop(v.objects, "fill", "show") is False:
        fill = "none"
    rx = prop(v.objects, "shape", "rectangleRoundedCurve", default=0) or 0
    s = ('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" rx="%s" fill="%s"/>'
         % (v.x, v.y, v.w, v.h, rx, fill))
    if v.h >= 40 and v.w >= 120:
        s += svg_text(v.x + v.w - 4, v.y + v.h - 4, "shape · " + v.name, 8, "#6b6a66",
                      anchor="end", fit=False)
    return s, []


def r_textbox(v: Vis):
    issues, out = [], [container_bg(v), frame(v, "#4a4946", "2 3", .7)]
    paragraphs = prop(v.objects, "general", "paragraphs", raw=True) or []
    max_w = v.w - 2 * TEXT_PAD_X
    y = v.y + TEXT_PAD_Y
    small = None
    for para in paragraphs:
        runs = para.get("textRuns") or []
        if not runs:
            continue
        st = runs[0].get("textStyle") or {}
        pt = float(str(st.get("fontSize", "10pt")).replace("pt", "").replace("px", "") or 10)
        px = pt * PT
        bold = st.get("fontWeight") == "bold"
        col = st.get("color", "#ffffff")
        text = "".join(r.get("value", "") if isinstance(r.get("value", ""), str)
                       else "\u2039dynamic value\u203a" for r in runs)
        if text.strip() and pt < 8:
            small = pt if small is None else min(small, pt)
        lh = px * LINE_HEIGHT
        for line in wrap(text, px, max_w, bold):
            y += lh
            if line.strip():
                out.append(svg_text(v.x + TEXT_PAD_X, y - lh * .27, line, px, col, bold=bold))
                if text_width(line, px, bold) > max_w + 1:
                    issues.append("text: a single word is wider than the box (%s)" % v.name)
    need = y + TEXT_PAD_Y - v.y
    if need > v.h + 1:
        issues.append("text overflow: %s needs about %d px, box is %d px high (%d px too much)"
                      % (v.name, round(need), round(v.h), round(need - v.h)))
        out.append(frame(v, "#ff4d4d", "0", 1.6))
    if small is not None:
        issues.append("small text: %s uses %g pt" % (v.name, small))
    over = need > v.h + 1
    out.append(tag(v, col="#ff6b6b" if over else "#8a8a86",
                   extra=(" · %d%% full" % round(100 * need / v.h) if v.h else "")
                   + (" · OVERFLOW +%d px" % round(need - v.h) if over else "")))
    return "".join(out), issues


def r_button(v: Vis):
    issues = []
    fill = colour(prop(v.objects, "fill", "fillColor", selector_id="default", raw=True), "#444")
    if prop(v.objects, "fill", "show") is False:
        fill = "none"
    text = prop(v.objects, "text", "text", selector_id="default", default="") or ""
    px = (prop(v.objects, "text", "fontSize", selector_id="default", default=10) or 10) * PT
    col = colour(prop(v.objects, "text", "fontColor", selector_id="default", raw=True), "#fff")
    bold = bool(prop(v.objects, "text", "bold", selector_id="default", default=False))
    out = ['<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" rx="2" fill="%s"/>'
           % (v.x, v.y, v.w, v.h, fill)]
    oc = colour(prop(v.objects, "outline", "lineColor", selector_id="default", raw=True))
    if prop(v.objects, "outline", "show") and oc:
        out.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" rx="2" fill="none" '
                   'stroke="%s"/>' % (v.x + .5, v.y + .5, v.w - 1, v.h - 1, oc))
    tw = text_width(text, px, bold)
    out.append(svg_text(v.x + v.w / 2, v.y + v.h / 2 + px * .35, text, px, col, bold=bold,
                        anchor="middle"))
    if tw > v.w - 8:
        issues.append("button text too wide: %s \"%s\" needs about %d px, button is %d px"
                      % (v.name, text, round(tw + 8), round(v.w)))
        out.append(frame(v, "#ff4d4d", "0", 1.6))
    kind = prop(v.vco, "visualLink", "type")
    target = prop(v.vco, "visualLink", "bookmark") or prop(v.vco, "visualLink", "navigationSection")
    link = "→ %s" % target if kind and prop(v.vco, "visualLink", "show") else "no action"
    out.append(svg_text(v.x + v.w - 2, v.y + v.h - 2, link, 7, col, anchor="end", fit=False,
                        opacity=".7"))
    return "".join(out), issues


def r_card(v: Vis):
    out = [container_bg(v), frame(v, "#4a4946", "2 3", .7)]
    roles = v.roles()
    dn, fl = (roles.get("Values") or roles.get("Data") or [(None, "?")])[0]
    vpx = (prop(v.objects, "labels", "fontSize", default=27) or 27) * PT
    vcol = colour(prop(v.objects, "labels", "color", raw=True), "#ffffff")
    cx = v.x + v.w / 2
    val = fl
    while text_width(val, vpx) > v.w - 16 and vpx > 9:
        vpx -= 1
    out.append(svg_text(cx, v.y + v.h / 2 + vpx * .15, val, vpx, vcol, anchor="middle"))
    if prop(v.objects, "categoryLabels", "show", default=True):
        lpx = (prop(v.objects, "categoryLabels", "fontSize", default=12) or 12) * PT
        lcol = colour(prop(v.objects, "categoryLabels", "color", raw=True), "#a3a19a")
        out.append(svg_text(cx, v.y + v.h / 2 + vpx * .15 + lpx * 1.6, dn or fl, lpx, lcol,
                            anchor="middle"))
    out.append(tag(v))
    return "".join(out), []


def r_multirow(v: Vis):
    """multiRowCard: one card per row of the data; the first field is the card
    title, the others are value + label lines. Draws as many cards as fit and
    reports how many rows are visible without scrolling."""
    issues = []
    out = [container_bg(v), frame(v, "#4a4946", "2 3", .7)]
    fields = [dn or f for dn, f in v.roles().get("Values", [])]
    tpx = (prop(v.objects, "cardTitle", "fontSize", default=13) or 13) * PT
    dpx = (prop(v.objects, "dataLabels", "fontSize", default=12) or 12) * PT
    lpx = (prop(v.objects, "categoryLabels", "fontSize", default=9) or 9) * PT
    bg = colour(prop(v.objects, "card", "cardBackground", raw=True), "#262624")
    bar = colour(prop(v.objects, "card", "barColor", raw=True), "#f0b54a")
    tcol = colour(prop(v.objects, "cardTitle", "color", raw=True), "#ffffff")
    lcol = colour(prop(v.objects, "categoryLabels", "color", raw=True), "#a3a19a")
    pad = prop(v.objects, "card", "cardPadding", default=8) or 8
    vals = fields[1:]
    # values sit side by side when they fit, else one per line
    col_w = max([text_width(f, lpx) for f in vals] + [40]) + 12
    per_line = max(1, int((v.w - 2 * pad - 6) // col_w))
    lines = math.ceil(len(vals) / per_line) if vals else 0
    card_h = 2 * pad + tpx * LINE_HEIGHT + lines * (dpx + lpx) * LINE_HEIGHT
    y = v.y + 4
    n = 0
    while y + card_h <= v.y + v.h - 2:
        out.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="%s"/>'
                   % (v.x + 4, y, v.w - 8, card_h, bg))
        out.append('<rect x="%.1f" y="%.1f" width="3" height="%.1f" fill="%s"/>'
                   % (v.x + 4, y, card_h, bar))
        out.append(svg_text(v.x + 4 + pad + 4, y + pad + tpx, fields[0] if fields else "?",
                            tpx, tcol, bold=True))
        for i, f in enumerate(vals):
            cx = v.x + 4 + pad + 4 + (i % per_line) * col_w
            cy = y + pad + tpx * LINE_HEIGHT + (i // per_line) * (dpx + lpx) * LINE_HEIGHT
            out.append(svg_text(cx, cy + dpx, "#", dpx, tcol, fit=False))
            out.append(svg_text(cx, cy + dpx + lpx * 1.2, f, lpx, lcol))
        y += card_h + 6
        n += 1
    srt = v.sort.get("sort") or []
    info = "multiRowCard · %s · about %d cards visible" % (v.name, n)
    if srt:
        info += " · sort: %s %s" % (field_label(srt[0]["field"]), srt[0].get("direction", ""))
    out.append(svg_text(v.x + v.w / 2, v.y + v.h - 6, info, 9, "#a3a19a", anchor="middle",
                        fit=False))
    if n == 0:
        issues.append("multiRowCard %s: not even one card fits" % v.name)
    return "".join(out), issues


def legend_entries(v: Vis):
    out = []
    for e in v.objects.get("dataPoint", []):
        c = colour((e.get("properties") or {}).get("fill"))
        sel = e.get("selector") or {}
        try:
            label = lit({"expr": sel["data"][0]["scopeId"]["Comparison"]["Right"]})
        except (KeyError, IndexError, TypeError):
            label = None
        if c:
            out.append((label, c))
    return out


def axis_pos(v: Vis, obj: str, value: float):
    """0..1 position of a value on an axis with fixed start/end (linear or log)."""
    a, b = prop(v.objects, obj, "start"), prop(v.objects, obj, "end")
    if not isinstance(a, float) or not isinstance(b, float) or a == b:
        return None
    log = prop(v.objects, obj, "axisScale") == "log" or prop(v.objects, obj, "logAxisScale") is True
    try:
        if log:
            return (math.log10(value) - math.log10(a)) / (math.log10(b) - math.log10(a))
        return (value - a) / (b - a)
    except ValueError:
        return None


def r_chart(v: Vis):
    out = [container_bg(v), frame(v)]
    tsvg, top = container_title(v)
    out.append(tsvg)
    roles = v.roles()
    entries = legend_entries(v)
    series = roles.get("Series") or roles.get("Legend")
    y0 = v.y + top + 4
    if prop(v.objects, "legend", "show", default=bool(series)) and series:
        lpx = (prop(v.objects, "legend", "fontSize", default=9) or 9) * PT
        lcol = colour(prop(v.objects, "legend", "labelColor", raw=True), "#c3c2b7")
        x = v.x + 46
        for label, c in entries:
            if label is None:
                continue
            w = text_width(str(label), lpx) + 22
            if x + w > v.x + v.w - 6:
                out.append(svg_text(x, y0 + lpx, "…", lpx, lcol, fit=False))
                break
            out.append('<circle cx="%.1f" cy="%.1f" r="4" fill="%s"/>' % (x + 4, y0 + lpx * .65, c))
            out.append(svg_text(x + 12, y0 + lpx, str(label), lpx, lcol))
            x += w
        y0 += lpx + 8
    # plot area
    xt = prop(v.objects, "categoryAxis", "titleText") if prop(
        v.objects, "categoryAxis", "showAxisTitle") else None
    yt = prop(v.objects, "valueAxis", "titleText") if prop(
        v.objects, "valueAxis", "showAxisTitle") else None
    tpx = (prop(v.objects, "categoryAxis", "titleFontSize", default=9) or 9) * PT
    tcol = colour(prop(v.objects, "categoryAxis", "titleColor", raw=True), "#a3a19a")
    left = v.x + (44 if yt else 16) + (56 if v.type == "barChart" else 0)
    right, bottom = v.x + v.w - 12, v.y + v.h - (34 if xt else 14)
    pw, ph = max(4, right - left), max(4, bottom - y0)
    gc = colour(prop(v.objects, "categoryAxis", "gridlineColor", raw=True), "#2b2b29")
    out.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="none" stroke="%s"/>'
               % (left, y0, pw, ph, gc))
    for i in range(1, 4):
        out.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width=".6"/>'
                   % (left, y0 + ph * i / 4, right, y0 + ph * i / 4, gc))
    if xt:
        out.append(svg_text(left + pw / 2, v.y + v.h - 10, xt, tpx, tcol, anchor="middle"))
    if yt:
        out.append(svg_text(v.x + 14, y0 + ph / 2, yt, tpx, tcol, anchor="middle", rotate=-90))
    # axis ends
    for obj, horiz in (("categoryAxis", True), ("valueAxis", False)):
        a, b = prop(v.objects, obj, "start"), prop(v.objects, obj, "end")
        if isinstance(a, float) and isinstance(b, float):
            log = " log" if prop(v.objects, obj, "axisScale") == "log" else ""
            s = "%g … %g%s" % (a, b, log)
            if horiz:
                out.append(svg_text(right, bottom + 11, s, 8, "#8a8a86", anchor="end", fit=False))
            else:
                out.append(svg_text(left + 3, y0 + 10, s, 8, "#8a8a86", fit=False))
    # reference lines
    for e in v.objects.get("y1AxisReferenceLine", []):
        p = e.get("properties") or {}
        if lit(p.get("show")) is False:
            continue
        pos = axis_pos(v, "valueAxis", lit(p.get("value"), 0.0) or 0.0)
        if pos is None or not 0 <= pos <= 1:
            continue
        ly = bottom - ph * pos
        c = colour(p.get("lineColor"), "#e66767")
        out.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" '
                   'stroke-dasharray="5 4"/>' % (left, ly, right, ly, c))
        if lit(p.get("dataLabelShow")):
            out.append(svg_text(left + 6, ly - 4, str(lit(p.get("displayName"), "")), 10, c,
                                fit=False))
    # centre: what is bound
    lines = ["%s · %s" % (v.type, v.name)]
    if v.ann.get("overlayOf"):
        lines.append("overlay of %s" % v.ann["overlayOf"])
    for role, items in roles.items():
        lines.append("%s: %s" % (role, ", ".join(f for _, f in items)))
    by_cat = [e for e in entries if e[0] is not None]
    if not series and by_cat:
        lines.append("colours: %d rules by category value" % len(by_cat))
    elif not series and entries:
        lines.append("colour: %s" % entries[0][1])
    for f in v.filters:
        lines.append("filter: " + filter_text(f))
    srt = v.sort.get("sort") or []
    if srt:
        lines.append("sort: %s %s" % (field_label(srt[0]["field"]), srt[0].get("direction", "")))
    if lit(prop(v.objects, "categoryLabels", "show", raw=True)):
        lines.append("category labels: on")
    px = 10.5 if pw > 300 else 9
    ly = y0 + max(14, (ph - len(lines) * px * 1.35) / 2)
    if v.ann.get("overlayOf"):                      # keep clear of the text of the visual below
        ly = y0 + 16
    for i, s in enumerate(lines):
        while text_width(s, px) > pw - 12 and len(s) > 12:
            s = s[:-2].rstrip() + "…"
        out.append(svg_text(left + pw / 2, ly + i * px * 1.35, s, px,
                            "#d8d7cf" if i == 0 else "#a3a19a", bold=(i == 0), anchor="middle",
                            fit=False))
    if not series and by_cat:
        for i, (label, c) in enumerate(by_cat[:12]):
            out.append('<rect x="%.1f" y="%.1f" width="9" height="9" fill="%s"/>'
                       % (left + 8 + i * 12, bottom - 16, c))
    elif not series and entries:
        out.append('<circle cx="%.1f" cy="%.1f" r="5" fill="%s"/>' % (left + 12, y0 + 22, entries[0][1]))
    return "".join(out), []


def r_table(v: Vis):
    issues = []
    out = [container_bg(v), frame(v)]
    tsvg, top = container_title(v)
    out.append(tsvg)
    cols = v.roles().get("Values", [])
    pt = prop(v.objects, "columnHeaders", "fontSize", default=9) or 9
    px = pt * PT
    hcol = colour(prop(v.objects, "columnHeaders", "fontColor", raw=True), "#a3a19a")
    hbg = colour(prop(v.objects, "columnHeaders", "backColor", raw=True), "#1a1a19")
    rbg = [colour(prop(v.objects, "values", "backColorPrimary", raw=True), "#1a1a19"),
           colour(prop(v.objects, "values", "backColorSecondary", raw=True), "#262624")]
    vcol = colour(prop(v.objects, "values", "fontColorPrimary", raw=True), "#ffffff")
    pad = prop(v.objects, "grid", "rowPadding", default=3) or 3
    rh = px * LINE_HEIGHT + 2 * pad
    y = v.y + top
    labels = [dn or f for dn, f in cols]
    widths = [text_width(s, px, True) + 16 for s in labels]
    total = sum(widths)
    out.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="%s"/>'
               % (v.x, y, v.w, rh, hbg))
    scale = min(1.0, v.w / total) if total else 1.0
    x = v.x
    for s, w in zip(labels, widths):
        cw = w * scale
        t = s
        while text_width(t, px, True) > cw - 6 and len(t) > 3:
            t = t[:-2].rstrip() + "…"
        out.append(svg_text(x + 6, y + rh - pad - px * .3, t, px, hcol, bold=True))
        x += cw
    n_rows = int((v.h - top - rh) // rh)
    for i in range(max(0, n_rows)):
        ry = y + rh * (i + 1)
        out.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="%s" opacity=".9"/>'
                   % (v.x, ry, v.w, rh, rbg[i % 2]))
    info = "%s · %s · %d columns · room for about %d rows" % (v.type, v.name, len(cols), n_rows)
    extra = ["filter: " + filter_text(f) for f in v.filters]
    srt = v.sort.get("sort") or []
    if srt:
        extra.append("sort: %s %s" % (field_label(srt[0]["field"]), srt[0].get("direction", "")))
    out.append(svg_text(v.x + v.w / 2, y + rh * 2 + 2, info, 10, vcol, anchor="middle", fit=False,
                        opacity=".85"))
    for i, s in enumerate(extra):
        out.append(svg_text(v.x + v.w / 2, y + rh * 2 + 16 + i * 13, s, 9, "#a3a19a",
                            anchor="middle", fit=False))
    if total > v.w + 1:
        issues.append("table %s: %d column headers need about %d px at %g pt, table is %d px wide "
                      "(horizontal scrolling or truncated headers)"
                      % (v.name, len(cols), round(total), pt, round(v.w)))
        out.append(frame(v, "#ff4d4d", "6 3", 1.4))
    if pt < 8:
        issues.append("small text: table %s uses %g pt" % (v.name, pt))
    return "".join(out), issues


def r_slicer(v: Vis):
    out = [container_bg(v), frame(v, "#4a4946", "2 3", .7)]
    f = (v.roles().get("Values") or [(None, "?")])[0]
    hpx = (prop(v.objects, "header", "textSize", default=9) or 9) * PT
    hcol = colour(prop(v.objects, "header", "fontColor", raw=True), "#a3a19a")
    ipx = (prop(v.objects, "items", "textSize", default=9) or 9) * PT
    icol = colour(prop(v.objects, "items", "fontColor", raw=True), "#c3c2b7")
    ibg = colour(prop(v.objects, "items", "background", raw=True), "#262624")
    y = v.y + 6
    if prop(v.objects, "header", "show", default=True):
        out.append(svg_text(v.x + 8, y + hpx, prop(v.objects, "header", "text", default=f[0] or f[1]),
                            hpx, hcol))
        y += hpx + 8
    sel = None
    node = prop(v.objects, "general", "filter", raw=True)
    try:
        sel = [lit({"expr": x[0]}) for x in node["filter"]["Where"][0]["Condition"]["In"]["Values"]]
    except (KeyError, IndexError, TypeError):
        pass
    chips = ([str(s) for s in sel] if sel else []) + ["‹%s›" % f[1]]
    x = v.x + 8
    for i, c in enumerate(chips):
        w = text_width(c, ipx) + 14
        if x + w > v.x + v.w - 4:
            break
        on = bool(sel) and i < len(sel)
        out.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" rx="2" fill="%s" '
                   'stroke="%s"/>' % (x, y, w, ipx + 10, ibg, "#f0b54a" if on else "none"))
        out.append(svg_text(x + 7, y + ipx + 3, c, ipx, icol))
        x += w + 6
    out.append(tag(v, extra=" · default: %s" % ", ".join(map(str, sel)) if sel else ""))
    return "".join(out), []


def r_other(v: Vis):
    out = [container_bg(v), frame(v)]
    out.append(svg_text(v.x + v.w / 2, v.y + v.h / 2, "%s · %s" % (v.type, v.name), 10,
                        "#d8d7cf", anchor="middle", fit=False))
    return "".join(out), []


def render_visual(v: Vis):
    if v.type == "shape":
        return r_shape(v)
    if v.type == "textbox":
        return r_textbox(v)
    if v.type == "actionButton":
        return r_button(v)
    if v.type == "multiRowCard":
        return r_multirow(v)
    if v.type in ("card", "cardVisual", "kpi"):
        return r_card(v)
    if v.type in DATA_TYPES_FRAME:
        return r_chart(v)
    if v.type in ("tableEx", "pivotTable"):
        return r_table(v)
    if v.type in ("slicer", "advancedSlicerVisual", "listSlicer", "textSlicer"):
        return r_slicer(v)
    return r_other(v)


# --------------------------------------------------------------------------- #
# Layout checks
# --------------------------------------------------------------------------- #
def inter(a, b):
    x0, y0, x1, y1 = max(a[0], b[0]), max(a[1], b[1]), min(a[2], b[2]), min(a[3], b[3])
    return (x0, y0, x1, y1) if x1 - x0 > 0.5 and y1 - y0 > 0.5 else None


def largest_empty(page, vis):
    """Largest empty rectangle (GRID px raster) not covered by a non-shape visual."""
    cols, rows = int(page["w"] // GRID), int(page["h"] // GRID)
    occ = [[False] * cols for _ in range(rows)]
    for v in vis:
        if v.type in PASSIVE:
            continue
        for r in range(max(0, int(v.y // GRID)), min(rows, int(math.ceil((v.y + v.h) / GRID)))):
            row = occ[r]
            for c in range(max(0, int(v.x // GRID)), min(cols, int(math.ceil((v.x + v.w) / GRID)))):
                row[c] = True
    best, heights = (0, 0, 0, 0, 0), [0] * cols
    for r in range(rows):
        for c in range(cols):
            heights[c] = 0 if occ[r][c] else heights[c] + 1
        stack = []
        for c in range(cols + 1):
            h = heights[c] if c < cols else 0
            start = c
            while stack and stack[-1][1] >= h:
                s, sh = stack.pop()
                area = sh * (c - s)
                if area > best[0]:
                    best = (area, s, r - sh + 1, c - s, sh)
                start = s
            stack.append((start, h))
    area, c, r, w, h = best
    return (c * GRID, r * GRID, w * GRID, h * GRID)


def layout_checks(page, vis):
    issues, marks = [], []
    W, H = page["w"], page["h"]
    for v in vis:
        if v.x < -0.5 or v.y < -0.5 or v.x + v.w > W + .5 or v.y + v.h > H + .5:
            issues.append("outside the canvas: %s" % v.name)
    active = [v for v in vis if v.type not in PASSIVE]
    for i, a in enumerate(active):
        for b in active[i + 1:]:
            r = inter(a.rect, b.rect)
            if not r:
                continue
            if a.ann.get("overlayOf") == b.name or b.ann.get("overlayOf") == a.name:
                issues.append("intended overlay: %s on %s (the upper visual takes the mouse: no "
                              "tooltips or selection on the lower one)" % (b.name, a.name))
                continue
            issues.append("overlap: %s and %s share %d x %d px"
                          % (a.name, b.name, round(r[2] - r[0]), round(r[3] - r[1])))
            marks.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="#ff4d4d" '
                         'opacity=".35" stroke="#ff4d4d"/>' % (r[0], r[1], r[2] - r[0], r[3] - r[1]))
    ex, ey, ew, eh = largest_empty(page, vis)
    share = ew * eh / float(W * H)
    if share >= 0.04:
        issues.append("largest empty area: %d x %d px at (%d, %d), %.0f %% of the canvas"
                      % (ew, eh, ex, ey, 100 * share))
        marks.append('<rect x="%d" y="%d" width="%d" height="%d" fill="none" stroke="#3987e5" '
                     'stroke-dasharray="2 4"/>' % (ex + 2, ey + 2, ew - 4, eh - 4))
        marks.append(svg_text(ex + ew / 2, ey + eh / 2, "empty %d × %d px" % (ew, eh), 11,
                              "#3987e5", anchor="middle", fit=False))
    data = [v for v in vis if v.type in DATA_TYPES_FRAME or v.type in ("tableEx", "pivotTable")]
    for i, a in enumerate(data):
        for b in data[i + 1:]:
            if a.ann.get("overlayOf") == b.name or b.ann.get("overlayOf") == a.name:
                continue
            side_by_side = (a.x + a.w <= b.x + 1 or b.x + b.w <= a.x + 1) and \
                min(a.y + a.h, b.y + b.h) - max(a.y, b.y) > 0.5 * min(a.h, b.h)
            if side_by_side:
                dt, db = abs(a.y - b.y), abs((a.y + a.h) - (b.y + b.h))
                if dt > .5 or db > .5:
                    issues.append("edges differ: %s and %s (top %d px, bottom %d px)"
                                  % (a.name, b.name, round(dt), round(db)))
    return issues, "".join(marks)


# --------------------------------------------------------------------------- #
# HTML
# --------------------------------------------------------------------------- #
CSS = """
body{margin:0;background:#111;color:#ddd;font:14px/1.45 'Segoe UI',Arial,sans-serif}
header,section{max-width:1300px;margin:0 auto;padding:16px 10px}
h1{font-size:22px;margin:0 0 6px} h2{font-size:18px;margin:28px 0 4px;color:#f0b54a}
h3{font-size:14px;margin:18px 0 6px;color:#fff;font-weight:600}
p.note{color:#a3a19a;margin:4px 0 0;max-width:980px}
svg.state{display:block;width:1280px;height:auto;max-width:100%;border:1px solid #333}
ul{margin:6px 0 0 0;padding-left:18px;color:#c3c2b7;font-size:13px}
li.bad{color:#ff8a8a} li.info{color:#9db9e8}
nav a{color:#9db9e8;margin-right:10px;font-size:13px;white-space:nowrap}
table.sum{border-collapse:collapse;font-size:13px;margin-top:8px}
table.sum td,table.sum th{border:1px solid #333;padding:3px 8px;text-align:left}
"""


def build_html(reports) -> tuple[str, list]:
    parts, toc, summary, ids = [], [], [], []
    for rep in reports:
        parts.append('<section><h1>%s</h1><p class="note">%s · %d pages · %d bookmarks</p>'
                     % (esc(rep.name), esc(rep.folder), len(rep.pages), len(rep.bookmarks)))
        last_page = None
        for sid, page, label, hidden, changed in rep.states():
            if page["name"] != last_page:
                flt = "; ".join(filter_text(f) for f in page["filters"])
                parts.append('<h2 id="%s-%s">Page %s · %s</h2>'
                             % (esc(rep.name), esc(page["name"]), esc(page["name"]), esc(page["display"])))
                if flt:
                    parts.append('<p class="note">page filters: %s</p>' % esc(flt))
                last_page = page["name"]
            vis = [v for v in page["visuals"] if v.name not in hidden]
            body, issues = [], []
            for v in vis:
                s, iss = render_visual(v)
                body.append("<g>%s</g>" % s)
                issues += iss
            liss, marks = layout_checks(page, vis)
            issues += liss
            dom_id = re.sub(r"[^A-Za-z0-9_-]", "_", "%s--%s" % (rep.name, sid))
            ids.append(dom_id)
            toc.append('<a href="#%s">%s</a>' % (dom_id, esc(sid)))
            parts.append('<h3>%s · %s · %d visible, %d hidden</h3>'
                         % (esc(page["name"]), esc(label), len(vis), len(hidden)))
            parts.append('<svg class="state" id="%s" data-state="%s" xmlns="http://www.w3.org/2000/svg" '
                         'viewBox="0 0 %d %d" width="%d" height="%d">'
                         '<rect width="100%%" height="100%%" fill="%s"/>%s%s</svg>'
                         % (dom_id, esc(sid), page["w"], page["h"], page["w"], page["h"],
                            page["bg"], "".join(body), marks))
            lis = []
            if changed:
                shown = sorted(n for n in changed if n not in hidden)
                gone = sorted(n for n in changed if n in hidden)
                lis.append('<li class="info">against the saved state: shows %s; hides %s</li>'
                           % (esc(", ".join(shown) or "-"), esc(", ".join(gone) or "-")))
            for s in issues:
                cls = "info" if s.startswith(("intended", "largest", "edges", "small")) else "bad"
                lis.append('<li class="%s">%s</li>' % (cls, esc(s)))
            parts.append("<ul>%s</ul>" % ("".join(lis) or "<li>no findings</li>"))
            hard = [s for s in issues if not s.startswith(("intended", "largest", "edges", "small"))]
            summary.append((rep.name, sid, len(vis), len(hard), len(issues) - len(hard)))
        parts.append("</section>")
    rows = "".join("<tr><td>%s</td><td>%s</td><td>%d</td><td>%d</td><td>%d</td></tr>"
                   % (esc(a), esc(b), c, d, e) for a, b, c, d, e in summary)
    head = ('<header><h1>PBIR wireframe</h1><p class="note">Boxes at the real positions, texts '
            'and bound fields from the files. Not a Power BI rendering: no data, charts are '
            'frames, text width is an estimate for Segoe UI (about ±5 %%), textbox padding '
            'assumed %d px / %d px, line height %.2f. Red = finding, blue = note.</p>'
            '<nav>%s</nav><table class="sum"><tr><th>report</th><th>state</th><th>visible</th>'
            '<th>findings</th><th>notes</th></tr>%s</table></header>'
            % (TEXT_PAD_X, TEXT_PAD_Y, LINE_HEIGHT, " ".join(toc), rows))
    doc = ('<!doctype html><html lang="en"><head><meta charset="utf-8">'
           '<meta name="viewport" content="width=device-width, initial-scale=1">'
           '<title>PBIR wireframe</title><style>%s</style></head><body>%s%s</body></html>'
           % (CSS, head, "".join(parts)))
    return doc, ids


NODE_SHOTS = r"""
const { chromium } = require('playwright');
const [file, dir] = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1320, height: 900 } });
  await page.goto('file://' + file);
  const ids = await page.$$eval('svg[data-state]', els => els.map(e => e.id));
  for (const id of ids) {
    const el = await page.$('#' + id);
    await el.screenshot({ path: dir + '/' + id + '.png' });
  }
  await browser.close();
  console.log(ids.length + ' PNG files in ' + dir);
})().catch(e => { console.error(e); process.exit(1); });
"""


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="Wireframe preview of PBIR report folders.")
    ap.add_argument("reports", nargs="+", help="one or more <name>.Report folders")
    ap.add_argument("--out", required=True, help="HTML file to write")
    ap.add_argument("--png", help="folder for one PNG per state (needs Node + Playwright)")
    a = ap.parse_args(argv)
    reports = []
    for r in a.reports:
        p = Path(r).resolve()
        if not (p / "definition" / "pages" / "pages.json").exists():
            print("not a PBIR report folder: %s" % p, file=sys.stderr)
            return 2
        reports.append(Report(p))
    doc, ids = build_html(reports)
    out = Path(a.out).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(doc, encoding="utf-8", newline="\n")
    print("%s: %d states, %d KB" % (out, len(ids), len(doc.encode("utf-8")) // 1024))
    if a.png:
        d = Path(a.png).resolve()
        d.mkdir(parents=True, exist_ok=True)
        res = subprocess.run(["node", "-", str(out), str(d)], input=NODE_SHOTS, text=True)
        if res.returncode:
            print("screenshots failed (node/playwright)", file=sys.stderr)
            return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
