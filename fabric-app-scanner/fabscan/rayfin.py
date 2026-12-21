"""rayfin/rayfin.yml lesen (kleiner YAML-Teil: Mappings, Listen, Skalare, seit 0.8.2 auch die Kurzschreibweise
{a: b} und [x, y] auf einer Zeile)."""
from __future__ import annotations

import os
import re
from dataclasses import dataclass, field


def _split_flow(body: str) -> list[str]:
    """Inhalt von {…} bzw. […] an Kommas der obersten Ebene trennen (Anführungszeichen und Klammern beachtet)."""
    parts, depth, q, cur = [], 0, None, []
    for ch in body:
        if q:
            q = None if ch == q else q
        elif ch in "\"'":
            q = ch
        elif ch in "[{":
            depth += 1
        elif ch in "]}":
            depth -= 1
        elif ch == "," and depth == 0:
            parts.append("".join(cur))
            cur = []
            continue
        cur.append(ch)
    if "".join(cur).strip():
        parts.append("".join(cur))
    return [p.strip() for p in parts if p.strip()]


def _flow(v: str):
    """{a: b, c: [x, y]} bzw. [x, y] → dict bzw. list; None, wenn v keine Kurzschreibweise ist."""
    if len(v) >= 2 and v[0] == "[" and v[-1] == "]":
        return [_scalar(p) for p in _split_flow(v[1:-1])]
    if len(v) >= 2 and v[0] == "{" and v[-1] == "}":
        out = {}
        for p in _split_flow(v[1:-1]):
            m = re.match(r"""^("[^"]*"|'[^']*'|[^:]+?)\s*:(?:\s+(.*))?$""", p, re.S)
            if m:
                out[m.group(1).strip().strip("\"'")] = _scalar(m.group(2) or "")
        return out
    return None


def _scalar(v: str):
    v = v.strip()
    if not v:
        return None
    flow = _flow(v)
    if flow is not None:
        return flow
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


def parse_yaml(text: str):
    lines = []
    for raw in text.split("\n"):
        s = _strip_comment(raw.replace("\t", "  "))
        if s.strip():
            lines.append((len(s) - len(s.lstrip(" ")), s.strip()))
    pos = 0

    def block(indent):
        nonlocal pos
        if pos >= len(lines):
            return None
        if lines[pos][1].startswith("- ") or lines[pos][1] == "-":
            out = []
            while pos < len(lines) and lines[pos][0] == indent and (lines[pos][1].startswith("- ") or lines[pos][1] == "-"):
                ind, s = lines[pos]
                item = s[1:].strip()
                if not item:
                    pos += 1
                    out.append(block(lines[pos][0]) if pos < len(lines) and lines[pos][0] > indent else None)
                elif re.match(r"^[^\s:]+(\s[^:]+)?:(\s|$)", item) and not item.startswith(('"', "'")):
                    # Mapping beginnt in der Listenzeile
                    lines[pos] = (ind + 2, item)
                    out.append(block(ind + 2))
                else:
                    pos += 1
                    out.append(_scalar(item))
            return out
        out = {}
        while pos < len(lines) and lines[pos][0] == indent and not lines[pos][1].startswith("- "):
            _, s = lines[pos]
            m = re.match(r"^([^:]+?):\s*(.*)$", s)
            pos += 1
            if not m:
                continue
            key, val = m.group(1).strip().strip("\"'"), m.group(2)
            if val.strip():
                out[key] = _scalar(val)
            elif pos < len(lines) and (lines[pos][0] > indent or (lines[pos][0] == indent and lines[pos][1].startswith("- "))):
                out[key] = block(lines[pos][0])
            else:
                out[key] = None
        return out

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

    def get(self, *keys, default=None):
        cur = self.raw
        for k in keys:
            if not isinstance(cur, dict):
                return default
            cur = cur.get(k)
        return default if cur is None else cur


def _dict(v) -> dict:
    """Unerwartete Form (Text statt Mapping) nicht als Absturz, sondern als leer lesen (Review 0.8.1, W1)."""
    return v if isinstance(v, dict) else {}


def load(app_dir: str) -> RayfinApp | None:
    p = os.path.join(app_dir, "rayfin", "rayfin.yml")
    if not os.path.exists(p):
        return None
    with open(p, encoding="utf-8-sig") as fh:
        raw = parse_yaml(fh.read()) or {}
    out = []
    if not isinstance(raw, dict):
        raw = {}
    cons = raw.get("connectors") or []
    for c in cons if isinstance(cons, list) else []:
        if not isinstance(c, dict):
            continue
        cfg = _dict(c.get("config"))
        auth = _dict(c.get("auth")).get("type") or "?"
        ops = c.get("operations")
        ops = [o.get("name") for o in (ops if isinstance(ops, list) else []) if isinstance(o, dict)]
        out.append(Connector(str(c.get("name")), str(c.get("type")), str(auth),
                              str(cfg.get("workspaceId") or ""), str(cfg.get("itemId") or ""), ops))
    return RayfinApp(p, raw, out)
