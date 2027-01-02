"""Herkunft der Semantikmodelle (Lineage): woher die Tabellen eines Modells kommen, das eine App abfragt.

Kette: Modelltabelle → Lakehouse- oder Warehouse-Tabelle → Dataflow, der sie schreibt, oder Shortcut, der sie
spiegelt → Quelle (Datenbank, Datei, SharePoint, Web). Ohne Netz (0.8.0) reicht der Weg bis zur Lakehouse-Tabelle
oder zur externen Quelle, die das Modell selbst nennt. Mit einem Lader (0.8.1, `Catalog.loader`) holt fabscan
dahinter Dataflows Gen1 und Gen2 und Shortcuts, nur lesend und nur entlang gefundener Kanten.

Herkunft und Rechte: Parser und Graph (Abschnitte „Parser“ und „Graph“) stammen aus dem Lineage-Notebook
„Lineage: Dataflows (Gen1/Gen2), Semantikmodelle und Shortcuts“ von Artur König (Contributor) und stehen wie
fabscan unter der MIT-Lizenz. Für fabscan angepasst: ohne Spark und ohne globalen Katalog, IDs und Typen wie in
`lineage_artifacts` des Notebooks, und die Lücken aus dem Lesetest geschlossen (recherche/05-lineage.md, 5.4):
  1. M-Partitionen ohne erkannte Quelle werden eingeordnet (erzeugt, eingebettet, unbekannter Konnektor) statt
     still zu verschwinden.
  2. Gen2-Datenziele im älteren Format (DestinationFor…, Pipeline.ExecuteAction, TableAction.…) sind Ziele.
  3. Fabric-SQL-Hosts (<tenant>-<workspace>.datawarehouse.fabric.microsoft.com) gelten als Fabric; der Workspace
     wird aus dem Hostnamen abgeleitet (undokumentiert, mit Prüfung und Rückfall).
  5. System-Items der Dataflows (DataflowsStaging…) werden ausgeblendet.
  6. SharePoint und OneDrive über Web.Contents werden an der Adresse erkannt, nicht nur am Funktionsnamen.
Lücke 4 (ein Fehler bricht das Nachladen eines Workspace ab) liegt im Lader: fetch.Fetcher.herkunft_loader.

Nur Python-Standardbibliothek.
"""
from __future__ import annotations

import base64
import re
import uuid
from collections import deque
from dataclasses import dataclass, field

# ================================================================ Parser (Vorlage: Artur König, MIT)

GUID = r"[0-9a-fA-F]{8}-(?:[0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}"
ARG = r'"(?:[^"]|"")*"|#"(?:[^"]|"")+"|[A-Za-z_][\w.]*'

FABRIC_FUNCS = {"Lakehouse.Contents": "lakehouse", "Fabric.Warehouse": "warehouse"}
SQL_FUNCS = {"Sql.Database", "Sql.Databases"}
DATAFLOW_FUNCS = {"PowerPlatform.Dataflows", "PowerBI.Dataflows"}
TWO_ARG_FUNCS = {"PostgreSQL.Database", "MySQL.Database", "AnalysisServices.Database", "AmazonRedshift.Database",
                 "AzureDataExplorer.Contents", "Kusto.Contents", "Snowflake.Databases", "Databricks.Catalogs"}
ONE_ARG_FUNCS = {"AzureStorage.DataLake", "AzureStorage.Blobs", "AzureStorage.Tables", "SharePoint.Files",
                 "SharePoint.Contents", "SharePoint.Tables", "Web.Contents", "Web.BrowserContents", "File.Contents",
                 "Folder.Files", "Folder.Contents", "OData.Feed", "Odbc.DataSource", "Odbc.Query", "OleDb.DataSource",
                 "Oracle.Database", "Teradata.Database", "SapHana.Database", "SapBusinessWarehouse.Cubes",
                 "AnalysisServices.Databases", "CommonDataService.Database", "Salesforce.Data", "Salesforce.Reports",
                 "GoogleBigQuery.Database", "Exchange.Contents", "ActiveDirectory.Domains"}
ALL_FUNCS = sorted(set(FABRIC_FUNCS) | SQL_FUNCS | DATAFLOW_FUNCS | TWO_ARG_FUNCS | ONE_ARG_FUNCS, key=len, reverse=True)

RE_CALL = re.compile(r"(?<![\w.])(" + "|".join(map(re.escape, ALL_FUNCS)) + r")\s*\(\s*(" + ARG + r")?(?:\s*,\s*(" + ARG + r"))?")
RE_NAVS = [
    ("ws", re.compile(r'workspaceId\s*=\s*(' + ARG + r')')),
    ("lakehouse", re.compile(r'lakehouseId\s*=\s*(' + ARG + r')')),
    ("warehouse", re.compile(r'warehouseId\s*=\s*(' + ARG + r')')),
    ("dataflow", re.compile(r'dataflowId\s*=\s*(' + ARG + r')')),
    ("lakehouse_name", re.compile(r'lakehouseName\s*=\s*(' + ARG + r')')),
    ("warehouse_name", re.compile(r'warehouseName\s*=\s*(' + ARG + r')')),
    ("kind", re.compile(r'\[\s*Id\s*=\s*"((?:[^"]|"")*)"\s*,\s*ItemKind\s*=\s*"(Table|Schema)"\s*\]')),
    ("schema_item", re.compile(r'\[\s*Schema\s*=\s*"([^"]*)"\s*,\s*Item\s*=\s*"([^"]*)"\s*\]')),
    ("item_schema", re.compile(r'\[\s*Item\s*=\s*"([^"]*)"\s*,\s*Schema\s*=\s*"([^"]*)"\s*\]')),
]
RE_ONELAKE = re.compile(r"onelake\.dfs\.fabric\.microsoft\.com/(" + GUID + r")/(" + GUID + r")", re.I)
RE_PARAM = re.compile(r'^\s*"((?:[^"]|"")*)"\s*(?:meta\b|;|$)', re.M)


def m_value(tok, params):
    """Wert eines Funktionsarguments: Literal, Parameter (aufgelöst) oder Variablenname in {}."""
    if tok is None:
        return None
    tok = tok.strip()
    if tok.startswith('"'):
        return tok[1:-1].replace('""', '"')
    name = tok[2:-1] if tok.startswith('#"') else tok
    if name == "null":
        return None
    return params.get(name, "{" + name + "}")


def guid_value(tok, params):
    """ID aus Literal oder Parameter; None, wenn keine GUID daraus wird."""
    v = m_value(tok, params)
    return v if v and re.fullmatch(GUID, v) else None


def new_cont(kind, **kw):
    c = {"kind": kind, "item": None, "item_name": None, "ws": None, "server": None, "db": None, "schema": None, "used": False}
    c.update(kw)
    return c


# Zeichenketten zuerst (auch #"Name", "" als Escape), damit // in einer Adresse kein Kommentar ist
RE_M_COMMENT = re.compile(r'"[^"]*(?:""[^"]*)*(?:"|\Z)|//[^\n]*|/\*.*?(?:\*/|\Z)', re.S)


def mask_m_comments(text: str) -> str:
    """Kommentare im M-Code durch Leerzeichen ersetzen (Länge und Zeilen bleiben). Auskommentierter Code ist keine
    Quelle und kein Verweis."""
    return RE_M_COMMENT.sub(lambda m: m.group(0) if m.group(0)[0] == '"' else re.sub(r"[^\n]", " ", m.group(0)), text or "")


def process_chunk(text, params, start=None):
    """Liest einen Codeblock (eine Abfrage, Partition oder Expression), Kommentare zählen nicht.
    Rückgabe: (refs, letzter Container, braucht_vererbung)
    refs: ("table", cont, schema, table) | ("item", cont) | ("dataflow", id, ws) | ("source", func, a1, a2)"""
    text = mask_m_comments(text)
    events = [(m.start(), "call", m) for m in RE_CALL.finditer(text)]
    for name, rx in RE_NAVS:
        events += [(m.start(), name, m) for m in rx.finditer(text)]
    events.sort(key=lambda e: e[0])

    refs, conts, needs_inherit = [], [], False
    cur = dict(start, used=True) if start else None

    pos = 0

    def push(c):
        c["snippet"] = " ".join(text[pos:pos + 300].split())
        conts.append(c)
        return c

    for pos, ev, m in events:
        if ev == "call":
            func, a1, a2 = m.group(1), m_value(m.group(2), params), m_value(m.group(3), params)
            if func in FABRIC_FUNCS:
                cur = push(new_cont(FABRIC_FUNCS[func]))
            elif func in SQL_FUNCS:
                cur = push(new_cont("sql", server=a1, db=a2))
            elif func in DATAFLOW_FUNCS:
                cur = None
            else:
                ol = RE_ONELAKE.search(a1 or "")
                if ol:
                    cur = push(new_cont("fabric", ws=ol.group(1), item=ol.group(2)))
                else:
                    refs.append(("source", func, a1, a2 if func in TWO_ARG_FUNCS else None))
                    cur = None
        elif ev == "ws":
            if cur is None or cur["kind"] == "sql":
                cur = push(new_cont("fabric"))
            elif cur["item"] or cur["item_name"]:
                cur = push(new_cont(cur["kind"]))
            # workspaceId = "." steht für den Workspace des Dataflows selbst
            cur["ws"] = "." if m_value(m.group(1), params) == "." else guid_value(m.group(1), params)
        elif ev in ("lakehouse_name", "warehouse_name"):
            kind, val = ev.split("_")[0], m_value(m.group(1), params)
            if cur is None or cur["kind"] == "sql":
                cur = push(new_cont(kind))
            elif cur["item"] or (cur["item_name"] and cur["item_name"] != val):
                cur = push(new_cont(kind, ws=cur["ws"]))
            cur["item_name"], cur["kind"] = val, kind
        elif ev in ("lakehouse", "warehouse"):
            val = guid_value(m.group(1), params)
            if cur is None or cur["kind"] == "sql":
                cur = push(new_cont(ev))
            elif cur["item"] and (val is None or cur["item"].lower() != val.lower()):
                cur = push(new_cont(ev, ws=cur["ws"]))
            cur["item"], cur["kind"] = val, ev
        elif ev == "dataflow":
            val = guid_value(m.group(1), params)
            if val:
                # fabscan: Workspace der Navigation mitgeben, damit der Lader den Dataflow findet
                refs.append(("dataflow", val, (cur or {}).get("ws")))
        else:
            if ev == "kind" and m.group(2) == "Schema":
                if cur:
                    cur["schema"] = m.group(1)
                continue
            if ev == "kind":
                schema, table = (cur or {}).get("schema"), m.group(1)
            elif ev == "schema_item":
                schema, table = m.group(1), m.group(2)
            else:
                schema, table = m.group(2), m.group(1)
            if cur is None:
                needs_inherit = True
                continue
            refs.append(("table", cur, schema, table))
            cur["used"] = True

    for c in conts:
        if not c["used"] and (c["item"] or c["item_name"] or c["kind"] == "sql"):
            refs.append(("item", c))
    last = cur or (conts[-1] if conts else None)
    return refs, last, needs_inherit


def process_chunks(chunks, params):
    """chunks: {name: text}. Zweiter Durchlauf für Blöcke, die auf die Quelle eines anderen Blocks navigieren."""
    result, last = {}, {}
    for name, text in chunks.items():
        refs, cont, inherit = process_chunk(text, params)
        result[name] = refs
        if cont and (cont["item"] or cont["item_name"] or cont["kind"] == "sql"):
            last[name] = cont
        if inherit:
            result[name] = None
    for name, refs in result.items():
        if refs is not None:
            continue
        text, start = chunks[name], None
        for other, cont in last.items():
            if other != name and references(text, other):
                start = cont
                break
        result[name] = process_chunk(text, params, start)[0]
    return result, last


def find_params(chunks):
    params = {}
    for name, text in chunks.items():
        m = RE_PARAM.match(text)
        if m:
            params[name] = m.group(1).replace('""', '"')
    return params


def unquote(name):
    name = name.strip()
    if name.startswith('#"'):
        return name[2:-1]
    if len(name) > 1 and name[0] == name[-1] and name[0] in "'\"":
        return name[1:-1].replace("''", "'")
    return name


def references(text, name):
    """True, wenn der M-Code die Abfrage oder Expression `name` verwendet."""
    return bool(re.search(r'(?<![\w."])(?:#"' + re.escape(name) + r'"|' + re.escape(name) + r')(?![\w"(])', text))


RE_SHARED = re.compile(r'\bshared\s+(#"(?:[^"]|"")+"|[A-Za-z_][\w.]*)\s*=')
# Lücke 2: älteres Gen2-Format. Ziel ist eine Abfrage „DestinationFor…“, geschrieben über
# Pipeline.ExecuteAction(… [Target = DestinationFor…] … TableAction.InsertRows(…)).
RE_OLD_TARGET = re.compile(r"\[\s*Target\s*=\s*(#\"(?:[^\"]|\"\")+\"|[A-Za-z_][\w.]*)\s*\]")


def parse_mashup(doc):
    """M-Section-Dokument eines Dataflows → (inputs, outputs) als Listen von refs."""
    doc = mask_m_comments(doc)
    matches = list(RE_SHARED.finditer(doc))
    if not matches:
        return [], []
    header = doc[:matches[0].start()]
    chunks, attrs = {}, {}
    prev_tail = header[header.rfind(";") + 1:]
    for i, m in enumerate(matches):
        name = unquote(m.group(1))
        raw = doc[m.end(): matches[i + 1].start() if i + 1 < len(matches) else len(doc)]
        cut = raw.rfind(";")
        chunks[name] = raw[:cut] if cut >= 0 else raw
        attrs[name] = prev_tail
        prev_tail = raw[cut + 1:] if cut >= 0 else ""

    # Ziel-Abfragen: per DataDestinations-Attribut, sonst per Namensendung bzw. älterem Muster
    dest_queries = set()
    for name, a in attrs.items():
        if "DataDestinations" in a:
            dest_queries.update(re.findall(r'QueryName\s*=\s*"([^"]+)"', a))
    dest_queries.update(n for n in chunks if n.endswith("_DataDestination"))
    dest_queries.update(n for n in chunks if n.startswith("DestinationFor"))
    for n, body in chunks.items():
        if "Pipeline.ExecuteAction" in body or re.search(r"\bTableAction\.\w+\s*\(", body):
            dest_queries.add(n)
            dest_queries.update(unquote(t) for t in RE_OLD_TARGET.findall(body))
    default_dest = None
    if "DefaultOutputDestinationSettings" in header:
        m = re.search(r'QueryName\s*=\s*"([^"]+)"', header)
        default_dest = m.group(1) if m else None
        if default_dest:
            dest_queries.add(default_dest)
    bound = [n for n, a in attrs.items() if re.search(r"BindToDefaultDestination\s*=\s*true", a)]

    params = find_params(chunks)
    result, last = process_chunks(chunks, params)
    inputs, outputs = [], []
    for name, refs in result.items():
        if name == default_dest and bound and name in last:
            outputs += [("table", last[name], None, q) for q in bound]
        elif name in dest_queries:
            outputs += refs
        else:
            inputs += refs
    return inputs, outputs


# ================================================================ Einordnung (Lücke 1)

# Namensräume der M-Standardbibliothek und Parser über Binärdaten: kein eigener Konnektor
M_LIBRARY = {
    "Table", "List", "Record", "Text", "Number", "Date", "DateTime", "DateTimeZone", "Duration", "Time", "Binary",
    "BinaryFormat", "Json", "Xml", "Csv", "Lines", "Splitter", "Combiner", "Replacer", "Comparer", "Value",
    "Expression", "Type", "Character", "Uri", "Logical", "Byte", "Int8", "Int16", "Int32", "Int64", "Single",
    "Double", "Decimal", "Currency", "Percentage", "Function", "Error", "Diagnostics", "Cube", "Precision",
    "RoundingMode", "Occurrence", "Order", "JoinKind", "JoinAlgorithm", "JoinSide", "MissingField", "Compression",
    "BinaryEncoding", "TextEncoding", "QuoteStyle", "ExtraValues", "GroupKind", "Culture", "Day", "Variable",
    "Action", "Pipeline", "TableAction", "ValueAction", "Extension", "RelativePosition", "LimitClauseKind",
    "Excel", "Pdf", "Html", "Web", "SharePoint", "Sql", "OData", "Odbc", "OleDb", "Folder", "File", "AzureStorage",
    "Lakehouse", "Fabric", "PowerPlatform", "PowerBI", "Access", "DeltaLake", "Parquet", "Geography", "Geometry",
    "NavigationTable", "DirectQueryCapabilities", "SqlExpression", "Graph", "Embedded", "Identity", "Guid",
}
RE_FUNC = re.compile(r"(?<![\w.#\"])([A-Z][A-Za-z0-9_]*(?:\.[A-Z][A-Za-z0-9_]*)+)\s*\(")
RE_STRING = re.compile(r'"(?:[^"]|"")*"')
RE_EMBEDDED = re.compile(r"Binary\.FromText\s*\(|Json\.Document\s*\(\s*Binary\.Decompress|Table\.FromRows\s*\(\s*Json\.Document")
RE_TABLE_ROWS = re.compile(r"#table\s*\((?:[^{]*?\{[^}]*\}|\s*type\s+table\s*\[[^\]]*\])\s*,\s*\{\s*\{")
EMPTY_ENTER_DATA = ("i44FAA==",)          # „Daten eingeben“ ohne Zeilen (typisch für Kennzahlen-Tabellen)


def classify_m(text: str) -> tuple[str, str]:
    """M-Code ohne erkannte Quelle einordnen: (art, detail). art: eingebettet | unbekannt | erzeugt."""
    raw = mask_m_comments(text)
    masked = RE_STRING.sub('""', raw)
    unknown = []
    for f in RE_FUNC.findall(masked):
        if f.split(".")[0] not in M_LIBRARY and f not in unknown:
            unknown.append(f)
    if unknown:
        return "unbekannt", ", ".join(unknown[:3])
    if RE_EMBEDDED.search(raw):
        if any(e in raw for e in EMPTY_ENTER_DATA) and len(re.findall(r"Binary\.FromText", raw)) == 1:
            return "erzeugt", "leere Tabelle (Daten eingeben)"
        return "eingebettet", "Daten eingeben (Binary.FromText)"
    if RE_TABLE_ROWS.search(raw):
        return "eingebettet", "#table mit Zeilen im Code"
    return "erzeugt", ""


# ================================================================ Fabric-SQL-Hostnamen (Lücke 3)

RE_FABRIC_HOST = re.compile(r"(?:^|\.)(?:fabric\.microsoft\.com|pbidedicated\.windows\.net)$", re.I)
RE_HOST_PARTS = re.compile(r"^([a-z2-7]{26})-([a-z2-7]{26})\.", re.I)


def _b32_guid(part: str) -> str:
    raw = base64.b32decode(part.upper() + "======")
    return str(uuid.UUID(bytes_le=raw)) if len(raw) == 16 else ""


def fabric_host(server: str | None, tenant: str = "") -> dict | None:
    """Fabric-SQL-Endpunkt erkennen. Rückgabe None (kein Fabric-Host) oder {"host", "workspace", "hinweis"}.

    Beobachtet (undokumentiert): <base32(tenant)>-<base32(workspace)>.datawarehouse.fabric.microsoft.com, je eine GUID
    in Byte-Reihenfolge little endian. Ist die eigene Tenant-ID bekannt, muss der erste Teil sie ergeben; sonst und bei
    anderem Format gilt der Rückfall „Workspace unbekannt“."""
    host = (server or "").strip().lower().split(",")[0].split(":")[0]
    if not host or not RE_FABRIC_HOST.search(host):
        return None
    out = {"host": host, "workspace": "", "hinweis": "Fabric-SQL-Endpunkt, Workspace unbekannt"}
    m = RE_HOST_PARTS.match(host)
    if not m:
        return out
    try:
        tid, wid = _b32_guid(m.group(1)), _b32_guid(m.group(2))
    except (ValueError, base64.binascii.Error):
        return out
    if not tid or not wid:
        return out
    if tenant and tid.lower() != tenant.lower():
        out["hinweis"] = "Fabric-SQL-Endpunkt in anderem Tenant oder unbekanntem Format, Workspace unbekannt"
        return out
    out["workspace"] = wid
    out["hinweis"] = "Workspace aus dem SQL-Hostnamen abgeleitet" + ("" if tenant else " (Tenant nicht geprüft)")
    return out


# ================================================================ Katalog (Namen der Fabric-Items, Nachladen)

SYSTEM_ITEMS = re.compile(r"^(?:DataflowsStaging(?:Lakehouse|Warehouse)|Staging(?:Lakehouse|Warehouse)ForDataflows)"
                          r"(?:\d*|\s*\(\d+\))(?:_\d+)?$", re.I)


@dataclass
class Catalog:
    """Was über Fabric bekannt ist. Offline leer: dann tragen Fabric-Items nur ihre ID.

    loader(catalog, ws_id) holt einen Workspace nach (Items, SQL-Endpunkte, Dataflows, Shortcuts) und trägt ihn
    ein; er darf nie werfen. Ohne loader keine API-Aufrufe."""
    ws: dict = field(default_factory=dict)          # Workspace-ID → Name
    items: dict = field(default_factory=dict)       # Item-ID → {"name", "type", "ws_id", "schemas"}
    sql: dict = field(default_factory=dict)         # Endpoint-ID bzw. (Host, Name) → Item-ID
    loaded: set = field(default_factory=set)
    denied: dict = field(default_factory=dict)      # Workspace-ID → Grund (kein Zugriff)
    docs: dict = field(default_factory=dict)        # Dataflow-ID → {"id", "name", "type", "ws_id", "text"}
    shortcuts: list = field(default_factory=list)   # {"ws_id", "lh_id", "name", "path", "target"}
    notes: list = field(default_factory=list)
    tenant: str = ""
    loader: object = None
    max_depth: int = 4

    def add_item(self, ws_id, item_id, name, typ, endpoint_id=None, host=None, schemas=False):
        self.items[item_id.lower()] = {"name": name, "type": typ, "ws_id": (ws_id or "").lower(), "schemas": bool(schemas)}
        if endpoint_id:
            self.sql[endpoint_id.lower()] = item_id.lower()
        if host:
            self.sql[(host.lower(), (name or "").lower())] = item_id.lower()

    def ensure(self, ws_id) -> bool:
        """Workspace nachladen (einmal). True, wenn dabei etwas Neues geladen wurde."""
        if not ws_id or not self.loader:
            return False
        ws_id = ws_id.lower()
        if ws_id in self.loaded or ws_id in self.denied:
            return False
        self.loaded.add(ws_id)
        try:
            self.loader(self, ws_id)
        except Exception as e:  # noqa: BLE001 – der Lader soll nicht werfen; falls doch, Workspace als nicht lesbar
            self.denied[ws_id] = str(e)[:200]
        return True


# ================================================================ Graph (Vorlage: Artur König, MIT)

def shortcut_source_name(target):
    """Bezeichnung eines externen Shortcut-Ziels (ADLS, S3, Dataverse ...)."""
    props = next((v for k, v in target.items() if isinstance(v, dict) and k != "oneLake"), {})
    keys = ("location", "environmentDomain", "bucket", "subpath", "deltaLakeFolder", "tableName")
    return "".join(str(props[k]) if k in ("location", "environmentDomain") else "/" + str(props[k]).strip("/")
                   for k in keys if props.get(k)) or None


class Graph:
    """Knoten je Artefakt (IDs und Typen wie lineage_artifacts), Kanten Quelle → Ziel."""

    def __init__(self, catalog: Catalog | None = None):
        self.cat = catalog or Catalog()
        self.nodes: dict[str, dict] = {}
        self.edges: set[tuple[str, str]] = set()
        self.hints: list[tuple[str, str, str]] = []      # (Bereich, Artefakt, Meldung)
        self.schema_shortcuts: dict = {}
        self.ctx = {"art": None, "name": "Shortcuts", "ws": None}
        self.bodies: dict[str, str] = {}                 # Knoten-ID → M-Code (nur für die Einordnung, nie ausgegeben)
        self.fabric_notes: dict[str, str] = {}           # Knoten-ID → Hinweis zur Host-Auflösung

    # ---------- Knoten
    def add_node(self, nid, name, typ, ws_id=None, parent_id=None, parent_name=None):
        if nid not in self.nodes:
            self.nodes[nid] = {"id": nid, "name": name, "type": typ, "ws_id": ws_id,
                               "ws_name": self.cat.ws.get(ws_id) if ws_id else None,
                               "parent_id": parent_id, "parent_name": parent_name}
        return nid

    def hint(self, scope, message):
        h = (scope, self.ctx["name"], message)
        if h not in self.hints:
            self.hints.append(h)

    def node_item(self, item_id, ws_hint=None, type_hint=None):
        if ws_hint and ws_hint != ".":
            self.cat.ensure(ws_hint)
        iid = item_id.lower()
        iid = self.cat.sql.get(iid, iid)
        info = self.cat.items.get(iid) or {}
        ws = info.get("ws_id") or (ws_hint.lower() if ws_hint and ws_hint != "." else None)
        typ = info.get("type") or type_hint or "FabricItem"
        return self.add_node(iid, info.get("name") or f"{typ} {iid[:8]}", typ, ws)

    def node_source(self, func, a1, a2=None):
        if a1 is None:
            self.hint("Nicht auflösbar", f"Quelle {func} ohne lesbares Argument")
            return None
        name = f"{func}: {a1}" + (f" / {a2}" if a2 else "")
        if "{" in name and self.ctx["art"]:          # Variable statt Wert: nur innerhalb dieses Artefakts eindeutig
            return self.add_node(f"source:{self.ctx['art']}:{name.lower()}", name, "DataSource", None,
                                 self.ctx["art"], self.ctx["name"])
        return self.add_node("source:" + name.lower(), name, "DataSource")

    def node_table(self, pid, schema, table):
        schema = schema or "dbo"
        p = self.nodes[pid]
        tid = f"{pid}.{schema}.{table}".lower()
        if tid not in self.nodes:
            self.add_node(tid, f"{p['name']}.{schema}.{table}", "Table", p["ws_id"], pid, p["name"])
            sc = self.schema_shortcuts.get((pid, schema.lower()))
            if sc:                    # Tabelle liegt in einem Schema-Shortcut → Quelltabelle verknüpfen
                self.edges.add((self.node_table(sc[0], sc[1], table), tid))
                self.edges.add((sc[2], tid))
        return tid

    def node_container(self, c):
        """Liefert (Knoten-ID, ist_fabric_item)."""
        ws = self.ctx["ws"] if c["ws"] in (None, ".") else c["ws"].lower()
        hint_type = {"lakehouse": "Lakehouse", "warehouse": "Warehouse"}.get(c["kind"])
        if c["item"]:
            return self.node_item(c["item"], ws, hint_type), True
        if c["item_name"] and ws:                    # Lakehouse/Warehouse über den Namen angegeben
            self.cat.ensure(ws)
            types = {"lakehouse": ("Lakehouse",), "warehouse": ("Warehouse",)}.get(c["kind"], ("Lakehouse", "Warehouse"))
            for iid, info in self.cat.items.items():
                if info["ws_id"] == ws and info["type"] in types and (info["name"] or "").lower() == c["item_name"].lower():
                    return self.node_item(iid), True
        if c["kind"] != "sql" or not c["server"]:
            self.hint("Nicht auflösbar", "Lakehouse/Warehouse bzw. Server nicht erkennbar: " + (c.get("snippet") or ""))
            return None, False
        server, db = (c["server"] or "").lower(), (c["db"] or "").lower()
        iid = self.cat.sql.get(db) or self.cat.sql.get((server, db))
        if iid:
            return self.node_item(iid), True
        fh = fabric_host(server, self.cat.tenant)           # Lücke 3: Fabric-SQL-Endpunkt erkennen
        if fh:
            if fh["workspace"] and self.cat.ensure(fh["workspace"]):
                iid = self.cat.sql.get(db) or self.cat.sql.get((server, db))
                if iid:
                    return self.node_item(iid), True
            if self.cat.loader and fh["workspace"] and fh["workspace"] in self.cat.loaded:
                self.hint("Nicht auflösbar", f"SQL-Endpunkt {db} im Workspace „{self.cat.ws.get(fh['workspace']) or fh['workspace']}“ "
                          "nicht gefunden (Item gelöscht oder Workspace ohne Fabric-Kapazität)")
            if re.fullmatch(GUID, db or ""):
                nid = self.node_item(db, fh["workspace"] or None, "SQLEndpoint")
            else:
                nid = self.add_node(f"fabricsql:{fh['host']}/{db}", f"SQL-Endpunkt {db or fh['host']}", "SQLEndpoint",
                                    fh["workspace"] or None)
            self.fabric_notes[nid] = fh["hinweis"]
            return nid, True
        return self.node_source("Sql.Database", c["server"], c["db"]), False

    def resolve(self, ref):
        """Liefert (Knoten-ID, Eltern-Item-ID bei Tabellen, ist_item_ebene)."""
        if ref[0] == "dataflow":
            return self.node_item(ref[1], ref[2] if len(ref) > 2 else None, "Dataflow"), None, False
        if ref[0] == "source":
            nid = self.node_source(ref[1], ref[2], ref[3])
            return (nid, None, False) if nid else None
        cid, is_item = self.node_container(ref[1])
        if cid is None:
            return None
        if ref[0] == "item" or not is_item:
            return cid, None, is_item
        return self.node_table(cid, ref[2], ref[3]), cid, False

    def add_edges(self, pending, reverse=False):
        """pending: [(Artefakt-Knoten, refs)]. Lakehouses/Warehouses als Ganzes kommen nicht in die Lineage."""
        resolved = [(art, r) for art, refs in pending for r in map(self.resolve, refs) if r]
        with_tables = {parent for _, (_, parent, _) in resolved if parent}
        for art, (nid, _, item_level) in resolved:
            if item_level:
                if nid not in with_tables:
                    self.hint("Ohne Tabelle", f"Nur {self.nodes[nid]['type']} {self.nodes[nid]['name']} erkennbar, keine Tabelle")
            elif nid != art:
                self.edges.add((art, nid) if reverse else (nid, art))

    # ---------- Shortcuts
    @staticmethod
    def _segs(path):
        return [x for x in (path or "").strip("/").split("/") if x]

    def _shortcut_dest(self, s):
        lh = self.node_item(s["lh_id"], s["ws_id"], "Lakehouse")
        p = self._segs(s.get("path"))
        if p and p[0].lower() == "tables" and len(p) == 2:
            return lh, "table", p[1]
        if p and p[0].lower() == "tables" and len(p) == 1:
            return lh, ("schema" if (self.cat.items.get(lh) or {}).get("schemas") else "table"), None
        return lh, "other", None

    def _shortcut_node(self, s, lh):
        name = "/".join(self._segs(s.get("path")) + [s.get("name") or ""])
        return self.add_node(f"{lh}/{name}".lower(), f"{self.nodes[lh]['name']}/{name}", "Shortcut",
                             self.nodes[lh]["ws_id"], lh, self.nodes[lh]["name"])

    def _shortcut_source(self, target):
        one = target.get("oneLake")
        if not one:
            return self.node_source(target.get("type") or "Shortcut", shortcut_source_name(target))
        item = self.node_item(one["itemId"], one.get("workspaceId"))
        t = self._segs(one.get("path"))
        if t and t[0].lower() == "tables" and len(t) == 3:
            return self.node_table(item, t[1], t[2])
        if t and t[0].lower() == "tables" and len(t) == 2 and not (self.cat.items.get(item) or {}).get("schemas"):
            return self.node_table(item, None, t[1])
        return None

    def add_shortcuts(self, shortcuts):
        try:
            todo = []
            for s in shortcuts:           # 1. Schema-Shortcuts registrieren, 2. alle übrigen verknüpfen
                lh, kind, schema = self._shortcut_dest(s)
                one = (s.get("target") or {}).get("oneLake")
                t = self._segs(one.get("path")) if one else []
                if kind == "schema" and one and len(t) == 2 and t[0].lower() == "tables":
                    item, sn = self.node_item(one["itemId"], one.get("workspaceId")), self._shortcut_node(s, lh)
                    self.schema_shortcuts[(lh, (s.get("name") or "").lower())] = (item, t[1], sn)
                else:
                    todo.append((s, lh, kind, schema))
            for s, lh, kind, schema in todo:
                self.ctx["name"] = f"Shortcut {self.nodes[lh]['name']}/{s.get('name')}"
                src = self._shortcut_source(s.get("target") or {})
                dst = self.node_table(lh, schema, s.get("name")) if kind == "table" else self._shortcut_node(s, lh)
                if src and src != dst:
                    self.edges.add((src, dst))
        except Exception as e:  # noqa: BLE001
            self.hint("Shortcuts", str(e)[:200])

    # ---------- Dataflows
    def add_mashup(self, d):
        art = self.add_node(d["id"].lower(), d.get("name") or d["id"], d.get("type") or "Dataflow", d.get("ws_id"))
        self.nodes[art].update(name=d.get("name") or self.nodes[art]["name"], type=d.get("type") or "Dataflow")
        self.ctx.update(art=art, name=d.get("name") or art, ws=(d.get("ws_id") or "").lower() or None)
        try:
            inputs, outputs = parse_mashup(d.get("text") or "")
            self.add_edges([(art, inputs)])
            self.add_edges([(art, outputs)], reverse=True)
        except Exception as e:  # noqa: BLE001
            self.hint("Parser", str(e)[:200])

    # ---------- Semantikmodell: Tabellen, Expressions, Parameter
    def add_model(self, art, name, ws_id, expressions: dict, tables: dict):
        """tables: {Tabelle: [{"name", "kind", "body", "entityName", "schemaName", "expressionSource"}]}."""
        self.add_node(art, name, "SemanticModel", ws_id)
        self.ctx.update(art=art, name=name, ws=(ws_id or "").lower() or None)
        expressions = {k: mask_m_comments(v) for k, v in expressions.items()}
        tables = {t: [dict(p, body=mask_m_comments(p["body"])) if p["kind"] == "m" else p for p in plist]
                  for t, plist in tables.items()}
        params = find_params(expressions)
        chunks = dict(expressions)
        for t, plist in tables.items():
            for p in plist:
                if p["kind"] == "m":
                    chunks[f"{t}|{p['name']}"] = p["body"]
        result, last = process_chunks(chunks, params)

        pending, expr_nodes = [], {}
        for ename, body in expressions.items():
            typ = "SemanticModelParameter" if ename in params else "SemanticModelExpression"
            expr_nodes[ename] = self.add_node(f"{art}.expression.{ename}".lower(), f"{name}.{ename}", typ, ws_id, art, name)
            self.bodies[expr_nodes[ename]] = body
            pending.append((expr_nodes[ename], result[ename]))

        def link_expressions(text, target, skip=None):
            for other, nid in expr_nodes.items():
                if other != skip and references(text, other):
                    self.edges.add((nid, target))

        for ename, body in expressions.items():
            link_expressions(body, expr_nodes[ename], skip=ename)

        table_nodes = {}
        for t in tables:
            table_nodes[t] = self.add_node(f"{art}.table.{t}".lower(), f"{name}.{t}", "SemanticModelTable", ws_id, art, name)
        for t, plist in tables.items():
            tn = table_nodes[t]
            self.bodies[tn] = "\n".join(p["body"] for p in plist if p["kind"] == "m")
            for p in plist:
                if p["kind"] == "m":
                    pending.append((tn, result[f"{t}|{p['name']}"]))
                    link_expressions(p["body"], tn)
                elif p["kind"] == "entity":
                    x = p.get("expressionSource")
                    cont = last.get(x) or (next(iter(last.values())) if len(last) == 1 else None)
                    if cont and p.get("entityName"):
                        pending.append((tn, [("table", cont, p.get("schemaName"), p["entityName"])]))
                    elif p.get("entityName"):
                        self.hint("Nicht auflösbar", f"Direct-Lake-Tabelle {t}: Quelle der Expression nicht erkennbar")
                    if x in expr_nodes:
                        self.edges.add((expr_nodes[x], tn))
                elif p["kind"] == "calculated":     # berechnete Tabelle: verwendete Modelltabellen aus dem DAX
                    for other, on in table_nodes.items():
                        rx = "'" + re.escape(other.replace("'", "''")) + "'"
                        if re.fullmatch(r"\w+", other):
                            rx += r"|(?<![\w'\"\[])" + re.escape(other) + r"(?![\w'\"(\]])"
                        if other != t and re.search(rx, p["body"]):
                            self.edges.add((on, tn))
        self.add_edges(pending)
        return table_nodes

    # ---------- Abfragen
    def upstream(self, start: str) -> dict[str, int]:
        """Alle Vorgänger eines Knotens mit kürzester Entfernung (Breitensuche, nicht materialisiert)."""
        up: dict[str, set] = {}
        for s, t in self.edges:
            up.setdefault(t, set()).add(s)
        dist, queue = {start: 0}, deque([start])
        while queue:
            n = queue.popleft()
            for nxt in up.get(n, ()):
                if nxt not in dist:
                    dist[nxt] = dist[n] + 1
                    queue.append(nxt)
        dist.pop(start)
        return dist


def build_lineage(nodes, edges, include_self=False):
    """Lineage-Zeilen wie die Tabelle `lineage` des Notebooks (Generator, kürzeste Entfernung je Richtung)."""
    down, up = {}, {}
    for s, t in edges:
        down.setdefault(s, set()).add(t)
        up.setdefault(t, set()).add(s)
    for root in nodes:
        if include_self:
            yield (root, nodes[root]["name"], root, nodes[root]["name"], "self", 0)
        for direction, adj in (("downstream", down), ("upstream", up)):
            if root not in adj:
                continue
            dist, queue = {root: 0}, deque([root])
            while queue:
                n = queue.popleft()
                for nxt in adj.get(n, ()):
                    if nxt not in dist:
                        dist[nxt] = dist[n] + 1
                        queue.append(nxt)
                        yield (root, nodes[root]["name"], nxt, nodes[nxt]["name"], direction, dist[nxt])


# ================================================================ Auswertung je Modell (fabscan)

FABRIC_TYPES = {"Table", "Shortcut", "Lakehouse", "Warehouse", "SQLEndpoint", "FabricItem", "SQLDatabase"}
DATAFLOW_TYPES = {"DataflowGen1", "DataflowGen2", "Dataflow"}
LOCAL_FUNCS = {"File.Contents", "Folder.Files", "Folder.Contents"}
RE_LOCAL_PATH = re.compile(r"^(?:[A-Za-z]:[\\/]|\\\\|//)")
RE_PERSONAL = re.compile(r"-my\.sharepoint\.(?:com|de|cn|us)/personal/|onedrive\.live\.com|d\.docs\.live\.net", re.I)


@dataclass
class TableOrigin:
    name: str
    status: str            # quelle | lakehouse | ohne_zugriff | eingebettet | unbekannt | erzeugt
    kinds: list = field(default_factory=list)
    ends: list = field(default_factory=list)     # Knoten-IDs am Ende des Weges
    detail: str = ""


@dataclass
class ModelOrigin:
    model_id: str
    name: str
    graph: Graph
    tables: dict = field(default_factory=dict)     # Tabelle → TableOrigin
    online: bool = False

    @property
    def checked(self) -> bool:
        return bool(self.tables)

    def coverage(self) -> dict:
        ts = list(self.tables.values())
        with_src = [t for t in ts if t.status in ("quelle", "lakehouse")]
        return {"tabellen": len(ts), "mit_herkunft": len(with_src),
                "bis_lakehouse": sum(1 for t in ts if t.status == "lakehouse"),
                "bis_quelle": sum(1 for t in ts if t.status == "quelle"),
                "ohne_zugriff": sum(1 for t in ts if t.status == "ohne_zugriff"),
                "erzeugt": sum(1 for t in ts if t.status == "erzeugt"),
                "eingebettet": sum(1 for t in ts if t.status == "eingebettet"),
                "unbekannt": sum(1 for t in ts if t.status == "unbekannt")}

    def reach(self) -> str:
        """Wie weit die Prüfung kam: „bis zur Quelle“, „bis Lakehouse“ oder leer (nichts mit Herkunft)."""
        c = self.coverage()
        if c["bis_lakehouse"] or c["ohne_zugriff"]:
            return "bis Lakehouse"
        return "bis zur Quelle" if c["bis_quelle"] else ""


def model_key(model, item_id: str = "") -> str:
    """Stabile Modell-ID: Item-ID (Scanner, getDefinition, Konnektor), sonst logicalId, sonst Name."""
    mid = item_id or getattr(model, "item_id", "") or getattr(model, "logical_id", "") or ("model:" + model.name)
    return mid.lower()


def _measure_table(model, table: str) -> bool:
    t = model.table(table) if hasattr(model, "table") else None
    if t is None or not t.measures:
        return False
    return not t.columns or all(c.hidden for c in t.columns.values())


def analyse(model, catalog: Catalog | None = None, item_id: str = "") -> ModelOrigin | None:
    """Herkunft der Tabellen eines Modells. None, wenn das Modell keine Partitionen mitbringt (z. B. nur Namen über
    INFO.VIEW): dann ist die Herkunft nicht prüfbar, kein Befund."""
    parts = getattr(model, "partitions", None) or {}
    if not parts:
        return None
    cat = catalog or Catalog()
    art = model_key(model, item_id)
    ws = (getattr(model, "workspace_id", "") or "").lower() or None
    rounds = cat.max_depth + 1 if cat.loader else 1
    g = None
    for _ in range(rounds):
        before = len(cat.loaded) + len(cat.denied)
        g = Graph(cat)
        g.add_shortcuts(cat.shortcuts)
        for d in list(cat.docs.values()):       # add_mashup kann Workspaces nachladen und cat.docs dabei erweitern
            g.add_mashup(d)
        tnodes = g.add_model(art, model.name, ws, getattr(model, "expressions", {}) or {}, parts)
        if not cat.loader:
            break
        # Nachladen entlang gefundener Kanten: Workspaces der Fabric-Knoten und Dataflows vor den Modelltabellen.
        # Jede Runde geht eine Stufe weiter (höchstens max_depth).
        for tn in tnodes.values():
            for nid in g.upstream(tn):
                n = g.nodes[nid]
                if n["ws_id"] and (n["type"] in FABRIC_TYPES or n["type"] in DATAFLOW_TYPES):
                    cat.ensure(n["ws_id"])
        if len(cat.loaded) + len(cat.denied) == before:
            break
    res = ModelOrigin(art, model.name, g, online=bool(cat.loader))
    for t, plist in parts.items():
        tn = f"{art}.table.{t}".lower()
        res.tables[t] = _table_origin(g, model, t, tn, [p["kind"] for p in plist])
    return res


def _table_origin(g: Graph, model, table: str, tn: str, kinds: list) -> TableOrigin:
    up = g.upstream(tn)
    fed = {t for _, t in g.edges}                  # Knoten mit eigenem Vorgänger
    ends = []
    for nid in sorted(up, key=lambda x: (up[x], x)):
        typ = g.nodes[nid]["type"]
        if typ in ("SemanticModelTable", "SemanticModelExpression", "SemanticModelParameter", "SemanticModel"):
            continue
        if typ == "DataSource" or nid not in fed:
            ends.append(nid)
    if ends:
        fabric_end = [e for e in ends if g.nodes[e]["type"] in FABRIC_TYPES or is_fabric_source(g.nodes[e])]
        df_end = [e for e in ends if g.nodes[e]["type"] in DATAFLOW_TYPES]
        denied = [e for e in fabric_end + df_end if (g.nodes[e]["ws_id"] or "") in g.cat.denied]
        if denied:
            status = "ohne_zugriff"
        elif fabric_end or df_end:
            status = "lakehouse"
        else:
            status = "quelle"
        return TableOrigin(table, status, kinds, ends)
    if kinds and all(k in ("calculated", "calculationGroup") for k in kinds):
        return TableOrigin(table, "erzeugt", kinds, [], "berechnet im Modell")
    if _measure_table(model, table):
        return TableOrigin(table, "erzeugt", kinds, [], "Kennzahlen-Tabelle")
    # Lücke 1: einordnen statt still verschwinden, einschließlich der verwendeten Expressions
    text = g.bodies.get(tn, "") + "\n" + "\n".join(g.bodies.get(n, "") for n in up if n in g.bodies)
    if not text.strip():
        if "entity" in kinds:
            return TableOrigin(table, "unbekannt", kinds, [], "Direct-Lake-Quelle nicht erkennbar")
        return TableOrigin(table, "unbekannt", kinds, [], "Partition ohne lesbaren Code")
    status, detail = classify_m(text)
    return TableOrigin(table, status, kinds, [], detail)


# ================================================================ Quellen einordnen (Regeln)

def source_parts(name: str) -> tuple[str, str]:
    """„File.Contents: C:\\x.xlsx / y“ → (Funktion, Adresse)."""
    func, _, addr = (name or "").partition(": ")
    return func.strip(), addr.strip()


RE_FABRIC_URL = re.compile(r"^(?:[a-z]+://)?[^/\s]+\.(?:fabric\.microsoft\.com|pbidedicated\.windows\.net)(?:[/:,\s]|$)", re.I)


def is_fabric_source(node: dict) -> bool:
    """Quelle, die selbst in Fabric liegt (Eventhouse über *.kusto.fabric.microsoft.com, OneLake, SQL-Endpunkt)."""
    if node["type"] != "DataSource":
        return False
    return bool(RE_FABRIC_URL.match(source_parts(node["name"])[1]))


def source_rule(node: dict) -> str:
    """Regel für das Ende eines Weges: LIN-SRC-LOCAL | -PERSONAL | -EXTERNAL | -UNKNOWN | "" (Fabric, kein Befund)."""
    if node["type"] != "DataSource" or is_fabric_source(node):
        return ""
    func, addr = source_parts(node["name"])
    if RE_PERSONAL.search(addr):
        return "LIN-SRC-PERSONAL"
    if func in LOCAL_FUNCS or RE_LOCAL_PATH.match(addr):
        return "LIN-SRC-LOCAL"
    if func == "AnalysisServices.Database" and addr.lower().startswith("powerbi://"):
        return ""                                       # anderes Semantikmodell in Fabric
    if func in ("Shortcut",) or not func:
        return "LIN-SRC-UNKNOWN"
    return "LIN-SRC-EXTERNAL"


# ---------------------------------------------------------------- Personen in Pfaden, Adressen und Texten

_HOME = (r"users?|benutzer|homes?|homedirs?|homedrives?|profiles?|userhomes?|"
         r"Dokumente und Einstellungen|Documents and Settings")
# Ordner mit Nutzernamen und der Name danach, bis zum nächsten Trenner (auch mit Leerzeichen). Ob es ein Dateipfad ist
# und keine Adresse wie /users/me oder /home/dashboard, entscheidet _is_home am Text davor.
RE_HOME = re.compile(r"(?i)(?<=[\\/])((%s)(\$?)[\\/]+)(?!(?:%s)\$?[\\/])((?:(?! · )[^\\/\"'`<>|\r\n])+)" % (_HOME, _HOME))
RE_SP_PERSONAL = re.compile(r"(?i)(sharepoint\.[a-z]{2,6}(?:@SSL)?(?:[\\/]DavWWWRoot)?(?:[\\/]|%2F)+personal(?:[\\/]|%2F)+)"
                            r"([^\\/?#%&\"'`\s<>]+)")
RE_PERSONAL_ACC = re.compile(r"(?i)((?:[\\/]|%2F)personal(?:[\\/]|%2F)+)([a-z0-9]+(?:_[a-z0-9]+){2,})")    # max_firma_de
RE_LIVE_CID = re.compile(r"(?i)(docs\.live\.net(?:@SSL)?(?:[\\/]DavWWWRoot)?[\\/]+)([0-9a-f]{8,})")
RE_ONEDRIVE = re.compile(r"(?i)onedrive\.live\.com[^\s\"'`<>]*")
RE_ONEDRIVE_ID = re.compile(r"(?i)((?:[?&;/]|%26|%3F)(?:cid|resid|id)(?:=|%3D))([0-9a-f]{8,})")
_NOT_TLD = "png|jpe?g|gif|svg|webp|ico|js|mjs|cjs|jsx|ts|tsx|css|scss|json|html?|md|map|woff2?|ttf|pdf|zip"
RE_MAIL = re.compile(r"(?i)(?<![\w.+-])(?!git@)([\w.+-]+(?:#EXT#)?)(?:@|%%40)"
                     r"((?!\d+\.\d)[\w-]+(?:\.[\w-]+)*\.(?!(?:%s)\b)[a-z]{2,24})(?![\w-])" % _NOT_TLD)
_LOCAL_CALL = re.compile(r"(?i)(?:File|Folder)\.\w+(?:\(\s*[\"']?|:\s*)$")
_DRIVE = re.compile(r"(?i)(?:(?<![a-z0-9])[a-z]:|(?:^|[\s\"'`(=])(?:/mnt)?/[a-z])(?:[\\/]+[^\\/\"'`<>|\r\n]+)*[\\/]*$")
_UNC = re.compile(r"(?:^|[^:\w/])//[^/\s.]+(?:/[^/\"'\r\n]+)*/?$")
_KNOWN_DIR = re.compile(r"[\\/]+(?:Documents|Dokumente|Desktop|Downloads|Library|OneDrive|\.\w)|[^\s\"'`<>]*\.[A-Za-z0-9]{2,5}(?![\w/])")
_NOBODY = {"public", "default", "all users", "default user"}


def _is_home(m) -> bool:
    text, word, share, name = m.string, m.group(2), m.group(3), m.group(4)
    sep, low = text[m.start() - 1], word.lower()
    before, after = text[max(0, m.start() - 300):m.start() - 1], text[m.end():m.end() + 300]
    if not name.strip() or name.strip().lower() in _NOBODY or re.match(r"[%${<:‹]", name):
        return False
    is_users = low in ("user", "users", "benutzer") or " " in low
    more = after[:1] in ("\\", "/")
    if not more and not is_users and re.search(r"\.[A-Za-z0-9]{2,5}$", name.strip()):
        return False                                    # \\server\home\plan.xlsx: Datei, kein Name
    if low.startswith("profile") and not share and "\\\\" not in before:
        return False                                    # C:\app\profiles\dev
    if _LOCAL_CALL.search(before) or _LOCAL_CALL.search(before + sep):
        return True
    if sep == "\\":
        return True
    if _DRIVE.search(before) or before.endswith("file://"):
        return True
    if _UNC.search(before) or (share and before.startswith("//")):
        return True
    # macOS und Linux: am Anfang des Pfads, mit Dokumentordner oder Datei dahinter. /home/dashboard/details ist eine Route.
    return word in ("Users", "home") and more and (not before or before[-1] in " \t\n\"'`(=,;[") \
        and bool(_KNOWN_DIR.match(after))


def persons(text: str, repl) -> str:
    """Jede Stelle, die eine Person nennt, durch repl(kennung) ersetzen: Heimatordner (C:\\Users\\<name>\\,
    \\\\server\\home$\\<name>\\), persönliches OneDrive (…/personal/<konto>/, cid=…), E-Mail-Adressen."""
    if not text:
        return text or ""

    def sub(m):
        return m.group(1) + repl(m.group(2))

    def home(m):
        if not _is_home(m):
            return m.group(0)
        name = m.group(4)
        core = name.strip()
        return m.group(1) + repl(core) + name[len(name.rstrip()):]
    low = text.lower()
    if "live." in low:
        text = RE_ONEDRIVE.sub(lambda m: RE_ONEDRIVE_ID.sub(sub, m.group(0)), RE_LIVE_CID.sub(sub, text))
    if "personal" in low:
        text = RE_PERSONAL_ACC.sub(sub, RE_SP_PERSONAL.sub(sub, text))
    text = RE_HOME.sub(home, text)
    if "@" in low or "%40" in low:
        text = RE_MAIL.sub(lambda m: repl(m.group(1) + "@" + m.group(2)), text)
    return text


def pseudo(text: str, klarnamen: bool = False) -> str:
    """Nutzerkennungen in Pfaden, Adressen und Texten als Pseudonym (wie Nutzer aus den Logs), siehe persons."""
    from .tsscan import redact
    text = redact(text or "")                           # Schlüssel in Adressen nie zeigen, auch nicht mit Klarnamen
    if klarnamen or not text:
        return text
    from .querylog import kennung
    return persons(text, kennung)


PERSON = "Person"


def neutral(text: str) -> str:
    """Text für Befund-ID und Stand: Personen und Pseudonyme als fester Platzhalter. Damit hängt beides weder vom Salz
    noch von --klarnamen ab. Technische Identitäten bleiben: Ein anderer Service Principal ist ein anderer Stand."""
    from .querylog import is_service_principal
    from .tsscan import redact
    return persons(re.sub(r"Kennung-[0-9a-f]{12}(?![0-9a-f])", PERSON, redact(text or "")),
                   lambda u: u if is_service_principal(u) else PERSON)


def pseudonymize(apps, klarnamen: bool = False) -> None:
    """Letzter Schritt vor Befund-ID und Ausgabe, für alle Regeln: kein Geheimnis und (außer mit --klarnamen) keine
    Person in Titel, Erklärung, Hinweis und Belegen. Dateipfade der Fundstellen bleiben: sie sind relativ zum Repo."""
    for a in apps:
        for f in a.findings + a.accepted:
            f.title, f.detail, f.evidence, f.advice = (pseudo(x, klarnamen) for x in (f.title, f.detail, f.evidence, f.advice))
            f.occurrences = [(o[0], o[1], pseudo(str(o[2] or ""), klarnamen), *o[3:]) for o in f.occurrences or []]


# ================================================================ Befunde und Datenvertrag

RULE_ORDER = ["LIN-SRC-PERSONAL", "LIN-SRC-LOCAL", "LIN-SRC-EMBEDDED", "LIN-SRC-UNKNOWN", "LIN-SRC-GEN1", "LIN-SRC-EXTERNAL"]
DEFAULT_SEVERITY = {"LIN-SRC-PERSONAL": "fail", "LIN-SRC-LOCAL": "warn", "LIN-SRC-EMBEDDED": "warn",
                    "LIN-SRC-UNKNOWN": "info", "LIN-SRC-EXTERNAL": "info", "LIN-SRC-GEN1": "info"}
TITLE = {"LIN-SRC-PERSONAL": "Quelle im persönlichen OneDrive: {x}",
         "LIN-SRC-LOCAL": "Lokale Datei als Quelle: {x}",
         "LIN-SRC-EMBEDDED": "Daten im Modell „{x}“ eingebettet",
         "LIN-SRC-UNKNOWN": "Herkunft nicht erkennbar: {x}",
         "LIN-SRC-EXTERNAL": "Externe Quelle: {x}",
         "LIN-SRC-GEN1": "Dataflow Gen1 im Datenweg: {x}"}
DETAIL = {"LIN-SRC-PERSONAL": "Die Quelle liegt im OneDrive bzw. persönlichen SharePoint-Bereich einer Person. Die Zahlen "
                              "der App hängen am Konto dieser Person und verschwinden mit ihm.",
          "LIN-SRC-LOCAL": "Die Aktualisierung hängt an einem Gateway und an einem Rechner oder Netzlaufwerk; wer die Datei "
                           "ändert, ist nicht nachvollziehbar.",
          "LIN-SRC-EMBEDDED": "Die Zahlen stehen im Modell selbst (Daten eingeben). Sie haben keine Herkunft und ändern sich "
                              "nur durch erneutes Veröffentlichen.",
          "LIN-SRC-UNKNOWN": "Hier endet die Prüfung: Konnektor nicht erkannt oder Fabric-Item ohne Zugriff.",
          "LIN-SRC-EXTERNAL": "Daten kommen aus einer Quelle außerhalb von Fabric. Für „eine Zahl“ zählt, wer sie pflegt.",
          "LIN-SRC-GEN1": "Ein Dataflow Gen1 liegt im Datenweg. Gen1 wird nicht weiterentwickelt."}
ADVICE = {"LIN-SRC-PERSONAL": "Datei in eine Teamseite (SharePoint) oder in ein Lakehouse verschieben und die Quelle umstellen.",
          "LIN-SRC-LOCAL": "Datei nach SharePoint oder in ein Lakehouse verschieben; Netzlaufwerke nur mit Gateway und Verantwortlichen.",
          "LIN-SRC-EMBEDDED": "Daten in eine gepflegte Quelle (Lakehouse, SharePoint-Liste) auslagern, wenn es echte Zahlen sind.",
          "LIN-SRC-UNKNOWN": "Quelle von Hand prüfen und dokumentieren; bei Fabric-Items Lesezugriff auf den Workspace geben.",
          "LIN-SRC-EXTERNAL": "",
          "LIN-SRC-GEN1": "Bei Gelegenheit auf Dataflow Gen2 oder ein Notebook umstellen."}


def _label(g: Graph, nid: str, klarnamen: bool) -> str:
    n = g.nodes[nid]
    return pseudo(n["name"], klarnamen)


def findings(res: ModelOrigin, klarnamen: bool = False) -> list[dict]:
    """Befunde eines Modells: je Regel und Quelle einer (Anker: Modell plus Quell-ID, nicht der Tabellenname)."""
    g = res.graph
    out: dict[tuple, dict] = {}

    def add(rule, x, table, evidence):
        k = (rule, x)
        f = out.setdefault(k, {"rule": rule, "title": TITLE[rule].format(x=x), "tables": [], "evidence": evidence})
        if table not in f["tables"]:
            f["tables"].append(table)

    for t in res.tables.values():
        for e in t.ends:
            n = g.nodes[e]
            rule = source_rule(n)
            if n["type"] in FABRIC_TYPES | DATAFLOW_TYPES and (n["ws_id"] or "") in g.cat.denied:
                add("LIN-SRC-UNKNOWN", f"{n['type']} ohne Zugriff ({_label(g, e, klarnamen)})", t.name,
                    f"Workspace nicht lesbar: {g.cat.denied.get(n['ws_id'], '')}")
            elif rule:
                add(rule, _label(g, e, klarnamen), t.name, _label(g, e, klarnamen))
        for nid in g.upstream(f"{res.model_id}.table.{t.name}".lower()):
            if g.nodes[nid]["type"] == "DataflowGen1":
                add("LIN-SRC-GEN1", _label(g, nid, klarnamen), t.name, _label(g, nid, klarnamen))
        if t.status == "eingebettet":
            add("LIN-SRC-EMBEDDED", res.name, t.name, t.detail)
        elif t.status == "unbekannt":
            add("LIN-SRC-UNKNOWN", t.detail or "Konnektor nicht erkannt", t.name, t.detail)
    return sorted(out.values(), key=lambda f: (RULE_ORDER.index(f["rule"]), f["title"]))


def contract(results: list[ModelOrigin], klarnamen: bool = False) -> dict | None:
    """Block „herkunft“ für befunde.json (Datenvertrag 4). Typen und IDs wie lineage_artifacts des Notebooks, keine
    Definitionen (M-Code enthält Server, Pfade, Nutzernamen). IDs mit Nutzerkennung werden pseudonymisiert."""
    results = [r for r in results if r and r.checked]
    if not results:
        return None
    cov = {"modelle": len(results)}
    for r in results:
        for k, v in r.coverage().items():
            cov[k] = cov.get(k, 0) + v
    nodes, edges = {}, set()
    for r in results:
        g = r.graph
        keep = {f"{r.model_id}.table.{t}".lower() for t in r.tables}
        for t in list(keep):
            keep |= set(g.upstream(t))
        keep.add(r.model_id)
        for nid in keep:
            n = g.nodes.get(nid)
            if not n:
                continue
            pid = pseudo(nid, klarnamen)
            nodes[pid] = {"id": pid, "name": pseudo(n["name"], klarnamen), "typ": n["type"],
                          "workspace": n.get("ws_name") or n.get("ws_id") or "",
                          "parent": pseudo(n.get("parent_id") or "", klarnamen)}
            if nid in g.fabric_notes:
                nodes[pid]["hinweis"] = g.fabric_notes[nid]
        for s, t in g.edges:
            if s in keep and t in keep:
                edges.add((pseudo(s, klarnamen), pseudo(t, klarnamen)))
    cov["online"] = any(r.online for r in results)
    return {"abdeckung": cov, "knoten": sorted(nodes.values(), key=lambda n: n["id"]), "kanten": sorted(edges)}


# ================================================================ Einbindung in den Prüflauf

def pruefen(apps, catalog: Catalog | None = None, klarnamen: bool = False) -> dict | None:
    """Herkunft der Modelle, die die Apps oder Clients abfragen. Fügt Befunde LIN-SRC-* an (Thema Datenweg) und legt je
    App die Zusammenfassung in app.meta["herkunft"] ab. Rückgabe: Block für den Datenvertrag (oder None).
    Die Schwere aus fabscan.json (severity) setzt danach checks.apply_severity, wie für alle Regeln."""
    from .checks import CATEGORIES, SEV_ORDER, Finding

    cache: dict[int, ModelOrigin | None] = {}
    sev = DEFAULT_SEVERITY
    for a in apps:
        summary = []
        for b in a.bindings:
            m = b.model
            if m is None or b.connector.type != "fabric-semanticmodel":
                continue
            if id(m) not in cache:
                item = b.connector.item_id if b.method.startswith("itemId") or a.origin == "log" else ""
                cache[id(m)] = analyse(m, catalog, item)
                m.herkunft = cache[id(m)]           # type: ignore[attr-defined]
            res = cache[id(m)]
            if res is None or not res.checked:
                continue
            summary.append({"model": m.name, "reach": res.reach(), **res.coverage()})
            for f in findings(res, klarnamen):
                tables = ", ".join(f["tables"][:12]) + (" …" if len(f["tables"]) > 12 else "")
                a.findings.append(Finding(
                    "lineage", sev.get(f["rule"], "info"), f["rule"], f["title"],
                    DETAIL[f["rule"]] + f" Modell „{m.name}“, Tabellen: {tables}.", m.path, 0,
                    f"Modell {m.name} · Tabellen: {tables}\n{f['evidence']}".strip(), ADVICE[f["rule"]],
                    [(m.path, 0, f"Tabellen: {tables} · {f['evidence']}".strip(" ·"))]))
        if summary:
            a.meta["herkunft"] = summary
        a.findings.sort(key=lambda x: (SEV_ORDER[x.severity], [c for c, _ in CATEGORIES].index(x.category), x.title))
    return contract([r for r in cache.values() if r], klarnamen)


def short(m) -> str:
    """Kurzform für die Modell-Übersicht im Tenant-Bericht (offline, ohne Befund)."""
    res = getattr(m, "herkunft", None)
    if res is None:
        if not getattr(m, "partitions", None):
            return ""
        res = analyse(m)
    if res is None or not res.checked:
        return ""
    c = res.coverage()
    parts = []
    if c["bis_lakehouse"]:
        parts.append(f"{c['bis_lakehouse']} bis Lakehouse")
    if c["bis_quelle"]:
        rules = {source_rule(res.graph.nodes[e]) for t in res.tables.values() for e in t.ends}
        kind = ("lokal" if "LIN-SRC-LOCAL" in rules else "OneDrive" if "LIN-SRC-PERSONAL" in rules else "extern")
        parts.append(f"{c['bis_quelle']} aus Quelle ({kind})" if kind != "extern" else f"{c['bis_quelle']} bis zur Quelle")
    for k, lbl in (("eingebettet", "eingebettet"), ("unbekannt", "unbekannt"), ("ohne_zugriff", "ohne Zugriff")):
        if c[k]:
            parts.append(f"{c[k]} {lbl}")
    return ", ".join(parts) or "nur im Modell erzeugt"
