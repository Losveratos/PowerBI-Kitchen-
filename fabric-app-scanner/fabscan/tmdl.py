"""Semantikmodell aus TMDL (Fabric-Git-/PBIP-Ordner) oder model.bim lesen.

Gelesen wird nur, was der Scanner braucht: Tabellen, Spalten, Measures,
Ausblendungen, Berechnungsgruppen und RLS-Rollen, dazu für die Herkunft (herkunft.py)
die Partitionen und Expressions. Das Lesen der Partitionen folgt dem Lineage-Notebook von
Artur König (MIT), siehe herkunft.py.
"""
from __future__ import annotations

import json
import os
import re
from dataclasses import dataclass, field

from .dax import unquote_table


@dataclass
class Member:
    name: str
    kind: str                 # column | measure
    table: str
    hidden: bool = False
    expr: str = ""
    format: str = ""
    folder: str = ""
    file: str = ""
    line: int = 0


@dataclass
class Table:
    name: str
    hidden: bool = False
    calc_group: bool = False
    columns: dict[str, Member] = field(default_factory=dict)   # key: lower
    measures: dict[str, Member] = field(default_factory=dict)  # key: lower
    file: str = ""


@dataclass
class Model:
    name: str
    path: str
    logical_id: str = ""
    tables: dict[str, Table] = field(default_factory=dict)     # key: lower
    roles: dict[str, list[tuple[str, str]]] = field(default_factory=dict)
    # Hilfsspalten (Sortierspalte einer anderen Spalte, Schlüssel einer Beziehung) als (tabelle, spalte), klein.
    # Power BI fragt sie mit ab, ausgeblendet sind sie fast immer: kein Befund SEC-HIDDEN.
    helper_columns: set = field(default_factory=set)
    folder: str = ""        # absoluter Pfad des *.SemanticModel-Ordners (leer bei Scan-Ergebnis/Abruf)
    # Herkunft: je Tabelle die Partitionen ({"name", "kind", "body", "entityName", "schemaName", "expressionSource"}),
    # dazu die Expressions (Name → M-Code). Leer, wenn die Quelle keine liefert (INFO.VIEW, alte Scans).
    partitions: dict = field(default_factory=dict)
    expressions: dict = field(default_factory=dict)
    item_id: str = ""        # Fabric-Item-ID, wenn bekannt (Scan, getDefinition)
    # Dateien des Modells, die nicht gelesen werden konnten (Pfad, Grund). Nicht leer: Modell gilt als nicht lesbar,
    # fehlende Tabellen und Felder werden dann nicht der App angelastet.
    problems: list = field(default_factory=list)
    workspace_id: str = ""

    def rls_roles(self) -> list[str]:
        """Rollen, die Zeilen einschränken: mindestens eine tablePermission mit Filterausdruck. Eine Rolle nur mit
        modelPermission (oder nur mit Objekt-Sicherheit) ist keine Zeilensicherheit. Einzige Zählung für Befunde und Bericht."""
        return [r for r, perms in self.roles.items() if any(str(f or "").strip() for _t, f in perms or [])]

    def add_helper(self, table: str, column: str) -> None:
        if table and column:
            self.helper_columns.add((table.lower(), column.lower()))

    def table(self, name: str) -> Table | None:
        return self.tables.get(name.lower())

    def measure(self, name: str) -> Member | None:
        for t in self.tables.values():
            m = t.measures.get(name.lower())
            if m:
                return m
        return None

    def any_column(self, name: str) -> Member | None:
        for t in self.tables.values():
            c = t.columns.get(name.lower())
            if c:
                return c
        return None

    @property
    def measure_count(self) -> int:
        return sum(len(t.measures) for t in self.tables.values())


_HEAD = re.compile(r"^(measure|column|calculationItem)\s+('(?:[^']|'')+'|[^=]+?)\s*(?:=\s*(.*))?$")


def _depth(line: str, unit: int = 4) -> int:
    d = 0
    for ch in line:
        if ch == "\t":
            d += 1
        else:
            break
    if d == 0:
        sp = len(line) - len(line.lstrip(" "))
        d = sp // (unit or 4)
    return d


def _indent_unit(lines: list[str]) -> int:
    """Einzugsbreite einer TMDL-Datei mit Leerzeichen: die der ersten eingerückten Zeile (2, 4 …). Tabs zählen einzeln."""
    for line in lines:
        if line.startswith(" ") and line.strip():
            return len(line) - len(line.lstrip(" "))
    return 4


RE_TMDL_EXPR = re.compile(r"(?m)^expression\s+('(?:[^']|'')+'|\"[^\"]+\"|[^\s=]+)\s*=")
RE_TMDL_PART = re.compile(r"(?m)^\s*partition\s+('(?:[^']|'')+'|\"[^\"]+\"|[^\s=]+)\s*=\s*(\w+)")
RE_TMDL_POLICY = re.compile(r"(?ms)^\trefreshPolicy\b(.*?)(?=^\t\S|\Z)")


def _unq(name: str) -> str:
    name = name.strip()
    if len(name) > 1 and name[0] == name[-1] and name[0] in "'\"":
        return name[1:-1].replace("''", "'")
    return name


def read_partitions(text: str) -> list[dict]:
    """Partitionen einer Tabellendatei (TMDL). body ist der Text bis zur nächsten Partition (M-Code bei „m“).
    Eine inkrementelle Aktualisierung (refreshPolicy mit sourceExpression) zählt als M-Partition."""
    out = []
    ms = list(RE_TMDL_PART.finditer(text))
    for i, m in enumerate(ms):
        body = text[m.end(): ms[i + 1].start() if i + 1 < len(ms) else len(text)]
        part = {"name": _unq(m.group(1)), "kind": m.group(2), "body": body}
        if part["kind"] == "entity":
            for key in ("entityName", "schemaName", "expressionSource"):
                v = re.search(r"(?m)^\s*" + key + r":\s*(.+?)\s*$", body)
                part[key] = _unq(v.group(1)) if v else None
        out.append(part)
    pol = RE_TMDL_POLICY.search(text)
    if pol and "sourceExpression" in pol.group(1):
        out.append({"name": "refreshPolicy", "kind": "m", "body": pol.group(1)})
    return out


def read_expressions(text: str) -> dict[str, str]:
    """expressions.tmdl → {Name: M-Code}."""
    ms = list(RE_TMDL_EXPR.finditer(text))
    return {_unq(m.group(1)): text[m.end(): ms[i + 1].start() if i + 1 < len(ms) else len(text)]
            for i, m in enumerate(ms)}


def _parse_tmdl_table(path: str, rel: str, model: Model) -> None:
    from .tsscan import read_text
    text = read_text(path)
    lines = text.split("\n")
    unit = _indent_unit(lines)
    head = re.search(r"(?m)^table\s+(.+?)\s*$", text)
    parts = read_partitions(text)
    if head and parts:
        model.partitions[unquote_table(head.group(1))] = parts
    table: Table | None = None
    cur: Member | None = None
    cur_depth = 0
    in_expr = False
    fence = False
    for no, raw in enumerate(lines, 1):
        line = raw.rstrip("\r")
        s = line.strip()
        d = _depth(line, unit)
        if fence:
            if s.startswith("```"):
                fence = False
            elif cur:
                cur.expr += "\n" + s
            continue
        if not s:
            continue
        if d == 0:
            m = re.match(r"^table\s+(.+)$", s)
            if m:
                table = Table(unquote_table(m.group(1)), file=rel)
                model.tables[table.name.lower()] = table
            cur = None
            continue
        if table is None:
            continue
        if cur and in_expr and d >= cur_depth + 2:
            cur.expr += "\n" + s
            continue
        in_expr = False
        if d == 1:
            cur = None
            if s == "isHidden":
                table.hidden = True
                continue
            if s.startswith("calculationGroup"):
                table.calc_group = True
                continue
            m = _HEAD.match(s)
            if m and m.group(1) in ("measure", "column"):
                kind = m.group(1)
                name = unquote_table(m.group(2))
                cur = Member(name, kind, table.name, file=rel, line=no)
                cur_depth = 1
                expr = (m.group(3) or "").strip()
                if expr.startswith("```"):
                    fence = True
                    expr = expr[3:]
                cur.expr = expr
                in_expr = True
                (table.measures if kind == "measure" else table.columns)[name.lower()] = cur
            continue
        if cur and d == cur_depth + 1:
            if s == "isHidden":
                cur.hidden = True
            elif s.startswith("formatString:"):
                cur.format = s.split(":", 1)[1].strip()
            elif s.startswith("displayFolder:"):
                cur.folder = s.split(":", 1)[1].strip()
            elif s.startswith("sortByColumn:"):
                model.add_helper(table.name, unquote_table(s.split(":", 1)[1].strip()))


_COLREF = re.compile(r"^(?:'((?:[^']|'')+)'|([^.']+))\.(?:'((?:[^']|'')+)'|(.+))$")


def split_column_ref(ref: str) -> tuple[str, str]:
    """„'Dim Datum'.Datum“ oder „Sales.'Order Date'“ → (Tabelle, Spalte)."""
    m = _COLREF.match(ref.strip())
    if not m:
        return "", ""
    table = (m.group(1) or "").replace("''", "'") or (m.group(2) or "").strip()
    col = (m.group(3) or "").replace("''", "'") or (m.group(4) or "").strip()
    return table, col


def _parse_relationships(path: str, model: Model) -> None:
    with open(path, encoding="utf-8-sig", errors="replace") as fh:
        for raw in fh:
            m = re.match(r"^\s*(fromColumn|toColumn):\s*(.+)$", raw.rstrip("\r\n"))
            if m:
                model.add_helper(*split_column_ref(m.group(2)))


_ROLE_PROP = re.compile(r"(?:columnPermission|annotation|extendedProperty)\s|metadataPermission\s*:")


def _parse_roles(folder: str, rel_base: str, model: Model) -> None:
    for fn in sorted(os.listdir(folder)):
        if not fn.endswith(".tmdl"):
            continue
        role = None
        perm_indent = None                       # offene tablePermission: ihr Filter kann in den Folgezeilen stehen
        with open(os.path.join(folder, fn), encoding="utf-8-sig", errors="replace") as fh:
            for raw in fh:
                s = raw.strip()
                indent = len(raw) - len(raw.lstrip())
                if perm_indent is not None and s:
                    if indent > perm_indent and not _ROLE_PROP.match(s):
                        if not s.startswith("```"):
                            table, expr = model.roles[role][-1]
                            model.roles[role][-1] = (table, (expr + "\n" + s).strip())
                        continue
                    if indent <= perm_indent:
                        perm_indent = None
                m = re.match(r"^role\s+(.+)$", s)
                if m:
                    role = unquote_table(m.group(1))
                    model.roles.setdefault(role, [])
                    continue
                m = re.match(r"^tablePermission\s+('(?:[^']|'')+'|\S+)\s*=\s*(.*)$", s)
                if m and role:
                    model.roles[role].append((unquote_table(m.group(1)), m.group(2).strip("`").strip()))
                    perm_indent = indent


def _parse_bim(path: str, model: Model) -> None:
    with open(path, encoding="utf-8-sig") as fh:
        data = json.load(fh)
    mdl = data.get("model", data)
    for t in mdl.get("tables", []):
        tb = Table(t["name"], hidden=bool(t.get("isHidden")), calc_group="calculationGroup" in t, file="model.bim")
        for c in t.get("columns", []):
            tb.columns[c["name"].lower()] = Member(c["name"], "column", tb.name, bool(c.get("isHidden")),
                                                    _join(c.get("expression", "")), c.get("formatString", ""), file="model.bim")
            model.add_helper(tb.name, c.get("sortByColumn", ""))
        for ms in t.get("measures", []):
            tb.measures[ms["name"].lower()] = Member(ms["name"], "measure", tb.name, bool(ms.get("isHidden")),
                                                     _join(ms.get("expression", "")), ms.get("formatString", ""),
                                                     ms.get("displayFolder", ""), file="model.bim")
        model.tables[tb.name.lower()] = tb
        parts = []
        for p in t.get("partitions", []) or []:
            src = p.get("source") or {}
            kind = src.get("type") or "m"
            parts.append({"name": p.get("name", ""), "kind": kind, "body": _join(src.get("expression", "")),
                          "entityName": src.get("entityName"), "schemaName": src.get("schemaName"),
                          "expressionSource": src.get("expressionSource")})
        if parts:
            model.partitions[tb.name] = parts
    for ex in mdl.get("expressions", []) or []:
        model.expressions[ex.get("name", "")] = _join(ex.get("expression", ""))
    for r in mdl.get("roles", []):
        model.roles[r["name"]] = [(tp["name"], _join(tp.get("filterExpression", ""))) for tp in r.get("tablePermissions", [])]
    for rel in mdl.get("relationships", []):
        model.add_helper(rel.get("fromTable", ""), rel.get("fromColumn", ""))
        model.add_helper(rel.get("toTable", ""), rel.get("toColumn", ""))


def _join(v) -> str:
    return "\n".join(v) if isinstance(v, list) else (v or "")


def load_model(folder: str, root: str) -> Model:
    """folder: der *.SemanticModel-Ordner."""
    name = os.path.basename(folder.rstrip("/"))
    if name.endswith(".SemanticModel"):
        name = name[: -len(".SemanticModel")]
    model = Model(name=name, path=os.path.relpath(folder, root), folder=os.path.abspath(folder))
    plat = os.path.join(folder, ".platform")
    if os.path.exists(plat):
        try:
            with open(plat, encoding="utf-8-sig") as fh:
                p = json.load(fh)
            meta = p.get("metadata") if isinstance(p, dict) else None
            conf = p.get("config") if isinstance(p, dict) else None
            if isinstance(meta, dict) and isinstance(meta.get("displayName"), str) and meta["displayName"].strip():
                model.name = meta["displayName"]
            if isinstance(conf, dict) and isinstance(conf.get("logicalId"), str):
                model.logical_id = conf["logicalId"]
        except (OSError, ValueError):
            pass
    definition = os.path.join(folder, "definition")
    if os.path.isdir(definition):
        tdir = os.path.join(definition, "tables")
        if os.path.isdir(tdir):
            for fn in sorted(os.listdir(tdir)):
                if fn.endswith(".tmdl"):
                    p = os.path.join(tdir, fn)
                    before = set(model.tables)
                    if _guard(model, p, root, _parse_tmdl_table, p, os.path.relpath(p, root), model):
                        new = [model.tables[k] for k in set(model.tables) - before]
                        if not new or not any(t.columns or t.measures for t in new):
                            model.problems.append((os.path.relpath(p, root).replace(os.sep, "/"),
                                                   "keine Tabelle mit Spalten oder Measures erkannt"))
        rdir = os.path.join(definition, "roles")
        if os.path.isdir(rdir):
            _guard(model, rdir, root, _parse_roles, rdir, root, model)
        rel = os.path.join(definition, "relationships.tmdl")
        if os.path.exists(rel):
            _guard(model, rel, root, _parse_relationships, rel, model)
        exp = os.path.join(definition, "expressions.tmdl")
        if os.path.exists(exp):
            from .tsscan import read_text

            def _expr():
                model.expressions = read_expressions(read_text(exp))
            _guard(model, exp, root, _expr)
    elif os.path.exists(os.path.join(folder, "model.bim")):
        bim = os.path.join(folder, "model.bim")
        _guard(model, bim, root, _parse_bim, bim, model)
    return model


def _guard(model: Model, path: str, root: str, fn, *args) -> bool:
    """Eine kaputte Datei darf den Lauf nicht abbrechen: Fehler als Problem des Modells merken."""
    try:
        fn(*args)
        return True
    except (OSError, UnicodeError, ValueError, KeyError, TypeError, AttributeError, IndexError, RecursionError) as err:
        model.problems.append((os.path.relpath(path, root).replace(os.sep, "/"),
                               f"nicht lesbar ({type(err).__name__})"))
        return False


def find_models(root: str) -> list[Model]:
    """Alle *.SemanticModel-Ordner unter root. Zeigt root selbst auf einen Modellordner, nur dieses Modell."""
    if os.path.basename(os.path.normpath(root)).endswith(".SemanticModel") and os.path.isdir(root):
        folder = os.path.normpath(root)
        return [load_model(folder, os.path.dirname(folder))]
    out = []
    for dirpath, dirnames, _ in os.walk(root):
        # versteckte Ordner (.git, .claude/worktrees mit Kopien des Repos, .venv) und Build-Ausgaben überspringen
        dirnames[:] = [d for d in dirnames if not d.startswith(".") and d not in ("node_modules", "dist", "build", "fixtures")]
        for d in list(dirnames):
            if d.endswith(".SemanticModel"):
                out.append(load_model(os.path.join(dirpath, d), root))
                dirnames.remove(d)
    return out


def item_to_logical(item_id: str) -> str:
    """Fabric-Git legt die Item-ID im logicalId umgestellt ab (Blöcke gedreht).

    Beobachtet: itemId b0-b1-b2-b3 (je 8 Hex) → logicalId b3, swap(b2), swap(b1), b0,
    wobei swap die zwei 4er-Hälften tauscht. Gibt "" zurück, wenn keine GUID.
    """
    h = item_id.replace("-", "").lower()
    if not re.fullmatch(r"[0-9a-f]{32}", h):
        return ""
    b = [h[i:i + 8] for i in range(0, 32, 8)]
    sw = lambda x: x[4:] + x[:4]
    r = b[3] + sw(b[2]) + sw(b[1]) + b[0]
    return f"{r[0:8]}-{r[8:12]}-{r[12:16]}-{r[16:20]}-{r[20:]}"
