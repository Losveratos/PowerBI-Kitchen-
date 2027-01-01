"""TypeScript/JavaScript einer Fabric App lesen: Abfragen, Rechnungen, Risiken."""
from __future__ import annotations

import functools
import os
import re
import subprocess
from dataclasses import dataclass, field

from . import dax

CODE_EXT = (".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".mts", ".cts", ".vue", ".svelte")
SKIP_DIRS = {"node_modules", "dist", "build", "coverage", ".git", "test", "tests", "__tests__", "inspection", ".agents"}
TEST_RX = re.compile(r"\.(spec|test|stories)\.[jt]sx?$")
ALLOWED_HOSTS = ("fabric.microsoft.com", "powerbi.com", "analysis.windows.net", "microsoft.com",
                 "microsoftonline.com", "windows.net", "fabricapps.net", "azure.com", "localhost", "127.0.0.1")
SECRET_RX = [
    ("Zugangsdaten im Code", re.compile(r"(?i)\b(client_?secret|api_?key|access_?token|auth_?token|password|passwd|secret)\b\s*[:=]\s*['\"`][^'\"`\s]{8,}['\"`]")),
    ("JWT-Token", re.compile(r"\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,}")),
    ("Privater Schlüssel", re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----")),
    ("Azure-Storage-Schlüssel", re.compile(r"AccountKey=[A-Za-z0-9+/=]{20,}|SharedAccessSignature=")),
    ("GitHub-Token", re.compile(r"\bgh[pousr]_[A-Za-z0-9]{36}\b")),
    ("AWS-Schlüssel", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
]
REDACTED = "‹entfernt›"
# Namen, deren Wert immer ein Geheimnis ist, auch mit Vorsilbe (dbPassword, VITE_API_KEY). „key“ allein gehört nicht
# dazu: sortKey = "Umsatz" und <li key={…}> sind Alltag.
# Ohne Wortanfang, damit Vorsilben nichts kosten; der erste Buchstabe steht als [xX], damit die Suche auch bei Zeilen
# von 1 MB schnell bleibt.
_STRONG = (r"(?:[sS](?i:ecret|ignature|ubscription[_-]?key)|[pP](?i:assw(?:or[dt]|d)|wd)|[kK](?i:ennwort)|"
           r"[aA](?i:uthorization|uth[_-]?token|pi[_-]?key|ccess[_-]?(?:key|token)|ccount[_-]?key)|"
           r"[rR](?i:efresh[_-]?token)|[iI](?i:d[_-]?token)|[fF](?i:unctions[_-]key))")
_CONN = (r"(?:[pP](?i:assw(?:or[dt]|d)|wd)|[kK](?i:ennwort)|[aA](?i:ccountkey|ccesskey|ccesssignature))")
_TOKEN = r"[tT](?i:oken)"
_Q = r"(?:\\{0,3}[\"'`]|\"\")"
_SCHEME = r"(?:(?i:Bearer|Basic|ApiKey|Digest|Token)\s+)?"
# Nach dem Anführungszeichen geht Code weiter ("Pwd=" & pw & ";…"), es beginnt kein Wert
_CODE = r"(?!\s*[,+&;)\]}]\s|\s+[\w-]+=|‹)"
# Wert in Anführungszeichen, je Art getrennt: ""…"" (M, CSV), \"…\", "…", '…', `…`. Offenes Ende zählt mit,
# weil Belege gekürzt sein können.
_QUOTED = (r"(?:\"\"" + _CODE + r"(?=[^\s\"])[^\"\r\n]+(?:\"\"|(?=[\r\n])|\Z)"
           r"|\\{1,3}\"" + _CODE + r"(?=[^\"\\\r\n])[^\"\r\n]+(?:\"|(?=[\r\n])|\Z)"
           r"|\"" + _CODE + r"(?=[^\"\r\n])(?:[^\"\\\r\n]|\\.|\"\")+(?:\"|(?=[\r\n])|\\?\Z)"
           r"|'" + _CODE + r"(?=[^'\r\n])(?:[^'\\\r\n]|\\.)+(?:'|(?=[\r\n])|\\?\Z)"
           r"|`" + _CODE + r"(?=[^`])(?:[^`\\]|\\.)+(?:`|\\?\Z))")
# Wert in einer Verbindungszeichenfolge: {…} (darin }} für eine Klammer), in Anführungszeichen, sonst bis zum ;
_VALUE = (r"(?:\{(?!‹)(?:[^}\r\n]|\}\})+(?:\}|(?=[\r\n])|\Z)|" + _QUOTED +
          r"|(?![\"'`‹{]|\\+[\"'`])(?:[^;\"'`\s]|'(?=\w)|[ \t]{1,3}(?=[^;\"'`\r\n]{1,60};))+)")


def _keep_quotes(m) -> str:
    """Name und Anführungszeichen bleiben, der Wert dazwischen nicht."""
    v = m.group(2)
    q = re.match(r"\"\"|\\{1,3}\"|[\"'`{]", v)
    if not q:
        return m.group(1) + REDACTED
    end = "}" if q.group(0) == "{" else q.group(0)
    return m.group(1) + q.group(0) + REDACTED + (end if v.endswith(end) else "")


# (Teiltexte in Kleinbuchstaben, von denen einer vorkommen muss, Muster, Ersatz). Die Vorprüfung spart bei langen Zeilen
# ohne Treffer (Base64, gebündelter Code) die meisten Muster.
REDACT_RX = [
    # ?api_key=…, &sig=… und ?key=… in Adressen
    (("=",),
     re.compile(r"((?:[?&]|&amp;)(?:[\w-]{0,40}(?:%s|%s)|(?i:sig|key|code|authkey))=)(?!‹)[^&#\s\"'`<>;]+" % (_STRONG, _TOKEN)),
     r"\1" + REDACTED),
    # Password=…; in Verbindungszeichenfolgen
    (("=",),
     re.compile(r"(%s\s{0,20}=\s{0,20})(?![=>])(%s)" % (_CONN, _VALUE)), _keep_quotes),
    # weitere Namen nur dort, wo sie sicher ein Eintrag einer Verbindungszeichenfolge sind: nach einem ;
    ((";",),
     re.compile(r"(;\s{0,5}(?:[\w-]{0,40}%s|%s|(?i:sig))\s{0,5}=\s{0,5})(?![=>])(%s)" % (_STRONG, _TOKEN, _VALUE)), _keep_quotes),
    # "x-functions-key": "…", password = '…', headers["x-api-key"] = "…", Authorization: `Bearer …`
    (("\"", "'", "`"),
     re.compile(r"(%s%s?\s{0,20}\]?(?:\s{0,20}:\s{0,5}string)?\s{0,20}[:=]\s{0,20})(%s)" % (_STRONG, _Q, _QUOTED)), _keep_quotes),
    # headers.set("x-api-key", "…")
    (("\"", "'", "`"),
     re.compile(r"(%s%s\s{0,20},\s{0,20}%s%s)(?!‹)[^'\"`\s]{6,}(?=['\"`\\]|\Z)" % (_STRONG, _Q, _Q, _SCHEME)), r"\1" + REDACTED),
    # token: "…", githubToken = "…" (mit Vorsilbe erst ab 12 Zeichen)
    (("token", "sig"),
     re.compile(r"((?<![\w-])(?:%s|[sS](?i:ig))%s?\s{0,20}[:=,]\s{0,20}%s%s)(?!‹)[^'\"`\s]{6,}(?=['\"`\\]|\Z)"
                % (_TOKEN, _Q, _Q, _SCHEME)), r"\1" + REDACTED),
    (("token",),
     re.compile(r"(%s%s?\s{0,20}[:=]\s{0,20}%s)(?!‹)[^'\"`\s]{12,}(?=['\"`\\]|\Z)" % (_TOKEN, _Q, _Q)), r"\1" + REDACTED),
    # Kopfzeilen als Text: "x-api-key: …", -H "Authorization: Basic …"
    (("x-api-key", "x-functions-key", "ocp-apim"),
     re.compile(r"(\b(?:[xX](?i:-api-key|-functions-key)|[oO](?i:cp-apim-subscription-key))\s{0,5}[:=]\s{0,5})(?![\"'`‹\\])[^\s\"'`,;}\\]+"),
     r"\1" + REDACTED),
    (("authorization",),
     re.compile(r"(\b[aA](?i:uthorization)\s{0,5}[:=]\s{0,5}(?i:Bearer|Basic|ApiKey|Digest|Token|SharedAccessSignature)\s{1,5})(?!‹)[^\"'`\r\n,;\\]+"),
     r"\1" + REDACTED),
    (("bearer",),
     re.compile(r"(?i)([\"'`]Bearer\s{1,5})(?!‹)[^\s\"'`\\]{4,}"), r"\1" + REDACTED),
    (("basic",),
     re.compile(r"(?i)([\"'`]Basic\s{1,5})(?=[A-Za-z0-9+/]{0,200}[0-9+/=])[A-Za-z0-9+/]{8,}={0,2}"), r"\1" + REDACTED),
    (("bearer",),
     re.compile(r"\b([bB](?i:earer)\s{1,5})[A-Za-z0-9._~+/=-]{16,}"), r"\1" + REDACTED),
    (("eyj",),
     re.compile(r"\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,}"), REDACTED),
    (("-----begin",),
     re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----.*"), REDACTED),
    (("gh",),
     re.compile(r"\bgh[pousr]_[A-Za-z0-9]{36}\b"), REDACTED),
    (("akia",),
     re.compile(r"\bAKIA[0-9A-Z]{16}\b"), REDACTED),
    # user:passwort@host
    (("://",),
     re.compile(r"(://[^/\s:@\"'`]+:)(?!‹)[^@/\s\"'`]+(?=@)"), r"\1" + REDACTED),
]


@functools.lru_cache(maxsize=256)
def redact(text: str) -> str:
    """Zitierte Zeile oder Adresse ohne Geheimnisse: Werte von Schlüsseln, Token und Kennwörtern werden durch
    ‹entfernt› ersetzt. Läuft über jeden Titel und jede Fundstelle, bevor sie in Bericht, JSON, CSV oder Markdown
    steht. Mehrfach angewendet ändert sich nichts mehr."""
    if not text:
        return text or ""
    low = text.lower()
    for needles, rx, repl in REDACT_RX:
        if any(n in low for n in needles):
            text = rx.sub(repl, text)
    return text


HARMLESS_PARAMS = {"family", "display", "subset", "v", "ver", "version", "lang"}
_PARAM = re.compile(r"((?:[?&]|&amp;)([\w.%\[\]-]{1,60})=)([^&#\s\"'<>;]+)")


def redact_query(text: str) -> str:
    """Adresse ohne die Werte ihrer Parameter, außer den üblichen (family, display, v …): Schlüssel in Adressen von
    CDN- und Kartendiensten heißen bei jedem Anbieter anders."""
    return _PARAM.sub(lambda m: m.group(0) if m.group(2).lower() in HARMLESS_PARAMS else m.group(1) + REDACTED,
                      redact(text))


STOP_FIELDS = {"id", "key", "sort", "name", "label", "typ", "type", "text", "date", "jahr", "year", "monat",
               "month", "kpi", "info", "url", "title", "code", "kind", "row", "col", "level"}


def read_text(path: str) -> str:
    """Datei als Text lesen, ohne an der Kodierung zu scheitern: UTF-8 (mit oder ohne BOM), UTF-16 mit BOM, sonst
    Windows-1252. So wird eine Datei in Latin-1 geprüft statt still übersprungen. Wirft OSError, wenn sie fehlt."""
    with open(path, "rb") as fh:
        raw = fh.read()
    if raw[:2] in (b"\xff\xfe", b"\xfe\xff"):
        return raw.decode("utf-16", errors="replace")
    try:
        return raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        return raw.decode("cp1252", errors="replace")


def inside(path: str, root: str) -> bool:
    """Liegt die Datei wirklich unter root? Symlinks, die aus dem geprüften Ordner herausführen, werden nicht gelesen."""
    try:
        real, base = os.path.realpath(path), os.path.realpath(root)
    except OSError:
        return False
    return real == base or real.startswith(base.rstrip(os.sep) + os.sep)


@dataclass
class StrLit:
    start: int
    end: int
    value: str
    template: bool
    interp: bool


@dataclass
class SourceFile:
    path: str            # absolut
    rel: str             # relativ zum Repo
    text: str
    masked: str
    strings: list[StrLit]
    vendor: bool

    def line(self, pos: int) -> int:
        return self.text.count("\n", 0, pos) + 1

    def src_line(self, no: int) -> str:
        lines = self.__dict__.get("_lines")
        if lines is None:               # einmal je Datei teilen, nicht je Zeile (sonst quadratische Laufzeit)
            lines = self.__dict__["_lines"] = self.text.split("\n")
        return lines[no - 1].strip() if 0 < no <= len(lines) else ""


def mask_ts(text: str) -> tuple[str, list[StrLit]]:
    out = list(text)
    lits: list[StrLit] = []
    i, n = 0, len(text)
    tstack: list[int] = []  # offene Template-Literale (Startpos), deren ${ } wir betreten haben
    brace: list[int] = []

    def blank(a, b):
        for k in range(a, b):
            if text[k] != "\n":
                out[k] = " "

    def read_template(start):
        """ab start (nach `) bis zum schließenden ` oder ${ – gibt (pos, interp) zurück"""
        j = start
        while j < n:
            if text[j] == "\\":
                j += 2
                continue
            if text[j] == "`":
                return j, False
            if text[j] == "$" and j + 1 < n and text[j + 1] == "{":
                return j, True
            j += 1
        return n, False

    while i < n:
        c = text[i]
        nx = text[i + 1] if i + 1 < n else ""
        if c == "/" and nx == "/":
            j = text.find("\n", i)
            j = n if j < 0 else j
            blank(i, j)
            i = j
        elif c == "/" and nx == "*":
            j = text.find("*/", i + 2)
            j = n if j < 0 else j + 2
            blank(i, j)
            i = j
        elif c in "\"'":
            j = i + 1
            while j < n and text[j] != c and text[j] != "\n":
                j += 2 if text[j] == "\\" else 1
            lits.append(StrLit(i, j + 1, text[i + 1:j], False, False))
            blank(i + 1, min(j, n))
            i = j + 1
        elif c == "`":
            j, interp = read_template(i + 1)
            parts = [text[i + 1:j]]
            blank(i + 1, j)
            start = i
            if interp:
                # Template mit ${…}: Ausdrücke bleiben Code, Textteile werden geblankt
                depth_end = j
                while interp and depth_end < n:
                    k, depth = depth_end + 2, 1
                    while k < n and depth:
                        if text[k] == "{":
                            depth += 1
                        elif text[k] == "}":
                            depth -= 1
                        k += 1
                    parts.append("${…}")
                    j2, interp = read_template(k)
                    parts.append(text[k:j2])
                    blank(k, j2)
                    depth_end = j2
                j = depth_end
                lits.append(StrLit(start, j + 1, "".join(parts), True, True))
            else:
                lits.append(StrLit(start, j + 1, parts[0], True, False))
            i = j + 1
        else:
            i += 1
    return "".join(out), lits


def list_sources(app_dir: str, repo_root: str, skipped: list | None = None) -> list[SourceFile]:
    """skipped sammelt (Pfad, Grund) für Dateien, die nicht gelesen wurden; sie stehen dann im Bericht."""
    files = []
    for dirpath, dirnames, filenames in os.walk(app_dir):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS and not d.startswith(".")]
        if "rayfin" in os.path.relpath(dirpath, app_dir).split(os.sep):
            continue  # generierte Konnektor-Schemas: Ordner rayfin/, nicht jeder Ordner, der so beginnt
        for fn in filenames:
            if not fn.endswith(CODE_EXT) or fn.endswith(".d.ts") or TEST_RX.search(fn):
                continue
            if fn in ("vite.config.ts", "eslint.config.js", "vitest.config.ts", "tailwind.config.js", "postcss.config.js"):
                continue
            p = os.path.join(dirpath, fn)
            if "scripts" in os.path.relpath(p, app_dir).split(os.sep)[:1]:
                continue
            rel0 = os.path.relpath(p, repo_root)
            if not inside(p, repo_root):
                if skipped is not None:
                    skipped.append((rel0, "Verknüpfung auf eine Datei außerhalb des geprüften Ordners"))
                continue
            try:
                text = read_text(p)
            except OSError:
                if skipped is not None:
                    skipped.append((rel0, "nicht lesbar"))
                continue
            if "\x00" in text[:4096]:
                if skipped is not None:
                    skipped.append((rel0, "keine Textdatei"))
                continue
            masked, lits = mask_ts(text)
            rel = os.path.relpath(p, repo_root)
            files.append(SourceFile(p, rel, text, masked, lits, "/vendor/" in "/" + rel.replace(os.sep, "/")))
    return files


def dax_files(app_dir: str) -> list[str]:
    out = []
    for dirpath, dirnames, filenames in os.walk(app_dir):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS and not d.startswith(".")]
        out += [os.path.join(dirpath, f) for f in filenames if f.endswith(".dax")]
    return sorted(out)


def read_dax(path: str, repo_root: str) -> str | None:
    """Text einer .dax-Datei, None wenn nicht lesbar (toter Link, Verknüpfung nach außen, Binärdatei)."""
    if not inside(path, repo_root):
        return None
    try:
        text = read_text(path)
    except OSError:
        return None
    return None if "\x00" in text[:4096] else text


DAX_HINT = re.compile(r"\b(EVALUATE|SUMMARIZECOLUMNS|CALCULATETABLE|SELECTCOLUMNS|TREATAS)\b")


def inline_queries(f: SourceFile) -> list[tuple[StrLit, str]]:
    """String-Literale, die nach DAX aussehen (Text, ${…} durch Platzhalter ersetzt)."""
    out = []
    for s in f.strings:
        # auch gewöhnliche Zeichenketten ("EVALUATE …"), nicht nur Template-Literale
        if DAX_HINT.search(s.value) and re.search(r"\bEVALUATE\b", s.value, re.IGNORECASE):
            out.append((s, s.value.replace("${…}", "__X__")))
    return out


@dataclass
class Hit:
    file: SourceFile
    line: int
    rule: str
    evidence: str
    extra: dict = field(default_factory=dict)


ARITH = re.compile(r"\+=|-=|\*=|/=|\.reduce\s*\(|\bsum[A-Z]?\w*\s*\(|d3\.sum\s*\(|[\w\)\]]\s*[/*]\s*[\w\(\[]|[\w\)\]]\s+-\s+[\w\(]")


def calc_hits(files: list[SourceFile], fields: set[str]) -> list[Hit]:
    fields = {f for f in fields if len(f) >= 3 and f not in STOP_FIELDS}
    if not fields:
        return []
    # r.umsatz, r["umsatz"], r["[Umsatz]"] und r["Sales[Amount]"] (so heißen die Spalten in der Antwort der Abfrage)
    frx = re.compile(r"(?:\.|\[\s*['\"](?:[\w À-ÿ']*\[)?)(" + "|".join(re.escape(f) for f in sorted(fields, key=len, reverse=True)) + r")\b", re.IGNORECASE)
    hits = []
    for f in files:
        if f.vendor:
            continue
        ml = f.masked.split("\n")
        tl = f.text.split("\n")
        for no, (m, t) in enumerate(zip(ml, tl), 1):
            if not ARITH.search(m):
                continue
            fm = frx.search(t)
            if not fm:
                continue
            if re.search(r"\bimport\b|^\s*(export\s+)?(interface|type)\b", m):
                continue
            if re.search(r"\.sort\s*\(", m) and not re.search(r"\+=|-=|reduce|[\w\)\]]\s*[/*]\s*[\w\(\[]", m):
                continue  # Sortier-Vergleich, keine Rechnung
            hits.append(Hit(f, no, "calc", t.strip(), {"field": fm.group(1)}))
    return hits


def security_hits(files: list[SourceFile]) -> list[Hit]:
    hits = []
    for f in files:
        for no, m in enumerate(f.masked.split("\n"), 1):
            t = f.src_line(no)
            if re.search(r"\b(localStorage|sessionStorage)\.setItem\s*\(|\bindexedDB\.open\s*\(", m):
                hits.append(Hit(f, no, "storage", t))
            if re.search(r"dangerouslySetInnerHTML|\.(inner|outer)HTML\s*=|insertAdjacentHTML\s*\(|(?<![\w.])eval\s*\(|new\s+Function\s*\(", m):
                hits.append(Hit(f, no, "html", t))
            if re.search(r"(?<![\w.])fetch\s*\(|\baxios\b|new\s+XMLHttpRequest|new\s+WebSocket\s*\(|navigator\.sendBeacon\s*\(", m):
                url = re.search(r"https?://(?:[^/'\"`\s@]*@)?([^/'\"`\s?#]+)", t)       # ohne nutzer:kennwort@
                if url:
                    host = url.group(1).lower()
                    if not any(host == h or host.endswith("." + h) for h in ALLOWED_HOSTS):
                        hits.append(Hit(f, no, "external", t, {"host": host}))
                elif not f.vendor:
                    hits.append(Hit(f, no, "fetch-dynamic", t))
            if not f.vendor and re.search(r"(userPrincipalName|preferred_username|\bupn\b|\.email\b|account\.username)", t) \
                    and re.search(r"\.filter\s*\(|===|!==|\.includes\s*\(", m):
                hits.append(Hit(f, no, "client-filter", t))
        for label, rx in SECRET_RX:
            for s in rx.finditer(f.text):
                hits.append(Hit(f, f.line(s.start()), "secret", label))
    return hits


def runtime_query_hits(files: list[SourceFile]) -> list[Hit]:
    hits = []
    for f in files:
        if f.vendor:
            continue
        imports = re.findall(r"import\s+(\w+)\s+from\s+['\"][^'\"]+\.dax(?:\?raw)?['\"]", f.text)
        for name in imports:
            for r in re.finditer(r"\b" + re.escape(name) + r"\s*\.\s*(replace|replaceAll|concat)\s*\(", f.masked):
                hits.append(Hit(f, f.line(r.start()), "dax-replace", f.src_line(f.line(r.start())), {"query": name}))
        for s, _ in inline_queries(f):
            if s.interp:
                hits.append(Hit(f, f.line(s.start), "dax-template", f.src_line(f.line(s.start))))
    return hits


def sql_reads(files: list[SourceFile], connector: str) -> list[Hit]:
    hits = []
    for f in files:
        if f.vendor or not re.search(r"connectors\s*\.\s*" + re.escape(connector) + r"\b|connectors\[\s*['\"]" + re.escape(connector), f.text):
            continue
        for r in re.finditer(r"\.\s*([A-Za-z_]\w*)\s*\.\s*select\s*\(\s*\[([^\]]*)\]\s*\)((?:\s*\.\s*\w+\s*\([^)]*\))*)", f.text):
            cols = re.findall(r"['\"]([^'\"]+)['\"]", r.group(2))
            chain = r.group(3)
            hits.append(Hit(f, f.line(r.start()), "sql-read", f"{r.group(1)}: {', '.join(cols)}",
                            {"table": r.group(1), "columns": cols, "filtered": bool(re.search(r"\.\s*where\s*\(", chain)),
                             "all": bool(re.search(r"first\s*\(\s*ALL\s*\)", chain))}))
    return hits


def local_data_imports(files: list[SourceFile]) -> list[Hit]:
    hits = []
    for f in files:
        if f.vendor:
            continue
        for r in re.finditer(r"import\s+[^;]*?from\s+['\"]([^'\"]+\.(?:json|csv|tsv|parquet|xlsx))['\"]", f.text):
            path = r.group(1)
            if re.search(r"\.vl\.json$|\.vg\.json$|/i18n/|locale|translations|theme|tsconfig|package\.json", path):
                continue
            hits.append(Hit(f, f.line(r.start()), "local-data", path))
    return hits


def tracked_files(repo_root: str, app_dir: str) -> list[str]:
    try:
        out = subprocess.run(["git", "-C", repo_root, "ls-files", "--", os.path.relpath(app_dir, repo_root)],
                             capture_output=True, text=True, timeout=30, check=False).stdout
        return [l for l in out.split("\n") if l]
    except (OSError, subprocess.SubprocessError):
        return []


def html_externals(app_dir: str, repo_root: str) -> list[tuple[str, int, str]]:
    out = []
    for dirpath, dirnames, filenames in os.walk(app_dir):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS and not d.startswith(".")]
        for fn in filenames:
            if fn.endswith(".html"):
                p = os.path.join(dirpath, fn)
                with open(p, encoding="utf-8", errors="replace") as fh:
                    for no, line in enumerate(fh, 1):
                        if re.search(r"<script[^>]+src=['\"]https?://|<link[^>]+href=['\"]https?://", line, re.I):
                            url = re.search(r"https?://(?:[^/'\"\s@]*@)?([^/'\"\s?#]+)", line).group(1)
                            if not any(url == h or url.endswith("." + h) for h in ALLOWED_HOSTS):
                                out.append((os.path.relpath(p, repo_root), no, line.strip()))
    return out


def query_fields(queries: list[dax.Query]) -> set[str]:
    out = set()
    for q in queries:
        for p in q.projections:
            out.add(p.alias.lower())
        for r in q.refs:
            out.add(r.name.lower())
    return out


# ---------------------------------------------------------------- Rollen an Entitäten (@role)
_ROLE_RX = re.compile(r"@role\s*\(")
_CLASS_RX = re.compile(r"\bclass\s+([A-Za-z_$][\w$]*)")


def _top_args(masked: str, start: int) -> tuple[list[tuple[int, int]], int]:
    """Argumente eines Aufrufs ab start (hinter der öffnenden Klammer): [(von, bis)], Position der schließenden Klammer."""
    depth, a0, args, i = 0, start, [], start
    while i < len(masked):
        c = masked[i]
        if c in "([{":
            depth += 1
        elif c in ")]}":
            if depth == 0:
                args.append((a0, i))
                return [a for a in args if masked[a[0]:a[1]].strip()], i
            depth -= 1
        elif c == "," and depth == 0:
            args.append((a0, i))
            a0 = i + 1
        i += 1
    return [], -1


def entity_roles(app_dir: str, repo_root: str) -> list[dict]:
    """Alle @role(...)-Angaben an Entitäten, auch unter rayfin/ (Konnektor-Entitäten) und im Daten-Paket.
    Je Treffer: file, line, role, actions, entity, connector (Ordner unter rayfin/connectors/, sonst ""), fields
    (True, wenn include/exclude die Felder einschränkt)."""
    out = []
    for dirpath, dirnames, filenames in os.walk(app_dir):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS and not d.startswith(".")]
        for fn in sorted(filenames):
            if not fn.endswith(CODE_EXT) or fn.endswith(".d.ts") or TEST_RX.search(fn):
                continue
            p = os.path.join(dirpath, fn)
            if not inside(p, repo_root):
                continue
            try:
                text = read_text(p)
            except OSError:
                continue
            if "@role" not in text:
                continue
            masked, lits = mask_ts(text)
            parts = os.path.relpath(p, app_dir).replace(os.sep, "/").split("/")
            connector = parts[2] if len(parts) > 3 and parts[0] == "rayfin" and parts[1] == "connectors" else ""
            for m in _ROLE_RX.finditer(masked):
                args, close = _top_args(masked, m.end())
                if not args:
                    continue
                lits_in = lambda a: [s.value for s in lits if a[0] <= s.start < a[1] and not s.interp]
                name = lits_in(args[0])
                if len(name) != 1:
                    continue
                actions = [a.strip().lower() for a in lits_in(args[1])] if len(args) > 1 else []
                opts = masked[args[2][0]:args[2][1]] if len(args) > 2 else ""
                cm = _CLASS_RX.search(masked, close)
                out.append({"file": os.path.relpath(p, repo_root), "line": text.count("\n", 0, m.start()) + 1,
                            "role": name[0].strip().lower(), "actions": actions,
                            "entity": cm.group(1) if cm else "", "connector": connector,
                            "fields": bool(re.search(r"\b(include|exclude)\s*:", opts)),
                            "evidence": " ".join(text[m.start():close + 1].split())[:240]})
    return out
