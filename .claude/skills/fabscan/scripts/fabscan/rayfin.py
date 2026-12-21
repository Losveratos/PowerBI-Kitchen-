"""rayfin/rayfin.yml lesen (kleiner YAML-Teil: Mappings, Listen, Skalare)."""
from __future__ import annotations

import os
import re
from dataclasses import dataclass, field


class Unreadable(ValueError):
    """rayfin.yml nutzt YAML, das dieser kleine Leser nicht versteht (Anker, kaputte Klammern)."""


def _flow(v: str):
    """Flow-Schreibweise: {a: b, c: [1, 2]} und [x, {y: z}]."""
    pos = 0

    def ws():
        nonlocal pos
        while pos < len(v) and v[pos] in " \t\n":
            pos += 1

    def token(stop: str) -> str:
        nonlocal pos
        ws()
        if pos < len(v) and v[pos] in "\"'":
            q = v[pos]
            end = v.find(q, pos + 1)
            if end < 0:
                raise Unreadable("Anführungszeichen nicht geschlossen")
            out = v[pos:end + 1]
            pos = end + 1
            return out
        start = pos
        while pos < len(v) and v[pos] not in stop:
            pos += 1
        return v[start:pos].strip()

    def value(depth: int):
        nonlocal pos
        if depth > 40:
            raise Unreadable("zu tief verschachtelt")
        ws()
        if pos >= len(v):
            return None
        if v[pos] == "{":
            pos += 1
            out = {}
            while True:
                ws()
                if pos < len(v) and v[pos] == "}":
                    pos += 1
                    return out
                key = token(":,}")
                ws()
                if pos < len(v) and v[pos] == ":":
                    pos += 1
                    out[str(_scalar(key))] = value(depth + 1)
                else:
                    out[str(_scalar(key))] = None
                ws()
                if pos < len(v) and v[pos] == ",":
                    pos += 1
                elif pos >= len(v):
                    raise Unreadable("geschweifte Klammer nicht geschlossen")
        if v[pos] == "[":
            pos += 1
            out = []
            while True:
                ws()
                if pos < len(v) and v[pos] == "]":
                    pos += 1
                    return out
                out.append(value(depth + 1))
                ws()
                if pos < len(v) and v[pos] == ",":
                    pos += 1
                elif pos >= len(v):
                    raise Unreadable("eckige Klammer nicht geschlossen")
        return _scalar(token(",}]"))

    out = value(0)
    ws()
    if pos < len(v):
        raise Unreadable("Zeichen nach dem Ende der Klammer")
    return out


def _scalar(v: str):
    v = v.strip()
    if not v:
        return None
    if v[0] in "{[" and v[-1] in "}]":
        return _flow(v)
    if v[0] in "&*" and len(v) > 1 and not v[1].isspace():
        raise Unreadable("YAML-Anker oder Verweis (& und *)")
    if (v[0] == v[-1]) and v[0] in "\"'" and len(v) >= 2:
        return v[1:-1]
    low = v.lower()
    if low in ("true", "yes", "on"):
        return True
    if low in ("false", "no", "off"):
        return False
    if low in ("null", "~"):
        return None
    if re.fullmatch(r"-?\d+", v):
        return int(v)
    return v


def _strip_comment(line: str) -> str:
    out, q = [], None
    for i, ch in enumerate(line):
        if q:
            if ch == q:
                q = None
        elif ch in "\"'":
            q = ch
        elif ch == "#" and (i == 0 or line[i - 1] in " \t"):
            break
        out.append(ch)
    return "".join(out).rstrip()


_KEY_ITEM = re.compile(r"""^("[^"]*"|'[^']*'|[^\s:"'][^:]*?):(\s|$)""")


def parse_yaml(text: str):
    lines = []
    for raw in text.split("\n"):
        s = _strip_comment(raw.replace("\t", "  "))
        if s.strip() and s.strip() not in ("---", "..."):
            lines.append((len(s) - len(s.lstrip(" ")), s.strip()))
    # Flow-Werte über mehrere Zeilen zu einer Zeile zusammenziehen
    merged: list[tuple[int, str]] = []
    for ind, s in lines:
        if merged:
            last = merged[-1][1]
            if last.count("{") + last.count("[") > last.count("}") + last.count("]") and re.search(r"[:\-]\s*[\[{]|^[\[{]", last):
                merged[-1] = (merged[-1][0], last + " " + s)
                continue
        merged.append((ind, s))
    lines = merged
    pos = 0

    def block(indent, depth=0):
        nonlocal pos
        if depth > 60:
            raise Unreadable("zu tief verschachtelt")
        if pos >= len(lines):
            return None
        if lines[pos][1].startswith("<<:"):
            raise Unreadable("YAML-Zusammenführung (<<:)")
        if lines[pos][1].startswith("- ") or lines[pos][1] == "-":
            out = []
            while pos < len(lines) and lines[pos][0] == indent and (lines[pos][1].startswith("- ") or lines[pos][1] == "-"):
                ind, s = lines[pos]
                item = s[1:].strip()
                if not item:
                    pos += 1
                    out.append(block(lines[pos][0], depth + 1) if pos < len(lines) and lines[pos][0] > indent else None)
                elif _KEY_ITEM.match(item) and item[0] not in "{[":
                    # Mapping beginnt in der Listenzeile (Schlüssel auch in Anführungszeichen)
                    lines[pos] = (ind + 2, item)
                    out.append(block(ind + 2, depth + 1))
                else:
                    pos += 1
                    out.append(_scalar(item))
            return out
        out = {}
        while pos < len(lines) and lines[pos][0] == indent and not lines[pos][1].startswith("- "):
            _, s = lines[pos]
            m = re.match(r"""^("[^"]*"|'[^']*'|[^:]+?):\s*(.*)$""", s)
            pos += 1
            if not m:
                continue
            if s.startswith("<<:"):
                raise Unreadable("YAML-Zusammenführung (<<:)")
            key, val = m.group(1).strip().strip("\"'"), m.group(2)
            if val.strip():
                out[key] = _scalar(val)
            elif pos < len(lines) and (lines[pos][0] > indent or (lines[pos][0] == indent and lines[pos][1].startswith("- "))):
                out[key] = block(lines[pos][0], depth + 1)
            else:
                out[key] = None
        return out

    if lines and lines[0][1][0] in "{[":
        return _flow(" ".join(s for _, s in lines))
    return block(lines[0][0]) if lines else {}


@dataclass
class Connector:
    name: str
    type: str
    auth: str
    workspace_id: str = ""
    item_id: str = ""
    operations: list[str] = field(default_factory=list)


@dataclass
class RayfinApp:
    path: str
    raw: dict
    connectors: list[Connector]
    problem: str = ""        # nicht leer: Datei nicht (vollständig) lesbar, Konnektoren und Anmeldung unbekannt

    def get(self, *keys, default=None):
        cur = self.raw
        for k in keys:
            if not isinstance(cur, dict):
                return default
            cur = cur.get(k)
        return default if cur is None else cur


def load(app_dir: str) -> RayfinApp | None:
    p = os.path.join(app_dir, "rayfin", "rayfin.yml")
    if not os.path.exists(p):
        return None
    from .tsscan import read_text
    try:
        text = read_text(p)
    except OSError as err:
        return RayfinApp(p, {}, [], f"nicht lesbar ({err.strerror or err})")
    try:
        raw = parse_yaml(text) or {}
    except (Unreadable, RecursionError, IndexError) as err:
        return RayfinApp(p, {}, [], f"YAML nicht lesbar: {err}" if isinstance(err, Unreadable) else "YAML nicht lesbar")
    if not isinstance(raw, dict):
        return RayfinApp(p, {}, [], "erwartet wird ein Mapping an der Wurzel")
    problem = ""
    cons = []
    listed = raw.get("connectors")
    if listed is not None and not isinstance(listed, list):
        problem = "connectors ist keine Liste"
        listed = []
    for c in listed or []:
        if not isinstance(c, dict):
            problem = problem or "ein Eintrag unter connectors ist kein Mapping"
            continue
        cfg = c.get("config") if isinstance(c.get("config"), dict) else {}
        a = c.get("auth")
        # auth: delegated (Kurzform) und auth: {type: delegated}; Groß- und Kleinschreibung egal
        auth = (a.get("type") if isinstance(a, dict) else a) or "?"
        ops = [o.get("name") for o in (c.get("operations") if isinstance(c.get("operations"), list) else []) if isinstance(o, dict)]
        cons.append(Connector(str(c.get("name")), str(c.get("type")), str(auth).strip().lower(),
                              str(cfg.get("workspaceId") or ""), str(cfg.get("itemId") or ""), ops))
    if not cons and not problem and re.search(r"""(?m)^\s*["']?connectors["']?\s*:""", text):
        problem = "connectors nicht lesbar"
    return RayfinApp(p, raw, cons, problem)
