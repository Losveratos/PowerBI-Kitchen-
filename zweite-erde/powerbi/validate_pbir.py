#!/usr/bin/env python3
"""validate_pbir.py - offline checks for a PBIR report folder.

    python3 -I zweite-erde/powerbi/validate_pbir.py zweite-erde/powerbi/SecondEarth/SecondEarth.Report
    python3 -I zweite-erde/powerbi/validate_pbir.py --fetch   # refresh schemas/ (network)

Checks, exit code 1 on any finding:
  1. every JSON file against the Microsoft schema named in its "$schema"
     (cached in schemas/, $refs resolved locally); the registered theme
     against the cached reportThemeSchema
  2. every bound field (Column/Measure/Aggregation, filters, selectors,
     bookmarks) exists in modell_felder.json with the right kind
  3. pages.json, folder names = object names, unique visual names per page
  4. bookmarks: page, targetVisualNames and visualContainers exist; groups in
     bookmarks.json reference existing bookmarks; every bookmark is listed
  5. buttons: Bookmark targets and PageNavigation targets exist
  6. no visual leaves the canvas; no two visible visuals overlap in the saved
     page state or in any bookmark state (except layer=background shapes and
     declared overlays, annotation overlayOf)
  7. theme and base theme registered in report.json exist
  8. formatting objects and properties of each visual exist for its visual type
     in Microsoft's reportThemeSchema (the per-visual formatting catalogue),
     and literal values of enum properties are allowed values
Needs the `jsonschema` package (>= 4.18, with `referencing`).
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.request
from pathlib import Path
from urllib.parse import urljoin

HERE = Path(__file__).resolve().parent
SCHEMAS = HERE / "schemas"
ROOT = "https://developer.microsoft.com/json-schemas/fabric/"
THEME_SCHEMA_URL = ("https://raw.githubusercontent.com/microsoft/powerbi-desktop-samples/main/"
                    "Report%20Theme%20JSON%20Schema/reportThemeSchema-2.150.json")
THEME_SCHEMA_FILE = SCHEMAS / "reportThemeSchema-2.150.json"
SEEDS = [ROOT + "item/report/definition/%s/schema.json" % p for p in (
    "visualContainer/2.9.0", "page/2.1.0", "report/3.3.0", "bookmark/2.1.0",
    "bookmarksMetadata/1.0.0", "pagesMetadata/1.1.0", "versionMetadata/1.0.0")] + [
    ROOT + "item/report/definitionProperties/2.0.0/schema.json",
    ROOT + "gitIntegration/platformProperties/2.0.0/schema.json"]


# --------------------------------------------------------------------------- #
def fetch() -> None:
    todo, seen = list(SEEDS), set()
    while todo:
        url = todo.pop()
        if url in seen:
            continue
        seen.add(url)
        dst = SCHEMAS / url[len(ROOT):]
        dst.parent.mkdir(parents=True, exist_ok=True)
        data = urllib.request.urlopen(url, timeout=60).read()
        dst.write_bytes(data)
        for ref in set(re.findall(r'"\$ref"\s*:\s*"([^"#]+)', data.decode("utf-8"))):
            todo.append(urljoin(url, ref))
    THEME_SCHEMA_FILE.write_bytes(urllib.request.urlopen(THEME_SCHEMA_URL, timeout=60).read())
    print("fetched %d schema files + theme schema into %s" % (len(seen), SCHEMAS))


def registry():
    from referencing import Registry, Resource
    from referencing.jsonschema import DRAFT7
    resources = []
    for p in SCHEMAS.rglob("*.json"):
        if p == THEME_SCHEMA_FILE:
            continue
        doc = json.loads(p.read_text(encoding="utf-8"))
        res = Resource.from_contents(doc, default_specification=DRAFT7)
        url = ROOT + p.relative_to(SCHEMAS).as_posix()
        resources.append((url, res))
        if doc.get("$id") and doc["$id"] != url:          # e.g. schema.embedded.json
            resources.append((doc["$id"], res))
    return Registry().with_resources(resources)


# --------------------------------------------------------------------------- #
class Checker:
    def __init__(self, report: Path, fields: Path):
        self.rep = report
        self.defn = report / "definition"
        self.findings = []
        self.counts = {}
        mf = json.loads(fields.read_text(encoding="utf-8"))
        self.columns = {(t["name"], c["name"]) for t in mf["tables"] for c in t.get("columns") or []}
        self.measures = {(t["name"], m["name"] if isinstance(m, dict) else m)
                         for t in mf["tables"] for m in t.get("measures") or []}

    def bad(self, where, msg):
        self.findings.append("%s: %s" % (where, msg))

    def rel(self, p: Path) -> str:
        return p.relative_to(self.rep).as_posix()

    # 1 schemas ---------------------------------------------------------------
    def schemas(self):
        import jsonschema
        reg = registry()
        cache = {}
        for p in sorted(self.rep.rglob("*")):
            if not p.is_file() or p.suffix not in (".json", ".pbir", ".platform") \
                    and p.name != ".platform":
                continue
            try:
                doc = json.loads(p.read_text(encoding="utf-8"))
            except ValueError as e:
                self.bad(self.rel(p), "not JSON: %s" % e)
                continue
            if "StaticResources" in p.parts:
                url = "theme"
                if "SharedResources" in p.parts:
                    continue
                if url not in cache:
                    cache[url] = jsonschema.Draft7Validator(
                        json.loads(THEME_SCHEMA_FILE.read_text(encoding="utf-8")))
            else:
                url = doc.get("$schema")
                if not url:
                    self.bad(self.rel(p), "no $schema")
                    continue
                if url not in cache:
                    try:
                        sch = reg.contents(url)
                    except Exception:                          # noqa: BLE001
                        self.bad(self.rel(p), "schema not cached: %s (run --fetch)" % url)
                        continue
                    cache[url] = jsonschema.Draft7Validator(sch, registry=reg)
            errs = sorted(cache[url].iter_errors(doc), key=lambda e: list(e.absolute_path))
            for e in errs[:5]:
                self.bad(self.rel(p), "schema: %s at /%s" % (
                    e.message[:200], "/".join(str(x) for x in e.absolute_path)))
            key = (url.split("/json-schemas/fabric/")[-1].replace("item/report/definition/", "")
                   if url != "theme" else "reportThemeSchema-2.150 (theme)")
            self.counts[key] = self.counts.get(key, 0) + 1

    # 2 fields ----------------------------------------------------------------
    def walk_fields(self, node, where, aliases=None):
        aliases = dict(aliases or {})
        if isinstance(node, dict):
            if isinstance(node.get("From"), list):
                for f in node["From"]:
                    if isinstance(f, dict) and f.get("Entity"):
                        aliases[f["Name"]] = f["Entity"]
            for kind in ("Column", "Measure"):
                v = node.get(kind)
                if isinstance(v, dict) and "Property" in v and "Expression" in v:
                    src = (v["Expression"].get("SourceRef") or {})
                    ent = src.get("Entity") or aliases.get(src.get("Source"))
                    if ent is None:
                        if src.get("Source") not in aliases and src.get("Source") != "subquery":
                            self.bad(where, "unresolved source %r" % src)
                    else:
                        coll = self.columns if kind == "Column" else self.measures
                        if (ent, v["Property"]) not in coll:
                            self.bad(where, "%s %s[%s] not in modell_felder.json"
                                     % (kind.lower(), ent, v["Property"]))
                    self.bound += 1
            sel = node.get("metadata") if isinstance(node.get("metadata"), str) else None
            if sel and "." in sel and "(" not in sel:
                ent, prop = sel.split(".", 1)
                if (ent, prop) not in self.columns and (ent, prop) not in self.measures:
                    self.bad(where, "selector metadata %s not in model" % sel)
            for v in node.values():
                self.walk_fields(v, where, aliases)
        elif isinstance(node, list):
            for v in node:
                self.walk_fields(v, where, aliases)

    # 3-7 structure ---------------------------------------------------------
    def load(self, p: Path):
        return json.loads(p.read_text(encoding="utf-8"))

    def structure(self):
        self.bound = 0
        pm = self.load(self.defn / "pages" / "pages.json")
        self.pages = {}
        for pdir in sorted((self.defn / "pages").iterdir()):
            if not pdir.is_dir():
                continue
            pj = self.load(pdir / "page.json")
            if pj["name"] != pdir.name:
                self.bad(self.rel(pdir), "folder name != page name %s" % pj["name"])
            self.walk_fields(pj, self.rel(pdir / "page.json"))
            vis = {}
            for vdir in sorted((pdir / "visuals").iterdir()) if (pdir / "visuals").is_dir() else []:
                vj = self.load(vdir / "visual.json")
                if vj["name"] != vdir.name:
                    self.bad(self.rel(vdir), "folder name != visual name %s" % vj["name"])
                if vj["name"] in vis:
                    self.bad(self.rel(vdir), "duplicate visual name")
                vis[vj["name"]] = vj
                self.walk_fields(vj, self.rel(vdir / "visual.json"))
            self.pages[pj["name"]] = (pj, vis)
        for n in pm.get("pageOrder", []):
            if n not in self.pages:
                self.bad("pages.json", "pageOrder names missing page %s" % n)
        if pm.get("activePageName") not in self.pages:
            self.bad("pages.json", "activePageName missing")

        # bookmarks
        bdir = self.defn / "bookmarks"
        self.bms = {}
        if bdir.is_dir():
            for p in sorted(bdir.glob("*.bookmark.json")):
                b = self.load(p)
                self.bms[b["name"]] = b
                if p.name != "%s.bookmark.json" % b["name"]:
                    self.bad(self.rel(p), "file name != bookmark name")
                self.walk_fields(b, self.rel(p))
                es = b["explorationState"]
                page = self.pages.get(es["activeSection"])
                if not page:
                    self.bad(self.rel(p), "activeSection %s missing" % es["activeSection"])
                    continue
                for sec, st in es["sections"].items():
                    pv = self.pages.get(sec, (None, {}))[1]
                    for vn in st.get("visualContainers", {}):
                        if vn not in pv:
                            self.bad(self.rel(p), "visualContainers: %s not on %s" % (vn, sec))
                for vn in b.get("options", {}).get("targetVisualNames", []):
                    if vn not in page[1]:
                        self.bad(self.rel(p), "targetVisualNames: %s missing" % vn)
            meta = self.load(bdir / "bookmarks.json")
            listed, groups = set(), set()
            for it in meta["items"]:
                if "children" in it:
                    if it["name"] in groups or it["name"] in self.bms:
                        self.bad("bookmarks.json", "group name %s not unique" % it["name"])
                    groups.add(it["name"])
                    for c in it["children"]:
                        if c not in self.bms:
                            self.bad("bookmarks.json", "group %s: bookmark %s missing"
                                     % (it["name"], c))
                        listed.add(c)
                else:
                    listed.add(it["name"])
            for n in self.bms:
                if n not in listed:
                    self.bad("bookmarks.json", "bookmark %s not listed" % n)

        # buttons / navigators
        for pname, (pj, vis) in self.pages.items():
            for vn, vj in vis.items():
                links = (vj.get("visual", {}).get("visualContainerObjects", {})
                         .get("visualLink", []))
                for ln in links:
                    pr = ln.get("properties", {})
                    kind = _lit(pr.get("type"))
                    if kind == "Bookmark" and _lit(pr.get("bookmark")) not in self.bms:
                        self.bad("%s/%s" % (pname, vn), "bookmark target %s missing"
                                 % _lit(pr.get("bookmark")))
                    if kind == "PageNavigation" and _lit(pr.get("navigationSection")) not in self.pages:
                        self.bad("%s/%s" % (pname, vn), "page target %s missing"
                                 % _lit(pr.get("navigationSection")))
                obj = vj.get("visual", {}).get("objects", {})
                for b in obj.get("bookmarks", []):        # bookmark navigator, if any
                    g = _lit(b.get("properties", {}).get("bookmarkGroup"))
                    if g and g not in {i["name"] for i in self.load(
                            self.defn / "bookmarks" / "bookmarks.json")["items"]}:
                        self.bad("%s/%s" % (pname, vn), "bookmark group %s missing" % g)

        # canvas + overlap per state
        for pname, (pj, vis) in self.pages.items():
            W, H = pj["width"], pj["height"]
            for vn, vj in vis.items():
                p = vj["position"]
                if p["x"] < 0 or p["y"] < 0 or p["x"] + p["width"] > W + 0.01 \
                        or p["y"] + p["height"] > H + 0.01:
                    self.bad("%s/%s" % (pname, vn), "leaves the %dx%d canvas" % (W, H))
            default_hidden = {vn for vn, vj in vis.items() if vj.get("isHidden")}
            states = [("saved page state", default_hidden)]
            for bn, b in self.bms.items():
                es = b["explorationState"]
                if es["activeSection"] != pname:
                    continue
                targets = set(b.get("options", {}).get("targetVisualNames") or vis)
                vc = es["sections"].get(pname, {}).get("visualContainers", {})
                hidden = set(default_hidden - targets)
                for vn in targets:
                    if (vc.get(vn, {}).get("singleVisual", {}).get("display") or {}).get("mode") \
                            == "hidden":
                        hidden.add(vn)
                states.append(("bookmark " + bn, hidden))
            for label, hidden in states:
                shown = [v for n, v in vis.items() if n not in hidden and _ann(v, "layer")
                         != "background"]
                for i, a in enumerate(shown):
                    for b in shown[i + 1:]:
                        if _ann(a, "overlayOf") == b["name"] or _ann(b, "overlayOf") == a["name"]:
                            continue
                        if _overlap(a["position"], b["position"]):
                            self.bad("%s (%s)" % (pname, label), "%s overlaps %s"
                                     % (a["name"], b["name"]))
                if label == "saved page state":
                    self.counts.setdefault("states", 0)
                self.counts["states"] = self.counts.get("states", 0) + 1

        # theme resources
        rj = self.load(self.defn / "report.json")
        for pkg in rj.get("resourcePackages", []):
            for it in pkg["items"]:
                if pkg["type"] == "RegisteredResources":
                    f = self.rep / "StaticResources" / "RegisteredResources" / it["path"]
                    if not f.is_file():
                        self.bad("report.json", "registered resource %s missing" % it["path"])
                elif pkg["type"] == "SharedResources":
                    f = self.rep / "StaticResources" / "SharedResources" / it["path"]
                    if not f.is_file():
                        self.bad("report.json", "base theme %s referenced but missing in "
                                 "StaticResources/SharedResources" % it["path"])

    # 8 formatting catalogue --------------------------------------------------
    STATE_PROPS = {("*", "general", "filter"), ("textbox", "general", "paragraphs")}

    def formatting(self):
        cat = ThemeCatalogue()
        n = 0
        for pname, (pj, vis) in self.pages.items():
            for vn, vj in vis.items():
                v = vj.get("visual", {})
                vt = v.get("visualType")
                known = cat.objects(vt)
                if known is None:
                    self.bad("%s/%s" % (pname, vn), "visual type %s not in reportThemeSchema" % vt)
                    continue
                for group in ("objects", "visualContainerObjects"):
                    for obj, entries in (v.get(group) or {}).items():
                        if obj not in known:
                            self.bad("%s/%s" % (pname, vn), "%s.%s unknown for %s" % (group, obj, vt))
                            continue
                        for e in entries:
                            for prop, val in e.get("properties", {}).items():
                                n += 1
                                if (vt, obj, prop) in self.STATE_PROPS or \
                                        ("*", obj, prop) in self.STATE_PROPS:
                                    continue
                                if prop not in known[obj]:
                                    self.bad("%s/%s" % (pname, vn), "%s.%s.%s unknown for %s"
                                             % (group, obj, prop, vt))
                                    continue
                                enum = known[obj][prop]
                                lv = _lit(val)
                                if isinstance(enum, list) and lv is not None and \
                                        isinstance(enum[0], str) and lv not in enum:
                                    self.bad("%s/%s" % (pname, vn), "%s.%s = %r not in %s"
                                             % (obj, prop, lv, enum))
        self.counts["formatting properties checked"] = n

    def run(self):
        self.notes = []
        self.schemas()
        self.structure()
        self.formatting()
        return self


class ThemeCatalogue:
    """Per-visual formatting objects/properties from reportThemeSchema."""

    def __init__(self):
        d = json.loads(THEME_SCHEMA_FILE.read_text(encoding="utf-8"))
        self.defs = d["definitions"]
        self.cache = {}

    def _res(self, n):
        while isinstance(n, dict) and "$ref" in n:
            n = self.defs[n["$ref"].split("/")[-1]]
        return n

    def objects(self, vtype):
        if vtype in self.cache:
            return self.cache[vtype]
        key = "visual-%s" % vtype
        if key not in self.defs:
            return None
        out = {}

        def props(m, acc):
            m = self._res(m)
            for a in m.get("allOf", []):
                props(a, acc)
            for k, pv in (m.get("properties") or {}).items():
                pv = self._res(pv)
                consts = [c.get("const") for c in pv.get("oneOf", []) if "const" in c]
                acc[k] = consts or True

        def walk(n):
            n = self._res(n)
            for a in n.get("allOf", []):
                walk(a)
            for obj, ov in (n.get("properties") or {}).items():
                if obj == "*":
                    continue
                props(self._res(ov).get("items", {}), out.setdefault(obj, {}))

        walk(self.defs[key])
        self.cache[vtype] = out
        return out


def _lit(v):
    try:
        s = v["expr"]["Literal"]["Value"]
    except (TypeError, KeyError):
        return None
    return s[1:-1].replace("''", "'") if s.startswith("'") else s


def _ann(vj, name):
    for a in vj.get("annotations") or []:
        if a["name"] == name:
            return a["value"]
    return None


def _overlap(a, b) -> bool:
    return (a["x"] < b["x"] + b["width"] - 0.01 and b["x"] < a["x"] + a["width"] - 0.01
            and a["y"] < b["y"] + b["height"] - 0.01 and b["y"] < a["y"] + a["height"] - 0.01)


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="Validate a PBIR report folder offline.")
    ap.add_argument("report", nargs="*", help="<name>.Report folder(s)")
    ap.add_argument("--fields", default=str(HERE / "modell_felder.json"))
    ap.add_argument("--fetch", action="store_true", help="download schemas into schemas/")
    a = ap.parse_args(argv)
    if a.fetch:
        fetch()
    rc = 0
    for r in a.report:
        c = Checker(Path(r), Path(a.fields)).run()
        print("== %s" % r)
        for k, v in sorted(c.counts.items()):
            print("   %-40s %d" % (k if k != "states" else "visibility states checked", v))
        print("   bound field references checked         %d" % c.bound)
        for n in c.notes:
            print("   note: %s" % n)
        for f in c.findings:
            print("   FINDING %s" % f)
        print("   %d finding(s)" % len(c.findings))
        rc |= 1 if c.findings else 0
    return rc


if __name__ == "__main__":
    sys.exit(main())
