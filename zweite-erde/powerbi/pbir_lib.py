"""pbir_lib.py - small, dependency-free writer for PBIR report folders.

Builds the JSON documents of a Power BI enhanced report format (PBIR) folder:
report.json, pages, visuals, bookmarks, the registered custom theme.

Provenance of the shapes used here (see README-REPORT.md for the full table):
  D  = seen in PBIR files written by Power BI Desktop (fabric-apps-demo reports,
       mockup-live sample) - strongest evidence
  R  = this repo's PBIR writer (.claude/skills/mockup-to-powerbi), parts
       marked VERIFIZIERT there were checked in Desktop
  S  = only Microsoft's JSON schema (structure valid, semantics not proven)
  M  = from memory of Desktop output, schema-valid but not seen on disk here

Everything is deterministic: names are passed in or derived from names with
sha1, no random GUIDs, no timestamps.
"""

from __future__ import annotations

import hashlib
import json
import re
import shutil
import uuid
from pathlib import Path

# --------------------------------------------------------------------------- #
# Schema versions (same as the Desktop-written sample report where it has the
# file type; visualContainer 2.9.0 = reportVersionAtImport.visual of the
# Fluent2-CY26SU05 base theme and the version this repo's writer emits)
# --------------------------------------------------------------------------- #
DEF = "https://developer.microsoft.com/json-schemas/fabric/item/report/definition/"
VERSIONS = {
    "visualContainer": "2.9.0",
    "page": "2.1.0",
    "report": "3.3.0",
    "bookmark": "2.1.0",
    "bookmarksMetadata": "1.0.0",
    "pagesMetadata": "1.1.0",
    "versionMetadata": "1.0.0",
}
DEFINITION_PBIR = ("https://developer.microsoft.com/json-schemas/fabric/item/report/"
                   "definitionProperties/2.0.0/schema.json")
PLATFORM = ("https://developer.microsoft.com/json-schemas/fabric/gitIntegration/"
            "platformProperties/2.0.0/schema.json")

NAME_RX = re.compile(r"^[A-Za-z0-9_-]{1,50}$")


def schema(kind: str) -> str:
    return "%s%s/%s/schema.json" % (DEF, kind, VERSIONS[kind])


def stable_id(*parts: str, n: int = 20) -> str:
    """Deterministic 20-hex id (Desktop uses 20-character ids for names)."""
    return hashlib.sha1("|".join(parts).encode("utf-8")).hexdigest()[:n]


def stable_uuid(*parts: str) -> str:
    return str(uuid.uuid5(uuid.NAMESPACE_URL, "zweite-erde/" + "/".join(parts)))


# --------------------------------------------------------------------------- #
# Literals and formatting properties
# --------------------------------------------------------------------------- #
class Long(int):
    """Integer literal with suffix L (Desktop: bubbleSize -20L, rowCount 1L)."""


def _num(x) -> str:
    if isinstance(x, Long):
        return "%dL" % int(x)
    x = float(x)
    if x.is_integer() and abs(x) < 1e15:
        return "%dD" % int(x)
    return "%sD" % repr(x)


def literal_value(v) -> str:
    if isinstance(v, bool):
        return "true" if v else "false"
    if v is None:
        return "null"
    if isinstance(v, (int, float)):
        return _num(v)
    return "'%s'" % str(v).replace("'", "''")


def lit(v) -> dict:
    return {"expr": {"Literal": {"Value": literal_value(v)}}}


def color(hexcode: str) -> dict:
    return {"solid": {"color": lit(hexcode)}}


class Raw(dict):
    """Already-encoded property value (passed through unchanged)."""


def C(hexcode: str) -> Raw:
    return Raw(color(hexcode))


def P(selector: dict | None = None, **props) -> dict:
    """One formatting entry: {"properties": {...}, "selector": ...}.
    Plain values become literals; Raw values pass through."""
    out = {}
    for k, v in props.items():
        out[k] = v if isinstance(v, Raw) else lit(v)
    entry = {"properties": out}
    if selector is not None:
        entry["selector"] = selector
    return entry


DEFAULT = {"id": "default"}
# Font family literals in the form Desktop writes them (D)
SEGOE = "'Segoe UI', wf_segoe-ui_normal, helvetica, arial, sans-serif"
SEGOE_SEMIBOLD = "'Segoe UI Semibold', wf_segoe-ui_semibold, helvetica, arial, sans-serif"
SEGOE_BOLD = "'Segoe UI Bold', wf_segoe-ui_bold, helvetica, arial, sans-serif"          # R (VERIFIZIERT) + D: state selector of buttons/shapes


# --------------------------------------------------------------------------- #
# Model fields
# --------------------------------------------------------------------------- #
class ModelError(Exception):
    pass


class Field:
    def __init__(self, kind: str, entity: str, prop: str):
        self.kind, self.entity, self.prop = kind, entity, prop

    def expr(self, source: str | None = None) -> dict:
        ref = {"Source": source} if source else {"Entity": self.entity}
        return {self.kind: {"Expression": {"SourceRef": ref}, "Property": self.prop}}

    @property
    def query_ref(self) -> str:
        return "%s.%s" % (self.entity, self.prop)

    @property
    def native_ref(self) -> str:
        return self.prop


AGG_NAME = {0: "Sum", 1: "Avg", 3: "Min", 4: "Max"}
AGG_LABEL = {0: "Sum of", 1: "Average of", 3: "First", 4: "Last"}


class Agg:
    """Aggregation of a column (semanticQuery QueryAggregationExpression)."""

    def __init__(self, field: Field, function: int):
        assert field.kind == "Column"
        self.field, self.function = field, function
        self.entity, self.prop, self.kind = field.entity, field.prop, "Aggregation"

    def expr(self, source: str | None = None) -> dict:
        return {"Aggregation": {"Expression": self.field.expr(source), "Function": self.function}}

    @property
    def query_ref(self) -> str:
        return "%s(%s)" % (AGG_NAME[self.function], self.field.query_ref)

    @property
    def native_ref(self) -> str:
        return "%s %s" % (AGG_LABEL[self.function], self.field.prop)


class Model:
    """Fields of the semantic model, read from modell_felder.json. Every field a
    report binds goes through col()/measure(), so a missing one fails the build."""

    def __init__(self, path: Path):
        data = json.loads(Path(path).read_text(encoding="utf-8"))
        self.columns, self.measures = {}, set()
        for t in data["tables"]:
            for c in t.get("columns") or []:
                self.columns[(t["name"], c["name"])] = c.get("dataType")
            for m in t.get("measures") or []:
                self.measures.add((t["name"], m["name"] if isinstance(m, dict) else m))
        self.used = set()

    def col(self, table: str, name: str) -> Field:
        if (table, name) not in self.columns:
            raise ModelError("column %s[%s] not in modell_felder.json" % (table, name))
        self.used.add(("Column", table, name))
        return Field("Column", table, name)

    def measure(self, table: str, name: str) -> Field:
        if (table, name) not in self.measures:
            raise ModelError("measure %s[%s] not in modell_felder.json" % (table, name))
        self.used.add(("Measure", table, name))
        return Field("Measure", table, name)


def projection(f, display_name: str | None = None, active: bool | None = None) -> dict:
    p = {"field": f.expr(), "queryRef": f.query_ref, "nativeQueryRef": f.native_ref}
    if display_name:
        p["displayName"] = display_name          # S: RoleProjection.displayName
    if active is not None:
        p["active"] = active
    return p


def query_state(roles: dict) -> dict:
    """roles: {role: [projection, ...]} -> queryState."""
    return {r: {"projections": ps} for r, ps in roles.items() if ps}


def sort_by(f, direction: str = "Descending") -> dict:
    return {"sort": [{"field": f.expr(), "direction": direction}], "isDefaultSort": False}


# --------------------------------------------------------------------------- #
# Filters (filterConfig) - D: Categorical / Not-In shapes from Desktop files
# --------------------------------------------------------------------------- #
def _alias(entity: str) -> str:
    return re.sub(r"[^a-z]", "", entity.lower())[:1] or "t"


def _filter_entry(owner: str, f: Field, ftype: str, filt: dict, hidden: bool) -> dict:
    entry = {"name": "f" + stable_id(owner, f.query_ref, json.dumps(filt, sort_keys=True))[:19],
             "field": f.expr(), "type": ftype, "filter": filt, "howCreated": "User"}
    if hidden:
        entry["isHiddenInViewMode"] = True
        entry["isLockedInViewMode"] = True
    return entry


def filter_in(owner: str, f: Field, values, *, exclude: bool = False, hidden: bool = True) -> dict:
    """Categorical filter `f IN values` (or NOT IN with exclude=True)."""
    a = _alias(f.entity)
    cond = {"In": {"Expressions": [f.expr(a)],
                   "Values": [[{"Literal": {"Value": literal_value(v)}}] for v in values]}}
    if exclude:
        cond = {"Not": {"Expression": cond}}
    filt = {"Version": 2, "From": [{"Name": a, "Entity": f.entity, "Type": 0}],
            "Where": [{"Condition": cond}]}
    return _filter_entry(owner, f, "Categorical", filt, hidden)


def filter_topn(owner: str, f: Field, by: Field, n: int, *, hidden: bool = True) -> dict:
    """Top N of `f` by Sum(`by`). M: Desktop TopN shape (subquery), not in the
    Desktop corpus available here - verify in Desktop."""
    a = _alias(f.entity)
    order = {"Aggregation": {"Expression": by.expr(a), "Function": 0}} \
        if by.kind == "Column" else by.expr(a)
    sub = {"Version": 2, "From": [{"Name": a, "Entity": f.entity, "Type": 0}],
           "Select": [dict(f.expr(a), Name="field")],
           "OrderBy": [{"Direction": 2, "Expression": order}], "Top": n}
    filt = {"Version": 2,
            "From": [{"Name": "subquery", "Expression": {"Subquery": {"Query": sub}}, "Type": 2},
                     {"Name": a, "Entity": f.entity, "Type": 0}],
            "Where": [{"Condition": {"In": {"Expressions": [f.expr(a)],
                                            "Table": {"SourceRef": {"Source": "subquery"}}}}}]}
    return _filter_entry(owner, f, "TopN", filt, hidden)


def slicer_selection(f: Field, values) -> dict:
    """objects.general.filter of a slicer = its saved selection (D)."""
    a = _alias(f.entity)
    return {"filter": {"Version": 2, "From": [{"Name": a, "Entity": f.entity, "Type": 0}],
                       "Where": [{"Condition": {"In": {
                           "Expressions": [f.expr(a)],
                           "Values": [[{"Literal": {"Value": literal_value(v)}}]
                                      for v in values]}}}]}}


def category_selector(f: Field, value) -> dict:
    """Selector for one category value (per-category data colour). M."""
    return {"data": [{"scopeId": {"Comparison": {
        "ComparisonKind": 0, "Left": f.expr(),
        "Right": {"Literal": {"Value": literal_value(value)}}}}}]}


# --------------------------------------------------------------------------- #
# Visual containers
# --------------------------------------------------------------------------- #
class Visual:
    def __init__(self, name: str, vtype: str, x, y, w, h, *, z=1000, query=None,
                 objects=None, vco=None, filters=None, options=None, sort=None,
                 hidden=False, role="content", overlay_of=None):
        if not NAME_RX.match(name):
            raise ValueError("invalid visual name %r" % name)
        self.name, self.vtype = name, vtype
        self.x, self.y, self.w, self.h, self.z = x, y, w, h, z
        self.query, self.objects, self.vco = query, objects or {}, vco or {}
        self.filters, self.options, self.sort = filters or [], options, sort
        self.hidden, self.role, self.overlay_of = hidden, role, overlay_of
        self.tab = 0

    def to_json(self) -> dict:
        vis = {"visualType": self.vtype}
        if self.query is not None:
            q = {"queryState": self.query}
            if self.sort:
                q["sortDefinition"] = self.sort
            if self.options:
                q["options"] = self.options
            vis["query"] = q
        if self.objects:
            vis["objects"] = self.objects
        if self.vco:
            vis["visualContainerObjects"] = self.vco
        vis["drillFilterOtherVisuals"] = True
        out = {"$schema": schema("visualContainer"), "name": self.name,
               "position": {"x": self.x, "y": self.y, "z": self.z,
                            "height": self.h, "width": self.w, "tabOrder": self.tab},
               "visual": vis}
        if self.filters:
            out["filterConfig"] = {"filters": self.filters}
        if self.hidden:
            out["isHidden"] = True
        ann = [{"name": "layer", "value": self.role}]
        if self.overlay_of:
            ann.append({"name": "overlayOf", "value": self.overlay_of})
        out["annotations"] = ann
        return out


def container(*, title: str | None = None, title_color="#ffffff", title_size=10,
              background: str | None = None, radius=None, border: str | None = None,
              padding=None) -> dict:
    """visualContainerObjects (S + D property names)."""
    vco = {}
    if title:
        vco["title"] = [P(show=True, text=title, fontColor=C(title_color),
                          fontSize=title_size, bold=True)]
    else:
        vco["title"] = [P(show=False)]
    if background:
        vco["background"] = [P(show=True, color=C(background), transparency=0)]
    else:
        vco["background"] = [P(show=False)]
    if border:
        vco["border"] = [P(show=True, color=C(border), radius=radius or 0, width=1)]
    elif radius:
        vco["border"] = [P(show=False, radius=radius)]
    else:
        vco["border"] = [P(show=False)]
    vco["dropShadow"] = [P(show=False)]
    if padding is not None:
        vco["padding"] = [P(top=padding, bottom=padding, left=padding, right=padding)]
    return vco


def run(text: str, *, size: float, color_hex: str, bold=False, family="Segoe UI") -> dict:
    """Textbox text run - D: textStyle keys color / fontSize 'Npt' / fontWeight / fontFamily."""
    st = {"fontFamily": family, "fontSize": "%gpt" % size, "color": color_hex}
    if bold:
        st["fontWeight"] = "bold"
    return {"value": text, "textStyle": st}


def textbox(name, x, y, w, h, paragraphs, *, z=2000, hidden=False, role="text",
            background=None) -> Visual:
    """paragraphs: list of lists of runs."""
    objects = {"general": [{"properties": {"paragraphs": [{"textRuns": p} for p in paragraphs]}}]}
    return Visual(name, "textbox", x, y, w, h, z=z, objects=objects,
                  vco=container(background=background), hidden=hidden, role=role)


def shape(name, x, y, w, h, fill_hex, *, z=0, hidden=False, role="background", radius=0):
    """Filled rectangle - D: shape.tileShape / fill.show / fill.fillColor (default)."""
    objects = {
        "shape": [P(tileShape="rectangleRounded" if radius else "rectangle",
                    **({"rectangleRoundedCurve": Long(radius)} if radius else {}))],
        "fill": [P(show=True), P(DEFAULT, fillColor=C(fill_hex), transparency=0)],
        "outline": [P(show=False)],
    }
    return Visual(name, "shape", x, y, w, h, z=z, objects=objects, query={},
                  vco={"title": [P(show=False)], "background": [P(show=False)],
                       "border": [P(show=False)], "dropShadow": [P(show=False)]},
                  hidden=hidden, role=role)


def action_button(name, x, y, w, h, text, *, fill_hex, text_hex, size=10, bold=False,
                  outline_hex=None, link=None, tooltip=None, z=3000, hover_hex=None,
                  role="button", hidden=False) -> Visual:
    """Text button. D: icon blank, text.show + text.default.text, fill default/hover,
    visualLink {show, type 'Bookmark' + bookmark | 'PageNavigation' + navigationSection}."""
    objects = {
        "icon": [P(DEFAULT, shapeType="blank"), P(show=False)],
        "text": [P(show=True),
                 P(DEFAULT, text=text, fontColor=C(text_hex), fontSize=size, bold=bold,
                   fontFamily=SEGOE_BOLD if bold else SEGOE, horizontalAlignment="center",
                   verticalAlignment="middle")],
        "fill": [P(show=True), P(DEFAULT, fillColor=C(fill_hex), transparency=0)],
        "outline": ([P(show=True), P(DEFAULT, lineColor=C(outline_hex), weight=1)]
                    if outline_hex else [P(show=False)]),
    }
    if hover_hex:
        objects["fill"].append(P({"id": "hover"}, fillColor=C(hover_hex)))
    vco = {"title": [P(show=False)], "background": [P(show=False)],
           "border": [P(show=False)], "dropShadow": [P(show=False)]}
    if link:
        kind, target = link
        props = {"show": True, "type": kind}
        props["bookmark" if kind == "Bookmark" else "navigationSection"] = target
        if tooltip:
            props["tooltip"] = tooltip
        vco["visualLink"] = [P(**props)]
    return Visual(name, "actionButton", x, y, w, h, z=z, objects=objects, vco=vco,
                  role=role, hidden=hidden)


# --------------------------------------------------------------------------- #
# Pages, report, bookmarks
# --------------------------------------------------------------------------- #
class Page:
    def __init__(self, name, display_name, width=1280, height=720, background="#0d0d0d",
                 filters=None):
        if not NAME_RX.match(name):
            raise ValueError("invalid page name %r" % name)
        self.name, self.display_name = name, display_name
        self.width, self.height, self.background = width, height, background
        self.filters = filters or []
        self.visuals: list[Visual] = []

    def add(self, v: Visual) -> Visual:
        if any(o.name == v.name for o in self.visuals):
            raise ValueError("duplicate visual %s on %s" % (v.name, self.name))
        self.visuals.append(v)
        return v

    def to_json(self) -> dict:
        out = {"$schema": schema("page"), "name": self.name, "displayName": self.display_name,
               "displayOption": "FitToPage", "height": self.height, "width": self.width}
        if self.filters:
            out["filterConfig"] = {"filters": self.filters}
        out["objects"] = {
            "background": [P(color=C(self.background), transparency=0)],   # D
            "outspace": [P(color=C(self.background), transparency=0)],     # S
        }
        return out


def bookmark(name, display_name, page: Page, hidden: set, targets: list) -> dict:
    """Visibility-only bookmark, in the shape Desktop writes for 'Display' bookmarks
    with 'Selected visuals' (D: Vertriebscontrolling report): all visuals of the
    page under visualContainers, hidden ones with display.mode = hidden, options
    applyOnlyToTargetVisuals + targetVisualNames + suppressData."""
    containers = {}
    for v in page.visuals:
        sv = {"visualType": v.vtype, "objects": {}}
        if v.name in hidden:
            sv["display"] = {"mode": "hidden"}
        containers[v.name] = {"singleVisual": sv}
    return {
        "$schema": schema("bookmark"), "displayName": display_name, "name": name,
        "options": {"applyOnlyToTargetVisuals": True, "targetVisualNames": list(targets),
                    "suppressData": True},
        "explorationState": {"version": "1.11", "activeSection": page.name,
                             "sections": {page.name: {"visualContainers": containers}}},
    }


def bookmarks_meta(groups: list) -> dict:
    """groups: [(name, displayName, [bookmark names])]."""
    return {"$schema": schema("bookmarksMetadata"),
            "items": [{"name": n, "displayName": d, "children": list(c)} for n, d, c in groups]}


BASE_THEME = "Fluent2-CY26SU05"
THEME_VERSION_AT_IMPORT = {"visual": "2.9.0", "report": "3.3.0", "page": "2.3.1"}


def report_json(theme_file: str) -> dict:
    """D: base theme + RegisteredResources custom theme, exactly as in the
    Desktop-saved 'ChartKitchen byDatenWG Demo' report."""
    return {
        "$schema": schema("report"),
        "themeCollection": {
            "baseTheme": {"name": BASE_THEME, "reportVersionAtImport": THEME_VERSION_AT_IMPORT,
                          "type": "SharedResources"},
            "customTheme": {"name": theme_file, "reportVersionAtImport": THEME_VERSION_AT_IMPORT,
                            "type": "RegisteredResources"},
        },
        "objects": {"section": [P(verticalAlignment="Top")]},
        "resourcePackages": [
            {"name": "SharedResources", "type": "SharedResources",
             "items": [{"name": BASE_THEME, "path": "BaseThemes/%s.json" % BASE_THEME,
                        "type": "BaseTheme"}]},
            {"name": "RegisteredResources", "type": "RegisteredResources",
             "items": [{"name": theme_file, "path": theme_file, "type": "CustomTheme"}]},
        ],
        "settings": {"useStylableVisualContainerHeader": True,
                     "exportDataMode": "AllowSummarized",
                     "defaultDrillFilterOtherVisuals": True, "allowChangeFilterTypes": True,
                     "useEnhancedTooltips": True, "useDefaultAggregateDisplayName": True},
    }


def dump(obj) -> str:
    return json.dumps(obj, ensure_ascii=False, indent=2) + "\n"


def write(path: Path, obj) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(dump(obj), encoding="utf-8", newline="\n")


def write_report(out_dir: Path, name: str, pages: list, bookmarks: list, groups: list,
                 theme: dict, theme_file: str, base_theme_src: Path | None = None) -> Path:
    """Writes <out_dir>/<name>.Report from scratch (the folder is replaced)."""
    rep = Path(out_dir) / ("%s.Report" % name)
    if rep.exists():
        shutil.rmtree(rep)
    rep.mkdir(parents=True)
    write(rep / ".platform", {
        "$schema": PLATFORM,
        "metadata": {"type": "Report", "displayName": name},
        "config": {"version": "2.0", "logicalId": stable_uuid("report", name)}})
    write(rep / "definition.pbir", {
        "$schema": DEFINITION_PBIR, "version": "4.0",
        "datasetReference": {"byPath": {"path": "../%s.SemanticModel" % name}}})
    d = rep / "definition"
    write(d / "version.json", {"$schema": schema("versionMetadata"), "version": "2.0.0"})
    write(d / "report.json", report_json(theme_file))
    write(d / "pages" / "pages.json", {"$schema": schema("pagesMetadata"),
                                       "pageOrder": [p.name for p in pages],
                                       "activePageName": pages[0].name})
    for p in pages:
        write(d / "pages" / p.name / "page.json", p.to_json())
        for i, v in enumerate(p.visuals):
            v.tab = (i + 1) * 100
            write(d / "pages" / p.name / "visuals" / v.name / "visual.json", v.to_json())
    if bookmarks:
        for b in bookmarks:
            write(d / "bookmarks" / ("%s.bookmark.json" % b["name"]), b)
        write(d / "bookmarks" / "bookmarks.json", bookmarks_meta(groups))
    write(rep / "StaticResources" / "RegisteredResources" / theme_file, theme)
    if base_theme_src:
        dst = rep / "StaticResources" / "SharedResources" / "BaseThemes" / ("%s.json" % BASE_THEME)
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(base_theme_src, dst)
    return rep
