"""Prüfbericht als HTML (eigenständig, ohne externe Ressourcen), JSON und Text."""
from __future__ import annotations

import datetime as _dt
import html
import json
import os
import re
import subprocess
from urllib.parse import quote

from . import __version__, ausnahmen, herkunft, themen, verlauf
from .checks import CATEGORIES, SEV_ORDER, AppResult
from .texts import OVERALL_LABEL, OVERALL_ORDER, RULES

SYM = {"fail": "✗", "warn": "⚠", "info": "ℹ", "ok": "✓"}
SEV_LABEL = {"fail": "kritisch", "warn": "prüfen", "info": "Hinweis", "ok": "in Ordnung"}


def repo_meta(root: str) -> dict:
    def git(*a):
        try:
            return subprocess.run(["git", "-C", root, *a], capture_output=True, text=True, timeout=20).stdout.strip()
        except (OSError, subprocess.SubprocessError):
            return ""
    remote = git("remote", "get-url", "origin")
    m = re.search(r"github\.com[:/](.+?)(?:\.git)?$", remote)
    return {"remote": f"https://github.com/{m.group(1)}" if m else "", "sha": git("rev-parse", "HEAD"),
            "branch": git("rev-parse", "--abbrev-ref", "HEAD"), "slug": m.group(1) if m else "",
            # Pfad des geprüften Ordners ab der Git-Wurzel ("" an der Wurzel oder ohne Git), für Links und Befund-IDs
            "prefix": git("rev-parse", "--show-prefix") if root else ""}


def _slash(path: str) -> str:
    """Pfad mit Schrägstrichen, wie GitHub und Leser ihn erwarten (os.path.relpath liefert unter Windows Rückstriche)."""
    return (path or "").replace("\\", "/")


def _link(meta: dict, path: str, line: int) -> str:
    if not meta.get("remote") or not meta.get("sha") or not path:
        return ""
    return f"{meta['remote']}/blob/{meta['sha']}/{quote(_slash(meta.get('prefix') or '') + _slash(path))}" + (f"#L{line}" if line else "")


def to_json(apps: list[AppResult], root: str) -> str:
    meta = repo_meta(root)
    out = {"scanner": f"dwg-fabric-app-scanner {__version__}", "repo": meta, "created": _dt.datetime.now().isoformat(timespec="seconds"),
           "apps": []}
    for a in apps:
        out["apps"].append({
            "name": a.name, "path": a.path, "status": a.status(),
            "categories": {c: a.status(c) for c, _ in CATEGORIES},
            "connectors": [{"name": b.connector.name, "type": b.connector.type, "auth": b.connector.auth,
                            "model": b.model.name if b.model else None, "match": b.method,
                            "coverage": list(b.coverage), "queries": len(b.queries)} for b in a.bindings],
            "findings": [{"id": f.id, "exception_id": ausnahmen.exception_id(f), "status": f.status, "category": f.category, "severity": f.severity,
                          "rule": f.rule, "title": f.title, "detail": f.detail, "advice": f.advice,
                          "exception": f.exception,
                          "occurrences": [{"file": o[0], "line": o[1], "evidence": o[2]} for o in f.occurrences]}
                         for f in a.findings + a.accepted],
        })
    return json.dumps(out, ensure_ascii=False, indent=2)


def one_line(text, limit: int = 200) -> str:
    """Fremder Text für die Konsole: eine Zeile, ohne Steuerzeichen (auch ESC), gekürzt."""
    s = " ".join(re.sub(r"[\x00-\x1f\x7f\u2028\u2029]", " ", str(text or "")).split())
    return s if len(s) <= limit else s[: limit - 1] + "…"


def to_text(apps: list[AppResult]) -> str:
    """Ampel je Thema als Textzeilen (Konsole): ✗ kritisch, ⚠ prüfen, ✓ unauffällig, ? nicht prüfbar."""
    names = {id(a): one_line(a.name, 60) for a in apps}       # Namen aus dem Repo: eine Zeile, ohne Steuerzeichen
    w = max([len(n) for n in names.values()] + [4])
    head = "App".ljust(w) + "  " + "  ".join(f"{lbl[:16]:<16}" for _, lbl, _ in themen.THEMES)
    rows = [head, "-" * len(head)]
    for a in apps:
        ts = themen.theme_status(a)
        rows.append(names[id(a)].ljust(w) + "  " + "  ".join(
            f"{themen.STATE_SYM[ts[k][0]]} {themen.STATE_SHORT[ts[k][0]]:<14}" for k, _, _ in themen.THEMES))
    return "\n".join(rows)


CSS = """
:root{--bg:#FAFAF7;--card:#fff;--ink:#0F1E2E;--text:#26364A;--soft:#475569;--mute:#6B7686;--line:#E4E2DA;--sand:#F4F1E8;
--accent:#C25A2D;--teal:#0E8585;--fail:#B3282D;--warn:#B7791F;--info:#3B6FB5;--ok:#1E8F6E;--code:#F6F4EE}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#14181D;--card:#1B2027;--ink:#EEF1F4;--text:#D3D9E0;--soft:#AEB7C2;
--mute:#8A94A1;--line:#2C333C;--sand:#20262E;--code:#11161B;--fail:#F07075;--warn:#E3A84A;--info:#7FA8E6;--ok:#4CC29B;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#14181D;--card:#1B2027;--ink:#EEF1F4;--text:#D3D9E0;--soft:#AEB7C2;--mute:#8A94A1;--line:#2C333C;--sand:#20262E;
--code:#11161B;--fail:#F07075;--warn:#E3A84A;--info:#7FA8E6;--ok:#4CC29B;color-scheme:dark}
*{box-sizing:border-box}html,body{background:var(--bg)}
body{margin:0;font-family:"Segoe UI Variable Text","Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif;color:var(--text);font-size:15px;line-height:1.55}
.wrap{max-width:1180px;margin:0 auto;padding-block:32px 80px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
h1{font-size:34px;line-height:1.1;letter-spacing:-.02em;color:var(--ink);margin:6px 0 8px;font-weight:750}
h2{font-size:22px;color:var(--ink);margin:40px 0 12px;font-weight:700;border-bottom:2px solid var(--accent);padding-bottom:6px}
h3{font-size:16px;color:var(--ink);margin:18px 0 8px;font-weight:650}
.eyebrow,.mono,code,pre{font-family:"Cascadia Mono",Consolas,"JetBrains Mono",ui-monospace,monospace}
.eyebrow{font-size:11.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--accent)}
.lead{color:var(--soft);max-width:80ch;margin:0 0 6px}
.count{font-size:17px;color:var(--ink);max-width:80ch;margin:4px 0 12px;font-weight:600}.count span{display:block;font-size:14px;font-weight:500;color:var(--soft);margin-top:2px}
.meta{font-size:12.5px;color:var(--mute)}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:22px 0}
.kpi{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px}
.kpi b{display:block;font-size:26px;color:var(--ink);line-height:1.1}.kpi span{font-size:12.5px;color:var(--mute)}
.cov{margin:0 0 8px 18px;color:var(--soft)}.cov li{margin:3px 0}
.tbl{width:100%;border-collapse:collapse;background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden}
.tbl th,.tbl td{padding:9px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
.tbl th{font-size:12px;letter-spacing:.04em;color:var(--soft);background:var(--sand);font-weight:650}
.tbl td.c{text-align:center;white-space:nowrap}.tbl a{color:var(--ink);font-weight:600;text-decoration:none}
.scroll{overflow-x:auto}
.s{display:inline-flex;align-items:center;gap:5px;font-weight:700}
.s.fail{color:var(--fail)}.s.warn{color:var(--warn)}.s.info{color:var(--info)}.s.ok{color:var(--ok)}.s.grey{color:var(--mute)}
.th th:not(:first-child){text-align:center}.th td.c{font-size:17px;white-space:normal;width:16%}.th .why{display:block;font-size:11.5px;font-weight:500;color:var(--mute);max-width:26ch;margin:2px auto 0;line-height:1.3}
.acts td{font-size:13.5px}.acts td small{display:block;color:var(--soft);margin-top:2px}
.trend{font-size:15px;color:var(--ink);margin:6px 0 10px}.hist th:not(:first-child){text-align:center}
.pill{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;border-radius:99px;padding:2px 9px;
border:1.5px solid currentColor;white-space:nowrap}
.pill.fail{color:var(--fail)}.pill.warn{color:var(--warn)}.pill.info{color:var(--info)}.pill.ok{color:var(--ok)}.pill.grey{color:var(--mute)}
.app{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 20px;margin:18px 0}
.app header{display:flex;flex-wrap:wrap;align-items:baseline;gap:10px 14px}
.app header h2{border:0;margin:0;padding:0;font-size:21px}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 4px}
.chip{font-size:12.5px;border:1px solid var(--line);background:var(--sand);border-radius:99px;padding:3px 10px;color:var(--soft)}
.chip b{color:var(--ink);font-weight:650}
details{border-top:1px solid var(--line)}details:first-of-type{border-top:0}
summary{cursor:pointer;list-style:none;display:flex;gap:10px;align-items:baseline;padding:9px 2px}
summary::-webkit-details-marker{display:none}
summary .t{color:var(--ink);font-weight:600;flex:1}summary .n{font-size:12.5px;color:var(--mute);white-space:nowrap}
.body{padding:0 2px 12px 2px}
.body p{margin:4px 0;color:var(--soft);max-width:95ch}.body .adv{color:var(--text)}.body .adv b{color:var(--teal)}
.occ{margin:8px 0 0;padding:0;list-style:none}
.occ li{margin:6px 0}.occ .loc{font-size:12.5px}.occ .loc a{color:var(--teal)}
pre{background:var(--code);border:1px solid var(--line);border-radius:8px;padding:8px 10px;margin:4px 0 0;font-size:12.5px;line-height:1.45;
white-space:pre-wrap;word-break:break-word;color:var(--text)}
.cat{margin-top:14px}.cat>h3{display:flex;gap:8px;align-items:center}
.note{background:var(--sand);border:1px solid var(--line);border-left:4px solid var(--accent);border-radius:10px;padding:12px 16px;color:var(--soft)}
.legend{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}
.legend div{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;font-size:13.5px;color:var(--soft)}
.legend b{color:var(--ink);display:block;margin-bottom:2px}
a,.loc,.chip,.meta,summary .t,td{overflow-wrap:anywhere}
.big{list-style:none;padding:0;margin:8px 0}
.big li{position:relative;padding:9px 0 9px 30px;border-bottom:1px solid var(--line);color:var(--text)}
.big li:last-child{border-bottom:0}.big li .s{position:absolute;left:4px;top:9px}
.big li small{display:block;color:var(--soft);font-size:13.5px;margin-top:2px}.big li small b{color:var(--teal);font-weight:650}
.profile{font-size:15px;color:var(--text);margin:8px 0 2px}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:12px 0}
.stat{border:1px solid var(--line);border-radius:10px;padding:8px 12px;background:var(--bg)}
.stat b{display:block;font-size:22px;color:var(--ink);line-height:1.15}.stat span{font-size:12.5px;color:var(--mute)}
.stat.bad b{color:var(--warn)}.stat.good b{color:var(--ok)}
.lin{margin:10px 0 4px;overflow-x:auto}.lin svg{display:block;min-width:640px;width:100%;height:auto}
.lin .bx{fill:var(--card);stroke:var(--line);stroke-width:1.5}.lin .bx.app{fill:var(--sand);stroke:var(--ink)}
.lin .bx.ok{stroke:var(--teal)}.lin .bx.bad{stroke:var(--fail);stroke-dasharray:5 4}.lin .bx.warn{stroke:var(--warn);stroke-dasharray:5 4}
.lin .ln{stroke:var(--soft);stroke-width:1.4;fill:none}.lin .ln.bad{stroke:var(--fail);stroke-dasharray:5 4}.lin .ln.warn{stroke:var(--warn);stroke-dasharray:5 4}
.lin text{font-size:12.5px;fill:var(--text);font-family:inherit}.lin text.t{font-weight:650;fill:var(--ink)}.lin text.m{fill:var(--mute);font-size:11.5px}
.lin text.bad{fill:var(--fail)}
.her{margin:6px 0 4px;overflow-x:auto}.her svg{display:block;min-width:720px;width:100%;height:auto}
.her .bx{fill:var(--card);stroke:var(--line);stroke-width:1.5}.her .bx.ok{stroke:var(--teal)}.her .bx.app{fill:var(--sand);stroke:var(--ink)}
.her .bx.warn{stroke:var(--warn);stroke-dasharray:5 4}.her .bx.bad{stroke:var(--fail);stroke-dasharray:5 4}.her .bx.grey{stroke:var(--mute);stroke-dasharray:2 3}
.her .ln{stroke:var(--soft);stroke-width:1.2;fill:none;opacity:.8}.her text{font-size:12px;fill:var(--text);font-family:inherit}
.her text.h{font-size:11px;letter-spacing:.08em;text-transform:uppercase;fill:var(--mute)}.her text.t{font-weight:650;fill:var(--ink)}
.her text.m{fill:var(--mute);font-size:11px}
.hertbl td,.hertbl th{font-size:13px}.hertbl td.mono{font-size:12px}
details.dev{margin-top:12px;border:1px dashed var(--line);border-radius:10px;padding:0 12px}
details.dev>summary{font-size:13.5px;color:var(--soft)}
footer{margin-top:40px;font-size:12.5px;color:var(--mute)}
@media (max-width:640px){h1{font-size:27px}.app{padding:14px}}
"""


EXPLAIN = {
    "calc": "Rechnet die App selbst, statt die Kennzahlen des Modells (Measures) abzufragen?",
    "lineage": "Ist der Weg von der App über das Modell bis zur Datenquelle vollständig und nachvollziehbar?",
    "security": "Sieht jeder Nutzer nur, was er sehen darf? Verlassen Daten den Tenant?",
    "query": "Verändert die App, was das Modell rechnet, etwa durch feste oder aufgehobene Filter?",
    "deviation": "Können in der App andere Zahlen herauskommen als im Power-BI-Bericht auf demselben Modell?",
}


def _names(f) -> str:
    names = []
    for _, _, ev in f.occurrences:
        m = re.match(r"^\[(.+?)\] im Modell", ev or "")
        if m and m.group(1) not in names:
            names.append(m.group(1))
    return ", ".join(names[:8]) + (" …" if len(names) > 8 else "")


def plain(f, origin: str = "repo") -> dict:
    if origin == "log" and f.rule == "SEC-AUTH":      # Tenant: nach Kontext, nicht pauschal
        if f.severity == "warn":
            return {"head": "Der Client fragt ein Modell mit Zeilensicherheit unter einem Service Principal ab.",
                    "why": "Ein Service Principal lässt sich keiner RLS-Rolle zuordnen und liest das Modell ungefiltert. "
                           "Zeigt der Client die Daten Endnutzern, sehen alle alles.",
                    "todo": "Prüfen, wer die Daten des Clients sieht. Für Endnutzer delegiert abfragen oder die Ausnahme "
                            "mit Begründung festhalten."}
        return {"head": "Der Client fragt unter einem Service Principal ab.",
                "why": "Für Automatisierung üblich und oft Vorgabe. Kritisch erst, wenn das Modell Zeilensicherheit hat "
                       "oder der Client Daten an Endnutzer weitergibt.", "todo": ""}
    d = _plain(f)
    if origin == "log":
        d = {k: (v.replace("Die App ", "Der Client ").replace("die App ", "der Client ").replace("der App", "des Clients")
                 .replace("in der App", "im Client") if isinstance(v, str) else v) for k, v in d.items()}
    return d


def _source_of(f) -> str:
    """Quelle aus dem Titel eines LIN-SRC-Befunds: Text nach dem Doppelpunkt bzw. in „…“."""
    if ": " in f.title:
        x = f.title.split(": ", 1)[1]
        func, _, addr = x.partition(": ")
        return f"{addr} ({func})" if addr and re.fullmatch(r"[A-Z][\w]*(?:\.[A-Z]\w*)+", func) else x
    m = re.search(r"„(.+?)“", f.title)
    return m.group(1) if m else ""


def _plain(f) -> dict:
    t = RULES.get(f.rule)
    n = len(f.occurrences)
    if not t:
        return {"head": f.title, "why": f.detail, "todo": f.advice}
    head = t["head"].format(n=n, names=_names(f), x=_source_of(f))
    if f.rule == "CALC-TS" and f.title.startswith("Rechnen mit Abfragefeldern im Darstellungscode"):
        head = (f"An {n} Stellen rechnet der Darstellungscode mit Werten aus den Abfragen (Skalierung, Formatierung)."
                if n != 1 else "An einer Stelle rechnet der Darstellungscode mit Werten aus den Abfragen (Skalierung, Formatierung).")
    elif f.rule == "CALC-TS" and f.severity == "info":
        head = (f"An {n} Stellen rechnet der App-Code vermutlich mit Werten aus den Abfragen, etwa zum Umrechnen von "
                "Einheiten. Bitte ansehen." if n != 1 else
                "An einer Stelle rechnet der App-Code vermutlich mit Werten aus den Abfragen. Bitte ansehen.")
    if f.rule == "SEC-ANON" and f.severity == "fail":
        head = "Die App gibt Daten aus Fabric ohne Anmeldung heraus (anonyme Rolle an einem Konnektor)."
    elif f.rule == "SEC-ANON" and f.title.startswith("App-Daten ohne Anmeldung änderbar"):
        head = "Die App lässt ihre Daten ohne Anmeldung ändern oder löschen (anonyme Rolle)."
    if f.rule == "SEC-AUTH" and "Besitzer des App-Items" in (f.detail or ""):
        return {"head": head, "why": t["why"] + " Die App-Identität ist der Besitzer des App-Items: Wechselt er oder "
                "verliert er Rechte, ändert sich der Zugriff für alle.", "todo": t["todo"]}
    if f.rule == "QRY-HARDCODED" and f.severity == "info":
        return {"head": f"Fester Filter, für Nutzer sichtbar: Die Abfragen filtern auf feste Werte ({n}×), die App zeigt sie an.",
                "why": "Der App-Generator meldet diese Filter in fabscan.json (visibleFilters) als sichtbar. Sie veralten "
                       "trotzdem still, zum Beispiel zum Jahreswechsel.",
                "todo": "Nichts zu tun, solange der Hinweis in der App stimmt. Feste Jahre und Monate besser als Auswahl "
                        "mit Vorgabewert."}
    if f.rule == "SEC-STORAGE" and f.severity == "info":
        head = "Die App merkt sich Einstellungen im Browser."
    if f.rule == "SEC-HIDDEN" and f.severity == "warn":
        head = f"Die App liest ausgeblendete Felder mit vertraulich klingendem Namen ({n})."
    if f.rule in ("LIN-MISSING-FIELD", "LIN-MISSING-TABLE"):
        head += " " + f.title
    return {"head": head, "why": t["why"], "todo": t["todo"]}


SEV_SYM = {"fail": "✗", "warn": "⚠", "info": "ℹ", "off": "aus"}


def severity_lines(settings: dict | None) -> list[str]:
    """Berichtskopf: jede Regel, deren Schwere fabscan.json bzw. SEVERITY von der Vorgabe abweicht."""
    s = settings or {}
    out = [f"Regel {r} auf {SEV_SYM.get(v, v)} gesetzt" + (" (nicht gemeldet)" if v == "off" else "")
           for r, v in (s.get("severity") or {}).items()]
    for app, m in (s.get("severity_apps") or {}).items():
        out += [f"{app}: Regel {r} auf {SEV_SYM.get(v, v)} gesetzt" for r, v in m.items()]
    return out


def overall(apps: list[AppResult], noun: str = "Apps") -> list[tuple[str, str]]:
    out = []
    N = len(apps)
    for rule in OVERALL_ORDER:
        label = OVERALL_LABEL.get(rule)
        if not label:
            continue
        hit = [a for a in apps if any(f.rule == rule and (f.severity in ("fail", "warn") or rule == "SEC-NO-RLS") for f in a.findings)]
        if not hit:
            continue
        sev = min((f.severity for a in hit for f in a.findings if f.rule == rule), key=lambda x: SEV_ORDER[x])
        names = ", ".join(a.name.replace("datenwg-", "") for a in hit) if len(hit) < N else "alle"
        out.append((sev, f"<b>{len(hit)} von {N} {noun}</b>: {html.escape(label)} <span class='meta'>({html.escape(names)})</span>"))
    return out


def _date(ts: str) -> str:
    m = re.match(r"(\d{4})-(\d{2})-(\d{2})", ts or "")
    return f"{m.group(3)}.{m.group(2)}.{m.group(1)}" if m else (ts or "?")


def profile(a: AppResult) -> str:
    if a.origin == "log":
        mt = a.meta
        b = a.bindings[0] if a.bindings else None
        who = "unter einem Service Principal" if b and b.connector.auth != "delegated" else "als angemeldete Nutzer"
        model = f"das Semantikmodell „{b.model.name}“" if b and b.model else f"das Modell „{mt.get('model')}“ (nicht im Scan)"
        return (f"Der Client „{a.name}“ fragt {model} im Workspace „{mt.get('workspace')}“ ab, {who}: "
                f"{mt.get('distinct')} verschiedene Abfragen, {mt.get('runs')} Ausführungen von {mt.get('users')} Nutzern "
                f"zwischen {_date(mt.get('first'))} und {_date(mt.get('last'))}.")
    parts = []
    for b in a.bindings:
        c = b.connector
        who = "als angemeldeter Nutzer" if c.auth == "delegated" else f"mit eigener App-Identität ({c.auth})"
        if c.type == "fabric-semanticmodel":
            if b.model:
                parts.append(f"liest das Semantikmodell „{b.model.name}“ {who}, mit {len(b.queries)} Abfragen auf "
                             f"{len(b.tables)} Tabellen")
            else:
                parts.append(f"liest ein Semantikmodell {who}, das nicht im Repository liegt ({len(b.queries)} Abfragen)")
        else:
            kind = {"fabric-sqlanalytics": "den SQL-Endpunkt eines Lakehouse", "fabric-lakehouse": "ein Lakehouse",
                    "fabric-warehouse": "ein Warehouse"}.get(c.type, c.type)
            n = len({t["table"] for t in a.sql_tables})
            parts.append(f"liest {kind} direkt {who}" + (f", {n} Tabellen" if n else ""))
    return ("Die App " + "; außerdem ".join(parts) + ".") if parts else "Keine Datenquelle gefunden."


def stats(a: AppResult) -> list[tuple[str, str, str]]:
    sm = [b for b in a.bindings if b.model is not None]
    out = []
    if sm:
        total = sum(b.model.measure_count for b in sm)
        used = sum(len(b.measures_used) for b in sm)
        out.append((str(total), "Measures im Modell", ""))
        out.append((str(used), "davon vom Client genutzt" if a.origin == "log" else "davon von der App genutzt", "good" if used else "bad"))
    calc = sum(len(f.occurrences) for f in a.findings if f.rule in ("CALC-TS",) and f.severity == "warn") + \
        sum(len(f.occurrences) for f in a.findings if f.rule in ("CALC-PROJ", "CALC-DEFINE"))
    out.append((str(calc), "Rechenstellen in den Abfragen" if a.origin == "log" else "Rechenstellen in der App", "bad" if calc else "good"))
    dup = sum(len(f.occurrences) for f in a.findings if f.rule == "DEV-NAME")
    if sm:
        out.append((str(dup), "Modell-Kennzahlen erkennbar nachgerechnet", "bad" if dup else ""))
    if a.origin == "log":
        out.append((str(a.meta.get("runs", 0)), "Ausführungen im Zeitraum", ""))
        out.append((str(a.meta.get("users", 0)), "Nutzer", ""))
    elif a.queries or not a.sql_tables:
        out.append((str(len(a.queries)), "Abfragen", ""))
    else:
        out.append((str(len({t["table"] for t in a.sql_tables})), "Tabellen direkt gelesen", "bad"))
    return out


def _txt(x, y, s, cls="", anchor="start"):
    return f"<text x='{x}' y='{y}' class='{cls}' text-anchor='{anchor}'>{html.escape(s)}</text>"


def _cut(s: str, n: int) -> str:
    return s if len(s) <= n else s[: n - 1] + "…"


def _cut_mid(s: str, n: int) -> str:
    """Lange Pfade und Adressen in der Mitte kürzen, damit der Dateiname sichtbar bleibt."""
    return s if len(s) <= n else s[: n // 3] + "…" + s[-(n - n // 3 - 1):]


def lineage_svg(a: AppResult) -> str:
    """App → Konnektor → Modell/Quelle → Tabellen; Brüche gestrichelt rot/gelb."""
    W, BW, BH, GAP = 960, 210, 40, 10
    X = [10, 250, 490, 740]
    rows = []  # pro Konnektor: (binding, tabellenliste)
    for b in a.bindings:
        if b.connector.type == "fabric-semanticmodel":
            tl = sorted(b.tables.items(), key=lambda kv: -(len(kv[1]["columns"]) + len(kv[1]["measures"])))
            items = [(t, f"{len(v['columns'])} Spalten · {len(v['measures'])} Measures", "ok") for t, v in tl]
            items += [(x, "fehlt im Modell", "bad") for x in sorted(b.missing)]
        else:
            items = [(t["table"], f"{len(t['columns'])} Spalten" + (" · ungefiltert" if t["all"] and not t["filtered"] else ""), "warn")
                     for t in a.sql_tables]
        if len(items) > 7:
            items = items[:6] + [(f"+ {len(items) - 6} weitere", "", items[6][2])]
        rows.append((b, items or [("keine Abfragen erkannt", "", "warn")]))
    if not rows:
        return ""
    H = sum(max(len(it), 1) * (BH + GAP) + 18 for _, it in rows) + 10
    out = [f"<svg viewBox='0 0 {W} {H}' role='img' aria-label='Lineage der App'>"]
    app_y = H / 2 - BH / 2
    out.append(f"<rect class='bx app' x='{X[0]}' y='{app_y}' width='{BW}' height='{BH}' rx='8'/>")
    out.append(_txt(X[0] + 12, app_y + 17, "Client" if a.origin == "log" else "App", "m") + _txt(X[0] + 12, app_y + 32, _cut(a.name, 28), "t"))
    y0 = 10
    for b, items in rows:
        c = b.connector
        block = len(items) * (BH + GAP)
        cy = y0 + block / 2 - BH / 2
        auth_bad = c.auth != "delegated"
        out.append(f"<path class='ln {'warn' if auth_bad else ''}' d='M{X[0] + BW},{app_y + BH / 2} C{X[0] + BW + 20},{app_y + BH / 2} "
                   f"{X[1] - 20},{cy + BH / 2} {X[1]},{cy + BH / 2}'/>")
        out.append(f"<rect class='bx {'warn' if auth_bad else 'ok'}' x='{X[1]}' y='{cy}' width='{BW}' height='{BH}' rx='8'/>")
        out.append(_txt(X[1] + 12, cy + 17, "Konnektor · " + ("Nutzer" if not auth_bad else "App-Identität"), "m")
                   + _txt(X[1] + 12, cy + 32, _cut(c.name, 28), "t"))
        if c.type == "fabric-semanticmodel":
            lbl, sub, cls = (b.model.name, f"{len(b.measures_used)} von {b.model.measure_count} Measures genutzt",
                             "ok" if b.measures_used or not b.queries else "warn") if b.model \
                else ("Modell nicht im Repo", "nicht prüfbar", "bad")
        else:
            lbl, sub, cls = (c.type.replace("fabric-", ""), "am Modell vorbei", "warn")
        out.append(f"<path class='ln {cls if cls != 'ok' else ''}' d='M{X[1] + BW},{cy + BH / 2} L{X[2]},{cy + BH / 2}'/>")
        out.append(f"<rect class='bx {cls}' x='{X[2]}' y='{cy}' width='{BW}' height='{BH}' rx='8'/>")
        out.append(_txt(X[2] + 12, cy + 17, sub, "m") + _txt(X[2] + 12, cy + 32, _cut(lbl, 28), "t"))
        for i, (name, meta, st) in enumerate(items):
            ty = y0 + i * (BH + GAP)
            out.append(f"<path class='ln {st if st != 'ok' else ''}' d='M{X[2] + BW},{cy + BH / 2} C{X[2] + BW + 20},{cy + BH / 2} "
                       f"{X[3] - 20},{ty + BH / 2} {X[3]},{ty + BH / 2}'/>")
            out.append(f"<rect class='bx {st}' x='{X[3]}' y='{ty}' width='{W - X[3] - 10}' height='{BH}' rx='8'/>")
            out.append(_txt(X[3] + 12, ty + 17, meta, "m bad" if st == "bad" else "m") + _txt(X[3] + 12, ty + 32, _cut(name, 30), "t"))
        y0 += block + 18
    out.append("</svg>")
    return "".join(out)


HER_COLS = ["Quelle", "Dataflow", "Lakehouse / Warehouse", "Modelltabelle", "App"]
HER_STATUS = {"quelle": "bis zur Quelle", "lakehouse": "bis Lakehouse", "ohne_zugriff": "Fabric, ohne Zugriff",
              "eingebettet": "eingegebene Daten", "unbekannt": "nicht erkennbar", "erzeugt": "im Modell erzeugt"}


def _her_col(n: dict) -> int | None:
    t = n["type"]
    if t == "DataSource":
        return 0
    if t in herkunft.DATAFLOW_TYPES:
        return 1
    if t in herkunft.FABRIC_TYPES:
        return 2
    if t == "SemanticModelTable":
        return 3
    return None


def _her_label(n: dict, klarnamen: bool) -> tuple[str, str]:
    """(Titel, Unterzeile) für einen Knoten der Spaltenansicht."""
    name = herkunft.pseudo(n["name"], klarnamen)
    if n["type"] == "DataSource":
        func, addr = herkunft.source_parts(name)
        return addr or name, func
    if n["type"] == "Table":
        parent = n.get("parent_name") or ""
        return name[len(parent) + 1:] if parent and name.startswith(parent + ".") else name, parent
    if n["type"] == "SemanticModelTable":
        parent = n.get("parent_name") or ""
        return (name[len(parent) + 1:] if parent and name.startswith(parent + ".") else name), ""
    return name, n["type"]


def _her_cls(n: dict, origin) -> str:
    rule = herkunft.source_rule(n) if n["type"] == "DataSource" else ""
    if rule == "LIN-SRC-PERSONAL":
        return "bad"
    if rule in ("LIN-SRC-LOCAL",):
        return "warn"
    if rule == "LIN-SRC-UNKNOWN":
        return "grey"
    if origin is not None:
        return {"eingebettet": "warn", "unbekannt": "grey", "ohne_zugriff": "grey"}.get(origin.status, "ok")
    return "ok"


def herkunft_view(res, app_name: str, used: set, klarnamen: bool = False, limit: int = 24) -> str:
    """Spaltenansicht nach Grad (Quelle | Dataflow | Lakehouse | Modelltabelle | App) als SVG, dazu die Wege als
    Tabelle (barrierearm, druckbar). Expressions und Parameter des Modells werden übersprungen."""
    e = html.escape
    g = res.graph
    tabs = [t for t in res.tables.values() if t.status != "erzeugt"]
    tabs.sort(key=lambda t: (t.name not in used, t.name.lower()))
    hidden = len(tabs) - limit if len(tabs) > limit else 0
    tabs = tabs[:limit]
    tid = {t.name: f"{res.model_id}.table.{t.name}".lower() for t in tabs}
    cols: list[list[str]] = [[] for _ in HER_COLS]
    for t in tabs:
        for nid in sorted(g.upstream(tid[t.name]), key=lambda x: g.nodes[x]["name"].lower()):
            c = _her_col(g.nodes[nid])
            if c is not None and c < 3 and nid not in cols[c]:
                cols[c].append(nid)
        cols[3].append(tid[t.name])
    cols[4] = ["app"]
    shown = {n for c in cols for n in c}
    up: dict[str, set] = {}
    for s, t in g.edges:
        up.setdefault(t, set()).add(s)

    def direct(v):           # nächste gezeigte Vorgänger (über Expressions hinweg)
        out, seen, todo = set(), {v}, list(up.get(v, ()))
        while todo:
            u = todo.pop()
            if u in seen:
                continue
            seen.add(u)
            if u in shown:
                out.add(u)
            else:
                todo += list(up.get(u, ()))
        return out

    BW, BH, GAP, TOP = 176, 34, 8, 26
    X = [8 + i * (BW + 26) for i in range(5)]
    H = TOP + max(len(c) for c in cols) * (BH + GAP) + 6
    pos, P = {}, [f"<svg viewBox='0 0 {X[4] + BW + 8} {H}' role='img' aria-label='Herkunft der Tabellen von {e(res.name)}'>"]
    for i, lbl in enumerate(HER_COLS):
        P.append(_txt(X[i], 14, lbl, "h"))
    by_table = {tid[t.name]: t for t in tabs}
    for i, col in enumerate(cols):
        offset = TOP + (max(len(c) for c in cols) - len(col)) * (BH + GAP) / 2
        for j, nid in enumerate(col):
            y = offset + j * (BH + GAP)
            pos[nid] = (X[i], y)
            if nid == "app":
                title, sub, cls = app_name, "App" , "app"
            else:
                n = g.nodes[nid]
                title, sub = _her_label(n, klarnamen)
                t = by_table.get(nid)
                cls = _her_cls(n, t)
                if t is not None:
                    sub = HER_STATUS.get(t.status, t.status) + (" · " + t.detail if t.detail and t.status != "quelle" else "")
            P.append(f"<rect class='bx {cls}' x='{X[i]}' y='{y}' width='{BW}' height='{BH}' rx='7'/>")
            short = _cut_mid(title, 27) if i == 0 else _cut(title, 27)
            P.append(f"<g><title>{e(title)}</title>" + _txt(X[i] + 9, y + 14, short, "t")
                     + _txt(X[i] + 9, y + 27, _cut(sub, 30), "m") + "</g>")
    lines = []
    for v in cols[3]:
        for u in direct(v):
            lines.append((u, v))
        if not used or _her_label(g.nodes[v], True)[0] in used:
            lines.append((v, "app"))
    for c in (0, 1, 2):
        for v in cols[c]:
            for u in direct(v):
                lines.append((u, v))
    for u, v in lines:
        if u not in pos or v not in pos:
            continue
        (x1, y1), (x2, y2) = pos[u], pos[v]
        x1 += BW
        y1 += BH / 2
        y2 += BH / 2
        P.insert(1 + len(HER_COLS), f"<path class='ln' d='M{x1},{y1} C{x1 + 14},{y1} {x2 - 14},{y2} {x2},{y2}'/>")
    P.append("</svg>")
    rows = []
    for t in tabs:
        parts = []
        for c in (2, 1, 0):
            names = [_her_label(g.nodes[n], klarnamen)[0] for n in g.upstream(tid[t.name]) if _her_col(g.nodes[n]) == c]
            if names:
                parts.append(", ".join(sorted(set(names))[:4]) + (" …" if len(set(names)) > 4 else ""))
        rows.append(f"<tr><td>{e(t.name)}</td><td>{e(HER_STATUS.get(t.status, t.status))}</td>"
                    f"<td class='mono'>{e(' ← '.join(parts) or t.detail or '–')}</td></tr>")
    gen = [t.name for t in res.tables.values() if t.status == "erzeugt"]
    notes = sorted(set(res.graph.fabric_notes.values()))
    notes += [f"{scope}: {herkunft.pseudo(msg, klarnamen)}" for scope, _, msg in res.graph.hints[:5]]
    out = [f"<div class='her'>{''.join(P)}</div>",
           "<details><summary><span class='t'>Wege als Tabelle</span><span class='n'>" + str(len(tabs)) + "</span></summary>"
           "<div class='scroll'><table class='tbl hertbl'><thead><tr><th>Modelltabelle</th><th>Herkunft</th>"
           "<th>Weg (Lakehouse ← Dataflow ← Quelle)</th></tr></thead><tbody>" + "".join(rows) + "</tbody></table></div></details>"]
    meta = []
    if hidden:
        meta.append(f"{hidden} weitere Tabellen nicht gezeichnet")
    if gen:
        meta.append("im Modell erzeugt, ohne Quelle: " + ", ".join(gen[:8]) + (" …" if len(gen) > 8 else ""))
    meta += notes
    if meta:
        out.append("<p class='meta'>" + e(" · ".join(meta)) + "</p>")
    return "".join(out)


def herkunft_section(a: AppResult, klarnamen: bool = False) -> str:
    """Technikersicht je App: Herkunft der Modelle, die sie abfragt."""
    e = html.escape
    parts = []
    for b in a.bindings:
        res = getattr(b.model, "herkunft", None) if b.model is not None else None
        if res is None or not res.checked:
            continue
        c = res.coverage()
        reach = res.reach() or "keine Quelle erkennbar"
        lead = (f"Modell „{res.name}“: {c['tabellen']} Tabellen mit Partition, {c['mit_herkunft']} mit Herkunft, geprüft "
                f"{reach}" + (" (mit Dataflows und Shortcuts)" if res.online else " (ohne Abruf von Dataflows und Shortcuts)") + ".")
        parts.append(f"<p class='meta'>{e(lead)}</p>"
                     + herkunft_view(res, a.name, set(b.tables), klarnamen))
    if not parts:
        return ""
    return "<h3>Herkunft der Modelltabellen</h3>" + "".join(parts)


def _dev_details(a: AppResult, meta: dict) -> str:
    e = html.escape
    parts = []
    for c, lbl in CATEGORIES:
        fs = [f for f in a.findings if f.category == c]
        if not fs:
            continue
        cst = a.status(c)
        parts.append(f"<div class='cat'><h3><span class='s {cst}'>{SYM[cst]}</span>{e(lbl)}</h3>")
        for f in fs:
            n = len(f.occurrences)
            parts.append(f"<details><summary><span class='pill {f.severity}'>{SEV_LABEL[f.severity]}</span>"
                         f"<span class='t'>{e(f.title)}</span><span class='n mono'>{e(f.rule)} · {n}× · ID {e(ausnahmen.exception_id(f))}</span></summary>"
                         "<div class='body'>")
            if f.detail:
                parts.append(f"<p>{e(f.detail)}</p>")
            parts.append("<ul class='occ'>")
            for file, line, ev in f.occurrences[:40]:
                href = _link(meta, file, line) if a.origin == "repo" else ""
                shown = _slash(file) if a.origin == "repo" else file
                loc = e(f"{shown}:{line}" if line else shown)
                loc = f"<a href='{e(href)}'>{loc}</a>" if href else loc
                parts.append(f"<li><div class='loc mono'>{loc}</div>" + (f"<pre>{e(ev)}</pre>" if ev else "") + "</li>")
            if n > 40:
                parts.append(f"<li class='meta'>… und {n - 40} weitere Fundstellen</li>")
            parts.append("</ul></div></details>")
        parts.append("</div>")
    return "".join(parts)


def _tenant_section(t: dict) -> str:
    e = html.escape
    rows = t.get("models", [])
    used_rows = [r for r in rows if r["clients"]]
    P = ["<h2>Modelle im Tenant</h2>",
         f"<p class='meta'>{len(rows)} Semantikmodelle im Scan, {len(used_rows)} davon im Zeitraum von Clients außerhalb "
         "von Power-BI-Berichten abgefragt.</p><div class='scroll'><table class='tbl'><thead><tr><th>Modell</th><th>Workspace</th>"
         "<th>Measures</th><th>von Clients genutzt</th><th>RLS-Rollen</th><th>Herkunft</th><th>Clients</th></tr></thead><tbody>"]
    for r in rows[:60]:
        rls = ("<span class='s info' title='Nur Leserecht: Rollen nicht lesbar'>?</span>" if r["rls"] is None
               else f"<span class='s ok'>{r['rls']}</span>" if r["rls"] else "<span class='s info'>keine</span>")
        cl = ", ".join(e(x) for x in r["clients"][:4]) + (f" +{len(r['clients']) - 4}" if len(r["clients"]) > 4 else "")
        err = f" <span class='meta'>(Schema nicht lesbar)</span>" if r.get("error") else ""
        P.append(f"<tr><td>{e(r['model'])}{err}</td><td class='meta'>{e(r['workspace'])}</td><td class='c'>{r['measures']}</td>"
                 f"<td class='c'>{r['used'] if r['clients'] else '–'}</td><td class='c'>{rls}</td>"
                 f"<td class='meta'>{e(r.get('herkunft') or '–')}</td><td>{cl or '<span class=meta>–</span>'}</td></tr>")
    P.append("</tbody></table></div>")
    if len(rows) > 60:
        P.append(f"<p class='meta'>… und {len(rows) - 60} weitere Modelle ohne Client-Abfragen.</p>")
    if any(r.get("herkunft") for r in rows):
        P.append("<p class='meta'>Herkunft: Kurzform aus den Partitionen der Modelle, ohne weitere Abrufe. Befunde dazu "
                 "(Thema Datenweg) gibt es nur für Modelle, die Clients abfragen.</p>")
    return "".join(P)


def coverage_lines(cov: dict | None) -> list[str]:
    """Abdeckung in Klartext: was gesehen wurde und was nicht. Steht im Bericht vor den Befunden."""
    if not cov:
        return []
    out = []
    ws, mon = cov.get("workspaces"), cov.get("workspaces_monitoring")
    if ws is not None:
        out.append(f"Workspaces: {ws} geprüft" + (f", davon {mon} mit Workspace Monitoring (nur dort sind Abfragen "
                                                 "sichtbar)" if mon is not None else "") + ".")
    parts = [f"{cov.get('models', 0)} im Scan"]
    if cov.get("models_names_only"):
        parts.append(f"{cov['models_names_only']} nur mit Namen (ohne DAX und Rollen)")
    if cov.get("models_no_tables"):
        parts.append(f"{cov['models_no_tables']} ohne Tabellen (nicht prüfbar)")
    if cov.get("models_unreadable"):
        parts.append(f"{cov['models_unreadable']} nicht lesbar")
    parts.append(f"{cov.get('models_queried', 0)} von Clients abgefragt")
    out.append("Modelle: " + ", ".join(parts) + ".")
    days = cov.get("days")
    out.append(f"Abfragen: {cov.get('runs', 0)} Ausführungen, {cov.get('distinct', 0)} verschiedene, von "
               f"{cov.get('clients', 0)} Clients" + (f" in {days} Tagen" if days else "") + ".")
    miss = []
    if cov.get("mdx_skipped"):
        miss.append(f"{cov['mdx_skipped']} MDX-Ausführung{'' if cov['mdx_skipped'] == 1 else 'en'} (z. B. Excel)")
    if cov.get("dropped"):
        miss.append(f"{cov['dropped']} Ausführungen jenseits von {cov.get('max_texts', 400)} verschiedenen Abfragen je "
                    "Client")
    if cov.get("reports_excluded"):
        miss.append("Abfragen aus Power-BI-Berichten (bewusst ausgenommen)")
    if ws is not None and mon == 0:
        miss.append("alle Abfragen, weil in keinem Workspace Monitoring gefunden wurde")
    if miss:
        out.append("Nicht geprüft: " + ", ".join(miss) + ".")
    if cov.get("systemic"):
        out.append("Bei jedem Client nicht prüfbar (?): Abfluss, weil das Log keine Ergebnismengen enthält, und "
                   "Zuordnung, weil der Client seinen Namen selbst meldet. Beide zählen nicht in den Kacheln.")
    if not cov.get("clients"):
        out.insert(0, "Nichts geprüft: Im Zeitraum wurden keine Abfragen von Clients gefunden. Das ist kein Ergebnis "
                      "„alles in Ordnung“." + (" Gründe stehen in den Hinweisen darunter." if cov.get("notes") else ""))
    out += [f"Hinweis: {n}" for n in cov.get("notes") or []]
    return out


def empty_line(apps: list[AppResult], noun: str = "Apps") -> tuple[str, str, str]:
    """Satz für das Gesamtbild, wenn kein Befund zu prüfen ist: (CSS-Klasse, Zeichen, Text). Grün nur, wenn
    wirklich etwas geprüft wurde und kein Thema offen blieb."""
    if not apps:
        return ("grey", "?", f"Nichts geprüft: keine {noun} mit Abfragen gefunden. Das ist kein Ergebnis „alles in "
                             "Ordnung“, siehe Abdeckung.")
    if any(themen.unchecked(a) for a in apps):
        return ("grey", "?", "Keine Befunde in den geprüften Themen. Mindestens ein Thema war nicht prüfbar (?), "
                             "siehe Ampel je Thema.")
    return ("ok", "✓", "Keine Befunde, die geprüft werden müssten.")


def _accepted_section(apps: list[AppResult], aus: dict | None) -> str:
    e = html.escape
    rows = [(a, f) for a in apps for f in a.accepted]
    unused = (aus or {}).get("unbenutzt") or []
    warns = (aus or {}).get("warnungen") or []
    if not rows and not unused and not warns:
        return ""
    P = ["<h2>Bewusst akzeptiert</h2>",
         "<p class='meta'>Befunde mit begründeter Ausnahme aus der Ausnahmen-Datei. Sie zählen nicht für Ampel und "
         "Exit-Code, bleiben aber in den Daten (status akzeptiert).</p>"]
    if rows:
        P.append("<div class='scroll'><table class='tbl'><thead><tr><th>Client</th><th>Befund</th><th>Begründung</th>"
                 "<th>Verantwortlich</th><th>bis</th><th>ID</th></tr></thead><tbody>")
        for a, f in rows:
            ex = f.exception or {}
            P.append(f"<tr><td>{e(a.name)}</td><td>{e(plain(f, a.origin)['head'])}</td><td>{e(str(ex.get('begruendung', '')))}</td>"
                     f"<td>{e(str(ex.get('verantwortlich', '')))}</td><td class='mono'>{e(str(ex.get('bis', '')))}</td>"
                     f"<td class='mono'>{e(ausnahmen.exception_id(f))}</td></tr>")
        P.append("</tbody></table></div>")
    if unused:
        P.append("<p class='meta'>Ausnahmen ohne Treffer in diesem Lauf (behoben oder veraltet): "
                 + e("; ".join(str(x.get("id") or x.get("regel")) for x in unused)) + "</p>")
    for w in warns:
        P.append(f"<p class='meta'>Ausnahmen-Datei: {e(w)}</p>")
    return "".join(P)


def _themes_table(apps: list[AppResult], who: str) -> str:
    e = html.escape
    P = [f"<div class='scroll'><table class='tbl th'><thead><tr><th>{who}</th>"]
    P += [f"<th title='{e(q)}'>{e(lbl)}</th>" for _, lbl, q in themen.THEMES]
    P.append("</tr></thead><tbody>")
    for a in apps:
        ts = themen.theme_status(a)
        P.append(f"<tr><td><a href='#{e(a.name)}'>{e(a.name)}</a></td>")
        for k, _, _ in themen.THEMES:
            st, why = ts[k]
            tip = themen.STATE_LABEL[st] + (": " + "; ".join(why) if why else "")
            short = why[0] if why and st in ("rot", "grau") else ""
            reach = themen.reach(a) if k == "weg" else ""
            P.append(f"<td class='c'><span class='s {themen.STATE_CSS[st]}' title='{e(tip)}'>{themen.STATE_SYM[st]}</span>"
                     + (f"<span class='why'>{e(_cut(short, 70))}</span>" if short else "")
                     + (f"<span class='why'>{e(reach)}</span>" if reach else "") + "</td>")
        P.append("</tr>")
    P.append("</tbody></table></div><p class='meta'>✗ kritisch · ⚠ prüfen · ✓ geprüft und unauffällig · ? nicht "
             "prüfbar. Keine Gesamtnote: Jedes Thema steht für sich. Hinweise (ℹ) und bewusst akzeptierte Befunde färben "
             "nicht. Gründe stehen im Tooltip.</p>")
    P.append("<div class='legend'>" + "".join(f"<div><b>{e(lbl)}</b>{e(q)}</div>" for _, lbl, q in themen.THEMES) + "</div>")
    return "".join(P)


def _actions_rows(acts: list[dict]) -> str:
    e = html.escape
    P = ["<div class='scroll'><table class='tbl acts'><thead><tr><th></th><th>Was ist los</th><th>Nächster Schritt</th>"
         "<th>Wer</th><th>Aufwand</th><th>Betroffen</th><th>Status</th></tr></thead><tbody>"]
    for g in acts:
        css = themen.STATE_CSS[g["color"]]
        status = g["status"] + (f" seit {_date(g['since'])}" if g.get("since") else "")
        who = g["who"] + (f" · Modell {g['model']}" if g.get("model") else "")
        cl = ", ".join(g["clients"][:5]) + (f" +{len(g['clients']) - 5}" if len(g["clients"]) > 5 else "")
        P.append(f"<tr><td class='c'><span class='s {css}'>{themen.STATE_SYM[g['color']]}</span></td>"
                 f"<td>{e(g['head'])}<small>{e(g['why'])}</small></td><td>{e(g['todo'] or '–')}</td><td>{e(who)}</td>"
                 f"<td class='c'>{e(g['effort'])}</td><td>{e(cl)}<small>{g['occurrences']} Fundstelle{'' if g['occurrences'] == 1 else 'n'}</small></td>"
                 f"<td>{e(status)}</td></tr>")
    P.append("</tbody></table></div>")
    return "".join(P)


def _history_section(history: list[dict]) -> str:
    """Zeitreihe je Thema: wie viele Apps oder Clients rot und gelb waren, je Lauf (die letzten acht)."""
    if len(history) < 2:
        return ""
    e = html.escape

    def n(v) -> int:      # verlauf.json kann aus dem geprüften Repo stammen: nur ganze Zahlen übernehmen
        return v if isinstance(v, int) and not isinstance(v, bool) and 0 <= v < 10 ** 9 else 0
    runs = [r for r in history if isinstance(r, dict)][-8:]
    P = ["<h2>Verlauf</h2><p class='meta'>Je Lauf und Thema die Zahl der Apps oder Clients mit ✗ und ⚠. Absolute Zahlen "
         "wachsen mit der Abdeckung, deshalb steht die Zahl der geprüften mit dabei.</p><div class='scroll'><table class='tbl hist'>"
         "<thead><tr><th>Lauf</th><th>geprüft</th>"]
    P += [f"<th>{e(lbl)}</th>" for _, lbl, _ in themen.THEMES]
    P.append("<th>offen</th><th>akzeptiert</th></tr></thead><tbody>")
    for r in reversed(runs):
        themes = r.get("themes") if isinstance(r.get("themes"), dict) else {}
        P.append(f"<tr><td class='mono'>{e(_date(str(r.get('date', ''))[:10]))}</td><td class='c'>{n(r.get('clients'))}</td>")
        for k, _, _ in themen.THEMES:
            c = themes.get(k) if isinstance(themes.get(k), dict) else {}
            P.append(f"<td class='c'><span class='s fail'>{n(c.get('rot'))}</span> · "
                     f"<span class='s warn'>{n(c.get('gelb'))}</span></td>")
        P.append(f"<td class='c'>{n(r.get('open'))}</td><td class='c'>{n(r.get('accepted'))}</td></tr>")
    P.append("</tbody></table></div>")
    return "".join(P)


def to_html(apps: list[AppResult], root: str, title: str = "", tenant: dict | None = None,
            extra: dict | None = None) -> str:
    meta = repo_meta(root) if root else {}
    e = html.escape
    now = _dt.datetime.now().strftime("%d.%m.%Y %H:%M")
    nq = sum(len(a.queries) for a in apps)
    cnt = {s: sum(1 for a in apps for f in a.findings if f.severity == s) for s in ("fail", "warn", "info")}
    # kein absoluter Scan-Pfad im Kopf: er nennt den Nutzer, der den Bericht erzeugt hat
    slug = (meta.get("slug") or os.path.basename(os.path.abspath(root))) if root else (tenant or {}).get("scope", "Tenant")
    lead = ("Rechnen die Apps mit den Kennzahlen des Semantikmodells oder mit eigener Logik? Ist der Datenweg "
            "nachvollziehbar, und sieht jeder nur, was er sehen darf? Geprüft wurden der Code und die Abfragen jeder App gegen "
            "das Modell im Repository, ohne Zugriff auf Fabric oder echte Daten.")
    if tenant:
        lead = ("Welche Anwendungen fragen die Semantikmodelle des Tenants ab, und wie? Geprüft wurden die tatsächlich "
                "ausgeführten DAX-Abfragen aus dem Workspace Monitoring gegen die Modelle aus der Admin-Scanner-API: "
                "Rechnen die Clients selbst, verändern sie Filter, lesen sie ausgeblendete Felder, laufen sie unter "
                "technischen Identitäten? Power-BI-Berichte sind ausgenommen, geprüft wird alles andere.")
    firsts = [a.meta.get("first") for a in apps if a.meta.get("first")]
    lasts = [a.meta.get("last") for a in apps if a.meta.get("last")]
    period = f"Abfragen {_date(min(firsts))} bis {_date(max(lasts))}" if firsts else "keine Abfragen im Zeitraum"
    kpis = ([(len(apps), "Apps geprüft"), (nq, "Abfragen gelesen")] if not tenant else
            [(len(tenant.get("models", [])), "Modelle im Scan"), (len(apps), "Clients"),
             (sum(a.meta.get("runs", 0) for a in apps), "Abfragen ausgeführt")])
    noun = "Clients" if tenant else "Apps"
    worst = themen.worst_counts(apps)
    # Kacheln zählen wie die Ampel (je App die schlechteste Themenfarbe), nicht Befunde nach Schwere: ein ⚠-Befund
    # kann ein Thema rot färben, sonst stünde „0 kritisch“ über einem roten Kreuz.
    P = [f"<!doctype html><html lang='de'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'>"
         f"<title>Fabric App Scan</title><style>{CSS}</style></head><body><div class='wrap'>",
         f"<div class='eyebrow'>Governance-Prüfung · Fabric Apps</div>",
         f"<h1>{e(title or 'Prüfbericht Fabric Apps')}</h1>",
         f"<p class='count'>{e(themen.count_sentence(apps, noun))} "
         f"<span>{e(themen.exception_sentence((extra or {}).get('ausnahmen')))}</span></p>",
         f"<p class='lead'>{e(lead)}</p>",
         f"<div class='meta mono'>{e(slug)} · {e(period if tenant else (meta.get('sha') or '')[:10])} · erstellt {now}</div>",
         "<div class='kpis'>",
         "".join(f"<div class='kpi'><b>{v}</b><span>{e(l)}</span></div>" for v, l in kpis),
         f"<div class='kpi'><b class='s fail'>{worst['rot']}</b><span>{noun} mit mindestens einem roten Thema ✗</span></div>",
         f"<div class='kpi'><b class='s warn'>{worst['gelb']}</b><span>weitere mit gelbem Thema ⚠</span></div>",
         f"<div class='kpi'><b class='s grey'>{worst['grau']}</b><span>weitere in einem Thema nicht prüfbar ?</span></div>",
         f"<div class='kpi'><b class='s info'>{cnt['info']}</b><span>Hinweise ℹ (färben nicht)</span></div>",
         "</div>"]
    sev = severity_lines((extra or {}).get("settings"))
    if sev:
        P.append("<p class='note'><b>Eingestellte Schwere</b> (fabscan.json, severity): " + e("; ".join(sev))
                 + ". Mit Berichten in der Vorgabe nur bedingt vergleichbar.</p>")
    cov = coverage_lines((extra or {}).get("coverage"))
    if cov:
        P.append("<h2>Abdeckung</h2><ul class='cov'>" + "".join(f"<li>{e(x)}</li>" for x in cov) + "</ul>")
    who = "Client" if tenant else "App"
    trend = (extra or {}).get("trend")
    acts = themen.actions(apps, trend)
    P.append("<h2>Auf einen Blick</h2>")
    tl = verlauf.trend_line(trend)
    if tl:
        P.append(f"<p class='trend'>{e(tl)}</p>")
    P.append("<h3>Ampel je Thema</h3>" + _themes_table(apps, who))
    if acts:
        P.append("<h3>Die drei wichtigsten Maßnahmen</h3><ul class='big'>")
        for g in acts[:3]:
            css = themen.STATE_CSS[g["color"]]
            P.append(f"<li><span class='s {css}'>{themen.STATE_SYM[g['color']]}</span>{e(g['head'])}<small>"
                     f"<b>Nächster Schritt:</b> {e(g['todo'] or g['why'])} · {e(g['who'])} · Aufwand {e(g['effort'])} · "
                     f"{len(g['clients'])} {noun if len(g['clients']) != 1 else who}</small></li>")
        P.append("</ul>")
    P.append("<h2>Gesamtbild</h2><ul class='big'>")
    ov = overall(apps, "Clients" if tenant else "Apps")
    for sev, sent in ov:
        P.append(f"<li><span class='s {sev}'>{SYM[sev]}</span>{sent}</li>")
    if not ov:
        css, sym, text = empty_line(apps, "Clients" if tenant else "Apps")
        P.append(f"<li><span class='s {css}'>{sym}</span>{e(text)}</li>")
    P.append("</ul>")
    if tenant:
        P.append(_tenant_section(tenant))

    if acts:
        P.append("<h2>Maßnahmen</h2><p class='meta'>Gleichartige Befunde zu einer Maßnahme gebündelt, je Regel und bei "
                 "Modell-Themen je Modell. Nur ✗ und ⚠; Hinweise und akzeptierte Befunde stehen weiter unten.</p>"
                 + _actions_rows(acts))
    P.append(_history_section((extra or {}).get("history") or []))
    P.append(f"<h2>Für Entwickler: Prüfbereiche je {who}</h2><div class='scroll'><table class='tbl'><thead><tr><th>{who}</th>")
    P += [f"<th title='{e(EXPLAIN[c])}'>{e(lbl)}</th>" for c, lbl in CATEGORIES]
    P.append("</tr></thead><tbody>")
    for a in apps:
        P.append(f"<tr><td><a href='#{e(a.name)}'>{e(a.name)}</a></td>")
        for c, _ in CATEGORIES:
            st = a.status(c)
            P.append(f"<td class='c'><span class='s {st}' title='{SEV_LABEL[st]}'>{SYM[st]}</span></td>")
        P.append("</tr>")
    P.append("</tbody></table></div><p class='meta'>✗ kritisch · ⚠ zu prüfen · ℹ Hinweis · ✓ nichts gefunden.</p>")
    P.append("<div class='legend'>" + "".join(f"<div><b>{e(lbl)}</b>{e(EXPLAIN[c])}</div>" for c, lbl in CATEGORIES) + "</div>")

    for a in apps:
        st = a.status()
        P.append(f"<section class='app' id='{e(a.name)}'><header><h2>{e(a.name)}</h2>"
                 f"<span class='pill {st}'>{SYM[st]} {SEV_LABEL[st]}</span></header>")
        P.append(f"<p class='profile'>{e(profile(a))}</p><div class='stats'>")
        for v, lbl, cls in stats(a):
            P.append(f"<div class='stat {cls}'><b>{e(v)}</b><span>{e(lbl)}</span></div>")
        P.append("</div><h3>Datenweg</h3>")
        P.append(f"<div class='lin'>{lineage_svg(a)}</div>")
        P.append(herkunft_section(a, klarnamen=bool((extra or {}).get("klarnamen"))))
        main = [f for f in a.findings if f.severity in ("fail", "warn")]
        rest = [f for f in a.findings if f.severity == "info"]
        P.append("<h3>Das Wichtigste</h3>")
        if not main:
            P.append("<p class='s ok'>✓ Nichts, was geprüft werden müsste.</p>")
        else:
            P.append("<ul class='big'>")
            for f in main:
                t = plain(f, a.origin)
                old = (f" <b>Ausnahme abgelaufen am {e(str((f.exception or {}).get('bis', '')))}.</b>"
                       if f.status == "abgelaufen" else "")
                P.append(f"<li><span class='s {f.severity}'>{SYM[f.severity]}</span>{e(t['head'])}"
                         f"<small>{e(t['why'])}" + (f" <b>Was tun:</b> {e(t['todo'])}" if t['todo'] else "") + old
                         + "</small></li>")
            P.append("</ul>")
        if rest:
            P.append("<details><summary><span class='t'>Weitere Hinweise</span><span class='n'>" + str(len(rest)) + "</span></summary><ul class='big'>")
            for f in rest:
                t = plain(f, a.origin)
                P.append(f"<li><span class='s info'>ℹ</span>{e(t['head'])}<small>{e(t['why'])}</small></li>")
            P.append("</ul></details>")
        dev_lbl = "Abfragen im Wortlaut (für Entwickler)" if a.origin == "log" else "Fundstellen im Code (für Entwickler)"
        P.append(f"<details class='dev'><summary><span class='t'>{dev_lbl}</span></summary>"
                 + _dev_details(a, meta) + "</details></section>")

    P.append(_accepted_section(apps, (extra or {}).get("ausnahmen")))
    P.append("<h2>Grenzen dieser Prüfung</h2><div class='note'><p>Geprüft wurden Code und Modell-Definition, nicht die laufende App und nicht "
             "die Daten. Der Scanner erkennt Muster; Befunde sind Hinweise zum Prüfen, kein Urteil. Abfragen, die erst zur Laufzeit "
             "entstehen, sind nur teilweise sichtbar. Die Herkunft der Modelle reicht ohne Abruf bis zur Lakehouse-Tabelle; "
             "was Lakehouses über Notebooks, Pipelines oder Uploads befüllt, wertet fabscan nicht aus. Noch nicht enthalten: "
             "der Live-Abgleich jeder Zahl der App gegen das Modell und die Rechte im Workspace.</p></div>")
    P.append(f"<footer>dwg fabric app scanner {e(__version__)} · Daten-WG Knowledge Kitchen</footer></div></body></html>")
    return "".join(P)
