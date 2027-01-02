"""Die fünf Prüfbereiche: aus App, Abfragen und Modell werden Befunde."""
from __future__ import annotations

import os
import re
from dataclasses import dataclass, field

from . import config, dax, rayfin, tsscan
from .tmdl import Model, item_to_logical

CATEGORIES = [
    ("calc", "Berechnungen in der App"),
    ("lineage", "Lineage-Brüche"),
    ("security", "Sicherheitsrisiken"),
    ("query", "Veränderte Abfragen"),
    ("deviation", "Abweichungen zum Modell"),
]
SEV_ORDER = {"fail": 0, "warn": 1, "info": 2, "ok": 3}
VISIBLE_TITLE = "Fester Filter, für Nutzer sichtbar"
SENSITIVE = re.compile(r"(?i)gehalt|salary|lohn|iban|bic|steuer|tax.?id|ssn|geburt|birth|e-?mail|telefon|phone|adresse|address|passwort|password|personal|kranken|health|bonus")


@dataclass
class Finding:
    category: str
    severity: str        # fail | warn | info | ok
    rule: str
    title: str
    detail: str = ""
    file: str = ""
    line: int = 0
    evidence: str = ""
    advice: str = ""
    occurrences: list = field(default_factory=list)   # [(file, line, evidence)]
    id: str = ""                  # stabile Befund-ID (ausnahmen.finding_id)
    same_id: int = 1              # so viele Befunde teilen sich die ID (gleicher Pfad, verschiedene Personen)
    status: str = "offen"         # offen | akzeptiert | abgelaufen
    exception: dict | None = None
    default: str = ""             # Vorgabe-Schwere, wenn severity in fabscan.json sie geändert hat


@dataclass
class Binding:
    connector: rayfin.Connector
    model: Model | None = None
    method: str = ""
    coverage: tuple[int, int] = (0, 0)
    queries: list[dax.Query] = field(default_factory=list)
    tables: dict = field(default_factory=dict)        # Tabelle → {"columns": set, "measures": set}
    measures_used: set = field(default_factory=set)
    missing: set = field(default_factory=set)         # nicht auflösbare Tabellen/Felder


@dataclass
class AppResult:
    name: str
    path: str
    rayfin: rayfin.RayfinApp | None
    bindings: list[Binding] = field(default_factory=list)
    files: int = 0
    findings: list[Finding] = field(default_factory=list)
    sql_tables: list[dict] = field(default_factory=list)
    origin: str = "repo"          # repo | log (aus Abfrage-Logs des Tenants)
    meta: dict = field(default_factory=dict)
    accepted: list[Finding] = field(default_factory=list)   # bewusst akzeptiert (Ausnahme mit Begründung)

    def add(self, *a, **kw):
        f = Finding(*a, **kw)
        f.evidence = tsscan.redact(f.evidence)      # zitierte Zeilen nie mit Schlüsseln, Token oder Kennwörtern
        f.detail = tsscan.redact(f.detail)
        self.findings.append(f)

    def status(self, cat: str | None = None) -> str:
        fs = [f for f in self.findings if cat is None or f.category == cat]
        if not fs:
            return "ok"
        return min((f.severity for f in fs), key=lambda s: SEV_ORDER[s])

    @property
    def queries(self) -> list[dax.Query]:
        return [q for b in self.bindings for q in b.queries]


# ---------------------------------------------------------------- Zuordnung

def _resolve(q: dax.Query, m: Model) -> tuple[int, int]:
    ok = tot = 0
    for r in q.refs:
        if r.table is None:
            continue
        if r.table.lower() in q.tvars:
            continue
        t = m.table(r.table)
        known = bool(t and (r.name.lower() in t.columns or r.name.lower() in t.measures))
        if not known and q.defined(r.table, r.name):
            continue                                 # in der Abfrage definiert: sagt nichts über das Modell
        tot += 1
        ok += known
    if not q.refs:                                   # EVALUATE <Tabelle>: der Tabellenname ist der einzige Bezug
        hit = _BARE.search(dax.mask(q.text).strip())
        if hit and dax.PLACEHOLDER not in hit.group(1):
            tot += 1
            ok += m.table(dax.unquote_table(hit.group(1))) is not None
    return ok, tot


def bind_models(app: AppResult, models: list[Model], overrides: dict) -> None:
    for b in app.bindings:
        c = b.connector
        want = overrides.get(f"{app.name}:{c.name}") or overrides.get(c.item_id)
        if want:
            b.model = next((m for m in models if m.name == want or m.path == want), None)
            b.method = "Konfiguration" if b.model else f"Konfiguration (Modell „{want}“ nicht gefunden)"
        if b.model is None and c.item_id:
            lid = item_to_logical(c.item_id)
            b.model = next((m for m in models if m.logical_id and m.logical_id.lower() in (lid, c.item_id.lower())), None)
            if b.model:
                b.method = "itemId ↔ logicalId (Fabric-Git)"
        ok = tot = 0
        if b.model is None and b.queries and models:
            best = None
            for m in models:
                o = t = 0
                for q in b.queries:
                    a, z = _resolve(q, m)
                    o, t = o + a, t + z
                if t and (best is None or o / t > best[1] / max(best[2], 1)):
                    best = (m, o, t)
            if best and best[2] and best[1] / best[2] >= 0.6:
                b.model = best[0]
                b.method = f"Abdeckung der Abfragen ({best[1]}/{best[2]} Verweise)"
        if b.model:
            for q in b.queries:
                a, z = _resolve(q, b.model)
                ok, tot = ok + a, tot + z
            b.coverage = (ok, tot)


def assign_queries(app: AppResult, queries: list[dax.Query]) -> None:
    sm = [b for b in app.bindings if b.connector.type == "fabric-semanticmodel"]
    for q in queries:
        target = None
        if len(sm) == 1:
            target = sm[0]
        else:
            parts = re.split(r"[\\/]", q.source.lower())
            for b in sm:
                n = b.connector.name.lower()
                if n in parts or any(p.startswith(n) for p in parts[-2:]):
                    target = b
                    break
        if target is None and sm:
            target = sm[0]
            q.connector = "?"
        if target:
            target.queries.append(q)
            q.connector = q.connector or target.connector.name


# ---------------------------------------------------------------- Prüfungen

def _loc(q: dax.Query, line: int) -> tuple[str, int]:
    return q.source, q.abs_line(line)


def check_app(app: AppResult, files: list[tsscan.SourceFile], repo_root: str, app_dir: str, visible=()) -> None:
    rf = app.rayfin
    sm_bind = [b for b in app.bindings if b.connector.type == "fabric-semanticmodel"]

    # ---------- Sicherheit: Konnektoren, Hosting
    if rf:
        for c in rf.connectors:
            if c.auth != "delegated":
                sev = "fail" if c.type == "fabric-semanticmodel" else "warn"
                owner = (" Die App-Identität ist derzeit der Besitzer des App-Items: Wechselt der Besitzer, verliert er "
                         "Rechte oder scheidet er aus, ändert sich der Zugriff für alle Nutzer oder die App bricht."
                         if c.auth == "application" else "")
                if c.type == "fabric-semanticmodel":
                    owner += " Für Semantikmodelle unterstützt Fabric nur delegierten Zugriff."
                app.add("security", sev, "SEC-AUTH", f"Konnektor „{c.name}“ greift mit App-Identität zu ({c.auth})",
                        f"Typ {c.type}. Alle Nutzer sehen, was die App-Identität sehen darf; Zeilensicherheit je Person greift nicht.{owner}",
                        os.path.relpath(rf.path, repo_root), 0, f"auth:\n  type: {c.auth}",
                        "Auf auth.type: delegated umstellen oder bewusst dokumentieren, warum alle Nutzer alle Daten sehen dürfen.")
            elif c.type == "fabric-semanticmodel":
                app.add("security", "info", "SEC-BUILD", "Jeder App-Nutzer braucht Build auf dem Semantikmodell",
                        "Delegierter Zugriff: Jeder Nutzer fragt das Modell mit eigener Identität ab und braucht dafür Build. "
                        "Build gilt für jeden Weg (Excel, XMLA, REST, eigenes DAX aus der Browser-Konsole), nicht nur für die "
                        "Abfragen der App, und bleibt bestehen, wenn der App-Zugriff entzogen wird.",
                        os.path.relpath(rf.path, repo_root), 0, f"Konnektor {c.name}: auth.type: delegated",
                        "Build über eine Gruppe vergeben und beim Entzug mit entfernen; Vertrauliches im Modell per RLS/OLS "
                        "schützen, nicht über die Abfragen der App.")
        if rf.get("services", "auth", "password", "enabled") is True:
            app.add("security", "warn", "SEC-PASSWORD", "Passwort-Anmeldung ist aktiv",
                    "Neben Fabric-SSO ist eine eigene Passwort-Anmeldung eingeschaltet.", os.path.relpath(rf.path, repo_root),
                    advice="services.auth.password.enabled: false, Anmeldung nur über Fabric/Entra.")
        if rf.get("services", "auth", "enabled") is False:
            app.add("security", "warn", "SEC-NOAUTH", "Anmeldung ist ausgeschaltet", "", os.path.relpath(rf.path, repo_root))
        access = rf.get("services", "staticHosting", "assetAccess")
        if access and access != "protected":
            app.add("security", "warn", "SEC-ASSETS", f"Statische Dateien sind „{access}“ erreichbar",
                    "Build-Dateien (inkl. eingebetteter Daten oder Abfragen) sind ohne Anmeldung abrufbar.",
                    os.path.relpath(rf.path, repo_root), advice="assetAccess: protected")
        uris = rf.get("services", "auth", "allowedRedirectUris") or []
        local = [u for u in uris if isinstance(u, str) and re.search(r"localhost|127\.0\.0\.1", u)]
        if local and any(isinstance(u, str) and "fabricapps.net" in u for u in uris):
            app.add("security", "info", "SEC-REDIRECT", "Lokale Redirect-URIs auch in der deployten Konfiguration",
                    ", ".join(local), os.path.relpath(rf.path, repo_root),
                    advice="Für Produktion getrennte Konfiguration ohne localhost, sonst unkritisch.")
    for b in sm_bind:
        if b.model is not None and not b.model.rls_roles() and not getattr(b.model, "roles_unknown", False):
            empty = sorted(b.model.roles)          # Rollen ohne Filterausdruck schränken keine Zeile ein
            app.add("security", "info", "SEC-NO-RLS",
                    f"Modell „{b.model.name}“ hat keine Rollen (RLS)" if not empty else
                    f"Modell „{b.model.name}“ hat nur Rollen ohne Filter (keine RLS)",
                    "Delegierter Zugriff schützt nur, wenn das Modell Zeilen nach Nutzer einschränkt. Ohne Rollen "
                    + (f"mit Filterausdruck (hier nur: {', '.join(empty[:5])}{' …' if len(empty) > 5 else ''}) " if empty else "")
                    + "sieht jeder mit Lesezugriff alles.",
                    b.model.path, advice="Gewollt bei Demo- oder Gesamtdaten; sonst Rollen im Modell anlegen, nicht in der App.")

    # ---------- Sicherheit: anonyme Datenrolle (@role('anonymous', …) an Entitäten)
    for r in (tsscan.entity_roles(app_dir, repo_root) if app_dir and app.origin == "repo" else []):
        if r["role"] != "anonymous":
            continue
        acts = r["actions"] or ["?"]
        write = any(a in ("update", "delete", "*") for a in acts)
        con = next((c for c in rf.connectors if c.name == r["connector"]), None) if rf and r["connector"] else None
        if r["connector"]:
            sev, title = "fail", "Daten aus Fabric ohne Anmeldung abrufbar (anonyme Rolle)"
            where = f"Entität „{r['entity']}“ am Konnektor „{r['connector']}“" + (f" ({con.type})" if con else "")
        else:
            sev = "warn"
            title = "App-Daten ohne Anmeldung änderbar (anonyme Rolle)" if write else "App-Daten ohne Anmeldung erreichbar (anonyme Rolle)"
            where = f"Entität „{r['entity']}“"
        app.add("security", sev, "SEC-ANON", title,
                f"{where}: Jeder, der die Adresse der App kennt, darf ohne Anmeldung {', '.join(acts)} ausführen"
                + (" (Felder eingeschränkt)" if r["fields"] else " (alle Felder)")
                + ". Wirkt, sobald der Tenant-Schalter „Enable anonymous data access for Fabric Apps“ für den Besitzer an "
                  "ist; den Schalter sieht fabscan im Repo nicht.",
                r["file"], r["line"], r["evidence"],
                "Rolle entfernen, wenn die Daten nicht öffentlich sein dürfen. Sonst nur read oder create, Felder mit "
                "include/exclude begrenzen und Eingaben prüfen (Spam, Automatisierung).")

    for h in tsscan.security_hits(files):
        f, ln = h.file.rel, h.line
        if h.rule == "storage":
            data_like = re.search(r"(?i)rows|data|result|cache|query|export|daten", h.evidence)
            app.add("security", "warn" if data_like else "info", "SEC-STORAGE",
                    "Daten im Browser-Speicher" if data_like else "Browser-Speicher (vermutlich UI-Zustand)",
                    "localStorage/sessionStorage überlebt die Sitzung und ist für jedes Skript der Seite lesbar.",
                    f, ln, h.evidence, "Nur UI-Zustand speichern, keine Abfrageergebnisse.")
        elif h.rule == "html":
            app.add("security", "warn", "SEC-HTML", "HTML/Code wird zur Laufzeit eingefügt", "", f, ln, h.evidence,
                    "Inhalte escapen oder als Text rendern; kein eval/new Function.")
        elif h.rule == "external":
            app.add("security", "warn", "SEC-EXTERNAL", f"Abruf an fremden Server ({h.extra['host']})",
                    "Daten oder Nutzungsinfos könnten den Tenant verlassen.", f, ln, h.evidence,
                    "Fremde Dienste entfernen oder freigeben und dokumentieren.")
        elif h.rule == "fetch-dynamic":
            app.add("security", "info", "SEC-FETCH", "Netzwerkabrufe mit berechneter Adresse", "Ziel ist statisch nicht erkennbar; meist Konfiguration der App.",
                    f, ln, h.evidence)
        elif h.rule == "client-filter":
            app.add("security", "warn", "SEC-CLIENT-RLS", "Filter nach Nutzer im Browser",
                    "Sieht aus wie Zeilensicherheit in der App. Die Daten sind dann trotzdem im Browser.", f, ln, h.evidence,
                    "Zeilensicherheit im Modell (RLS) umsetzen.")
        elif h.rule == "secret":
            app.add("security", "fail", "SEC-SECRET", f"Mögliches Geheimnis im Code: {h.evidence}", "", f, ln, "(nicht angezeigt)",
                    "Entfernen, Schlüssel rotieren, aus der Git-Historie tilgen.")
    for rel, ln, ev in (tsscan.html_externals(app_dir, repo_root) if app_dir else []):
        host = re.search(r"https?://(?:[^/'\"\s@]*@)?([^/'\"\s?#]+)", ev).group(1)
        app.add("security", "warn", "SEC-CDN", "Ressourcen von fremden Servern beim Seitenaufruf",
                "Beim Öffnen der App gehen IP-Adresse und Browserdaten an Dritte (z. B. Google Fonts), Datenschutz und Verfügbarkeit hängen daran.",
                rel, ln, tsscan.redact_query(f"{host}: {ev}"), "Schriften und Skripte lokal ausliefern (im Bundle).")
    tracked = tsscan.tracked_files(repo_root, app_dir) if app_dir else []
    for t in tracked:
        base = os.path.basename(t)
        if re.fullmatch(r"\.env(\.(?!example|sample|template)[\w.-]+)?", base) or base in (".deployments.json",) \
                or re.search(r"\.(pem|pfx|p12|key)$", base):
            app.add("security", "fail", "SEC-TRACKED", f"Vertrauliche Datei im Repo: {base}", "", t,
                    advice="Aus dem Repo entfernen, in .gitignore aufnehmen, Werte rotieren.")
        elif re.search(r"\.(csv|parquet|xlsx)$", base) and not re.search(r"(^|/)(test|tests|__tests__|fixtures?)/", t):
            app.add("security", "info", "SEC-DATAFILE", f"Datendatei im Repo: {base}", "", t,
                    advice="Prüfen, ob echte Daten enthalten sind.")

    # ---------- Was nicht gelesen werden konnte: nie still übergehen
    grey = app.meta.setdefault("grey", {})
    if rf is not None and rf.problem:
        app.add("lineage", "warn", "LIN-UNREADABLE", "rayfin/rayfin.yml nicht vollständig lesbar",
                f"{rf.problem}. Konnektoren und Anmeldung der App sind damit nicht sicher erkannt.",
                os.path.relpath(rf.path, repo_root), 0, rf.problem,
                "Datei in Block-Schreibweise ohne Anker ablegen oder den Fehler beheben, dann erneut prüfen.")
        for k, why in (("rls", "rayfin.yml nicht lesbar, Anmeldung der Konnektoren unbekannt"),
                       ("weg", "rayfin.yml nicht lesbar, Datenquellen unbekannt"),
                       ("zahl", "rayfin.yml nicht lesbar, Abfragen keinem Modell zuordenbar"),
                       ("zuordnung", "rayfin.yml nicht lesbar")):
            grey.setdefault(k, why)
    for rel, why in app.meta.get("skipped") or []:
        app.add("lineage", "warn", "LIN-UNREADABLE", "Dateien der App wurden nicht geprüft",
                "Was fabscan nicht lesen kann, ist nicht geprüft. Das Ergebnis gilt nur für die übrigen Dateien.",
                rel, 0, why, "Dateien als Text in UTF-8 ablegen; Verknüpfungen nach außen entfernen.")
    for b in sm_bind:
        um = getattr(b, "unreadable", None)
        if um is None:
            continue
        for rel, why in um.problems or [(um.path, "keine Tabellen erkannt")]:
            app.add("lineage", "warn", "LIN-UNREADABLE", f"Semantikmodell „{um.name}“ nicht vollständig lesbar",
                    "Fehlende Tabellen und Felder lassen sich so nicht beurteilen und werden nicht gemeldet.",
                    rel, 0, why, "Modell erneut aus Fabric synchronisieren (TMDL) und prüfen, ob die Datei vollständig ist.")

    # ---------- Lineage
    if rf is None and app.origin == "repo":
        app.add("lineage", "warn", "LIN-NO-RAYFIN", "Keine rayfin/rayfin.yml gefunden", "Datenquellen der App unbekannt.", app.path)
    for b in app.bindings:
        c = b.connector
        if c.type != "fabric-semanticmodel":
            app.add("lineage", "warn", "LIN-OTHER-SOURCE", f"Datenweg am Semantikmodell vorbei: {c.type} „{c.name}“",
                    "Die App liest direkt aus der Quelle. Measures, Beziehungen und RLS des Modells gelten hier nicht, die Lineage endet beim Item.",
                    os.path.relpath(rf.path, repo_root) if rf else "", advice="Falls Kennzahlen gezeigt werden: über ein Semantikmodell anbinden.")
            for h in tsscan.sql_reads(files, c.name):
                app.sql_tables.append(h.extra)
                if h.extra["all"] and not h.extra["filtered"]:
                    app.add("lineage", "info", "LIN-FULL-TABLE", "Ganze Tabellen werden ungefiltert in den Browser geladen",
                            "Alle Zeilen landen im Browser; bei App-Identität sieht jeder Nutzer alles.", h.file.rel, h.line, h.evidence)
            continue
        if b.model is None and getattr(b, "unreadable", None) is None:
            app.add("lineage", "warn", "LIN-NO-MODEL", f"Semantikmodell für „{c.name}“ nicht im Repo",
                    f"itemId {c.item_id}. Abfragen können nicht gegen das Modell geprüft werden.",
                    os.path.relpath(rf.path, repo_root) if rf else "",
                    advice="Modell per Fabric-Git in dasselbe Repo synchronisieren oder Zuordnung in fabscan.json eintragen.")
        if not b.queries and app.origin == "repo":
            app.add("lineage", "info", "LIN-NO-QUERY", f"Keine statischen Abfragen für „{c.name}“ gefunden",
                    "Abfragen entstehen vermutlich zur Laufzeit.", app.path)
    for h in tsscan.local_data_imports(files):
        app.add("lineage", "warn", "LIN-LOCAL-DATA", f"Daten aus Datei statt aus Fabric: {h.evidence}",
                "Zahlen aus mitgelieferten Dateien tauchen in keiner Fabric-Lineage auf.", h.file.rel, h.line, h.evidence)

    for b in sm_bind:
        m = b.model
        if m is None:
            continue
        for q in b.queries:
            for r in q.refs:
                if r.table is not None and r.table.lower() in q.tvars:
                    continue
                if q.defined(r.table, r.name) and (r.pos < q.define_end or r.table is None or m.table(r.table) is not None):
                    continue  # in der Abfrage definiert: Kopf eines DEFINE oder Verwendung in EVALUATE
                if r.table is not None:
                    t = m.table(r.table)
                    f, ln = _loc(q, r.line)
                    if t is None and getattr(b, "unreadable", None) is not None:
                        continue        # Modell nur teilweise lesbar: fehlende Tabelle nicht der App anlasten
                    if t is None:
                        app.add("lineage", "fail", "LIN-MISSING-TABLE", f"Tabelle „{r.table}“ fehlt im Modell", "", f, ln, q.snippet(r.line))
                        continue
                    mem = t.columns.get(r.name.lower()) or t.measures.get(r.name.lower())
                    if mem is None and not (t.columns or t.measures) and getattr(b, "unreadable", None) is not None:
                        continue
                    if mem is None:
                        app.add("lineage", "fail", "LIN-MISSING-FIELD", f"„{r.table}[{r.name}]“ fehlt im Modell",
                                "Umbenannt oder gelöscht? Die Abfrage schlägt fehl oder liefert leer.", f, ln, q.snippet(r.line))
                        continue
                    if t.calc_group:
                        app.add("lineage", "info", "LIN-CALCGROUP", f"Abfrage nutzt Berechnungsgruppe „{t.name}“",
                                "Ergebnisse hängen vom gewählten Berechnungselement ab.", f, ln, q.snippet(r.line))
                    if mem.hidden or t.hidden:
                        sens = bool(SENSITIVE.search(f"{t.name} {mem.name}"))
                        if not sens and (t.name.lower(), mem.name.lower()) in m.helper_columns:
                            continue    # Sortier- oder Schlüsselspalte: Power BI fragt sie ohnehin mit ab
                        app.add("security", "warn" if sens else "info", "SEC-HIDDEN",
                                "Ausgeblendete Felder mit vertraulich klingendem Namen werden abgefragt" if sens else "Ausgeblendete Felder werden abgefragt",
                                "Ausgeblendet heißt nicht geschützt: Per DAX ist jedes ausgeblendete Feld für jeden Leser abrufbar. Meist harmlos (Sortierspalten).",
                                f, ln, f"{t.name}[{mem.name}]", "Vertrauliches per Objekt-Sicherheit (OLS) schützen, nicht nur ausblenden.")
                else:
                    n = r.name.lower()
                    if n in q.aliases or m.measure(n) or m.any_column(n):
                        mm = m.measure(n)
                        if mm and mm.hidden:
                            f, ln = _loc(q, r.line)
                            app.add("security", "info", "SEC-HIDDEN", "Ausgeblendete Felder werden abgefragt",
                                    "Ausgeblendet heißt nicht geschützt: Per DAX ist jedes ausgeblendete Feld für jeden Leser abrufbar. Meist harmlos (Sortierspalten).",
                                    f, ln, f"[{mm.name}]", "Vertrauliches per Objekt-Sicherheit (OLS) schützen, nicht nur ausblenden.")
                        continue
                    f, ln = _loc(q, r.line)
                    app.add("lineage", "warn", "LIN-UNKNOWN-REF", f"„[{r.name}]“ ist im Modell nicht zu finden", "", f, ln, q.snippet(r.line))

    # ---------- Berechnungen + Abweichungen + Abfrage verändert (DAX)
    for b in sm_bind:
        m = b.model
        for q in b.queries:
            for d in q.defines:
                f, ln = _loc(q, d.line)
                if d.kind == "MEASURE":
                    shadow = m.measure(d.name) if m else None
                    if shadow:
                        same = bool(shadow.expr.strip()) and _norm(shadow.expr) == _norm(d.expr)
                        model_expr = shadow.expr.strip()[:240] or "Ausdruck nicht lesbar (nur Leserecht auf das Modell)"
                        app.add("query" if not same else "deviation", "fail" if not same else "warn", "QRY-SHADOW",
                                f"Measure [{d.name}] wird in der Abfrage überschrieben" + (" (gleicher Ausdruck)" if same else ""),
                                f"Im Modell ({shadow.table}): {model_expr}", f, ln, f"{d.kind} {d.table}[{d.name}] = {d.expr[:400]}",
                                "Modell-Measure verwenden; Änderungen im Modell machen, nicht in der App.")
                    else:
                        app.add("calc", "warn", "CALC-DEFINE", f"Kennzahl nur in der App definiert: [{d.name}]",
                                "Die Logik existiert nicht im Modell und ist für andere Berichte unsichtbar.", f, ln, d.expr[:400],
                                "Als Measure ins Modell übernehmen.")
                elif d.kind in ("COLUMN", "TABLE"):
                    app.add("calc", "info", "CALC-DEFINE-" + d.kind, f"Abfrage definiert {d.kind.lower()} „{d.name}“", "", f, ln, d.expr[:300])
            for p in q.projections:
                if p.kind not in ("computed", "variable") or (p.kind == "variable" and not p.funcs):
                    continue
                f, ln = _loc(q, p.line)
                changing = sorted({x for x in p.funcs if x in dax.VALUE_CHANGING})
                pure = changing and not (set(p.funcs) - set(changing) - dax.PASSTHROUGH) \
                    and not re.search(r"[-+*/]", dax._QREF.sub("", dax.mask(p.expr)))
                if changing:
                    app.add("deviation", "warn", "DEV-TRANSFORM", "Werte werden vor der Auslieferung verändert (Runden, Formatieren, Bereinigen)",
                            "Gerundete oder bereinigte Einzelwerte ergeben andere Summen und Schlüssel als das Modell.", f, ln,
                            f'"{p.alias}", {p.expr}  [{", ".join(changing)}]',
                            "Runden und Formatieren erst in der Anzeige; Bereinigung (TRIM) in die Datenaufbereitung.")
                if not pure:
                    app.add("calc", "warn", "CALC-PROJ", "Berechnete Spalten in der Abfrage statt Modell-Measures",
                            "Ausdrücke in SELECTCOLUMNS/ADDCOLUMNS/SUMMARIZECOLUMNS/ROW: Logik, die im Modell nicht existiert.", f, ln,
                            f'"{p.alias}", {p.expr}', "Als Measure oder berechnete Spalte ins Modell übernehmen.")
            for pos, expr in _table_ctor(q):
                f, ln = _loc(q, dax.line_of(q.text, pos))
                app.add("calc", "warn", "CALC-PROJ", "Berechnete Spalten in der Abfrage statt Modell-Measures",
                        "Ausdruck im Tabellenkonstruktor { … }: Logik, die im Modell nicht existiert.", f, ln,
                        _one_line(expr)[:300], "Als Measure oder berechnete Spalte ins Modell übernehmen.")
            for c in q.calls:
                f, ln = _loc(q, c.line)
                if c.func in dax.FILTER_OVERRIDES:
                    app.add("query", "warn", "QRY-OVERRIDE", "Filterkontext wird übersteuert (ALL/REMOVEFILTERS …)",
                            "Die App kann so Filter des Modells oder der Auswahl aufheben.", f, ln, q.snippet(c.line))
                elif c.func in dax.TRUNCATING:
                    app.add("query", "info", "QRY-TRUNC", f"{c.func} schneidet das Ergebnis ab", "", f, ln, q.snippet(c.line))
            for ln0, ev in dax.literal_comparisons(q):
                f, ln = _loc(q, ln0)
                rel_app = os.path.relpath(os.path.join(repo_root, f), app_dir) if app_dir else f
                if config.visible_match(ev, rel_app, list(visible)):
                    app.add("query", "info", "QRY-HARDCODED", VISIBLE_TITLE,
                            "Laut fabscan.json (visibleFilters) zeigt die App diesen Filter den Nutzern an. "
                            "Er veraltet trotzdem still, zum Beispiel zum Jahreswechsel.", f, ln, ev[:400],
                            "Prüfen, ob der Hinweis in der App stimmt; feste Jahre und Monate besser als Auswahl mit Vorgabewert.")
                    continue
                app.add("query", "warn", "QRY-HARDCODED", "Fest verdrahtete Filter in den Abfragen",
                        "Die App filtert auf einen festen Wert. Wer das Modell ändert, sieht diesen Filter nicht.", f, ln, ev[:400],
                        "Filter als Measure-Logik oder Parameter im Modell abbilden, oder in der App sichtbar machen.")
            treat = [c for c in q.calls if c.func == "TREATAS"]
            if treat:
                f, ln = _loc(q, treat[0].line)
                app.add("query", "info", "QRY-TREATAS", "TREATAS setzt Filter aus der App",
                        "Üblich für Auswahl und Slicer der App; filtert virtuell statt über Modellbeziehungen.", f, ln, q.snippet(treat[0].line))

        # Rohdaten statt Measures
        if b.queries and m is not None:
            used_measures = set()
            for q in b.queries:
                for r in q.refs:
                    if q.defined(r.table, r.name):
                        continue  # in der Abfrage definiert, nicht aus dem Modell
                    t = m.table(r.table) if r.table else None
                    if (t and r.name.lower() in t.measures) or (r.table is None and m.measure(r.name)):
                        used_measures.add(r.name.lower())
            raw_projs = [p for q in b.queries for p in q.projections if p.kind == "column"]
            aggs = {c.func for q in b.queries for c in q.calls if c.pos >= q.define_end} & dax.AGGREGATIONS
            # Rohspalten auch ohne Alias: SUMMARIZECOLUMNS(T[Spalte], …) nur mit Spalten, oder EVALUATE <Tabelle>
            col_refs = [r for q in b.queries for r in q.refs
                        if r.table and (t := m.table(r.table)) is not None and r.name.lower() in t.columns
                        and not q.defined(r.table, r.name)]
            bare = [q for q in b.queries if _bare_table(q, m)]
            # Ein ${…}-Platzhalter kann ein Measure sein: dann ist „kein einziges Measure“ nicht belegt
            open_measure = any(q.open_measure for q in b.queries)
            if not used_measures and not open_measure and (raw_projs or col_refs or bare) and not aggs:
                app.add("calc", "warn", "CALC-RAW", f"Abfragen liefern Rohzeilen, kein einziges Measure ({m.measure_count} im Modell)",
                        "Summen, Quoten und Abweichungen entstehen damit in der App. Die Kennzahlen-Logik des Modells wird umgangen.",
                        b.queries[0].source, 0,
                        ", ".join(sorted({p.alias for p in raw_projs} or {f"{r.table}[{r.name}]" for r in col_refs}
                                         or {f"EVALUATE {_bare_table(q, m)}" for q in bare})[:20]),
                        "Kennzahlen als Measures abfragen (SUMMARIZECOLUMNS mit [Measure]).")
            b.used_measures = used_measures  # type: ignore[attr-defined]

    # ---------- Berechnungen im TypeScript
    fields = tsscan.query_fields(app.queries) | {c.lower() for t in app.sql_tables for c in t["columns"]}
    # EVALUATE <Tabelle>: die Zeilen tragen die Spaltennamen des Modells
    for b in sm_bind:
        for q in b.queries if b.model is not None else []:
            tn = _bare_table(q, b.model)
            if tn:
                fields |= set(b.model.table(tn).columns)
    hits = tsscan.calc_hits(files, fields)
    by_file: dict[str, list] = {}
    for h in hits:
        by_file.setdefault(h.file.rel, []).append(h)
    raw_mode = any(f.rule == "CALC-RAW" for f in app.findings)
    for rel, hs in sorted(by_file.items(), key=lambda kv: -len(kv[1])):
        fmt = bool(re.search(r"(?i)format|fmt|i18n|label|axis|scale|layout|render|chart|svg", rel))
        title = ("Rechnen mit Abfragefeldern im Darstellungscode" if fmt else "Kennzahlen und Abweichungen werden im Browser berechnet")
        for h in hs[:8]:
            # Summe über Zeilen, Rechnung mit zwei Abfragefeldern oder ein Faktor, der keine Einheit umrechnet: ⚠,
            # auch wenn die App daneben Measures abfragt. Reine Skalierung (÷ 1000, × 100) bleibt ein Hinweis.
            sev = "info" if fmt else ("warn" if raw_mode or _real_calc(h.evidence, fields) else "info")
            app.add("calc", sev, "CALC-TS", title,
                    "Darstellungscode (Skalierung, Formatierung), meist unkritisch." if fmt else
                    "Summen, Quoten oder Abweichungen aus Abfragefeldern entstehen im TypeScript, nicht im Modell.",
                    rel, h.line, f"{h.evidence[:180]}   ‹Feld: {h.extra['field']}›",
                    "" if fmt else "Prüfen, ob die Logik als Measure ins Modell gehört.")

    # ---------- Modell-Kennzahlen, die die App selbst nachbaut
    for b in sm_bind:
        m = b.model
        if m is None:
            continue
        used = getattr(b, "used_measures", set())
        names = {}
        for t in m.tables.values():
            for mm in t.measures.values():
                if len(mm.name) >= 3 and mm.name.lower() not in used:
                    names[mm.name.lower()] = mm
        if not names:
            continue
        seen = set()
        for f in files:
            if f.vendor:
                continue
            for s in f.strings:
                v = s.value.strip().lower()
                if v in names and v not in seen and not _is_label(f.text, s.start):
                    seen.add(v)
                    mm = names[v]
                    ln0 = f.line(s.start)
                    near = "\n".join(f.masked.split("\n")[max(0, ln0 - 15):ln0 + 15])
                    app.add("deviation", "warn" if tsscan.ARITH.search(near) else "info", "DEV-NAME", "Kennzahlen gibt es im Modell, die App rechnet sie selbst",
                            "Der Name eines Modell-Measures steht im App-Code, das Measure wird aber nicht abgefragt.", f.rel, f.line(s.start),
                            f"[{mm.name}] im Modell ({mm.table}) = {_one_line(mm.expr)[:160]}\n   App: {f.src_line(f.line(s.start))[:160]}",
                            "Measure abfragen statt nachrechnen, sonst laufen App und Bericht auseinander.")

    # ---------- Abfragen zur Laufzeit verändert
    for h in tsscan.runtime_query_hits(files):
        if h.rule == "dax-replace":
            app.add("query", "warn", "QRY-REPLACE", f"Abfrage „{h.extra['query']}“ wird per Textersetzung verändert",
                    "Was tatsächlich ans Modell geht, steht nicht in der .dax-Datei.", h.file.rel, h.line, h.evidence,
                    "Werte nur über klar definierte Parameter einsetzen und escapen.")
        else:
            app.add("query", "info", "QRY-RUNTIME", "DAX wird zur Laufzeit aus Bausteinen zusammengesetzt",
                    "Statisch nur teilweise prüfbar. Werte aus Nutzereingaben müssen escaped werden (DAX-Injection).",
                    h.file.rel, h.line, h.evidence)


def apply_severity(app: AppResult, mapping: dict) -> None:
    """Schwere je Regel aus fabscan.json (severity) bzw. SEVERITY im Notebook. off entfernt die Befunde der Regel.
    Die Vorgabe bleibt in Finding.default, damit Bericht und Ampel die Änderung kennen."""
    if not mapping:
        return
    keep = []
    for f in app.findings:
        want = mapping.get(f.rule)
        if want == "off":
            continue
        if want and want != f.severity and f.severity != "ok":
            f.default, f.severity = f.default or f.severity, want
        keep.append(f)
    merged: dict[tuple, Finding] = {}
    for f in keep:                     # gleiche Befunde, die jetzt dieselbe Stufe haben, zusammenführen
        k = (f.category, f.severity, f.rule, f.title)
        if k in merged:
            merged[k].occurrences += [o for o in f.occurrences if o not in merged[k].occurrences]
        else:
            merged[k] = f
    app.findings = sorted(merged.values(),
                          key=lambda x: (SEV_ORDER[x.severity], [c for c, _ in CATEGORIES].index(x.category), x.title))


_SCALE = {"1", "2", "10", "100", "1000", "1e3", "1e6", "1e9", "1000000", "1000000000", "0.01", "0.001"}


def _real_calc(evidence: str, fields: set) -> bool:
    """Sieht die Zeile nach einer Kennzahlen-Rechnung aus und nicht nach Skalierung für die Anzeige?"""
    ev = evidence
    if re.search(r"\+=|-=|\.reduce\s*\(|\bsum[A-Z]?\w*\s*\(", ev):
        return True
    used = {x.lower() for x in re.findall(r"(?:\.|\[\s*['\"](?:[\w À-ÿ']*\[)?)([A-Za-z_]\w*)", ev) if x.lower() in fields}
    if len(used) >= 2 and re.search(r"[\w\)\]]\s*[/*]\s*[\w\(\[]|[\w\)\]]\s+-\s+[\w\(]", ev):
        return True
    nums = re.findall(r"[*/]\s*(\d[\d_.]*(?:e\d+)?)\b", ev) + re.findall(r"\b(\d[\d_.]*(?:e\d+)?)\s*[*/]", ev)
    return any(n.replace("_", "").rstrip(".").lower() not in _SCALE for n in nums)


_CTOR = re.compile(r"(?i)\bEVALUATE\s*\{")


def _table_ctor(q: dax.Query) -> list[tuple[int, str]]:
    """EVALUATE { Ausdruck }: rechnet der Tabellenkonstruktor selbst (Aggregation oder Rechenzeichen)?"""
    masked, out = dax.mask(q.text), []
    for hit in _CTOR.finditer(masked):
        start, depth, end = hit.end(), 1, len(masked)
        for i in range(start, len(masked)):
            depth += (masked[i] == "{") - (masked[i] == "}")
            if depth == 0:
                end = i
                break
        body = masked[start:end]
        funcs = {x.upper() for x in dax._FUNC.findall(body)}
        if funcs & dax.AGGREGATIONS or re.search(r"[-+*/]", dax._QREF.sub("", body)):
            out.append((start, q.text[start:end].strip()))
    return out


_BARE = re.compile(r"(?is)\bEVALUATE\s+('(?:[^']|'')+'|[A-Za-zÀ-ÿ_][\wÀ-ÿ]*)\s*(?:ORDER\s+BY\b.*)?$")


def _bare_table(q: dax.Query, m: Model) -> str:
    """Name der Tabelle, wenn die Abfrage eine ganze Modelltabelle holt (EVALUATE Sales), sonst ""."""
    hit = _BARE.search(dax.mask(q.text).strip())
    if not hit:
        return ""
    name = hit.group(1).strip("'").replace("''", "'")
    return name if m.table(name) is not None else ""


def _slash(p: str) -> str:
    """Pfade in Befunden, JSON und CSV immer mit Schrägstrichen, auch unter Windows."""
    return p.replace("\\", "/") if os.sep == "\\" else p


def _one_line(s: str) -> str:
    return re.sub(r"\s+", " ", s.strip())


def _norm(s: str) -> str:
    return re.sub(r"\s+", "", dax.mask(s)).lower()


def scan_app(app_dir: str, repo_root: str, models: list[Model], overrides: dict, visible=()) -> AppResult:
    """visible: feste Filter, die die App laut fabscan.json sichtbar anzeigt (config.VisibleFilter)."""
    name = os.path.basename(app_dir.rstrip("/"))
    rf = rayfin.load(app_dir)
    app = AppResult(name, _slash(os.path.relpath(app_dir, repo_root)), rf)
    if rf:
        app.bindings = [Binding(c) for c in rf.connectors]
    skipped: list = []
    files = tsscan.list_sources(app_dir, repo_root, skipped)
    app.files = len(files)
    queries = []
    for p in tsscan.dax_files(app_dir):
        text = tsscan.read_dax(p, repo_root)
        if text is None:
            skipped.append((os.path.relpath(p, repo_root), "nicht lesbar oder Verknüpfung nach außen"))
            continue
        queries.append(dax.parse(text, os.path.relpath(p, repo_root)))
    for f in files:
        for s, txt in tsscan.inline_queries(f):
            queries.append(dax.parse(txt, f.rel, f.line(s.start)))
    app.meta["skipped"] = skipped
    assign_queries(app, queries)
    bind_models(app, models, overrides)
    for b in app.bindings:
        m = b.model
        if m is not None and getattr(m, "folder", "") and (m.problems or not m.tables):
            b.unreadable = m  # type: ignore[attr-defined]
            if not any(t.columns or t.measures for t in m.tables.values()):
                b.model = None      # nichts Lesbares: wie „kein Modell“, Themen werden grau statt rot
    check_app(app, files, repo_root, app_dir, visible)
    for b in app.bindings:
        usage(b)
    app.findings = group(app.findings)
    app.findings.sort(key=lambda x: (SEV_ORDER[x.severity], [c for c, _ in CATEGORIES].index(x.category), x.title))
    return app


def usage(b: Binding) -> None:
    """Welche Tabellen, Spalten und Measures des Modells die Abfragen tatsächlich nutzen."""
    m = b.model
    if m is None:
        return
    for q in b.queries:
        for r in q.refs:
            if q.defined(r.table, r.name) or (r.table and r.table.lower() in q.tvars):
                continue
            if r.table:
                t = m.table(r.table)
                if t is None:
                    b.missing.add(r.table)
                    continue
                n = r.name.lower()
                slot = b.tables.setdefault(t.name, {"columns": set(), "measures": set()})
                if n in t.measures:
                    slot["measures"].add(t.measures[n].name)
                    b.measures_used.add(t.measures[n].name)
                elif n in t.columns:
                    slot["columns"].add(t.columns[n].name)
                else:
                    b.missing.add(f"{t.name}[{r.name}]")
            else:
                mm = m.measure(r.name)
                if mm:
                    b.tables.setdefault(mm.table, {"columns": set(), "measures": set()})["measures"].add(mm.name)
                    b.measures_used.add(mm.name)


def group(findings: list[Finding]) -> list[Finding]:
    """Gleiche Befunde (Bereich, Stufe, Regel, Titel) zusammenfassen; Fundstellen bleiben erhalten."""
    out: dict[tuple, Finding] = {}
    for f in findings:
        k = (f.category, f.severity, f.rule, f.title)
        if k not in out:
            out[k] = Finding(f.category, f.severity, f.rule, f.title, f.detail, _slash(f.file or ""), f.line, "", f.advice, [])
        g = out[k]
        occ = (_slash(f.file or ""), f.line, f.evidence)
        if occ not in g.occurrences:
            g.occurrences.append(occ)
    return list(out.values())


_LABEL_KEYS = {"id", "key", "title", "subtitle", "label", "name", "displayname", "caption", "tooltip", "header",
               "text", "alt", "placeholder", "group", "page", "description",
               "kpi"}   # ChartKitchen: objects.ibcsTitle.kpi ist die Titelzeile
_KEY_BEFORE = re.compile(r"""["']?([\w$\[\] .-]+?)["']?\s*:\s*$""")


def _is_label(text: str, start: int) -> bool:
    """Steht die Zeichenkette als Beschriftung da (Wert von id, title, label …, oder Anzeigename eines Felds
    wie "[actual]": "EBIT AC")? Dann ist es ein Name, keine Rechnung."""
    before = text[text.rfind("\n", 0, start) + 1:start]
    m = _KEY_BEFORE.search(before)
    if not m:
        return False
    key = m.group(1).strip()
    return key.startswith("[") or key.lower() in _LABEL_KEYS


def find_apps(root: str) -> list[str]:
    out = []
    for dirpath, dirnames, _ in os.walk(root):
        # versteckte Ordner (.git, .claude/worktrees mit Kopien des Repos, .venv) und Build-Ausgaben überspringen
        dirnames[:] = [d for d in dirnames if not d.startswith(".") and d not in ("node_modules", "dist", "build", "fixtures")]
        if os.path.exists(os.path.join(dirpath, "rayfin", "rayfin.yml")):
            out.append(dirpath)
            dirnames[:] = []
    return sorted(out)
