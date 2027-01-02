"""fabscan – Governance-Prüfung für Fabric Apps.

  fabscan [PFAD]                         Apps im Repo prüfen (Standard: aktueller Ordner)
  fabscan --scan-result S --query-log L  Tenant prüfen (Admin-Scanner-API + Abfrage-Logs)
  fabscan fetch [-w WORKSPACE]           Tenant direkt prüfen (Anmeldung über az login oder Service Principal)
  fabscan notebook [-o DATEI]            Fabric-Notebook für den Tenant-Scan schreiben
  fabscan skill [--ziel ORDNER | --zip DATEI]   Skill für Claude installieren oder als ZIP packen

Jeder Prüflauf schreibt einen Ordner (Standard: fabscan-bericht/) mit
bericht.html, zusammenfassung.md, befunde.json und befunde.csv.
Exit-Code: 0 = unter der Schwelle (--fail-on) · 1 = Befunde ab Schwelle · 2 = Aufruf- oder Dateifehler, oder
nichts geprüft · 3 = interner Fehler.
"""
from __future__ import annotations

import argparse
import json
import os
import sys

from . import (__version__, ausnahmen, checks, config, export, fetch, herkunft, querylog, report, scanapi, tenant, tmdl,
               verlauf)


UNCHECKED_HELP = ("Exit-Code 1 auch, wenn ein Thema nicht prüfbar war (graues ? in der Ampel, z. B. Modell nicht "
                  "gefunden oder Datei nicht lesbar); Exit-Code 2, wenn gar nichts geprüft wurde")


def _scan_parser(prog: str) -> argparse.ArgumentParser:
    ap = argparse.ArgumentParser(prog=prog, description="Governance-Prüfung für Fabric Apps (Rayfin) und den Fabric-Tenant.",
                                 epilog="Weitere Befehle: fabscan fetch · fabscan notebook · fabscan skill")
    ap.add_argument("repo", nargs="?", default=None, help="Repository mit Apps (rayfin/rayfin.yml) und *.SemanticModel-Ordnern; "
                                                          "Standard: aktueller Ordner, außer im reinen Tenant-Modus")
    ap.add_argument("-o", "--out", default="fabscan-bericht", help="Ausgabeordner (Standard: fabscan-bericht)")
    ap.add_argument("--title", default="", help="Titel des Berichts")
    ap.add_argument("--app", action="append", default=[], help="nur diese App(s) prüfen (Ordnername)")
    ap.add_argument("--models", action="append", default=[], help="weitere Ordner mit *.SemanticModel")
    ap.add_argument("--config", help="fabscan.json (Standard: <repo>/fabscan.json); dazu liest fabscan je App "
                                     "<App-Ordner>/fabscan.json, deren Werte für diese App vorgehen")
    ap.add_argument("--scan-result", action="append", default=[], help="Antwort der Admin-Scanner-API (JSON)")
    ap.add_argument("--query-log", action="append", default=[], help="Export der SemanticModelLogs (CSV/JSON/JSONL)")
    ap.add_argument("--include-reports", action="store_true", help="auch Abfragen aus Power-BI-Berichten prüfen")
    ap.add_argument("--fail-on", choices=["fail", "warn", "never"], default="never",
                    help="ab welcher Stufe der Exit-Code 1 ist (für CI: fail)")
    ap.add_argument("--fail-on-unchecked", dest="fail_unchecked", action="store_true", help=UNCHECKED_HELP)
    ap.add_argument("--ausnahmen", "--exceptions", dest="ausnahmen", default="",
                    help=f"Ausnahmen-Datei (JSON) mit begründet akzeptierten Befunden; Standard: {ausnahmen.FILE_NAME} "
                         "im Repo bzw. im aktuellen Ordner")
    ap.add_argument("--vorlauf", default="", help="befunde.json (oder Ordner) eines früheren Laufs für den Trend; "
                                                   "Standard: befunde.json im Ausgabeordner, falls vorhanden")
    ap.add_argument("--kein-vorlauf", dest="kein_vorlauf", action="store_true",
                    help="ohne Trend und ohne verlauf.json")
    ap.add_argument("--klarnamen", action="store_true",
                    help="Nutzerkennungen im Klartext (Standard: Pseudonym, App-IDs bleiben)")
    ap.add_argument("--herkunft", action="store_true",
                    help="Herkunft hinter der Lakehouse-Tabelle nachladen: Dataflows und Shortcuts per Fabric-API "
                         "(nur lesend, Anmeldung wie bei fetch). Ohne den Schalter keine API-Aufrufe")
    ap.add_argument("--tenant", help="Tenant-ID für --herkunft (sonst AZURE_TENANT_ID bzw. aus dem Token)")
    ap.add_argument("--html", help=argparse.SUPPRESS)   # Altaufrufe: einzelne Dateien
    ap.add_argument("--json", help=argparse.SUPPRESS)
    ap.add_argument("-q", "--quiet", action="store_true", help="nur Pfade ausgeben")
    ap.add_argument("--version", action="version", version=f"fabscan {__version__}")
    return ap


def cmd_scan(argv) -> int:
    ap = _scan_parser("fabscan")
    a = ap.parse_args(argv)
    tenant_only = bool(a.query_log or a.scan_result) and a.repo is None
    root = "" if tenant_only else os.path.abspath(a.repo or ".")
    if root and not os.path.isdir(root):
        print(f"Kein Ordner: {root}", file=sys.stderr)
        return 2
    # Ausdrücklich angegebene Pfade müssen existieren (seit dem UX-Review 12/2026; vorher lief der Scan still ohne sie)
    if a.config and not os.path.isfile(a.config):
        print(f"Konfiguration nicht gefunden: {a.config}", file=sys.stderr)
        return 2
    extra_models = [m if os.path.isabs(m) else os.path.join(root or ".", m) for m in a.models]
    missing = [m for m, p in zip(a.models, extra_models) if not os.path.exists(p)]
    if missing:
        print(f"--models nicht gefunden: {', '.join(missing)}", file=sys.stderr)
        return 2
    cfg_path = a.config or (os.path.join(root, config.FILE_NAME) if root else "")
    try:
        cfg = config.load(cfg_path, root or ".") if cfg_path and os.path.exists(cfg_path) else config.Config()
    except ValueError as err:
        print(f"Konfiguration: {err}", file=sys.stderr)
        return 2

    models = tmdl.find_models(root) if root else []
    for extra in extra_models:
        models += tmdl.find_models(extra)
    for extra in cfg.models:
        models += tmdl.find_models(extra)
    models = _unique_models(models)
    for sr in a.scan_result:
        models += scanapi.load_scan(sr)

    apps, tenant_info, app_sev = [], None, {}
    git_prefix = report.repo_meta(root).get("prefix", "") if root else ""
    if root:
        app_dirs = checks.find_apps(root)
        if a.app:
            app_dirs = [d for d in app_dirs if os.path.basename(d) in a.app]
        if not app_dirs and not a.query_log:
            print(f"Keine Fabric App gefunden (rayfin/rayfin.yml) unter {root}.\n"
                  "Für den Tenant: fabscan --scan-result scan.json --query-log logs.csv, "
                  "oder das Notebook erzeugen: fabscan notebook", file=sys.stderr)
            return 2
        for d in app_dirs:
            try:
                app_cfg, app_models = _app_config(d, cfg, cfg_path, models)
            except ValueError as err:
                print(f"Konfiguration: {err}", file=sys.stderr)
                return 2
            apps.append(checks.scan_app(d, root, app_models, app_cfg.connectors, app_cfg.visible_filters))
            apps[-1].meta["git_prefix"] = git_prefix
            app_sev[apps[-1].name] = app_cfg.severity
    for w in cfg.warnings:
        print(f"Hinweis {w}", file=sys.stderr)
    if a.query_log or (a.scan_result and not apps):
        entries = []
        for ql in a.query_log:
            entries += querylog.load_log(ql)
        log_apps = tenant.scan_tenant(models, querylog.clients(entries, include_reports=a.include_reports), a.klarnamen)
        apps += log_apps

    try:
        cat = _catalog(a, online=fetch.Fetcher(fetch.Auth(a.tenant), admin=False) if a.herkunft else None)
    except fetch.FetchError as err:
        print(f"Herkunft: {err}", file=sys.stderr)
        return 2
    her = herkunft.pruefen(apps, cat, a.klarnamen)
    herkunft.pseudonymize(apps, a.klarnamen)
    for n in cat.notes:
        print(f"Hinweis {n}", file=sys.stderr)
    settings = _severity(apps, cfg.severity, app_sev)
    if a.query_log or (a.scan_result and not [x for x in apps if x.origin == "repo"]):
        tenant_info = {"models": tenant.model_rows(models, [x for x in apps if x.origin == "log"]), "scope": "Tenant"}
    try:
        extra = {"ausnahmen": _apply_ausnahmen(apps, a.ausnahmen, root, os.getcwd()), "herkunft": her,
                 "settings": settings, "klarnamen": a.klarnamen}
    except ValueError as err:
        print(err, file=sys.stderr)
        return 2
    if tenant_info:
        extra["coverage"] = tenant.coverage(models, apps, include_reports=a.include_reports, notes=cat.notes)
    scope = os.path.basename(root) if root else "Tenant"
    try:
        prev = _previous(a.vorlauf, a.out, a.kein_vorlauf)
    except ValueError as err:
        print(err, file=sys.stderr)
        return 2
    paths = export.write_run(apps, a.out, root, a.title, tenant_info, scope, extra, previous=prev,
                             history_path=None if a.kein_vorlauf else os.path.join(a.out, verlauf.HISTORY_FILE))
    if a.html:
        with open(a.html, "w", encoding="utf-8") as fh:
            fh.write(report.to_html(apps, root, a.title, tenant_info, extra))
    if a.json:
        with open(a.json, "w", encoding="utf-8") as fh:
            fh.write(report.to_json(apps, root))
    if not a.quiet:
        print(report.to_text(apps) if apps else "Nichts geprüft: keine Apps oder Clients mit Abfragen gefunden.")
        with open(paths["json"], encoding="utf-8") as fh:
            line = verlauf.trend_line(json.load(fh).get("trend"))
        if line:
            print("\n" + report.one_line(line, 600))
        print(f"\nBericht:          {paths['html']}\nZusammenfassung:  {paths['md']}\n"
              f"Daten:            {paths['json']} · {paths['csv']}")
    else:
        print(paths["html"])
    _report_ausnahmen(extra["ausnahmen"])
    return _fail_code(apps, a.fail_on, a.fail_unchecked)


def _catalog(a, tenant_id: str = "", online=None) -> herkunft.Catalog:
    """Katalog für die Herkunft. Ohne online (Vorgabe) keine API-Aufrufe; mit einem Fetcher lädt er Workspaces entlang
    der gefundenen Kanten nach (Dataflows, Shortcuts). Die Tenant-ID dient der Prüfung der Fabric-SQL-Hostnamen."""
    cat = herkunft.Catalog(tenant=tenant_id or getattr(a, "tenant", "") or os.environ.get("AZURE_TENANT_ID", ""))
    if online is not None:
        cat.tenant = cat.tenant or online.tenant_id()
        cat.loader = fetch.herkunft_loader(online)
    return cat


def _severity(apps, root: dict, per_app: dict | None = None) -> dict:
    """Schwere aus fabscan.json anwenden (je App die zusammengeführte Einstellung). Rückgabe: settings für Bericht
    und befunde.json, nur die Abweichungen von der Vorgabe."""
    per_app = per_app or {}
    for x in apps:
        checks.apply_severity(x, per_app.get(x.name, root) if x.origin == "repo" else root)
    out = {"severity": dict(sorted((root or {}).items()))}
    extra = {n: m for n, m in per_app.items() if m and m != root}
    if extra:
        out["severity_apps"] = extra
    return out if out["severity"] or extra else {}


def _previous(path: str, out_dir: str, off: bool) -> dict | None:
    """Vorlauf für den Trend: ausdrücklich angegeben (muss lesbar sein) oder befunde.json im Ausgabeordner."""
    if off:
        return None
    if path:
        if not os.path.exists(path):
            raise ValueError(f"Vorlauf nicht gefunden: {path}")
        return verlauf.load_previous(path)
    try:
        return verlauf.load_previous(out_dir)
    except ValueError as err:
        print(f"Hinweis: {err}; Lauf ohne Trend.", file=sys.stderr)
        return None


def _unique_models(models: list) -> list:
    """Gleicher *.SemanticModel-Ordner über mehrere Wege gefunden: nur einmal."""
    seen, out = set(), []
    for m in models:
        key = os.path.normcase(m.folder) if getattr(m, "folder", "") else None
        if key and key in seen:
            continue
        if key:
            seen.add(key)
        out.append(m)
    return out


def _app_config(app_dir: str, root_cfg, root_cfg_path: str, models: list):
    """fabscan.json im App-Ordner: Pfade ab dem App-Ordner, Werte gehen der Wurzel vor. Modelle der App zuerst."""
    path = os.path.join(app_dir, config.FILE_NAME)
    if not os.path.exists(path) or (root_cfg_path and os.path.abspath(path) == os.path.abspath(root_cfg_path)):
        return root_cfg, models
    app_cfg = config.load(path, app_dir)
    for w in app_cfg.warnings:
        print(f"Hinweis {w}", file=sys.stderr)
    own = []
    for p in app_cfg.models:
        own += tmdl.find_models(p)
    if app_cfg.models and not own:
        print(f"Hinweis {path}: unter models kein *.SemanticModel-Ordner gefunden", file=sys.stderr)
    own = _unique_models(own)
    folders = {os.path.normcase(m.folder) for m in own if m.folder}
    rest = [m for m in models if not (m.folder and os.path.normcase(m.folder) in folders)]
    return config.merge(root_cfg, app_cfg), own + rest


def _apply_ausnahmen(apps, path: str, *folders: str) -> dict:
    """Setzt Befund-IDs, nimmt akzeptierte Befunde aus der Wertung. Wirft ValueError bei kaputter Datei."""
    if path and not os.path.exists(path):
        raise ValueError(f"Ausnahmen-Datei nicht gefunden: {path}")
    path = path or ausnahmen.default_path(*folders)
    try:
        rules, warns = ausnahmen.load(path)
    except (OSError, ValueError) as err:
        raise ValueError(f"Ausnahmen-Datei {path} nicht lesbar: {err}") from None
    info = ausnahmen.apply(apps, rules)
    info.update({"datei": config.short_path(path, *folders), "warnungen": warns})
    for w in warns:
        print(f"Hinweis Ausnahmen: {w}", file=sys.stderr)
    return info


def _report_ausnahmen(info: dict) -> None:
    """Nach dem Lauf: abgelaufene und wirkungslose Ausnahmen als eine Zeile auf stderr (auch mit -q)."""
    line = ausnahmen.summary_line(info)
    if line:
        print(line, file=sys.stderr)


def _fail_code(apps, fail_on: str, unchecked: bool = False) -> int:
    """0 unter der Schwelle, 1 Befunde ab der Schwelle (oder mit --fail-on-unchecked ein nicht prüfbares Thema),
    2 wenn nichts geprüft wurde und der Lauf als Tor dient (--fail-on fail|warn oder --fail-on-unchecked)."""
    if fail_on == "never" and not unchecked:
        return 0
    if not apps:
        print("Nichts geprüft: keine Apps oder Clients mit Abfragen gefunden. Das ist kein bestandener Lauf.",
              file=sys.stderr)
        return 2
    worst = min((checks.SEV_ORDER[f.severity] for x in apps for f in x.findings), default=9)
    if fail_on != "never" and worst <= checks.SEV_ORDER[fail_on]:
        return 1
    if unchecked:
        from . import themen
        grey = [(x.name, themen.unchecked(x)) for x in apps]
        grey = [(n, t) for n, t in grey if t]
        if grey:
            labels = {k: lbl for k, lbl, _ in themen.THEMES}
            print("Nicht prüfbar (--fail-on-unchecked): "
                  + "; ".join(f"{n}: {', '.join(labels[k] for k in t)}" for n, t in grey), file=sys.stderr)
            return 1
    return 0


def cmd_fetch(argv, fetcher=None) -> int:
    ap = argparse.ArgumentParser(prog="fabscan fetch",
                                 description="Tenant direkt prüfen: Modelle über die Admin-Scanner-API, tatsächlich "
                                             "ausgeführte Abfragen aus dem Workspace Monitoring. Nur Lesezugriffe.")
    ap.add_argument("-w", "--workspace", action="append", default=[],
                    help="Workspace-Name oder -ID (mehrfach möglich); ohne Angabe alle aktiven Workspaces")
    ap.add_argument("--monitoring", action="append", default=[], metavar="URI=DATENBANK",
                    help="Monitoring-KQL-Datenbank; ohne Angabe sucht fabscan sie in den Workspaces")
    ap.add_argument("--days", type=int, default=14, help="Zeitraum der Abfragen in Tagen (Standard 14)")
    ap.add_argument("--include-reports", action="store_true", help="auch Abfragen aus Power-BI-Berichten prüfen")
    ap.add_argument("--tenant", help="Tenant-ID (sonst AZURE_TENANT_ID bzw. der aktuelle az-Kontext)")
    ap.add_argument("--log-table", default="SemanticModelLogs")
    ap.add_argument("-o", "--out", default="fabscan-tenant", help="Ausgabeordner (Standard: fabscan-tenant)")
    ap.add_argument("--title", default="")
    ap.add_argument("--fail-on", choices=["fail", "warn", "never"], default="never")
    ap.add_argument("--fail-on-unchecked", dest="fail_unchecked", action="store_true", help=UNCHECKED_HELP)
    ap.add_argument("--ausnahmen", "--exceptions", dest="ausnahmen", default="",
                    help=f"Ausnahmen-Datei (JSON); Standard: {ausnahmen.FILE_NAME} im aktuellen Ordner")
    ap.add_argument("--vorlauf", default="", help="befunde.json (oder Ordner) eines früheren Laufs für den Trend; "
                                                   "Standard: befunde.json im Ausgabeordner, falls vorhanden")
    ap.add_argument("--kein-vorlauf", dest="kein_vorlauf", action="store_true",
                    help="ohne Trend und ohne verlauf.json")
    ap.add_argument("--klarnamen", action="store_true",
                    help="Nutzerkennungen im Klartext (Standard: Pseudonym, App-IDs bleiben)")
    ap.add_argument("--rohdaten", action="store_true",
                    help="Modelle und Abfragen im Wortlaut unter rohdaten/ im Ausgabeordner speichern (Standard: nicht)")
    ap.add_argument("--config", help=f"{config.FILE_NAME} mit severity (Standard: {config.FILE_NAME} im aktuellen Ordner)")
    ap.add_argument("--herkunft-offline", dest="herkunft_offline", action="store_true",
                    help="Herkunft nur aus den Modellen, ohne Dataflows und Shortcuts nachzuladen")
    ap.add_argument("--ohne-admin", "--no-admin", dest="no_admin", action="store_true",
                    help="Admin-API überspringen: nur Workspaces mit eigenem Zugriff, Modelle per getDefinition. "
                         "Ohne den Schalter wechselt fetch bei 401/403 der Admin-API von selbst in diesen Modus.")
    a = ap.parse_args(argv)
    if a.config and not os.path.isfile(a.config):
        print(f"Konfiguration nicht gefunden: {a.config}", file=sys.stderr)
        return 2
    cfg_path = a.config or (config.FILE_NAME if os.path.exists(config.FILE_NAME) else "")
    try:
        cfg = config.load(cfg_path, os.path.dirname(os.path.abspath(cfg_path))) if cfg_path else config.Config()
    except ValueError as err:
        print(f"Konfiguration: {err}", file=sys.stderr)
        return 2
    for w in cfg.warnings:
        print(f"Hinweis {w}", file=sys.stderr)
    f = fetcher or fetch.Fetcher(fetch.Auth(a.tenant), admin=False if a.no_admin else None)
    if fetcher is not None and a.no_admin:
        f.admin, f.mode = False, "workspace"
    raw = os.path.join(a.out, "rohdaten")
    try:
        print("1 · Workspaces")
        ids = f.workspaces(a.workspace)
        print(f"2 · Modelle ({f.source})")
        results = f.scan(ids)
        if a.rohdaten:
            os.makedirs(raw, exist_ok=True)
            with open(os.path.join(raw, "scan.json"), "w", encoding="utf-8") as fh:
                json.dump(results, fh, ensure_ascii=False, default=str)
        models = scanapi.load_scan(results)
        print(f"  {len(models)} Semantikmodelle, {sum(m.measure_count for m in models)} Measures")
        if models and not any(m.tables for m in models) and f.mode == "admin":
            print("  Achtung: keine Tabellen im Scan. Tenant-Einstellungen für detaillierte Metadaten und "
                  "DAX-Ausdrücke prüfen.")
        print("3 · Abfragen (Workspace Monitoring)")
        mons = [tuple(m.split("=", 1)) for m in a.monitoring if "=" in m] or f.find_monitoring(ids)
        rows, counts = f.logs_all(mons, a.days, a.include_reports, a.log_table)
        for label, n in counts:
            print(f"  {label}: {n} verschiedene Abfragen")
        if a.rohdaten:
            with open(os.path.join(raw, "abfragen.json"), "w", encoding="utf-8") as fh:
                # wie der Bericht: Nutzerkennungen nur als Pseudonym, Klartext allein mit --klarnamen
                json.dump(querylog.pseudonymize_rows(rows, a.klarnamen), fh, ensure_ascii=False, default=str)
    except fetch.FetchError as e:
        print(f"\nAbbruch: {e}", file=sys.stderr)
        return 2
    entries = querylog.load_log(rows)
    log_apps = tenant.scan_tenant(models, querylog.clients(entries, include_reports=a.include_reports), a.klarnamen)
    cat = _catalog(a, f.tenant_id(), online=None if a.herkunft_offline else f)
    her = herkunft.pruefen(log_apps, cat, a.klarnamen)
    herkunft.pseudonymize(log_apps, a.klarnamen)
    f.notes += [n for n in cat.notes if n not in f.notes]
    settings = _severity(log_apps, cfg.severity)
    scope = "Tenant" if f.mode == "admin" else "Workspaces"
    title = a.title or ("Tenant-Prüfbericht Fabric Apps" if f.mode == "admin"
                        else "Prüfbericht Fabric Apps (Workspaces mit eigenem Zugriff)")
    info = {"models": tenant.model_rows(models, log_apps), "scope": scope}
    try:
        extra = {"ausnahmen": _apply_ausnahmen(log_apps, a.ausnahmen, os.getcwd()), "herkunft": her,
                 "settings": settings, "klarnamen": a.klarnamen}
    except ValueError as err:
        print(err, file=sys.stderr)
        return 2
    wanted = {w.lower() for w in ids}
    extra["coverage"] = tenant.coverage(
        models, log_apps, workspaces=len(ids),
        workspaces_monitoring=None if a.monitoring else len(f.monitored_ws & wanted),
        days=a.days, include_reports=a.include_reports, notes=f.notes)
    try:
        prev = _previous(a.vorlauf, a.out, a.kein_vorlauf)
    except ValueError as err:
        print(err, file=sys.stderr)
        return 2
    paths = export.write_run(log_apps, a.out, "", title, info, scope=scope, extra=extra, previous=prev,
                             history_path=None if a.kein_vorlauf else os.path.join(a.out, verlauf.HISTORY_FILE))
    print("4 · Bericht\n")
    print(report.to_text(log_apps) if log_apps else "Nichts geprüft: keine Clients mit Abfragen im Zeitraum (nur Modell-Übersicht). "
          "Das ist kein Ergebnis „alles in Ordnung“.")
    for n in f.notes:
        print(f"\nHinweis: {n}")
    saved = (f"{raw} (Modelle und Abfragen im Wortlaut, nicht mit dem Bericht weitergeben)" if a.rohdaten
             else "nicht gespeichert (mit --rohdaten)")
    print(f"\nBericht:          {paths['html']}\nZusammenfassung:  {paths['md']}\n"
          f"Daten:            {paths['json']} · {paths['csv']}\n"
          f"Rohdaten:         {saved}\n"
          f"Angemeldet über:  {f.auth.method or '–'}")
    if not a.rohdaten and os.path.isdir(raw) and os.listdir(raw):
        print(f"Hinweis: In {raw} liegen noch Modelle und Abfragetexte aus einem früheren Lauf. fabscan löscht sie nicht; "
              "wer sie nicht mehr braucht, entfernt den Ordner von Hand.", file=sys.stderr)
    _report_ausnahmen(extra["ausnahmen"])
    return _fail_code(log_apps, a.fail_on, a.fail_unchecked)


def cmd_notebook(argv) -> int:
    ap = argparse.ArgumentParser(prog="fabscan notebook", description="Fabric-Notebook für den Tenant-Scan schreiben.")
    ap.add_argument("-o", "--out", default="fabscan_tenant.ipynb")
    a = ap.parse_args(argv)
    from . import notebook
    path = notebook.build(a.out)
    print(f"{path}\nIn einen Fabric-Workspace importieren, Lakehouse anhängen, Parameter ausfüllen, alle ausführen.")
    return 0


def cmd_skill(argv) -> int:
    ap = argparse.ArgumentParser(prog="fabscan skill", description="Skill für Claude installieren oder als ZIP packen.")
    ap.add_argument("--ziel", help="Zielordner (Standard: ~/.claude/skills/fabscan)")
    ap.add_argument("--zip", help="ZIP für claude.ai schreiben (Einstellungen → Skills → hochladen)")
    a = ap.parse_args(argv)
    from . import skill
    if a.zip:
        print(skill.write_zip(a.zip))
        print("In claude.ai unter Einstellungen → Fähigkeiten/Skills hochladen.")
    else:
        target = a.ziel or os.path.join(os.path.expanduser("~"), ".claude", "skills", "fabscan")
        try:
            print(skill.install(target))
        except ValueError as err:
            print(err, file=sys.stderr)
            return 2
        print("Fertig. In Claude Code einfach fragen: „Prüf meine Fabric Apps“ oder /fabscan.")
    return 0


def utf8_output() -> None:
    """Ausgabe als UTF-8, damit ✓, ✗ und Umlaute auch unter Git Bash/Windows (cp1252) nicht abstürzen."""
    for stream in (sys.stdout, sys.stderr):
        enc = (getattr(stream, "encoding", "") or "").lower().replace("-", "")
        if enc != "utf8" and hasattr(stream, "reconfigure"):
            try:
                stream.reconfigure(encoding="utf-8", errors="replace")
            except (ValueError, OSError):
                pass


def main(argv=None) -> int:
    """Exit-Codes: 0 unter der Schwelle · 1 Befunde ab Schwelle · 2 Aufruf- oder Dateifehler, nichts geprüft ·
    3 interner Fehler. Ein Absturz darf nie wie „Befunde ab Schwelle“ aussehen."""
    utf8_output()
    argv = list(sys.argv[1:] if argv is None else argv)
    try:
        return _dispatch(argv)
    except (OSError, UnicodeError, json.JSONDecodeError) as err:
        if os.environ.get("FABSCAN_DEBUG"):
            raise
        name = getattr(err, "filename", None)
        print(f"Abbruch: {name + ': ' if name else ''}{getattr(err, 'strerror', None) or err} "
              "(Datei oder Ordner nicht lesbar oder nicht beschreibbar).", file=sys.stderr)
        return 2
    except ValueError as err:
        if os.environ.get("FABSCAN_DEBUG"):
            raise
        print(f"Abbruch: {err}", file=sys.stderr)
        return 2
    except Exception as err:            # noqa: BLE001  letzter Fänger, damit CI Absturz und Befund unterscheidet
        if os.environ.get("FABSCAN_DEBUG"):
            raise
        print(f"Interner Fehler in fabscan ({type(err).__name__}: {err}). Bitte melden; mit FABSCAN_DEBUG=1 erscheint "
              "die volle Fehlerspur.", file=sys.stderr)
        return 3


def _dispatch(argv) -> int:
    if argv and argv[0] == "fetch":
        return cmd_fetch(argv[1:])
    if argv and argv[0] == "notebook":
        return cmd_notebook(argv[1:])
    if argv and argv[0] == "skill":
        return cmd_skill(argv[1:])
    if argv and argv[0] == "scan":
        argv = argv[1:]
    return cmd_scan(argv)


if __name__ == "__main__":
    sys.exit(main())
