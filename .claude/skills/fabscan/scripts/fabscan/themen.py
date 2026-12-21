"""Ampel je Thema und Maßnahmenliste (Bewertung 5.3): fünf Fragen in Klartext, je App oder Client eine Zeile.

Zustände: rot, gelb, grün, grau. Grau heißt „nicht prüfbar“; grün nur „geprüft und unauffällig“. Es gibt keine
Gesamtnote. Akzeptierte Befunde (Ausnahmen) zählen nicht, Hinweise (ℹ) machen keine Farbe.
"""
from __future__ import annotations

from .checks import AppResult, Finding

THEMES = [
    ("zahl", "Eine Zahl", "Rechnet die App selbst oder verändert sie Kennzahlen des Modells?"),
    ("rls", "Zeilensicherheit", "Sieht jeder nur, was er sehen darf?"),
    ("weg", "Datenweg", "Kommt alles aus dem Modell, und ist der Weg vollständig?"),
    ("abfluss", "Abfluss", "Gehen Daten ohne Anmeldung, an fremde Server oder in den Browser-Speicher?"),
    ("zuordnung", "Zuordnung", "Wie sicher ist, wer der Client ist?"),
]
STATES = ("rot", "gelb", "gruen", "grau")
STATE_ORDER = {"rot": 0, "gelb": 1, "grau": 2, "gruen": 3}   # Vorrang, wenn mehrere zutreffen
STATE_SYM = {"rot": "✗", "gelb": "⚠", "gruen": "✓", "grau": "?"}
STATE_LABEL = {"rot": "kritisch", "gelb": "prüfen", "gruen": "geprüft, unauffällig", "grau": "nicht prüfbar"}
STATE_SHORT = {"rot": "kritisch", "gelb": "prüfen", "gruen": "unauffällig", "grau": "nicht prüfbar"}
STATE_CSS = {"rot": "fail", "gelb": "warn", "gruen": "ok", "grau": "grey"}

THEME_OF_RULE = {
    # Eine Zahl
    **{r: "zahl" for r in ("CALC-RAW", "CALC-DEFINE", "CALC-PROJ", "CALC-TS", "CALC-DEFINE-COLUMN", "CALC-DEFINE-TABLE",
                           "DEV-TRANSFORM", "DEV-NAME", "QRY-SHADOW", "QRY-OVERRIDE", "QRY-HARDCODED", "QRY-REPLACE",
                           "QRY-RUNTIME", "QRY-TRUNC", "QRY-TREATAS")},
    # Zeilensicherheit
    **{r: "rls" for r in ("SEC-AUTH", "SEC-NO-RLS", "SEC-CLIENT-RLS", "SEC-HIDDEN", "SEC-BUILD", "SEC-PASSWORD",
                          "SEC-NOAUTH", "SEC-REDIRECT")},
    # Datenweg
    **{r: "weg" for r in ("LIN-MISSING-TABLE", "LIN-MISSING-FIELD", "LIN-UNKNOWN-REF", "LIN-NO-MODEL", "LIN-OTHER-SOURCE",
                          "LIN-LOCAL-DATA", "LIN-NO-RAYFIN", "LIN-NO-QUERY", "LIN-CALCGROUP", "LIN-MDX", "LIN-UNREADABLE",
                          # Herkunft des Modells (0.8)
                          "LIN-SRC-LOCAL", "LIN-SRC-PERSONAL", "LIN-SRC-EMBEDDED", "LIN-SRC-UNKNOWN", "LIN-SRC-EXTERNAL",
                          "LIN-SRC-GEN1")},
    # Abfluss
    **{r: "abfluss" for r in ("SEC-SECRET", "SEC-TRACKED", "SEC-ANON", "SEC-EXTERNAL", "SEC-CDN", "SEC-STORAGE",
                              "SEC-HTML", "SEC-ASSETS", "SEC-DATAFILE", "SEC-FETCH", "LIN-FULL-TABLE")},
}
_CATEGORY_FALLBACK = {"calc": "zahl", "deviation": "zahl", "query": "zahl", "lineage": "weg", "security": "abfluss"}

# Wer handelt, und wie groß ist der Schritt ungefähr (Maßnahmenliste)
OWNER = {"SEC-NO-RLS": "Modell", "SEC-HIDDEN": "Modell", "SEC-BUILD": "Modell", "LIN-MISSING-TABLE": "App und Modell",
         **{r: "Modell" for r in ("LIN-SRC-LOCAL", "LIN-SRC-PERSONAL", "LIN-SRC-EMBEDDED", "LIN-SRC-UNKNOWN",
                                  "LIN-SRC-EXTERNAL", "LIN-SRC-GEN1")},
         "LIN-MISSING-FIELD": "App und Modell", "QRY-SHADOW": "App und Modell", "DEV-NAME": "App und Modell",
         "CALC-DEFINE": "App und Modell", "CALC-PROJ": "App und Modell"}
EFFORT = {"SEC-SECRET": "klein", "SEC-TRACKED": "klein", "SEC-CDN": "klein", "SEC-ASSETS": "klein", "SEC-PASSWORD": "klein",
          "SEC-ANON": "klein", "SEC-AUTH": "mittel", "QRY-SHADOW": "klein", "QRY-HARDCODED": "mittel", "QRY-OVERRIDE": "klein",
          "CALC-RAW": "groß", "CALC-TS": "mittel", "CALC-DEFINE": "mittel", "CALC-PROJ": "mittel", "DEV-NAME": "mittel",
          "DEV-TRANSFORM": "klein", "LIN-NO-MODEL": "klein", "LIN-MISSING-TABLE": "klein", "LIN-MISSING-FIELD": "klein",
          "LIN-OTHER-SOURCE": "groß", "LIN-LOCAL-DATA": "mittel", "SEC-NO-RLS": "mittel", "SEC-CLIENT-RLS": "groß",
          "SEC-HIDDEN": "mittel", "SEC-EXTERNAL": "mittel", "SEC-STORAGE": "klein", "SEC-HTML": "mittel",
          "LIN-SRC-LOCAL": "mittel", "LIN-SRC-PERSONAL": "mittel", "LIN-SRC-EMBEDDED": "mittel", "LIN-SRC-GEN1": "groß"}


def _group_head(f: Finding) -> str:
    """Herkunft (LIN-SRC-*): eine Überschrift je Regel statt je Quelle, für Ampel-Gründe und Maßnahmenliste."""
    if not f.rule.startswith("LIN-SRC-"):
        return ""
    from .texts import RULES
    return (RULES.get(f.rule) or {}).get("group", "")


def theme_of(f: Finding) -> str:
    return THEME_OF_RULE.get(f.rule) or _CATEGORY_FALLBACK.get(f.category, "abfluss")


def _color(a: AppResult, f: Finding) -> str | None:
    """Farbe, die ein Befund in seinem Thema auslöst (None = keine)."""
    if f.severity == "fail":
        return "rot"
    if f.severity != "warn":
        return None
    if f.default:                                        # Schwere in fabscan.json gesetzt: ⚠ heißt gelb
        return "gelb"
    if f.rule == "DEV-NAME":                              # Kennzahl mit Modellnamen anders gerechnet
        return "rot"
    if f.rule == "SEC-AUTH" and a.origin == "log":       # Service Principal auf einem Modell mit RLS
        return "rot"
    if f.rule == "SEC-ANON":                             # anonyme Datenrolle
        return "rot"
    if f.rule == "LIN-OTHER-SOURCE" and any(b.connector.auth != "delegated" and b.connector.type != "fabric-semanticmodel"
                                            for b in a.bindings):
        return "rot"                                     # am Modell vorbei mit App-Identität
    if f.rule == "LIN-NO-MODEL":
        return None                                      # macht das Thema grau, nicht gelb
    return "gelb"


# Im Tenant-Modus bei jedem Client nicht prüfbar. Steht einmal unter „Abdeckung“ und zählt nicht in den Kacheln.
SYSTEMIC = {"abfluss": "das Log enthält keine Ergebnismengen",
            "zuordnung": "Zuordnung nur über den Anwendungsnamen, den der Client selbst meldet"}


def systemic(a: AppResult, theme: str, reasons: list[str]) -> bool:
    """Grau nur aus einem Grund, der für jeden Client aus dem Log gilt?"""
    return a.origin == "log" and reasons == [SYSTEMIC.get(theme)]


def unchecked(a: AppResult) -> list[str]:
    """Themen, die für diese App nicht prüfbar waren (ohne die systembedingten des Tenant-Modus)."""
    return [k for k, (state, why) in theme_status(a).items() if state == "grau" and not systemic(a, k, why)]


def _grey(a: AppResult) -> dict[str, str]:
    """Gründe, warum ein Thema nicht prüfbar ist."""
    sm = [b for b in a.bindings if b.connector.type == "fabric-semanticmodel"]
    no_model = bool(sm) and all(b.model is None for b in sm)
    out = dict(a.meta.get("grey") or {})      # was nicht gelesen werden konnte (rayfin.yml, Modell)
    if a.origin == "repo" and sm and not no_model and not any(b.queries for b in sm):
        # keine Abfrage im Code erkannt: nichts gegen das Modell geprüft, also nicht grün
        out.setdefault("zahl", "keine Abfragen im Code erkannt (entstehen vermutlich zur Laufzeit), nichts gegen das Modell geprüft")
        out.setdefault("weg", "keine Abfragen im Code erkannt")
    if no_model:
        out["zahl"] = "Modell nicht gefunden, Abfragen nicht gegen das Modell prüfbar"
        out["weg"] = "kein Modell zugeordnet"
        out["rls"] = "Modell nicht gefunden, Rollen unbekannt"
    elif sm and all(getattr(b.model, "roles_unknown", False) for b in sm if b.model is not None):
        out["rls"] = "Rollen des Modells nicht lesbar (nur Leserecht)"
    if sm and not no_model and all(not b.model.tables for b in sm if b.model is not None):
        # Scan lieferte nur den Namen (z. B. Admin-API ohne detaillierte Metadaten): nichts geprüft, also nicht grün
        out.setdefault("zahl", "Modell ohne Tabellen im Scan, Abfragen nicht gegen das Modell prüfbar")
        out.setdefault("rls", "Modell ohne Tabellen im Scan, Rollen unbekannt")
    if a.origin == "log":
        if not a.queries and a.meta.get("mdx"):
            out["zahl"] = "nur MDX-Abfragen, nicht geprüft"
        out["abfluss"] = SYSTEMIC["abfluss"]
        out["zuordnung"] = "Client meldet keinen Anwendungsnamen" if a.name.startswith("(ohne") else SYSTEMIC["zuordnung"]
    elif a.rayfin is None:
        out["zuordnung"] = "keine rayfin/rayfin.yml"
    her = a.meta.get("herkunft") or []
    if her and not any(h.get("mit_herkunft") for h in her) and any(h.get("tabellen") for h in her):
        out.setdefault("weg", "Herkunft des Modells nicht erkennbar")
    if not a.bindings and a.origin == "repo":
        out.setdefault("weg", "keine Datenquelle gefunden")
        out.setdefault("zahl", "keine Datenquelle gefunden")
    return out


def reach(a: AppResult) -> str:
    """Zusatz zur Ampel Datenweg: wie weit die Herkunft geprüft ist („Herkunft geprüft bis Lakehouse“)."""
    her = [h for h in a.meta.get("herkunft") or [] if h.get("reach")]
    if not her:
        return ""
    return "Herkunft geprüft " + ("bis Lakehouse" if any(h["reach"] == "bis Lakehouse" for h in her) else "bis zur Quelle")


def theme_status(a: AppResult) -> dict[str, tuple[str, list[str]]]:
    """Je Thema (Zustand, Gründe). Gründe sind die Klartext-Überschriften der auslösenden Befunde."""
    from .report import plain
    hits: dict[str, dict[str, list[str]]] = {k: {"rot": [], "gelb": []} for k, _, _ in THEMES}
    for f in a.findings:
        c = _color(a, f)
        if c:
            head = _group_head(f) or plain(f, a.origin)["head"]
            if head not in hits[theme_of(f)][c]:
                hits[theme_of(f)][c].append(head)
    grey = _grey(a)
    out = {}
    for k, _, _ in THEMES:
        # rot vor gelb vor grau: ein gefundener Befund zählt, auch wenn der Rest nicht prüfbar ist
        if hits[k]["rot"]:
            out[k] = ("rot", hits[k]["rot"])
        elif hits[k]["gelb"]:
            out[k] = ("gelb", hits[k]["gelb"] + ([f"außerdem nicht prüfbar: {grey[k]}"] if k in grey else []))
        elif k in grey:
            out[k] = ("grau", [grey[k]])
        else:
            out[k] = ("gruen", [])
    return out


def worst_counts(apps: list[AppResult]) -> dict[str, int]:
    """Je App oder Client die schlechteste Themenfarbe (rot vor gelb vor grau vor grün), gezählt. Grundlage für den
    Zählsatz und die Kacheln im Kopf, damit beide dasselbe zählen wie die Ampel."""
    out = {s: 0 for s in STATES}
    for a in apps:
        out[min((v[0] for k, v in theme_status(a).items() if not systemic(a, k, v[1])), key=STATE_ORDER.get,
                default="gruen")] += 1
    return out


def count_sentence(apps: list[AppResult], noun: str = "Apps") -> str:
    """Zählsatz je Themenfarbe für den Kopf, ohne Gesamtnote: jede App zählt einmal, bei ihrer schlechtesten Farbe."""
    c = worst_counts(apps)
    n = len(apps)
    if not n:
        return f"Keine {noun} geprüft."

    def verb(k, one, many):
        return one if k == 1 else many
    parts = [f"{c['rot']} von {n} {noun} {verb(c['rot'], 'hat', 'haben')} mindestens ein rotes Thema (✗)"]
    more = "weitere " if c["rot"] else ""
    if c["gelb"]:
        parts.append(f"{c['gelb']} {more}{verb(c['gelb'], 'hat', 'haben')} ein gelbes (⚠)")
        more = "weitere "
    if c["grau"]:
        parts.append(f"{c['grau']} {more}{verb(c['grau'], 'ist', 'sind')} in mindestens einem Thema nicht prüfbar (?)")
    scope = "in allen prüfbaren Themen" if any(a.origin == "log" for a in apps) else "in allen Themen"
    parts.append(f"{c['gruen']} {verb(c['gruen'], 'ist', 'sind')} {scope} unauffällig (✓)")
    return ", ".join(parts) + "."


def exception_sentence(aus: dict | None) -> str:
    """Ausnahmen für den Kopf: akzeptierte Befunde, abgelaufene Ausnahmen, Ausnahmen ohne Treffer."""
    aus = aus or {}
    ok, old, unused = aus.get("akzeptiert", 0), aus.get("abgelaufen", 0), len(aus.get("unbenutzt") or [])
    s = (f"Befunde mit Ausnahme: {ok} bewusst akzeptiert, {old} wieder offen (Ausnahme abgelaufen)"
         + (f"; {unused} {'Ausnahme' if unused == 1 else 'Ausnahmen'} ohne Treffer" if unused else ""))
    return s + "."


def actions(apps: list[AppResult], trend: dict | None = None) -> list[dict]:
    """Maßnahmenliste: je Regel und Modell eine Zeile über alle Apps oder Clients. Nur ✗ und ⚠ (offen oder
    abgelaufen). Status aus dem Trend: neu, offen seit <Datum>; akzeptierte stehen eigens im Bericht."""
    from .report import plain
    seen = (trend or {}).get("first_seen", {})
    groups: dict[tuple, dict] = {}
    for a in apps:
        models = sorted({b.model.name for b in a.bindings if b.model is not None}) or [a.meta.get("model") or ""]
        for f in a.findings:
            if f.severity not in ("fail", "warn"):
                continue
            model_scoped = OWNER.get(f.rule) == "Modell"
            # Herkunft: je Regel und Modell eine Maßnahme, Quellen als Fundstellen (nicht je Quelle eine Zeile)
            head = _group_head(f) or plain(f, a.origin)["head"]
            key = (f.rule, f.severity, models[0] if model_scoped else "", head)
            g = groups.get(key)
            if g is None:
                t = dict(plain(f, a.origin), head=head)
                who = OWNER.get(f.rule, "App")
                if a.origin == "log":
                    who = f"Modell-Verantwortliche ({a.meta.get('workspace')})" if who != "App" else \
                        f"Betreiber des Clients ({a.meta.get('workspace')})"
                else:
                    who = {"Modell": "Modell-Verantwortliche", "App und Modell": "App-Team mit Modell-Verantwortlichen",
                           "App": "App-Team"}[who]
                g = groups[key] = {"rule": f.rule, "severity": f.severity, "theme": theme_of(f), "head": t["head"],
                                   "why": t["why"], "todo": t["todo"], "who": who, "effort": EFFORT.get(f.rule, "mittel"),
                                   "clients": [], "model": models[0] if model_scoped else "", "ids": [],
                                   "occurrences": 0, "status": "", "since": "", "color": _color(a, f) or "gelb"}
            if a.name not in g["clients"]:
                g["clients"].append(a.name)
            g["ids"].append(f.id)
            g["occurrences"] += len(f.occurrences)
            if f.status == "abgelaufen":
                g["status"] = "Ausnahme abgelaufen"
    for g in groups.values():
        dates = [seen[i] for i in g["ids"] if i in seen]
        if not g["status"]:
            if trend and trend.get("previous") and dates and len(dates) == len(g["ids"]):
                g["status"], g["since"] = "offen", min(dates)
            elif trend and trend.get("previous") and dates:
                g["status"], g["since"] = "teils neu", min(dates)
            elif trend and trend.get("previous"):
                g["status"] = "neu"
            else:
                g["status"] = "offen"
    rank = {"fail": 0, "warn": 1}
    color = {"rot": 0, "gelb": 1}
    return sorted(groups.values(), key=lambda g: (color[g["color"]], rank[g["severity"]], -len(g["clients"]), g["head"]))
