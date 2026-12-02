#!/usr/bin/env python3
"""build_report.py - the 5-page "Find Us a Second Earth" storyboard as PBIR.

    python3 -I zweite-erde/powerbi/build_report.py --lang en \
        --out zweite-erde/powerbi/SecondEarth --name SecondEarth
    python3 -I zweite-erde/powerbi/build_report.py --lang de \
        --out zweite-erde/powerbi/ZweiteErde --name ZweiteErde

Writes only <out>/<name>.Report/ (replaced on every run). The semantic model
and the .pbip come from model_build.py. Inputs: modell_felder.json (every bound
field is checked against it), texte.json (all on-screen text),
../data/story_data.json -> zahlen (placeholder values), model_build.py (the
category values per language, read with ast - not imported).

Deterministic: fixed names, no GUIDs, no timestamps.
"""

from __future__ import annotations

import argparse
import ast
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE))
import pbir_lib as L                                          # noqa: E402
from pbir_lib import C, Long, P, DEFAULT                     # noqa: E402

DATA = HERE.parent / "data"

# --------------------------------------------------------------------------- #
# Design tokens (zweite-erde-story.html :root)
# --------------------------------------------------------------------------- #
BG, PANEL, PANEL2 = "#0d0d0d", "#1a1a19", "#262624"
INK, INK2, MUTED, ACCENT = "#ffffff", "#c3c2b7", "#a3a19a", "#f0b54a"
GRID, LINE = "#2b2b29", "#3a3936"
W, H = 1280, 720

COLORS = {
    "Exclusion reason": {"Too hot": "#e66767", "No solid ground": "#56b6a6",
                         "Too cold": "#3987e5", "Unsuitable star": "#9b8fd6",
                         "Several limits combined": "#9b8fd6", "Gravity above 4 g": "#9b8fd6",
                         "Airless": "#9b8fd6", "Not assessable": "#6f6d68",
                         "Not excluded": "#f0b54a"},
    "Verdict": {"Certainly excluded": "#8c4a4a", "Not assessable": "#6f6d68",
                "Unlikely": "#c2831a", "Candidate": "#f0b54a"},
    "Discovery method": {"Transit": "#3987e5", "Radial velocity": "#f0b54a",
                         "Other methods": "#6f6d68"},
    "Group": {"Exoplanet": "#6f6d68", "Solar system": "#ffffff"},
    "Composition": {"Probably rocky": "#c3c2b7", "Gas or ice envelope": "#6f6d68",
                    "Certainly above 4 g": "#e66767"},
}
SINGLE = "#c3c2b7"     # p1s1: one colour for all exoplanets

# English identity column -> German label column (same model, sorted alike)
DE_COLUMN = {"Group": "Gruppe", "Verdict": "Urteil", "Exclusion reason": "Ausschlussgrund",
             "Distance class": "Entfernungsklasse", "Star class": "Sternklasse",
             "Discovery method": "Entdeckung", "Data basis": "Datenlage",
             "Composition": "Zusammensetzung", "Shortlist tier": "Shortlist-Stufe",
             "Notes": "Hinweise"}

# Axis ranges (from the model data, 01.12.2026): fixed so the p1 overlay
# lines up with the main scatter and p1/p2 share one frame.
INSOLATION_RANGE = (0.0001, 1000000)
RADIUS_RANGE = (0.3, 100)
MASS_RANGE = (0.05, 10000)
GRAVITY_RANGE = (0.04, 1000)

FAMOUS = ["Kepler-452 b", "Kepler-22 b", "K2-18 b"]

# Labels the storyboard needs that texte.json (final) does not define. Each is
# derived from existing labels where possible; the rest uses the strings below
# (marked in the build output so they can move into texte.json).
DERIVED_LABELS = {
    "col_radius": lambda t: t.short("axis_radius"),
    "col_quality": lambda t: t.short("axis_quality"),
    "col_score_min": lambda t: t.label("col_score") + " min",
    "col_score_max": lambda t: t.label("col_score") + " max",
    "col_gravity_low": lambda t: t.label("col_gravity") + " min",
    "col_gravity_high": lambda t: t.label("col_gravity") + " max",
    "kpi_share_excluded": lambda t: "% " + t.label("kpi_excluded"),
    "kpi_avg_score": lambda t: "\u00d8 " + t.label("col_score"),
}
OPTIONAL_LABELS = {
    "kpi_in_chart": {"en": "Planets in the chart", "de": "Planeten im Bild"},
    "kpi_cand_strict": {"en": "Candidates, strict", "de": "Kandidaten, streng"},
    "kpi_cand_generous": {"en": "Candidates, generous", "de": "Kandidaten, gro\u00dfz\u00fcgig"},
    "col_chance_strict": {"en": "Chance, strict", "de": "Chance, streng"},
    "col_chance_generous": {"en": "Chance, generous", "de": "Chance, gro\u00dfz\u00fcgig"},
    "col_verdict": {"en": "Verdict", "de": "Urteil"},
}


# --------------------------------------------------------------------------- #
# Inputs
# --------------------------------------------------------------------------- #
def model_values() -> dict:
    """Category values EN -> DE, read from model_build.py without importing it."""
    src = (HERE / "model_build.py").read_text(encoding="utf-8")
    consts = {}
    for node in ast.parse(src).body:
        if isinstance(node, ast.Assign) and len(node.targets) == 1 \
                and isinstance(node.targets[0], ast.Name):
            try:
                consts[node.targets[0].id] = ast.literal_eval(node.value)
            except ValueError:
                pass

    def pairs(*objs):
        out = {}
        for o in objs:
            for t in (o.values() if isinstance(o, dict) else [o]):
                out[t[0]] = t[1]
        return out

    return {
        "Group": {"Exoplanet": "Exoplanet", "Solar system": "Sonnensystem"},
        "Verdict": pairs(consts["VERDICT"]),
        "Exclusion reason": pairs(consts["REASON"], consts["REASON_MIXED"],
                                  consts["REASON_NA"], consts["REASON_NONE"]),
        "Discovery method": pairs(consts["METHOD"], consts["METHOD_OTHER"]),
        "Composition": pairs(consts["COMP_ROCKY"], consts["COMP_GAS"], consts["COMP_HEAVY"]),
        "Shortlist tier": pairs(consts["TIER"]),
    }


GERMAN_NUM = re.compile(r"^-?\d{1,3}(\.\d{3})+(,\d+)?$|^-?\d+,\d+$")


class Texts:
    def __init__(self, lang: str):
        self.lang = lang
        self.t = json.loads((HERE / "texte.json").read_text(encoding="utf-8"))
        self.z = json.loads((DATA / "story_data.json").read_text(encoding="utf-8"))["zahlen"]
        self.missing = []

    def num(self, key: str) -> str:
        if key not in self.z:
            raise KeyError("unknown placeholder {{%s}} (not in story_data.json zahlen)" % key)
        v = str(self.z[key])
        if self.lang == "en" and GERMAN_NUM.match(v):
            v = v.replace(".", "\x00").replace(",", ".").replace("\x00", ",")
        return v

    def fill(self, s: str) -> str:
        return re.sub(r"\{\{(\w+)\}\}", lambda m: self.num(m.group(1)), s)

    def pick(self, node) -> str:
        if not isinstance(node, dict) or self.lang not in node:
            raise KeyError("text without %r: %r" % (self.lang, node))
        return self.fill(node[self.lang])

    def label(self, key: str) -> str:
        node = self.t["labels"].get(key)
        if node is None:
            if key in DERIVED_LABELS:
                return DERIVED_LABELS[key](self)
            if key in OPTIONAL_LABELS:
                self.missing.append(key)
                return OPTIONAL_LABELS[key][self.lang]
            raise KeyError("labels.%s missing in texte.json" % key)
        return self.pick(node)

    def short(self, key: str) -> str:
        """Axis label without the ', log scale' tail - for tooltips/headers."""
        return self.label(key).split(", ")[0]


# --------------------------------------------------------------------------- #
# Builder
# --------------------------------------------------------------------------- #
class Builder:
    def __init__(self, lang: str):
        self.lang = lang
        self.tx = Texts(lang)
        self.m = L.Model(HERE / "modell_felder.json")
        self.values = model_values()
        self.pages: list[L.Page] = []
        self.bookmarks, self.groups = [], []

    # ---- fields ---------------------------------------------------------- #
    def c(self, name):            # identity column (English, language-neutral)
        return self.m.col("Planets", name)

    def lc(self, name):           # label column in the report language
        return self.m.col("Planets", DE_COLUMN[name] if self.lang == "de" else name)

    def k(self, name):
        return self.m.measure("Key figures", name)

    def val(self, column, en_value):
        """Category value as it appears in the label column of this language."""
        if self.lang == "en":
            return en_value
        return self.values[column][en_value]

    # ---- common visuals --------------------------------------------------- #
    def text_runs(self, *blocks):
        return [list(b) for b in blocks]

    def chrome(self, page: L.Page, pid: str):
        tx = self.tx
        page.add(L.shape("%s_band" % pid, 0, 0, W, 56, PANEL, z=0))
        page.add(L.shape("%s_panel" % pid, 16, 72, 340, 632, PANEL, z=0))
        page.add(L.textbox("%s_title" % pid, 16, 6, 330, 46, [
            [L.run(tx.pick(tx.t["report"]["title"]), size=13, color_hex=INK, bold=True)],
            [L.run(tx.pick(tx.t["report"]["subtitle"]), size=8, color_hex=MUTED)]], z=1000))
        x = 360
        for i, (key, pg) in enumerate(sorted(tx.t["pages"].items())):
            active = key == pid
            page.add(L.action_button(
                "%s_nav_%s" % (pid, key), x + i * 112, 12, 104, 32, tx.pick(pg["nav"]),
                fill_hex=ACCENT if active else PANEL2, text_hex=BG if active else INK2,
                size=10, bold=active, hover_hex=None if active else LINE,
                link=None if active else ("PageNavigation", PAGE_NAMES[key]),
                z=1100))
        page.add(L.textbox("%s_source" % pid, 928, 6, 336, 46, [
            [L.run(tx.pick(tx.t["report"]["source"]), size=7.5, color_hex=MUTED)]], z=1000))
        pg = tx.t["pages"][pid]
        page.add(L.textbox("%s_pagetitle" % pid, 28, 82, 316, 64, [
            [L.run(tx.pick(pg["title"]), size=14, color_hex=INK, bold=True)]], z=1000))
        page.add(L.textbox("%s_footer" % pid, 28, 652, 316, 44, [
            [L.run(tx.label("footer"), size=7.5, color_hex=MUTED)]], z=1000))

    def chart_title(self, page, pid, x=372, w=892):
        tx = self.tx
        page.add(L.textbox("%s_charttitle" % pid, x, 72, w, 32, [
            [L.run(tx.pick(tx.t["pages"][pid]["chart_title"]), size=9, color_hex=INK2)]],
            z=1000))

    def steps(self, page, pid):
        """Step buttons, active-step underline and step text per step.
        Returns {step_id: [visual names that belong to that step]}."""
        tx = self.tx
        steps = tx.t["pages"][pid]["steps"]
        n = len(steps)
        gap, x0, wtot = 6, 28, 316
        bw = (wtot - gap * (n - 1)) / n
        per = {}
        for i, s in enumerate(steps):
            sid = s["id"]
            bx = round(x0 + i * (bw + gap), 2)
            page.add(L.action_button(
                "%s_btn" % sid, bx, 154, round(bw, 2), 36, tx.pick(s["label"]),
                fill_hex=PANEL2, text_hex=INK2, size=9 if n <= 3 else 8, hover_hex=LINE,
                link=("Bookmark", sid), tooltip="%s %d" % (tx.label("step"), i + 1), z=1200))
            ind = page.add(L.shape("%s_mark" % sid, bx, 192, round(bw, 2), 3, ACCENT,
                                   z=1210, role="indicator"))
            body = page.add(L.textbox("%s_text" % sid, 28, 206, 316, 356, [
                [L.run(tx.pick(s["head"]), size=13, color_hex=ACCENT, bold=True)],
                [L.run(" ", size=6, color_hex=INK2)],
                [L.run(tx.pick(s["body"]), size=10.5, color_hex=INK2)]], z=1000))
            per[sid] = [ind.name, body.name]
        return per

    def kpis(self, page, pid, measures, y=616, h=88, x0=372, wtot=892):
        n = len(measures)
        gap = 12
        w = (wtot - gap * (n - 1)) / n
        for i, (mname, label_key) in enumerate(measures):
            f = self.k(mname)
            v = L.Visual(
                "%s_kpi_%d" % (pid, i + 1), "card", round(x0 + i * (w + gap), 2), y,
                round(w, 2), h, z=1500,
                query=L.query_state({"Values": [L.projection(f, self.tx.label(label_key))]}),
                objects={"labels": [P(color=C(INK), fontSize=22,
                                      fontFamily=L.SEGOE_SEMIBOLD)],
                         "categoryLabels": [P(show=True, color=C(MUTED), fontSize=9)]},
                vco=L.container(background=PANEL, radius=6), role="kpi")
            page.add(v)

    # ---- chart builders --------------------------------------------------- #
    def axis(self, *, title, rng=None, log=False, show_grid=True):
        props = dict(show=True, showAxisTitle=True, titleText=title, titleColor=C(MUTED),
                     titleFontSize=9, labelColor=C(MUTED), fontSize=8,
                     gridlineShow=show_grid, gridlineColor=C(GRID))
        if log:
            props["axisScale"] = "log"
        if rng:
            props["start"], props["end"] = float(rng[0]), float(rng[1])
        return [P(**props)]

    def color_rules(self, column, legend_field, keys=None, palette=None):
        rules = []
        for en, hexcode in dict(COLORS[column], **(palette or {})).items():
            if keys and en not in keys:
                continue
            rules.append(P(L.category_selector(legend_field, self.val(column, en)),
                           fill=C(hexcode)))
        return rules

    def tooltips(self):
        tx = self.tx
        return [L.projection(L.Agg(self.c("Star"), 3), tx.label("col_star")),
                L.projection(L.Agg(self.c("Distance ly"), 0), tx.label("col_distance")),
                L.projection(L.Agg(self.lc("Verdict"), 3), tx.label("col_verdict"))]

    def scatter(self, name, rect, *, x, y, x_label, y_label, x_rng, y_rng, legend=None,
                single=None, filters=(), legend_show=True, labels=False, bubble=-25,
                hidden=False, ref_lines=None, overlay_of=None, x_log=True, y_log=True,
                color_keys=None, palette=None):
        tx = self.tx
        planet = self.c("Planet")
        roles = {"Category": [L.projection(planet, active=True)],
                 "X": [L.projection(L.Agg(self.c(x), 0), tx.short(x_label))],
                 "Y": [L.projection(L.Agg(self.c(y), 0), tx.short(y_label))],
                 "Tooltips": self.tooltips()}
        objects = {
            "categoryAxis": self.axis(title=tx.label(x_label), rng=x_rng, log=x_log),
            "valueAxis": self.axis(title=tx.label(y_label), rng=y_rng, log=y_log),
            "legend": [P(show=bool(legend) and legend_show, position="Top",
                         labelColor=C(INK2), fontSize=9, showTitle=False)],
            "bubbles": [P(bubbleSize=Long(bubble))],
            "categoryLabels": [P(show=labels, color=C(INK), fontSize=9)],
        }
        if legend:
            lf = self.lc(legend)
            roles["Series"] = [L.projection(lf)]
            objects["dataPoint"] = self.color_rules(legend, lf, color_keys, palette)
        else:
            objects["dataPoint"] = [P(fill=C(single or SINGLE))]
        if ref_lines:
            objects["y1AxisReferenceLine"] = ref_lines
        v = L.Visual(name, "scatterChart", *rect, z=1300 if not overlay_of else 1400,
                     query=L.query_state(roles), objects=objects,
                     options={"allowOverlappingPointsSample": True},
                     vco=L.container(), filters=list(filters), hidden=hidden,
                     role="chart", overlay_of=overlay_of)
        return v

    def f_in(self, owner, column, values, exclude=False, label=False):
        f = self.lc(column) if label else self.c(column)
        vals = [self.val(column, v) for v in values] if label else values
        return L.filter_in(owner, f, vals, exclude=exclude)

    def exo(self, owner):
        return L.filter_in(owner, self.c("Group"), ["Exoplanet"])

    def bar(self, name, rect, *, category, value, value_label, colors_from=None, single=None,
            filters=(), sort=None, hidden=False, title=None, labels_format=None):
        tx = self.tx
        roles = {"Category": [L.projection(category, active=True)],
                 "Y": [L.projection(value, value_label)]}
        objects = {
            "categoryAxis": [P(show=True, showAxisTitle=False, labelColor=C(INK2), fontSize=9)],
            "valueAxis": [P(show=False, showAxisTitle=False, gridlineShow=False)],
            "labels": [P(show=True, color=C(INK2), fontSize=9)],
            "legend": [P(show=False)],
        }
        if colors_from:
            objects["dataPoint"] = self.color_rules(colors_from, category)
        else:
            objects["dataPoint"] = [P(fill=C(single or ACCENT))]
        return L.Visual(name, "barChart", *rect, z=1300, query=L.query_state(roles),
                        objects=objects, sort=sort, vco=L.container(title=title),
                        filters=list(filters), hidden=hidden, role="chart")

    def table(self, name, rect, cols, *, filters=(), sort=None, hidden=False, size=9,
              title=None, role="chart"):
        roles = {"Values": [L.projection(f, dn) for f, dn in cols]}
        objects = {
            "columnHeaders": [P(fontColor=C(MUTED), backColor=C(PANEL), fontSize=size,
                                fontFamily=L.SEGOE_SEMIBOLD)],
            "values": [P(fontColorPrimary=C(INK), backColorPrimary=C(PANEL),
                         fontColorSecondary=C(INK), backColorSecondary=C(PANEL2),
                         fontSize=size)],
            "grid": [P(gridHorizontal=True, gridHorizontalColor=C(LINE), gridVertical=False,
                       outlineColor=C(LINE), rowPadding=4)],
        }
        return L.Visual(name, "tableEx", *rect, z=1300, query=L.query_state(roles),
                        objects=objects, sort=sort, vco=L.container(title=title),
                        filters=list(filters), hidden=hidden, role=role)

    def light_labels(self, page, pid, x_left, x_right_end):
        tx = self.tx
        page.add(L.textbox("%s_lesslight" % pid, x_left, 586, 160, 20, [
            [L.run("← " + tx.label("less_light"), size=8, color_hex=MUTED)]], z=1000))
        page.add(L.textbox("%s_morelight" % pid, x_right_end - 130, 586, 130, 20, [
            [L.run(tx.label("more_light") + " →", size=8, color_hex=MUTED)]], z=1000))

    # ---- step mechanics ------------------------------------------------- #
    def finish_page(self, page, pid, per_step):
        """per_step: {sid: [visual names shown only in that step]}. First step =
        saved default (others isHidden); one bookmark per step; group pid."""
        tx = self.tx
        order = [s["id"] for s in tx.t["pages"][pid]["steps"]]
        toggled = sorted({n for names in per_step.values() for n in names})
        first = set(per_step[order[0]])
        for v in page.visuals:
            v.hidden = v.name in toggled and v.name not in first
        nav = tx.pick(tx.t["pages"][pid]["nav"])
        for s in tx.t["pages"][pid]["steps"]:
            sid = s["id"]
            hidden = {n for n in toggled if n not in per_step[sid]}
            self.bookmarks.append(L.bookmark(sid, "%s · %s" % (nav, tx.pick(s["label"])),
                                             page, hidden, toggled))
        self.groups.append((pid, nav, order))
        self.pages.append(page)

    # ---- pages -------------------------------------------------------------- #
    def p1(self):
        pid = "p1"
        page = L.Page(PAGE_NAMES[pid], self.tx.pick(self.tx.t["pages"][pid]["nav"]))
        self.chrome(page, pid)
        self.chart_title(page, pid)
        per = self.steps(page, pid)
        rect = (372, 108, 892, 476)
        common = dict(x="Insolation", y="Radius", x_label="axis_insolation",
                      y_label="axis_radius", x_rng=INSOLATION_RANGE, y_rng=RADIUS_RANGE)
        incat = lambda o: L.filter_in(o, self.c("In catalog chart"), [True])   # noqa: E731
        s1 = page.add(self.scatter("p1_scatter_s1", rect, **common, single=SINGLE,
                                   filters=[self.exo("p1s1"), incat("p1s1")]))
        s2 = page.add(self.scatter("p1_scatter_s2", rect, **common, legend="Discovery method",
                                   filters=[self.exo("p1s2"), incat("p1s2")]))
        s3 = page.add(self.scatter("p1_scatter_s3", rect, **common, legend="Group",
                                   legend_show=False, filters=[incat("p1s3")]))
        s3b = page.add(self.scatter(
            "p1_scatter_s3_solar", rect, **common, legend="Group", legend_show=False,
            labels=True, bubble=10, overlay_of=s3.name,
            filters=[L.filter_in("p1s3b", self.c("Group"), ["Solar system"]),
                     incat("p1s3b")]))
        self.light_labels(page, pid, 372, 1264)
        per["p1s1"].append(s1.name)
        per["p1s2"].append(s2.name)
        per["p1s3"] += [s3.name, s3b.name]
        self.kpis(page, pid, [("Planets", "kpi_planets"), ("Planets in chart", "kpi_in_chart"),
                              ("Share excluded", "kpi_share_excluded")])
        self.finish_page(page, pid, per)

    def p2(self):
        pid = "p2"
        tx = self.tx
        page = L.Page(PAGE_NAMES[pid], tx.pick(tx.t["pages"][pid]["nav"]))
        self.chrome(page, pid)
        self.chart_title(page, pid)
        per = self.steps(page, pid)
        page.add(L.textbox("p2_method", 28, 572, 316, 76, [
            [L.run(tx.pick(tx.t["report"]["method_note"]), size=8, color_hex=MUTED)]], z=1000))
        rect = (372, 108, 612, 476)
        common = dict(x="Insolation", y="Radius", x_label="axis_insolation",
                      y_label="axis_radius", x_rng=INSOLATION_RANGE, y_rng=RADIUS_RANGE)

        def base(o):
            return [self.exo(o), L.filter_in(o, self.c("In catalog chart"), [True])]

        s1 = page.add(self.scatter("p2_scatter_s1", rect, **common, legend="Exclusion reason",
                                   filters=base("p2s1")))
        s2 = page.add(self.scatter("p2_scatter_s2", rect, **common, legend="Exclusion reason",
                                   filters=base("p2s2") + [self.f_in(
                                       "p2s2", "Exclusion reason", ["Too hot"], exclude=True)]))
        s3 = page.add(self.scatter("p2_scatter_s3", rect, **common, legend="Exclusion reason",
                                   filters=base("p2s3") + [self.f_in(
                                       "p2s3", "Exclusion reason", ["Too hot", "No solid ground"],
                                       exclude=True)]))
        s4 = page.add(self.scatter("p2_scatter_s4", rect, **common, legend="Verdict",
                                   color_keys={"Unlikely", "Candidate"},
                                   filters=base("p2s4") + [self.f_in(
                                       "p2s4", "Exclusion reason", ["Not excluded"])]))
        self.light_labels(page, pid, 372, 984)
        reason = self.lc("Exclusion reason")
        page.add(self.bar("p2_bar_reasons", (996, 108, 268, 476), category=reason,
                          value=self.k("Planets"), value_label=tx.label("kpi_planets"),
                          colors_from="Exclusion reason", filters=[self.exo("p2bar")],
                          sort={"sort": [{"field": reason.expr(), "direction": "Ascending"}],
                                "isDefaultSort": False}))
        for sid, v in zip(["p2s1", "p2s2", "p2s3", "p2s4"], [s1, s2, s3, s4]):
            per[sid].append(v.name)
        self.kpis(page, pid, [("Certainly excluded", "kpi_excluded"),
                              ("Still in the race", "kpi_in_race"),
                              ("Candidates", "kpi_candidates"),
                              ("Candidates strict", "kpi_cand_strict"),
                              ("Candidates generous", "kpi_cand_generous")])
        self.finish_page(page, pid, per)

    def p3(self):
        pid = "p3"
        tx = self.tx
        page = L.Page(PAGE_NAMES[pid], tx.pick(tx.t["pages"][pid]["nav"]))
        self.chrome(page, pid)
        self.chart_title(page, pid)
        per = self.steps(page, pid)
        rect = (372, 108, 892, 496)
        lines = [
            P({"id": "1"}, show=True, displayName=tx.label("line_4g"), value=4.0,
              lineColor=C("#e66767"), transparency=0, style="dashed", position="front",
              dataLabelShow=True, dataLabelColor=C("#e66767"), dataLabelText="Name",
              dataLabelHorizontalPosition="left", dataLabelVerticalPosition="above"),
            P({"id": "2"}, show=True, displayName="1 g", value=1.0, lineColor=C(MUTED),
              transparency=60, style="dotted", position="behind", dataLabelShow=False),
        ]
        common = dict(x="Mass", y="Gravity", x_label="axis_mass", y_label="axis_gravity",
                      x_rng=MASS_RANGE, y_rng=GRAVITY_RANGE, ref_lines=lines)

        def base(o):
            return [L.filter_in(o, self.c("Gravity measured"), [True])]

        s1 = page.add(self.scatter("p3_scatter_s1", rect, **common, legend="Composition",
                                   filters=base("p3s1") + [self.exo("p3s1")]))
        s2 = page.add(self.scatter("p3_scatter_s2", rect, **common, legend="Composition",
                                   filters=base("p3s2") + [self.exo("p3s2"), self.f_in(
                                       "p3s2", "Composition", ["Certainly above 4 g"])]))
        s3 = page.add(self.scatter("p3_scatter_s3", rect, **common, legend="Group", labels=False,
                                   palette={"Exoplanet": COLORS["Composition"]["Probably rocky"]},
                                   filters=base("p3s3") + [self.f_in(
                                       "p3s3", "Composition", ["Probably rocky"])]))
        for sid, v in zip(["p3s1", "p3s2", "p3s3"], [s1, s2, s3]):
            per[sid].append(v.name)
        self.kpis(page, pid, [("Measured gravity", "kpi_measured_gravity")],
                  x0=372, wtot=280)
        self.finish_page(page, pid, per)

    def p4(self):
        pid = "p4"
        tx = self.tx
        page = L.Page(PAGE_NAMES[pid], tx.pick(tx.t["pages"][pid]["nav"]))
        self.chrome(page, pid)
        self.chart_title(page, pid)
        per = self.steps(page, pid)
        common = dict(x="Chance", y="Quality", x_label="axis_chance", y_label="axis_quality",
                      x_rng=(0, 1), y_rng=(0, 100), x_log=False, y_log=False,
                      legend="Verdict", color_keys={"Unlikely", "Candidate"}, bubble=-10)

        def base(o):
            return [self.exo(o), self.f_in(o, "Verdict", ["Unlikely", "Candidate"])]

        wide = page.add(self.scatter("p4_scatter_wide", (372, 108, 892, 596), **common,
                                     filters=base("p4w")))
        narrow = page.add(self.scatter("p4_scatter_narrow", (372, 108, 520, 596), **common,
                                       filters=base("p4n")))
        planet = self.c("Planet")
        famous = page.add(self.table(
            "p4_table_famous", (904, 108, 360, 150),
            [(planet, tx.label("col_planet")),
             (self.c("Radius"), tx.label("col_radius")),
             (self.c("Chance"), tx.label("col_chance")),
             (self.c("Quality"), tx.label("col_quality")),
             (self.c("Score"), tx.label("col_score"))],
            filters=[L.filter_in("p4famous", planet, FAMOUS)],
            sort=L.sort_by(self.c("Score"))))

        def top(name, col, title):
            v = L.Agg(self.c(col), 0)
            return self.bar(name, (904, 108, 360, 596), category=planet, value=v,
                            value_label=tx.label("col_score"), single=ACCENT, title=title,
                            filters=[self.exo(name), L.filter_topn(name, planet, self.c(col), 12)],
                            sort={"sort": [{"field": v.expr(), "direction": "Descending"}],
                                  "isDefaultSort": False})

        b3 = page.add(top("p4_bar_score", "Score", tx.label("with_atmosphere")))
        b4 = page.add(top("p4_bar_score_wo", "Score without atmosphere",
                          tx.label("without_atmosphere")))
        per["p4s1"].append(wide.name)
        per["p4s2"] += [narrow.name, famous.name]
        per["p4s3"] += [narrow.name, b3.name]
        per["p4s4"] += [narrow.name, b4.name]
        self.finish_page(page, pid, per)

    def p5(self):
        pid = "p5"
        tx = self.tx
        page = L.Page(PAGE_NAMES[pid], tx.pick(tx.t["pages"][pid]["nav"]),
                      filters=[L.filter_in("p5page", self.c("Group"), ["Exoplanet"]),
                               L.filter_in("p5page", self.c("Tier order"), [Long(1), Long(2), Long(3)])])
        self.chrome(page, pid)
        self.chart_title(page, pid)
        per = self.steps(page, pid)
        slicers = [("Shortlist tier", "slicer_tier", True), ("Distance class", "slicer_distance", True),
                   ("Star class", "slicer_star", True), ("Gravity measured", "slicer_measured", False)]
        sw = (892 - 3 * 12) / 4
        for i, (col, key, is_label) in enumerate(slicers):
            f = self.lc(col) if is_label else self.c(col)
            general = {"orientation": 1.0}
            objects = {
                "data": [P(mode="Basic")],
                "header": [P(show=True, text=tx.label(key), fontColor=C(MUTED), textSize=9)],
                "items": [P(fontColor=C(INK2), background=C(PANEL2), textSize=9)],
                "selection": [P(singleSelect=False, selectAllCheckboxEnabled=False)],
            }
            gp = P(**general)
            if col == "Shortlist tier":
                gp["properties"]["filter"] = L.slicer_selection(
                    f, [self.val("Shortlist tier", "A · Core")])
            objects["general"] = [gp]
            page.add(L.Visual("p5_slicer_%d" % (i + 1), "slicer", round(372 + i * (sw + 12), 2),
                              108, round(sw, 2), 64, z=1500,
                              query=L.query_state({"Values": [L.projection(f, tx.label(key),
                                                                           active=True)]}),
                              objects=objects, vco=L.container(background=PANEL, radius=6),
                              role="slicer"))
        planet, score = self.c("Planet"), self.c("Score")
        page.add(self.table("p5_cards", (372, 184, 892, 176), [
            (planet, tx.label("col_planet")), (self.c("Distance ly"), tx.label("col_distance")),
            (score, tx.label("col_score")), (self.c("Chance"), tx.label("col_chance")),
            (self.c("Gravity"), tx.label("col_gravity"))], sort=L.sort_by(score), size=11))
        page.add(self.table("p5_table", (372, 368, 892, 240), [
            (planet, tx.label("col_planet")), (self.c("Star"), tx.label("col_star")),
            (self.c("Distance ly"), tx.label("col_distance")),
            (score, tx.label("col_score")), (self.c("Score min"), tx.label("col_score_min")),
            (self.c("Score max"), tx.label("col_score_max")),
            (self.c("Chance"), tx.label("col_chance")),
            (self.c("Chance strict"), tx.label("col_chance_strict")),
            (self.c("Chance generous"), tx.label("col_chance_generous")),
            (self.c("Gravity"), tx.label("col_gravity")),
            (self.c("Gravity low"), tx.label("col_gravity_low")),
            (self.c("Gravity high"), tx.label("col_gravity_high")),
            (self.lc("Star class"), tx.label("col_star_class")),
            (self.lc("Shortlist tier"), tx.label("col_tier")),
            (self.lc("Notes"), tx.label("col_notes"))], sort=L.sort_by(score), size=8))
        self.kpis(page, pid, [("Planets", "kpi_planets"), ("Nearest distance ly", "kpi_nearest"),
                              ("Average score", "kpi_avg_score")])
        self.finish_page(page, pid, per)

    def build(self):
        for p in (self.p1, self.p2, self.p3, self.p4, self.p5):
            p()
        return self


PAGE_NAMES = {"p1": "p1_catalog", "p2": "p2_sieve", "p3": "p3_gravity", "p4": "p4_ranking",
              "p5": "p5_shortlist"}


def theme(name: str) -> dict:
    """Registered custom theme: dark palette, Segoe UI. Structure as in the
    Desktop-registered Daten-WG theme (D) / reportThemeSchema (S)."""
    data_colors = ["#f0b54a", "#3987e5", "#e66767", "#56b6a6", "#9b8fd6", "#c2831a",
                   "#6f6d68", "#8c4a4a"]
    solid = lambda h: {"solid": {"color": h}}                     # noqa: E731
    axis = {"labelColor": solid(MUTED), "titleColor": solid(MUTED), "gridlineColor": solid(GRID),
            "fontFamily": "Segoe UI"}
    return {
        "name": name,
        "dataColors": data_colors,
        "foreground": INK, "foregroundNeutralSecondary": INK2, "foregroundNeutralTertiary": MUTED,
        "background": PANEL, "backgroundLight": PANEL2, "backgroundNeutral": LINE,
        "tableAccent": ACCENT, "good": "#56b6a6", "bad": "#e66767", "neutral": MUTED,
        "textClasses": {
            "title": {"fontFace": "Segoe UI Semibold", "fontSize": 11, "color": INK},
            "header": {"fontFace": "Segoe UI Semibold", "fontSize": 10, "color": INK2},
            "label": {"fontFace": "Segoe UI", "fontSize": 9, "color": MUTED},
            "callout": {"fontFace": "Segoe UI Semibold", "fontSize": 24, "color": INK},
        },
        "visualStyles": {
            "*": {"*": {
                "background": [{"show": False}],
                "border": [{"show": False}],
                "dropShadow": [{"show": False}],
                "title": [{"fontColor": solid(INK), "fontFamily": "Segoe UI Semibold",
                           "fontSize": 10}],
                "visualTooltip": [{"background": solid(PANEL2), "titleFontColor": solid(MUTED),
                                   "valueFontColor": solid(INK)}],
                "categoryAxis": [axis], "valueAxis": [axis],
                "legend": [{"labelColor": solid(INK2), "fontFamily": "Segoe UI"}],
            }},
            "page": {"*": {
                "background": [{"color": solid(BG), "transparency": 0}],
                "outspace": [{"color": solid(BG), "transparency": 0}],
            }},
            "tableEx": {"*": {
                "columnHeaders": [{"fontColor": solid(MUTED), "backColor": solid(PANEL)}],
                "values": [{"fontColorPrimary": solid(INK), "backColorPrimary": solid(PANEL),
                            "fontColorSecondary": solid(INK), "backColorSecondary": solid(PANEL2)}],
            }},
            "slicer": {"*": {
                "items": [{"fontColor": solid(INK2), "background": solid(PANEL2)}],
                "header": [{"fontColor": solid(MUTED)}],
            }},
        },
    }


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--lang", choices=["en", "de"], required=True)
    ap.add_argument("--out", required=True, help="folder that holds <name>.SemanticModel")
    ap.add_argument("--name", required=True)
    ap.add_argument("--base-theme", help="optional path to a Desktop-saved "
                    "Fluent2-CY26SU05.json to place under StaticResources/SharedResources")
    a = ap.parse_args(argv)
    b = Builder(a.lang).build()
    theme_file = "%sTheme.json" % a.name
    rep = L.write_report(Path(a.out), a.name, b.pages, b.bookmarks, b.groups, theme(a.name),
                         theme_file, Path(a.base_theme) if a.base_theme else None)
    n_vis = sum(len(p.visuals) for p in b.pages)
    print("%s: %d pages, %d visuals, %d bookmarks in %d groups"
          % (rep, len(b.pages), n_vis, len(b.bookmarks), len(b.groups)))
    if not (Path(a.out) / ("%s.SemanticModel" % a.name)).is_dir():
        print("WARNING: %s.SemanticModel not found next to the report" % a.name)
    if b.tx.missing:
        print("NOTE: labels not in texte.json, built-in fallback used: "
              + ", ".join(sorted(set(b.tx.missing))))
    return 0


if __name__ == "__main__":
    sys.exit(main())
